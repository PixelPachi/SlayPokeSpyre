// Multijoueur : la liaison entre les joueurs (2 ou 3).
// L'hôte ouvre la partie avec un code ; chaque invité se connecte à lui, et l'hôte relaie les messages
// d'un invité aux autres (en étoile). Canal réel : PeerJS (WebRTC, licence MIT, copie locale public/peerjs.min.js).
// « ?coop-test » dans l'adresse : BroadcastChannel entre onglets du même navigateur (tests automatisés).
// Reconnexion : chaque message est numéroté et gardé jusqu'à ce que l'autre l'ait reçu ; si la connexion
// saute, on la rétablit (avec le même code) et on renvoie ce qui s'est perdu, sans que la partie s'arrête.
import { asset } from '../ui/util';

export type Msg = { t: string; [k: string]: unknown };

interface PeerConn { open: boolean; label?: string; send(d: unknown): void; on(ev: string, f: (x?: unknown) => void): void; close(): void }
interface PeerObj { on(ev: string, f: (x: never) => void): void; connect(id: string, o: unknown): PeerConn; destroy(): void; reconnect(): void; disconnected: boolean; destroyed: boolean }
declare global { interface Window { Peer?: new (id?: string) => PeerObj } }

const testMode = () => new URLSearchParams(location.search).has('coop-test');
const peerId = (code: string) => `slaypokespyre-coop-${code.toLowerCase()}`;
/** Temps laissé pour se reconnecter avant d'abandonner la partie. */
const RECONNECT_MS = 90000;
/** Joueurs au plus (l'hôte compris). */
export const MAX_PLAYERS = 3;

function loadLib(): Promise<void> {
  if (window.Peer) return Promise.resolve();
  return new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = asset('peerjs.min.js');
    s.onload = () => ok();
    s.onerror = () => no(new Error('peerjs'));
    document.head.append(s);
  });
}

/** Un code de partie facile à dicter : 4 lettres sans ambiguïté. */
export function newCode(): string {
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from({ length: 4 }, () => L[Math.floor(Math.random() * L.length)]).join('');
}

/** Ce que la liaison sait faire, vue par le reste du jeu (une connexion réelle, ou un faux réseau en test). */
export interface Transport {
  /** Invité : vers l'hôte. Hôte : à tous les invités (sauf `except`, l'indice de connexion d'où vient un message relayé). */
  send(m: Msg, except?: number): void;
  close(): void;
  simulateDrop?(ms: number): void;
}

type Frame = { s?: number; m?: Msg; a?: number; ctl?: string };

interface ChanHandlers { open(): void; msg(m: Msg): void; state(s: 'lost' | 'ok'): void; bye(): void }

/** Un canal fiable entre deux machines (numéros, accusés de réception, renvoi après une coupure). */
class Chan {
  up = false;
  opened = false;
  closed = false;
  lostAt = 0;
  last = Date.now();
  dropUntil = 0; // tests : coupure simulée
  private outSeq = 0;
  private inSeq = 0;
  private outbox: { s: number; m: Msg }[] = [];
  raw: (f: Frame) => void = () => {};

  constructor(private h: ChanHandlers) {}

  send(m: Msg): void {
    if (this.closed) return;
    const s = ++this.outSeq;
    this.outbox.push({ s, m });
    if (this.up) this.raw({ s, m });
  }

  receive(f: Frame): void {
    if (Date.now() < this.dropUntil || this.closed) return;
    this.last = Date.now();
    if (f.a !== undefined) this.outbox = this.outbox.filter((x) => x.s > f.a!);
    if (f.ctl === 'resume') { for (const x of this.outbox) this.raw(x); return; }
    if (f.ctl === 'bye') { this.h.bye(); return; }
    if (f.ctl || !f.m || f.s === undefined) return;
    if (f.s <= this.inSeq) return; // déjà reçu (renvoi après une coupure)
    this.inSeq = f.s;
    this.h.msg(f.m);
  }

  /** La connexion est (re)venue : on se dit où on en est, chacun renvoie ce qui manque. */
  connected(): void {
    if (this.closed) return;
    this.up = true;
    this.last = Date.now();
    this.raw({ ctl: 'resume', a: this.inSeq });
    for (const x of this.outbox) this.raw(x);
    if (this.lostAt) { this.lostAt = 0; this.h.state('ok'); }
    if (!this.opened) { this.opened = true; this.h.open(); }
  }

  disconnected(): void {
    if (this.closed || !this.up) return;
    this.up = false;
    this.lostAt = Date.now();
    this.h.state('lost');
  }

  ping(): void { if (this.up) this.raw({ ctl: 'p', a: this.inSeq }); }

  close(sayBye: boolean): void {
    if (this.closed) return;
    if (sayBye) { try { this.raw({ ctl: 'bye' }); } catch { /* fermé */ } }
    this.closed = true;
    this.up = false;
  }
}

export interface NetHandlers {
  open(): void;
  msg(m: Msg): void;
  fail(reason: string): void;
  /** La connexion saute (« lost ») puis revient (« ok »). */
  state?(s: 'lost' | 'ok'): void;
}

/** Invité : une liaison vers l'hôte. */
export class Net implements Transport {
  private stop: () => void = () => {};
  private closed = false;
  private chan!: Chan;
  send(m: Msg): void { this.chan?.send(m); }

  async open(code: string, on: NetHandlers): Promise<void> {
    const fail = (why: string) => { if (this.closed) return; this.close(); on.fail(why); };
    this.chan = new Chan({ open: () => on.open(), msg: (m) => on.msg(m), state: (s) => on.state?.(s), bye: () => fail('L’hôte a quitté la partie.') });
    const me = `g${Math.random().toString(36).slice(2, 10)}`;
    if (testMode()) {
      const b = new BroadcastChannel(peerId(code));
      this.chan.raw = (f) => { if (Date.now() >= this.chan.dropUntil) b.postMessage({ from: me, to: 'host', f: JSON.stringify(f) }); };
      b.onmessage = (e) => {
        if (e.data.to !== me) return;
        const f = JSON.parse(e.data.f) as Frame;
        if (f.ctl === 'hi') { if (!this.chan.opened) this.chan.connected(); return; }
        if (f.ctl === 'full') return fail('La partie est complète (3 joueurs au plus) ou déjà commencée.');
        this.chan.receive(f);
      };
      b.postMessage({ from: me, to: 'host', f: JSON.stringify({ ctl: 'hi' }) });
      const beat = setInterval(() => {
        if (this.chan.up) this.chan.ping();
        else if (this.chan.lostAt && Date.now() >= this.chan.dropUntil) this.chan.connected();
      }, 1000);
      this.stop = () => { clearInterval(beat); b.postMessage({ from: me, to: 'host', f: JSON.stringify({ ctl: 'bye' }) }); b.close(); };
      addEventListener('pagehide', () => this.close());
      return;
    }
    try { await loadLib(); } catch { return on.fail('Le service de connexion ne répond pas. Réessaie dans un instant.'); }
    const P = new window.Peer!();
    let conn: PeerConn | null = null;
    const bind = (c: PeerConn) => {
      conn = c;
      c.on('open', () => { this.chan.raw = (f) => { if (c.open) c.send(JSON.stringify(f)); }; this.chan.connected(); });
      c.on('data', (d) => {
        const f = JSON.parse(String(d)) as Frame;
        if (f.ctl === 'full') return fail('La partie est complète (3 joueurs au plus) ou déjà commencée.');
        this.chan.receive(f);
      });
      c.on('close', () => { if (conn === c) this.chan.disconnected(); });
      c.on('error', () => { if (conn === c) this.chan.disconnected(); });
    };
    const dial = () => { if (!P.destroyed && !P.disconnected) bind(P.connect(peerId(code), { reliable: true, serialization: 'raw', label: me })); };
    // Signe de vie toutes les 4 s ; sans nouvelles depuis 15 s, la connexion est perdue et on la rétablit
    const beat = setInterval(() => {
      const ch = this.chan;
      ch.ping();
      if (ch.up && Date.now() - ch.last > 15000) { const c = conn; conn = null; ch.disconnected(); c?.close(); }
      if (!ch.up && ch.lostAt) {
        if (Date.now() - ch.lostAt > RECONNECT_MS) return fail('La connexion avec l’hôte est perdue.');
        if (P.disconnected && !P.destroyed) P.reconnect();
        else dial();
      }
    }, 4000);
    this.stop = () => { clearInterval(beat); this.chan.close(true); setTimeout(() => P.destroy(), 200); };
    addEventListener('pagehide', () => this.close());
    P.on('open', () => { if (!conn) dial(); });
    P.on('disconnected', () => { if (!this.closed) setTimeout(() => { if (!P.destroyed && P.disconnected) P.reconnect(); }, 1000); });
    P.on('error', (e: { type: string }) => {
      if (this.closed || this.chan.opened) return;
      on.fail(e.type === 'peer-unavailable' ? 'Aucune partie avec ce code. Vérifie-le avec ton ami.' : 'La connexion a échoué. Réessaie.');
    });
  }

  simulateDrop(ms: number): void { this.chan.dropUntil = Date.now() + ms; this.chan.disconnected(); }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    try { this.stop(); } catch { /* déjà fermé */ }
    this.chan?.close(false);
  }
}

export interface HostHandlers {
  /** Un invité vient d'arriver (indice de connexion 1, 2…). */
  join(slot: number): void;
  msg(slot: number, m: Msg): void;
  state(slot: number, s: 'lost' | 'ok'): void;
  /** Un invité est parti (ou sa connexion n'est pas revenue). */
  left(slot: number, why: string): void;
  fail(reason: string): void;
}

/** Hôte : une liaison par invité (2 au plus). */
export class HostNet implements Transport {
  private stop: () => void = () => {};
  private closed = false;
  private chans = new Map<number, Chan>();
  private byLabel = new Map<string, number>();
  private nextSlot = 1;
  /** La partie a commencé : plus personne de nouveau ne peut entrer. */
  locked = false;

  send(m: Msg, except?: number): void { for (const [slot, ch] of this.chans) if (slot !== except) ch.send(m); }
  sendTo(slot: number, m: Msg): void { this.chans.get(slot)?.send(m); }
  /** Ferme la liaison d'un invité (parti). */
  drop(slot: number): void { const ch = this.chans.get(slot); ch?.close(true); this.chans.delete(slot); }

  /** Nouvel invité (ou retour d'un invité connu après une coupure) : son canal, ou null si la partie est pleine. */
  private chanFor(label: string, h: HostHandlers): Chan | null {
    const known = this.byLabel.get(label);
    if (known !== undefined) return this.chans.get(known) ?? null;
    if (this.locked || this.chans.size >= MAX_PLAYERS - 1) return null;
    const slot = this.nextSlot++;
    this.byLabel.set(label, slot);
    const ch = new Chan({
      open: () => h.join(slot),
      msg: (m) => h.msg(slot, m),
      state: (s) => h.state(slot, s),
      bye: () => { this.drop(slot); h.left(slot, 'bye'); },
    });
    this.chans.set(slot, ch);
    return ch;
  }

  async open(code: string, h: HostHandlers): Promise<void> {
    const lostCheck = () => {
      for (const [slot, ch] of [...this.chans]) {
        if (ch.up && !testMode() && Date.now() - ch.last > 15000) ch.disconnected();
        if (!ch.up && ch.lostAt && Date.now() - ch.lostAt > RECONNECT_MS) { this.drop(slot); h.left(slot, 'lost'); }
      }
    };
    if (testMode()) {
      const b = new BroadcastChannel(peerId(code));
      b.onmessage = (e) => {
        if (e.data.to !== 'host') return;
        const label = String(e.data.from);
        const f = JSON.parse(e.data.f) as Frame;
        if (f.ctl === 'hi') {
          const ch = this.chanFor(label, h);
          if (!ch) { b.postMessage({ from: 'host', to: label, f: JSON.stringify({ ctl: 'full' }) }); return; }
          ch.raw = (fr) => { if (Date.now() >= ch.dropUntil) b.postMessage({ from: 'host', to: label, f: JSON.stringify(fr) }); };
          b.postMessage({ from: 'host', to: label, f: JSON.stringify({ ctl: 'hi' }) });
          if (!ch.up) ch.connected();
          return;
        }
        const slot = this.byLabel.get(label);
        if (slot !== undefined) this.chans.get(slot)?.receive(f);
      };
      const beat = setInterval(() => {
        for (const ch of this.chans.values()) {
          if (ch.up) ch.ping();
          else if (ch.lostAt && Date.now() >= ch.dropUntil) ch.connected();
        }
        lostCheck();
      }, 1000);
      this.stop = () => { clearInterval(beat); for (const ch of this.chans.values()) ch.close(true); setTimeout(() => b.close(), 50); };
      addEventListener('pagehide', () => this.close());
      return;
    }
    try { await loadLib(); } catch { return h.fail('Le service de connexion ne répond pas. Réessaie dans un instant.'); }
    const P = new window.Peer!(peerId(code));
    const conns = new Map<number, PeerConn>();
    P.on('connection', (c: PeerConn) => {
      const label = c.label ?? `x${Math.random()}`;
      const ch = this.chanFor(label, h);
      if (!ch) { c.on('open', () => { c.send(JSON.stringify({ ctl: 'full' })); setTimeout(() => c.close(), 300); }); return; }
      const slot = this.byLabel.get(label)!;
      conns.get(slot)?.close();
      conns.set(slot, c);
      c.on('open', () => { ch.raw = (f) => { if (c.open) c.send(JSON.stringify(f)); }; ch.connected(); });
      c.on('data', (d) => ch.receive(JSON.parse(String(d)) as Frame));
      c.on('close', () => { if (conns.get(slot) === c) ch.disconnected(); });
      c.on('error', () => { if (conns.get(slot) === c) ch.disconnected(); });
    });
    const beat = setInterval(() => { for (const ch of this.chans.values()) ch.ping(); lostCheck(); }, 4000);
    this.stop = () => { clearInterval(beat); for (const ch of this.chans.values()) ch.close(true); setTimeout(() => P.destroy(), 200); };
    addEventListener('pagehide', () => this.close());
    P.on('disconnected', () => { if (!this.closed) setTimeout(() => { if (!P.destroyed && P.disconnected) P.reconnect(); }, 1000); });
    P.on('error', (e: { type: string }) => {
      if (this.closed) return;
      if (e.type === 'unavailable-id') h.fail('Ce code est déjà pris. Recrée une partie.');
      else if (!this.chans.size && e.type !== 'peer-unavailable') h.fail('La connexion a échoué. Réessaie.');
    });
  }

  /** Tests : coupe la liaison avec tous les invités pendant ms millisecondes. */
  simulateDrop(ms: number): void { for (const ch of this.chans.values()) { ch.dropUntil = Date.now() + ms; ch.disconnected(); } }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    try { this.stop(); } catch { /* déjà fermé */ }
  }
}

// Multijoueur : la liaison entre deux joueurs.
// Canal réel : PeerJS (WebRTC, licence MIT, copie locale public/peerjs.min.js), sans serveur de jeu.
// « ?coop-test » dans l'adresse : BroadcastChannel entre deux onglets du même navigateur (tests automatisés).
// Reconnexion : chaque message est numéroté et gardé jusqu'à ce que l'autre l'ait reçu ; si la connexion
// saute, on la rétablit (avec le même code) et on renvoie ce qui s'est perdu, sans que la partie s'arrête.
import { asset } from '../ui/util';

export type Msg = { t: string; [k: string]: unknown };

interface PeerConn { open: boolean; send(d: unknown): void; on(ev: string, f: (x?: unknown) => void): void; close(): void }
interface PeerObj { on(ev: string, f: (x: never) => void): void; connect(id: string, o: unknown): PeerConn; destroy(): void; reconnect(): void; disconnected: boolean; destroyed: boolean }
declare global { interface Window { Peer?: new (id?: string) => PeerObj } }

const testMode = () => new URLSearchParams(location.search).has('coop-test');
const peerId = (code: string) => `slaypokespyre-coop-${code.toLowerCase()}`;
/** Temps laissé pour se reconnecter avant d'abandonner la partie à deux. */
const RECONNECT_MS = 90000;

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

export interface NetHandlers {
  open(): void;
  msg(m: Msg): void;
  fail(reason: string): void;
  /** La connexion saute (« lost ») puis revient (« ok »). */
  state?(s: 'lost' | 'ok'): void;
}

type Frame = { s?: number; m?: Msg; a?: number; ctl?: string };

/** Liaison à deux : l'hôte ouvre la partie avec un code, l'invité s'y connecte. */
export class Net {
  private stop: () => void = () => {};
  private closed = false;
  private up = false; // la connexion est-elle là en ce moment
  private opened = false;
  private outSeq = 0;
  private inSeq = 0;
  private outbox: { s: number; m: Msg }[] = [];
  private raw: (f: Frame) => void = () => {};
  private on: NetHandlers | null = null;
  private lostAt = 0;
  private dropUntil = 0; // tests : coupure simulée

  /** Envoie un message (gardé jusqu'à ce que l'autre l'ait reçu, renvoyé après une coupure). */
  send(m: Msg): void {
    if (this.closed) return;
    const s = ++this.outSeq;
    this.outbox.push({ s, m });
    if (this.up) this.raw({ s, m });
  }

  private receive(f: Frame): void {
    if (Date.now() < this.dropUntil) return;
    if (f.a !== undefined) this.outbox = this.outbox.filter((x) => x.s > f.a!);
    if (f.ctl === 'resume') { for (const x of this.outbox) this.raw(x); return; }
    if (f.ctl === 'bye') return this.lost('Ton partenaire a quitté la partie.');
    if (f.ctl || !f.m || f.s === undefined) return;
    if (f.s <= this.inSeq) return; // déjà reçu (renvoi après une coupure)
    this.inSeq = f.s;
    this.on?.msg(f.m);
  }

  /** La connexion est (re)venue : on se dit où on en est, chacun renvoie ce qui manque. */
  private connected(): void {
    if (this.closed) return;
    this.up = true;
    this.raw({ ctl: 'resume', a: this.inSeq });
    for (const x of this.outbox) this.raw(x); // ce qu'on a envoyé pendant la coupure (l'autre ignore les doublons)
    if (this.lostAt) { this.lostAt = 0; this.on?.state?.('ok'); }
    if (!this.opened) { this.opened = true; this.on?.open(); }
  }

  private disconnected(): void {
    if (this.closed || !this.up) return;
    this.up = false;
    this.lostAt = Date.now();
    this.on?.state?.('lost');
  }

  async open(code: string, host: boolean, on: NetHandlers): Promise<void> {
    this.on = on;
    if (testMode()) {
      const b = new BroadcastChannel(peerId(code));
      const me = Math.random();
      this.raw = (f) => { if (Date.now() >= this.dropUntil) b.postMessage({ me, f: JSON.stringify(f) }); };
      b.onmessage = (e) => {
        if (e.data.me === me) return;
        const f = JSON.parse(e.data.f) as Frame;
        if (f.ctl === 'hi') { if (!this.opened) { this.raw({ ctl: 'hi' }); this.connected(); } return; }
        this.receive(f);
      };
      if (!host) this.raw({ ctl: 'hi' });
      // Signe de vie : les accusés de réception vident la boîte d'envoi ; une coupure simulée se rattrape ici
      const beat = setInterval(() => {
        if (this.up) this.raw({ ctl: 'p', a: this.inSeq });
        else if (this.lostAt && Date.now() >= this.dropUntil) this.connected();
      }, 1000);
      this.stop = () => { clearInterval(beat); b.postMessage({ me, f: JSON.stringify({ ctl: 'bye' }) }); b.close(); };
      addEventListener('pagehide', () => this.close());
      return;
    }
    try { await loadLib(); } catch { return on.fail('Le service de connexion ne répond pas. Réessaie dans un instant.'); }
    const P = host ? new window.Peer!(peerId(code)) : new window.Peer!();
    let conn: PeerConn | null = null;
    let last = Date.now();
    const bind = (c: PeerConn) => {
      conn = c;
      c.on('open', () => { last = Date.now(); this.raw = (f) => { if (c.open) c.send(JSON.stringify(f)); }; this.connected(); });
      c.on('data', (d) => { last = Date.now(); this.receive(JSON.parse(String(d)) as Frame); });
      c.on('close', () => { if (conn === c) this.disconnected(); });
      c.on('error', () => { if (conn === c) this.disconnected(); });
    };
    const dial = () => { if (!P.destroyed && !P.disconnected) bind(P.connect(peerId(code), { reliable: true, serialization: 'raw' })); };
    // Signe de vie toutes les 4 s ; sans nouvelles depuis 15 s, la connexion est perdue et on la rétablit
    const beat = setInterval(() => {
      if (this.up) this.raw({ ctl: 'p', a: this.inSeq });
      if (this.up && Date.now() - last > 15000) { const c = conn; conn = null; this.disconnected(); c?.close(); }
      if (!this.up && this.lostAt) {
        if (Date.now() - this.lostAt > RECONNECT_MS) return this.lost('La connexion avec ton partenaire est perdue.');
        if (P.disconnected && !P.destroyed) P.reconnect(); // notre propre accès au service de connexion
        else if (!host) dial();
      }
    }, 4000);
    this.stop = () => { clearInterval(beat); try { this.raw({ ctl: 'bye' }); } catch { /* fermé */ } setTimeout(() => P.destroy(), 200); };
    addEventListener('pagehide', () => this.close()); // onglet fermé : le partenaire le sait tout de suite
    if (host) P.on('connection', (c: PeerConn) => { if (this.up && conn?.open) return c.close(); bind(c); });
    else P.on('open', () => { if (!conn) dial(); });
    P.on('disconnected', () => { if (!this.closed) setTimeout(() => { if (!P.destroyed && P.disconnected) P.reconnect(); }, 1000); });
    P.on('error', (e: { type: string }) => {
      if (this.closed || this.opened) return; // pendant la partie : la reconnexion fait son travail
      on.fail(e.type === 'peer-unavailable' ? 'Aucune partie avec ce code. Vérifie-le avec ton ami.'
        : e.type === 'unavailable-id' ? 'Ce code est déjà pris. Recrée une partie.'
        : 'La connexion a échoué. Réessaie.');
    });
  }

  /** Tests : coupe la connexion pendant ms millisecondes (les messages envoyés entre-temps se perdent, puis sont rattrapés). */
  simulateDrop(ms: number): void {
    this.dropUntil = Date.now() + ms;
    this.disconnected();
  }

  private lost(why: string): void {
    if (this.closed) return;
    this.close();
    this.on?.fail(why);
  }

  close(): void {
    if (this.closed) return;
    try { this.stop(); } catch { /* déjà fermé */ }
    this.closed = true;
    this.up = false;
  }
}

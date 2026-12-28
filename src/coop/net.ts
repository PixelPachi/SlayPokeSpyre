// Multijoueur : la liaison entre deux joueurs.
// Canal réel : PeerJS (WebRTC, licence MIT, copie locale public/peerjs.min.js), sans serveur de jeu.
// « ?coop-test » dans l'adresse : BroadcastChannel entre deux onglets du même navigateur (tests automatisés).
import { asset } from '../ui/util';

export type Msg = { t: string; [k: string]: unknown };

interface PeerConn { open: boolean; send(d: unknown): void; on(ev: string, f: (x?: unknown) => void): void; close(): void }
interface PeerObj { on(ev: string, f: (x: never) => void): void; connect(id: string, o: unknown): PeerConn; destroy(): void }
declare global { interface Window { Peer?: new (id?: string) => PeerObj } }

const testMode = () => new URLSearchParams(location.search).has('coop-test');
const peerId = (code: string) => `slaypokespyre-coop-${code.toLowerCase()}`;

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

export interface NetHandlers { open(): void; msg(m: Msg): void; fail(reason: string): void }

/** Liaison à deux : l'hôte ouvre la partie avec un code, l'invité s'y connecte. */
export class Net {
  send: (m: Msg) => void = () => {};
  private stop: () => void = () => {};
  private closed = false;

  async open(code: string, host: boolean, on: NetHandlers): Promise<void> {
    if (testMode()) {
      const b = new BroadcastChannel(peerId(code));
      const me = Math.random();
      let up = false;
      this.send = (m) => b.postMessage({ me, m: JSON.stringify(m) });
      this.stop = () => { b.postMessage({ me, m: JSON.stringify({ t: '_bye' }) }); b.close(); };
      b.onmessage = (e) => {
        if (e.data.me === me) return;
        const m = JSON.parse(e.data.m) as Msg;
        if (m.t === '_hi') { if (host && up) return; if (!up) { up = true; this.send({ t: '_hi' }); on.open(); } }
        else if (m.t === '_bye') this.lost(on, 'Ton partenaire a quitté la partie.');
        else if (up) on.msg(m);
      };
      if (!host) this.send({ t: '_hi' });
      addEventListener('pagehide', () => this.close());
      return;
    }
    try { await loadLib(); } catch { return on.fail('Le service de connexion ne répond pas. Réessaie dans un instant.'); }
    const P = host ? new window.Peer!(peerId(code)) : new window.Peer!();
    let last = Date.now();
    const beat = setInterval(() => {
      this.send({ t: '_p' });
      if (Date.now() - last > 20000) this.lost(on, 'La connexion avec ton partenaire est perdue.');
    }, 4000);
    this.stop = () => { clearInterval(beat); P.destroy(); };
    addEventListener('pagehide', () => this.close()); // onglet fermé : le partenaire le sait tout de suite
    const bind = (c: PeerConn) => {
      c.on('open', () => { last = Date.now(); this.send = (m) => { if (c.open) c.send(JSON.stringify(m)); }; on.open(); });
      c.on('data', (d) => { last = Date.now(); const m = JSON.parse(String(d)) as Msg; if (m.t !== '_p') on.msg(m); });
      c.on('close', () => this.lost(on, 'Ton partenaire a quitté la partie.'));
    };
    let taken = false;
    if (host) P.on('connection', (c: PeerConn) => { if (taken) return c.close(); taken = true; bind(c); });
    else P.on('open', () => bind(P.connect(peerId(code), { reliable: true, serialization: 'raw' })));
    P.on('error', (e: { type: string }) => {
      if (this.closed) return;
      on.fail(e.type === 'peer-unavailable' ? 'Aucune partie avec ce code. Vérifie-le avec ton ami.'
        : e.type === 'unavailable-id' ? 'Ce code est déjà pris. Recrée une partie.'
        : 'La connexion a échoué. Réessaie.');
    });
  }

  private lost(on: NetHandlers, why: string): void {
    if (this.closed) return;
    this.close();
    on.fail(why);
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    try { this.stop(); } catch { /* déjà fermé */ }
    this.send = () => {};
  }
}

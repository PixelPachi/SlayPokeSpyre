// Multijoueur : l'état de la partie à deux (qui est l'hôte, le partenaire, les messages en attente).
import type { CharacterId } from '../core/model';
import { Net, type Msg } from './net';

export interface PartnerInfo { name: string; character: CharacterId; skin?: string; dex: number; cogs?: boolean }

type Waiter = { pred: (m: Msg) => boolean; ok: (m: Msg | null) => void };

/** La liaison de la partie en cours (une seule à la fois). */
export class CoopLink {
  /** 0 = hôte (joue en premier), 1 = invité. */
  readonly me: 0 | 1;
  partner: PartnerInfo | null = null;
  dead = false;
  private box: Msg[] = [];
  private waiters: Waiter[] = [];
  private listeners = new Set<(m: Msg) => boolean | void>();
  private deadListeners = new Set<(why: string) => void>();
  private stateListeners = new Set<(s: 'lost' | 'ok') => void>();
  /** La connexion est coupée en ce moment (reconnexion en cours). */
  lagging = false;
  /** Fin de run : le récap du partenaire (reçu avec son message de fin) ; tu as fini toi aussi. */
  fin: Msg | null = null;
  ending = false;

  constructor(readonly net: Net, host: boolean) { this.me = host ? 0 : 1; }

  get host(): boolean { return this.me === 0; }

  send(m: Msg): void { if (!this.dead) this.net.send(m); }

  /** Message reçu : d'abord les écouteurs en direct (combat), puis ceux qui attendent, sinon on le garde. */
  receive(m: Msg): void {
    for (const f of this.listeners) if (f(m)) return;
    const i = this.waiters.findIndex((w) => w.pred(m));
    if (i >= 0) { const [w] = this.waiters.splice(i, 1); w.ok(m); return; }
    this.box.push(m);
  }

  /** Attend un message (déjà reçu ou à venir) ; null si le partenaire est parti. */
  wait(pred: (m: Msg) => boolean): Promise<Msg | null> {
    const i = this.box.findIndex(pred);
    if (i >= 0) return Promise.resolve(this.box.splice(i, 1)[0]);
    if (this.dead) return Promise.resolve(null);
    return new Promise((ok) => this.waiters.push({ pred, ok }));
  }

  /** Écoute en direct (renvoie true pour garder le message pour soi). */
  listen(f: (m: Msg) => boolean | void): () => void {
    this.listeners.add(f);
    // Messages arrivés juste avant (ex. le premier coup du partenaire pendant le chargement du combat)
    const kept = this.box.splice(0);
    for (const m of kept) if (!f(m)) this.box.push(m);
    return () => this.listeners.delete(f);
  }

  onState(f: (s: 'lost' | 'ok') => void): () => void { this.stateListeners.add(f); return () => this.stateListeners.delete(f); }
  netState(s: 'lost' | 'ok'): void { this.lagging = s === 'lost'; for (const f of [...this.stateListeners]) f(s); }

  onDead(f: (why: string) => void): () => void { this.deadListeners.add(f); return () => this.deadListeners.delete(f); }

  /** Le partenaire est parti : tout ce qui l'attendait continue seul. */
  kill(why: string): void {
    if (this.dead) return;
    this.dead = true;
    this.net.close();
    for (const w of this.waiters.splice(0)) w.ok(null);
    for (const f of [...this.deadListeners]) f(why);
  }

  close(): void {
    this.send({ t: 'bye' });
    this.kill('');
  }
}

let current: CoopLink | null = null;
export const coopLink = (): CoopLink | null => current;
export const setCoopLink = (l: CoopLink | null): void => { current = l; };

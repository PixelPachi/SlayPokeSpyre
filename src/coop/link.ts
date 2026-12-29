// Multijoueur : l'état de la partie (qui est l'hôte, les autres joueurs, les messages en attente).
// De 2 à 3 joueurs : l'hôte (joueur 0) relaie les messages de chaque invité aux autres.
import type { CharacterId } from '../core/model';
import type { Msg, Transport } from './net';

export interface PartnerInfo { name: string; character: CharacterId; skin?: string; dex: number; cogs?: boolean }

type Waiter = { pred: (m: Msg) => boolean; ok: (m: Msg | null) => void };

/** La liaison de la partie en cours (une seule à la fois). */
export class CoopLink {
  /** Ta place : 0 = hôte, 1 et 2 = invités (fixée au lancement de la partie). */
  me: number;
  /** Nombre de joueurs au départ. */
  n = 2;
  /** Les joueurs de la partie (ta place comprise). */
  players: (PartnerInfo | null)[] = [];
  /** Joueurs partis en cours de route. */
  readonly gone = new Set<number>();
  dead = false;
  private box: Msg[] = [];
  private waiters: Waiter[] = [];
  private listeners = new Set<(m: Msg) => boolean | void>();
  private deadListeners = new Set<(why: string) => void>();
  private leftListeners = new Set<(who: number) => void>();
  private stateListeners = new Set<(s: 'lost' | 'ok') => void>();
  private goneWaits = new Set<() => void>();
  /** La connexion est coupée en ce moment (reconnexion en cours). */
  lagging = false;
  /** Fin de run : les récaps reçus des autres joueurs ; tu as fini toi aussi. */
  fins = new Map<number, Msg>();
  ending = false;
  /** Hôte : indice de connexion → place du joueur. */
  slotToIdx = new Map<number, number>();

  constructor(readonly net: Transport, host: boolean) { this.me = host ? 0 : 1; }

  get host(): boolean { return this.me === 0; }
  /** Les autres joueurs encore là. */
  others(): number[] { return [...Array(this.n).keys()].filter((i) => i !== this.me && !this.gone.has(i)); }
  /** Le premier autre joueur (pratique à deux). */
  get partner(): PartnerInfo | null { const o = this.others()[0] ?? [...Array(this.n).keys()].find((i) => i !== this.me); return o === undefined ? null : this.players[o] ?? null; }
  /** Fin de run : le premier récap reçu (à deux). */
  get fin(): Msg | null { return [...this.fins.values()][0] ?? null; }

  send(m: Msg): void { if (!this.dead) this.net.send({ ...m, from: this.me }); }

  /** Hôte : un message d'un invité ; on le relaie aux autres invités, puis on le traite. */
  fromGuest(slot: number, m: Msg): void {
    const from = this.slotToIdx.get(slot);
    const msg = from === undefined ? m : { ...m, from };
    if (from !== undefined) this.net.send(msg, slot);
    this.receive(msg);
  }

  /** Message reçu : d'abord les écouteurs en direct (combat), puis ceux qui attendent, sinon on le garde. */
  receive(m: Msg): void {
    if (m.t === 'left') { this.markGone(Number(m.who)); return; }
    for (const f of this.listeners) if (f(m)) return;
    const i = this.waiters.findIndex((w) => w.pred(m));
    if (i >= 0) { const [w] = this.waiters.splice(i, 1); w.ok(m); return; }
    this.box.push(m);
  }

  /** Attend un message (déjà reçu ou à venir) ; null si plus personne n'est là. */
  wait(pred: (m: Msg) => boolean): Promise<Msg | null> {
    const i = this.box.findIndex(pred);
    if (i >= 0) return Promise.resolve(this.box.splice(i, 1)[0]);
    if (this.dead || !this.others().length) return Promise.resolve(null);
    return new Promise((ok) => this.waiters.push({ pred, ok }));
  }

  /** Attend le message de chacun des autres joueurs (ceux qui partent entre-temps ne comptent plus). */
  async waitAll(pred: (m: Msg) => boolean): Promise<Map<number, Msg>> {
    const got = new Map<number, Msg>();
    return new Promise((done) => {
      const check = () => {
        const missing = this.others().filter((i) => !got.has(i));
        if (this.dead || !missing.length) { this.goneWaits.delete(check); for (const k of [...got.keys()]) if (this.gone.has(k)) got.delete(k); done(got); }
      };
      this.goneWaits.add(check);
      const take = (i: number) => {
        void this.wait((m) => Number(m.from) === i && pred(m)).then((m) => { if (m) got.set(i, m); check(); });
      };
      for (const i of this.others()) take(i);
      check();
    });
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
  /** Un joueur est parti (les autres continuent ensemble). */
  onLeft(f: (who: number) => void): () => void { this.leftListeners.add(f); return () => this.leftListeners.delete(f); }

  /** Un joueur est parti : on ne l'attend plus. S'il ne reste personne, la partie à plusieurs s'arrête. */
  markGone(i: number): void {
    if (i === this.me || this.gone.has(i) || i < 0 || i >= this.n) return;
    this.gone.add(i);
    if (this.host) this.net.send({ t: 'left', who: i, from: 0 });
    // Ceux qui attendaient un message de lui
    for (const w of this.waiters.splice(0)) {
      const keep = this.others().length > 0;
      if (keep) this.waiters.push(w); else w.ok(null);
    }
    for (const f of [...this.goneWaits]) f();
    for (const f of [...this.leftListeners]) f(i);
    if (!this.others().length) this.kill(this.host ? 'Tes amis ont quitté la partie.' : 'Ton partenaire a quitté la partie.');
  }

  /** Plus personne avec qui jouer : tout ce qui attendait continue seul. */
  kill(why: string): void {
    if (this.dead) return;
    this.dead = true;
    for (let i = 0; i < this.n; i++) if (i !== this.me) this.gone.add(i);
    this.net.close();
    for (const w of this.waiters.splice(0)) w.ok(null);
    for (const f of [...this.goneWaits]) f();
    for (const f of [...this.deadListeners]) f(why);
  }

  close(): void {
    this.send({ t: 'bye' });
    this.kill('');
  }
}

/** Noms des autres joueurs, pour les phrases (« Caninos », « Caninos et Riolu »). */
export function othersNames(link: CoopLink | null, all = false): string {
  if (!link) return 'ton partenaire';
  const idx = all ? [...Array(link.n).keys()].filter((i) => i !== link.me) : link.others();
  const names = idx.map((i) => link.players[i]?.name).filter(Boolean) as string[];
  if (!names.length) return link.n > 2 ? 'tes amis' : 'ton partenaire';
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}`;
}

let current: CoopLink | null = null;
export const coopLink = (): CoopLink | null => current;
export const setCoopLink = (l: CoopLink | null): void => { current = l; };

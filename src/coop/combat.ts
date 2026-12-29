// Multijoueur (coop) : un combat à deux dans le même moteur.
// Le moteur ne connaît qu'un joueur : chaque joueur a son « contexte » (Pokémon, main, pioche, pouvoirs…)
// qu'on charge dans le combat quand c'est à lui d'agir. Les ennemis, le terrain et le hasard sont partagés.
// Les deux écrans font exactement le même calcul (même graine, mêmes coups dans le même ordre) :
// on n'échange que les coups joués. Les deux joueurs jouent en même temps : l'hôte fixe l'ordre des coups
// (ceux de l'invité passent par lui), puis les ennemis agissent quand vous avez tous les deux fini votre tour.
import { paced } from '../core/settings';
import { DOT_ORDER } from '../core/combat/statuses/dots';
import { Combat } from '../core/combat/engine';
import type { CombatEvent } from '../core/combat/types';
import { tickWalls } from '../core/combat/statuses/walls';
import type { CoopApi } from '../core/combat/coop-api';
import type { Card } from '../core/model';
import { Run } from '../core/run';
import { CHARACTERS } from '../data/characters';
import { skinSprite } from '../data/skins';
import { combatOptions, type CombatViewOpts } from '../core/combat-options';
import type { CombatView, CoopHook } from '../ui/combat-view';
import { asset, esc } from '../ui/util';
import { renderCard } from '../ui/card';
import type { CoopLink } from './link';
import type { Msg } from './net';

/** Ce que les deux joueurs partagent : les ennemis, le terrain, le hasard, le fil des événements. */
const SHARED = new Set([
  'rng', 'enemies', 'phase', 'events', 'log', 'logged', 'nextEnemyUid', 'nextTempUid', 'enemyPower', 'champion', 'championPiles',
  'boss', 'elite', 'fled', 'zoneRule', 'zoneWeather', 'weather', 'terrain', 'weakened', 'timeStop', 'attacker', 'metZorua', 'kitsuneSig',
]);
/** Gestes du joueur envoyés au partenaire (tout le reste se déduit de ces gestes). */
const ACTIONS = ['play', 'pickCard', 'finishPick', 'chooseType', 'chooseTop', 'chooseTag', 'chooseCard', 'useBerry', 'disguiseAs', 'imitateCard', 'dynamax'] as const;
const PATCHED = ['endPlayerTurn', 'enemyAct', 'endEnemyTurn', 'startPlayerTurn', 'checkEnd', 'runMove', 'moveBonus', ...ACTIONS];
for (const k of PATCHED) SHARED.add(k);
SHARED.add('coop');

/** Attaques ennemies qui touchent les deux joueurs (Séisme, Surf, Météores, Hurle-Temps…). */
const AOE = ['ampleur', 'blizzard', 'eboulement', 'eclat-magique', 'eruption', 'detonation', 'destruction', 'meteores', 'seisme', 'surf', 'vent-glace', 'danse-glace',
  'onde-boreale', 'onde-glace', 'onde-originelle', 'pietisol', 'pietinement', 'tempete-florale', 'tempete-verte', 'tranch-herbe', 'vent-violent', 'vent-argente',
  'vent-feerique', 'rayon-infinimax', 'hurle-temps', 'spatio-rift', 'jugement', 'myria-fleches', 'force-chtonienne', 'magma-storm', 'ruee-du-troupeau', 'canon-dynamax',
  'hydromax', 'pyromax', 'lithomax', 'aeromax', 'metallomax', 'choc-meteore', 'draco-meteore', 'tornade', 'telluriforce', 'deflagration', 'surchauffe'];
export const isAoe = (m: { id: string; damage?: number } | undefined): boolean => !!m && m.damage !== undefined && AOE.some((a) => m.id === a || m.id.startsWith(`${a}-`));

/** Les ennemis ont plus de PV à deux. */
export const COOP_HP = 2;
/** … et frappent un peu plus fort (dégâts de leurs attaques). */
export let COOP_DMG = 1.4;
export const setCoopDmg = (x: number): void => { COOP_DMG = x; };

type Ctx = Record<string, unknown>;
type AnyFn = (...a: unknown[]) => unknown;
/** Rythme des animations du tour ennemi (0 dans les tests). */
export const coopTiming = { scale: 1 };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, paced(ms) * coopTiming.scale));

export class CoopCombat implements CoopHook {
  private c!: Combat;
  private view!: CombatView;
  private ctx: [Ctx, Ctx] = [{}, {}];
  private loaded: 0 | 1 = 0;
  /** À qui de jouer (0 = hôte, 1 = invité). */
  /** L'invité a demandé la fin de son tour (en attente de l'hôte). */
  private endSent = false;
  private done = [false, false];
  private ko = [false, false];
  private gone = false;
  private applying = false;
  private depth = 0;
  private anim = false;
  private pumping = false;
  private queue: Msg[] = [];
  private lastAttacks = [0, 0];
  /** Qui a posé chaque statut de dégâts sur chaque ennemi (« uid:statut »). */
  private dots = new Map<string, Set<0 | 1>>();
  private addDot(uid: number, status: string, who: 0 | 1): void {
    const k = `${uid}:${status}`;
    const set = this.dots.get(k) ?? new Set<0 | 1>();
    set.add(who);
    this.dots.set(k, set);
  }
  /** Bonbon Cœur déjà utilisé ce combat (par son porteur). */
  private heartUsed = [false, false];
  private inEnemy = false;
  private orig: Record<string, AnyFn> = {};
  private unlisten: (() => void) | null = null;
  private unDead: (() => void) | null = null;
  private partnerName: string;
  private partnerSprite: string;

  constructor(private link: CoopLink, private partnerRun: Record<string, unknown>, private key: string) {
    const ch = partnerRun.character as keyof typeof CHARACTERS;
    const form = partnerRun.form as { dex: number; name: string } | null | undefined;
    this.partnerName = link.partner?.name ?? form?.name ?? CHARACTERS[ch].name;
    this.partnerSprite = skinSprite(form?.dex ?? CHARACTERS[ch].dex[0], partnerRun.skin as string | undefined);
  }

  private get me(): 0 | 1 { return this.link.me; }
  private get other(): 0 | 1 { return this.link.me === 0 ? 1 : 0; }
  private alive(i: number): boolean { return !this.ko[i] && !(this.gone && i === this.other); }

  // ——— Contextes ———

  private snapshot(o: Combat): Ctx {
    const out: Ctx = {};
    for (const k of Object.keys(o)) if (!SHARED.has(k)) out[k] = (o as unknown as Ctx)[k];
    return out;
  }

  private swapTo(i: 0 | 1): void {
    if (this.loaded === i) return;
    const c = this.c as unknown as Ctx;
    const cur = this.ctx[this.loaded], next = this.ctx[i];
    const keys = new Set([...Object.keys(c), ...Object.keys(next)].filter((k) => !SHARED.has(k)));
    for (const k of keys) cur[k] = c[k];
    for (const k of keys) { if (k in next) c[k] = next[k]; else delete c[k]; }
    this.loaded = i;
  }

  /** Le Pokémon du partenaire, tel qu'il est en ce moment. */
  private partnerFighter(): { hp: number; maxHp: number; block: number; statuses: Record<string, number> } {
    const ctx = this.loaded === this.other ? (this.c as unknown as Ctx) : this.ctx[this.other];
    return ctx.player as { hp: number; maxHp: number; block: number; statuses: Record<string, number> };
  }

  // ——— Construction ———

  build(run: Run, opts: CombatViewOpts): Combat {
    const runs: Run[] = [];
    runs[this.me] = run;
    runs[this.other] = Run.fromJSON(this.partnerRun);
    // Toujours dans le même ordre (hôte puis invité) : les deux écrans obtiennent exactement le même combat
    const a = new Combat(combatOptions(runs[0], opts));
    const b = new Combat(combatOptions(runs[1], opts));
    // Lettre Cœur : l'allié de celui qui le tient pioche 1 carte de plus au début du combat
    const link = (x: Combat, holder: Run) => { if (holder.relics.includes('lettre-coeur')) { x.handDraw = true; x.draw(1); x.handDraw = false; } };
    link(a, runs[1]); link(b, runs[0]);
    this.c = a;
    this.ctx = [this.snapshot(a), this.snapshot(b)];
    this.loaded = 0;
    // Les effets de début de combat du partenaire (Carton Rouge, statuts posés…) touchent aussi les ennemis partagés :
    // on compare ses ennemis à ceux d'un combat sans ses objets tenus, et on reporte la différence
    const base = new Combat({ ...combatOptions(runs[1], opts), relics: [] });
    const base0 = new Combat({ ...combatOptions(runs[0], opts), relics: [] });
    a.enemies.forEach((e, k) => {
      const eb = b.enemies[k], e0 = base.enemies[k];
      if (!eb || !e0) return;
      // Qui a posé les statuts de dégâts de départ (Pierre Plante…) : pour savoir qui en profite
      for (const st of DOT_ORDER) {
        if ((e.statuses[st] ?? 0) > (base0.enemies[k]?.statuses[st] ?? 0)) this.addDot(e.uid, st, 0);
        if ((eb.statuses[st] ?? 0) > (e0.statuses[st] ?? 0)) this.addDot(e.uid, st, 1);
      }
      e.hp = Math.max(1, e.hp - Math.max(0, e0.hp - eb.hp));
      for (const [st, v] of Object.entries(eb.statuses)) { const d = (v ?? 0) - (e0.statuses[st as keyof typeof e0.statuses] ?? 0); if (d) e.statuses[st as keyof typeof e.statuses] = (e.statuses[st as keyof typeof e.statuses] ?? 0) + d; }
    });
    // Plus de PV à deux : les dégâts déjà subis (Carton Rouge…) restent les mêmes, ils ne grossissent pas avec les PV
    for (const e of a.enemies) { const lost = e.maxHp - e.hp; e.maxHp = Math.round(e.maxHp * COOP_HP); e.hp = Math.max(1, e.maxHp - lost); }
    this.patch();
    (a as unknown as { coop: CoopApi }).coop = this.api();
    if (this.me === 1) { a.events.length = 0; this.swapTo(1); }
    return a;
  }

  attach(view: CombatView): void {
    this.view = view;
    const v = view as unknown as { render: () => void; endTurn: () => Promise<void>; busy: boolean; destroy: () => void };
    const render = v.render.bind(v);
    v.render = () => { render(); this.decorate(); };
    const endTurn = v.endTurn.bind(v);
    v.endTurn = async () => {
      if (!this.myTurn()) return;
      this.anim = true;
      try { await endTurn(); } finally { this.anim = false; this.updateTurn(); void this.pump(); }
    };
    // Voir la main du partenaire (lecture seule)
    (view as unknown as { el?: HTMLElement }).el?.addEventListener('click', (ev) => {
      if (!(ev.target as HTMLElement).closest('.coop-peek')) return;
      ev.stopPropagation();
      this.showPartnerHand();
    });
    const destroy = v.destroy.bind(v);
    v.destroy = () => { this.detach(); destroy(); };
    this.unlisten = this.link.listen((m) => {
      if ((m.t !== 'cb' && m.t !== 'req') || m.k !== this.key) return false;
      this.queue.push(m);
      void this.pump();
      return true;
    });
    this.unDead = this.link.onDead(() => this.partnerLeft());
    if (this.link.dead) this.partnerLeft();
    this.updateTurn();
  }

  private detach(): void {
    this.unlisten?.(); this.unlisten = null;
    this.unDead?.(); this.unDead = null;
  }

  private patch(): void {
    const c = this.c as unknown as Record<string, AnyFn>;
    for (const k of PATCHED) this.orig[k] = (c[k] as AnyFn).bind(this.c);
    for (const name of ACTIONS) {
      c[name] = (...args: unknown[]) => {
        if (this.applying || this.depth > 0) return this.orig[name](...args);
        const yes = name === 'play' || name === 'useBerry' || name === 'disguiseAs' || name === 'imitateCard';
        if (!this.myTurn()) return yes ? false : undefined;
        const pre = { gribouillePick: this.c.gribouillePick };
        // Invité : l'hôte décide de l'ordre des coups ; le coup s'appliquera quand il le renverra
        if (!this.authority()) { this.link.send({ t: 'req', k: this.key, fn: name, args, pre }); return yes ? true : undefined; }
        this.depth++;
        let r: unknown;
        try { r = this.orig[name](...args); } finally { this.depth--; }
        this.link.send({ t: 'cb', k: this.key, actor: this.me, fn: name, args, pre });
        this.victoryRevive();
        return r;
      };
    }
    c.endPlayerTurn = () => {
      if (!this.applying) {
        if (!this.myTurn()) return;
        if (!this.authority()) { this.link.send({ t: 'req', k: this.key, fn: 'end', args: [] }); this.endSent = true; this.updateTurn(); return; }
        this.link.send({ t: 'cb', k: this.key, actor: this.me, fn: 'end', args: [] });
      }
      this.turnEnd();
      this.victoryRevive();
    };
    c.checkEnd = () => {
      const cb = this.c;
      if (cb.phase === 'victoire' || cb.phase === 'defaite') return;
      if (cb.player.hp <= 0) {
        // Bonbon Cœur (objet de ton allié) : une fois par combat, tu te relèves aussitôt
        const o: 0 | 1 = this.loaded === 0 ? 1 : 0;
        const oc = this.ctx[o] as { relics?: Set<string>; stats?: { ach?: Record<string, number> } };
        if (!this.heartUsed[o] && this.alive(o) && oc.relics?.has('bonbon-coeur')) {
          this.heartUsed[o] = true;
          cb.player.hp = Math.max(1, Math.ceil(cb.player.maxHp * 0.25));
          cb.events.push({ type: 'player-move', name: 'Bonbon Cœur : relevé par ton allié !' });
          const a = (oc.stats!.ach ??= {}); a['coop-releve'] = (a['coop-releve'] ?? 0) + 1;
          return;
        }
        this.ko[this.loaded] = true;
        cb.achAdd('coop-ko');
        if (![0, 1].some((i) => this.alive(i))) cb.phase = 'defaite';
        else if (cb.aliveEnemies().length === 0) cb.phase = 'victoire';
        return;
      }
      this.orig.checkEnd();
    };
    c.enemyAct = (uid: unknown) => {
      const alive = ([0, 1] as const).filter((i) => this.alive(i));
      if (!alive.length) return;
      const t = alive.length > 1 ? (this.c.rng.next() < 0.5 ? 0 : 1) : alive[0];
      this.inEnemy = true;
      try { this.asActor(t, () => this.orig.enemyAct(uid)); } finally { this.inEnemy = false; }
      this.home();
    };
    c.moveBonus = (e: unknown, m: unknown) => (this.orig.moveBonus(e, m) as number) + Math.round(((m as { damage?: number }).damage ?? 0) * (COOP_DMG - 1));
    c.runMove = (e: unknown, uid: unknown, mv: unknown, frozen: unknown) => {
      this.orig.runMove(e, uid, mv, frozen);
      const m = mv as { id: string; damage?: number };
      if (!this.inEnemy || !isAoe(m) || this.c.phase !== 'ennemi') return;
      const cur = this.loaded, o: 0 | 1 = cur === 0 ? 1 : 0;
      if (!this.alive(o)) return;
      const strip = { ...(mv as object), block: undefined, heal: undefined, mega: undefined, talent: undefined, meteo: undefined, escalate: undefined };
      this.asActor(o, () => this.orig.runMove(e, uid, strip, frozen));
      this.swapTo(cur);
    };
    c.endEnemyTurn = () => {
      const cb = this.c as unknown as Record<string, unknown>;
      if (this.c.phase !== 'ennemi') return;
      const alive = ([0, 1] as const).filter((i) => this.alive(i));
      const first = alive[0] ?? this.me;
      const sp = cb.startPlayerTurn;
      cb.startPlayerTurn = () => {};
      try { this.asActor(first, () => this.orig.endEnemyTurn()); } finally { cb.startPlayerTurn = sp; }
      for (const i of alive.slice(1)) this.asActor(i, () => tickWalls(this.c));
      if (this.c.phase === 'ennemi') (cb.startPlayerTurn as AnyFn)();
      this.home();
    };
    c.startPlayerTurn = () => {
      const alive = ([0, 1] as const).filter((i) => this.alive(i));
      for (const i of alive) {
        this.asActor(i, () => this.orig.startPlayerTurn());
        if (this.c.phase === 'defaite' || this.c.phase === 'victoire') break;
      }
      this.done = [!this.alive(0), !this.alive(1)];
      this.endSent = false;
      if (this.c.phase !== 'defaite' && this.c.phase !== 'victoire') this.c.phase = 'joueur';
      this.home();
    };
  }

  /** Les cartes de coopération : agir sur l'allié de celui qui joue. */
  private api(): CoopApi {
    const ally = (): 0 | 1 => (this.loaded === 0 ? 1 : 0);
    return {
      withAlly: (fn) => {
        const a = ally(), cur = this.loaded;
        if (!this.alive(a)) return false;
        this.asActor(a, fn);
        this.swapTo(cur);
        return true;
      },
      allyKo: () => this.ko[ally()] && !(this.gone && ally() === this.other),
      reviveAlly: (pct) => {
        const a = ally(), cur = this.loaded;
        if (!this.ko[ally()] || (this.gone && a === this.other)) return false;
        this.swapTo(a);
        this.c.player.hp = Math.max(1, Math.ceil(this.c.player.maxHp * pct / 100));
        this.swapTo(cur);
        this.ko[a] = false;
        this.done[a] = true; // il reprend la main au prochain tour
        this.c.achAdd('coop-releve');
        return true;
      },
      allyCards: () => {
        const a = ally();
        const ctx = this.loaded === a ? (this.c as unknown as Ctx) : this.ctx[a];
        return [...(ctx.hand as Card[]), ...(ctx.drawPile as Card[]), ...(ctx.discardPile as Card[])];
      },
      allyLastAttacks: () => this.lastAttacks[ally()],
      markDot: (uid, status, fresh) => {
        if (fresh) this.dots.delete(`${uid}:${status}`);
        this.addDot(uid, status, this.loaded);
      },
      dotOwners: (uid, status) => [...(this.dots.get(`${uid}:${status}`) ?? [])].sort(),
      playerAlive: (i) => this.alive(i),
      asPlayer: <T,>(i: 0 | 1, fn: () => T): T => {
        if (i === this.loaded) return fn();
        const cur = this.loaded;
        let out!: T;
        this.asActor(i, () => { out = fn(); });
        this.swapTo(cur);
        return out;
      },
      allyAttacksNow: () => {
        const a = ally();
        const ctx = this.loaded === a ? (this.c as unknown as Ctx) : this.ctx[a];
        return Number(ctx.attacksThisTurn ?? 0);
      },
    };
  }

  /** Fait agir un joueur : on charge son contexte, et ses effets visuels vont sur son Pokémon. */
  private asActor(i: 0 | 1, f: () => void): void {
    this.swapTo(i);
    const start = this.c.events.length;
    f();
    if (i !== this.me) this.convertEvents(start);
    else for (const e of this.c.events.slice(start)) (e as { mine?: boolean }).mine = true; // les tiens, même au milieu d'une action du partenaire
  }

  /** Retour à son propre contexte (au repos, l'écran montre toujours ton Pokémon). */
  private home(): void {
    this.swapTo(this.me);
    this.victoryRevive();
  }

  /** Victoire alors que l'un de vous était K.O. : son partenaire le relève (pareil sur les deux écrans). */
  private victoryRevive(): void {
    if (this.c.phase !== 'victoire' || this.loaded !== this.me) return;
    for (const p of [this.c.player, this.ctx[this.other].player as typeof this.c.player]) if (p && p.hp <= 0) p.hp = Math.max(1, Math.ceil(p.maxHp * 0.3));
  }

  /** Fin du tour du joueur chargé : au tour du partenaire, ou aux ennemis si tout le monde a joué. */
  private turnEnd(): void {
    const i = this.loaded;
    const blocks = this.c.enemies.map((e) => e.block);
    this.lastAttacks[i] = this.c.attacksThisTurn;
    // Copain Ball : ton allié gagne de la Protection à la fin de ton tour
    if (this.c.has('copain-ball')) {
      const a: 0 | 1 = i === 0 ? 1 : 0;
      if (this.alive(a)) { this.asActor(a, () => this.c.gainBlock(this.c.player, 'player', 4)); this.swapTo(i); this.c.achAdd('coop-bouclier', 4); }
    }
    this.orig.endPlayerTurn();
    if (this.c.phase === 'victoire' || this.c.phase === 'defaite') return;
    this.done[i] = true;
    const next: 0 | 1 = i === 0 ? 1 : 0;
    if (this.alive(next) && !this.done[next]) {
      this.c.enemies.forEach((e, k) => { e.block = blocks[k]; }); // la Protection des ennemis tient jusqu'à leur tour
      this.c.phase = 'joueur';
    }
  }

  private myTurn(): boolean {
    return this.c.phase === 'joueur' && !this.done[this.me] && !this.endSent && this.alive(this.me) && this.loaded === this.me;
  }

  /** Qui fixe l'ordre des coups : l'hôte (ou toi, si ton partenaire est parti). */
  private authority(): boolean { return this.me === 0 || this.gone; }

  // ——— Coups du partenaire ———

  private async pump(): Promise<void> {
    if (this.pumping) return;
    this.pumping = true;
    try {
      while (this.queue.length && !this.anim) {
        // Tu es en train de viser avec une carte : le coup du partenaire attend que tu la lâches
        if ((this.view as unknown as { drag?: unknown }).drag) { setTimeout(() => void this.pump(), 150); break; }
        const m = this.queue.shift()!;
        await this.apply(m);
      }
    } finally { this.pumping = false; }
  }

  private async apply(m: Msg): Promise<void> {
    const c = this.c as unknown as Record<string, AnyFn>;
    if (this.c.phase === 'victoire' || this.c.phase === 'defaite') return;
    const fn = String(m.fn), args = [...((m.args as unknown[]) ?? [])];
    const actor: 0 | 1 = m.t === 'req' ? 1 : (Number(m.actor) === 1 ? 1 : 0);
    if (m.t === 'req' && !this.authority()) return;
    if (m.t === 'cb' && this.me === 0 && !this.gone) return; // l'hôte a déjà joué ces coups
    if (m.t === 'req' && this.done[actor] && fn !== 'end') return;
    let played: import('../core/model').CardDef | null = null;
    // Coup demandé par l'invité : l'hôte vérifie qu'il est encore possible (la cible a pu tomber entre-temps)
    this.swapTo(actor);
    let ok = true;
    if (fn === 'play') {
      const k = this.c.hand.find((x) => x.uid === args[0]);
      if (k) played = this.c.def(k);
      // seul l'hôte vérifie ; un coup qu'il renvoie est toujours rejoué tel quel
      if (m.t === 'req') {
        if (!k || !this.c.canPlay(k) || this.c.phase !== 'joueur') ok = false;
        else if (args[1] !== undefined && !this.c.aliveEnemies().some((e) => e.uid === args[1])) args[1] = this.c.aliveEnemies()[0]?.uid;
      }
    }
    if (fn === 'end' && this.done[actor]) ok = false;
    this.swapTo(this.me);
    if (!ok) return;
    if (m.t === 'req') this.link.send({ t: 'cb', k: this.key, actor, fn, args, pre: m.pre });
    this.applying = true;
    try {
      this.asActor(actor, () => {
        const pre = m.pre as { gribouillePick?: number | null } | undefined;
        if (pre && 'gribouillePick' in pre) this.c.gribouillePick = pre.gribouillePick ?? null;
        if (fn === 'end') this.turnEnd(); else c[fn](...args);
      });
    } catch (e) { console.error('coop', e); } finally { this.applying = false; }
    this.home();
    if (played && actor !== this.me) this.cardQueue.push(played); // petite carte au-dessus de ton partenaire (sans cacher le terrain)
    this.refresh();
    if (fn === 'end' && this.c.phase === 'ennemi') await this.enemyPhase();
    this.updateTurn();
  }

  /** Tour des ennemis lancé par la fin de tour du partenaire (le même déroulé que l'écran de combat). */
  private async enemyPhase(): Promise<void> {
    this.anim = true;
    this.setBusy(true);
    try {
      for (const e of this.c.aliveEnemies()) {
        await sleep(700);
        if (this.c.phase !== 'ennemi') break;
        this.c.enemyAct(e.uid);
        this.refresh();
        await sleep(350);
      }
      await sleep(420);
      this.c.endEnemyTurn();
      this.refresh();
    } finally { this.anim = false; }
  }

  /** Effets visuels d'une action du partenaire : ce qui touche « le joueur » s'affiche sur son Pokémon. */
  private convertEvents(start: number): void {
    const ev = this.c.events;
    const mine = ev.splice(start);
    for (const e of mine) {
      if ((e as { mine?: boolean }).mine) { ev.push(e); continue; }
      const t = (e as { target?: unknown }).target;
      if (t === 'player' || t === 'bebe' || t === 'allie') { this.partnerFx(e); continue; }
      if (e.type === 'player-move') { this.partnerFx(e); continue; }
      if (['aura', 'energy', 'card-added', 'card-exhausted', 'relic', 'power', 'chroma', 'duo-swap', 'sweet'].includes(e.type)) continue;
      ev.push(e);
    }
  }

  private fxQueue: { text: string; cls: string }[] = [];
  private cardQueue: import('../core/model').CardDef[] = [];
  private partnerFx(e: CombatEvent): void {
    const n = (e as { amount?: number }).amount ?? 0;
    if (e.type === 'damage' && n > 0) this.fxQueue.push({ text: `−${n}`, cls: 'dmg' });
    else if (e.type === 'hp-loss' && n > 0) this.fxQueue.push({ text: `−${n}`, cls: 'dmg' });
    else if (e.type === 'heal' && n > 0) this.fxQueue.push({ text: `+${n}`, cls: 'heal' });
    else if (e.type === 'block' && n > 0) this.fxQueue.push({ text: `🛡 ${n}`, cls: 'block' });
    else if (e.type === 'player-move') this.fxQueue.push({ text: e.name, cls: 'move' });
    else if (e.type === 'ko') this.fxQueue.push({ text: 'K.O.', cls: 'dmg' });
  }

  private refresh(): void {
    (this.view as unknown as { refresh: () => void }).refresh();
  }

  private setBusy(b: boolean): void {
    const v = this.view as unknown as { busy: boolean; el?: HTMLElement };
    v.busy = b;
    // Le bouton « Fin du tour » suit tout de suite (sans attendre le prochain affichage complet)
    const btn = v.el?.querySelector<HTMLButtonElement>('.end-turn');
    if (btn && this.c.phase === 'joueur') btn.disabled = b;
  }

  /** Après chaque changement de tour : bloque ou débloque tes cartes, et le bandeau du tour. */
  private updateTurn(): void {
    if (!this.view) return;
    const over = this.c.phase === 'victoire' || this.c.phase === 'defaite';
    if (over) { this.detach(); return; }
    if (!this.anim) this.setBusy(!this.myTurn());
    this.decorate();
    // Étourdi (ou tour passé) : le tour se termine tout seul quand vient ton tour
    if (this.myTurn() && this.c.skipTurn && !this.anim) setTimeout(() => void (this.view as unknown as { endTurn: () => Promise<void> }).endTurn(), 900);
  }

  // ——— Affichage du partenaire ———

  private decorate(): void {
    const root = (this.view as unknown as { el: HTMLElement }).el;
    const field = root?.querySelector('.field');
    if (!field) return;
    const p = this.partnerFighter();
    const pKo = !this.alive(this.other);
    let el = field.querySelector<HTMLElement>('.coop-partner');
    if (!el) { el = document.createElement('div'); el.className = 'fighter allie coop-partner'; field.appendChild(el); }
    const theirTurn = this.c.phase === 'joueur' && !this.done[this.other] && !pKo;
    el.classList.toggle('their-turn', theirTurn);
    el.classList.toggle('dead', pKo);
    const st = Object.entries(p.statuses ?? {}).filter(([, v]) => (v ?? 0) > 0).slice(0, 5);
    el.innerHTML = `
      ${pKo ? '' : `<button class="coop-peek" data-tip="Voir la main de ${esc(this.partnerName)}">👁 Main</button>`}
      <div class="coop-name">${esc(this.partnerName)}${this.gone ? ' <small>(parti)</small>' : ''}</div>
      <img class="sprite allie-sprite" src="${asset(this.partnerSprite)}" alt="">
      ${pKo ? `<span class="bebe-ko">${this.gone ? 'Déconnecté' : 'K.O.'}</span>` : `
      <div class="hpbar small">
        ${p.block > 0 ? `<div class="block-badge">${p.block}</div>` : ''}
        <div class="hp-track"><div class="hp-fill" style="width:${Math.max(0, (p.hp / p.maxHp) * 100)}%;background:var(--hp-green)"></div></div>
        <div class="hp-text">${p.hp}/${p.maxHp}</div>
      </div>
      ${st.length ? `<div class="coop-status">${st.map(([k, v]) => `<span>${esc(k)} ${v}</span>`).join('')}</div>` : ''}`}`;
    // Les effets vont dans la couche d'animations (elle n'est pas redessinée), au-dessus de ton partenaire
    const fxLayer = (this.view as unknown as { fx?: HTMLElement }).fx;
    const host = fxLayer ?? el;
    const pr = el.getBoundingClientRect(), hr = host.getBoundingClientRect();
    const place = (n: HTMLElement) => { if (fxLayer) { n.style.position = 'absolute'; n.style.left = `${pr.left - hr.left + pr.width / 2}px`; n.style.top = `${pr.top - hr.top}px`; } };
    for (const d of this.cardQueue.splice(0)) {
      const box = document.createElement('div');
      box.className = 'coop-played';
      box.innerHTML = renderCard(d);
      place(box);
      host.appendChild(box);
      setTimeout(() => box.classList.add('out'), 1300);
      setTimeout(() => box.remove(), 1700);
    }
    for (const f of this.fxQueue.splice(0)) {
      const d = document.createElement('div');
      d.className = `coop-fx ${f.cls}`;
      d.textContent = f.text;
      place(d);
      if (fxLayer) d.style.left = `${pr.left - hr.left + pr.width * (0.2 + Math.random() * 0.6)}px`; else d.style.left = `${20 + Math.random() * 60}%`;
      host.appendChild(d);
      setTimeout(() => d.remove(), 1600);
    }
    // Attaques de zone : un badge sur l'intention des ennemis qui toucheront les deux joueurs
    for (const e of this.c.enemies) {
      const el2 = root.querySelector(`.fighter.enemy[data-who="${e.uid}"] .intent`);
      if (el2 && e.hp > 0 && isAoe(e.intent) && !el2.querySelector('.coop-aoe')) el2.insertAdjacentHTML('beforeend', '<em class="coop-aoe" data-tip="Attaque de zone : elle touche les deux joueurs !">⚠ Les deux</em>');
    }
    // Bandeau du tour
    let ban = root.querySelector<HTMLElement>('.coop-turn');
    if (!ban) { ban = document.createElement('div'); ban.className = 'coop-turn'; root.appendChild(ban); }
    const over = this.c.phase === 'victoire' || this.c.phase === 'defaite';
    ban.style.display = over ? 'none' : '';
    ban.className = `coop-turn ${this.myTurn() ? 'mine' : ''}`;
    ban.textContent = !this.alive(this.me) ? `Tu es K.O. : ${this.partnerName} continue le combat !`
      : this.c.phase === 'ennemi' ? 'Tour des ennemis…'
      : this.myTurn() ? (theirTurn ? `À vous deux de jouer ! (${this.partnerName} joue aussi)` : 'À toi de jouer !')
      : `Tour terminé : ${this.partnerName} finit le sien…`;
    root.classList.toggle('coop-wait', !this.myTurn() && !over);
    root.classList.toggle('coop-me-ko', !this.alive(this.me) && !over);
  }

  /** La main de ton partenaire, ses PA et ses piles (pour vous coordonner). */
  private showPartnerHand(): void {
    if (this.applying || this.loaded !== this.me) return;
    this.swapTo(this.other);
    const c = this.c;
    const cards = c.hand.map((k) => c.def(k));
    const info = { energy: c.player.energy, max: c.player.maxEnergy, draw: c.drawPile.length, discard: c.discardPile.length, exhaust: c.exhaustPile.length };
    this.swapTo(this.me);
    const root = (this.view as unknown as { root: HTMLElement }).root;
    root.querySelector('.coop-hand')?.remove();
    const box = document.createElement('div');
    box.className = 'coop-hand';
    box.innerHTML = `<div class="coop-hand-panel"><h3>La main de ${esc(this.partnerName)}</h3>
      <p>⚡ ${info.energy} / ${info.max} PA · Pioche ${info.draw} · Défausse ${info.discard}${info.exhaust ? ` · Épuisées ${info.exhaust}` : ''}${this.done[this.other] ? ' · <b>a fini son tour</b>' : ''}</p>
      <div class="coop-hand-cards">${cards.length ? cards.map((d) => renderCard(d)).join('') : '<i>Aucune carte en main.</i>'}</div>
      <button class="btn coop-hand-close">Fermer</button></div>`;
    box.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === box || (e.target as HTMLElement).closest('.coop-hand-close')) box.remove(); });
    root.appendChild(box);
  }

  /** Le partenaire est parti : s'il jouait, son tour se termine ; tu continues seul. */
  private partnerLeft(): void {
    if (this.gone || !this.c) return;
    const playing = this.c.phase === 'joueur';
    // Son tour se termine (s'il n'avait pas fini), et ta fin de tour demandée s'applique ici
    this.applying = true;
    try {
      if (playing && !this.done[this.other]) this.asActor(this.other, () => this.turnEnd());
      if (this.c.phase === 'joueur' && this.endSent && !this.done[this.me]) this.asActor(this.me, () => this.turnEnd());
    } finally { this.applying = false; }
    this.home();
    this.gone = true;
    this.ko[this.other] = true;
    this.endSent = false;
    this.queue = this.queue.filter(() => false);
    this.refresh();
    if (this.c.phase === 'ennemi') void this.enemyPhase().then(() => this.updateTurn());
    else this.updateTurn();
  }

}

// Multijoueur (coop) : un combat à deux ou à trois dans le même moteur.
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
import { ENEMY_DEFS } from '../data/enemies';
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

/** Les ennemis ont plus de PV à plusieurs (×2 à deux, ×3,5 à trois ; réglé par simulations, scripts/sim-coop3.ts). */
export const COOP_HP = 2;
export let COOP_HP3 = 3.5;
export const coopHp = (n: number): number => (n >= 3 ? COOP_HP3 : COOP_HP);
/** … et frappent un peu plus fort (dégâts de leurs attaques). */
export let COOP_DMG = 1.4;
export let COOP_DMG3 = 1.8;
export const setCoopDmg = (x: number, x3 = COOP_DMG3, hp3 = COOP_HP3): void => { COOP_DMG = x; COOP_DMG3 = x3; COOP_HP3 = hp3; };

type Ctx = Record<string, unknown>;
type AnyFn = (...a: unknown[]) => unknown;
/** Rythme des animations du tour ennemi (0 dans les tests). */
export const coopTiming = { scale: 1 };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, paced(ms) * coopTiming.scale));

/** Vide transparent au-dessus et en dessous du Pokémon dans son image (fractions), calculé une fois par image. */
const BOX = new Map<string, [number, number]>();
function spriteBox(src: string, onReady: () => void): [number, number] {
  const known = BOX.get(src);
  if (known) return known;
  BOX.set(src, [0.22, 0.2]);
  const img = new Image();
  img.onload = () => {
    try {
      const cv = document.createElement('canvas');
      cv.width = img.width; cv.height = img.height;
      const g = cv.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, img.width, img.height).data;
      const rowHas = (y: number) => { for (let x = 0; x < img.width; x++) if (d[(y * img.width + x) * 4 + 3] > 20) return true; return false; };
      let top = 0; while (top < img.height - 1 && !rowHas(top)) top++;
      let bot = img.height - 1; while (bot > top && !rowHas(bot)) bot--;
      BOX.set(src, [top / img.height, (img.height - 1 - bot) / img.height]);
      onReady();
    } catch { /* image d'une autre origine : valeurs par défaut */ }
  };
  img.src = src;
  return BOX.get(src)!;
}

export class CoopCombat implements CoopHook {
  private c!: Combat;
  private view!: CombatView;
  private ctx: Ctx[] = [];
  private loaded = 0;
  /** Nombre de joueurs du combat. */
  private n: number;
  /** À qui de jouer (0 = hôte, 1 = invité). */
  /** L'invité a demandé la fin de son tour (en attente de l'hôte). */
  private endSent = false;
  private done: boolean[];
  private ko: boolean[];
  /** Joueurs partis en cours de combat. */
  private left = new Set<number>();
  private applying = false;
  private depth = 0;
  private anim = false;
  private pumping = false;
  private queue: Msg[] = [];
  private lastAttacks: number[];
  /** Qui a posé chaque statut de dégâts sur chaque ennemi (« uid:statut »). */
  private dots = new Map<string, Set<number>>();
  private addDot(uid: number, status: string, who: number): void {
    const k = `${uid}:${status}`;
    const set = this.dots.get(k) ?? new Set<number>();
    set.add(who);
    this.dots.set(k, set);
  }
  /** Bonbon Cœur déjà utilisé ce combat (par son porteur). */
  private heartUsed: boolean[];
  private inEnemy = false;
  private orig: Record<string, AnyFn> = {};
  private unlisten: (() => void) | null = null;
  private unDead: (() => void) | null = null;
  /** Trace des coups (pour retrouver une désynchronisation en test) : coup, joueur, état après. */
  trace: string[] = [];
  private mark(fn: string, actor: number, args: unknown[]): void {
    if (this.trace.length > 400) this.trace.splice(0, 100);
    const c = this.c;
    this.trace.push(`${actor}:${fn}(${JSON.stringify(args)}) ph=${c.phase} en=${c.enemies.map((e) => `${e.hp}/${e.block}`).join(',')} rng=${JSON.stringify(c.rng.snapshot)} hp=${this.all.map((i) => (this.ctxOf(i).player as { hp: number }).hp).join(',')}`);
  }
  private names: string[] = [];
  private sprites: string[] = [];
  private skins: (string | undefined)[] = [];

  /** partnerRuns : la run de chaque autre joueur, par place (0 = hôte). */
  constructor(private link: CoopLink, private partnerRuns: Record<number, Record<string, unknown>>, private key: string) {
    this.n = Math.max(2, ...Object.keys(partnerRuns).map((k) => Number(k) + 1), link.me + 1);
    this.done = Array(this.n).fill(false);
    this.ko = Array(this.n).fill(false);
    this.lastAttacks = Array(this.n).fill(0);
    this.heartUsed = Array(this.n).fill(false);
    for (let i = 0; i < this.n; i++) {
      const pr = partnerRuns[i];
      if (!pr) { if (i !== link.me) this.left.add(i); continue; }
      const ch = pr.character as keyof typeof CHARACTERS;
      const form = pr.form as { dex: number; name: string } | null | undefined;
      this.names[i] = link.players[i]?.name ?? form?.name ?? CHARACTERS[ch].name;
      this.sprites[i] = skinSprite(form?.dex ?? CHARACTERS[ch].dex[0], pr.skin as string | undefined);
      this.skins[i] = pr.skin as string | undefined;
    }
  }

  private get me(): number { return this.link.me; }
  /** Marges du sprite d'un partenaire : son nom juste au-dessus de sa tête et ses PV juste sous ses pieds,
   *  quelle que soit sa taille (un Pokémon évolué remplit bien plus son image qu'un bébé). */
  private spriteMargins(src: string): string {
    const SIZE = 170;
    const b = spriteBox(src, () => this.decorate());
    return `margin:${Math.round(-b[0] * SIZE + 4)}px -10px ${Math.round(-b[1] * SIZE + 2)}px`;
  }

  /** Le sprite d'un partenaire tel qu'il est maintenant (évolution, Charmilly avec sa crème et son ornement, Méga…). */
  private spriteOf(o: number): string {
    const p = this.ctx[o] ? (this.ctxOf(o).player as { dex?: number } | undefined) : undefined;
    const mega = this.ctx[o] && (this.ctxOf(o) as { playerMega?: boolean }).playerMega;
    if (mega && p?.dex === 235) return 'sprites/pokemon/mega-quelorior.png';
    return p?.dex ? skinSprite(p.dex, this.skins[o]) : this.sprites[o] ?? '';
  }
  /** Les autres joueurs du combat (encore là ou non). */
  private get others(): number[] { return [...Array(this.n).keys()].filter((i) => i !== this.me && (this.partnerRuns[i] || this.left.has(i))); }
  private get all(): number[] { return [...Array(this.n).keys()].filter((i) => i === this.me || this.partnerRuns[i]); }
  private alive(i: number): boolean { return !this.ko[i] && !this.left.has(i) && (i === this.me || !!this.partnerRuns[i]); }
  private aliveList(): number[] { return this.all.filter((i) => this.alive(i)); }
  private ctxOf(i: number): Ctx { return this.loaded === i ? (this.c as unknown as Ctx) : this.ctx[i]; }
  private namesOf(list: number[]): string {
    const ns = list.map((i) => this.names[i]).filter(Boolean);
    return ns.length <= 1 ? (ns[0] ?? '') : `${ns.slice(0, -1).join(', ')} et ${ns[ns.length - 1]}`;
  }
  /** « Ton allié » d'une carte : à deux, l'autre ; à trois, le plus mal en point (PV en %), puis le premier. */
  private allyOf(i: number): number {
    const list = this.aliveList().filter((j) => j !== i);
    if (!list.length) return this.all.find((j) => j !== i) ?? (i === 0 ? 1 : 0);
    const ratio = (j: number) => { const p = this.ctxOf(j).player as { hp: number; maxHp: number }; return p.hp / Math.max(1, p.maxHp); };
    return list.reduce((b, j) => (ratio(j) < ratio(b) - 1e-9 ? j : b), list[0]);
  }

  // ——— Contextes ———

  private snapshot(o: Combat): Ctx {
    const out: Ctx = {};
    for (const k of Object.keys(o)) if (!SHARED.has(k)) out[k] = (o as unknown as Ctx)[k];
    return out;
  }

  private swapTo(i: number): void {
    if (this.loaded === i) return;
    const c = this.c as unknown as Ctx;
    const cur = this.ctx[this.loaded], next = this.ctx[i];
    const keys = new Set([...Object.keys(c), ...Object.keys(next)].filter((k) => !SHARED.has(k)));
    for (const k of keys) cur[k] = c[k];
    for (const k of keys) { if (k in next) c[k] = next[k]; else delete c[k]; }
    this.loaded = i;
  }

  /** Le Pokémon d'un partenaire (le premier par défaut), tel qu'il est en ce moment. */
  private partnerFighter(i = this.others[0]): { hp: number; maxHp: number; block: number; statuses: Record<string, number> } {
    return this.ctxOf(i).player as { hp: number; maxHp: number; block: number; statuses: Record<string, number> };
  }

  // ——— Construction ———

  build(run: Run, opts: CombatViewOpts): Combat {
    const runs: (Run | null)[] = [];
    for (let i = 0; i < this.n; i++) runs[i] = i === this.me ? run : this.partnerRuns[i] ? Run.fromJSON(this.partnerRuns[i]) : null;
    // Toujours dans le même ordre (hôte puis invités) : tous les écrans obtiennent exactement le même combat
    const cs = runs.map((r) => (r ? new Combat(combatOptions(r, opts)) : null));
    const a = cs[0] ?? cs[this.me]!;
    // Lettre Cœur : les alliés de celui qui le tient piochent 1 carte de plus au début du combat
    runs.forEach((holder, j) => {
      if (!holder?.relics.includes('lettre-coeur')) return;
      cs.forEach((x, i) => { if (x && i !== j) { x.handDraw = true; x.draw(1); x.handDraw = false; } });
    });
    this.c = a;
    this.ctx = cs.map((x) => (x ? this.snapshot(x) : {}));
    this.loaded = cs.indexOf(a);
    // Les effets de début de combat des partenaires (Carton Rouge, statuts posés…) touchent aussi les ennemis partagés :
    // on compare leurs ennemis à ceux d'un combat sans leurs objets tenus, et on reporte la différence
    const bases = runs.map((r) => (r ? new Combat({ ...combatOptions(r, opts), relics: [] }) : null));
    const ia = this.loaded;
    a.enemies.forEach((e, k) => {
      // Qui a posé les statuts de dégâts de départ (Pierre Plante…) : pour savoir qui en profite
      for (const st of DOT_ORDER) if ((e.statuses[st] ?? 0) > (bases[ia]?.enemies[k]?.statuses[st] ?? 0)) this.addDot(e.uid, st, ia);
      cs.forEach((b, j) => {
        const eb = b?.enemies[k], e0 = bases[j]?.enemies[k];
        if (!b || j === ia || !eb || !e0) return;
        for (const st of DOT_ORDER) if ((eb.statuses[st] ?? 0) > (e0.statuses[st] ?? 0)) this.addDot(e.uid, st, j);
        e.hp = Math.max(1, e.hp - Math.max(0, e0.hp - eb.hp));
        for (const [st, v] of Object.entries(eb.statuses)) { const d = (v ?? 0) - (e0.statuses[st as keyof typeof e0.statuses] ?? 0); if (d) e.statuses[st as keyof typeof e.statuses] = (e.statuses[st as keyof typeof e.statuses] ?? 0) + d; }
      });
    });
    // Plus de PV à plusieurs : les dégâts déjà subis (Carton Rouge…) restent les mêmes, ils ne grossissent pas avec les PV
    const hpMul = coopHp(this.all.length);
    for (const e of a.enemies) { const lost = e.maxHp - e.hp; e.maxHp = Math.round(e.maxHp * hpMul); e.hp = Math.max(1, e.maxHp - lost); }
    // Encens Zen (Grodoudou) : si un joueur en a un allumé, les ennemis n'ont qu'1 PV pour tout le monde
    if (runs.some((r) => r && r.zenFights > 0)) for (const e of a.enemies) e.hp = 1;
    this.patch();
    (a as unknown as { coop: CoopApi }).coop = this.api();
    // Arceus : sa première intention a été tirée avant que le combat soit à plusieurs ; on la refait avec les decks de tous
    for (const e of a.enemies) if (e.hp > 0 && ENEMY_DEFS[e.defId]?.gimmick?.id === 'miroir-originel') { e.step = Math.max(0, e.step - 1); e.intent = a.mirrorMove(e); }
    if (this.me !== this.loaded) { a.events.length = 0; this.swapTo(this.me); }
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
      const b = (ev.target as HTMLElement).closest<HTMLElement>('.coop-peek');
      if (!b) return;
      ev.stopPropagation();
      this.showPartnerHand(Number(b.dataset.p));
    });
    const destroy = v.destroy.bind(v);
    v.destroy = () => { this.detach(); destroy(); };
    this.unlisten = this.link.listen((m) => {
      if ((m.t !== 'cb' && m.t !== 'req') || m.k !== this.key) return false;
      this.queue.push(m);
      void this.pump();
      return true;
    });
    const offDead = this.link.onDead(() => { for (const o of this.others) this.partnerLeft(o); });
    const offLeft = this.link.onLeft((o) => this.partnerLeft(o));
    this.unDead = () => { offDead(); offLeft(); };
    for (const o of this.others) if (this.link.gone.has(o)) this.partnerLeft(o);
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
        // Combat fini (ex. un choix encore ouvert au moment de la victoire) : on le règle chez soi, rien à synchroniser
        if (this.c.phase === 'victoire' || this.c.phase === 'defaite') return this.orig[name](...args);
        const yes = name === 'play' || name === 'useBerry' || name === 'disguiseAs' || name === 'imitateCard';
        if (!this.myTurn()) return yes ? false : undefined;
        const pre = { gribouillePick: this.c.gribouillePick };
        // Invité : l'hôte décide de l'ordre des coups ; le coup s'appliquera quand il le renverra
        if (!this.authority()) { this.link.send({ t: 'req', k: this.key, fn: name, args, pre }); return yes ? true : undefined; }
        this.depth++;
        let r: unknown;
        try { r = this.orig[name](...args); } finally { this.depth--; }
        this.link.send({ t: 'cb', k: this.key, actor: this.me, fn: name, args, pre });
        this.mark(name, this.me, args);
        this.victoryRevive();
        if (this.afterAction()) setTimeout(() => { if (!this.anim) void this.enemyPhase().then(() => this.updateTurn()); }, 0);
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
      if (!this.applying) this.mark('end', this.me, []);
      this.victoryRevive();
    };
    c.checkEnd = () => {
      const cb = this.c;
      if (cb.phase === 'victoire' || cb.phase === 'defaite') return;
      if (cb.player.hp <= 0) {
        // Bonbon Cœur (objet d'un allié) : une fois par combat, tu te relèves aussitôt
        const o = this.aliveList().find((j) => j !== this.loaded && !this.heartUsed[j] && (this.ctx[j] as { relics?: Set<string> }).relics?.has('bonbon-coeur')) ?? -1;
        const oc = (this.ctx[o] ?? {}) as { relics?: Set<string>; stats?: { ach?: Record<string, number> } };
        if (o >= 0) {
          this.heartUsed[o] = true;
          cb.player.hp = Math.max(1, Math.ceil(cb.player.maxHp * 0.25));
          cb.events.push({ type: 'player-move', name: 'Bonbon Cœur : relevé par ton allié !' });
          const a = (oc.stats!.ach ??= {}); a['coop-releve'] = (a['coop-releve'] ?? 0) + 1;
          return;
        }
        this.ko[this.loaded] = true;
        this.done[this.loaded] = true; // son tour s'arrête là
        cb.achAdd('coop-ko');
        if (!this.aliveList().length) cb.phase = 'defaite';
        else if (cb.aliveEnemies().length === 0) cb.phase = 'victoire';
        return;
      }
      this.orig.checkEnd();
    };
    c.enemyAct = (uid: unknown) => {
      const alive = this.aliveList();
      if (!alive.length) return;
      // L'ennemi vise un joueur au hasard (à deux : pile ou face, comme avant)
      const t = alive.length > 1 ? alive[Math.min(alive.length - 1, Math.floor(this.c.rng.next() * alive.length))] : alive[0];
      this.inEnemy = true;
      try { this.asActor(t, () => this.orig.enemyAct(uid)); } finally { this.inEnemy = false; }
      this.home();
    };
    c.moveBonus = (e: unknown, m: unknown) => (this.orig.moveBonus(e, m) as number) + Math.round(((m as { damage?: number }).damage ?? 0) * ((this.all.length >= 3 ? COOP_DMG3 : COOP_DMG) - 1));
    c.runMove = (e: unknown, uid: unknown, mv: unknown, frozen: unknown) => {
      this.orig.runMove(e, uid, mv, frozen);
      const m = mv as { id: string; damage?: number };
      if (!this.inEnemy || !isAoe(m) || this.c.phase !== 'ennemi') return;
      const cur = this.loaded;
      const strip = { ...(mv as object), block: undefined, heal: undefined, mega: undefined, talent: undefined, meteo: undefined, escalate: undefined };
      for (const o of this.aliveList()) {
        if (o === cur || this.c.phase !== 'ennemi') continue;
        this.asActor(o, () => this.orig.runMove(e, uid, strip, frozen));
      }
      this.swapTo(cur);
    };
    c.endEnemyTurn = () => {
      const cb = this.c as unknown as Record<string, unknown>;
      if (this.c.phase !== 'ennemi') return;
      const alive = this.aliveList();
      const first = alive[0] ?? this.me;
      const sp = cb.startPlayerTurn;
      cb.startPlayerTurn = () => {};
      try { this.asActor(first, () => this.orig.endEnemyTurn()); } finally { cb.startPlayerTurn = sp; }
      for (const i of alive.slice(1)) this.asActor(i, () => tickWalls(this.c));
      if (this.c.phase === 'ennemi') (cb.startPlayerTurn as AnyFn)();
      this.home();
    };
    c.startPlayerTurn = () => {
      const alive = this.aliveList();
      for (const i of alive) {
        this.asActor(i, () => this.orig.startPlayerTurn());
        if (this.c.phase === 'defaite' || this.c.phase === 'victoire') break;
      }
      this.done = [...Array(this.n).keys()].map((i) => !this.alive(i));
      this.endSent = false;
      if (this.c.phase !== 'defaite' && this.c.phase !== 'victoire') this.c.phase = 'joueur';
      this.home();
    };
  }

  /** Les cartes de coopération : agir sur l'allié de celui qui joue. */
  private api(): CoopApi {
    const ally = (): number => this.allyOf(this.loaded);
    const allies = (): number[] => this.aliveList().filter((j) => j !== this.loaded);
    /** Un allié K.O. (mais encore dans la partie), à relever. */
    const koAlly = (): number => this.all.find((j) => j !== this.loaded && this.ko[j] && !this.left.has(j)) ?? -1;
    return {
      withAlly: (fn) => {
        const a = ally(), cur = this.loaded;
        if (!this.alive(a)) return false;
        this.asActor(a, fn);
        this.swapTo(cur);
        return true;
      },
      withAllies: (fn) => {
        const cur = this.loaded, list = allies();
        for (const a of list) { this.asActor(a, fn); this.swapTo(cur); }
        return list.length;
      },
      allyKo: () => koAlly() >= 0,
      reviveAlly: (pct) => {
        const a = koAlly(), cur = this.loaded;
        if (a < 0) return false;
        this.swapTo(a);
        this.c.player.hp = Math.max(1, Math.ceil(this.c.player.maxHp * pct / 100));
        this.swapTo(cur);
        this.ko[a] = false;
        this.done[a] = true; // il reprend la main au prochain tour
        this.c.achAdd('coop-releve');
        return true;
      },
      allyCards: () => allies().flatMap((a) => {
        const ctx = this.ctxOf(a);
        return [...(ctx.hand as Card[]), ...(ctx.drawPile as Card[]), ...(ctx.discardPile as Card[])];
      }),
      allyLastAttacks: () => allies().reduce((n, a) => n + this.lastAttacks[a], 0),
      markDot: (uid, status, fresh) => {
        if (fresh) this.dots.delete(`${uid}:${status}`);
        this.addDot(uid, status, this.loaded);
      },
      dotOwners: (uid, status) => [...(this.dots.get(`${uid}:${status}`) ?? [])].sort(),
      playerAlive: (i) => this.alive(i),
      asPlayer: <T,>(i: number, fn: () => T): T => {
        if (i === this.loaded) return fn();
        const cur = this.loaded;
        let out!: T;
        this.asActor(i, () => { out = fn(); });
        this.swapTo(cur);
        return out;
      },
      mirrorDecks: () => this.aliveList().map((i) => {
        const ctx = this.ctxOf(i);
        const pl = ctx.player as { name?: string } | undefined;
        return { name: pl?.name ?? this.names[i] ?? '', cards: [...(ctx.hand as Card[]), ...(ctx.drawPile as Card[]), ...(ctx.discardPile as Card[]), ...(ctx.exhaustPile as Card[])] };
      }),
      allyAttacksNow: () => allies().reduce((n, a) => n + Number(this.ctxOf(a).attacksThisTurn ?? 0), 0),
    };
  }

  /** Fait agir un joueur : on charge son contexte, et ses effets visuels vont sur son Pokémon. */
  private asActor(i: number, f: () => void): void {
    this.swapTo(i);
    const start = this.c.events.length;
    f();
    if (i !== this.me) this.convertEvents(start, i);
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
    for (const i of this.all) { const p = this.ctxOf(i).player as typeof this.c.player; if (p && p.hp <= 0) p.hp = Math.max(1, Math.ceil(p.maxHp * 0.3)); }
  }

  /** Fin du tour du joueur chargé : au tour du partenaire, ou aux ennemis si tout le monde a joué. */
  private turnEnd(): void {
    const i = this.loaded;
    const blocks = this.c.enemies.map((e) => e.block);
    this.lastAttacks[i] = this.c.attacksThisTurn;
    // Copain Ball : ton allié (le plus mal en point, à trois) gagne de la Protection à la fin de ton tour
    if (this.c.has('copain-ball')) {
      const a = this.allyOf(i);
      if (a !== i && this.alive(a)) { this.asActor(a, () => this.c.gainBlock(this.c.player, 'player', 4)); this.swapTo(i); this.c.achAdd('coop-bouclier', 4); }
    }
    this.orig.endPlayerTurn();
    if (this.c.phase === 'victoire' || this.c.phase === 'defaite') return;
    this.done[i] = true;
    if (this.aliveList().some((j) => !this.done[j])) {
      this.c.enemies.forEach((e, k) => { e.block = blocks[k]; }); // la Protection des ennemis tient jusqu'à leur tour
      this.c.phase = 'joueur';
    }
  }

  private myTurn(): boolean {
    return this.c.phase === 'joueur' && !this.done[this.me] && !this.endSent && this.alive(this.me) && this.loaded === this.me;
  }

  /** Qui fixe l'ordre des coups : l'hôte (ou toi, si ton partenaire est parti). */
  private authority(): boolean { return this.me === 0 || this.link.dead; }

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
    const actor = m.t === 'req' ? Number(m.from ?? 1) : Number(m.actor ?? 0);
    if (!(actor >= 0 && actor < this.n) || !this.ctx[actor] || this.left.has(actor)) return;
    if (m.t === 'req' && !this.authority()) return;
    if (m.t === 'cb' && this.me === 0) return; // l'hôte a déjà joué ces coups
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
    this.mark(fn, actor, args);
    if (played && actor !== this.me) this.cardQueue.push({ who: actor, d: played }); // petite carte au-dessus de ton partenaire (sans cacher le terrain)
    this.refresh();
    if (fn !== 'end') this.afterAction();
    if (this.c.phase === 'ennemi') await this.enemyPhase();
    this.updateTurn();
  }

  /** Après un coup : si celui qui jouait encore vient de tomber K.O. et que les autres ont fini, c'est aux ennemis. */
  private afterAction(): boolean {
    if (this.c.phase !== 'joueur') return false;
    const alive = this.aliveList();
    if (!alive.length || alive.some((i) => !this.done[i])) return false;
    this.c.phase = 'ennemi';
    return true;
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
      this.mark('ENEMIES', -1, []);
      this.refresh();
    } finally { this.anim = false; }
  }

  /** Effets visuels d'une action d'un partenaire : ce qui touche « le joueur » s'affiche sur son Pokémon. */
  private convertEvents(start: number, who: number): void {
    const ev = this.c.events;
    const mine = ev.splice(start);
    for (const e of mine) {
      if ((e as { mine?: boolean }).mine) { ev.push(e); continue; }
      const t = (e as { target?: unknown }).target;
      if (t === 'player' || t === 'bebe' || t === 'allie') { this.partnerFx(e, who); continue; }
      if (e.type === 'player-move') { this.partnerFx(e, who); continue; }
      if (['aura', 'energy', 'card-added', 'card-exhausted', 'relic', 'power', 'chroma', 'duo-swap', 'sweet'].includes(e.type)) continue;
      ev.push(e);
    }
  }

  private fxQueue: { who: number; text: string; cls: string }[] = [];
  private cardQueue: { who: number; d: import('../core/model').CardDef }[] = [];
  private partnerFx(e: CombatEvent, who: number): void {
    const n = (e as { amount?: number }).amount ?? 0;
    const push = (text: string, cls: string) => this.fxQueue.push({ who, text, cls });
    if (e.type === 'damage' && n > 0) push(`−${n}`, 'dmg');
    else if (e.type === 'hp-loss' && n > 0) push(`−${n}`, 'dmg');
    else if (e.type === 'heal' && n > 0) push(`+${n}`, 'heal');
    else if (e.type === 'block' && n > 0) push(`🛡 ${n}`, 'block');
    else if (e.type === 'player-move') push(e.name, 'move');
    else if (e.type === 'ko') push('K.O.', 'dmg');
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

  // ——— Affichage des partenaires ———

  private decorate(): void {
    const root = (this.view as unknown as { el: HTMLElement }).el;
    const field = root?.querySelector('.field');
    if (!field) return;
    const fxLayer = (this.view as unknown as { fx?: HTMLElement }).fx;
    const stillPlaying: number[] = [];
    this.others.forEach((o, k) => {
      const p = this.partnerFighter(o);
      const gone = this.left.has(o);
      const pKo = !this.alive(o);
      let el = field.querySelector<HTMLElement>(`.coop-partner[data-p="${o}"]`);
      if (!el) { el = document.createElement('div'); el.className = `fighter allie coop-partner pos${k}`; el.dataset.p = String(o); field.appendChild(el); }
      const theirTurn = this.c.phase === 'joueur' && !this.done[o] && !pKo;
      if (theirTurn) stillPlaying.push(o);
      el.classList.toggle('their-turn', theirTurn);
      el.classList.toggle('dead', pKo);
      const st = Object.entries(p?.statuses ?? {}).filter(([, v]) => (v ?? 0) > 0).slice(0, 5);
      const name = (p as { name?: string } | undefined)?.name ?? this.names[o] ?? '';
      const finished = this.c.phase === 'joueur' && this.done[o] && !pKo;
      el.innerHTML = `
        ${pKo ? '' : `<button class="coop-peek" data-p="${o}" data-tip="Voir la main de ${esc(name)}">👁 Main</button>`}
        <div class="coop-name">${esc(name)}${finished ? `<span class="coop-done" data-tip="${esc(name)} a fini son tour">✅</span>` : ''}${gone ? ' <small>(parti)</small>' : ''}</div>
        <img class="sprite allie-sprite" src="${asset(this.spriteOf(o))}" alt="" style="${this.spriteMargins(asset(this.spriteOf(o)))}">
        ${pKo || !p ? `<span class="bebe-ko">${gone ? 'Déconnecté' : 'K.O.'}</span>` : `
        <div class="hpbar small">
          ${p.block > 0 ? `<div class="block-badge">${p.block}</div>` : ''}
          <div class="hp-track"><div class="hp-fill" style="width:${Math.max(0, (p.hp / p.maxHp) * 100)}%;background:var(--hp-green)"></div></div>
          <div class="hp-text">${p.hp}/${p.maxHp}</div>
        </div>
        ${st.length ? `<div class="coop-status">${st.map(([kk, v]) => `<span>${esc(kk)} ${v}</span>`).join('')}</div>` : ''}`}`;
      // Les effets vont dans la couche d'animations (elle n'est pas redessinée), au-dessus du partenaire
      const host = fxLayer ?? el;
      const pr = el.getBoundingClientRect(), hr = host.getBoundingClientRect();
      const place = (n: HTMLElement) => { if (fxLayer) { n.style.position = 'absolute'; n.style.left = `${pr.left - hr.left + pr.width / 2}px`; n.style.top = `${pr.top - hr.top}px`; } };
      for (const q of this.cardQueue.filter((x) => x.who === o)) {
        const box = document.createElement('div');
        box.className = 'coop-played';
        box.innerHTML = renderCard(q.d);
        place(box);
        host.appendChild(box);
        setTimeout(() => box.classList.add('out'), 1300);
        setTimeout(() => box.remove(), 1700);
      }
      for (const f of this.fxQueue.filter((x) => x.who === o)) {
        const d = document.createElement('div');
        d.className = `coop-fx ${f.cls}`;
        d.textContent = f.text;
        place(d);
        if (fxLayer) d.style.left = `${pr.left - hr.left + pr.width * (0.2 + Math.random() * 0.6)}px`; else d.style.left = `${20 + Math.random() * 60}%`;
        host.appendChild(d);
        setTimeout(() => d.remove(), 1600);
      }
    });
    this.cardQueue = this.cardQueue.filter((x) => !this.others.includes(x.who));
    this.fxQueue = this.fxQueue.filter((x) => !this.others.includes(x.who));
    // Ton Pokémon aussi : la coche quand tu as fini ton tour (en attendant les autres)
    const meEl = root.querySelector<HTMLElement>('.fighter.player .nameplate .fname');
    if (meEl) {
      const mineDone = this.c.phase === 'joueur' && this.done[this.me] && this.alive(this.me);
      const badge = meEl.parentElement!.querySelector('.coop-done');
      if (mineDone && !badge) meEl.insertAdjacentHTML('afterend', '<span class="coop-done" data-tip="Tu as fini ton tour">✅</span>');
      else if (!mineDone) badge?.remove();
    }
    // Attaques de zone : un badge sur l'intention des ennemis qui toucheront tous les joueurs
    const allTxt = this.all.length > 2 ? 'Tous' : 'Les deux';
    for (const e of this.c.enemies) {
      const el2 = root.querySelector(`.fighter.enemy[data-who="${e.uid}"] .intent`);
      if (el2 && e.hp > 0 && isAoe(e.intent) && !el2.querySelector('.coop-aoe')) el2.insertAdjacentHTML('beforeend', `<em class="coop-aoe" data-tip="Attaque de zone : elle touche tous les joueurs !">⚠ ${allTxt}</em>`);
    }
    // Bandeau du tour
    let ban = root.querySelector<HTMLElement>('.coop-turn');
    if (!ban) { ban = document.createElement('div'); ban.className = 'coop-turn'; root.appendChild(ban); }
    const over = this.c.phase === 'victoire' || this.c.phase === 'defaite';
    ban.style.display = over ? 'none' : '';
    ban.className = `coop-turn ${this.myTurn() ? 'mine' : ''}`;
    const standing = this.aliveList().filter((i) => i !== this.me);
    ban.textContent = !this.alive(this.me) ? `Tu es K.O. : ${this.namesOf(standing)} ${standing.length > 1 ? 'continuent' : 'continue'} le combat !`
      : this.c.phase === 'ennemi' ? 'Tour des ennemis…'
      : this.myTurn() ? (stillPlaying.length ? `À vous de jouer ! (${this.namesOf(stillPlaying)} ${stillPlaying.length > 1 ? 'jouent' : 'joue'} aussi)` : 'À toi de jouer !')
      : `Tour terminé : ${this.namesOf(stillPlaying)} ${stillPlaying.length > 1 ? 'finissent le leur' : 'finit le sien'}…`;
    root.classList.toggle('coop-wait', !this.myTurn() && !over);
    root.classList.toggle('coop-me-ko', !this.alive(this.me) && !over);
  }

  /** La main d'un partenaire, ses PA et ses piles (pour vous coordonner). */
  private showPartnerHand(o: number): void {
    if (this.applying || this.loaded !== this.me || !this.ctx[o] || o === this.me) return;
    this.swapTo(o);
    const c = this.c;
    const cards = c.hand.map((k) => c.def(k));
    const info = { energy: c.player.energy, max: c.player.maxEnergy, draw: c.drawPile.length, discard: c.discardPile.length, exhaust: c.exhaustPile.length };
    this.swapTo(this.me);
    const root = (this.view as unknown as { root: HTMLElement }).root;
    root.querySelector('.coop-hand')?.remove();
    const box = document.createElement('div');
    box.className = 'coop-hand';
    box.innerHTML = `<div class="coop-hand-panel"><h3>La main de ${esc(this.names[o] ?? '')}</h3>
      <p>⚡ ${info.energy} / ${info.max} PA · Pioche ${info.draw} · Défausse ${info.discard}${info.exhaust ? ` · Épuisées ${info.exhaust}` : ''}${this.done[o] ? ' · <b>a fini son tour</b>' : ''}</p>
      <div class="coop-hand-cards">${cards.length ? cards.map((d) => renderCard(d)).join('') : '<i>Aucune carte en main.</i>'}</div>
      <button class="btn coop-hand-close">Fermer</button></div>`;
    box.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === box || (e.target as HTMLElement).closest('.coop-hand-close')) box.remove(); });
    root.appendChild(box);
  }

  /** Un partenaire est parti : s'il jouait, son tour se termine ; les autres continuent. */
  private partnerLeft(o: number): void {
    if (this.left.has(o) || !this.c || o === this.me || !this.ctx[o]) return;
    const playing = this.c.phase === 'joueur';
    this.applying = true;
    try {
      if (playing && !this.done[o] && this.alive(o)) this.asActor(o, () => this.turnEnd());
      // Plus personne pour ordonner les coups : ta fin de tour demandée s'applique ici
      if (this.link.dead && this.c.phase === 'joueur' && this.endSent && !this.done[this.me]) this.asActor(this.me, () => this.turnEnd());
    } finally { this.applying = false; }
    this.home();
    this.left.add(o);
    this.ko[o] = true;
    if (this.link.dead) { this.endSent = false; this.queue = []; }
    this.refresh();
    if (this.c.phase === 'ennemi' && this.authorityRunsEnemies()) void this.enemyPhase().then(() => this.updateTurn());
    else this.updateTurn();
  }

  /** Après un départ, qui lance le tour ennemi : l'écran de combat s'en charge s'il a fini lui-même ; sinon, ici. */
  private authorityRunsEnemies(): boolean { return !this.anim; }
}

// Multijoueur (coop) : un combat à deux dans le même moteur.
// Le moteur ne connaît qu'un joueur : chaque joueur a son « contexte » (Pokémon, main, pioche, pouvoirs…)
// qu'on charge dans le combat quand c'est à lui d'agir. Les ennemis, le terrain et le hasard sont partagés.
// Les deux écrans font exactement le même calcul (même graine, mêmes coups dans le même ordre) :
// on n'échange que les coups joués. Chacun son tour : l'hôte, puis l'invité, puis les ennemis.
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
export const COOP_HP = 1.7;
/** … et frappent un peu plus fort (dégâts de leurs attaques). */
export let COOP_DMG = 1.8;
export const setCoopDmg = (x: number): void => { COOP_DMG = x; };

type Ctx = Record<string, unknown>;
type AnyFn = (...a: unknown[]) => unknown;
/** Rythme des animations du tour ennemi (0 dans les tests). */
export const coopTiming = { scale: 1 };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms * coopTiming.scale));

export class CoopCombat implements CoopHook {
  private c!: Combat;
  private view!: CombatView;
  private ctx: [Ctx, Ctx] = [{}, {}];
  private loaded: 0 | 1 = 0;
  /** À qui de jouer (0 = hôte, 1 = invité). */
  private active: 0 | 1 = 0;
  private done = [false, false];
  private ko = [false, false];
  private gone = false;
  private applying = false;
  private depth = 0;
  private anim = false;
  private pumping = false;
  private queue: Msg[] = [];
  private lastAttacks = [0, 0];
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
    this.c = a;
    this.ctx = [this.snapshot(a), this.snapshot(b)];
    this.loaded = 0;
    // Les effets de début de combat du partenaire (Carton Rouge, statuts posés…) touchent aussi les ennemis partagés :
    // on compare ses ennemis à ceux d'un combat sans ses objets tenus, et on reporte la différence
    const base = new Combat({ ...combatOptions(runs[1], opts), relics: [] });
    a.enemies.forEach((e, k) => {
      const eb = b.enemies[k], e0 = base.enemies[k];
      if (!eb || !e0) return;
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
    const destroy = v.destroy.bind(v);
    v.destroy = () => { this.detach(); destroy(); };
    this.unlisten = this.link.listen((m) => {
      if (m.t !== 'cb' || m.k !== this.key) return false;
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
        if (!this.myTurn()) return name === 'play' || name === 'useBerry' || name === 'disguiseAs' || name === 'imitateCard' ? false : undefined;
        this.depth++;
        let r: unknown;
        try { r = this.orig[name](...args); } finally { this.depth--; }
        this.link.send({ t: 'cb', k: this.key, fn: name, args });
        this.victoryRevive();
        return r;
      };
    }
    c.endPlayerTurn = () => {
      if (!this.applying) {
        if (!this.myTurn()) return;
        this.link.send({ t: 'cb', k: this.key, fn: 'end', args: [] });
      }
      this.turnEnd();
      this.victoryRevive();
    };
    c.checkEnd = () => {
      const cb = this.c;
      if (cb.phase === 'victoire' || cb.phase === 'defaite') return;
      if (cb.player.hp <= 0) {
        this.ko[this.loaded] = true;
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
      this.done = [false, false];
      this.active = ([0, 1] as const).find((i) => this.alive(i)) ?? this.me;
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
        return true;
      },
      allyCards: () => {
        const a = ally();
        const ctx = this.loaded === a ? (this.c as unknown as Ctx) : this.ctx[a];
        return [...(ctx.hand as Card[]), ...(ctx.drawPile as Card[]), ...(ctx.discardPile as Card[])];
      },
      allyLastAttacks: () => this.lastAttacks[ally()],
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
    this.orig.endPlayerTurn();
    if (this.c.phase === 'victoire' || this.c.phase === 'defaite') return;
    this.done[i] = true;
    const next: 0 | 1 = i === 0 ? 1 : 0;
    if (this.alive(next) && !this.done[next]) {
      this.c.enemies.forEach((e, k) => { e.block = blocks[k]; }); // la Protection des ennemis tient jusqu'à leur tour
      this.c.phase = 'joueur';
      this.active = next;
    }
  }

  private myTurn(): boolean {
    return this.c.phase === 'joueur' && this.active === this.me && this.alive(this.me) && this.loaded === this.me;
  }

  // ——— Coups du partenaire ———

  private async pump(): Promise<void> {
    if (this.pumping) return;
    this.pumping = true;
    try {
      while (this.queue.length && !this.anim) {
        const m = this.queue.shift()!;
        await this.apply(m);
      }
    } finally { this.pumping = false; }
  }

  private async apply(m: Msg): Promise<void> {
    const c = this.c as unknown as Record<string, AnyFn>;
    if (this.c.phase === 'victoire' || this.c.phase === 'defaite') return;
    const fn = String(m.fn), args = (m.args as unknown[]) ?? [];
    let played: import('../core/model').CardDef | null = null;
    if (fn === 'play') {
      this.swapTo(this.other);
      const k = this.c.hand.find((x) => x.uid === args[0]);
      if (k) played = this.c.def(k);
      this.swapTo(this.me);
    }
    this.applying = true;
    try {
      this.asActor(this.other, () => {
        if (fn === 'end') this.turnEnd(); else c[fn](...args);
      });
    } catch (e) { console.error('coop', e); } finally { this.applying = false; }
    this.home();
    if (played) this.c.events.unshift({ type: 'show-card', def: played, label: this.partnerName });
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
    const theirTurn = this.c.phase === 'joueur' && this.active === this.other && !pKo;
    el.classList.toggle('their-turn', theirTurn);
    el.classList.toggle('dead', pKo);
    const st = Object.entries(p.statuses ?? {}).filter(([, v]) => (v ?? 0) > 0).slice(0, 5);
    el.innerHTML = `
      <div class="coop-name">${esc(this.partnerName)}${this.gone ? ' <small>(parti)</small>' : ''}</div>
      <img class="sprite allie-sprite" src="${asset(this.partnerSprite)}" alt="">
      ${pKo ? `<span class="bebe-ko">${this.gone ? 'Déconnecté' : 'K.O.'}</span>` : `
      <div class="hpbar small">
        ${p.block > 0 ? `<div class="block-badge">${p.block}</div>` : ''}
        <div class="hp-track"><div class="hp-fill" style="width:${Math.max(0, (p.hp / p.maxHp) * 100)}%;background:var(--hp-green)"></div></div>
        <div class="hp-text">${p.hp}/${p.maxHp}</div>
      </div>
      ${st.length ? `<div class="coop-status">${st.map(([k, v]) => `<span>${esc(k)} ${v}</span>`).join('')}</div>` : ''}`}`;
    for (const f of this.fxQueue.splice(0)) {
      const d = document.createElement('div');
      d.className = `coop-fx ${f.cls}`;
      d.textContent = f.text;
      d.style.left = `${20 + Math.random() * 60}%`;
      el.appendChild(d);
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
      : this.myTurn() ? 'À toi de jouer !'
      : `Tour de ${this.partnerName}…`;
    root.classList.toggle('coop-wait', !this.myTurn() && !over);
    root.classList.toggle('coop-me-ko', !this.alive(this.me) && !over);
  }

  /** Le partenaire est parti : s'il jouait, son tour se termine ; tu continues seul. */
  private partnerLeft(): void {
    if (this.gone || !this.c) return;
    const wasActive = this.active === this.other && this.c.phase === 'joueur';
    if (wasActive) {
      this.applying = true;
      try { this.asActor(this.other, () => this.turnEnd()); } finally { this.applying = false; }
      this.home();
    }
    this.gone = true;
    this.ko[this.other] = true;
    if (this.c.phase === 'joueur' && this.active === this.other) this.active = this.me;
    this.refresh();
    if (wasActive && this.c.phase === 'ennemi') void this.enemyPhase().then(() => this.updateTurn());
    else this.updateTurn();
  }
}

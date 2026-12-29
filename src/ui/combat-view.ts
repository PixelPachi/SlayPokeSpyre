import { orbImage, ORNS } from '../data/cremy';
import { COOP_CARDS } from '../data/cards-neutres';
const COOP_NAMES = new Set(COOP_CARDS.map((d) => d.name));
import { sweetText } from '../core/combat/cremy';
import { ENEMY_TALENTS } from '../data/enemy-openers';
import { plasmaCards } from '../core/combat/zeraora';
import { CHAMPION_CREME_TALENT, CHAMPION_SKIN_TALENT } from '../data/champions';
import { zoneBgFrame } from '../data/zone-bg';
import { playSweet } from './vfx';
import { attackShape, playBeam, playMarkStrike, playGrudgeBlast, playOrb, playTickFx, playShield, playSprouts, playStatusFx, playTalent, playVfx } from './vfx';
import { babySprite, killCombos, killKey, skinSprite } from '../data/skins';
import { BERRY_DEFS } from '../data/berries';
import { FIELD_TYPE, TERRAINS, WEATHER } from '../core/weather';
import { playCry, sfx, sfxType } from '../audio/audio';
import type { BerryFx } from '../data/berries';
// Écran de combat : affichage, glisser-déposer des cartes, animations des chiffres.
import { saveHooks } from '../core/save';
import { astralFlags } from '../core/combat';
import { backUrl, iconImg, iconUrl, orbUrl, playerOrbKey } from './card-assets';
import { ENEMY_DEFS } from '../data/enemies';
import { isTirCard } from '../core/combat/cards';
import { Combat, type CombatEvent, type EnemyState, type Fighter, type Who } from '../core/combat';
import type { Card, CardDef, Effect, EnemyMove, PowerId, StatusId } from '../core/model';
import { hasImmunity, POKE_TYPES, TYPE_LABELS, typeMultiplier, type PokeType } from '../core/types';
import { runHooks, type Run } from '../core/run';
import { renderCard } from './card';
import { cardDef } from '../data/cards';
import { POWER_INFO, STATUS_INFO, TYPE_COLORS, cardText } from './labels';
import { openDeckOverlay, topbar } from './run-ui';
import { relicDef } from '../data/relics';
import { openCombatLog } from './combat-log-view';
import { asset, esc, sleep, toast } from './util';
import { paced, settings } from '../core/settings';
import { ALLY_STATS, DYNAMAX_TURNS } from '../core/combat/nuit';
import { tagPicker } from './tag-picker';

const ENEMY_STEP_MS = 700;
/** Fonds de zone déjà testés (vrai = l'image existe). */
const BG_LOADED = new Map<string, boolean>();

/** Les petits Pokémon ont beaucoup de vide sous les pieds dans leur sprite : on les pose sur la plateforme.
 *  Renvoie le décalage vers le bas (px, pour un sprite affiché à `size`), calculé une fois par image. */
const FOOT = new Map<string, number>();
function footOffset(src: string, size: number, onReady: () => void): number {
  const pad = FOOT.get(src);
  if (pad !== undefined) return Math.round((pad - 0.16) * size);
  FOOT.set(src, 0.16);
  const img = new Image();
  img.onload = () => {
    try {
      const cv = document.createElement('canvas');
      cv.width = img.width; cv.height = img.height;
      const g = cv.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const data = g.getImageData(0, 0, img.width, img.height).data;
      let bottom = img.height - 1;
      outer: for (; bottom > 0; bottom--) for (let x = 0; x < img.width; x++) if (data[(bottom * img.width + x) * 4 + 3] > 20) break outer;
      FOOT.set(src, (img.height - 1 - bottom) / img.height);
      onReady();
    } catch { /* image d'une autre origine : on garde la valeur par défaut */ }
  };
  img.src = src;
  return 0;
}

export interface CombatResult {
  victory: boolean;
  /** Objets tenus consommés (Rappel Max). */
  consumed?: string[];
  hp: number;
  /** Ennemis chromatiques vaincus (Pokédollars doublés). */
  shinies: number;
  /** Hurlement : les ennemis ont fui, pas de récompense. */
  fled?: boolean;
  /** Mordudor s'est enfui avec cette carte (uid dans le deck de la run). */
  stolenUid?: number;
}


export { combatOptions, type CombatViewOpts } from '../core/combat-options';
import { combatOptions, type CombatViewOpts } from '../core/combat-options';

/** Mode Multijoueur (coop) : construit le combat à deux et se branche sur l'écran de combat. */
export interface CoopHook {
  build(run: Run, opts: CombatViewOpts): Combat;
  attach(view: CombatView): void;
}

export class CombatView {
  private combat: Combat;
  private selected: number | null = null; // uid de la carte choisie
  private hoverEnemy: number | null = null;
  private busy = false;
  private el: HTMLElement;
  private fx: HTMLElement;
  private drag: { uid: number; startX: number; startY: number; mode: 'pending' | 'aim' | 'carry'; ghost?: HTMLElement; arrow?: SVGSVGElement; imp?: boolean; enemyAim?: boolean } | null = null;

  constructor(
    private root: HTMLElement,
    private run: Run,
    private opts: { seed: string; enemies: string[]; label: string; enemyPower?: number; boss?: boolean; elite?: boolean; oneHp?: boolean; echo?: boolean; champion?: import('../core/combat/champion').ChampionSetup; coop?: CoopHook },
    private onEnd: (r: CombatResult) => void,
  ) {
    (window as unknown as { __cv?: unknown }).__cv = this; // tests automatisés (parcours complets)
    run.syncDuo();
    this.combat = opts.coop ? opts.coop.build(run, opts) : new Combat(combatOptions(run, opts));
    // Test : ?meteo=neige,champ-herbu installe une météo / un champ dès le début
    for (const id of (new URLSearchParams(location.search).get('meteo') ?? '').split(',').filter(Boolean)) this.combat.setField(id as never);
    this.combat.drainEvents();
    saveHooks.encounter?.(this.combat.enemies.map((e) => ({ dex: e.dex, shiny: e.shiny })));
    // Un chromatique apparaît : son de scintillement, comme dans les jeux
    if (this.combat.enemies.some((e) => e.shiny)) setTimeout(() => sfx('shiny'), 700);
    // Le décor (fond + particules) reste en place pendant tout le combat : les animations ne redémarrent pas
    const z = run.zone;
    root.style.setProperty('--ground', z.palette[1]);
    root.innerHTML = `
      <div class="scene ${z.inverted ? 'inverted' : ''} ${z.act === 2 ? 'cave' : z.act >= 3 ? 'peaks' : ''} ${BG_LOADED.get(z.background) ? 'has-bg' : ''}"
           style="--sky:${z.palette[0]};--ground:${z.palette[1]};--shade:${z.palette[2]};--bg:url('${new URL(asset(z.background), location.href).href}');${zoneBgFrame(z.id) ? `--bgsize:${zoneBgFrame(z.id)![0]}px auto;--bgpos:center ${zoneBgFrame(z.id)![1]}px` : ''}">
        <div class="trees"></div>
        <div class="weather weather-${z.weather}">${weatherParticles(z.weather)}</div>
        ${z.weather === 'orage' ? '<div class="lightning"></div>' : ''}
      </div>
      <div class="combat ${z.inverted ? 'inverted' : ''}"></div><div class="fx-layer"></div>`;
    this.el = root.querySelector('.combat')!;
    this.fx = root.querySelector('.fx-layer')!;
    this.bind();
    this.render();
    (window as unknown as { __test: unknown }).__test = this; // tests automatisés : le combat en cours
    if (this.combat.pendingChoice) setTimeout(() => this.showChoice(), 600); // Coffret de Pralinés dès le premier tour
    opts.coop?.attach(this);
    // Le fond Gemini de la zone remplace le décor de secours dès qu'il existe
    const bg = this.run.zone.background;
    if (!BG_LOADED.has(bg)) {
      const img = new Image();
      img.onload = () => {
        BG_LOADED.set(bg, true);
        this.root.querySelector('.scene')?.classList.add('has-bg');
      };
      img.onerror = () => BG_LOADED.set(bg, false);
      img.src = asset(bg);
    }
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
  }

  // ——— Rendu ———

  private endSfx = false;
  private lastAura = -1;

  // ——— Cartes qui volent : pioche → main, main → défausse ———
  private dropRect: { uid: number; x: number; y: number; w: number; h: number } | null = null;

  /** Position (coordonnées de la scène) et HTML des cartes en main avant un nouveau rendu. */
  private snapshotHand(): Map<number, { x: number; y: number; w: number; h: number; html: string }> {
    const m = new Map<number, { x: number; y: number; w: number; h: number; html: string }>();
    const s = this.root.getBoundingClientRect();
    const k = s.width / this.root.offsetWidth || 1;
    this.el.querySelectorAll<HTMLElement>('.hand .card[data-uid]').forEach((el) => {
      const r = el.getBoundingClientRect();
      m.set(Number(el.dataset.uid), { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k, html: el.outerHTML });
    });
    return m;
  }

  private pileCenter(sel: string): { x: number; y: number } | null {
    const el = this.el.querySelector<HTMLElement>(sel);
    if (!el) return null;
    const s = this.root.getBoundingClientRect();
    const k = s.width / this.root.offsetWidth || 1;
    const r = el.getBoundingClientRect();
    return { x: (r.left - s.left + r.width / 2) / k, y: (r.top - s.top + r.height / 2) / k };
  }

  private animateHand(prev: Map<number, { x: number; y: number; w: number; h: number; html: string }>): void {
    if (typeof Element.prototype.animate !== 'function') return;
    const c = this.combat;
    const s = this.root.getBoundingClientRect();
    const k = s.width / this.root.offsetWidth || 1;
    const drawPile = this.pileCenter('.pile.draw');
    const discard = this.pileCenter('.pile.discard');
    // Nouvelles cartes : elles sortent de la pioche et glissent jusqu'à leur place dans la main
    let n = 0;
    this.el.querySelectorAll<HTMLElement>('.hand .card[data-uid]').forEach((el) => {
      const uid = Number(el.dataset.uid);
      if (prev.has(uid) || !drawPile) return;
      const r = el.getBoundingClientRect();
      const cx = (r.left - s.left + r.width / 2) / k, cy = (r.top - s.top + r.height / 2) / k;
      el.animate([
        { translate: `${drawPile.x - cx}px ${drawPile.y - cy}px`, scale: '0.25', opacity: 0.4 },
        { translate: '0 0', scale: '1', opacity: 1 },
      ], { duration: 380, delay: n++ * 90, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
    });
    // Cartes parties : un fantôme vole vers la défausse (ou s'évapore si la carte est épuisée)
    const still = new Set(c.hand.map((x) => x.uid));
    let m = 0;
    for (const [uid, o] of prev) {
      if (still.has(uid)) continue;
      const start = this.dropRect?.uid === uid ? this.dropRect : o;
      const exhausted = c.exhaustPile.some((x) => x.uid === uid);
      const toDraw = c.drawPile.some((x) => x.uid === uid);
      const dest = exhausted ? { x: start.x + start.w / 2, y: start.y - 120 } : toDraw ? drawPile : discard;
      if (!dest) continue;
      const g = document.createElement('div');
      g.innerHTML = o.html;
      const card = g.firstElementChild as HTMLElement;
      card.classList.remove('selected', 'dragging', 'unplayable');
      card.classList.add('flying');
      card.style.left = `${start.x}px`;
      card.style.top = `${start.y}px`;
      this.fx.appendChild(card);
      const dx = dest.x - (start.x + start.w / 2), dy = dest.y - (start.y + start.h / 2);
      const anim = card.animate(exhausted ? [
        { translate: '0 0', scale: '1', opacity: 1, filter: 'brightness(1)' },
        { translate: `0 ${dy}px`, scale: '0.9', opacity: 0, filter: 'brightness(2.5)' },
      ] : [
        { translate: '0 0', scale: '1', opacity: 1 },
        { translate: `${dx * 0.4}px ${dy * 0.4 - 40}px`, scale: '0.7', opacity: 1, offset: 0.4 },
        { translate: `${dx}px ${dy}px`, scale: '0.18', opacity: 0.5 },
      ], { duration: exhausted ? 450 : 480, delay: m++ * 70, easing: 'ease-in', fill: 'both' });
      anim.onfinish = () => card.remove();
    }
    this.dropRect = null;
  }

  /** Victoire : pas d'écran « Victoire ! », le butin s'affiche directement par-dessus la scène. */
  private ended = false;
  private finish(): void {
    if (this.ended) return;
    this.ended = true;
    // Gribouille : les capacités copiées restent dans le deck jusqu'à la fin de la run
    for (const id of this.combat.copiedCards) this.run.addCard(id, this.combat.copiedUpgraded.has(id));
    // Poing Plasma (Zeraora) : forgé pendant le combat → rejoint le deck ; amélioré / renforcé → reporté dans le deck
    for (const k of plasmaCards(this.combat)) {
      const own = this.run.deck.find((x) => x.uid === k.uid);
      if (own) { own.defId = k.defId; own.upgraded = k.upgraded; } else if (k.forged) this.run.addCard(k.defId, k.upgraded);
    }
    // Jackpot : les Pokédollars gagnés en combat
    if (this.combat.moneyGained) this.run.money += this.combat.moneyGained;
    // Permucœur : l'enchantement reste sur la carte pour la run
    for (const ch of this.combat.enchantedCards) { const c = this.run.deck.find((x) => x.uid === ch.uid); if (c) c.defId = ch.defId; }
    // K.O. par type (objectifs de skins)
    for (const e of this.combat.enemies) if (e.hp <= 0) {
      for (const t of e.types) this.run.typeKills[t] = (this.run.typeKills[t] ?? 0) + 1;
      for (const combo of killCombos()) if (e.types.some((t) => combo.includes(t))) { const k = killKey(combo); this.run.typeKills[k] = (this.run.typeKills[k] ?? 0) + 1; }
    }
    const slept = this.combat.stats.ach?.endormis ?? 0;
    if (slept) this.run.typeKills.sommeil = (this.run.typeKills.sommeil ?? 0) + slept;
    this.run.addFightStats(this.combat.stats, this.combat.turn);
    const st = this.combat.stats;
    // Multijoueur : ce que tu as fait pour ton allié (récap de fin de run, succès)
    if (this.run.coop) {
      const cs = (this.run.coopStats ??= {});
      for (const [k, v] of Object.entries(st.ach ?? {})) if (k.startsWith('coop-')) cs[k] = (cs[k] ?? 0) + v;
      const cards = Object.entries(st.cards).filter(([name]) => COOP_NAMES.has(name)).reduce((n, [, v]) => n + v.n, 0);
      cs['coop-cartes'] = (cs['coop-cartes'] ?? 0) + cards;
      (st.ach ??= {})['coop-cartes-combat'] = cards;
    }
    const hpNow = this.combat.duo ? this.combat.duoHp().posipi + this.combat.duoHp().negapi : this.combat.player.hp;
    this.run.lastFight = {
      won: this.combat.phase === 'victoire' && !this.combat.fled, boss: !!this.opts.boss, turns: this.combat.turn, hpLost: Math.max(0, this.run.hp - hpNow), hpLeft: hpNow,
      peakAura: st.peakAura ?? 0, maxHit: st.maxHit, peakBlock: st.peakBlock ?? 0, peakPoison: st.peakPoison ?? 0, peakBurn: st.peakBurn ?? 0, maxCardsTurn: st.maxCardsTurn ?? 0,
      enemies: this.opts.enemies,
      char: this.combat.player.character, mega: !!this.combat.player.isMega, fused: this.combat.fused,
      c: { ...(st.ach ?? {}), adaptable: this.combat.adaptableCount, deguise: this.combat.disguise ? 1 : 0, autres: new Set(Object.keys(st.cards).map((id) => { try { return cardDef(id).character; } catch { return 'normal'; } }).filter((x) => x !== 'normal' && x !== this.combat.player.character)).size },
    };
    // Munja Noël : le Père Noël passe — sage, une récompense déjà améliorée ; turbulent, du Charbon
    if (this.combat.noel && this.run.lastFight.won) {
      if (this.combat.naughty > this.combat.nice) { this.run.addCard('charbon'); this.run.santaVerdict = 'charbon'; }
      else { this.run.niceReward = true; this.run.santaVerdict = 'sage'; }
    }
    // Bosquet Tagué : un Éclat Téra par Pokémon Téracristallisé vaincu
    const shards = this.run.lastFight.won ? this.combat.enemies.filter((e) => e.tera && e.hp <= 0).length : 0;
    if (shards) { this.run.teraShards += shards; toast(`Éclat Téra obtenu ! (${this.run.teraShards} / 3)`); }
    if (this.run.lastFight.won) for (const id of ['raikou', 'entei', 'suicune']) if (this.opts.enemies.includes(id) && !this.run.dogsBeaten.includes(id)) this.run.dogsBeaten.push(id);
    this.run.lowestHpPct = Math.min(this.run.lowestHpPct ?? 100, Math.floor((hpNow / Math.max(1, this.run.maxHp)) * 100));
    this.run.metZorua = this.combat.metZorua; // Zorua sauvage rencontré pendant CE combat
    if (this.combat.costume) this.run.disguise = { ...this.combat.costume }; // Changement de Costume : la forme reste jusqu'à l'acte suivant
    if (this.combat.metZorua) saveHooks.encounter?.([{ dex: 570, shiny: this.combat.metZoruaShiny }]);
    // Renforts arrivés pendant le combat (et formes prises en cours de route) : notés eux aussi dans le Glossaire
    saveHooks.encounter?.(this.combat.enemies.filter((e) => !e.zorua).map((e) => ({ dex: e.dex, shiny: e.shiny })));
    runHooks.fightEnded?.(this.run);
    for (const [id, n] of Object.entries(this.combat.playedCount)) this.run.played[id] = (this.run.played[id] ?? 0) + n;
    // Duo : on garde les PV de chacun pour la suite de la run
    if (this.combat.duo && this.run.duoHp) this.run.duoHp = this.combat.duoHp();
    this.onEnd({
      victory: this.combat.phase === 'victoire',
      hp: this.combat.duo ? this.combat.duoHp().posipi + this.combat.duoHp().negapi : this.combat.player.hp,
      consumed: this.combat.consumedRelics,
      shinies: this.combat.enemies.filter((e) => e.shiny).length,
      fled: this.combat.fled,
      stolenUid: this.combat.escapedWith?.uid,
    });
  }

  private render(): void {
    if (this.ended) return;
    const c = this.combat;
    this.el.classList.toggle('can-disguise', this.canDisguise());
    if (c.phase === 'victoire' && !c.fled && !this.endSfx) setTimeout(() => this.finish(), 1300);
    if ((c.phase === 'victoire' || c.phase === 'defaite') && !this.endSfx) {
      this.endSfx = true;
      setTimeout(() => sfx(c.phase === 'victoire' ? 'victoire' : 'defaite'), 500);
    }
    const p = c.player;
    const targeting = false;

    const scene = this.root.querySelector('.scene');
    if (scene) scene.className = scene.className.replace(/ ?field-[wt]-[a-z-]+/g, '') +
      (c.weatherActive() ? ` field-w-${c.weatherActive()}` : '') + (c.terrain ? ` field-t-${c.terrain.id}` : '');
    const fieldChips = [
      c.weather ? `<div class="field-chip ${c.weatherActive() ? '' : 'off'}" data-tip="<b>${WEATHER[c.weather.id].name}</b><br>${WEATHER[c.weather.id].text}${c.weatherActive() ? '' : '<br><i>Annulée par Air Lock.</i>'}">${WEATHER[c.weather.id].icon} ${WEATHER[c.weather.id].name}<span class="turns">⏳ ${c.weather.turns}</span></div>` : '',
      c.terrain ? `<div class="field-chip terrain" data-tip="<b>${TERRAINS[c.terrain.id].name}</b><br>${TERRAINS[c.terrain.id].text}">${TERRAINS[c.terrain.id].icon} ${TERRAINS[c.terrain.id].name}<span class="turns">⏳ ${c.terrain.turns}</span></div>` : '',
    ].join('');
    const prevHand = this.snapshotHand();
    this.el.innerHTML = `
      ${topbar(this.run, `${this.opts.label} · tour ${c.turn}`, p.hp, c.duo ? { ...c.duoHp(), maxes: { ...c.duo.maxes, [c.duo.front]: c.player.maxHp } } : undefined)}
      ${fieldChips ? `<div class="field-chips">${fieldChips}</div>` : ''}
      <div class="field">
        <div class="fighter player ${p.block > 0 ? 'has-block' : ''} ${(p.statuses.sommeil ?? 0) > 0 ? 'asleep' : ''}" data-who="player">
          ${this.statusRow(p, true)}
          <div class="platform"></div>
          <img class="sprite player-sprite ${c.duo && Date.now() - this.duoSlideAt < 700 ? 'duo-in' : ''} ${c.dynaTurns > 0 ? 'dyna' : ''} ${p.dex === 869 || (p.dex >= 86900 && p.dex < 87000) ? 'charmilly' : ''}" src="${asset(this.playerSpriteUrl())}" alt="${esc(p.name)}" style="top:${footOffset(asset(this.playerSpriteUrl()), 340, () => this.render())}px">
          ${this.hpBar(p)}
          ${p.character === 'zeraora' ? this.courantGauge() : ''}
          ${p.character === 'brindibou' || c.brin.arrows !== 1 || (p.statuses.visee ?? 0) > 0 ? this.quiverGauge() : ''}
          ${p.character === 'cremy' || c.crem.slots > 0 ? this.sweetsGauge() : ''}
          ${p.character === 'cremy' || c.crem.oven.length ? this.ovenGauge() : ''}
          ${c.duo ? this.duoBackHtml() : ''}
        </div>
        ${p.familiar ? this.babyHtml(p.familiar) : ''}
        ${c.ally ? this.allyHtml(!!p.familiar) : ''}
        <div class="enemies">
          ${c.enemies.map((e) => this.enemyHtml(e, targeting)).join('')}
        </div>
      </div>
      <div class="hud">
        <div class="energy ${orbUrl(c.fused ? 'duo-fusion' : playerOrbKey(p.character)) ? 'has-orb' : ''} ${p.energy === 0 ? 'empty' : ''}" ${orbUrl(c.fused ? 'duo-fusion' : playerOrbKey(p.character)) ? `style="--orb:url('${orbUrl(c.fused ? 'duo-fusion' : playerOrbKey(p.character))}')"` : ''} data-tip="Points d'Action (PA) : ${p.energy} sur ${p.maxEnergy}. Chaque carte coûte des PA ; ils se rechargent à chaque tour.">
          <span class="energy-num">${p.energy}</span>
        </div>
        ${c.chromaCharm ? this.sparkCounter() : ''}
        ${this.showAuraCounter() ? `<div class="aura-counter ${p.aura >= 25 ? 'high' : ''} ${p.aura !== this.lastAura ? 'bump' : ''}" data-tip="<b>Aura : ${p.aura}</b><br>${this.combat.crimson ? 'Cramoisi : ta prochaine attaque inflige autant de Brûlure que d’Aura à sa cible (l’Aura est alors consommée). Seules Aurasphère et les cartes d’Aura s’en servent pour les dégâts.' : 'Chaque point d’Aura ajoute 1 dégât à ta prochaine attaque (l’Aura est alors consommée).'} ${p.character === 'riolu' ? 'Tu en gagnes en jouant certaines cartes et en perdant des PV.' : 'Tu en gagnes seulement avec les cartes qui en donnent.'}">
          ${iconImg('aura', 'aura-ico')}<span class="aura-num">${p.aura}</span><small>Aura</small>
        </div>` : ''}
        <div class="pile draw ${backUrl(p.character) ? 'has-back' : ''}" ${backUrl(p.character) ? `style="--back:url('${backUrl(p.character)}')"` : ''} data-tip="Pioche : ${c.drawPile.length} carte(s). Quand elle est vide, la défausse est mélangée. Clique pour voir ce qu'elle contient (dans le désordre).">
          <span>${c.drawPile.length}</span><small>Pioche</small>
        </div>
        <div class="hand">${c.hand.map((card, i) => this.cardHtml(card, i, c.hand.length)).join('')}</div>
        <div class="pile exhaust" data-tip="Cartes épuisées : ${c.exhaustPile.length}. Retirées jusqu'à la fin du combat. Clique pour les voir.">
          <span>${c.exhaustPile.length}</span><small>${c.noel ? 'Hotte' : 'Épuisées'}</small>
        </div>
        <div class="pile discard" data-tip="Défausse : ${c.discardPile.length} carte(s). Clique pour les voir.">
          <span>${c.discardPile.length}</span><small>Défausse</small>
        </div>
        ${c.canDynamax ? `<button class="dyna-btn ${c.dynaTurns > 0 ? 'on' : ''}" ${c.dynaUsed || c.phase !== 'joueur' || this.busy ? 'disabled' : ''} data-tip="<b>Dynamax</b> (une fois par combat)<br>Pendant ${DYNAMAX_TURNS} tours, tes attaques deviennent des capacités Dynamax : dégâts ×1,5 et un effet selon leur type (Pyromax : Zénith, Hydromax : Pluie, Végémax : Champ Herbu…). Seules les attaques Dynamax blessent vraiment Éthernatos Infinimax.">${c.dynaTurns > 0 ? `DYNAMAX · ${c.dynaTurns}` : c.dynaUsed ? 'Dynamax utilisé' : 'DYNAMAX'}</button>` : ''}
        <button class="end-turn ${c.phase === 'joueur' && !this.busy && settings().endTurnHint && !c.hand.some((x) => c.canPlay(x)) ? 'nothing-left' : ''}" ${c.phase !== 'joueur' || this.busy ? 'disabled' : ''}>${c.phase === 'ennemi' ? 'Tour ennemi…' : 'Fin du tour <kbd>E</kbd>'}</button>
      </div>
      ${(c.phase === 'victoire' && !c.fled) ? '' : c.phase === 'victoire' || c.phase === 'defaite' ? this.endOverlay() : ''}
    `;
    if (c.pendingPick?.from === 'main' && !this.root.querySelector('.card-choice')) this.showPickChoice(); else this.el.classList.remove('hand-pick');
    this.animateHand(prevHand);
    if (c.pendingCapsule && !this.capsuleShowing && c.phase === 'joueur') void this.capsuleReveal();
    this.lastAura = this.combat.player.aura;
    // Carte choisie au toucher (sans glisser) : on montre les dégâts sur chaque ennemi
    if (this.selected !== null && !this.drag) this.showDamageBadges(true);
  }

  /** Le Bébé Kangourex, à côté de sa mère. */
  private babyHtml(f: import('../core/combat').Familiar): string {
    if (f.hp <= 0) return '<div class="fighter bebe dead" data-who="bebe"><span class="bebe-ko">Bébé K.O.</span></div>';
    const pct = (f.hp / f.maxHp) * 100;
    const plan = this.combat.babyPlan();
    return `
      <div class="fighter bebe" data-who="bebe" data-tip="<b>${this.run.character === 'mew' ? 'Bébé Mew' : 'Bébé Kangourex'}</b><br>• <b>Fin de ton tour</b> : attaque un ennemi au hasard (${plan ? `${plan.dmg} dégâts${plan.times > 1 ? ` × ${plan.times}` : ''}` : '—'}).<br>• <b>Puissance ${f.power}</b> : ses dégâts, et le bonus des cartes « Bébé ».<br>${f.defense ? `• <b>Défense ${f.defense}</b> : chaque coup qu'il encaisse est réduit de ${f.defense}.<br>` : ''}• <b>Bouclier</b> : il encaisse les attaques ennemies à ta place tant qu'il a des PV.<br>• S'il est K.O., Kangourex gagne Attaque +2.">
        <div class="bebe-tags">
          <span class="bebe-tag atk" title="">⚔ ${plan ? `${plan.dmg}${plan.times > 1 ? `×${plan.times}` : ''}` : 0}<small>fin du tour</small></span>
          <span class="bebe-tag pow">✦ ${f.power}<small>Puissance</small></span>
          ${f.defense ? `<span class="bebe-tag pow">⛨ ${f.defense}<small>Défense</small></span>` : ''}
          <span class="bebe-tag shield">🛡<small>te protège</small></span>
        </div>
        <img class="sprite bebe-sprite" src="${asset(this.run.character === 'mew' ? 'sprites/pokemon/bebe-mew.png' : babySprite(this.run.skin, this.run.act))}" alt="Bébé">
        <div class="hpbar small">
          ${f.block > 0 ? `<div class="block-badge ${iconUrl('protection') ? 'has-ico' : ''}" ${iconUrl('protection') ? `style="--ico:url('${iconUrl('protection')}')"` : ''}>${f.block}</div>` : ''}
          <div class="hp-track"><div class="hp-fill" style="width:${pct}%;background:var(--hp-green)"></div></div>
          <div class="hp-text">${f.hp}/${f.maxHp}</div>
        </div>
      </div>`;
  }

  /** La Nuit Noire : Zacian ou Zamazenta, qui combat à tes côtés. */
  private allyHtml(withBaby: boolean): string {
    const a = this.combat.ally!;
    const s = ALLY_STATS[a.kind];
    if (a.hp <= 0) return `<div class="fighter allie dead ${withBaby ? 'with-bebe' : ''}" data-who="allie"><span class="bebe-ko">${a.name} K.O.</span></div>`;
    if (a.kind === 'togepi') return `
      <div class="fighter allie togepi ${withBaby ? 'with-bebe' : ''}" data-who="allie" data-tip="<b>Togepi</b> (allié)<br>• <b>Fin de ton tour</b> : Métronome joue une carte au hasard parmi toutes les cartes du jeu.<br>• Les ennemis l’attaquent une fois sur deux à ta place.<br>• Quand tu gagnes de la Protection, il en gagne autant.">
        <div class="bebe-tags"><span class="bebe-tag atk">🎲<small>Métronome</small></span></div>
        <img class="sprite allie-sprite" src="${asset(`sprites/pokemon/front/${s.sprite}.png`)}" alt="Togepi">
        <div class="hpbar small">
          ${a.block > 0 ? `<div class="block-badge">${a.block}</div>` : ''}
          <div class="hp-track"><div class="hp-fill" style="width:${(a.hp / a.maxHp) * 100}%;background:var(--hp-green)"></div></div>
          <div class="hp-text">${a.hp}/${a.maxHp}</div>
        </div>
      </div>`;
    return `
      <div class="fighter allie ${withBaby ? 'with-bebe' : ''}" data-who="allie" data-tip="<b>${a.name}</b> (allié)<br>• <b>Fin de ton tour</b> : ${s.move} frappe l’ennemi le plus abîmé (${s.dmg} dégâts${s.block ? `, puis te donne ${s.block} Protection` : ''}).<br>• Seules les attaques d’Éthernatos le touchent.">
        <div class="bebe-tags"><span class="bebe-tag atk">⚔ ${s.dmg}<small>${s.move}</small></span>${s.block ? `<span class="bebe-tag shield">🛡 ${s.block}<small>pour toi</small></span>` : ''}</div>
        <img class="sprite allie-sprite" src="${asset(`sprites/pokemon/front/${ALLY_STATS[a.kind].sprite}.png`)}" alt="${esc(a.name)}">
        <div class="hpbar small">
          ${a.block > 0 ? `<div class="block-badge">${a.block}</div>` : ''}
          <div class="hp-track"><div class="hp-fill" style="width:${(a.hp / a.maxHp) * 100}%;background:var(--hp-green)"></div></div>
          <div class="hp-text">${a.hp}/${a.maxHp}</div>
        </div>
      </div>`;
  }

  /** Duo : le partenaire en retrait (derrière, plus petit) et les bonus Plus / Moins. */
  private duoSlideAt = 0;
  private duoBackHtml(): string {
    const c = this.combat, d = c.duo!;
    const back = d.front === 'posipi' ? 'negapi' : 'posipi';
    const hp = d.hp[back], ko = hp <= 0;
    const name = back === 'posipi' ? 'Posipi' : 'Négapi';
    const bmax = d.maxes[back];
    const pct = Math.max(0, (hp / bmax) * 100);
    const both = c.duoBoth();
    return `<div class="duo-back ${ko ? 'ko' : ''} ${Date.now() - this.duoSlideAt < 700 ? 'duo-out' : ''}" data-tip="<b>${name}</b> (en retrait) : ${hp}/${bmax} PV.${ko ? '<br><b>K.O.</b> — Court-Circuit : ses cartes sont injouables. Il se relèvera au Centre Pokémon, grâce à un événement qui rend des PV ou au prochain acte.' : '<br>Joue une de ses cartes pour le faire passer devant (Relais).'}">
        <img src="${asset(skinSprite(back === 'posipi' ? 311 : 312, this.run.skin))}" alt="${name}">
        <div class="duo-mini-hp"><div style="width:${pct}%"></div></div><span>${ko ? 'K.O.' : `${hp}/${bmax}`}</span>
        ${c.player.block && !ko ? `<b class="duo-shared-block" data-tip="La Protection est partagée : elle couvre aussi ${name} quand il passe devant.">🛡 ${c.player.block}</b>` : ''}
      </div>
      <div class="duo-bonus ${c.nectar ? 'nectar' : ''}">
        ${both && d.plus ? `<span class="plus" data-tip="<b>Plus</b> : ta prochaine carte Négapi inflige ${d.plus} dégâts de plus.">＋${d.plus}</span>` : ''}
        ${both && d.minus ? `<span class="minus" data-tip="<b>Moins</b> : ta prochaine carte Posipi à 2 PA ou plus coûte ${d.minus} PA de moins.">−${d.minus} PA</span>` : ''}
        ${!both ? '<span class="cc" data-tip="<b>Court-Circuit</b> : un des deux est K.O., les bonus Plus et Moins sont perdus.">⚡ Court-Circuit</span>' : ''}
        <span class="seq" data-tip="Surcharge : alterne Posipi → Négapi → Posipi → Négapi dans le même tour pour créer une Décharge Synchro (une fois par combat).">${d.seq.slice(-4).map((s) => `<i class="${s}"></i>`).join('')}</span>
      </div>`;
  }

  private hpBar(f: Fighter): string {
    const pct = Math.max(0, (f.hp / f.maxHp) * 100);
    const color = pct > 50 ? 'var(--hp-green)' : pct > 20 ? 'var(--hp-yellow)' : 'var(--hp-red)';
    const grudge = f === this.combat.player ? 0 : (f.statuses.rancoeur ?? 0);
    // Mue (Munja) : affichée à côté des PV, la barre devient jaune tant qu'une Mue protège
    const mue = f === this.combat.player ? (f.statuses.mue ?? 0) : 0;
    return `
      <div class="hpbar">
        ${f.block > 0 ? `<div class="block-badge ${iconUrl('protection') ? 'has-ico' : ''}" ${iconUrl('protection') ? `style="--ico:url('${iconUrl('protection')}')"` : ''} data-tip="Protection : absorbe les dégâts avant les PV. Disparaît au début de ton tour.">${f.block}</div>` : ''}
        <div class="hp-track ${f.block > 0 ? 'shielded' : ''}"><div class="hp-fill" style="width:${pct}%;background:${mue > 0 && !this.combat.ninja ? 'var(--hp-mue)' : color}"></div>${grudge > 0 ? `<div class="hp-grudge" style="width:${Math.min(grudge, Math.max(0, f.hp)) / f.maxHp * 100}%" data-tip="Rancœur ${grudge} : exécuté à la fin de son tour si elle dépasse ses PV (${f.hp})."></div>` : ''}</div>
        <div class="hp-text">${f.hp}/${f.maxHp}${grudge > 0 ? ` <span class="grudge-num">(${grudge})</span>` : ''}</div>
        ${mue > 0 ? `<div class="mue-badge" data-tip="${esc(STATUS_INFO.mue.label)} : ${this.combat.ninja ? `+${mue} Attaque (chaque Mue donne +1 Attaque, une perte de PV en retire une).` : esc(STATUS_INFO.mue.text(mue))}">${(this.combat.noel && iconImg('mue-noel')) || iconImg('mue') || '🐚'}<b>${mue}</b></div>` : ''}
      </div>`;
  }

  /** Zeraora : jauge de Courant en forme de pile, du rouge au vert, qui clignote en bleu à 10 (forge du Poing Plasma). */
  private courantGauge(): string {
    const n = this.combat.player.statuses.courant ?? 0;
    const f = Math.min(1, n / 10);
    const full = n >= 10;
    const color = full ? '#4fc3ff' : `hsl(${Math.round(f * 120)} 85% 50%)`;
    const cells = Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    return `<div class="courant-gauge ${full ? 'full' : ''}" style="--cg:${color}" data-tip="${esc(`<b>Courant : ${n}</b><br>${STATUS_INFO.courant.text(n)}`)}">
      <div class="cg-body">${cells}</div><div class="cg-cap"></div><span class="cg-num">${n}</span>
    </div>`;
  }

  /** Brindibou : arc bandé derrière lui, Flèches-Plumes encochées sur la corde, Visée en haut à droite. */
  private quiverGauge(): string {
    const c = this.combat;
    const ready = c.brin.arrows;
    const stuck = c.enemies.reduce((s, e) => s + (e.hp > 0 ? e.statuses.cloue ?? 0 : 0), 0);
    const v = c.player.statuses.visee ?? 0;
    const tip = `<b>Flèches-Plumes : ${ready} prête${ready > 1 ? 's' : ''}${stuck ? `, ${stuck} plantée${stuck > 1 ? 's' : ''}` : ''}</b><br>Il faut une Flèche pour jouer un Tir : il ajoute ta Visée à ses dégâts, puis la Flèche reste plantée dans la cible (Clouée : +25 % de dégâts subis). 3 coups sur elle ou un K.O. la font revenir.<br><b>Visée : ${v}</b><br>${STATUS_INFO.visee.text(v)}`;
    const shown = Math.min(ready, 5);
    const arrows = Array.from({ length: shown }, (_, i) => {
      const off = (i - (shown - 1) / 2) * 12;
      return `<img class="bow-arrow" src="${asset('ui/brindibou/fleche.png')}" alt="" style="--dy:${off}px;--rot:${(i - (shown - 1) / 2) * -4}deg">`;
    }).join('');
    return `<div class="brin-bow ${ready ? '' : 'empty'}" data-tip="${esc(tip)}">
      <img class="bow-img" src="${asset('ui/brindibou/arc.png')}" alt="">
      ${arrows}
      ${ready > 5 ? `<span class="bow-more">×${ready}</span>` : ''}
      <span class="bow-visee ${v > 0 ? 'has' : ''}" data-tip="${esc(tip)}"><img src="${asset('ui/brindibou/visee.png')}" alt="">${v}</span>
    </div>`;
  }

  /** Crèmy : le Four, avec les cartes qui cuisent (elles reviennent Dorées au début de ton prochain tour). */
  private ovenGauge(): string {
    const c = this.combat;
    const list = c.crem.oven.map((x) => `${esc(c.def(x.card).name)}${x.turns > 1 ? ` (encore ${x.turns} tours)` : ''}`);
    const tip = `<b>Le Four</b><br>${list.length ? `En train de cuire : ${list.join(', ')}.<br>Elles reviennent dans ta main au début de ton prochain tour, <b>Dorées</b> : améliorées pour le combat, et 1 PA de moins.` : 'Vide. Enfourne une carte : elle cuit pendant un tour et revient Dorée (améliorée pour le combat, 1 PA de moins).'}${c.crem.baked ? `<br>Cartes sorties du four ce combat : ${c.crem.baked}.` : ''}`;
    return `<div class="cremy-oven ${list.length ? 'on' : ''}" data-tip="${esc(tip)}"><img class="oven-ico" src="${asset('ui/cremy/four.webp')}" alt=""><b class="oven-num">${list.length}</b></div>`;
  }

  /** Crèmy : sucreries posées au-dessus de sa tête (la première est la prochaine dégustée). */
  private sweetsGauge(): string {
    const c = this.combat;
    // en arc de cercle au-dessus de sa tête, comme les orbes du Défectueux : de droite à gauche (la première,
    // prochaine dégustée, à droite ; les nouvelles arrivent à gauche)
    const n = c.crem.slots;
    const spread = Math.min(150, 34 * (n - 1));
    const pos = (i: number) => { const a = ((n > 1 ? spread / 2 - (spread * i) / (n - 1) : 0) * Math.PI) / 180; return `left:calc(50% + ${Math.round(Math.sin(a) * 96) - 22}px);top:${Math.round(-Math.cos(a) * 96) + 96}px`; };
    const slots = Array.from({ length: n }, (_, i) => {
      const o = c.crem.orbs[i];
      if (!o) return `<span class="sweet orb empty" style="${pos(i)}" data-tip="Emplacement de sucrerie libre"><img class="orb-shell" src="${asset(orbImage('vide'))}" alt=""></span>`;
      const d = ORNS[o];
      const fav = c.crem.fav === o;
      const tip = `<b>${esc(d.name)}${fav ? ' ★ favori' : ''}</b><br>Posée : ${esc(sweetText(c, o, 'pose'))}<br>Dégustée : ${esc(sweetText(c, o, 'deguste', i))}${i === 0 ? '<br><i>Prochaine à être dégustée.</i>' : ''}`;
      return `<span class="sweet orb ${i === 0 ? 'next' : ''} ${fav ? 'fav' : ''}" style="--c:${d.color};--i:${i};${pos(i)}" data-tip="${esc(tip)}"><img class="orb-shell" src="${asset(orbImage(o))}" alt="">${o === 'ruban' ? `<b class="sweet-charge">${c.crem.charges[i] ?? 0}</b>` : ''}</span>`;
    }).join('');
    const ar = c.player.statuses.arome ?? 0;
    return `<div class="sweets-gauge">${slots}${ar ? `<span class="sweet-arome" data-tip="<b>Arôme ${ar}</b><br>Les effets de tes sucreries gagnent ${ar > 0 ? '+' : ''}${ar} (sauf Trèfle).">✿ ${ar}</span>` : ''}</div>`;
  }

  /** Pas de Flèche-Plume : l'arc tremble. */
  private flashBow(): void {
    const b = this.el.querySelector('.brin-bow');
    if (!b) return;
    b.classList.remove('no-arrow'); void (b as HTMLElement).offsetWidth; b.classList.add('no-arrow');
  }

  /** Flèches-Plumes plantées dans un ennemi Cloué, collées sur son sprite. */
  private stuckArrows(e: EnemyState): string {
    const n = Math.min(e.statuses.cloue ?? 0, 4);
    if (!n) return '';
    const spots = [[22, -112, -12], [44, -80, 8], [10, -66, 18], [50, -132, -20]];
    return `<div class="stuck-arrows" data-tip="${esc(`<b>Clouée</b><br>${STATUS_INFO.cloue.text(e.statuses.cloue ?? 0)}`)}">${spots.slice(0, n).map(([x, y, r]) =>
      `<img class="stuck-arrow" src="${asset('ui/brindibou/fleche.png')}" alt="" style="--x:${x}px;--y:${y}px;--r:${r}deg">`).join('')}</div>`;
  }

  private typeBadges(types: PokeType[]): string {
    return types.map((t) => `<span class="type-badge" style="background:${TYPE_COLORS[t]}">${TYPE_LABELS[t]}</span>`).join('');
  }

  private statusRow(f: Fighter, isPlayer: boolean): string {
    const items: string[] = [];
    // L'Aura de Riolu et Mew est affichée dans son compteur, à côté de l'énergie
    if (isPlayer && this.combat.player.aura > 0 && !this.showAuraCounter()) {
      const a = this.combat.player.aura;
      items.push(`<span class="status aura" data-tip="${this.combat.crimson ? `Aura (Cramoisi) : ta prochaine attaque inflige ${a} Brûlure à sa cible, puis l'Aura retombe à 0.` : `Aura : ta prochaine attaque inflige +${a} dégâts, puis l'Aura retombe à 0.`}">${iconImg('aura')}Aura ${a}</span>`);
    }
    // Talents actifs d'un Pokémon sauvage (sa carte Talent jouée)
    if (!isPlayer) for (const t of (f as EnemyState).talents ?? []) items.push(`<span class="status power" data-tip="<b>Talent — ${esc(ENEMY_TALENTS[t].name)}</b><br>${esc(ENEMY_TALENTS[t].text)}">${iconImg('talent')}${esc(ENEMY_TALENTS[t].name)}</span>`);
    if (isPlayer) {
      for (const [k, v] of Object.entries(this.combat.player.powers) as [PowerId, number][]) {
        const info = POWER_INFO[k];
        items.push(`<span class="status power" data-tip="<b>Talent — ${esc(info.label)}</b><br>${esc(info.text(v))}">${iconImg('talent')}${info.label}</span>`);
      }
      if (this.combat.eeveePlus) items.push(`<span class="status power" data-tip="<b>Talent — Adaptabilité+</b><br>Les attaques de ton type infligent 35 % de dégâts en plus. +3 Protection chaque fois que tu pioches une carte pendant ton tour.">${iconImg('talent')}Adaptabilité+</span>`);
      if (this.combat.player.freeTurn) items.push('<span class="status free" data-tip="Lire-Esprit : tes cartes coûtent 0 PA ce tour.">0 PA !</span>');
    }
    for (const [k, v] of Object.entries(f.statuses) as [StatusId, number][]) {
      if (!v || (k === 'etincelle' && isPlayer && this.combat.chromaCharm)) continue;
      if (k === 'mue' && isPlayer) continue; // la Mue s'affiche à côté des PV
      if (k === 'courant' && isPlayer && this.combat.player.character === 'zeraora') continue; // le Courant a sa jauge sous les PV
      if (k === 'visee' && isPlayer) continue; // la Visée s'affiche dans le carquois, sous les PV
      if (k === 'arome' && isPlayer) continue; // l'Arôme s'affiche à côté des sucreries
      const info = STATUS_INFO[k];
      const n = k === 'attaque' || k === 'defense' ? (v > 0 ? `+${v}` : `−${-v}`) : k === 'simple' && v > 50 ? '∞' : `${v}`;
      items.push(`<span class="status" style="--c:${info.color}" data-tip="${esc(info.label)} : ${esc(info.text(v))}">${iconImg(k)}${info.label} ${n}</span>`);
    }
    return `
      <div class="nameplate">
        <span class="fname">${esc(f.name)}</span>${this.typeBadges(f.types)}
      </div>
      <div class="statuses">${items.join('')}</div>`;
  }

  /** Compteur d'Étincelles (Charme Chroma), près des PA : une orbe avec 5 étoiles noires en arc qui se remplissent. */
  private sparkCounter(): string {
    const n = Math.min(5, this.combat.player.statuses.etincelle ?? 0);
    const POS: [number, number][] = [[17.7, 30.4], [32.6, 17.3], [50, 12.5], [68.5, 17.3], [82, 30.4]];
    const star = iconUrl('etoile-pleine');
    const stars = POS.map(([x, y], i) => i < n ? `<img class="sc-star-on" style="left:${x}%;top:${y}%;--i:${i}" src="${star}" alt="">` : '').join('');
    return `<div class="spark-orb ${n >= 5 ? 'full' : ''} ${this.showAuraCounter() ? 'with-aura' : ''}" style="--orb:url('${iconUrl('orbe-etincelle')}')" data-tip="<b>Étincelles : ${n}/5</b><br>${esc(STATUS_INFO.etincelle.text(n))} Tu ne peux pas en avoir plus de 5 : consomme-les pour en gagner d'autres.">${stars}<span class="spark-num">${n}</span></div>`;
  }

  /** Compteur d'Aura : toujours pour Riolu ; pour Mew seulement s'il a une carte qui donne de l'Aura (ou de l'Aura en cours). */
  private auraDeck?: boolean;
  private showAuraCounter(): boolean {
    const c = this.combat;
    if (c.player.character === 'riolu') return true;
    if (c.player.character !== 'mew') return false;
    if (c.player.aura > 0) return true;
    this.auraDeck ??= this.run.deck.some((k) => JSON.stringify(cardDef(k.defId, k.upgraded).effects).includes('aura'));
    return this.auraDeck;
  }

  /** Sprite du joueur : Méga-Quelorior après une Méga-Évolution copiée. */
  private playerSpriteUrl(): string {
    const p = this.combat.player;
    return this.combat.playerMega && p.dex === 235 ? 'sprites/pokemon/mega-quelorior.png' : skinSprite(p.dex, this.run.skin);
  }

  private enemyHtml(e: EnemyState, targeting: boolean): string {
    if (e.hp <= 0) return `<div class="fighter enemy dead" data-who="${e.uid}"></div>`;
    const d0 = ENEMY_DEFS[e.defId];
    const gm = e.phase === 2 && d0.phase2?.transform ? d0.phase2.transform.gimmick : d0.gimmick;
    const skT = gm?.id === 'champion' && this.combat.champion?.creme ? CHAMPION_CREME_TALENT[this.combat.champion.creme] : gm?.id === 'champion' && this.combat.champion?.skin ? CHAMPION_SKIN_TALENT[this.combat.champion.skin] : undefined;
    const alt = e.altSprite ?? ENEMY_DEFS[e.defId].sprite; // formes de Zarbi, Necrozma transformé
    const sprite = e.spriteUrl ? e.spriteUrl : ENEMY_DEFS[e.defId].look === 'primal' ? 'sprites/pokemon/dialga-primal.png' : alt ? `sprites/pokemon/${e.shiny ? 'shiny' : 'front'}/${alt}.png` : e.form ? `sprites/pokemon/${e.shiny ? 'shiny' : 'front'}/arceus/${e.form}.png` : e.shiny ? `sprites/pokemon/shiny/${e.dex}.png` : `sprites/pokemon/front/${e.dex}.png`;
    return `
      <div class="fighter enemy ${e.block > 0 ? 'has-block' : ''} ${(e.statuses.sommeil ?? 0) > 0 ? 'asleep' : ''} ${targeting ? 'targetable' : ''} ${this.hoverEnemy === e.uid && targeting ? 'hovered' : ''}" data-who="${e.uid}">
        ${this.intentHtml(e)}
        ${this.statusRow(e, false)}
        ${gm ? `<div class="gimmick" data-tip="<b>${esc(gm.name)}</b><br>${esc(gm.text)}${skT ? `<br><b>${esc(skT.name)}</b><br>${esc(skT.text)}` : ''}">★ ${esc(gm.name)}${skT ? ` · ${esc(skT.name)}` : ''}</div>` : ''}
        <div class="platform"></div>
        ${e.tera ? `<img class="tera-crown" src="${asset(`ui/tera/${e.tera}.png`)}" alt="" style="--teracol:${TYPE_COLORS[e.tera]}" data-tip="<b>Téracristallisé : type ${TYPE_LABELS[e.tera]}</b><br>Son type Téra remplace ses types, et il peut lancer Téra Explosion. Vaincs-le pour gagner un Éclat Téra (3 Éclats : change le type d'une de tes cartes).">` : ''}
        <img class="sprite front ${ENEMY_DEFS[e.defId].look === 'dynamax' && e.flags.dynaDone ? '' : ENEMY_DEFS[e.defId].look ?? ''} ${e.flags.vanished ? 'vanished' : ''} ${e.tera ? 'tera' : ''} ${this.combat.gimmickOf(e) === 'frenetique' && !e.flags.calme ? 'frenzy' : ''}" ${e.tera ? `style="--teracol:${TYPE_COLORS[e.tera]}"` : ''} src="${asset(sprite)}" alt="${esc(e.name)}">
        ${this.stuckArrows(e)}
        ${e.shiny ? '<span class="shiny-star" data-tip="Chromatique ! Rapportera le double de Pokédollars.">★</span>' : ''}
        ${this.hpBar(e)}
      </div>`;
  }

  private intentHtml(e: EnemyState): string {
    const m = e.intent;
    const dmg = this.combat.previewIntentDamage(e);
    let label = '';
    let tip = esc(m.name);
    const allMoves = [m, ...(e.extraIntents ?? [])];
    const champDmg = this.combat.gimmickOf(e) === 'champion' ? this.combat.previewChampionDamages(e) : null;
    const markLoss = champDmg ? this.combat.previewChampionMarkLoss(e).reduce((a, b) => a + b, 0) : 0;
    const champTotal = champDmg ? allMoves.reduce((s, x, i) => s + (champDmg[i] ?? 0) * (x.hits ?? 1), 0) + markLoss : 0;
    if (champDmg && champTotal > 0) {
      label = `${champTotal}`;
      tip += ` : ${champTotal} dégâts en tout${markLoss ? `, dont ${markLoss} PV perdus par les Marques` : ''} (${allMoves.map((x, i) => (champDmg[i] !== null ? `${esc(x.name)} ${champDmg[i]}${(x.hits ?? 1) > 1 ? `×${x.hits}` : ''}` : '')).filter(Boolean).join(', ')})`;
    } else if (m.intent === 'attaque') {
      label = `${dmg}${m.hits && m.hits > 1 ? `×${m.hits}` : ''}`;
      tip += ` : attaque ${m.pokeType ? TYPE_LABELS[m.pokeType] : ''} de ${label} dégâts`;
      if (m.playerStatus) tip += ` et ${m.playerStatus.stacks} ${STATUS_INFO[m.playerStatus.status].label}`;
      if (m.block) tip += `, puis gagne ${m.block} Protection`;
    } else if (m.intent === 'defense') {
      label = m.block ? `${m.block}` : m.heal ? `+${m.heal}` : '';
      tip += m.block ? ` : gagne ${m.block} Protection` : m.heal ? ` : récupère ${m.heal} PV` : '';
    } else if (m.intent === 'handicap' && m.playerStatus) {
      tip += ` : t'applique ${m.playerStatus.stacks} ${STATUS_INFO[m.playerStatus.status].label}`;
    } else if (m.intent === 'boost') {
      const parts = [m.selfStatus ? `${STATUS_INFO[m.selfStatus.status].label} +${m.selfStatus.stacks}` : '', m.block ? `${m.block} Protection` : ''].filter(Boolean);
      tip += ` : se renforce (${parts.join(', ')})`;
    } else if (m.intent === 'recharge') {
      tip += ' : ne peut pas agir ce tour-ci. Profites-en !';
    }
    if (m.id === 'larcin-dore' && this.combat.gimmickOf(e) === 'voleur' && !this.combat.stolen) tip += ', puis te vole une carte rare !';
    if (m.glitch) tip = `<b>Glitchée</b> : type, puissance et effet tirés au hasard. ${tip}`;
    if (m.talent) tip = `<b>Talent — ${esc(ENEMY_TALENTS[m.talent].name)}</b> : ${esc(ENEMY_TALENTS[m.talent].text)}`;
    if (m.flee) { label = 'Fuite !'; tip += this.combat.stolen ? ` : s'enfuit avec ${esc(cardDef(this.combat.stolen.defId).name)} ! Dernière chance de le battre.` : ' : s’enfuit !'; }
    // Soutien (Lumivole) : l'effet va à un allié
    const mate = m.ally ? this.combat.aliveEnemies().find((x) => x.uid !== e.uid) : undefined;
    if (mate) { tip = tip.replace('gagne', `donne à ${mate.name}`).replace('récupère', `soigne ${mate.name} de`).replace('se renforce', `renforce ${mate.name}`); label = `${label} → ${mate.name}`; }
    const color = m.pokeType ? TYPE_COLORS[m.pokeType] : '#888';
    // Miroir Originel : on voit à l'avance quelle carte de ton deck Arceus va copier
    const mirrorIdx = [m, ...(e.extraIntents ?? [])].map((x, i) => (x.mirrorOf ? i : -1)).filter((i) => i >= 0);
    const mirrorMoves = mirrorIdx.map((i) => [m, ...(e.extraIntents ?? [])][i]);
    const mirrors = mirrorMoves.map((x) => this.combat.mirrorDef(x.mirrorOf!, !!x.mirrorUp));
    // Champion : les cartes annoncées montrent les vrais dégâts qu'elles vont t'infliger (Attaque, types, réduction du tournoi…)
    const mirrorText = (i: number) => {
      const mv = mirrorMoves[i], d = mirrors[i];
      const dm = champDmg ? champDmg[mirrorIdx[i]] : this.combat.previewMoveDamage(e, mv);
      // Talent de skin (Alchimie, Justicier Cramoisi…) : le statut réellement infligé
      const ps = mv.playerStatus;
      let swapped = false;
      const d2 = ps ? { ...d, effects: d.effects.map((x) => (x.kind === 'statut' && x.on !== 'soi' && !swapped && (swapped = true) ? { ...x, status: ps.status, stacks: ps.stacks } : x)) } : d;
      const baseAmt = (d2.effects.find((x) => x.kind === 'degats') as { amount?: number } | undefined)?.amount ?? null;
      return dm !== null && baseAmt !== null ? cardText(d2, dm, baseAmt) : ps ? cardText(d2, null, null) : undefined;
    };
    const grib = (e.extraIntents ?? []).some((x) => x.id === 'gribouille-champion');
    const champ = this.combat.gimmickOf(e) === 'champion';
    if (mirrors.length || grib) tip = champ ? `<b>${esc(e.name)}</b> va jouer ${[...mirrors.map((d) => `<b>${esc(d.name)}</b>`), ...(grib ? ['<b>Gribouille</b> (copie la dernière carte que tu joues ce tour)'] : [])].join(' puis ')}.` : `<b>Miroir Originel</b> : Arceus va jouer ${mirrors.map((d) => `<b>${esc(d.name)}</b>`).join(' puis ')}, avec les mêmes effets que tes cartes.`;
    // Survol de l'intention : la carte qu'il va utiliser
    let hover = '';
    if (!mirrors.length && m.intent !== 'recharge' && !m.flee) {
      const { def, text } = this.enemyMoveCard(m, dmg ?? 0);
      hover = `<div class="intent-card">${m.signature ? '<span class="sig">Capacité exclusive</span>' : ''}${renderCard(def, { classes: `no-cost ${m.signature ? 'signature' : ''}`, text })}</div>`;
    }
    return `${mirrors.length || grib ? `<div class="mirror-preview n${mirrors.length} ${champ ? 'champ' : ''} ${champ && this.combat.enemies.length > 1 ? 'champ-top' : ''}" data-tip="${tip}"><small>${champ ? 'Va jouer ses cartes' : 'Va jouer tes cartes'}</small><div class="mp-row">${mirrors.map((d, i) => `<div class="mp-card" data-i="${i}">${renderCard({ ...d, enchants: undefined, enchant: undefined }, { classes: 'no-cost', text: champ ? mirrorText(i) : undefined })}</div>`).join('')}${grib ? '<div class="mp-card mp-grib"><b>?</b><span>Gribouille</span><small>ta dernière carte</small></div>' : ''}</div></div>` : ''}
      <div class="intent intent-${champTotal > 0 ? 'attaque' : m.intent} ${hover ? 'has-card' : ''} ${m.glitch ? 'intent-glitch' : ''}" ${hover ? '' : `data-tip="${tip}"`} style="--tc:${color}">
        ${iconImg(`intent-${champTotal > 0 ? 'attaque' : m.intent}`, 'intent-ico') || INTENT_ICONS[champTotal > 0 ? 'attaque' : m.intent]}<span>${label}</span>${m.randomType && m.pokeType ? `<em class="intent-type" style="background:${color}">${TYPE_LABELS[m.pokeType]}</em>` : ''}
        ${hover}
      </div>${this.stolenHtml(e)}`;
  }

  /** Mordudor : la carte volée est affichée sous son intention. */
  private stolenHtml(e: EnemyState): string {
    const k = this.combat.stolen;
    if (!k || this.combat.gimmickOf(e) !== 'voleur' || e.hp <= 0) return '';
    const d = cardDef(k.defId, k.upgraded);
    const left = Math.max(0, 5 - this.combat.turn);
    return `<div class="stolen-card has-card"><span>Volé : <b>${esc(d.name)}</b>${left ? ` <small>(fuite dans ${left} tour${left > 1 ? 's' : ''})</small>` : ''}</span><div class="intent-card">${renderCard(d, { classes: 'no-cost' })}</div></div>`;
  }

  private cardHtml(card: Card, i: number, n: number): string {
    const c = this.combat;
    const d = c.def(card);
    const playable = c.canPlay(card);
    const base = d.effects.find((e) => e.kind === 'degats');
    const target = this.selected === card.uid && this.hoverEnemy !== null ? this.hoverEnemy : undefined;
    const dmg = c.previewCardDamage(card, target);
    const mid = (n - 1) / 2;
    // Efficacité du type, ennemi par ennemi (sur l'ennemi visé s'il y en a un) :
    // tous pareils → Super efficace / Pas très efficace / Peu d'effet (immunité) ; sinon « … sur certains »
    let eff = '';
    if (d.category === 'attaque' && (dmg !== null || base)) {
      const foes = target !== undefined ? c.aliveEnemies().filter((e) => e.uid === target) : c.aliveEnemies();
      const res = foes.map((e) => (hasImmunity(d.pokeType, e.types) ? 'imm' : typeMultiplier(d.pokeType, e.types) > 1 ? 'super' : typeMultiplier(d.pokeType, e.types) < 1 ? 'weak' : 'neutre'));
      const all = (k: string) => res.length > 0 && res.every((r) => r === k);
      if (all('super')) eff = 'super-eff';
      else if (all('imm')) eff = 'imm-eff';
      else if (res.length && res.every((r) => r === 'weak' || r === 'imm')) eff = 'not-eff';
      else if (res.includes('super')) eff = 'super-eff part-eff';
      else if (res.includes('weak') || res.includes('imm')) eff = 'not-eff part-eff';
    }
    // Solaire / Lunaire : la carte déclencherait son bonus si on la jouait maintenant → contour lumineux + astre
    const fl = astralFlags(c, d);
    const astral = `${fl.sol ? 'astral-sol' : ''} ${fl.lun ? 'astral-lun' : ''} ${c.isCopy(card) ? 'usurpee' : ''}`;
    const html = renderCard(d, {
      uid: card.uid,
      frame: c.isCopy(card) ? 'usurpee' : c.goldUids.has(card.uid) ? 'doree' : undefined, // Dorée : le cadre « sorti du four »
      classes: `${astral} ${playable ? 'playable' : 'unplayable'} ${this.selected === card.uid ? 'selected' : ''} ${eff} ${c.duo && d.duoSide && d.duoSide !== c.duo.front && playable ? `duo-relay ${c.nectar ? `relay-${d.duoSide}` : ''}` : ''} ${c.chromaCharm && ((c.player.statuses.etincelle ?? 0) >= 5 || c.isChromaCard(card.uid)) && playable ? 'chroma-next' : ''} ${c.dreamUids.has(card.uid) ? 'dream-card' : ''} ${c.goldUids.has(card.uid) ? 'doree' : ''}`,
      style: `--rot:${(i - mid) * 4}deg;--lift:${Math.abs(i - mid) * 6}px`,
      text: cardText(d, dmg, base && base.kind === 'degats' ? base.amount : null),
      stab: c.player.types.includes(d.pokeType),
      cost: c.costOf(card),
      costTooHigh: c.costOf(card) > c.player.energy,
    });
    if (!fl.sol && !fl.lun) return html;
    const kind = fl.sol && fl.lun ? ['eclipse', 'Éclipse'] : fl.sol ? ['sun', 'Solaire'] : ['moon', 'Lunaire'];
    const badge = `<i class="astral-tag astral-tag-${kind[0]}"><b class="astral-${kind[0]}"></b>${kind[1]}</i>`;
    const end = html.lastIndexOf('</div>');
    return `${html.slice(0, end)}${badge}${html.slice(end)}`;
  }

  private endOverlay(): string {
    const win = this.combat.phase === 'victoire';
    return `
      <div class="overlay">
        <div class="panel">
          <h2>${this.combat.escapedWith ? 'Il s’est enfui !' : this.combat.fled ? 'Ils ont fui !' : win ? 'Victoire !' : 'K.O.…'}</h2>
          <p>${this.combat.escapedWith ? `Mordudor a filé avec <b>${esc(cardDef(this.combat.escapedWith.defId).name)}</b> : la carte est perdue.` : this.combat.fled ? 'Les ennemis se sont enfuis : pas de récompense.' : win ? `${esc(this.combat.player.name)} remporte le combat avec ${this.combat.player.hp} PV.` : `${esc(this.combat.player.name)} est tombé au combat. La run est terminée.`}</p>
          <button class="btn primary next">${win ? 'Continuer' : 'Voir le bilan'}</button>
        </div>
      </div>`;
  }

  // ——— Événements visuels ———

  /** Pour tester les animations depuis la console : window.__vfx('feu'). */
  demoVfx(type: PokeType, onPlayer = false): void {
    this.vfxOn(onPlayer ? 'player' : this.combat.aliveEnemies()[0].uid, type);
  }
  demoShield(): void { this.fxAt('player', (x, y, w) => playShield(this.fx, x, y, w)); }
  demoTalent(): void { this.fxAt('player', (x, y) => playTalent(this.fx, x, y, '#c9a6ff')); }

  /** Position (dans le calque d'effets) du centre d'un combattant, mise à l'échelle de l'écran comprise. */
  /** Au pied du combattant (Vampigraine qui pousse du sol). */
  private fxAtFeet(who: Who, fn: (x: number, y: number, w: number) => void): void {
    const el = this.whoEl(who)?.querySelector('.sprite') ?? this.whoEl(who);
    if (!el) return;
    const r = el.getBoundingClientRect(), s = this.root.getBoundingClientRect(), k = s.width / this.root.offsetWidth || 1;
    fn((r.left - s.left + r.width / 2) / k, (r.bottom - s.top - r.height * 0.06) / k, r.width / k);
  }

  private fxAt(who: Who, fn: (x: number, y: number, w: number) => void): void {
    const el = this.whoEl(who)?.querySelector('.sprite') ?? this.whoEl(who);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const s = this.root.getBoundingClientRect();
    const k = s.width / this.root.offsetWidth || 1;
    fn((r.left - s.left + r.width / 2) / k, (r.top - s.top + r.height * 0.55) / k, r.width / k);
  }

  /** Coordonnées (dans le calque d'effets) de deux combattants, pour les rayons et projectiles. */
  private fromTo(a: Who, b: Who, fn: (x1: number, y1: number, x2: number, y2: number) => void): void {
    const pos = (w: Who) => {
      const el = this.whoEl(w)?.querySelector('.sprite') ?? this.whoEl(w);
      if (!el) return null;
      const r = el.getBoundingClientRect(), s = this.root.getBoundingClientRect(), k = s.width / this.root.offsetWidth || 1;
      return [(r.left - s.left + r.width / 2) / k, (r.top - s.top + r.height * 0.5) / k];
    };
    const p = pos(a), q = pos(b);
    if (p && q) fn(p[0], p[1], q[0], q[1]);
  }

  /** Type de la dernière carte jouée (couleur de l'effet de talent). */
  private lastPlayedType: PokeType = 'normal';
  /** Carte glitchée en cours : ses effets visuels habituels sont remplacés par une animation au hasard. */
  private glitchFx = false;

  /** Carte glitchée : une ou deux animations tirées au hasard (purement visuel). */
  private glitchAnim(): void {
    const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
    const types = POKE_TYPES;
    const whos: Who[] = ['player', ...this.combat.aliveEnemies().map((e) => e.uid)];
    const n = Math.random() < 0.35 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const t = pick(types), a = pick(whos), b = pick(whos.filter((w) => w !== a).length ? whos.filter((w) => w !== a) : whos);
      const kind = pick(['beam', 'orb', 'impact', 'impact', 'shield', 'sprouts', 'status', 'talent'] as const);
      setTimeout(() => {
        if (kind === 'beam' || kind === 'orb') { this.fromTo(a, b, (x1, y1, x2, y2) => (kind === 'beam' ? playBeam : playOrb)(this.fx, x1, y1, x2, y2, t)); setTimeout(() => this.vfxOn(b, t), 300); }
        else if (kind === 'impact') this.vfxOn(a, t, 1.2);
        else if (kind === 'shield') this.fxAt(a, (x, y, w) => playShield(this.fx, x, y, w));
        else if (kind === 'sprouts') this.fxAtFeet(a, (x, y, w) => playSprouts(this.fx, x, y, w));
        else if (kind === 'status') this.fxAt(a, (x, y) => playStatusFx(this.fx, x, y, pick(['brulure', 'poison', 'gel', 'paralysie', 'peur', 'confusion', 'attraction', 'sommeil'])));
        else this.fxAt(a, (x, y) => playTalent(this.fx, x, y, TYPE_COLORS[t]));
      }, i * 260);
    }
  }

  /** Animation d'attaque (par type) sur un combattant. */
  private vfxOn(who: Who, type: PokeType, strength = 1): void {
    const el = this.whoEl(who)?.querySelector('.sprite') ?? this.whoEl(who);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const s = this.root.getBoundingClientRect();
    const k = s.width / this.root.offsetWidth || 1; // le jeu est mis à l'échelle de l'écran
    playVfx(this.fx, (r.left - s.left + r.width / 2) / k, (r.top - s.top + r.height * 0.55) / k, type, strength);
  }

  /** Marque déclenchée : éclair bleu + explosion sur la cible. */
  private markStrike(who: Who): void {
    const el = this.whoEl(who)?.querySelector('.sprite') ?? this.whoEl(who);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const s = this.root.getBoundingClientRect();
    const k = s.width / this.root.offsetWidth || 1;
    playMarkStrike(this.fx, (r.left - s.left + r.width / 2) / k, (r.top - s.top + r.height * 0.55) / k);
    sfxType('electrik', 0.6);
  }

  private whoEl(who: Who): HTMLElement | null {
    return this.el.querySelector(`.fighter[data-who="${who}"]`);
  }

  private showEvents(events: CombatEvent[]): void {
    const offsets = new Map<string, number>();
    const effShown = new Set<string>();
    const at = (who: Who) => {
      const k = String(who);
      const o = offsets.get(k) ?? 0;
      offsets.set(k, o + 1);
      return o;
    };
    for (const [i, ev] of events.entries()) {
      switch (ev.type) {
        case 'damage': {
          const o = at(ev.target);
          const jx = this.jitter();
          const tone = ev.effectiveness === 'super' ? ' super' : ev.effectiveness === 'faible' || ev.effectiveness === 'immunite' ? ' weak' : '';
          const showDmg = ev.amount > 0 || ev.blocked === 0;
          if (showDmg) this.float(ev.target, `−${ev.amount}`, `num dmg${tone}`, o, undefined, jx);
          // Ce que la Protection a absorbé : petit chiffre à côté, avec l'icône de bouclier
          if (ev.blocked > 0) this.float(ev.target, `${ev.blocked}`, 'num blocked', o, undefined, jx + (showDmg ? (tone === ' super' ? 76 : 64) : 0), showDmg ? 10 : 0);
          // Efficacité : une seule mention par cible et par salve (coups multiples), sous le premier chiffre
          const effKey = `${String(ev.target)}:${ev.effectiveness}`;
          if (!effShown.has(effKey)) {
            effShown.add(effKey);
            if (ev.effectiveness === 'super') this.float(ev.target, 'Super efficace !', 'eff super', 0, undefined, 0, 44);
            if (ev.effectiveness === 'faible') this.float(ev.target, 'Pas très efficace…', 'eff weak', 0, undefined, 0, 40);
            if (ev.effectiveness === 'immunite') this.float(ev.target, "Peu d'effet…", 'eff weak', 0, undefined, 0, 40);
          }
          if (ev.amount > 0) this.shake(ev.target, ev.effectiveness === 'super');
          break;
        }
        case 'hp-loss':
          this.float(ev.target, `−${ev.amount}`, `num dmg ${ev.source}`, at(ev.target), undefined, this.jitter());
          if (ev.source !== 'carte') this.fxAt(ev.target, (x, y) => playTickFx(this.fx, x, y, ev.source));
          this.shake(ev.target);
          break;
        case 'block':
          this.float(ev.target, `+${ev.amount}`, 'num block', at(ev.target), undefined, this.jitter(), -48); // au-dessus de l'effet de bouclier
          if (ev.amount > 0) this.glow(ev.target, 'block');
          if (ev.amount > 0) { sfx('protection'); if (!this.glitchFx) this.fxAt(ev.target, (x, y, w) => playShield(this.fx, x, y, w)); }
          break;
        case 'heal':
          this.float(ev.target, `+${ev.amount}`, 'num heal', at(ev.target), undefined, this.jitter());
          if (ev.amount > 0) { this.glow(ev.target, 'heal'); this.fxAt(ev.target, (x, y) => playStatusFx(this.fx, x, y, 'soin')); }
          sfx('soin');
          break;
        case 'status': {
          const info = STATUS_INFO[ev.status];
          const n = ev.status === 'attaque' || ev.status === 'defense' ? (ev.stacks > 0 ? ` +${ev.stacks}` : ` −${-ev.stacks}`) : '';
          this.float(ev.target, `${info.label}${n}`, 'status', at(ev.target), info.color);
          if (ev.stacks > 0 && !this.glitchFx) {
            if (ev.status === 'vampigraine') this.fxAtFeet(ev.target, (x, y, w) => playSprouts(this.fx, x, y, w));
            else this.fxAt(ev.target, (x, y) => playStatusFx(this.fx, x, y, ev.status === 'attaque' || ev.status === 'defense' ? `${ev.status}+` : ev.status));
          } else if (ev.stacks < 0 && !this.glitchFx && (ev.status === 'attaque' || ev.status === 'defense')) this.fxAt(ev.target, (x, y) => playStatusFx(this.fx, x, y, `${ev.status}-`));
          break;
        }
        case 'enemy-move': {
          const el = this.whoEl(ev.uid);
          el?.classList.add('lunge');
          if (ev.move?.damage !== undefined) {
            sfxType(ev.move.pokeType ?? 'normal', 1.2);
            const shape = attackShape(ev.move.name), t = ev.move.pokeType ?? 'normal';
            if (shape) this.fromTo(ev.uid, 'player', (x1, y1, x2, y2) => (shape === 'beam' ? playBeam : playOrb)(this.fx, x1, y1, x2, y2, t));
            setTimeout(() => this.vfxOn('player', t, (ev.move!.hits ?? 1) > 1 ? 1.3 : 1), shape ? 320 : 180);
          }
          else if (ev.move) sfx('statut');
          if (ev.move && (ev.move.damage !== undefined || ev.move.signature)) this.showEnemyCard(ev.uid, ev.move, ev.damage ?? ev.move.damage ?? 0);
          else this.float(ev.uid, ev.name, 'move', 0);
          break;
        }
        case 'grudge-kill':
          sfxType('feu', 1.4);
          this.fxAt(ev.uid, (x, y, w) => playGrudgeBlast(this.fx, x, y, w));
          break;
        case 'ko':
          this.whoEl(ev.target)?.classList.add('fainting');
          sfx('ko');
          break;
        case 'sweet': { // Crèmy : la sucrerie quitte l'arc au-dessus de sa tête et file vers sa cible
          const d = ORNS[ev.o];
          const img = asset(`ui/cremy/orbe-${ev.o}.webp`);
          this.fxAt('player', (px, py) => this.fxAt(ev.target, (tx, ty) => {
            const sx = px, sy = py - 150;
            playSweet(this.fx, sx, sy, ev.target === 'player' ? px : tx, ev.target === 'player' ? py : ty, img, d.color, ev.eaten);
          }));
          sfx(ev.eaten ? 'deguste' : 'sucrerie');
          // la suite (dégâts, soin…) s'affiche quand la sucrerie arrive sur sa cible
          const rest = events.slice(i + 1);
          if (rest.length) { setTimeout(() => this.showEvents(rest), ev.target === 'player' ? 380 : ev.eaten ? 560 : 440); return; }
          break;
        }
        case 'player-move':
          this.float('player', ev.name, 'move', 0);
          break;
        case 'show-card':
          this.showPlayedCard(ev.def, ev.label, ev.failed);
          break;
        case 'card-exhausted':
          this.showExhaustedCards(ev.defs, ev.by);
          break;
        case 'marque':
          this.markStrike(ev.target);
          break;
        case 'card-added':
          this.showAddedCard(ev.def, ev.to, ev.count, ev.label, ev.big);
          break;
        case 'chroma':
          sfx('shiny');
          break;
        case 'duo-swap':
          this.duoSlideAt = Date.now();
          playCry(`audio/cri-${ev.front === 'posipi' ? 311 : 312}.ogg`, 0.35);
          if (this.combat.nectar && !ev.ko) this.nectarBurst(ev.front);
          break;
        case 'energy':
          this.floatEnergy(`${ev.delta > 0 ? '+' : '−'}${Math.abs(ev.delta)} PA`, ev.reason, ev.delta > 0);
          break;
        case 'meteo':
          this.banner(ev.name, ev.ended);
          if (!ev.ended) sfxType((FIELD_TYPE as Record<string, PokeType>)[ev.id] ?? 'normal');
          break;
        case 'break':
          this.float(ev.target, 'Protection brisée !', 'eff weak', at(ev.target));
          break;
        case 'power':
          this.float('player', POWER_INFO[ev.power].label, 'status', at('player'), '#c9a6ff');
          this.fxAt('player', (x, y) => playTalent(this.fx, x, y, TYPE_COLORS[this.lastPlayedType] ?? '#c9a6ff'));
          sfx('soin');
          break;
        case 'relic': {
          this.float('player', relicDef(ev.id).name, 'status', at('player'), '#ffe08a');
          const icon = this.el.querySelector(`.tb-relics [data-relic="${ev.id}"]`);
          icon?.classList.remove('pulse');
          void (icon as HTMLElement | null)?.offsetWidth;
          icon?.classList.add('pulse');
          break;
        }
        case 'aura':
          break;
      }
    }
  }

  /** Carte de l'attaque ennemie, affichée au milieu de l'écran. */
  private enemyCardFreeAt = 0;
  private showEnemyCard(uid: number, m: EnemyMove, dmg: number, queued = false): void {
    // Arceus joue deux cartes d'affilée : la seconde attend que la première ait été vue
    const now = performance.now();
    if (!queued && this.enemyCardFreeAt > now) {
      const wait = this.enemyCardFreeAt - now;
      this.enemyCardFreeAt += paced(1300);
      setTimeout(() => this.showEnemyCard(uid, m, dmg, true), wait);
      return;
    }
    if (!queued) this.enemyCardFreeAt = now + paced(1300);
    const e = this.combat.enemy(uid);
    const { def, text, orig } = this.enemyMoveCard(m, dmg);
    this.fx.querySelector('.enemy-card')?.remove();
    const box = document.createElement('div');
    box.className = 'enemy-card';
    const champ = !!e && this.combat.gimmickOf(e) === 'champion';
    box.innerHTML = orig
      ? `<div class="enemy-card-who">${champ ? (m.copied ? `<span class="sig mirror">${m.name.startsWith('Gribouille') ? 'Gribouille' : 'Gène Ancestral'}</span>${esc(e?.name ?? '')} utilise TA carte !` : `<span class="sig champ">Champion</span>${esc(e?.name ?? '')} joue sa carte`) : `<span class="sig mirror">Miroir Originel</span>${esc(e?.name ?? '')} utilise TA carte !`}</div>${renderCard(def, { classes: `no-cost ${champ && !m.copied ? '' : 'mirror-card'}` })}`
      : `<div class="enemy-card-who">${m.signature ? '<span class="sig">Capacité exclusive</span>' : ''}${esc(e?.name ?? '')} utilise</div>${renderCard(def, { classes: `no-cost ${m.signature ? 'signature' : ''}`, text })}`;
    if (orig) box.classList.add('mirror');
    this.fx.appendChild(box);
    this.lastEnemyCard = performance.now();
    setTimeout(() => box.remove(), paced(1500));
  }

  /** La carte d'une capacité ennemie (affichée quand il l'utilise, et au survol de son intention). */
  private enemyMoveCard(m: EnemyMove, dmg: number): { def: CardDef; text: string; orig: CardDef | null } {
    const effects: Effect[] = m.damage !== undefined ? [{ kind: 'degats', amount: dmg, hits: m.hits, drain: m.drain }] : [];
    if (m.recoil) effects.push({ kind: 'perte-pv', amount: m.recoil });
    if (m.playerStatus) effects.push({ kind: 'statut', status: m.playerStatus.status, stacks: m.playerStatus.stacks, on: 'cible' });
    if (m.selfStatus) effects.push({ kind: 'statut', status: m.selfStatus.status, stacks: m.selfStatus.stacks, on: 'soi' });
    if (m.mega) effects.push({ kind: 'statut', status: 'defense', stacks: m.mega.defense, on: 'soi' });
    if (m.block) effects.push({ kind: 'protection', amount: m.block });
    if (m.heal) effects.push({ kind: 'soin', amount: m.heal });
    if (m.meteo) effects.push({ kind: 'meteo', id: m.meteo, turns: 5 } as Effect);
    // Miroir Originel : la carte copiée garde le cadre et l'illustration de TA carte
    const orig = m.mirrorOf ? this.combat.mirrorDef(m.mirrorOf, !!m.mirrorUp) : null;
    const def: CardDef = orig
      ? { ...orig, id: `miroir-${orig.id}`, artName: orig.artName ?? orig.name.replace(/\+$/, ''), enchants: undefined, enchant: undefined }
      : { id: `ennemi-${m.id}`, name: m.name, artName: m.art, copiedSignature: m.signature || undefined, character: 'normal', pokeType: m.pokeType ?? 'normal', category: m.talent ? 'talent' : m.damage !== undefined ? 'attaque' : 'technique', rarity: 'depart', cost: 0, target: 'ennemi', effects, upgrade: {} };
    const extra: string[] = [];
    if (m.talent) extra.push(`<b>Talent</b> : ${esc(ENEMY_TALENTS[m.talent].text)}`);
    if (m.pierce) extra.push('<b>Ignore ta Protection.</b>');
    if (m.perMoney) extra.push(`(${m.perMoney} dégâts par tranche de ${m.moneyStep ?? 10} ₽ que tu as)`);
    if (m.addCards) extra.push(`Ajoute ${m.addCards.count} <b>${esc(cardDef(m.addCards.id).name)}</b> à ta ${m.addCards.to === 'main' ? 'main' : m.addCards.to === 'defausse' ? 'défausse' : 'pioche'}.`);
    if (m.discard) extra.push(`Épuise ${m.discard > 1 ? `${m.discard} de tes cartes` : 'une de tes cartes'} au hasard.`);
    if (m.summon) extra.push('Appelle une ouvrière en renfort.');
    if (m.mega) extra.push(`Devient <b>${esc(m.mega.name)}</b>.`);
    const text = [cardText(def, null, null), ...extra].filter(Boolean).join(' ');
    return { def, text, orig };
  }

  private lastEnemyCard = 0;

  /** Nectar et Venin : le Relais répand des points roses (Posipi) et violets (Négapi). */
  private nectarBurst(front: 'posipi' | 'negapi'): void {
    const el = this.root.querySelector<HTMLElement>('.fighter.player');
    if (!el) return;
    const r = el.getBoundingClientRect(), fr = this.fx.getBoundingClientRect();
    const cx = r.left - fr.left + r.width / 2, cy = r.top - fr.top + r.height / 2;
    for (let i = 0; i < 26; i++) {
      const dot = document.createElement('i');
      dot.className = `nectar-dot ${i % 2 ? 'pink' : 'violet'} ${front}`;
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
      dot.style.left = `${cx}px`; dot.style.top = `${cy}px`;
      dot.style.setProperty('--dx', `${Math.cos(a) * d}px`); dot.style.setProperty('--dy', `${Math.sin(a) * d - 30}px`);
      dot.style.animationDelay = `${Math.random() * 0.15}s`;
      this.fx.appendChild(dot);
      setTimeout(() => dot.remove(), 1200);
    }
  }

  /** Une carte rejoint ton deck ou une pile : elle apparaît au centre puis glisse vers sa place. */
  private addedQueue = 0;
  private showAddedCard(def: CardDef, to: 'pioche' | 'defausse' | 'main' | 'deck', count = 1, label?: string, big = false): void {
    const delay = this.addedQueue++ * 650;
    const hold = big ? 1800 : 0; // Poing Plasma : la carte reste affichée plus longtemps
    setTimeout(() => {
      this.addedQueue = Math.max(0, this.addedQueue - 1);
      const box = document.createElement('div');
      box.className = `added-card ${big ? 'big' : ''}`;
      if (big) sfx('shiny');
      box.innerHTML = `<div class="added-label">${label ? esc(label) : to === 'deck' ? 'Rejoint ton deck' : to === 'defausse' ? 'Dans ta défausse' : to === 'main' ? 'Dans ta main' : 'Dans ta pioche'}${count > 1 ? ` ×${count}` : ''}</div>${renderCard(def)}`;
      this.fx.appendChild(box);
      const sel = to === 'defausse' ? '.pile.discard' : to === 'pioche' ? '.pile.draw' : to === 'main' ? '.hand' : '.tb-deck';
      const dest = this.root.querySelector(sel) ?? this.root.querySelector('.pile.discard');
      setTimeout(() => {
        if (dest) {
          const r = dest.getBoundingClientRect(), b = box.getBoundingClientRect(), s = this.root.getBoundingClientRect(), k = s.width / this.root.offsetWidth || 1;
          box.style.setProperty('--tx', `${(r.left + r.width / 2 - (b.left + b.width / 2)) / k}px`);
          box.style.setProperty('--ty', `${(r.top + r.height / 2 - (b.top + b.height / 2)) / k}px`);
        }
        box.classList.add('go');
      }, 750 + hold);
      setTimeout(() => box.remove(), 1350 + hold);
    }, delay);
  }

  /** Cartes épuisées par un gardien ou un dominant : montrées au centre, elles brûlent puis filent vers les cartes épuisées. */
  private showExhaustedCards(defs: CardDef[], by: string): void {
    setTimeout(() => this.showExhaustedNow(defs, by), 1300); // après la carte de l'attaque ennemie
  }

  private showExhaustedNow(defs: CardDef[], by: string): void {
    const box = document.createElement('div');
    box.className = 'exhausted-cards';
    box.innerHTML = `<div class="added-label">${esc(by)} : ${defs.length > 1 ? 'cartes épuisées' : 'carte épuisée'}</div><div class="exhausted-row">${defs.map((d) => renderCard(d)).join('')}</div>`;
    this.fx.appendChild(box);
    const dest = this.root.querySelector('.pile.exhaust');
    setTimeout(() => {
      if (dest) {
        const r = dest.getBoundingClientRect(), b = box.getBoundingClientRect(), s = this.root.getBoundingClientRect(), k = s.width / this.root.offsetWidth || 1;
        box.style.setProperty('--tx', `${(r.left + r.width / 2 - (b.left + b.width / 2)) / k}px`);
        box.style.setProperty('--ty', `${(r.top + r.height / 2 - (b.top + b.height / 2)) / k}px`);
      }
      box.classList.add('go');
    }, 1700);
    setTimeout(() => box.remove(), 2350);
  }

  /** Carte activée par une autre carte (Atout, Photocopie, Métronome) : affichée au centre un instant. */
  private showPlayedCard(def: CardDef, label: string, failed = false): void {
    this.fx.querySelector('.enemy-card')?.remove();
    const box = document.createElement('div');
    box.className = `enemy-card played-card ${failed ? 'failed' : ''}`;
    box.innerHTML = `<div class="enemy-card-who">${esc(label)}</div>${renderCard(def)}`;
    this.fx.appendChild(box);
    setTimeout(() => box.remove(), 1500);
  }

  /** Petit texte qui s'envole au-dessus de l'orbe d'énergie (coût payé, PA gagnés ou perdus). */
  private floatEnergy(text: string, reason: string, gain: boolean): void {
    const orb = this.root.querySelector('.energy');
    if (!orb) return;
    const r = orb.getBoundingClientRect();
    const s = this.root.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = `energy-float ${gain ? 'gain' : 'loss'} ${reason ? 'why' : ''}`;
    f.innerHTML = `${text}${reason ? `<small>${reason}</small>` : ''}`;
    const k = s.width / this.root.offsetWidth || 1;
    f.style.left = `${(r.left - s.left + r.width / 2) / k}px`;
    f.style.top = `${(r.top - s.top) / k - 6 - this.fx.querySelectorAll('.energy-float').length * 48}px`;
    this.fx.appendChild(f);
    setTimeout(() => f.remove(), 1500);
  }

  /** Grande annonce au centre (météo, terrain). */
  private banner(text: string, small = false): void {
    const b = document.createElement('div');
    b.className = `field-banner ${small ? 'small' : ''}`;
    b.textContent = text;
    this.fx.appendChild(b);
    setTimeout(() => b.remove(), 1800);
  }

  /** Léger décalage horizontal aléatoire (±15 px) pour que les chiffres d'une même cible ne se superposent pas. */
  private jitter(): number {
    return Math.round((Math.random() * 2 - 1) * 15);
  }

  /**
   * Texte flottant centré au-dessus du sprite de la cible. `offset` = rang du chiffre pour cette cible dans la
   * salve d'événements (coups multiples) : chaque rang monte de 30 px. `dx` / `dy` : décalage en plus.
   */
  private float(who: Who, text: string, cls: string, offset: number, color?: string, dx = 0, dy = 0): void {
    const target = this.whoEl(who)?.querySelector('.sprite') ?? this.whoEl(who);
    if (!target) return;
    const stage = this.root.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const scale = stage.width / this.root.offsetWidth || 1;
    const div = document.createElement('div');
    div.className = `float ${cls}`;
    div.textContent = text;
    if (color) div.style.color = color;
    div.style.left = `${(r.left + r.width / 2 - stage.left) / scale + dx}px`;
    div.style.top = `${(r.top + r.height * 0.3 - stage.top) / scale - offset * 30 + dy}px`;
    this.fx.appendChild(div);
    setTimeout(() => div.remove(), 1300);
  }

  /** Secousse + flash blanc puis rouge sur le sprite touché (plus forte si le coup est super efficace). */
  private shake(who: Who, strong = false): void {
    const s = this.whoEl(who)?.querySelector('.sprite');
    if (!s) return;
    s.classList.remove('hit', 'strong');
    void (s as HTMLElement).offsetWidth;
    s.classList.add('hit');
    if (strong) s.classList.add('strong');
  }

  /** Halo bref (vert pour un soin, cyan pour de la Protection) sur la cible. */
  private glow(who: Who, kind: 'heal' | 'block'): void {
    const target = this.whoEl(who)?.querySelector('.sprite');
    if (!target) return;
    const stage = this.root.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const scale = stage.width / this.root.offsetWidth || 1;
    const g = document.createElement('div');
    const size = Math.max(r.width, r.height) / scale * 1.1;
    g.className = `target-glow ${kind}`;
    g.style.width = g.style.height = `${size}px`;
    g.style.left = `${(r.left + r.width / 2 - stage.left) / scale}px`;
    g.style.top = `${(r.top + r.height / 2 - stage.top) / scale}px`;
    this.fx.appendChild(g);
    setTimeout(() => g.remove(), 600);
  }

  // ——— Actions ———

  private refresh(): void {
    // Baies gagnées en combat (Don Naturel) : dans le sac, ou mangées tout de suite si le sac est plein
    while (this.combat.berryGifts > 0) {
      this.combat.berryGifts--;
      const id = this.run.rollBerry();
      const b = BERRY_DEFS[id];
      if (this.run.giveBerry(id)) this.combat.announce(`${b.name} obtenue !`);
      else this.combat.announce(`${b.name} : sac plein, elle t'attend après le combat`);
      sfx('baie');
    }
    const events = this.combat.drainEvents();
    this.render();
    // Jackpot : le compteur de Pokédollars suit les gains en direct
    const money = this.el.querySelector('.tb-money');
    if (money) money.textContent = `${this.run.money + this.combat.moneyGained} ₽`;
    this.showEvents(events);
    if (this.combat.pendingChoice) this.showChoice();
    if (this.combat.pendingTag) this.showTagChoice();
    if (this.combat.pendingTop) this.showTopChoice();
    if (this.combat.pendingType) this.showTypeChoice();
    if (this.combat.pendingPick) this.showPickChoice();
  }

  /** Zorua : le talent Imposteur sert une fois par acte. */
  private canDisguise(): boolean {
    return this.run.canDisguise && !this.busy && this.combat.phase === 'joueur' && !this.combat.pendingPick;
  }

  private offerDisguise(uid: number): void {
    const e = this.combat.enemy(uid);
    if (!e || this.root.querySelector('.disguise-ask')) return;
    const box = document.createElement('div');
    box.className = 'card-choice disguise-ask';
    box.innerHTML = `<div class="card-choice-title">Imposteur : prendre la forme de ${esc(e.name)} ?</div>
      <img class="disguise-preview" src="${asset(`sprites/pokemon/front/${e.dex}.png`)}" alt="">
      <p class="disguise-note">Zorua prend son apparence et son type jusqu’au début de l’acte suivant. Une seule fois par acte.</p>
      <div class="disguise-btns"><button class="btn disguise-yes">Prendre sa forme</button><button class="btn ghost disguise-no">Non</button></div>`;
    box.addEventListener('click', (ev) => {
      const t = ev.target as HTMLElement;
      ev.stopPropagation();
      if (t.closest('.disguise-yes')) {
        const def = ENEMY_DEFS[e.defId];
        if (this.combat.disguiseAs(uid)) {
          this.run.disguise = { enemyId: def.id, dex: e.dex, types: [...def.types] };
          this.run.useDisguise();
          sfx('carte');
        }
        box.remove();
        this.refresh();
      } else if (t.closest('.disguise-no')) box.remove();
    });
    this.root.appendChild(box);
  }

  /** Munja : choisir une carte de la main à épuiser, ou une carte épuisée à reprendre. */
  private showPickChoice(): void {
    const c = this.combat;
    const p = c.pendingPick;
    if (!p || this.root.querySelector('.card-choice')) return;
    const cards = c.pickOptions();
    if (p.from === 'main') return this.showHandPick(p, cards.map((x) => x.uid));
    const box = document.createElement('div');
    box.className = 'card-choice top-choice pick-choice';
    box.innerHTML = `<div class="card-choice-title">${p.title}</div>
      <div class="card-row card-choice-row top-choice-row">${cards.map((x) => renderCard(c.def(x), { classes: 'pickable' }).replace('<div class="card', `<div data-pk="${x.uid}" class="card`)).join('')}</div>
      ${p.optional ? `<button class="btn pick-done">${p.playNormal ? 'Jouer normalement' : p.imposteur !== undefined ? 'Annuler' : 'Terminer'}</button>` : ''}`;
    box.addEventListener('click', (ev) => {
      if ((ev.target as HTMLElement).closest('.pick-done')) { ev.stopPropagation(); c.finishPick(); box.remove(); this.refresh(); return; }
      const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-pk]');
      if (!el) return;
      ev.stopPropagation();
      c.pickCard(Number(el.dataset.pk));
      box.remove();
      sfx('carte');
      this.refresh();
    });
    this.root.appendChild(box);
  }

  /** Choix dans la main : pas de fenêtre, on clique directement sur la carte voulue. */
  private showHandPick(p: { title: string; optional?: boolean; playNormal?: unknown; imposteur?: number }, ok: number[]): void {
    if (this.el.querySelector('.hand-pick-banner')) return;
    this.el.classList.add('hand-pick');
    this.el.querySelectorAll<HTMLElement>('.hand .card').forEach((el) => el.classList.add(ok.includes(Number(el.dataset.uid)) ? 'pick-ok' : 'pick-no'));
    const dim = document.createElement('div');
    dim.className = 'hand-pick-dim';
    const banner = document.createElement('div');
    banner.className = 'hand-pick-banner';
    banner.innerHTML = `<div class="hand-pick-title">${p.title}</div><div class="hand-pick-hint">Clique sur une carte de ta main ↓</div>
      ${p.optional ? `<button class="btn pick-done">${p.playNormal ? 'Jouer normalement' : p.imposteur !== undefined ? 'Annuler' : 'Terminer'}</button>` : ''}`;
    banner.addEventListener('click', (ev) => {
      if (!(ev.target as HTMLElement).closest('.pick-done')) return;
      ev.stopPropagation();
      this.clearHandPick();
      this.combat.finishPick();
      this.refresh();
    });
    this.el.append(dim, banner);
  }

  private clearHandPick(): void {
    this.el.classList.remove('hand-pick');
    this.el.querySelectorAll('.hand-pick-dim, .hand-pick-banner').forEach((x) => x.remove());
    this.el.querySelectorAll('.pick-ok, .pick-no').forEach((x) => x.classList.remove('pick-ok', 'pick-no'));
  }

  /** Don Ancestral (Mew) : choisir un type ; des cartes de ce type arrivent en main, gratuites ce tour. */
  private showTypeChoice(): void {
    if (this.root.querySelector('.card-choice')) return;
    const box = document.createElement('div');
    box.className = 'card-choice type-choice';
    box.innerHTML = `<div class="card-choice-title">Don Ancestral : choisis un type</div>
      <div class="type-choice-grid">${(Object.keys(TYPE_LABELS) as PokeType[]).filter((t) => t !== 'inconnu').map((t) => `<button class="type-pick" data-type="${t}" style="--tc:${TYPE_COLORS[t]}">${TYPE_LABELS[t]}</button>`).join('')}</div>`;
    box.addEventListener('click', (ev) => {
      const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-type]');
      if (!el) return;
      ev.stopPropagation();
      this.combat.chooseType(el.dataset.type as PokeType);
      box.remove();
      sfx('carte');
      this.refresh();
    });
    this.root.appendChild(box);
  }

  /** Œil Spectral : choisir la carte à mettre au-dessus de la pioche. */
  private showTopChoice(): void {
    if (this.root.querySelector('.card-choice')) return;
    const c = this.combat;
    const box = document.createElement('div');
    box.className = 'card-choice top-choice';
    box.innerHTML = `<div class="card-choice-title">Œil Spectral : quelle carte mettre au-dessus de ta pioche ?</div>
      <div class="card-row card-choice-row top-choice-row">${[...c.drawPile].reverse().map((x) => renderCard(c.def(x), { classes: 'pickable' }).replace('<div class="card', `<div data-top="${x.uid}" class="card`)).join('')}</div>`;
    box.addEventListener('click', (ev) => {
      const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-top]');
      if (!el) return;
      ev.stopPropagation();
      c.chooseTop(Number(el.dataset.top));
      box.remove();
      sfx('carte');
      this.refresh();
    });
    this.root.appendChild(box);
  }

  /** Gribouille Taggué : 3 couleurs de bombe (effets de tissage) pour taguer la toile copiée. */
  private showTagChoice(): void {
    const t = this.combat.pendingTag;
    if (!t || this.root.querySelector('.card-choice')) return;
    const box = document.createElement('div');
    box.className = 'card-choice tag-choice';
    box.appendChild(tagPicker(t.inner, t.upgraded, t.options, (fx) => {
      this.combat.chooseTag(fx);
      box.remove();
      sfx('carte');
      this.refresh();
    }, 'Choisis la bombe pour taguer ta toile'));
    this.root.appendChild(box);
  }

  /** Aromathérapie : 3 Aromates au centre de l'écran, on en choisit un. */
  private showChoice(): void {
    const ch = this.combat.pendingChoice;
    if (!ch || this.root.querySelector('.card-choice')) return;
    const box = document.createElement('div');
    box.className = 'card-choice';
    box.innerHTML = `<div class="card-choice-title">${ch.title ?? 'Choisis un Aromate'}</div>
      <div class="card-row card-choice-row">${ch.ids.map((id) => renderCard(cardDef(id, ch.upgraded), { classes: 'pickable' }).replace('<div class="card', `<div data-pick="${id}" class="card`)).join('')}</div>
      <div class="card-choice-hint">${ch.hint ?? 'Il rejoint ta main, puis ton deck jusqu\'à la fin du combat.'}</div>`;
    box.addEventListener('click', (ev) => {
      const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-pick]');
      if (!el) return;
      ev.stopPropagation();
      this.combat.chooseCard(el.dataset.pick!);
      box.remove();
      sfx('carte');
      this.refresh();
    });
    this.root.appendChild(box);
  }

  /** Manger une baie depuis la barre du haut (pendant ton tour). */
  /** Baie à lancer sur un ennemi : on choisit la cible en cliquant dessus (Échap ou clic ailleurs pour annuler). */
  aimBerry(name: string, fx: BerryFx, onEaten: () => void): void {
    if (this.busy) return;
    const alive = this.combat.aliveEnemies();
    if (alive.length === 1) { if (this.eatBerry(name, fx, alive[0].uid)) onEaten(); return; }
    const foes = [...this.el.querySelectorAll<HTMLElement>('.enemy:not(.dead)')];
    foes.forEach((f) => f.classList.add('targetable', 'berry-aim'));
    const hint = document.createElement('div');
    hint.className = 'berry-aim-hint';
    hint.textContent = `Choisis la cible de ${name}`;
    this.el.appendChild(hint);
    const stop = () => {
      foes.forEach((f) => f.classList.remove('targetable', 'berry-aim'));
      hint.remove();
      this.el.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKey);
    };
    const onClick = (ev: MouseEvent) => {
      const foe = (ev.target as HTMLElement).closest<HTMLElement>('.enemy[data-who]');
      ev.stopPropagation(); ev.preventDefault();
      stop();
      if (foe && this.eatBerry(name, fx, Number(foe.dataset.who))) onEaten();
    };
    const onKey = (ev: KeyboardEvent) => { if (ev.key === 'Escape') stop(); };
    setTimeout(() => { this.el.addEventListener('click', onClick, true); window.addEventListener('keydown', onKey); });
  }

  eatBerry(name: string, fx: BerryFx, targetUid?: number): boolean {
    if (this.busy || !this.combat.useBerry(name, fx, targetUid)) return false;
    sfx('croque');
    if (fx.maxHp) { if (this.combat.duo && this.run.duoHp) this.run.duoGainMax(this.combat.duo.front, fx.maxHp, false); else this.run.maxHp += fx.maxHp; }
    this.refresh();
    return true;
  }

  private capsuleShowing = false;
  /** Capsule Mémoire : la carte enfermée sort de la capsule, s'affiche en grand, puis est jouée avec son animation. */
  private async capsuleReveal(): Promise<void> {
    const c = this.combat;
    const p = c.pendingCapsule;
    const card = p && c.hand.find((x) => x.uid === p.uid);
    if (!p || !card) { c.pendingCapsule = null; return; }
    this.capsuleShowing = true;
    const box = document.createElement('div');
    box.className = 'capsule-reveal';
    box.innerHTML = `<div class="capsule-reveal-label"><img src="${asset('sprites/items/capsule-memoire.png')}" alt="">Capsule Mémoire</div>${renderCard(c.def(card))}`;
    this.el.appendChild(box);
    sfx('carte');
    await sleep(1150);
    box.classList.add('out');
    await sleep(250);
    box.remove();
    while (this.busy) await sleep(100);
    c.pendingCapsule = null;
    const target = p.target !== undefined && c.enemies.some((e) => e.uid === p.target && e.hp > 0) ? p.target : c.aliveEnemies()[0]?.uid;
    c.relicFired('capsule-memoire');
    this.tryPlay(card.uid, target);
    // Pas jouable (cible impossible…) : elle retourne dans la capsule
    if (c.hand.some((x) => x.uid === card.uid)) { c.hand = c.hand.filter((x) => x.uid !== card.uid); c.fleeting.delete(card.uid); this.refresh(); }
    this.capsuleShowing = false;
  }

  private tryPlay(uid: number, targetUid?: number): void {
    if (this.busy) return;
    const card = this.combat.hand.find((x) => x.uid === uid);
    if (!card || !this.combat.canPlay(card)) {
      if (card && this.combat.brin.arrows <= 0 && isTirCard(this.combat.def(card)) && this.combat.costOf(card) <= this.combat.player.energy) this.flashBow();
      else this.flashEnergy();
      return;
    }
    this.selected = null;
    this.hoverEnemy = null;
    const isAttack = this.combat.def(card).category === 'attaque';
    if (isAttack) sfxType(this.combat.def(card).pokeType); else sfx('carte');
    const cost = this.combat.costOf(card);
    const d0 = this.combat.def(card);
    this.lastPlayedType = d0.pokeType;
    const glitched = !!d0.glitch || !!d0.keywords?.includes('glitchee');
    const targets = isAttack && !glitched ? (d0.target === 'tous' ? this.combat.aliveEnemies().map((e) => e.uid) : [targetUid ?? this.combat.aliveEnemies()[0]?.uid]) : [];
    this.combat.play(uid, targetUid);
    if (glitched) this.glitchAnim();
    // Rayons et projectiles partent de ton Pokémon vers la cible, puis l'impact par type
    const shape = attackShape(d0.name);
    for (const t of targets) {
      if (t === undefined) continue;
      if (shape) this.fromTo('player', t, (x1, y1, x2, y2) => (shape === 'beam' ? playBeam : playOrb)(this.fx, x1, y1, x2, y2, d0.pokeType));
      setTimeout(() => this.vfxOn(t, d0.pokeType), shape ? 300 : 120);
    }
    if (cost > 0) this.floatEnergy(`−${cost} PA`, '', false);
    this.glitchFx = glitched;
    this.refresh();
    this.glitchFx = false;
    if (isAttack) this.whoEl('player')?.classList.add('lunge'); // petit pas en avant vers les ennemis
    // Close Combat : la carte termine le tour
    if (this.combat.endTurnRequested && this.combat.phase === 'joueur') setTimeout(() => void this.endTurn(), 450);
  }

  /** Met à jour la cible survolée sans tout redessiner (garde le glisser fluide). */
  private updateHover(): void {
    this.el.querySelectorAll<HTMLElement>('.enemy').forEach((e) =>
      e.classList.toggle('hovered', Number(e.dataset.who) === this.hoverEnemy));
    const card = this.combat.hand.find((x) => x.uid === this.selected);
    const txt = this.el.querySelector(`.card[data-uid="${this.selected}"] .card-text > span`);
    if (!card || !txt) return;
    const d = this.combat.def(card);
    const base = d.effects.find((e) => e.kind === 'degats');
    const target = this.hoverEnemy ?? undefined;
    txt.innerHTML = cardText(d, this.combat.previewCardDamage(card, target), base && base.kind === 'degats' ? base.amount : null);
    this.showDamageBadges();
  }

  /** Pastille au-dessus de l'ennemi visé : dégâts exacts (types, résistances, talents, Protection). */
  private showDamageBadges(forAll = false): void {
    this.el.querySelectorAll('.dmg-preview').forEach((x) => x.remove());
    const card = this.combat.hand.find((x) => x.uid === this.selected);
    if (!card) return;
    const d = this.combat.def(card);
    const uids = forAll || (d.target === 'tous' && this.hoverEnemy !== null)
      ? this.combat.aliveEnemies().map((e) => e.uid)
      : this.hoverEnemy !== null ? [this.hoverEnemy] : [];
    for (const uid of uids) {
      const p = this.combat.previewOn(card, uid);
      const el = this.whoEl(uid);
      if (!p || !el) continue;
      const b = document.createElement('div');
      b.className = `dmg-preview ${p.eff}`;
      const effTxt = p.eff === 'super' ? 'Super efficace !' : p.eff === 'faible' ? 'Pas très efficace…' : p.eff === 'immunite' ? 'Peu d’effet…' : '';
      b.innerHTML = `<b>−${p.seq ? (p.seq.length <= 4 ? p.seq.join(' + ') : `${p.total} (${p.seq.length} coups)`) : `${p.perHit}${p.hits !== '1' ? ` × ${p.hits}` : ''}`}</b>${effTxt ? `<small>${effTxt}</small>` : ''}${p.blocked ? `<small class="blk">${p.blocked} absorbé${p.blocked > 1 ? 's' : ''} par la Protection</small>` : ''}`;
      el.appendChild(b);
    }
  }

  private flashEnergy(): void {
    const e = this.el.querySelector('.energy');
    e?.classList.remove('flash');
    void (e as HTMLElement | null)?.offsetWidth;
    e?.classList.add('flash');
  }

  private async endTurn(): Promise<void> {
    const c = this.combat;
    if (this.busy || c.phase !== 'joueur') return;
    this.cancelDrag();
    this.busy = true;
    this.selected = null;
    c.endPlayerTurn();
    this.refresh();
    for (const e of c.aliveEnemies()) {
      await sleep(paced(ENEMY_STEP_MS));
      if ((c.phase as string) !== 'ennemi') break;
      const t0 = performance.now();
      c.enemyAct(e.uid);
      this.refresh();
      if (this.lastEnemyCard >= t0) await sleep(paced(650)); // le temps de lire la carte de l'attaque
    }
    await sleep(paced(ENEMY_STEP_MS * 0.6));
    c.endEnemyTurn();
    this.busy = false;
    this.refresh();
    // Étourdi : le tour du joueur est passé automatiquement
    if (c.skipTurn && c.phase === 'joueur') {
      await sleep(paced(900));
      return this.endTurn();
    }
  }

  // ——— Entrées : les cartes se jouent uniquement en les tirant ———
  // Carte qui vise un ennemi : une flèche part de la carte, on relâche sur la cible.
  // Autres cartes (protections, techniques, talents) : on tire la carte vers le haut, dans le terrain.

  private onKey = (ev: KeyboardEvent): void => {
    if (this.combat.phase === 'victoire' || this.combat.phase === 'defaite') return;
    if (ev.key === 'e' || ev.key === 'E') return void this.endTurn();
    if (ev.key === 'Escape') this.cancelDrag();
  };

  private stagePoint(ev: PointerEvent): { x: number; y: number } {
    const r = this.root.getBoundingClientRect();
    const scale = r.width / this.root.offsetWidth;
    return { x: (ev.clientX - r.left) / scale, y: (ev.clientY - r.top) / scale };
  }

  /** Carte de la main sous le pointeur (autre que celle qu'on tient). */
  private handCardAt(ev: PointerEvent, uid: number): HTMLElement | null {
    return document.elementsFromPoint(ev.clientX, ev.clientY).map((x) => (x as HTMLElement).closest<HTMLElement>('.hand .card')).find((x) => x && Number(x.dataset.uid) !== uid) ?? null;
  }

  /** Carte annoncée par un champion sous le pointeur (son rang), pour Gribouille. */
  private mpCardAt(ev: PointerEvent): number | null {
    for (const h of document.elementsFromPoint(ev.clientX, ev.clientY)) {
      const m = (h as HTMLElement).closest?.('.mp-card[data-i]') as HTMLElement | null;
      if (m) return Number(m.dataset.i);
    }
    return null;
  }

  private enemyAt(ev: PointerEvent): HTMLElement | null {
    for (const h of document.elementsFromPoint(ev.clientX, ev.clientY)) {
      const f = (h as HTMLElement).closest?.('.enemy:not(.dead)') as HTMLElement | null;
      if (f) return f;
    }
    return null;
  }

  private startDrag(uid: number, ev: PointerEvent): void {
    const card = this.combat.hand.find((x) => x.uid === uid);
    const cardEl = this.el.querySelector<HTMLElement>(`.card[data-uid="${uid}"]`);
    if (!card || !cardEl || !this.drag) return;
    // (une carte Imposteur peut toujours être glissée sur une autre carte de la main)
    if (!this.combat.canPlay(card) && !this.combat.def(card).keywords?.includes('imposteur')) {
      this.flashEnergy();
      this.drag = null;
      return;
    }
    this.selected = uid;
    const d = this.combat.def(card);
    // Imposteur : la flèche de ciblage montre aussi la carte de la main visée
    const imp = !!d.keywords?.includes('imposteur');
    if (d.target === 'ennemi' || imp) {
      this.drag.mode = 'aim';
      this.drag.imp = imp;
      this.drag.enemyAim = d.target === 'ennemi';
      cardEl.classList.add('aiming');
      if (d.target === 'ennemi') this.el.querySelectorAll('.enemy:not(.dead)').forEach((e) => e.classList.add('targetable'));
      if (imp) this.el.querySelectorAll<HTMLElement>('.hand .card').forEach((e) => { if (Number(e.dataset.uid) !== uid) e.classList.add('imitable'); });
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'aim-arrow');
      svg.setAttribute('width', '1280');
      svg.setAttribute('height', '720');
      svg.innerHTML = '<path class="aim-shadow"/><path class="aim-line"/><polygon class="aim-head"/>';
      this.fx.appendChild(svg);
      this.drag.arrow = svg;
    } else {
      this.drag.mode = 'carry';
      const ghost = cardEl.cloneNode(true) as HTMLElement;
      ghost.classList.add('ghost');
      ghost.classList.remove('selected');
      this.fx.appendChild(ghost);
      cardEl.classList.add('dragging');
      this.drag.ghost = ghost;
      this.el.querySelector('.field')?.classList.add('drop-zone');
    }
    this.onPointerMove(ev);
  }

  private drawArrow(ev: PointerEvent): void {
    const d = this.drag;
    if (!d?.arrow) return;
    const cardEl = this.el.querySelector<HTMLElement>(`.card[data-uid="${d.uid}"]`);
    if (!cardEl) return;
    const r = this.root.getBoundingClientRect();
    const scale = r.width / this.root.offsetWidth;
    const cr = cardEl.getBoundingClientRect();
    const sx = (cr.left + cr.width / 2 - r.left) / scale;
    const sy = (cr.top - r.top) / scale + 10;
    const { x: ex, y: ey } = this.stagePoint(ev);
    const cx = (sx + ex) / 2;
    const cy = Math.min(sy, ey) - 110;
    const path = `M${sx} ${sy} Q${cx} ${cy} ${ex} ${ey}`;
    d.arrow.querySelector('.aim-line')!.setAttribute('d', path);
    d.arrow.querySelector('.aim-shadow')!.setAttribute('d', path);
    const ang = Math.atan2(ey - cy, ex - cx);
    const pt = (a: number, len: number) => `${ex + Math.cos(a) * len},${ey + Math.sin(a) * len}`;
    d.arrow.querySelector('.aim-head')!.setAttribute('points', `${pt(ang, 14)} ${pt(ang + 2.5, 22)} ${pt(ang - 2.5, 22)}`);
  }

  private onPointerMove = (ev: PointerEvent): void => {
    const d = this.drag;
    if (!d) return;
    if (d.mode === 'pending') {
      if (Math.hypot(ev.clientX - d.startX, ev.clientY - d.startY) > 10) this.startDrag(d.uid, ev);
      return;
    }
    if (d.mode === 'carry' && d.ghost) {
      const p = this.stagePoint(ev);
      d.ghost.style.left = `${p.x - 75}px`;
      d.ghost.style.top = `${p.y - 105}px`;
      d.ghost.classList.toggle('will-play', p.y < PLAY_LINE);
      const willPlay = p.y < PLAY_LINE;
      if (willPlay !== d.ghost.classList.contains('shown-badges')) {
        d.ghost.classList.toggle('shown-badges', willPlay);
        if (willPlay) this.showDamageBadges(true);
        else this.el.querySelectorAll('.dmg-preview').forEach((x) => x.remove());
      }
    }
    if (d.mode === 'aim') {
      this.drawArrow(ev);
      const over = d.enemyAim ? this.enemyAt(ev) : null;
      const uid = over ? Number(over.dataset.who) : null;
      const handCard = d.imp ? this.handCardAt(ev, d.uid) : null;
      this.el.querySelectorAll('.hand .card.imitate-hover').forEach((x) => { if (x !== handCard) x.classList.remove('imitate-hover'); });
      handCard?.classList.add('imitate-hover');
      d.arrow?.classList.toggle('locked', uid !== null || !!handCard);
      d.arrow?.classList.toggle('imitate', !!handCard);
      if (uid !== this.hoverEnemy) {
        this.hoverEnemy = uid;
        this.updateHover();
      }
      // Gribouille : la carte annoncée visée s'illumine
      const grib = this.combat.def(this.combat.hand.find((x) => x.uid === d.uid) ?? { uid: -1, defId: 'charge', upgraded: false }).effects.some((e) => e.kind === 'gribouille');
      const mi = grib && uid !== null ? this.mpCardAt(ev) : null;
      this.el.querySelectorAll('.mp-card').forEach((x) => x.classList.toggle('grib-hover', mi !== null && (x as HTMLElement).dataset.i === String(mi) && x.closest('.enemy') === over));
    }
  };

  private onPointerUp = (ev: PointerEvent): void => {
    const d = this.drag;
    if (!d) return;
    if (d.mode === 'pending') {
      this.drag = null;
      return;
    }
    const uid = d.uid;
    // Imposteur (Zorua) : lâchée sur une autre carte de la main, elle en devient une copie
    const onCard = this.handCardAt(ev, uid);
    if (onCard && this.combat.imitateCard(uid, Number(onCard.dataset.uid))) {
      this.cancelDrag(false);
      sfx('carte');
      this.refresh();
      return;
    }
    const over = d.mode === 'aim' && d.enemyAim ? this.enemyAt(ev) : null;
    const y = this.stagePoint(ev).y;
    if (d.ghost) {
      // la carte jouée part de l'endroit où on l'a lâchée
      const s = this.root.getBoundingClientRect();
      const k = s.width / this.root.offsetWidth || 1;
      const r = d.ghost.getBoundingClientRect();
      this.dropRect = { uid, x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k };
    }
    this.cancelDrag(false);
    // Tournoi : Gribouille lâché sur une des cartes annoncées par le champion copie cette carte-là
    this.combat.gribouillePick = d.mode === 'aim' && over ? this.mpCardAt(ev) : null;
    if (d.mode === 'aim' && over) return this.tryPlay(uid, Number(over.dataset.who));
    // Carte Imposteur sans cible : relâchée au-dessus de la ligne de jeu, elle est jouée normalement
    if (d.mode === 'aim' && d.imp && !d.enemyAim && y < PLAY_LINE) return this.tryPlay(uid);
    if (d.mode === 'carry' && y < PLAY_LINE) return this.tryPlay(uid);
    this.render();
  };

  /** Annule le glisser en cours (la carte revient dans la main). */
  private cancelDrag(redraw = true): void {
    if (!this.drag) return;
    this.drag.ghost?.remove();
    this.drag.arrow?.remove();
    this.el.querySelectorAll('.imitable, .imitate-hover').forEach((x) => x.classList.remove('imitable', 'imitate-hover'));
    this.drag = null;
    this.selected = null;
    this.hoverEnemy = null;
    if (redraw) this.render();
  }

  private bind(): void {
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);

    this.el.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0 || this.busy || this.combat.phase !== 'joueur') return;
      const cardEl = (ev.target as HTMLElement).closest<HTMLElement>('.hand .card');
      if (this.combat.pendingPick?.from === 'main') {
        // Choix dans la main : un clic sur une carte valide la choisit
        if (cardEl?.classList.contains('pick-ok')) {
          ev.preventDefault();
          this.clearHandPick();
          this.combat.pickCard(Number(cardEl.dataset.uid));
          sfx('carte');
          this.refresh();
        }
        return;
      }
      if (!cardEl) return;
      ev.preventDefault();
      this.drag = { uid: Number(cardEl.dataset.uid), startX: ev.clientX, startY: ev.clientY, mode: 'pending' };
    });

    this.el.addEventListener('click', (ev) => {
      const t = ev.target as HTMLElement;
      if (t.closest('.end-turn')) return void this.endTurn();
      if (t.closest('.dyna-btn') && this.combat.canDynamax && !this.combat.dynaUsed && this.combat.phase === 'joueur' && !this.busy) { this.combat.dynamax(); sfx('shiny'); return void this.refresh(); }
      if (t.closest('.next') && !this.ended) return this.finish();
      if (t.closest('.tb-deck')) return openDeckOverlay(this.root, { title: 'Ton deck' }, this.run);
      if (t.closest('.tb-log')) return openCombatLog(this.root, this.combat);
      // Piles : la pioche est montrée triée (pas dans l'ordre où elle sera piochée)
      const c = this.combat;
      // Œil Spectral : la pioche est montrée dans l'ordre (la prochaine carte en premier)
      if (t.closest('.pile.draw')) return c.player.powers['pioche-visible'] ? openDeckOverlay(this.root, { title: `Pioche · ${c.drawPile.length} carte(s), dans l'ordre (la prochaine en premier)`, cards: [...c.drawPile].reverse(), keepOrder: true, usurped: new Set([...c.drawPile, ...c.discardPile, ...c.exhaustPile].filter((k) => c.isUsurped(k)).map((k) => k.uid)) }, this.run) : openDeckOverlay(this.root, { title: `Pioche · ${c.drawPile.length} carte(s), dans le désordre`, cards: c.drawPile, usurped: new Set([...c.drawPile, ...c.discardPile, ...c.exhaustPile].filter((k) => c.isUsurped(k)).map((k) => k.uid)) }, this.run);
      if (t.closest('.pile.discard')) return openDeckOverlay(this.root, { title: `Défausse · ${c.discardPile.length} carte(s)`, cards: c.discardPile, usurped: new Set([...c.drawPile, ...c.discardPile, ...c.exhaustPile].filter((k) => c.isUsurped(k)).map((k) => k.uid)) }, this.run);
      if (t.closest('.pile.exhaust')) return openDeckOverlay(this.root, { title: `Cartes épuisées · ${c.exhaustPile.length}`, cards: c.exhaustPile, usurped: new Set([...c.drawPile, ...c.discardPile, ...c.exhaustPile].filter((k) => c.isUsurped(k)).map((k) => k.uid)) }, this.run);
      // Zorua (Imposteur) : cliquer sur un ennemi propose de prendre sa forme
      const foe = t.closest<HTMLElement>('.enemy[data-who]:not(.dead)');
      if (foe && this.canDisguise()) return this.offerDisguise(Number(foe.dataset.who));
    });

    this.el.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      this.cancelDrag();
    });
  }
}

/** Au-dessus de cette ligne, une carte tirée est jouée. */
const PLAY_LINE = 470;
const INTENT_ICONS: Record<string, string> = {
  recharge: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#5b6478" stroke="#1b1b1b" stroke-width="1.5"/><text x="12" y="16" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">zz</text></svg>',
  attaque: '<svg viewBox="0 0 24 24"><path d="M14.5 2.5l7 7-9.5 9.5-2-2-3.5 3.5-2.5-.5-.5-2.5L7 14l-2-2z" fill="var(--tc)" stroke="#1b1b1b" stroke-width="1.5"/></svg>',
  defense: '<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#4c8dff" stroke="#1b1b1b" stroke-width="1.5"/></svg>',
  handicap: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#9b59d0" stroke="#1b1b1b" stroke-width="1.5"/><path d="M12 7a5 5 0 1 1-5 5 3 3 0 1 1 3 3" fill="none" stroke="#fff" stroke-width="2"/></svg>',
  boost: '<svg viewBox="0 0 24 24"><path d="M12 3l8 9h-5v9H9v-9H4z" fill="#ff9b4a" stroke="#1b1b1b" stroke-width="1.5"/></svg>',
  inconnu: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#777" stroke="#1b1b1b" stroke-width="1.5"/><text x="12" y="17" font-size="13" text-anchor="middle" fill="#fff">?</text></svg>',
};

/** Particules de saison : pollen, pétales, feuilles d'automne ou neige. Positions fixes (même rendu à chaque fois). */
export function weatherParticles(kind: string): string {
  const count = kind === 'blizzard' ? 70 : kind === 'neige' || kind === 'cendres' || kind === 'orage' ? 46 : kind === 'gouttes' ? 40 : kind === 'pollen' || kind === 'poussiere' || kind === 'braises' ? 26 : 22;
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = (i * 37 + 11) % 100;
    const delay = -((i * 1.7) % 14);
    const dur = 9 + ((i * 2.3) % 7);
    const size = 0.6 + ((i * 7) % 10) / 10;
    out += `<i style="left:${x}%;animation-delay:${delay.toFixed(1)}s;animation-duration:${dur.toFixed(1)}s;--s:${size.toFixed(2)}"></i>`;
  }
  return out;
}

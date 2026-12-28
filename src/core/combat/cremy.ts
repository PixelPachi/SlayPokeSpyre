// Crèmy (→ Charmilly) : les sucreries posées comme les orbes du Défectueux (Slay the Spire).
// Chaque sucrerie a un effet posé (à la fin de ton tour ; le Trèfle au début) et un effet plus fort
// quand on la déguste (elle part). Poser une sucrerie quand les emplacements sont pleins déguste la plus ancienne.
// Aucun import d'exécution vers engine.ts : pas de dépendance circulaire.
import type { Effect } from '../model';
import type { Combat } from './engine';
import type { EnemyState } from './types';
import type { EffectHandlers } from './effects/types';
import { CREMES, ORN_IDS, ORNS, ornMasc, ornShort, type CremeId, type OrnId } from '../../data/cremy';

export interface CremState {
  /** Sucreries posées, la plus ancienne en premier (c'est elle qu'on déguste). */
  orbs: OrnId[];
  slots: number;
  /** Sucreries dégustées ce combat. */
  eaten: number;
  /** Crème de Charmilly et ornement favori (+1 à ses valeurs). */
  creme: CremeId | null;
  fav: OrnId | null;
  /** Cuillère en Argent : la première dégustation du combat est faite. */
  spoon: boolean;
  /** Pièce Montée : Arôme temporaire qui reste à perdre. */
  tempArome: number;
  /** Rubans en Sucre (comme l'orbe Obscure du Défectueux) : dégâts accumulés, alignés sur `orbs`. */
  charges: number[];
  /** Le Four : cartes qui cuisent (elles reviennent Dorées au début d'un de tes tours). */
  oven: { card: import('../model').Card; turns: number }[];
  /** Cartes sorties du four ce combat. */
  baked: number;
  /** Wagashi : sucreries différentes dégustées ce tour (Cérémonie du Thé) et Cérémonies faites ce tour. */
  turnEaten: OrnId[];
  ceremonies: number;
  /** Maître de Thé : Arôme gagné pour le tour, retiré au tour suivant. */
  teaArome: number;
  /** Secret : le Grand Buffet (les 7 sucreries posées en même temps) est déjà arrivé ce combat. */
  buffet?: boolean;
}
export const newCremState = (): CremState => ({ orbs: [], slots: 3, eaten: 0, creme: null, fav: null, spoon: false, tempArome: 0, charges: [], oven: [], baked: 0, turnEaten: [], ceremonies: 0, teaArome: 0 });
export const MAX_SLOTS = 8;

const isCremy = (c: Combat) => c.player.character === 'cremy';
/** La carte pose ou déguste des sucreries. */
const usesSweets = (c: Combat, id: string, up: boolean) => { try { return JSON.stringify(c.def({ uid: -1, defId: id, upgraded: up }).effects).includes('"kind":"cremy"'); } catch { return false; } };

/** Skins de Crèmy : leurs sucreries ont leurs propres effets (valeurs de base posé / dégusté). */
const WAG_BASE: Record<OrnId, [number, number]> = { fraise: [0, 3], baie: [2, 4], coeur: [1, 4], etoile: [1, 3], trefle: [1, 2], fleur: [2, 0], ruban: [3, 6] };
const CHOC_BASE: Record<OrnId, [number, number]> = { fraise: [1, 6], baie: [1, 4], coeur: [1, 0], etoile: [3, 8], trefle: [1, 3], fleur: [2, 3], ruban: [1, 2] };
/** Skin de Crèmy qui change l'effet des sucreries (seulement pour Crèmy lui-même). */
export const sweetSkin = (c: Combat): 'wagashi' | 'chocolatiere' | undefined => (c.player.character === 'cremy' && (c.skin === 'wagashi' || c.skin === 'chocolatiere') ? c.skin : undefined);

/** Ruban en Sucre : dégâts accumulés au moment où on le pose. */
export const RUBAN_START = 6;
/** Valeur d'une sucrerie : base + Arôme (sauf Trèfle) + 1 si c'est le favori.
 *  Ruban : « posé » = dégâts qu'il accumule à chaque fin de tour ; « dégusté » = ses dégâts de départ. */
export function ornValue(c: Combat, o: OrnId, kind: 'pose' | 'deguste'): number {
  const sk = sweetSkin(c);
  const base: Record<OrnId, [number, number]> = sk === 'wagashi' ? WAG_BASE : sk === 'chocolatiere' ? CHOC_BASE
    : { fraise: [2, 5], baie: [3, 8], coeur: [1, 3], etoile: [3, 6], trefle: [1, 1], fleur: [2, 4], ruban: [4, RUBAN_START] };
  let v = base[o][kind === 'pose' ? 0 : 1];
  const noArome = o === 'trefle' || (o === 'ruban' && kind === 'deguste') || (sk === 'wagashi' && o === 'fleur' && kind === 'deguste') || (sk === 'chocolatiere' && o === 'coeur' && kind === 'deguste');
  if (!noArome) v += c.player.statuses.arome ?? 0;
  if (c.crem.fav === o) v += 1;
  if (o === 'etoile' && c.crem.creme === 'rubis' && c.player.powers['crem-recette']) v += 3;
  return Math.max(0, v);
}

/** Texte d'une sucrerie avec ses valeurs actuelles (Arôme, favori). */
export function sweetText(c: Combat, o: OrnId, kind: 'pose' | 'deguste', i?: number): string {
  const v = ornValue(c, o, kind);
  const fav = c.crem.fav === o ? 1 : 0;
  const sk = sweetSkin(c);
  if (sk) return skinSweetText(c, sk, o, kind, v, i);
  if (kind === 'pose') switch (o) {
    case 'fraise': return `soigne ${v} PV à la fin de ton tour`;
    case 'baie': return `${v} Protection à la fin de ton tour`;
    case 'coeur': return `${v} Attraction à un ennemi au hasard à la fin de ton tour`;
    case 'etoile': return `${v} dégâts à ${c.player.powers['crem-constellation'] ? 'tous les ennemis' : 'un ennemi au hasard'} à la fin de ton tour`;
    case 'trefle': return `+${v} PA au début de ton tour${fav ? ' et pioche 1' : ''}`;
    case 'fleur': return `${v} Vampigraine à un ennemi au hasard à la fin de ton tour`;
    case 'ruban': return `ses dégâts augmentent de ${v} à la fin de ton tour`;
  }
  switch (o) {
    case 'fraise': return `soigne ${v} PV`;
    case 'baie': return `${v} Protection`;
    case 'coeur': return `${v} dégâts par Attraction de l’ennemi le plus charmé`;
    case 'etoile': return `${v} dégâts à ${c.player.powers['crem-constellation'] ? 'tous les ennemis' : 'un ennemi au hasard'}`;
    case 'trefle': return `+${1 + fav} PA et pioche ${2 + fav} cartes`;
    case 'fleur': return `${v} Vampigraine à tous les ennemis`;
    case 'ruban': return `${i !== undefined ? c.crem.charges[i] ?? v : v} dégâts à l’ennemi qui a le moins de PV`;
  }
}

/** Textes des sucreries des skins, avec leurs valeurs actuelles. */
function skinSweetText(c: Combat, sk: 'wagashi' | 'chocolatiere', o: OrnId, kind: 'pose' | 'deguste', v: number, i?: number): string {
  const w = sk === 'wagashi';
  if (kind === 'pose') switch (o) {
    case 'fraise': return w ? `soigne ${v + variety(c)} PV à la fin de ton tour (1 par sorte de sucrerie posée)` : `soigne ${v} PV à la fin de ton tour`;
    case 'baie': return w ? `${v} Protection à la fin de ton tour` : `${v} Poison à un ennemi au hasard à la fin de ton tour`;
    case 'coeur': return w ? `${v} Attraction à tous les ennemis à la fin de ton tour` : `${v} Attraction à un ennemi au hasard à la fin de ton tour`;
    case 'etoile': return w ? `3 coups de ${v} dégâts au hasard à la fin de ton tour` : `+${v} ₽ à la fin de ton tour`;
    case 'trefle': return `pioche ${v} carte${v > 1 ? 's' : ''} au début de ton tour`;
    case 'fleur': return w ? `${v} Vampigraine à tous les ennemis à la fin de ton tour` : `${v} Brûlure à un ennemi au hasard à la fin de ton tour`;
    case 'ruban': return w ? `ses dégâts augmentent de ${v} à la fin de ton tour` : `−${v} Attaque à un ennemi au hasard à la fin de ton tour`;
  }
  switch (o) {
    case 'fraise': return w ? `soigne ${v + variety(c)} PV` : `soigne ${v} PV et +1 Arôme pour le combat`;
    case 'baie': return w ? `${v + 2 * c.crem.orbs.length} Protection (2 de plus par sucrerie posée)` : `${v} Poison à un ennemi au hasard`;
    case 'coeur': return w ? `retire l’Attraction de l’ennemi le plus charmé : ${v} dégâts par Attraction retirée` : `soigne autant de PV que l’Attraction de l’ennemi le plus charmé`;
    case 'etoile': return w ? `3 coups de ${v} dégâts au hasard` : `${v} dégâts à un ennemi au hasard et +5 ₽`;
    case 'trefle': return w ? `+${v} PA` : `pioche ${v} cartes`;
    case 'fleur': return w ? 'soigne la moitié de la Vampigraine des ennemis' : `${v} Brûlure à tous les ennemis`;
    case 'ruban': return w ? `${i !== undefined ? c.crem.charges[i] ?? v : v} dégâts à tous les ennemis` : `−${v} Attaque à tous les ennemis`;
  }
}

/** Début du combat : Crèmy commence avec une Étoile (qui ne compte pas pour l'évolution), Charmilly selon sa crème. */
export function cremyStart(c: Combat, creme: CremeId | null | undefined, fav: OrnId | null | undefined): void {
  c.crem.creme = creme ?? null;
  c.crem.fav = fav ?? null;
  // Les autres Pokémon : un seul emplacement, et seulement s'ils ont une carte de sucreries
  if (!isCremy(c)) c.crem.slots = c.drawPile.some((k) => usesSweets(c, k.defId, k.upgraded)) ? 1 : 0;
  if (c.has('vitrine-sucree') && (isCremy(c) || c.crem.slots > 0)) c.crem.slots += 1;
  if (!isCremy(c)) return;
  if (c.skin === 'chocolatiere') c.crem.slots -= 1; // Coffret de Pralinés : un emplacement de moins
  const start: OrnId[] = [];
  switch (creme) {
    case undefined: case null: start.push('etoile'); break;
    case 'vanille': start.push('etoile', fav ?? 'etoile'); break;
    case 'rubis': start.push('etoile', 'etoile'); break;
    case 'matcha': start.push('fleur', 'fraise'); break;
    case 'menthe': start.push('baie', 'baie'); break;
    case 'citron': start.push('trefle'); break;
    case 'salee': c.crem.slots += 1; start.push('baie'); break;
    case 'melange-rubis': start.push('coeur', 'coeur'); break;
    case 'melange-caramel': start.push('ruban'); break;
    case 'tricolore': for (let i = 0; i < 3; i++) start.push(c.rng.pick(ORN_IDS)); break;
  }
  for (const o of start) poser(c, o, false);
  if (c.has('fouet-patissier')) poser(c, 'fraise', false);
}

/** Pose une sucrerie (si c'est plein, la plus ancienne est dégustée d'abord). */
export function poser(c: Combat, o: OrnId | 'hasard', counts = true): void {
  const id: OrnId = o === 'hasard' ? c.rng.pick(ORN_IDS) : o;
  if (c.crem.slots <= 0 && !isCremy(c)) c.crem.slots = 1; // carte de sucrerie obtenue en combat : un emplacement
  if (c.crem.slots <= 0) return;
  if (c.crem.orbs.length >= c.crem.slots) deguster(c, 1);
  c.crem.orbs.push(id);
  c.crem.charges.push(id === 'ruban' ? ornValue(c, 'ruban', 'deguste') : 0);
  if (counts) c.achAdd(`crem-${id}`); // l'ornement le plus posé à l'acte 1 devient le favori de Charmilly
  if (counts) c.achAdd('crem-pose');
  c.achPeak('crem-orbs', c.crem.orbs.length);
  // Secret : les 7 sucreries posées en même temps → Grand Buffet (+50 Attaque, +50 Défense), une fois par combat
  if (isCremy(c) && !c.crem.buffet && ORN_IDS.every((x) => c.crem.orbs.includes(x))) {
    c.crem.buffet = true;
    c.addStatus(c.player, 'player', 'attaque', 50);
    c.addStatus(c.player, 'player', 'defense', 50);
    c.events.push({ type: 'player-move', name: '✨ Grand Buffet ! Les 7 sucreries réunies : +50 Attaque, +50 Défense !' });
    c.achAdd('crem-buffet');
  }
  c.events.push({ type: 'player-move', name: `${ORNS[id].icon} ${ORNS[id].name} posé${ornMasc(id) ? '' : 'e'}` });
}

/** Déguste la première sucrerie, n fois (elle part après la dernière fois). */
export function deguster(c: Combat, n = 1, keep = false, index = 0): void {
  const o = c.crem.orbs[index];
  if (!o) { c.events.push({ type: 'player-move', name: 'Aucune sucrerie à déguster' }); return; }
  for (let i = 0; i < n && c.phase === 'joueur'; i++) eatEffect(c, o, c.crem.charges[index]);
  if (!keep) { c.crem.orbs.splice(index, 1); c.crem.charges.splice(index, 1); }
}

/** Effet dégusté d'une sucrerie. */
export function eatEffect(c: Combat, o: OrnId, charge?: number): void {
  const p = c.player;
  const v = ornValue(c, o, 'deguste');
  c.crem.eaten++;
  c.achAdd('crem-deguste');
  if (c.shinySkin && isCremy(c)) c.gainSpark(1); // Crème Scintillante
  c.events.push({ type: 'player-move', name: `${ORNS[o].icon} ${ORNS[o].name} dégusté${ornMasc(o) ? '' : 'e'} !` });
  const sk = sweetSkin(c);
  if (sk) skinEat(c, sk, o, v, charge);
  else switch (o) {
    case 'fraise': fx(c, o, true, 'player'); c.healPlayer(v); break;
    case 'baie': fx(c, o, true, 'player'); c.gainBlock(p, 'player', v); break;
    case 'coeur': {
      const t = mostCharmed(c);
      if (t) fx(c, o, true, t.uid);
      if (t) {
        const dmg = v * (t.statuses.attraction ?? 0);
        if (dmg > 0) c.dealDamage(t, t.uid, dmg, 'normal');
        if (c.crem.creme === 'melange-rubis' && p.powers['crem-recette'] && t.hp > 0) c.addStatus(t, t.uid, 'attraction', 2);
      }
      break;
    }
    case 'etoile': {
      if (p.powers['crem-constellation']) for (const e of c.aliveEnemies()) { fx(c, o, true, e.uid); c.dealDamage(e, e.uid, v, 'normal'); } // Constellation : toutes les cibles
      else { const t = randomFoe(c); if (t) { fx(c, o, true, t.uid); c.dealDamage(t, t.uid, v, 'normal'); } }
      break;
    }
    case 'trefle': fx(c, o, true, 'player'); p.energy += 1 + (c.crem.fav === 'trefle' ? 1 : 0); c.draw(2 + (c.crem.fav === 'trefle' ? 1 : 0)); break;
    case 'fleur': for (const e of c.aliveEnemies()) { fx(c, o, true, e.uid); c.addStatus(e, e.uid, 'vampigraine', v); } break;
    case 'ruban': { // comme l'orbe Obscure : ses dégâts accumulés sur l'ennemi qui a le moins de PV
      const t = weakestFoe(c);
      if (t) { fx(c, o, true, t.uid); c.dealDamage(t, t.uid, charge ?? v, 'normal'); }
      break;
    }
  }
  if (p.powers['crem-voile-aroma']) c.gainBlock(p, 'player', 3 * p.powers['crem-voile-aroma']);
  if (p.powers['choc-temperage']) c.gainBlock(p, 'player', 2 * p.powers['choc-temperage']); // Tempérage
  if (isCremy(c) && c.skin === 'wagashi') ceremony(c, o);
  if (p.powers['crem-recette'] && c.crem.creme === 'menthe') c.gainBlock(p, 'player', 4);
  if (p.powers['crem-recette'] && c.crem.creme === 'melange-caramel') c.addStatus(p, 'player', 'attaque', 1);
  c.checkEnd();
}

/** Wagashi : la Cérémonie du Thé. Déguster 3 sucreries différentes dans le même tour pioche 2 cartes et donne 1 PA
 *  (une fois par tour ; à chaque fois avec la Voie du Thé). */
function ceremony(c: Combat, o: OrnId): void {
  const p = c.player;
  if (c.crem.ceremonies > 0 && !p.powers['wag-voie']) return;
  if (!c.crem.turnEaten.includes(o)) c.crem.turnEaten.push(o);
  if (c.crem.turnEaten.length < 3) return;
  c.crem.turnEaten = [];
  c.crem.ceremonies++;
  c.events.push({ type: 'player-move', name: '🍵 Cérémonie du Thé : pioche 2, +1 PA !' });
  p.energy += 1;
  c.draw(2);
  if (p.powers['wag-maitre']) { c.addStatus(p, 'player', 'arome', p.powers['wag-maitre']); c.crem.teaArome += p.powers['wag-maitre']; } // Maître de Thé : Arôme pour le tour
  c.achAdd('wag-ceremonie');
}

/** Sucreries différentes posées. */
export const variety = (c: Combat): number => new Set(c.crem.orbs).size;

/** Chocolatière : le Coffret de Pralinés propose 3 pralinés (cartes à 0 PA qui posent leur sucrerie). */
export function offerPralines(c: Combat, n = 3, title = 'Coffret de Pralinés : choisis un praliné'): void {
  const pool = [...ORN_IDS];
  const ids: string[] = [];
  while (ids.length < n && pool.length) ids.push(`choc-praline-${pool.splice(c.rng.int(0, pool.length - 1), 1)[0]}`);
  c.pendingChoice = { ids, upgraded: false, title, hint: 'Le praliné choisi rejoint ta main : 0 PA, il pose sa sucrerie.' };
}

/** Après la pioche : Chocolatière, le Coffret de Pralinés. */
export function cremyAfterDraw(c: Combat): void {
  if (isCremy(c) && c.skin === 'chocolatiere' && !c.pendingChoice && c.phase === 'joueur') offerPralines(c);
}

/** Sucreries des skins : effet dégusté. */
function skinEat(c: Combat, sk: 'wagashi' | 'chocolatiere', o: OrnId, v: number, charge?: number): void {
  const p = c.player;
  const hits = (n: number, dmg: number) => { for (let k = 0; k < n; k++) { const t = randomFoe(c); if (!t) break; fx(c, o, true, t.uid); c.dealDamage(t, t.uid, dmg, 'normal'); } };
  if (sk === 'wagashi') switch (o) {
    case 'fraise': fx(c, o, true, 'player'); c.healPlayer(v + variety(c)); break;
    case 'baie': fx(c, o, true, 'player'); c.gainBlock(p, 'player', v + 2 * c.crem.orbs.length); break;
    case 'coeur': { const t = mostCharmed(c); const k = t?.statuses.attraction ?? 0; if (t && k > 0) { fx(c, o, true, t.uid); t.statuses.attraction = 0; c.dealDamage(t, t.uid, v * k, 'normal'); } break; }
    case 'etoile': hits(3, v); break;
    case 'trefle': fx(c, o, true, 'player'); p.energy += v; break;
    case 'fleur': { const tot = c.aliveEnemies().reduce((a, e) => a + (e.statuses.vampigraine ?? 0), 0); fx(c, o, true, 'player'); if (tot > 1) c.healPlayer(Math.floor(tot / 2) + v); break; }
    case 'ruban': for (const e of c.aliveEnemies()) { fx(c, o, true, e.uid); c.dealDamage(e, e.uid, charge ?? v, 'normal'); } break;
  }
  else switch (o) {
    case 'fraise': fx(c, o, true, 'player'); c.healPlayer(v); c.addStatus(p, 'player', 'arome', 1); break;
    case 'baie': { const t = randomFoe(c); if (t) { fx(c, o, true, t.uid); c.addStatus(t, t.uid, 'poison', v); } break; }
    case 'coeur': { const t = mostCharmed(c); const k = (t?.statuses.attraction ?? 0) + v; fx(c, o, true, 'player'); if (k > 0) c.healPlayer(k); break; }
    case 'etoile': hits(1, v); c.moneyGained += 5; c.events.push({ type: 'player-move', name: '+5 ₽ !' }); break;
    case 'trefle': fx(c, o, true, 'player'); c.draw(v); break;
    case 'fleur': for (const e of c.aliveEnemies()) { fx(c, o, true, e.uid); c.addStatus(e, e.uid, 'brulure', v); } break;
    case 'ruban': for (const e of c.aliveEnemies()) { fx(c, o, true, e.uid); c.addStatus(e, e.uid, 'attaque', -v); } break;
  }
}

/** Sucreries des skins : effet posé (fin de ton tour). */
function skinPassive(c: Combat, sk: 'wagashi' | 'chocolatiere', o: OrnId, v: number, i: number): void {
  const p = c.player;
  if (sk === 'wagashi') switch (o) {
    case 'fraise': fx(c, o, false, 'player'); c.healPlayer(v + variety(c)); break;
    case 'baie': fx(c, o, false, 'player'); c.gainBlock(p, 'player', v); break;
    case 'coeur': for (const e of c.aliveEnemies()) { fx(c, o, false, e.uid); c.addStatus(e, e.uid, 'attraction', v); } break;
    case 'etoile': for (let k = 0; k < 3; k++) { const t = randomFoe(c); if (!t) break; fx(c, o, false, t.uid); c.dealDamage(t, t.uid, v, 'normal'); } break;
    case 'fleur': for (const e of c.aliveEnemies()) { fx(c, o, false, e.uid); c.addStatus(e, e.uid, 'vampigraine', v); } break;
    case 'ruban': fx(c, o, false, 'player'); c.crem.charges[i] = (c.crem.charges[i] ?? RUBAN_START) + v; break;
    case 'trefle': break;
  }
  else switch (o) {
    case 'fraise': fx(c, o, false, 'player'); c.healPlayer(v); break;
    case 'baie': { const t = randomFoe(c); if (t) { fx(c, o, false, t.uid); c.addStatus(t, t.uid, 'poison', v); } break; }
    case 'coeur': { const t = randomFoe(c); if (t) { fx(c, o, false, t.uid); c.addStatus(t, t.uid, 'attraction', v); } break; }
    case 'etoile': fx(c, o, false, 'player'); c.moneyGained += v; c.events.push({ type: 'player-move', name: `+${v} ₽ !` }); break;
    case 'fleur': { const t = randomFoe(c); if (t) { fx(c, o, false, t.uid); c.addStatus(t, t.uid, 'brulure', v); } break; }
    case 'ruban': { const t = randomFoe(c); if (t) { fx(c, o, false, t.uid); c.addStatus(t, t.uid, 'attaque', -v); } break; }
    case 'trefle': break;
  }
}

/** Effet posé d'une sucrerie (fin de ton tour ; le Trèfle au début). */
function passive(c: Combat, o: OrnId, i = 0): void {
  const p = c.player;
  const v = ornValue(c, o, 'pose');
  const sk = sweetSkin(c);
  if (sk) { skinPassive(c, sk, o, v, i); return; }
  switch (o) {
    case 'fraise': fx(c, o, false, 'player'); c.healPlayer(v); break;
    case 'baie': fx(c, o, false, 'player'); c.gainBlock(p, 'player', v); break;
    case 'coeur': { const t = randomFoe(c); if (t) fx(c, o, false, t.uid); if (t) c.addStatus(t, t.uid, 'attraction', v); break; }
    case 'etoile': {
      if (p.powers['crem-constellation']) for (const e of c.aliveEnemies()) { fx(c, o, false, e.uid); c.dealDamage(e, e.uid, v, 'normal'); }
      else { const t = randomFoe(c); if (t) { fx(c, o, false, t.uid); c.dealDamage(t, t.uid, v, 'normal'); } }
      break;
    }
    case 'fleur': { const t = randomFoe(c); if (t) fx(c, o, false, t.uid); if (t) c.addStatus(t, t.uid, 'vampigraine', v); break; }
    case 'ruban': fx(c, o, false, 'player'); c.crem.charges[i] = (c.crem.charges[i] ?? RUBAN_START) + v; break;
    case 'trefle': break;
  }
}

/** Fin de ton tour : chaque sucrerie posée (sauf le Trèfle) déclenche son effet. */
export function cremyTurnEnd(c: Combat): void {
  if (!c.crem.orbs.length) return;
  const pw = c.player.powers;
  c.crem.orbs.forEach((o, i) => {
    if (c.phase !== 'joueur' || o === 'trefle') return;
    const times = 1 + (i === 0 && pw['crem-recette'] && c.crem.creme === 'salee' ? 1 : 0) + (i === 0 ? pw['crem-boucle'] ?? 0 : 0);
    for (let k = 0; k < times && c.phase === 'joueur'; k++) passive(c, o, i);
  });
  if (pw['crem-recette'] && c.crem.creme === 'matcha' && c.phase === 'joueur') c.healPlayer(c.crem.orbs.length);
  if (pw['wag-zen'] && variety(c) >= 3 && c.phase === 'joueur') c.gainBlock(c.player, 'player', 4 * pw['wag-zen']); // Jardin Zen
  c.checkEnd();
}

/** Début de ton tour : Trèfles (+1 PA), Recette de la Maison, Crème Montée, Double Crème, Pièce Montée. */
export function cremyTurnStart(c: Combat): void {
  const p = c.player;
  ovenTurnStart(c); // le Four : les cartes cuites reviennent Dorées
  const pw = p.powers;
  c.crem.turnEaten = [];
  c.crem.ceremonies = 0;
  if (c.crem.teaArome) { c.addStatus(p, 'player', 'arome', -Math.min(c.crem.teaArome, p.statuses.arome ?? 0)); c.crem.teaArome = 0; }
  if (pw['choc-maitre']) for (let i = 0; i < pw['choc-maitre']; i++) poser(c, 'hasard'); // Maître Chocolatier
  const trefles = c.crem.orbs.filter((o) => o === 'trefle').length;
  if (trefles && sweetSkin(c)) { const n = trefles * ornValue(c, 'trefle', 'pose'); c.draw(n); c.events.push({ type: 'player-move', name: `${ORNS.trefle.icon} ${ORNS.trefle.name} : pioche ${n}` }); }
  else if (trefles) { p.energy += trefles * ornValue(c, 'trefle', 'pose'); c.events.push({ type: 'player-move', name: `🍀 Trèfle : +${trefles} PA` }); if (c.crem.fav === 'trefle') c.draw(trefles); }
  if (pw['crem-recette']) {
    switch (c.crem.creme) {
      case null: poser(c, 'etoile'); break;
      case 'vanille': poser(c, c.crem.fav ?? 'etoile'); break;
      case 'tricolore': poser(c, 'hasard'); break;
      case 'citron': c.draw(1); break;
      default: break;
    }
  }
  if (pw['crem-aura-sucree']) c.addStatus(p, 'player', 'arome', pw['crem-aura-sucree']); // Aura Sucrée : +1 Arôme par tour
  if (pw['crem-montee']) for (let i = 0; i < pw['crem-montee']; i++) poser(c, 'hasard');
  if (pw['crem-piece-montee']) { // seul l'Arôme donné par Pièce Montée s'en va
    const loss = Math.min(pw['crem-piece-montee'], c.crem.tempArome, p.statuses.arome ?? 0);
    if (loss > 0) { c.crem.tempArome -= loss; c.addStatus(p, 'player', 'arome', -loss); }
  }
}

/** Animation : la sucrerie file vers sa cible. */
const fx = (c: Combat, o: OrnId, eaten: boolean, target: number | 'player') => c.events.push({ type: 'sweet', o, eaten, target });

function randomFoe(c: Combat): EnemyState | undefined {
  const a = c.aliveEnemies();
  return a.length ? c.rng.pick(a) : undefined;
}
function weakestFoe(c: Combat): EnemyState | undefined {
  const a = c.aliveEnemies();
  return a.length ? [...a].sort((x, y) => x.hp - y.hp)[0] : undefined;
}
function mostCharmed(c: Combat): EnemyState | undefined {
  const a = c.aliveEnemies();
  if (!a.length) return undefined;
  return [...a].sort((x, y) => (y.statuses.attraction ?? 0) - (x.statuses.attraction ?? 0))[0];
}

// ——— Le Four : la carte enfournée cuit pendant un tour, puis revient Dorée (améliorée pour le combat, 1 PA de moins) ———
const MAX_HAND_OVEN = 10;
/** Met une carte au four. */
export function bake(c: Combat, card: import('../model').Card, turns = 1): void {
  c.crem.oven.push({ card, turns });
  c.events.push({ type: 'player-move', name: `🔥 ${c.def(card).name} cuit au four` });
  c.achAdd('crem-four');
}
/** Sort du four les cartes cuites (ou toutes, avec le Minuteur). */
export function ovenRelease(c: Combat, all = false): void {
  const p = c.player;
  const ready = c.crem.oven.filter((x) => all || x.turns <= 0);
  if (!ready.length) return;
  c.crem.oven = c.crem.oven.filter((x) => !ready.includes(x));
  for (const { card } of ready) {
    c.goldUids.add(card.uid); // Dorée : améliorée pour ce combat, et 1 PA de moins
    c.crem.baked++;
    if (p.powers['crem-grand-four']) c.freeUids.add(card.uid); // Grand Four : gratuite ce tour
    if (c.hand.length < MAX_HAND_OVEN) c.hand.push(card); else c.discardPile.push(card);
    c.events.push({ type: 'player-move', name: `✨ ${c.def(card).name} sort du four, Dorée !` });
    if (p.powers['crem-four-bois']) c.gainBlock(p, 'player', 4 * p.powers['crem-four-bois']); // Four à Bois
  }
}
/** Début de ton tour : les cartes cuisent, puis le Chef Pâtissier enfourne une carte au hasard. */
export function ovenTurnStart(c: Combat): void {
  for (const x of c.crem.oven) x.turns--;
  ovenRelease(c);
}
/** Chef Pâtissier : après la pioche, une carte de ta main au hasard part au four. */
export function ovenAfterDraw(c: Combat): void {
  const n = c.player.powers['crem-chef'] ?? 0;
  for (let i = 0; i < n && c.hand.length; i++) {
    const k = c.rng.pick(c.hand);
    c.hand.splice(c.hand.indexOf(k), 1);
    bake(c, k);
  }
}

export const CREMY_EFFECTS: EffectHandlers = {
  cremy: (c, eff, d, target, p) => {
    const o = eff.o as OrnId | 'hasard' | undefined;
    switch (eff.id) {
      case 'poser': for (let i = 0; i < eff.n; i++) poser(c, o ?? 'hasard'); break;
      case 'deguster': case 'deguster-fixe': if (eff.n > 0) deguster(c, eff.n); break;
      case 'deguster-plus': deguster(c, eff.n + 1); break;
      case 'piece-montee': c.addStatus(p, 'player', 'arome', eff.n); c.crem.tempArome += eff.n; break;
      case 'deguster-tout': { let k = 0; while (c.crem.orbs.length && c.phase === 'joueur' && k++ < 20) deguster(c, 1); break; }
      case 'deguster-repose': { const first = c.crem.orbs[0]; if (!first) { c.events.push({ type: 'player-move', name: 'Aucune sucrerie à déguster' }); break; } deguster(c, 1); poser(c, first); break; }
      case 'fondant': { // Fondant : retire toutes les sucreries, +1 PA et pioche 1 par sucrerie
        const k = c.crem.orbs.length;
        c.crem.orbs = [];
        c.crem.charges = [];
        if (k) { p.energy += k; c.draw(k); c.events.push({ type: 'player-move', name: `Fondant : +${k} PA, pioche ${k}` }); }
        break;
      }
      case 'slot': c.crem.slots = Math.min(MAX_SLOTS, c.crem.slots + eff.n); c.events.push({ type: 'player-move', name: `+${eff.n} emplacement de sucrerie` }); break;
      case 'par-orn': { // n dégâts par sucrerie posée (un coup par sucrerie)
        const k = c.crem.orbs.length;
        for (let i = 0; i < k && target && target.hp > 0; i++) c.strike(target, eff.n, d);
        c.checkEnd();
        break;
      }
      case 'par-attraction': if (target && target.hp > 0) { const k = target.statuses.attraction ?? 0; if (k) { c.strike(target, eff.n * k, d); c.checkEnd(); } } break;
      case 'par-deguste': { const k = c.crem.eaten; for (let i = 0; i < k && c.aliveEnemies().length; i++) { const t = randomFoe(c); if (t) c.strike(t, eff.n, d); } c.checkEnd(); break; }
      // ——— Wagashi : la variété ———
      case 'deguster-suite': for (let i = 0; i < eff.n && c.crem.orbs.length && c.phase === 'joueur'; i++) deguster(c, 1); break;
      case 'par-variete': { const k = variety(c); if (k && target && target.hp > 0) { c.strike(target, eff.n * k, d); c.checkEnd(); } break; }
      case 'si-variete': if (variety(c) >= eff.n) for (const f of eff.fx ?? []) if (c.phase === 'joueur') c.resolve(f, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]); break;
      case 'poser-diff': { const pool = ORN_IDS.filter((x) => !c.crem.orbs.includes(x)); for (let i = 0; i < eff.n; i++) { const from = pool.length ? pool : [...ORN_IDS]; const x = from.splice(c.rng.int(0, from.length - 1), 1)[0]; poser(c, x); } break; }
      // ——— Chocolatière : le Coffret ———
      case 'coffret': offerPralines(c, eff.n, `${d.name} : choisis un praliné`); break;
      case 'praline': c.achAdd('choc-praline'); for (let i = 0; i < 1 + (p.powers['choc-chocolaterie'] ?? 0); i++) poser(c, o ?? 'hasard'); break;
      case 'par-arome': { const k = p.statuses.arome ?? 0; if (k > 0 && target && target.hp > 0) { c.strike(target, eff.n * k, d); c.checkEnd(); } break; }
      case 'si-orn': if (c.crem.orbs.length >= eff.n) for (const f of eff.fx ?? []) if (c.phase === 'joueur') c.resolve(f, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]); break;
      // ——— Le Four ———
      case 'enfourner': if (c.hand.length) c.pendingPick = { from: 'main', count: Math.min(eff.n, c.hand.length), title: `${d.name} : quelle carte enfourner ?`, bake: true }; break;
      case 'enfourner-defausse': if (c.discardPile.length) c.pendingPick = { from: 'defausse', count: 1, title: `${d.name} : quelle carte de ta défausse enfourner ?`, bake: true }; else c.events.push({ type: 'player-move', name: 'Ta défausse est vide' }); break;
      case 'enfourner-copie': if (!c.playingCard || c.playingCard.uid < 100000) bake(c, { uid: c.nextTempUid++, defId: d.id.replace(/\+$/, ''), upgraded: false }); else c.events.push({ type: 'player-move', name: 'Une copie ne s’enfourne pas elle-même' }); break;
      case 'enfourner-main': { const k = c.hand.length; for (const x of c.hand.splice(0)) bake(c, x); if (k && eff.fx) for (let i = 0; i < k; i++) for (const f of eff.fx) if (c.phase === 'joueur') c.resolve(f, d, target); break; }
      case 'prechauffe': for (const x of c.crem.oven) x.turns -= eff.n; ovenRelease(c); break;
      case 'minuteur': ovenRelease(c, true); break;
      case 'si-four': if (c.crem.oven.length) for (const f of eff.fx ?? []) if (c.phase === 'joueur') c.resolve(f, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]); break;
      case 'par-cuite': { const k = c.crem.baked; if (k && target && target.hp > 0) { c.strike(target, eff.n * k, d); c.checkEnd(); } break; }
      case 'par-cuite-tous': { const k = c.crem.baked; if (k) { for (const e of c.aliveEnemies()) c.strike(e, eff.n * k, d); c.checkEnd(); } break; }
      case 'par-doree': { const k = c.hand.filter((x) => c.goldUids.has(x.uid)).length; for (let i = 0; i < k; i++) for (const f of eff.fx ?? []) if (c.phase === 'joueur') c.resolve(f, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]); break; }
      case 'par-type': { // pioche / Protection selon le nombre de sucreries d'un type
        const k = c.crem.orbs.filter((x) => x === o).length;
        for (let i = 0; i < k; i++) for (const f of eff.fx ?? []) if (c.phase === 'joueur') c.resolve(f, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]);
        break;
      }
    }
  },
};

const MASC = { has: (o: string) => o !== 'hasard' && !!o && ornMasc(o as OrnId) };
const ornName = (o?: string) => (o && o !== 'hasard' ? ornShort(o as OrnId) : 'sucrerie au hasard');
/** Nom d'une sucrerie écrit de sa couleur (sur les cartes). */
export const sweetTip = (o: OrnId) => `<b>${ORNS[o].icon} ${ORNS[o].name}</b><br>Posée : ${ORNS[o].pose}.<br>Dégustée : ${ORNS[o].deguste}.`;
/** Infobulle d'une sucrerie, prête à mettre dans un attribut data-tip (balises échappées). */
export const sweetTipAttr = (o: OrnId) => sweetTip(o).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const sweetName = (o: OrnId, plural = false) => `<b class="sweet-name kw" style="color:${ORNS[o].color};--c:${ORNS[o].color}" data-tip="${sweetTipAttr(o)}">${plural ? ornShort(o, true) : ornName(o)}</b>`;

/** Texte des effets de Crèmy. */
export function cremyFxText(e: Extract<Effect, { kind: 'cremy' }>, sub: (fx: Effect[]) => string): string {
  const o = e.o;
  switch (e.id) {
    case 'poser': return o === 'hasard' || !o ? `<b>Pose</b> ${e.n > 1 ? `${e.n} sucreries au hasard` : 'une sucrerie au hasard'}.` : `<b>Pose</b> ${e.n > 1 ? `${e.n} ` : MASC.has(o) ? 'un ' : 'une '}${sweetName(o as OrnId, e.n > 1)}.`;
    case 'deguster': return `<b>Déguste</b> ta première sucrerie${e.n > 1 ? ` ${e.n} fois` : ''}.`;
    case 'deguster-fixe': return 'Déguste-la une fois de plus.';
    case 'deguster-plus': return '<b>Déguste</b> ta première sucrerie. Déguste-la une fois de plus.';
    case 'piece-montee': return `Gagne ${e.n} <b>Arôme</b>.`;
    case 'deguster-tout': return '<b>Déguste</b> toutes tes sucreries.';
    case 'deguster-repose': return '<b>Déguste</b> ta première sucrerie, puis repose-la.';
    case 'fondant': return 'Retire toutes tes sucreries : +1 PA et pioche 1 carte par sucrerie.';
    case 'slot': return `+${e.n} emplacement${e.n > 1 ? 's' : ''} de sucrerie.`;
    case 'par-orn': return `Inflige ${e.n} dégâts par sucrerie posée.`;
    case 'par-attraction': return `Inflige ${e.n} dégâts par Attraction de la cible.`;
    case 'par-deguste': return `Inflige ${e.n} dégâts à un ennemi au hasard par sucrerie dégustée ce combat.`;
    case 'deguster-suite': return `<b>Déguste</b> tes ${e.n} premières sucreries.`;
    case 'par-variete': return `Inflige ${e.n} dégâts par sorte de sucrerie posée.`;
    case 'si-variete': return `Si tu as ${e.n} sortes de sucreries posées ou plus : ${sub(e.fx ?? [])}`;
    case 'poser-diff': return `<b>Pose</b> ${e.n} sucreries différentes au hasard (celles que tu n’as pas d’abord).`;
    case 'coffret': return `<b>Coffret</b> : choisis 1 praliné parmi ${e.n}.`;
    case 'praline': return `<b>Pose</b> ${o && o !== 'hasard' ? `${MASC.has(o) ? 'un ' : 'une '}${sweetName(o as OrnId)}` : 'une sucrerie au hasard'}.`;
    case 'par-arome': return `Inflige ${e.n} dégâts par <b>Arôme</b>.`;
    case 'si-orn': return `${e.n <= 1 ? 'Si au moins une sucrerie est posée' : `Si tu as ${e.n} sucreries posées ou plus`} : ${sub(e.fx ?? [])}`;
    case 'enfourner': return `<b>Enfourne</b> ${e.n > 1 ? `${e.n} cartes` : 'une carte'} de ta main.`;
    case 'enfourner-defausse': return '<b>Enfourne</b> une carte de ta défausse.';
    case 'enfourner-copie': return '<b>Enfourne</b> une copie de cette carte (pas les copies).';
    case 'enfourner-main': return `<b>Enfourne</b> toute ta main.${e.fx ? ` Par carte enfournée : ${sub(e.fx)}` : ''}`;
    case 'prechauffe': return `Tes cartes au four cuisent ${e.n > 1 ? `${e.n} tours` : 'un tour'} plus vite.`;
    case 'minuteur': return 'Toutes tes cartes au four sortent tout de suite, Dorées.';
    case 'si-four': return `Si une carte est au four : ${sub(e.fx ?? [])}`;
    case 'par-cuite': return `Inflige ${e.n} dégâts par carte sortie du four ce combat.`;
    case 'par-cuite-tous': return `Inflige ${e.n} dégâts à tous les ennemis par carte sortie du four ce combat.`;
    case 'par-doree': return `Par carte <b>Dorée</b> dans ta main : ${sub(e.fx ?? [])}`;
    case 'par-type': return `Par ${o && o !== 'hasard' ? sweetName(o as OrnId) : ornName(o)} posé${MASC.has(o ?? '') ? '' : 'e'} : ${sub(e.fx ?? [])}`;
    default: return '';
  }
}

/** Texte de Recette de la Maison selon la crème. */
export function recetteText(creme: CremeId | null | undefined): string {
  const k = CREMES.find((x) => x.id === creme);
  return k ? `${k.name} : ${k.recette}` : 'Au début de ton tour, pose une Étoile. Charmilly : selon sa crème.';
}

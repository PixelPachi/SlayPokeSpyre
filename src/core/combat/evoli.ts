// Évoli en combat : l'effet Adaptable selon la forme, et les talents de ses évolutions.
import type { CardDef, EeveeEvo } from '../model';
import type { Combat } from './engine';
import type { EnemyState } from './types';
import { BAD_STATUSES } from '../../data/berries';
import { cardDef } from '../../data/cards';
import { EEVEE_EVOS } from '../../data/evoli';
import type { PokeType } from '../types';

/** Carte « source » pour les dégâts et statuts d'un effet Adaptable (type de la forme). */
function source(type: PokeType): CardDef {
  return { ...cardDef('evo-meteore'), pokeType: type, target: 'ennemi', effects: [] };
}

function pickTarget(c: Combat, t?: EnemyState): EnemyState | undefined {
  if (t && t.hp > 0) return t;
  const alive = c.aliveEnemies();
  return alive.length ? c.rng.pick(alive) : undefined;
}

/** Soigne un statut négatif du joueur (le premier trouvé). */
export function cureOneStatus(c: Combat): void {
  const p = c.player;
  for (const s of BAD_STATUSES) {
    const v = p.statuses[s] ?? 0;
    if (v > 0) { delete p.statuses[s]; c.events.push({ type: 'status', target: 'player', status: s, stacks: -v }); return; }
  }
}

/** Applique l'effet Adaptable d'une forme (null = Évoli). */
export function applyForm(c: Combat, form: EeveeEvo | null, t?: EnemyState): void {
  if (c.phase !== 'joueur') return;
  switch (form) {
    case null: c.draw(1); break;
    case 'aquali': c.gainBlock(c.player, 'player', 3); break;
    case 'pyroli': { const e = pickTarget(c, t); if (e && ((e.statuses.brulure ?? 0) > 0 || (e.statuses.magma ?? 0) > 0)) c.resolve({ kind: 'detonation', status: 'brulure', per: 2 }, source('feu'), e); break; }
    case 'voltali': { const e = pickTarget(c, t); if (e) { c.strike(e, 4, source('electrik')); c.checkEnd(); } break; }
    case 'mentali': c.addStatus(c.player, 'player', 'attaque', 1); break;
    case 'noctali': c.addStatus(c.player, 'player', 'defense', 1); break;
    case 'phyllali': { const e = pickTarget(c, t); if (e) c.addStatus(e, e.uid, 'vampigraine', 2); break; }
    case 'givrali': { const e = pickTarget(c, t); if (e) c.addStatus(e, e.uid, 'gel', 1); break; }
    case 'nymphali': { const e = pickTarget(c, t); if (e) c.addStatus(e, e.uid, 'attraction', 1); break; }
  }
}

/** Effet Adaptable d'un autre Pokémon qu'Évoli : lié à sa propre mécanique. */
function applyOther(c: Combat, t?: EnemyState): void {
  const src = source(c.player.types[0] ?? 'normal');
  switch (c.player.character) {
    case 'riolu': c.resolve({ kind: 'aura', amount: 2 }, src, undefined); break;
    case 'vipelierre': { const e = pickTarget(c, t); if (e) c.addStatus(e, e.uid, 'vampigraine', 2); break; }
    case 'kangourex': c.resolve({ kind: 'invocation', amount: 2 }, src, undefined); break;
    case 'caninos': c.addStatus(c.player, 'player', 'elan', 2); break;
    case 'mew': c.resolve({ kind: 'ajoute-carte', from: 'tous', count: 1 }, src, undefined); break;
    case 'quelorior': c.resolve({ kind: 'souvenir-vole' }, src, undefined); break;
    case 'mime': c.resolve({ kind: 'pioche-gratuite', amount: 1 }, src, undefined); break;
    case 'munja': c.addStatus(c.player, 'player', 'mue', 1); break;
    case 'zorua': { const e = pickTarget(c, t); if (e) c.addStatus(e, e.uid, 'tourmente', 1); break; }
    case 'duo': c.resolve({ kind: 'duo-relais' }, src, undefined); break;
    default: c.draw(1);
  }
}

/** Déclenche l'effet Adaptable (forme actuelle d'Évoli), avec ses bonus (Polyvalence, Évolution Ultime…). */
export function triggerAdaptable(c: Combat, t?: EnemyState, opts: { fromCard?: boolean } = {}): void {
  if (c.phase !== 'joueur') return;
  let times = 1;
  // Queue d'Évoli : la première carte Adaptable du combat déclenche son effet deux fois
  if (opts.fromCard && c.adaptableCount === 0 && c.has('queue-evoli')) { times++; c.relicFired('queue-evoli'); }
  // Pierre Stase : Évoli resté Évoli déclenche deux fois ses effets Adaptable
  if (c.eeveeStayed && c.has('pierre-stase')) times++;
  for (let i = 0; i < times; i++) {
    c.adaptableCount++;
    // Un autre Pokémon qu'Évoli qui a une carte Adaptable : un effet lié à sa mécanique
    if (c.player.character !== 'evoli') { applyOther(c, t); continue; }
    applyForm(c, c.eeveeEvo, t);
    if (c.player.powers['evolution-ultime'] && c.eeveeEvo) {
      applyForm(c, null, t);
      const others = EEVEE_EVOS.filter((e) => e.id !== c.eeveeEvo);
      // Deux Évolution Ultime : deux autres évolutions au hasard (cumulable)
      for (let n = 0; n < c.player.powers['evolution-ultime']; n++) applyForm(c, c.rng.pick(others).id, t);
    }
    if (c.player.powers.polyvalence) c.gainBlock(c.player, 'player', 2 * c.player.powers.polyvalence);
    // Forme Éternelle : tant qu'Évoli n'a pas évolué, chaque effet Adaptable frappe un ennemi au hasard
    if (c.player.powers['forme-eternelle'] && !c.eeveeEvo) { const alive = c.aliveEnemies(); if (alive.length) { c.strike(c.rng.pick(alive), 3 * c.player.powers['forme-eternelle'], source('normal')); c.checkEnd(); } }
    // Évolution Prismatique (Évoli chromatique) : +1 Étincelle ; une carte chromatique ajoute l'effet d'une autre évolution
    if (c.shinySkin) {
      c.gainSpark(1);
      if (c.chromaPlaying) applyForm(c, c.rng.pick(EEVEE_EVOS.filter((e) => e.id !== c.eeveeEvo)).id, t);
    }
  }
}

/** Atout Évolutif : l'effet Adaptable de chaque évolution. */
export function allAdaptables(c: Combat, t?: EnemyState): void {
  for (const e of EEVEE_EVOS) applyForm(c, e.id, t);
  c.adaptableCount += EEVEE_EVOS.length;
}

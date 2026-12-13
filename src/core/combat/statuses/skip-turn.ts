// Statuts qui font passer le tour : Gel (à 3), Sommeil, Étourdi (et Attraction, voir durations.ts).
import { ENEMY_DEFS } from '../../../data/enemies';
import type { Combat } from '../engine';
import type { EnemyState, Fighter, Who } from '../types';
import { charmedSkip } from './durations';

/** Gel d'un ennemi : à 3, le Gel retombe et l'ennemi est gelé ce tour. */
export function thawEnemy(c: Combat, e: EnemyState, uid: number): boolean {
  const frozen = (e.statuses.gel ?? 0) >= 3;
  if (frozen) {
    delete e.statuses.gel;
    c.events.push({ type: 'status', target: uid, status: 'gel', stacks: -3 });
  }
  return frozen;
}

/** L'ennemi est-il empêché d'agir ? Dans l'ordre : Gel (sauf gardien), Attraction, Sommeil. */
export function enemyIncapacitated(c: Combat, e: EnemyState, uid: number, frozen: boolean): boolean {
  if (frozen && !c.boss) {
    c.events.push({ type: 'enemy-move', uid, name: 'Gelé !' });
    return true;
  }
  // Étourdi : l'ennemi passe son tour (les gardiens y résistent, comme au Gel)
  if (e.statuses.etourdi) {
    delete e.statuses.etourdi;
    c.events.push({ type: 'status', target: uid, status: 'etourdi', stacks: -1 });
    if (!c.boss) { c.events.push({ type: 'enemy-move', uid, name: 'Étourdi !' }); return true; }
    c.events.push({ type: 'enemy-move', uid, name: 'Résiste à l’étourdissement' });
  }
  if (charmedSkip(c, e, uid)) return true;
  e.drowsy = false;
  // Gardiens et dominants : le Sommeil ne les bloque plus, ils frappent juste moins fort (−25 %)
  if ((e.statuses.sommeil ?? 0) > 0 && e.sleepResist) {
    e.statuses.sommeil! -= 1;
    if (e.statuses.sommeil! <= 0) delete e.statuses.sommeil;
    e.drowsy = true;
    c.events.push({ type: 'enemy-move', uid, name: 'Somnolent… (−25 % de dégâts)' });
    return false;
  }
  if ((e.statuses.sommeil ?? 0) > 0 && !ENEMY_DEFS[e.defId]?.actsAsleep) {
    e.statuses.sommeil! -= 1;
    c.events.push({ type: 'enemy-move', uid, name: 'Dort…' });
    return true;
  }
  return false;
}

/** Début du tour du joueur : Gel à 3 et Étourdi font passer le tour. */
export function playerTurnSkips(c: Combat): void {
  if ((c.player.statuses.gel ?? 0) >= 3) {
    delete c.player.statuses.gel;
    c.events.push({ type: 'status', target: 'player', status: 'gel', stacks: -3 });
    c.skipTurn = true;
  }
  if (c.player.statuses.etourdi) {
    delete c.player.statuses.etourdi;
    c.skipTurn = true;
    c.player.energy = 0;
    c.events.push({ type: 'player-move', name: 'Étourdi : tu passes ce tour…' });
  }
}

/** Fin du tour du joueur : le Sommeil perd un cumul. */
export function playerSleepTick(c: Combat): void {
  if ((c.player.statuses.sommeil ?? 0) > 0) {
    c.player.statuses.sommeil! -= 1;
    if (c.player.statuses.sommeil! <= 0) { delete c.player.statuses.sommeil; c.events.push({ type: 'player-move', name: 'Tu te réveilles !' }); }
  }
}

/** Un Pokémon endormi se réveille dès qu'il subit des dégâts. */
export function wakeOnHit(c: Combat, f: Fighter, who: Who, rest: number): void {
  if (rest > 0 && (f.statuses.sommeil ?? 0) > 0 && f.hp > 0) {
    delete f.statuses.sommeil;
    c.events.push(who === 'player' ? { type: 'player-move', name: 'Tu te réveilles !' } : { type: 'enemy-move', uid: who as number, name: 'Se réveille !' });
  }
}

// Statuts à durée : Paralysie, Peur, Attraction. -1 cumul à la fin du tour du porteur.
import type { StatusId } from '../../model';
import type { Combat } from '../engine';
import type { EnemyState, Fighter } from '../types';

/** Ordre de décompte en fin de tour. */
export const DURATION_ORDER: StatusId[] = ['paralysie', 'peur', 'attraction', 'tourmente', 'maudit', 'anti-soin', 'simple'];

/** Paralysie d'un ennemi : 25 % de dégâts en moins (le joueur, lui, perd 1 PA). */
export const paralysisMult = (attacker: Fighter) => (((attacker.statuses.paralysie ?? 0) > 0 || (attacker.statuses.tourmente ?? 0) > 0) && !('character' in attacker) ? 0.75 : 1);
/** Peur : le porteur subit 25 % de dégâts en plus. */
/** Peur : +25 % de dégâts subis ; Aura Terrifiante (Riolu) ajoute +25 % par cumul du talent. */
export const fearMult = (defender: Fighter, attacker?: Fighter) => ((defender.statuses.peur ?? 0) > 0 ? 1.25 + 0.25 * ((attacker as { powers?: Partial<Record<string, number>> } | undefined)?.powers?.['peur-terrifiante'] ?? 0) : 1);

/** Paralysie du joueur : 1 PA de moins au début du tour. */
export function paralysisEnergy(c: Combat): void {
  if ((c.player.statuses.paralysie ?? 0) > 0) c.changeEnergy(-1, 'Paralysie');
}

/** Attraction : sous le charme, l'ennemi a 1 chance sur 3 d'oublier d'agir (tire l'aléa seulement s'il est charmé). */
export function charmedSkip(c: Combat, e: EnemyState, uid: number): boolean {
  if ((e.statuses.attraction ?? 0) > 0 && c.rng.next() < 1 / 3) {
    c.events.push({ type: 'enemy-move', uid, name: 'Sous le charme !' });
    return true;
  }
  return false;
}

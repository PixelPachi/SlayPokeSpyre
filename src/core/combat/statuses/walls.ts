// Murs (Protection, Mur Lumière) : chaque coup subi fait 5 dégâts de moins (ne se cumulent pas), X tours.
import type { Combat } from '../engine';
import type { Fighter } from '../types';

export const WALLS = ['mur-protection', 'mur-lumiere'] as const;

export const hasWall = (f: Fighter) => (f.statuses['mur-protection'] ?? 0) > 0 || (f.statuses['mur-lumiere'] ?? 0) > 0;
/** Réduction de chaque coup subi sous un mur. */
export const WALL_REDUCTION = 5;
export const wallCut = (defender: Fighter) => (hasWall(defender) ? WALL_REDUCTION : 0)
  // Double Vitrage (M. Mime) : avec tes deux murs, chaque coup fait encore 3 dégâts de moins
  + ((defender.statuses['mur-protection'] ?? 0) > 0 && (defender.statuses['mur-lumiere'] ?? 0) > 0 ? 3 * ((defender as { powers?: Record<string, number> }).powers?.['double-vitrage'] ?? 0) : 0);

/** Après chaque tour ennemi, les murs perdent un tour (sauf Zone Magique). */
export function tickWalls(c: Combat): void {
  if (c.player.powers['zone-magique']) return;
  for (const s of WALLS) { const v = c.player.statuses[s] ?? 0; if (v > 1) c.player.statuses[s] = v - 1; else delete c.player.statuses[s]; }
}

/** Murs des ennemis (Mur Lumière, Protection) : un tour de moins après chaque tour ennemi. */
export function tickEnemyWalls(c: Combat): void {
  for (const e of c.enemies) for (const s of WALLS) { const v = e.statuses[s] ?? 0; if (!v) continue; if (v > 1) e.statuses[s] = v - 1; else delete e.statuses[s]; }
}

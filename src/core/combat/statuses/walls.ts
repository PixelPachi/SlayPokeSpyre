// Murs (Protection, Mur Lumière) : dégâts subis divisés par deux (ne se cumulent pas), X tours.
import type { Combat } from '../engine';
import type { Fighter } from '../types';

export const WALLS = ['mur-protection', 'mur-lumiere'] as const;

export const hasWall = (f: Fighter) => (f.statuses['mur-protection'] ?? 0) > 0 || (f.statuses['mur-lumiere'] ?? 0) > 0;
export const wallMult = (defender: Fighter) => (hasWall(defender) ? 0.5 : 1);

/** Après chaque tour ennemi, les murs perdent un tour (sauf Zone Magique). */
export function tickWalls(c: Combat): void {
  if (c.player.powers['zone-magique']) return;
  for (const s of WALLS) { const v = c.player.statuses[s] ?? 0; if (v > 1) c.player.statuses[s] = v - 1; else delete c.player.statuses[s]; }
}

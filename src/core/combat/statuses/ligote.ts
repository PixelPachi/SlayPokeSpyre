// Ligoté : perd 6 PV par cumul au début du tour ; chaque cumul tient 3 tours (durées dans `f.binds`).
import type { Combat } from '../engine';
import type { Fighter, Who } from '../types';
import type { StatusDef } from './index';

export const LIGOTE: StatusDef = {
  // Chaque nouveau cumul démarre avec 3 tours
  beforeStack: (x) => { if (x.stacks > 0) (x.f.binds ??= []).push(...Array(x.stacks).fill(3)); },
};

/** Début du tour du porteur (après les DOT). */
export function tickLigote(c: Combat, f: Fighter, who: Who): void {
  const nb = f.statuses.ligote ?? 0;
  if (nb <= 0) { f.binds = undefined; return; }
  const binds = (f.binds ?? []).slice(0, nb);
  while (binds.length < nb) binds.push(3);
  if (f.hp > 0) c.loseHp(f, who, 6 * nb, 'ligote');
  f.binds = binds.map((t) => t - 1).filter((t) => t > 0);
  if (f.binds.length) f.statuses.ligote = f.binds.length;
  else { delete f.statuses.ligote; f.binds = undefined; }
}

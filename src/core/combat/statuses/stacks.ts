// Outils de cumul partagés par les statuts.
import type { StatusId } from '../../model';
import type { Fighter } from '../types';

/** Retire un cumul (et le statut s'il tombe à 0). */
export function decrement(f: Fighter, s: StatusId): void {
  const n = f.statuses[s] ?? 0;
  if (n - 1 <= 0) delete f.statuses[s];
  else f.statuses[s] = n - 1;
}

// Multiplicateurs de statuts appliqués à chaque coup, dans cet ordre exact :
// Paralysie (attaquant), Brûlure (attaquant), Peur (défenseur). Les murs retirent ensuite 5 dégâts (damage.ts).
import type { Fighter } from '../types';
import { burnMult, magmaMult } from './dots';
import { fearMult, paralysisMult } from './durations';

export type DamageModifier = (attacker: Fighter, defender: Fighter) => number;

export const DAMAGE_MODIFIERS: DamageModifier[] = [
  (a) => paralysisMult(a),
  (a) => burnMult(a),
  (a, d) => fearMult(d, a),
  (_a, d) => magmaMult(d),
];

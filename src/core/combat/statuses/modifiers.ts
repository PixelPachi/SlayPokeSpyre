// Multiplicateurs de statuts appliqués à chaque coup, dans cet ordre exact :
// Paralysie (attaquant), Brûlure (attaquant), Peur (défenseur), murs (défenseur).
import type { Fighter } from '../types';
import { burnMult } from './dots';
import { fearMult, paralysisMult } from './durations';
import { wallMult } from './walls';

export type DamageModifier = (attacker: Fighter, defender: Fighter) => number;

export const DAMAGE_MODIFIERS: DamageModifier[] = [
  (a) => paralysisMult(a),
  (a) => burnMult(a),
  (_a, d) => fearMult(d),
  (_a, d) => wallMult(d),
];

// Calculs de dégâts purs (aucun état de combat).
import { SAME_TYPE_BONUS, effectivenessOf, hasImmunity, typeMultiplier, type PokeType } from '../types';
import type { Fighter } from './types';

/** Dégâts d'un coup : base + Attaque → bonus de type → table des types → Paralysie/Brûlure/Peur → arrondi. */
export function computeDamage(base: number, attacker: Fighter, defender: Fighter, type: PokeType) {
  let dmg = Math.max(0, base + (attacker.statuses.attaque ?? 0));
  if (attacker.types.includes(type)) dmg *= SAME_TYPE_BONUS;
  const mult = typeMultiplier(type, defender.types);
  dmg *= mult;
  if ((attacker.statuses.paralysie ?? 0) > 0 && !('character' in attacker)) dmg *= 0.75; // le joueur paralysé perd 1 PA à la place
  if ((attacker.statuses.brulure ?? 0) > 0) dmg *= 0.75;
  if ((defender.statuses.peur ?? 0) > 0) dmg *= 1.5;
  if ((defender.statuses['mur-protection'] ?? 0) > 0 || (defender.statuses['mur-lumiere'] ?? 0) > 0) dmg *= 0.5; // murs (ne se cumulent pas)
  return {
    amount: base > 0 ? Math.max(1, Math.floor(dmg + 1e-9)) : Math.floor(dmg + 1e-9), // au moins 1 dégât
    effectiveness: effectivenessOf(mult, hasImmunity(type, defender.types)),
  };
}

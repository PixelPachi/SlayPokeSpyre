// Effets de carte : une table « kind → gestionnaire » remplace l'ancien grand `switch` de `resolve`.
// Chaque famille d'effets vit dans son fichier ; un effet inconnu ne fait rien (comme avant).
import type { CardDef, Effect } from '../../model';
import type { Combat } from '../engine';
import type { EnemyState } from '../types';
import type { EffectHandler, EffectHandlers } from './types';
import { ATTACK_EFFECTS } from './attack';
import { DEFENSE_EFFECTS } from './defense';
import { STATUS_EFFECTS } from './status';
import { CARDS_FLOW_EFFECTS } from './cards-flow';
import { RESOURCES_EFFECTS } from './resources';
import { DUO_BABY_EFFECTS } from './duo-baby';

const HANDLERS: EffectHandlers = {
  ...ATTACK_EFFECTS,
  ...DEFENSE_EFFECTS,
  ...STATUS_EFFECTS,
  ...CARDS_FLOW_EFFECTS,
  ...RESOURCES_EFFECTS,
  ...DUO_BABY_EFFECTS,
};

/** Applique un effet de carte. */
export function resolveEffect(c: Combat, eff: Effect, d: CardDef, target: EnemyState | undefined): void {
  const handler = HANDLERS[eff.kind] as EffectHandler<Effect['kind']> | undefined;
  handler?.(c, eff as never, d, target, c.player);
}

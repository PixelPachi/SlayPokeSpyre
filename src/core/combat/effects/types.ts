// Types des gestionnaires d'effets de carte.
import type { CardDef, Effect } from '../../model';
import type { Combat } from '../engine';
import type { EnemyState, PlayerState } from '../types';

/** Un effet précis de l'union `Effect`, d'après son `kind`. */
export type EffectOf<K extends Effect['kind']> = Extract<Effect, { kind: K }>;

/** Applique un effet : le moteur, l'effet, la carte qui le porte, la cible éventuelle, le joueur. */
export type EffectHandler<K extends Effect['kind']> = (c: Combat, eff: EffectOf<K>, d: CardDef, target: EnemyState | undefined, p: PlayerState) => void;

/** Table « kind d'effet → gestionnaire » (chaque famille en fournit une partie). */
export type EffectHandlers = { [K in Effect['kind']]?: EffectHandler<K> };

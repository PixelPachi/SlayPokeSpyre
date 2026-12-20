// Moteur de combat : point d'entrée public. Tous les imports `core/combat` passent par ici,
// la liste ci-dessous est exactement l'API publique de l'ancien `combat.ts`.
export { Combat } from './engine';
export { HAND_SIZE, MAX_HAND, BASE_ENERGY, SHINY_CHANCE } from './constants';
export { computeDamage } from './damage';
export { astralFlags } from './cards';
export { makeDeck } from './utils';
export type { Fighter, PlayerState, Familiar, EnemyState, Who, CombatEvent, LogMark, FightStats, Phase, CombatOptions } from './types';

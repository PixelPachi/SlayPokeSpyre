// Némésis (Ascension 20) : des gardiens qui contrent chacun un Pokémon jouable (pas d'Aura pour Riolu, pas de
// Vampigraine pour Vipélierre…). Aucun import d'exécution vers engine.ts.
import type { CharacterId, StatusId } from '../model';
import type { Combat } from './engine';
import type { EnemyState } from './types';
import { ENEMY_DEFS } from '../../data/enemies';

/** Cet ennemi est la némésis du Pokémon joué. */
export const isNemesis = (c: Combat, e: EnemyState | undefined | null): boolean => !!e && ENEMY_DEFS[e.defId]?.nemesis === c.player.character;
/** Une némésis de ce Pokémon est encore debout (et c'est bien lui qu'on joue). */
export const nemesisUp = (c: Combat, ch: CharacterId): boolean => c.player.character === ch && c.enemies.some((e) => e.hp > 0 && ENEMY_DEFS[e.defId]?.nemesis === ch);

/** Statuts auxquels la némésis est immunisée. */
const IMMUNE: Partial<Record<CharacterId, StatusId[]>> = {
  vipelierre: ['vampigraine'],
  caninos: ['brulure'],
  zeraora: ['paralysie', 'marque'],
  brindibou: ['cloue'],
  duo: ['charge-plus', 'charge-moins'],
  zorua: ['rancoeur'],
};
export function nemesisImmune(c: Combat, e: EnemyState, status: StatusId): boolean {
  if (!isNemesis(c, e) || !IMMUNE[c.player.character]?.includes(status)) return false;
  c.events.push({ type: 'enemy-move', uid: e.uid, name: `${e.name} est immunisé !` });
  return true;
}

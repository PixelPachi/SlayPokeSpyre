// Multijoueur (coop) : ce que le moteur peut demander au partenaire, pour les cartes de coopération.
// Le combat solo n'a pas d'allié : c.coop est absent et ces cartes ne font que leur partie « pour toi ».
import type { Card } from '../model';
import type { Combat } from './engine';

export interface CoopApi {
  /** Fait agir l'allié (son Pokémon, sa main, ses PV) le temps de fn ; false s'il n'y a pas d'allié debout. */
  withAlly(fn: () => void): boolean;
  /** L'allié est K.O. (mais toujours dans la partie). */
  allyKo(): boolean;
  /** Relève l'allié K.O. avec ce pourcentage de ses PV max. */
  reviveAlly(pct: number): boolean;
  /** Les cartes de l'allié (main, pioche, défausse). */
  allyCards(): Card[];
  /** Attaques jouées par l'allié à son dernier tour. */
  allyLastAttacks(): number;
  /** Attaques jouées par l'allié pendant le tour en cours. */
  allyAttacksNow(): number;
}

export const coopOf = (c: Combat): CoopApi | undefined => (c as unknown as { coop?: CoopApi }).coop;

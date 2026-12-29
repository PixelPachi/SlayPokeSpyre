// Multijoueur (coop) : ce que le moteur peut demander au partenaire, pour les cartes de coopération.
// Le combat solo n'a pas d'allié : c.coop est absent et ces cartes ne font que leur partie « pour toi ».
import type { Card } from '../model';
import type { Combat } from './engine';

export interface CoopApi {
  /** Fait agir l'allié (son Pokémon, sa main, ses PV) le temps de fn ; false s'il n'y a pas d'allié debout. */
  withAlly(fn: () => void): boolean;
  /** Agit sur chacun de tes alliés debout ; renvoie leur nombre. */
  withAllies(fn: () => void): number;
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
  /** Arceus (Miroir Originel) : le deck complet de chaque joueur encore debout, dans l'ordre des places. */
  mirrorDecks(): { name: string; cards: import('../model').Card[] }[];
  /** Retient que le joueur actif a posé ce statut (Poison, Brûlure, Vampigraine…) sur l'ennemi uid. */
  markDot(uid: number, status: string, fresh: boolean): void;
  /** Qui a posé ce statut sur l'ennemi (0 hôte, 1 invité) ; vide si on ne sait pas. */
  dotOwners(uid: number, status: string): number[];
  /** Exécute fn comme si c'était ce joueur (ses objets, ses PV), puis revient. */
  asPlayer<T>(i: number, fn: () => T): T;
  /** Ce joueur est-il encore debout ? */
  playerAlive(i: number): boolean;
}

export const coopOf = (c: Combat): CoopApi | undefined => (c as unknown as { coop?: CoopApi }).coop;

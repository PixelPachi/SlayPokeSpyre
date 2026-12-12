// Constantes du moteur de combat.
import type { PokeType } from '../types';
import { TYPE_LABELS } from '../types';
import type { Fighter } from './types';

export const HAND_SIZE = 5;
export const MAX_HAND = 10;
export const BASE_ENERGY = 3;
export const SHINY_CHANCE = 1 / 50;

export const TYPE_NAMES: Record<string, string> = { normal: 'Normal', feu: 'Feu', eau: 'Eau', plante: 'Plante', electrik: 'Électrik', glace: 'Glace', combat: 'Combat', poison: 'Poison', sol: 'Sol', vol: 'Vol', psy: 'Psy', insecte: 'Insecte', roche: 'Roche', spectre: 'Spectre', dragon: 'Dragon', tenebres: 'Ténèbres', acier: 'Acier', fee: 'Fée' };

/** Gemmes : la première attaque de ce type à chaque tour inflige 5 dégâts de plus. */
export const GEMS: Partial<Record<PokeType, string>> = { combat: 'gemme-combat', plante: 'gemme-plante', normal: 'gemme-normal', feu: 'gemme-feu', psy: 'gemme-psy' };

/** Arceus (Miroir Originel) joue tes cartes X comme si X valait 2. */
export const MIRROR_X = 2;

/** Plaques d'Arceus ajoutées comme objets communs : +3 dégâts à leur type. */
export const PLATES: [string, PokeType][] = [['plaque-hydro', 'eau'], ['plaque-volt', 'electrik'], ['plaque-glace', 'glace'], ['plaque-terre', 'sol'], ['plaque-ciel', 'vol'], ['plaque-insecte', 'insecte'], ['plaque-roc', 'roche'], ['plaque-fantome', 'spectre'], ['plaque-draco', 'dragon'], ['plaque-ombre', 'tenebres'], ['plaque-pixie', 'fee']];

/** Tous les types (Puissance Cachée de Zarbi). */
export const ALL_TYPES = (Object.keys(TYPE_LABELS) as PokeType[]).filter((t) => t !== 'inconnu');

/** Le Bébé Kangourex comme combattant (type Normal), pour le calcul des dégâts. */
export const BABY_FIGHTER: Fighter = { name: 'Bébé', dex: 115, types: ['normal'], hp: 1, maxHp: 1, block: 0, statuses: {} };

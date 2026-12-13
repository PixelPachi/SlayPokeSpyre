// Les voleurs des coffres mystère : Mordudor (Forme Coffre) et, plus rarement, Gromago.
import type { EnemyDef } from '../core/model';

export const CHEST_ENEMIES: EnemyDef[] = [
  {
    id: 'mordudor', name: 'Mordudor', dex: 999, types: ['spectre'], hp: [66, 72],
    gimmick: { id: 'voleur', name: 'Voleur', text: 'Son Larcin Doré te vole une carte rare au 1er tour. Au 4e tour il se barricade, au 5e il s’enfuit avec : bats-le avant pour la récupérer !' },
    moves: [
      { id: 'etonnement', name: 'Étonnement', weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 8, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'larcin-dore', name: 'Larcin Doré', weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 6, hits: 2, signature: true },
      { id: 'ball-ombre', name: 'Ball’Ombre', weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 12, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'coffre-blinde', name: 'Coffre Blindé', weight: 0, intent: 'attaque', pokeType: 'acier', damage: 7, block: 30 },
      { id: 'fuite-doree', name: 'Fuite Dorée', weight: 0, intent: 'inconnu', flee: true },
    ],
    pattern: ['larcin-dore', 'etonnement', 'ball-ombre', 'coffre-blinde', 'fuite-doree'],
  },
  {
    id: 'gromago', name: 'Gromago', dex: 1000, types: ['acier', 'spectre'], hp: [84, 90],
    gimmick: { id: 'corps-en-or', name: 'Corps en Or', text: 'Chaque attaque te vole 20 ₽, et chaque vol lui donne +1 Attaque.' },
    moves: [
      { id: 'ruee-d-or', name: 'Ruée d’Or', weight: 30, intent: 'attaque', pokeType: 'acier', damage: 5, hits: 3, signature: true },
      { id: 'ball-ombre', name: 'Ball’Ombre', weight: 25, intent: 'attaque', pokeType: 'spectre', damage: 12, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'luminocanon', name: 'Luminocanon', weight: 25, intent: 'attaque', pokeType: 'acier', damage: 14 },
      { id: 'machination', name: 'Machination', weight: 20, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 12 },
    ],
  },
];

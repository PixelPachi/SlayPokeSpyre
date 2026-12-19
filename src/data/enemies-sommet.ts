// Sommet de la Tour du Temps : Noctunoir garde le passage, Dialga Primal attend au sommet.
import type { EnemyDef } from '../core/model';

export const SUMMIT_ENEMIES: EnemyDef[] = [
  // ——— Kecleon furieux (quand on attaque son marché) ———
  {
    id: 'kecleon', name: 'Kecleon', dex: 352, types: ['normal'], hp: [96, 100],
    moves: [
      { id: 'griffe-ombre', name: 'Griffe Ombre', weight: 25, intent: 'attaque', pokeType: 'spectre', damage: 13 },
      { id: 'furie', name: 'Furie', weight: 20, intent: 'attaque', pokeType: 'normal', damage: 4, hits: 4 },
      { id: 'queue-de-fer', name: 'Queue de Fer', weight: 20, intent: 'attaque', pokeType: 'acier', damage: 16, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'camouflage', name: 'Camouflage', weight: 20, intent: 'boost', selfStatus: { status: 'defense', stacks: 2 }, block: 18 },
      { id: 'grimace', name: 'Grimace', weight: 15, intent: 'handicap', playerStatus: { status: 'paralysie', stacks: 2 } },
      // Capacités signature, exclusives au Kecleon du marché
      { id: 'facture-salee', name: 'Facture Salée', weight: 15, intent: 'attaque', pokeType: 'normal', damage: 10, perMoney: 1, signature: true },
      { id: 'couleur-cameleon', name: 'Couleur Caméléon', weight: 15, intent: 'boost', block: 22, selfStatus: { status: 'attaque', stacks: 3 }, signature: true },
    ],
  },
  // ——— Duels des arcanes (L'Empereur, La Force) : plus forts à chaque acte ———
  {
    id: 'nidoking-duel', name: 'Nidoking', dex: 34, types: ['poison', 'sol'], hp: [62, 66],
    moves: [
      { id: 'koud-korne', name: 'Koud\'Korne', weight: 30, intent: 'attaque', pokeType: 'normal', damage: 11 },
      { id: 'direct-toxik', name: 'Direct Toxik', weight: 25, intent: 'attaque', pokeType: 'poison', damage: 8, playerStatus: { status: 'poison', stacks: 3 } },
      { id: 'telluriforce', name: 'Telluriforce', weight: 25, intent: 'attaque', pokeType: 'sol', damage: 14 },
      { id: 'grondement', name: 'Groz\'Yeux', weight: 20, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 10 },
    ],
  },
  {
    id: 'pingoleon-duel', name: 'Pingoléon', dex: 395, types: ['eau', 'acier'], hp: [64, 68],
    moves: [
      { id: 'hydrocanon', name: 'Hydrocanon', weight: 25, intent: 'attaque', pokeType: 'eau', damage: 14 },
      { id: 'griffe-acier', name: 'Griffe Acier', weight: 25, intent: 'attaque', pokeType: 'acier', damage: 9, selfStatus: { status: 'attaque', stacks: 1 } },
      { id: 'laser-glace', name: 'Laser Glace', weight: 20, intent: 'attaque', pokeType: 'glace', damage: 8, playerStatus: { status: 'gel', stacks: 1 } },
      { id: 'danse-pluie', name: 'Danse Pluie', weight: 15, intent: 'boost', block: 12, selfStatus: { status: 'defense', stacks: 1 } },
      // Capacité signature : le trident de l'Empereur
      { id: 'trident-imperial', name: 'Trident Impérial', weight: 15, intent: 'attaque', pokeType: 'eau', damage: 5, hits: 3, playerStatus: { status: 'defense', stacks: -1 }, signature: true },
    ],
  },
  {
    id: 'nemelios-duel', name: 'Némélios', dex: 668, types: ['feu', 'normal'], hp: [60, 64],
    moves: [
      { id: 'lance-flammes', name: 'Lance-Flammes', weight: 25, intent: 'attaque', pokeType: 'feu', damage: 12, playerStatus: { status: 'brulure', stacks: 2 } },
      { id: 'machouille', name: 'Mâchouille', weight: 25, intent: 'attaque', pokeType: 'tenebres', damage: 13 },
      { id: 'crocs-feu', name: 'Crocs Feu', weight: 20, intent: 'attaque', pokeType: 'feu', damage: 6, hits: 2 },
      { id: 'rugissement', name: 'Rugissement', weight: 15, intent: 'boost', block: 10, selfStatus: { status: 'attaque', stacks: 2 } },
      // Capacité signature : la crinière du roi lion
      { id: 'criniere-ardente', name: 'Crinière Ardente', weight: 15, intent: 'attaque', pokeType: 'feu', damage: 16, playerStatus: { status: 'brulure', stacks: 3 }, signature: true },
    ],
  },
  // ——— Le Chariot : Brutalibré sur son char tiré par deux Galopa (capacité signature unique à l'arcane) ———
  {
    id: 'char-brutalibre', name: 'Brutalibré', dex: 701, types: ['combat', 'feu'], hp: [66, 70],
    moves: [
      { id: 'manchette', name: 'Manchette', weight: 25, intent: 'attaque', pokeType: 'combat', damage: 12 },
      { id: 'nitrocharge', name: 'Nitrocharge', weight: 25, intent: 'attaque', pokeType: 'feu', damage: 9, selfStatus: { status: 'attaque', stacks: 1 } },
      { id: 'pietinement', name: 'Piétinement', weight: 20, intent: 'attaque', pokeType: 'sol', damage: 4, hits: 3 },
      { id: 'gonflette', name: 'Gonflette', weight: 15, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 10 },
      { id: 'char-ardent', name: 'Char Ardent', weight: 15, intent: 'attaque', pokeType: 'feu', damage: 6, hits: 3, playerStatus: { status: 'brulure', stacks: 2 }, signature: true },
    ],
  },
  // ——— La Lune : Lougaroc forme Nocturne ———
  {
    id: 'lougaroc-duel', name: 'Lougaroc', dex: 745, sprite: '10126', types: ['roche'], hp: [60, 64],
    moves: [
      { id: 'lame-de-roc', name: 'Lame de Roc', weight: 30, intent: 'attaque', pokeType: 'roche', damage: 14 },
      { id: 'machouille', name: 'Mâchouille', weight: 25, intent: 'attaque', pokeType: 'tenebres', damage: 11, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'contre', name: 'Contre', weight: 20, intent: 'attaque', pokeType: 'combat', damage: 7, hits: 2 },
      { id: 'hurlement', name: 'Hurlement', weight: 25, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 8 },
    ],
  },
  {
    id: 'machopeur-duel', name: 'Machopeur', dex: 67, types: ['combat'], hp: [58, 62],
    moves: [
      { id: 'balayage', name: 'Balayage', weight: 30, intent: 'attaque', pokeType: 'combat', damage: 12 },
      { id: 'poing-karate', name: 'Poing-Karaté', weight: 25, intent: 'attaque', pokeType: 'combat', damage: 5, hits: 2 },
      { id: 'gonflette', name: 'Gonflette', weight: 25, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 10 },
      { id: 'frappe-atlas', name: 'Frappe Atlas', weight: 20, intent: 'attaque', pokeType: 'combat', damage: 15 },
    ],
  },
  {
    id: 'noctunoir', name: 'Noctunoir', dex: 477, types: ['spectre'], hp: [104, 110],
    moves: [
      { id: 'poing-ombre', name: 'Poing Ombre', weight: 30, intent: 'attaque', pokeType: 'spectre', damage: 14 },
      { id: 'ombre-portee', name: 'Ombre Portée', weight: 25, intent: 'attaque', pokeType: 'spectre', damage: 5, hits: 3 },
      { id: 'malediction', name: 'Malédiction', weight: 15, intent: 'handicap', playerStatus: { status: 'poison', stacks: 3 } },
      { id: 'feu-follet', name: 'Feu Follet', weight: 15, intent: 'handicap', playerStatus: { status: 'brulure', stacks: 3 } },
      { id: 'vent-mauvais', name: 'Vent Mauvais', weight: 15, intent: 'boost', selfStatus: { status: 'attaque', stacks: 1 }, block: 16 },
    ],
  },
  {
    id: 'dialga-primal', name: 'Dialga Primal', dex: 483, types: ['acier', 'dragon'], hp: [390, 390], look: 'primal',
    moves: [
      { id: 'distorsion', name: 'Distorsion', weight: 0, intent: 'handicap', playerStatus: { status: 'paralysie', stacks: 3 } },
      { id: 'draco-choc', name: 'Draco-Choc', weight: 0, intent: 'attaque', pokeType: 'dragon', damage: 18 },
      { id: 'luminocanon', name: 'Luminocanon', weight: 0, intent: 'attaque', pokeType: 'acier', damage: 14, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'tete-de-fer', name: 'Tête de Fer', weight: 0, intent: 'attaque', pokeType: 'acier', damage: 16, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'pouvoir-antique', name: 'Pouvoir Antique', weight: 0, intent: 'attaque', pokeType: 'roche', damage: 10, selfStatus: { status: 'attaque', stacks: 1 } },
      { id: 'mur-de-fer', name: 'Mur de Fer', weight: 0, intent: 'boost', selfStatus: { status: 'defense', stacks: 1 }, block: 30 },
      { id: 'hurle-temps', name: 'Hurle-Temps', weight: 0, intent: 'attaque', pokeType: 'dragon', damage: 38 },
      { id: 'recharge', name: 'Recharge', weight: 0, intent: 'recharge' },
    ],
    // Hurle-Temps est annoncé un tour à l'avance et Dialga doit ensuite se recharger
    pattern: ['distorsion', 'draco-choc', 'luminocanon', 'mur-de-fer', 'hurle-temps', 'recharge', 'tete-de-fer', 'pouvoir-antique', 'draco-choc', 'hurle-temps', 'recharge'],
    phase2: {
      below: 0.5, name: 'Le temps se brise !', block: 30, selfStatus: { status: 'attaque', stacks: 2 },
      pattern: ['luminocanon', 'hurle-temps', 'recharge', 'pouvoir-antique', 'tete-de-fer', 'distorsion', 'hurle-temps', 'recharge', 'draco-choc'],
    },
  },
  // ——— Boss Rush : Palkia, maître de l'espace, au bout des Colonnes Lances ———
  {
    id: 'palkia-rush', name: 'Palkia', dex: 484, types: ['eau', 'dragon'], hp: [420, 420],
    moves: [
      { id: 'talent-distorsion-spatiale', name: 'Distorsion Spatiale', weight: 0, intent: 'boost', pokeType: 'dragon', talent: 'distorsion-spatiale' },
      { id: 'hydrocanon', name: 'Hydrocanon', weight: 0, intent: 'attaque', pokeType: 'eau', damage: 20 },
      { id: 'draco-choc', name: 'Draco-Choc', weight: 0, intent: 'attaque', pokeType: 'dragon', damage: 17 },
      { id: 'tranche', name: 'Tranche', weight: 0, intent: 'attaque', pokeType: 'normal', damage: 6, hits: 3 },
      { id: 'aqua-jet', name: 'Aqua-Jet', weight: 0, intent: 'attaque', pokeType: 'eau', damage: 9, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'puissance', name: 'Puissance', weight: 0, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 28 },
      { id: 'repli-spatial', name: 'Repli Spatial', weight: 0, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 2 }, block: 15 },
      // Capacité signature : Spatio-Rift, annoncée un tour à l'avance
      { id: 'spatio-rift', name: 'Spatio-Rift', weight: 0, intent: 'attaque', pokeType: 'dragon', damage: 40, signature: true },
      { id: 'recharge', name: 'Recharge', weight: 0, intent: 'recharge' },
    ],
    opener: 'talent-distorsion-spatiale',
    pattern: ['hydrocanon', 'tranche', 'puissance', 'spatio-rift', 'recharge', 'aqua-jet', 'draco-choc', 'repli-spatial', 'spatio-rift', 'recharge'],
    phase2: {
      below: 0.5, name: 'L’espace se déchire !', block: 30, selfStatus: { status: 'attaque', stacks: 2 },
      pattern: ['draco-choc', 'spatio-rift', 'recharge', 'hydrocanon', 'tranche', 'repli-spatial', 'spatio-rift', 'recharge', 'aqua-jet'],
    },
  },
];

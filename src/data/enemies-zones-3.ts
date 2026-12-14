// Nouvelles zones : Forêt de Neuvartault (acte 1, Kalos), Grotte Taupiqueur (acte 1, Kanto) et Tour Carillon (acte 3, Johto).
import type { EnemyDef } from '../core/model';

/** Motifs de Prismillon : sprite PokeAPI « 666-<motif> », type et nom affiché. */
export const VIVILLON_PATTERNS: { id: string; name: string; type: import('../core/types').PokeType }[] = [
  { id: 'sun', name: 'Motif Soleil', type: 'feu' },
  { id: 'ocean', name: 'Motif Océan', type: 'eau' },
  { id: 'garden', name: 'Motif Jardin', type: 'plante' },
  { id: 'polar', name: 'Motif Banquise', type: 'glace' },
  { id: 'modern', name: 'Motif Moderne', type: 'electrik' },
  { id: 'sandstorm', name: 'Motif Désert', type: 'sol' },
  { id: 'elegant', name: 'Motif Élégant', type: 'psy' },
  { id: 'fancy', name: 'Motif Fantaisie', type: 'fee' },
  { id: 'poke-ball', name: 'Motif Poké Ball', type: 'normal' },
  { id: 'jungle', name: 'Motif Jungle', type: 'insecte' },
  { id: 'monsoon', name: 'Motif Mousson', type: 'vol' },
  { id: 'continental', name: 'Motif Continental', type: 'roche' },
];

export const ZONES3_ENEMIES: EnemyDef[] = [
  // ——— Forêt de Neuvartault (Kalos) ———
  {
    id: 'lepidonille', name: 'Lépidonille', dex: 664, types: ['insecte'], hp: [11, 15],
    moves: [
      { id: 'charge', name: 'Charge', weight: 45, intent: 'attaque', pokeType: 'normal', damage: 6 },
      { id: 'secretion', name: 'Sécrétion', weight: 30, intent: 'handicap', playerStatus: { status: 'paralysie', stacks: 1 } },
      { id: 'piqure', name: 'Piqûre', weight: 25, intent: 'attaque', pokeType: 'insecte', damage: 5 },
    ],
  },
  {
    id: 'peregrain', name: 'Pérégrain', dex: 665, types: ['insecte'], hp: [15, 19],
    moves: [
      { id: 'armure', name: 'Armure', weight: 45, intent: 'defense', block: 8, selfStatus: { status: 'defense', stacks: 1 } },
      { id: 'piqure', name: 'Piqûre', weight: 35, intent: 'attaque', pokeType: 'insecte', damage: 6 },
      { id: 'secretion', name: 'Sécrétion', weight: 20, intent: 'handicap', playerStatus: { status: 'paralysie', stacks: 1 } },
    ],
  },
  {
    id: 'passerouge', name: 'Passerouge', dex: 661, types: ['normal', 'vol'], hp: [22, 26],
    moves: [
      { id: 'picpic', name: 'Picpic', weight: 40, intent: 'attaque', pokeType: 'vol', damage: 7 },
      { id: 'vive-attaque', name: 'Vive-Attaque', weight: 35, intent: 'attaque', pokeType: 'normal', damage: 3, hits: 2 },
      { id: 'rugissement', name: 'Rugissement', weight: 25, intent: 'handicap', playerStatus: { status: 'attaque', stacks: -1 } },
    ],
  },
  {
    id: 'sapereau', name: 'Sapereau', dex: 659, types: ['normal'], hp: [14, 18],
    moves: [
      { id: 'tunnel', name: 'Tunnel', weight: 40, intent: 'attaque', pokeType: 'sol', damage: 7 },
      { id: 'coup-double', name: 'Coup Double', weight: 35, intent: 'attaque', pokeType: 'normal', damage: 3, hits: 2 },
      { id: 'tranche-oreilles', name: 'Mimi-Queue', weight: 25, intent: 'handicap', playerStatus: { status: 'defense', stacks: -1 } },
    ],
  },
  {
    id: 'flabebe', name: 'Flabébé', dex: 669, types: ['fee'], hp: [12, 16],
    moves: [
      { id: 'vent-feerique', name: 'Vent Féérique', weight: 45, intent: 'attaque', pokeType: 'fee', damage: 6 },
      { id: 'voeu-soin', name: 'Vœu', weight: 25, intent: 'boost', heal: 6, block: 4 },
      { id: 'charme', name: 'Charme', weight: 30, intent: 'handicap', playerStatus: { status: 'attaque', stacks: -1 } },
    ],
  },
  {
    id: 'dedenne', name: 'Dedenne', dex: 702, types: ['electrik', 'fee'], hp: [14, 18],
    moves: [
      { id: 'eclair', name: 'Éclair', weight: 40, intent: 'attaque', pokeType: 'electrik', damage: 6, playerStatus: { status: 'paralysie', stacks: 1 } },
      { id: 'charme', name: 'Charme', weight: 25, intent: 'handicap', playerStatus: { status: 'attaque', stacks: -1 } },
      { id: 'nuzzle', name: 'Frotte-Frimousse', weight: 35, intent: 'attaque', pokeType: 'electrik', damage: 4, hits: 2 },
    ],
  },
  {
    id: 'pandespiegle', name: 'Pandespiègle', dex: 674, types: ['combat'], hp: [15, 19],
    moves: [
      { id: 'balayage', name: 'Balayage', weight: 40, intent: 'attaque', pokeType: 'combat', damage: 7 },
      { id: 'groz-yeux', name: "Groz'Yeux", weight: 25, intent: 'handicap', playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'coup-d-main', name: 'Bras Croisés', weight: 35, intent: 'attaque', pokeType: 'combat', damage: 4, hits: 2 },
    ],
  },
  {
    id: 'psystigri', name: 'Psystigri', dex: 677, types: ['psy'], hp: [13, 17],
    moves: [
      { id: 'choc-mental', name: 'Choc Mental', weight: 45, intent: 'attaque', pokeType: 'psy', damage: 6 },
      { id: 'reflet-magik', name: 'Reflet Magik', weight: 25, intent: 'defense', block: 8 },
      { id: 'regard-touchant', name: 'Regard Touchant', weight: 30, intent: 'handicap', playerStatus: { status: 'attaque', stacks: -1 } },
    ],
  },
  {
    id: 'helionceau', name: 'Hélionceau', dex: 667, types: ['feu', 'normal'], hp: [14, 18],
    moves: [
      { id: 'flammeche', name: 'Flammèche', weight: 40, intent: 'attaque', pokeType: 'feu', damage: 6, playerStatus: { status: 'brulure', stacks: 1 } },
      { id: 'coup-d-boule', name: "Coup d'Boule", weight: 35, intent: 'attaque', pokeType: 'normal', damage: 7 },
      { id: 'rugissement', name: 'Rugissement', weight: 25, intent: 'handicap', playerStatus: { status: 'attaque', stacks: -1 } },
    ],
  },
  {
    id: 'feuillajou', name: 'Feuillajou', dex: 511, types: ['plante'], hp: [12, 16],
    moves: [
      { id: 'fouet-lianes', name: 'Fouet Lianes', weight: 50, intent: 'attaque', pokeType: 'plante', damage: 6 },
      { id: 'vampigraine', name: 'Vampigraine', weight: 25, intent: 'handicap', playerStatus: { status: 'vampigraine', stacks: 2 } },
      { id: 'griffe', name: 'Griffe', weight: 25, intent: 'attaque', pokeType: 'normal', damage: 5 },
    ],
  },
  {
    id: 'flamajou', name: 'Flamajou', dex: 513, types: ['feu'], hp: [12, 16],
    moves: [
      { id: 'flammeche', name: 'Flammèche', weight: 50, intent: 'attaque', pokeType: 'feu', damage: 6, playerStatus: { status: 'brulure', stacks: 1 } },
      { id: 'griffe', name: 'Griffe', weight: 25, intent: 'attaque', pokeType: 'normal', damage: 5 },
      { id: 'grimace', name: 'Grimace', weight: 25, intent: 'handicap', playerStatus: { status: 'peur', stacks: 1 } },
    ],
  },
  {
    id: 'flotajou', name: 'Flotajou', dex: 515, types: ['eau'], hp: [12, 16],
    moves: [
      { id: 'pistolet-a-o', name: 'Pistolet à O', weight: 50, intent: 'attaque', pokeType: 'eau', damage: 6 },
      { id: 'griffe', name: 'Griffe', weight: 25, intent: 'attaque', pokeType: 'normal', damage: 5 },
      { id: 'repli', name: 'Repli', weight: 25, intent: 'defense', block: 7 },
    ],
  },
  // Dominants
  {
    id: 'floette', name: 'Floette', dex: 670, types: ['fee'], hp: [44, 48],
    moves: [
      { id: 'pouvoir-lunaire', name: 'Pouvoir Lunaire', weight: 35, intent: 'attaque', pokeType: 'fee', damage: 11 },
      { id: 'danse-fleurs', name: 'Danse-Fleurs', weight: 30, intent: 'attaque', pokeType: 'plante', damage: 4, hits: 3 },
      { id: 'voeu-floette', name: 'Vœu', weight: 15, intent: 'boost', heal: 10, block: 6 },
      { id: 'charme', name: 'Charme', weight: 20, intent: 'handicap', playerStatus: { status: 'attaque', stacks: -2 } },
    ],
  },
  {
    id: 'pandarbare', name: 'Pandarbare', dex: 675, types: ['combat', 'tenebres'], hp: [52, 56],
    moves: [
      { id: 'machouille', name: 'Mâchouille', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 11, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'casse-brique', name: 'Casse-Brique', weight: 35, intent: 'attaque', pokeType: 'combat', damage: 12 },
      { id: 'provoc', name: 'Provoc', weight: 30, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 8 },
    ],
  },
  // Gardien : Prismillon change de motif (et de type) à chaque tour
  {
    id: 'prismillon', name: 'Prismillon', dex: 666, types: ['insecte', 'vol'], hp: [88, 88],
    moves: [
      { id: 'vent-argente', name: 'Vent Argenté', weight: 30, intent: 'attaque', pokeType: 'insecte', damage: 8, selfStatus: { status: 'attaque', stacks: 1 } },
      { id: 'lame-d-air', name: 'Lame d’Air', weight: 25, intent: 'attaque', pokeType: 'vol', damage: 4, hits: 3 },
      { id: 'para-spore', name: 'Para-Spore', weight: 20, intent: 'handicap', playerStatus: { status: 'paralysie', stacks: 2 }, block: 8 },
      { id: 'papillodanse', name: 'Papillodanse', weight: 15, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 10 },
    ],
  },

  // ——— Grotte Taupiqueur (Kanto) ———
  {
    id: 'taupiqueur-alola', name: 'Taupiqueur d’Alola', dex: 50, sprite: '10105', types: ['sol', 'acier'], hp: [13, 17],
    moves: [
      { id: 'griffe-acier', name: 'Griffe Acier', weight: 40, intent: 'attaque', pokeType: 'acier', damage: 6 },
      { id: 'tunnel', name: 'Tunnel', weight: 35, intent: 'attaque', pokeType: 'sol', damage: 7 },
      { id: 'boucle-metal', name: 'Mur de Fer', weight: 25, intent: 'defense', block: 7, selfStatus: { status: 'defense', stacks: 1 } },
    ],
  },
  {
    id: 'triopikeur', name: 'Triopikeur', dex: 51, types: ['sol'], hp: [22, 26],
    moves: [
      { id: 'triplattaque', name: 'Triplattaque', weight: 40, intent: 'attaque', pokeType: 'normal', damage: 3, hits: 3 },
      { id: 'tunnel', name: 'Tunnel', weight: 35, intent: 'attaque', pokeType: 'sol', damage: 9 },
      { id: 'jet-de-sable', name: 'Jet de Sable', weight: 25, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 1 } },
    ],
  },
  {
    id: 'triopikeur-alola', name: 'Triopikeur d’Alola', dex: 51, sprite: '10106', types: ['sol', 'acier'], hp: [20, 24],
    moves: [
      { id: 'tete-de-fer', name: 'Tête de Fer', weight: 40, intent: 'attaque', pokeType: 'acier', damage: 9, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'piege-de-sable', name: 'Tourbi-Sable', weight: 30, intent: 'attaque', pokeType: 'sol', damage: 4, playerStatus: { status: 'ligote', stacks: 1 } },
      { id: 'boucle-metal', name: 'Mur de Fer', weight: 30, intent: 'defense', block: 10, selfStatus: { status: 'defense', stacks: 1 } },
    ],
  },
  // Dominants : deux Triopikeur géants
  {
    id: 'triopikeur-dominant', name: 'Triopikeur', dex: 51, types: ['sol'], hp: [50, 54],
    moves: [
      { id: 'seisme-trio', name: 'Ampleur', weight: 30, intent: 'attaque', pokeType: 'sol', damage: 12 },
      { id: 'triplattaque', name: 'Triplattaque', weight: 30, intent: 'attaque', pokeType: 'normal', damage: 4, hits: 3 },
      { id: 'tranche', name: 'Tranche', weight: 20, intent: 'attaque', pokeType: 'normal', damage: 10 },
      { id: 'jet-de-sable', name: 'Jet de Sable', weight: 20, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 2 } },
    ],
  },
  {
    id: 'triopikeur-alola-dominant', name: 'Triopikeur d’Alola', dex: 51, sprite: '10106', types: ['sol', 'acier'], hp: [52, 56],
    moves: [
      { id: 'tete-de-fer', name: 'Tête de Fer', weight: 30, intent: 'attaque', pokeType: 'acier', damage: 12, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'coud-boue', name: 'Coud’Boue', weight: 30, intent: 'attaque', pokeType: 'sol', damage: 9, playerStatus: { status: 'confusion', stacks: 1 } },
      { id: 'boucle-metal', name: 'Mur de Fer', weight: 20, intent: 'defense', block: 14, selfStatus: { status: 'defense', stacks: 2 } },
      { id: 'abattage', name: 'Coup Bas', weight: 20, intent: 'attaque', pokeType: 'tenebres', damage: 10 },
    ],
  },
  // Gardien : Taupiqueur, qui méga-évolue au premier tour
  {
    id: 'taupiqueur-gardien', name: 'Taupiqueur', dex: 50, types: ['sol'], hp: [78, 78], opener: 'mega-evolution',
    moves: [
      { id: 'mega-evolution', name: 'Méga-Évolution', art: 'mega-evolution-taupiqueur', weight: 0, intent: 'boost', selfStatus: { status: 'attaque', stacks: 5 }, mega: { name: 'Méga-Taupiqueur', sprite: 'mega-taupiqueur', defense: 5 }, signature: true },
      { id: 'tunnel', name: 'Tunnel', weight: 30, intent: 'attaque', pokeType: 'sol', damage: 4 },
      { id: 'griffe', name: 'Griffe', weight: 25, intent: 'attaque', pokeType: 'normal', damage: 2, hits: 2 },
      { id: 'jet-de-sable', name: 'Jet de Sable', weight: 20, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 2 }, block: 6 },
    ],
  },

  // ——— Tour Carillon (Johto) ———
  {
    id: 'galopa', name: 'Galopa', dex: 78, types: ['feu'], hp: [44, 48],
    moves: [
      { id: 'nitrocharge', name: 'Nitrocharge', weight: 35, intent: 'attaque', pokeType: 'feu', damage: 10, selfStatus: { status: 'attaque', stacks: 1 } },
      { id: 'ecrasement', name: 'Écrasement', weight: 35, intent: 'attaque', pokeType: 'normal', damage: 12, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'boutefeu', name: 'Boutefeu', weight: 30, intent: 'attaque', pokeType: 'feu', damage: 16, recoil: 5 },
    ],
  },
  {
    id: 'feunard', name: 'Feunard', dex: 38, types: ['feu'], hp: [42, 46],
    moves: [
      { id: 'lance-flammes', name: 'Lance-Flammes', weight: 40, intent: 'attaque', pokeType: 'feu', damage: 12, playerStatus: { status: 'brulure', stacks: 2 } },
      { id: 'feu-follet', name: 'Feu Follet', weight: 25, intent: 'handicap', playerStatus: { status: 'brulure', stacks: 4 } },
      { id: 'extrasenseur', name: 'Extrasenseur', weight: 35, intent: 'attaque', pokeType: 'psy', damage: 11, playerStatus: { status: 'peur', stacks: 1 } },
    ],
  },
  {
    id: 'typhlosion', name: 'Typhlosion', dex: 157, types: ['feu'], hp: [50, 54],
    moves: [
      { id: 'roue-de-feu', name: 'Roue de Feu', weight: 35, intent: 'attaque', pokeType: 'feu', damage: 13 },
      { id: 'eruption', name: 'Éruption', weight: 25, intent: 'attaque', pokeType: 'feu', damage: 20 },
      { id: 'brouillard', name: 'Brouillard', weight: 20, intent: 'defense', block: 16 },
      { id: 'meteores', name: 'Météores', weight: 20, intent: 'attaque', pokeType: 'normal', damage: 4, hits: 3 },
    ],
  },
  {
    id: 'aligatueur', name: 'Aligatueur', dex: 160, types: ['eau'], hp: [52, 56],
    moves: [
      { id: 'aqua-jet', name: 'Aqua-Jet', weight: 30, intent: 'attaque', pokeType: 'eau', damage: 6, hits: 2 },
      { id: 'machouille', name: 'Mâchouille', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 13, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'danse-draco', name: 'Danse Draco', weight: 35, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 10 },
    ],
  },
  {
    id: 'meganium', name: 'Méganium', dex: 154, types: ['plante'], hp: [54, 58],
    moves: [
      { id: 'tranch-herbe', name: 'Tranch’Herbe', weight: 35, intent: 'attaque', pokeType: 'plante', damage: 12 },
      { id: 'synthese', name: 'Synthèse', weight: 25, intent: 'boost', heal: 14, block: 8 },
      { id: 'poudre-toxik', name: 'Poudre Toxik', weight: 20, intent: 'handicap', playerStatus: { status: 'poison', stacks: 4 } },
      { id: 'tempete-florale', name: 'Tempête Florale', weight: 20, intent: 'attaque', pokeType: 'plante', damage: 16 },
    ],
  },
  {
    id: 'airmure', name: 'Airmure', dex: 227, types: ['acier', 'vol'], hp: [46, 50],
    moves: [
      { id: 'aile-d-acier', name: 'Aile d’Acier', weight: 40, intent: 'attaque', pokeType: 'acier', damage: 11, selfStatus: { status: 'defense', stacks: 1 } },
      { id: 'picots', name: 'Picots', weight: 25, intent: 'handicap', playerStatus: { status: 'defense', stacks: -2 } },
      { id: 'cru-aile', name: 'Cru-Ailes', weight: 35, intent: 'attaque', pokeType: 'vol', damage: 12 },
    ],
  },
  {
    id: 'noctali', name: 'Noctali', dex: 197, types: ['tenebres'], hp: [46, 50],
    moves: [
      { id: 'feinte', name: 'Feinte', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 11 },
      { id: 'regard-noir', name: 'Regard Noir', weight: 25, intent: 'handicap', playerStatus: { status: 'peur', stacks: 2 } },
      { id: 'voeu-noctali', name: 'Vœu', weight: 40, intent: 'defense', block: 15, heal: 6 },
    ],
  },
  {
    id: 'pyroli', name: 'Pyroli', dex: 136, types: ['feu'], hp: [42, 46],
    moves: [
      { id: 'boutefeu', name: 'Boutefeu', weight: 35, intent: 'attaque', pokeType: 'feu', damage: 15, recoil: 4 },
      { id: 'danse-flammes', name: 'Danse Flammes', weight: 35, intent: 'attaque', pokeType: 'feu', damage: 7, playerStatus: { status: 'ligote', stacks: 1 } },
      { id: 'reflet', name: 'Reflet', weight: 30, intent: 'defense', block: 13 },
    ],
  },
  {
    id: 'aquali', name: 'Aquali', dex: 134, types: ['eau'], hp: [48, 52],
    moves: [
      { id: 'hydrocanon', name: 'Hydrocanon', weight: 30, intent: 'attaque', pokeType: 'eau', damage: 16 },
      { id: 'anneau-hydro', name: 'Anneau Hydro', weight: 30, intent: 'boost', heal: 10, block: 8 },
      { id: 'onde-boreale', name: 'Onde Boréale', weight: 40, intent: 'attaque', pokeType: 'glace', damage: 11, playerStatus: { status: 'attaque', stacks: -1 } },
    ],
  },
  {
    id: 'voltali', name: 'Voltali', dex: 135, types: ['electrik'], hp: [40, 44],
    moves: [
      { id: 'tonnerre', name: 'Tonnerre', weight: 40, intent: 'attaque', pokeType: 'electrik', damage: 13, playerStatus: { status: 'paralysie', stacks: 1 } },
      { id: 'double-pied', name: 'Double Pied', weight: 35, intent: 'attaque', pokeType: 'combat', damage: 6, hits: 2 },
      { id: 'cage-eclair', name: 'Cage-Éclair', weight: 25, intent: 'handicap', playerStatus: { status: 'paralysie', stacks: 2 } },
    ],
  },
  // Dominants : les trois chiens légendaires de Johto
  {
    id: 'raikou', name: 'Raikou', dex: 243, types: ['electrik'], hp: [124, 130],
    moves: [
      { id: 'tonnerre', name: 'Tonnerre', weight: 30, intent: 'attaque', pokeType: 'electrik', damage: 18, playerStatus: { status: 'paralysie', stacks: 1 } },
      { id: 'crocs-eclair', name: 'Crocs Éclair', weight: 30, intent: 'attaque', pokeType: 'electrik', damage: 7, hits: 2, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'hurlement-raikou', name: 'Rugissement', weight: 20, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 12 },
      { id: 'machouille', name: 'Mâchouille', weight: 20, intent: 'attaque', pokeType: 'tenebres', damage: 16, playerStatus: { status: 'defense', stacks: -1 } },
    ],
  },
  {
    id: 'entei', name: 'Entei', dex: 244, types: ['feu'], hp: [132, 138],
    moves: [
      { id: 'lance-flammes', name: 'Lance-Flammes', weight: 30, intent: 'attaque', pokeType: 'feu', damage: 18, playerStatus: { status: 'brulure', stacks: 2 } },
      { id: 'ecrasement', name: 'Écrasement', weight: 25, intent: 'attaque', pokeType: 'normal', damage: 20, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'crocs-feu', name: 'Crocs Feu', weight: 25, intent: 'attaque', pokeType: 'feu', damage: 8, hits: 2, playerStatus: { status: 'brulure', stacks: 1 } },
      { id: 'zenith-entei', name: 'Zénith', weight: 20, intent: 'boost', meteo: 'zenith', block: 16 },
    ],
  },
  {
    id: 'suicune', name: 'Suicune', dex: 245, types: ['eau'], hp: [136, 142],
    moves: [
      { id: 'surf', name: 'Surf', weight: 30, intent: 'attaque', pokeType: 'eau', damage: 17 },
      { id: 'laser-glace', name: 'Laser Glace', weight: 25, intent: 'attaque', pokeType: 'glace', damage: 14, playerStatus: { status: 'gel', stacks: 1 } },
      { id: 'voile-miroir', name: 'Voile Miroir', weight: 25, intent: 'defense', block: 22, selfStatus: { status: 'defense', stacks: 1 } },
      { id: 'danse-pluie', name: 'Danse Pluie', weight: 20, intent: 'boost', meteo: 'pluie', heal: 12 },
    ],
  },
  // Gardien : Ho-Oh, qui renaît de ses cendres
  {
    id: 'ho-oh', name: 'Ho-Oh', dex: 250, types: ['feu', 'vol'], hp: [214, 214],
    moves: [
      { id: 'rapace', name: 'Rapace', weight: 25, intent: 'attaque', pokeType: 'vol', damage: 24, recoil: 8 },
      { id: 'deflagration', name: 'Déflagration', weight: 25, intent: 'attaque', pokeType: 'feu', damage: 20, playerStatus: { status: 'brulure', stacks: 2 } },
      { id: 'extrasenseur', name: 'Extrasenseur', weight: 20, intent: 'attaque', pokeType: 'psy', damage: 9, hits: 2, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'zenith-hooh', name: 'Zénith', weight: 15, intent: 'boost', meteo: 'zenith', block: 20, selfStatus: { status: 'attaque', stacks: 2 } },
    ],
  },
];

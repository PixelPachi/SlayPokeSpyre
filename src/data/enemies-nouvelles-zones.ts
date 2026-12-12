// Nouvelles zones : Ville Engloutie et Terres Sauvages (acte 2), Zone Zéro et Ultra-Brèche (acte 3),
// Monde Distorsion (acte secret qui remplace la Salle Originelle quand on a les Chaînes Rouges).
import type { EnemyDef } from '../core/model';

export const NEW_ZONE_ENEMIES: EnemyDef[] = [
  // ——— Ville Engloutie (Hoenn) : Pokémon Eau ———
  {
    id: 'loupio', name: 'Loupio', dex: 170, types: ['eau', 'electrik'], hp: [30, 34],
    moves: [
      { id: 'pistolet-a-o', name: 'Pistolet à O', weight: 35, intent: 'attaque', pokeType: 'eau', damage: 7 },
      { id: 'etincelle', name: 'Étincelle', weight: 35, intent: 'attaque', pokeType: 'electrik', damage: 6, playerStatus: { status: 'paralysie', stacks: 1 } },
      { id: 'onde-folie', name: 'Onde Folie', weight: 30, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 2 } },
    ],
  },
  {
    id: 'carvanha', name: 'Carvanha', dex: 318, types: ['eau', 'tenebres'], hp: [25, 28],
    moves: [
      { id: 'morsure', name: 'Morsure', weight: 40, intent: 'attaque', pokeType: 'tenebres', damage: 9 },
      { id: 'aqua-jet', name: 'Aqua-Jet', weight: 35, intent: 'attaque', pokeType: 'eau', damage: 4, hits: 2 },
      { id: 'grimace', name: 'Grimace', weight: 25, intent: 'handicap', playerStatus: { status: 'defense', stacks: -1 } },
    ],
  },
  {
    id: 'ecrapince', name: 'Écrapince', dex: 341, types: ['eau'], hp: [32, 36],
    moves: [
      { id: 'pince-masse', name: 'Pince-Masse', weight: 40, intent: 'attaque', pokeType: 'eau', damage: 9 },
      { id: 'repli', name: 'Repli', weight: 30, intent: 'defense', block: 11 },
      { id: 'danse-lames', name: 'Danse-Lames', weight: 30, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 } },
    ],
  },
  {
    id: 'coquiperl', name: 'Coquiperl', dex: 366, types: ['eau'], hp: [28, 31],
    moves: [
      { id: 'claquoir', name: 'Claquoir', weight: 35, intent: 'attaque', pokeType: 'eau', damage: 4, playerStatus: { status: 'ligote', stacks: 2 } },
      { id: 'repli', name: 'Repli', weight: 35, intent: 'defense', block: 12 },
      { id: 'pistolet-a-o', name: 'Pistolet à O', weight: 30, intent: 'attaque', pokeType: 'eau', damage: 7 },
    ],
  },
  {
    id: 'wailmer', name: 'Wailmer', dex: 320, types: ['eau'], hp: [46, 50],
    moves: [
      { id: 'roulade', name: 'Roulade', weight: 35, intent: 'attaque', pokeType: 'roche', damage: 5, escalate: 3 },
      { id: 'tourbillon', name: 'Tourbillon', weight: 35, intent: 'attaque', pokeType: 'eau', damage: 4, playerStatus: { status: 'ligote', stacks: 2 } },
      { id: 'repos', name: 'Repos', weight: 30, intent: 'defense', heal: 12 },
    ],
  },
  {
    id: 'lovdisc', name: 'Lovdisc', dex: 370, types: ['eau'], hp: [24, 27],
    moves: [
      { id: 'doux-baiser', name: 'Doux Baiser', weight: 35, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 2 } },
      { id: 'charme', name: 'Charme', weight: 30, intent: 'handicap', playerStatus: { status: 'attaque', stacks: -1 } },
      { id: 'aqua-jet', name: 'Aqua-Jet', weight: 35, intent: 'attaque', pokeType: 'eau', damage: 4, hits: 2 },
    ],
  },
  {
    id: 'obalie', name: 'Obalie', dex: 363, types: ['glace', 'eau'], hp: [32, 35],
    moves: [
      { id: 'poudreuse', name: 'Poudreuse', weight: 40, intent: 'attaque', pokeType: 'glace', damage: 7, playerStatus: { status: 'gel', stacks: 1 } },
      { id: 'boul-armure', name: "Boul'Armure", weight: 30, intent: 'defense', block: 12 },
      { id: 'roulade', name: 'Roulade', weight: 30, intent: 'attaque', pokeType: 'roche', damage: 4, escalate: 3 },
    ],
  },
  {
    id: 'relicanth', name: 'Relicanth', dex: 369, types: ['eau', 'roche'], hp: [42, 46],
    moves: [
      { id: 'eboulement', name: 'Éboulement', weight: 35, intent: 'attaque', pokeType: 'roche', damage: 9, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'plongee', name: 'Plongée', weight: 35, intent: 'attaque', pokeType: 'eau', damage: 11 },
      { id: 'armure', name: 'Armure', weight: 30, intent: 'defense', block: 14 },
    ],
  },
  {
    id: 'sharpedo', name: 'Sharpedo', dex: 319, types: ['eau', 'tenebres'], hp: [80, 84],
    moves: [
      { id: 'machouille', name: 'Mâchouille', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 15, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'cascade', name: 'Cascade', weight: 30, intent: 'attaque', pokeType: 'eau', damage: 12, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'hate', name: 'Hâte', weight: 15, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 10 },
      { id: 'aqua-jet', name: 'Aqua-Jet', weight: 20, intent: 'attaque', pokeType: 'eau', damage: 6, hits: 2 },
    ],
  },
  {
    id: 'serpang', name: 'Serpang', dex: 367, types: ['eau'], hp: [46, 50],
    moves: [
      { id: 'machouille', name: 'Mâchouille', weight: 40, intent: 'attaque', pokeType: 'tenebres', damage: 11 },
      { id: 'ligotage', name: 'Ligotage', weight: 30, intent: 'attaque', pokeType: 'normal', damage: 5, playerStatus: { status: 'ligote', stacks: 2 } },
      { id: 'hydroqueue', name: 'Hydroqueue', weight: 30, intent: 'attaque', pokeType: 'eau', damage: 13 },
    ],
  },
  {
    id: 'rosabyss', name: 'Rosabyss', dex: 368, types: ['eau'], hp: [44, 48],
    moves: [
      { id: 'psyko', name: 'Psyko', weight: 35, intent: 'attaque', pokeType: 'psy', damage: 10 },
      { id: 'anneau-hydro', name: 'Anneau Hydro', weight: 30, intent: 'defense', block: 10, heal: 8, ally: true },
      { id: 'surf', name: 'Surf', weight: 35, intent: 'attaque', pokeType: 'eau', damage: 11 },
    ],
  },
  {
    id: 'kyogre', name: 'Kyogre', dex: 382, types: ['eau'], hp: [170, 170],
    gimmick: { id: 'mer-primaire', name: 'Mer Primaire', text: 'Tant qu\'il est en vie, un Déluge recouvre le combat : attaques Eau ×1,5, attaques Feu sans effet.' },
    moves: [
      { id: 'onde-originelle', name: 'Onde Originelle', weight: 25, intent: 'attaque', pokeType: 'eau', damage: 17, signature: true, aoeCopie: true, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'hydrocanon', name: 'Hydrocanon', weight: 20, intent: 'attaque', pokeType: 'eau', damage: 15 },
      { id: 'laser-glace', name: 'Laser Glace', weight: 20, intent: 'attaque', pokeType: 'glace', damage: 11, playerStatus: { status: 'gel', stacks: 1 } },
      { id: 'anneau-hydro', name: 'Anneau Hydro', weight: 15, intent: 'defense', block: 18, heal: 12 },
      { id: 'tourbillon', name: 'Tourbillon', weight: 20, intent: 'attaque', pokeType: 'eau', damage: 7, playerStatus: { status: 'ligote', stacks: 3 } },
    ],
  },

  // ——— Terres Sauvages (Galar) : météo changeante, tanières Dynamax ———
  {
    id: 'moumouton', name: 'Moumouton', dex: 831, types: ['normal'], hp: [34, 38],
    moves: [
      { id: 'charge', name: 'Charge', weight: 40, intent: 'attaque', pokeType: 'normal', damage: 8 },
      { id: 'boul-armure', name: "Boul'Armure", weight: 30, intent: 'defense', block: 12 },
      { id: 'roulade', name: 'Roulade', weight: 30, intent: 'attaque', pokeType: 'roche', damage: 4, escalate: 3 },
    ],
  },
  {
    id: 'minisange', name: 'Minisange', dex: 821, types: ['vol'], hp: [25, 28],
    moves: [
      { id: 'picpic', name: 'Picpic', weight: 40, intent: 'attaque', pokeType: 'vol', damage: 4, hits: 2 },
      { id: 'groz-yeux', name: "Groz'Yeux", weight: 25, intent: 'handicap', playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'cru-aile', name: "Cru-Aile", weight: 35, intent: 'attaque', pokeType: 'vol', damage: 8 },
    ],
  },
  {
    id: 'voltoutou', name: 'Voltoutou', dex: 835, types: ['electrik'], hp: [27, 30],
    moves: [
      { id: 'etincelle', name: 'Étincelle', weight: 40, intent: 'attaque', pokeType: 'electrik', damage: 7, playerStatus: { status: 'paralysie', stacks: 1 } },
      { id: 'morsure', name: 'Morsure', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 8 },
      { id: 'rugissement', name: 'Rugissement', weight: 25, intent: 'handicap', playerStatus: { status: 'attaque', stacks: -1 } },
    ],
  },
  {
    id: 'rongourmand', name: 'Rongourmand', dex: 819, types: ['normal'], hp: [30, 33],
    moves: [
      { id: 'plaquage', name: 'Plaquage', weight: 40, intent: 'attaque', pokeType: 'normal', damage: 9 },
      { id: 'stockage', name: 'Stockage', weight: 30, intent: 'defense', block: 10, selfStatus: { status: 'defense', stacks: 1 } },
      { id: 'repos', name: 'Repos', weight: 30, intent: 'defense', heal: 10 },
    ],
  },
  {
    id: 'goupilou', name: 'Goupilou', dex: 827, types: ['tenebres'], hp: [26, 29],
    moves: [
      { id: 'vive-attaque', name: 'Vive-Attaque', weight: 35, intent: 'attaque', pokeType: 'normal', damage: 7 },
      { id: 'coup-bas', name: 'Coup Bas', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 10 },
      { id: 'mimi-queue', name: 'Mimi-Queue', weight: 30, intent: 'handicap', playerStatus: { status: 'defense', stacks: -1 } },
    ],
  },
  {
    id: 'khelocrok', name: 'Khélocrok', dex: 833, types: ['eau'], hp: [31, 34],
    moves: [
      { id: 'morsure', name: 'Morsure', weight: 40, intent: 'attaque', pokeType: 'tenebres', damage: 9 },
      { id: 'pistolet-a-o', name: 'Pistolet à O', weight: 35, intent: 'attaque', pokeType: 'eau', damage: 7 },
      { id: 'repli', name: 'Repli', weight: 25, intent: 'defense', block: 11 },
    ],
  },
  {
    id: 'charbi', name: 'Charbi', dex: 837, types: ['roche'], hp: [34, 37],
    moves: [
      { id: 'jet-pierres', name: 'Jet-Pierres', weight: 40, intent: 'attaque', pokeType: 'roche', damage: 8 },
      { id: 'feu-follet', name: 'Feu Follet', weight: 30, intent: 'handicap', playerStatus: { status: 'brulure', stacks: 2 } },
      { id: 'armure', name: 'Armure', weight: 30, intent: 'defense', block: 12 },
    ],
  },
  {
    id: 'tournicoton', name: 'Tournicoton', dex: 829, types: ['plante'], hp: [28, 31],
    moves: [
      { id: 'feuillage', name: 'Feuillage', weight: 40, intent: 'attaque', pokeType: 'plante', damage: 8 },
      { id: 'poudre-dodo', name: 'Poudre Dodo', weight: 25, intent: 'handicap', playerStatus: { status: 'sommeil', stacks: 1 } },
      { id: 'synthese', name: 'Synthèse', weight: 35, intent: 'defense', heal: 9, block: 6 },
    ],
  },
  // Tanières Dynamax : des Pokémon géants (dominants de la zone)
  {
    id: 'corvaillus-dynamax', name: 'Corvaillus Dynamax', dex: 823, types: ['vol', 'acier'], hp: [92, 96], look: 'dynamax',
    gimmick: { id: 'dynamax', name: 'Dynamax', text: 'Pokémon géant : il subit 30 % de dégâts en moins pendant ses 3 premiers tours, puis reprend sa taille normale.' },
    moves: [
      { id: 'aeromax', name: 'Aéromax', weight: 35, intent: 'attaque', pokeType: 'vol', damage: 14, selfStatus: { status: 'attaque', stacks: 1 } },
      { id: 'metallomax', name: 'Métallomax', weight: 30, intent: 'attaque', pokeType: 'acier', damage: 12, block: 10 },
      { id: 'gardomax', name: 'Gardomax', weight: 20, intent: 'defense', block: 24 },
      { id: 'bec-vrille', name: 'Bec Vrille', weight: 15, intent: 'attaque', pokeType: 'vol', damage: 5, hits: 3 },
    ],
  },
  {
    id: 'torgamord-dynamax', name: 'Torgamord Dynamax', dex: 834, types: ['eau', 'roche'], hp: [96, 100], look: 'dynamax',
    gimmick: { id: 'dynamax', name: 'Dynamax', text: 'Pokémon géant : il subit 30 % de dégâts en moins pendant ses 3 premiers tours, puis reprend sa taille normale.' },
    moves: [
      { id: 'hydromax', name: 'Hydromax', weight: 35, intent: 'attaque', pokeType: 'eau', damage: 15, meteo: 'pluie' },
      { id: 'lithomax', name: 'Lithomax', weight: 30, intent: 'attaque', pokeType: 'roche', damage: 13, meteo: 'tempete-sable' },
      { id: 'gardomax', name: 'Gardomax', weight: 20, intent: 'defense', block: 24 },
      { id: 'machouille', name: 'Mâchouille', weight: 15, intent: 'attaque', pokeType: 'tenebres', damage: 11, playerStatus: { status: 'defense', stacks: -1 } },
    ],
  },
  {
    id: 'monthracite-dynamax', name: 'Monthracite Dynamax', dex: 839, types: ['roche', 'feu'], hp: [98, 102], look: 'dynamax',
    gimmick: { id: 'dynamax', name: 'Dynamax', text: 'Pokémon géant : il subit 30 % de dégâts en moins pendant ses 3 premiers tours, puis reprend sa taille normale.' },
    moves: [
      { id: 'pyromax', name: 'Pyromax', weight: 35, intent: 'attaque', pokeType: 'feu', damage: 14, meteo: 'zenith', playerStatus: { status: 'brulure', stacks: 2 } },
      { id: 'lithomax', name: 'Lithomax', weight: 30, intent: 'attaque', pokeType: 'roche', damage: 13, meteo: 'tempete-sable' },
      { id: 'gardomax', name: 'Gardomax', weight: 20, intent: 'defense', block: 24 },
      { id: 'goudronnage', name: 'Goudronnage', weight: 15, intent: 'handicap', playerStatus: { status: 'paralysie', stacks: 2 } },
    ],
  },
  {
    id: 'zacian', name: 'Zacian', dex: 888, types: ['fee'], hp: [165, 165],
    gimmick: { id: 'lame-indomptable', name: 'Lame Indomptable', text: 'Commence le combat avec 3 Attaque.' },
    moves: [
      { id: 'gladius-maximus', name: 'Gladius Maximus', weight: 25, intent: 'attaque', pokeType: 'acier', damage: 20, signature: true, bonusAttaque: true },
      { id: 'pouvoir-lunaire', name: 'Pouvoir Lunaire', weight: 20, intent: 'attaque', pokeType: 'fee', damage: 13, playerStatus: { status: 'attaque', stacks: -1 } },
      { id: 'tranche', name: 'Tranche', weight: 20, intent: 'attaque', pokeType: 'normal', damage: 6, hits: 2 },
      { id: 'danse-lames', name: 'Danse-Lames', weight: 15, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 12 },
      { id: 'machouille', name: 'Mâchouille', weight: 20, intent: 'attaque', pokeType: 'tenebres', damage: 12, playerStatus: { status: 'defense', stacks: -1 } },
    ],
  },
  {
    id: 'zamazenta', name: 'Zamazenta', dex: 889, types: ['combat'], hp: [175, 175],
    gimmick: { id: 'bouclier-tenace', name: 'Bouclier Tenace', text: 'Commence le combat avec 20 Protection et 2 Défense.' },
    moves: [
      { id: 'aegis-maxima', name: 'Aegis Maxima', weight: 25, intent: 'attaque', pokeType: 'acier', damage: 16, block: 12, signature: true, bonusDefense: true },
      { id: 'close-combat', name: 'Close Combat', weight: 20, intent: 'attaque', pokeType: 'combat', damage: 18, selfStatus: { status: 'defense', stacks: -1 } },
      { id: 'machouille', name: 'Mâchouille', weight: 20, intent: 'attaque', pokeType: 'tenebres', damage: 12 },
      { id: 'mur-de-fer', name: 'Mur de Fer', weight: 20, intent: 'defense', block: 22, selfStatus: { status: 'defense', stacks: 1 } },
      { id: 'rugissement', name: 'Rugissement', weight: 15, intent: 'handicap', playerStatus: { status: 'attaque', stacks: -1 } },
    ],
  },

  // ——— Zone Zéro (Paldea) : Pokémon du cratère, Pokémon Paradoxe en dominants ———
  {
    id: 'germeclat', name: 'Germéclat', dex: 969, types: ['roche', 'poison'], hp: [44, 49],
    moves: [
      { id: 'pics-toxik', name: 'Pics Toxik', weight: 35, intent: 'handicap', playerStatus: { status: 'poison', stacks: 4 } },
      { id: 'pouvoir-antique', name: 'Pouvoir Antique', weight: 35, intent: 'attaque', pokeType: 'roche', damage: 11 },
      { id: 'abri', name: 'Abri', weight: 30, intent: 'defense', block: 16 },
    ],
  },
  {
    id: 'brutalibre', name: 'Brutalibré', dex: 701, types: ['combat', 'vol'], hp: [50, 54],
    moves: [
      { id: 'manchette', name: 'Manchette', weight: 40, intent: 'attaque', pokeType: 'combat', damage: 12 },
      { id: 'vol', name: 'Vol', weight: 35, intent: 'attaque', pokeType: 'vol', damage: 13 },
      { id: 'gonflette', name: 'Gonflette', weight: 25, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 8 },
    ],
  },
  {
    id: 'lougaroc', name: 'Lougaroc', dex: 745, types: ['roche'], hp: [52, 56],
    moves: [
      { id: 'lame-de-roc', name: 'Lame de Roc', weight: 35, intent: 'attaque', pokeType: 'roche', damage: 13 },
      { id: 'machouille', name: 'Mâchouille', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 11, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'hurlement', name: 'Hurlement', weight: 30, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 } },
    ],
  },
  {
    id: 'flambusard', name: 'Flambusard', dex: 663, types: ['feu', 'vol'], hp: [48, 52],
    moves: [
      { id: 'rapace', name: 'Rapace', weight: 35, intent: 'attaque', pokeType: 'vol', damage: 15, recoil: 4 },
      { id: 'boutefeu', name: 'Boutefeu', weight: 35, intent: 'attaque', pokeType: 'feu', damage: 10, playerStatus: { status: 'brulure', stacks: 2 } },
      { id: 'hate', name: 'Hâte', weight: 30, intent: 'boost', selfStatus: { status: 'attaque', stacks: 1 }, block: 10 },
    ],
  },
  {
    id: 'chevroum', name: 'Chevroum', dex: 673, types: ['plante'], hp: [56, 60],
    moves: [
      { id: 'lame-feuille', name: 'Lame-Feuille', weight: 40, intent: 'attaque', pokeType: 'plante', damage: 12 },
      { id: 'encornebois', name: 'Encornebois', weight: 30, intent: 'attaque', pokeType: 'plante', damage: 10, drain: true },
      { id: 'gonflette', name: 'Gonflette', weight: 30, intent: 'boost', selfStatus: { status: 'attaque', stacks: 1 }, block: 12 },
    ],
  },
  {
    id: 'tenefix', name: 'Ténéfix', dex: 302, types: ['tenebres', 'spectre'], hp: [44, 48],
    moves: [
      { id: 'griffe-ombre', name: 'Griffe Ombre', weight: 40, intent: 'attaque', pokeType: 'spectre', damage: 11 },
      { id: 'feu-follet', name: 'Feu Follet', weight: 30, intent: 'handicap', playerStatus: { status: 'brulure', stacks: 3 } },
      { id: 'onde-folie', name: 'Onde Folie', weight: 30, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 2 } },
    ],
  },
  {
    id: 'corboss', name: 'Corboss', dex: 430, types: ['tenebres', 'vol'], hp: [54, 58],
    moves: [
      { id: 'tranch-nuit', name: 'Tranche-Nuit', weight: 40, intent: 'attaque', pokeType: 'tenebres', damage: 13 },
      { id: 'machination', name: 'Machination', weight: 25, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 } },
      { id: 'vent-violent', name: 'Vent Violent', weight: 35, intent: 'attaque', pokeType: 'vol', damage: 12, playerStatus: { status: 'confusion', stacks: 1 } },
    ],
  },
  // Pokémon Paradoxe (dominants)
  {
    id: 'fort-ivoire', name: 'Fort-Ivoire', dex: 984, types: ['sol', 'combat'], hp: [122, 128],
    moves: [
      { id: 'tour-rapide', name: 'Tour Rapide', weight: 25, intent: 'attaque', pokeType: 'normal', damage: 8, selfStatus: { status: 'attaque', stacks: 1 } },
      { id: 'seisme', name: 'Séisme', weight: 30, intent: 'attaque', pokeType: 'sol', damage: 17 },
      { id: 'close-combat', name: 'Close Combat', weight: 25, intent: 'attaque', pokeType: 'combat', damage: 20, selfStatus: { status: 'defense', stacks: -1 } },
      { id: 'gonflette', name: 'Gonflette', weight: 20, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 16 },
    ],
  },
  {
    id: 'flotte-meche', name: 'Flotte-Mèche', dex: 987, types: ['spectre', 'fee'], hp: [106, 112],
    moves: [
      { id: 'ball-ombre', name: "Ball'Ombre", weight: 30, intent: 'attaque', pokeType: 'spectre', damage: 15, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'eclat-magique', name: 'Éclat Magique', weight: 30, intent: 'attaque', pokeType: 'fee', damage: 14 },
      { id: 'machination', name: 'Machination', weight: 20, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 12 },
      { id: 'cauchemar', name: 'Cauchemar', weight: 20, intent: 'handicap', playerStatus: { status: 'peur', stacks: 2 } },
    ],
  },
  {
    id: 'hotte-de-fer', name: 'Hotte-de-Fer', dex: 991, types: ['glace', 'eau'], hp: [112, 118],
    moves: [
      { id: 'lyophilisation', name: 'Lyophilisation', weight: 30, intent: 'attaque', pokeType: 'glace', damage: 15, playerStatus: { status: 'gel', stacks: 1 } },
      { id: 'hydroblast', name: 'Hydroblast', weight: 30, intent: 'attaque', pokeType: 'eau', damage: 16 },
      { id: 'blizzard', name: 'Blizzard', weight: 20, intent: 'attaque', pokeType: 'glace', damage: 8, hits: 2, meteo: 'neige', playerStatus: { status: 'gel', stacks: 1 } },
      { id: 'cadeau', name: 'Cadeau', weight: 20, intent: 'defense', block: 20, heal: 10 },
    ],
  },
  {
    id: 'tetes-de-fer', name: 'Têtes-de-Fer', dex: 993, types: ['tenebres', 'vol'], hp: [116, 122],
    moves: [
      { id: 'vibrobscur', name: 'Vibrobscur', weight: 30, intent: 'attaque', pokeType: 'tenebres', damage: 15, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'lame-d-air', name: "Lame d'Air", weight: 30, intent: 'attaque', pokeType: 'vol', damage: 7, hits: 2 },
      { id: 'draco-pulse', name: 'Dracochoc', weight: 20, intent: 'attaque', pokeType: 'dragon', damage: 16 },
      { id: 'demi-tour', name: 'Demi-Tour', weight: 20, intent: 'defense', block: 22 },
    ],
  },
  {
    id: 'rugit-lune', name: 'Rugit-Lune', dex: 1005, types: ['dragon', 'tenebres'], hp: [124, 130],
    moves: [
      { id: 'tranche-nuit', name: 'Tranche-Nuit', weight: 30, intent: 'attaque', pokeType: 'tenebres', damage: 15 },
      { id: 'draco-queue', name: 'Draco-Queue', weight: 25, intent: 'attaque', pokeType: 'dragon', damage: 14 },
      { id: 'danse-draco', name: 'Danse Draco', weight: 25, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 12 },
      { id: 'rapace', name: 'Rapace', weight: 20, intent: 'attaque', pokeType: 'vol', damage: 21, recoil: 6 },
    ],
  },
  {
    id: 'garde-de-fer', name: 'Garde-de-Fer', dex: 1006, types: ['fee', 'combat'], hp: [114, 120],
    moves: [
      { id: 'pouvoir-lunaire', name: 'Pouvoir Lunaire', weight: 30, intent: 'attaque', pokeType: 'fee', damage: 15 },
      { id: 'close-combat', name: 'Close Combat', weight: 25, intent: 'attaque', pokeType: 'combat', damage: 19, selfStatus: { status: 'defense', stacks: -1 } },
      { id: 'lame-psychique', name: 'Lame Psychique', weight: 25, intent: 'attaque', pokeType: 'psy', damage: 7, hits: 2 },
      { id: 'danse-lames', name: 'Danse-Lames', weight: 20, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 12 },
    ],
  },
  {
    id: 'koraidon', name: 'Koraidon', dex: 1007, types: ['combat', 'dragon'], hp: [226, 226],
    gimmick: { id: 'orichalque', name: 'Pulsation Orichalque', text: 'Tant qu\'il est en vie, un Zénith brûle en permanence. Il gagne 1 Attaque chaque fois que le Zénith revient.' },
    moves: [
      { id: 'nitro-crash', name: 'Nitro Crash', weight: 25, intent: 'attaque', pokeType: 'combat', damage: 24, signature: true, meteo: 'zenith' },
      { id: 'lance-flammes', name: 'Lance-Flammes', weight: 20, intent: 'attaque', pokeType: 'feu', damage: 14, playerStatus: { status: 'brulure', stacks: 3 } },
      { id: 'colere', name: 'Colère', weight: 20, intent: 'attaque', pokeType: 'dragon', damage: 8, hits: 3 },
      { id: 'contre', name: 'Contre', weight: 15, intent: 'defense', block: 26 },
      { id: 'grincement', name: 'Grincement', weight: 20, intent: 'handicap', playerStatus: { status: 'defense', stacks: -2 } },
    ],
  },
  {
    id: 'miraidon', name: 'Miraidon', dex: 1008, types: ['electrik', 'dragon'], hp: [218, 218],
    gimmick: { id: 'moteur-hadron', name: 'Moteur à Hadrons', text: 'Tant qu\'il est en vie, un Champ Électrifié recouvre le combat. Il gagne 1 Attaque chaque fois que le champ revient.' },
    moves: [
      { id: 'electroderive', name: 'Électrodérive', weight: 25, intent: 'attaque', pokeType: 'electrik', damage: 22, signature: true, playerStatus: { status: 'paralysie', stacks: 2 } },
      { id: 'draco-meteore', name: 'Draco-Météore', weight: 20, intent: 'attaque', pokeType: 'dragon', damage: 26, selfStatus: { status: 'attaque', stacks: -2 } },
      { id: 'tonnerre', name: 'Tonnerre', weight: 20, intent: 'attaque', pokeType: 'electrik', damage: 14 },
      { id: 'voile-miroir', name: 'Voile Miroir', weight: 15, intent: 'defense', block: 26 },
      { id: 'bruit-metal', name: 'Strido-Son', weight: 20, intent: 'handicap', playerStatus: { status: 'defense', stacks: -2 } },
    ],
  },

  // ——— Ultra-Brèche (Alola) : Ultra-Chimères en dominants, Necrozma au bout ———
  {
    id: 'bombydou', name: 'Bombydou', dex: 742, types: ['insecte', 'fee'], hp: [40, 44],
    moves: [
      { id: 'vent-feerique', name: 'Vent Féérique', weight: 40, intent: 'attaque', pokeType: 'fee', damage: 10 },
      { id: 'poudre-dodo', name: 'Poudre Dodo', weight: 25, intent: 'handicap', playerStatus: { status: 'sommeil', stacks: 1 } },
      { id: 'papillodanse', name: 'Papillodanse', weight: 35, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 8 },
    ],
  },
  {
    id: 'boumata', name: 'Boumata', dex: 776, types: ['feu', 'dragon'], hp: [56, 60],
    moves: [
      { id: 'lance-flammes', name: 'Lance-Flammes', weight: 35, intent: 'attaque', pokeType: 'feu', damage: 12, playerStatus: { status: 'brulure', stacks: 2 } },
      { id: 'carapace', name: 'Armure', weight: 30, intent: 'defense', block: 18 },
      { id: 'draco-queue', name: 'Draco-Queue', weight: 35, intent: 'attaque', pokeType: 'dragon', damage: 12 },
    ],
  },
  {
    id: 'mimiqui', name: 'Mimiqui', dex: 778, types: ['spectre', 'fee'], hp: [46, 50],
    gimmick: { id: 'deguisement', name: 'Déguisement', text: 'Le premier coup qu\'il reçoit ne lui fait aucun dégât (le déguisement se brise).' },
    moves: [
      { id: 'griffe-ombre', name: 'Griffe Ombre', weight: 40, intent: 'attaque', pokeType: 'spectre', damage: 12 },
      { id: 'eclat-magique', name: 'Éclat Magique', weight: 35, intent: 'attaque', pokeType: 'fee', damage: 11 },
      { id: 'danse-lames', name: 'Danse-Lames', weight: 25, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 } },
    ],
  },
  {
    id: 'dodoala', name: 'Dodoala', dex: 775, types: ['normal'], hp: [58, 62], actsAsleep: true,
    moves: [
      { id: 'roulade', name: 'Roulade', weight: 40, intent: 'attaque', pokeType: 'roche', damage: 6, escalate: 4 },
      { id: 'coup-d-boule', name: "Coup d'Boule", weight: 35, intent: 'attaque', pokeType: 'normal', damage: 13, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'ronflement', name: 'Ronflement', weight: 25, intent: 'defense', block: 14, heal: 6 },
    ],
  },
  {
    id: 'ecaid', name: 'Écaïd', dex: 783, types: ['dragon', 'combat'], hp: [52, 56],
    moves: [
      { id: 'draco-griffe', name: 'Draco-Griffe', weight: 40, intent: 'attaque', pokeType: 'dragon', damage: 12 },
      { id: 'casse-brique', name: 'Casse-Brique', weight: 30, intent: 'attaque', pokeType: 'combat', damage: 11, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'mur-fer', name: 'Mur de Fer', weight: 30, intent: 'defense', block: 16, selfStatus: { status: 'defense', stacks: 1 } },
    ],
  },
  {
    id: 'rocabot', name: 'Rocabot', dex: 744, types: ['roche'], hp: [40, 44],
    moves: [
      { id: 'jet-pierres', name: 'Jet-Pierres', weight: 40, intent: 'attaque', pokeType: 'roche', damage: 10 },
      { id: 'morsure', name: 'Morsure', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 9, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'hurlement', name: 'Hurlement', weight: 25, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 } },
    ],
  },
  // Ultra-Chimères (dominants)
  {
    id: 'zeroid', name: 'Zéroïd', dex: 793, types: ['roche', 'poison'], hp: [118, 124],
    moves: [
      { id: 'bombe-beurk', name: 'Bombe Beurk', weight: 30, intent: 'attaque', pokeType: 'poison', damage: 13, playerStatus: { status: 'poison', stacks: 3 } },
      { id: 'joyau-de-force', name: 'Rayon Gemme', weight: 30, intent: 'attaque', pokeType: 'roche', damage: 16 },
      { id: 'onde-folie', name: 'Onde Folie', weight: 20, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 3 } },
      { id: 'piege-de-venin', name: 'Toxik', weight: 20, intent: 'handicap', playerStatus: { status: 'poison', stacks: 6 } },
    ],
  },
  {
    id: 'mouscoto', name: 'Mouscoto', dex: 794, types: ['insecte', 'combat'], hp: [128, 134],
    moves: [
      { id: 'marto-poing', name: 'Marto-Poing', weight: 30, intent: 'attaque', pokeType: 'combat', damage: 20, selfStatus: { status: 'attaque', stacks: -1 } },
      { id: 'piqure', name: 'Piqûre', weight: 25, intent: 'attaque', pokeType: 'insecte', damage: 13, drain: true },
      { id: 'gonflette', name: 'Gonflette', weight: 25, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 16 },
      { id: 'mitra-poing', name: 'Mitra-Poing', weight: 20, intent: 'attaque', pokeType: 'combat', damage: 4, hits: 4 },
    ],
  },
  {
    id: 'cablifere', name: 'Câblifère', dex: 796, types: ['electrik'], hp: [110, 116],
    moves: [
      { id: 'tonnerre', name: 'Tonnerre', weight: 30, intent: 'attaque', pokeType: 'electrik', damage: 15, playerStatus: { status: 'paralysie', stacks: 1 } },
      { id: 'electrocanon', name: 'Électrocanon', weight: 25, intent: 'attaque', pokeType: 'electrik', damage: 11, playerStatus: { status: 'paralysie', stacks: 3 } },
      { id: 'eclair-fou', name: 'Éclair Fou', weight: 25, intent: 'attaque', pokeType: 'electrik', damage: 6, hits: 3 },
      { id: 'champ-electrifie', name: 'Champ Électrifié', weight: 20, intent: 'boost', meteo: 'champ-electrifie', selfStatus: { status: 'attaque', stacks: 1 }, block: 12 },
    ],
  },
  {
    id: 'katagami', name: 'Katagami', dex: 798, types: ['plante', 'acier'], hp: [104, 110],
    moves: [
      { id: 'lame-feuille', name: 'Lame-Feuille', weight: 30, intent: 'attaque', pokeType: 'plante', damage: 17 },
      { id: 'lame-sainte', name: 'Lame Sainte', weight: 25, intent: 'attaque', pokeType: 'combat', damage: 15, pierce: true },
      { id: 'tranche-nuit', name: 'Tranche-Nuit', weight: 25, intent: 'attaque', pokeType: 'tenebres', damage: 14 },
      { id: 'danse-lames', name: 'Danse-Lames', weight: 20, intent: 'boost', selfStatus: { status: 'attaque', stacks: 3 } },
    ],
  },
  {
    id: 'engloutyran', name: 'Engloutyran', dex: 799, types: ['tenebres', 'dragon'], hp: [148, 154],
    moves: [
      { id: 'machouille', name: 'Mâchouille', weight: 30, intent: 'attaque', pokeType: 'tenebres', damage: 15, drain: true },
      { id: 'draco-queue', name: 'Draco-Queue', weight: 25, intent: 'attaque', pokeType: 'dragon', damage: 14, discard: 1 },
      { id: 'avale', name: 'Avale', weight: 20, intent: 'defense', heal: 20, block: 10 },
      { id: 'boost-tete', name: 'Écrasement', weight: 25, intent: 'attaque', pokeType: 'normal', damage: 17 },
    ],
  },
  // Necrozma : deux versions selon la règle tirée pour la zone (Crinière du Couchant ou Ailes de l'Aurore)
  {
    id: 'necrozma-couchant', name: 'Necrozma', dex: 800, types: ['psy'], hp: [230, 230],
    gimmick: { id: 'prisme-armure', name: 'Prisme Armure', text: 'Il subit 25 % de dégâts en moins. À la moitié de ses PV, il absorbe la lumière de Solgaleo et devient Necrozma Crinière du Couchant.' },
    moves: [
      { id: 'photo-geyser', name: 'Photo-Geyser', weight: 0, intent: 'attaque', pokeType: 'psy', damage: 18, signature: true },
      { id: 'laser-prisme', name: 'Laser Prisme', weight: 0, intent: 'attaque', pokeType: 'psy', damage: 26, selfStatus: { status: 'attaque', stacks: -2 } },
      { id: 'lame-ombre', name: 'Griffe Ombre', weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 13 },
      { id: 'mur-lumiere', name: 'Mur Lumière', weight: 0, intent: 'defense', block: 26 },
      { id: 'reflet-prisme', name: 'Gravité', weight: 0, intent: 'handicap', playerStatus: { status: 'paralysie', stacks: 2 } },
      { id: 'choc-meteore', name: 'Choc Météore', weight: 0, intent: 'attaque', pokeType: 'acier', damage: 24, signature: true },
      { id: 'seisme', name: 'Séisme', weight: 0, intent: 'attaque', pokeType: 'sol', damage: 17 },
      { id: 'tete-de-fer', name: 'Tête de Fer', weight: 0, intent: 'attaque', pokeType: 'acier', damage: 15, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'danse-lames', name: 'Danse-Lames', weight: 0, intent: 'boost', selfStatus: { status: 'attaque', stacks: 3 }, block: 20 },
    ],
    pattern: ['photo-geyser', 'mur-lumiere', 'lame-ombre', 'reflet-prisme', 'laser-prisme', 'photo-geyser'],
    phase2: {
      below: 0.5, name: 'Necrozma absorbe la lumière : Crinière du Couchant !', block: 25,
      pattern: ['danse-lames', 'choc-meteore', 'tete-de-fer', 'seisme', 'choc-meteore', 'photo-geyser'],
      transform: { name: 'Necrozma Crinière du Couchant', sprite: '10155', types: ['psy', 'acier'],
        gimmick: { id: 'criniere-couchant', name: 'Crinière du Couchant', text: 'Chacune de ses attaques te fait perdre 3 Défense.' } },
    },
  },
  {
    id: 'necrozma-aurore', name: 'Necrozma', dex: 800, types: ['psy'], hp: [230, 230],
    gimmick: { id: 'prisme-armure', name: 'Prisme Armure', text: 'Il subit 25 % de dégâts en moins. À la moitié de ses PV, il absorbe la lumière de Lunala et devient Necrozma Ailes de l\'Aurore.' },
    moves: [
      { id: 'photo-geyser', name: 'Photo-Geyser', weight: 0, intent: 'attaque', pokeType: 'psy', damage: 18, signature: true },
      { id: 'laser-prisme', name: 'Laser Prisme', weight: 0, intent: 'attaque', pokeType: 'psy', damage: 26, selfStatus: { status: 'attaque', stacks: -2 } },
      { id: 'lame-ombre', name: 'Griffe Ombre', weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 13 },
      { id: 'mur-lumiere', name: 'Mur Lumière', weight: 0, intent: 'defense', block: 26 },
      { id: 'reflet-prisme', name: 'Gravité', weight: 0, intent: 'handicap', playerStatus: { status: 'paralysie', stacks: 2 } },
      { id: 'rayon-spectral', name: 'Rayon Spectral', weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 20, drain: true, signature: true },
      { id: 'ball-ombre', name: "Ball'Ombre", weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 14, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'lumi-eclat', name: 'Lumi-Éclat', weight: 0, intent: 'attaque', pokeType: 'psy', damage: 15, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'lune-voile', name: 'Rayon Lune', weight: 0, intent: 'defense', block: 22, heal: 12 },
    ],
    pattern: ['photo-geyser', 'mur-lumiere', 'lame-ombre', 'reflet-prisme', 'laser-prisme', 'photo-geyser'],
    phase2: {
      below: 0.5, name: 'Necrozma absorbe la lumière : Ailes de l\'Aurore !', block: 25,
      pattern: ['rayon-spectral', 'ball-ombre', 'lune-voile', 'lumi-eclat', 'rayon-spectral', 'photo-geyser'],
      transform: { name: 'Necrozma Ailes de l\'Aurore', sprite: '10156', types: ['psy', 'spectre'],
        gimmick: { id: 'ailes-aurore', name: 'Ailes de l\'Aurore', text: 'Il récupère 8 PV au début de chacun de ses tours.' } },
    },
  },

  // ——— Monde Distorsion (acte secret) ———
  {
    id: 'magireve', name: 'Magirêve', dex: 429, types: ['spectre'], hp: [118, 124],
    moves: [
      { id: 'ball-ombre', name: "Ball'Ombre", weight: 35, intent: 'attaque', pokeType: 'spectre', damage: 17, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'vent-mauvais', name: 'Vent Mauvais', weight: 25, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 }, block: 16 },
      { id: 'cauchemar', name: 'Cauchemar', weight: 20, intent: 'handicap', playerStatus: { status: 'peur', stacks: 2 } },
      { id: 'eclat-magique', name: 'Éclat Magique', weight: 20, intent: 'attaque', pokeType: 'fee', damage: 15 },
    ],
  },
  {
    id: 'grodrive', name: 'Grodrive', dex: 426, types: ['spectre', 'vol'], hp: [132, 138],
    moves: [
      { id: 'ball-ombre', name: "Ball'Ombre", weight: 35, intent: 'attaque', pokeType: 'spectre', damage: 16 },
      { id: 'vent-violent', name: 'Vent Violent', weight: 30, intent: 'attaque', pokeType: 'vol', damage: 15, playerStatus: { status: 'confusion', stacks: 2 } },
      { id: 'stockage', name: 'Stockage', weight: 20, intent: 'defense', block: 22, selfStatus: { status: 'defense', stacks: 1 } },
      { id: 'destruction', name: 'Explonuit', weight: 15, intent: 'attaque', pokeType: 'tenebres', damage: 22 },
    ],
  },
  {
    id: 'darkrai', name: 'Darkrai', dex: 491, types: ['tenebres'], hp: [205, 215],
    moves: [
      { id: 'trou-noir', name: 'Trou Noir', weight: 25, intent: 'handicap', playerStatus: { status: 'sommeil', stacks: 1 }, signature: true },
      { id: 'vibrobscur', name: 'Vibrobscur', weight: 30, intent: 'attaque', pokeType: 'tenebres', damage: 20, playerStatus: { status: 'peur', stacks: 1 } },
      { id: 'machination', name: 'Machination', weight: 20, intent: 'boost', selfStatus: { status: 'attaque', stacks: 3 }, block: 20 },
      { id: 'devoreve', name: 'Dévorêve', weight: 25, intent: 'attaque', pokeType: 'psy', damage: 18, drain: true },
    ],
  },
  {
    id: 'cresselia', name: 'Cresselia', dex: 488, types: ['psy'], hp: [225, 235],
    moves: [
      { id: 'danse-lune', name: 'Danse Lune', weight: 20, intent: 'defense', heal: 30, block: 20, signature: true },
      { id: 'psyko', name: 'Psyko', weight: 35, intent: 'attaque', pokeType: 'psy', damage: 18 },
      { id: 'onde-folie', name: 'Onde Folie', weight: 20, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 3 } },
      { id: 'lame-lune', name: 'Pouvoir Lunaire', weight: 25, intent: 'attaque', pokeType: 'fee', damage: 17, playerStatus: { status: 'attaque', stacks: -1 } },
    ],
  },
  {
    id: 'giratina-originel', name: 'Giratina Originel', dex: 487, sprite: '10007', types: ['spectre', 'dragon'], hp: [540, 540],
    gimmick: { id: 'revenant', name: 'Maître du Monde Distorsion', text: 'Avec Disparition, il s\'enfonce dans le Monde Distorsion : il devient intouchable jusqu\'à son tour suivant, puis frappe avec Revenant, qui traverse ta Protection.' },
    moves: [
      { id: 'disparition', name: 'Disparition', weight: 0, intent: 'boost' },
      { id: 'revenant', name: 'Revenant', weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 30, pierce: true, signature: true },
      { id: 'draco-choc', name: 'Draco-Choc', weight: 0, intent: 'attaque', pokeType: 'dragon', damage: 20 },
      { id: 'ball-ombre', name: "Ball'Ombre", weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 16, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'aurasphere', name: 'Aurasphère', weight: 0, intent: 'attaque', pokeType: 'combat', damage: 15 },
      { id: 'hurlement', name: 'Rugissement Distordu', weight: 0, intent: 'handicap', playerStatus: { status: 'peur', stacks: 2 }, selfStatus: { status: 'attaque', stacks: 1 } },
      { id: 'griffe-ombre', name: 'Griffe Ombre', weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 7, hits: 3 },
    ],
    pattern: ['hurlement', 'draco-choc', 'disparition', 'revenant', 'ball-ombre', 'aurasphere', 'disparition', 'revenant', 'griffe-ombre', 'draco-choc'],
    phase2: {
      below: 0.5, name: 'Le Monde Distorsion se déchire !', block: 30, selfStatus: { status: 'attaque', stacks: 2 },
      pattern: ['disparition', 'revenant', 'draco-choc', 'disparition', 'revenant', 'ball-ombre', 'griffe-ombre'],
    },
  },
];

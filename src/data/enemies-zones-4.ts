// Parc Safari (Kanto, acte 1), Bosquet Tagué (Paldea, acte 1), Plaine Obsidienne (Hisui, acte 2)
// et Grotte Termi (Kalos, acte 3). Les capacités reprennent surtout des noms déjà illustrés.
import type { EnemyDef, EnemyMove, StatusId } from '../core/model';
import type { PokeType } from '../core/types';

const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const atk = (name: string, pokeType: PokeType, damage: number, extra: Partial<EnemyMove> = {}, weight = 35): EnemyMove =>
  ({ id: slug(name), name, weight, intent: 'attaque', pokeType, damage, ...extra });
const hand = (name: string, status: StatusId, stacks: number, weight = 25): EnemyMove =>
  ({ id: slug(name), name, weight, intent: 'handicap', playerStatus: { status, stacks } });
const def = (name: string, block: number, extra: Partial<EnemyMove> = {}, weight = 25): EnemyMove =>
  ({ id: slug(name), name, weight, intent: 'defense', block, ...extra });
const boost = (name: string, extra: Partial<EnemyMove>, weight = 20): EnemyMove =>
  ({ id: slug(name), name, weight, intent: 'boost', ...extra });
const mon = (id: string, name: string, dex: number, types: PokeType[], hp: [number, number], moves: EnemyMove[], more: Partial<EnemyDef> = {}): EnemyDef =>
  ({ id, name, dex, types, hp, moves, ...more });
const ps = (status: StatusId, stacks: number) => ({ playerStatus: { status, stacks } });
const ss = (status: StatusId, stacks: number) => ({ selfStatus: { status, stacks } });

export const ZONES4_ENEMIES: EnemyDef[] = [
  // ——— Parc Safari (Kanto, acte 1) ———
  mon('noeunoeuf', 'Noeunoeuf', 102, ['plante', 'psy'], [15, 19], [atk('Choc Mental', 'psy', 6), atk('Balle Graine', 'plante', 3, { hits: 2 }), hand('Hypnose', 'sommeil', 1, 20)]),
  mon('doduo', 'Doduo', 84, ['normal', 'vol'], [14, 18], [atk('Picpic', 'vol', 3, { hits: 2 }), atk('Furie', 'normal', 2, { hits: 3 }), boost('Hâte', ss('attaque', 1))]),
  mon('leveinard', 'Leveinard', 113, ['normal'], [26, 30], [atk('Écras’Face', 'normal', 5), def('Voeu-Soin', 6, { heal: 6 }), hand('Doux Baiser', 'confusion', 2)]),
  mon('ptitard-safari', 'Ptitard', 60, ['eau'], [13, 17], [atk('Pistolet à O', 'eau', 6), atk('Écume', 'eau', 4, ps('defense', -1)), hand('Hypnose', 'sommeil', 1, 15)]),
  mon('saquedeneu', 'Saquedeneu', 114, ['plante'], [16, 20], [atk('Fouet Lianes', 'plante', 6), hand('Ligotage', 'ligote', 2), boost('Croissance', ss('attaque', 1), 25)]),
  mon('paras-safari', 'Paras', 46, ['insecte', 'plante'], [15, 19], [atk('Tranche', 'normal', 6), hand('Para-Spore', 'paralysie', 1, 15), atk('Méga-Sangsue', 'plante', 4, { drain: true })]),
  // Dominants
  mon('insecateur', 'Insécateur', 123, ['insecte', 'vol'], [44, 48], [atk('Tranche', 'normal', 10), atk('Furie', 'insecte', 4, { hits: 3 }), boost('Danse Lames', ss('attaque', 3), 25), atk('Vive-Attaque', 'normal', 5, {}, 15)]),
  mon('scarabrute', 'Scarabrute', 127, ['insecte'], [46, 50], [atk('Écrasement', 'normal', 11), atk('Étreinte', 'normal', 6, ps('ligote', 2)), def('Armure', 12, ss('defense', 1)), boost('Danse Lames', ss('attaque', 2), 20)]),
  // Gardien
  mon('tauros', 'Tauros', 128, ['normal'], [84, 84], [
    atk('Bélier', 'normal', 13, { recoil: 3 } as Partial<EnemyMove>, 25), atk('Koud’Korne', 'normal', 8), atk('Coup d’Boule', 'normal', 9, ps('peur', 1), 20), boost('Grondement', { ...ss('attaque', 1), block: 10 }, 20),
    { id: 'ruee-du-troupeau', name: 'Ruée du Troupeau', weight: 25, intent: 'attaque', pokeType: 'normal', damage: 4, hits: 4, signature: true },
  ], { gimmick: { id: 'troupeau', name: 'Troupeau en Furie', text: 'À la fin de chacun de ses tours, il gagne 1 Attaque (6 au plus).' } }),

  // ——— Bosquet Tagué (Paldea, acte 1) ———
  mon('tissenboule', 'Tissenboule', 917, ['insecte'], [14, 18], [atk('Piqûre', 'insecte', 5), hand('Sécrétion', 'ligote', 1), def('Toile', 8)]),
  mon('terracool', 'Terracool', 948, ['sol', 'plante'], [15, 19], [atk('Coud’Boue', 'sol', 6), atk('Méga-Sangsue', 'plante', 4, { drain: true }), hand('Poudre Dodo', 'sommeil', 1, 15)]),
  mon('charbambin', 'Charbambin', 935, ['feu'], [15, 19], [atk('Flammèche', 'feu', 5, ps('brulure', 1)), atk('Charge', 'normal', 6), boost('Feu Follet', ps('brulure', 2), 20)]),
  mon('olivini', 'Olivini', 928, ['plante', 'normal'], [13, 17], [atk('Balle Graine', 'plante', 3, { hits: 2 }), atk('Charge', 'normal', 5), boost('Croissance', ss('attaque', 1), 25)]),
  mon('mimantis', 'Mimantis', 753, ['plante'], [14, 18], [atk('Tranch’Herbe', 'plante', 6), atk('Lame-Feuille', 'plante', 8, {}, 20), boost('Synthèse', { heal: 5 }, 20)]),
  mon('gribouraigne', 'Gribouraigne', 944, ['poison', 'normal'], [14, 18], [atk('Griffe', 'normal', 5), atk('Dard-Venin', 'poison', 4, ps('poison', 2)), hand('Grimace', 'defense', -1)]),
  mon('ampibidou', 'Ampibidou', 939, ['electrik'], [16, 20], [atk('Étincelle', 'electrik', 5, ps('paralysie', 1)), atk('Pistolet à O', 'eau', 5), def('Chargeur', 8, ss('attaque', 1))]),
  mon('rongrigou', 'Rongrigou', 820, ['normal'], [20, 24], [atk('Écrasement', 'normal', 7), atk('Morsure', 'tenebres', 6), def('Stockage', 8, { heal: 4 })]),
  // Dominants
  mon('filentrappe', 'Filentrappe', 918, ['insecte'], [44, 48], [atk('Piqûre', 'insecte', 9), hand('Toile', 'ligote', 2), def('Barrière', 14, ss('defense', 1)), atk('Coup Bas', 'tenebres', 5, { hits: 2 }, 20)]),
  mon('terracruel', 'Terracruel', 949, ['sol', 'plante'], [46, 50], [atk('Tourbi-Sable', 'sol', 10, ps('confusion', 1)), atk('Méga-Sangsue', 'plante', 8, { drain: true }), boost('Danse Fleurs', ss('attaque', 2), 25), hand('Vampigraine', 'vampigraine', 3, 20)]),
  // Gardien
  mon('tag-tag', 'Tag-Tag', 945, ['poison', 'normal'], [82, 82], [
    atk('Direct Toxik', 'poison', 9, ps('poison', 3), 30), atk('Plaie-Croix', 'insecte', 5, { hits: 2 }), atk('Coup Bas', 'tenebres', 10, {}, 20), boost('Machination', ss('attaque', 2), 15),
    { id: 'decalquage', name: 'Décalquage', weight: 25, intent: 'handicap', pokeType: 'poison', block: 10, playerStatus: { status: 'paralysie', stacks: 1 }, signature: true },
  ], { gimmick: { id: 'decalquage', name: 'Décalquage', text: 'À la fin de chacun de ses tours, il recopie ton Attaque et ta Défense si elles sont plus hautes que les siennes.' } }),

  // ——— Plaine Obsidienne (Hisui, acte 2) ———
  mon('etourvol', 'Étourvol', 397, ['normal', 'vol'], [28, 32], [atk('Aéropique', 'vol', 9), atk('Vive-Attaque', 'normal', 4, { hits: 2 }), hand('Intimidation', 'attaque', -1)]),
  mon('voltorbe-hisui', 'Voltorbe d’Hisui', 10231, ['electrik', 'plante'], [26, 30], [atk('Étincelle', 'electrik', 7, ps('paralysie', 1)), atk('Balle Graine', 'plante', 3, { hits: 3 }), def('Écran Lumière', 12)]),
  mon('qwilfish-hisui', 'Qwilfish d’Hisui', 10234, ['tenebres', 'poison'], [30, 34], [atk('Dard-Venin', 'poison', 6, ps('poison', 3)), atk('Picots', 'tenebres', 8), def('Boul’Armure', 12)]),
  mon('farfuret-hisui', 'Farfuret d’Hisui', 10235, ['combat', 'poison'], [28, 32], [atk('Casse-Brique', 'combat', 10), atk('Direct Toxik', 'poison', 6, ps('poison', 2)), boost('Aiguisage', ss('attaque', 2))]),
  mon('cerfrousse', 'Cerfrousse', 234, ['normal'], [32, 36], [atk('Coup d’Boule', 'normal', 9, ps('peur', 1)), hand('Hypnose', 'sommeil', 1, 20), atk('Écrasement', 'normal', 10)]),
  mon('mustebouee', 'Mustébouée', 418, ['eau'], [27, 31], [atk('Aqua-Jet', 'eau', 4, { hits: 2 }), atk('Pistolet à O', 'eau', 9), boost('Hâte', ss('attaque', 2))]),
  mon('melokrik', 'Mélokrik', 402, ['insecte'], [30, 34], [atk('Plaie-Croix', 'insecte', 10), hand('Strido-Son', 'defense', -1), boost('Danse Lames', ss('attaque', 2))]),
  mon('colimucus-hisui', 'Colimucus d’Hisui', 10241, ['acier', 'dragon'], [33, 37], [atk('Dracosouffle', 'dragon', 9), atk('Tête de Fer', 'acier', 10), def('Mur de Fer', 14, ss('defense', 1))]),
  // Dominants
  mon('cerbyllin', 'Cerbyllin', 899, ['normal', 'psy'], [82, 86], [atk('Extrasenseur', 'psy', 12, ps('peur', 1)), atk('Coup d’Boule', 'normal', 11), hand('Hypnose', 'sommeil', 1, 15), boost('Plénitude', { ...ss('attaque', 2), block: 12 }, 20)]),
  mon('ursaking', 'Ursaking', 901, ['sol', 'normal'], [88, 92], [atk('Tunnel', 'sol', 13), atk('Tranche', 'normal', 11), boost('Gonflette', ss('attaque', 3), 20), def('Repos', 10, { heal: 14 }, 15)]),
  // Gardien
  mon('hachecateur', 'Hachécateur', 900, ['insecte', 'roche'], [104, 104], [
    atk('Plaie-Croix', 'insecte', 7, { hits: 2 }), atk('Lame de Roc', 'roche', 13), atk('Tranche', 'normal', 10), boost('Danse Lames', { ...ss('attaque', 2), block: 10 }, 20),
    { id: 'hache-de-pierre', name: 'Hache de Pierre', weight: 25, intent: 'attaque', pokeType: 'roche', damage: 14, playerStatus: { status: 'defense', stacks: -1 }, signature: true },
  ], { gimmick: { id: 'frenetique', name: 'Frénésie du Seigneur', text: 'Frénétique : il est immunisé à tous les dégâts. Joue un Baume (5 Baumes rejoignent ta pioche) pour l’apaiser : il peut être blessé jusqu’à la fin de ton tour.' } }),

  // ——— Grotte Termi (Kalos, acte 3) ———
  mon('sablaireau', 'Sablaireau', 28, ['sol'], [48, 53], [atk('Tranche', 'normal', 13), atk('Tourbi-Sable', 'sol', 11, ps('confusion', 1)), def('Boul’Armure', 18)]),
  mon('fermite', 'Fermite', 632, ['insecte', 'acier'], [44, 48], [atk('Plaie-Croix', 'insecte', 13), atk('Tête de Fer', 'acier', 12), boost('Aiguisage', ss('attaque', 2))]),
  mon('sonistrelle', 'Sonistrelle', 714, ['vol', 'dragon'], [42, 46], [atk('Cru-Ailes', 'vol', 12), atk('Dracosouffle', 'dragon', 6, { hits: 2 }), hand('Ultrason', 'confusion', 2)]),
  mon('ariados', 'Migalos', 168, ['insecte', 'poison'], [46, 50], [atk('Crochet Venin', 'poison', 9, ps('poison', 3)), hand('Toile', 'ligote', 2), atk('Piqûre', 'insecte', 6, { hits: 2 })]),
  mon('cradopaud', 'Cradopaud', 453, ['poison', 'combat'], [44, 48], [atk('Direct Toxik', 'poison', 12, ps('poison', 2)), atk('Casse-Brique', 'combat', 13), boost('Machination', ss('attaque', 2))]),
  // Dominants
  mon('bruyverne', 'Bruyverne', 715, ['vol', 'dragon'], [120, 126], [atk('Dracochoc', 'dragon', 18), atk('Lame d’Air', 'vol', 15, ps('peur', 1)), hand('Ultrason', 'confusion', 2, 15), boost('Danse Draco', ss('attaque', 3), 20)]),
  mon('galeking', 'Galeking', 306, ['acier', 'roche'], [126, 132], [atk('Tête de Fer', 'acier', 19), atk('Lame de Roc', 'roche', 17), def('Mur de Fer', 24, ss('defense', 2)), atk('Séisme', 'sol', 14)]),
  // Gardien : Zygarde, qui rassemble ses Cellules à la moitié de ses PV (Forme Parfaite)
  mon('zygarde', 'Zygarde', 718, ['dragon', 'sol'], [196, 196], [
    atk('Dracochoc', 'dragon', 18), atk('Séisme', 'sol', 15), atk('Morsure', 'tenebres', 11, ps('defense', -1)), boost('Danse Draco', { ...ss('attaque', 2), block: 18 }, 20),
    { id: 'force-chtonienne', name: 'Force Chtonienne', weight: 25, intent: 'attaque', pokeType: 'dragon', damage: 20, pierce: true, signature: true },
    { id: 'myria-fleches', name: 'Myria-Flèches', weight: 0, intent: 'attaque', pokeType: 'sol', damage: 6, hits: 3 },
    { id: 'rassemblement', name: 'Rassemblement', weight: 0, intent: 'boost', block: 30, selfStatus: { status: 'attaque', stacks: 1 } },
  ], {
    gimmick: { id: 'rassemblement', name: 'Rassemblement', text: 'À la moitié de ses PV, il rassemble toutes ses Cellules et devient Zygarde Forme Parfaite.' },
    phase2: { below: 0.5, name: 'Zygarde Forme Parfaite', pattern: ['rassemblement', 'force-chtonienne', 'myria-fleches', 'dracochoc', 'seisme', 'myria-fleches'], block: 30,
      transform: { name: 'Zygarde Forme Parfaite', sprite: '10120', types: ['dragon', 'sol'], gimmick: { id: 'forme-parfaite', name: 'Forme Parfaite', text: 'Toutes ses Cellules sont réunies : il subit 15 % de dégâts en moins.' } } },
  }),
];

// Renforts : 1 à 2 nouveaux Pokémon sauvages par zone (hors Ruines Alpha et Grotte Taupiqueur), pour plus de variété.
// Les capacités reprennent des noms déjà illustrés (leurs cartes d'intention ont donc une image).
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
const mon = (id: string, name: string, dex: number, types: PokeType[], hp: [number, number], moves: EnemyMove[]): EnemyDef =>
  ({ id, name, dex, types, hp, moves });

export const REINFORCEMENT_ENEMIES: EnemyDef[] = [
  // ——— Acte 1 ———
  // Forêt de Jade
  mon('nidoran-m', 'Nidoran♂', 32, ['poison'], [13, 17], [atk("Koud'Korne", 'normal', 6), atk('Dard-Venin', 'poison', 4, { playerStatus: { status: 'poison', stacks: 2 } }), hand("Groz'Yeux", 'defense', -1)]),
  mon('nidoran-f', 'Nidoran♀', 29, ['poison'], [14, 18], [atk('Griffe', 'normal', 5), atk('Morsure', 'tenebres', 7), hand('Rugissement', 'attaque', -1)]),
  // Bois aux Chênes
  mon('mimitoss', 'Mimitoss', 48, ['insecte', 'poison'], [13, 17], [atk('Choc Psy', 'psy', 6), atk('Piqûre', 'insecte', 5), hand('Poudre Toxik', 'poison', 3)]),
  mon('pomdepik', 'Pomdepik', 204, ['insecte'], [15, 19], [atk('Tour Rapide', 'normal', 5), atk('Jet-Pierres', 'roche', 6), def('Picots', 9)]),
  // Bois Clématis
  mon('parecool', 'Parecool', 287, ['normal'], [15, 19], [atk('Griffe', 'normal', 6), atk('Écrasement', 'normal', 8, {}, 25), boost('Repos', { heal: 6 })]),
  mon('nirondelle', 'Nirondelle', 276, ['normal', 'vol'], [12, 16], [atk('Vive-Attaque', 'normal', 5), atk('Cru-Aile', 'vol', 7), hand("Groz'Yeux", 'defense', -1)]),
  // Forêt de Vestigion
  mon('pachirisu', 'Pachirisu', 417, ['electrik'], [13, 17], [atk('Frotte-Frimousse', 'electrik', 4, { playerStatus: { status: 'paralysie', stacks: 1 } }), atk('Vive-Attaque', 'normal', 5), boost('Lumiqueue', { selfStatus: { status: 'attaque', stacks: 2 } })]),
  mon('laporeille', 'Laporeille', 427, ['normal'], [13, 17], [atk("Écras'Face", 'normal', 6), hand('Doux Baiser', 'confusion', 1), hand('Charme', 'attaque', -1)]),
  // Forêt d'Empoigne
  mon('doudouvet', 'Doudouvet', 546, ['plante', 'fee'], [12, 16], [atk('Méga-Sangsue', 'plante', 5, { drain: true }), hand('Vampigraine', 'vampigraine', 2), def('Cotogarde', 9, { selfStatus: { status: 'defense', stacks: 1 } })]),
  mon('ratentif', 'Ratentif', 504, ['normal'], [13, 17], [atk('Charge', 'normal', 5), atk('Morsure', 'tenebres', 7), hand("Groz'Yeux", 'defense', -1)]),
  // Forêt de Neuvartault
  mon('couafarel', 'Couafarel', 676, ['normal'], [14, 18], [atk("Coup d'Boule", 'normal', 7), atk('Charge', 'normal', 5), hand('Mimi-Queue', 'defense', -1)]),
  mon('grenousse', 'Grenousse', 656, ['eau'], [12, 16], [atk('Écume', 'eau', 5), atk("Bulles d'O", 'eau', 3, { hits: 2 }), boost('Disparition', { selfStatus: { status: 'attaque', stacks: 1 }, block: 5 })]),
  // Tour de Lavanville
  mon('polichombr', 'Polichombr', 353, ['spectre'], [14, 18], [atk('Ombre Portée', 'spectre', 6), atk("Ball'Ombre", 'spectre', 8, {}, 25), hand('Feu Follet', 'brulure', 2)]),
  mon('soporifik', 'Soporifik', 96, ['psy'], [15, 19], [atk('Choc Mental', 'psy', 6), hand('Hypnose', 'paralysie', 1), atk('Dévorêve', 'psy', 5, { drain: true }, 25)]),

  // ——— Acte 2 ———
  // Mont Sélénite
  mon('nidorino', 'Nidorino', 33, ['poison'], [30, 34], [atk("Koud'Korne", 'normal', 9), atk('Dard-Venin', 'poison', 6, { playerStatus: { status: 'poison', stacks: 3 } }), hand("Groz'Yeux", 'defense', -1)]),
  mon('nidorina', 'Nidorina', 30, ['poison'], [32, 36], [atk('Morsure', 'tenebres', 9), atk('Griffe', 'normal', 7), def('Armure', 12)]),
  // Puits Ramoloss
  mon('tentacool', 'Tentacool', 72, ['eau', 'poison'], [27, 31], [atk('Acide', 'poison', 7, { playerStatus: { status: 'poison', stacks: 2 } }), atk('Ligotage', 'normal', 6), def('Acidarmure', 12)]),
  mon('tetarte', 'Têtarte', 61, ['eau'], [30, 34], [atk("Pistolet à O", 'eau', 9), atk('Torgnoles', 'normal', 3, { hits: 3 }), hand('Hypnose', 'paralysie', 2)]),
  // Mont Chimnée
  mon('ponyta', 'Ponyta', 77, ['feu'], [28, 32], [atk('Flammèche', 'feu', 8, { playerStatus: { status: 'brulure', stacks: 2 } }), atk('Charge', 'normal', 9), boost('Hâte', { selfStatus: { status: 'attaque', stacks: 2 } })]),
  mon('meditikka', 'Méditikka', 307, ['combat', 'psy'], [28, 32], [atk('Poing-Karaté', 'combat', 9), atk('Choc Mental', 'psy', 8), boost('Détection', { selfStatus: { status: 'attaque', stacks: 1 }, block: 10 })]),
  // Mont Couronné
  mon('hippopotas', 'Hippopotas', 449, ['sol'], [34, 38], [atk('Coud’Boue', 'sol', 8), atk('Écrasement', 'normal', 10, {}, 25), hand('Tempêtesable', 'confusion', 1)]),
  mon('cadoizo', 'Cadoizo', 225, ['glace', 'vol'], [26, 30], [atk('Poudreuse', 'glace', 8), atk('Picpic', 'vol', 4, { hits: 2 }), def('Cadeau', 10, { heal: 4 })]),
  // Grotte Électrolithe
  mon('nodulithe', 'Nodulithe', 524, ['roche'], [32, 36], [atk('Jet-Pierres', 'roche', 9), atk("Coup d'Boule", 'normal', 8), def('Armure', 14)]),
  mon('elektek', 'Élektek', 125, ['electrik'], [29, 33], [atk('Poing Éclair', 'electrik', 10), atk('Étincelle', 'electrik', 6, { playerStatus: { status: 'paralysie', stacks: 1 } }), hand('Grimace', 'defense', -1)]),
  // Îles Écume
  mon('stari', 'Stari', 120, ['eau'], [26, 30], [atk('Pistolet à O', 'eau', 8), atk('Tour Rapide', 'normal', 7), boost('Récupération', { heal: 8 })]),
  mon('hypotrempe', 'Hypotrempe', 116, ['eau'], [24, 28], [atk('Écume', 'eau', 7), atk('Bulles d\'O', 'eau', 4, { hits: 2 }), hand('Brouillard', 'confusion', 1)]),
  // Ville Engloutie
  mon('remoraid', 'Rémoraid', 223, ['eau'], [26, 30], [atk('Pistolet à O', 'eau', 9), atk('Bulles d\'O', 'eau', 3, { hits: 3 }), boost('Puissance', { selfStatus: { status: 'attaque', stacks: 2 } })]),
  mon('babimanta', 'Babimanta', 458, ['eau', 'vol'], [30, 34], [atk('Cru-Aile', 'vol', 9), atk('Vibraqua', 'eau', 8, { playerStatus: { status: 'confusion', stacks: 1 } }), def('Anneau Hydro', 10, { heal: 4 })]),
  // Terres Sauvages
  mon('toxizap', 'Toxizap', 848, ['electrik', 'poison'], [26, 30], [atk('Étincelle', 'electrik', 8), atk('Acide', 'poison', 6, { playerStatus: { status: 'poison', stacks: 2 } }), hand('Grincement', 'defense', -2)]),
  mon('grillepattes', 'Grillepattes', 850, ['feu', 'insecte'], [28, 32], [atk('Flammèche', 'feu', 7, { playerStatus: { status: 'brulure', stacks: 2 } }), atk('Piqûre', 'insecte', 9), def('Armure', 12)]),

  // ——— Acte 3 ———
  // Mont Argenté
  mon('tygnon', 'Tygnon', 107, ['combat'], [46, 51], [atk('Mach Punch', 'combat', 12), atk('Mitra-Poing', 'combat', 5, { hits: 3 }), def('Détection', 18, { selfStatus: { status: 'attaque', stacks: 1 } })]),
  mon('mammochon', 'Mammochon', 473, ['glace', 'sol'], [56, 62], [atk('Stalactite', 'glace', 5, { hits: 3 }), atk('Séisme', 'sol', 15, {}, 25), boost('Grêle', { block: 16, meteo: 'grele' })]),
  // Pilier Céleste
  mon('seleroc', 'Séléroc', 337, ['roche', 'psy'], [46, 53], [atk('Pouvoir Lunaire', 'fee', 13), atk('Psyko', 'psy', 14), hand('Hypnose', 'paralysie', 2)]),
  mon('ninjask', 'Ninjask', 291, ['insecte', 'vol'], [38, 42], [atk('Plaie-Croix', 'insecte', 7, { hits: 2 }), atk('Tranch\'Air', 'vol', 12), boost('Hâte', { selfStatus: { status: 'attaque', stacks: 3 } })]),
  // Mont Abrupt
  mon('coatox', 'Coatox', 454, ['poison', 'combat'], [48, 53], [atk('Direct Toxik', 'poison', 13, { playerStatus: { status: 'poison', stacks: 3 } }), atk('Casse-Brique', 'combat', 14), boost('Machination', { selfStatus: { status: 'attaque', stacks: 2 }, block: 8 })]),
  mon('libegon', 'Libégon', 330, ['sol', 'dragon'], [48, 53], [atk('Dracosouffle', 'dragon', 13), atk('Tourbi-Sable', 'sol', 11, { playerStatus: { status: 'confusion', stacks: 1 } }), boost('Danse Draco', { selfStatus: { status: 'attaque', stacks: 2 } })]),
  // Tour Dragospire
  mon('crocorible', 'Crocorible', 553, ['sol', 'tenebres'], [50, 55], [atk('Mâchouille', 'tenebres', 14), atk('Séisme', 'sol', 13), boost('Intimidation', { selfStatus: { status: 'attaque', stacks: 1 }, playerStatus: { status: 'attaque', stacks: -1 } })]),
  mon('darumacho', 'Darumacho', 555, ['feu'], [50, 55], [atk('Boutefeu', 'feu', 17, { recoil: 4 } as Partial<EnemyMove>, 25), atk('Poing de Feu', 'feu', 12, { playerStatus: { status: 'brulure', stacks: 2 } }), def('Bouclier', 18)]),
  // Repaire Rocket
  mon('rapasdepic', 'Rapasdepic', 22, ['normal', 'vol'], [44, 49], [atk('Bec Vrille', 'vol', 14), atk('Picpic', 'vol', 5, { hits: 3 }), hand("Groz'Yeux", 'defense', -2)]),
  mon('magneton', 'Magnéton', 82, ['electrik', 'acier'], [46, 51], [atk('Électacle', 'electrik', 7, { hits: 2 }), atk('Luminocanon', 'acier', 13), hand('Cage-Éclair', 'paralysie', 2)]),
  // Tour Carillon
  mon('givrali', 'Givrali', 471, ['glace'], [44, 48], [atk('Laser Glace', 'glace', 13, { playerStatus: { status: 'gel', stacks: 1 } }), atk('Éclats Glace', 'glace', 5, { hits: 3 }), def('Buée Noire', 16)]),
  mon('phyllali', 'Phyllali', 470, ['plante'], [46, 50], [atk('Lame-Feuille', 'plante', 15), atk('Méga-Sangsue', 'plante', 10, { drain: true }), boost('Danse Lames', { selfStatus: { status: 'attaque', stacks: 3 } })]),
  // Zone Zéro
  mon('scorplane', 'Scorplane', 207, ['sol', 'vol'], [44, 48], [atk('Piqûre', 'insecte', 6, { hits: 2 }), atk('Coud’Boue', 'sol', 12), hand('Jet de Sable', 'defense', -2)]),
  mon('scovilain', 'Scovilain', 952, ['plante', 'feu'], [48, 52], [atk('Lance-Flammes', 'feu', 13, { playerStatus: { status: 'brulure', stacks: 2 } }), atk('Méga-Sangsue', 'plante', 10, { drain: true }), boost('Zénith', { selfStatus: { status: 'attaque', stacks: 2 }, block: 12 })]),
  // Ultra-Brèche
  mon('froussardine', 'Froussardine', 746, ['eau'], [40, 46], [atk('Hydroqueue', 'eau', 14), atk('Aqua-Jet', 'eau', 6, { hits: 2 }), def('Repli', 20)]),
  mon('lucanon', 'Lucanon', 738, ['insecte', 'electrik'], [46, 50], [atk('Rayon Signal', 'insecte', 12, { playerStatus: { status: 'confusion', stacks: 1 } }), atk('Fatal-Foudre', 'electrik', 16, {}, 25), boost('Chargeur', { selfStatus: { status: 'attaque', stacks: 2 }, block: 10 })]),

  // ——— Acte 4 : Sommet de la Tour du Temps ———
  mon('archeodong', 'Archéodong', 437, ['acier', 'psy'], [100, 108], [atk('Gyroballe', 'acier', 17), atk('Extrasenseur', 'psy', 15, { playerStatus: { status: 'peur', stacks: 1 } }), def('Mur de Fer', 26), hand('Hypnose', 'paralysie', 2, 15)]),
  mon('rhinastoc', 'Rhinastoc', 464, ['sol', 'roche'], [108, 116], [atk('Fracass’Roc', 'roche', 20), atk('Séisme', 'sol', 16), def('Armure', 24), boost('Gonflette', { selfStatus: { status: 'attaque', stacks: 2 }, block: 10 }, 15)]),

  // ——— Acte 5 ———
  // Salle Originelle
  mon('togekiss', 'Togekiss', 468, ['fee', 'vol'], [100, 108], [atk('Lame d\'Air', 'vol', 18, { playerStatus: { status: 'peur', stacks: 1 } }), atk('Éclat Magique', 'fee', 20), boost('Vœu', { heal: 12, block: 10 }), hand('Charme', 'attaque', -2, 15)]),
  mon('magnezone', 'Magnézone', 462, ['electrik', 'acier'], [106, 114], [atk('Électrocanon', 'electrik', 22, { playerStatus: { status: 'paralysie', stacks: 1 } }, 25), atk('Luminocanon', 'acier', 19), atk('Électacle', 'electrik', 8, { hits: 3 }), def('Mur de Fer', 28)]),
  // Monde Distorsion
  mon('banshitrouye', 'Banshitrouye', 711, ['spectre', 'plante'], [110, 118], [atk('Ball\'Ombre', 'spectre', 19), atk('Méga-Sangsue', 'plante', 14, { drain: true }), hand('Feu Follet', 'brulure', 5), boost('Malédiction', { playerStatus: { status: 'poison', stacks: 5 }, block: 10 }, 15)]),
  mon('moyade', 'Moyade', 593, ['eau', 'spectre'], [116, 124], [atk('Hydroblast', 'eau', 20), atk('Ombre Portée', 'spectre', 16), def('Anneau Hydro', 24, { heal: 8 }), hand('Ultrason', 'confusion', 2, 15)]),
];

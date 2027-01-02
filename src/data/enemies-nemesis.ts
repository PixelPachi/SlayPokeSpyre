// Némésis (Ascension 20) : à la fin de l'acte 3, le deuxième gardien est celui qui contre ton Pokémon.
// Chaque némésis a un talent qui annule la mécanique de son Pokémon (voir core/combat/nemesis.ts).
import type { CharacterId, EnemyDef, EnemyMove } from '../core/model';
import type { PokeType } from '../core/types';

type M = EnemyMove;
const atk = (id: string, name: string, weight: number, pokeType: PokeType, damage: number, more: Partial<M> = {}): M => ({ id, name, weight, intent: 'attaque', pokeType, damage, ...more });
const boost = (id: string, name: string, weight: number, more: Partial<M>): M => ({ id, name, weight, intent: 'boost', ...more });
const guard = (id: string, name: string, weight: number, block: number, more: Partial<M> = {}): M => ({ id, name, weight, intent: 'defense', block, ...more });
const nem = (nemesis: CharacterId, id: string, name: string, dex: number, types: PokeType[], hp: number, talent: [string, string], moves: M[], more: Partial<EnemyDef> = {}): EnemyDef =>
  ({ id, name, dex, types, hp: [hp, hp], moves, nemesis, gimmick: { id: 'nemesis', name: talent[0], text: talent[1] }, ...more });

export const NEMESIS_ENEMIES: EnemyDef[] = [
  nem('riolu', 'lucario-obscur', 'Lucario Obscur', 448, ['combat', 'acier'], 236, ['Aura Obscure', 'Tant qu’il est debout, Riolu ne gagne plus d’Aura quand il perd des PV.'], [
    atk('aurasphere', 'Aurasphère', 30, 'combat', 16),
    atk('poing-meteor', 'Poing Météor', 25, 'acier', 12, { selfStatus: { status: 'attaque', stacks: 1 } }),
    atk('close-combat', 'Close Combat', 20, 'combat', 24, { selfStatus: { status: 'defense', stacks: -1 } }),
    boost('machination', 'Machination', 25, { selfStatus: { status: 'attaque', stacks: 3 }, block: 12 }),
  ], { sprite: '448-obscur' }),
  nem('vipelierre', 'shaymin-nemesis', 'Shaymin', 492, ['plante'], 228, ['Don Floral', 'Plante : immunisé à la Vampigraine.'], [
    atk('fulmifleur', 'Fulmifleur', 30, 'plante', 18),
    atk('tranch-herbe', 'Tranch’Herbe', 25, 'plante', 7, { hits: 3 }),
    guard('synthese', 'Synthèse', 20, 10, { heal: 20 }),
    { id: 'poudre-dodo', name: 'Poudre Dodo', weight: 25, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 2 } },
  ]),
  nem('kangourex', 'lougaroc-nemesis', 'Lougaroc', 745, ['roche'], 240, ['Crocs Précis', 'Ses attaques passent à côté du Bébé Kangourex et frappent Kangourex directement.'], [
    atk('lame-de-roc', 'Lame de Roc', 30, 'roche', 18),
    atk('machouille', 'Mâchouille', 25, 'tenebres', 13, { playerStatus: { status: 'defense', stacks: -1 } }),
    atk('crocs-feu', 'Crocs Feu', 20, 'feu', 11, { playerStatus: { status: 'brulure', stacks: 2 } }),
    boost('danse-lames', 'Danse-Lames', 25, { selfStatus: { status: 'attaque', stacks: 3 } }),
  ]),
  nem('caninos', 'ho-oh-nemesis', 'Ho-Oh', 250, ['feu', 'vol'], 244, ['Flamme Sacrée', 'Immunisé à la Brûlure.'], [
    atk('feu-sacre', 'Feu Sacré', 30, 'feu', 17, { playerStatus: { status: 'brulure', stacks: 3 } }),
    atk('rapace', 'Rapace', 25, 'vol', 22, { recoil: 6 }),
    guard('atterrissage', 'Atterrissage', 20, 8, { heal: 18 }),
    boost('zenitude', 'Zénitude', 25, { selfStatus: { status: 'attaque', stacks: 2 }, block: 10 }),
  ]),
  nem('mew', 'deoxys-nemesis', 'Deoxys', 386, ['psy'], 226, ['Cellule Mutante', 'La première carte d’un autre Pokémon que tu joues chaque tour coûte 1 PA de plus.'], [
    atk('psycho-boost', 'Psycho Boost', 25, 'psy', 24, { selfStatus: { status: 'attaque', stacks: -2 } }),
    atk('vitesse-extreme', 'Vitesse Extrême', 30, 'normal', 13),
    boost('forme-attaque', 'Forme Attaque', 20, { selfStatus: { status: 'attaque', stacks: 3 } }),
    guard('forme-defense', 'Forme Défense', 25, 18, { selfStatus: { status: 'defense', stacks: 1 } }),
  ]),
  nem('quelorior', 'zoroark-nemesis', 'Zoroark', 571, ['tenebres'], 230, ['Illusion Parfaite', 'Ses capacités ne peuvent pas être copiées (Gribouille ne donne rien).'], [
    atk('vibrobscur', 'Vibrobscur', 30, 'tenebres', 16, { playerStatus: { status: 'peur', stacks: 1 } }),
    atk('tranche-nuit', 'Tranche-Nuit', 25, 'tenebres', 8, { hits: 2 }),
    boost('machination', 'Machination', 25, { selfStatus: { status: 'attaque', stacks: 3 } }),
    atk('ruse', 'Feinte', 20, 'tenebres', 12, { pierce: true }),
  ]),
  nem('mime', 'gardevoir-nemesis', 'Gardevoir', 282, ['psy', 'fee'], 224, ['Esprit Vif', 'Annule Technicien : tes cartes à 0 PA ne gagnent plus leur bonus.'], [
    atk('psyko', 'Psyko', 30, 'psy', 17),
    atk('eclat-magique', 'Éclat Magique', 25, 'fee', 14),
    guard('protection', 'Protection', 20, 20),
    { id: 'hypnose', name: 'Hypnose', weight: 25, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 2 } },
  ]),
  nem('munja', 'darkrai-nemesis', 'Darkrai', 491, ['tenebres'], 230, ['Cauchemar', 'Chacun de ses coups arrache 2 Mues au lieu d’une.'], [
    atk('vibrobscur', 'Vibrobscur', 30, 'tenebres', 16),
    atk('ball-ombre', 'Ball’Ombre', 25, 'spectre', 14, { playerStatus: { status: 'defense', stacks: -1 } }),
    atk('trou-noir', 'Trou Noir', 20, 'tenebres', 7, { hits: 2 }),
    boost('machination', 'Machination', 25, { selfStatus: { status: 'attaque', stacks: 2 }, block: 12 }),
  ]),
  nem('zorua', 'absol-nemesis', 'Absol', 359, ['tenebres'], 228, ['Intuition', 'Immunisé à la Rancœur.'], [
    atk('coupe-psycho', 'Coupe Psycho', 30, 'psy', 15),
    atk('tranche-nuit', 'Tranche-Nuit', 25, 'tenebres', 9, { hits: 2 }),
    atk('vent-fee', 'Lame Ténébreuse', 20, 'tenebres', 20),
    boost('danse-lames', 'Danse-Lames', 25, { selfStatus: { status: 'attaque', stacks: 3 } }),
  ]),
  nem('evoli', 'trioxhydre-nemesis', 'Trioxhydre', 635, ['tenebres', 'dragon'], 240, ['Tête Brouilleuse', 'Annule l’Adaptabilité : les attaques de ton type ne font plus de dégâts en plus.'], [
    atk('draco-choc', 'Draco-Choc', 30, 'dragon', 17),
    atk('machouille', 'Mâchouille', 25, 'tenebres', 7, { hits: 3 }),
    boost('machination', 'Machination', 20, { selfStatus: { status: 'attaque', stacks: 3 } }),
    atk('tricephale', 'Tricéphale', 25, 'dragon', 6, { hits: 3, playerStatus: { status: 'peur', stacks: 1 } }),
  ]),
  nem('zeraora', 'rhinastoc-nemesis', 'Rhinastoc', 464, ['sol', 'roche'], 250, ['Paratonnerre', 'Immunisé à la Paralysie et aux Marques.'], [
    atk('seisme', 'Séisme', 30, 'sol', 18),
    atk('roc-boulet', 'Roc-Boulet', 25, 'roche', 22, { recoil: 5 }),
    guard('armure', 'Cuirasse', 20, 20),
    boost('puissance', 'Puissance', 25, { selfStatus: { status: 'attaque', stacks: 3 } }),
  ]),
  nem('brindibou', 'airmure-nemesis', 'Airmure', 227, ['acier', 'vol'], 238, ['Plumage d’Acier', 'Les Flèches-Plumes ne se plantent pas en lui (pas de Cloué).'], [
    atk('aile-d-acier', 'Aile d’Acier', 30, 'acier', 14, { selfStatus: { status: 'defense', stacks: 1 } }),
    atk('picpic', 'Tornade', 25, 'vol', 7, { hits: 3 }),
    guard('picots', 'Picots', 20, 18),
    atk('bec-vrille', 'Bec Vrille', 25, 'vol', 19),
  ]),
  nem('cremy', 'ronflex-nemesis', 'Ronflex Glouton', 143, ['normal'], 260, ['Gloutonnerie', 'À chacun de ses tours, il dévore ta première sucrerie (sans son effet).'], [
    atk('plaquage', 'Plaquage', 30, 'normal', 17, { playerStatus: { status: 'paralysie', stacks: 1 } }),
    atk('giga-impact', 'Giga Impact', 20, 'normal', 26),
    guard('repos', 'Repos', 20, 10, { heal: 24 }),
    boost('gonflette', 'Gonflette', 30, { selfStatus: { status: 'attaque', stacks: 2 }, block: 10 }),
  ], { actsAsleep: true }),
  nem('porygon', 'metalosse-nemesis', 'Métalosse', 376, ['acier', 'psy'], 244, ['Antivirus', 'Tes attaques infligent 25 % de dégâts en moins.'], [
    atk('poing-meteor', 'Poing Météor', 30, 'acier', 16, { selfStatus: { status: 'attaque', stacks: 1 } }),
    atk('psyko', 'Psyko', 25, 'psy', 15),
    guard('mur-de-fer', 'Mur de Fer', 20, 16, { selfStatus: { status: 'defense', stacks: 2 } }),
    atk('marteau-poing', 'Marteau-Poing', 25, 'acier', 22),
  ]),
  nem('duo', 'magnezone-nemesis', 'Magnézone', 462, ['electrik', 'acier'], 236, ['Neutralité', 'Immunisé aux Charges + et −.'], [
    atk('tonnerre', 'Tonnerre', 30, 'electrik', 16, { playerStatus: { status: 'paralysie', stacks: 1 } }),
    atk('luminocanon', 'Luminocanon', 25, 'acier', 18),
    guard('mur-de-fer', 'Mur de Fer', 20, 18),
    atk('elecanon', 'Élecanon', 25, 'electrik', 22, { selfStatus: { status: 'defense', stacks: -1 } }),
  ]),
];

/** Némésis de chaque Pokémon jouable. */
export const NEMESIS_OF: Partial<Record<CharacterId, string>> = Object.fromEntries(NEMESIS_ENEMIES.map((e) => [e.nemesis!, e.id]));

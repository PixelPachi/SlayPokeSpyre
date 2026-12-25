// Mode « La Nuit Noire » (Galar) : Pokémon sauvages, dominants Gigamax, Zacian et Zamazenta (formes de base) et Éthernatos.
import type { EnemyDef, EnemyMove, StatusId } from '../core/model';
import type { PokeType } from '../core/types';
import { NEW_ZONE_ENEMIES } from './enemies-nouvelles-zones';
import { REINFORCEMENT_ENEMIES } from './enemies-renforts';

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
const GIGA = { id: 'dynamax' as const, name: 'Gigamax', text: 'Pokémon Gigamax : il subit 30 % de dégâts en moins pendant ses 3 premiers tours, puis reprend sa taille normale.' };

/** Version « jeune » d'un Pokémon sauvage de Galar (première moitié de la Nuit Noire) : moins de PV, des coups plus faibles. */
function young(id: string): EnemyDef {
  const e = [...NEW_ZONE_ENEMIES, ...REINFORCEMENT_ENEMIES].find((x) => x.id === id)!;
  const r = (n: number, f: number) => Math.max(2, Math.round(n * f));
  return {
    ...e, id: `${id}-jeune`, hp: [r(e.hp[0], 0.52), r(e.hp[1], 0.52)],
    moves: e.moves.map((m) => ({ ...m, ...(m.damage !== undefined ? { damage: r(m.damage, 0.68) } : {}), ...(m.block ? { block: r(m.block, 0.65) } : {}), ...(m.heal ? { heal: r(m.heal, 0.6) } : {}) })),
  };
}
export const NUIT_YOUNG = ['moumouton', 'minisange', 'voltoutou', 'rongourmand', 'goupilou', 'khelocrok', 'charbi', 'tournicoton'];

export const NUIT_ENEMIES: EnemyDef[] = [
  ...NUIT_YOUNG.map(young),
  // Starters de Galar
  mon('ouistempo', 'Ouistempo', 810, ['plante'], [15, 19], [atk('Griffe', 'normal', 5), atk('Tranch’Herbe', 'plante', 7), hand('Rugissement', 'attaque', -1)]),
  mon('flambino', 'Flambino', 813, ['feu'], [14, 18], [atk('Flammèche', 'feu', 5, ps('brulure', 1)), atk('Vive-Attaque', 'normal', 3, { hits: 2 }), boost('Hâte', ss('attaque', 1))]),
  mon('larmeleon', 'Larméléon', 816, ['eau'], [14, 18], [atk('Écume', 'eau', 5), atk('Pistolet à O', 'eau', 6), hand('Mimi-Queue', 'defense', -1)]),

  // ——— Dominants Gigamax : première moitié ———
  mon('papilusion-gigamax', 'Papilusion Gigamax', 12, ['insecte', 'vol'], [52, 56], [
    atk('Tornade', 'vol', 9), atk('Choc Mental', 'psy', 8, ps('confusion', 1)), hand('Poudre Dodo', 'sommeil', 1, 15), boost('Papillodanse', ss('attaque', 2), 20),
  ], { sprite: '10198', look: 'dynamax', gimmick: GIGA }),
  mon('miaouss-gigamax', 'Miaouss Gigamax', 52, ['normal'], [50, 54], [
    atk('Griffe', 'normal', 10), atk('Morsure', 'tenebres', 9), atk('Jackpot', 'normal', 6, { perMoney: 1 } as Partial<EnemyMove>, 20), hand('Grimace', 'defense', -1),
  ], { sprite: '10200', look: 'dynamax', gimmick: GIGA }),
  mon('pomdrapi-gigamax', 'Pomdrapi Gigamax', 841, ['plante', 'dragon'], [50, 54], [
    atk('Dracogriffe', 'dragon', 10), atk('Balle Graine', 'plante', 4, { hits: 3 }), boost('Danse Draco', ss('attaque', 2), 20), atk('Acide', 'poison', 6, ps('defense', -1)),
  ], { sprite: '10216', look: 'dynamax', gimmick: GIGA }),
  mon('dratatin-gigamax', 'Dratatin Gigamax', 842, ['plante', 'dragon'], [58, 62], [
    atk('Écrasement', 'normal', 9), atk('Dracosouffle', 'dragon', 8), def('Stockage', 12, { heal: 6 }), def('Mur de Fer', 14, ss('defense', 1), 15),
  ], { sprite: '10217', look: 'dynamax', gimmick: GIGA }),

  // ——— Dominants Gigamax : seconde moitié ———
  mon('dracaufeu-gigamax', 'Dracaufeu Gigamax', 6, ['feu', 'vol'], [100, 106], [
    atk('Lance-Flammes', 'feu', 15, ps('brulure', 2)), atk('Aile d’Acier', 'acier', 13), atk('Dracogriffe', 'dragon', 14), boost('Danse Draco', ss('attaque', 2), 20),
  ], { sprite: '10196', look: 'dynamax', gimmick: GIGA }),
  mon('ronflex-gigamax', 'Ronflex Gigamax', 143, ['normal'], [118, 124], [
    atk('Plaquage', 'normal', 14, ps('paralysie', 1)), atk('Écrasement', 'normal', 16), def('Repos', 10, { heal: 18 }, 15), def('Stockage', 18, ss('defense', 1)),
  ], { sprite: '10206', look: 'dynamax', gimmick: GIGA, actsAsleep: true }),
  mon('ectoplasma-gigamax', 'Ectoplasma Gigamax', 94, ['spectre', 'poison'], [96, 102], [
    atk('Ball’Ombre', 'spectre', 15, ps('defense', -1)), atk('Bombe Beurk', 'poison', 12, ps('poison', 3)), hand('Hypnose', 'sommeil', 1, 15), boost('Machination', ss('attaque', 3), 20),
  ], { sprite: '10202', look: 'dynamax', gimmick: GIGA }),
  mon('lokhlass-gigamax', 'Lokhlass Gigamax', 131, ['eau', 'glace'], [110, 116], [
    atk('Laser Glace', 'glace', 14, ps('gel', 1)), atk('Hydrocanon', 'eau', 17, {}, 25), def('Buée Noire', 18), atk('Chant Canon', 'normal', 6, { hits: 2 }),
  ], { sprite: '10204', look: 'dynamax', gimmick: GIGA }),

  // ——— Gardiens : Zacian ou Zamazenta, dans leur forme de base (Héros Aguerri) ———
  mon('zacian-nuit', 'Zacian', 888, ['fee'], [108, 108], [
    { id: 'gladius-maximus', name: 'Gladius Maximus', weight: 25, intent: 'attaque', pokeType: 'acier', damage: 13, signature: true, bonusAttaque: true },
    atk('Pouvoir Lunaire', 'fee', 10, ps('attaque', -1), 20), atk('Tranche', 'normal', 5, { hits: 2 }, 20), atk('Mâchouille', 'tenebres', 9, ps('defense', -1), 20),
    boost('Danse Lames', { ...ss('attaque', 2), block: 8 }, 15),
  ], { gimmick: { id: 'lame-indomptable', name: 'Lame Indomptable', text: 'Commence le combat avec 3 Attaque.' } }),
  mon('zamazenta-nuit', 'Zamazenta', 889, ['combat'], [116, 116], [
    { id: 'aegis-maxima', name: 'Aegis Maxima', weight: 25, intent: 'attaque', pokeType: 'acier', damage: 11, block: 8, signature: true, bonusDefense: true },
    atk('Close Combat', 'combat', 13, ss('defense', -1), 20), atk('Mâchouille', 'tenebres', 9, {}, 20), def('Mur de Fer', 16, ss('defense', 1), 20), hand('Rugissement', 'attaque', -1, 15),
  ], { gimmick: { id: 'bouclier-tenace', name: 'Bouclier Tenace', text: 'Commence le combat avec 20 Protection et 2 Défense.' } }),

  // ——— Gardien final : Éthernatos, puis Éthernatos Infinimax ———
  mon('ethernatos', 'Éthernatos', 890, ['poison', 'dragon'], [206, 206], [
    { id: 'canon-dynamax', name: 'Canon Dynamax', weight: 25, intent: 'attaque', pokeType: 'dragon', damage: 16, signature: true },
    atk('Bombe Beurk', 'poison', 11, ps('poison', 3), 25), atk('Lance-Flammes', 'feu', 12, ps('brulure', 2), 20), atk('Dracochoc', 'dragon', 14, {}, 20),
    boost('Plénitude', { ...ss('attaque', 2), block: 14 }, 10),
    { id: 'rayon-infinimax', name: 'Rayon Infinimax', weight: 0, intent: 'attaque', pokeType: 'dragon', damage: 24 },
    { id: 'recharge-infinimax', name: 'Recharge', weight: 0, intent: 'recharge' },
  ], {
    gimmick: { id: 'eternatos', name: 'Énergie Dynamax', text: 'Toutes ses attaques touchent aussi ton allié. À la moitié de ses PV, il devient Éthernatos Infinimax.' },
    phase2: { below: 0.5, name: 'Éthernatos Infinimax', pattern: ['rayon-infinimax', 'recharge-infinimax', 'bombe-beurk', 'canon-dynamax', 'dracochoc', 'lance-flammes'], block: 20,
      transform: { name: 'Éthernatos Infinimax', sprite: '10190', types: ['poison', 'dragon'], gimmick: { id: 'infinimax', name: 'Infinimax', text: 'Il subit 50 % de dégâts en moins, sauf de tes attaques Dynamax. Ses attaques touchent aussi ton allié.' } } },
  }),
];

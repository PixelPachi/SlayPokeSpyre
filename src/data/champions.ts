// Tournoi des Champions : les 11 Pokémon jouables deviennent des adversaires qui jouent leurs propres cartes.
import type { CharacterId, EnemyDef } from '../core/model';
import type { PokeType } from '../core/types';
import { CHARACTERS } from './characters';

export const TOURNOI_ROSTER: CharacterId[] = ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli'];

/** Les 7 tours du tournoi : nom, PA du champion, PV, nombre de cartes d'archétype en plus du deck de départ. */
export const TOURNOI_ROUNDS: { name: string; short: string; pa: number; hp: number; extra: number; upgrade: number; dmg: number }[] = [
  { name: 'Qualifications — 1er tour', short: 'Qualif. 1', pa: 2, hp: 52, extra: 3, upgrade: 0, dmg: 0.6 },
  { name: 'Qualifications — 2e tour', short: 'Qualif. 2', pa: 2, hp: 62, extra: 4, upgrade: 0.1, dmg: 0.7 },
  { name: 'Huitième de finale', short: '1/8', pa: 2, hp: 74, extra: 5, upgrade: 0.2, dmg: 0.8 },
  { name: 'Quart de finale', short: '1/4', pa: 3, hp: 86, extra: 6, upgrade: 0.3, dmg: 0.85 },
  { name: 'Demi-finale', short: '1/2', pa: 3, hp: 100, extra: 7, upgrade: 0.4, dmg: 0.9 },
  { name: 'Finale', short: 'Finale', pa: 3, hp: 118, extra: 8, upgrade: 0.5, dmg: 1 },
  { name: 'Champion en titre', short: 'Titre', pa: 4, hp: 140, extra: 9, upgrade: 0.7, dmg: 1 },
];

/** Style de jeu de chaque champion (affiché sur sa fiche). */
export const CHAMPION_STYLE: Record<CharacterId, { gimmick: string; text: string }> = {
  riolu: { gimmick: 'Maître de l’Aura', text: 'Chaque carte qui donne de l’Aura lui donne aussi 1 Attaque.' },
  vipelierre: { gimmick: 'Étreinte Sylvestre', text: 'Récupère des PV à chaque tour où tu es Ligoté ou sous Vampigraine.' },
  kangourex: { gimmick: 'Bébé Kangourex', text: 'Son Bébé frappe aussi à chaque tour.' },
  caninos: { gimmick: 'Élan Ardent', text: 'Chaque attaque lui donne 1 Élan (+1 dégât par point), divisé par deux à chaque tour.' },
  mew: { gimmick: 'Gène Ancestral', text: 'Tous les 3 tours, il joue aussi une de TES cartes.' },
  quelorior: { gimmick: 'Gribouille', text: 'Il copie la dernière carte que tu as jouée et la rejoue contre toi.' },
  duo: { gimmick: 'Duo Électrique', text: 'Posipi et Négapi se battent ensemble, chacun avec ses PV.' },
  mime: { gimmick: 'Mime de Scène', text: 'Ses Murs lui donnent beaucoup de Protection.' },
  munja: { gimmick: 'Mue', text: 'Commence le combat avec 2 Mues (chaque Mue annule un coup).' },
  zorua: { gimmick: 'Illusion', text: 'Il prend TON apparence et joue les cartes de TON deck.' },
  evoli: { gimmick: 'Évolution', text: 'Sous la moitié de ses PV, il évolue en la forme la plus gênante pour toi.' },
};

function def(id: string, name: string, dex: number, types: PokeType[], c: CharacterId): EnemyDef {
  const st = CHAMPION_STYLE[c];
  return {
    id, name, dex, types, hp: [60, 60],
    moves: [{ id: 'garde', name: 'Garde', weight: 1, intent: 'defense', block: 8 }],
    gimmick: { id: 'champion', name: st.gimmick, text: st.text },
  };
}

export const CHAMPION_ENEMIES: EnemyDef[] = [
  ...TOURNOI_ROSTER.filter((c) => c !== 'duo').map((c) => def(`champ-${c}`, CHARACTERS[c].name, CHARACTERS[c].dex[0], [...CHARACTERS[c].types], c)),
  def('champ-duo-posipi', 'Posipi', 311, ['electrik'], 'duo'),
  def('champ-duo-negapi', 'Négapi', 312, ['electrik'], 'duo'),
];

/** Ennemis d'un combat contre ce champion. */
export function championEnemies(c: CharacterId): string[] {
  return c === 'duo' ? ['champ-duo-posipi', 'champ-duo-negapi'] : [`champ-${c}`];
}

/** Forme du champion selon le tour : évolué à partir du quart de finale. */
export function championForm(c: CharacterId, round: number): { dex: number; name: string; types: PokeType[] } {
  const ch = CHARACTERS[c];
  const evos = ch.evolutions ?? [];
  if (round >= 3 && evos.length) {
    const e = round >= 5 ? evos[evos.length - 1] : evos[0];
    return { dex: e.dex, name: e.name, types: [...e.types] };
  }
  return { dex: ch.dex[0], name: ch.name, types: [...ch.types] };
}

/** Pokémon qui remplissent le reste du tableau (ils ne combattent pas le joueur). */
export const BRACKET_FILLERS: number[] = [10,12,13,15,16,18,19,20,22,23,24,25,27,29,30,31,32,33,34,35,36,38,39,40,41,42,43,46,47,48,49,50,51,52,53,54,55,58,59,60,61,63,64,66,67,68,72,73,74,75,76,77,78,79,80,81,82,83,86,87,89,90,91,92,93,94,95,96,97,98,101,104,105,106,107,109,110,111,112,115,116,118,120,121,122,124,125,126,128,131,133,134,135,136,137,140,147,149,154,155,157,160,163,164,165,166,167,168,169,170,171,177,178,183,195,196,197,198,199,200,201,203,204,207,208,210,211,212,214,215,216,217,220,222,223,225,227,228,229,232,235,238,247,248,253,258,261,263,265,267,274,275,276,280,281,282,285,286,287,291,292,296,299,302,303,304,306,307,311,312,313,314,318,319,320,322,323,324,325,327,330,333,334,337,338,341,344,352,353,354,355,357,363,366,367,368,369,370,371,373,375,376,393,395,399,403,406,408,409,410,411,412,413,415,416,417,420,421,423,425,426,427,429,430,434,436,437,441,442,443,444,447,448,449,454,458,459,461,462,464,465,466,467,468,470,471,472,473,475,476,477,478,479,495,496,497,504,506,508,510,511,513,515,518,523,524,529,540,541,542,543,545,546,548,551,553,555,561,562,570,571,574,581,593,595,596,597,599,602,603,604,609,610,611,612,613,619,620,621,622,633,635,656,659,661,663,664,665,666,667,668,669,670,673,674,675,676,677,681,700,701,702,711,738,742,743,744,745,746,775,776,778,783,793,794,795,796,797,798,799,803,819,821,823,827,829,831,833,834,835,837,839,848,850,952,969,984,985,987,991,993,999];

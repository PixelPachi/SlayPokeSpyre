// Tournoi des Champions : les 11 Pokémon jouables deviennent des adversaires qui jouent leurs propres cartes.
import type { CharacterId, EnemyDef } from '../core/model';
import type { PokeType } from '../core/types';
import { CHARACTERS, PORYGON_FORMS } from './characters';
import { SKINS } from './skins';
import { CREMES, charmillyDex, type CremeId } from './cremy';

/** Crème du champion Charmilly (tirée d'après la graine du tournoi). */
export function championCreme(seed: string): CremeId {
  let h = 0;
  for (const ch of `${seed}:creme`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return CREMES[h % CREMES.length].id;
}

/** Passif du champion Charmilly selon sa crème (en plus de Voile Sucré). */
export const CHAMPION_CREME_TALENT: Record<CremeId, { name: string; text: string }> = {
  vanille: { name: 'Crème Vanille', text: 'Chaque tour, une Fraise en plus : il récupère 5 PV.' },
  rubis: { name: 'Crème Rubis', text: 'Ses Étoiles infligent 3 dégâts de plus.' },
  matcha: { name: 'Crème Matcha', text: 'Chaque tour, une Fleur en plus : 4 Vampigraine.' },
  menthe: { name: 'Crème Menthe', text: 'Chaque sucrerie lui donne aussi 4 Protection.' },
  citron: { name: 'Crème Citron', text: 'Gagne 1 PA de plus à chaque tour.' },
  salee: { name: 'Crème Salée', text: 'Son Étoile de Voile Sucré frappe deux fois.' },
  'melange-rubis': { name: 'Mélange Rubis', text: 'Chaque tour, un Cœur en plus : −1 Attaque pour toi.' },
  'melange-caramel': { name: 'Mélange Caramel', text: 'Chaque sucrerie lui donne aussi 1 Attaque.' },
  tricolore: { name: 'Mélange Tricolore', text: 'Chaque tour, une sucrerie au hasard en plus.' },
};

export const TOURNOI_ROSTER: CharacterId[] = ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy', 'porygon'];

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
  zorua: { gimmick: 'Illusion', text: 'Il prend TON apparence et, en plus de ses propres cartes, joue 5 cartes copiées dans TON deck.' },
  zeraora: { gimmick: 'Survoltage', text: 'Chaque carte qu’il joue lui donne 1 Courant : à 5 Courant, son attaque suivante frappe une fois de plus. Ses Marques te font perdre autant de PV que ta Marque totale.' },
  cremy: { gimmick: 'Voile Sucré', text: 'Une Étoile en Sucre tourne au-dessus de sa tête et frappe à chaque tour. Ses sucreries agissent tout de suite : Fraise (soin), Baie (Protection), Cœur (−1 Attaque pour toi), Étoile (dégâts), Trèfle (+1 PA), Fleur (Vampigraine), Ruban (+1 Attaque). Charmilly gagne en plus le passif de sa crème.' },
  brindibou: { gimmick: 'Visée', text: 'Un tour sur trois, il vise au lieu d’attaquer et gagne de la Visée : sa prochaine attaque l’ajoute entièrement à ses dégâts.' },
  porygon: { gimmick: 'Bad Egg', text: 'Son deck : 10 Bad Eggs tirés au hasard, des fusions de deux cartes de tout le jeu. Il évolue en Porygon2 en quart de finale, puis en Porygon-Z en finale.' },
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
export function championForm(c: CharacterId, round: number, skinId?: string, seed?: string): { dex: number; name: string; types: PokeType[] } {
  const ch = CHARACTERS[c];
  if (c === 'porygon') return { ...PORYGON_FORMS[round >= 5 ? 2 : round >= 3 ? 1 : 0], types: ['normal'] };
  // Un skin peut remplacer la lignée (Ningale → Ninjask, Arcanâme…), la forme de départ et les types
  const sk = skinId ? SKINS[c]?.find((k) => k.id === skinId) : undefined;
  const evos = sk?.evolutions ?? ch.evolutions ?? [];
  let f: { dex: number; name: string; types: PokeType[] } = { dex: ch.dex[0], name: sk?.baseForm?.name ?? ch.name, types: [...(sk?.baseForm?.types ?? ch.types)] };
  if (round >= 3 && evos.length) {
    const e = round >= 5 ? evos[evos.length - 1] : evos[0];
    f = { dex: e.dex, name: e.name, types: [...e.types] };
    // Charmilly adverse : sa crème (d'après la graine), toujours avec l'ornement Fraise
    if (c === 'cremy') f.dex = charmillyDex(championCreme(seed ?? ''), 'fraise');
  }
  return sk?.types ? { ...f, types: [...sk.types] } : f;
}

/** Pokémon qui remplissent le reste du tableau (ils ne combattent pas le joueur). */
export const BRACKET_FILLERS: number[] = [25,39,52,54,63,66,74,79,92,94,104,131,147,155,183,212,214,215,228,258,280,287,302,304,333,355,371,393,403,408,425,427,443,459];

/** Talent d'un champion selon son skin (inspiré du vrai talent du skin). */
export const CHAMPION_SKIN_TALENT: Record<string, { name: string; text: string }> = {
  shiny: { name: 'Éclat Chromatique', text: 'Tous les 3 tours, sa première carte est chromatique : valeurs doublées.' },
  primordial: { name: 'Sang Primordial', text: 'Gagne le type Dragon et commence le combat avec 2 Attaque.' },
  magma: { name: 'Justicier Cramoisi', text: 'Ses attaques t’infligent 1 Brûlure.' },
  feerique: { name: 'Peau Féerique', text: 'Ses attaques Normal deviennent Fée.' },
  alchimiste: { name: 'Alchimie', text: 'Ses Vampigraines deviennent du Poison (doublé).' },
  tisserand: { name: 'Soie Astrale', text: 'Ses cartes sont enchantées : +2 dégâts et +2 Protection.' },
  oceanique: { name: 'Gardien Océanique', text: 'Ses attaques Normal deviennent Eau, et son Bébé se protège.' },
  dragon: { name: 'Couvée Draconique', text: 'Son Bébé est un Draby : il crache un Lance-Flammes (+2 dégâts, type Feu).' },
  lanterne: { name: 'Feu des Âmes', text: 'Chaque carte qu’il joue lance aussi 2 dégâts Spectre.' },
  hisui: { name: 'Tête de Roc', text: 'Commence le combat avec 2 Défense ; ses attaques deviennent Roche.' },
  onirique: { name: 'Onirisme', text: 'Tous les 3 tours, ses attaques te plongent dans la Confusion.' },
  glitch: { name: 'Corrompu', text: 'Toutes ses cartes sont Glitchées : type, puissance et effet au hasard.' },
  nectar: { name: 'Nectar et Venin', text: 'Posipi soigne son partenaire de 3 PV à chaque tour, Négapi t’inflige 2 Poison.' },
  galar: { name: 'Mur de Glace', text: 'Ses cartes de Protection t’infligent aussi 1 Gel.' },
  ningale: { name: 'Turbo', text: 'Gagne 1 PA de plus tous les 2 tours.' },
  noel: { name: 'Esprit de Noël', text: 'Ouvre un Cadeau à chaque tour : soin, Protection ou dégâts.' },
  eclipse: { name: 'Cycle Astral', text: 'Sous la moitié de ses PV, évolue en Mentali Solaire ou en Noctali Lunaire.' },
  bhisui: { name: 'Archer d’Hisui', text: 'Ses attaques deviennent Combat et infligent 2 dégâts de plus.' },
  zhisui: { name: 'Rancœur', text: 'Gagne 1 Attaque à chaque tour où il a moins de la moitié de ses PV.' },
  flambeur: { name: 'Flambeur', text: 'Te vole 5 ₽ à chaque tour et les transforme en Protection.' },
  tag: { name: 'Lunatique', text: 'Ses cartes changent de type à chaque tour.' },
};

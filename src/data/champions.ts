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

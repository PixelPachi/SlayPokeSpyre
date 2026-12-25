// Partie personnalisée et Run du jour : réglages de départ (Pokémon, objets tenus, cartes, zones de chaque acte, Pokémon final).
import type { CharacterId } from './model';
import { Rng } from './rng';
import { zonesOfAct } from '../data/zones';
import { allRelics } from '../data/relics';
import { rewardPool } from '../data/cards';
import { CHARACTERS } from '../data/characters';

/** Pokémon jouables (Run du jour : le même pour tout le monde, débloqué ou non). */
export const DAILY_ROSTER: CharacterId[] = ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy'];

/** Réglages d'une partie personnalisée ou de la Run du jour. */
export interface CustomSetup {
  /** Zone choisie pour les actes 1, 2 et 3 (null : au hasard). */
  zones: (string | null)[];
  /** Objets tenus en plus au départ (3 au plus). */
  relics: string[];
  /** Sans l'objet de départ du Pokémon. */
  noStarter: boolean;
  /** Cartes ajoutées au deck de départ. */
  cards?: string[];
  /** Pokémon qui remplace Dialga Primal au sommet (id d'ennemi), ou un Pokémon jouable en champion. */
  finalBoss?: string;
  finalChampion?: CharacterId;
}

export interface DailySetup extends CustomSetup {
  date: string;
  seed: string;
  character: CharacterId;
}

/** Date du jour (heure locale), « 2026-12-25 ». */
export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Pokémon qui peuvent remplacer Dialga Primal dans la Run du jour (ou 'champion' : un Pokémon jouable). */
const DAILY_FINALS = ['dialga-primal', 'palkia-rush', 'giratina-originel', 'ethernatos', 'champion'] as const;

/** Numéro du jour (jours depuis le 1er janvier 2026). */
function dayNumber(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 1)) / 86400000);
}

/** Pokémon final du jour : chaque bloc de 5 jours passe par les 5 possibilités, dans un ordre mélangé (jamais deux fois de suite). */
export function dailyFinal(date: string): (typeof DAILY_FINALS)[number] {
  const n = dayNumber(date), k = DAILY_FINALS.length;
  const block = Math.floor(n / k);
  const order = (b: number) => new Rng(`jour-final:${b}`).shuffle([...DAILY_FINALS]);
  // Pas deux fois le même d'un bloc à l'autre (dernier jour d'un bloc, premier du suivant)
  const adjusted = (b: number): string[] => {
    let cur = order(b);
    if (b > 0) { const prev = adjusted(b - 1); if (cur[0] === prev[k - 1]) cur = [...cur.slice(1), cur[0]]; }
    return cur;
  };
  const cur = adjusted(Math.max(0, block));
  return cur[((n % k) + k) % k] as (typeof DAILY_FINALS)[number];
}

/** Objets qu'un Pokémon peut tenir au départ (hors objets de départ, de gardien et de quête). */
export function startRelicPool(c: CharacterId, withGuardian = true): string[] {
  return allRelics().filter((r) => (r.owner === 'commun' || r.owner === c || (r.shared && r.owner === 'evenement'))
    && r.rarity !== 'depart' && r.rarity !== 'quete' && (withGuardian || r.rarity !== 'gardien') && !r.champion).map((r) => r.id);
}

/** La Run du jour : tirée depuis la date, la même pour tout le monde. */
export function dailySetup(date = todayKey()): DailySetup {
  const rng = new Rng(`jour:${date}`);
  const character = rng.pick(DAILY_ROSTER);
  const zones = [1, 2, 3].map((a) => rng.pick(zonesOfAct(a)).id);
  const pool = startRelicPool(character, false);
  const relics: string[] = [];
  const nRel = rng.int(1, 2);
  while (relics.length < nRel && pool.length) relics.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
  const cardPool = rewardPool(character).filter((d) => !d.skin && !d.eeveeForm && !/-(ch|nn|br)-/.test(d.id)).map((d) => d.id);
  const cards: string[] = [];
  // (Quelorior n'apprend pas de cartes : il les copie)
  while (character !== 'quelorior' && cards.length < 2 && cardPool.length) cards.push(cardPool.splice(rng.int(0, cardPool.length - 1), 1)[0]);
  const final: string = dailyFinal(date);
  const champ = final === 'champion' ? rng.pick(DAILY_ROSTER.filter((x) => x !== character)) : undefined;
  return {
    date, seed: `JOUR-${date}`, character, zones, relics, cards, noStarter: rng.next() < 0.2,
    ...(champ ? { finalChampion: champ } : final !== 'dialga-primal' ? { finalBoss: final } : {}),
  };
}

/** Nom du Pokémon final d'une partie (pour les écrans de présentation). */
export function finalName(s: CustomSetup, enemyName: (id: string) => string): string {
  if (s.finalChampion) return `${CHARACTERS[s.finalChampion].name} (champion)`;
  return enemyName(s.finalBoss ?? 'dialga-primal');
}

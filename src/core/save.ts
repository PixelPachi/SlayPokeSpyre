// Progression sauvegardée dans le navigateur (EXP de chaque Pokémon).
import { EEVEE_EVOS } from '../data/evoli';
import type { CharacterId } from './model';
import { levelFor, unlockedCards, unlockedRelics } from '../data/unlocks';
import { championCards } from '../data/cards-tournoi';
import { nuitCards } from '../data/cards-nuit';
import { rushCards } from '../data/cards-rush';
import { SKINS, killKey, type SkinDef, type SkinStat } from '../data/skins';

/** Tests du Multijoueur dans deux onglets : « ?coop-test&slot=b » donne à chaque onglet sa propre sauvegarde. */
const SLOT = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('slot') : null;
const KEY = `slaypokespyre-save-v1${SLOT ? `-${SLOT}` : ''}`;

export interface SaveData {
  exp: Partial<Record<CharacterId, number>>;
  /** Ascension : plus haut niveau débloqué par Pokémon (0 = seulement la difficulté normale), et dernier niveau choisi. */
  ascension?: Partial<Record<CharacterId, number>>;
  ascChosen?: Partial<Record<CharacterId, number>>;
  runs: number;
  /** Personnages jouables (Riolu au départ). */
  characters?: CharacterId[];
  /** Pokédex : n° des Pokémon croisés en combat, et de ceux croisés en chromatique. */
  seen?: number[];
  seenShiny?: number[];
  /** Statistiques cumulées sur toutes les runs, par personnage (objectifs des skins). */
  stats?: Partial<Record<CharacterId, Partial<Record<SkinStat, number>>>>;
  /** Statistiques de l'Historique : parties et victoires par Pokémon, cartes jouées, Pokémon qui t'ont mis K.O. */
  playStats?: PlayStats;
  /** Skin choisi pour chaque personnage. */
  skins?: Partial<Record<CharacterId, string>>;
  /** Gardiens vaincus par personnage (ids). */
  beaten?: Partial<Record<CharacterId, string[]>>;
  /** Les 5 dernières parties (la plus récente en premier). */
  history?: RunRecord[];
  /** Galerie des champions : tes victoires au Tournoi des Champions (la plus récente = Champion en titre). */
  tournoiGallery?: RunRecord[];
  /** Boss Rush : dernières runs et records par Pokémon (meilleur score, meilleur chrono en victoire). */
  rushHistory?: RunRecord[];
  rushBest?: Partial<Record<CharacterId, { score: number; scoreDate: number; scoreSkin?: string; time?: number; timeDate?: number; runs: number; wins: number }>>;
  /** Succès obtenus (date d'obtention). */
  achievements?: Record<string, number>;
  /** Déblocage de M. Mime : murs de 7 tours déjà posés. */
  walls7?: { protection?: boolean; lumiere?: boolean };
  /** M. Mime : murs posés (Mur Protection ou Mur Lumière), toutes runs confondues. */
  wallsPosed?: number;
  /** Complétion : runs gagnées par personnage (« riolu ») et par skin (« riolu:magma ») → date de la 1re victoire (0 = date inconnue). */
  completions?: Record<string, number>;
  /** Étal de Quelorior : ses 3 dernières toiles vendues (achetables par tous au Marché Kecleon). */
  toiles?: { defId: string; upgraded: boolean }[];
  /** Album photo : les moments forts de tes runs (le plus récent en premier). */
  album?: AlbumEntry[];
  /** Album : plus gros coup jamais porté, et gardiens déjà photographiés. */
  bestHit?: number;
  albumBosses?: string[];
  /** Album : records déjà photographiés (cartes jouées en un tour, Protection). */
  bestCombo?: number;
  bestBlock?: number;
  /** Pension : la carte laissée « pour plus tard » (gardée d'une run à l'autre, +1 à chaque visite d'une Pension). */
  pensionCard?: PensionCard;
  /** Boss Rush remportés (Palkia vaincu), tous Pokémon confondus. */
  rushWins?: number;
  /** Multijoueur : runs gagnées à deux (Dialga Primal apaisé). */
  coopWins?: number;
  /** Paralysie infligée aux ennemis, toutes runs confondues (déblocage de Zeraora à 30). */
  paralysisInflicted?: number;
  /** Pokémon de type Vol mis K.O. (toutes runs) : débloque Brindibou à 20. */
  volKos?: number;
  /** Baies mangées (toutes runs) : débloque Crèmy à 15. */
  berriesEaten?: number;
  /** Tournois des Champions gagnés (tous Pokémon confondus). */
  tournoiWins?: number;
  /** Dernier vainqueur du tournoi : il devient le Champion en titre jusqu'à la prochaine victoire. */
  tournoiChampion?: import('./tournoi').TournoiChampion;
  /** La Nuit Noire remportée (Éthernatos vaincu), tous Pokémon confondus : débloque le Champignon Dynamax. */
  nuitWins?: number;
  /** Run du jour : résultat par date (meilleur résultat, nombre d'essais). */
  daily?: Record<string, { victory: boolean; floor: number; tries: number }>;
  /** Parties personnalisées terminées (victoire). */
  persoWins?: number;
  /** Cartes Solaires ou Lunaires jouées, tous Pokémon confondus (skin Évoli Éclipse). */
  astralPlayed?: number;
}

export interface PlayStats {
  chars: Partial<Record<CharacterId, { runs: number; wins: number; best: number }>>;
  modes: Record<string, { runs: number; wins: number }>;
  /** Nombre de fois que chaque carte a été jouée. */
  cards: Record<string, number>;
  /** Pokémon du combat perdu (nom) : combien de fois ils ont mis fin à une partie. */
  killers: Record<string, { n: number; dex: number }>;
  /** Gardiens vaincus (id ennemi). */
  bosses: Record<string, number>;
  /** Totaux */
  combats: number;
  floors: number;
  since: number;
}

/** Note une partie terminée dans les Statistiques (hors partie personnalisée). */
export function recordPlayStats(s: SaveData, r: RunRecord, played: Record<string, number>, bossIds: string[], combats: number): void {
  if (r.mode === 'perso') return;
  const st = (s.playStats ??= { chars: {}, modes: {}, cards: {}, killers: {}, bosses: {}, combats: 0, floors: 0, since: Date.now() });
  const won = r.victory || !!r.cleared;
  const c = (st.chars[r.character] ??= { runs: 0, wins: 0, best: 0 });
  c.runs++; if (won) c.wins++; c.best = Math.max(c.best, r.floor);
  const m = (st.modes[r.mode ?? 'ascension'] ??= { runs: 0, wins: 0 });
  m.runs++; if (won) m.wins++;
  for (const [id, n] of Object.entries(played)) st.cards[id] = (st.cards[id] ?? 0) + n;
  if (!r.victory) for (const k of r.killedBy) { const e = (st.killers[k.name] ??= { n: 0, dex: k.dex }); e.n++; }
  for (const id of bossIds) st.bosses[id] = (st.bosses[id] ?? 0) + 1;
  st.combats += combats;
  st.floors += r.floor;
  writeSave(s);
}

export interface RunRecord {
  date: number;
  character: CharacterId;
  form: string;
  skin?: string;
  victory: boolean;
  /** Mode de jeu (Boss Rush : ne compte pas comme une run gagnée de l'Ascension). */
  mode?: 'ascension' | 'rush' | 'tournoi' | 'nuit' | 'perso' | 'jour';
  /** Dialga Primal apaisé (même si la run s'est terminée dans l'acte secret) : compte pour la complétion. */
  cleared?: boolean;
  floor: number;
  act: number;
  zone: string;
  /** Pokémon du dernier combat (ceux qui t'ont mis K.O. en cas de défaite). */
  killedBy: { name: string; dex: number }[];
  deck: { id: string; up: boolean }[];
  relics: string[];
  berries: string[];
  exp: number;
  seed: string;
  maxHp: number;
  /** Boss Rush : score, chrono (ms) et étape atteinte. */
  rushScore?: number;
  rushTime?: number;
  rushStep?: number;
  /** Multijoueur : le Pokémon du partenaire. */
  coopWith?: string;
}

export function addHistory(s: SaveData, r: RunRecord): void {
  // Tournoi des Champions : seuls les vainqueurs vont dans la Galerie des champions (l'historique classique reste léger)
  if (r.mode === 'tournoi') {
    if (r.victory) s.tournoiGallery = [r, ...(s.tournoiGallery ?? [])].slice(0, 30);
    writeSave(s);
    return;
  }
  // Boss Rush : son propre onglet (10 dernières runs) et les records par Pokémon
  if (r.mode === 'rush') {
    s.rushHistory = [r, ...(s.rushHistory ?? [])].slice(0, 10);
    const b = ((s.rushBest ??= {})[r.character] ??= { score: 0, scoreDate: 0, runs: 0, wins: 0 });
    b.runs++;
    if (r.victory) b.wins++;
    if ((r.rushScore ?? 0) > b.score) { b.score = r.rushScore ?? 0; b.scoreDate = r.date; b.scoreSkin = r.skin; }
    if (r.victory && r.rushTime && (!b.time || r.rushTime < b.time)) { b.time = r.rushTime; b.timeDate = r.date; }
    writeSave(s);
    return;
  }
  s.history = [r, ...(s.history ?? [])].slice(0, 5);
  if ((r.victory || r.cleared) && r.mode !== 'perso' && r.mode !== 'jour') markCompletion(s, r.character, r.skin, r.date, r.form);
  writeSave(s);
}

/** Note une run gagnée avec ce personnage (et ce skin). */
export function markCompletion(s: SaveData, c: CharacterId, skin: string | undefined, date: number, form?: string): void {
  const comp = (s.completions ??= {});
  comp[c] ??= date;
  if (skin && skin !== 'normal') comp[`${c}:${skin}`] ??= date;
  // Évoli : un succès par forme (évolution choisie à l'acte 2)
  const evo = c === 'evoli' ? EEVEE_EVOS.find((e) => e.name === form) : undefined;
  if (evo) comp[`evoli:forme:${evo.id}`] ??= date;
}

/** Anciennes sauvegardes : on retrouve les victoires déjà faites (historique, statistiques). */
export function backfillCompletions(s: SaveData): void {
  // Anciennes runs du Boss Rush : elles passent dans l'onglet Boss Rush
  const oldRush = (s.history ?? []).filter((r) => r.mode === 'rush');
  if (oldRush.length) {
    s.history = (s.history ?? []).filter((r) => r.mode !== 'rush');
    s.rushHistory = [...(s.rushHistory ?? []), ...oldRush].sort((a, b) => b.date - a.date).slice(0, 10);
  }
  for (const r of s.history ?? []) if ((r.victory || r.cleared) && r.mode !== 'rush' && r.mode !== 'perso' && r.mode !== 'jour') markCompletion(s, r.character, r.skin, r.date, r.form);
  for (const [c, st] of Object.entries(s.stats ?? {})) if ((st?.wins ?? 0) > 0) (s.completions ??= {})[c] ??= 0;
}

export function statOf(s: SaveData, c: CharacterId, stat: SkinStat): number {
  if (stat === 'astral') return s.astralPlayed ?? 0; // cartes Solaires / Lunaires jouées, tous Pokémon confondus
  return s.stats?.[c]?.[stat] ?? 0;
}

/** Gardiens déjà vaincus avec ce personnage (toutes runs confondues). */
export function beatenBosses(s: SaveData, c: CharacterId): string[] {
  return s.beaten?.[c] ?? [];
}

/** K.O. comptés pour l'objectif d'un skin. Plusieurs types : au moins le meilleur compteur d'un seul type
 *  (garde la progression faite avant que ce compteur combiné existe), sans compter deux fois un Pokémon à double type. */
export function killCount(s: SaveData, c: CharacterId, kills: NonNullable<SkinDef['kills']>): number {
  const own = statOf(s, c, `ko-${killKey(kills.type)}`);
  return Array.isArray(kills.type) ? Math.max(own, ...kills.type.map((t) => statOf(s, c, `ko-${t}`))) : own;
}

/** Progression d'un skin : [fait, objectif]. */
export function skinProgress(s: SaveData, c: CharacterId, skin: SkinDef): [number, number] {
  const k = skin.kills ? Math.min(skin.kills.goal, killCount(s, c, skin.kills)) : 0;
  const kg = skin.kills?.goal ?? 0;
  const bn = skin.bossesNeeded ?? skin.bosses?.length ?? 0;
  if (skin.bosses) return [Math.min(bn, skin.bosses.filter((b) => beatenBosses(s, c).includes(b)).length) + k, bn + kg];
  const a = skin.also ? Math.min(skin.also.goal, statOf(s, c, skin.also.stat)) : 0;
  return [Math.min(skin.goal, statOf(s, c, skin.stat)) + a, skin.goal + (skin.also?.goal ?? 0)];
}

/** Détail lisible de la progression d'un skin (gardiens et K.O. par type). */
export function skinDetail(s: SaveData, c: CharacterId, skin: SkinDef): string {
  const parts: string[] = [];
  if (skin.maxMoney) parts.push(`record ${Math.min(skin.maxMoney, statOf(s, c, 'maxMoney'))}/${skin.maxMoney} ₽`);
  if (skin.bosses?.length) { const bn = skin.bossesNeeded ?? skin.bosses.length; parts.push(`gardiens ${Math.min(bn, skin.bosses.filter((b) => beatenBosses(s, c).includes(b)).length)}/${bn}`); }
  if (skin.kills) parts.push(`K.O. ${Math.min(skin.kills.goal, killCount(s, c, skin.kills))}/${skin.kills.goal}`);
  if (skin.also) parts.push(`${skin.stat === 'wins' ? 'victoire' : skin.stat} ${Math.min(skin.goal, statOf(s, c, skin.stat))}/${skin.goal}`, `${skin.also.label} ${Math.min(skin.also.goal, statOf(s, c, skin.also.stat))}/${skin.also.goal}`);
  if (!parts.length) { const [n, g] = skinProgress(s, c, skin); return `${n}/${g}`; }
  return parts.join(', ');
}

/** `?tous` dans l'adresse : mode essai, tout est débloqué (personnages, skins, cartes, objets, Rouages). */
export function testMode(): boolean {
  return typeof location !== 'undefined' && new URLSearchParams(location.search).has('tous');
}

export function skinUnlocked(s: SaveData, c: CharacterId, skin: SkinDef): boolean {
  if (testMode()) return true;
  const [n, goal] = skinProgress(s, c, skin);
  return n >= goal;
}

/** Skin porté (seulement s'il est débloqué). */
export function equippedSkin(s: SaveData, c: CharacterId): string | undefined {
  const id = s.skins?.[c];
  const def = SKINS[c]?.find((k) => k.id === id);
  return def && skinUnlocked(s, c, def) ? id : undefined;
}

export function equipSkin(s: SaveData, c: CharacterId, id: string | undefined): void {
  s.skins = { ...s.skins, [c]: id };
  writeSave(s);
}

/** Ajoute les statistiques d'une run ; renvoie les skins qui viennent d'être débloqués. */
export function recordRunStats(s: SaveData, c: CharacterId, add: Partial<Record<SkinStat, number>>, bossIds: string[] = []): SkinDef[] {
  const before = (SKINS[c] ?? []).filter((k) => skinUnlocked(s, c, k)).map((k) => k.id);
  const cur = { ...s.stats?.[c] };
  if (new Date().getMonth() === 11) cur.decembre = (cur.decembre ?? 0) + 1; // skin de saison (Munja Noël)
  for (const [k, v] of Object.entries(add)) cur[k as SkinStat] = k === 'maxMoney' ? Math.max(cur.maxMoney ?? 0, v ?? 0) : (cur[k as SkinStat] ?? 0) + (v ?? 0);
  s.stats = { ...s.stats, [c]: cur };
  s.beaten = { ...s.beaten, [c]: [...new Set([...beatenBosses(s, c), ...bossIds])] };
  writeSave(s);
  return (SKINS[c] ?? []).filter((k) => skinUnlocked(s, c, k) && !before.includes(k.id));
}

const RUN_KEY = `slaypokespyre-run-v1${SLOT ? `-${SLOT}` : ''}`;

/** Sauvegarde automatique de la run en cours. */
export function saveRun(data: unknown): void {
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify(data));
  } catch {
    // stockage indisponible
  }
}

export function loadRunData(): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearRun(): void {
  try {
    localStorage.removeItem(RUN_KEY);
  } catch {
    // stockage indisponible
  }
}

/** Note les Pokémon croisés (Glossaire). */
export function recordEncounter(s: SaveData, list: { dex: number; shiny: boolean }[]): void {
  const seen = new Set(s.seen ?? []);
  const shiny = new Set(s.seenShiny ?? []);
  let changed = false;
  for (const e of list) {
    if (!seen.has(e.dex)) { seen.add(e.dex); changed = true; }
    if (e.shiny && !shiny.has(e.dex)) { shiny.add(e.dex); changed = true; }
  }
  if (!changed) return;
  s.seen = [...seen];
  s.seenShiny = [...shiny];
  writeSave(s);
}

/** Fichier de sauvegarde complet (progression + run en cours), pour l'exporter ou l'importer. */
export function exportAll(s: SaveData): string {
  return JSON.stringify({ game: 'SlayPokeSpyre', version: 1, date: new Date().toISOString(), save: s, run: loadRunData() }, null, 1);
}

export function importAll(text: string): boolean {
  try {
    const d = JSON.parse(text);
    if (d.game !== 'SlayPokeSpyre' || !d.save) return false;
    localStorage.setItem(KEY, JSON.stringify(d.save));
    if (d.run) localStorage.setItem(RUN_KEY, JSON.stringify(d.run));
    else localStorage.removeItem(RUN_KEY);
    return true;
  } catch {
    return false;
  }
}

/** Rappel pour les écrans qui veulent noter une rencontre sans connaître la sauvegarde. */
export const saveHooks: {
  encounter?: (list: { dex: number; shiny: boolean }[]) => void;
  /** Étal de Quelorior (toiles vendues, gardées d'une run à l'autre). */
  toiles?: { list: () => { defId: string; upgraded: boolean }[]; sell: (c: { defId: string; upgraded: boolean }) => void; buy: (i: number) => void };
  /** Pension : la carte laissée pour plus tard (lire, poser, reprendre). */
  pension?: { get: () => PensionCard | undefined; set: (c: PensionCard | undefined) => void };
  /** Album photo : un souvenir ajouté depuis un écran de la run (Pension…). */
  album?: (e: Omit<AlbumEntry, 'date'>) => void;
} = {};

/** Un souvenir de l'album photo. */
export interface AlbumEntry {
  date: number;
  kind: 'shiny' | 'record' | 'gardien' | 'victoire' | 'perso' | 'quete' | 'skin' | 'intact' | 'pension' | 'combo' | 'forteresse';
  title: string;
  text: string;
  /** Image : sprite (chemin dans public/) ou carte (id), selon `card`. */
  img: string;
  card?: boolean;
  char?: string;
  /** Illustration du souvenir (nom dans src/assets/album), à la place de l'image. */
  scene?: string;
}
export const ALBUM_MAX = 300;
/** Ajoute un souvenir en tête de l'album. */
export function addAlbum(s: SaveData, e: Omit<AlbumEntry, 'date'>): void {
  s.album = [{ ...e, date: Date.now() }, ...(s.album ?? [])].slice(0, ALBUM_MAX);
}

/** Carte laissée à la Pension : sa carte d'origine, ses améliorations gagnées, la dernière visite comptée. */
export interface PensionCard { defId: string; upgraded: boolean; level: number; from?: string; visit?: string }

/** Une visite de plus : la carte gagne une amélioration (la 1re la rend « + », les suivantes +1 à toutes ses valeurs). */
export function pensionVisit(c: PensionCard, visitKey: string): PensionCard {
  if (c.visit === visitKey) return c;
  return { ...c, level: c.level + 1, visit: visitKey };
}

/** La carte telle qu'on la récupère : améliorée, puis « garde:N: » pour les niveaux en plus. */
export function pensionResult(c: PensionCard): { defId: string; upgraded: boolean } {
  let n = c.level;
  let upgraded = c.upgraded;
  if (!upgraded && n > 0) { upgraded = true; n--; }
  const m = /^garde:(\d+):(.+)$/.exec(c.defId);
  const base = m ? m[2] : c.defId;
  const total = (m ? parseInt(m[1], 10) : 0) + n;
  return { defId: total > 0 ? `garde:${total}:${base}` : base, upgraded };
}

/** Personnages jouables. `?tous` dans l'adresse les débloque tous (pour tester). */
export function playableCharacters(s: SaveData): CharacterId[] {
  if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('tous')) {
    return ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy', 'porygon'];
  }
  // Munja : débloqué par une victoire à 1 PV (le succès « Sur le fil » obtenu avant compte aussi)
  const munja = s.achievements?.kamikaze && !(s.characters ?? []).includes('munja') ? ['munja' as CharacterId] : [];
  // M. Mime : 5 murs posés (un ancien mur de 7 tours réussi compte aussi)
  const mime = ((s.wallsPosed ?? 0) >= 5 || s.walls7?.protection || s.walls7?.lumiere) && !(s.characters ?? []).includes('mime') ? ['mime' as CharacterId] : [];
  return ['riolu', ...(s.characters ?? []).filter((c) => c !== 'riolu'), ...munja, ...mime];
}

/** Débloque les personnages : gardien de l'acte 1 → Vipélierre, la tour gagnée avec Riolu, Vipélierre et Caninos → Posipi & Négapi, acte 2 → Kangourex, sommet atteint → Caninos, Dialga Primal apaisé → Mew. */
export function unlockCharacters(s: SaveData, bosses: number, victory: boolean, arceus = false): CharacterId[] {
  const want: CharacterId[] = [];
  if (bosses >= 1) want.push('vipelierre');
  // Posipi & Négapi : avoir gagné la tour (apaisé Dialga Primal) avec Riolu, Vipélierre et Caninos
  if ((['riolu', 'vipelierre', 'caninos'] as CharacterId[]).every((c) => beatenBosses(s, c).includes('dialga-primal'))) want.push('duo');
  if (bosses >= 2) want.push('kangourex');
  if (bosses >= 3) want.push('caninos'); // atteindre le sommet
  if (victory) want.push('mew'); // apaiser Dialga Primal
  if (arceus) want.push('quelorior'); // vaincre Arceus dans la Salle Originelle
  const have = new Set(s.characters ?? []);
  const fresh = want.filter((c) => !have.has(c));
  if (fresh.length) {
    s.characters = [...have, ...fresh];
    writeSave(s);
  }
  return fresh;
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s: SaveData = { exp: {}, runs: 0, ...JSON.parse(raw) }; backfillCompletions(s); return s; }
  } catch {
    // stockage indisponible : progression non sauvegardée
  }
  return { exp: {}, runs: 0 };
}

export function writeSave(s: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // stockage indisponible
  }
}

export function characterLevel(s: SaveData, c: CharacterId): number {
  if (testMode()) return 99;
  return levelFor(s.exp[c] ?? 0);
}

/** Le Tournoi des Champions a été gagné avec ce Pokémon (cartes et Ruban de Champion débloqués). */
export function tournoiWon(s: SaveData, c: CharacterId): boolean {
  return testMode() || s.completions?.[`${c}:tournoi`] !== undefined;
}

/** Éthernatos a été vaincu avec ce Pokémon (cartes de la Nuit Noire débloquées). */
export function nuitWon(s: SaveData, c: CharacterId): boolean {
  return testMode() || s.completions?.[`${c}:nuit`] !== undefined;
}

/** Le Boss Rush a été remporté avec ce Pokémon (cartes du Boss Rush débloquées). */
export function rushWon(s: SaveData, c: CharacterId): boolean {
  return testMode() || s.completions?.[`${c}:boss-rush`] !== undefined;
}

const RUBANS: Record<CharacterId, string> = {
  riolu: 'ruban-aura', vipelierre: 'ruban-sylvestre', kangourex: 'ruban-maternel', caninos: 'ruban-flamboyant', mew: 'ruban-ancestral',
  quelorior: 'ruban-artiste', duo: 'ruban-jumeaux', mime: 'ruban-scene', munja: 'ruban-spectral', zorua: 'ruban-illusion', evoli: 'ruban-evolution', zeraora: 'ruban-plasma', brindibou: 'ruban-plume', cremy: 'ruban-sucre',
} as Record<CharacterId, string>;
export const championRelic = (c: CharacterId): string | undefined => RUBANS[c];

function ownUnlocks(s: SaveData, c: CharacterId): string[] {
  return [...unlockedCards(c, characterLevel(s, c)), ...(tournoiWon(s, c) ? championCards(c) : []), ...(nuitWon(s, c) ? nuitCards(c) : []), ...(rushWon(s, c) ? rushCards(c) : [])];
}

export function characterUnlocks(s: SaveData, c: CharacterId): string[] {
  if (c !== 'mew') return ownUnlocks(s, c);
  // Gène ancestral : Mew a ses cartes et celles que chaque personnage a débloquées
  const all: CharacterId[] = ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy'];
  return all.flatMap((ch) => ownUnlocks(s, ch));
}

export function characterRelics(s: SaveData, c: CharacterId): string[] {
  const r = championRelic(c);
  return [...unlockedRelics(c, characterLevel(s, c)), ...(r && tournoiWon(s, c) ? [r] : [])];
}

/** Ajoute l'EXP d'une run ; renvoie les niveaux gagnés, les cartes et les objets débloqués. */
export function grantExp(s: SaveData, c: CharacterId, gained: number): { before: number; after: number; newCards: string[]; newRelics: string[] } {
  const before = characterLevel(s, c);
  const oldCards = new Set(characterUnlocks(s, c));
  const oldRelics = new Set(characterRelics(s, c));
  s.exp[c] = (s.exp[c] ?? 0) + gained;
  s.runs++;
  writeSave(s);
  const after = characterLevel(s, c);
  return {
    before, after,
    newCards: characterUnlocks(s, c).filter((id) => !oldCards.has(id)),
    newRelics: characterRelics(s, c).filter((id) => !oldRelics.has(id)),
  };
}

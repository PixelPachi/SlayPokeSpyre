import type { PokeType } from './types';
import { UNREMOVABLE } from '../data/cards-spiritomb';
import { primordialTypes, skinDef } from '../data/skins';
// État d'une run : carte de l'acte, deck, PV, Pokédollars (sections 3 et 6 du GDD).
import type { Form, Card, CardDef, CharacterId, DuoSide, EeveeEvo } from './model';
import { EEVEE_EVOS, eeveeEvo } from '../data/evoli';
import { charmillyDex, ORN_IDS, type CremeId, type OrnId } from '../data/cremy';

/** Rappels vers l'interface (Duo : choisir qui tient un nouvel objet). */
export const runHooks: { porygon?: (run: Run) => void; relicPicked?: (run: Run, id: string) => void; fightEnded?: (run: Run) => void; capsule?: (run: Run) => void } = {};
import { Rng } from './rng';
import { BERRIES, MAX_BERRIES } from '../data/berries';
import { NEMESIS_OF } from '../data/enemies-nemesis';
import { copyId, isCopy } from '../data/copies';
import { allCards, cardDef, chromaId, CURSES as CURSES_RUN, ENCHANTS, enchantId, isBadEgg, neutralPool, randomBadEgg, rewardPool, rollEnchant } from '../data/cards';
import { COOP_CARDS } from '../data/cards-neutres';
import { CHARACTERS, PORYGON_FORMS } from '../data/characters';
import { type ZoneDef, ZONES, zonesOfAct, RUSH_ZONE, TOURNOI_ZONE, NUIT_ZONE } from '../data/zones';
import { drawFoes } from './tournoi';
import { ULTRA_RULES, ultraRuleOf, type UltraRuleId } from '../data/zone-rules';
import { allRelics, COOP_RELIC_UNLOCKS, type RelicRarity } from '../data/relics';

export type NodeType = 'combat' | 'evenement' | 'centre' | 'boutique' | 'elite' | 'tresor' | 'coffre' | 'pension' | 'ct' | 'boss' | 'legende';

export interface MapNode {
  row: number;
  col: number;
  type: NodeType;
  /** Colonnes des nœuds reliés à l'étage du dessus. */
  next: number[];
  /** Petit décalage visuel pour un tracé moins rigide. */
  dx: number;
  dy: number;
  /** La Nuit Noire : le légendaire qui garde ce nœud (embranchement du milieu de la carte). */
  legend?: 'zacian' | 'zamazenta';
}

export const MAP_ROWS = 15;
/** Grotte Termi : PV max par Cellule Zygarde, et Cellules pour obtenir la carte signature de Zygarde. */
export const CELL_HP = 2;
export const CELLS_FOR_CARD = 7;
export const ZYGARDE_CARD = copyId('zygarde', 'force-chtonienne');
export const MAP_COLS = 7;
const PATHS = 6;
/** Rangée du gardien de la carte (au-delà de toutes les rangées, même sur la grande carte de la Nuit Noire). */
export const BOSS_ROW = 99;
/** Dernier acte : le sommet de la Tour du Temps (acte 4), avec Dialga Primal. */
export const LAST_ACT = 4;
/** PA de départ et maximum (les reliques de gardien donnent +1 PA chacune). */
export const BASE_PA = 3;
export const MAX_PA = 5;
/** Acte secret après Dialga (Rouage du Temps + Rouage de l'Espace) : la Salle Originelle, avec Arceus. */
export const SECRET_ACT = 5;
/** Étages de la carte de l'acte secret (plus courte que les autres). */
export const SECRET_ROWS = 8;
/** Le sommet n'a pas de carte : Noctunoir, un Centre Pokémon, le Marché Kecleon, puis Dialga Primal. */
export const SUMMIT_STEPS = ['elite', 'centre', 'boutique', 'boss'] as const;

/** Boss Rush : 3 sections (3 dominants, un gardien, Kecleon, Centre, 2 événements), puis Kecleon, Centre et Palkia. */
export type RushStep = 'elite' | 'boss' | 'boutique' | 'centre' | 'evenement' | 'final';
export const RUSH_STEPS: { type: RushStep; act: number }[] = [1, 2, 3].flatMap((act) => [
  ...(['elite', 'elite', 'elite', 'boss', 'boutique', 'centre'] as RushStep[]).map((type) => ({ type, act })),
  ...(act < 3 ? (['evenement', 'evenement'] as RushStep[]).map((type) => ({ type, act })) : []),
]).concat([{ type: 'final', act: 3 }]);

/** Parts du GDD (le trésor et le Centre Pokémon d'avant-boss sont placés à part). */
const WEIGHTS: [NodeType, number][] = [
  ['combat', 40], ['evenement', 20], ['centre', 11], ['boutique', 5], ['elite', 8], ['coffre', 6], ['pension', 4], ['ct', 4],
];

/** Carte à embranchements façon Slay the Spire : chemins qui montent sans se croiser. */
export function generateMap(rng: Rng, ROWS = MAP_ROWS, eliteMul = 1): MapNode[][] {
  const grid: (MapNode | null)[][] = Array.from({ length: ROWS }, () => Array(MAP_COLS).fill(null));
  const edges: [number, number, number][] = []; // [rang, colonne de départ, colonne d'arrivée]
  const node = (r: number, c: number) =>
    (grid[r][c] ??= { row: r, col: c, type: 'combat', next: [], dx: rng.int(-16, 16), dy: rng.int(-10, 10) });

  let firstStart = -1;
  for (let p = 0; p < PATHS; p++) {
    let c = rng.int(0, MAP_COLS - 1);
    if (p === 1) while (c === firstStart) c = rng.int(0, MAP_COLS - 1); // au moins 2 départs différents
    if (p === 0) firstStart = c;
    node(0, c);
    for (let r = 0; r < ROWS - 1; r++) {
      const options = [c - 1, c, c + 1].filter((n) => n >= 0 && n < MAP_COLS).filter(
        (n) => !edges.some(([er, a, b]) => er === r && ((a < c && b > n) || (a > c && b < n))),
      );
      const n = options.length ? rng.pick(options) : c;
      if (!edges.some(([er, a, b]) => er === r && a === c && b === n)) edges.push([r, c, n]);
      const from = node(r, c);
      if (!from.next.includes(n)) from.next.push(n);
      node(r + 1, n);
      c = n;
    }
  }

  const rows = grid.map((row) => row.filter((n): n is MapNode => n !== null));
  const parents = (n: MapNode) => (n.row === 0 ? [] : rows[n.row - 1].filter((p) => p.next.includes(n.col)));

  let chests = 0;
  for (const row of rows) {
    for (const n of row) {
      if (n.row === 0) n.type = 'combat';
      else if (n.row === (ROWS === MAP_ROWS ? 8 : Math.floor(ROWS / 2))) n.type = 'tresor';
      else if (n.row === ROWS - 1) n.type = 'centre';
      else {
        for (let tries = 0; tries < 30; tries++) {
          const t = rng.weighted(WEIGHTS.map(([type, weight]) => ({ type, weight: type === 'elite' ? weight * eliteMul : weight }))).type;
          if ((t === 'elite' || t === 'centre') && n.row < (ROWS === MAP_ROWS ? 5 : 2)) continue; // pas avant le 6e étage
          if ((t === 'pension' || t === 'ct') && n.row < 3) continue;
          if (t === 'coffre' && chests >= 2) continue; // 2 coffres au plus par acte
          if (t === 'centre' && n.row === ROWS - 2) continue; // le 15e est déjà un Centre
          if ((t === 'centre' || t === 'boutique' || t === 'elite' || t === 'coffre' || t === 'pension' || t === 'ct') && parents(n).some((p) => p.type === t)) continue;
          n.type = t;
          if (t === 'coffre') chests++;
          break;
        }
      }
    }
  }
  for (const row of rows) row.sort((a, b) => a.col - b.col);
  return rows;
}

/** La Nuit Noire : 10 étages, l'embranchement Zacian / Zamazenta, puis 10 étages jusqu'à Éthernatos. */
export const NUIT_HALF = 10;
export const NUIT_LEGEND_ROW = NUIT_HALF;
/** Étages de chaque moitié où toutes les cases sont des dominants Gigamax (au moins 2 sur chaque chemin). */
const NUIT_ELITE_ROWS = [3, 7];
export function generateNuitMap(rng: Rng): MapNode[][] {
  const half = (offset: number) => generateMap(rng, NUIT_HALF).map((row) => row.map((n) => {
    const m = { ...n, row: n.row + offset };
    if (NUIT_ELITE_ROWS.includes(n.row)) m.type = 'elite';
    else if (m.type === 'elite') m.type = 'combat';
    return m;
  }));
  const first = half(0);
  const second = half(NUIT_HALF + 1);
  const legends: MapNode[] = [
    { row: NUIT_LEGEND_ROW, col: 1, type: 'legende', legend: 'zacian', next: [], dx: 0, dy: 0 },
    { row: NUIT_LEGEND_ROW, col: 5, type: 'legende', legend: 'zamazenta', next: [], dx: 0, dy: 0 },
  ];
  // Dernier étage de la première moitié → Zacian (à gauche) ou Zamazenta (à droite) ; le milieu peut choisir
  for (const n of first[first.length - 1]) n.next = n.col < 3 ? [1] : n.col > 3 ? [5] : [1, 5];
  const entry = second[0];
  legends[0].next = entry.filter((n) => n.col <= 3).map((n) => n.col);
  legends[1].next = entry.filter((n) => n.col >= 3).map((n) => n.col);
  if (!legends[0].next.length) legends[0].next = [entry[0].col];
  if (!legends[1].next.length) legends[1].next = [entry[entry.length - 1].col];
  return [...first, legends, ...second];
}

/** Carte à recul : elle fait perdre des PV à son lanceur (Damoclès, Fracass'Tête, Bélier, Bœuf Fonceur…). */
export function hasRecoil(c: CardDef): boolean {
  const all = [...c.effects, ...(c.upgrade?.effects ?? [])];
  return all.some((e) => e.kind === 'perte-pv' || e.kind === 'auto-degats' || (e.kind === 'degats' && !!e.recul));
}

export class Run {
  readonly rng: Rng;
  readonly character: CharacterId;
  private _hp = 0;
  private _maxHp = 1;
  /** PV max (Munja : toujours 1, rien ne peut les augmenter ni les baisser). */
  get maxHp(): number { return this._maxHp; }
  set maxHp(v: number) { this._maxHp = this.shedinja ? 1 : v; }
  /** PV actuels (Munja : 1 ; hors combat, ce qui lui ferait perdre des PV ne lui en coûte pas). */
  get hp(): number { return this._hp; }
  set hp(v: number) { this._hp = this.shedinja ? 1 : v; }
  /** Munja avec sa limite de 1 PV (pas le skin Ningale). */
  get shedinja(): boolean { return this.character === 'munja' && this.skin !== 'ningale'; }
  money = 99;
  deck: Card[] = [];
  map: MapNode[][];
  act = 1;
  /** Zone de l'acte en cours, tirée au hasard. */
  zone: ZoneDef;
  /** Nœud actuel (null avant le premier étage ; row = BOSS_ROW pour le gardien). */
  pos: { row: number; col: number } | null = null;
  visited: string[] = [];
  removals = 0; // nombre de cartes oubliées au Marché Kecleon (le prix monte)
  elitesDefeated = 0;
  /** Succès : chiens légendaires vaincus pendant la run, et plus bas pourcentage de PV en fin de combat. */
  dogsBeaten: string[] = [];
  /** Bosquet Tagué : Éclats Téra gagnés (3 = changer le type d'une carte). */
  teraShards = 0;
  /** Grotte Termi : cases de la carte qui portent une Cellule Zygarde (« rang-colonne »), et Cellules récupérées. */
  zygardeCells: string[] = [];
  cellsGot = 0;
  lowestHpPct = 100;
  bossesDefeated = 0;
  /** Pour le détail de l'EXP en fin de run. */
  combatsWon = 0;
  /** Skin du personnage (ex. « shiny »). */
  skin?: string;
  /** Objet tenu de départ de la run (celui du skin s'il en a un). */
  get startRelic(): string | undefined {
    if (this.skin === 'shiny') return 'charme-chroma';
    return skinDef(this.character, this.skin)?.relic ?? CHARACTERS[this.character].starterRelic;
  }
  duelsWon = 0;
  /** Mode de jeu : l'Ascension (la Tour du Temps) ou le Boss Rush. */
  mode: 'ascension' | 'rush' | 'tournoi' | 'nuit' | 'perso' | 'jour' = 'ascension';
  /** Niveau d'Ascension (0 à 20, aventure en solo seulement). */
  ascension = 0;
  /** Ascension 20 : le deuxième gardien de la fin de l'acte 3 (en attente), et s'il a déjà été affronté. */
  ascBoss2: string | null = null;
  ascBoss2Done = false;
  /** Multijoueur (coop) : la run se joue à deux (jamais sauvegardée dans l'emplacement de la run solo). */
  coop = false;
  /** Multijoueur : dernier acte dont la carte a été partagée. */
  coopAct = 0;
  /** Multijoueur : le Pokémon du partenaire (Historique). */
  coopWith = '';
  /** Multijoueur : objets de coopération débloqués par les succès multi. */
  coopRelics: string[] = [];
  /** Multijoueur : nombre de joueurs de la partie (2 ou 3). */
  coopN = 2;
  /** Multijoueur : ce que tu as fait pour ton allié pendant la run (récap de fin, succès). */
  coopStats: Record<string, number> = {};
  /** Partie personnalisée / Run du jour : zones imposées des actes 1 à 3, Pokémon final (à la place de Dialga Primal). */
  customZones: (string | null)[] | null = null;
  finalBoss: string | null = null;
  finalChampion: CharacterId | null = null;
  /** Run du jour : sa date (« 2026-12-25 »). */
  dailyDate: string | null = null;
  /** La Nuit Noire : le légendaire vaincu à l'embranchement, qui combat ensuite à tes côtés. */
  nuitAlly: 'zacian' | 'zamazenta' | null = null;
  /** Tournoi des Champions : tour en cours (0 à 6), adversaires tirés au début, vestiaire en attente. */
  tournoiRound = 0;
  tournoiFoes: import('./tournoi').TournoiFoe[] = [];
  tournoiVestiaire = false;
  tournoiIntroDone = false;
  tournoiHealed = false;
  /** Le tableau anime la dernière victoire (puis repasse à false). */
  tournoiAnim = false;
  /** Succès du tournoi : Infirmerie utilisée, champion chromatique battu. */
  tournoiHealUsed = false;
  tournoiShinyBeaten = false;
  tournoiRelics: string[] | undefined = undefined;
  /** Boss Rush : étape en cours, dominants et gardiens tirés au début, combat de dominant qui donne un objet (un par section). */
  rushStep = 0;
  /** Boss Rush : temps de jeu en millisecondes (chrono, en pause quand l'onglet est caché). */
  rushTime = 0;
  rushElites: string[][] = [];
  rushBosses: string[] = [];
  rushRelicAt: number[] = [];
  /** Améliorations achetées chez le Kecleon du Boss Rush (50 ₽, puis 75, 100…). */
  rushUpgrades = 0;
  rushDraftDone = false;
  rushIntroDone = false;
  /** Boss Rush : deux Baies Oran offertes avant le premier gardien. */
  rushOranDone = false;
  bossNames: string[] = [];
  bossIds: string[] = [];
  /** Chances qu'un « ? » cache autre chose qu'un événement (augmentent à chaque fois que ça n'arrive pas). */
  qFight = 0.04;
  qTreasure = 0.02;
  qShop = 0.03;
  /** Ennemis du dernier combat (pour l'historique). */
  lastEnemies: string[] = [];
  /** Résumé du dernier combat (succès) ; non sauvegardé. */
  lastFight?: import('./achievements').FightSummary;
  /** Dominants déjà affrontés : on évite de retomber sur le même. */
  elitesMet: string[] = [];
  /** Objets de départ des skins débloqués, trouvables par tous les Pokémon. */
  sharedRelics?: string[];
  /** Plus grosse réserve de Pokédollars de la run (objectif du skin Flambeur). */
  maxMoney = 0;
  /** Cartes débloquées par tous les Pokémon (skins qui ouvrent des cartes d'autres types). */
  extraUnlocked?: string[];
  /** Capsule Universelle : cartes débloquées de tous les Pokémon jouables, et skins débloqués (« perso:skin »). */
  universalCards?: string[];
  unlockedSkins?: string[];
  /** Pokémon mis K.O. par type pendant la run (objectifs de skins). */
  /** K.O. par type (« psy+tenebres » : K.O. d'un Pokémon de l'un de ces types, compté une fois). */
  typeKills: Record<string, number> = {};
  /** Cartes jouées pendant la run (par carte) : pour les Statistiques. */
  played: Record<string, number> = {};
  /** K.O. de type Vol déjà comptés pour débloquer Brindibou. */
  volCounted = 0;
  eventsSeen = 0;
  shiniesMet = 0;
  /** Statistiques cumulées des combats (écran de fin de run). */
  fightStats: { cards: Record<string, { n: number; dmg: number }>; dealt: number; taken: number; blocked: number; healed: number; maxHit: number; maxHitCard: string; turns: number; fights: number } =
    { cards: {}, dealt: 0, taken: 0, blocked: 0, healed: 0, maxHit: 0, maxHitCard: '', turns: 0, fights: 0 };

  addFightStats(f: { cards: Record<string, { n: number; dmg: number }>; dealt: number; taken: number; blocked: number; healed: number; maxHit: number; maxHitCard: string }, turns: number): void {
    const s = this.fightStats;
    for (const [k, v] of Object.entries(f.cards)) { const c = (s.cards[k] ??= { n: 0, dmg: 0 }); c.n += v.n; c.dmg += v.dmg; }
    s.dealt += f.dealt; s.taken += f.taken; s.blocked += f.blocked; s.healed += f.healed; s.turns += turns; s.fights++;
    if (f.maxHit > s.maxHit) { s.maxHit = f.maxHit; s.maxHitCard = f.maxHitCard; }
  }
  /** Objets tenus (le premier est l'objet de départ). */
  relics: string[] = [];
  private nextUid = 1;

  /** Applique le skin équipé : sprite, et (plus tard) deck / objet tenu de départ propres au skin. */
  applySkin(skin: string | undefined, def?: { deck?: string[]; relic?: string; firstCard?: string; extraCards?: string[] }): void {
    this.skin = skin;
    const ch = CHARACTERS[this.character];
    this.building = true;
    if (def?.deck?.length) { this.deck = []; for (const id of def.deck) this.addCard(id); }
    if (def?.relic) this.relics = [def.relic, ...this.relics.filter((r) => r !== ch.starterRelic)];
    if (def?.firstCard && this.deck.length) this.deck[0] = { ...this.deck[0], defId: def.firstCard, upgraded: false };
    for (const id of def?.extraCards ?? []) this.addCard(id);
    for (const k of this.deck) k.defId = this.glitchify(k.defId); // MissingNo. : le deck de départ aussi
    this.building = false;
    // Skin à PV propres (Ningale : Munja perd sa limite de 1 PV)
    const skHp = (skinDef(this.character, skin) as { maxHp?: number } | undefined)?.maxHp;
    if (skHp) { const evo = this.evolutions.filter((e) => e.act <= this.act).reduce((s, e) => s + e.hp, 0); this.maxHp = skHp + evo; this.hp = this.maxHp; }
    // Skin chromatique : le Charme Chroma remplace l'objet de départ
    if (skin === 'shiny') this.relics = ['charme-chroma', ...this.relics.filter((r) => r !== 'charme-chroma' && r !== (def?.relic ?? ch.starterRelic))];
  }

  /** Cartes débloquées par l'EXP du Pokémon (undefined = toutes). */
  constructor(
    readonly seed: string, character: CharacterId, readonly unlocked?: string[],
    /** Objets débloqués par le niveau du Pokémon (les objets communs sont toujours disponibles). */
    readonly unlockedRelics: string[] = [],
  ) {
    this.rng = new Rng(seed);
    this.character = character;
    const ch = CHARACTERS[character];
    this.hp = this.maxHp = ch.maxHp;
    this.building = true;
    for (const id of ch.starterDeck) this.addCard(id);
    // Porygon : 10 Bad Eggs au hasard
    if (character === 'porygon') for (let i = 0; i < 10; i++) this.addCard(randomBadEgg((l) => this.rng.pick(l), this.deck.map((k) => k.defId)));
    this.building = false;
    if (ch.starterRelic) this.relics.push(ch.starterRelic);
    if (character === 'duo') this.duoHp = { posipi: ch.maxHp / 2, negapi: ch.maxHp / 2 };
    this.zone = this.rng.pick(zonesOfAct(this.act));
    this.map = generateMap(this.rng);
    this.setupZone();
  }

  /** Gardien de la zone pour cette run : le gardien habituel ou un autre possible (Reshiram à la Tour Dragospire…). */
  get bossId(): string {
    if (this.mode === 'rush') return this.rushBosses[this.act - 1] ?? 'palkia-rush';
    if (this.act === LAST_ACT && this.finalBoss) return this.finalBoss; // Run du jour / partie personnalisée : un autre Pokémon que Dialga Primal
    const z = this.zone;
    if (z.rule === 'ultra') return ULTRA_RULES[this.ultraRule].boss; // Necrozma prend la forme liée à la règle

    const all = [z.boss, ...(z.altBosses ?? [])];
    if (all.length === 1) return z.boss;
    let h = 0;
    for (const ch of `${this.seed}:${z.id}`) h = (h * 31 + ch.charCodeAt(0)) | 0;
    return all[Math.abs(h) % all.length];
  }

  /** Étage de la tour, compté depuis la base (16 étages par acte, gardien compris). */
  get floor(): number {
    if (this.mode === 'rush') return this.rushStep;
    if (this.mode === 'nuit') return this.pos ? Math.min(this.pos.row, this.map.length) + 1 : 0;
    if (this.act === LAST_ACT) return (this.act - 1) * (MAP_ROWS + 1) + this.summitStep;
    if (this.act > LAST_ACT) return (LAST_ACT - 1) * (MAP_ROWS + 1) + SUMMIT_STEPS.length + (this.pos ? this.pos.row + 1 : 0);
    return (this.act - 1) * (MAP_ROWS + 1) + (this.pos ? this.pos.row + 1 : 0);
  }

  /** Lignée d'évolution (un skin peut la remplacer, ex. Arcanâme). */
  get evolutions() {
    if (this.character === 'porygon') return []; // Porygon : évolue avec ses objets (porygonEvolve)
    return skinDef(this.character, this.skin)?.evolutions ?? CHARACTERS[this.character].evolutions ?? [];
  }

  /** Stade d'évolution actuel (le Pokémon évolue au début de certains actes). */
  /** Tisserand de Soie Astrale : plusieurs enchantements par carte. */
  /** Flambeur (Quelorior) : -50 % au Marché Kecleon. */
  get gambler(): boolean { return this.character === 'quelorior' && this.skin === 'flambeur'; }

  get weaver(): boolean { return this.character === 'vipelierre' && this.skin === 'tisserand'; }

  get form(): Form {
    if (this.duoFused) return { dex: 9311, name: 'Multipi', types: ['electrik'] };
    if (this.character === 'zorua' && this.disguise) return { dex: this.disguise.dex, name: 'Zorua', types: [...this.disguise.types] };
    const ev = this.character === 'evoli' ? eeveeEvo(this.eeveeEvo) : undefined;
    if (ev) return { dex: ev.dex, name: ev.name, types: [ev.type] };
    if (this.character === 'cremy' && this.cremyCreme && this.act >= 2) return { dex: this.skin === 'primordial' ? 869 : charmillyDex(this.cremyCreme, this.cremyFav ?? 'etoile'), name: 'Charmilly', types: this.skin === 'primordial' ? primordialTypes(['fee']) : ['fee'] };
    if (this.character === 'porygon' && this.porygonStage) return PORYGON_FORMS[this.porygonStage];
    const ch = CHARACTERS[this.character];
    const evo = this.evolutions.filter((e) => e.act <= this.act).pop();
    const sk = skinDef(this.character, this.skin);
    const f = evo ? { dex: evo.dex, name: evo.name, types: evo.types } : { dex: ch.dex[0], name: sk?.baseForm?.name ?? ch.name, types: sk?.baseForm?.types ?? ch.types };
    if (sk?.types) return { ...f, types: [...sk.types] };
    return sk?.addDragon ? { ...f, types: primordialTypes(f.types) } : f;
  }

  /** Évolution qui vient d'avoir lieu en entrant dans cet acte. */
  get justEvolved(): { from: Form; to: Form } | null {
    if (this.character === 'porygon') return this.porygonJust?.act === this.act ? this.porygonJust : null;
    const ch = CHARACTERS[this.character];
    const evos = this.evolutions;
    const i = evos.findIndex((e) => e.act === this.act);
    if (i < 0) return null;
    const prev = i > 0 ? evos[i - 1] : null;
    return {
      from: prev ? { dex: prev.dex, name: prev.name, types: prev.types } : { dex: ch.dex[0], name: skinDef(this.character, this.skin)?.baseForm?.name ?? ch.name, types: skinDef(this.character, this.skin)?.baseForm?.types ?? ch.types },
      to: { dex: evos[i].dex, name: evos[i].name, types: evos[i].types },
    };
  }

  /** Une carte d'un autre Pokémon ou neutre (Le Monde). Les cartes de Vipélierre restent possibles : sans sa
   *  Contestation, leurs baisses de stats te pénalisent (c'est le risque). Seules celles du Bébé sont exclues. */
  foreignCard(): string {
    const pool = this.offerable(allCards().filter((c) => c.rarity !== 'depart' && c.character !== this.character
      && !c.effects.some((e) => e.kind.startsWith('bebe-') && this.character !== 'kangourex')));
    return this.rng.pick(pool).id;
  }

  /** Baies portées (3 emplacements au plus). */
  berries: string[] = [];
  /** Kecleon a été attaqué : les Marchés Kecleon suivants sont vides. */
  kecleonHostile = false;
  /** Dialga apaisé avec au moins 3 Pokémon : les Rouages du Temps et de l'Espace peuvent apparaître. */
  cogsUnlocked = false;
  /** Acte dont la cinématique d'ouverture (fondu au noir) a déjà été jouée. */
  introAct = 0;
  /** Rencontre obligatoire avec Célébi au début de l'acte 2. */
  celebiDone = false;
  /** Mère Dragon : nombre de couvées de l'Œuf de Dragon au Centre Pokémon (+1 Puissance et +1 Protection par tour au Bébé chacune). */
  dragonEgg = 0;
  /** Première case de l'acte 3 : les Pokémon des lacs (et lequel des trois te parle). */
  lacsDone = false;
  /** Quêtes en deux temps : acte où chaque quête a commencé (Shaymin, Magicarpe, Absol). */
  questActs: Record<string, number> = {};
  /** La montgolfière de la Team Rocket : déjà rencontrée cette run. */
  rocketDone = false;
  /** Album photo : cartes full art de quête déjà photographiées cette run. */
  albumCards: string[] = [];
  lacGuide?: string;
  /** Première case de l'acte 1 : l'accueil de la Guilde (Grodoudou et Pijako), d'où partent tous les chemins. */
  welcomeDone = false;
  /** L'accueil reste à faire (vieilles sauvegardes : déjà fait si la run a avancé). */
  get needsWelcome(): boolean { return ((this.act === 1 && !this.welcomeDone) || (this.act === 2 && !this.celebiDone) || (this.act === 3 && !this.lacsDone)) && !this.pos && this.visited.length === 0; }
  /** Combats restants avec l'Encens Zen (ennemis à 1 PV). */
  zenFights = 0;
  /** Vrai si le joueur possède les deux Rouages (l'acte secret s'ouvre après Dialga). */
  /** Ultra-Brèche : règle bizarre de la run (elle décide de la forme de Necrozma). */
  get ultraRule(): UltraRuleId { return ultraRuleOf(this.seed); }
  get hasCogs(): boolean { return this.relics.includes('rouage-temps') && this.relics.includes('rouage-espace'); }

  /** Ajoute une baie si un emplacement est libre ; renvoie false sinon. */
  addBerry(id: string): boolean {
    if (this.berries.length >= this.maxBerries) return false;
    this.berries.push(id);
    return true;
  }

  /** Baies trouvées alors que le sac est plein : le joueur choisira laquelle jeter (comme les potions de Slay the Spire). */
  pendingBerries: string[] = [];

  /** Donne une baie : dans le sac, ou en attente de choix si le sac est plein. Renvoie true si elle est déjà rangée. */
  giveBerry(id: string): boolean {
    if (this.addBerry(id)) return true;
    this.pendingBerries.push(id);
    return false;
  }

  /** Tire une baie (65 % commune, 30 % peu commune, 5 % rare). */
  rollBerry(): string {
    const r = this.rng.next();
    const want = r < 0.65 ? 'commune' : r < 0.95 ? 'peu-commune' : 'rare';
    const mine = BERRIES.filter((x) => x.character === this.character && !x.noDrop);
    if (mine.length && this.rng.next() < 0.08) return this.rng.pick(mine).id; // baie exclusive : 8 %
    return this.rng.pick(BERRIES.filter((x) => x.rarity === want && !x.character && !x.noDrop)).id;
  }

  /** Événements déjà vus pendant cette run (on ne retombe pas deux fois sur le même arcane). */
  seenEvents: string[] = [];
  /** Quelorior Flambeur : ₽ placés chez Kecleon (25 % d'intérêts à chaque passage, ristourne sur les objets tenus). */
  kecleonInvest = 0;
  /** Easter egg : 1 000 ₽ placés, Kecleon a confié Facture Salée. */
  kecleonPartner = false;
  /** Munja Noël : la prochaine récompense de cartes a une carte déjà améliorée (sage). */
  niceReward = false;
  /** Munja Noël : verdict du Père Noël au dernier combat (affiché sur l'écran de récompense). */
  santaVerdict?: 'sage' | 'charbon';

  /** Étape atteinte au sommet (0 = pas encore commencé). */
  summitStep = 0;

  /** Le joueur est entré dans le nœud actuel sans l'avoir terminé (on le rouvre à la reprise). */
  inNode = false;

  /** Sauvegarde : tout l'état de la run en données simples. */
  toJSON(): Record<string, unknown> {
    const { rng, zone, ...rest } = this as unknown as Record<string, unknown> & { rng: Rng; zone: ZoneDef };
    return { ...rest, zoneId: zone.id, rngState: rng.snapshot, version: 1 };
  }

  /** Reprend une run sauvegardée. */
  static fromJSON(data: Record<string, unknown>): Run {
    const { zoneId, rngState, version: _v, ...rest } = data as Record<string, unknown> & { zoneId: string; rngState: number; version: number };
    const run = new Run(String(rest.seed), rest.character as CharacterId, rest.unlocked as string[] | undefined, rest.unlockedRelics as string[]);
    Object.assign(run, rest);
    run.zone = zoneId === RUSH_ZONE.id ? RUSH_ZONE : zoneId === TOURNOI_ZONE.id ? TOURNOI_ZONE : zoneId === NUIT_ZONE.id ? NUIT_ZONE : ZONES.find((z) => z.id === zoneId) ?? run.zone;
    // Anciennes sauvegardes : le gardien était sur la rangée 15
    if (run.pos?.row === 15 && run.map.length === 15) run.pos = { row: BOSS_ROW, col: run.pos.col };
    run.visited = run.visited.map((k) => (k === '15-0' && run.map.length === 15 ? `${BOSS_ROW}-0` : k));
    run.rng.snapshot = rngState;
    return run;
  }

  /** Passe à l'acte suivant : nouvelle zone, nouvelle carte, PV restaurés. */
  /** Carte de Région : 3 zones au choix pour l'acte suivant (actes 2 et 3), sinon rien. */
  zoneChoices(): ZoneDef[] {
    const next = this.act + 1;
    if (!this.relics.includes('carte-region') || next < 2 || next > 3 || this.customZones?.[next - 1]) return [];
    const pool = [...zonesOfAct(next)];
    const out: ZoneDef[] = [];
    while (out.length < 3 && pool.length) out.push(pool.splice(this.rng.int(0, pool.length - 1), 1)[0]);
    return out;
  }

  nextAct(zoneId?: string): void {
    this.act++;
    this.disguise = null; // Zorua reprend sa vraie forme
    if (this.character === 'evoli' && this.act === 2 && !this.eeveeEvo && !this.eeveeStayed) this.eeveeChoicePending = true;
    if (this.character === 'cremy' && this.act === 2 && !this.cremyCreme) { this.cremyFav = this.favouriteOrn(); this.cremyChoicePending = true; }
    const evo = this.evolutions.find((e) => e.act === this.act);
    if (evo) this.maxHp += evo.hp;
    this.porygonEvolve(false); // l'écran d'acte montre l'évolution
    // Acte secret : le Monde Distorsion remplace la Salle Originelle si on porte les Chaînes Rouges
    const pool = this.act > LAST_ACT ? zonesOfAct(this.act).filter((z) => (z.id === 'monde-distorsion') === this.relics.includes('chaines-rouges')) : zonesOfAct(this.act);
    const forced = this.act <= 3 ? this.customZones?.[this.act - 1] : null; // partie personnalisée : zone imposée
    this.zone = (forced && pool.find((z) => z.id === forced)) || (zoneId && pool.find((z) => z.id === zoneId)) || this.rng.pick(pool.length ? pool : zonesOfAct(this.act));
    // Acte secret (Salle Originelle) : une carte plus courte
    this.map = generateMap(this.rng, this.act > LAST_ACT ? SECRET_ROWS : MAP_ROWS, this.ascension >= 1 ? 1.6 : 1);
    this.setupZone();
    this.pos = null;
    this.visited = [];
    // Duo : Posipi et Négapi gagnent chacun 3 PV max par acte, et un partenaire K.O. se relève
    if (this.duoHp) { this.maxHp += 6; this.duoHp = { posipi: this.duoMaxOf('posipi'), negapi: this.duoMaxOf('negapi') }; }
    else if (this.duoFused) this.maxHp += 6;
    // Ascension 5 : on ne récupère que 75 % des PV perdus entre deux actes
    this.hp = this.ascension >= 5 && !this.duoHp ? Math.min(this.maxHp, this.hp + Math.round((this.maxHp - this.hp) * 0.75)) : this.maxHp;
  }

  /** Aventure en Ascension : applique les règles du niveau choisi au début de la run. */
  setupAscension(level: number): void {
    this.ascension = Math.max(0, Math.min(20, Math.floor(level)));
    if (!this.ascension) return;
    if (this.ascension >= 1 && this.act === 1) this.map = generateMap(this.rng, MAP_ROWS, 1.6); // plus de dominants
    if (!this.duoHp) {
      if (this.ascension >= 14) this.maxHp = Math.max(1, Math.round(this.maxHp * 0.94));
      this.hp = this.ascension >= 6 ? Math.max(1, Math.round(this.maxHp * 0.9)) : this.maxHp;
    }
    if (this.ascension >= 10) this.addCard('fardeau-ascension');
  }

  /** Places de baie (une de moins en Ascension 11). */
  get maxBerries(): number { return MAX_BERRIES - (this.ascension >= 11 ? 1 : 0); }

  /** Ascension 20 : un autre gardien de l'acte 3, affronté juste après le premier. */
  pickAscBoss2(): string {
    const nem = NEMESIS_OF[this.character];
    if (nem) return nem; // sa némésis : le gardien qui contre ce Pokémon
    const first = this.bossId;
    const pool = zonesOfAct(3).flatMap((z) => [z.boss, ...(z.altBosses ?? [])]).filter((b) => b !== first && !b.includes('+') && !b.startsWith('necrozma'));
    return pool.length ? new Rng(`${this.seed}:asc20`).pick(pool) : first;
  }


  /** Tournoi des Champions : 7 champions tirés d'avance, dans l'Arène des Champions. */
  setupTournoi(holder?: import('./tournoi').TournoiChampion, rng: Rng = this.rng, me: CharacterId = this.character): void {
    this.mode = 'tournoi';
    this.zone = TOURNOI_ZONE;
    this.act = 1;
    this.tournoiRound = 0;
    this.tournoiFoes = drawFoes(rng, me, holder);
  }

  /** Partie personnalisée ou Run du jour : zones, objets tenus, cartes et Pokémon final. */
  setupCustom(mode: 'perso' | 'jour', o: import('./daily').CustomSetup): void {
    this.mode = mode;
    this.customZones = [...o.zones];
    this.finalBoss = o.finalBoss ?? null;
    this.finalChampion = o.finalChampion ?? null;
    this.cogsUnlocked = false;
    if (o.noStarter) { const s = this.startRelic; this.relics = this.relics.filter((r) => r !== s); }
    for (const id of o.relics.slice(0, 3)) this.addRelic(id);
    for (const id of o.cards ?? []) this.addCard(id);
    const z = o.zones[0] ? ZONES.find((x) => x.id === o.zones[0] && x.act === 1) : undefined;
    if (z) { this.zone = z; this.setupZone(); }
  }

  /** La Nuit Noire : la grande carte de Galar, avec l'embranchement Zacian / Zamazenta. */
  setupNuit(rng: Rng = this.rng): void {
    this.mode = 'nuit';
    this.zone = NUIT_ZONE;
    this.act = 1;
    this.map = generateNuitMap(rng);
    this.pos = null;
    this.visited = [];
    this.nuitAlly = null;
  }

  /** La Nuit Noire : le légendaire de l'embranchement est vaincu ; il rejoint ton camp et la seconde moitié commence (acte 2 : évolution, Pokémon plus forts). */
  nuitMidpoint(ally: 'zacian' | 'zamazenta'): void {
    this.nuitAlly = ally;
    this.act = 2;
    this.introAct = 2;
    if (this.character === 'evoli' && !this.eeveeEvo && !this.eeveeStayed) this.eeveeChoicePending = true;
    if (this.character === 'cremy' && !this.cremyCreme) { this.cremyFav = this.favouriteOrn(); this.cremyChoicePending = true; }
    const evo = this.evolutions.find((e) => e.act === 2);
    if (evo) { this.maxHp += evo.hp; this.hp += evo.hp; }
    if (this.duoHp) { this.maxHp += 6; this.duoHp = { posipi: this.duoMaxOf('posipi'), negapi: this.duoMaxOf('negapi') }; }
    else if (this.duoFused) this.maxHp += 6;
  }

  /** Boss Rush : les Colonnes Lances, les 9 dominants et les 3 gardiens de la run sont tirés d'avance. */
  setupRush(rng: Rng = this.rng): void {
    this.mode = 'rush';
    this.zone = RUSH_ZONE;
    this.act = 1;
    this.rushStep = 0;
    this.rushElites = [];
    this.rushBosses = [];
    this.rushRelicAt = [];
    for (const act of [1, 2, 3]) {
      const zones = zonesOfAct(act).filter((z) => !z.rule);
      const groups = [...new Map(zones.flatMap((z) => z.elites).map((g) => [g.join('+'), g])).values()];
      const first = RUSH_STEPS.findIndex((s) => s.act === act && s.type === 'elite');
      for (let k = 0; k < 3; k++) this.rushElites[first + k] = groups.length ? groups.splice(rng.int(0, groups.length - 1), 1)[0] : ['tranchodon'];
      const bosses = zones.flatMap((z) => [z.boss, ...(z.altBosses ?? [])]);
      this.rushBosses.push(rng.pick(bosses));
      this.rushRelicAt.push(first + rng.int(0, 2));
    }
  }

  /** Boss Rush : passe à la section suivante (sans soin : il y a des Centres Pokémon). */
  rushNextSection(): void {
    const act = RUSH_STEPS[this.rushStep]?.act ?? this.act;
    if (act === this.act) return;
    this.act = act;
    if (this.character === 'cremy' && act >= 2 && !this.cremyCreme) { this.cremyFav = this.favouriteOrn(); this.cremyChoicePending = true; } // Boss Rush : Crèmy évolue aussi
    if (this.character === 'evoli' && act >= 2 && !this.eeveeEvo && !this.eeveeStayed) this.eeveeChoicePending = true; // … et Évoli, après le premier gardien
    if (this.duoHp) { this.maxHp += 6; this.duoHp = { posipi: this.duoMaxOf('posipi'), negapi: this.duoMaxOf('negapi') }; }
    else if (this.duoFused) this.maxHp += 6;
  }

  nodeAt(row: number, col: number): MapNode | undefined {
    return this.map[row]?.find((n) => n.col === col);
  }

  /** Nœuds où l'on peut aller maintenant. */
  available(): MapNode[] | 'boss' {
    if (this.needsWelcome) return [];
    if (!this.pos) return this.map[0];
    if (this.pos.row === this.map.length - 1) return 'boss';
    if (this.pos.row === BOSS_ROW) return [];
    const here = this.nodeAt(this.pos.row, this.pos.col)!;
    return this.map[this.pos.row + 1].filter((n) => here.next.includes(n.col));
  }

  moveTo(row: number, col: number): void {
    this.pos = { row, col };
    this.visited.push(`${row}-${col}`);
    // Grotte Termi : la Cellule Zygarde de la case (+2 PV max ; à 7, la carte signature de Zygarde)
    if (this.zone.rule === 'zygarde' && this.zygardeCells.includes(`${row}-${col}`)) {
      this.zygardeCells = this.zygardeCells.filter((k) => k !== `${row}-${col}`);
      this.cellsGot++;
      this.maxHp += CELL_HP;
      this.hp += CELL_HP;
      if (this.cellsGot === CELLS_FOR_CARD) this.addCard(ZYGARDE_CARD);
    }
  }

  /** Préparation propre à la zone de l'acte : les Cellules Zygarde de la Grotte Termi. */
  setupZone(): void {
    this.zygardeCells = [];
    this.cellsGot = 0;
    if (this.zone.rule !== 'zygarde') return;
    const nodes = this.map.flat().filter((n) => n.row > 0 && n.row < this.map.length - 1);
    // Assez de Cellules pour qu'un bon chemin en ramasse 7 à 9 (jamais toutes)
    let best: string[] = [];
    for (let tries = 0; tries < 60; tries++) {
      const cells = new Set(nodes.filter(() => this.rng.next() < 0.34).map((n) => `${n.row}-${n.col}`));
      const score = new Map<string, number>();
      for (let r = this.map.length - 1; r >= 0; r--) for (const n of this.map[r]) {
        const up = r === this.map.length - 1 ? 0 : Math.max(0, ...n.next.map((c) => score.get(`${r + 1}-${c}`) ?? 0));
        score.set(`${r}-${n.col}`, up + (cells.has(`${r}-${n.col}`) ? 1 : 0));
      }
      const top = Math.max(0, ...this.map[0].map((n) => score.get(`0-${n.col}`) ?? 0));
      best = [...cells];
      if (top >= CELLS_FOR_CARD && top <= CELLS_FOR_CARD + 2) break;
    }
    this.zygardeCells = best;
  }

  /** Ce que cache un nœud « ? » : un combat surprise, un trésor, le Marché noir… ou un vrai événement. */
  rollMystery(): 'combat' | 'tresor' | 'marche-noir' | 'evenement' {
    const x = this.rng.next();
    let out: 'combat' | 'tresor' | 'marche-noir' | 'evenement' = 'evenement';
    if (x < this.qFight) out = 'combat';
    else if (x < this.qFight + this.qTreasure) out = 'tresor';
    else if (x < this.qFight + this.qTreasure + this.qShop) out = 'marche-noir';
    this.qFight = out === 'combat' ? 0.04 : Math.min(0.2, this.qFight + 0.04); // embuscades rares : 4 %, puis +4 % par « ? » sans combat (20 % au plus)
    this.qTreasure = out === 'tresor' ? 0.02 : Math.min(0.2, this.qTreasure + 0.02);
    this.qShop = out === 'marche-noir' ? 0.03 : Math.min(0.2, this.qShop + 0.03);
    return out;
  }

  /** Enchante une carte du deck (enchantement au hasard parmi ceux qui lui conviennent). Renvoie l'enchantement. */
  enchantCard(uid: number, opts: { force?: string; min?: 'rare' | 'epique' } = {}): string | null {
    const c = this.deck.find((x) => x.uid === uid);
    if (!c || (c.defId.startsWith('ench:') && !this.weaver && !opts.force)) return null;
    const d = cardDef(c.defId, c.upgraded);
    let k: string | null = null;
    if (opts.force) k = ENCHANTS[opts.force]?.ok(d) ? opts.force : null;
    else if (opts.min) {
      // Enchantement d'une rareté minimale (événements Psy) : rare, épique ou légendaire
      const rank: Record<string, number> = { commun: 0, rare: 1, epique: 2, legendaire: 3 };
      const ok = Object.keys(ENCHANTS).filter((x) => !ENCHANTS[x].hidden && ENCHANTS[x].ok(d) && !(d.enchants ?? []).includes(x) && rank[ENCHANTS[x].rarity ?? 'commun'] >= rank[opts.min!]);
      const x = this.rng.next();
      const want = x < 0.12 ? 'legendaire' : x < 0.4 ? 'epique' : 'rare';
      const pool = ok.filter((y) => (ENCHANTS[y].rarity ?? 'commun') === want);
      k = pool.length ? this.rng.pick(pool) : ok.length ? this.rng.pick(ok) : null;
    }
    else k = rollEnchant(d, () => this.rng.next(), d.enchants ?? []);
    if (!k) return null;
    c.defId = enchantId(k, c.defId);
    return k;
  }

  /** Quelorior ne gagne pas de nouvelles cartes : seulement ses copies (Gribouille) et des doubles de ses cartes. */
  get noCardGain(): boolean { return this.character === 'quelorior'; }

  /** Quelorior : ses propres cartes débloquées (niveaux, Tournoi, Nuit Noire, Boss Rush). Il peut les obtenir
   *  après un gardien ou dans l'emplacement « Œuvre originale » de Kecleon. */
  ownArt(): string[] {
    if (this.character !== 'quelorior') return [];
    const start = new Set(CHARACTERS.quelorior.starterDeck);
    return [...new Set(this.unlocked ?? [])].filter((id) => {
      if (start.has(id)) return false;
      try { const d = cardDef(id); return d.character === 'quelorior' && !(d as { special?: boolean }).special && d.rarity !== 'depart'; } catch { return false; }
    });
  }

  /** n cartes « Œuvre originale » au hasard, celles qui ne sont pas déjà dans le deck d'abord. */
  ownArtChoices(n: number): string[] {
    const all = this.ownArt();
    const fresh = all.filter((id) => !this.deck.some((c) => c.defId === id));
    const pool = [...(fresh.length >= n ? fresh : all)];
    const out: string[] = [];
    while (out.length < n && pool.length) out.push(pool.splice(this.rng.int(0, pool.length - 1), 1)[0]);
    return out;
  }

  /** Peut-on retirer une carte du deck ? (assez de cartes, ou Quelorior avec des toiles copiées à oublier) */
  canThin(min: number): boolean {
    return this.deck.length > min || (this.noCardGain && this.deck.length > 1 && this.deck.some((c) => isCopy(c.defId)));
  }

  /** Cette carte peut-elle rejoindre le deck ? (Quelorior : copies, doubles de ses cartes et malédictions seulement) */
  canGainCard(defId: string): boolean {
    if (!this.noCardGain || this.building) return true;
    if (isCopy(defId) || this.deck.some((c) => c.defId === defId) || this.ownArt().includes(defId)) return true;
    const d = cardDef(defId);
    return d.category === 'statut' || (d.rarity as string) === 'malediction';
  }

  /** Construction du deck de départ (aucune restriction). */
  private building = false;

  addCard(defId: string, upgraded = false, force = false): Card {
    defId = this.glitchify(defId);
    // Porygon ne gagne que des Bad Eggs (les statuts et malédictions restent ce qu'ils sont)
    if (this.character === 'porygon' && !isBadEgg(defId) && !defId.startsWith('pory-')) {
      const d = cardDef(defId);
      if (d.category !== 'statut' && (d.rarity as string) !== 'malediction' && !d.keywords?.includes('injouable')) defId = randomBadEgg((l) => this.rng.pick(l));
    }
    const c = { uid: this.nextUid++, defId, upgraded };
    if (!force && !this.canGainCard(defId)) return c; // refusée : n'entre pas dans le deck
    this.deck.push(c);
    return c;
  }

  /** MissingNo. (Mew Glitch) : toutes les cartes du deck sont Glitchées. */
  glitchify(defId: string): string {
    if (!this.relics.includes('missingno')) return defId;
    const d = cardDef(defId);
    if (d.glitch) return defId; // déjà Glitchée (un Bad Egg ne l'est pas : MissingNo. le Glitche aussi)
    return d.category === 'statut' || d.keywords?.includes('injouable') ? defId : `glitch:${defId}`;
  }

  removeCard(uid: number): void {
    if (UNREMOVABLE.includes(this.deck.find((c) => c.uid === uid)?.defId ?? '')) return; // Âme Tourmentée
    if (this.deck.length <= 1) return; // jamais de deck vide : le combat ne pourrait plus se gagner
    const gone = this.deck.find((c) => c.uid === uid);
    if (gone) this.removedCards.push({ defId: gone.defId, upgraded: gone.upgraded });
    this.deck = this.deck.filter((c) => c.uid !== uid);
  }
  /** Cartes retirées du deck pendant la run (le Jugement peut en faire renaître une). */
  removedCards: { defId: string; upgraded: boolean }[] = [];

  upgradeCard(uid: number): void {
    const c = this.deck.find((x) => x.uid === uid);
    if (c) c.upgraded = true;
  }

  heal(n: number): number {
    if (this.duoHp) return this.duoHeal(n);
    const h = Math.min(n, this.maxHp - this.hp);
    this.hp += h;
    return h;
  }

  /** Pointeau ADN : il n'est trouvable que dans environ 1 run sur 3 (tiré une fois par run). */
  dnaRoll: boolean | null = null;
  get dnaLuck(): boolean { return (this.dnaRoll ??= this.rng.next() < 0.33); }

  /** Duo fusionné (Pointeau ADN) : Multipi. */
  duoFused = false;

  /** Fusion au Centre Pokémon : PV réunis, objets regroupés, cartes de départ fusionnées. */
  fuseDuo(): void {
    if (!this.duoHp || this.duoFused) return;
    this.syncDuo();
    this.hp = Math.max(1, this.duoHp.posipi + this.duoHp.negapi);
    this.duoHp = null;
    this.relicOwner = {};
    this.duoBonus = { posipi: 0, negapi: 0 };
    this.duoFused = true;
    // Chaque paire Éclair Plus + Bouclier fusionne en une Éclair Pôle X (carte violette : attaque + défense)
    const atk = this.deck.filter((c) => c.defId === 'duo-eclair');
    const def = this.deck.filter((c) => c.defId === 'duo-bouclier');
    const n = Math.max(atk.length, def.length);
    const fused = Array.from({ length: n }, (_, i) => ({ uid: (atk[i] ?? def[i]).uid, defId: 'duo-fusion-eclair', upgraded: !!(atk[i]?.upgraded || def[i]?.upgraded) }));
    this.deck = [...this.deck.filter((c) => c.defId !== 'duo-eclair' && c.defId !== 'duo-bouclier'), ...fused];
    // Frotte-Frimousse devient Surtension, la carte signature de Multipi
    for (const c of this.deck) if (c.defId === 'duo-frotte-frimousse') c.defId = 'duo-surtension';
  }

  /** Duo : PV de Posipi et Négapi (0 = K.O.), et qui porte chaque objet tenu. */
  duoHp: Record<DuoSide, number> | null = null;
  relicOwner: Record<string, DuoSide> = {};
  /** Zorua : forme empruntée à un ennemi (jusqu'au début de l'acte suivant) et acte où le talent a servi. */
  disguise: { enemyId: string; dex: number; types: PokeType[]; cards?: string[] } | null = null;
  /** Zorua sauvage affronté (déblocage de Zorua). */
  metZorua = false;
  /** Capsule Mémoire : la carte enfermée (jouée gratuitement au premier tour de chaque combat), et le choix en attente. */
  capsule: { defId: string; upgraded: boolean } | null = null;
  capsulePending = false;
  disguiseAct = 0;
  /** Utilisations du talent Imposteur pendant l'acte disguiseAct. */
  disguiseUses = 0;
  /** Le talent Imposteur est-il encore disponible dans cet acte ? (Masque de Rechange : deux fois) */
  get canDisguise(): boolean {
    if (this.character !== 'zorua' || this.skin === 'zhisui') return false; // Zorua d'Hisui : la Rancœur remplace le déguisement
    const used = this.disguiseAct === this.act ? this.disguiseUses : 0;
    return used < (this.relics.includes('masque-rechange') ? 2 : 1);
  }
  /** Note une utilisation du talent Imposteur. */
  useDisguise(): void {
    if (this.disguiseAct !== this.act) { this.disguiseAct = this.act; this.disguiseUses = 0; }
    this.disguiseUses++;
  }
  /** Duo : PV max gagnés par un seul des deux (Baie Grena, PV Plus…). Le reste des PV max est partagé à parts égales. */
  duoBonus: Record<DuoSide, number> = { posipi: 0, negapi: 0 };
  duoMaxOf(s: DuoSide): number {
    const b = this.duoBonus ?? { posipi: 0, negapi: 0 };
    return Math.floor((this.maxHp - b.posipi - b.negapi) / 2) + b[s];
  }
  /** Seul `s` gagne n PV max (et n PV s'il est debout, sauf si `withHp` est faux : PV déjà comptés en combat). */
  duoGainMax(s: DuoSide, n: number, withHp = true): void {
    this.duoBonus ??= { posipi: 0, negapi: 0 };
    this.maxHp += n;
    this.duoBonus[s] += n;
    if (withHp && this.duoHp && this.duoHp[s] > 0) { this.duoHp[s] += n; this.hp = this.duoHp.posipi + this.duoHp.negapi; }
  }
  /** Change le porteur d'un objet du Duo (les PV max du PV Plus suivent l'objet). */
  setRelicOwner(id: string, s: DuoSide): void {
    this.duoBonus ??= { posipi: 0, negapi: 0 };
    const old = this.relicOwner[id];
    this.relicOwner[id] = s;
    if (id === 'pv-plus' && old && old !== s && this.duoHp) {
      this.duoBonus[old] -= 14; this.duoHp[old] = Math.max(this.duoHp[old] > 0 ? 1 : 0, this.duoHp[old] - 14);
      this.duoGainMax(s, 0); this.duoBonus[s] += 14; if (this.duoHp[s] > 0) this.duoHp[s] += 14;
      this.hp = this.duoHp.posipi + this.duoHp.negapi;
    }
  }
  /** Duo, hors combat : seul `s` profite du soin (sans relever un K.O.). */
  duoHealSide(s: DuoSide, n: number): number {
    this.syncDuo();
    const d = this.duoHp!;
    if (d[s] <= 0) return 0;
    const h = Math.min(n, this.duoMaxOf(s) - d[s]);
    d[s] += h; this.hp = d.posipi + d.negapi;
    return h;
  }

  /** Remet d'accord les PV du Duo avec `hp` (soins ou dégâts appliqués ailleurs) : un K.O. ne se relève pas ici. */
  syncDuo(): void {
    const d = this.duoHp;
    if (!d) return;
    const mx = (s: DuoSide) => this.duoMaxOf(s);
    let delta = this.hp - (d.posipi + d.negapi);
    const sides: DuoSide[] = ['posipi', 'negapi'];
    if (delta > 0) {
      for (const s of [...sides].sort((a, b) => d[a] - d[b])) {
        if (d[s] <= 0) continue;
        const g = Math.min(delta, mx(s) - d[s]);
        d[s] += g; delta -= g;
      }
    } else if (delta < 0) {
      // La perte est partagée à parts égales entre les deux (chacun garde au moins 1 PV), pas tout sur Posipi
      let loss = -delta;
      for (let guard = 0; loss > 0 && guard < 10; guard++) {
        const alive = sides.filter((x) => d[x] > 1);
        if (!alive.length) break;
        const share = Math.ceil(loss / alive.length);
        for (const x of alive) { const l = Math.min(share, d[x] - 1, loss); d[x] -= l; loss -= l; }
      }
    }
    for (const s of sides) d[s] = Math.min(mx(s), Math.max(0, d[s]));
    this.hp = d.posipi + d.negapi;
  }

  /** Soin du Duo (Centre Pokémon, événements) : partagé entre les deux, relève un partenaire K.O. */
  private duoHeal(n: number): number {
    this.syncDuo();
    const d = this.duoHp!, mx = (s: DuoSide) => this.duoMaxOf(s);
    let left = n;
    const order: DuoSide[] = (['posipi', 'negapi'] as DuoSide[]).sort((a, b) => d[a] - d[b]);
    const half = Math.ceil(n / 2);
    for (const s of order) { const g = Math.min(half, mx(s) - d[s], left); d[s] += g; left -= g; }
    for (const s of order) { const g = Math.min(mx(s) - d[s], left); d[s] += g; left -= g; }
    this.hp = d.posipi + d.negapi;
    return n - left;
  }

  /** Une rareté tirée comme dans Slay the Spire (chances qui montent sans rare). */
  rollRarity(kind: 'combat' | 'elite' | 'boss' | 'boutique'): CardDef['rarity'] {
    // Cartes légendaires : surtout chez les gardiens (15 %), parfois chez les dominants (3 %)
    if (kind === 'boss') return this.rng.next() < 0.15 ? 'legendaire' : 'rare';
    if (kind === 'elite' && this.rng.next() < 0.03) return 'legendaire';
    // Chance fixe de carte rare : 3 % en combat, 25 % sur un Pokémon dominant (les gardiens donnent toujours des rares)
    const rare = kind === 'elite' ? 25 : kind === 'boutique' ? 6 : 3;
    const unc = kind === 'elite' ? 45 : 37;
    const r = this.rng.next() * 100;
    if (r < rare) return 'rare';
    return r < rare + unc ? 'peu-commune' : 'commune';
  }

  /** 3 cartes différentes à choisir. Chaque emplacement a 12 % de chances d'être une carte neutre. */
  cardChoices(kind: 'combat' | 'elite' | 'boss' | 'boutique', count = 3, neutralChance = kind === 'boutique' ? 0 : 0.12): string[] {
    if (this.character === 'porygon') return this.badEggs(count);
    let own = this.character === 'mew' ? mewPool(this.unlocked) : rewardPool(this.character, this.unlocked);
    // Skins qui ouvrent des cartes d'autres types : Chien de la Lanterne (toutes les cartes Spectre),
    // Tisserand de Soie Astrale (les cartes Psy et Ténèbres débloquées)
    const sk = skinDef(this.character, this.skin);
    if (sk?.typeCards?.length) {
      // (sans les cartes qui dépendent d'une mécanique d'un autre Pokémon : Bébé, Rage, Aura)
      const foreign = (c: CardDef) => c.effects.some((e) => e.kind.startsWith('bebe') || ['souvenir', 'invocation', 'aura', 'aura-mult', 'degats-aura', 'aura-protection', 'consomme-aura'].includes(e.kind)
        || ['protection-par-soi', 'perd-statut', 'pioche-par-soi', 'protection-aura'].includes(e.kind)
        || (e.kind === 'degats' && !!e.parSoi) || (e.kind === 'pouvoir' && ['rancune', 'turbo'].includes(e.power))
        || (e.kind === 'statut' && ['rage', 'elan'].includes((e as { status?: string }).status ?? '')));
      const names = new Set(own.map((c) => c.name));
      for (const c of allCards()) {
        if (!sk.typeCards.includes(c.pokeType) || c.rarity === 'depart' || c.character === this.character || foreign(c) || names.has(c.name)) continue;
        if (sk.typeCardsUnlocked && c.character !== 'normal' && !(this.extraUnlocked ?? []).includes(c.id)) continue;
        names.add(c.name); own = [...own, c];
      }
    }
    // Capsule Universelle : les cartes débloquées de tous les Pokémon jouables et de tous les skins débloqués
    if (this.relics.includes('capsule-universelle')) {
      const ids = new Set(own.map((c) => c.id)); const ok = new Set(this.universalCards ?? []); const sk = new Set(this.unlockedSkins ?? []);
      own = [...own, ...allCards().filter((c) => !ids.has(c.id) && c.rarity !== 'depart' && !c.special && c.category !== 'statut' && !c.eeveeForm
        && (c.skin ? sk.has(`${c.character}:${c.skin}`) || (c.character === 'normal' && [...sk].some((k) => k.endsWith(`:${c.skin}`))) : c.character !== 'normal' && ok.has(c.id)))];
    }
    // Mew Glitch : toutes les cartes du jeu, y compris celles des autres personnages et de tous les skins
    if (this.skin === 'glitch') { const ids = new Set(own.map((c) => c.id)); own = [...own, ...allCards().filter((c) => !ids.has(c.id) && c.rarity !== 'depart' && !c.special && c.category !== 'statut')]; }
    if (kind !== 'boutique' && this.relics.includes('cle-de-voute')) count = Math.min(count, 1); // Clé de Voûte
    // Skin Chromatique : les cartes chromatiques communes à tous les Pokémon
    // Skins Chromatique et Primordial : leurs cartes communes à tous les Pokémon
    if (this.skin) own = [...own, ...allCards().filter((c) => c.skin === this.skin && c.character === 'normal')];
    // Cartes propres au skin joué : toujours disponibles (sans attendre le niveau), et mises en avant
    let skinPool = this.skin ? allCards().filter((c) => c.skin === this.skin && (c.character === this.character || c.character === 'normal') && c.rarity !== 'depart' && !c.special) : [];
    // Mew Onirique : les cartes liées au sommeil sortent plus facilement
    if (this.skin === 'onirique') {
      const sleepy = (c: CardDef) => !!c.requires?.asleep || c.effects.some((e) => (e.kind === 'statut' && e.status === 'sommeil') || e.kind === 'reve');
      const ids = new Set(skinPool.map((c) => c.id));
      skinPool = [...skinPool, ...[...own, ...neutralPool()].filter((c) => sleepy(c) && !c.skin && !ids.has(c.id) && c.rarity !== 'depart')];
    }
    if (skinPool.length) { const ids = new Set(own.map((c) => c.id)); own = [...own, ...skinPool.filter((c) => !ids.has(c.id))]; }
    const out: string[] = [];
    // Toujours une carte du skin parmi les récompenses (hors boutique)
    if (skinPool.length && kind !== 'boutique') {
      const rarity = this.rollRarity(kind);
      const opts = this.offerable(skinPool);
      const pick = opts.filter((c) => c.rarity === rarity)[0] ? this.rng.pick(opts.filter((c) => c.rarity === rarity)) : opts.filter((c) => c.rarity === 'commune' || c.rarity === 'peu-commune').length ? this.rng.pick(opts.filter((c) => c.rarity === 'commune' || c.rarity === 'peu-commune')) : opts.length ? this.rng.pick(opts) : undefined;
      if (pick) out.push(pick.id);
    }
    for (let i = 0; i < count * 10 && out.length < count; i++) {
      const rarity = this.rollRarity(kind);
      const pool = this.offerable(this.character === 'mew' || this.character === 'quelorior' ? [...own, ...neutralPool()] : !own.length || this.rng.next() < neutralChance ? neutralPool() : own);
      let options = pool.filter((c) => c.rarity === rarity && !out.includes(c.id));
      // pas de légendaire disponible : on retombe sur une rare
      if (!options.length && rarity === 'legendaire') options = pool.filter((c) => c.rarity === 'rare' && !out.includes(c.id));
      const pick = options.length ? this.rng.pick(options) : this.rng.pick(pool.filter((c) => !out.includes(c.id) && c.rarity !== 'rare' && c.rarity !== 'legendaire'));
      if (pick) out.push(pick.id);
    }
    // Multijoueur : une carte de coopération remplace parfois la dernière proposée
    if (this.coop && kind !== 'boutique' && out.length && this.rng.next() < (kind === 'combat' ? 0.1 : 0.2)) {
      const rarity = this.rollRarity(kind);
      const pool = COOP_CARDS.filter((c) => !out.includes(c.id));
      const opts = pool.filter((c) => c.rarity === rarity);
      const pick = opts.length ? this.rng.pick(opts) : this.rng.pick(pool.filter((c) => c.rarity === 'commune'));
      if (pick) out[out.length - 1] = pick.id;
    }
    return out.map((id) => this.maybeChroma(id));
  }

  /** Crèmy : sucreries posées à l'acte 1 (la plus posée devient l'ornement de Charmilly). */
  cremyUses: Partial<Record<OrnId, number>> = {};
  /** Charmilly : crème choisie à l'acte 2 et ornement favori (+1 à ses valeurs). */
  cremyCreme: CremeId | null = null;
  cremyFav: OrnId | null = null;
  cremyChoicePending = false;

  /** Sucrerie la plus posée à l'acte 1 (l'Étoile de départ ne compte pas). */
  favouriteOrn(): OrnId {
    let best: OrnId = 'etoile';
    let n = 0;
    for (const o of ORN_IDS) if ((this.cremyUses[o] ?? 0) > n) { n = this.cremyUses[o] ?? 0; best = o; }
    return best;
  }

  /** Crèmy évolue en Charmilly avec la crème choisie. */
  chooseCreme(k: CremeId): void {
    this.cremyChoicePending = false;
    this.cremyCreme = k;
    if (!this.cremyFav) this.cremyFav = this.favouriteOrn();
  }

  /** Évoli : évolution choisie à l'acte 2 (null tant qu'il est Évoli). */
  eeveeEvo: EeveeEvo | null = null;
  /** Évoli est resté Évoli (Pierre Stase, ou aucune attaque Évo dans le deck). */
  eeveeStayed = false;
  /** Adaptabilité+ offerte par Célébi à un Évoli resté Évoli. */
  eeveePlus = false;
  /** Le choix d'évolution reste à faire (écran de l'acte 2). */
  eeveeChoicePending = false;
  /** Célébi : a accepté sa nouvelle forme (talent de l'évolution au lieu d'Adaptabilité). */
  eeveeTalent = false;

  /** Évolutions possibles : une par attaque Évo présente dans le deck. */
  eeveeOptions(): EeveeEvo[] {
    if (this.skin === 'eclipse') return ['mentali', 'noctali']; // Évoli Éclipse : Mentali Solaire ou Noctali Lunaire
    return EEVEE_EVOS.filter((e) => this.deck.some((k) => k.defId === e.evoCard || k.defId.endsWith(`:${e.evoCard}`))).map((e) => e.id);
  }

  /** Fait évoluer Évoli (ou le laisse Évoli avec null). */
  chooseEevee(evo: EeveeEvo | null): void {
    this.eeveeChoicePending = false;
    if (!evo) { this.eeveeStayed = true; return; }
    this.eeveeEvo = evo;
    this.maxHp += 10;
    this.hp = this.maxHp;
  }

  /** Carte chromatique (contour arc-en-ciel, valeurs doublées) : 1 chance sur 100, 2 avec le Charme Chroma. */
  maybeChroma(id: string): string {
    return this.rng.next() < (this.relics.includes('charme-chroma') ? 0.02 : 0.01) ? chromaId(id) : id;
  }

  /** Cartes neutres vendues au Marché Kecleon. */
  /** Quelorior n'apprend aucune attaque : ses attaques viennent de Gribouille (et de Jackpot pour le Flambeur). */
  offerable<T extends { category: string; duoFusion?: boolean; duoSide?: string; skin?: string }>(pool: T[]): T[] {
    // Duo : les cartes de Multipi n'arrivent qu'après la fusion
    // Cartes de skin : seulement avec le skin porté
    pool = pool.filter((c) => (!c.skin || c.skin === this.skin || this.skin === 'glitch' || (this.relics.includes('capsule-universelle') && (this.unlockedSkins ?? []).some((k) => k.endsWith(`:${c.skin}`)))) && !(c as { special?: boolean }).special);
    // Munja : aucune carte à recul (perte de PV pour soi), Garde Mystik les rendrait gratuites
    if (this.shedinja) pool = pool.filter((c) => !hasRecoil(c as unknown as CardDef));
    // Cartes jouables endormi : seulement si le deck contient une carte qui t'endort (sauf Mew Onirique)
    // Cartes d'une évolution d'Évoli : seulement pour Évoli, et sous cette forme
    pool = pool.filter((c) => { const f = (c as unknown as CardDef).eeveeForm; return !f || this.skin === 'glitch' || (this.character === 'evoli' && this.eeveeEvo === f && (this.skin !== 'eclipse' || (c as unknown as CardDef).skin === 'eclipse')); });
    if (this.skin !== 'onirique' && !this.deck.some((k) => putsSelfToSleep(cardDef(k.defId, k.upgraded)))) pool = pool.filter((c) => !playableAsleep(c as unknown as CardDef));
    if (this.character === 'duo') return pool.filter((c) => !c.duoFusion || this.duoFused);
    return this.character === 'quelorior' ? pool.filter((c) => c.category !== 'attaque') : pool;
  }

  /** Porygon : toute carte de son deck qui n'est pas un Bad Egg (transformée par un événement…) en redevient un. */
  enforceBadEggs(): void {
    if (this.character !== 'porygon') return;
    for (const k of this.deck) {
      if (isBadEgg(k.defId) || k.defId.startsWith('pory-')) continue;
      let d: CardDef; try { d = cardDef(k.defId); } catch { continue; }
      if (d.category === 'statut' || (d.rarity as string) === 'malediction' || d.keywords?.includes('injouable') || CURSES_RUN.includes(k.defId)) continue;
      k.defId = randomBadEgg((l) => this.rng.pick(l));
    }
  }

  /** Porygon : des Bad Eggs différents. */
  badEggs(count: number): string[] {
    const out: string[] = [];
    for (let i = 0; i < count; i++) out.push(randomBadEgg((l) => this.rng.pick(l), out));
    return out;
  }

  neutralChoices(count: number): string[] {
    if (this.character === 'porygon') return this.badEggs(count);
    const pool = this.offerable([...neutralPool(), ...(this.skin ? allCards().filter((c) => c.skin === this.skin && c.character === 'normal') : [])]);
    const out: string[] = [];
    for (let i = 0; i < count * 10 && out.length < count; i++) {
      const rarity = this.rollRarity('boutique');
      const options = pool.filter((c) => c.rarity === rarity && !out.includes(c.id));
      const pick = options.length ? this.rng.pick(options) : this.rng.pick(pool.filter((c) => !out.includes(c.id)));
      if (pick) out.push(pick.id);
    }
    return out.map((id) => this.maybeChroma(id));
  }

  /** Sommet : le dominant qui barre le passage est tiré une fois (Noctunoir ou Massko) pour être annoncé à l'avance. */
  summitEliteIds: string[] | null = null;
  get summitElite(): string[] {
    if (!this.summitEliteIds) this.summitEliteIds = [...this.rng.pick(this.zone.elites)];
    return this.summitEliteIds;
  }

  encounter(type: 'combat' | 'elite' | 'boss'): string[] {
    if (this.mode === 'rush' && type === 'elite') return [...(this.rushElites[this.rushStep] ?? ['tranchodon'])];
    if (type === 'boss') return this.ascBoss2 ? [this.ascBoss2] : this.bossId.split('+');
    if (type === 'elite' && this.act === LAST_ACT) return [...this.summitElite];
    const z = this.mode === 'nuit' && this.act >= 2 && this.zone.late ? { ...this.zone, ...this.zone.late } : this.zone;
    if (type === 'elite') {
      const met = this.elitesMet ?? (this.elitesMet = []);
      const fresh = z.elites.filter((g) => !met.includes(g.join('+')));
      const last = met[met.length - 1];
      const pool = fresh.length ? fresh : z.elites.filter((g) => g.join('+') !== last);
      const pick = this.rng.pick(pool.length ? pool : z.elites);
      met.push(pick.join('+'));
      return [...pick];
    }
    const group = [...this.rng.pick(z.encounters)];
    // Rarement (8 %, pas dans les tout premiers combats), une meute de 3 Pokémon
    if (group.length < 3 && this.visited.length >= 3 && this.rng.next() < 0.08) {
      const singles = z.encounters.flat();
      while (group.length < 3) group.push(this.rng.pick(singles));
    }
    return group;
  }

  moneyReward(type: 'combat' | 'elite' | 'boss', shinies: number): number {
    const [a, b] = type === 'boss' ? [95, 105] : type === 'elite' ? [25, 35] : [10, 20];
    const base = Math.round(this.rng.int(a, b) * (shinies > 0 ? 2 : 1) * (type === 'boss' && this.ascension >= 13 ? 0.75 : 1)); // Ascension 13
    if (this.relics.includes('relique-or')) return 0; // Relique Or
    return this.relics.includes('piece-rune') ? Math.floor(base * 1.5) : base;
  }

  /** Objets qu'on peut encore obtenir : communs + ceux du Pokémon débloqués, sans ceux déjà tenus. */
  relicPool(): string[] {
    return allRelics()
      .filter((r) => !(r.id === 'kangourexite' && this.character === 'kangourex' && this.skin && this.skin !== 'shiny'))
      .filter((r) => (r.shared && (this.sharedRelics ?? []).includes(r.id)) || r.rarity !== 'depart' && r.rarity !== 'gardien' && r.rarity !== 'quete' && (r.owner === 'commun' || (r.owner === this.character && (r.free || this.unlockedRelics.includes(r.id)))))
      .filter((r) => !this.relics.includes(r.id))
      .filter((r) => !r.champion || r.owner === this.character) // Rubans de Champion : seulement pour leur Pokémon
      .filter((r) => r.id !== 'pointeau-adn' || this.dnaLuck)
      .filter((r) => !r.coop || (this.coop && (!COOP_RELIC_UNLOCKS[r.id] || this.coopRelics.includes(r.id)))) // objets de coopération : en multi seulement
      .map((r) => r.id);
  }

  /** Gardien : 3 objets tenus au choix, dont au plus un qui donne des PA (et aucun si tu as déjà 5 PA). */
  bossRelicChoices(): string[] {
    const paOwned = this.relics.filter((id) => allRelics().find((r) => r.id === id)?.rarity === 'gardien').length;
    const out: string[] = [];
    if (BASE_PA + paOwned < MAX_PA) {
      const pa = allRelics().filter((r) => r.rarity === 'gardien' && !this.relics.includes(r.id)).map((r) => r.id);
      if (pa.length) out.push(this.rng.pick(pa));
    }
    // Avec le Nœud Destin, le gardien propose aussi sa version + (tisser des talents)
    if (this.relics.includes('noeud-destin') && !this.relics.includes('noeud-destin-plus')) out.push('noeud-destin-plus');
    // Duo : le Pointeau ADN (objet légendaire) peut tomber chez les gardiens
    if (this.character === 'duo' && !this.duoFused && !this.relics.includes('pointeau-adn') && this.rng.next() < 0.5) out.push('pointeau-adn');
    for (const id of this.rollRelics(6)) if (out.length < 3 && !out.includes(id)) out.push(id);
    return this.rng.shuffle ? this.rng.shuffle(out) : out;
  }

  /** La Nuit Noire : deux lots de 3 objets au choix après Zacian ou Zamazenta ; l'un des deux contient un objet qui donne des PA. */
  nuitRelicPools(): [string[], string[]] {
    const paOwned = this.relics.filter((id) => allRelics().find((r) => r.id === id)?.rarity === 'gardien').length;
    const pa = BASE_PA + paOwned < MAX_PA ? allRelics().filter((r) => r.rarity === 'gardien' && !this.relics.includes(r.id)).map((r) => r.id) : [];
    const six = this.rollRelics(6);
    const a = [...(pa.length ? [this.rng.pick(pa)] : []), ...six.slice(0, pa.length ? 2 : 3)];
    const b = six.slice(3, 6);
    return [a, b.length ? b : six.slice(0, 3)];
  }

  /** Vente de charité (Quelorior Tagueur) : objet peu commun pour une toile classique, rare pour une toile signature. */
  charityRelic(signature: boolean): string | undefined {
    const want = signature ? 'rare' : 'peu-commun';
    const defs = allRelics();
    const pool = this.relicPool().filter((id) => defs.find((r) => r.id === id)?.rarity === want);
    return pool.length ? this.rng.pick(pool) : this.rollRelics(1)[0];
  }

  /** Relique de gardien (+1 PA avec contrepartie) pas encore possédée ; sinon un objet normal. */
  rollBossRelic(): string {
    const pool = allRelics().filter((r) => r.rarity === 'gardien' && !this.relics.includes(r.id)).map((r) => r.id);
    return pool.length ? this.rng.pick(pool) : this.rollRelics(1)[0];
  }

  /** Tire des objets différents (50 % commun, 33 % peu commun, 17 % rare). */
  rollRelics(count: number): string[] {
    const out: string[] = [];
    const defs = allRelics();
    for (let i = 0; i < count * 10 && out.length < count; i++) {
      const pool = this.relicPool().filter((id) => !out.includes(id));
      if (!pool.length) break;
      const r = this.rng.next();
      const want: RelicRarity = r < 0.5 ? 'commun' : r < 0.83 ? 'peu-commun' : 'rare';
      // Objets de départ de skins débloqués (Nœud Destin, Roulette…) : tirés comme des objets rares
      const rar = (id: string) => { const d = defs.find((x) => x.id === id)!; return d.shared && (d.rarity === 'quete' || d.rarity === 'depart') ? 'rare' : d.rarity; };
      const ofRarity = pool.filter((id) => rar(id) === want);
      out.push(this.rng.pick(ofRarity.length ? ofRarity : pool));
    }
    return out;
  }

  /** Porygon : stade (0 Porygon, 1 Porygon2, 2 Porygon-Z) et dernière évolution (écran d'acte). */
  porygonStage = 0;
  /** Kit du Développeur : cases déjà modifiées (3 au plus par run). */
  devKitUses = 0;
  porygonJust: { act: number; from: Form; to: Form; hp: number } | null = null;

  /** Porygon évolue en Porygon2 (dès l'acte 2) avec l'Améliorator, puis en Porygon-Z (dès l'acte 3) avec le Disque Étrange,
   *  qui disparaît : Porygon-Z garde son PA et son effet, en mieux (Code Douteux). */
  porygonEvolve(notify = true): boolean {
    if (this.character !== 'porygon') return false;
    let done = false;
    for (;;) {
      const s = this.porygonStage;
      const next = s === 0 && this.act >= 2 && this.relics.includes('ameliorator') ? 1 : s === 1 && this.act >= 3 && this.relics.includes('disque-etrange') ? 2 : 0;
      if (!next) break;
      const hp = next === 1 ? 6 : 8;
      this.porygonJust = { act: this.act, from: this.form, to: PORYGON_FORMS[next], hp };
      this.porygonStage = next;
      this.maxHp += hp; this.hp += hp;
      if (next === 2) this.relics = this.relics.filter((r) => r !== 'disque-etrange');
      done = true;
    }
    if (done && notify) runHooks.porygon?.(this);
    return done;
  }

  addRelic(id: string): void {
    if (this.relics.includes(id)) return;
    this.relics.push(id);
    if (id === 'ameliorator' || id === 'disque-etrange') this.porygonEvolve();
    if (id === 'zeraoranite' && !this.deck.some((k) => k.defId === 'zer-mega-evolution')) this.addCard('zer-mega-evolution'); // Méga-Évolution de Zeraora
    if (id === 'capsule-memoire' && !this.capsule) { this.capsulePending = true; runHooks.capsule?.(this); } // la carte à enfermer se choisit tout de suite
    // PV Plus : +14 PV max (7 pour chacun du Duo)
    if (id === 'pv-plus') {
      if (this.duoHp) this.duoGainMax('posipi', 14); // porté par Posipi d'abord ; suit l'objet si on le donne à Négapi
      else { this.maxHp += 14; this.hp += 14; }
    }
    // Duo : chaque objet tenu a un porteur, choisi à la récupération (Posipi par défaut)
    // (les objets de quête comme les Rouages ne se portent pas)
    if (this.duoHp && allRelics().find((r) => r.id === id)?.rarity !== 'quete') { this.relicOwner[id] = 'posipi'; runHooks.relicPicked?.(this, id); }
  }
}

export function cardPrice(defId: string): number {
  const d = cardDef(defId);
  const base = (d.chroma ? 2 : 1) * (d.rarity === 'legendaire' ? 260 : d.rarity === 'rare' ? 150 : d.rarity === 'peu-commune' ? 75 : 50); // chromatique : prix doublé
  return d.character === 'normal' ? Math.round(base * 1.2) : base; // cartes neutres un peu plus chères
}

/** Gène ancestral : Mew pioche ses récompenses parmi les cartes de tous les personnages
 *  (sauf celles du Bébé Kangourex et les baisses de stats que seule la Contestation de Vipélierre rend utiles). */
function mewPool(unlocked?: string[]): CardDef[] {
  return allCards().filter((c) => c.character !== 'normal' && c.rarity !== 'depart'
    && (!unlocked || unlocked.includes(c.id))
    && !c.effects.some((e) => e.kind.startsWith('bebe-')
      || (c.character === 'vipelierre' && e.kind === 'statut' && e.on === 'soi' && e.stacks < 0)));
}

/** Carte jouable endormi (Ronflement, Blabla Dodo, Dévorêve, Griffe Onirique…). */
export function playableAsleep(d: CardDef): boolean {
  return !!d.requires?.asleep || !!d.sleepOk;
}

/** Carte qui t'inflige le Sommeil (Repos, Paresse, Somnolence, Sommeil sur soi). */
export function putsSelfToSleep(d: CardDef): boolean {
  return [...d.effects, ...(d.upgrade?.effects ?? [])].some((e) => e.kind === 'repos' || (e.kind === 'statut' && e.on === 'soi' && (e.status === 'sommeil' || e.status === 'somnolence')));
}

/** Chrono lisible : « 12:05 » ou « 1:02:05 ». */
export function fmtChrono(ms: number): string {
  const t = Math.floor(ms / 1000), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s)}` : `${m}:${p(s)}`;
}

/** Score du Boss Rush : dominants et gardiens vaincus ; en cas de victoire, bonus Palkia, PV restants et rapidité. */
export function rushScore(r: { elitesDefeated: number; bossesDefeated: number; hp: number; rushTime: number }, victory: boolean): { total: number; lines: { label: string; amount: number }[] } {
  const guards = Math.max(0, r.bossesDefeated - (victory ? 1 : 0));
  const lines = [
    { label: `Pokémon dominants vaincus (${r.elitesDefeated} × 150)`, amount: r.elitesDefeated * 150 },
    { label: `Gardiens vaincus (${guards} × 400)`, amount: guards * 400 },
  ];
  if (victory) {
    lines.push({ label: 'Palkia vaincu', amount: 1000 });
    lines.push({ label: `PV restants (${Math.max(0, r.hp)} × 10)`, amount: Math.max(0, r.hp) * 10 });
    lines.push({ label: 'Bonus de rapidité (40 min − chrono)', amount: Math.max(0, 2400 - Math.floor(r.rushTime / 1000)) });
  }
  return { total: lines.reduce((s, l) => s + l.amount, 0), lines: lines.filter((l) => l.amount > 0) };
}

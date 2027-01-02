// Types publics du moteur de combat (état des combattants, événements, options).
import type { Card, CardDef, CharacterId, DuoSide, EnemyMove, Form, PowerId, StatusId, Statuses } from '../model';
import type { Effectiveness, PokeType } from '../types';

export interface Fighter {
  /** Ningale / Ninjask : chaque Mue donne autant d'Attaque (2 pendant Éclosion Ninjask). */
  mueAttaque?: number;
  /** Évoli : talent d'évolution actif (Célébi). */
  evoTalent?: import('../model').EeveeEvo;
  name: string;
  dex: number;
  types: PokeType[];
  hp: number;
  maxHp: number;
  block: number;
  statuses: Statuses;
  /** Ligoté : tours restants de chaque cumul. */
  binds?: number[];
  /** Gardien / dominant : le Sommeil ne fait pas passer le tour, il réduit ses dégâts de 25 %. */
  sleepResist?: boolean;
  /** Gardien / dominant : il agit ce tour malgré le Sommeil (dégâts −25 %). */
  drowsy?: boolean;
}

export interface PlayerState extends Fighter {
  character: CharacterId;
  energy: number;
  maxEnergy: number;
  aura: number;
  powers: Partial<Record<PowerId, number>>;
  /** Lire-Esprit : les cartes coûtent 0 PA ce tour. */
  freeTurn: boolean;
  /** PV perdus pendant le dernier tour ennemi (pour Représailles). */
  hpLostEnemyTurn: number;
  /** Bébé Kangourex (familier), seulement pour Kangourex. */
  familiar?: Familiar;
  /** Méga-évolué pour ce combat. */
  isMega?: boolean;
}

export interface Familiar {
  hp: number;
  maxHp: number;
  power: number;
  block: number;
  /** Défense (Œuf de Dragon) : réduit chaque coup encaissé de X. */
  defense?: number;
  /** Méga-Kangourex : le Bébé attaque 2 fois. */
  mega: boolean;
}

export interface EnemyState extends Fighter {
  uid: number;
  /** Talents actifs (cartes Talent jouées par les Pokémon sauvages). */
  talents?: import('../../data/enemy-openers').EnemyTalentId[];
  /** Sprite imposé (champion avec un skin, Zorua qui prend ton apparence). */
  spriteUrl?: string;
  /** Zorua sauvage déguisé : se révèle au premier coup reçu. */
  zorua?: boolean;
  /** Dernier tour où cet ennemi t'a attaqué (Représailles). */
  attackedTurn?: number;
  defId: string;
  intent: EnemyMove;
  /** Miroir Originel : actions jouées en plus de `intent` dans le même tour. */
  extraIntents?: EnemyMove[];
  history: string[];
  shiny: boolean;
  /** Phase du combat (gardiens à deux phases) et position dans leur ordre d'actions. */
  phase: 1 | 2;
  step: number;
  /** Compteurs propres (talents de gardien). */
  flags: Record<string, number>;
  /** Forme affichée (Arceus : la plaque du type de sa dernière carte copiée). */
  form?: string;
  /** Sprite après transformation (Necrozma Crinière du Couchant / Ailes de l'Aurore). */
  altSprite?: string;
  /** Bosquet Tagué : Téracristallisé, avec ce type Téra (il remplace ses types). */
  tera?: import('../types').PokeType;
}

/** Cible d'un événement : le joueur, ou l'uid d'un ennemi. */
export type Who = 'player' | 'bebe' | 'allie' | number;

export type CombatEvent =
  | { type: 'grudge-kill'; uid: number }
  | { type: 'damage'; target: Who; amount: number; blocked: number; effectiveness: Effectiveness }
  | { type: 'hp-loss'; target: Who; amount: number; source: StatusId | 'carte' }
  | { type: 'block'; target: Who; amount: number }
  | { type: 'heal'; target: Who; amount: number }
  | { type: 'status'; target: Who; status: StatusId; stacks: number }
  | { type: 'aura'; amount: number }
  | { type: 'enemy-move'; uid: number; name: string; move?: EnemyMove; damage?: number }
  | { type: 'player-move'; name: string }
  /** Crèmy : une sucrerie agit (posée en fin de tour) ou est dégustée, vers une cible. */
  | { type: 'sweet'; o: import('../../data/cremy').OrnId; eaten: boolean; target: number | 'player' }
  /** Une carte en active une autre (Atout, Photocopie, Métronome) : on montre la carte jouée. */
  | { type: 'show-card'; def: CardDef; label: string; failed?: boolean }
  /** Duo : Posipi et Négapi échangent leur place (Relais ou Court-Circuit). */
  | { type: 'duo-swap'; front: DuoSide; ko?: boolean }
  /** Une carte rejoint une pile (Gribouille, cartes de gardien comme la Fêlure Temporelle…) : elle glisse vers sa place. */
  | { type: 'card-exhausted'; defs: CardDef[]; by: string }
  | { type: 'marque'; target: Who } // Zeraora : une Marque se déclenche (éclair bleu + explosion)
  | { type: 'card-added'; def: CardDef; to: 'pioche' | 'defausse' | 'main' | 'deck'; count?: number; label?: string; big?: boolean }
  | { type: 'meteo'; id: string; name: string; ended?: boolean }
  | { type: 'energy'; delta: number; reason: string }
  | { type: 'break'; target: Who }
  | { type: 'relic'; id: string }
  | { type: 'power'; power: PowerId; amount: number }
  | { type: 'ko'; target: Who }
  | { type: 'chroma' };

/** Repères de l'historique en plus des événements. */
export type LogMark = { type: 'play'; name: string; target?: string } | { type: 'turn'; who: 'joueur' | 'ennemi' };

/** Statistiques d'un combat (et cumulées sur la run). */
export interface FightStats {
  cards: Record<string, { n: number; dmg: number }>;
  dealt: number; taken: number; blocked: number; healed: number; maxHit: number; maxHitCard: string;
  /** Records du combat (succès). */
  peakAura?: number; peakBlock?: number; peakPoison?: number; peakBurn?: number; maxCardsTurn?: number;
  /** Compteurs propres aux mécaniques des personnages (succès). */
  ach?: Record<string, number>;
}

export type Phase = 'joueur' | 'ennemi' | 'victoire' | 'defaite';

export interface CombatOptions {
  character: CharacterId;
  /** Charmilly : crème choisie et ornement favori. */
  cremyCreme?: import('../../data/cremy').CremeId | null;
  cremyFav?: import('../../data/cremy').OrnId | null;
  /** Évoli : évolution choisie, talent accepté (Célébi), resté Évoli. */
  eeveeEvo?: import('../model').EeveeEvo | null;
  eeveeTalent?: boolean;
  eeveeStayed?: boolean;
  /** Adaptabilité+ (Célébi, Évoli resté Évoli). */
  eeveePlus?: boolean;
  /** Zorua : ennemi dont il a pris la forme (id). */
  disguise?: string;
  /** Zorua déguisé en PNJ (Grodoudou, Pijako) : les cartes qu'il peut recevoir. */
  disguiseCards?: string[];
  /** Chance qu'un ennemi soit un Zorua déguisé (tests). */
  zoruaChance?: number;
  /** Capsule Mémoire : carte jouée gratuitement au premier tour. */
  capsule?: { defId: string; upgraded: boolean } | null;
  deck: Card[];
  enemies: string[];
  seed: string;
  hp?: number;
  maxHp?: number;
  /** Objets tenus (ids de data/relics.ts). */
  relics?: string[];
  /** PV max en plus pour le Bébé Kangourex (il grandit à chaque acte). */
  familiarBonus?: number;
  /** Mère Dragon : couvées de l'Œuf de Dragon. */
  dragonEgg?: number;
  mega?: boolean;
  /** Multiplie les PV des ennemis et leur donne de l'Attaque (duels des arcanes selon l'acte). */
  enemyPower?: number;
  /** Stade d'évolution du Pokémon joué (sinon sa forme de base). */
  form?: Form;
  /** Acte en cours (la Méga-Évolution de Lucario demande l'acte 2). */
  act?: number;
  /** Combat contre un gardien (Hurlement ne fait pas fuir, le Gel ne fait pas passer le tour). */
  boss?: boolean;
  /** Niveau d'Ascension (aventure en solo) : ennemis plus forts. */
  ascension?: number;
  /** Combat contre un Pokémon dominant. */
  elite?: boolean;
  /** Pokédollars au début du combat (Roulette du Flambeur). */
  money?: number;
  /** Skin équipé (le skin primordial ajoute le type Dragon). */
  skin?: string;
  /** Encens Zen : les ennemis commencent à 1 PV. */
  oneHp?: boolean;
  /** Écho spectral d'un gardien (événement du fantôme) : 60 % de PV et type Spectre en plus. */
  echo?: boolean;
  /** Duo : PV de Posipi et Négapi, et qui porte chaque objet. */
  duoHp?: Record<DuoSide, number>;
  /** Duo : PV max de chacun (Baie Grena, PV Plus… ne profitent qu'à celui qui les a pris). */
  duoMax?: Record<DuoSide, number>;
  /** Duo fusionné en Multipi (Pointeau ADN). */
  duoFused?: boolean;
  relicOwner?: Record<string, DuoSide>;
  /** Tournoi des Champions : le champion affronté et son deck. */
  champion?: import('./champion').ChampionSetup;
  /** La Nuit Noire : le légendaire allié, et le Dynamax disponible (combat final). */
  ally?: 'zacian' | 'zamazenta';
  dynamax?: boolean;
  /** Règle de zone : météo des Terres Sauvages, règle de l'Ultra-Brèche. */
  zoneRule?: 'meteo-sauvage' | 'glitch' | 'safari' | 'tera' | import('../../data/zone-rules').UltraRuleId;
}

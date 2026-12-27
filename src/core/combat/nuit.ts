// La Nuit Noire : le légendaire allié (Zacian ou Zamazenta), Éthernatos qui frappe aussi l'allié, et le Dynamax du joueur.
import type { CardDef, Effect, EnemyMove } from '../model';
import type { PokeType } from '../types';
import type { Combat } from './engine';
import type { EnemyState, Fighter } from './types';
import { computeDamage } from './damage';
import { CARD_DEFS } from '../../data/cards';

export type AllyKind = 'zacian' | 'zamazenta' | 'togepi';
export interface AllyState { kind: AllyKind; name: string; dex: number; hp: number; maxHp: number; block: number }

/** Statistiques de l'allié : PV, dégâts de sa capacité signature (et Protection donnée par Zamazenta). */
export const ALLY_STATS = {
  zacian: { name: 'Zacian Épée Suprême', dex: 888, sprite: '10188', hp: 100, move: 'Gladius Maximus', type: 'acier' as PokeType, types: ['fee'] as PokeType[], dmg: 9, block: 0 },
  zamazenta: { name: 'Zamazenta Bouclier Suprême', dex: 889, sprite: '10189', hp: 100, move: 'Aegis Maxima', type: 'acier' as PokeType, types: ['combat'] as PokeType[], dmg: 6, block: 6 },
  // Quête de l'Œuf : Togepi (objet tenu) lance Métronome à la fin de chaque tour
  togepi: { name: 'Togepi', dex: 175, sprite: '175', hp: 20, move: 'Métronome', type: 'normal' as PokeType, types: ['fee'] as PokeType[], dmg: 0, block: 0 },
};

export function newAlly(kind: AllyKind): AllyState {
  const s = ALLY_STATS[kind];
  return { kind, name: s.name, dex: s.dex, hp: s.hp, maxHp: s.hp, block: 0 };
}

/** L'allié en Fighter (pour les calculs de dégâts et de types). */
function allyFighter(a: AllyState): Fighter {
  return { name: a.name, hp: a.hp, maxHp: a.maxHp, block: a.block, statuses: {}, types: ALLY_STATS[a.kind].types, dex: a.dex } as unknown as Fighter;
}

/** Fin de ton tour : l'allié frappe un ennemi avec sa capacité signature (Zamazenta te donne aussi de la Protection). */
export function allyAttack(c: Combat): void {
  const a = c.ally;
  if (!a || a.hp <= 0) return;
  if (a.kind === 'togepi') { togepiMetronome(c); return; }
  const s = ALLY_STATS[a.kind];
  const alive = c.aliveEnemies();
  if (!alive.length) return;
  // Il vise l'ennemi le plus abîmé (pour achever), sinon le premier
  const t = [...alive].sort((x, y) => x.hp + x.block - (y.hp + y.block))[0];
  c.events.push({ type: 'player-move', name: `${a.name} utilise ${s.move} !` });
  const { amount, effectiveness } = computeDamage(s.dmg + (c.dynaTurns > 0 ? 4 : 0), allyFighter(a), t, s.type);
  c.dealDamage(t, t.uid, amount, effectiveness);
  if (s.block) c.gainBlock(c.player, 'player', s.block);
  c.checkEnd();
}

/** Effets qu'on peut tirer au Métronome de Togepi : ceux qui marchent avec n'importe quel Pokémon. */
const METRONOME_OK = new Set(['degats', 'statut', 'protection', 'pioche', 'soin', 'mur', 'meteo', 'casse-protection', 'affaiblit']);
let metronomePool: CardDef[] | null = null;
/** Les cartes du Métronome de Togepi : n'importe quelle attaque ou technique du jeu, tous Pokémon confondus. */
export function togepiPool(): CardDef[] {
  return (metronomePool ??= Object.values(CARD_DEFS).filter((d) => (d.category === 'attaque' || d.category === 'technique') && !d.requires && !d.special
    && d.effects.length > 0 && !d.onDraw && d.rarity !== 'depart' && d.effects.every((e) => METRONOME_OK.has(e.kind)) && !d.id.startsWith('z-')));
}

/** Togepi : Métronome joue une carte au hasard parmi toutes celles du jeu (sur un ennemi au hasard). */
function togepiMetronome(c: Combat): void {
  if (!c.aliveEnemies().length) return;
  const pick = c.rng.pick(togepiPool());
  c.events.push({ type: 'player-move', name: `Togepi utilise Métronome : ${pick.name} !` });
  c.events.push({ type: 'show-card', def: pick, label: 'Métronome de Togepi' });
  const t = c.rng.pick(c.aliveEnemies());
  for (const e of pick.effects) {
    if ((c.phase as string) === 'victoire' || (c.phase as string) === 'defaite') break;
    c.resolve(e, pick, t && t.hp > 0 ? t : c.aliveEnemies()[0]);
  }
  c.checkEnd();
}

/** Les ennemis visent Togepi une fois sur deux : il encaisse toute l'attaque (sa Protection d'abord). */
export function togepiTakesHit(c: Combat): boolean {
  const a = c.ally;
  return !!a && a.kind === 'togepi' && a.hp > 0 && c.rng.next() < 0.5;
}
export function hitTogepi(c: Combat, e: EnemyState, m: EnemyMove, extra: number): number {
  const a = c.ally!;
  let dealt = 0;
  for (let i = 0; i < (m.hits ?? 1) && a.hp > 0; i++) {
    const r = computeDamage(m.damage! + extra, e, allyFighter(a), m.pokeType ?? 'normal');
    const amount = Math.floor(r.amount * c.fieldMult(m.pokeType ?? 'normal', c.has('lunettes-filtre')));
    const blocked = m.pierce ? 0 : Math.min(a.block, amount);
    a.block -= blocked;
    const rest = Math.min(a.hp, amount - blocked);
    a.hp -= rest;
    dealt += amount;
    c.events.push({ type: 'damage', target: 'allie', amount: rest, blocked, effectiveness: r.effectiveness });
    if (a.hp <= 0) { c.events.push({ type: 'ko', target: 'allie' }); c.events.push({ type: 'player-move', name: 'Togepi est K.O. !' }); }
  }
  return dealt;
}

/** Éthernatos : chacune de ses attaques touche aussi ton allié. */
export function hitAlly(c: Combat, e: EnemyState, m: EnemyMove, extra: number): void {
  const a = c.ally;
  if (!a || a.hp <= 0 || m.damage === undefined) return;
  const g = c.gimmickOf(e);
  if (g !== 'eternatos' && g !== 'infinimax') return;
  for (let i = 0; i < (m.hits ?? 1) && a.hp > 0; i++) {
    const { amount, effectiveness } = computeDamage(m.damage + extra, e, allyFighter(a), m.pokeType ?? 'normal');
    const blocked = Math.min(a.block, amount);
    a.block -= blocked;
    const rest = Math.min(a.hp, amount - blocked);
    a.hp -= rest;
    c.events.push({ type: 'damage', target: 'allie', amount: rest, blocked, effectiveness });
    if (a.hp <= 0) { c.events.push({ type: 'ko', target: 'allie' }); c.events.push({ type: 'player-move', name: `${a.name} est K.O. !` }); }
  }
}

// ——— Dynamax du joueur (combat final de la Nuit Noire) ———

/** Capacités Dynamax : nom et effet en plus selon le type de l'attaque. */
export const MAX_MOVES: Record<PokeType, { name: string; fx?: Effect; text: string }> = {
  feu: { name: 'Pyromax', fx: { kind: 'meteo', id: 'zenith', turns: 5 }, text: 'Zénith' },
  eau: { name: 'Hydromax', fx: { kind: 'meteo', id: 'pluie', turns: 5 }, text: 'Pluie' },
  plante: { name: 'Végémax', fx: { kind: 'meteo', id: 'champ-herbu', turns: 5 }, text: 'Champ Herbu' },
  electrik: { name: 'Fulguromax', fx: { kind: 'meteo', id: 'champ-electrifie', turns: 5 }, text: 'Champ Électrifié' },
  glace: { name: 'Cryomax', fx: { kind: 'meteo', id: 'neige', turns: 5 }, text: 'Neige' },
  roche: { name: 'Lithomax', fx: { kind: 'meteo', id: 'tempete-sable', turns: 5 }, text: 'Tempête de Sable' },
  psy: { name: 'Psychomax', fx: { kind: 'meteo', id: 'champ-psychique', turns: 5 }, text: 'Champ Psychique' },
  fee: { name: 'Enchantomax', fx: { kind: 'meteo', id: 'champ-brumeux', turns: 5 }, text: 'Champ Brumeux' },
  combat: { name: 'Pugilomax', fx: { kind: 'statut', status: 'attaque', stacks: 1, on: 'soi' }, text: 'Attaque +1' },
  vol: { name: 'Aéromax', fx: { kind: 'pioche', amount: 1 }, text: 'pioche 1 carte' },
  poison: { name: 'Toxinomax', fx: { kind: 'statut', status: 'poison', stacks: 3, on: 'cible' }, text: '3 Poison' },
  sol: { name: 'Sismomax', fx: { kind: 'statut', status: 'defense', stacks: 1, on: 'soi' }, text: 'Défense +1' },
  insecte: { name: 'Insectomax', fx: { kind: 'statut', status: 'attaque', stacks: -1, on: 'cible' }, text: 'Attaque −1 à la cible' },
  spectre: { name: 'Spectromax', fx: { kind: 'statut', status: 'defense', stacks: -1, on: 'cible' }, text: 'Défense −1 à la cible' },
  dragon: { name: 'Dracomax', fx: { kind: 'statut', status: 'attaque', stacks: -2, on: 'cible' }, text: 'Attaque −2 à la cible' },
  tenebres: { name: 'Sombromax', fx: { kind: 'statut', status: 'defense', stacks: -2, on: 'cible' }, text: 'Défense −2 à la cible' },
  acier: { name: 'Métallomax', fx: { kind: 'protection', amount: 6 }, text: '6 Protection' },
  normal: { name: 'Normalomax', fx: { kind: 'statut', status: 'paralysie', stacks: 1, on: 'cible' }, text: '1 Paralysie' },
  inconnu: { name: 'Normalomax', text: '' },
} as Record<PokeType, { name: string; fx?: Effect; text: string }>;

export const DYNAMAX_TURNS = 3;

/** Une attaque pendant le Dynamax : capacité Dynamax du type (dégâts ×1,5 et un effet en plus). */
export function maxMove(d: CardDef): CardDef {
  if (d.category !== 'attaque') return d;
  const mm = MAX_MOVES[d.pokeType] ?? MAX_MOVES.normal;
  const effects = d.effects.map((e) => (e.kind === 'degats' ? { ...e, amount: Math.round(e.amount * 1.5) } : e));
  return { ...d, name: mm.name, effects: mm.fx ? [...effects, mm.fx] : effects, artName: d.artName ?? d.name.replace(/\+$/, ''), dynamax: true };
}

/** Le joueur se Dynamaxe (une fois, pendant le combat final). */
export function dynamax(c: Combat): void {
  if (!c.canDynamax || c.dynaUsed || c.phase !== 'joueur') return;
  c.dynaUsed = true;
  c.dynaTurns = DYNAMAX_TURNS;
  c.events.push({ type: 'player-move', name: `${c.player.name} se Dynamaxe !` });
}

/** Fin de ton tour : le Dynamax s'use. */
export function dynamaxTurnEnd(c: Combat): void {
  if (c.dynaTurns <= 0) return;
  c.dynaTurns--;
  if (!c.dynaTurns) c.events.push({ type: 'player-move', name: `${c.player.name} reprend sa taille normale.` });
}

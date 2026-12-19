// Effets des talents des Pokémon sauvages, une fois leur carte Talent jouée (voir data/enemy-openers).
import type { Combat } from './engine';
import type { EnemyState } from './types';
import type { StatusId } from '../model';
import { ENEMY_TALENTS, type EnemyTalentId } from '../../data/enemy-openers';

const BAD: StatusId[] = ['brulure', 'poison', 'vampigraine', 'paralysie', 'peur', 'confusion', 'sommeil', 'gel', 'attraction', 'maudit', 'ligote', 'tourmente'];
const has = (e: EnemyState, t: EnemyTalentId) => !!e.talents?.includes(t);

/** La carte Talent est jouée : le talent devient actif pour le combat. */
export function activateTalent(c: Combat, e: EnemyState, t: EnemyTalentId): void {
  (e.talents ??= []).includes(t) || e.talents.push(t);
  c.events.push({ type: 'enemy-move', uid: e.uid, name: `Talent : ${ENEMY_TALENTS[t].name}` });
  if (t === 'intimidation') { c.addStatus(c.player, 'player', 'attaque', -1); e.flags.intim = 2; }
}

/** Le joueur vient de frapper cet ennemi. */
export function talentOnHit(c: Combat, e: EnemyState): void {
  if (!e.talents?.length || c.phase !== 'joueur' || c.player.hp <= 0) return;
  const back = has(e, 'pico-defense') ? 3 : has(e, 'peau-dure') ? 2 : 0;
  if (back) c.loseHp(c.player, 'player', back, 'carte');
  for (const [t, st, n] of [['statik', 'paralysie', 1], ['point-poison', 'poison', 2], ['corps-ardent', 'brulure', 2]] as const) {
    if (has(e, t) && c.rng.next() < 0.3) { c.events.push({ type: 'enemy-move', uid: e.uid, name: `${ENEMY_TALENTS[t].name} !` }); c.addStatus(c.player, 'player', st, n); }
  }
}

/** Fermeté : survit une fois à un coup fatal. */
export function talentSturdy(c: Combat, e: EnemyState, amount: number): number {
  if (!has(e, 'fermete') || e.flags.sturdy || amount < e.hp) return amount;
  e.flags.sturdy = 1;
  c.events.push({ type: 'enemy-move', uid: e.uid, name: 'Fermeté : il tient bon !' });
  return Math.max(0, e.hp - 1);
}

/** Cran : premier statut négatif reçu → Attaque +2. */
export function talentOnStatus(c: Combat, e: EnemyState, status: StatusId, stacks: number): void {
  if (!has(e, 'cran') || e.flags.cran || stacks <= 0 || !BAD.includes(status)) return;
  e.flags.cran = 1;
  c.events.push({ type: 'enemy-move', uid: e.uid, name: 'Cran !' });
  c.addStatus(e, e.uid, 'attaque', 2);
}

/** Début du tour de l'ennemi : Régé-Force, Coque Armure, Médic Nature, Intimidation. */
export function talentOnTurn(c: Combat, e: EnemyState): void {
  if (!e.talents?.length) return;
  if (has(e, 'regeneration') && e.hp < e.maxHp) c.healEnemy(e, Math.max(4, Math.round(e.maxHp * 0.05)));
  if (has(e, 'coque-armure')) c.gainBlock(e, e.uid, Math.max(5, Math.round(e.maxHp * 0.06)));
  if (has(e, 'intimidation') && (e.flags.intim ?? 0) > 0) { e.flags.intim--; c.addStatus(c.player, 'player', 'attaque', -1); }
  if (has(e, 'medic-nature')) {
    const bad = BAD.filter((s) => (e.statuses[s] ?? 0) > 0);
    if (bad.length) { delete e.statuses[c.rng.pick(bad)]; c.events.push({ type: 'enemy-move', uid: e.uid, name: 'Médic Nature : il se soigne d’un statut !' }); }
  }
}

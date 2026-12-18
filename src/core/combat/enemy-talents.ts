// Talents des Pokémon sauvages : un petit pouvoir passif inspiré de leur vrai talent, pour varier les combats de base.
import type { Combat } from './engine';
import type { EnemyState } from './types';
import type { StatusId } from '../model';

export type EnemyTalentId = 'pico-defense' | 'peau-dure' | 'intimidation' | 'statik' | 'point-poison' | 'corps-ardent' | 'fermete' | 'regeneration' | 'coque-armure' | 'cran' | 'medic-nature';

export const ENEMY_TALENTS: Record<EnemyTalentId, { name: string; text: string }> = {
  'pico-defense': { name: 'Pico Défense', text: 'Couvert d’épines : chaque coup que tu lui portes te renvoie 3 dégâts.' },
  'peau-dure': { name: 'Peau Dure', text: 'Peau rugueuse : chaque coup que tu lui portes te renvoie 2 dégâts.' },
  intimidation: { name: 'Intimidation', text: 'Au début du combat, ton Attaque baisse de 1.' },
  statik: { name: 'Statik', text: 'Chaque coup que tu lui portes a 30 % de chances de te donner 1 Paralysie.' },
  'point-poison': { name: 'Point Poison', text: 'Chaque coup que tu lui portes a 30 % de chances de t’infliger 2 Poison.' },
  'corps-ardent': { name: 'Corps Ardent', text: 'Chaque coup que tu lui portes a 30 % de chances de t’infliger 2 Brûlure.' },
  fermete: { name: 'Fermeté', text: 'Survit une fois à un coup fatal avec 1 PV.' },
  regeneration: { name: 'Régé-Force', text: 'Récupère 3 PV à chacun de ses tours.' },
  'coque-armure': { name: 'Coque Armure', text: 'Commence le combat avec 10 Protection.' },
  cran: { name: 'Cran', text: 'La première fois qu’il subit un statut négatif, il gagne Attaque +2.' },
  'medic-nature': { name: 'Médic Nature', text: 'Au début de son tour, se débarrasse d’un statut négatif.' },
};

/** Talent de chaque Pokémon sauvage (ennemis de base). */
export const ENEMY_TALENT_OF: Record<string, EnemyTalentId> = {
  grindur: 'pico-defense', qwilfish: 'pico-defense',
  carmache: 'peau-dure',
  abo: 'intimidation', arbok: 'intimidation', mascaiman: 'intimidation', granbull: 'intimidation', mastouffe: 'intimidation', khelocrok: 'intimidation',
  pikachu: 'statik', electrode: 'statik', zeblitz: 'statik', elekable: 'statik',
  rozbouton: 'point-poison', venipatte: 'point-poison', nidoking: 'point-poison', nidoqueen: 'point-poison',
  magmar: 'corps-ardent', galopa: 'corps-ardent', flambusard: 'corps-ardent',
  racaillou: 'fermete', gravalanch: 'fermete', grolem: 'fermete', onix: 'fermete', steelix: 'fermete', dinoclier: 'fermete', donphan: 'fermete', magneti: 'fermete', galekid: 'fermete',
  ramoloss: 'regeneration', corayon: 'regeneration',
  kabuto: 'coque-armure', kokiyas: 'coque-armure', crustabri: 'coque-armure', krabby: 'coque-armure', ecrapince: 'coque-armure', coquiperl: 'coque-armure', lokhlass: 'coque-armure', osselait: 'coque-armure', ossatueur: 'coque-armure',
  machoc: 'cran', machopeur: 'cran', makuhita: 'cran', ursaring: 'cran',
  staross: 'medic-nature', altaria: 'medic-nature', tylton: 'medic-nature',
};

const BAD: StatusId[] = ['brulure', 'poison', 'vampigraine', 'paralysie', 'peur', 'confusion', 'sommeil', 'gel', 'attraction', 'maudit', 'ligote', 'tourmente'];

export function talentOf(e: EnemyState): EnemyTalentId | undefined { return ENEMY_TALENT_OF[e.defId]; }

/** Début du combat : Intimidation, Coque Armure. */
export function talentsAtStart(c: Combat): void {
  for (const e of c.enemies) {
    const t = talentOf(e);
    if (t === 'coque-armure') c.gainBlock(e, e.uid, 10);
    if (t === 'intimidation') { c.addStatus(c.player, 'player', 'attaque', -1); c.events.push({ type: 'enemy-move', uid: e.uid, name: 'Intimidation !' }); }
  }
}

/** Le joueur vient de frapper cet ennemi (une fois par coup). */
export function talentOnHit(c: Combat, e: EnemyState): void {
  const t = talentOf(e);
  if (!t || c.phase !== 'joueur' || c.player.hp <= 0) return;
  const back = t === 'pico-defense' ? 3 : t === 'peau-dure' ? 2 : 0;
  if (back) { c.events.push({ type: 'enemy-move', uid: e.uid, name: `${ENEMY_TALENTS[t].name} !` }); c.loseHp(c.player, 'player', back, 'carte'); return; }
  const st: StatusId | undefined = t === 'statik' ? 'paralysie' : t === 'point-poison' ? 'poison' : t === 'corps-ardent' ? 'brulure' : undefined;
  if (st && c.rng.next() < 0.3) {
    c.events.push({ type: 'enemy-move', uid: e.uid, name: `${ENEMY_TALENTS[t].name} !` });
    c.addStatus(c.player, 'player', st, st === 'paralysie' ? 1 : 2);
  }
}

/** Fermeté : survit une fois à un coup fatal. Renvoie la perte de PV corrigée. */
export function talentSturdy(c: Combat, e: EnemyState, amount: number): number {
  if (talentOf(e) !== 'fermete' || e.flags.sturdy || amount < e.hp) return amount;
  e.flags.sturdy = 1;
  c.events.push({ type: 'enemy-move', uid: e.uid, name: 'Fermeté : il tient bon !' });
  return Math.max(0, e.hp - 1);
}

/** Cran : premier statut négatif reçu → Attaque +2. */
export function talentOnStatus(c: Combat, e: EnemyState, status: StatusId, stacks: number): void {
  if (talentOf(e) !== 'cran' || e.flags.cran || stacks <= 0 || !BAD.includes(status)) return;
  e.flags.cran = 1;
  c.events.push({ type: 'enemy-move', uid: e.uid, name: 'Cran !' });
  c.addStatus(e, e.uid, 'attaque', 2);
}

/** Début du tour de l'ennemi : Régé-Force, Médic Nature. */
export function talentOnTurn(c: Combat, e: EnemyState): void {
  const t = talentOf(e);
  if (t === 'regeneration' && e.hp < e.maxHp) c.healEnemy(e, 3);
  if (t === 'medic-nature') {
    const bad = BAD.filter((s) => (e.statuses[s] ?? 0) > 0);
    if (bad.length) { const s = c.rng.pick(bad); delete e.statuses[s]; c.events.push({ type: 'enemy-move', uid: e.uid, name: 'Médic Nature : il se soigne d’un statut !' }); }
  }
}

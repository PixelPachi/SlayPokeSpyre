// Bébé Kangourex (familier) : attaques, coups reçus, invocation.
import type { Combat } from './engine';
import type { EnemyState } from './types';
import type { StatusId } from '../model';
import { BABY_FIGHTER } from './constants';
import { computeDamage } from './damage';
import type { Effectiveness } from '../types';

/** Le Bébé Kangourex attaque (Puissance + Attaque de sa mère, type Normal). */
export function familiarAttack(c: Combat, times: number, target?: EnemyState, status?: StatusId, stacks?: number): void {
  const f = c.player.familiar;
  if (!f || f.hp <= 0) return;
  const stage = c.dragonStage();
  const type = c.oceanBaby ? 'eau' : stage >= 3 ? 'feu' : stage ? 'dragon' : 'normal';
  // Marée Protectrice (ou Lance-Flammes de Drattak) : le Bébé frappe toutes les cibles
  const wide = !!c.player.powers['maree-protectrice'] || stage >= 3;
  if (stage >= 3 && !status) { status = 'brulure'; stacks = 1; }
  for (let i = 0; i < times; i++) {
    c.achAdd('bebe');
    const alive = c.aliveEnemies();
    if (!alive.length) return;
    const targets = wide ? alive : [target && target.hp > 0 ? target : c.rng.pick(alive)];
    const baby = { ...BABY_FIGHTER, types: c.oceanBaby ? ['eau' as const] : stage >= 3 ? ['dragon' as const, 'vol' as const] : stage ? ['dragon' as const] : BABY_FIGHTER.types, statuses: { attaque: c.player.statuses.attaque ?? 0 } };
    c.events.push({ type: 'player-move', name: stage >= 3 ? 'Drattak utilise Lance-Flammes !' : stage === 2 ? 'Drackhaus charge !' : stage ? 'Draby attaque !' : 'Le Bébé attaque !' });
    c.babyHits++;
    if (c.shinySkin) c.moneyGained += 3; // Bébé Porte-Bonheur
    for (const t of targets) {
      if (t.hp <= 0) continue;
      const { amount, effectiveness } = computeDamage(f.power, baby, t, type);
      c.dealDamage(t, t.uid, amount, effectiveness);
      if (status && stacks && t.hp > 0) c.addStatus(t, t.uid, status, stacks);
    }
    c.checkEnd();
  }
}

/** Le Bébé encaisse un coup ; renvoie les dégâts qu'il n'a pas pu absorber. */
export function hitFamiliar(c: Combat, amount: number, effectiveness: Effectiveness): number {
  const f = c.player.familiar!;
  amount = Math.max(0, amount - (f.defense ?? 0));
  const blocked = Math.min(f.block, amount);
  f.block -= blocked;
  const rest = Math.min(f.hp, amount - blocked);
  f.hp -= rest;
  c.events.push({ type: 'damage', target: 'bebe', amount: rest, blocked, effectiveness });
  // Instinct maternel : voir son Bébé blessé donne aussi de la Rage
  if (rest > 0 && c.player.character === 'kangourex') c.addStatus(c.player, 'player', 'rage', 1 + (c.player.powers.rancune ?? 0));
  if (f.hp <= 0) {
    c.events.push({ type: 'ko', target: 'bebe' });
    // Kangourex enrage (une fois par combat) : Attaque +2 pour le combat
    if (!c.babyEnraged) { c.babyEnraged = true; c.addStatus(c.player, 'player', 'attaque', 2); }
  }
  return amount - blocked - rest;
}

/** Invocation : le Bébé gagne X PV max et X PV ; s'il est K.O., il revient avec X PV. */
export function invoke(c: Combat, n: number): void {
  // Mew qui joue une carte d'Invocation : le Bébé Mew arrive sur le terrain (même comportement que le Bébé Kangourex)
  if (!c.player.familiar && c.player.character === 'mew' && n > 0) {
    c.player.familiar = { hp: n, maxHp: n, power: 3, block: 0, mega: false };
    c.events.push({ type: 'player-move', name: `Invocation ${n} : le Bébé Mew apparaît !` });
    c.events.push({ type: 'heal', target: 'bebe', amount: n });
    return;
  }
  const f = c.player.familiar;
  if (!f || n <= 0) return;
  if (f.hp <= 0) {
    f.maxHp = n; f.hp = n; f.block = 0;
    c.events.push({ type: 'player-move', name: `Invocation ${n} : le Bébé revient !` });
  } else {
    f.maxHp += n; f.hp += n;
  }
  c.events.push({ type: 'heal', target: 'bebe', amount: n });
}

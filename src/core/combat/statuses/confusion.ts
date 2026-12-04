// Confusion : -25 % de Protection gagnée ; attaquer en étant confus blesse le porteur (autant de PV que de
// cumuls). Elle a son propre minuteur : elle disparaît deux tours (du porteur) après avoir été infligée.
import type { CardDef } from '../../model';
import type { Combat } from '../engine';
import type { EnemyState, Fighter } from '../types';
import type { StatusDef } from './index';

/** Tours restants avant que la Confusion ne disparaisse, par combattant. */
const CONF_TURNS = new WeakMap<object, number>();

export const CONFUSION: StatusDef & { tick: (f: Fighter) => void } = {
  afterStack: (x) => { if (x.stacks > 0) CONF_TURNS.set(x.f, 2); },
  /** Fin du tour du porteur. */
  tick: (f) => {
    if ((f.statuses.confusion ?? 0) <= 0) return;
    const t = (CONF_TURNS.get(f) ?? 2) - 1;
    if (t <= 0) { delete f.statuses.confusion; CONF_TURNS.delete(f); } else CONF_TURNS.set(f, t);
  },
};

/** Le joueur confus qui joue une attaque se blesse. */
export function confusedPlayerAttack(c: Combat, d: CardDef): void {
  if (d.category === 'attaque' && (c.player.statuses.confusion ?? 0) > 0 && c.phase === 'joueur') {
    c.events.push({ type: 'player-move', name: 'Confus, il se blesse !' });
    c.loseHp(c.player, 'player', c.player.statuses.confusion!, 'carte');
  }
}

/** L'ennemi confus se blesse après avoir attaqué. */
export function confusedEnemyAttack(c: Combat, e: EnemyState, uid: number): void {
  if ((e.statuses.confusion ?? 0) > 0 && e.hp > 0) { c.events.push({ type: 'enemy-move', uid, name: 'Confus, il se blesse !' }); c.dealDamage(e, uid, e.statuses.confusion!, 'normal'); }
}

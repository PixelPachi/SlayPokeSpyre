// Effets conditionnels génériques : « Si … : effets bonus » (Aura, statut de la cible, mur, carte d'un autre Pokémon).
import type { SiCond } from '../../model';
import type { Combat } from '../engine';
import type { EnemyState } from '../types';
import type { EffectHandlers } from './types';
import { stacksOf } from '../utils';
import { isDynaFoe } from '../damage';

/** La condition est-elle remplie (sans rien consommer) ? */
export function condMet(c: Combat, cond: SiCond, target: EnemyState | null | undefined): boolean {
  const p = c.player;
  if ('aura' in cond) return Math.max(p.aura, c.auraAtPlay) >= cond.aura; // l'attaque a pu consommer l'Aura juste avant
  if ('cible' in cond) return !!target && stacksOf(target, cond.cible) > 0; // le Magma compte comme de la Brûlure
  if ('soi' in cond) return (p.statuses[cond.soi] ?? 0) >= (cond.min ?? 1);
  if ('mur' in cond) return !!(p.statuses['mur-protection'] || p.statuses['mur-lumiere']);
  if ('autrePoke' in cond) return c.otherPokeTurn === c.turn;
  if ('gardien' in cond) return c.boss || c.elite; // contre un gardien ou un dominant
  if ('dynamax' in cond) return c.dynaTurns > 0;
  if ('cibleDyna' in cond) return !!target && isDynaFoe(c, target);
  if ('evoli' in cond) return c.player.character === 'evoli' && !c.eeveeEvo; // Évoli n'a pas évolué
  return false;
}

export const CONDITION_EFFECTS: EffectHandlers = {
  'prolonge-dynamax': (c, eff) => { if (c.dynaTurns > 0) { c.dynaTurns += eff.amount; c.events.push({ type: 'player-move', name: `Le Dynamax dure ${eff.amount > 1 ? `${eff.amount} tours` : '1 tour'} de plus !` }); } },
  'prochaine-gratuite': (c) => { c.nextFree++; c.events.push({ type: 'player-move', name: 'Grande Éclipse : ta prochaine carte sera gratuite !' }); },
  si: (c, eff, d, target) => {
    if (!condMet(c, eff.cond, target)) return;
    for (const f of eff.fx) { if (c.phase !== 'joueur') return; c.resolve(f, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]); }
  },
};

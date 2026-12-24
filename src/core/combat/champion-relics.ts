// Rubans de Champion (récompenses du Tournoi des Champions) : effets de début de tour.
import { poser } from './cremy';
import type { CardDef, Effect } from '../model';
import type { Combat } from './engine';
import { resolveEffect } from './effects';

const DUMMY = { id: 'ruban', name: 'Ruban', character: 'normal', pokeType: 'normal', category: 'technique', rarity: 'rare', cost: 0, target: 'soi', effects: [], upgrade: {} } as unknown as CardDef;
const run = (c: Combat, ...fx: Effect[]) => { for (const e of fx) resolveEffect(c, e, DUMMY, undefined); };

export function championRelicsTurn(c: Combat): void {
  if (c.turn === 1) {
    if (c.has('ruban-aura')) c.relicFired('ruban-aura', () => c.gainAura(8, true));
    if (c.has('ruban-maternel')) c.relicFired('ruban-maternel', () => run(c, { kind: 'invocation', amount: 6 }, { kind: 'bebe-puissance', amount: 1 }));
    if (c.has('ruban-ancestral')) c.relicFired('ruban-ancestral', () => run(c, { kind: 'ajoute-carte', from: 'tous', count: 1, free: true }));
    if (c.has('ruban-artiste')) c.relicFired('ruban-artiste', () => { c.moneyGained += 10; });
    if (c.has('ruban-scene')) c.relicFired('ruban-scene', () => run(c, { kind: 'mur', mur: 'mur-protection' }));
    if (c.has('ruban-spectral')) c.relicFired('ruban-spectral', () => c.addStatus(c.player, 'player', 'mue', 1));
    if (c.has('ruban-illusion')) c.relicFired('ruban-illusion', () => { for (const e of c.aliveEnemies()) c.addStatus(e, e.uid, 'tourmente', 1); });
    if (c.has('ruban-evolution')) c.relicFired('ruban-evolution', () => c.draw(2));
    if (c.has('ruban-sucre')) c.relicFired('ruban-sucre', () => { poser(c, 'hasard', false); poser(c, 'hasard', false); });
    if (c.has('ruban-plume')) c.relicFired('ruban-plume', () => { run(c, { kind: 'brindibou', id: 'fleche', n: 1 }); c.addStatus(c.player, 'player', 'visee', 4); });
    if (c.has('ruban-plasma')) c.relicFired('ruban-plasma', () => c.addStatus(c.player, 'player', 'courant', 5));
  }
  if (c.has('ruban-sylvestre')) {
    const n = c.aliveEnemies().filter((e) => (e.statuses.ligote ?? 0) > 0 || (e.statuses.vampigraine ?? 0) > 0).length;
    if (n > 0) c.relicFired('ruban-sylvestre', () => c.healPlayer(n));
  }
  if (c.has('ruban-flamboyant')) c.relicFired('ruban-flamboyant', () => c.addStatus(c.player, 'player', 'elan', 1));
  if (c.has('ruban-jumeaux') && c.duo) c.relicFired('ruban-jumeaux', () => run(c, { kind: 'duo-soin', amount: 2 }));
}

// Gardiens et dominants : leurs attaques épuisent tes cartes (au lieu de les défausser) et les montrent.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';

it('Prescience Royale (Roigada) épuise 2 cartes et les montre', () => {
  const c = new Combat({ character: 'riolu', deck: Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'pisto-poing', upgraded: false })), enemies: ['roigada'], seed: 'RG', relics: [], hp: 80, maxHp: 80, boss: true } as never);
  const e = c.enemies[0];
  const mv = { id: 'prescience-royale', name: 'Prescience Royale', weight: 0, intent: 'attaque', pokeType: 'psy', damage: 10, discard: 2 } as never;
  e.intent = mv;
  c.endPlayerTurn();
  const before = c.exhaustPile.length;
  c.drainEvents();
  c.enemyAct(e.uid);
  expect(c.exhaustPile.length - before).toBe(2);
  const ev = c.drainEvents().find((x) => x.type === 'card-exhausted') as { defs: unknown[]; by: string } | undefined;
  expect(ev?.defs.length).toBe(2);
  expect(ev?.by).toBe('Prescience Royale');
});

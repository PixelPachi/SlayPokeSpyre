// Munja (décembre) : Éclosion Fantôme, Tour de Magie+, Danse Lames+, Aromabrume sur cartes enchantées, Arceus et les Mues.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { cardDef } from '../src/data/cards';

const mk = (hand: { defId: string; upgraded?: boolean }[], enemies = ['rattata'], character = 'munja') => {
  const deck = [...hand, ...Array.from({ length: 10 }, () => ({ defId: 'mun-griffe', upgraded: false }))].map((k, i) => ({ uid: i + 1, defId: k.defId, upgraded: !!k.upgraded }));
  const c = new Combat({ character, deck, enemies, seed: 'DEC', relics: [], hp: character === 'munja' ? 1 : 80, maxHp: character === 'munja' ? 1 : 80 } as never);
  c.drawPile.push(...c.hand.splice(0));
  c.hand = hand.map((_k, i) => c.drawPile.splice(c.drawPile.findIndex((k) => k.uid === i + 1), 1)[0]);
  c.player.energy = 9;
  c.drainEvents();
  return c;
};
const nextTurn = (c: Combat) => { c.endPlayerTurn(); for (const e of c.aliveEnemies()) c.enemyAct(e.uid); c.endEnemyTurn(); };

it('Éclosion Fantôme : 1 Mue au début du tour seulement si tu n’en as pas', () => {
  const c = mk([{ defId: 'mun-eclosion-fantome' }]);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 999; e.intent = { ...e.intent, damage: 0, intent: 'boost' } as never;
  c.play(c.hand[0].uid, undefined);
  c.player.statuses.mue = 2;
  c.endPlayerTurn(); c.endEnemyTurn();
  expect(c.player.statuses.mue).toBe(2);
  delete c.player.statuses.mue;
  c.endPlayerTurn(); c.endEnemyTurn();
  expect(c.player.statuses.mue).toBe(1);
});

it('Tour de Magie+ : une carte contre 2 cartes épuisées', () => {
  const c = mk([{ defId: 'mun-tour-de-magie', upgraded: true }, { defId: 'mun-griffe' }]);
  c.exhaustPile.push({ uid: 950, defId: 'mun-mue', upgraded: false }, { uid: 951, defId: 'mun-reflet', upgraded: false });
  c.play(c.hand[0].uid, undefined);
  expect(c.pendingPick?.swap).toBe(true);
  c.pickCard(c.hand[0].uid);
  expect(c.hand.map((k) => k.uid).sort()).toEqual([950, 951]);
  expect(c.pendingPick).toBeNull();
});

it('Danse Lames+ : pioche 2 de plus, épuise 1', () => {
  expect(cardDef('mun-danse-lames', true).cost).toBe(1);
  const c = mk([{ defId: 'mun-danse-lames', upgraded: true }], ['rattata'], 'riolu');
  c.play(c.hand[0].uid, undefined);
  nextTurn(c);
  expect(c.hand.length).toBe(7);
  expect(c.pendingPick?.count).toBe(1);
});

it('Aromabrume améliore aussi une carte enchantée (sans changer l’enchantement)', () => {
  const c = mk([{ defId: 'n-aromabrume' }, { defId: 'ench:force:mun-griffe' }], ['rattata'], 'riolu');
  c.play(c.hand[0].uid, undefined);
  const k = c.hand.find((x) => x.defId === 'ench:force:mun-griffe')!;
  expect(k.upgraded).toBe(true);
  expect(c.def(k).name).toContain('+');
});

it('Arceus gagne des Mues en jouant les cartes de Munja', () => {
  const c = new Combat({ character: 'munja', deck: Array.from({ length: 6 }, (_, i) => ({ uid: i + 1, defId: 'mun-tenacite', upgraded: false })), enemies: ['arceus'], seed: 'M1', hp: 1, maxHp: 1, relics: [], act: 5, boss: true } as never);
  const e = c.enemies[0];
  c.endPlayerTurn(); c.enemyAct(e.uid);
  expect(e.statuses.mue ?? 0).toBeGreaterThan(0);
});

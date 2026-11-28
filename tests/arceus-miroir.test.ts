// Arceus (Miroir Originel) : cartes X jouées avec X = 2, cartes inutiles évitées, Protection gardée pendant ton tour.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { CARD_DEFS } from '../src/data/cards';

const mk = (ids: string[], seed: string) => new Combat({ character: 'caninos', deck: ids.map((defId, i) => ({ uid: i + 1, defId, upgraded: false })), enemies: ['arceus'], seed, hp: 500, maxHp: 500, relics: [], act: 5, boss: true } as never);

it('Arceus joue une carte X avec X = 2', () => {
  const x = Object.values(CARD_DEFS).find((d) => d.xCost && !d.special && d.effects.some((e) => e.kind === 'degats' && e.hits === undefined))!;
  const c = mk(Array(6).fill(x.id), 'ARCX');
  const per = (x.effects.find((e) => e.kind === 'degats') as { amount: number }).amount;
  expect(c.enemies[0].intent.damage).toBe(per * 2);
  expect(c.mirrorDef(x.id, false).name).toContain('X=2');
});

it('Arceus évite les cartes sans effet pour lui', () => {
  const useless = Object.values(CARD_DEFS).find((d) => !d.special && d.effects.length && d.effects.every((e) => e.kind === 'pioche' || e.kind === 'pa'))!;
  const atk = 'pisto-poing';
  for (const seed of ['A1', 'A2', 'A3', 'A4', 'A5']) {
    const c = mk([useless.id, useless.id, useless.id, useless.id, atk, atk], seed);
    const e = c.enemies[0];
    for (const m of [e.intent, ...(e.extraIntents ?? [])]) if (m.mirrorOf) expect(m.mirrorOf).toBe(atk);
  }
});

it('la Protection gagnée par une attaque copiée reste pendant ton tour', () => {
  const c = mk(Array(6).fill('pisto-poing'), 'ARCB');
  const e = c.enemies[0];
  expect(e.intent.block).toBeGreaterThan(0);
  c.endPlayerTurn(); c.enemyAct(e.uid); c.endEnemyTurn();
  expect(c.phase).toBe('joueur');
  expect(e.block).toBeGreaterThan(0);
});

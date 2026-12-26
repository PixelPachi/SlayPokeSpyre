import { describe, expect, it } from 'vitest';
import { Combat, makeDeck } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';

const start = (relics: string[]) => {
  const c = new Combat({ character: 'riolu', deck: makeDeck(CHARACTERS.riolu.starterDeck), enemies: ['rattata'], seed: 'ORBES', relics } as never);
  c.drainEvents();
  return c;
};

describe('Orbe Toxique / Orbe Flamme', () => {
  it('on commence vraiment le combat avec 3 Poison, sans en subir avant de jouer', () => {
    const c = start(['orbe-toxique']);
    expect(c.player.statuses.poison).toBe(3);
    expect(c.player.hp).toBe(c.player.maxHp);
  });
  it('on commence vraiment le combat avec 2 Brûlure', () => {
    const c = start(['orbe-flamme']);
    expect(c.player.statuses.brulure).toBe(2);
    expect(c.player.hp).toBe(c.player.maxHp);
  });
  it('le Poison agit ensuite normalement au tour suivant', () => {
    const c = start(['orbe-toxique']);
    const hp = c.player.hp;
    c.endPlayerTurn();
    for (const e of c.aliveEnemies()) if (c.phase === 'ennemi') c.enemyAct(e.uid);
    if (c.phase === 'ennemi') c.endEnemyTurn();
    expect(c.player.statuses.poison).toBe(2);
    expect(c.player.hp).toBeLessThanOrEqual(hp - 3);
  });
});

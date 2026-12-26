import { describe, expect, it } from 'vitest';
import { Combat, makeDeck } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';

function marks(upgraded: boolean, played: number) {
  const c = new Combat({ character: 'zeraora', deck: makeDeck(CHARACTERS.zeraora.starterDeck), enemies: ['rattata'], seed: 'MARQUE', relics: [] } as never);
  c.drainEvents();
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 500;
  c.cardsThisTurn = played;
  const k = { uid: 8888, defId: 'zer-ch-marque', upgraded };
  c.hand.push(k); c.player.energy = 5;
  c.play(k.uid, e.uid);
  return e.statuses.marque ?? 0;
}
describe('Marque du Vainqueur', () => {
  it('normale : autant de Marques que de cartes jouées (au moins 2)', () => {
    expect(marks(false, 0)).toBe(2);
    expect(marks(false, 4)).toBe(4);
  });
  it('améliorée : 2 Marques par carte jouée (au moins 3)', () => {
    expect(marks(true, 0)).toBe(3);
    expect(marks(true, 1)).toBe(3);
    expect(marks(true, 4)).toBe(8);
  });
});

// Photo de Ningale : une carte de plus au début du tour sans Mue.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';

const mk = (relics: string[]) => new Combat({ character: 'munja', deck: Array.from({ length: 15 }, (_, i) => ({ uid: i + 1, defId: 'mun-griffe', upgraded: false })), enemies: ['rattata'], seed: 'PH', relics, hp: 1, maxHp: 1 } as never);
const nextTurn = (c: Combat) => { c.endPlayerTurn(); for (const e of c.aliveEnemies()) { e.intent = { id: 'x', name: 'Rien', weight: 1, intent: 'boost' } as never; c.enemyAct(e.uid); } c.endEnemyTurn(); };

it('objet de départ de Munja', () => expect(CHARACTERS.munja.starterRelic).toBe('photo-ningale'));

it('sans Mue : 6 cartes ; avec une Mue : 5', () => {
  const c = mk(['photo-ningale']);
  expect(c.hand.length).toBe(6);
  c.player.statuses.mue = 1;
  nextTurn(c);
  expect(c.hand.length).toBe(5);
});

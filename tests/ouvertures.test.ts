import { it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { ENEMY_DEFS } from '../src/data/enemies';
import { ENEMY_OPENERS } from '../src/data/enemy-openers';

it('capacités d’ouverture : toutes les cibles existent et la jouent au premier tour', () => {
  for (const id of Object.keys(ENEMY_OPENERS)) expect(ENEMY_DEFS[id]?.opener, id).toBeTruthy();
  const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'charge', upgraded: false }));
  const c = new Combat({ character: 'riolu', deck, enemies: ['grindur'], seed: 'OUV', relics: [], hp: 70, maxHp: 70 } as never);
  expect(c.enemies[0].intent.name).toBe('Picots');
});

it('Picots : les Épines d’un ennemi piquent le joueur qui le frappe', () => {
  const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'charge', upgraded: false }));
  const c = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'OUV2', relics: [], hp: 70, maxHp: 70 } as never);
  const e = c.enemies[0]; e.statuses.epine = 3; e.hp = e.maxHp = 200; c.player.energy = 5;
  const hp = c.player.hp;
  c.play(c.hand[0].uid, e.uid);
  expect(c.player.hp).toBe(hp - 3);
});

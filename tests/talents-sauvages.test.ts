import { it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { ENEMY_DEFS } from '../src/data/enemies';
import { ENEMY_TALENT_OF } from '../src/core/combat/enemy-talents';

const mk = (enemy: string, character = 'riolu') => {
  const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'charge', upgraded: false }));
  const c = new Combat({ character, deck, enemies: [enemy], seed: 'TAL', relics: [], hp: 70, maxHp: 70 } as never);
  c.player.energy = 9;
  return c;
};

it('tous les talents visent des Pokémon qui existent', () => {
  for (const id of Object.keys(ENEMY_TALENT_OF)) expect(ENEMY_DEFS[id], id).toBeTruthy();
});

it('Pico Défense (Grindur) renvoie des dégâts, Coque Armure et Intimidation agissent au début', () => {
  const c = mk('grindur');
  const hp = c.player.hp;
  c.player.aura = 0;
  c.play(c.hand[0].uid, c.enemies[0].uid);
  expect(c.player.hp).toBe(hp - 3);
  expect(mk('kokiyas').enemies[0].block).toBeGreaterThanOrEqual(10);
  expect(mk('arbok').player.statuses.attaque).toBe(-1);
});

it('Fermeté : survit une fois à un coup fatal', () => {
  const c = mk('racaillou');
  const e = c.enemies[0]; e.hp = 3; e.block = 0;
  c.play(c.hand[0].uid, e.uid);
  expect(e.hp).toBe(1);
  c.play(c.hand[0].uid, e.uid);
  expect(e.hp).toBe(0);
});

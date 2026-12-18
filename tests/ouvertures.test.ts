import { it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { ENEMY_DEFS } from '../src/data/enemies';
import { ENEMY_TALENT_OF } from '../src/data/enemy-openers';
import { cardDef } from '../src/data/cards';
import { copyId } from '../src/data/copies';

const mk = (enemy: string) => {
  const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'charge', upgraded: false }));
  const c = new Combat({ character: 'riolu', deck, enemies: [enemy], seed: 'OUV', relics: [], hp: 70, maxHp: 70 } as never);
  c.player.energy = 9; c.player.aura = 0;
  return c;
};

it('chaque Pokémon concerné joue sa carte Talent au premier tour', () => {
  for (const id of Object.keys(ENEMY_TALENT_OF)) expect(ENEMY_DEFS[id]?.opener, id).toBeTruthy();
  expect(mk('grindur').enemies[0].intent.name).toBe('Pico Défense');
});

it('Pico Défense actif : chaque coup te renvoie 3 dégâts ; Fermeté survit une fois', () => {
  const c = mk('grindur');
  const e = c.enemies[0]; e.talents = ['pico-defense']; e.hp = e.maxHp = 200;
  const hp = c.player.hp;
  c.play(c.hand[0].uid, e.uid);
  expect(c.player.hp).toBe(hp - 3);
  const d = mk('racaillou'); const r = d.enemies[0]; r.talents = ['fermete']; r.hp = 3; r.block = 0;
  d.play(d.hand[0].uid, r.uid); expect(r.hp).toBe(1);
});

it('copiée par Quelorior, la carte Talent devient un vrai talent', () => {
  const d = cardDef(copyId('grindur', 'talent-pico-defense'));
  expect(d.category).toBe('talent');
  expect(d.effects[0]).toMatchObject({ kind: 'pouvoir', power: 'peau-dure' });
});

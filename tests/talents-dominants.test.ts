// Dominants : certains jouent une carte Talent au premier tour.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { ENEMY_DEFS } from '../src/data/enemies';
import { ENEMY_TALENT_OF } from '../src/data/enemy-openers';

const DOMS = ['rattatac', 'mackogneur', 'mouscoto', 'migalos', 'chapignon', 'zeroid', 'flagadoss', 'chartor', 'maganon', 'galegon', 'tarinorme', 'rhinoferos', 'bastiodon', 'lamantine', 'mygavolt', 'lamperoie', 'sharpedo', 'drattak'];

it('chaque dominant concerné ouvre le combat avec sa carte Talent, qui reste active', () => {
  for (const id of DOMS) {
    expect(ENEMY_DEFS[id].opener).toBe(`talent-${ENEMY_TALENT_OF[id]}`);
    const c = new Combat({ character: 'riolu', deck: Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'pisto-poing', upgraded: false })), enemies: [id], seed: 'TD' + id, relics: [], hp: 999, maxHp: 999 } as never);
    const e = c.enemies[0];
    expect(e.intent.talent).toBe(ENEMY_TALENT_OF[id]);
    c.endPlayerTurn(); c.enemyAct(e.uid); c.endEnemyTurn();
    expect(e.talents).toContain(ENEMY_TALENT_OF[id]);
    for (let t = 0; t < 4 && c.phase === 'joueur'; t++) { c.endPlayerTurn(); for (const x of c.aliveEnemies()) c.enemyAct(x.uid); c.endEnemyTurn(); }
  }
});

it('Régé-Force et Coque Armure grandissent avec les PV du Pokémon', () => {
  const c = new Combat({ character: 'riolu', deck: Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'pisto-poing', upgraded: false })), enemies: ['flagadoss'], seed: 'FL', relics: [], hp: 999, maxHp: 999 } as never);
  const e = c.enemies[0];
  c.endPlayerTurn(); c.enemyAct(e.uid); c.endEnemyTurn();
  e.hp = 1; e.intent = { ...e.intent, intent: 'boost', damage: undefined, heal: undefined, block: undefined } as never;
  c.endPlayerTurn(); c.enemyAct(e.uid);
  expect(e.hp - 1).toBeGreaterThanOrEqual(Math.max(4, Math.round(e.maxHp * 0.05)));
});

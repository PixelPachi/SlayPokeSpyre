import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';

// Les dégâts affichés sur l'intention d'un ennemi doivent être ceux vraiment subis
const hitOnce = (setup: (c: Combat) => void, boss = false) => {
  const deck = Array.from({ length: 8 }, (_, i) => ({ uid: i + 1, defId: 'abri', upgraded: false }));
  const c = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'INT', relics: [], boss } as never);
  const e = c.enemies[0];
  e.hp = e.maxHp = 500;
  e.intent = { id: 't', name: 'Test', weight: 1, intent: 'attaque', pokeType: 'electrik', damage: 12 } as never;
  c.player.hp = c.player.maxHp = 500; c.player.block = 0; c.player.statuses = {};
  setup(c);
  const shown = c.previewIntentDamage(e)!;
  c.endPlayerTurn(); c.drainEvents();
  c.enemyAct(e.uid);
  const got = c.drainEvents().reduce((t, x) => t + (x.type === 'damage' && x.target === 'player' ? x.amount + x.blocked : 0), 0);
  return { shown, got };
};

it('intention : Brûlure qui expire, terrain, gardien gelé, résistance', () => {
  for (const setup of [
    (c: Combat) => { c.enemies[0].statuses.brulure = 1; },
    (c: Combat) => { c.enemies[0].statuses.brulure = 3; },
    (c: Combat) => { c.setField('champ-electrifie' as never); },
    (c: Combat) => { c.resists.add('electrik'); },
  ]) { const r = hitOnce(setup); expect(r.got).toBe(r.shown); }
  const r = hitOnce((c) => { c.enemies[0].statuses.gel = 3; }, true);
  expect(r.got).toBe(r.shown);
});

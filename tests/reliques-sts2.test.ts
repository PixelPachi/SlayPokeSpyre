// Objets tenus inspirés de Slay the Spire 2.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';

const deck = (id: string, n = 8) => Array.from({ length: n }, (_, i) => ({ uid: i + 1, defId: id, upgraded: false }));
const mk = (relics: string[], id = 'griffe') => new Combat({ character: 'caninos', deck: deck(id), enemies: ['rattata'], seed: 'STS', relics, hp: 60, maxHp: 60 } as never);

it('Carton Rouge, Boule Fumée, Assurance Échec agissent au début du combat', () => {
  const c = new Combat({ character: 'caninos', deck: deck('griffe'), enemies: ['kicklee'], seed: 'STS', relics: ['carton-rouge', 'boule-fumee', 'assurance-echec'] } as never);
  const e = c.enemies[0];
  expect(e.hp).toBe(e.maxHp - 9);
  expect(e.statuses.poison).toBe(4);
  expect(e.statuses.defense).toBe(-1);
});

it('Énergie Booster : +8 sur la première attaque seulement', () => {
  const a = mk([]), b = mk(['energie-booster']);
  for (const c of [a, b]) c.enemies[0].hp = c.enemies[0].maxHp = 999;
  a.play(a.hand[0].uid, a.enemies[0].uid); b.play(b.hand[0].uid, b.enemies[0].uid);
  expect((999 - b.enemies[0].hp) - (999 - a.enemies[0].hp)).toBe(8);
});

it('Glace Éternelle garde les PA ; PV Plus donne 14 PV max', () => {
  const c = mk(['glace-eternelle']);
  const max = c.player.maxEnergy;
  c.endPlayerTurn(); for (const e of c.aliveEnemies()) c.enemyAct(e.uid); c.endEnemyTurn();
  expect(c.player.energy).toBe(max + Math.min(3, max));
  const run = new Run('PV', 'riolu'); const m = run.maxHp;
  run.addRelic('pv-plus');
  expect(run.maxHp).toBe(m + 14);
});

// Pokémon des lacs (acte 3), Chaînes Rouges et Rune Sort.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { lacsEvent } from '../src/data/events-lacs';

const deck = Array.from({ length: 8 }, (_, i) => ({ uid: i + 1, defId: 'abri', upgraded: false }));

it('la rencontre des lacs ouvre l’acte 3, avec un seul des trois qui parle', () => {
  const run = new Run('LACS', 'riolu');
  run.act = 3;
  expect(run.needsWelcome).toBe(true);
  const ev = lacsEvent(run);
  expect(ev.choices).toHaveLength(3);
  expect(['crehelf', 'crefollet', 'crefadet']).toContain(run.lacGuide);
  ev.choices[1].apply(run);
  expect(run.relics).toContain('chaines-rouges');
  ev.choices[0].apply(run);
  expect(run.deck.some((c) => c.defId.startsWith('lac-'))).toBe(true);
});

it('les Chaînes Rouges bloquent Dialga Primal pendant 2 tours', () => {
  const c = new Combat({ character: 'riolu', deck, enemies: ['dialga-primal'], seed: 'CH', relics: ['chaines-rouges'], hp: 300, maxHp: 300, act: 4, boss: true } as never);
  const names: string[] = [];
  for (let t = 0; t < 3; t++) { c.endPlayerTurn(); for (const e of c.enemies) c.enemyAct(e.uid); c.endEnemyTurn(); names.push(c.drainEvents().filter((e) => e.type === 'enemy-move').map((e) => (e as { name: string }).name).join(' ')); }
  expect(names.filter((n) => n.includes('Chaînes Rouges'))).toHaveLength(2);
  expect(names[2]).not.toContain('Chaînes Rouges');
});

it('la Rune Sort retire 25 % des PV des dominants seulement', () => {
  const a = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'RS', relics: ['rune-sort'], elite: true } as never);
  const b = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'RS', relics: ['rune-sort'] } as never);
  expect(a.enemies[0].hp).toBe(a.enemies[0].maxHp - Math.floor(a.enemies[0].maxHp * 0.25));
  expect(b.enemies[0].hp).toBe(b.enemies[0].maxHp);
});

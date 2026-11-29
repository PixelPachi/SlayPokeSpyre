// Quelorior : les capacités copiées avec Gribouille peuvent fusionner à la Pension.
import { expect, it } from 'vitest';
import { Run } from '../src/core/run';
import { canFuse, cardDef, fusionId } from '../src/data/cards';
import { ENEMY_DEFS } from '../src/data/enemies';
import { copyId } from '../src/data/copies';

it('deux copies fusionnent et la carte fusionnée rejoint le deck de Quelorior', () => {
  const atk = Object.values(ENEMY_DEFS).flatMap((e) => e.moves.filter((m) => m.damage !== undefined && !m.signature && !m.playerStatus).map((m) => copyId(e.id, m.id)));
  const [a, b] = [atk[0], atk[5]];
  expect(canFuse(cardDef(a), cardDef(b))).toBe(true);
  const id = fusionId(a, false, b, false);
  const d = cardDef(id);
  expect(d.effects.length).toBeGreaterThan(0);
  const run = new Run('QF', 'quelorior');
  expect(run.canGainCard(id)).toBe(true);
  expect(run.canGainCard(fusionId('abri', false, 'abri', false))).toBe(false);
});

// Objectif de skin en K.O. de plusieurs types (Tisserand : Psy ou Ténèbres).
import { expect, it } from 'vitest';
import { skinDef } from '../src/data/skins';
import { killCount, skinProgress } from '../src/core/save';

const save = (stats: Record<string, number>) => ({ stats: { vipelierre: stats } }) as never;
const tis = skinDef('vipelierre', 'tisserand')!;

it('Tisserand : 15 K.O. de Pokémon Psy ou Ténèbres', () => {
  expect(tis.kills).toEqual({ type: ['psy', 'tenebres'], goal: 15 });
  expect(killCount(save({ 'ko-psy+tenebres': 9 }), 'vipelierre', tis.kills!)).toBe(9);
  expect(skinProgress(save({ 'ko-psy+tenebres': 20 }), 'vipelierre', tis)).toEqual([15, 15]);
});

it('garde la progression d’avant (meilleur compteur d’un seul type)', () => {
  expect(killCount(save({ 'ko-psy': 6, 'ko-tenebres': 11 }), 'vipelierre', tis.kills!)).toBe(11);
});

import { expect, it } from 'vitest';
import { unlockCharacters } from '../src/core/save';

it('Posipi & Négapi : débloqués après avoir gagné la tour avec Riolu, Vipélierre et Caninos', () => {
  const s = { characters: ['riolu'], beaten: { riolu: ['dialga-primal'], vipelierre: ['dialga-primal'] }, exp: {}, runs: 0 } as never;
  expect(unlockCharacters(s, 1, false)).not.toContain('duo');
  (s as { beaten: Record<string, string[]> }).beaten.caninos = ['dialga-primal'];
  expect(unlockCharacters(s, 1, false)).toContain('duo');
});

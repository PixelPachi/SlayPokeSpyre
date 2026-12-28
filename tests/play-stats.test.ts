import { describe, it, expect } from 'vitest';
import { recordPlayStats, type SaveData, type RunRecord } from '../src/core/save';

const rec = (over: Partial<RunRecord>): RunRecord => ({
  date: 0, character: 'riolu', form: 'Riolu', victory: false, floor: 10, act: 1, zone: 'x',
  killedBy: [{ name: 'Rayquaza', dex: 384 }], deck: [], relics: [], berries: [], exp: 0, seed: 's', maxHp: 70, ...over,
});

describe('Statistiques de l’Historique', () => {
  it('compte parties, victoires, cartes jouées, K.O. et gardiens', () => {
    const s: SaveData = { exp: {}, runs: 0 };
    recordPlayStats(s, rec({}), { 'poing-karate': 5 }, [], 3);
    recordPlayStats(s, rec({ victory: true, floor: 50 }), { 'poing-karate': 2, 'mur-lumiere': 1 }, ['heatran'], 12);
    const ps = s.playStats!;
    expect(ps.chars.riolu).toEqual({ runs: 2, wins: 1, best: 50 });
    expect(ps.cards['poing-karate']).toBe(7);
    expect(ps.killers.Rayquaza.n).toBe(1); // la victoire ne compte pas comme un K.O.
    expect(ps.bosses.heatran).toBe(1);
    expect(ps.modes.ascension).toEqual({ runs: 2, wins: 1 });
  });
  it('ignore les parties personnalisées', () => {
    const s: SaveData = { exp: {}, runs: 0 };
    recordPlayStats(s, rec({ mode: 'perso' }), {}, [], 0);
    expect(s.playStats).toBeUndefined();
  });
});

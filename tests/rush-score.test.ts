import { describe, expect, it } from 'vitest';
import { fmtChrono, rushScore } from '../src/core/run';
import { addHistory, type RunRecord, type SaveData } from '../src/core/save';

const rec = (o: Partial<RunRecord>): RunRecord => ({ date: 1, character: 'riolu', form: 'Riolu', victory: false, floor: 3, act: 1, zone: 'x', killedBy: [], deck: [], relics: [], berries: [], exp: 0, seed: 's', maxHp: 60, mode: 'rush', ...o });

describe('Boss Rush : score et chrono', () => {
  it('formate le chrono', () => {
    expect(fmtChrono(65_000)).toBe('1:05');
    expect(fmtChrono(3_725_000)).toBe('1:02:05');
  });
  it('calcule le score', () => {
    expect(rushScore({ elitesDefeated: 2, bossesDefeated: 1, hp: 30, rushTime: 0 }, false).total).toBe(700);
    // victoire : 9 dominants, 3 gardiens + Palkia, 40 PV, 20 minutes
    expect(rushScore({ elitesDefeated: 9, bossesDefeated: 4, hp: 40, rushTime: 1_200_000 }, true).total).toBe(1350 + 1200 + 1000 + 400 + 1200);
  });
  it('range les runs dans leur onglet et garde les records', () => {
    const s = { exp: {}, runs: 0 } as SaveData;
    addHistory(s, rec({ date: 1, rushScore: 500 }));
    addHistory(s, rec({ date: 2, victory: true, rushScore: 4000, rushTime: 900_000 }));
    addHistory(s, rec({ date: 3, victory: true, rushScore: 3000, rushTime: 800_000 }));
    expect(s.history ?? []).toHaveLength(0);
    expect(s.rushHistory).toHaveLength(3);
    expect(s.rushBest?.riolu).toMatchObject({ score: 4000, time: 800_000, runs: 3, wins: 2 });
  });
});

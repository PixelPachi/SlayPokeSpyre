import { describe, it, expect } from 'vitest';
import { Run } from '../src/core/run';
import { buildRecap } from '../src/coop/recap';
import { ACHIEVEMENTS } from '../src/core/achievements';
import type { SaveData } from '../src/core/save';

describe('Multijoueur : récap et succès', () => {
  it('le récap reprend les stats de la run et ce que tu as fait pour ton allié', () => {
    const run = new Run('R', 'riolu');
    run.coop = true;
    run.addFightStats({ cards: { 'Coup Croix': { n: 3, dmg: 60 }, Mitra: { n: 5, dmg: 20 } }, dealt: 80, taken: 12, blocked: 30, healed: 5, maxHit: 25, maxHitCard: 'Coup Croix' }, 4);
    run.coopStats = { 'coop-releve': 2, 'coop-bouclier': 14, 'coop-ko': 1 };
    const r = buildRecap(run);
    expect(r.dealt).toBe(80);
    expect(r.mvp?.name).toBe('Coup Croix');
    expect(r.releve).toBe(2);
    expect(r.bouclier).toBe(14);
    expect(r.ko).toBe(1);
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
  });
  it('les succès multi ne se débloquent qu’en multi', () => {
    const ach = (id: string) => ACHIEVEMENTS.find((a) => a.id === id)!;
    const save = {} as SaveData;
    const run = new Run('R', 'riolu');
    const fight = { won: true, boss: true, turns: 3, hpLost: 0, hpLeft: 10, peakAura: 0, maxHit: 0, peakBlock: 0, peakPoison: 0, peakBurn: 0, maxCardsTurn: 0, enemies: [], c: { 'coop-bouclier': 31 } };
    expect(ach('coop-gardien').check({ save, run, fight })).toBe(false);
    run.coop = true;
    expect(ach('coop-gardien').check({ save, run, fight })).toBe(true);
    expect(ach('coop-bouclier').check({ save, run, fight })).toBe(true);
    run.coopStats = { 'coop-releve': 3 };
    expect(ach('coop-releve').check({ save, run })).toBe(true);
    expect(ach('coop-5').check({ save: { coopWins: 5 } as SaveData })).toBe(true);
  });
});

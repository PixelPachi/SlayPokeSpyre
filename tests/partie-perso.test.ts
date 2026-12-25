// Partie personnalisée et Run du jour.
import { describe, expect, it } from 'vitest';
import { Run, LAST_ACT } from '../src/core/run';
import { dailySetup, startRelicPool } from '../src/core/daily';
import { CHARACTERS } from '../src/data/characters';
import { ACHIEVEMENTS, checkAchievements } from '../src/core/achievements';

describe('Run du jour', () => {
  it('la même pour tout le monde le même jour, différente selon les jours', () => {
    expect(dailySetup('2026-12-25')).toEqual(dailySetup('2026-12-25'));
    const days = Array.from({ length: 10 }, (_, i) => JSON.stringify(dailySetup(`2027-01-${String(i + 1).padStart(2, '0')}`)));
    expect(new Set(days).size).toBe(10);
  });
  it('zones de chaque acte, objets et cartes de départ, Pokémon final', () => {
    for (let i = 1; i <= 28; i++) {
      const d = dailySetup(`2027-02-${String(i).padStart(2, '0')}`);
      const run = new Run(d.seed, d.character);
      run.setupCustom('jour', d);
      expect(run.zone.id).toBe(d.zones[0]);
      for (const r of d.relics) expect(run.relics).toContain(r);
      if (d.noStarter && CHARACTERS[d.character].starterRelic) expect(run.relics).not.toContain(CHARACTERS[d.character].starterRelic);
      for (const c of d.cards ?? []) expect(run.deck.some((k) => k.defId === c)).toBe(true);
      run.nextAct(); expect(run.zone.id).toBe(d.zones[1]);
      run.nextAct(); expect(run.zone.id).toBe(d.zones[2]);
      run.nextAct(); expect(run.act).toBe(LAST_ACT);
      if (d.finalBoss) expect(run.bossId).toBe(d.finalBoss);
      if (d.finalChampion) expect(d.finalChampion).not.toBe(d.character);
    }
  });
});

describe('Partie personnalisée', () => {
  it('zones choisies, 3 objets au plus, sans objet de départ', () => {
    const run = new Run('PERSO', 'riolu');
    const pool = startRelicPool('riolu');
    run.setupCustom('perso', { zones: ['foret-de-jade', null, 'route-victoire'], relics: pool.slice(0, 5), noStarter: true });
    expect(run.mode).toBe('perso');
    expect(run.zone.id).toBe('foret-de-jade');
    expect(run.relics).not.toContain(CHARACTERS.riolu.starterRelic);
    expect(run.relics.filter((r) => pool.includes(r))).toHaveLength(3);
    run.nextAct(); run.nextAct();
    expect(run.zone.id).toBe('route-victoire');
  });
  it('seul son succès se débloque en partie personnalisée', () => {
    const run = new Run('PERSO2', 'riolu');
    run.setupCustom('perso', { zones: [null, null, null], relics: [], noStarter: false });
    const save = { exp: {}, runs: 0, persoWins: 1, achievements: {} } as never;
    const got = checkAchievements({ save, run, runEnd: { victory: true } } as never);
    expect(got.map((a) => a.id)).toEqual(['partie-perso']);
    expect(ACHIEVEMENTS.some((a) => a.id === 'partie-perso')).toBe(true);
  });
});

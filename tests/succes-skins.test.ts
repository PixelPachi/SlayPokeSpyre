// Succès : un par skin (selon sa mécanique) et un par évolution d'Évoli.
import { expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../src/core/achievements';
import { SKINS } from '../src/data/skins';

it('chaque skin a son succès, chaque évolution d’Évoli aussi, sans doublon d’id', () => {
  const ids = new Set(ACHIEVEMENTS.map((a) => a.id));
  expect(ids.size).toBe(ACHIEVEMENTS.length);
  for (const [ch, list] of Object.entries(SKINS)) for (const k of list) {
    const id = k.id === 'shiny' ? `skin-shiny-${ch}` : k.id === 'primordial' ? `skin-primordial-${ch}` : `skin-${k.id}`;
    expect(ids.has(id), id).toBe(true);
  }
  for (const f of ['aquali', 'pyroli', 'voltali', 'mentali', 'noctali', 'phyllali', 'givrali', 'nymphali']) expect(ids.has(`evo-${f}`)).toBe(true);
});

it('exemples : Ningale (6 cartes Turbo) et Pyroli (15 Brûlure avec Torche)', () => {
  const ning = ACHIEVEMENTS.find((a) => a.id === 'skin-ningale')!;
  const fight = { won: true, boss: false, turns: 3, hpLost: 0, hpLeft: 50, peakAura: 0, maxHit: 0, peakBlock: 0, peakPoison: 0, peakBurn: 0, maxCardsTurn: 0, enemies: [], char: 'munja' as const, c: { turbo: 6 } };
  expect(ning.check({ save: {} as never, run: { skin: 'ningale' } as never, fight })).toBe(true);
  expect(ning.check({ save: {} as never, run: { skin: 'shiny' } as never, fight })).toBe(false);
  const pyro = ACHIEVEMENTS.find((a) => a.id === 'evo-pyroli')!;
  expect(pyro.check({ save: {} as never, run: {} as never, fight: { ...fight, char: 'evoli', c: { torche: 15 } } })).toBe(true);
  expect(pyro.check({ save: {} as never, run: {} as never, fight: { ...fight, char: 'evoli', boss: true, c: { torche: 3 } } })).toBe(false);
});

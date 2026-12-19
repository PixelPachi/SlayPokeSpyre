// Quelorior Flambeur : placements chez Kecleon et Casino de Léopardus.
import { expect, it } from 'vitest';
import { Run } from '../src/core/run';
import { casinoEvent } from '../src/data/events-casino';
import { ACHIEVEMENTS } from '../src/core/achievements';

it('Casino : rouge ou noir, on double ou on perd tout ; ne pas jouer garde l’argent', () => {
  let wins = 0, losses = 0;
  for (let i = 0; i < 40; i++) {
    const r = new Run('C' + i, 'quelorior');
    r.skin = 'flambeur';
    r.money = 200;
    const ev = casinoEvent(r);
    ev.choices[0].apply(r);
    if (r.money === 400) wins++; else { expect(r.money).toBe(0); losses++; }
  }
  expect(wins).toBeGreaterThan(5);
  expect(losses).toBeGreaterThan(5);
  const r = new Run('C', 'quelorior');
  r.money = 150;
  casinoEvent(r).choices[2].apply(r);
  expect(r.money).toBe(150);
});

it('succès du Flambeur : placer 1 000 ₽ chez Kecleon', () => {
  const a = ACHIEVEMENTS.find((x) => x.id === 'skin-flambeur')!;
  expect(a.check({ save: {} as never, run: { character: 'quelorior', skin: 'flambeur', kecleonInvest: 1000 } as never })).toBe(true);
  expect(a.check({ save: {} as never, run: { character: 'quelorior', skin: 'flambeur', kecleonInvest: 999 } as never })).toBe(false);
});

it('Easter egg : la copie de Facture Salée de Kecleon existe', async () => {
  const { cardDef } = await import('../src/data/cards');
  const d = cardDef('copie:kecleon:facture-salee');
  expect(d.name).toBe('Facture Salée');
});

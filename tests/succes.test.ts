// Succès : vérification des conditions et suivi des records en combat.
import { expect, it } from 'vitest';
import { ACHIEVEMENTS, checkAchievements, type FightSummary } from '../src/core/achievements';
import { Combat } from '../src/core/combat';

const fight = (o: Partial<FightSummary>): FightSummary => ({ won: true, boss: false, turns: 3, hpLost: 5, hpLeft: 30, peakAura: 0, maxHit: 10, peakBlock: 0, peakPoison: 0, peakBurn: 0, maxCardsTurn: 3, enemies: [], ...o });

it('Aurafarmer, One Punch, Éclair… se débloquent une seule fois', () => {
  const save = { exp: {}, runs: 0 } as never as Parameters<typeof checkAchievements>[0]['save'];
  const a = checkAchievements({ save, fight: fight({ char: 'riolu', peakAura: 999, maxHit: 210, boss: true, turns: 1, hpLost: 0 }) }).map((x) => x.id);
  expect(a).toEqual(expect.arrayContaining(['premiers-pas', 'gardien', 'aurafarmer', 'one-punch', 'gros-coup', 'eclair', 'sans-egratignure']));
  expect(checkAchievements({ save, fight: fight({ char: 'riolu', peakAura: 999 }) })).toHaveLength(0);
  expect(ACHIEVEMENTS.filter((x) => x.hard).length).toBeGreaterThanOrEqual(8);
});

it('le combat enregistre le pic d’Aura et de Protection', () => {
  const c = new Combat({ character: 'riolu', deck: Array.from({ length: 8 }, (_, i) => ({ uid: i + 1, defId: i % 2 ? 'abri' : 'coup-main', upgraded: false })), enemies: ['rattata'], seed: 'ACH', relics: [] } as never);
  c.play(c.hand.find((x) => x.defId === 'coup-main')!.uid);
  c.play(c.hand.find((x) => x.defId === 'abri')!.uid);
  expect(c.stats.peakAura).toBeGreaterThanOrEqual(3);
  expect(c.stats.peakBlock).toBeGreaterThan(0);
  expect(c.stats.maxCardsTurn).toBe(2);
});

it('succès de personnage : seulement avec le bon Pokémon', () => {
  const save = { exp: {}, runs: 0 } as never as Parameters<typeof checkAchievements>[0]['save'];
  expect(checkAchievements({ save, fight: fight({ char: 'riolu', c: { detonation: 5 } }) }).map((x) => x.id)).not.toContain('can-deto');
  const ids = checkAchievements({ save, fight: fight({ char: 'caninos', c: { detonation: 5, detonationDmg: 90 } }) }).map((x) => x.id);
  expect(ids).toEqual(expect.arrayContaining(['can-deto', 'can-big-deto']));
  for (const ch of ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli']) expect(ACHIEVEMENTS.filter((a) => a.char === ch).length, ch).toBeGreaterThanOrEqual(2);
  expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
});

it('les compteurs de mécaniques sont suivis en combat', () => {
  const c = new Combat({ character: 'kangourex', deck: Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'abri', upgraded: false })), enemies: ['rattata'], seed: 'ACH2', relics: [] } as never);
  (c as never as { familiarAttack: (n: number) => void }).familiarAttack(3);
  expect(c.stats.ach?.bebe).toBe(3);
});

it('nouveaux compteurs : Vampigraine, malédictions, pioche du tour', () => {
  const deck = [{ uid: 1, defId: 'mauvais-oeil', upgraded: false }, ...Array.from({ length: 10 }, (_, i) => ({ uid: i + 2, defId: 'abri', upgraded: false }))];
  const c = new Combat({ character: 'munja', deck, enemies: ['rattata'], seed: 'ACH3', relics: [] } as never);
  c.hand = []; c.drawPile = [...deck.slice(1), deck[0]]; c.discardPile = [];
  c.draw(2);
  expect(c.stats.ach?.maledictions).toBe(1);
  expect(c.stats.ach?.piocheTour).toBe(2);
  const add = (c as unknown as { addStatus: (...a: unknown[]) => void }).addStatus.bind(c);
  add(c.enemies[0], c.enemies[0].uid, 'vampigraine', 6);
  expect(c.stats.ach?.vampigraine).toBe(6);
});

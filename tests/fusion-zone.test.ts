// Fusions : attaque de zone + statut => statut sur tous les ennemis ; attaque à plusieurs coups + statut => statut à chaque coup.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { canFuse, cardDef, fusionId } from '../src/data/cards';

const fight = (defId: string, enemies: string[]) => {
  const c = new Combat({ character: 'riolu', deck: Array.from({ length: 6 }, (_, i) => ({ uid: i + 1, defId, upgraded: false })), enemies, seed: 'FZ', relics: [], hp: 80, maxHp: 80 } as never);
  c.player.energy = 9; c.player.aura = 0;
  for (const e of c.enemies) { e.hp = e.maxHp = 999; e.types = ['normal']; }
  return c;
};

it('Balayage (tous) + Grimace (paralysie) : fusion possible, paralysie sur tous les ennemis', () => {
  expect(canFuse(cardDef('balayage'), cardDef('grimace'))).toBe(true);
  const id = fusionId('balayage', false, 'grimace', false);
  expect(cardDef(id).target).toBe('tous');
  const c = fight(id, ['rattata', 'rattata', 'rattata']);
  c.play(c.hand[0].uid, c.enemies[0].uid);
  for (const e of c.enemies) { expect(e.statuses.paralysie).toBe(2); expect(e.hp).toBeLessThan(999); }
});

it('Charge Os (multi-coups) + Grimace : la paralysie à chaque coup', () => {
  const id = fusionId('charge-os', false, 'grimace', false);
  const d = cardDef(id);
  const dmg = d.effects.find((e) => e.kind === 'degats')!;
  expect(dmg.kind === 'degats' && dmg.parCoupFusion).toEqual([{ status: 'paralysie', stacks: 2 }]);
  expect(d.effects.some((e) => e.kind === 'statut')).toBe(false);
  const c = fight(id, ['rattata']);
  const e = c.enemies[0];
  let hits = 0;
  c.play(c.hand[0].uid, e.uid);
  hits = c.drainEvents().filter((x) => x.type === 'damage' && (x as { target: unknown }).target === e.uid).length;
  expect(hits).toBeGreaterThanOrEqual(2);
  expect(e.statuses.paralysie).toBeGreaterThanOrEqual(4);
});

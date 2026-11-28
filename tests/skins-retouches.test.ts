// Retouches des cartes de skins : Gardien Océanique, Chien de la Lanterne, Caninos d'Hisui.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { cardDef } from '../src/data/cards';

const deckOf = (ids: string[]) => ids.map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));

it('Marée Protectrice : la Protection va aussi au Bébé, qui frappe toutes les cibles en type Eau', () => {
  const c = new Combat({ character: 'kangourex', skin: 'oceanique', deck: deckOf(['kan-maree-protectrice', 'kan-vague-protectrice', 'kan-deferlante', 'kan-aqua-queue', 'kan-aqua-queue']), enemies: ['rattata', 'rattata'], seed: 'MAREE', relics: [] } as never);
  c.player.energy = 10;
  for (const e of c.enemies) e.hp = e.maxHp = 999;
  const play = (id: string, t?: number) => { const k = c.hand.find((x) => x.defId === id)!; c.play(k.uid, t); };
  play('kan-maree-protectrice');
  const fam = c.player.familiar!;
  const b0 = fam.block, p0 = c.player.block;
  play('kan-vague-protectrice');
  expect(c.player.block - p0).toBeGreaterThan(0);
  expect(fam.block - b0).toBeGreaterThanOrEqual(c.player.block - p0);
  play('kan-deferlante', c.enemies[0].uid);
  expect(c.enemies.every((e) => e.hp < 999)).toBe(true);
});

it('Ombre Errante ajoute 3 Âmes à la pioche ; Voile Spectral coûte 0', () => {
  const c = new Combat({ character: 'caninos', skin: 'lanterne', deck: deckOf(Array(6).fill('can-ombre-errante')), enemies: ['rattata'], seed: 'OMB', relics: [] } as never);
  c.enemies[0].hp = c.enemies[0].maxHp = 999;
  const n = c.drawPile.filter((x) => x.defId === 'can-ame').length;
  c.play(c.hand[0].uid, c.enemies[0].uid);
  expect(c.drawPile.filter((x) => x.defId === 'can-ame').length).toBe(n + 3);
  expect(cardDef('can-voile-spectral').cost).toBe(0);
  expect(cardDef('can-bucher-des-ames').cost).toBe(2);
  expect(cardDef('can-eboulis').cost).toBe(2);
  expect(cardDef('can-avalanche', true).keywords).toContain('innee');
});

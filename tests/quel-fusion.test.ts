// Quelorior : les capacités copiées avec Gribouille peuvent fusionner à la Pension.
import { expect, it } from 'vitest';
import { Run } from '../src/core/run';
import { canFuse, cardDef, fusionId } from '../src/data/cards';
import { ENEMY_DEFS } from '../src/data/enemies';
import { copyId } from '../src/data/copies';

it('deux copies fusionnent et la carte fusionnée rejoint le deck de Quelorior', () => {
  const atk = Object.values(ENEMY_DEFS).flatMap((e) => e.moves.filter((m) => m.damage !== undefined && !m.signature && !m.playerStatus).map((m) => copyId(e.id, m.id)));
  const [a, b] = [atk[0], atk[5]];
  expect(canFuse(cardDef(a), cardDef(b))).toBe(true);
  const id = fusionId(a, false, b, false);
  const d = cardDef(id);
  expect(d.effects.length).toBeGreaterThan(0);
  const run = new Run('QF', 'quelorior');
  expect(run.canGainCard(id)).toBe(true);
  expect(run.canGainCard(fusionId('abri', false, 'abri', false))).toBe(false);
});

it('Spiritomb : Âme Tourmentée impossible à retirer, coûte 2 PV par carte jouée ; Âme Apaisée frappe à chaque pioche', async () => {
  const { Combat } = await import('../src/core/combat');
  const run = new Run('SP', 'riolu');
  const k = run.addCard('ame-tourmentee', false, true);
  run.removeCard(k.uid);
  expect(run.deck.some((c) => c.defId === 'ame-tourmentee')).toBe(true);
  const deck = ['ame-tourmentee', ...Array(9).fill('ruse')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'riolu', deck, enemies: ['kicklee'], seed: 'SP', relics: [], hp: 100, maxHp: 100 } as never);
  const curse = [...c.hand, ...c.drawPile].find((x) => x.defId === 'ame-tourmentee')!; if (!c.hand.includes(curse)) c.hand.push(curse);
  const hp = c.player.hp; c.play(c.hand.find((x) => x.defId === 'ruse')!.uid, c.enemies[0].uid);
  expect(hp - c.player.hp).toBeGreaterThanOrEqual(2);
  const d2 = new Combat({ character: 'riolu', deck: deck.slice(1), enemies: ['kicklee'], seed: 'SP2', relics: ['ame-apaisee'], hp: 100, maxHp: 100 } as never);
  const e = d2.enemies[0]; e.hp = e.maxHp = 300;
  d2.draw(2);
  expect(300 - e.hp).toBe(10);
});

it('Tempête de Soie : 5 dégâts par enchantement, dans le deck du Tisserand', async () => {
  const { Combat } = await import('../src/core/combat');
  const { enchantId } = await import('../src/data/cards');
  const { skinDef } = await import('../src/data/skins');
  const run = new Run('TS', 'vipelierre'); run.applySkin('tisserand', skinDef('vipelierre', 'tisserand'));
  expect(run.deck.some((c) => c.defId === 'vip-tempete-de-soie')).toBe(true);
  expect(run.deck.some((c) => c.defId === 'tempete-verte')).toBe(false);
  const id = enchantId('garde', enchantId('vif', 'vip-tempete-de-soie'));
  expect(cardDef(id).enchants).toHaveLength(2);
  const deck = [id, ...Array(7).fill('abri')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'vipelierre', deck, enemies: ['kicklee'], seed: 'TS', relics: [], skin: 'tisserand' } as never);
  const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id)!; if (!c.hand.includes(k)) c.hand.push(k);
  const e = c.enemies[0]; e.hp = e.maxHp = 300; c.player.energy = 9;
  c.play(k.uid, e.uid);
  expect(300 - e.hp).toBeGreaterThanOrEqual(8);
});

it('Permucœur enchante Tempête de Soie en priorité ; pas de Vampigraine dans le deck du Tisserand', async () => {
  const { Combat } = await import('../src/core/combat');
  const { skinDef } = await import('../src/data/skins');
  const run = new Run('PM', 'vipelierre'); run.applySkin('tisserand', skinDef('vipelierre', 'tisserand'));
  expect(run.deck.some((c) => c.defId === 'vampigraine')).toBe(false);
  for (let s = 0; s < 6; s++) {
    const deck = ['vip-permucoeur', 'vip-tempete-de-soie', 'vip-dard-de-soie', 'vip-dard-de-soie', 'vip-abri-de-soie', 'vip-abri-de-soie'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'vipelierre', deck, enemies: ['kicklee'], seed: 'PM' + s, relics: [], skin: 'tisserand' } as never);
    for (const k of [...c.drawPile]) c.hand.push(k); c.drawPile.length = 0;
    c.play(c.hand.find((x) => x.defId === 'vip-permucoeur')!.uid);
    expect(c.hand.find((x) => x.defId.includes('vip-tempete-de-soie'))!.defId.startsWith('ench:')).toBe(true);
  }
});

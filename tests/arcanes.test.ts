// Arcanes remaniés : mots-clés Lunaire / Solaire, carte Renversée, duels et carte signature du Chariot.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { cardDef, enchantId, ENCHANTS } from '../src/data/cards';
import { copyId } from '../src/data/copies';
import { TAROT_EVENTS } from '../src/data/events-tarot';
import { ENEMY_DEFS } from '../src/data/enemies';

const dmgOf = (d: ReturnType<typeof cardDef>) => (d.effects.find((e) => e.kind === 'degats') as { amount: number }).amount;
const mk = (ids: string[]) => {
  const deck = ids.map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'ARC', hp: 70, maxHp: 70 } as never);
  c.player.energy = 9; c.enemies[0].hp = c.enemies[0].maxHp = 999;
  return c;
};

it('Solaire : +50 % si c’est la première carte jouée du tour', () => {
  const id = enchantId('solaire', 'charge');
  const base = dmgOf(cardDef('charge'));
  const c = mk([id, id, 'charge', 'charge', 'charge']);
  const k = c.hand.find((x) => x.defId === id)!;
  expect(dmgOf(c.def(k))).toBe(Math.ceil(base * 1.5));
  c.play(c.hand.find((x) => x.defId === 'charge')!.uid, c.enemies[0].uid);
  expect(dmgOf(c.def(c.hand.find((x) => x.defId === id)!))).toBe(base);
});

it('Lunaire : +50 % à partir du 4e tour', () => {
  const id = enchantId('lunaire', 'charge');
  const base = dmgOf(cardDef('charge'));
  const c = mk([id, 'charge', 'charge', 'charge', 'charge']);
  const k = { uid: 77, defId: id, upgraded: false };
  expect(dmgOf(c.def(k))).toBe(base);
  c.turn = 4;
  expect(dmgOf(c.def(k))).toBe(Math.ceil(base * 1.5));
});

it('Renversé : les dégâts deviennent de la Protection', () => {
  const d = cardDef(enchantId('renverse', 'charge'));
  expect(d.effects.some((e) => e.kind === 'protection')).toBe(true);
  expect(d.effects.some((e) => e.kind === 'degats')).toBe(false);
  expect(d.target).toBe('soi');
  expect(ENCHANTS.renverse.hidden).toBe(true);
});

it('Chariot, Lune, Empereur, Force : les adversaires et la carte signature existent', () => {
  for (const id of ['char-brutalibre', 'lougaroc-duel', 'pingoleon-duel', 'nemelios-duel']) expect(ENEMY_DEFS[id]).toBeTruthy();
  expect(cardDef(copyId('char-brutalibre', 'char-ardent')).name).toBe('Char Ardent');
  expect(TAROT_EVENTS.find((e) => e.id === 'tarot-chariot')!.choices.some((c) => c.label === 'Défier le char')).toBe(true);
});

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

it('Solaire : +30 % si c’est la première carte jouée du tour', () => {
  const id = enchantId('solaire', 'charge');
  const base = dmgOf(cardDef('charge'));
  const c = mk([id, id, 'charge', 'charge', 'charge']);
  const k = c.hand.find((x) => x.defId === id)!;
  expect(dmgOf(c.def(k))).toBe(Math.ceil(base * 1.3));
  c.play(c.hand.find((x) => x.defId === 'charge')!.uid, c.enemies[0].uid);
  expect(dmgOf(c.def(c.hand.find((x) => x.defId === id)!))).toBe(base);
});

it('Lunaire : +30 % si c’est la deuxième carte jouée du tour', () => {
  const id = enchantId('lunaire', 'charge');
  const base = dmgOf(cardDef('charge'));
  const c = mk([id, 'charge', 'charge', 'charge', 'charge']);
  const k = { uid: 77, defId: id, upgraded: false };
  expect(dmgOf(c.def(k))).toBe(base);
  c.cardsThisTurn = 1;
  expect(dmgOf(c.def(k))).toBe(Math.ceil(base * 1.3));
  c.cardsThisTurn = 2;
  expect(dmgOf(c.def(k))).toBe(base);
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

it('Jugement : une carte retirée peut renaître, améliorée ; une carte Épuisée peut devenir éternelle', async () => {
  const { Run } = await import('../src/core/run');
  const r = new Run('JUG', 'riolu');
  const ev = TAROT_EVENTS.find((e) => e.id === 'tarot-jugement')!;
  const reborn = ev.choices.find((c) => c.label === 'Faire renaître une carte')!;
  expect(reborn.available!(r)).toBe(false);
  r.removeCard(r.deck[0].uid);
  expect(reborn.available!(r)).toBe(true);
  const out = reborn.apply(r) as { offer: string[]; upgraded: boolean };
  expect(out.offer.length).toBeGreaterThan(0);
  expect(out.upgraded).toBe(true);
  r.addCard('noe-guirlande');
  expect(ev.choices.find((c) => c.label === 'Rendre une carte éternelle')!.available!(r)).toBe(true);
});

it('une carte Renversée se joue : elle donne de la Protection', () => {
  const id = enchantId('renverse', 'charge');
  const c = mk([id, 'charge', 'charge', 'charge', 'charge']);
  c.play(c.hand.find((x) => x.defId === id)!.uid);
  expect(c.player.block).toBeGreaterThan(0);
});

it('Pierre d’Éclipse : la 4e carte du tour compte comme Solaire et Lunaire, une fois par combat, sans cumul', () => {
  const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: i === 0 ? enchantId('lunaire', 'charge') : 'charge', upgraded: false }));
  const c = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'ECL', hp: 70, maxHp: 70, relics: ['pierre-eclipse'] } as never);
  c.player.energy = 9; c.enemies[0].hp = c.enemies[0].maxHp = 999;
  const base = dmgOf(cardDef('charge'));
  c.cardsThisTurn = 3;
  const plain = c.hand.find((x) => x.defId === 'charge')!;
  expect(dmgOf(c.def(plain))).toBe(Math.ceil(Math.ceil(base * 1.69)));
  c.cardsThisTurn = 0;
  for (let i = 0; i < 4; i++) c.play(c.hand.find((x) => x.defId === 'charge')!.uid, c.enemies[0].uid);
  expect(c.used.has('pierre-eclipse')).toBe(true);
});

it('Évoli Éclipse : les cartes Adaptable deviennent Lunaires en Noctali', () => {
  const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'ecl-lumiere-astrale', upgraded: false }));
  const c = new Combat({ character: 'evoli', skin: 'eclipse', eeveeEvo: 'noctali', deck, enemies: ['rattata'], seed: 'ECL', hp: 70, maxHp: 70 } as never);
  const k = c.hand[0];
  expect(c.def(k).keywords).toContain('lunaire');
});

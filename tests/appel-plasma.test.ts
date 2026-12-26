import { describe, expect, it } from 'vitest';
import { Combat, makeDeck } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';
import { cardDef } from '../src/data/cards';
import { forgePlasma } from '../src/core/combat/zeraora';

const isPlasma = (id: string) => id.startsWith('plasma:') || id === 'zer-poing-plasma';
function setup(withPower: boolean) {
  const c = new Combat({ character: 'zeraora', deck: makeDeck(CHARACTERS.zeraora.starterDeck), enemies: ['rattata'], seed: 'APPEL', relics: [] } as never);
  c.drainEvents();
  if (withPower) c.player.powers['zer-appel-plasma'] = 1;
  return c;
}

describe('Appel du Plasma (Zeraora)', () => {
  it('existe, est un talent à 1 PA (0 amélioré)', () => {
    expect(cardDef('zer-appel-plasma').category).toBe('talent');
    expect(cardDef('zer-appel-plasma').cost).toBe(1);
    expect(cardDef('zer-appel-plasma', true).cost).toBe(0);
  });
  it('le Poing Plasma revient dans la main quand il s’améliore depuis la défausse ou la pioche', () => {
    const c = setup(true);
    forgePlasma(c); // forgé en main
    const k = c.hand.find((x) => isPlasma(x.defId))!;
    c.hand.splice(c.hand.indexOf(k), 1); c.discardPile.push(k);
    forgePlasma(c); // amélioré → revient
    expect(c.hand.some((x) => isPlasma(x.defId))).toBe(true);
    expect(c.discardPile.some((x) => isPlasma(x.defId))).toBe(false);
    const k2 = c.hand.find((x) => isPlasma(x.defId))!;
    c.hand.splice(c.hand.indexOf(k2), 1); c.drawPile.push(k2);
    forgePlasma(c); // renforcé → revient
    expect(c.hand.find((x) => isPlasma(x.defId))?.defId).toBe('plasma:1');
  });
  it('sans le talent, le Poing Plasma reste où il est', () => {
    const c = setup(false);
    forgePlasma(c);
    const k = c.hand.find((x) => isPlasma(x.defId))!;
    c.hand.splice(c.hand.indexOf(k), 1); c.discardPile.push(k);
    forgePlasma(c);
    expect(c.discardPile.some((x) => isPlasma(x.defId))).toBe(true);
  });
  it('jouer la carte active le talent', () => {
    const c = setup(false);
    const card = { uid: 9999, defId: 'zer-appel-plasma', upgraded: false };
    c.hand.push(card); c.player.energy = 3;
    c.play(card.uid);
    expect(c.player.powers['zer-appel-plasma']).toBe(1);
  });
});

import { canFuse, enchantId, ENCHANTS } from '../src/data/cards';
describe('Poing Plasma enchanté / fusion', () => {
  it('un Poing Plasma enchanté continue de s’améliorer, sans en forger un nouveau, et garde son enchantement', () => {
    const c = setup(false);
    const ench = Object.keys(ENCHANTS)[0];
    const k = { uid: 4242, defId: enchantId(ench, 'zer-poing-plasma'), upgraded: false };
    c.discardPile.push(k);
    forgePlasma(c);
    expect(k.upgraded).toBe(true);
    forgePlasma(c);
    expect(k.defId).toBe(enchantId(ench, 'plasma:1'));
    forgePlasma(c);
    expect(k.defId).toBe(enchantId(ench, 'plasma:2'));
    const all = [...c.hand, ...c.drawPile, ...c.discardPile, ...c.exhaustPile].filter((x) => /plasma/.test(x.defId));
    expect(all.length).toBe(1);
    expect(cardDef(k.defId, true).name.startsWith('Poing Plasma')).toBe(true);
  });
  it('le Poing Plasma ne peut pas être fusionné (même enchanté ou renforcé)', () => {
    const other = cardDef('zer-griffe');
    for (const id of ['zer-poing-plasma', 'plasma:2', enchantId(Object.keys(ENCHANTS)[0], 'plasma:1')]) {
      expect(canFuse(cardDef(id), other)).toBe(false);
      expect(canFuse(other, cardDef(id))).toBe(false);
    }
  });
});

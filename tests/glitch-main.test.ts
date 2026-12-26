import { describe, expect, it } from 'vitest';
import { Combat, makeDeck } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';
import { cardDef } from '../src/data/cards';

describe('Cartes Glitchées arrivées en main sans être piochées', () => {
  it('tirent quand même leurs valeurs glitchées (et les gardent)', () => {
    const c = new Combat({ character: 'mew', skin: 'glitch', deck: makeDeck(CHARACTERS.mew.starterDeck.map((id) => `glitch:${id}`)), enemies: ['rattata'], seed: 'GLITCH-MAIN', relics: [] } as never);
    c.drainEvents();
    const id = 'glitch:mew-pixel-mort';
    expect(cardDef(id).glitch).toBe(true);
    const k = { uid: 77777, defId: id, upgraded: false };
    c.hand.push(k); // ajoutée directement (copie, Songe Prophétique, retour en main…)
    const d1 = c.def(k);
    expect(c.glitchDefs.has(k.uid)).toBe(true);
    expect(c.def(k)).toBe(d1); // mêmes valeurs à chaque lecture
  });
  it('une carte glitchée encore dans la pioche n’est pas tirée avant d’être en main', () => {
    const c = new Combat({ character: 'mew', skin: 'glitch', deck: makeDeck(CHARACTERS.mew.starterDeck.map((id) => `glitch:${id}`)), enemies: ['rattata'], seed: 'GLITCH-PIOCHE', relics: [] } as never);
    c.drainEvents();
    const k = c.drawPile[0];
    if (k && !c.glitchDefs.has(k.uid)) { c.def(k); expect(c.glitchDefs.has(k.uid)).toBe(false); }
  });
});

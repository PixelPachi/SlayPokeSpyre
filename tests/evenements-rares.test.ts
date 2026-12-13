import { describe, it, expect } from 'vitest';
import { Run } from '../src/core/run';
import { RARE_EVENTS } from '../src/data/events-rares';
import { CURSES, cardDef } from '../src/data/cards';
import { Combat } from '../src/core/combat';

describe('Événements rares', () => {
  it('chaque choix fonctionne', () => {
    for (const ev of RARE_EVENTS) {
      expect(ev.rare).toBe(true);
      ev.choices.forEach((ch, i) => {
        const r = new Run(`R${ev.id}${i}`, 'riolu');
        const deck = r.deck.length;
        const out = ch.apply(r);
        expect(out).toBeTruthy();
        if (ch.card) expect(r.deck.some((c) => c.defId === ch.card)).toBe(true);
        expect(r.hp).toBeGreaterThan(0);
        expect(r.deck.length).toBeGreaterThanOrEqual(deck);
      });
    }
  });
  it('les nouvelles malédictions agissent quand on les pioche', () => {
    for (const id of ['braise-maudite', 'venin-ancien', 'dette', 'amnesie', 'ombre-traquante', 'chaine-maudite']) {
      expect(CURSES).toContain(id);
      expect(cardDef(id).onDraw?.length).toBe(1);
    }
    const deck = Array.from({ length: 5 }, (_, i) => ({ uid: i + 1, defId: 'dette', upgraded: false }));
    const c = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'DET', money: 100 } as never);
    expect(c.moneyGained).toBe(-75);
  });
});

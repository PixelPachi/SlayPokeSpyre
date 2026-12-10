import { describe, expect, it } from 'vitest';
import { Run, playableAsleep } from '../src/core/run';
import { allCards } from '../src/data/cards';

describe('Cartes jouables endormi', () => {
  it("ne sont proposées que si le deck contient une carte qui t'endort", () => {
    const r = new Run('ZZZ', 'riolu');
    const sleepy = allCards().filter((c) => playableAsleep(c) && !c.skin);
    expect(sleepy.length).toBeGreaterThan(0);
    r.deck = r.deck.filter((k) => !k.defId.endsWith('repos'));
    expect(r.offerable(sleepy).length).toBe(0);
    r.deck.push({ uid: 9999, defId: 'n-paresse', upgraded: false });
    expect(r.offerable(sleepy).length).toBeGreaterThan(0);
  });
});

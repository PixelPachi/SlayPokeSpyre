import { describe, expect, it } from 'vitest';
import { Combat, makeDeck } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';
import { revealZorua } from '../src/core/combat/hp';

describe('Zorua sauvage chromatique', () => {
  it('démasqué, il est noté chromatique (Glossaire)', () => {
    const c = new Combat({ character: 'riolu', deck: makeDeck(CHARACTERS.riolu.starterDeck), enemies: ['rattata'], seed: 'ZS', relics: [] } as never);
    c.drainEvents();
    const e = c.aliveEnemies()[0];
    e.zorua = true; e.shiny = true;
    revealZorua(c, e);
    expect(c.metZorua).toBe(true);
    expect(c.metZoruaShiny).toBe(true);
    expect(e.dex).toBe(570);
  });
  it('non chromatique : pas noté chromatique', () => {
    const c = new Combat({ character: 'riolu', deck: makeDeck(CHARACTERS.riolu.starterDeck), enemies: ['rattata'], seed: 'ZS2', relics: [] } as never);
    c.drainEvents();
    const e = c.aliveEnemies()[0];
    e.zorua = true; e.shiny = false;
    revealZorua(c, e);
    expect(c.metZoruaShiny).toBe(false);
  });
});

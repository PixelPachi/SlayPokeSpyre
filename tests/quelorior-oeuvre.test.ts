import { describe, it, expect } from 'vitest';
import { Run } from '../src/core/run';
import { championCards } from '../src/data/cards-tournoi';
import { nuitCards } from '../src/data/cards-nuit';

describe('Quelorior : Œuvre originale', () => {
  it('ses cartes débloquées peuvent rejoindre le deck, pas les autres', () => {
    const unlocked = ['quel-atout', ...championCards('quelorior'), ...nuitCards('quelorior'), 'quel-gribouille'];
    const run = new Run('QUEL', 'quelorior', unlocked);
    const art = run.ownArt();
    expect(art).toContain('quel-atout');
    expect(art).not.toContain('quel-gribouille');
    expect(art.length).toBe(unlocked.length - 1);
    const pick = run.ownArtChoices(3);
    expect(pick.length).toBe(3);
    const n = run.deck.length;
    run.addCard(pick[0]);
    expect(run.deck.length).toBe(n + 1);
    run.addCard('charge');
    expect(run.deck.length).toBe(n + 1);
  });
  it('rien sans cartes débloquées, et rien pour les autres Pokémon', () => {
    expect(new Run('Q2', 'quelorior', ['quel-gribouille']).ownArtChoices(3)).toEqual([]);
    expect(new Run('Q3', 'riolu', ['quel-atout']).ownArt()).toEqual([]);
  });
});

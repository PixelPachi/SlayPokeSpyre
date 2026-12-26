import { describe, expect, it } from 'vitest';
import { Run } from '../src/core/run';
import { RARE_EVENTS as EVENTS } from '../src/data/events-rares';
import { sigPool } from '../src/data/signatures';

describe('Le brasier de Lugulabre', () => {
  it('« Tendre la main » donne une carte signature de gardien et Braise Maudite', () => {
    const ev = EVENTS.find((e) => e.id === 'rare-brasier-lugulabre')!;
    const gardiens = new Set(sigPool('gardien'));
    for (const seed of ['L1', 'L2', 'L3', 'L4', 'L5']) {
      const r = new Run(seed, 'riolu');
      const before = new Set(r.deck.map((c) => c.uid));
      ev.choices[0].apply(r);
      const added = r.deck.filter((c) => !before.has(c.uid)).map((c) => c.defId);
      expect(added).toContain('braise-maudite');
      expect(added.some((id) => gardiens.has(id))).toBe(true);
    }
  });
});

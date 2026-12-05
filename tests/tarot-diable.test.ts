import { describe, expect, it } from 'vitest';
import { Run } from '../src/core/run';
import { TAROT_EVENTS } from '../src/data/events-tarot';

describe('Diable inversé', () => {
  it('Zorua : Tricherie → Vampirisme, Tourmente → Soin', () => {
    const r = new Run('DI', 'zorua');
    const ev = TAROT_EVENTS.find((e) => e.id === 'tarot-diable')!.reversed!;
    (ev.choices[0].apply as (r: Run) => unknown)(r);
    expect(r.deck.filter((c) => c.defId === 'diable-vampirisme')).toHaveLength(4);
    expect(r.deck.filter((c) => c.defId === 'diable-soin')).toHaveLength(4);
    expect(r.deck.filter((c) => c.defId === 'zor-possessif')).toHaveLength(2);
  });
});

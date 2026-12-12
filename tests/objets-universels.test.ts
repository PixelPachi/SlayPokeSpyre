import { describe, it, expect } from 'vitest';
import { Run } from '../src/core/run';
import { cardDef } from '../src/data/cards';
import { Combat } from '../src/core/combat';

describe('Capsule Universelle', () => {
  it('ouvre les cartes des autres Pokémon débloqués et des skins débloqués', () => {
    const r = new Run('CAPS', 'riolu');
    r.relics.push('capsule-universelle');
    r.universalCards = ['zor-griffe', 'mew-psyko'];
    r.unlockedSkins = ['caninos:lanterne'];
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) for (const id of r.cardChoices('combat')) seen.add(id.replace(/^chroma:/, ''));
    expect(seen.has('zor-griffe') || seen.has('mew-psyko')).toBe(true);
    expect([...seen].some((id) => cardDef(id).skin === 'lanterne')).toBe(true);
    expect([...seen].some((id) => cardDef(id).skin === 'zhisui')).toBe(false); // skin non débloqué
  });
});

describe('Disque Étrange', () => {
  const deck = Array.from({ length: 12 }, (_, i) => ({ uid: i + 1, defId: i % 2 ? 'ruse' : 'detection', upgraded: false }));
  it('+1 PA et une carte glitchée seulement tant qu’elle est en main', () => {
    const c = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'DISK', relics: ['disque-etrange'], hp: 99, maxHp: 99 } as never);
    expect(c.player.maxEnergy).toBe(4);
    const g = c.hand.filter((k) => c.glitchDefs.has(k.uid));
    expect(g.length).toBe(1);
    expect(c.def(g[0]).keywords).toContain('glitchee');
    const uid = g[0].uid;
    c.endPlayerTurn();
    // défaussée : elle redevient normale
    const k = [...c.drawPile, ...c.discardPile, ...c.hand].find((x) => x.uid === uid)!;
    if (!c.hand.includes(k)) expect(c.def(k).keywords ?? []).not.toContain('glitchee');
  });
});

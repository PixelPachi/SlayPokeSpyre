import { describe, it, expect } from 'vitest';
import { Run } from '../src/core/run';
import { Combat } from '../src/core/combat';
import { BERRIES } from '../src/data/berries';
import { useBerry } from '../src/core/combat/cards';
import type { CharacterId } from '../src/core/model';

describe('Baies exclusives', () => {
  const chars: CharacterId[] = ['quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli'];
  it('chaque personnage a ses 2 baies exclusives', () => {
    for (const ch of chars) expect(BERRIES.filter((b) => b.character === ch).length).toBe(2);
  });
  for (const b of BERRIES.filter((x) => x.character && chars.includes(x.character))) {
    it(`${b.name} se mange sans erreur`, () => {
      const r = new Run('BAIE', b.character!);
      const c = new Combat({ character: b.character, deck: r.deck, enemies: ['rattata', 'rattata'], seed: 'B', relics: r.relics, hp: 60, maxHp: 60 } as never);
      expect(useBerry(c, b.name, b.fx, c.aliveEnemies()[0].uid)).toBe(true);
    });
  }
});

describe('Baies exclusives : effets', () => {
  const mk = (ch: CharacterId) => { const r = new Run('BAIE', ch); return new Combat({ character: ch, deck: r.deck, enemies: ['rattata'], seed: 'B', relics: r.relics, hp: 60, maxHp: 60 } as never); };
  const eat = (c: Combat, id: string) => { const b = BERRIES.find((x) => x.id === id)!; useBerry(c, b.name, b.fx, c.aliveEnemies()[0].uid); };
  it('Myrte pose les deux murs', () => {
    const c = mk('mime'); eat(c, 'belue');
    expect(c.player.statuses['mur-protection']).toBeGreaterThan(0);
    expect(c.player.statuses['mur-lumiere']).toBeGreaterThan(0);
  });
  it('Tronci ramène des cartes épuisées en main', () => {
    const c = mk('munja'); const k = c.hand.pop()!; c.exhaustPile.push(k); const n = c.hand.length;
    eat(c, 'nomel'); expect(c.hand.length).toBe(n + 1);
  });
  it('Repoi échange les PV du Duo', () => {
    const c = mk('duo'); const before = JSON.stringify(c.player); eat(c, 'wepear');
    expect(c.player.statuses['epine']).toBeGreaterThan(0); expect(JSON.stringify(c.player)).not.toBe(before);
  });
});

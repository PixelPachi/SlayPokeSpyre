import { describe, expect, it } from 'vitest';
import { Run } from '../src/core/run';
import { Combat } from '../src/core/combat/engine';
import { combatOptions } from '../src/core/combat-options';
import { ascCombat } from '../src/data/ascension';

describe('Ascension (comme Slay the Spire)', () => {
  it('niveau 0 : rien ne change', () => {
    const r = new Run('ASC0', 'riolu');
    const max = r.maxHp;
    r.setupAscension(0);
    expect(r.maxHp).toBe(max); expect(r.hp).toBe(max); expect(r.maxBerries).toBe(3);
    expect(r.deck.some((k) => k.defId === 'fardeau-ascension')).toBe(false);
  });
  it('niveau 20 : PV réduits et blessé, Fardeau, une baie de moins, plus de dominants', () => {
    const a = new Run('ASC20', 'riolu'); const b = new Run('ASC20', 'riolu');
    const max = a.maxHp;
    a.setupAscension(20); b.setupAscension(0);
    expect(a.maxHp).toBe(Math.round(max * 0.94));
    expect(a.hp).toBe(Math.round(a.maxHp * 0.9));
    expect(a.deck.filter((k) => k.defId === 'fardeau-ascension')).toHaveLength(1);
    a.removeCard(a.deck.find((k) => k.defId === 'fardeau-ascension')!.uid);
    expect(a.deck.some((k) => k.defId === 'fardeau-ascension')).toBe(true); // impossible à oublier
    expect(a.maxBerries).toBe(2);
    // sur beaucoup de cartes, il y a plus de dominants
    let ea = 0, eb = 0;
    for (let i = 0; i < 30; i++) { const x = new Run(`E${i}`, 'riolu'); const y = new Run(`E${i}`, 'riolu'); x.setupAscension(1); y.setupAscension(0);
      ea += x.map.flat().filter((n) => n.type === 'elite').length; eb += y.map.flat().filter((n) => n.type === 'elite').length; }
    expect(ea).toBeGreaterThan(eb);
  });
  it('ennemis : dégâts, PV, Attaque et Protection selon le niveau', () => {
    expect(ascCombat(1, 'normal')).toEqual({ dmg: 0, hp: 0, atk: 0, block: 0 });
    expect(ascCombat(20, 'boss')).toEqual({ dmg: 0.15, hp: 0.1, atk: 2, block: 10 });
    const mk = (asc: number, boss: boolean) => {
      const r = new Run('ASCB', 'riolu'); r.setupAscension(asc);
      return new Combat(combatOptions(r, { seed: 'S', enemies: ['rattata'], label: 'T', boss }));
    };
    const c0 = mk(0, true), c20 = mk(20, true);
    expect(c20.enemies[0].maxHp).toBe(Math.round(c0.enemies[0].maxHp * 1.1));
    expect((c20.enemies[0].statuses.attaque ?? 0) - (c0.enemies[0].statuses.attaque ?? 0)).toBe(2);
    expect(c20.enemies[0].block).toBe(c0.enemies[0].block + 10);
    const m = { id: 'x', name: 'Charge', damage: 20 } as never;
    expect(c20.moveBonus(c20.enemies[0], m) - c0.moveBonus(c0.enemies[0], m)).toBe(3);
  });
  it('gardiens : 25 % de Pokédollars en moins ; entre deux actes, 75 % des PV perdus', () => {
    const a = new Run('ASCM', 'riolu'); const b = new Run('ASCM', 'riolu');
    a.setupAscension(13); b.setupAscension(0);
    expect(a.moneyReward('boss', 0)).toBe(Math.round(b.moneyReward('boss', 0) * 0.75));
    const c = new Run('ASCH', 'riolu'); c.setupAscension(5);
    c.hp = 10; c.nextAct();
    expect(c.hp).toBe(Math.min(c.maxHp, 10 + Math.round((c.maxHp - 10) * 0.75)));
  });
});

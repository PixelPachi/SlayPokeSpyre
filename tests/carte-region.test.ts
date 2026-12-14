import { describe, it, expect } from 'vitest';
import { Run } from '../src/core/run';
import { EVENTS } from '../src/data/events';

describe('Carte de Région', () => {
  it('propose 3 zones de l’acte suivant aux actes 2 et 3, et envoie dans celle choisie', () => {
    const r = new Run('CARTE', 'riolu');
    expect(r.zoneChoices()).toEqual([]);
    r.addRelic('carte-region');
    const z2 = r.zoneChoices();
    expect(z2).toHaveLength(3);
    expect(new Set(z2.map((z) => z.id)).size).toBe(3);
    expect(z2.every((z) => z.act === 2)).toBe(true);
    r.nextAct(z2[2].id);
    expect(r.zone.id).toBe(z2[2].id);
    const z3 = r.zoneChoices();
    expect(z3.every((z) => z.act === 3)).toBe(true);
    r.nextAct(z3[0].id);
    expect(r.zone.id).toBe(z3[0].id);
    expect(r.zoneChoices()).toEqual([]); // pas pour l'acte 4
  });
  it('le Roucarnage messager n’apparaît qu’à l’acte 1 et donne la carte', () => {
    const ev = EVENTS.find((e) => e.id === 'roucarnage-messager')!;
    expect(ev.acts).toEqual([1]);
    const r = new Run('ROUC', 'riolu');
    ev.choices[0].apply(r);
    expect(r.relics).toContain('carte-region');
    expect(ev.choices[0].available!(r)).toBe(false);
  });
});

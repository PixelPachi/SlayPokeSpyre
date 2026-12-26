import { describe, expect, it } from 'vitest';
import { Run } from '../src/core/run';
import { cardDef, isBadEgg } from '../src/data/cards';

describe('Porygon', () => {
  it('commence avec 10 Bad Eggs jouables', () => {
    const r = new Run('p1', 'porygon');
    expect(r.deck).toHaveLength(10);
    for (const k of r.deck) { expect(isBadEgg(k.defId)).toBe(true); const d = cardDef(k.defId); expect(d.glitch).toBe(true); expect(d.fusion).toHaveLength(2); }
    expect(new Set(r.deck.map((k) => k.defId)).size).toBe(10);
  });
  it('ne gagne que des Bad Eggs', () => {
    const r = new Run('p2', 'porygon');
    for (const id of [...r.cardChoices('combat'), ...r.cardChoices('boutique', 5), ...r.neutralChoices(2)]) expect(isBadEgg(id), id).toBe(true);
    const k = r.addCard('aurasphere');
    expect(isBadEgg(k.defId)).toBe(true);
  });
  it('les statuts restent des statuts', () => {
    const r = new Run('p3', 'porygon');
    const k = r.addCard('voeu-brise');
    expect(k.defId).toBe('voeu-brise');
  });
  it('évolue en Porygon2 puis Porygon-Z', () => {
    const r = new Run('p4', 'porygon');
    r.act = 2; expect(r.form.name).toBe('Porygon2');
    r.act = 3; expect(r.form.name).toBe('Porygon-Z');
  });
});

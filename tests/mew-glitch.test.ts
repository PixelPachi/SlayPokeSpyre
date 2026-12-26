import { describe, it, expect } from 'vitest';
import { Run } from '../src/core/run';
import { skinDef } from '../src/data/skins';
import { cardDef } from '../src/data/cards';
import { Combat } from '../src/core/combat';

describe('Mew Glitch', () => {
  const mk = () => { const r = new Run('GLITCH', 'mew'); r.applySkin('glitch', skinDef('mew', 'glitch')); return r; };
  it('MissingNo. remplace l’objet de départ et toutes les cartes sont Glitchées', () => {
    const r = mk();
    expect(r.relics[0]).toBe('missingno');
    expect(r.deck.every((k) => cardDef(k.defId).glitch)).toBe(true);
    const k = r.addCard('mew-psyko');
    expect(cardDef(k.defId).glitch).toBe(true);
  });
  it('peut obtenir les cartes des autres personnages et des autres skins', () => {
    const r = mk();
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) for (const id of r.cardChoices('combat')) seen.add(cardDef(id.replace(/^chroma:/, '')).skin ?? cardDef(id.replace(/^chroma:/, '')).character);
    expect([...seen].some((x) => !['mew', 'normal', 'glitch'].includes(x))).toBe(true);
  });
  it('Bug d’Affichage re-tire, Sauvegarde fige, Copier-Coller copie la même version', () => {
    const r = mk();
    const c = new Combat({ character: 'mew', deck: r.deck, enemies: ['rattata'], seed: 'G', relics: r.relics, skin: 'glitch', hp: 99, maxHp: 99 } as never);
    expect(c.hand.every((k) => c.glitchDefs.has(k.uid))).toBe(true);
    c.resolve({ kind: 'glitch-fige' }, cardDef('glitch:mew-pare-feu'), undefined);
    const before = c.hand.map((k) => JSON.stringify(c.glitchDefs.get(k.uid)));
    c.resolve({ kind: 'reglitch' }, cardDef('glitch:mew-bug-d-affichage'), undefined);
    expect(c.hand.map((k) => JSON.stringify(c.glitchDefs.get(k.uid)))).toEqual(before); // figées : rien ne change
    const n = c.hand.length;
    c.resolve({ kind: 'glitch-copie' }, cardDef('glitch:mew-copier-coller'), undefined);
    expect(c.hand.length).toBe(n + 1);
    c.resolve({ kind: 'glitch-hasard', count: 2 }, cardDef('glitch:mew-missingno-sauvage'), undefined);
    expect(c.hand.slice(-2).every((k) => k.defId.startsWith('glitch:') && c.glitchDefs.has(k.uid))).toBe(true);
  });
});

describe('Mew Glitch à la Pension', () => {
  it('un Bad Egg (fusion de deux cartes au hasard) est valide, au nom corrompu, sans Glitchée', async () => {
    const { fusionId } = await import('../src/data/cards');
    const d = cardDef(`glitch:${fusionId('mew-psyko', false, 'zor-griffe', false)}`);
    expect(d.glitch).toBeFalsy();
    expect(d.keywords ?? []).not.toContain('glitchee');
    expect(d.badEgg).toBe(true);
    expect(d.name).not.toContain('&'); // nom corrompu
    const r = new Run('EGG', 'mew'); r.applySkin('glitch', skinDef('mew', 'glitch'));
    const k = r.addCard(`glitch:${fusionId('mew-psyko', false, 'zor-griffe', false)}`);
    expect(k.defId.startsWith('glitch:glitch:fusion:')).toBe(true);
    // MissingNo. : pour Mew Glitch, ses Bad Eggs sont Glitchés comme toutes ses cartes
    const g = cardDef(k.defId);
    expect(g.glitch).toBe(true); expect(g.keywords).toContain('glitchee'); expect(g.name).toBe(d.name);
  });
});

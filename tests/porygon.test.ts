import { describe, expect, it } from 'vitest';
import { Run } from '../src/core/run';
import { Combat } from '../src/core/combat';
import { cardDef, isBadEgg } from '../src/data/cards';

describe('Porygon', () => {
  it('commence avec 10 Bad Eggs jouables', () => {
    const r = new Run('p1', 'porygon');
    expect(r.deck).toHaveLength(10);
    for (const k of r.deck) { expect(isBadEgg(k.defId)).toBe(true); const d = cardDef(k.defId); expect(d.badEgg).toBe(true); expect(d.glitch).toBeFalsy(); expect(d.keywords ?? []).not.toContain('glitchee'); expect(d.fusion).toHaveLength(2); }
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
  it('n’évolue pas sans ses objets', () => {
    const r = new Run('p4', 'porygon');
    r.nextAct(); r.nextAct();
    expect(r.form.name).toBe('Porygon');
  });
  it('Améliorator puis Disque Étrange : Porygon2 puis Porygon-Z', () => {
    const r = new Run('p5', 'porygon');
    r.addRelic('ameliorator');
    expect(r.form.name).toBe('Porygon'); // pas avant l'acte 2
    r.addRelic('disque-etrange');
    r.nextAct();
    expect(r.form.name).toBe('Porygon2');
    expect(r.relics).toContain('disque-etrange');
    const hp = r.maxHp;
    r.nextAct();
    expect(r.form.name).toBe('Porygon-Z');
    expect(r.form.dex).toBe(474);
    expect(r.relics).not.toContain('disque-etrange');
    expect(r.maxHp).toBe(hp + 8);
  });
  it('Disque Étrange sans Améliorator : reste Porygon', () => {
    const r = new Run('p6', 'porygon');
    r.addRelic('disque-etrange'); r.nextAct(); r.nextAct();
    expect(r.form.name).toBe('Porygon');
    expect(r.relics).toContain('disque-etrange');
  });
  it('Porygon-Z : +1 PA et Glitch en mieux', () => {
    const r = new Run('p7', 'porygon');
    r.addRelic('ameliorator'); r.addRelic('disque-etrange'); r.nextAct(); r.nextAct();
    const c = new Combat({ character: 'porygon', deck: r.deck, enemies: ['rattata'], seed: 'z', hp: r.hp, maxHp: r.maxHp, relics: r.relics, form: r.form, act: r.act } as never);
    expect(c.porygonZ).toBe(true);
    expect(c.player.maxEnergy).toBe(4);
    const t = [...c.tempGlitch];
    expect(t.length).toBe(1);
    const uid = t[0], def = c.glitchDefs.get(uid)!;
    const k = c.hand.find((x) => x.uid === uid)!;
    const base = cardDef(k.defId, k.upgraded);
    expect(def.cost).toBeLessThanOrEqual(base.cost);
    const nums = (d: typeof base) => JSON.stringify(d.effects).match(/"amount":\d+/g)?.map((x) => Number(x.split(':')[1])) ?? [];
    nums(def).forEach((v, i) => expect(v).toBeGreaterThan(nums(base)[i]));
  });
  it('champion du tournoi : 10 Bad Eggs, et il évolue', async () => {
    const { championDecks } = await import('../src/core/tournoi');
    const { championForm } = await import('../src/data/champions');
    const [deck] = championDecks('t', 2, { character: 'porygon' });
    expect(deck).toHaveLength(10);
    for (const k of deck) expect(isBadEgg(k.defId)).toBe(true);
    expect(championForm('porygon', 0).name).toBe('Porygon');
    expect(championForm('porygon', 3).name).toBe('Porygon2');
    expect(championForm('porygon', 6).name).toBe('Porygon-Z');
  });
  it('Couvée Corrompue : 4 PA (3 améliorée), 3 Bad Eggs gratuits en main pour le combat', () => {
    expect(cardDef('pory-couvee-corrompue').cost).toBe(4);
    expect(cardDef('pory-couvee-corrompue', true).cost).toBe(3);
    const r = new Run('p8', 'porygon');
    const k = r.addCard('pory-couvee-corrompue');
    expect(k.defId).toBe('pory-couvee-corrompue'); // sa seule carte à lui : pas transformée en Bad Egg
    const c = new Combat({ character: 'porygon', deck: r.deck, enemies: ['rattata'], seed: 'cc', hp: 70, maxHp: 70, relics: [] } as never);
    const card = { uid: 9999, defId: 'pory-couvee-corrompue', upgraded: false };
    c.hand = [card as never]; c.player.energy = 4;
    expect(c.play(9999)).toBe(true);
    expect(c.hand).toHaveLength(3);
    for (const h of c.hand) { expect(isBadEgg(h.defId)).toBe(true); expect(c.costOf(h)).toBe(0); }
  });
  it('Câble Link et Œuf Corrompu', () => {
    const r = new Run('p9', 'porygon');
    const c = new Combat({ character: 'porygon', deck: r.deck, enemies: ['rattata'], seed: 'cl', hp: 70, maxHp: 70, relics: ['cable-link', 'oeuf-corrompu'] } as never);
    const free = c.hand.filter((k) => c.freeCombat.has(k.uid));
    expect(free).toHaveLength(1); // l'Œuf Corrompu
    const k = c.hand.find((x) => !c.freeCombat.has(x.uid) && cardDef(x.defId).cost >= 1)!;
    expect(c.costOf(k)).toBe(cardDef(k.defId).cost - 1);
  });
});

it('Porygon chromatique : 30 PV max', async () => {
  const { skinDef } = await import('../src/data/skins');
  const r = new Run('ps', 'porygon');
  r.applySkin('shiny', skinDef('porygon', 'shiny'));
  expect(r.maxHp).toBe(30); expect(r.hp).toBe(30);
  r.addRelic('ameliorator'); r.nextAct();
  expect(r.maxHp).toBe(36);
});

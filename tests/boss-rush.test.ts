// Boss Rush : plan de la grande carte, dominants et gardiens tirés d'avance, Palkia et sa Distorsion Spatiale.
import { expect, it } from 'vitest';
import { Run, RUSH_STEPS } from '../src/core/run';
import { Combat } from '../src/core/combat';
import { ENEMY_DEFS } from '../src/data/enemies';

it('plan : 3 × (3 dominants, gardien, Kecleon, Centre) + 4 événements, puis Palkia', () => {
  expect(RUSH_STEPS.filter((s) => s.type === 'elite')).toHaveLength(9);
  expect(RUSH_STEPS.filter((s) => s.type === 'boss')).toHaveLength(3);
  expect(RUSH_STEPS.filter((s) => s.type === 'evenement')).toHaveLength(4);
  expect(RUSH_STEPS.filter((s) => s.type === 'boutique')).toHaveLength(3);
  expect(RUSH_STEPS.filter((s) => s.type === 'centre')).toHaveLength(3);
  expect(RUSH_STEPS[RUSH_STEPS.length - 1].type).toBe('final');
});

it('chaque run tire ses dominants, ses gardiens et un combat qui donne un objet par section', () => {
  for (const seed of ['A', 'B', 'C']) {
    const r = new Run(seed, 'riolu');
    r.setupRush();
    const elites = RUSH_STEPS.map((s, i) => (s.type === 'elite' ? r.rushElites[i] : null)).filter(Boolean) as string[][];
    expect(elites).toHaveLength(9);
    for (const g of elites) for (const id of g) expect(ENEMY_DEFS[id], id).toBeTruthy();
    expect(r.rushBosses).toHaveLength(3);
    for (const b of r.rushBosses) for (const id of b.split('+')) expect(ENEMY_DEFS[id], id).toBeTruthy();
    expect(r.rushRelicAt).toHaveLength(3);
    for (const i of r.rushRelicAt) expect(RUSH_STEPS[i].type).toBe('elite');
    r.rushStep = RUSH_STEPS.findIndex((s) => s.act === 2); r.rushNextSection();
    expect(r.act).toBe(2);
    expect(r.encounter('boss').join('+')).toBe(r.rushBosses[1]);
    // la sauvegarde garde le mode et la zone
    const back = Run.fromJSON(JSON.parse(JSON.stringify(r.toJSON())));
    expect(back.mode).toBe('rush');
    expect(back.zone.id).toBe('colonnes-lances');
  }
});

it('Palkia : Distorsion Spatiale rend la première carte du tour plus chère', () => {
  const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'charge', upgraded: false }));
  const c = new Combat({ character: 'riolu', deck, enemies: ['palkia-rush'], seed: 'PALKIA', hp: 70, maxHp: 70, boss: true } as never);
  const e = c.enemies[0];
  (e.talents ??= []).push('distorsion-spatiale');
  const k = c.hand[0];
  const base = c.def(k).cost;
  expect(c.costOf(k)).toBe(base + 1);
  c.cardsThisTurn = 1;
  expect(c.costOf(k)).toBe(base);
});

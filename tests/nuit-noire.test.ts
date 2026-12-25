import { describe, it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';
import { NUIT_HALF, NUIT_LEGEND_ROW, Run, BOSS_ROW } from '../src/core/run';
import { ENEMY_DEFS } from '../src/data/enemies';
import { cardDef } from '../src/data/cards';

const deck = CHARACTERS.riolu.starterDeck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
const fight = (enemies: string[], extra: Record<string, unknown> = {}) =>
  new Combat({ character: 'riolu', deck, enemies, seed: 'NN', relics: [], hp: 500, maxHp: 500, boss: true, act: 2, ...extra } as never);
const round = (c: Combat) => { c.endPlayerTurn(); for (const e of c.enemies) c.enemyAct(e.uid); c.endEnemyTurn(); };

/** Tous les chemins de la carte, du premier étage au dernier. */
function paths(run: Run): { row: number; col: number; type: string }[][] {
  const out: { row: number; col: number; type: string }[][] = [];
  const walk = (row: number, col: number, acc: { row: number; col: number; type: string }[]) => {
    const n = run.nodeAt(row, col)!;
    const next = [...acc, n];
    if (row === run.map.length - 1) { out.push(next); return; }
    for (const c of n.next) walk(row + 1, c, next);
  };
  for (const n of run.map[0]) walk(0, n.col, []);
  return out;
}

describe('La Nuit Noire', () => {
  it('une grande carte : embranchement Zacian / Zamazenta au milieu, au moins 2 dominants avant et après sur chaque chemin', () => {
    for (const seed of ['N1', 'N2', 'N3', 'N4', 'N5']) {
      const run = new Run(seed, 'riolu');
      run.setupNuit();
      expect(run.map).toHaveLength(NUIT_HALF * 2 + 1);
      expect(run.map[NUIT_LEGEND_ROW].map((n) => n.legend)).toEqual(['zacian', 'zamazenta']);
      const all = paths(run);
      expect(all.length).toBeGreaterThan(0);
      for (const p of all) {
        const before = p.filter((n) => n.row < NUIT_LEGEND_ROW && n.type === 'elite').length;
        const after = p.filter((n) => n.row > NUIT_LEGEND_ROW && n.type === 'elite').length;
        expect(before).toBeGreaterThanOrEqual(2);
        expect(after).toBeGreaterThanOrEqual(2);
        expect(p.filter((n) => n.type === 'legende')).toHaveLength(1);
      }
      expect(run.bossId).toBe('ethernatos');
      expect(BOSS_ROW).toBeGreaterThan(run.map.length);
    }
  });

  it('le légendaire vaincu rejoint ton camp, et la seconde moitié a des Pokémon plus forts (dominants Gigamax)', () => {
    const run = new Run('NM', 'riolu');
    run.setupNuit();
    const early = run.encounter('elite');
    expect(ENEMY_DEFS[early[0]].name).toMatch(/Gigamax/);
    const hp = run.maxHp;
    run.nuitMidpoint('zamazenta');
    expect(run.nuitAlly).toBe('zamazenta');
    expect(run.act).toBe(2);
    expect(run.maxHp).toBeGreaterThan(hp); // Riolu évolue en Lucario
    const late = run.encounter('elite');
    expect(run.zone.late!.elites.flat()).toContain(late[0]);
    const pools = run.nuitRelicPools();
    expect(pools).toHaveLength(2);
    expect(pools[0]).toHaveLength(3);
    expect(pools[1]).toHaveLength(3);
  });

  it('Zacian et Zamazenta dans leur forme de base', () => {
    expect(ENEMY_DEFS['zacian-nuit'].dex).toBe(888);
    expect(ENEMY_DEFS['zacian-nuit'].sprite).toBeUndefined();
    expect(ENEMY_DEFS['zamazenta-nuit'].dex).toBe(889);
  });

  it('l’allié frappe à chaque fin de tour ; Éthernatos le touche aussi avec toutes ses attaques', () => {
    const c = fight(['ethernatos'], { ally: 'zacian', dynamax: true });
    const e = c.enemies[0];
    const hp = e.hp;
    e.block = 0;
    e.intent = { id: 'canon-dynamax', name: 'Canon Dynamax', weight: 1, intent: 'attaque', pokeType: 'dragon', damage: 10 };
    round(c);
    expect(e.hp).toBeLessThan(hp);
    expect(c.ally!.hp).toBeLessThan(c.ally!.maxHp);
  });

  it('Dynamax : 3 tours, les attaques deviennent des capacités Dynamax ; Infinimax ne craint vraiment que le Dynamax', () => {
    const c = fight(['ethernatos'], { ally: 'zamazenta', dynamax: true });
    c.dynamax();
    expect(c.dynaTurns).toBe(3);
    const card = { uid: 777, defId: 'poing-karate', upgraded: false };
    const d = c.def(card);
    expect(d.name).toBe('Pugilomax');
    expect(d.dynamax).toBe(true);
    const base = cardDef('poing-karate').effects.find((x) => x.kind === 'degats') as { amount: number };
    expect((d.effects.find((x) => x.kind === 'degats') as { amount: number }).amount).toBe(Math.round(base.amount * 1.5));
    c.dynamax(); // une seule fois
    for (let i = 0; i < 3; i++) round(c);
    expect(c.dynaTurns).toBe(0);
    expect(c.def(card).name).toBe('Poing-Karaté');
    const e = c.enemies[0];
    c.dealDamage(e, e.uid, Math.ceil(e.hp * 0.6) + e.block, 'normal');
    expect(c.gimmickOf(e)).toBe('infinimax');
  });
});

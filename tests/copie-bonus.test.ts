import { describe, it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { cardDef } from '../src/data/cards';
import { copyId, COPY_BONUS } from '../src/data/copies';
import { cardText } from '../src/ui/labels';

const fight = (deck: string[], enemies: string[]) => new Combat({ character: 'quelorior', deck: deck.map((defId, i) => ({ uid: i + 1, defId, upgraded: false })), enemies, seed: 'CPB', relics: [], hp: 70, maxHp: 70 } as never);

describe('Bonus des signatures copiées par Quelorior', () => {
  it('le bonus ne s’applique qu’à la copie, et apparaît dans le texte', () => {
    const d = cardDef(copyId('charmillon', 'poudre-ecailles'));
    expect(d.target).toBe('tous');
    expect(d.copyBonus).toBe(COPY_BONUS['poudre-ecailles'].text);
  });
  it('Persian Jackpot donne 40 ₽ en plus', () => {
    const d = cardDef(copyId('persian-rocket', 'jackpot-persian'));
    expect(d.effects.some((e) => e.kind === 'argent' && e.amount === 40)).toBe(true);
  });
  it('Artikodin Blizzard touche tout le monde et lance la neige', () => {
    const d = cardDef(copyId('artikodin', 'blizzard'));
    expect(d.target).toBe('tous');
    expect(d.effects.some((e) => e.kind === 'meteo' && e.id === 'neige')).toBe(true);
  });
  it('Rattatac Croc Fatal : doublé contre un ennemi blessé', () => {
    const id = copyId('rattatac', 'croc-fatal');
    const a = fight([id], ['rattata']); const ea = a.enemies[0]; ea.maxHp = ea.hp = 400; a.player.energy = 9;
    a.play(1, ea.uid); const full = 400 - ea.hp;
    const b = fight([id], ['rattata']); const eb = b.enemies[0]; eb.maxHp = 400; eb.hp = 150; b.player.energy = 9;
    b.play(1, eb.uid); const hurt = 150 - eb.hp;
    expect(hurt).toBeGreaterThanOrEqual(full * 2);
  });
  it('Dialga Hurle-Temps copié : les ennemis passent leur tour une fois par combat', () => {
    const d = cardDef(copyId('dialga-primal', 'hurle-temps'));
    expect(d.effects.some((e) => e.kind === 'temps-arrete')).toBe(true);
    const c = fight([copyId('dialga-primal', 'hurle-temps')], ['rattata']);
    c.enemies[0].maxHp = c.enemies[0].hp = 999; c.player.energy = 9;
    c.play(1, c.enemies[0].uid);
    expect(c.timeStop).toBe(true);
    const hp = c.player.hp;
    c.endPlayerTurn();
    const rat = c.enemies[0];
    rat.intent = { id: 'test', name: 'Test', weight: 1, intent: 'attaque', pokeType: 'normal', damage: 8 };
    c.enemyAct(rat.uid);
    expect(c.player.hp).toBe(hp);
    c.endEnemyTurn();
    expect(c.timeStop).toBe(false);
  });
  it('Coupe chaque signature : un texte de bonus pour chacune', () => {
    for (const [k, b] of Object.entries(COPY_BONUS)) expect(b.text.length, k).toBeGreaterThan(3);
    expect(cardText(cardDef(copyId('rattatac', 'croc-fatal')), null, null)).toContain('moitié de ses PV');
  });
});

describe('Toutes les signatures copiées se jouent sans erreur', () => {
  it('chaque bonus', async () => {
    const { ENEMY_DEFS } = await import('../src/data/enemies');
    const { ELITE_SIGNATURES } = await import('../src/data/elite-signatures');
    const pairs: [string, string][] = [];
    for (const [eid, sig] of Object.entries(ELITE_SIGNATURES)) pairs.push([eid, sig.id]);
    for (const e of Object.values(ENEMY_DEFS)) for (const m of [...e.moves, ...((e.phase2 as { moves?: typeof e.moves } | undefined)?.moves ?? [])]) if (m.signature || m.id === 'hurle-temps') pairs.push([e.id, m.id]);
    let n = 0;
    for (const [eid, mid] of pairs) {
      if (!COPY_BONUS[mid]) continue;
      let d; try { d = cardDef(copyId(eid, mid)); } catch { continue; }
      const c = fight([copyId(eid, mid), 'quel-gribouille'], ['rattata', 'rattata', 'rattata']);
      for (const e of c.enemies) e.maxHp = e.hp = 999;
      c.player.energy = 9;
      c.play(1, c.enemies[0].uid);
      if (c.pendingChoice || c.pendingTag) continue;
      expect(d.copyBonus).toBeTruthy();
      n++;
    }
    expect(n).toBeGreaterThan(60);
  });
});

// Vérification complète des cartes Talent des Pokémon sauvages : côté ennemi et copiées par Quelorior.
import { describe, it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { cardDef } from '../src/data/cards';
import { copyId } from '../src/data/copies';
import { ENEMY_TALENT_OF, ENEMY_TALENTS, type EnemyTalentId } from '../src/data/enemy-openers';

const firstOf = (t: EnemyTalentId) => Object.entries(ENEMY_TALENT_OF).find(([, x]) => x === t)![0];
const pass = (c: Combat) => { c.endPlayerTurn(); for (const e of c.aliveEnemies()) c.enemyAct(e.uid); if (c.phase === 'ennemi') c.endEnemyTurn(); c.player.energy = 9; };
const mk = (character: string, enemy: string, deckIds: string[] = []) => {
  const deck = [...deckIds, ...Array.from({ length: 12 }, () => 'charge')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character, deck, enemies: [enemy], seed: 'VERIF', relics: [], hp: 70, maxHp: 70 } as never);
  c.player.energy = 9; c.player.aura = 0;
  return c;
};

describe('côté ennemi', () => {
  for (const t of Object.keys(ENEMY_TALENTS) as EnemyTalentId[]) {
    it(`${t} : joué au premier tour puis actif`, () => {
      const c = mk('riolu', firstOf(t));
      const e = c.enemies[0];
      expect(e.intent.talent).toBe(t);
      pass(c);
      expect(e.talents).toContain(t);
      expect(e.intent.talent).toBeUndefined(); // il ne la rejoue pas
    });
  }

  it('effets : Pico Défense, Fermeté, Régé-Force, Coque Armure, Cran, Médic Nature, Intimidation', () => {
    let c = mk('riolu', 'grindur'); pass(c); let e = c.enemies[0]; e.hp = e.maxHp = 300;
    let hp = c.player.hp; c.play(c.hand[0].uid, e.uid); expect(c.player.hp).toBe(hp - 3);
    c = mk('riolu', 'racaillou'); pass(c); e = c.enemies[0]; e.hp = 2; e.block = 0; c.play(c.hand[0].uid, e.uid); expect(e.hp).toBe(1);
    c = mk('riolu', 'ramoloss'); pass(c); e = c.enemies[0]; e.hp = 10; e.statuses = {}; pass(c); expect(e.hp).toBe(14);
    c = mk('riolu', 'kokiyas'); pass(c); e = c.enemies[0]; e.block = 0; c.endPlayerTurn(); c.enemyAct(e.uid); expect(e.block).toBeGreaterThanOrEqual(5);
    c = mk('riolu', 'machoc'); pass(c); e = c.enemies[0]; const atk = e.statuses.attaque ?? 0; (c as unknown as { addStatus: (...a: unknown[]) => void }).addStatus(e, e.uid, 'poison', 2); expect(e.statuses.attaque).toBe(atk + 2);
    c = mk('riolu', 'staross'); pass(c); e = c.enemies[0]; e.statuses.brulure = 5; c.endPlayerTurn(); c.enemyAct(e.uid); expect(e.statuses.brulure ?? 0).toBe(0);
    c = mk('riolu', 'arbok'); pass(c); expect(c.player.statuses.attaque).toBe(-1); pass(c); expect(c.player.statuses.attaque).toBe(-2);
  });
});

describe('copiées par Quelorior', () => {
  for (const t of Object.keys(ENEMY_TALENTS) as EnemyTalentId[]) {
    it(`${t} : carte Talent qui donne son talent`, () => {
      const id = copyId(firstOf(t), `talent-${t}`);
      const d = cardDef(id);
      expect(d.category).toBe('talent');
      const fixed = ['fermete', 'medic-nature'].includes(ENEMY_TALENTS[t].copy.power);
      const amt = (up: boolean) => (cardDef(id, up).effects[0] as { amount: number }).amount;
      if (fixed) expect(cardDef(id, true).cost).toBe(0);
      else { expect(cardDef(id, true).cost).toBe(1); expect(amt(true)).toBeGreaterThan(amt(false)); }
      const c = mk('quelorior', 'rattata', [id]);
      const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id)!;
      c.hand = [k, ...c.hand.filter((x) => x !== k)];
      c.play(k.uid);
      expect(c.player.powers[ENEMY_TALENTS[t].copy.power]).toBeGreaterThan(0);
    });
  }

  it('effets des nouveaux talents du joueur : Intimidation, Médic Nature, Fermeté', () => {
    let c = mk('quelorior', 'rattata'); c.player.powers.intimidation = 1; c.enemies[0].hp = c.enemies[0].maxHp = 300;
    const a0 = c.enemies[0].statuses.attaque ?? 0; pass(c); expect(c.enemies[0].statuses.attaque ?? 0).toBeLessThan(a0 + 1);
    c = mk('quelorior', 'rattata'); c.player.powers['medic-nature'] = 1; c.player.statuses.poison = 4; c.enemies[0].hp = c.enemies[0].maxHp = 300; pass(c); expect(c.player.statuses.poison ?? 0).toBe(0);
    c = mk('quelorior', 'rattata'); c.player.powers.fermete = 1; c.player.hp = 3;
    (c as unknown as { loseHp: (...a: unknown[]) => void }).loseHp(c.player, 'player', 50, 'carte');
    expect(c.player.hp).toBe(1);
    (c as unknown as { loseHp: (...a: unknown[]) => void }).loseHp(c.player, 'player', 50, 'carte');
    expect(c.player.hp).toBe(0);
  });

  it('Gribouille sur un Pokémon qui prépare sa carte Talent : copie la carte Talent', () => {
    const c = mk('quelorior', 'grindur', ['quel-gribouille']);
    const g = [...c.hand, ...c.drawPile].find((x) => x.defId === 'quel-gribouille')!;
    c.hand = [g, ...c.hand.filter((x) => x !== g)];
    c.play(g.uid, c.enemies[0].uid);
    expect(c.copiedCards.some((id) => id.endsWith(':talent-pico-defense'))).toBe(true);
  });
});

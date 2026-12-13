import { describe, it, expect } from 'vitest';
import { Combat } from '../src/core/combat';

const deck = [
  { uid: 1, defId: 'charge', upgraded: false }, { uid: 2, defId: 'charge', upgraded: false }, { uid: 3, defId: 'abri', upgraded: false },
  { uid: 4, defId: 'abri', upgraded: false }, { uid: 5, defId: 'n-deluge', upgraded: false }, { uid: 6, defId: 'charge', upgraded: false },
];
const start = (enemy: string, money = 100) => new Combat({ character: 'riolu', deck, enemies: [enemy], seed: 'VOL', relics: [], hp: 300, maxHp: 300, money } as never);
const passTurn = (c: Combat) => { c.endPlayerTurn(); for (const e of c.aliveEnemies()) c.enemyAct(e.uid); if (c.phase === 'ennemi') c.endEnemyTurn(); };

describe('Coffre piégé', () => {
  it('Mordudor vole la carte rare puis s’enfuit au 5e tour', () => {
    const c = start('mordudor');
    expect(c.stolen).toBeNull();
    passTurn(c); // Larcin Doré au 1er tour
    expect(c.stolen?.uid).toBe(5);
    expect([...c.hand, ...c.drawPile].some((k) => k.uid === 5)).toBe(false);
    for (let i = 0; i < 3; i++) passTurn(c);
    expect(c.phase).toBe('joueur');
    passTurn(c);
    expect(c.fled).toBe(true);
    expect(c.escapedWith?.uid).toBe(5);
  });
  it('Gromago vole 20 ₽ par attaque et gagne de l’Attaque', () => {
    const c = start('gromago', 50);
    const g = c.enemies[0];
    g.intent = { id: 't', name: 'T', weight: 1, intent: 'attaque', pokeType: 'acier', damage: 4 };
    c.endPlayerTurn();
    const atk = g.statuses.attaque ?? 0;
    c.enemyAct(g.uid);
    expect(c.moneyGained).toBe(-20);
    expect(g.statuses.attaque).toBe(atk + 1);
  });
});

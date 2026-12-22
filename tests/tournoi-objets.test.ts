// Tournoi des Champions : chaque Ruban de Champion fonctionne, et chaque carte de Champion se joue sans erreur.
import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { TOURNOI_CARDS } from '../src/data/cards-tournoi';
import type { CharacterId } from '../src/core/model';

const fight = (character: CharacterId, relics: string[], extra: Record<string, unknown> = {}) => {
  const c = new Combat({ character, deck: [], enemies: ['rattata', 'rattata'], seed: 'RUBAN', relics, hp: 60, maxHp: 80, ...extra } as never);
  c.drainEvents();
  return c;
};

describe('Rubans de Champion', () => {
  it('Ruban Aura : +8 Aura au début du combat', () => {
    expect(fight('riolu', ['ruban-aura']).player.aura - fight('riolu', []).player.aura).toBe(8);
  });
  it('Ruban Sylvestre : soigne 1 PV par ennemi sous Vampigraine ou Ligoté', () => {
    const c = fight('vipelierre', ['ruban-sylvestre']);
    c.enemies[0].statuses.vampigraine = 3; c.enemies[1].statuses.ligote = 1;
    for (const e of c.enemies) e.intent = { id: 'x', name: 'x', weight: 1, intent: 'boost' } as never;
    const hp = c.player.hp;
    c.endPlayerTurn(); for (const e of c.aliveEnemies()) c.enemyAct(e.uid); c.endEnemyTurn();
    expect(c.player.hp).toBeGreaterThanOrEqual(hp + 1);
  });
  it('Ruban Maternel : le Bébé a 6 PV max et 1 Puissance de plus', () => {
    const a = fight('kangourex', ['ruban-maternel']).player.familiar!, b = fight('kangourex', []).player.familiar!;
    expect(a.maxHp - b.maxHp).toBe(6);
    expect((a.power ?? 0) - (b.power ?? 0)).toBe(1);
  });
  it('Ruban Flamboyant : +1 Élan au début du tour', () => {
    expect(fight('caninos', ['ruban-flamboyant']).player.statuses.elan ?? 0).toBeGreaterThanOrEqual(1);
  });
  it('Ruban Ancestral : une carte en plus en main, gratuite', () => {
    const a = fight('mew', ['ruban-ancestral'], { deck: Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'mew-ecras-face', upgraded: false })) });
    const b = fight('mew', [], { deck: Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'mew-ecras-face', upgraded: false })) });
    expect(a.hand.length).toBe(b.hand.length + 1);
  });
  it('Ruban Artiste : +10 ₽', () => {
    expect(fight('quelorior', ['ruban-artiste']).moneyGained).toBe(10);
  });
  it('Ruban Jumeaux : le Pokémon en retrait récupère 2 PV', () => {
    const c = fight('duo', ['ruban-jumeaux'], { duoHp: { posipi: 30, negapi: 20 }, duoMax: { posipi: 40, negapi: 40 } });
    const back = c.duo!.front === 'posipi' ? 'negapi' : 'posipi';
    const before = c.duo!.hp[back];
    c.endPlayerTurn(); for (const e of c.aliveEnemies()) { e.intent = { id: 'x', name: 'x', weight: 1, intent: 'boost' } as never; c.enemyAct(e.uid); } c.endEnemyTurn();
    expect(c.duo!.hp[back]).toBeGreaterThan(before);
  });
  it('Ruban de Scène : Mur Protection posé', () => {
    expect(fight('mime', ['ruban-scene']).player.statuses['mur-protection'] ?? 0).toBeGreaterThan(0);
  });
  it('Ruban Spectral : 1 Mue', () => {
    expect(fight('munja', ['ruban-spectral']).player.statuses.mue ?? 0).toBeGreaterThanOrEqual(1);
  });
  it('Ruban Illusion : 1 Tourmente à tous les ennemis', () => {
    for (const e of fight('zorua', ['ruban-illusion']).enemies) expect(e.statuses.tourmente ?? 0).toBeGreaterThanOrEqual(1);
  });
  it('Ruban Évolution : 2 cartes de plus au premier tour', () => {
    const deck = Array.from({ length: 15 }, (_, i) => ({ uid: i + 1, defId: 'evo-meteore', upgraded: false }));
    expect(fight('evoli', ['ruban-evolution'], { deck }).hand.length - fight('evoli', [], { deck }).hand.length).toBe(2);
  });
});

describe('Cartes de Champion', () => {
  for (const d of TOURNOI_CARDS) for (const up of [false, true]) it(`${d.name}${up ? '+' : ''} se joue`, () => {
    const filler = Array.from({ length: 8 }, (_, i) => ({ uid: 100 + i, defId: 'charge', upgraded: false }));
    const c = fight(d.character as CharacterId, [], { deck: [{ uid: 1, defId: d.id, upgraded: up }, ...filler], ...(d.character === 'duo' ? { duoHp: { posipi: 40, negapi: 40 } } : {}) });
    const k = [...c.hand, ...c.drawPile].find((x) => x.uid === 1)!;
    if (!c.hand.includes(k)) { c.drawPile.splice(c.drawPile.indexOf(k), 1); c.hand.push(k); }
    c.player.energy = 5;
    const ok = c.playCard(1, c.enemies[0].uid);
    expect(ok).toBe(true);
    expect(c.hand.includes(k)).toBe(false);
  });
});

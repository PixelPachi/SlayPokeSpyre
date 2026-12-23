// Cartes neutres uniques : Moi d'Abord, Explosion, Ball'Météo, Renversement, Partage Force, Anti-Soin, Mémento, Rayon Simple.
import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';

type Card = { uid: number; defId: string; upgraded: boolean };
const setup = (ids: string[], enemies = ['rattata']) => {
  const deck: Card[] = ids.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
  const c = new Combat({ character: 'riolu', deck, enemies, seed: 'N', relics: [] } as never);
  c.hand = [...deck.map((k) => [...c.hand, ...c.drawPile].find((x) => x.uid === k.uid)!)];
  c.drawPile = [];
  for (const e of c.enemies) { e.hp = e.maxHp = 300; e.statuses = {}; e.block = 0; }
  c.player.energy = 9;
  return { c, e: c.enemies[0] };
};

describe('cartes neutres uniques', () => {
  it('Moi d’Abord : rejoue l’attaque préparée par la cible', () => {
    const { c, e } = setup(['n-moi-d-abord']);
    e.intent = { id: 'x', name: 'Coup Test', weight: 1, intent: 'attaque', pokeType: 'tenebres', damage: 10, hits: 1 };
    c.playCard(1, e.uid);
    expect(e.hp).toBeLessThan(300);
  });
  it('Explosion : 40 à tous, la moitié des PV perdus', () => {
    const { c, e } = setup(['n-explosion'], ['rattata', 'rattata']);
    const hp = c.player.hp;
    c.playCard(1);
    expect(c.player.hp).toBe(hp - Math.floor(hp / 2));
    for (const x of c.enemies) expect(x.hp).toBeLessThanOrEqual(300 - 30);
    expect(e.hp).toBeLessThan(300);
  });
  it('Renversement et Partage Force', () => {
    const { c, e } = setup(['n-renversement', 'n-partage-force']);
    e.statuses.attaque = 4;
    c.playCard(1, e.uid);
    expect(e.statuses.attaque).toBe(-4);
    e.statuses.attaque = 6; c.player.statuses.attaque = 2;
    c.playCard(2, e.uid);
    expect(e.statuses.attaque).toBe(4);
    expect(c.player.statuses.attaque).toBe(4);
  });
  it('Anti-Soin bloque soins et Protection', () => {
    const { c, e } = setup(['n-anti-soin']);
    e.hp = 100;
    c.playCard(1, e.uid);
    c.healEnemy(e, 20);
    c.gainBlock(e, e.uid, 10);
    expect(e.hp).toBe(100);
    expect(e.block).toBe(0);
  });
  it('Mémento : la carte épuisée fait perdre de l’Attaque', () => {
    const { c, e } = setup(['n-memento', 'n-explosion']);
    c.playCard(1, e.uid);
    expect(c.pendingPick).toBeTruthy();
    c.pickCard(2);
    expect(e.statuses.attaque).toBe(-4);
  });
  it('Rayon Simple : talent annulé', () => {
    const { c, e } = setup(['n-rayon-simple'], ['dardargnan']);
    expect(c.gimmickOf(e)).toBeTruthy();
    c.playCard(1, e.uid);
    expect(c.gimmickOf(e)).toBeUndefined();
  });
});

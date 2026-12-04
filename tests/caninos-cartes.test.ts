// Cartes de Caninos : effets vérifiés en combat (bugs signalés en jeu).
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';

const mk = (ids: string[], enemies = ['rattata']) => {
  const deck = ids.map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'caninos', deck, enemies, seed: 'CAN', hp: 200, maxHp: 200 } as never);
  for (const e of c.enemies) { e.hp = e.maxHp = 300; e.statuses = {}; }
  c.player.energy = 9;
  c.drainEvents();
  const take = (id: string) => { const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id)!; c.drawPile = c.drawPile.filter((x) => x !== k); if (!c.hand.includes(k)) c.hand.push(k); return k; };
  return { c, take };
};
const filler = Array(8).fill('can-grimace');

it('Braises Vives : 1 Brûlure par coup sur l’ennemi touché', () => {
  const { c, take } = mk(['can-braises', ...filler]);
  expect(c.play(take('can-braises').uid)).toBe(true);
  expect(c.enemies[0].statuses.brulure).toBe(3);
});

it('Braises Vives : avec plusieurs ennemis, chaque ennemi touché prend 1 Brûlure par coup reçu', () => {
  const { c, take } = mk(['can-braises', ...filler], ['rattata', 'rattata', 'rattata']);
  c.play(take('can-braises').uid);
  const total = c.enemies.reduce((t, e) => t + (e.statuses.brulure ?? 0), 0);
  expect(total).toBe(3);
  for (const e of c.enemies) expect((e.statuses.brulure ?? 0) > 0).toBe(e.hp < 300);
});

it('Météores : +1 dégât par Brûlure de chaque cible', () => {
  const { c, take } = mk(['can-meteores', ...filler], ['rattata', 'rattata']);
  c.enemies[1].statuses.brulure = 5;
  c.play(take('can-meteores').uid);
  expect(300 - c.enemies[1].hp).toBe(300 - c.enemies[0].hp + 5);
});

it("Vitesse Éternelle : pas d'événement « Élan 0 » en fin de tour", () => {
  const { c, take } = mk(['can-vitesse-eternelle', ...filler]);
  c.play(take('can-vitesse-eternelle').uid);
  c.player.statuses.elan = 4;
  c.drainEvents();
  c.endPlayerTurn();
  expect(c.drainEvents().some((e) => e.type === 'status' && e.status === 'elan' && e.stacks === 0)).toBe(false);
  expect(c.player.statuses.elan).toBe(4);
});

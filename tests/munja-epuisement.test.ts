// Munja : cartes autour des cartes épuisées.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';

const mk = (hand: string[], extra: Partial<Record<string, unknown>> = {}) => {
  const deck = [...hand, ...Array.from({ length: 10 }, () => 'mun-griffe')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'munja', deck, enemies: ['rattata'], seed: 'EP', relics: [], hp: 1, maxHp: 1, ...extra } as never);
  // main contrôlée
  c.drawPile.push(...c.hand.splice(0));
  c.hand = hand.map((_id, i) => c.drawPile.splice(c.drawPile.findIndex((k) => k.uid === i + 1), 1)[0]);
  c.player.energy = 5;
  c.drainEvents();
  return c;
};
const play = (c: Combat, id: string) => { const k = c.hand.find((x) => x.defId === id)!; expect(c.play(k.uid, c.aliveEnemies()[0].uid)).toBe(true); };

it('Ombre Rampante : 7 dégâts puis choix de la carte à épuiser', () => {
  const c = mk(['mun-ombre-rampante', 'mun-griffe', 'mun-mue']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.types = ['eau'];
  play(c, 'mun-ombre-rampante');
  expect(e.hp).toBe(200 - Math.floor(7 * 1.25));
  expect(c.pendingPick?.from).toBe('main');
  expect(c.canPlay(c.hand[0])).toBe(false);
  c.pickCard(c.hand.find((x) => x.defId === 'mun-mue')!.uid);
  expect(c.pendingPick).toBeNull();
  expect(c.exhaustCount()).toBe(1);
});

it('Châtiment Spectral et Hurlement grandissent avec les cartes épuisées', () => {
  const c = mk(['mun-chatiment-spectral', 'mun-hurlement-outre-tombe']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.types = ['eau'];
  for (let i = 0; i < 4; i++) c.exhaustPile.push({ uid: 900 + i, defId: 'mun-griffe', upgraded: false });
  play(c, 'mun-chatiment-spectral');
  expect(e.hp).toBe(200 - Math.floor(17 * 1.25));
  play(c, 'mun-hurlement-outre-tombe');
  expect(c.player.block).toBe(8);
});

it('Tour de Magie reprend une carte épuisée', () => {
  const c = mk(['mun-tour-de-magie']);
  c.exhaustPile.push({ uid: 950, defId: 'mun-lien-du-destin', upgraded: false });
  play(c, 'mun-tour-de-magie');
  expect(c.pendingPick?.from).toBe('epuisement');
  c.pickCard(950);
  expect(c.hand.some((k) => k.uid === 950)).toBe(true);
});

it('Voile Nocturne : chaque carte épuisée blesse et protège', () => {
  const c = mk(['mun-voile-nocturne', 'mun-mue']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.types = ['eau'];
  play(c, 'mun-voile-nocturne');
  expect(c.exhaustCount()).toBe(0); // le talent ne compte pas
  play(c, 'mun-mue');
  expect(e.hp).toBe(196);
  expect(c.player.block).toBe(2);
});

it('Feu Follet brûle par Malédiction consumée ; Lien du Destin', () => {
  const c = mk(['mun-feu-follet', 'voeu-brise', 'cauchemar', 'mun-lien-du-destin']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 300;
  play(c, 'mun-feu-follet');
  expect(e.statuses.brulure).toBe(6);
  for (let i = 0; i < 13; i++) c.exhaustPile.push({ uid: 800 + i, defId: 'mun-griffe', upgraded: false });
  play(c, 'mun-lien-du-destin');
  expect(e.hp).toBe(1);
});

it('Hantise : 2 cartes épuisées et une malédiction dans la pioche', () => {
  const c = mk(['mun-hantise']);
  for (let i = 0; i < 3; i++) c.exhaustPile.push({ uid: 700 + i, defId: 'mun-griffe', upgraded: false });
  const before = c.drawPile.length;
  play(c, 'mun-hantise');
  expect(c.drawPile.length).toBe(before + 3);
  expect(c.exhaustCount()).toBe(1);
});

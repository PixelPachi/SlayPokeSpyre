// Refonte des cartes : Aura Terrifiante, Mâchouille sur Peur, effets « si », bonus Mew / M. Mime, Hydroqueue.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { previewOn } from '../src/core/combat/damage';

const mk = (character: string, ids: string[]) => {
  const deck = [...ids, 'abri', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character, deck, enemies: ['kicklee'], seed: 'REFONTE', relics: [], hp: 200, maxHp: 200 } as never);
  c.player.energy = 9; c.player.aura = 0;
  const e = c.enemies[0]; e.hp = e.maxHp = 900; e.block = 0;
  const take = (id: string) => { const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id && !c.discardPile.includes(x))!; if (!c.hand.includes(k)) c.hand.push(k); return k; };
  return { c, e, take };
};
const hit = (c: Combat, e: Combat['enemies'][number], uid: number) => { const hp = e.hp; c.play(uid, e.uid); return hp - e.hp; };

it('Aura Terrifiante : la Peur passe de +50 % à +75 %', () => {
  const a = mk('riolu', ['ruse', 'aura-terrifiante']);
  a.e.statuses.peur = 3; a.c.player.aura = 0;
  const base = hit(a.c, a.e, a.take('ruse').uid);
  const b = mk('riolu', ['ruse', 'aura-terrifiante']);
  b.c.play(b.take('aura-terrifiante').uid);
  b.e.statuses.peur = 3; b.c.player.aura = 0;
  expect(hit(b.c, b.e, b.take('ruse').uid)).toBeGreaterThan(base);
});

it('Mâchouille frappe deux fois si la cible a Peur', () => {
  const a = mk('riolu', ['machouille']);
  const one = hit(a.c, a.e, a.take('machouille').uid);
  const b = mk('riolu', ['machouille']);
  b.e.statuses.peur = 2;
  const k = b.take('machouille');
  const pv = previewOn(b.c, k, b.e.uid)!.total;
  const two = hit(b.c, b.e, k.uid);
  expect(two).toBeGreaterThan(one * 2);
  expect(pv).toBe(two);
});

it('Balayage : avec 5 Aura, frappe une deuxième fois', () => {
  const a = mk('riolu', ['balayage']);
  a.c.player.aura = 4;
  const sans = hit(a.c, a.e, a.take('balayage').uid);
  expect(a.c.player.aura).toBe(0);
  const b = mk('riolu', ['balayage']);
  b.c.player.aura = 5;
  expect(hit(b.c, b.e, b.take('balayage').uid)).toBeGreaterThan(sans);
});

it('Mew : bonus si une carte d’un autre Pokémon a été jouée ce tour', () => {
  const a = mk('mew', ['mew-draco-choc']);
  const sans = hit(a.c, a.e, a.take('mew-draco-choc').uid);
  const b = mk('mew', ['mew-draco-choc', 'ruse']);
  b.c.play(b.take('ruse').uid, b.e.uid);
  const hp = b.e.hp;
  b.c.play(b.take('mew-draco-choc').uid, b.e.uid);
  expect(hp - b.e.hp).toBeGreaterThan(sans);
});

it('M. Mime : bonus de dégâts sous un mur', () => {
  const a = mk('mime', ['mime-exploforce']);
  const sans = hit(a.c, a.e, a.take('mime-exploforce').uid);
  const b = mk('mime', ['mime-exploforce']);
  b.c.player.statuses['mur-lumiere'] = 3;
  expect(hit(b.c, b.e, b.take('mime-exploforce').uid)).toBeGreaterThan(sans);
});

it('Hydroqueue frappe deux fois une cible Ligotée ; Fouet Lianes ligote', () => {
  const a = mk('vipelierre', ['vip-fouet-lianes', 'vip-hydroqueue']);
  a.c.play(a.take('vip-fouet-lianes').uid, a.e.uid);
  expect(a.e.statuses.ligote ?? 0).toBeGreaterThan(0);
  const b = mk('vipelierre', ['vip-hydroqueue']);
  const one = hit(b.c, b.e, b.take('vip-hydroqueue').uid);
  const two = hit(a.c, a.e, a.take('vip-hydroqueue').uid);
  expect(two).toBe(one * 2);
});

it('Grande Éclipse : la prochaine carte jouée est gratuite', () => {
  const a = mk('evoli', ['ecl-grande-eclipse', 'ruse']);
  a.c.play(a.take('ecl-grande-eclipse').uid);
  expect(a.c.equinox).not.toBeNull();
  const pa0 = a.c.player.energy;
  const k = a.take('ruse');
  expect(a.c.costOf(k)).toBe(0);
  a.c.play(k.uid, a.e.uid);
  expect(a.c.player.energy).toBe(pa0);
  expect(a.c.nextFree).toBe(0);
});

it('Plasma Primordial : +10 Courant puis 2 dégâts par Courant', () => {
  const a = mk('zeraora', ['zer-plasma-primordial']);
  const hp = a.e.hp;
  a.c.play(a.take('zer-plasma-primordial').uid, a.e.uid);
  expect(hp - a.e.hp).toBeGreaterThanOrEqual(20);
});

it('aucun identifiant de carte en double', async () => {
  const { allCards } = await import('../src/data/cards');
  const seen = new Map<string, number>();
  for (const d of allCards()) seen.set(d.id, (seen.get(d.id) ?? 0) + 1);
  expect([...seen].filter(([, n]) => n > 1).map(([id]) => id)).toEqual([]);
});

it('Onde de Ferveur : frappe avec la moitié de l’Aura sans la consommer, puis la double', () => {
  const a = mk('riolu', ['riolu-ch-onde']);
  a.c.player.aura = 10;
  const hp = a.e.hp;
  a.c.play(a.take('riolu-ch-onde').uid);
  expect(a.c.player.aura).toBe(20);
  expect(hp - a.e.hp).toBeGreaterThan(0);
});

it('le Magma compte comme de la Brûlure pour les cartes', () => {
  const a = mk('caninos', ['can-meteores']);
  const sans = (() => { const hp = a.e.hp; a.c.play(a.take('can-meteores').uid); return hp - a.e.hp; })();
  const b = mk('caninos', ['can-meteores']);
  b.e.statuses.magma = 5;
  const k = b.take('can-meteores');
  const hp = b.e.hp; b.c.play(k.uid);
  expect(hp - b.e.hp).toBeGreaterThan(sans);
});

it('tournoi : un champion en skin prend les types et la lignée du skin (Ningale)', async () => {
  const { championForm } = await import('../src/data/champions');
  expect(championForm('munja', 0, 'ningale').types).toEqual(['insecte', 'sol']);
  expect(championForm('munja', 5, 'ningale')).toMatchObject({ name: 'Ninjask', types: ['insecte', 'vol'] });
  expect(championForm('caninos', 5, 'lanterne').name).toBe('Arcanâme');
  expect(championForm('munja', 0).types).toEqual(['insecte', 'spectre']);
});

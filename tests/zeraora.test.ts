import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { cardDef, rewardPool } from '../src/data/cards';
import { ZERAORA_CARDS } from '../src/data/cards-zeraora';
import { UNLOCKS } from '../src/data/unlocks';
import { cardText } from '../src/ui/labels';

type Card = { uid: number; defId: string; upgraded: boolean };
const nextTurn = (c: Combat) => { c.endPlayerTurn(); for (const e of c.aliveEnemies()) { e.intent = { id: 'x', name: 'Rien', weight: 1 } as never; c.enemyAct(e.uid); } c.endEnemyTurn(); };
const setup = (ids: string[], relics: string[] = ['pile-plasma'], hp = 300) => {
  const deck: Card[] = ids.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
  const c = new Combat({ character: 'zeraora', deck, enemies: ['rattata'], seed: 'Z', relics } as never);
  // toutes les cartes en main, dans l'ordre du deck
  c.hand = [...deck.map((k) => [...c.hand, ...c.drawPile].find((x) => x.uid === k.uid)!)];
  c.drawPile = [];
  const e = c.enemies[0]; e.hp = e.maxHp = hp; e.statuses = {}; e.block = 0;
  return { c, e };
};

describe('Zeraora', () => {
  it('80 cartes, toutes débloquables sauf le départ et le Poing Plasma, avec un texte', () => {
    expect(ZERAORA_CARDS.length).toBe(82); // 80 + Méga-Évolution + Allumage
    const unlock = new Set(Object.values(UNLOCKS.zeraora ?? {}).flat());
    for (const d of rewardPool('zeraora').filter((x) => !/^zer-(ch|nn|br)-/.test(x.id))) expect(unlock.has(d.id), d.id).toBe(true);
    expect(rewardPool('zeraora').some((d) => d.id === 'zer-poing-plasma')).toBe(false);
    for (const d of ZERAORA_CARDS) for (const up of [false, true]) {
      const t = cardText(cardDef(d.id, up), null, null);
      expect(t.length, d.id).toBeGreaterThan(5);
      expect(t, d.id).not.toContain('undefined');
    }
  });

  it('Pile Plasma : 2 Courant au premier tour, +1 par carte, retombe à 0 en fin de tour', () => {
    const { c, e } = setup(['zer-vive-attaque', 'zer-vive-attaque']);
    expect(c.player.statuses.courant).toBe(2);
    c.playCard(1, e.uid); // +1 de la carte, +1 joué
    expect(c.player.statuses.courant).toBe(4);
    nextTurn(c);
    expect(c.player.statuses.courant ?? 0).toBe(2); // nouveau tour : seulement la Pile Plasma
  });

  it('Absorb-Volt : 5 Courant rendent 1 PA, la Paralysie devient du Courant', () => {
    const { c, e } = setup(['zer-chargeur', 'zer-vive-attaque']);
    c.player.energy = 3;
    c.playCard(1, e.uid); // 2 + 3 (Chargeur) = 5 → +1 PA ; puis +1 (carte jouée)
    expect(c.player.energy).toBe(3);
    expect(c.player.statuses.courant).toBe(6);
    c.addStatus(c.player, 'player', 'paralysie', 1);
    expect(c.player.statuses.paralysie ?? 0).toBe(0);
    expect(c.player.statuses.courant).toBe(8);
  });

  it('10 Courant forgent le Poing Plasma, puis l’améliorent, puis +1', () => {
    const { c } = setup(['zer-vive-attaque']);
    c.addStatus(c.player, 'player', 'courant', 8);
    expect(c.hand.some((k) => k.defId === 'plasma:0')).toBe(true);
    const k = c.hand.find((x) => x.defId === 'plasma:0')!;
    c.addStatus(c.player, 'player', 'courant', 5); // même tour : rien de plus
    expect(k.upgraded).toBe(false);
    nextTurn(c);
    c.addStatus(c.player, 'player', 'courant', 10);
    expect(k.upgraded).toBe(true);
    nextTurn(c);
    c.addStatus(c.player, 'player', 'courant', 10);
    expect(k.defId).toBe('plasma:1');
    expect(cardDef('plasma:1', true).name).toBe('Poing Plasma+ (+1)');
    const base = cardDef('plasma:0', true).effects[0] as { amount: number };
    expect((cardDef('plasma:1', true).effects[0] as { amount: number }).amount).toBe(base.amount + 1);
  });

  it('Marques : à chaque Marque reçue, la cible perd sa Marque totale en PV', () => {
    const { c, e } = setup(['zer-groz-yeux', 'zer-groz-yeux'], []);
    c.player.energy = 3;
    c.playCard(1, e.uid); // 8 Marque → −8
    expect(e.hp).toBe(292);
    c.playCard(2, e.uid); // 16 Marque → −16
    expect(e.hp).toBe(276);
    expect(e.statuses.marque).toBe(16);
  });

  it('Marques de la Gardienne : poser une Marque déclenche celles de tous les ennemis', () => {
    const deck = [{ uid: 1, defId: 'zer-regard-noir', upgraded: false }, { uid: 2, defId: 'zer-groz-yeux', upgraded: false }, { uid: 3, defId: 'zer-toile-elek', upgraded: false }];
    const c = new Combat({ character: 'zeraora', deck, enemies: ['rattata', 'rattata'], seed: 'Z', relics: [] } as never);
    c.hand = [...c.hand, ...c.drawPile]; c.drawPile = [];
    const [a, b] = c.enemies;
    for (const e of [a, b]) { e.hp = e.maxHp = 300; e.statuses = {}; }
    c.player.energy = 5;
    c.playCard(1, a.uid); // a : 3 Marque → −3
    expect([a.hp, b.hp]).toEqual([297, 300]);
    c.playCard(2, b.uid); // b : 8 Marque → a −3, b −8
    expect([a.hp, b.hp]).toEqual([294, 292]);
    c.playCard(3, a.uid); // Toile Élek : +1 à tous, un seul déclenchement → a −4, b −9
    expect([a.hp, b.hp]).toEqual([290, 283]);
  });

  it('Zeraoranite : +1 PA, Méga-Évolution (Attaque +3, Défense +3, +1 Courant par gain)', () => {
    const { c, e } = setup(['zer-mega-evolution', 'zer-vive-attaque'], ['zeraoranite']);
    expect(c.player.maxEnergy).toBe(4);
    c.playCard(1, e.uid);
    expect(c.player.dex).toBe(10319);
    expect(c.player.statuses.attaque).toBe(3);
    expect(c.player.statuses.defense).toBe(3);
    const before = c.player.statuses.courant ?? 0;
    c.playCard(2, e.uid); // Vive-Attaque : +1 (carte) +1 (jouée), chacun +1 en Méga
    expect(c.player.statuses.courant).toBe(before + 4);
  });

  it('Exécution sous le seuil', () => {
    const { c, e } = setup(['zer-coup-de-grace'], [], 40);
    c.player.energy = 3;
    c.player.statuses.courant = 0;
    e.hp = 24; // 10 dégâts → 14 ≤ 15
    c.playCard(1, e.uid);
    expect(e.hp).toBe(0);
  });

  it('Charge Foudre coûte 0 avec 6 Courant', () => {
    const { c, e } = setup(['zer-charge-foudre']);
    c.player.energy = 1;
    c.player.statuses.courant = 6;
    c.playCard(1, e.uid);
    expect(e.hp).toBeLessThan(300);
  });
});

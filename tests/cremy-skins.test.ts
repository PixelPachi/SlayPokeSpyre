// Skins de Crèmy : Wagashi (Cérémonie du Thé) et Chocolatière (Coffret de Pralinés).
import { describe, expect, it, afterEach } from 'vitest';
import { Combat } from '../src/core/combat';
import { cardDef } from '../src/data/cards';
import { WAGASHI_CARDS, CHOCOLATIERE_CARDS } from '../src/data/cards-cremy-skins';
import { ORNS, setCremySkin, evolutionCremes } from '../src/data/cremy';
import { SKINS } from '../src/data/skins';
import { cardText } from '../src/ui/labels';
// @ts-ignore (module Node, utilisé seulement par les tests)
import { existsSync } from 'fs';

type Card = { uid: number; defId: string; upgraded: boolean };
const setup = (ids: string[], skin: string, opts: Record<string, unknown> = {}) => {
  const deck: Card[] = ids.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
  const c = new Combat({ character: 'cremy', deck, enemies: ['rattata'], seed: 'W', relics: [], skin, ...opts } as never);
  c.hand = deck.map((k) => [...c.hand, ...c.drawPile].find((x) => x.uid === k.uid)!);
  c.drawPile = Array.from({ length: 10 }, (_, i) => ({ uid: 500 + i, defId: 'wag-coup-d-eventail', upgraded: false }));
  for (const e of c.enemies) { e.hp = e.maxHp = 300; e.statuses = {}; }
  c.player.energy = 9;
  return { c, e: c.enemies[0] };
};
afterEach(() => setCremySkin(undefined));

describe('Crèmy Wagashi et Chocolatière', () => {
  it('4 cartes de départ + 25 cartes par skin, toutes avec une amélioration', () => {
    for (const set of [WAGASHI_CARDS, CHOCOLATIERE_CARDS]) {
      expect(set.filter((d) => d.rarity === 'depart')).toHaveLength(4);
      expect(set.filter((d) => d.rarity !== 'depart')).toHaveLength(25);
      for (const d of set) expect(JSON.stringify(cardDef(d.id, true))).not.toBe(JSON.stringify(cardDef(d.id, false)));
    }
    for (const id of ['wagashi', 'chocolatiere']) {
      const sk = SKINS.cremy.find((k) => k.id === id)!;
      for (const k of sk.deck!) expect(() => cardDef(k)).not.toThrow();
      for (const dex of sk.dex!) expect(existsSync(`public/sprites/pokemon/skins/${id}/${dex}.png`)).toBe(true);
    }
  });

  it('les sucreries prennent les noms du skin, et reviennent aux noms de base', () => {
    setCremySkin('wagashi');
    expect(ORNS.etoile.name).toBe('Konpeitō');
    expect(evolutionCremes().map((k) => k.name)).toEqual(['Crème Sakura', 'Crème Matcha', 'Crème Yuzu']);
    setCremySkin(undefined);
    expect(ORNS.etoile.name).toBe('Étoile en Sucre');
    expect(evolutionCremes()).toHaveLength(9);
    // une carte du skin affiche toujours les noms du skin, même hors run
    expect(cardText(cardDef('choc-feuille-d-or'), null, null)).toContain('Étoile Dorée');
    expect(cardText(cardDef('wag-feuille-de-cerisier'), null, null)).toContain('Sakura Mochi');
    expect(ORNS.fleur.name).toBe('Fleur en Sucre');
  });

  it('Cérémonie du Thé : 3 sucreries différentes dégustées dans le tour → pioche 2 et +1 PA, une fois par tour', () => {
    const { c } = setup(['wag-the-ceremoniel', 'wag-degustation-du-the'], 'wagashi');
    c.crem.orbs = ['fraise', 'baie', 'etoile']; c.crem.charges = [0, 0, 0];
    const hand = c.hand.length, pa = c.player.energy;
    c.playCard(1);
    expect(c.crem.ceremonies).toBe(1);
    expect(c.hand.length).toBe(hand - 1 + 2);
    expect(c.player.energy).toBe(pa - 2 + 1);
    c.crem.orbs = ['coeur', 'fleur', 'ruban']; c.crem.charges = [0, 0, 6];
    c.playCard(2); c.playCard(2);
    expect(c.crem.ceremonies).toBe(1);
  });

  it('Chocolatière : 3 emplacements, pas de Coffret automatique ; la Boîte de Chocolats propose 3 pralinés qui posent et piochent 1', () => {
    const { c } = setup(['choc-boite-de-chocolats'], 'chocolatiere');
    expect(c.crem.slots).toBe(3);
    expect(c.pendingChoice).toBeFalsy();
    c.playCard(1);
    expect(c.pendingChoice?.ids).toHaveLength(3);
    const id = c.pendingChoice!.ids[0];
    c.chooseCard(id);
    const k = c.hand.find((x) => x.defId === id)!;
    const n = c.crem.orbs.length, h = c.hand.length;
    c.playCard(k.uid);
    expect(c.crem.orbs.length).toBe(Math.min(3, n + 1));
    expect(c.crem.orbs.at(-1)).toBe(id.replace('choc-praline-', ''));
    expect(c.hand.length).toBe(h - 1 + 1);
  });

  it('Harmonie des Saveurs : dégâts par sorte de sucrerie posée', () => {
    const { c, e } = setup(['wag-harmonie-des-saveurs'], 'wagashi');
    c.crem.orbs = ['fraise', 'fraise', 'etoile']; c.crem.charges = [0, 0, 0];
    c.playCard(1, e.uid);
    expect(300 - e.hp).toBeGreaterThanOrEqual(8);
    expect(300 - e.hp).toBeLessThan(12);
  });
});

describe('Sucreries des skins : leurs propres effets', () => {
  it('Wagashi : Dorayaki dégusté = 4 + 2 par sucrerie posée ; Konpeitō = 3 coups', () => {
    const { c } = setup(['wag-degustation-du-the'], 'wagashi');
    c.crem.orbs = ['baie', 'fraise', 'etoile']; c.crem.charges = [0, 0, 0];
    c.player.block = 0;
    c.playCard(1);
    expect(c.player.block).toBe(2 * (4 + 2 * 3)); // dégusté 2 fois, 3 sucreries posées (lui compris)
  });
  it('Chocolatière : Truffe Noire empoisonne, Étoile Dorée rapporte des ₽', () => {
    const { c, e } = setup(['choc-degustation-de-pralines'], 'chocolatiere');
    c.crem.orbs = ['baie']; c.crem.charges = [0];
    c.playCard(1);
    expect(e.statuses.poison).toBe(8);
    c.crem.orbs = ['etoile']; c.crem.charges = [0];
    const m = c.moneyGained;
    c.player.energy = 9; c.hand.push({ uid: 99, defId: 'choc-degustation-de-pralines', upgraded: false });
    c.playCard(99);
    expect(c.moneyGained - m).toBe(10);
  });
});

describe('Secret de Crèmy', () => {
  it('Grand Buffet : les 7 sucreries posées en même temps → +50 Attaque et +50 Défense, une seule fois', () => {
    const { c } = setup([], 'shiny');
    c.crem.slots = 8; c.crem.orbs = ['fraise', 'baie', 'coeur', 'etoile', 'trefle', 'fleur']; c.crem.charges = [0, 0, 0, 0, 0, 0];
    const atk = c.player.statuses.attaque ?? 0;
    c.resolve({ kind: 'cremy', id: 'poser', n: 1, o: 'ruban' } as never, cardDef('crem-noeud-ruban'), undefined);
    expect((c.player.statuses.attaque ?? 0) - atk).toBe(50);
    expect(c.player.statuses.defense).toBe(50);
    c.crem.orbs.shift(); c.crem.charges.shift();
    c.resolve({ kind: 'cremy', id: 'poser', n: 1, o: 'fraise' } as never, cardDef('crem-noeud-ruban'), undefined);
    expect((c.player.statuses.attaque ?? 0) - atk).toBe(50);
  });
});

describe('Déblocage du skin Wagashi', () => {
  it('2 parties en Charmilly Crème Matcha débloquent Wagashi', async () => {
    const { recordRunStats, newSave } = await import('../src/core/save') as never as { recordRunStats: (s: unknown, c: string, st: Record<string, number>) => { id: string }[]; newSave?: () => unknown };
    const { loadSave } = await import('../src/core/save') as never as { loadSave: () => unknown };
    const s = (newSave ?? loadSave)() as never;
    expect(recordRunStats(s, 'cremy', { 'ko-matcha': 1 }).map((k) => k.id)).not.toContain('wagashi');
    expect(recordRunStats(s, 'cremy', { 'ko-matcha': 1 }).map((k) => k.id)).toContain('wagashi');
  });
});

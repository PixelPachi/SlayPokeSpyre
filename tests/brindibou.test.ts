// Brindibou : Flèche-Plume, Visée, Cloué, Observer, Plumes Spectrales, Archéduc.
import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { cardDef, rewardPool } from '../src/data/cards';
import { BRINDIBOU_CARDS } from '../src/data/cards-brindibou';
import { UNLOCKS } from '../src/data/unlocks';
import { cardText } from '../src/ui/labels';
import { previewOn } from '../src/core/combat/damage';

type Card = { uid: number; defId: string; upgraded: boolean };
const setup = (ids: string[], opts: Record<string, unknown> = {}, enemies = ['rattata']) => {
  const deck: Card[] = ids.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
  const c = new Combat({ character: 'brindibou', deck, enemies, seed: 'B', relics: [], ...opts } as never);
  c.hand = [...deck.map((k) => [...c.hand, ...c.drawPile].find((x) => x.uid === k.uid)!)];
  c.drawPile = [];
  for (const e of c.enemies) { e.hp = e.maxHp = 300; e.statuses = {}; e.block = 0; }
  c.player.energy = 9;
  return { c, e: c.enemies[0] };
};

describe('Brindibou', () => {
  it('cartes : toutes débloquables, avec un texte, ~80 en récompense', () => {
    const unlock = new Set(Object.values(UNLOCKS.brindibou ?? {}).flat());
    const pool = rewardPool('brindibou');
    expect(pool.length).toBeGreaterThanOrEqual(78);
    for (const d of pool.filter((x) => !x.skin && !/^brin-(ch|nn|br)-/.test(x.id))) expect(unlock.has(d.id), d.id).toBe(true);
    expect(pool.some((d) => d.id === 'brin-plume-spectrale')).toBe(false);
    for (const d of BRINDIBOU_CARDS) for (const up of [false, true]) {
      const t = cardText(cardDef(d.id, up), null, null);
      expect(t.length, d.id).toBeGreaterThan(5);
      expect(t, d.id).not.toContain('undefined');
    }
  });

  it('Longue Portée : 6 Visée et 1 Flèche ; le Tir ajoute la Visée puis cloue la cible', () => {
    const { c, e } = setup(['brin-tir-plume', 'brin-picpic']);
    expect(c.player.statuses.visee).toBe(6);
    expect(c.brin.arrows).toBe(1);
    const pv = previewOn(c, c.hand[0], e.uid)!.total;
    c.playCard(1, e.uid);
    expect(300 - e.hp).toBe(pv); // (4 + 6 Visée) × bonus de type
    expect(pv).toBeGreaterThanOrEqual(11);
    expect(c.player.statuses.visee ?? 0).toBe(0);
    expect(c.brin.arrows).toBe(0);
    expect(e.statuses.cloue).toBe(1);
    // Clouée : +25 % de dégâts subis
    const hp = e.hp;
    const pv2 = previewOn(c, c.hand.find((k) => k.uid === 2)!, e.uid)!.total;
    c.playCard(2, e.uid);
    expect(hp - e.hp).toBe(pv2);
    expect(pv2).toBeGreaterThanOrEqual(Math.floor(6 * 1.25));
  });

  it('sans Flèche, le Tir n’ajoute pas la Visée', () => {
    const { c, e } = setup(['brin-tir-plume', 'brin-tir-plume']);
    c.playCard(1, e.uid);
    c.player.statuses.visee = 5;
    const hp = e.hp;
    c.playCard(2, e.uid);
    expect(hp - e.hp).toBeLessThan(10); // 5 (× type × Clouée), sans les 5 de Visée
    expect(c.player.statuses.visee).toBe(5);
  });

  it('3 coups sur une cible Clouée : la Flèche revient', () => {
    const { c, e } = setup(['brin-tir-plume', 'brin-triple-feuille']);
    c.playCard(1, e.uid);
    expect(c.brin.arrows).toBe(0);
    c.playCard(2, e.uid); // 3 coups
    expect(c.brin.arrows).toBe(1);
    expect(e.statuses.cloue ?? 0).toBe(0);
  });

  it('K.O. d’une cible Clouée et Rappel : les Flèches reviennent', () => {
    const { c, e } = setup(['brin-tir-plume', 'brin-rappel', 'brin-tir-plume']);
    c.playCard(1, e.uid);
    c.playCard(2);
    expect(c.brin.arrows).toBe(1);
    e.hp = 3;
    c.playCard(3, e.uid);
    expect(c.brin.arrows).toBe(1);
  });

  it('Observer : défausse les cartes choisies du dessus de la pioche, déclenche les effets « si Observée »', () => {
    const { c } = setup(['brin-observation']);
    c.drawPile = [{ uid: 50, defId: 'brin-picpic', upgraded: false }, { uid: 51, defId: 'brin-feuille-cachee', upgraded: false }, { uid: 52, defId: 'brin-picpic', upgraded: false }];
    c.player.statuses.visee = 0;
    c.playCard(1);
    expect(c.pendingPick?.from).toBe('pioche');
    expect(c.pickOptions().map((k) => k.uid)).toEqual([52, 51, 50]);
    c.pickCard(51); // Feuille Cachée : +5 Visée
    expect(c.player.statuses.visee).toBe(5);
    c.finishPick();
    expect(c.discardPile.some((k) => k.uid === 51)).toBe(true);
    expect(c.brin.observedTurn).toBe(1);
  });

  it('Plumes Spectrales et Archéduc', () => {
    const { c, e } = setup(['brin-plume-fantome']);
    c.playCard(1);
    const plumes = c.hand.filter((k) => k.defId === 'brin-plume-spectrale');
    expect(plumes).toHaveLength(2);
    c.playCard(plumes[0].uid, e.uid);
    expect(c.exhaustPile.some((k) => k.uid === plumes[0].uid)).toBe(true);
    const a = setup(['brin-picpic'], { form: { dex: 724, name: 'Archéduc', types: ['plante', 'spectre'] } });
    a.c.endPlayerTurn(); for (const x of a.c.aliveEnemies()) { x.intent = { id: 'x', name: 'Rien', weight: 1 } as never; a.c.enemyAct(x.uid); } a.c.endEnemyTurn();
    expect(a.c.hand.some((k) => k.defId === 'brin-plume-spectrale')).toBe(true);
  });

  it('Exécution : une cible Clouée sous le seuil est mise K.O.', () => {
    const { c, e } = setup(['brin-tir-plume', 'brin-fleche-fatale']);
    c.playCard(1, e.uid);
    e.hp = 20;
    c.player.statuses.visee = 0;
    c.brin.arrows = 1; // il faut une Flèche-Plume pour tirer
    c.playCard(2, e.uid); // 8 × 1,25 = 10 → 10 PV restants ≤ 12
    expect(e.hp).toBe(0);
  });
  it('Tir : injouable sans Flèche-Plume en réserve', () => {
    const { c } = setup(['brin-tir-plume']);
    c.brin.arrows = 0;
    expect(c.canPlay(c.hand.find((k) => k.defId === 'brin-tir-plume')!)).toBe(false);
    c.brin.arrows = 1;
    expect(c.canPlay(c.hand.find((k) => k.defId === 'brin-tir-plume')!)).toBe(true);
  });
  it('Grand Envol : la pioche arrive après avoir défaussé', () => {
    const { c } = setup(['brin-grand-envol']);
    c.drawPile = Array.from({ length: 10 }, (_, i) => ({ uid: 500 + i, defId: 'brin-picpic', upgraded: false }));
    const before = c.hand.length;
    c.playCard(c.hand.find((k) => k.defId === 'brin-grand-envol')!.uid);
    expect(c.pendingPick?.scry?.length).toBeGreaterThan(0);
    expect(c.hand.length).toBe(before - 1); // rien pioché pendant le choix
    c.finishPick();
    expect(c.hand.length).toBe(before + 1);
  });
  it('Patience : première carte du tour, plus d’attaque ensuite', () => {
    const { c, e } = setup(['brin-picpic', 'brin-patience', 'brin-picpic']);
    c.playCard(1, e.uid);
    expect(c.canPlay(c.hand.find((k) => k.uid === 2)!)).toBe(false);
    c.cardsThisTurn = 0;
    c.playCard(2);
    expect(c.player.statuses.visee).toBeGreaterThanOrEqual(10);
    expect(c.canPlay(c.hand.find((k) => k.uid === 3)!)).toBe(false);
  });
});

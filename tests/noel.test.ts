// Skin Munja Noël : Hotte, Cadeaux, sage ou turbulent, Boules de Noël et Étoile, Charbon jouable.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { CARD_DEFS } from '../src/data/cards';
import { Run } from '../src/core/run';
import { skinDef } from '../src/data/skins';

const mk = (hand: string[], relics: string[] = []) => {
  const deck = [...hand, ...Array.from({ length: 10 }, () => 'mun-faux-chage')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'munja', skin: 'noel', deck, enemies: ['rattata'], seed: 'NOEL', relics, hp: 1, maxHp: 1 } as never);
  c.drawPile.push(...c.hand.filter((k) => k.defId !== 'noe-cadeau-surprise').splice(0));
  c.hand = [...c.hand.filter((k) => k.defId === 'noe-cadeau-surprise'), ...hand.map((_k, i) => c.drawPile.splice(c.drawPile.findIndex((k) => k.uid === i + 1), 1)[0])];
  c.player.energy = 9;
  const e = c.enemies[0]; e.hp = e.maxHp = 999; e.types = ['normal'];
  c.drainEvents();
  return c;
};

it('un Cadeau en main à chaque tour (deux au premier avec la Hotte du Père Noël)', () => {
  const c = mk([], ['hotte-pere-noel']);
  expect(c.hand.filter((k) => k.defId === 'noe-cadeau-surprise').length).toBe(2);
  c.endPlayerTurn(); c.endEnemyTurn();
  expect(c.hand.filter((k) => k.defId === 'noe-cadeau-surprise').length).toBeGreaterThanOrEqual(1);
});

it('ouvrir des Cadeaux : dégâts, soin de l’ennemi, Charbon ou carte de la Hotte ; Ruban Doré sans mauvaise surprise', () => {
  const seen = new Set<string>();
  for (let s = 0; s < 60; s++) {
    const c = mk(['noe-emballage']);
    c.exhaustPile.push({ uid: 900, defId: 'noe-chute-de-neige', upgraded: false });
    const e = c.enemies[0]; e.hp = 500;
    const gift = c.hand.find((k) => k.defId === 'noe-cadeau-surprise')!;
    (c as unknown as { rng: { next: () => number } }).rng.next = (() => { const v = s / 60; return () => v; })();
    c.play(gift.uid, e.uid);
    if (e.hp < 500) seen.add('degats');
    if (e.hp > 500) seen.add('soin');
    if (c.hand.some((k) => k.defId === 'charbon')) seen.add('charbon');
    if (c.hand.some((k) => k.defId === 'noe-chute-de-neige' && k.upgraded)) seen.add('hotte');
  }
  expect([...seen].sort()).toEqual(['charbon', 'degats', 'hotte', 'soin']);
  const c = mk(['noe-ruban-dore']);
  c.play(c.hand.find((k) => k.defId === 'noe-ruban-dore')!.uid, undefined);
  (c as unknown as { rng: { next: () => number } }).rng.next = () => 0.99;
  const e = c.enemies[0]; e.hp = 500;
  c.play(c.hand.find((k) => k.defId === 'noe-cadeau-surprise')!.uid, e.uid);
  expect(e.hp).toBeLessThan(500);
});

it('le Charbon est injouable, sauf après le talent Feu de Charbon : 3 Brûlure', () => {
  const c = mk(['charbon', 'noe-feu-de-charbon']);
  const e = c.enemies[0];
  expect(c.canPlay(c.hand.find((k) => k.defId === 'charbon')!)).toBe(false);
  c.play(c.hand.find((k) => k.defId === 'noe-feu-de-charbon')!.uid);
  expect(c.canPlay(c.hand.find((k) => k.defId === 'charbon')!)).toBe(true);
  c.play(c.hand.find((k) => k.defId === 'charbon')!.uid, e.uid);
  expect(e.statuses.brulure).toBe(3);
});

it('Boules de Noël : brisée, elle gèle l’attaquant ; à 5, l’Étoile donne +3 Attaque une seule fois', () => {
  const c = mk(['noe-boule-scintillante', 'noe-boule-scintillante', 'noe-guirlande']);
  for (const id of ['noe-boule-scintillante', 'noe-boule-scintillante', 'noe-guirlande']) c.play(c.hand.find((k) => k.defId === id)!.uid, undefined);
  expect(c.player.statuses.mue).toBe(5);
  expect(c.player.statuses.attaque).toBe(3);
  expect(c.starLit).toBe(true);
  const e = c.enemies[0];
  e.intent = { id: 'x', name: 'Charge', weight: 1, intent: 'attaque', pokeType: 'normal', damage: 5 } as never;
  c.endPlayerTurn(); c.enemyAct(e.uid);
  expect(c.player.hp).toBe(1);
  expect(e.statuses.gel ?? 0).toBeGreaterThanOrEqual(1);
});

it('sage ou turbulent : compte des attaques et des techniques', () => {
  const c = mk(['noe-chute-de-neige', 'noe-chute-de-neige', 'noe-chant-de-noel']);
  const e = c.enemies[0];
  c.play(c.hand.find((k) => k.defId === 'noe-chute-de-neige')!.uid, e.uid);
  c.play(c.hand.find((k) => k.defId === 'noe-chute-de-neige')!.uid, e.uid);
  expect(c.naughty).toBe(2);
  c.play(c.hand.find((k) => k.defId === 'noe-chant-de-noel')!.uid, undefined);
  expect(c.nice).toBe(2);
});

it('la run : Munja Noël Glace/Spectre, garde 1 PV, Hotte du Père Noël et deck du skin ; 28 cartes de skin hors signature', () => {
  const r = new Run('NO', 'munja');
  r.applySkin('noel', skinDef('munja', 'noel'));
  expect(r.maxHp).toBe(1);
  expect(r.relics[0]).toBe('hotte-pere-noel');
  expect(r.form.types).toEqual(['glace', 'spectre']);
  const cards = Object.values(CARD_DEFS).filter((d) => d.skin === 'noel' && !d.special);
  expect(cards.length).toBe(28);
  expect(r.deck.map((k) => k.defId)).toContain('noe-faux-chage');
  expect(r.deck.map((k) => k.defId)).toContain('noe-depit-mere-noel');
});

it('Faux-Chage de Noël ne compte pas ; les cartes à Mue s’épuisent ; Liste : 2 points au choix ; Atelier : Cadeaux gratuits', () => {
  const c = mk(['noe-faux-chage', 'noe-guirlande', 'noe-liste-pere-noel', 'noe-atelier-des-lutins', 'noe-cadeau']);
  const id = (d: string) => c.hand.find((k) => k.defId === d)!.uid;
  const e = c.enemies[0];
  c.play(id('noe-faux-chage'), e.uid);
  expect(c.naughty).toBe(0);
  c.play(id('noe-guirlande'));
  expect(c.exhaustPile.some((k) => k.defId === 'noe-guirlande')).toBe(true);
  c.play(id('noe-liste-pere-noel'));
  expect(c.pendingChoice?.ids).toEqual(['noe-liste-sage', 'noe-liste-turbulent']);
  const before = c.naughty;
  c.chooseCard('noe-liste-turbulent');
  expect(c.naughty).toBe(before + 2);
  expect(c.costOf(c.hand.find((k) => k.defId === 'noe-cadeau')!)).toBe(1);
  c.play(id('noe-atelier-des-lutins'));
  expect(c.costOf(c.hand.find((k) => k.defId === 'noe-cadeau')!)).toBe(0);
});

it('Dépit de Mère Noël : Protection si sage, dégâts si turbulent', () => {
  for (const naughty of [false, true]) {
    const c = mk(['noe-depit-mere-noel']);
    const e = c.enemies[0];
    e.intent = { kind: 'attaque', damage: 7 } as never;
    const dmg = c.previewIntentDamage(e)!;
    if (naughty) c.naughty = 5;
    const hp = e.hp;
    c.play(c.hand.find((k) => k.defId === 'noe-depit-mere-noel')!.uid, e.uid);
    if (naughty) expect(hp - e.hp).toBe(dmg); else expect(c.player.block).toBe(dmg);
  }
});

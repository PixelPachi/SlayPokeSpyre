// M. Mime : murs, Brisé, Technicien, Gants Blancs.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';

const mk = (ids: string[], relics: string[] = []) => {
  const deck = ids.map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'mime', deck, enemies: ['kicklee'], seed: 'MIME', relics, hp: 200, maxHp: 200 } as never);
  c.player.energy = 9;
  const take = (id: string) => { const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id && !c.discardPile.includes(x))!; if (!c.hand.includes(k)) c.hand.push(k); return k; };
  return { c, take };
};

it('deck de départ valide', () => {
  expect(CHARACTERS.mime.starterDeck).toHaveLength(10);
});

it('Technicien : +3 aux valeurs des cartes à 0 PA', () => {
  const { c, take } = mk(['mime-bouclier', 'mime-bluff', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri']);
  const b = take('mime-bouclier');
  expect(c.def(b).effects[0]).toMatchObject({ kind: 'protection', amount: 6 });
  c.play(b.uid);
  expect(c.player.block).toBe(6);
  const e = c.enemies[0];
  c.play(take('mime-bluff').uid, e.uid);
  expect(e.statuses.peur).toBe(4);
});

it('cartes jouables seulement sous un mur', () => {
  const { c, take } = mk(['mime-choc-psy', 'mime-protection', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri']);
  const k = take('mime-choc-psy');
  expect(c.canPlay(k)).toBe(false);
  c.play(take('mime-protection').uid);
  expect(c.canPlay(k)).toBe(true);
});

it('Brisé : brise le mur le plus usé, effet selon le mur', () => {
  const { c, take } = mk(['mime-brise-mur', 'mime-brise-mur', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri']);
  const e = c.enemies[0]; e.hp = e.maxHp = 500;
  c.player.statuses['mur-protection'] = 2; c.player.statuses['mur-lumiere'] = 4;
  let hp = e.hp; c.play(take('mime-brise-mur').uid, e.uid);
  expect(c.player.statuses['mur-protection'] ?? 0).toBe(0);
  expect(c.player.statuses['mur-lumiere']).toBe(4);
  const withBreak = hp - e.hp;
  const hand = c.hand.length;
  hp = e.hp; c.play(take('mime-brise-mur').uid, e.uid);
  expect(c.player.statuses['mur-lumiere'] ?? 0).toBe(0);
  expect(withBreak).toBeGreaterThan(hp - e.hp); // Protection brisée : +8 dégâts
  expect(c.hand.length).toBeGreaterThanOrEqual(hand - 1 + 2 - 1); // Mur Lumière brisé : pioche 2
});

it('Gants Blancs : +2 dégâts par coup sous Mur Protection, +2 Protection des Techniques sous Mur Lumière', () => {
  const a = mk(['mime-torgnoles', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri'], ['gants-blancs']);
  const e = a.c.enemies[0]; e.hp = e.maxHp = 500;
  let hp = e.hp; a.c.play(a.take('mime-torgnoles').uid, e.uid); const plain = hp - e.hp;
  a.c.player.statuses['mur-protection'] = 3;
  hp = e.hp; const t2 = a.c.discardPile.find((x) => x.defId === 'mime-torgnoles')!; a.c.discardPile.splice(a.c.discardPile.indexOf(t2), 1); a.c.hand.push(t2);
  a.c.play(t2.uid, e.uid);
  expect((hp - e.hp) - plain).toBeGreaterThanOrEqual(4);
  const b = mk(['abri', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri'], ['gants-blancs']);
  b.c.player.statuses['mur-lumiere'] = 3;
  b.c.play(b.c.hand[0].uid);
  expect(b.c.player.block).toBe(7);
});

it('objets de M. Mime : Poudre Claire, Herbe Mental, Room Service', () => {
  const { c, take } = mk(['mime-protection', 'mime-bouclier', 'mime-bouclier', 'mime-brise-mur', 'abri', 'abri', 'abri', 'abri'], ['poudre-claire', 'herbe-mental', 'room-service']);
  c.play(take('mime-protection').uid);
  expect(c.player.block).toBe(4);
  const pa = c.player.energy;
  c.play(take('mime-bouclier').uid);
  expect(c.player.energy).toBe(pa + 1); // coûte 0 et rend 1 PA
  c.play(take('mime-bouclier').uid);
  expect(c.player.energy).toBe(pa + 1); // une seule fois par tour
  const e = c.enemies[0]; e.hp = e.maxHp = 500;
  const hp = e.hp;
  c.play(take('mime-brise-mur').uid, e.uid);
  expect(hp - e.hp).toBeGreaterThan(15); // 7 + 8 (Protection brisée) + 6 (Room Service)
});

it('Orbe Adrénaline : la première carte à 1 PA du tour est gratuite', () => {
  const { c } = mk(['abri', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri'], ['orbe-adrenaline']);
  c.player.energy = 3;
  c.play(c.hand[0].uid);
  expect(c.player.energy).toBe(3);
  c.play(c.hand[0].uid);
  expect(c.player.energy).toBe(2);
});

it('nouveaux objets de gardien : Ralentiqueue, Encens Plein', () => {
  const a = new Combat({ character: 'mime', deck: Array.from({ length: 8 }, (_, i) => ({ uid: i + 1, defId: 'abri', upgraded: false })), enemies: ['kicklee'], seed: 'RQ', relics: ['ralentiqueue'] } as never);
  expect(a.player.maxEnergy).toBe(4);
  expect(a.player.energy).toBe(1);
  const b = mk(Array.from({ length: 10 }, () => 'mime-bouclier'), ['encens-plein']);
  b.c.hand.push(...b.c.drawPile.splice(0));
  for (let i = 0; i < 7; i++) if (b.c.hand[0]) b.c.play(b.c.hand[0].uid);
  expect(b.c.hand.length).toBe(5);
  expect(b.c.hand.length).toBeGreaterThan(0);
  expect(b.c.canPlay(b.c.hand[0])).toBe(false);
});

it('Primordial : jamais 3 types, M. Mime devient Fée/Dragon ; cartes primordiales proposées seulement avec le skin', async () => {
  const { primordialTypes } = await import('../src/data/skins');
  expect(primordialTypes(['psy', 'fee'])).toEqual(['fee', 'dragon']);
  expect(primordialTypes(['combat', 'acier'])).toEqual(['dragon', 'combat']);
  expect(primordialTypes(['feu'])).toEqual(['feu', 'dragon']);
  const { Run } = await import('../src/core/run');
  const a = new Run('PRIM', 'riolu'); a.applySkin('primordial');
  const b = new Run('PRIM', 'riolu');
  const seen = (r: InstanceType<typeof Run>) => { const s = new Set<string>(); for (let i = 0; i < 200; i++) for (const id of r.cardChoices('combat')) s.add(id); return [...s]; };
  expect(seen(a).some((id) => id.startsWith('prim-'))).toBe(true);
  expect(seen(b).some((id) => id.startsWith('prim-'))).toBe(false);
});

it('Cristal Adamant et Cœur du Temps', () => {
  const { c, take } = mk(['prim-cristal-adamant', 'prim-draco-rage', 'prim-coeur-du-temps', 'abri', 'abri', 'abri', 'abri', 'abri']);
  const e = c.enemies[0]; e.hp = e.maxHp = 500;
  c.play(take('prim-cristal-adamant').uid);
  expect(c.previewCardDamage(take('prim-draco-rage'), e.uid)).toBeGreaterThanOrEqual(10);
  c.play(take('prim-coeur-du-temps').uid);
  expect(c.player.powers['coeur-du-temps']).toBe(2);
});

it('nouvelles cartes : Brisé total, effet selon le mur, dégâts par tour de mur, Vitrail', () => {
  const { c, take } = mk(['mime-protection', 'mime-mur-lumiere', 'mime-poussee-murale', 'mime-bris-glace', 'mime-vitrail', 'mime-effet-rebond', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri']);
  const e = c.enemies[0];
  c.play(take('mime-protection').uid);
  c.play(take('mime-mur-lumiere').uid);
  const hand = c.hand.length;
  c.play(take('mime-effet-rebond').uid); // Protection 8 + pioche 2
  expect(c.player.block).toBe(8);
  expect(c.hand.length).toBe(hand + 1); // la carte part, 2 arrivent
  let hp = e.hp;
  c.play(take('mime-poussee-murale').uid, e.uid); // 2 × (5 + 5) = 20
  expect(hp - e.hp).toBeGreaterThanOrEqual(20);
  c.play(take('mime-vitrail').uid);
  hp = e.hp;
  c.play(take('mime-bris-glace').uid, e.uid); // deux murs brisés : 2 × (10 + 4 Vitrail)
  expect(hp - e.hp).toBeGreaterThanOrEqual(28);
  expect(c.player.statuses['mur-protection']).toBeUndefined();
  expect(c.player.statuses['mur-lumiere']).toBeUndefined();
});

// Skin Ningale de Munja : PV normaux, Mues = Attaque (−1 par perte de PV), Turbo (Vitesse → carte à 1 PA gratuite + pioche).
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { skinDef } from '../src/data/skins';
import { cardDef, CARD_DEFS } from '../src/data/cards';

const mk = (hand: string[], opts: { dex?: number } = {}) => {
  const deck = [...hand, ...Array.from({ length: 10 }, () => 'nin-garde-terreuse')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'munja', skin: 'ningale', form: { dex: opts.dex ?? 292, name: 'Ningale', types: ['insecte', 'sol'] }, deck, enemies: ['rattata'], seed: 'NIN', relics: [], hp: 62, maxHp: 62 } as never);
  c.drawPile.push(...c.hand.splice(0));
  c.hand = hand.map((_k, i) => c.drawPile.splice(c.drawPile.findIndex((k) => k.uid === i + 1), 1)[0]);
  c.player.energy = 9;
  const e = c.enemies[0]; e.hp = e.maxHp = 999; e.types = ['normal'];
  c.drainEvents();
  return c;
};

it('la run : 62 PV, forme Ningale, deck du skin, puis Ninjask à l’acte 2', () => {
  const r = new Run('N1', 'munja');
  r.applySkin('ningale', skinDef('munja', 'ningale'));
  expect(r.maxHp).toBe(62);
  expect(r.hp).toBe(62);
  r.hp = 30;
  expect(r.hp).toBe(30);
  expect(r.form.name).toBe('Ningale');
  expect(r.form.types).toEqual(['insecte', 'sol']);
  expect(r.deck.filter((k) => k.defId === 'nin-combo-griffe').length).toBe(4);
  r.nextAct();
  expect(r.form.name).toBe('Ninjask');
  expect(r.form.dex).toBe(291);
  const plain = new Run('N2', 'munja');
  expect(plain.maxHp).toBe(1);
});

it('pas de Garde Mystik ; les Mues donnent +1 Attaque par coup et ne s’usent qu’en perdant des PV', () => {
  const c = mk(['nin-combo-griffe']);
  c.player.statuses.mue = 2;
  const e = c.enemies[0];
  c.play(c.hand[0].uid, e.uid);
  expect(999 - e.hp).toBe(3 * Math.floor((2 + 2) * 1.0)); // Combo-Griffe : (2 + 2 Mues) × 3, pas de bonus de type
  expect(c.player.statuses.mue).toBe(2);
  c.loseHp(c.player, 'player', 5, 'poison');
  expect(c.player.hp).toBe(57);
  expect(c.player.statuses.mue).toBe(1);
});

it('Vitesse : à 4, la prochaine carte à 1 PA est gratuite et pioche une carte', () => {
  const c = mk(['nin-agilite', 'nin-pique-aerien', 'nin-ailes-bourdonnantes', 'nin-coud-boue']);
  c.play(c.hand[0].uid, undefined); // Agilité : +2 Vitesse, épuisée : +1 Vitesse
  expect(c.player.statuses.vitesse).toBe(3);
  const e = c.enemies[0];
  c.play(c.hand.find((k) => k.defId === 'nin-pique-aerien')!.uid, e.uid); // +1 → 4 : dépensée
  expect(c.player.statuses.vitesse ?? 0).toBe(0);
  expect(c.ninjaFree).toBe(1);
  const energy = c.player.energy, size = c.hand.length;
  c.play(c.hand.find((k) => k.defId === 'nin-coud-boue')!.uid, e.uid);
  expect(c.player.energy).toBe(energy);
  expect(c.hand.length).toBe(size); // −1 jouée, +1 piochée
  expect(c.ninjaFree).toBe(0);
});

it('Turbo passif : Ningale gagne 1 Vitesse tous les 2 tours, Ninjask à chaque tour', () => {
  const c = mk([]);
  const nextTurn = () => { c.endPlayerTurn(); c.endEnemyTurn(); };
  nextTurn(); expect(c.player.statuses.vitesse ?? 0).toBe(1); // tour 2
  nextTurn(); expect(c.player.statuses.vitesse ?? 0).toBe(1); // tour 3
  const n = mk([], { dex: 291 });
  expect(n.player.statuses.vitesse ?? 0).toBe(1); // dès le tour 1
  n.endPlayerTurn(); n.endEnemyTurn();
  expect(n.player.statuses.vitesse ?? 0).toBe(2);
});

it('Éclosion Ninjask : les Mues comptent double ce tour ; Bourdon dépense la Vitesse', () => {
  const c = mk(['nin-eclosion-ninjask', 'nin-serres-d-acier', 'nin-vrombissement']);
  c.player.statuses.mue = 3;
  const e = c.enemies[0];
  c.play(c.hand[0].uid, undefined);
  expect(c.player.mueAttaque).toBe(2);
  c.play(c.hand.find((k) => k.defId === 'nin-serres-d-acier')!.uid, e.uid); // 5 + 3×2 = 11 (gratuite grâce au Turbo)
  expect(999 - e.hp).toBe(11);
  c.player.statuses.vitesse = 3;
  const hp = e.hp;
  c.play(c.hand.find((k) => k.defId === 'nin-vrombissement')!.uid, e.uid); // 8 + 15 + 4 Mues ×2
  expect(hp - e.hp).toBeGreaterThanOrEqual(37); // (8 + 15 + 4 Mues × 2), bonus de type Insecte
  expect(c.player.statuses.vitesse ?? 0).toBe(0);
});

it('25 cartes de skin, toutes liées à Ningale', () => {
  const cards = Object.values(CARD_DEFS).filter((d) => d.skin === 'ningale' && !d.special);
  expect(cards.length).toBe(25);
  for (const d of cards) expect(cardDef(d.id).character).toBe('munja');
});

it('Mue de Ningale : objet de départ du skin (1 Mue au début du combat), puis trouvable par tous une fois le skin débloqué', async () => {
  const r = new Run('N3', 'munja');
  r.applySkin('ningale', skinDef('munja', 'ningale'));
  expect(r.relics[0]).toBe('mue-de-ningale');
  expect(r.relics).not.toContain('photo-ningale');
  const c = new Combat({ character: 'riolu', deck: Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'pisto-poing', upgraded: false })), enemies: ['rattata'], seed: 'MN', relics: ['mue-de-ningale'], hp: 80, maxHp: 80 } as never);
  expect(c.player.statuses.mue).toBe(1);
  const { RELICS } = await import('../src/data/relics');
  expect(RELICS.find((x) => x.id === 'mue-de-ningale')?.shared).toBe(true);
});

it('Double Éclosion : signature du skin (Célébi), 4 Vitesse, 2 Mues, 3 dégâts par Mue à tous', async () => {
  const { SKIN_SIGNATURE_CARDS } = await import('../src/data/events-celebi');
  expect(SKIN_SIGNATURE_CARDS.ningale).toBe('nin-double-eclosion');
  const c = mk(['nin-double-eclosion']);
  const e = c.enemies[0];
  c.play(c.hand[0].uid, e.uid);
  expect(c.player.statuses.mue).toBe(2);
  expect(c.ninjaFree).toBe(1);
  expect(e.hp).toBeLessThan(999);
});

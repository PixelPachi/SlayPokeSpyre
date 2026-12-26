import { describe, it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { cardDef } from '../src/data/cards';
import { tagFx, tagId, WEAVE_FX } from '../src/data/tissage';
import { copyId } from '../src/data/copies';

describe('Quelorior Tagueur de Rue', () => {
  it('Gribouille Taggué : toutes les couleurs, la toile taguée rejoint le deck, Gribouille s’épuise', () => {
    const deck = [{ uid: 1, defId: 'quel-gribouille-tag', upgraded: false }];
    const c = new Combat({ character: 'quelorior', deck, enemies: ['rattata'], seed: 'TAG', relics: [], hp: 70, maxHp: 70 } as never);
    const e = c.enemies[0];
    c.play(1, e.uid);
    expect(c.pendingTag!.options.length).toBeGreaterThan(20);
    expect(c.exhaustPile.some((k) => k.defId === 'quel-gribouille-tag')).toBe(true);
    const fx = c.pendingTag!.options[0];
    c.chooseTag(fx);
    expect(c.pendingTag).toBeNull();
    expect(c.copiedCards).toHaveLength(1); // pas d'exemplaire sans tag
    const id = c.copiedCards.at(-1)!;
    expect(id.startsWith(`tag:${fx}:`)).toBe(true);
    const d = cardDef(id);
    expect(d.tag).toBe(fx);
    expect(d.effects.length).toBeGreaterThan(1);
  });
  it('une toile taguée ajoute l’effet de tissage à la capacité copiée', () => {
    const inner = copyId('rattata', 'charge');
    const base = cardDef(inner);
    const t = cardDef(tagId('venin', inner));
    expect(t.effects).toEqual([...base.effects, tagFx('venin', false)]);
    expect(t.name).toBe(base.name);
  });
});

describe('Bombe de Peinture Blanche', () => {
  it('les couleurs se cumulent : effets ajoutés et liste des tags', () => {
    const inner = copyId('rattata', 'charge');
    const id = tagId('braise', tagId('venin', inner));
    const d = cardDef(id);
    expect(d.tags).toEqual(['venin', 'braise']);
    expect(d.effects).toEqual([...cardDef(inner).effects, tagFx('venin', false), tagFx('braise', false)]);
  });
});

describe('Vente de charité (Pension du Tagueur)', async () => {
  const { Run } = await import('../src/core/run');
  const { allRelics } = await import('../src/data/relics');
  it('toile classique : objet peu commun ; toile signature : objet rare', () => {
    const r = new Run('CHARITE', 'quelorior');
    const rar = (id?: string) => allRelics().find((x) => x.id === id)?.rarity;
    expect(rar(r.charityRelic(false))).toBe('peu-commun');
    expect(rar(r.charityRelic(true))).toBe('rare');
  });
});

describe('Gribouille Taggué amélioré', () => {
  it('innée, conservée, épuisée, sans enchantement', () => {
    const d = cardDef('quel-gribouille-tag', true);
    expect(d.keywords).toEqual(expect.arrayContaining(['innee', 'conservee', 'epuisee']));
    expect(d.effects).toEqual([{ kind: 'gribouille', enchant: false, tag: true }]);
  });
});

describe('Tags affaiblis', () => {
  it('dégâts −40 %, statuts et stats −1', () => {
    expect(tagFx('lame', false)).toEqual({ kind: 'degats', amount: 5 });
    expect(tagFx('venin', false)).toMatchObject({ status: 'poison', stacks: 3 });
    expect(tagFx('force', false)).toMatchObject({ status: 'attaque', stacks: 1 });
    expect(tagFx('breche', false)).toMatchObject({ status: 'defense', stacks: -1 });
    expect(WEAVE_FX.lame.make(false)).toEqual({ kind: 'degats', amount: 9 }); // le tissage, lui, ne change pas
  });
});

describe('Lunatique du Tagueur', () => {
  it('les toiles copiées frappent pareil, avec ou sans skin (plus de +25 %)', () => {
    const id = copyId('rattata', 'charge');
    const hit = (skin?: string) => {
      const c = new Combat({ character: 'quelorior', deck: [{ uid: 1, defId: id, upgraded: false }], enemies: ['rattata'], seed: 'LUN', relics: [], hp: 70, maxHp: 70, skin } as never);
      const e = c.enemies[0]; e.hp = e.maxHp = 500;
      c.play(1, e.uid);
      return 500 - e.hp;
    };
    expect(hit('tag')).toBe(hit());
  });
});

describe('Fresque Murale (Célébi, Tagueur de Rue)', () => {
  it('ajoute une couleur à une carte de la main, gardée pour la run', () => {
    const deck = [{ uid: 1, defId: 'quel-fresque-murale', upgraded: false }, { uid: 2, defId: copyId('rattata', 'charge'), upgraded: false }];
    const c = new Combat({ character: 'quelorior', deck, enemies: ['rattata'], seed: 'FRE', relics: [], hp: 70, maxHp: 70 } as never);
    c.player.energy = 3;
    expect(c.play(1)).toBeTruthy();
    expect(c.pickOptions().map((k) => k.uid)).toEqual([2]);
    c.pickCard(2);
    expect(c.pendingTag?.uid).toBe(2);
    c.chooseTag('lame');
    expect(c.hand.find((k) => k.uid === 2)!.defId.startsWith('tag:lame:')).toBe(true);
    expect(c.enchantedCards).toEqual([{ uid: 2, defId: c.hand.find((k) => k.uid === 2)!.defId }]);
    expect(c.exhaustPile.some((k) => k.uid === 1)).toBe(true);
  });
});

describe('Bombe de Peinture Blanche, objet de départ du skin', () => {
  it('bloque les PA à 3 et compte comme objet de départ', async () => {
    const { Run } = await import('../src/core/run');
    const { skinDef } = await import('../src/data/skins');
    const r = new Run('BOMBE', 'quelorior');
    r.applySkin('tag', skinDef('quelorior', 'tag'));
    expect(r.startRelic).toBe('bombe-blanche');
    expect(r.relics).toContain('bombe-blanche');
    expect(r.relics).not.toContain('pinceau');
    const c = new Combat({ character: 'quelorior', deck: r.deck, enemies: ['rattata'], seed: 'B', relics: ['bombe-blanche'], hp: 70, maxHp: 70 } as never);
    c.changeEnergy(5, 'test');
    expect(c.player.energy).toBeLessThanOrEqual(3);
  });
});

describe('Tags : soin et Protection réduits', () => {
  it('−40 %', () => {
    expect(tagFx('bouclier', false)).toEqual({ kind: 'protection', amount: 5 });
    expect(tagFx('soin', false)).toEqual({ kind: 'soin', amount: 3 });
  });
});

describe('Tags Cyan et Kaki', () => {
  it('Cyan pioche 1 (Fil), Kaki recycle une carte de la défausse', () => {
    expect(tagFx('savoir', false)).toEqual({ kind: 'pioche', amount: 1 });
    expect(tagFx('fil', false)).toEqual({ kind: 'recupere-defausse', count: 1 });
    const id = tagId('fil', copyId('rattata', 'charge'));
    const deck = [{ uid: 1, defId: id, upgraded: false }, { uid: 2, defId: 'charge', upgraded: false }];
    const c = new Combat({ character: 'quelorior', deck, enemies: ['rattata'], seed: 'KAK', relics: [], hp: 70, maxHp: 70 } as never);
    c.enemies[0].hp = c.enemies[0].maxHp = 500;
    const ch = c.hand.find((k) => k.uid === 2)!;
    c.player.energy = 3;
    c.play(ch.uid, c.enemies[0].uid);
    c.play(1, c.enemies[0].uid);
    expect(c.pickOptions().map((k) => k.uid)).toContain(2);
    c.pickCard(2);
    expect(c.hand.some((k) => k.uid === 2)).toBe(true);
    expect(tagFx('fil', true)).toEqual({ kind: 'recupere-defausse', count: 1, free: true });
  });
});

it('Gribouille Taggué enchanté garde son cadre de briques', async () => {
  const { renderCard } = await import('../src/ui/card');
  const { cardDef, enchantId } = await import('../src/data/cards');
  expect(renderCard(cardDef(enchantId('garde', 'quel-gribouille-tag')))).toContain('frame-quel-tag');
}, 120000);

it('Recyclage (tag Kaki) : la carte ne peut pas se reprendre elle-même', () => {
  const id = 'tag:fil:copie:rattata:charge';
  const deck = [{ uid: 1, defId: id, upgraded: false }, { uid: 2, defId: copyId('rattata', 'charge'), upgraded: false }, ...Array.from({ length: 6 }, (_, i) => ({ uid: i + 3, defId: copyId('rattata', 'charge'), upgraded: false }))];
  const c = new Combat({ character: 'quelorior', skin: 'tag', deck, enemies: ['rattata'], seed: 'RCY', relics: [], hp: 70, maxHp: 70 } as never);
  const all = [...c.hand, ...c.drawPile];
  c.hand = [all.find((k) => k.uid === 1)!]; c.discardPile = [all.find((k) => k.uid === 2)!]; c.drawPile = all.filter((k) => k.uid > 2);
  c.player.energy = 5; c.enemies[0].hp = c.enemies[0].maxHp = 300;
  c.play(1, c.enemies[0].uid);
  const opts = c.pickOptions().map((k) => k.uid);
  expect(opts).toContain(2);
  expect(opts).not.toContain(1);
});

// Zorua : Imposteur, Tricherie, Tourmente, déguisement.
import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';

const mk = (hand: string[], extra: Record<string, unknown> = {}) => {
  const deck = [...hand, ...Array.from({ length: 10 }, () => 'zor-tourmente')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'zorua', deck, enemies: ['rattata'], seed: 'ZO', relics: [], ...extra } as never);
  const all = [...c.hand, ...c.drawPile];
  c.hand = hand.map((_, i) => all.find((k) => k.uid === i + 1)!);
  c.drawPile = all.filter((k) => k.uid > hand.length);
  c.player.energy = 5;
  c.drainEvents();
  return c;
};

describe('Zorua', () => {
  it('Possessif (Imposteur) devient la carte choisie, gratuitement, sans toucher au deck de la run', () => {
    const c = mk(['zor-possessif', 'zor-tricherie']);
    const runCard = c.hand[0];
    const k = c.hand[0];
    expect(c.play(k.uid)).toBe(true);
    expect(c.player.energy).toBe(5);
    expect(c.pendingPick?.imposteur).toBe(k.uid);
    expect(c.pickOptions().map((x) => x.defId)).toEqual(['zor-tricherie']);
    c.pickCard(c.hand[1].uid);
    expect(c.hand.map((x) => x.defId)).toEqual(['zor-tricherie', 'zor-tricherie']);
    expect(runCard.defId).toBe('zor-possessif');
  });

  it('Masque Illusion : le premier Imposteur du combat donne une copie de plus', () => {
    const c = mk(['zor-possessif', 'zor-possessif', 'zor-tourmente'], { relics: ['masque-illusion'] });
    c.play(c.hand[0].uid); c.pickCard(c.hand[2].uid);
    expect(c.hand.filter((x) => x.defId === 'zor-tourmente').length).toBe(3);
    c.play(c.hand[1].uid); c.pickCard(c.hand[2].uid);
    expect(c.hand.filter((x) => x.defId === 'zor-tourmente').length).toBe(4);
  });

  it('Possessif seul en main (ou avec d’autres Imposteurs) ne se joue pas', () => {
    const c = mk(['zor-possessif', 'zor-possessif']);
    expect(c.canPlay(c.hand[0])).toBe(false);
  });

  it('Tricherie utilise l’Attaque de la cible ; Tourmente réduit ses dégâts de 25 %', () => {
    const c = mk(['zor-tricherie', 'zor-tourmente']);
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 100; e.types = ['eau']; e.statuses = { attaque: 3 };
    c.player.statuses.attaque = -2;
    c.play(c.hand[0].uid, e.uid);
    expect(e.hp).toBe(100 - Math.floor(7 * 1.25)); // 4 + 3 (Attaque de la cible), bonus Ténèbres
    c.play(c.hand[0].uid, e.uid);
    expect(e.statuses.tourmente).toBe(1);
    c.endPlayerTurn();
    e.statuses.attaque = 0;
    e.intent = { id: 'x', name: 'Coup', weight: 1, intent: 'attaque', damage: 20 } as never;
    const before = c.player.hp + c.player.block;
    c.enemyAct(e.uid);
    expect(before - (c.player.hp + c.player.block)).toBe(15);
  });

  it('Déguisement : type et apparence de l’ennemi, une capacité imitée chaque tour qui disparaît', () => {
    const c = mk(['zor-tricherie']);
    const e = c.aliveEnemies()[0];
    expect(c.disguiseAs(e.uid)).toBe(true);
    expect(c.player.types).toEqual(['normal']);
    expect(c.player.dex).toBe(e.dex);
    const copy = c.hand.find((x) => x.defId.startsWith('copie:rattata:'));
    expect(copy).toBeTruthy();
    c.endPlayerTurn();
    expect([...c.discardPile, ...c.drawPile, ...c.exhaustPile].some((x) => x.uid === copy!.uid)).toBe(false);
    const r = new Run('ZR', 'zorua');
    r.disguise = { enemyId: 'rattata', dex: 19, types: ['normal'] };
    expect(r.form.types).toEqual(['normal']);
    r.nextAct();
    expect(r.form.types).toEqual(['tenebres']);
  });
});

describe('Zorua : déguisements hors combat et Zorua sauvage', () => {
  it('déguisé en Pijako : Babil et Chant Canon arrivent en main ; Chant Canon grandit', () => {
    const c = mk(['zor-tricherie'], { disguise: 'pijako', disguiseCards: ['zor-chant-canon'] });
    c.giveDisguiseCard();
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.types = ['eau']; e.statuses = {};
    const k1 = c.hand.find((x) => x.defId === 'zor-chant-canon')!;
    c.play(k1.uid, e.uid);
    c.giveDisguiseCard();
    const k2 = c.hand.find((x) => x.defId === 'zor-chant-canon')!;
    const hp = e.hp;
    c.play(k2.uid, e.uid);
    expect(hp - e.hp).toBe(6); // 3 + 3 (déjà joué une fois), sans bonus de type (Zorua est Ténèbres)
  });

  it('un Zorua sauvage se cache sous l’apparence d’un ennemi et se révèle au premier coup', () => {
    const c = mk(['zor-tricherie'], { zoruaChance: 1 });
    const e = c.aliveEnemies()[0];
    expect(e.zorua).toBe(true);
    expect(e.name).toBe('Rattata');
    e.hp = e.maxHp = 100;
    c.play(c.hand[0].uid, e.uid);
    expect(e.zorua).toBe(false);
    expect(e.name).toBe('Zorua');
    expect(e.dex).toBe(570);
    expect(e.types).toEqual(['tenebres']);
    expect(c.metZorua).toBe(true);
  });

  it('Zorua se débloque en affrontant un Zorua sauvage', async () => {
    const { playableCharacters } = await import('../src/core/save');
    expect(playableCharacters({} as never)).not.toContain('zorua');
    expect(playableCharacters({ characters: ['zorua'] } as never)).toContain('zorua');
  });
});

describe('Zorua : nouvelles cartes', () => {
  it('Imitation donne une copie améliorée ; Multi-Masques met une copie de plus dans la pioche ; Copie Conforme', () => {
    const c = mk(['zor-imitation', 'zor-multi-masques', 'zor-tricherie', 'zor-copie-conforme']);
    c.play(c.hand[0].uid); c.pickCard(c.hand[2].uid);
    expect(c.hand[0].defId).toBe('zor-tricherie');
    expect(c.hand[0].upgraded).toBe(true);
    const draw = c.drawPile.length;
    c.play(c.hand[1].uid); c.pickCard(c.hand[2].uid);
    expect(c.drawPile.length).toBe(draw + 1);
    c.play(c.hand.find((k) => k.defId === 'zor-copie-conforme')!.uid);
    expect(c.hand.filter((k) => k.defId === 'zor-tricherie').length).toBe(4);
  });

  it('Illusion Parfaite : +1 PA et la copie est gratuite', () => {
    const c = mk(['zor-illusion-parfaite', 'zor-possessif', 'zor-vibrobscur']);
    c.play(c.hand[0].uid);
    const pa = c.player.energy;
    c.play(c.hand[0].uid); c.pickCard(c.hand[1].uid);
    expect(c.player.energy).toBe(pa + 1);
    expect(c.costOf(c.hand[0])).toBe(0);
  });

  it('Fourberie : Machination, Larcin Sournois, Retour de Bâton, Tricherie Totale', () => {
    const c = mk(['zor-machination', 'zor-larcin-sournois', 'zor-retour-de-baton', 'zor-tricherie-totale']);
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 300; e.types = ['eau']; e.statuses = { attaque: 5, defense: 2 };
    c.player.energy = 10;
    c.play(c.hand[0].uid, e.uid); // +2, puis l'écart (5 - 2 = 3)
    expect(c.player.statuses.attaque).toBe(5);
    c.play(c.hand[0].uid, e.uid);
    expect(c.player.statuses.attaque).toBe(10);
    expect(e.statuses.attaque).toBeUndefined();
    e.intent = { id: 'x', name: 'Coup', weight: 1, intent: 'attaque', damage: 6, hits: 2 } as never;
    const hp = e.hp;
    c.play(c.hand[0].uid, e.uid);
    expect(hp - e.hp).toBe(12);
  });

  it('Poursuite double sous Tourmente ; Coup Fourbe contre une attaque ; Leurre ; Cauchemar Illusoire', () => {
    const c = mk(['zor-poursuite', 'zor-coup-fourbe', 'zor-leurre']);
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 300; e.types = ['eau']; e.statuses = { tourmente: 1 };
    e.intent = { id: 'x', name: 'Coup', weight: 1, intent: 'attaque', damage: 10 } as never;
    c.play(c.hand[0].uid, e.uid);
    expect(300 - e.hp).toBe(Math.floor(14 * 1.25));
    const hp = e.hp;
    c.play(c.hand[0].uid, e.uid);
    expect(hp - e.hp).toBe(Math.floor(14 * 1.25));
    c.play(c.hand[0].uid, e.uid);
    expect(e.statuses.leurre).toBe(1);
    c.endPlayerTurn();
    const php = c.player.hp, ehp = e.hp;
    c.enemyAct(e.uid);
    expect(c.player.hp).toBe(php);
    expect(e.hp).toBeLessThan(ehp);
  });

  it('Masque de Rechange : le talent sert deux fois par acte', () => {
    const r = new Run('ZM', 'zorua');
    expect(r.canDisguise).toBe(true);
    r.useDisguise();
    expect(r.canDisguise).toBe(false);
    r.relics.push('masque-rechange');
    expect(r.canDisguise).toBe(true);
    r.useDisguise();
    expect(r.canDisguise).toBe(false);
    r.nextAct();
    expect(r.canDisguise).toBe(true);
  });
});

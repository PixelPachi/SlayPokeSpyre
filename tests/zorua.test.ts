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
    expect(c.play(k.uid)).toBe(false); // ne se joue pas : on la glisse sur une carte
    expect(c.imitateCard(k.uid, c.hand[1].uid)).toBe(true);
    expect(c.player.energy).toBe(5);
    expect(c.hand.map((x) => x.defId)).toEqual(['zor-tricherie', 'zor-tricherie']);
    expect(runCard.defId).toBe('zor-possessif');
  });

  it('Masque Illusion : le premier Imposteur du combat donne une copie de plus', () => {
    const c = mk(['zor-possessif', 'zor-possessif', 'zor-tourmente'], { relics: ['masque-illusion'] });
    c.imitateCard(c.hand[0].uid, c.hand[2].uid);
    expect(c.hand.filter((x) => x.defId === 'zor-tourmente').length).toBe(3);
    c.imitateCard(c.hand[1].uid, c.hand[2].uid);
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

  it('Tricherie : une Attaque négative de la cible compte pour 0 (4 dégâts)', () => {
    const c = mk(['zor-tricherie']);
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 100; e.types = ['eau']; e.statuses = { attaque: -3 };
    c.play(c.hand[0].uid, e.uid);
    expect(e.hp).toBe(100 - Math.floor(4 * 1.25));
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
    c.imitateCard(c.hand[0].uid, c.hand[2].uid);
    expect(c.hand[0].defId).toBe('zor-tricherie');
    expect(c.hand[0].upgraded).toBe(true);
    const draw = c.drawPile.length;
    c.imitateCard(c.hand[1].uid, c.hand[2].uid);
    expect(c.drawPile.length).toBe(draw + 1);
    c.play(c.hand.find((k) => k.defId === 'zor-copie-conforme')!.uid);
    expect(c.hand.filter((k) => k.defId === 'zor-tricherie').length).toBe(4);
  });

  it('Illusion Parfaite : +1 PA et la copie est gratuite', () => {
    const c = mk(['zor-illusion-parfaite', 'zor-possessif', 'zor-vibrobscur']);
    c.play(c.hand[0].uid);
    const pa = c.player.energy;
    c.imitateCard(c.hand[0].uid, c.hand[1].uid);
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

describe('Zorua : grande vague', () => {
  it('92 cartes de récompense, toutes débloquables, 31 au niveau 1', async () => {
    const { rewardPool } = await import('../src/data/cards');
    const { UNLOCKS } = await import('../src/data/unlocks');
    const pool = rewardPool('zorua').filter((c) => !c.skin && !/-(ch|nn|br)-/.test(c.id));
    const ids = Object.values(UNLOCKS.zorua!).flat();
    expect(pool.length).toBe(92);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of pool) expect(ids, c.id).toContain(c.id);
    expect(UNLOCKS.zorua![1].length).toBe(31);
  });

  it('déguisé, les attaques Ténèbres de Zorua prennent le type du déguisement', () => {
    const c = mk(['zor-tricherie', 'zor-griffe']);
    expect(c.def(c.hand[0]).pokeType).toBe('tenebres');
    c.disguiseAs(c.aliveEnemies()[0].uid); // Rattata : Normal
    expect(c.def(c.hand[0]).pokeType).toBe('normal');
  });

  it('carte améliorée : Imposteur (glissée sur une carte) ou jouée normalement', () => {
    const c = mk(['zor-tricherie', 'zor-tourmente']);
    c.hand[0] = { ...c.hand[0], upgraded: true };
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 100;
    expect(c.def(c.hand[0]).keywords).toContain('imposteur');
    c.play(c.hand[0].uid, e.uid); // jouée normalement
    expect(e.hp).toBeLessThan(100);
    expect(c.player.energy).toBe(4);
  });

  it('Maître de l’Illusion : les copies gagnent l’enchantement Écho', () => {
    const c = mk(['zor-maitre-illusion', 'zor-possessif', 'zor-griffe']);
    c.play(c.hand[0].uid);
    c.imitateCard(c.hand[0].uid, c.hand[1].uid);
    expect(c.hand[0].defId).toBe('ench:echo:zor-griffe');
  });

  it('Kaléidoscope, Double Jeu, Supercherie, Nuit Noire, Illusion Ultime', () => {
    const c = mk(['zor-kaleidoscope', 'zor-double-jeu', 'zor-supercherie', 'zor-nuit-noire', 'zor-illusion-ultime']);
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 500; e.types = ['eau']; e.statuses = {};
    c.player.energy = 10;
    c.play(c.hand[0].uid);
    let hp = e.hp;
    c.play(c.hand[0].uid, e.uid); // toute la main compte comme copies : 9
    expect(hp - e.hp).toBe(Math.floor(9 * 1.25));
    e.statuses.tourmente = 2;
    hp = e.hp;
    c.play(c.hand[0].uid, e.uid); // 10 × 3
    expect(hp - e.hp).toBe(Math.floor(30 * 1.25));
    expect(c.costOf(c.hand[1])).toBe(0); // Illusion Ultime : un ennemi a Tourmente
    c.play(c.hand[0].uid);
    expect(e.statuses.ratage).toBe(1);
  });
});

describe('Capsule Mémoire et événements de zone', () => {
  it('Capsule Mémoire : la carte enfermée est jouée gratuitement au premier tour', () => {
    const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'zor-tourmente', upgraded: false }));
    const c = new Combat({ character: 'zorua', deck, enemies: ['onix'], seed: 'CAP', relics: ['capsule-memoire'], capsule: { defId: 'zor-machouille', upgraded: false } } as never);
    const e = c.enemies[0];
    expect(c.hand.some((k) => k.defId === 'zor-machouille')).toBe(true); // montrée en main d'abord
    expect(c.playCapsule()).toBeTruthy();
    expect(e.hp).toBeLessThan(e.maxHp);
    expect(c.player.energy).toBe(3);
    expect([...c.hand, ...c.drawPile, ...c.discardPile].some((k) => k.defId === 'zor-machouille')).toBe(false);
  });

  it('chaque zone des actes 1 à 3 a son événement, qui n’apparaît pas ailleurs', async () => {
    const { ZONE_EVENTS } = await import('../src/data/events-zones');
    const { ZONES } = await import('../src/data/zones');
    const zones = ZONES.filter((z) => z.act <= 3).map((z) => z.id);
    // une par zone (le Bosquet Tagué en a deux : le cristal Téra et l'atelier des Tag-Tag)
    for (const z of zones) expect(ZONE_EVENTS.filter((e) => e.zone === z).length, z).toBe(z === 'bosquet-tague' ? 2 : 1);
    const r = new Run('ZE', 'riolu');
    const pick = (e: { zone?: string }) => !e.zone || e.zone === r.zone.id;
    expect(ZONE_EVENTS.filter(pick).length).toBe(r.zone.id === 'bosquet-tague' ? 2 : 1);
  });
});

describe('Imposteur sur Imposteur', () => {
  it('une carte Imposteur peut copier une autre carte Imposteur', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = [{ uid: 1, defId: 'zor-possessif', upgraded: false }, { uid: 2, defId: 'zor-possessif', upgraded: false }];
    const c = new Combat({ character: 'zorua', deck, enemies: ['onix'], seed: 'IMP', relics: [] } as never);
    const [a, b] = c.hand;
    expect(c.imitateCard(a.uid, b.uid)).toBe(true);
    const copy = c.hand.find((k) => k.uid !== b.uid)!;
    expect(copy.defId).toBe('leurre:zor-possessif');
    expect(c.def(copy).keywords ?? []).not.toContain('imposteur');
    expect(c.imitateCard(copy.uid, b.uid)).toBe(false); // la copie ne peut plus se transformer
  });

  it('améliorations Imposteur : statut infligé et boost de stat à la transformation', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = [{ uid: 1, defId: 'zor-imitation', upgraded: true }, { uid: 2, defId: 'zor-contrefacon', upgraded: true }, { uid: 3, defId: 'zor-tricherie', upgraded: false }, { uid: 4, defId: 'zor-tricherie', upgraded: false }];
    const c = new Combat({ character: 'zorua', deck, enemies: ['onix'], seed: 'IMP2', relics: [] } as never);
    const tri = c.hand.find((k) => k.defId === 'zor-tricherie')!;
    c.imitateCard(c.hand.find((k) => k.defId === 'zor-imitation')!.uid, tri.uid);
    expect(c.aliveEnemies()[0].statuses.tourmente ?? 0).toBeGreaterThanOrEqual(1);
    c.imitateCard(c.hand.find((k) => k.defId === 'zor-contrefacon')!.uid, tri.uid);
    expect(c.player.statuses.attaque).toBe(1);
    expect(c.def(c.hand.find((k) => k.defId === 'zor-contrefacon') ?? tri).keywords ?? []).not.toContain('innee');
  });
});

describe('Tricherie : minimum caché', () => {
  it('fait toujours au moins 5 dégâts, même contre un type qui résiste', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = [{ uid: 1, defId: 'zor-tricherie', upgraded: false }, ...Array.from({ length: 9 }, (_, i) => ({ uid: i + 2, defId: 'zor-tourmente', upgraded: false }))];
    const c = new Combat({ character: 'zorua', deck, enemies: ['rattata'], seed: 'MIN', relics: [] } as never);
    const all = [...c.hand, ...c.drawPile]; c.hand = [all.find((k) => k.uid === 1)!]; c.player.energy = 3;
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 100; e.types = ['combat']; e.statuses = { attaque: -3 }; e.block = 0;
    c.play(1, e.uid);
    expect(100 - e.hp).toBe(5);
  });
});

describe('Zorua d’Hisui : Rancœur', () => {
  const mkH = async (hand: string[]) => {
    const { Combat } = await import('../src/core/combat');
    const deck = [...hand, ...Array.from({ length: 10 }, () => 'zor-voile-spectral')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'zorua', deck, enemies: ['rattata', 'rattata'], seed: 'ZH', relics: [], skin: 'zhisui' } as never);
    const all = [...c.hand, ...c.drawPile];
    c.hand = hand.map((_, i) => all.find((k) => k.uid === i + 1)!);
    c.drawPile = all.filter((k) => k.uid > hand.length);
    c.player.energy = 5;
    return c;
  };
  it('un effet Imposteur donne 2 Rancœur à tous les ennemis', async () => {
    const c = await mkH(['zor-masque-kitsune', 'zor-griffe-rancuniere']);
    c.imitateCard(c.hand[0].uid, c.hand[1].uid);
    for (const e of c.aliveEnemies()) expect(e.statuses.rancoeur ?? 0).toBeGreaterThanOrEqual(2);
  });
  it('la Rancœur exécute à la fin du tour ennemi si elle dépasse les PV', async () => {
    const c = await mkH(['zor-griffe-rancuniere']);
    const [a, b] = c.aliveEnemies();
    a.hp = 5; a.statuses.rancoeur = 6;
    b.hp = 10; b.statuses.rancoeur = 10;
    c.endPlayerTurn();
    for (const e of c.aliveEnemies()) e.intent = { id: 't', name: 'T', weight: 1, intent: 'defense', block: 1 };
    for (const e of c.aliveEnemies()) c.enemyAct(e.uid);
    c.endEnemyTurn();
    expect(a.hp).toBe(0);
    expect(b.hp).toBeGreaterThan(0);
  });
});

describe('Masque Kitsune (Zorua d’Hisui)', () => {
  const mk = async (enemies: string[], extra: object = {}) => {
    const { Combat } = await import('../src/core/combat');
    const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'zor-voile-spectral', upgraded: false }));
    return new Combat({ character: 'zorua', deck, enemies, seed: 'KIT', relics: ['masque-kitsune'], skin: 'zhisui', hp: 500, maxHp: 500, ...extra } as never);
  };
  it('une exécution par la Rancœur donne une capacité de l’ennemi à 0 PA', async () => {
    const c = await mk(['rattata', 'rattata']);
    const n = c.hand.length;
    const [a] = c.aliveEnemies();
    a.hp = 3; a.statuses.rancoeur = 5;
    const { checkGrudge } = await import('../src/core/combat/cards');
    checkGrudge(c as never);
    expect(a.hp).toBe(0);
    const got = c.hand.slice(n);
    expect(got.length).toBe(1);
    expect(got[0].defId.startsWith('copie:rattata:')).toBe(true);
    expect(c.costOf(got[0])).toBe(0);
  });
  it('un gardien à 50 Rancœur cède sa capacité signature à 0 PA', async () => {
    const c = await mk(['kecleon'], { boss: true });
    const [k] = c.aliveEnemies();
    k.hp = 9999; k.maxHp = 9999;
    const n = c.hand.length;
    c.addStatus(k, k.uid, 'rancoeur', 49);
    expect(c.hand.length).toBe(n);
    c.addStatus(k, k.uid, 'rancoeur', 1);
    expect(c.hand.length).toBe(n + 1);
    const card = c.hand[n];
    expect(['copie:kecleon:facture-salee', 'copie:kecleon:couleur-cameleon']).toContain(card.defId);
    expect(c.costOf(card)).toBe(0);
    c.addStatus(k, k.uid, 'rancoeur', 10);
    expect(c.hand.length).toBe(n + 1);
  });
});

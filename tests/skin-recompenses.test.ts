import { describe, expect, it } from 'vitest';
import { Run } from '../src/core/run';
import { allCards, cardDef } from '../src/data/cards';
import { skinDef, SKINS } from '../src/data/skins';
import type { CharacterId } from '../src/core/model';

describe('récompenses des skins', () => {
  it('chaque skin qui a des cartes les propose en récompense', () => {
    for (const [ch, list] of Object.entries(SKINS) as [CharacterId, { id: string }[]][]) {
      for (const sk of list) {
        const own = allCards().filter((c) => c.skin === sk.id && (c.character === ch || c.character === 'normal') && c.rarity !== 'depart' && !c.special);
        if (!own.length || ch === 'porygon') continue; // Porygon ne gagne que des Bad Eggs
        const r = new Run(`SK-${ch}-${sk.id}`, ch);
        r.applySkin(sk.id, skinDef(ch, sk.id));
        let seen = 0;
        for (let i = 0; i < 30; i++) seen += r.cardChoices('combat').filter((id) => cardDef(id).skin === sk.id).length;
        expect(seen, `${ch}/${sk.id}`).toBeGreaterThan(8);
      }
    }
  });
});

describe('Mew Onirique', () => {
  it('Rêve : copie doublée, Somnolence, sommeil puis réveil avec +2 PA', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = ['mew-songe-prophetique', 'mew-ecras-face', 'mew-ecras-face', 'mew-ecras-face', 'mew-ecras-face', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'mew', deck, enemies: ['onix'], seed: 'ONI', relics: [], skin: 'onirique', hp: 200, maxHp: 200 } as never);
    c.player.energy = 20;
    const take = (id: string) => { const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id)!; if (!c.hand.includes(k)) { c.drawPile = c.drawPile.filter((x) => x !== k); c.hand.push(k); } return k; };
    c.play(take('mew-songe-prophetique').uid);
    const dreams = c.hand.filter((k) => c.dreamUids.has(k.uid));
    expect(dreams.length).toBe(2);
    const dd = c.def(dreams[0]);
    expect(dd.name).toContain('Rêve');
    for (const k of dreams) c.play(k.uid, c.enemies[0].uid);
    expect(c.player.statuses.somnolence).toBe(2);
    c.player.statuses.somnolence = 4;
    c.resolve({ kind: 'reve', count: 1 }, c.def(c.hand[0]), undefined);
    const d2 = c.hand.find((k) => c.dreamUids.has(k.uid))!;
    c.play(d2.uid, c.enemies[0].uid);
    expect(c.dreamSleepPending).toBe(true);
    c.endPlayerTurn(); c.endEnemyTurn();
    expect((c.player.statuses.sommeil ?? 0) > 0).toBe(true);
    c.endPlayerTurn(); c.endEnemyTurn();
    expect(c.player.energy).toBeGreaterThanOrEqual(5);
  });
});

describe('Riolu Cramoisi : Orbe Rouge', () => {
  it('la Brûlure devient du Magma et la cible subit 25 % de dégâts en plus', async () => {
    const { Combat, computeDamage } = await import('../src/core/combat');
    const deck = ['rio-etincelle-ardente', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'riolu', deck, enemies: ['onix'], seed: 'MAG', relics: ['orbe-rouge'], skin: 'magma' } as never);
    c.player.energy = 9;
    const k = [...c.hand, ...c.drawPile].find((x) => x.defId === 'rio-etincelle-ardente')!; if (!c.hand.includes(k)) c.hand.push(k);
    const e = c.enemies[0];
    const before = computeDamage(20, c.player, e, 'normal').amount;
    c.play(k.uid, e.uid);
    expect(e.statuses.magma).toBe(2);
    expect(e.statuses.brulure ?? 0).toBe(0);
    expect(computeDamage(20, c.player, e, 'normal').amount).toBeGreaterThan(before);
  });
});

describe('Caninos Lanterne : Maudit et Âmes', () => {
  it('un ennemi Maudit perd des PV à chaque carte piochée pendant le tour', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = ['can-malefice-des-ames', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'caninos', deck, enemies: ['onix'], seed: 'MAU', relics: [] } as never);
    c.player.energy = 9;
    const k = [...c.hand, ...c.drawPile].find((x) => x.defId === 'can-malefice-des-ames')!; if (!c.hand.includes(k)) c.hand.push(k);
    const e = c.enemies[0]; e.block = 0; const hp = e.hp;
    c.play(k.uid, e.uid);
    expect(e.statuses.maudit).toBe(3);
    expect(e.hp).toBeLessThan(hp); // la pioche de la carte a déclenché Maudit
  });
});

describe('Vipélierre Tisserand : cartes enchantées en main', () => {
  it('Voile Étoilé donne plus de Protection par carte enchantée en main', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = ['vip-voile-etoile', 'ench:force:vip-dard-de-soie', 'ench:garde:vip-dard-de-soie', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'vipelierre', deck, enemies: ['onix'], seed: 'TIS', relics: [], skin: 'tisserand' } as never);
    c.player.energy = 9;
    expect(c.enchantedInHand()).toBe(2);
    const k = c.hand.find((x) => x.defId === 'vip-voile-etoile')!;
    const b = c.player.block;
    c.play(k.uid, undefined);
    expect(c.player.block - b).toBe(8);
  });
});

describe('Dégâts en trop', () => {
  it('les coups restants ne passent pas sur un autre ennemi quand la cible tombe K.O.', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = ['rio-calin-repete', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'riolu', deck, enemies: ['onix', 'onix'], seed: 'OVR', relics: [] } as never);
    c.player.energy = 9;
    const k = [...c.hand, ...c.drawPile].find((x) => x.defId === 'rio-calin-repete')!; if (!c.hand.includes(k)) c.hand.push(k);
    const [a, b] = c.enemies; a.hp = 1; a.block = 0; const hpB = b.hp;
    c.play(k.uid, a.uid);
    expect(a.hp).toBeLessThanOrEqual(0);
    expect(b.hp).toBe(hpB);
  });
});

describe('Événement Farfuret receleur', () => {
  it('vend une carte signature au hasard pour 200 ₽', async () => {
    const { Run } = await import('../src/core/run');
    const { EVENTS } = await import('../src/data/events');
    const { cardDef } = await import('../src/data/cards');
    const ev = EVENTS.find((e) => e.id === 'farfuret-voleur')!;
    const r = new Run('FARF', 'riolu'); r.money = 250; const n = r.deck.length;
    expect(ev.choices[0].available!(r)).toBe(true);
    ev.choices[0].apply(r);
    expect(r.money).toBe(50);
    expect(r.deck.length).toBe(n + 1);
    expect(cardDef(r.deck[r.deck.length - 1].defId).rarity).not.toBe('commune');
    r.money = 100; expect(ev.choices[0].available!(r)).toBe(false);
  });
});

describe('Caninos d’Hisui : contrecoup évité', () => {
  it('Tête de Roc annule le contrecoup, le compte et nourrit Ardeur Rocheuse et Tête Dure', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = ['can-charge-rocheuse', 'can-ardeur-rocheuse', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'caninos', deck, enemies: ['onix'], seed: 'HIS', relics: [], skin: 'hisui' } as never);
    c.player.energy = 9; c.player.powers['tete-dure'] = 3;
    const hp = c.player.hp; const e = c.enemies[0]; e.hp = e.maxHp = 999;
    const k = c.hand.find((x) => x.defId === 'can-charge-rocheuse')!;
    c.play(k.uid, e.uid);
    expect(c.player.hp).toBe(hp);
    expect(c.recoilAvoided).toBe(1);
    expect(c.player.block).toBe(3);
  });
});

describe('M. Mime de Galar : murs de glace', () => {
  it('une attaque subie sous un mur gèle l’attaquant, un mur brisé donne une Stalactite, sans Technicien', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = ['mime-mur-de-givre', 'mime-pluie-de-stalactites', 'mime-eclats-givres', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'mime', deck, enemies: ['rattata'], seed: 'GAL', relics: [], skin: 'galar' } as never);
    c.player.energy = 9; c.player.hp = c.player.maxHp = 999;
    const e = c.enemies[0]; e.hp = e.maxHp = 999;
    c.play(c.hand.find((x) => x.defId === 'mime-mur-de-givre')!.uid, undefined);
    expect(c.player.statuses['mur-protection']).toBeGreaterThan(0);
    // la Stalactite (0 PA) ne profite pas de Technicien
    expect(c.def(c.hand.find((x) => x.defId === 'mime-eclats-givres')!).effects).toEqual([{ kind: 'degats', amount: 5 }, { kind: 'statut', status: 'gel', stacks: 1, on: 'cible' }]);
    c.play(c.hand.find((x) => x.defId === 'mime-pluie-de-stalactites')!.uid, undefined);
    expect(c.player.statuses['mur-protection'] ?? 0).toBe(0);
    expect(c.hand.some((x) => x.defId === 'mime-stalactite')).toBe(true);
    c.play(c.hand.find((x) => x.defId === 'mime-mur-de-givre')?.uid ?? -1, undefined);
  });
});

describe('M. Mime de Galar : Gel à l’attaque', () => {
  it('l’ennemi qui attaque à travers un mur de glace prend 1 Gel', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = Array.from({ length: 6 }, (_, i) => ({ uid: i + 1, defId: 'abri', upgraded: false }));
    const c = new Combat({ character: 'mime', deck, enemies: ['rattata'], seed: 'GEL', relics: [], skin: 'galar' } as never);
    c.player.hp = c.player.maxHp = 999;
    const e = c.enemies[0]; e.hp = e.maxHp = 999;
    let froze = false;
    for (let t = 0; t < 6 && !froze; t++) {
      c.player.statuses['mur-protection'] = 5;
      const attacks = e.intent.damage !== undefined;
      const g = e.statuses.gel ?? 0;
      c.endPlayerTurn(); if ((c.phase as string) === 'ennemi') c.enemyAct(e.uid); if ((c.phase as string) === 'ennemi') c.endEnemyTurn();
      const ev = c.drainEvents() as { name?: string }[];
      if (attacks) { expect(ev.some((x) => x.name === 'Le mur de glace gèle l’attaquant !'), String(g)).toBe(true); froze = true; }
    }
    expect(froze).toBe(true);
  });
});

describe('Roc Ancestral (talent full art de Caninos d’Hisui)', () => {
  it('le contrecoup de la carte s’ajoute aux dégâts', async () => {
    const { Combat } = await import('../src/core/combat');
    const { cardDef } = await import('../src/data/cards');
    expect(cardDef('can-roc-ancestral', true).keywords).toContain('innee');
    const deck = ['can-charge-rocheuse', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'caninos', deck, enemies: ['onix'], seed: 'ROC', relics: [], skin: 'hisui' } as never);
    c.player.energy = 9; c.player.powers['roc-ancestral'] = 1; c.player.statuses = {};
    const e = c.enemies[0]; e.hp = e.maxHp = 999; e.block = 0; e.statuses = {}; e.types = ['normal'];
    c.play(c.hand.find((x) => x.defId === 'can-charge-rocheuse')!.uid, e.uid);
    const { computeDamage } = await import('../src/core/combat');
    expect(999 - e.hp).toBe(computeDamage(8, c.player, e, 'roche').amount); // 6 dégâts + 2 de contrecoup
  });
});


describe('MissingNo. : cartes glitchées', () => {
  it('une carte glitchée change de coût, de valeurs et de statuts à chaque pioche', async () => {
    const { Combat } = await import('../src/core/combat');
    const { cardDef } = await import('../src/data/cards');
    expect(cardDef('glitch:vip-dard-chimique').keywords).toContain('glitchee');
    const deck = [{ uid: 1, defId: 'glitch:vip-dard-chimique', upgraded: false }];
    const c = new Combat({ character: 'vipelierre', deck, enemies: ['onix'], seed: 'GLI', relics: [] } as never);
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      const k = c.hand[0] ?? c.drawPile[0] ?? c.discardPile[0];
      c.hand = []; c.drawPile = [k]; c.discardPile = [];
      c.drawCards(1);
      const d = c.def(c.hand[0]);
      expect(d.cost).toBeGreaterThanOrEqual(0); expect(d.cost).toBeLessThanOrEqual(3);
      seen.add(JSON.stringify([d.cost, d.effects]));
    }
    expect(seen.size).toBeGreaterThan(3);
  });
});

describe('Arme de la Destinée', () => {
  it('grandit à chaque Pokémon mis K.O. et le garde pour la run', async () => {
    const { Combat } = await import('../src/core/combat');
    const { cardDef } = await import('../src/data/cards');
    const d0 = cardDef('destinee:0:lame:venin'), d3 = cardDef('destinee:3:lame:venin');
    expect((d3.effects[0] as { amount: number }).amount - (d0.effects[0] as { amount: number }).amount).toBe(6);
    const deck = [{ uid: 7, defId: 'nom:Excalibur:destinee:0:lame:venin', upgraded: false }, ...Array.from({ length: 4 }, (_, i) => ({ uid: i + 1, defId: 'abri', upgraded: false }))];
    const c = new Combat({ character: 'riolu', deck, enemies: ['rattata', 'rattata'], seed: 'DES', relics: [] } as never);
    c.player.energy = 9;
    const k = [...c.hand, ...c.drawPile].find((x) => x.uid === 7)!; if (!c.hand.includes(k)) c.hand.push(k);
    const e = c.enemies[0]; e.hp = 1; e.block = 0;
    c.play(7, e.uid);
    expect(k.defId).toBe('nom:Excalibur:destinee:1:lame:venin');
    expect(c.enchantedCards.at(-1)).toEqual({ uid: 7, defId: 'nom:Excalibur:destinee:1:lame:venin' });
  });
});

describe('Kangourex Mère Dragon', () => {
  it('Draby à l’acte 1, Drattak à l’acte 3 : Lance-Flammes sur tous les ennemis avec Brûlure', async () => {
    const { Combat } = await import('../src/core/combat');
    const deck = Array.from({ length: 6 }, (_, i) => ({ uid: i + 1, defId: 'abri', upgraded: false }));
    const c1 = new Combat({ character: 'kangourex', deck, enemies: ['onix', 'onix'], seed: 'DR1', relics: [], skin: 'dragon', act: 1 } as never);
    expect(c1.dragonStage()).toBe(1);
    const c3 = new Combat({ character: 'kangourex', deck, enemies: ['rattata', 'rattata'], seed: 'DR3', relics: [], skin: 'dragon', act: 3 } as never);
    expect(c3.dragonStage()).toBe(3);
    for (const e of c3.enemies) { e.hp = e.maxHp = 999; e.block = 0; }
    c3.familiarAttack(1);
    expect(c3.enemies.every((e) => e.hp < 999 && (e.statuses.brulure ?? 0) >= 1)).toBe(true);
  });
});

describe('Œuf de Dragon', () => {
  it('chaque couvée fait commencer le combat au Bébé avec +1 Puissance et +1 Défense', async () => {
    const { Combat } = await import('../src/core/combat');
    const { Run } = await import('../src/core/run');
    const r = new Run('EGG', 'kangourex'); r.skin = 'dragon';
    const deck = Array.from({ length: 6 }, (_, i) => ({ uid: i + 1, defId: 'abri', upgraded: false }));
    const base = new Combat({ character: 'kangourex', deck, enemies: ['onix'], seed: 'E0', relics: [], skin: 'dragon', act: 1 } as never);
    const c = new Combat({ character: 'kangourex', deck, enemies: ['onix'], seed: 'E0', relics: [], skin: 'dragon', act: 1, dragonEgg: 2 } as never);
    expect(c.player.familiar!.power - base.player.familiar!.power).toBe(2);
    expect(c.eggArmor).toBe(2);
    expect(c.player.familiar!.defense).toBe(2);
    const f = c.player.familiar!; f.block = 0; const hp = f.hp;
    c.hitFamiliar(5, 'normal' as never);
    expect(hp - f.hp).toBe(3);
    expect(r.dragonEgg).toBe(0);
  });
});

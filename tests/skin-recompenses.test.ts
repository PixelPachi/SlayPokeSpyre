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
        if (!own.length) continue;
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

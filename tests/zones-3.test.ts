import { describe, it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';
import { copyDef, copyId } from '../src/data/copies';
import { VIVILLON_PATTERNS } from '../src/data/enemies-zones-3';

const deck = CHARACTERS.riolu.starterDeck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
const fight = (enemies: string[], extra: Record<string, unknown> = {}) =>
  new Combat({ character: 'riolu', deck, enemies, seed: 'Z3', relics: [], hp: 500, maxHp: 500, boss: true, ...extra } as never);
const round = (c: Combat) => { c.endPlayerTurn(); for (const e of c.enemies) c.enemyAct(e.uid); c.endEnemyTurn(); };

describe('Neuvartault, Grotte Taupiqueur, Tour Carillon', () => {
  it('Prismillon change de motif (sprite et type) à chaque tour, et Danse d’Éveil prend son type', () => {
    const c = fight(['prismillon']);
    const p = c.enemies[0];
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      expect(p.altSprite).toMatch(/^666-/);
      const pat = VIVILLON_PATTERNS.find((x) => `666-${x.id}` === p.altSprite)!;
      expect(p.types).toEqual([pat.type]);
      if (p.intent.id === 'danse-eveil') expect(p.intent.pokeType).toBe(pat.type);
      seen.add(p.altSprite!);
      const before = p.altSprite;
      round(c);
      expect(p.altSprite).not.toBe(before);
    }
    expect(seen.size).toBeGreaterThan(4);
  });

  it('Taupiqueur méga-évolue au premier tour (+5 Attaque, +5 Défense, nouveau sprite), puis ne le refait plus', () => {
    const c = fight(['taupiqueur-gardien']);
    const t = c.enemies[0];
    expect(t.intent.id).toBe('mega-evolution');
    const atk = t.statuses.attaque ?? 0, def = t.statuses.defense ?? 0;
    round(c);
    expect(t.name).toBe('Méga-Taupiqueur');
    expect(t.altSprite).toBe('mega-taupiqueur');
    expect(t.statuses.attaque).toBe(atk + 5);
    expect(t.statuses.defense).toBe(def + 5);
    for (let i = 0; i < 10; i++) { expect(t.intent.id).not.toBe('mega-evolution'); round(c); }
  });

  it('Quelorior : Méga-Évolution copiée = Méga-Quelorior ; Danse d’Éveil copiée prend le type de la carte précédente', () => {
    const mega = copyDef(copyId('taupiqueur-gardien', 'mega-evolution'), false)!;
    expect(mega.keywords).toContain('epuisee');
    expect(mega.effects.some((e) => e.kind === 'mega-quelorior')).toBe(true);
    const qdeck = CHARACTERS.quelorior.starterDeck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
    const c = new Combat({ character: 'quelorior', deck: qdeck, enemies: ['rattata'], seed: 'Q', relics: [], hp: 99, maxHp: 99 } as never);
    c.player.energy = 9;
    c.hand = [{ uid: 900, defId: mega.id, upgraded: false }];
    c.play(900);
    expect(c.playerMega).toBe(true);
    expect(c.player.statuses.attaque).toBe(4);
    const danse = copyDef(copyId('prismillon', 'danse-eveil'), false)!;
    const d = danse.effects.find((e) => e.kind === 'degats') as { typeDernier?: boolean; hits?: number };
    expect(d.typeDernier).toBe(true);
    expect(d.hits).toBe(2);
  });

  it('Ho-Oh renaît une seule fois avec 25 % de ses PV', () => {
    const c = fight(['ho-oh']);
    const h = c.enemies[0];
    c.dealDamage(h, h.uid, h.hp + 50, 'normal');
    expect(h.hp).toBe(Math.round(h.maxHp * 0.25));
    expect(h.statuses.attaque).toBe(1);
    c.dealDamage(h, h.uid, h.hp + 50, 'normal');
    expect(h.hp).toBe(0);
  });
});

describe('Tisserand : Trame du Destin', () => {
  it('ajoute +1 (+2 amélioré) aux valeurs des enchantements jusqu’à la fin du combat', async () => {
    const { enchantId, cardDef } = await import('../src/data/cards');
    const vdeck = CHARACTERS.vipelierre.starterDeck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
    const c = new Combat({ character: 'vipelierre', deck: vdeck, enemies: ['rattata'], seed: 'T', relics: [], hp: 99, maxHp: 99 } as never);
    const card = { uid: 900, defId: enchantId('garde', 'vip-fil-astral'), upgraded: false };
    const prot = () => (c.def(card).effects.find((e) => e.kind === 'protection') as { amount: number }).amount;
    expect(prot()).toBe(4);
    c.player.powers['trame-destin'] = 1;
    expect(prot()).toBe(5);
    c.player.powers['trame-destin'] = 2;
    expect(prot()).toBe(6);
    expect(cardDef('vip-trame-du-destin', true).effects[0]).toMatchObject({ amount: 2 });
    expect(cardDef('vip-broderie-astrale', false).keywords).toContain('epuisee');
    expect(cardDef('vip-metier-a-tisser', false).keywords).toContain('epuisee');
  });
});

describe('Événements rares Magirêve et Hoopa', () => {
  it('donnent une carte signature (gardien / dominant améliorée)', async () => {
    const { RARE_EVENTS } = await import('../src/data/events-rares');
    const { Run } = await import('../src/core/run');
    const { cardDef } = await import('../src/data/cards');
    for (let s = 0; s < 20; s++) {
      const r = new Run(`MH${s}`, 'riolu');
      const n = r.deck.length, max = r.maxHp;
      RARE_EVENTS.find((e) => e.id === 'rare-pacte-magireve')!.choices[1].apply(r);
      RARE_EVENTS.find((e) => e.id === 'rare-anneau-hoopa')!.choices[1].apply(r);
      expect(r.deck.length).toBe(n + 2);
      const [a, b] = r.deck.slice(-2);
      expect(cardDef(a.defId).copiedSignature).toBe(true);
      expect(cardDef(b.defId).copiedSignature).toBe(true);
      expect(b.upgraded).toBe(true);
      expect(r.maxHp).toBe(max - 10);
    }
  });
});

describe('Fantôme du gardien, colporteur Kecleon, mur des Zarbi', () => {
  it('fonctionnent', async () => {
    const { EVENTS } = await import('../src/data/events');
    const { Run } = await import('../src/core/run');
    const { cardDef } = await import('../src/data/cards');
    const r = new Run('SIGEV', 'riolu'); r.act = 2; r.bossIds = ['taupiqueur-gardien']; r.money = 400;
    const ghost = EVENTS.find((e) => e.id === 'fantome-gardien')!;
    expect(ghost.when!(r)).toBe(true);
    const f = ghost.build!(r).choices[0].apply(r) as { fight: string; echo: unknown; reward: { card: string; upgraded: boolean } };
    expect(f.fight).toBe('taupiqueur-gardien');
    expect(cardDef(f.reward.card).name).toBe('Méga-Évolution');
    expect(f.reward.upgraded).toBe(true);
    const kec = EVENTS.find((e) => e.id === 'colporteur-kecleon')!.build!(r).choices;
    expect(kec).toHaveLength(4);
    const n = r.deck.length;
    kec[2].apply(r);
    expect(r.money).toBe(150);
    expect(r.deck.length).toBe(n + 1);
    // Mur des Zarbi : 2 + 3 + 4 + 5 PV, puis 3 cartes de dominant
    const hp = r.hp;
    let res = EVENTS.find((e) => e.id === 'zarbi-mur')!.choices[0].apply(r) as { step?: { choices: { apply: (x: typeof r) => unknown }[] }; offer?: string[] };
    for (let i = 0; i < 3; i++) res = res.step!.choices[0].apply(r) as typeof res;
    expect(hp - r.hp).toBe(14);
    expect(res.offer).toHaveLength(3);
    for (const id of res.offer!) expect(cardDef(id).copiedSignature).toBe(true);
  });
  it('l’écho du gardien a 60 % de PV et devient Spectre', () => {
    const a = fight(['ho-oh'], { boss: false });
    const b = fight(['ho-oh'], { boss: false, echo: true });
    expect(b.enemies[0].maxHp).toBe(Math.round(a.enemies[0].maxHp * 0.6));
    expect(b.enemies[0].types).toContain('spectre');
    expect(b.enemies[0].name).toBe('Écho de Ho-Oh');
  });
});

describe('Adaptable chez les autres Pokémon', () => {
  it('déclenche un effet lié à la mécanique du Pokémon', async () => {
    const { triggerAdaptable } = await import('../src/core/combat/evoli');
    const mk = (ch: string) => {
      const d = (CHARACTERS as Record<string, { starterDeck: string[] }>)[ch].starterDeck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
      return new Combat({ character: ch, deck: d, enemies: ['rattata'], seed: 'AD', relics: [], hp: 80, maxHp: 80 } as never);
    };
    const k = mk('kangourex'); const before = k.player.familiar!.maxHp;
    triggerAdaptable(k, k.enemies[0], { fromCard: true });
    expect(k.player.familiar!.maxHp - before).toBe(2);
    const r = mk('riolu'); const aura = r.player.aura;
    triggerAdaptable(r, r.enemies[0], { fromCard: true });
    expect(r.player.aura - aura).toBe(2);
    const c = mk('caninos'); triggerAdaptable(c, c.enemies[0]); expect(c.player.statuses.elan).toBe(2);
    const m = mk('munja'); triggerAdaptable(m, m.enemies[0]); expect(m.player.statuses.mue ?? 0).toBeGreaterThan(0);
  });
});

describe('Mew : Aura et Bébé Mew', () => {
  it('ne gagne pas d’Aura en perdant des PV, seulement par les cartes ; Invocation fait venir le Bébé Mew', () => {
    const d = CHARACTERS.mew.starterDeck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
    const c = new Combat({ character: 'mew', deck: d, enemies: ['rattata'], seed: 'MW', relics: [], hp: 70, maxHp: 70 } as never);
    c.gainAura(5);
    expect(c.player.aura).toBe(0);
    c.gainAura(5, true);
    expect(c.player.aura).toBe(5);
    expect(c.player.familiar).toBeFalsy();
    c.invoke(4);
    expect(c.player.familiar).toMatchObject({ hp: 4, maxHp: 4 });
    c.invoke(2);
    expect(c.player.familiar!.maxHp).toBe(6);
  });
});

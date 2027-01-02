import { boostBerryFx } from '../src/data/berries';
// Crèmy (→ Charmilly) : sucreries posées (orbes), dégustation, Arôme, crèmes et ornement favori.
import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { CREMY_CARDS } from '../src/data/cards-cremy';
import { UNLOCKS } from '../src/data/unlocks';

type Card = { uid: number; defId: string; upgraded: boolean };
const setup = (ids: string[], opts: Record<string, unknown> = {}) => {
  const deck: Card[] = ids.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
  const c = new Combat({ character: 'cremy', deck, enemies: ['rattata'], seed: 'C', relics: [], ...opts } as never);
  c.hand = deck.map((k) => [...c.hand, ...c.drawPile].find((x) => x.uid === k.uid)!);
  c.drawPile = [];
  for (const e of c.enemies) { e.hp = e.maxHp = 300; e.statuses = {}; }
  c.player.energy = 9;
  return { c, e: c.enemies[0] };
};

describe('Crèmy', () => {
  it('Ruban en Sucre (orbe Obscure) : accumule 4 dégâts par fin de tour, dégusté sur l’ennemi le plus faible', () => {
    const { c } = setup(['crem-noeud-ruban', 'crem-degustation'], { enemies: ['rattata', 'rattata'] });
    for (const e of c.enemies) { e.hp = e.maxHp = 300; e.statuses = {}; }
    c.enemies[1].hp = 200;
    c.crem.orbs = []; c.crem.charges = [];
    c.playCard(1);
    expect(c.crem.orbs).toEqual(['ruban']);
    expect(c.crem.charges).toEqual([6]);
    c.endPlayerTurn();
    expect(c.crem.charges).toEqual([10]);
    for (const e of c.aliveEnemies()) if (c.phase === 'ennemi') c.enemyAct(e.uid);
    if (c.phase === 'ennemi') c.endEnemyTurn();
    expect(c.crem.charges[0]).toBe(10);
    const k = { uid: 900, defId: 'crem-degustation', upgraded: false };
    c.hand.push(k); c.player.energy = 5;
    const weak = c.enemies[1].hp;
    c.play(k.uid);
    expect(c.enemies[1].hp).toBe(weak - 20); // dégusté 2 fois : 10 + 10
    expect(c.crem.charges).toEqual([]);
  });

  it('commence avec une Étoile, qui frappe à la fin du tour', () => {
    const { c, e } = setup([]);
    expect(c.crem.orbs).toEqual(['etoile']);
    c.endPlayerTurn();
    expect(e.hp).toBe(297);
  });
  it('poser quand c’est plein déguste la plus ancienne', () => {
    const { c, e } = setup(['crem-poussiere-etoile', 'crem-poussiere-etoile']);
    c.playCard(1); c.playCard(2);
    expect(c.crem.orbs).toHaveLength(3);
    expect(e.hp).toBe(288); // 1 + 4 Étoiles pour 3 places : 2 dégustées (6 dégâts chacune)
  });
  it('Dégustation : 2 fois la première sucrerie', () => {
    const { c, e } = setup(['crem-degustation']);
    c.playCard(1);
    expect(e.hp).toBe(288);
    expect(c.crem.orbs).toHaveLength(0);
  });
  it('Arôme et favori ajoutent à la valeur', () => {
    const { c, e } = setup(['crem-degustation'], { cremyCreme: 'rubis', cremyFav: 'etoile' });
    expect(c.crem.orbs).toEqual(['etoile', 'etoile']);
    c.player.statuses.arome = 2;
    c.playCard(1);
    expect(e.hp).toBe(300 - 2 * (6 + 2 + 1));
  });
  it('Baie, Fraise, Trèfle, Fleur, Cœur', () => {
    const { c, e } = setup([]);
    c.crem.orbs = ['baie', 'fleur', 'coeur'];
    c.endPlayerTurn();
    expect(e.statuses.vampigraine).toBe(2);
    expect(e.statuses.attraction).toBeGreaterThanOrEqual(1);
  });
  it('les crèmes changent le départ', () => {
    expect(setup([], { cremyCreme: 'menthe' }).c.crem.orbs).toEqual(['baie', 'baie']);
    expect(setup([], { cremyCreme: 'salee' }).c.crem.slots).toBe(4);
    expect(setup([], { cremyCreme: 'tricolore' }).c.crem.orbs).toHaveLength(3);
  });
  it('Cuillère en Argent : les baies sont 50 % plus efficaces', () => {
    const fx = boostBerryFx({ heal: 10, draw: 1, self: [{ status: 'attaque', stacks: 2 }, { status: 'confusion', stacks: 1 }], effects: [{ kind: 'degats', amount: 8 } as never] });
    expect(fx.heal).toBe(15); expect(fx.draw).toBe(2);
    expect(fx.self).toEqual([{ status: 'attaque', stacks: 3 }, { status: 'confusion', stacks: 1 }]);
    expect((fx.effects![0] as unknown as { amount: number }).amount).toBe(12);
  });
  it('Crèmy Primordial : Charmilly n’a qu’une forme', () => {
    const r = new Run('s', 'cremy');
    r.skin = 'primordial'; r.chooseCreme('matcha'); r.act = 2;
    expect(r.form.dex).toBe(869);
    expect(r.form.types).toContain('dragon');
  });
  it('l’ornement favori est la sucrerie la plus posée', () => {
    const r = new Run('s', 'cremy');
    r.cremyUses = { baie: 4, etoile: 2, fleur: 5 };
    expect(r.favouriteOrn()).toBe('fleur');
    r.chooseCreme('matcha');
    expect(r.form.name).toBe('Crèmy');
    r.act = 2;
    expect(r.form.name).toBe('Charmilly');
    expect(r.form.dex).toBe(86900 + 20 + 5);
  });
  it('toutes les cartes sont débloquables', () => {
    const unlock = new Set(Object.values(UNLOCKS.cremy ?? {}).flat());
    for (const d of CREMY_CARDS.filter((x) => x.rarity !== 'depart' && !x.special)) expect(unlock.has(d.id), d.id).toBe(true);
  });
  it('Aura Sucrée : +1 Arôme à chaque tour', () => {
    const { c } = setup(['crem-aura-sucree']);
    c.playCard(1);
    c.endPlayerTurn(); for (const x of c.aliveEnemies()) { x.intent = { id: 'x', name: 'Rien', weight: 1 } as never; c.enemyAct(x.uid); } c.endEnemyTurn();
    expect(c.player.statuses.arome).toBe(1);
  });
  it('Gourmandise améliorée : X + 1 fois', () => {
    const { c, e } = setup([]);
    c.hand = [{ uid: 9, defId: 'crem-gourmandise', upgraded: true }]; c.crem.orbs = ['etoile']; c.player.energy = 3;
    c.playCard(9);
    expect(300 - e.hp).toBe(24);
  });
  it('Pièce Montée ne retire que son propre Arôme', () => {
    const { c } = setup(['crem-arome-doux', 'crem-piece-montee']);
    c.playCard(1); c.playCard(2);
    for (let i = 0; i < 7; i++) { c.endPlayerTurn(); for (const x of c.aliveEnemies()) { x.intent = { id: 'x', name: 'Rien', weight: 1 } as never; c.enemyAct(x.uid); } c.endEnemyTurn(); }
    expect(c.player.statuses.arome).toBe(1);
  });
  it('Champion Crèmy : Voile Sucré, Charmilly avec Fraise et une crème au tour 3+', async () => {
    const { championSetup } = await import('../src/core/tournoi');
    const a = championSetup('T', 1, { character: 'cremy' }, []);
    expect(a.creme).toBeUndefined();
    const b = championSetup('T', 4, { character: 'cremy' }, []);
    expect(b.creme).toBeDefined();
    expect(b.form!.dex % 10).toBe(0); // ornement Fraise
    const c = new Combat({ character: 'riolu', deck: [{ uid: 1, defId: 'crem-charge', upgraded: false }], enemies: ['champ-cremy'], seed: 'T', relics: [], champion: b } as never);
    const e = c.enemies[0];
    expect([e.intent, ...(e.extraIntents ?? [])].some((m) => m.id === 'voile-sucre')).toBe(true);
  });
  it('Un autre Pokémon avec une carte de sucrerie : un seul emplacement', () => {
    const deck = [{ uid: 1, defId: 'crem-etoile-sucre', upgraded: false }, { uid: 2, defId: 'crem-etoile-sucre', upgraded: false }];
    const c = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'R', relics: [] } as never);
    expect(c.crem.slots).toBe(1);
    expect(c.crem.orbs).toHaveLength(0);
    const none = new Combat({ character: 'riolu', deck: [{ uid: 1, defId: 'crem-charge', upgraded: false }], enemies: ['rattata'], seed: 'R', relics: [] } as never);
    expect(none.crem.slots).toBe(0);
    c.hand = [...deck]; c.drawPile = []; c.player.energy = 5;
    const e = c.enemies[0]; e.hp = e.maxHp = 300;
    c.playCard(1); c.playCard(2);
    expect(c.crem.orbs).toEqual(['etoile']);
    expect(e.hp).toBe(294); // la première Étoile, poussée dehors, est dégustée
  });
  it('Boss Rush : Crèmy doit choisir sa crème en passant à la section 2', () => {
    const run = new Run('R', 'cremy');
    run.mode = 'rush' as never;
    run.rushStep = 99;
    run.act = 1;
    (run as unknown as { rushNextSection: () => void }).rushNextSection.call(Object.assign(run, { rushStep: 0 }));
    run.act = 1;
    run.cremyUses = { baie: 4 };
    // simule l'arrivée en section 2
    run.act = 1; (run as unknown as { act: number }).act = 1;
    const steps = (run as unknown as { rushStep: number });
    for (let i = 0; i < 40 && run.act < 2; i++) { steps.rushStep = i; run.rushNextSection(); }
    expect(run.act).toBe(2);
    expect(run.cremyChoicePending).toBe(true);
    expect(run.cremyFav).toBe('baie');
  });
});

describe('Crèmy : la Pâte', () => {
  const nextTurn = (c: Combat) => {
    c.endPlayerTurn();
    for (const e of c.aliveEnemies()) if (c.phase === 'ennemi') c.enemyAct(e.uid);
    if (c.phase === 'ennemi') c.endEnemyTurn();
  };
  it('Enfourner donne 2 Pâte ; Croûte Dorée dépense toute la Pâte (3 dégâts par Pâte)', () => {
    const { c, e } = setup(['crem-enfourner', 'crem-croute-doree']);
    c.playCard(1);
    expect(c.crem.pate).toBe(2);
    const hp = e.hp;
    c.playCard(2, e.uid);
    expect(hp - e.hp).toBe(10 + 6);
    expect(c.crem.pate).toBe(0);
  });
  it('Coup de Rouleau frappe plus fort avec de la Pâte, Mie Dorée protège par Pâte sans la dépenser', () => {
    const { c, e } = setup(['crem-coup-de-rouleau', 'crem-pate-feuilletee', 'crem-coup-de-rouleau', 'crem-mie-doree']);
    let hp = e.hp; c.playCard(1, e.uid); expect(hp - e.hp).toBe(7);
    c.playCard(2);
    hp = e.hp; c.playCard(3, e.uid); expect(hp - e.hp).toBe(11);
    c.crem.pate = 3; c.player.block = 0;
    c.playCard(4);
    expect(c.player.block).toBe(4 + 6);
    expect(c.crem.pate).toBe(3);
  });
  it('Minuteur double la Pâte, Grand Four la fait compter double, Tarte Tatin pose 1 sucrerie par 2 Pâte', () => {
    const { c, e } = setup(['crem-minuteur', 'crem-grand-four', 'crem-fournee-royale', 'crem-tarte-tatin']);
    c.crem.pate = 2;
    c.playCard(1); expect(c.crem.pate).toBe(4);
    c.playCard(2);
    const hp = e.hp; c.playCard(3); expect(hp - e.hp).toBe(8 + 3 * 8); // 4 Pâte × 2 (Grand Four) × 3
    c.crem.pate = 5; c.crem.orbs = [];
    c.playCard(4, e.uid);
    expect(c.crem.orbs.length).toBe(3); // Grand Four : 4 Pâte → 8 → 4 sucreries, mais 3 emplacements
    expect(c.crem.pate).toBe(1);
  });
  it('Four à Bois : +1 Pâte par tour ; Chef Pâtissier : +1 Pâte par sucrerie dégustée', () => {
    const { c } = setup(['crem-four-a-bois', 'crem-chef-patissier', 'crem-etoile-sucre', 'crem-degustation', 'crem-charge', 'crem-charge', 'crem-charge', 'crem-charge']);
    c.playCard(1); c.playCard(2); c.playCard(3);
    const before = c.crem.pate;
    c.playCard(4); // Dégustation : la sucrerie est dégustée 2 fois
    expect(c.crem.pate).toBe(before + 2);
    nextTurn(c);
    expect(c.crem.pate).toBe(before + 3);
  });
  it('Pièce Montée est un talent', () => {
    expect(CREMY_CARDS.find((d) => d.id === 'crem-piece-montee')!.category).toBe('talent');
  });
});


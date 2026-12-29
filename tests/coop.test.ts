import { describe, it, expect } from 'vitest';
import { Run } from '../src/core/run';
import { CoopLink } from '../src/coop/link';
import { CoopCombat, coopTiming } from '../src/coop/combat';
import type { Net } from '../src/coop/net';
import type { CharacterId } from '../src/core/model';

coopTiming.scale = 0;
const tick = async (n = 30) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };

/** Deux liaisons reliées en mémoire. */
function pair(): [CoopLink, CoopLink] {
  const links: CoopLink[] = [];
  const net = (i: number) => ({ send: (m: unknown) => { const o = links[1 - i]; queueMicrotask(() => o.receive(JSON.parse(JSON.stringify(m)))); }, close() {} }) as unknown as Net;
  links[0] = new CoopLink(net(0), true);
  links[1] = new CoopLink(net(1), false);
  return links as [CoopLink, CoopLink];
}

/** Un faux écran de combat qui joue le tour comme le vrai (fin du tour, ennemis, nouveau tour). */
function fakeView(combat: () => import('../src/core/combat/engine').Combat) {
  return {
    busy: false, el: undefined,
    render() {}, refresh() {}, destroy() {},
    async endTurn() {
      const c = combat();
      if (this.busy || c.phase !== 'joueur') return;
      this.busy = true;
      c.endPlayerTurn();
      for (const e of c.aliveEnemies()) { if ((c.phase as string) !== 'ennemi') break; c.enemyAct(e.uid); }
      c.endEnemyTurn();
      this.busy = false;
    },
  };
}

async function duel(chars: [CharacterId, CharacterId], enemies: string[], rounds: number, mixed = false, relics: [string[], string[]] = [[], []]) {
  const [l0, l1] = pair();
  const runs = [new Run('COOP-T', chars[0]), new Run('COOP-T', chars[1])];
  runs[0].relics.push(...relics[0]); runs[1].relics.push(...relics[1]);
  const opts = { seed: 'COOP-T-1', enemies, label: 'Test' };
  const co = [new CoopCombat(l0, { 1: runs[1].toJSON() }, 'k'), new CoopCombat(l1, { 0: runs[0].toJSON() }, 'k')];
  const cs = [co[0].build(runs[0], opts), co[1].build(runs[1], opts)];
  const views = [fakeView(() => cs[0]), fakeView(() => cs[1])];
  co[0].attach(views[0] as never); co[1].attach(views[1] as never);
  const snap = (i: number) => {
    const c = cs[i], k = co[i] as unknown as { partnerFighter(): { hp: number } };
    return { phase: c.phase, enemies: c.enemies.map((e) => `${e.hp}/${e.block}`).join(' '), rng: c.rng.snapshot, me: c.player.hp, partner: k.partnerFighter().hp };
  };
  for (let r = 0; r < rounds; r++) {
    // En même temps : les deux joueurs posent leurs cartes en alternance, sans attendre que l'autre ait fini
    if (mixed) {
      for (let n = 0; n < 6; n++) {
        for (const i of [1, 0]) {
          const c = cs[i], k = co[i] as unknown as { myTurn(): boolean };
          if (!k.myTurn() || c.pendingPick || c.pendingChoice) continue;
          const card = c.hand.find((x) => c.canPlay(x));
          if (card) c.play(card.uid, c.aliveEnemies()[0]?.uid);
        }
        await tick(3);
      }
      for (const i of [1, 0]) if (cs[i].pendingPick) cs[i].finishPick();
      await tick(3);
    }
    for (const i of [0, 1]) {
      const k = co[i] as unknown as { myTurn(): boolean };
      if (!k.myTurn()) continue;
      const c = cs[i];
      for (let n = 0; n < 6; n++) {
        const card = c.hand.find((x) => c.canPlay(x));
        if (!card || c.phase !== 'joueur' || c.pendingPick || c.pendingChoice) break;
        c.play(card.uid, c.aliveEnemies()[0]?.uid);
        await tick(5); // l'invité attend que l'hôte renvoie son coup
      }
      if (c.pendingPick) { c.finishPick(); await tick(5); }
      await views[i].endTurn();
      await tick();
    }
    const a = snap(0), b = snap(1);
    expect(b.enemies).toBe(a.enemies);
    expect(b.rng).toBe(a.rng);
    expect(b.partner).toBe(a.me);
    expect(a.partner).toBe(b.me);
    if (a.phase === 'victoire' || a.phase === 'defaite') break;
  }
  return { a: snap(0), b: snap(1) };
}

describe('Multijoueur : cartes de coopération', () => {
  it('Garde Large, Coup d’Main et Second Souffle agissent sur l’allié, pareil sur les deux écrans', async () => {
    const [l0, l1] = pair();
    const runs = [new Run('COOP-C', 'riolu'), new Run('COOP-C', 'caninos')];
    const opts = { seed: 'COOP-C-1', enemies: ['rattatac'], label: 'Test' };
    const co = [new CoopCombat(l0, { 1: runs[1].toJSON() }, 'k'), new CoopCombat(l1, { 0: runs[0].toJSON() }, 'k')];
    const cs = [co[0].build(runs[0], opts), co[1].build(runs[1], opts)];
    const views = [fakeView(() => cs[0]), fakeView(() => cs[1])];
    co[0].attach(views[0] as never); co[1].attach(views[1] as never);
    const pf = (i: number) => (co[i] as unknown as { partnerFighter(): { hp: number; block: number; statuses: Record<string, number> } }).partnerFighter();
    const give = (defId: string) => { const k = { uid: 9000 + cs[0].hand.length, defId, upgraded: false }; cs[0].hand.push(k); cs[0].player.energy = 5; return k.uid; };
    // l'invité reçoit les mêmes cartes en main côté hôte (même état sur les deux écrans)
    const mirror = (uid: number, defId: string) => { const k1 = co[1] as unknown as { ctx: Record<string, unknown>[] }; (k1.ctx[0].hand as unknown[]).push({ uid, defId, upgraded: false }); ((k1.ctx[0].player as { energy: number })).energy = 5; };
    let u = give('n-coop-garde-large'); mirror(u, 'n-coop-garde-large'); cs[0].play(u); await tick();
    expect(pf(0).block).toBe(7);
    expect(cs[1].player.block).toBe(7);
    u = give('n-coop-coup-de-main'); mirror(u, 'n-coop-coup-de-main'); cs[0].play(u); await tick();
    expect(pf(0).statuses.attaque).toBe(2);
    expect(cs[1].player.statuses.attaque).toBe(2);
    // l'allié est K.O. : Second Souffle le relève
    pf(0).hp = 0; cs[1].player.hp = 0;
    (co[0] as unknown as { ko: boolean[] }).ko[1] = true; (co[1] as unknown as { ko: boolean[] }).ko[1] = true;
    u = give('n-coop-releve'); mirror(u, 'n-coop-releve'); cs[0].play(u); await tick();
    expect(pf(0).hp).toBeGreaterThan(0);
    expect(cs[1].player.hp).toBe(pf(0).hp);
  });
});

describe('Multijoueur : combat à deux', () => {
  it('les deux écrans restent identiques tour après tour', async () => {
    const r = await duel(['riolu', 'caninos'], ['rattata', 'zigzaton'], 12);
    expect(['victoire', 'joueur', 'defaite']).toContain(r.a.phase);
  });
  it('fonctionne avec des Pokémon à mécaniques (Crèmy, Zorua, Mew, Zeraora)', async () => {
    await duel(['cremy', 'zorua'], ['rattatac'], 10);
    await duel(['mew', 'zeraora'], ['rattatac', 'zigzaton'], 10);
  });
  it('tous les Pokémon jouables à deux restent synchronisés', async () => {
    const all: CharacterId[] = ['riolu', 'vipelierre', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy', 'porygon'];
    for (let i = 0; i < all.length; i++) await duel([all[i], all[(i + 5) % all.length]], ['rattatac', 'zigzaton'], 8);
  }, 60000);
  it('Carton Rouge fait 5 dégâts (pas plus) et celui du partenaire compte aussi', () => {
    for (const who of [0, 1]) {
      const [l0] = pair();
      const runs = [new Run('COOP-T', 'riolu'), new Run('COOP-T', 'caninos')];
      runs[who].relics.push('carton-rouge');
      const co = new CoopCombat(l0, { 1: runs[1].toJSON() }, 'k');
      const c = co.build(runs[0], { seed: 'S', enemies: ['rattatac'], label: 'T' });
      expect(c.enemies[0].maxHp - c.enemies[0].hp).toBe(5);
    }
  });
  it('en même temps : les coups croisés des deux joueurs restent synchronisés', async () => {
    const all: CharacterId[] = ['riolu', 'caninos', 'mew', 'cremy', 'zorua', 'zeraora', 'duo', 'munja', 'brindibou', 'evoli', 'quelorior', 'mime', 'vipelierre', 'porygon'];
    for (let i = 0; i < all.length; i++) await duel([all[i], all[(i + 3) % all.length]], ['rattatac', 'zigzaton', 'rattata'], 8, true);
  }, 60000);
  it('les ennemis ont plus de PV à deux', () => {
    const [l0] = pair();
    const run = new Run('COOP-T', 'riolu');
    const co = new CoopCombat(l0, { 1: new Run('COOP-T', 'caninos').toJSON() }, 'k');
    const c = co.build(run, { seed: 'S', enemies: ['rattatac'], label: 'T' });
    expect(c.enemies[0].maxHp).toBeGreaterThanOrEqual(Math.round(44 * 1.7));
  });
});

describe('Multijoueur : objets de coopération', () => {
  const setup = (relics: [string[], string[]]) => {
    const [l0, l1] = pair();
    const runs = [new Run('COOP-R', 'riolu'), new Run('COOP-R', 'caninos')];
    runs[0].relics.push(...relics[0]); runs[1].relics.push(...relics[1]);
    const opts = { seed: 'COOP-R-1', enemies: ['rattatac'], label: 'Test' };
    const co = [new CoopCombat(l0, { 1: runs[1].toJSON() }, 'k'), new CoopCombat(l1, { 0: runs[0].toJSON() }, 'k')];
    const cs = [co[0].build(runs[0], opts), co[1].build(runs[1], opts)];
    const views = [fakeView(() => cs[0]), fakeView(() => cs[1])];
    co[0].attach(views[0] as never); co[1].attach(views[1] as never);
    const pf = (i: number) => (co[i] as unknown as { partnerFighter(): { hp: number; block: number } }).partnerFighter();
    return { co, cs, pf, views };
  };
  it('Lettre Cœur : l’allié pioche 1 carte de plus au début du combat', () => {
    const base = setup([[], []]), withIt = setup([['lettre-coeur'], []]);
    expect(withIt.cs[1].hand.length).toBe(base.cs[1].hand.length + 1);
    expect(withIt.cs[0].hand.length).toBe(base.cs[0].hand.length);
  });
  it('Copain Ball : l’allié gagne 4 Protection à la fin de ton tour (sur les deux écrans)', async () => {
    const { cs, pf } = setup([['copain-ball'], []]);
    cs[0].endPlayerTurn(); await tick();
    expect(pf(0).block).toBe(4);
    expect(cs[1].player.block).toBe(4);
  });
  it('Bonbon Cœur : l’allié se relève une fois par combat', async () => {
    const { co, cs } = setup([['bonbon-coeur'], []]);
    const k = co[0] as unknown as { swapTo(i: number): void; ko: boolean[] };
    k.swapTo(1); cs[0].player.hp = 0; cs[0].checkEnd();
    expect(cs[0].player.hp).toBeGreaterThan(0);
    expect(k.ko[1]).toBe(false);
    cs[0].player.hp = 0; cs[0].checkEnd();
    expect(k.ko[1]).toBe(true);
    k.swapTo(0);
  });
  it('Love Ball : +3 dégâts quand l’allié a déjà attaqué ce tour', () => {
    const { co, cs } = setup([['love-ball'], []]);
    const api = (cs[0] as unknown as { coop: { allyAttacksNow(): number } }).coop;
    expect(api.allyAttacksNow()).toBe(0);
    (co[0] as unknown as { ctx: Record<string, unknown>[] }).ctx[1].attacksThisTurn = 1;
    expect(api.allyAttacksNow()).toBe(1);
  });
  it('les objets de coopération ne tombent qu’en multi, et certains après leur succès', () => {
    const solo = new Run('R', 'riolu');
    expect(solo.relicPool()).not.toContain('copain-ball');
    const duo = new Run('R', 'riolu'); duo.coop = true;
    expect(duo.relicPool()).toContain('copain-ball');
    expect(duo.relicPool()).not.toContain('love-ball');
    duo.coopRelics = ['love-ball'];
    expect(duo.relicPool()).toContain('love-ball');
  });
  it('les deux écrans restent identiques avec les objets de coopération', async () => {
    const all = ['copain-ball', 'lettre-coeur', 'love-ball', 'bonbon-coeur'];
    await duel(['riolu', 'caninos'], ['rattatac', 'zigzaton'], 10, true, [all, all]);
    await duel(['cremy', 'zorua'], ['rattatac', 'zigzaton'], 10, false, [all, []]);
  }, 30000);
  it('Vampigraine : seul celui qui l’a posée se soigne, ou les deux s’ils l’ont posée tous les deux', () => {
    const run = (both: boolean) => {
      const { co, cs } = setup([[], []]);
      const k = co[0] as unknown as { swapTo(i: number): void; ctx: { player: { hp: number; maxHp: number } }[] };
      const c = cs[0], e = c.enemies[0];
      e.hp = e.maxHp = 200;
      k.swapTo(0); c.player.hp = 10; c.addStatus(e, e.uid, 'vampigraine', 6);
      k.swapTo(1); c.player.hp = 10; if (both) c.addStatus(e, e.uid, 'vampigraine', 6);
      // l'ennemi agit en visant l'invité : c'est quand même celui qui a posé la graine qui récupère les PV
      c.tickDots(e, e.uid);
      const guest = c.player.hp;
      k.swapTo(0);
      return { host: c.player.hp, guest };
    };
    expect(run(false)).toEqual({ host: 13, guest: 10 });
    const r = run(true);
    expect(r.host).toBeGreaterThan(10);
    expect(r.guest).toBeGreaterThan(10);
  });
});

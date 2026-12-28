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

async function duel(chars: [CharacterId, CharacterId], enemies: string[], rounds: number) {
  const [l0, l1] = pair();
  const runs = [new Run('COOP-T', chars[0]), new Run('COOP-T', chars[1])];
  const opts = { seed: 'COOP-T-1', enemies, label: 'Test' };
  const co = [new CoopCombat(l0, runs[1].toJSON(), 'k'), new CoopCombat(l1, runs[0].toJSON(), 'k')];
  const cs = [co[0].build(runs[0], opts), co[1].build(runs[1], opts)];
  const views = [fakeView(() => cs[0]), fakeView(() => cs[1])];
  co[0].attach(views[0] as never); co[1].attach(views[1] as never);
  const snap = (i: number) => {
    const c = cs[i], k = co[i] as unknown as { partnerFighter(): { hp: number } };
    return { phase: c.phase, enemies: c.enemies.map((e) => `${e.hp}/${e.block}`).join(' '), rng: c.rng.snapshot, me: c.player.hp, partner: k.partnerFighter().hp };
  };
  for (let r = 0; r < rounds; r++) {
    for (const i of [0, 1]) {
      const k = co[i] as unknown as { myTurn(): boolean };
      if (!k.myTurn()) continue;
      const c = cs[i];
      for (let n = 0; n < 6; n++) {
        const card = c.hand.find((x) => c.canPlay(x));
        if (!card || c.phase !== 'joueur' || c.pendingPick || c.pendingChoice) break;
        c.play(card.uid, c.aliveEnemies()[0]?.uid);
      }
      if (c.pendingPick) c.finishPick();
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
  it('les ennemis ont plus de PV à deux', () => {
    const [l0] = pair();
    const run = new Run('COOP-T', 'riolu');
    const co = new CoopCombat(l0, new Run('COOP-T', 'caninos').toJSON(), 'k');
    const c = co.build(run, { seed: 'S', enemies: ['rattatac'], label: 'T' });
    expect(c.enemies[0].maxHp).toBeGreaterThanOrEqual(Math.round(44 * 1.7));
  });
});

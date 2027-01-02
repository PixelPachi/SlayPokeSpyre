// Multijoueur à trois : l'hôte relaie les messages, les trois écrans font exactement le même combat.
import { describe, it, expect } from 'vitest';
import { Run } from '../src/core/run';
import { CoopLink } from '../src/coop/link';
import { CoopCombat, coopTiming } from '../src/coop/combat';
import { tally } from '../src/coop/flow';
import type { Msg, Transport } from '../src/coop/net';
import type { CharacterId } from '../src/core/model';
import { CHARACTERS } from '../src/data/characters';

coopTiming.scale = 0;
const tick = async (n = 30) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const clone = (m: Msg) => JSON.parse(JSON.stringify(m)) as Msg;

/** Un hôte et des invités reliés en mémoire, en étoile (l'hôte relaie). */
function group(chars: CharacterId[]): CoopLink[] {
  const links: CoopLink[] = [];
  const n = chars.length;
  const hostNet: Transport = { send: (m, except) => { for (let s = 1; s < n; s++) if (s !== except) { const g = links[s]; queueMicrotask(() => g.receive(clone(m))); } }, close() {} };
  links[0] = new CoopLink(hostNet, true);
  for (let s = 1; s < n; s++) {
    const slot = s;
    links[s] = new CoopLink({ send: (m) => queueMicrotask(() => links[0].fromGuest(slot, clone(m))), close() {} }, false);
    links[s].me = s;
    links[0].slotToIdx.set(s, s);
  }
  for (const l of links) { l.n = n; l.players = chars.map((c) => ({ name: CHARACTERS[c].name, character: c, dex: CHARACTERS[c].dex[0] })); }
  return links;
}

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

async function trio(chars: CharacterId[], enemies: string[], rounds: number, opts2: { relics?: string[][]; leaveAt?: number; hp?: number; power?: number; seed?: string; render?: boolean; extra?: Record<string, unknown> } = {}) {
  const links = group(chars);
  const n = chars.length;
  const runs = chars.map((c) => new Run(opts2.seed ?? 'COOP3', c));
  runs.forEach((r, i) => { r.relics.push(...(opts2.relics?.[i] ?? [])); if (opts2.hp) r.hp = opts2.hp + i * 7; });
  const opts = { seed: `${opts2.seed ?? 'COOP3'}-1`, enemies, label: 'Test', enemyPower: opts2.power, ...(opts2.extra ?? {}) };
  const co = links.map((l, i) => {
    const others: Record<number, Record<string, unknown>> = {};
    runs.forEach((r, j) => { if (j !== i) others[j] = r.toJSON(); });
    return new CoopCombat(l, others, 'k');
  });
  const cs = co.map((x, i) => x.build(runs[i], opts));
  const views = cs.map((c) => fakeView(() => c));
  co.forEach((x, i) => x.attach(views[i] as never));
  const hpOf = (i: number, who: number) => {
    const k = co[i] as unknown as { ctxOf(j: number): { player: { hp: number } } };
    return k.ctxOf(who).player.hp;
  };
  const handSig = (i: number) => [...Array(n).keys()].map((j) => { const k = co[i] as unknown as { ctxOf(j: number): { hand: { uid: number; defId: string }[]; glitchDefs: Map<number, { cost: number }> } }; const x = k.ctxOf(j); return x.hand.map((h) => `${h.defId}:${x.glitchDefs.get(h.uid)?.cost ?? '-'}`).join(','); }).join(' | ');
  const snap = (i: number) => ({ hand: handSig(i), phase: cs[i].phase, enemies: cs[i].enemies.map((e) => `${e.hp}/${e.block}`).join(' '), rng: cs[i].rng.snapshot, hp: [...Array(n).keys()].map((j) => hpOf(i, j)).join(',') });
  for (let r = 0; r < rounds; r++) {
    if (opts2.leaveAt === r) { links[2].kill(''); links[0].markGone(2); await tick(); }
    const live = [...Array(n).keys()].filter((i) => !(opts2.leaveAt !== undefined && r >= opts2.leaveAt && i === 2));
    // Tout le monde joue en même temps, les cartes s'entremêlent
    for (let k = 0; k < 6; k++) {
      for (const i of [...live].reverse()) {
        const c = cs[i], kk = co[i] as unknown as { myTurn(): boolean };
        if (!kk.myTurn() || c.pendingPick || c.pendingChoice) continue;
        const card = c.hand.find((x) => c.canPlay(x));
        if (card) c.play(card.uid, c.aliveEnemies()[0]?.uid);
      }
      await tick(4);
      // Comme l'interface : chaque écran relit ses propres cartes (main, pioche, défausse…) à n'importe quel moment
      if (opts2.render) for (const i of live) {
        const c = cs[i], kk = co[i] as unknown as { ctxOf(j: number): { hand: never[]; drawPile: never[]; discardPile: never[]; exhaustPile: never[] } };
        // ses propres cartes, et celles des alliés (carte jouée affichée au-dessus d'eux, même numéro possible)
        for (const j of live) { const x = kk.ctxOf(j); for (const k of [...x.hand, ...x.drawPile, ...x.discardPile, ...x.exhaustPile]) c.def(k); }
      }
    }
    for (const i of live) if (cs[i].pendingPick) cs[i].finishPick();
    await tick(4);
    for (const i of live) {
      const kk = co[i] as unknown as { myTurn(): boolean };
      if (kk.myTurn()) await views[i].endTurn();
      await tick();
    }
    await tick(40);
    const ref = snap(0);
    for (const i of live.slice(1)) {
      const s = snap(i);
      expect(s.phase).toBe(ref.phase);
      expect(JSON.stringify((co[i] as unknown as { ko: boolean[] }).ko)).toBe(JSON.stringify((co[0] as unknown as { ko: boolean[] }).ko));
      expect(s.enemies).toBe(ref.enemies);
      expect(s.rng).toBe(ref.rng);
      expect(s.hp).toBe(ref.hp);
      expect(s.hand).toBe(ref.hand);
    }
    if (ref.phase === 'victoire' || ref.phase === 'defaite') break;
  }
  return { snap: snap(0), cs, co };
}

describe('Multijoueur à trois', () => {
  it('les trois écrans restent identiques tour après tour (cartes jouées en même temps)', async () => {
    await trio(['riolu', 'caninos', 'vipelierre'], ['rattatac', 'zigzaton'], 10);
  }, 30000);
  it('tous les Pokémon jouables à trois restent synchronisés', async () => {
    const all: CharacterId[] = ['riolu', 'vipelierre', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy', 'porygon'];
    for (let i = 0; i < all.length; i += 2) await trio([all[i], all[(i + 3) % all.length], all[(i + 7) % all.length]], ['rattatac', 'zigzaton'], 6);
  }, 90000);
  it('avec les objets de coopération aussi', async () => {
    const r = ['copain-ball', 'lettre-coeur', 'love-ball', 'bonbon-coeur'];
    await trio(['riolu', 'caninos', 'cremy'], ['rattatac', 'zigzaton'], 8, { relics: [r, r, []] });
  }, 30000);
  it('si un joueur part, les deux autres continuent ensemble', async () => {
    await trio(['riolu', 'caninos', 'vipelierre'], ['rattatac', 'zigzaton', 'rattata'], 8, { leaveAt: 2 });
  }, 30000);
  it('défaite à trois : tout le monde tombe K.O. pareil sur les trois écrans', async () => {
    const combos: CharacterId[][] = [['porygon', 'zorua', 'riolu'], ['mew', 'caninos', 'cremy'], ['zeraora', 'evoli', 'duo'], ['munja', 'mime', 'brindibou'], ['quelorior', 'vipelierre', 'zorua']];
    for (const ch of combos) {
      const r = await trio(ch, ['rattatac', 'zigzaton', 'rattatac'], 25, { hp: 12, power: 3 });
      expect(['defaite', 'victoire', 'joueur']).toContain(r.snap.phase);
    }
  }, 120000);
  it('les ennemis ont plus de PV à trois qu’à deux', () => {
    const mk = (n: number) => {
      const chars = (['riolu', 'caninos', 'vipelierre'] as CharacterId[]).slice(0, n);
      const links = group(chars);
      const runs = chars.map((c) => new Run('HP', c));
      const others: Record<number, Record<string, unknown>> = {};
      runs.forEach((r, j) => { if (j) others[j] = r.toJSON(); });
      return new CoopCombat(links[0], others, 'k').build(runs[0], { seed: 'HP-1', enemies: ['rattatac'], label: 'T' }).enemies[0].maxHp;
    };
    expect(mk(3)).toBeGreaterThan(mk(2));
  });
  it('vote : la case la plus votée l’emporte, et à égalité tout le monde tire la même', () => {
    const v = new Map([[0, 'a'], [1, 'b'], [2, 'b']]);
    expect(tally(v, (x) => x, 's')).toBe('b');
    const tie = new Map([[0, 'a'], [1, 'b'], [2, 'c']]);
    const pick = tally(tie, (x) => x, 'graine');
    expect(['a', 'b', 'c']).toContain(pick);
    expect(tally(new Map([[2, 'c'], [1, 'b'], [0, 'a']]), (x) => x, 'graine')).toBe(pick);
  });
  it('Garde Large protège tous les alliés ; Coup d’Main va à l’allié le plus mal en point', async () => {
    // (Vipélierre a Contestation : ses changements d'Attaque sont inversés, donc on prend Caninos comme allié blessé)
    const links = group(['riolu', 'vipelierre', 'caninos']);
    const runs = (['riolu', 'vipelierre', 'caninos'] as CharacterId[]).map((c) => new Run('GL', c));
    const co = new CoopCombat(links[0], { 1: runs[1].toJSON(), 2: runs[2].toJSON() }, 'k');
    const c = co.build(runs[0], { seed: 'GL-1', enemies: ['rattatac'], label: 'T' });
    co.attach(fakeView(() => c) as never);
    const k = co as unknown as { ctxOf(j: number): { player: { hp: number; maxHp: number; block: number; statuses: Record<string, number> } } };
    const give = (defId: string) => { const card = { uid: 9100 + c.hand.length, defId, upgraded: false }; c.hand.push(card); c.player.energy = 5; return card.uid; };
    c.play(give('n-coop-garde-large')); await tick();
    expect(k.ctxOf(1).player.block).toBe(7);
    expect(k.ctxOf(2).player.block).toBe(7);
    k.ctxOf(2).player.hp = 5;
    const at = (j: number) => k.ctxOf(j).player.statuses.attaque ?? 0;
    const before = [at(1), at(2)];
    c.play(give('n-coop-coup-de-main')); await tick();
    expect(at(2) - before[1]).toBe(2);
    expect(at(1) - before[0]).toBe(0);
  });
  it('un joueur qui tombe K.O. pendant son propre tour (dernier à jouer) : les ennemis jouent quand même', async () => {
    const chars: CharacterId[] = ['riolu', 'caninos', 'vipelierre'];
    const links = group(chars);
    const runs = chars.map((c) => new Run('KO3', c));
    const co = links.map((l, i) => { const o: Record<number, Record<string, unknown>> = {}; runs.forEach((r, j) => { if (j !== i) o[j] = r.toJSON(); }); return new CoopCombat(l, o, 'k'); });
    const cs = co.map((x, i) => x.build(runs[i], { seed: 'KO3-1', enemies: ['rattatac'], label: 'T' }));
    const views = cs.map((c) => fakeView(() => c));
    co.forEach((x, i) => x.attach(views[i] as never));
    const k = (i: number) => co[i] as unknown as { ctxOf(j: number): { player: { hp: number; energy: number }; hand: { uid: number; defId: string; upgraded: boolean }[] }; done: boolean[]; ko: boolean[]; myTurn(): boolean };
    await views[0].endTurn(); await tick(40);
    await views[2].endTurn(); await tick(40);
    // Caninos (joueur 1) n'a plus qu'1 PV et joue une carte qui lui coûte des PV
    for (let i = 0; i < 3; i++) { const x = k(i).ctxOf(1); x.player.hp = 1; x.player.energy = 3; x.hand.push({ uid: 9900, defId: 'n-rapace', upgraded: false }); }
    cs[1].play(9900, cs[1].aliveEnemies()[0]?.uid);
    await tick(80);
    const st = (i: number) => `${cs[i].phase}|${JSON.stringify(k(i).ko)}|${JSON.stringify(k(i).done)}|${cs[i].enemies.map((e) => e.hp).join(',')}|${cs[i].rng.snapshot}`;
    expect(st(1)).toBe(st(0));
    expect(st(2)).toBe(st(0));
    expect(k(0).ko[1]).toBe(true);
    // pas bloqué : le tour ennemi est passé, c'est un nouveau tour pour ceux qui restent
    expect(cs[0].phase === 'joueur' ? k(0).done.slice(0) : []).not.toEqual([true, true, true]);
    expect(cs[0].turn).toBeGreaterThan(1);
    expect(cs[2].turn).toBeGreaterThan(1);
  });
  it('Porygon, Zorua et Riolu restent synchronisés sur plusieurs graines', async () => {
    for (let k = 0; k < 6; k++) await trio(['porygon', 'zorua', 'riolu'], ['rattatac', 'zigzaton', 'chenipan'], 10, { seed: `PZR-${k}` });
  }, 120000);
  it('Arceus copie une carte du deck de chaque joueur (3 cartes à trois, 2 à deux)', async () => {
    for (const chars of [['riolu', 'caninos', 'vipelierre'], ['riolu', 'caninos']] as CharacterId[][]) {
      const links = group(chars);
      const runs = chars.map((c) => new Run('ARC', c));
      const others: Record<number, Record<string, unknown>> = {};
      runs.forEach((r, j) => { if (j) others[j] = r.toJSON(); });
      const c = new CoopCombat(links[0], others, 'k').build(runs[0], { seed: 'ARC-1', enemies: ['arceus'], label: 'T' });
      const e = c.enemies[0];
      const all = [e.intent, ...(e.extraIntents ?? [])];
      expect(all.length).toBe(chars.length);
      const names = chars.map((ch) => CHARACTERS[ch].name);
      for (const n of names) expect(all.some((m) => m.name.endsWith(`(${n})`))).toBe(true);
    }
    await trio(['riolu', 'caninos', 'vipelierre'], ['arceus'], 6);
  }, 60000);
  it('Encens Zen : si un joueur l’a, les ennemis n’ont qu’1 PV pour tout le monde', () => {
    const chars = ['riolu', 'caninos'] as CharacterId[];
    for (const holder of [0, 1]) {
      const links = group(chars);
      const runs = chars.map((c) => new Run('ZEN', c));
      runs[holder].addRelic('encens-zen'); runs[holder].zenFights = 3;
      const js = runs.map((r) => r.toJSON());
      const views = [0, 1].map((me) => {
        const others: Record<number, Record<string, unknown>> = {};
        js.forEach((j, k) => { if (k !== me) others[k] = j; });
        return new CoopCombat(links[me], others, 'z').build(Run.fromJSON(js[me]), { seed: 'ZEN-1', enemies: ['rattata', 'rattata'], label: 'T' });
      });
      for (const c of views) expect(c.enemies.every((e) => e.hp === 1)).toBe(true);
    }
  });
  it('Disque Étrange à plusieurs : les cartes glitchées restent les mêmes sur tous les écrans', async () => {
    for (const seed of ['DQ1', 'DQ2', 'DQ3', 'DQ4']) {
      await trio(['riolu', 'caninos'], ['rattata', 'rattata', 'rattata'], 8, { seed, relics: [['disque-etrange'], ['disque-etrange']], render: true });
      await trio(['riolu', 'porygon', 'caninos'], ['rattata', 'rattata'], 8, { seed, relics: [['disque-etrange'], ['disque-etrange'], []], render: true });
    }
  }, 120000);
  it('tous les modes à plusieurs : champion du tournoi, allié de la Nuit Noire, gardiens du Boss Rush', async () => {
    const { championSetup, drawFoes } = await import('../src/core/tournoi');
    const { championEnemies } = await import('../src/data/champions');
    const { Rng } = await import('../src/core/rng');
    const foes = drawFoes(new Rng('T:coop-tournoi'), 'riolu');
    for (const round of [0, 3, 6]) {
      const foe = foes[round];
      const setup = championSetup('TOURNOI', round, foe, new Run('TOURNOI', 'riolu').deck, { name: 'Riolu', sprite: '447' });
      await trio(['riolu', 'caninos'], championEnemies(foe.character), 8, { seed: `TOUR${round}`, extra: { champion: setup, elite: true } });
      await trio(['riolu', 'caninos', 'vipelierre'], championEnemies(foe.character), 6, { seed: `TOUR3${round}`, extra: { champion: setup, elite: true } });
    }
    await trio(['riolu', 'caninos'], ['zacian-nuit'], 8, { seed: 'NUIT1', extra: { boss: true } });
    await trio(['riolu', 'caninos', 'zorua'], ['ethernatos'], 8, { seed: 'NUIT2', extra: { boss: true, ally: 'zacian', dynamax: true } });
    await trio(['riolu', 'caninos'], ['palkia-rush'], 8, { seed: 'RUSH1', extra: { boss: true } });
  }, 240000);
});

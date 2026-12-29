// Simulation : combats en solo contre combats à deux (mêmes ennemis), pour régler la difficulté du Multijoueur.
// Usage : npx tsx scripts/sim-coop.ts [dégâts×] [nbRuns]
import { Run } from '../src/core/run';
import { Combat } from '../src/core/combat/engine';
import { combatOptions } from '../src/core/combat-options';
import { CoopLink } from '../src/coop/link';
import { CoopCombat, coopTiming } from '../src/coop/combat';
import * as coopMod from '../src/coop/combat';
import type { Net } from '../src/coop/net';
import type { CharacterId } from '../src/core/model';

coopTiming.scale = 0;
const DMG = Number(process.argv[2] ?? 1.4);
coopMod.setCoopDmg(DMG);
const RUNS = Number(process.argv[3] ?? 6);
const tick = async (n = 20) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };

/** Le joueur automatique : il joue ce qu'il peut, sur l'ennemi le plus abîmé. */
async function playTurnAsync(c: Combat): Promise<void> {
  for (let n = 0; n < 15; n++) {
    if (c.phase !== 'joueur') return;
    const before = c.hand.length + c.player.energy * 100 + (c.pendingPick ? 1000 : 0);
    playOne(c);
    await tick(4);
    if (c.hand.length + c.player.energy * 100 + (c.pendingPick ? 1000 : 0) === before) return;
  }
}
function playOne(c: Combat): void {
  for (let n = 0; n < 1; n++) {
    if (c.phase !== 'joueur') return;
    if (c.pendingPick) { const k = c.hand[0]; if (k) c.pickCard(k.uid); if (c.pendingPick) c.finishPick(); continue; }
    if (c.pendingChoice) { c.chooseCard(c.pendingChoice.ids[0]); continue; }
    if (c.pendingTag) { c.chooseTag(c.pendingTag.options[0]); continue; }
    if (c.pendingTop) { const k = c.drawPile[0] ?? c.hand[0]; if (k) c.chooseTop(k.uid); else c.pendingTop = false; continue; }
    if (c.pendingType) { c.chooseType('feu'); continue; }
    const card = c.hand.find((x) => c.canPlay(x));
    if (!card) return;
    const t = [...c.aliveEnemies()].sort((a, b) => a.hp - b.hp)[0];
    c.play(card.uid, t?.uid);
  }
}
function playTurn(c: Combat): void {
  for (let n = 0; n < 15; n++) {
    if (c.phase !== 'joueur') return;
    if (c.pendingPick) { const k = c.hand[0]; if (k) c.pickCard(k.uid); if (c.pendingPick) c.finishPick(); continue; }
    if (c.pendingChoice) { c.chooseCard(c.pendingChoice.ids[0]); continue; }
    if (c.pendingTag) { c.chooseTag(c.pendingTag.options[0]); continue; }
    if (c.pendingTop) { const k = c.drawPile[0] ?? c.hand[0]; if (k) c.chooseTop(k.uid); else c.pendingTop = false; continue; }
    if (c.pendingType) { c.chooseType('feu'); continue; }
    const card = c.hand.find((x) => c.canPlay(x));
    if (!card) return;
    const t = [...c.aliveEnemies()].sort((a, b) => a.hp - b.hp)[0];
    c.play(card.uid, t?.uid);
  }
}

function solo(run: Run, enemies: string[], seed: string): { won: boolean; lost: number; turns: number } {
  const c = new Combat(combatOptions(run, { seed, enemies, label: 'S' }));
  for (let t = 0; t < 30 && c.phase === 'joueur'; t++) {
    playTurn(c);
    if (c.phase !== 'joueur') break;
    c.endPlayerTurn();
    for (const e of c.aliveEnemies()) { if ((c.phase as string) !== 'ennemi') break; c.enemyAct(e.uid); }
    c.endEnemyTurn();
  }
  return { won: c.phase === 'victoire', lost: (run.hp - Math.max(0, c.player.hp)) / run.maxHp, turns: c.turn };
}

function pair(): [CoopLink, CoopLink] {
  const links: CoopLink[] = [];
  const net = (i: number) => ({ send: (m: unknown) => { const o = links[1 - i]; queueMicrotask(() => o.receive(JSON.parse(JSON.stringify(m)))); }, close() {} }) as unknown as Net;
  links[0] = new CoopLink(net(0), true); links[1] = new CoopLink(net(1), false);
  return links as [CoopLink, CoopLink];
}
const fakeView = (combat: () => Combat) => ({ busy: false, el: undefined, render() {}, refresh() {}, destroy() {},
  async endTurn() { const c = combat(); if (this.busy || c.phase !== 'joueur') return; this.busy = true; c.endPlayerTurn(); for (const e of c.aliveEnemies()) { if ((c.phase as string) !== 'ennemi') break; c.enemyAct(e.uid); } c.endEnemyTurn(); this.busy = false; } });

async function duo(runs: [Run, Run], enemies: string[], seed: string): Promise<{ won: boolean; lost: [number, number]; turns: number }> {
  const [l0, l1] = pair();
  const opts = { seed, enemies, label: 'C' };
  const co = [new CoopCombat(l0, { 1: runs[1].toJSON() }, 'k'), new CoopCombat(l1, { 0: runs[0].toJSON() }, 'k')];
  const cs = [co[0].build(runs[0], opts), co[1].build(runs[1], opts)];
  const vs = [fakeView(() => cs[0]), fakeView(() => cs[1])];
  co[0].attach(vs[0] as never); co[1].attach(vs[1] as never);
  for (let r = 0; r < 60; r++) {
    let acted = false;
    for (const i of [0, 1]) {
      if (!(co[i] as unknown as { myTurn(): boolean }).myTurn()) continue;
      acted = true;
      await playTurnAsync(cs[i]);
      await vs[i].endTurn();
      await tick();
    }
    if (cs[0].phase === 'victoire' || cs[0].phase === 'defaite' || !acted) break;
  }
  const hp = (i: number) => { const k = co[0] as unknown as { partnerFighter(): { hp: number } }; return i === 0 ? cs[0].player.hp : k.partnerFighter().hp; };
  return { won: cs[0].phase === 'victoire', lost: [(runs[0].hp - Math.max(0, hp(0))) / runs[0].maxHp, (runs[1].hp - Math.max(0, hp(1))) / runs[1].maxHp], turns: cs[0].turn };
}

const PAIRS: [CharacterId, CharacterId][] = [['riolu', 'caninos'], ['vipelierre', 'mew'], ['zorua', 'cremy'], ['zeraora', 'mime'], ['brindibou', 'munja'], ['evoli', 'quelorior']];
const stats: Record<string, { s: number[]; sw: number; c: number[]; cw: number; st: number[]; ct: number[] }> = {};
for (let k = 0; k < RUNS; k++) {
  for (const [a, b] of PAIRS) {
    const ra = new Run(`SIMC-${k}-${a}`, a), rb = new Run(`SIMC-${k}-${b}`, b);
    for (let act = 1; act <= 3; act++) {
      if (act > 1) { ra.nextAct(); rb.nextAct(); rb.zone = ra.zone; }
      // un deck de milieu de run : quelques cartes en plus et améliorées selon l'acte
      for (const r of [ra, rb]) { for (const id of r.cardChoices('elite', act)) r.addCard(id); for (const c of r.deck.slice(0, act * 2)) c.upgraded = true; r.hp = r.maxHp; }
      for (const type of ['combat', 'combat', 'combat', 'elite', 'boss'] as const) {
        const en = ra.encounter(type);
        const seed = `SIM-${k}-${act}-${type}-${a}`;
        const key = `acte ${act} ${type}`;
        const st = (stats[key] ??= { s: [], sw: 0, c: [], cw: 0, st: [], ct: [] });
        const sa = solo(ra, en, seed), sb = solo(rb, en, seed);
        st.s.push(sa.lost, sb.lost); st.sw += Number(sa.won) + Number(sb.won); st.st.push(sa.turns, sb.turns);
        const d = await duo([ra, rb], en, seed);
        st.c.push(d.lost[0], d.lost[1]); st.cw += 2 * Number(d.won); st.ct.push(d.turns);
      }
    }
  }
}
const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
console.log(`Dégâts ennemis ×${DMG} (PV ×2)`);
console.log('situation        | solo : PV perdus  victoires  tours | duo : PV perdus/joueur  victoires  tours');
for (const [k, v] of Object.entries(stats)) {
  console.log(`${k.padEnd(16)} | ${(avg(v.s) * 100).toFixed(0).padStart(5)} %   ${(v.sw / v.s.length * 100).toFixed(0).padStart(5)} %  ${avg(v.st).toFixed(1).padStart(5)} | ${(avg(v.c) * 100).toFixed(0).padStart(5)} %   ${(v.cw / v.c.length * 100).toFixed(0).padStart(5)} %  ${avg(v.ct).toFixed(1).padStart(5)}`);
}

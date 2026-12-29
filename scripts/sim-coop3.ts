// Simulation : combats à deux contre combats à trois (mêmes ennemis), pour régler la difficulté du Multijoueur à trois.
// Usage : npx tsx scripts/sim-coop3.ts [PV× à trois] [dégâts× à trois] [nbRuns]
import { Run } from '../src/core/run';
import { Combat } from '../src/core/combat/engine';
import { combatOptions } from '../src/core/combat-options';
import { CoopLink } from '../src/coop/link';
import { CoopCombat, coopTiming } from '../src/coop/combat';
import * as coopMod from '../src/coop/combat';
import type { Msg, Transport } from '../src/coop/net';
import { CHARACTERS } from '../src/data/characters';
import type { CharacterId } from '../src/core/model';

coopTiming.scale = 0;
const HP3 = Number(process.argv[2] ?? 2.8);
const DMG3 = Number(process.argv[3] ?? 1.4);
coopMod.setCoopDmg(1.4, DMG3, HP3);
const RUNS = Number(process.argv[4] ?? 4);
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

const clone = (m: Msg) => JSON.parse(JSON.stringify(m)) as Msg;
function group(chars: CharacterId[]): CoopLink[] {
  const links: CoopLink[] = [];
  const n = chars.length;
  const hostNet: Transport = { send: (m, except) => { for (let s = 1; s < n; s++) if (s !== except) { const g = links[s]; queueMicrotask(() => g.receive(clone(m))); } }, close() {} };
  links[0] = new CoopLink(hostNet, true);
  for (let s = 1; s < n; s++) { const slot = s; links[s] = new CoopLink({ send: (m) => queueMicrotask(() => links[0].fromGuest(slot, clone(m))), close() {} }, false); links[s].me = s; links[0].slotToIdx.set(s, s); }
  for (const l of links) { l.n = n; l.players = chars.map((c) => ({ name: CHARACTERS[c].name, character: c, dex: CHARACTERS[c].dex[0] })); }
  return links;
}
const fakeView = (combat: () => Combat) => ({ busy: false, el: undefined, render() {}, refresh() {}, destroy() {},
  async endTurn() { const c = combat(); if (this.busy || c.phase !== 'joueur') return; this.busy = true; c.endPlayerTurn(); for (const e of c.aliveEnemies()) { if ((c.phase as string) !== 'ennemi') break; c.enemyAct(e.uid); } c.endEnemyTurn(); this.busy = false; } });

async function team(runs: Run[], enemies: string[], seed: string): Promise<{ won: boolean; lost: number[]; turns: number }> {
  const links = group(runs.map((r) => r.character));
  const opts = { seed, enemies, label: 'C' };
  const co = links.map((l, i) => { const o: Record<number, Record<string, unknown>> = {}; runs.forEach((r, j) => { if (j !== i) o[j] = r.toJSON(); }); return new CoopCombat(l, o, 'k'); });
  const cs = co.map((x, i) => x.build(runs[i], opts));
  const vs = cs.map((c) => fakeView(() => c));
  co.forEach((x, i) => x.attach(vs[i] as never));
  for (let r = 0; r < 60; r++) {
    let acted = false;
    for (let i = 0; i < runs.length; i++) {
      if (!(co[i] as unknown as { myTurn(): boolean }).myTurn()) continue;
      acted = true;
      await playTurnAsync(cs[i]);
      await vs[i].endTurn();
      await tick();
    }
    await tick(20);
    if (cs[0].phase === 'victoire' || cs[0].phase === 'defaite' || !acted) break;
  }
  const k = co[0] as unknown as { ctxOf(j: number): { player: { hp: number } } };
  return { won: cs[0].phase === 'victoire', lost: runs.map((r, i) => (r.hp - Math.max(0, k.ctxOf(i).player.hp)) / r.maxHp), turns: cs[0].turn };
}

const TRIOS: CharacterId[][] = [['riolu', 'caninos', 'vipelierre'], ['mew', 'zorua', 'cremy'], ['zeraora', 'mime', 'brindibou'], ['munja', 'evoli', 'quelorior']];
const stats: Record<string, { d: number[]; dw: number; dn: number; t: number[]; tw: number; tn: number; dt: number[]; tt: number[] }> = {};
for (let k = 0; k < RUNS; k++) {
  for (const chars of TRIOS) {
    const rs = chars.map((c) => new Run(`SIM3-${k}-${c}`, c));
    for (let act = 1; act <= 3; act++) {
      if (act > 1) for (const r of rs) { r.nextAct(); r.zone = rs[0].zone; }
      for (const r of rs) { for (const id of r.cardChoices('elite', act)) r.addCard(id); for (const c of r.deck.slice(0, act * 2)) c.upgraded = true; r.hp = r.maxHp; }
      for (const type of ['combat', 'combat', 'combat', 'elite', 'boss'] as const) {
        const en = rs[0].encounter(type);
        const seed = `SIM3-${k}-${act}-${type}-${chars[0]}`;
        const key = `acte ${act} ${type}`;
        const st = (stats[key] ??= { d: [], dw: 0, dn: 0, t: [], tw: 0, tn: 0, dt: [], tt: [] });
        const d = await team(rs.slice(0, 2), en, seed);
        st.d.push(...d.lost); st.dw += Number(d.won); st.dn++; st.dt.push(d.turns);
        const t = await team(rs, en, seed);
        st.t.push(...t.lost); st.tw += Number(t.won); st.tn++; st.tt.push(t.turns);
      }
    }
  }
}
const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
console.log(`À trois : PV ennemis ×${HP3}, dégâts ×${DMG3} (à deux : PV ×2, dégâts ×1.4)`);
console.log('situation        | duo : PV perdus/joueur  victoires  tours | trio : PV perdus/joueur  victoires  tours');
for (const [k, v] of Object.entries(stats)) {
  console.log(`${k.padEnd(16)} | ${(avg(v.d) * 100).toFixed(0).padStart(5)} %   ${(v.dw / v.dn * 100).toFixed(0).padStart(5)} %  ${avg(v.dt).toFixed(1).padStart(5)} | ${(avg(v.t) * 100).toFixed(0).padStart(5)} %   ${(v.tw / v.tn * 100).toFixed(0).padStart(5)} %  ${avg(v.tt).toFixed(1).padStart(5)}`);
}

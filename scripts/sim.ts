// Simulateur d'équilibrage : joue des runs complètes avec une IA simple et sort un rapport.
// Usage : npx tsx scripts/sim.ts [runsParPokémon=40] [pokémon,...]
import { Combat } from '../src/core/combat';
import { LAST_ACT, Run } from '../src/core/run';
import type { CharacterId } from '../src/core/model';
import { CHARACTERS } from '../src/data/characters';
import { ENEMY_DEFS } from '../src/data/enemies';
import { cardDef } from '../src/data/cards';
import { SKINS, skinDef } from '../src/data/skins';
import { writeFileSync } from 'fs';

const N = Number(process.argv[2] ?? 40);
const ONLY = (process.argv[3] ?? '').split(',').filter(Boolean) as CharacterId[];
const CHARS = (ONLY.length ? ONLY : Object.keys(CHARACTERS)) as CharacterId[];

type FightOut = { victory: boolean; turns: number; stalled: boolean; dmgTaken: number };
const bugs: { seed: string; ch: string; where: string; err: string }[] = [];
const stalledFights = new Map<string, number>();
const fights = new Map<string, { n: number; lost: number; dmg: number; turns: number; kind: string }>();
const logFight = (ids: string[], kind: string, r: FightOut, maxHp: number) => {
  const k = ids.map((id) => ENEMY_DEFS[id]?.name ?? id).join(' + ');
  const v = fights.get(k) ?? { n: 0, lost: 0, dmg: 0, turns: 0, kind };
  v.n++; if (!r.victory) v.lost++; v.dmg += r.dmgTaken / maxHp; v.turns += r.turns; fights.set(k, v);
};
const bug = (seed: string, ch: string, where: string, err: unknown) => {
  const msg = err instanceof Error ? `${err.message} @ ${(err.stack ?? '').split('\n')[1]?.trim()}` : String(err);
  if (bugs.length < 400) bugs.push({ seed, ch, where, err: msg });
};

function sane(c: Combat): string | null {
  for (const f of [c.player, ...c.enemies]) {
    if (!Number.isFinite(f.hp)) return `PV non numériques (${f.name})`;
    if (!Number.isFinite(f.block) || f.block < 0) return `Protection invalide (${f.name} ${f.block})`;
    if (f.hp > f.maxHp + 0.001) return `PV > PV max (${f.name} ${f.hp}/${f.maxHp})`;
    for (const [k, v] of Object.entries(f.statuses ?? {})) if (!Number.isFinite(v as number)) return `statut ${k}=${v} (${f.name})`;
  }
  if (!Number.isFinite(c.player.energy) || c.player.energy < 0) return `PA invalides (${c.player.energy})`;
  if (c.hand.length > 12) return `main trop grande (${c.hand.length})`;
  return null;
}

/** IA : joue d'abord ce qui coûte le plus et cible l'ennemi le plus fragile ; mange une baie de soin si besoin. */
function playFight(run: Run, enemies: string[], seed: string, boss: boolean, elite = false, enemyPower?: number): FightOut & { stolenUid?: number; fled?: boolean } {
  run.syncDuo();
  const c = new Combat({
    duoHp: run.duoHp ?? undefined, relicOwner: run.relicOwner, duoFused: run.duoFused,
    character: run.character, deck: run.deck, enemies, seed, hp: run.hp, maxHp: run.maxHp, relics: run.relics,
    form: run.form, act: run.act, money: run.money, familiarBonus: (run.act - 1) * 3, boss, elite, enemyPower, skin: run.skin,
    capsule: run.capsule, disguise: run.disguise?.enemyId, disguiseCards: run.disguise?.cards, dragonEgg: run.dragonEgg,
    eeveeEvo: run.eeveeEvo, eeveeTalent: run.eeveeTalent, eeveeStayed: run.eeveeStayed,
    zoneRule: run.zone.rule === 'meteo-sauvage' ? 'meteo-sauvage' : run.zone.rule === 'glitch' ? 'glitch' : run.zone.rule === 'ultra' ? run.ultraRule : undefined,
  });
  c.drainEvents();
  const hp0 = run.hp;
  let turns = 0;
  for (; turns < 60 && c.phase === 'joueur'; turns++) {
    let stuck = 0;
    for (let k = 0; k < 25 && c.phase === 'joueur'; k++) {
      // Un choix en attente qui ne se résout jamais = partie figée
      const pend = c.pendingChoice || c.pendingType || c.pendingPick || c.pendingTop || c.pendingTag || c.pendingCapsule;
      if (pend && ++stuck > 8) { bug(seed, run.character, `choix bloqué contre ${enemies.join('+')}`, `${c.pendingPick ? `pendingPick ${c.pendingPick.title ?? ''}` : c.pendingTag ? 'pendingTag' : c.pendingChoice ? 'pendingChoice' : c.pendingType ? 'pendingType' : c.pendingTop ? 'pendingTop' : 'pendingCapsule'}`); c.pendingPick = null; c.pendingTag = null; c.pendingChoice = null; c.pendingType = null; c.pendingTop = false; c.pendingCapsule = null; }
      if (c.pendingCapsule) { c.playCapsule(); c.drainEvents(); continue; }
      if (c.pendingTag) { c.chooseTag(c.pendingTag.options[Math.floor(run.rng.next() * c.pendingTag.options.length)]); c.drainEvents(); continue; }
      if (c.pendingChoice) { c.chooseCard(c.pendingChoice.ids[0]); c.drainEvents(); continue; }
      if (c.pendingType) { c.chooseType('feu'); c.drainEvents(); continue; }
      if (c.pendingPick) { c.pickCard(c.pickOptions()[0]?.uid ?? 0); if (c.pendingPick?.optional) c.finishPick(); c.drainEvents(); continue; }
      if (c.pendingTop) { c.chooseTop(c.drawPile[c.drawPile.length - 1]?.uid ?? 0); c.drainEvents(); continue; }
      // Quelorior : comme un joueur, il garde Gribouille pour un tour où l'ennemi attaque (sinon il copie une parade)
      const foeAttacks = c.aliveEnemies().some((e) => e.intent.damage !== undefined);
      const playable = c.hand.filter((x) => c.canPlay(x) && (foeAttacks || c.turn > 6 || !c.def(x).effects.some((e) => e.kind === 'gribouille')));
      if (!playable.length) break;
      // Dégâts annoncés par les ennemis : se protéger d'abord s'ils dépassent la Protection
      const incoming = c.aliveEnemies().reduce((t, e) => t + (c.previewIntentDamage(e) ?? 0) * (e.intent.hits ?? 1), 0);
      // Munja (1 PV) : chaque coup non bloqué le met K.O., la Mue en absorbe un par cumul
      const hitsIn = c.aliveEnemies().reduce((t, e) => t + ((c.previewIntentDamage(e) ?? 0) > 0 ? (e.intent.hits ?? 1) : 0), 0);
      const shielded = (c.player.statuses['abri-total'] ?? 0) > 0 || (c.player.statuses.intangible ?? 0) > 0;
      const needDef = !shielded && incoming > c.player.block && !(c.player.maxHp <= 1 && (c.player.statuses.mue ?? 0) >= hitsIn);
      const score = (x: typeof playable[number]) => {
        const d = c.def(x);
        const prot = d.effects.some((e) => e.kind.startsWith('protection') || e.kind === 'copie-protection' || e.kind === 'mur' || (e.kind === 'statut' && e.on === 'soi' && ['mue', 'abri', 'abri-total', 'intangible', 'clone'].includes(e.status)));
        const dmg = d.effects.some((e) => e.kind.startsWith('degats'));
        let v = d.cost;
        if (d.category === 'talent') v += c.turn <= 2 ? 6 : 1;
        if (prot && needDef) v += c.player.maxHp <= 1 ? 20 : 5;
        if (dmg) v += needDef ? 1 : 4;
        if (d.cost === 0) v += 2;
        return v;
      };
      playable.sort((a, b) => score(b) - score(a));
      let card = playable[0];
      const alive = c.aliveEnemies().sort((a, b) => a.hp - b.hp);
      let forced: number | undefined;
      // Munja (1 PV) : couvrir chaque coup annoncé (Protection puis Mue), sinon tuer un attaquant
      if (c.player.maxHp <= 1 && !shielded) {
        const hitsOf = (e: typeof alive[number]) => { const d = c.previewIntentDamage(e) ?? 0; return d > 0 ? Array(e.intent.hits ?? 1).fill(d) : []; };
        let blk = c.player.block, mue = c.player.statuses.mue ?? 0, unc = 0;
        for (const e of c.aliveEnemies()) for (const h of hitsOf(e)) { if (blk >= h) blk -= h; else { blk = 0; if (mue > 0) mue--; else unc++; } }
        if (unc > 0) {
          const atk = playable.filter((x) => c.def(x).effects.some((e) => e.kind === 'degats' && !e.nonLetal));
          const killable = c.aliveEnemies().filter((e) => hitsOf(e).length && atk.some((x) => { const e0 = c.def(x).effects.find((f) => f.kind === 'degats') as { amount: number; hits?: number }; return e0.amount * (e0.hits ?? 1) >= e.hp + e.block; }));
          const def = playable.filter((x) => score(x) >= 20);
          if (def.length) { card = def.sort((a, b) => c.def(a).cost - c.def(b).cost)[0]; forced = c.aliveEnemies().sort((a, b) => (c.previewIntentDamage(b) ?? 0) - (c.previewIntentDamage(a) ?? 0))[0]?.uid; }
          else if (killable.length) { card = atk[0]; forced = killable[0].uid; }
        }
      }
      const before = c.hand.length + c.player.energy;
      if (process.env.SIMDBG) console.log(`  T${c.turn} hp=${c.player.hp} blk=${c.player.block} mue=${c.player.statuses.mue ?? 0} PA=${c.player.energy} joue ${c.def(card).id} | ennemis ${c.aliveEnemies().map((e) => `${e.defId}(${e.hp}) ${c.previewIntentDamage(e)}x${e.intent.hits ?? 1}`).join(', ')}`);
      const ok = c.play(card.uid, c.needsTarget(card) ? forced ?? alive[0]?.uid : undefined);
      c.drainEvents();
      const s = sane(c);
      if (s) { bug(seed, run.character, `carte ${c.def(card).id}`, s); break; }
      if (!ok || c.hand.length + c.player.energy === before && c.hand.includes(card)) break;
    }
    if (c.phase !== 'joueur') break;
    c.endPlayerTurn();
    for (const e of c.aliveEnemies()) { if ((c.phase as string) !== 'ennemi') break; c.enemyAct(e.uid); }
    if ((c.phase as string) === 'ennemi') c.endEnemyTurn();
    c.drainEvents();
    let g = 0;
    while (c.skipTurn && c.phase === 'joueur' && g++ < 10) {
      c.endPlayerTurn();
      for (const e of c.aliveEnemies()) { if ((c.phase as string) !== 'ennemi') break; c.enemyAct(e.uid); }
      if ((c.phase as string) === 'ennemi') c.endEnemyTurn();
      c.drainEvents();
    }
    const s = sane(c);
    if (s) bug(seed, run.character, `tour ${turns} contre ${enemies.join('+')}`, s);
  }
  // Suites de combat comme dans le jeu
  for (const id of c.copiedCards) run.addCard(id, c.copiedUpgraded.has(id));
  if (c.moneyGained) run.money += c.moneyGained;
  for (const ch of c.enchantedCards) { const k = run.deck.find((x) => x.uid === ch.uid); if (k) k.defId = ch.defId; }
  if (c.duo && run.duoHp) run.duoHp = c.duoHp();
  run.hp = c.duo ? c.duoHp().posipi + c.duoHp().negapi : c.player.hp;
  if (c.consumedRelics?.length) run.relics = run.relics.filter((id) => !c.consumedRelics.includes(id));
  if (c.phase === 'joueur') { const sk = `${enemies.join('+')} | ${run.character}${run.skin ? '/' + run.skin : ''} | PV ennemis ${c.enemies.map((e) => e.hp).join('/')} | joueur ${c.player.hp}`; stalledFights.set(sk, (stalledFights.get(sk) ?? 0) + 1); }
  return { victory: c.phase === 'victoire', turns, stalled: c.phase === 'joueur', dmgTaken: Math.max(0, hp0 - run.hp), stolenUid: c.escapedWith?.uid, fled: c.fled };
}

type RunOut = { ch: string; won: boolean; act: number; floor: number; prog: number; killer?: string; deck: string[]; relics: string[]; stalls: number };

function simulate(ch: CharacterId, s: number, skin?: string): RunOut {
  const seed = `SIM-${ch}-${skin ?? 'base'}-${s}`;
  const run = new Run(seed, ch); run.welcomeDone = true; run.celebiDone = true; run.lacsDone = true;
  if (skin) run.applySkin(skin, skinDef(ch, skin));
  let stalls = 0;
  const done = (won: boolean, killer?: string): RunOut => ({ ch, won, act: run.act, floor: run.floor, prog: (run.act - 1) * 16 + run.floor + (won ? 16 : 0), killer, deck: run.deck.map((c) => c.defId), relics: [...run.relics], stalls });
  for (let steps = 0; steps < 400; steps++) {
    const av = run.available();
    if (av === 'boss') {
      const ids = run.encounter('boss');
      const mh = run.maxHp;
      const r = playFight(run, ids, `${seed}-boss-${run.act}`, true);
      logFight(ids, `gardien acte ${run.act}`, r, mh);
      if (r.stalled) stalls++;
      if (!r.victory) return done(false, ids.join('+'));
      if (run.act >= LAST_ACT) return done(true);
      const rel = run.bossRelicChoices()[0]; if (rel) run.addRelic(rel);
      run.money += run.moneyReward('boss', 0);
      run.nextAct(); run.celebiDone = true; run.lacsDone = true; run.welcomeDone = true;
      continue;
    }
    // Choix du chemin : centre si PV bas, sinon combat / élite selon la forme
    const lowHp = run.hp < run.maxHp * 0.45;
    const pref = (n: { type: string }) => (lowHp ? (n.type === 'centre' ? 0 : n.type === 'elite' ? 9 : 3) : (n.type === 'elite' && run.hp > run.maxHp * 0.7 ? 0 : n.type === 'combat' ? 1 : 2));
    const node = [...av].sort((a, b) => pref(a) - pref(b) || run.rng.next() - 0.5)[0];
    run.moveTo(node.row, node.col);
    let type: string = node.type;
    if (type === 'evenement') { try { const m = run.rollMystery(); type = m === 'combat' ? 'combat' : m === 'tresor' ? 'tresor' : 'rien'; } catch (e) { bug(seed, ch, 'rollMystery', e); type = 'rien'; } }
    try {
      if (type === 'combat' || type === 'elite') {
        const ids = run.encounter(type);
        const mh = run.maxHp;
        const r = playFight(run, ids, `${seed}-${run.floor}`, false);
        logFight(ids, `${type === 'elite' ? 'dominant' : 'combat'} acte ${run.act}`, r, mh);
        if (r.stalled) stalls++;
        if (!r.victory) return done(false, ids.join('+'));
        run.money += run.moneyReward(type, 0);
        const choices = run.noCardGain ? [] : run.cardChoices(type);
        if (choices.length && run.rng.next() < 0.85) run.addCard(choices[Math.floor(run.rng.next() * choices.length)]);
        if (type === 'elite') { const rel = run.rollRelics(1)[0]; if (rel) run.addRelic(rel); }
      } else if (type === 'centre') {
        if (run.hp < run.maxHp * 0.7) run.heal(Math.round(run.maxHp * 0.3));
        else { const c = run.deck.find((x) => !x.upgraded); if (c) run.upgradeCard(c.uid); }
      } else if (type === 'coffre' && run.rng.next() < 0.25) {
        // Coffre piégé : Mordudor (ou Gromago)
        const who = run.rng.next() < 0.1 ? 'gromago' : 'mordudor';
        const mh = run.maxHp;
        const r = playFight(run, [who], `${seed}-coffre-${run.floor}`, false, true, [1, 1, 1.5, 2.1, 2.4][run.act] ?? 2.4);
        logFight([who], `coffre acte ${run.act}`, r, mh);
        if (r.stalled) stalls++;
        if (!r.victory) return done(false, who);
        if (r.stolenUid !== undefined) run.removeCard(r.stolenUid);
        if (!r.fled) { const rel = run.rollRelics(1)[0]; if (rel) run.addRelic(rel); }
      } else if (type === 'tresor' || type === 'coffre') {
        const rel = run.rollRelics(1)[0]; if (rel) run.addRelic(rel);
      } else if (type === 'boutique' && run.money >= 75) {
        const starter = run.deck.find((x) => cardDef(x.defId).rarity === 'depart');
        if (starter && run.deck.length > 6) { run.removeCard(starter.uid); run.money -= 75; }
      }
    } catch (e) { bug(seed, ch, `nœud ${type} étage ${run.floor}`, e); }
  }
  return done(false, 'boucle');
}

const results: RunOut[] = [];
const t0 = Date.now();
const WITH_SKINS = process.argv[4] === 'skins';
for (const ch of CHARS) for (const skin of [undefined, ...(WITH_SKINS ? (SKINS[ch] ?? []).map((k) => k.id) : [])]) for (let s = 0; s < N; s++) {
  try { const r = simulate(ch, s, skin); if (!skin) results.push(r); } catch (e) { bug(`SIM-${ch}-${skin ?? 'base'}-${s}`, `${ch}/${skin ?? 'base'}`, 'run', e); }
}

// ——— Rapport ———
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : '—');
const lines: string[] = [`# Rapport de simulation — ${results.length} runs (${N} par Pokémon) en ${Math.round((Date.now() - t0) / 1000)} s`, ''];
lines.push('## Taux de victoire par Pokémon', '', '| Pokémon | Victoires | Acte moyen atteint | Combats bloqués |', '|---|---|---|---|');
for (const ch of CHARS) {
  const r = results.filter((x) => x.ch === ch);
  lines.push(`| ${CHARACTERS[ch].name} | ${pct(r.filter((x) => x.won).length, r.length)} | ${(r.reduce((a, x) => a + x.act, 0) / (r.length || 1)).toFixed(2)} | ${r.reduce((a, x) => a + x.stalls, 0)} |`);
}
const killers = new Map<string, number>();
for (const r of results) if (!r.won && r.killer) killers.set(r.killer, (killers.get(r.killer) ?? 0) + 1);
lines.push('', '## Ennemis qui battent le plus souvent le joueur', '', '| Rencontre | Défaites |', '|---|---|');
for (const [k, v] of [...killers].sort((a, b) => b[1] - a[1]).slice(0, 20)) lines.push(`| ${k.split('+').map((id) => ENEMY_DEFS[id]?.name ?? id).join(' + ')} | ${v} |`);
// Progression moyenne (étages franchis) par Pokémon, puis écart des runs qui possédaient un objet / une carte
const chMean = new Map<string, number>();
for (const ch of CHARS) { const r = results.filter((x) => x.ch === ch); chMean.set(ch, r.reduce((a, x) => a + x.prog, 0) / (r.length || 1)); }
lines.push('', '## Progression moyenne (étages franchis, 16 par acte)', '', '| Pokémon | Étages |', '|---|---|');
for (const ch of CHARS) lines.push(`| ${CHARACTERS[ch].name} | ${chMean.get(ch)!.toFixed(1)} |`);
const corr = (key: 'relics' | 'deck') => {
  const m = new Map<string, number[]>();
  for (const r of results) for (const id of new Set(r[key])) m.set(id, [...(m.get(id) ?? []), r.prog - chMean.get(r.ch)!]);
  return [...m].filter(([, v]) => v.length >= 10).map(([id, v]) => ({ id, n: v.length, d: v.reduce((a, x) => a + x, 0) / v.length }));
};
const rel = corr('relics').filter((x) => !x.id.includes('pile') ).sort((a, b) => b.d - a.d);
lines.push('', '## Objets tenus : écart de progression (au moins 10 runs)', '', '| Objet | Écart | Runs |', '|---|---|---|');
for (const x of [...rel.slice(0, 10), ...rel.slice(-8)]) lines.push(`| ${x.id} | ${x.d >= 0 ? '+' : ''}${x.d.toFixed(1)} | ${x.n} |`);
const cards = corr('deck').filter((x) => cardDef(x.id).rarity !== 'depart').sort((a, b) => b.d - a.d);
lines.push('', '## Cartes : écart de progression (au moins 10 runs)', '', '| Carte | Écart | Runs |', '|---|---|---|');
for (const x of [...cards.slice(0, 12), ...cards.slice(-12)]) lines.push(`| ${cardDef(x.id).name} (${x.id}) | ${x.d >= 0 ? '+' : ''}${x.d.toFixed(1)} | ${x.n} |`);
lines.push('', '## Rencontres les plus dangereuses (au moins 8 combats)', '', '| Rencontre | Type | Combats | Défaites | PV perdus moyens | Tours |', '|---|---|---|---|---|---|');
for (const [k, v] of [...fights].filter(([, v]) => v.n >= 8).sort((a, b) => b[1].lost / b[1].n - a[1].lost / a[1].n || b[1].dmg / b[1].n - a[1].dmg / a[1].n).slice(0, 25))
  lines.push(`| ${k} | ${v.kind} | ${v.n} | ${pct(v.lost, v.n)} | ${Math.round((v.dmg / v.n) * 100)} % des PV max | ${(v.turns / v.n).toFixed(1)} |`);
lines.push('', `## Combats qui ne se terminent pas (60 tours sans fin) : ${[...stalledFights.values()].reduce((a, b) => a + b, 0)}`, '');
for (const [k, v] of [...stalledFights].sort((a, b) => b[1] - a[1]).slice(0, 25)) lines.push(`- ${k} ×${v}`);
lines.push('', `## Anomalies détectées (${bugs.length})`, '');
const grouped = new Map<string, typeof bugs>();
for (const b of bugs) { const k = `${b.where.replace(/\d+/g, '#')} — ${b.err}`; grouped.set(k, [...(grouped.get(k) ?? []), b]); }
for (const [k, v] of grouped) lines.push(`- ${k} (×${v.length}, ex. ${v[0].seed})`);
writeFileSync('scripts/sim-report.md', lines.join('\n'));
console.log(lines.slice(0, 14).join('\n'));
console.log(`anomalies : ${bugs.length} (${grouped.size} types)`);

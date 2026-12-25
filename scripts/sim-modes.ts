// Simulation du Tournoi des Champions et du Boss Rush (même joueur automatique que sim.ts).
// Usage : npx tsx scripts/sim-modes.ts [runsParPokémon=60]  → /tmp/sim-modes.json
import { writeFileSync } from 'fs';
process.env.SIM_LIB = '1';
const { playFight, cardValue, foeStats, dmgCheck } = await import('./sim.ts');
const { Run, RUSH_STEPS, rushScore } = await import('../src/core/run');
const { CHARACTERS } = await import('../src/data/characters');
const { ENEMY_DEFS } = await import('../src/data/enemies');
const { cardDef } = await import('../src/data/cards');
const { championEnemies, TOURNOI_ROUNDS } = await import('../src/data/champions');
const { championSetup } = await import('../src/core/tournoi');
type R = InstanceType<typeof Run>;

const N = Number(process.argv[2] ?? 60);
const CHARS = Object.keys(CHARACTERS) as (keyof typeof CHARACTERS)[];
const best = (ids: string[]) => [...ids].sort((a, b) => cardValue(cardDef(b)) - cardValue(cardDef(a)));
const upgradeBest = (run: R, n: number) => {
  for (const k of run.deck.filter((x) => !x.upgraded).sort((a, b) => cardValue(cardDef(b.defId)) - cardValue(cardDef(a.defId))).slice(0, n)) run.upgradeCard(k.uid);
};
const shop = (run: R) => {
  if (run.money >= 150) { const b = best(run.cardChoices('elite'))[0]; if (b) { run.addCard(b); run.money -= 75; } }
  const starter = run.deck.find((x) => cardDef(x.defId).rarity === 'depart' && cardDef(x.defId).category === 'attaque') ?? run.deck.find((x) => cardDef(x.defId).rarity === 'depart');
  if (starter && run.deck.length > 6 && run.money >= 75) { run.removeCard(starter.uid); run.money -= 75; }
};

// ——— Tournoi des Champions ———
const tournoi: Record<string, unknown>[] = [];
const champStats = new Map<string, { fights: number; wins: number; dmg: number; byRound: number[]; lossByRound: number[] }>();
for (const ch of CHARS) for (let s = 0; s < N; s++) {
  const run = new Run(`TOURNOI-${ch}-${s}`, ch);
  run.setupTournoi(undefined);
  let turns = 0, healUsed = 0, result = 'Victoire', killer = '', killerSkin = '', lastRound = 7;
  for (let round = 0; round < TOURNOI_ROUNDS.length; round++) {
    const foe = run.tournoiFoes[round];
    const setup = championSetup(run.seed, round, foe, run.deck);
    const hp0 = run.hp, mh = run.maxHp;
    const r = playFight(run, championEnemies(foe.character), `${run.seed}-t${round}`, false, true, undefined, setup);
    turns += r.turns;
    const cs = champStats.get(foe.character) ?? { fights: 0, wins: 0, dmg: 0, byRound: Array(7).fill(0), lossByRound: Array(7).fill(0) };
    cs.fights++; cs.byRound[round]++; cs.dmg += Math.max(0, hp0 - run.hp) / mh;
    if (!r.victory) { cs.wins++; cs.lossByRound[round]++; }
    champStats.set(foe.character, cs);
    if (!r.victory) { result = TOURNOI_ROUNDS[round].short; killer = CHARACTERS[foe.character].name; killerSkin = foe.skin ?? ''; lastRound = round; break; }
    run.bossesDefeated++;
    run.tournoiRound++;
    if (round === TOURNOI_ROUNDS.length - 1) break;
    // Butin : 2 cartes volées, ₽, 1 carte de ton Pokémon, baie, objet
    if (!run.noCardGain) for (const id of best(setup.decks.flat().map((k) => k.defId)).slice(0, 2)) run.addCard(id);
    run.money += run.rng.int(60, 120);
    const card = best(run.cardChoices('combat'))[0]; if (card) run.addCard(card);
    run.addBerry(run.rollBerry());
    const rel = round === 1 || round === 3 ? run.bossRelicChoices()[0] : run.rollRelics(1)[0]; if (rel) run.addRelic(rel);
    // Vestiaire : soin complet avant la demi-finale et le Champion en titre, puis une action
    const next = round + 1;
    if (next === 4 || next === 6) run.hp = run.maxHp;
    if (next === 6) { const rr = run.rollRelics(1)[0]; if (rr) run.addRelic(rr); }
    const nextEvo = run.evolutions.find((e) => e.act === run.act + 1);
    if (run.hp < run.maxHp * 0.6) { run.heal(Math.round(run.maxHp * 0.4)); healUsed++; }
    else if (nextEvo) { run.act++; run.maxHp += nextEvo.hp; run.hp += nextEvo.hp; }
    else if (run.money >= 150) shop(run);
    else upgradeBest(run, 2);
  }
  tournoi.push({ ch: CHARACTERS[ch].name, n: s + 1, won: result === 'Victoire', result, roundsWon: result === 'Victoire' ? 7 : lastRound, killer, killerSkin, hpEnd: run.hp, maxHp: run.maxHp, turns, healUsed, deck: run.deck.length, relics: run.relics.length });
}

// ——— Boss Rush ———
const rush: Record<string, unknown>[] = [];
const rushFoes = new Map<string, { fights: number; wins: number; dmg: number; kind: string }>();
const TURN_S = 25; // hypothèse : 25 secondes par tour pour estimer le chrono
for (const ch of CHARS) for (let s = 0; s < N; s++) {
  const run = new Run(`RUSH-${ch}-${s}`, ch);
  run.setupRush();
  // Draft : les 5 meilleures cartes parmi celles proposées
  const pool = new Set<string>();
  for (let k = 0; k < 6 && pool.size < 15; k++) for (const id of run.cardChoices(k < 3 ? 'elite' : 'combat', 15, 0)) if (pool.size < 15) pool.add(id);
  if (!run.noCardGain) for (const id of best([...pool]).slice(0, 5)) run.addCard(id);
  let turns = 0, result = 'Victoire', killer = '', stepReached = RUSH_STEPS.length;
  for (let step = 0; step < RUSH_STEPS.length; step++) {
    run.rushStep = step;
    run.rushNextSection();
    const st = RUSH_STEPS[step];
    if (st.type === 'elite' || st.type === 'boss' || st.type === 'final') {
      const enemies = st.type === 'final' ? ['palkia-rush'] : run.encounter(st.type);
      const hp0 = run.hp, mh = run.maxHp;
      const r = playFight(run, enemies, `${run.seed}-rush-${step}`, st.type !== 'elite', st.type === 'elite');
      turns += r.turns;
      const key = enemies.map((id) => ENEMY_DEFS[id]?.name ?? id).join(' + ');
      const fs = rushFoes.get(key) ?? { fights: 0, wins: 0, dmg: 0, kind: st.type === 'final' ? 'Palkia' : st.type === 'boss' ? `gardien (section ${st.act})` : `dominant (section ${st.act})` };
      fs.fights++; fs.dmg += Math.max(0, hp0 - run.hp) / mh; if (!r.victory) fs.wins++;
      rushFoes.set(key, fs);
      if (!r.victory) { result = `Étape ${step + 1}`; killer = key; stepReached = step; break; }
      if (st.type === 'elite') {
        run.elitesDefeated++;
        run.money += 80;
        const c = best(run.cardChoices('elite'))[0]; if (c && !run.noCardGain) run.addCard(c);
        run.addBerry(run.rollBerry());
        if (run.rushRelicAt.includes(step)) { const rel = run.rollRelics(1)[0]; if (rel) run.addRelic(rel); }
      } else {
        run.bossesDefeated++;
        if (st.type === 'final') break;
        run.money += Math.floor(run.moneyReward('boss', 0) * 1.5);
        const c = best(run.cardChoices('boss'))[0]; if (c && !run.noCardGain) run.addCard(c);
        const rel = run.bossRelicChoices()[0]; if (rel) run.addRelic(rel);
        run.addBerry(run.rollBerry());
      }
    } else if (st.type === 'centre') {
      if (run.hp < run.maxHp * 0.7) run.heal(Math.round(run.maxHp * 0.4)); else upgradeBest(run, 1); // Centre du Boss Rush : 40 %
    } else if (st.type === 'boutique') shop(run);
    // événements : non simulés (sans effet)
  }
  const won = result === 'Victoire';
  run.rushTime = turns * TURN_S * 1000;
  const sc = rushScore(run, won);
  rush.push({ ch: CHARACTERS[ch].name, n: s + 1, won, result, step: won ? RUSH_STEPS.length : stepReached + 1, killer, elites: run.elitesDefeated, bosses: run.bossesDefeated, hpEnd: run.hp, maxHp: run.maxHp, turns, chronoS: turns * TURN_S, score: sc.total, deck: run.deck.length, relics: run.relics.length });
}

writeFileSync('/tmp/sim-modes.json', JSON.stringify({
  n: N, steps: RUSH_STEPS.length, turnS: TURN_S,
  stepTypes: RUSH_STEPS.map((s) => s.type),
  tournoi, champs: [...champStats].map(([id, v]) => ({ id, name: CHARACTERS[id as keyof typeof CHARACTERS].name, ...v })),
  rush, rushFoes: [...rushFoes].map(([k, v]) => ({ k, ...v })),
  dmgCheck: [...dmgCheck].filter(([k]) => /./.test(k)).map(([k, v]) => ({ k, ...v })),
}));
const pct = (a: number, b: number) => `${Math.round((a / Math.max(1, b)) * 100)} %`;
for (const ch of CHARS) {
  const t = tournoi.filter((x) => x.ch === CHARACTERS[ch].name), r = rush.filter((x) => x.ch === CHARACTERS[ch].name);
  console.log(`${CHARACTERS[ch].name.padEnd(16)} tournoi ${pct(t.filter((x) => x.won).length, t.length)} (tours gagnés moy. ${(t.reduce((a, x) => a + (x.roundsWon as number), 0) / t.length).toFixed(1)}) | rush ${pct(r.filter((x) => x.won).length, r.length)} (étape moy. ${(r.reduce((a, x) => a + (x.step as number), 0) / r.length).toFixed(1)})`);
}
console.log('dmg écarts', [...dmgCheck.values()].reduce((a, v) => a + v.bad, 0), '/', [...dmgCheck.values()].reduce((a, v) => a + v.n, 0));
void foeStats;

// Simulation de la Nuit Noire, de la Run du jour et de parties personnalisées (même joueur automatique que sim.ts).
// Usage : npx tsx scripts/sim-nuit-jour.ts [runsParPokémon=20] [jours=40]
process.env.SIM_LIB = '1';
const { simulate, simBugs, simFights } = await import('./sim.ts');
const { Run } = await import('../src/core/run');
const { dailySetup, startRelicPool, DAILY_ROSTER } = await import('../src/core/daily');
const { ENEMY_DEFS } = await import('../src/data/enemies');
const { CHARACTERS } = await import('../src/data/characters');
const { zonesOfAct } = await import('../src/data/zones');

const N = Number(process.argv[2] ?? 20);
const DAYS = Number(process.argv[3] ?? 40);
const out: string[] = [];
const pct = (a: number, b: number) => `${Math.round((a / Math.max(1, b)) * 100)} %`;

// ——— La Nuit Noire ———
const nuit: { ch: string; won: boolean; killer?: string; ally: string | null }[] = [];
for (const ch of DAILY_ROSTER) for (let s = 0; s < N; s++) {
  let ally: string | null = null;
  const r = simulate(ch, s, undefined, (run) => { run.setupNuit(); }, 'NUIT');
  nuit.push({ ch, won: r.won, killer: r.killer, ally });
}
out.push(`## Nuit Noire : ${nuit.length} runs, ${pct(nuit.filter((x) => x.won).length, nuit.length)} de victoires`);
for (const ch of DAILY_ROSTER) { const r = nuit.filter((x) => x.ch === ch); out.push(`- ${CHARACTERS[ch].name} : ${pct(r.filter((x) => x.won).length, r.length)}`); }
const nk = new Map<string, number>(); for (const r of nuit) if (!r.won && r.killer) nk.set(r.killer, (nk.get(r.killer) ?? 0) + 1);
out.push('Tueurs : ' + [...nk].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => `${ENEMY_DEFS[k.split('+')[0]]?.name ?? k} ${v}`).join(', '));

// ——— Run du jour ———
const jour: { date: string; ch: string; final: string; won: boolean; killer?: string }[] = [];
for (let i = 0; i < DAYS; i++) {
  const dt = new Date(2027, 0, 1 + i);
  const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const d = dailySetup(key);
  const r = simulate(d.character, i, undefined, () => { const run = new Run(d.seed, d.character); run.setupCustom('jour', d); run.dailyDate = d.date; return run; }, 'JOUR');
  jour.push({ date: key, ch: d.character, final: d.finalChampion ? `champion ${d.finalChampion}` : d.finalBoss ?? 'dialga-primal', won: r.won, killer: r.killer });
}
out.push('', `## Run du jour : ${jour.length} jours, ${pct(jour.filter((x) => x.won).length, jour.length)} de victoires (bot)`);
const finals = new Map<string, { n: number; won: number; reached: number }>();
for (const j of jour) { const f = finals.get(j.final) ?? { n: 0, won: 0, reached: 0 }; f.n++; if (j.won) f.won++; finals.set(j.final, f); }
for (const [k, v] of finals) out.push(`- au sommet ${k} : ${v.n} jours, ${v.won} victoires`);

// ——— Parties personnalisées ———
let persoOk = 0, persoN = 0;
for (const ch of DAILY_ROSTER) for (let s = 0; s < Math.max(3, Math.floor(N / 4)); s++) {
  persoN++;
  const zones = [1, 2, 3].map((a) => { const z = zonesOfAct(a); return z[(s * 7 + a) % z.length].id; });
  const pool = startRelicPool(ch);
  const relics = [0, 1, 2].map((k) => pool[(s * 11 + k * 5) % pool.length]);
  const r = simulate(ch, s, undefined, (run) => { run.setupCustom('perso', { zones, relics, noStarter: s % 2 === 0 }); }, 'PERSO');
  if (r.won) persoOk++;
}
out.push('', `## Parties personnalisées : ${persoN} runs, ${pct(persoOk, persoN)} de victoires (bot)`);

const legend = [...simFights].filter(([k]) => /Zacian|Zamazenta|Éthernatos|champion/i.test(k));
out.push('', '## Combats clés', ...legend.map(([k, v]) => `- ${k} (${v.kind}) : ${v.n} combats, ${pct(v.lost, v.n)} de défaites, ${(v.turns / v.n).toFixed(1)} tours`));
out.push('', `## Anomalies (${simBugs.length})`);
const g = new Map<string, number>(); for (const b of simBugs) { const k = `${b.where.replace(/\d+/g, '#')} — ${b.err}`; g.set(k, (g.get(k) ?? 0) + 1); }
for (const [k, v] of g) out.push(`- ${k} ×${v}`);
console.log(out.join('\n'));

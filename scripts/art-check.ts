// Vérifie les illustrations : attaques et cartes sans image, et cartes qui empruntent celle d’une autre.
// Usage : npx tsx scripts/art-check.ts
import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { CARD_DEFS } from '../src/data/cards';
import { ENEMY_DEFS } from '../src/data/enemies';
import { ELITE_SIGNATURES } from '../src/data/elite-signatures';
const root = 'src/assets/cartes/illustrations';
const keys = new Set<string>();
const walk = (dir: string, parts: string[]) => { for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) walk(p, [...parts, f]); else { const slug = f.replace(/\.(png|webp|jpg)$/, ''); keys.add(['neutres', 'ennemis'].includes(parts[0]) ? slug : `${parts[0]}/${slug}`); } } };
walk(root, []);
const slugOf = (name: string) => name.replace(/œ/g, 'oe').replace(/Œ/g, 'Oe').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const WITH = new Set(['caninos/griffe', 'caninos/flammeche', 'caninos/morsure', 'kangourex/ecras-face', 'kangourex/coup-d-main', 'kangourex/coup-double']);
const enemyArt = (n: string) => { const s = slugOf(n); return [s, `caninos/${s}`, `kangourex/${s}`].some((k) => !WITH.has(k) && keys.has(k)); };
const missE = new Map<string, string[]>();
const moves: { name: string; who: string; sig?: boolean }[] = [];
for (const e of Object.values(ENEMY_DEFS)) for (const m of [...e.moves, ...((e as any).phase2?.moves ?? [])]) moves.push({ name: m.name, who: e.name, sig: m.signature });
for (const [eid, s] of Object.entries(ELITE_SIGNATURES)) moves.push({ name: (s as any).name, who: ENEMY_DEFS[eid]?.name ?? eid, sig: true });
for (const m of moves) if (!enemyArt(m.name)) missE.set(m.name, [...(missE.get(m.name) ?? []), m.who]);
console.log('ATTAQUES ENNEMIES SANS ILLUSTRATION', missE.size);
for (const [n, w] of missE) console.log(`  ${n} (${slugOf(n)}) — ${[...new Set(w)].join(', ')}`);
const missC: string[] = [];
for (const d of Object.values(CARD_DEFS) as any[]) {
  if (d.id.startsWith('ennemi-') || d.id.includes(':')) continue;
  const s = slugOf((d.artName ?? d.name).replace(/\+$/, ''));
  const ok = keys.has(`${d.character}/${s}`) || keys.has(s) || (d.character === 'duo' && (keys.has(`duo/${slugOf(d.name)}`)));
  const full = ['webp','png','jpg'].some((x) => { try { statSync(`src/assets/cartes/full/${d.id}.${x}`); return true; } catch { return false; } });
  if (!ok && !full) missC.push(`${d.id} ${d.name} [${d.character}]`);
}
console.log('CARTES SANS ILLUSTRATION', missC.length); for (const x of missC) console.log('  ' + x);
const shared = (Object.values(CARD_DEFS) as any[]).filter((d) => d.artName && slugOf(d.artName) !== slugOf(d.name) && !d.id.includes(':') && !d.id.startsWith('ennemi-'));
console.log('CARTES QUI EMPRUNTENT L’ILLUSTRATION D’UNE AUTRE', shared.length);
for (const d of shared) console.log(`  ${d.id} « ${d.name} » → image de « ${d.artName} » [${d.character}]`);
const fb = new Map<string, string[]>();
for (const m of moves) { const s = slugOf(m.name); if (!keys.has(s) && (keys.has(`caninos/${s}`) || keys.has(`kangourex/${s}`))) fb.set(m.name, [...(fb.get(m.name) ?? []), m.who]); }
console.log('ATTAQUES ENNEMIES QUI PRENNENT L’IMAGE D’UNE CARTE DE CANINOS / KANGOUREX', fb.size);
for (const [n, w] of fb) console.log(`  ${n} — ${[...new Set(w)].slice(0, 4).join(', ')}`);

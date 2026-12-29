// Multijoueur (coop) : ce qui se synchronise pendant la run (la carte de l'acte, le choix du chemin, les combats).
import type { Run } from '../core/run';
import { ZONES } from '../data/zones';
import { asset, esc } from '../ui/util';
import { othersNames, type CoopLink } from './link';

/** Noms affichés des autres joueurs (« Caninos », « Caninos et Riolu »). */
export const partnerName = (link: CoopLink | null): string => othersNames(link);

/** Un tirage à pile ou face (ou à trois) que tout le monde fait pareil. */
export function sharedPick(seed: string, n: number): number {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h) % n;
}

/** Vote à plusieurs : le choix le plus voté ; à égalité, un tirage commun départage. */
export function tally<T>(votes: Map<number, T>, keyOf: (v: T) => string, seed: string, hostWinsTie2 = true): T {
  const order = [...votes.keys()].sort((a, b) => a - b);
  const count = new Map<string, number>();
  for (const i of order) { const k = keyOf(votes.get(i)!); count.set(k, (count.get(k) ?? 0) + 1); }
  const best = Math.max(...count.values());
  const tied = order.filter((i) => count.get(keyOf(votes.get(i)!)) === best);
  // Les mêmes candidats dans le même ordre pour tout le monde (un par choix différent)
  const cands: number[] = [];
  for (const i of tied) if (!cands.some((j) => keyOf(votes.get(j)!) === keyOf(votes.get(i)!))) cands.push(i);
  if (cands.length === 1) return votes.get(cands[0])!;
  // À deux (comme avant) : une pièce, « pair » pour l'hôte
  if (cands.length === 2 && hostWinsTie2) return votes.get(cands[sharedPick(seed, 2) === 0 ? 0 : 1])!;
  return votes.get(cands[sharedPick(seed, cands.length)])!;
}

/** Début d'acte : l'hôte envoie sa carte (zone, chemins, Cellules…), les invités prennent la même. */
export async function syncAct(link: CoopLink, run: Run): Promise<void> {
  const act = run.act;
  if (link.host) {
    link.send({ t: 'act', act, zoneId: run.zone.id, map: run.map, cells: run.zygardeCells });
    return;
  }
  const m = await link.wait((x) => x.t === 'act' && x.act === act);
  if (!m) return;
  const zone = ZONES.find((z) => z.id === m.zoneId);
  if (zone) run.zone = zone;
  run.map = m.map as Run['map'];
  run.zygardeCells = (m.cells as string[]) ?? [];
}

/** Choix du chemin : chacun vote ; la case la plus votée l'emporte (à égalité, un tirage commun décide). */
export async function vote(link: CoopLink, run: Run, row: number, col: number): Promise<{ row: number; col: number }> {
  const key = `${run.act}-${run.floor}-${run.pos ? `${run.pos.row}.${run.pos.col}` : 's'}`;
  link.send({ t: 'vote', k: key, row, col });
  const got = await link.waitAll((x) => x.t === 'vote' && x.k === key);
  const votes = new Map<number, { row: number; col: number }>([[link.me, { row, col }]]);
  for (const [i, m] of got) votes.set(i, { row: Number(m.row), col: Number(m.col) });
  return tally(votes, (v) => `${v.row}.${v.col}`, `${run.seed}:${key}`);
}

/** Entrée dans un combat à plusieurs : on échange l'état des runs ; l'hôte tire les ennemis. */
export async function fightSync(link: CoopLink, run: Run, type: string, enemies: () => string[]): Promise<{ enemies: string[]; partners: Record<number, Record<string, unknown>>; key: string } | null> {
  const key = `${run.act}-${run.floor}-${type}-${run.summitStep}`;
  const mine = link.host ? enemies() : null;
  link.send({ t: 'fight', k: key, run: run.toJSON(), enemies: mine });
  const got = await link.waitAll((x) => x.t === 'fight' && x.k === key);
  if (!got.size) return null;
  const fromHost = got.get(0);
  if (!link.host && !fromHost) return null; // l'hôte est parti : chacun continue seul
  const partners: Record<number, Record<string, unknown>> = {};
  for (const [i, m] of got) partners[i] = m.run as Record<string, unknown>;
  return { enemies: link.host ? mine! : (fromHost!.enemies as string[]), partners, key };
}

/** Dialga Primal apaisé : l'acte secret s'ouvre si l'un de vous porte les deux Rouages. */
export async function cogsCheck(link: CoopLink, run: Run): Promise<boolean> {
  link.send({ t: 'cogs', has: run.hasCogs });
  const got = await link.waitAll((x) => x.t === 'cogs');
  return run.hasCogs || [...got.values()].some((m) => !!m.has);
}

/** Écran d'attente (les autres n'ont pas encore fini leur étape). */
export function waitScreen(root: HTMLElement, text: string, onQuit: () => void): void {
  root.innerHTML = `<div class="coop-wait-screen" style="background-image:linear-gradient(#0b0f1c88, #0b0f1cd0), url('${asset('backgrounds/coop-attente.webp')}')"><div class="coop-spinner"></div><h2>${esc(text)}</h2>
    <p>Tes amis terminent leur étape (boutique, événement, récompenses…).</p>
    <button class="btn coop-quit">Quitter la partie</button></div>`;
  root.querySelector('.coop-quit')!.addEventListener('click', onQuit);
}

// Multijoueur (coop) : ce qui se synchronise pendant la run (la carte de l'acte, le choix du chemin, les combats).
import type { Run } from '../core/run';
import { ZONES } from '../data/zones';
import { asset, esc } from '../ui/util';
import type { CoopLink } from './link';

/** Nom affiché du partenaire. */
export const partnerName = (link: CoopLink | null): string => link?.partner?.name ?? 'ton partenaire';

/** Début d'acte : l'hôte envoie sa carte (zone, chemins, Cellules…), l'invité prend la même. */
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

/** Choix du chemin : chacun vote ; si vous n'êtes pas d'accord, une pièce décide (la même sur les deux écrans). */
export async function vote(link: CoopLink, run: Run, row: number, col: number): Promise<{ row: number; col: number }> {
  const key = `${run.act}-${run.floor}-${run.pos ? `${run.pos.row}.${run.pos.col}` : 's'}`;
  link.send({ t: 'vote', k: key, row, col });
  const m = await link.wait((x) => x.t === 'vote' && x.k === key);
  if (!m) return { row, col };
  const theirs = { row: Number(m.row), col: Number(m.col) };
  if (theirs.row === row && theirs.col === col) return { row, col };
  let h = 0;
  for (const ch of `${run.seed}:${key}`) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const hostWins = Math.abs(h) % 2 === 0;
  const mine = { row, col };
  return (hostWins === link.host) ? mine : theirs;
}

/** Entrée dans un combat à deux : on échange l'état des runs ; l'hôte tire les ennemis. */
export async function fightSync(link: CoopLink, run: Run, type: string, enemies: () => string[]): Promise<{ enemies: string[]; partner: Record<string, unknown>; key: string } | null> {
  const key = `${run.act}-${run.floor}-${type}-${run.summitStep}`;
  const mine = link.host ? enemies() : null;
  link.send({ t: 'fight', k: key, run: run.toJSON(), enemies: mine });
  const m = await link.wait((x) => x.t === 'fight' && x.k === key);
  if (!m) return null;
  return { enemies: link.host ? mine! : (m.enemies as string[]), partner: m.run as Record<string, unknown>, key };
}

/** Dialga Primal apaisé : l'acte secret s'ouvre si l'un de vous deux porte les deux Rouages. */
export async function cogsCheck(link: CoopLink, run: Run): Promise<boolean> {
  link.send({ t: 'cogs', has: run.hasCogs });
  const m = await link.wait((x) => x.t === 'cogs');
  return run.hasCogs || !!m?.has;
}

/** Écran d'attente (le partenaire n'a pas encore fini son étape). */
export function waitScreen(root: HTMLElement, text: string, onQuit: () => void): void {
  root.innerHTML = `<div class="coop-wait-screen" style="background-image:linear-gradient(#0b0f1c88, #0b0f1cd0), url('${asset('backgrounds/coop-attente.webp')}')"><div class="coop-spinner"></div><h2>${esc(text)}</h2>
    <p>Ton partenaire termine son étape (boutique, événement, récompenses…).</p>
    <button class="btn coop-quit">Quitter la partie</button></div>`;
  root.querySelector('.coop-quit')!.addEventListener('click', onQuit);
}

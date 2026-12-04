// Concentration (Mitra-Poing) : la frappe part au début du prochain tour si aucun dégât n'est subi d'ici là.
import type { Combat } from '../engine';
import type { Who } from '../types';

/** Subir des dégâts fait perdre la Concentration. */
export function breakConcentration(c: Combat, who: Who, rest: number): void {
  if (rest > 0 && who === 'player' && c.player.statuses.concentration) {
    delete c.player.statuses.concentration;
    c.focus = null;
    c.events.push({ type: 'player-move', name: 'Concentration perdue !' });
  }
}

/** Début du tour : la frappe concentrée part. Renvoie true si le combat est fini (le tour s'arrête là). */
export function releaseFocus(c: Combat): boolean {
  const focus = c.player.statuses.concentration;
  if (!focus || !c.focus) return false;
  delete c.player.statuses.concentration;
  const f = c.focus;
  c.focus = null;
  const t = c.enemy(f.uid)?.hp ? c.enemy(f.uid)! : c.aliveEnemies()[0];
  if (t) {
    c.events.push({ type: 'player-move', name: `${f.d.name} : frappe concentrée !` });
    c.strike(t, focus, f.d);
    c.checkEnd();
    if (c.phase !== 'joueur') return true;
  }
  return false;
}

// Statuts de stats : Attaque et Défense (bonus plats lus par les calculs), Élan (Caninos).
import type { Combat } from '../engine';

/** Élan : la Protection du prochain tour vaut l'Élan de ce tour, puis l'Élan est divisé par deux (fin du tour). */
export function decayElan(c: Combat): void {
  if (c.elanKeepTurn === c.turn) { c.elanBlock = c.player.statuses.elan ?? 0; return; }
  if ((c.player.statuses.elan ?? 0) > 0) {
    c.elanBlock = c.player.statuses.elan!;
    const half = c.player.powers['elan-persistant'] ? c.player.statuses.elan! : Math.floor(c.player.statuses.elan! / 2);
    // Vitesse Éternelle : rien ne change, donc pas d'événement « Élan 0 » affiché
    if (half !== c.player.statuses.elan) c.addStatus(c.player, 'player', 'elan', half - c.player.statuses.elan!);
  }
}

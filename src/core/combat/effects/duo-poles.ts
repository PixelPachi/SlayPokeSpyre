// Duo : archétype Court-circuit. Posipi pose des charges + sur les ennemis, Négapi des charges −.
// Dès qu'un ennemi porte les deux, il fait Court-circuit : 3 dégâts par charge, puis ses charges disparaissent.
import type { Combat } from '../engine';
import type { EnemyState } from '../types';
import type { EffectHandlers } from './types';

const KEY = { plus: 'charge-plus', moins: 'charge-moins' } as const;
type Pole = keyof typeof KEY;

/** Charges + et − d'un ennemi. */
export const charges = (e: EnemyState): number => (e.statuses['charge-plus'] ?? 0) + (e.statuses['charge-moins'] ?? 0);

/** Court-circuit : l'ennemi explose s'il porte les deux charges (ou toujours, s'il est forcé et en a au moins une). */
export function courtCircuit(c: Combat, e: EnemyState, force = false): void {
  const a = e.statuses['charge-plus'] ?? 0, b = e.statuses['charge-moins'] ?? 0;
  if (e.hp <= 0 || a + b <= 0 || (!force && (!a || !b))) return;
  delete e.statuses['charge-plus'];
  delete e.statuses['charge-moins'];
  const pw = c.player.powers;
  const per = 3 + 2 * (pw['duo-surcharge-polaire'] ?? 0);
  c.events.push({ type: 'player-move', name: `⚡ Court-circuit ! ${a + b} charges` });
  c.achAdd('court-circuit');
  c.achPeak('court-max', a + b);
  c.dealDamage(e, e.uid, per * (a + b), 'normal');
  if (pw['duo-moins-absolu']) c.gainBlock(c.player, 'player', 3 * pw['duo-moins-absolu']); // Moins Absolu
  c.checkEnd();
}

/** Pose des charges sur un ennemi (Court-circuit s'il a déjà l'autre pôle). */
export function addCharge(c: Combat, e: EnemyState, p: Pole, n: number): void {
  if (e.hp <= 0 || n <= 0) return;
  c.addStatus(e, e.uid, KEY[p], n);
  courtCircuit(c, e);
}

/** Début de ton tour : Champ Plus. */
export function polesTurnStart(c: Combat): void {
  const n = c.player.powers['duo-champ-plus'];
  if (n) for (const e of c.aliveEnemies()) addCharge(c, e, 'plus', n);
}

export const DUO_POLES_EFFECTS: EffectHandlers = {
  pole: (c, eff, d, target, p) => {
    const pole: Pole = eff.p ?? 'plus';
    const foes = eff.on === 'tous' ? c.aliveEnemies() : target && target.hp > 0 ? [target] : [];
    switch (eff.id) {
      case 'charge': for (const e of foes) addCharge(c, e, pole, eff.n); break;
      case 'si': if (target && (target.statuses[KEY[pole]] ?? 0) > 0) for (const f of eff.fx ?? []) if (c.phase === 'joueur') c.resolve(f, d, target); break;
      case 'x2': for (const e of foes) addCharge(c, e, pole, e.statuses[KEY[pole]] ?? 0); break;
      case 'decharge': for (const e of foes) {
        const k = e.statuses[KEY[pole]] ?? 0;
        if (!k) continue;
        delete e.statuses[KEY[pole]];
        c.strike(e, eff.n * k, d);
      } c.checkEnd(); break;
      case 'prot': { const k = c.aliveEnemies().reduce((t, e) => t + charges(e), 0); if (k) c.gainBlock(p, 'player', eff.n * k); break; }
      case 'court': for (const e of c.aliveEnemies()) if (c.phase === 'joueur') courtCircuit(c, e, true); break;
    }
  },
};

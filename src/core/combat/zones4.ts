// Mécaniques des zones Parc Safari, Bosquet Tagué, Plaine Obsidienne et Grotte Termi.
import type { EnemyMove } from '../model';
import type { Combat } from './engine';
import type { EnemyState } from './types';
import type { EffectHandlers } from './effects/types';
import { ALL_TYPES } from './constants';
import { TYPE_LABELS } from '../types';
import { ENEMY_DEFS } from '../../data/enemies';

// ——— Bosquet Tagué : Téracristallisation ———

/** Un ennemi au hasard se Téracristallise : son type Téra remplace ses types. */
export function teraStart(c: Combat): void {
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (!alive.length) return;
  const e = c.rng.pick(alive);
  const t = c.rng.pick(ALL_TYPES);
  e.tera = t;
  e.types = [t];
  c.events.push({ type: 'enemy-move', uid: e.uid, name: `${e.name} se Téracristallise : type ${TYPE_LABELS[t]} !` });
}

/** Téra Explosion : la plus forte attaque de l'ennemi, en plus puissant, du type de son Téracristal. */
export function teraMove(e: EnemyState): EnemyMove {
  const best = Math.max(6, ...ENEMY_DEFS[e.defId].moves.map((m) => (m.damage ?? 0) * (m.hits ?? 1)));
  return { id: 'tera-explosion', name: 'Téra Explosion', weight: 0, intent: 'attaque', pokeType: e.tera, damage: Math.round(best * 1.25) + 2 };
}

/** Choix de l'action : un Téracristallisé lance parfois Téra Explosion (jamais deux fois de suite). */
export function teraIntent(c: Combat, e: EnemyState): void {
  if (!e.tera || e.history[e.history.length - 1] === 'tera-explosion') return;
  if (c.rng.next() < 0.3) e.intent = teraMove(e);
}

// ——— Plaine Obsidienne : le Seigneur frénétique ———

/** Frénétique : immunisé à tous les dégâts, sauf pendant le tour où un Baume l'a apaisé. */
export function frenzied(c: Combat, e: EnemyState): boolean {
  return c.gimmickOf(e) === 'frenetique' && !e.flags.calme;
}

/** Fin de ton tour : la frénésie reprend. */
export function frenzyTurnEnd(c: Combat): void {
  for (const e of c.enemies) {
    if (!e.flags.calme || e.hp <= 0) continue;
    e.flags.calme = 0;
    c.events.push({ type: 'enemy-move', uid: e.uid, name: `${e.name} redevient frénétique !` });
  }
}

// ——— Talents des gardiens ———

/** Fin du tour d'un gardien (après son action, pour que les dégâts annoncés restent justes) : Troupeau (Tauros) et Décalquage (Tag-Tag). */
export function zones4EnemyTurn(c: Combat, e: EnemyState): void {
  if (e.hp <= 0) return;
  const g = c.gimmickOf(e);
  if (g === 'troupeau' && (e.flags.troupeau ?? 0) < 6) {
    e.flags.troupeau = (e.flags.troupeau ?? 0) + 1;
    c.addStatus(e, e.uid, 'attaque', 1);
  }
  if (g === 'decalquage') {
    // Décalque tes bonus : il prend ton Attaque et ta Défense si elles sont plus hautes que les siennes
    for (const s of ['attaque', 'defense'] as const) {
      const mine = c.player.statuses[s] ?? 0, his = e.statuses[s] ?? 0;
      if (mine > his) c.addStatus(e, e.uid, s, mine - his);
    }
  }
}

// ——— Cartes des zones ———

export const ZONES4_EFFECTS: EffectHandlers = {
  // Appât : l'ennemi qui allait attaquer se jette dessus et se met en défense
  appat: (c, eff, _d, target) => {
    if (!target || target.hp <= 0) return;
    const attacking = [target.intent, ...(target.extraIntents ?? [])].some((m) => m.intent === 'attaque' || m.damage !== undefined);
    if (!attacking) { c.events.push({ type: 'enemy-move', uid: target.uid, name: `${target.name} ignore l’Appât…` }); return; }
    target.extraIntents = undefined;
    target.intent = { id: 'grignote-appat', name: 'Grignote l’Appât', weight: 0, intent: 'defense', block: eff.block };
    c.events.push({ type: 'enemy-move', uid: target.uid, name: `${target.name} se jette sur l’Appât !` });
  },
  // Baume : apaise un Pokémon frénétique jusqu'à la fin du tour
  baume: (c, _eff, _d, target) => {
    if (!target || target.hp <= 0) return;
    if (c.gimmickOf(target) !== 'frenetique') { c.events.push({ type: 'enemy-move', uid: target.uid, name: 'Le Baume n’a aucun effet.' }); return; }
    target.flags.calme = 1;
    c.events.push({ type: 'enemy-move', uid: target.uid, name: `${target.name} s’apaise : il peut être blessé ce tour-ci !` });
  },
};

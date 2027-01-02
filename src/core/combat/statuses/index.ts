import { nemesisImmune } from '../nemesis';
import type { EnemyState } from '../types';
import { coopOf } from '../coop-api';
// Moteur générique des statuts : pose (avec règles de filtrage), cycle de vie (début / fin de tour),
// modificateurs de dégâts et réactions aux coups. Le comportement propre à chaque statut vit dans les
// fichiers de famille (dots, durations, walls, shields, skip-turn, stats) ou dans un fichier dédié
// pour les statuts complexes (confusion, ligote, concentration).
//
// Aucun import d'exécution vers engine.ts (seulement `import type`) : pas de dépendance circulaire.
import { lightStar } from '../effects/noel';
import type { StatusId } from '../../model';
import type { Combat } from '../engine';
import type { Fighter, Who } from '../types';
import { AFTER_APPLY, BEFORE_APPLY } from './apply-rules';
import { DOT_DEFS, DOT_ORDER } from './dots';
import { DURATION_ORDER } from './durations';
import { CONFUSION } from './confusion';
import { LIGOTE, tickLigote } from './ligote';
import { DAMAGE_MODIFIERS } from './modifiers';
import { decrement } from './stacks';
import { zeraoraAfterStatus, zeraoraStacks } from '../zeraora';


/** Une pose de statut en cours : les règles peuvent modifier le cumul ou le statut, ou l'annuler. */
export interface ApplyCtx {
  c: Combat;
  f: Fighter;
  who: Who;
  status: StatusId;
  /** Cumul effectivement posé (après Contestation, Grain Miracle…). */
  stacks: number;
  /** Cumul demandé à l'origine (Graine Herbe propage celui-ci). */
  requested: number;
}

/** Règle de pose : renvoie `true` pour annuler complètement la pose. */
export type ApplyRule = (x: ApplyCtx) => boolean | void;
/** Réaction après la pose (le cumul total du statut est passé en second). */
export type AfterApplyRule = (x: ApplyCtx, total: number) => void;

/** Comportement propre à un statut, appelé par le moteur à chaque étape de son cycle de vie. */
export interface StatusDef {
  /** Avant la mise à jour du cumul (ex. Ligoté enregistre la durée de chaque nouveau cumul). */
  beforeStack?: (x: ApplyCtx) => void;
  /** Juste après la mise à jour du cumul, avant l'événement « status ». */
  afterStack?: (x: ApplyCtx, total: number) => void;
}

/** Statuts qui ont un comportement de pose particulier. */
const STATUS_DEFS: Partial<Record<StatusId, StatusDef>> = {
  ligote: LIGOTE,
  confusion: CONFUSION,
};

/** Pose (ou retire, si négatif) des cumuls d'un statut sur un combattant. */
const BAD = new Set<StatusId>(['brulure', 'poison', 'vampigraine', 'paralysie', 'peur', 'confusion', 'sommeil', 'gel', 'etourdi', 'magma', 'attraction', 'maudit', 'ligote', 'tourmente', 'ratage', 'leurre']);

export function addStatus(c: Combat, f: Fighter, who: Who, status: StatusId, stacks: number): void {
  // Feuille Garde (Phyllali) : aucun statut négatif
  if (f === c.player && f.evoTalent === 'phyllali' && stacks > 0 && (BAD.has(status) || ((status === 'attaque' || status === 'defense') && stacks < 0))) { c.achAdd('feuilleGarde'); return; }
  if (f === c.player && f.evoTalent === 'phyllali' && (status === 'attaque' || status === 'defense') && stacks < 0) { c.achAdd('feuilleGarde'); return; }
  // Ligoté infligé au joueur : jamais plus de 2 cumuls
  if (f === c.player && status === 'ligote' && stacks > 0) { stacks = Math.min(stacks, 2 - (f.statuses.ligote ?? 0)); if (stacks <= 0) return; }
  if (f !== c.player && stacks > 0 && nemesisImmune(c, f as EnemyState, status)) return; // Némésis (Ascension 20)
  stacks = zeraoraStacks(c, f, status, stacks); // Absorb-Volt (Paralysie → Courant), Méga-Zeraora (+1 Courant)
  if (!stacks) return;
  const x: ApplyCtx = { c, f, who, status, stacks, requested: stacks };
  for (const rule of BEFORE_APPLY) if (rule(x)) return;
  STATUS_DEFS[x.status]?.beforeStack?.(x);
  const before = f.statuses[x.status] ?? 0;
  const v = before + x.stacks;
  // Multijoueur : on retient qui a posé le Poison, la Brûlure, la Vampigraine… sur cet ennemi
  if (typeof who === 'number' && x.stacks > 0 && DOT_ORDER.includes(x.status)) coopOf(c)?.markDot(who, x.status, before <= 0);
  if (v === 0) delete f.statuses[x.status];
  else f.statuses[x.status] = v;
  STATUS_DEFS[x.status]?.afterStack?.(x, v);
  for (const rule of AFTER_APPLY) rule(x, v);
  zeraoraAfterStatus(c, f, who, x.status, x.stacks, v); // Marques, paliers du Courant
  if (typeof who === 'number' && x.status === 'paralysie' && x.stacks > 0) c.achAdd('paralysie', x.stacks); // déblocage de Zeraora
  if (f === c.player && x.status === 'etincelle' && x.stacks > 0) c.achAdd('etincelles', x.stacks);
  if (f === c.player && c.noel && x.status === 'mue' && (f.statuses.mue ?? 0) >= 5) lightStar(c); // l'Étoile au sommet du sapin
  if (f === c.player && x.status === 'defense' && f.evoTalent === 'noctali') c.achPeak('lueurLunaire', f.statuses.defense ?? 0); // succès Noctali // succès des skins chromatiques
  // Turbo (Ningale / Ninjask) : à 4 Vitesse, elle est dépensée et la prochaine carte à 1 PA est gratuite
  if (f === c.player && c.ninja && x.status === 'vitesse') {
    while ((f.statuses.vitesse ?? 0) >= 4) {
      f.statuses.vitesse! -= 4;
      if (!f.statuses.vitesse) delete f.statuses.vitesse;
      c.ninjaFree++;
      c.events.push({ type: 'player-move', name: 'Turbo ! Ta prochaine carte à 1 PA est gratuite' });
    }
  }
  // Zorua : Escroquerie (un ennemi gagne de l'Attaque → toi aussi), Malice (chaque Tourmente posée → +1 Attaque)
  if (who !== 'player' && f !== c.player) {
    if (x.status === 'rancoeur' && x.stacks > 0) c.kitsuneCheck(f);
    if (x.status === 'attaque' && x.stacks > 0 && c.player.powers.escroquerie) addStatus(c, c.player, 'player', 'attaque', x.stacks * c.player.powers.escroquerie);
    // Synchro (Mentali) : un ennemi gagne de l'Attaque ou de la Défense → toi aussi
    if ((x.status === 'attaque' || x.status === 'defense') && x.stacks > 0 && c.player.evoTalent === 'mentali') { addStatus(c, c.player, 'player', x.status, x.stacks); c.achAdd('synchro', x.stacks); }
    if (x.status === 'tourmente' && x.stacks > 0 && c.player.powers.malice && c.phase === 'joueur') addStatus(c, c.player, 'player', 'attaque', c.player.powers.malice);
  }
}

/** Début du tour du porteur : Poison, Brûlure, Vampigraine (dans cet ordre), puis Ligoté. */
export function tickDots(c: Combat, f: Fighter, who: Who): void {
  for (const s of DOT_ORDER) {
    const n = f.statuses[s] ?? 0;
    if (n <= 0 || f.hp <= 0) continue;
    const def = DOT_DEFS[s] ?? {};
    // Multijoueur : sur un ennemi, ce sont les objets et talents de ceux qui ont posé le statut qui comptent
    // (et la Vampigraine soigne chacun d'eux)
    const co = typeof who === 'number' ? coopOf(c) : null;
    const owners = co?.dotOwners(who as number, s) ?? [];
    if (co && owners.length) {
      const each = <T>(fn: () => T): T[] => owners.map((o) => co.asPlayer(o, fn));
      if (def.replaceTick && each(() => def.replaceTick!(c, f, who, n)).some(Boolean)) continue;
      const hpBefore = f.hp;
      c.loseHp(f, who, n + Math.max(0, ...each(() => def.extraDamage?.(c, who) ?? 0)), s);
      const drained = Math.min(n, Math.max(0, hpBefore - f.hp));
      if (def.afterTick) for (const o of owners) if (co.playerAlive(o)) co.asPlayer(o, () => def.afterTick!(c, f, who, drained)); // un joueur K.O. ne récupère rien
      if (each(() => !!def.keepsStacks?.(c, who)).some(Boolean)) continue;
      decrement(f, s);
      continue;
    }
    if (def.replaceTick?.(c, f, who, n)) continue;
    const hpBefore = f.hp;
    c.loseHp(f, who, n + (def.extraDamage?.(c, who) ?? 0), s);
    const drained = Math.min(n, Math.max(0, hpBefore - f.hp));
    def.afterTick?.(c, f, who, drained);
    if (def.keepsStacks?.(c, who)) continue;
    decrement(f, s);
  }
  tickLigote(c, f, who);
}

/** Fin du tour du porteur : Confusion (minuteur propre), puis Paralysie, Peur, Attraction perdent 1 cumul. */
export function tickDurations(f: Fighter): void {
  CONFUSION.tick(f);
  for (const s of DURATION_ORDER) {
    const n = f.statuses[s] ?? 0;
    if (n <= 0) continue;
    decrement(f, s);
  }
}

/** Multiplicateurs de statuts sur un coup (Paralysie, Brûlure, Peur, murs), toujours dans le même ordre. */
export function applyDamageModifiers(dmg: number, attacker: Fighter, defender: Fighter): number {
  let d = dmg;
  for (const m of DAMAGE_MODIFIERS) d *= m(attacker, defender);
  return d;
}

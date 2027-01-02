// Statuts défensifs : Abri, Clonage, Épine, Ténacité.
import { isNemesis } from '../nemesis';
import type { Combat } from '../engine';
import type { EnemyState, Fighter, Who } from '../types';

/** Abri : le prochain coup subi est entièrement annulé. Renvoie true si le coup est absorbé. */
export function absorbWithAbri(c: Combat, f: Fighter, who: Who, amount: number): boolean {
  if (amount <= 0 || (f.statuses.abri ?? 0) <= 0) return false;
  f.statuses.abri! -= 1;
  if (!f.statuses.abri) delete f.statuses.abri;
  c.events.push(who === 'player' ? { type: 'player-move', name: 'Abri !' } : { type: 'enemy-move', uid: who as number, name: 'Abri !' });
  return true;
}

/** Clonage : la Protection persistante encaisse ce qui reste ; renvoie la part encaissée. */
export function absorbWithClone(f: Fighter, remaining: number): number {
  const clone = Math.min(f.statuses.clone ?? 0, remaining);
  if (clone > 0) { f.statuses.clone! -= clone; if (!f.statuses.clone) delete f.statuses.clone; }
  return clone > 0 ? clone : 0;
}

/** Épine : l'ennemi qui frappe le joueur se pique (à chaque coup). */
export function prickAttacker(c: Combat, e: EnemyState, uid: number): void {
  const thorns = c.player.statuses.epine ?? 0;
  if (thorns > 0 && e.hp > 0) c.dealDamage(e, uid, thorns, 'normal');
}

/** Ténacité : le joueur ne peut pas tomber K.O. avant son prochain tour. */
export function tenaceCap(f: Fighter, who: Who, amount: number): number {
  return who === 'player' && (f.statuses.tenace ?? 0) > 0 && amount >= f.hp ? Math.max(0, f.hp - 1) : amount;
}

/** Début du tour du joueur : la Ténacité retombe. */
export function expireTenace(c: Combat): void {
  if (c.player.statuses.tenace) {
    delete c.player.statuses.tenace;
    c.events.push({ type: 'status', target: 'player', status: 'tenace', stacks: -1 });
  }
}

/** Mue (Munja) : annule la prochaine perte de PV et perd un cumul (un par coup qui passe la Protection). */
export function absorbWithMue(c: Combat, f: Fighter, who: Who): boolean {
  if ((f.statuses.mue ?? 0) <= 0) return false;
  if (who === 'player' && c.ninja) return false; // Ningale : les Mues donnent de l'Attaque, elles n'annulent rien
  f.statuses.mue! -= who === 'player' && isNemesis(c, c.attacker) ? Math.min(2, f.statuses.mue!) : 1; // Némésis de Munja : chaque coup arrache 2 Mues
  if (!f.statuses.mue) delete f.statuses.mue;
  c.events.push({ type: 'status', target: who, status: 'mue', stacks: -1 });
  if (who === 'player') espritFrappeur(c);
  // Munja Noël : la Boule de Noël brisée gèle l'ennemi qui l'a brisée ; Sapin Illuminé : éclats sur tous les ennemis
  if (who === 'player' && c.noel) {
    const a = c.attacker;
    if (a && a.hp > 0) c.addStatus(a, a.uid, 'gel', 1);
    const tree = c.player.powers['sapin-illumine'] ?? 0;
    if (tree) for (const e of c.aliveEnemies()) c.dealDamage(e, e.uid, tree, 'normal');
  }
  // Pierre Nuit (Munja) : la dernière Mue perdue rend Intangible, une fois par combat
  if (who === 'player' && !c.player.statuses.mue && c.has('pierre-nuit') && !c.pierreNuit) {
    c.pierreNuit = true;
    c.relicFired('pierre-nuit', () => c.addStatus(c.player, 'player', 'intangible', 1));
  }
  if (who === 'player' && c.player.powers['carapace-vide']) c.gainBlock(c.player, 'player', c.player.powers['carapace-vide']); // Carapace Vide (Munja)
  c.events.push(who === 'player' ? { type: 'player-move', name: c.noel ? '🎄 Boule de Noël brisée !' : 'Mue !' } : { type: 'enemy-move', uid: who as number, name: 'Mue !' });
  return true;
}

/** Garde Mystik (Munja) : rien d'autre qu'une attaque ne peut lui faire perdre des PV. */
export function mysticGuard(c: Combat, who: Who): boolean {
  return who === 'player' && c.player.character === 'munja' && !c.ninja;
}

/** Esprit Frappeur (Munja) : l'ennemi qui brise une Mue ou déclenche la Ceinture Force subit des dégâts. */
export function espritFrappeur(c: Combat): void {
  const n = c.player.powers['esprit-frappeur'] ?? 0;
  const a = c.attacker;
  if (!n || !a || a.hp <= 0) return;
  c.events.push({ type: 'player-move', name: 'Esprit Frappeur !' });
  c.dealDamage(a, a.uid, n, 'normal');
}

// Petites fonctions pures partagées par le moteur de combat.
import type { Card, Effect, StatusId } from '../model';
import type { Fighter } from './types';

/** Technicien : +2 aux dégâts, à la Protection, aux soins et aux statuts (et dans les effets de Brisé). */
export function technicien(effects: Effect[]): Effect[] {
  return effects.map((e): Effect => {
    switch (e.kind) {
      case 'degats': case 'protection': case 'soin': return { ...e, amount: e.amount + 2 };
      case 'statut': return { ...e, stacks: e.stacks + (e.stacks < 0 ? -2 : 2) };
      case 'brise': case 'brise-tout': case 'selon-mur': return { ...e, protection: technicien(e.protection), lumiere: technicien(e.lumiere) };
      case 'degats-murs': return { ...e, per: e.per + 1 };
      default: return e;
    }
  });
}

/** Nom d'une carte sans le « + » de l'amélioration. */
export function baseName(name: string): string {
  return name.replace(/\+$/, '');
}

/** Cumul d'un statut sur un combattant ; le Magma compte comme de la Brûlure. */
export function stacksOf(f: Fighter, s: StatusId): number {
  return (f.statuses[s] ?? 0) + (s === 'brulure' ? f.statuses.magma ?? 0 : 0);
}

/** A au moins un statut négatif « classique » (pour les cartes « contre un ennemi sous statut »). */
export function hasAnyStatus(f: Fighter): boolean {
  const s = f.statuses;
  return ['poison', 'brulure', 'magma', 'vampigraine', 'paralysie', 'peur', 'confusion', 'sommeil', 'ligote'].some((k) => (s[k as StatusId] ?? 0) > 0);
}

/** Crée les cartes d'un deck de départ. */
export function makeDeck(defIds: string[]): Card[] {
  return defIds.map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
}

// Règles propres à certaines zones : météo des Terres Sauvages, règle bizarre de l'Ultra-Brèche.
import type { WeatherId } from '../core/weather';

/** Terres Sauvages (Galar) : une météo différente à chaque combat, qui dure tout le combat. */
export const WILD_WEATHERS: WeatherId[] = ['pluie', 'tempete-sable', 'neige'];

export type UltraRuleId = 'gravite-ultra' | 'soleil-noir' | 'lumiere-ultra' | 'nuit-aurorale';

/** Ultra-Brèche : une règle tirée au début de la zone ; elle décide aussi de la forme que prendra Necrozma. */
export const ULTRA_RULES: Record<UltraRuleId, { name: string; text: string; form: 'couchant' | 'aurore'; boss: string }> = {
  'gravite-ultra': { name: 'Gravité Ultra', form: 'couchant', boss: 'necrozma-couchant',
    text: 'Tu pioches 1 carte de plus à chaque tour, mais les ennemis commencent chaque combat avec 2 Attaque.' },
  'soleil-noir': { name: 'Soleil Noir', form: 'couchant', boss: 'necrozma-couchant',
    text: 'Toutes les attaques, les tiennes comme celles des ennemis, infligent 3 dégâts de plus par coup.' },
  'lumiere-ultra': { name: 'Lumière Ultra', form: 'aurore', boss: 'necrozma-aurore',
    text: 'Tous tes soins sont doublés, mais les ennemis commencent chaque combat avec 12 Protection.' },
  'nuit-aurorale': { name: 'Nuit Aurorale', form: 'aurore', boss: 'necrozma-aurore',
    text: 'À la fin de chaque tour, tous les Pokémon (toi compris) perdent 3 PV.' },
};

/** Règle de la run (tirée une fois, d'après la graine de la run). */
export function ultraRuleOf(seed: string): UltraRuleId {
  const ids = Object.keys(ULTRA_RULES) as UltraRuleId[];
  let h = 7;
  for (const ch of `${seed}:ultra`) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return ids[Math.abs(h) % ids.length];
}

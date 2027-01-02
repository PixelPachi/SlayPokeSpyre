// Ascension : 20 niveaux de difficulté, comme dans Slay the Spire. Chaque niveau garde tous ceux d'avant.
// On débloque le niveau suivant en apaisant Dialga Primal (aventure classique, en solo) au niveau le plus haut atteint.
export const MAX_ASC = 20;

export const ASC_LEVELS: { n: number; text: string }[] = [
  { n: 1, text: 'Plus de Pokémon dominants sur la carte.' },
  { n: 2, text: 'Les Pokémon sauvages frappent plus fort (+15 % de dégâts).' },
  { n: 3, text: 'Les Pokémon dominants frappent plus fort (+15 % de dégâts).' },
  { n: 4, text: 'Les gardiens frappent plus fort (+15 % de dégâts).' },
  { n: 5, text: 'Entre deux actes, tu ne récupères que 75 % des PV perdus.' },
  { n: 6, text: 'Tu commences la run blessé (90 % de tes PV).' },
  { n: 7, text: 'Les Pokémon sauvages sont plus résistants (+10 % de PV).' },
  { n: 8, text: 'Les Pokémon dominants sont plus résistants (+10 % de PV).' },
  { n: 9, text: 'Les gardiens sont plus résistants (+10 % de PV).' },
  { n: 10, text: 'Tu commences avec le Fardeau de l’Ascension : injouable, éphémère, impossible à oublier.' },
  { n: 11, text: 'Une place de baie en moins.' },
  { n: 12, text: 'Un Pokémon chromatique vaincu n’améliore plus une des capacités proposées.' },
  { n: 13, text: 'Les gardiens donnent 25 % de Pokédollars en moins.' },
  { n: 14, text: 'PV max réduits (−6 %).' },
  { n: 15, text: 'Le Centre Pokémon soigne moins (25 % des PV max au lieu de 30 %).' },
  { n: 16, text: 'Le Marché Kecleon est plus cher (+10 %).' },
  { n: 17, text: 'Les Pokémon sauvages commencent le combat avec +1 Attaque.' },
  { n: 18, text: 'Les Pokémon dominants commencent le combat avec +2 Attaque.' },
  { n: 19, text: 'Les gardiens commencent le combat avec +2 Attaque et 10 Protection.' },
  { n: 20, text: 'À la fin de l’acte 3, ta némésis (un gardien qui contre ton Pokémon) t’attend juste après le premier gardien.' },
];

/** Bonus d'Ascension pour un combat : dégâts en plus (fraction), PV en plus (fraction), Attaque et Protection de départ. */
export function ascCombat(asc: number, kind: 'normal' | 'elite' | 'boss'): { dmg: number; hp: number; atk: number; block: number } {
  const [d, h, a] = kind === 'boss' ? [4, 9, 19] : kind === 'elite' ? [3, 8, 18] : [2, 7, 17];
  return {
    dmg: asc >= d ? 0.15 : 0,
    hp: asc >= h ? 0.1 : 0,
    atk: asc >= a ? (kind === 'normal' ? 1 : 2) : 0,
    block: asc >= a && kind === 'boss' ? 10 : 0,
  };
}

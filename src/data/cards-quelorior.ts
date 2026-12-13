// Quelorior : il n'a qu'une seule carte à lui, Gribouille. Le reste de son deck vient de ce qu'il copie et des cartes neutres.
import type { CardDef } from '../core/model';
import { cardMaker } from './card-kit';

const c = cardMaker('quelorior', 'quel');

export const QUELORIOR_CARDS: CardDef[] = [
  // ——— Carte signature full art (bénédiction de Célébi) ———
  { ...c('inspiration', 'Inspiration', 'normal', 'technique', 'rare', 3, 'soi', [{ kind: 'inspiration' }], { cost: 2 }), fullArt: true, special: true },
  // Flambeur : attaque de départ qui rapporte des Pokédollars
  c('jackpot', 'Jackpot', 'normal', 'attaque', 'depart', 1, 'ennemi', [{ kind: 'degats', amount: 3 }, { kind: 'argent', amount: 5 }], { effects: [{ kind: 'degats', amount: 5 }, { kind: 'argent', amount: 8 }] }),
  // Atout : joue les 2 cartes du dessus de la pioche (deck de départ du Flambeur, trouvable sans skin)
  c('atout', 'Atout', 'normal', 'technique', 'rare', 2, 'soi', [{ kind: 'joue-pioche', count: 2 }], { cost: 1 }, ['epuisee']),
  // Tagueur de Rue : Gribouille qui reste dans le deck et « tague » la toile copiée (effet de tissage au choix)
  { ...c('gribouille-tag', 'Gribouille Taggué', 'normal', 'technique', 'depart', 0, 'ennemi', [{ kind: 'gribouille', enchant: false, tag: true }], { effects: [{ kind: 'gribouille', enchant: false, tag: true }], keywords: ['epuisee', 'innee', 'conservee'] }, ['epuisee']) },
  // Appel Ouvrières (Apireine) copié : petites Ouvrières ajoutées à la main
  { ...c('ouvriere', 'Ouvrière', 'insecte', 'attaque', 'depart', 0, 'ennemi', [{ kind: 'degats', amount: 4 }], { effects: [{ kind: 'degats', amount: 6 }] }, ['epuisee']), special: true },
  c('gribouille', 'Gribouille', 'normal', 'technique', 'depart', 0, 'ennemi', [{ kind: 'gribouille', enchant: false }], { effects: [{ kind: 'gribouille', enchant: true }] }, ['epuisee']),
];

// Crèmy (→ Charmilly) : ses sucreries (ornements posés comme les orbes du Défectueux) et ses crèmes.
// À l'acte 2, Crèmy évolue en Charmilly : on choisit sa crème (un passif chacune), et la sucrerie
// la plus posée pendant l'acte 1 devient son ornement favori (+1 à toutes ses valeurs).

export type OrnId = 'fraise' | 'baie' | 'coeur' | 'etoile' | 'trefle' | 'fleur' | 'ruban';
export type CremeId = 'vanille' | 'rubis' | 'matcha' | 'menthe' | 'citron' | 'salee' | 'melange-rubis' | 'melange-caramel' | 'tricolore';

export const ORN_IDS: OrnId[] = ['fraise', 'baie', 'coeur', 'etoile', 'trefle', 'fleur', 'ruban'];

export interface OrnDef {
  id: OrnId;
  name: string;
  icon: string;
  color: string;
  /** Texte de l'effet posé et de l'effet dégusté (valeurs de base). */
  pose: string;
  deguste: string;
}

export const ORNS: Record<OrnId, OrnDef> = {
  fraise: { id: 'fraise', name: 'Fraise en Sucre', icon: '🍓', color: '#ff6b81', pose: 'soigne 2 PV à la fin de ton tour', deguste: 'soigne 5 PV' },
  baie: { id: 'baie', name: 'Baie en Sucre', icon: '🫐', color: '#6f8cff', pose: '3 Protection à la fin de ton tour', deguste: '8 Protection' },
  coeur: { id: 'coeur', name: 'Cœur en Sucre', icon: '💗', color: '#ff7fc6', pose: '1 Attraction à un ennemi au hasard à la fin de ton tour', deguste: '3 dégâts par Attraction de l’ennemi le plus charmé' },
  etoile: { id: 'etoile', name: 'Étoile en Sucre', icon: '⭐', color: '#ffd23f', pose: '3 dégâts à un ennemi au hasard à la fin de ton tour', deguste: '6 dégâts à un ennemi au hasard' },
  trefle: { id: 'trefle', name: 'Trèfle en Sucre', icon: '🍀', color: '#3ecf6e', pose: '+1 PA au début de ton tour', deguste: '+1 PA et pioche 2 cartes' },
  fleur: { id: 'fleur', name: 'Fleur en Sucre', icon: '🌸', color: '#ff9e4f', pose: '2 Vampigraine à un ennemi au hasard à la fin de ton tour', deguste: '4 Vampigraine à tous les ennemis' },
  ruban: { id: 'ruban', name: 'Ruban en Sucre', icon: '🎀', color: '#b77cff', pose: 'ses dégâts augmentent de 4 à la fin de ton tour (commence à 6)', deguste: 'ses dégâts accumulés à l’ennemi qui a le moins de PV' },
};

export interface CremeDef {
  id: CremeId;
  name: string;
  /** Nom de la forme dans les sprites (PokeAPI). */
  sprite: string;
  color: string;
  passive: string;
  /** Recette de la Maison sous cette crème. */
  recette: string;
}

export const CREMES: CremeDef[] = [
  { id: 'vanille', name: 'Crème Vanille', sprite: 'vanilla-cream', color: '#f3d9c4', passive: 'Chaque combat commence avec une Étoile et une sucrerie de ton favori.', recette: 'Au début de ton tour, pose une sucrerie de ton favori.' },
  { id: 'rubis', name: 'Crème Rubis', sprite: 'ruby-cream', color: '#ff8fb1', passive: 'Chaque combat commence avec 2 Étoiles.', recette: 'Tes Étoiles infligent 3 dégâts de plus.' },
  { id: 'matcha', name: 'Crème Matcha', sprite: 'matcha-cream', color: '#a9d67a', passive: 'Chaque combat commence avec une Fleur et une Fraise.', recette: 'À la fin de ton tour, soigne 1 PV par sucrerie posée.' },
  { id: 'menthe', name: 'Crème Menthe', sprite: 'mint-cream', color: '#8fe3d8', passive: 'Chaque combat commence avec 2 Baies.', recette: 'Chaque sucrerie dégustée donne 4 Protection.' },
  { id: 'citron', name: 'Crème Citron', sprite: 'lemon-cream', color: '#f5e85a', passive: 'Chaque combat commence avec un Trèfle.', recette: 'Pioche 1 carte de plus au début de ton tour.' },
  { id: 'salee', name: 'Crème Salée', sprite: 'salted-cream', color: '#e9f1f4', passive: 'Un emplacement de sucrerie de plus ; chaque combat commence avec une Baie.', recette: 'L’effet posé de ta première sucrerie se déclenche deux fois.' },
  { id: 'melange-rubis', name: 'Mélange Rubis', sprite: 'ruby-swirl', color: '#ffb59c', passive: 'Chaque combat commence avec 2 Cœurs.', recette: 'Chaque Cœur dégusté donne aussi 2 Attraction à sa cible.' },
  { id: 'melange-caramel', name: 'Mélange Caramel', sprite: 'caramel-swirl', color: '#e6b47a', passive: 'Chaque combat commence avec un Ruban.', recette: 'Chaque sucrerie dégustée donne 1 Attaque.' },
  { id: 'tricolore', name: 'Mélange Tricolore', sprite: 'rainbow-swirl', color: '#f7d66b', passive: 'Chaque combat commence avec 3 sucreries au hasard.', recette: 'Au début de ton tour, pose une sucrerie au hasard.' },
];

/** Sucrerie (dans les sprites PokeAPI) de chaque ornement. */
export const ORN_SPRITE: Record<OrnId, string> = { fraise: 'strawberry-sweet', baie: 'berry-sweet', coeur: 'love-sweet', etoile: 'star-sweet', trefle: 'clover-sweet', fleur: 'flower-sweet', ruban: 'ribbon-sweet' };

/** N° de sprite d'une forme de Charmilly : 86900 + 10 × crème + sucrerie. */
export function charmillyDex(creme: CremeId, orn: OrnId): number {
  return 86900 + 10 * CREMES.findIndex((k) => k.id === creme) + ORN_IDS.indexOf(orn);
}

export const cremeDef = (id: CremeId | null | undefined): CremeDef | undefined => CREMES.find((k) => k.id === id);

/** Crème de Charmilly affichée sur les cartes (texte de Recette de la Maison). */
let shownCreme: CremeId | null = null;
export function setShownCreme(k: CremeId | null | undefined): void { shownCreme = k ?? null; }
export function currentCreme(): CremeId | null { return shownCreme; }

// Cartes signature des trois Pokémon des lacs (rencontre au début de l'acte 3) : le Savoir, l'Émotion et la Volonté.
import type { CardDef } from '../core/model';
import { cardMaker, draw, heal, pa, prot, st } from './card-kit';

const c = cardMaker('normal' as never, 'lac');

export const LAC_CARDS: CardDef[] = [
  // Créhelf, l'être du Savoir
  { ...c('savoir', 'Savoir de Créhelf', 'psy', 'technique', 'rare', 1, 'soi', [draw(3), pa(1)], { effects: [draw(4), pa(1)] }, ['epuisee']), fullArt: true, special: true },
  // Créfollet, l'être de l'Émotion
  { ...c('emotion', 'Émotion de Créfollet', 'psy', 'technique', 'rare', 1, 'tous', [st('attaque', -2, 'tous'), heal(6)], { effects: [st('attaque', -3, 'tous'), heal(10)] }, ['epuisee']), fullArt: true, special: true },
  // Créfadet, l'être de la Volonté
  { ...c('volonte', 'Volonté de Créfadet', 'psy', 'technique', 'rare', 1, 'soi', [prot(12), st('attaque', 2, 'soi')], { effects: [prot(16), st('attaque', 3, 'soi')] }, ['epuisee']), fullArt: true, special: true },
];

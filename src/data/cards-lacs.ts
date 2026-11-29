// Cartes signature des trois Pokémon des lacs (rencontre au début de l'acte 3) : le Savoir, l'Émotion et la Volonté.
import type { CardDef } from '../core/model';
import { cardMaker, heal, power, st } from './card-kit';

const c = cardMaker('normal' as never, 'lac');

export const LAC_CARDS: CardDef[] = [
  // Créhelf, l'être du Savoir
  { ...c('savoir', 'Savoir de Créhelf', 'psy', 'talent', 'rare', 2, 'soi', [power('savoir-crehelf', 1)], { cost: 1 }), fullArt: true, special: true },
  // Créfollet, l'être de l'Émotion
  { ...c('emotion', 'Émotion de Créfollet', 'psy', 'technique', 'rare', 0, 'tous', [st('attaque', -2, 'tous'), heal(6)], { effects: [st('attaque', -3, 'tous'), heal(10)] }, ['epuisee', 'innee']), fullArt: true, special: true },
  // Créfadet, l'être de la Volonté
  { ...c('volonte', 'Volonté de Créfadet', 'psy', 'talent', 'rare', 3, 'soi', [power('volonte-crefadet', 1)], { cost: 2 }), fullArt: true, special: true },
];

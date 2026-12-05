// Zorua : cartes de départ (Imposteur, Tricherie, Tourmente).
import type { CardDef } from '../core/model';
import { cardMaker, dmg, prot, st } from './card-kit';

const c = cardMaker('zorua', 'zor');

export const ZORUA_CARDS: CardDef[] = [
  c('tricherie', 'Tricherie', 'tenebres', 'attaque', 'depart', 1, 'ennemi', [dmg(4, { attaqueCible: true })], { effects: [dmg(7, { attaqueCible: true })] }),
  c('tourmente', 'Tourmente', 'tenebres', 'technique', 'depart', 1, 'ennemi', [prot(3), st('tourmente', 1)], { effects: [prot(6), st('tourmente', 1)] }),
  // Déguisement en Pijako (accueil de la Guilde) : ses deux capacités
  { ...c('babil', 'Babil', 'normal', 'technique', 'depart', 1, 'soi', [{ kind: 'copie' }], { cost: 0 }), special: true },
  { ...c('chant-canon', 'Chant Canon', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(3, { cumul: 3 })], { effects: [dmg(5, { cumul: 3 })] }), special: true },
  c('possessif', 'Possessif', 'tenebres', 'technique', 'depart', 0, 'soi', [], { keywords: ['imposteur', 'innee'] }, ['imposteur']),
];

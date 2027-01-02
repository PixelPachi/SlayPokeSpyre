// Rencontre de Spiritomb (avec la Clé de Voûte) : carte full art et malédiction.
import type { CardDef } from '../core/model';
import { dmg, draw } from './card-kit';

export const SPIRITOMB_CARDS: CardDef[] = [
  {
    id: 'n-deferlement-ames', name: 'Déferlement d’Âmes', character: 'normal', pokeType: 'spectre', category: 'attaque', rarity: 'rare',
    cost: 2, target: 'tous', effects: [dmg(15), draw(2)], upgrade: { effects: [dmg(20), draw(2)] }, keywords: ['epuisee'], fullArt: true, special: true,
  },
  // Malédiction impossible à retirer : tant qu'elle est en main, chaque carte jouée coûte 2 PV
  {
    id: 'ame-tourmentee', name: 'Âme Tourmentée', character: 'normal', pokeType: 'spectre', category: 'statut', rarity: 'depart',
    cost: 0, target: 'soi', effects: [], keywords: ['injouable'], upgrade: {}, special: true,
  },
];
/** Cartes qu'on ne peut jamais retirer du deck. */
export const UNREMOVABLE = ['ame-tourmentee', 'fardeau-ascension'];

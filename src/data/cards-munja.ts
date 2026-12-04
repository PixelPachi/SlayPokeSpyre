// Munja : 1 PV, jamais plus. Garde Mystik le protège de tout ce qui n'est pas une attaque ;
// la Mue (statut) annule la prochaine perte de PV. Faux-Chage ne met jamais K.O., Dépit copie la Protection annoncée.
import type { CardDef } from '../core/model';
import { cardMaker, dmg, power, st } from './card-kit';

const c = cardMaker('munja', 'mun');

export const MUNJA_CARDS: CardDef[] = [
  // ——— Deck de départ ———
  c('griffe', 'Griffe', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(4)], { effects: [dmg(6)] }),
  c('mue', 'Mue', 'insecte', 'technique', 'depart', 1, 'soi', [st('mue', 1, 'soi')], { cost: 0 }, ['epuisee']),
  // Mue rendue Innée par la Photo Encadrée (événement de l'acte 2)
  { ...c('mue-innee', 'Mue', 'insecte', 'technique', 'depart', 1, 'soi', [st('mue', 1, 'soi')], { cost: 0 }, ['epuisee', 'innee']), special: true },
  c('faux-chage', 'Faux-Chage', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(10, { nonLetal: true })], { effects: [dmg(14, { nonLetal: true })] }),
  c('depit', 'Dépit', 'spectre', 'technique', 'depart', 1, 'ennemi', [{ kind: 'copie-protection' }], { cost: 0 }),
  // ——— Carte signature full art (bénédiction de Célébi) ———
  { ...c('eclosion-fantome', 'Éclosion Fantôme', 'spectre', 'talent', 'rare', 2, 'soi', [power('eclosion-fantome', 1)], { cost: 1 }), fullArt: true, special: true },
];

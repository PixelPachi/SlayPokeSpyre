// Munja : 1 PV, jamais plus. Garde Mystik le protège de tout ce qui n'est pas une attaque ;
// la Mue (statut) annule la prochaine perte de PV. Faux-Chage ne met jamais K.O., Dépit copie la Protection annoncée.
import type { CardDef } from '../core/model';
import { cardMaker, dmg, power, st } from './card-kit';
import type { Effect } from '../core/model';

const c = cardMaker('munja', 'mun');

export const MUNJA_CARDS: CardDef[] = [
  // ——— Deck de départ ———
  c('griffe', 'Griffe', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(4)], { effects: [dmg(6)] }),
  c('mue', 'Mue', 'insecte', 'technique', 'depart', 1, 'soi', [st('mue', 1, 'soi')], { cost: 0 }, ['epuisee']),
  // Mue rendue Innée par la Photo Encadrée (événement de l'acte 2)
  { ...c('mue-innee', 'Mue', 'insecte', 'technique', 'depart', 1, 'soi', [st('mue', 1, 'soi')], { cost: 0 }, ['epuisee', 'innee']), special: true },
  c('faux-chage', 'Faux-Chage', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(10, { nonLetal: true })], { effects: [dmg(14, { nonLetal: true })] }),
  c('depit', 'Dépit', 'spectre', 'technique', 'depart', 1, 'ennemi', [{ kind: 'copie-protection' }], { cost: 0 }),
  // ——— Cartes épuisées : récupération ———
  c('tour-de-magie', 'Tour de Magie', 'psy', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'choix-epuisement' }], { cost: 0 }, ['epuisee']),
  c('exuviation', 'Exuviation', 'insecte', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'epuise-choix', count: 1 }, st('attaque', 5, 'soi'), st('defense', -5, 'soi')],
    { effects: [{ kind: 'epuise-choix', count: 1 }, st('attaque', 5, 'soi'), st('defense', -2, 'soi')] }, ['epuisee']),
  c('hantise', 'Hantise', 'spectre', 'technique', 'commune', 0, 'soi', [{ kind: 'hantise', count: 2 }], { effects: [{ kind: 'hantise', count: 3 }] }),
  // ——— Cartes épuisées : puissance selon la pile ———
  c('chatiment-spectral', 'Châtiment Spectral', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { parEpuisee: 3 })],
    { effects: [dmg(5, { parEpuisee: 3 }), { kind: 'copie-epuisement', count: 1 }] }),
  c('hurlement-outre-tombe', 'Hurlement d’Outre-Tombe', 'spectre', 'technique', 'commune', 1, 'soi', [{ kind: 'protection-par-epuisee', per: 2 }],
    { effects: [{ kind: 'protection-par-epuisee', per: 3 }, { kind: 'copie-epuisement', count: 2 }] }),
  c('voile-nocturne', 'Voile Nocturne', 'spectre', 'talent', 'rare', 2, 'soi', [power('voile-nocturne', 1)],
    { effects: [power('voile-nocturne', 1), st('mue', 1, 'soi')], keywords: ['innee'] }),
  // ——— Sacrifice et nettoyage du deck ———
  c('ombre-rampante', 'Ombre Rampante', 'spectre', 'attaque', 'commune', 0, 'ennemi', [dmg(7), { kind: 'epuise-choix', count: 1 }],
    { effects: [dmg(7, { parEpuisee: 2 }), { kind: 'epuise-choix', count: 1 }] }),
  c('feu-follet', 'Feu Follet', 'feu', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'epuise-statuts', burn: 3 }], { effects: [{ kind: 'epuise-statuts', burn: 4 }] }),
  c('danse-lames', 'Danse Lames', 'spectre', 'talent', 'peu-commune', 1, 'soi', [power('danse-lames', 1)], { cost: 0, effects: [power('danse-lames', 2)] }),
  c('lien-du-destin', 'Lien du Destin', 'spectre', 'technique', 'rare', 2, 'ennemi', [{ kind: 'lien-destin', min: 15 } as Effect], { effects: [{ kind: 'lien-destin', min: 10 }] }, ['epuisee']),
  // ——— Carte signature full art (bénédiction de Célébi) ———
  { ...c('eclosion-fantome', 'Éclosion Fantôme', 'spectre', 'talent', 'rare', 2, 'soi', [power('eclosion-fantome', 1)], { cost: 1 }), fullArt: true, special: true },
];

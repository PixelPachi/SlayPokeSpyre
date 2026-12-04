// Munja : 1 PV, jamais plus. Garde Mystik le protège de tout ce qui n'est pas une attaque ;
// la Mue (statut) annule la prochaine perte de PV. Faux-Chage ne met jamais K.O., Dépit copie la Protection annoncée.
import type { CardDef } from '../core/model';
import { cardMaker, dmg, multi, power, prot, st } from './card-kit';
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
  c('tour-de-magie', 'Tour de Magie', 'psy', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'echange-epuisement', count: 1 }], { effects: [{ kind: 'echange-epuisement', count: 2 }] }),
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
  // ——— Deuxième vague ———
  c('griffe-ombre', 'Griffe Ombre', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(8, { seuilEpuisee: { min: 3, amount: 14 } })], { effects: [dmg(11, { seuilEpuisee: { min: 3, amount: 18 } })] }),
  c('vole-vie', 'Vole-Vie', 'insecte', 'attaque', 'commune', 1, 'ennemi', [dmg(6), prot(6)], { effects: [dmg(9), prot(9)] }),
  c('croix-fantome', 'Croix Fantôme', 'insecte', 'attaque', 'peu-commune', 2, 'ennemi', [multi(10, 2), { kind: 'epuise-defausse-hasard', count: 1 }], { effects: [multi(13, 2), { kind: 'epuise-defausse-hasard', count: 1 }] }),
  c('ball-ombre', 'Ball’Ombre', 'spectre', 'attaque', 'peu-commune', 2, 'tous', [dmg(12), st('peur', 2, 'tous')], { effects: [dmg(16), st('peur', 2, 'tous')] }, ['epuisee']),
  c('hantise-giratina', 'Hantise Giratina', 'spectre', 'attaque', 'rare', 3, 'ennemi', [{ kind: 'degats-differes', amount: 22, name: 'Hantise Giratina' }, st('intangible', 1, 'soi')],
    { effects: [{ kind: 'degats-differes', amount: 30, name: 'Hantise Giratina' }, st('intangible', 1, 'soi')] }),
  c('vantardise', 'Vantardise', 'tenebres', 'technique', 'commune', 1, 'soi', [{ kind: 'epuise-choix', count: 1, draw: 2 }], { effects: [{ kind: 'epuise-choix', count: 1, draw: 3 }] }),
  c('reflet', 'Reflet', 'normal', 'technique', 'commune', 1, 'ennemi', [prot(7), { kind: 'mue-si-multi', amount: 1 }], { effects: [prot(10), { kind: 'mue-si-multi', amount: 1 }] }),
  c('onde-trouble', 'Onde Trouble', 'spectre', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'onde-folie', pct: 50 }], { cost: 0 }, ['epuisee']),
  c('rancune', 'Rancune', 'spectre', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'epuise-defausse', count: 3, block: 4 }], { effects: [{ kind: 'epuise-defausse', count: 3, block: 6 }] }),
  c('tenacite', 'Ténacité', 'normal', 'technique', 'rare', 1, 'soi', [st('tenace', 1, 'soi'), { kind: 'mue-differee', amount: 2 }], { cost: 0 }),
  // ——— Troisième vague ———
  c('abri', 'Abri', 'normal', 'technique', 'rare', 3, 'soi', [st('abri-total', 1, 'soi')], { cost: 2 }, ['epuisee', 'eternelle']),
  c('jet-de-sable', 'Jet de Sable', 'sol', 'talent', 'commune', 1, 'soi', [power('jet-de-sable', 1)], { cost: 0 }),
  c('malediction', 'Malédiction', 'spectre', 'talent', 'peu-commune', 2, 'soi', [{ kind: 'perte-pv-pct', pct: 50 }, power('malediction', 6)],
    { effects: [{ kind: 'perte-pv-pct', pct: 50 }, power('malediction', 8)] }),
  c('larcin', 'Larcin', 'tenebres', 'talent', 'rare', 2, 'soi', [power('larcin', 1)], { keywords: ['innee'] }),
  c('esprit-frappeur', 'Esprit Frappeur', 'spectre', 'talent', 'rare', 3, 'soi', [power('esprit-frappeur', 30)], { cost: 2 }),
  { ...c('mauvais-reve', 'Mauvais Rêve', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(9, { siAffaibli: true })], { effects: [dmg(12, { siAffaibli: true })] }),
    onExhaust: [{ kind: 'recupere-epuisee', count: 1 }] },
  { ...c('levikinesie', 'Lévikinésie', 'psy', 'technique', 'peu-commune', 2, 'ennemi', [st('confusion', 6)], { cost: 1 }),
    onExhaust: [st('confusion', 4, 'tous')] },
  // ——— Carte signature full art (bénédiction de Célébi) ———
  { ...c('eclosion-fantome', 'Éclosion Fantôme', 'spectre', 'talent', 'rare', 2, 'soi', [power('eclosion-fantome', 1)], { cost: 1 }), fullArt: true, special: true },
];

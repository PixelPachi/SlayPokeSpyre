// M. Mime : il pose des murs (Protection, Mur Lumière), les brise pour des effets puissants (Brisé),
// et son talent Technicien renforce de 2 toutes les valeurs des cartes à 0 PA.
import type { CardDef, Effect } from '../core/model';
import { cardMaker, dmg, draw, heal, multi, pa, power, prot, st, wall } from './card-kit';

const c = cardMaker('mime', 'mime');
/** Brisé : brise ton mur le plus usé ; l'effet dépend du mur brisé. */
const brise = (protection: Effect[], lumiere: Effect[]): Effect => ({ kind: 'brise', protection, lumiere });
const sousMur = { requires: { mur: true } };
/** Brisé qui vise un mur précis. */
const briseMur = (mur: 'mur-protection' | 'mur-lumiere', subs: Effect[]): Effect => ({ kind: 'brise', mur, protection: mur === 'mur-protection' ? subs : [], lumiere: mur === 'mur-lumiere' ? subs : [] });
/** Brisé avec le même effet quel que soit le mur brisé. */
const briseUn = (fx: Effect[]): Effect => brise(fx, fx);
const briseTout = (protection: Effect[], lumiere: Effect[]): Effect => ({ kind: 'brise-tout', protection, lumiere });
/** Effet de chaque mur actif, sans le briser. */
const selonMur = (protection: Effect[], lumiere: Effect[]): Effect => ({ kind: 'selon-mur', protection, lumiere });
const prolonge = (amount: number): Effect => ({ kind: 'prolonge-murs', amount });
const degatsMurs = (per: number): Effect => ({ kind: 'degats-murs', per });
const murManquant: Effect = { kind: 'mur-manquant' };

export const MIME_CARDS: CardDef[] = [
  // ——— Signature (Célébi) : le grand numéro de pantomime ———
  { ...c('grand-numero', 'Grand Numéro', 'psy', 'attaque', 'rare', 2, 'tous', [wall('mur-protection'), wall('mur-lumiere'), degatsMurs(2)], { cost: 1 }, ['epuisee']), fullArt: true, special: true },
  // ——— Deck de départ ———
  c('torgnoles', 'Torgnoles', 'normal', 'attaque', 'depart', 1, 'ennemi', [multi(3, 2)], { effects: [multi(4, 2)] }),
  c('protection', 'Protection', 'normal', 'technique', 'depart', 1, 'soi', [wall('mur-protection')], { cost: 0 }),
  c('mur-lumiere', 'Mur Lumière', 'psy', 'technique', 'depart', 1, 'soi', [wall('mur-lumiere')], { cost: 0 }),
  // ——— Communes ———
  c('choc-mental', 'Choc Mental', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(7, { siMur: 2 }), st('confusion', 1)], { effects: [dmg(10, { siMur: 2 }), st('confusion', 1)] }),
  c('bluff', 'Bluff', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(2), st('peur', 1)], { effects: [dmg(4), st('peur', 1)] }, ['innee', 'epuisee']),
  c('bouclier', 'Bouclier', 'psy', 'technique', 'commune', 0, 'soi', [prot(3)], { effects: [prot(5)] }),
  c('brise-mur', 'Casse-Brique', 'combat', 'attaque', 'commune', 1, 'ennemi', [dmg(7), briseUn([dmg(8)])], { effects: [dmg(10), briseUn([dmg(10)])] }),
  c('eclats-verre', 'Éclats de Verre', 'psy', 'technique', 'commune', 0, 'tous', [briseUn([dmg(5)])], { effects: [briseUn([dmg(8)])] }),
  c('vibra-soin', 'Vibra Soin', 'fee', 'technique', 'commune', 1, 'soi', [heal(6)], { effects: [heal(9)] }, ['epuisee']),
  c('rune-protect', 'Rune Protect', 'normal', 'technique', 'commune', 1, 'soi', [wall('mur-lumiere'), { kind: 'purge' }], { cost: 0 }),
  // ——— Peu communes ———
  { ...c('choc-psy', 'Choc Psy', 'psy', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(12)], { effects: [dmg(16)] }), ...sousMur },
  { ...c('mimique', 'Mimique', 'normal', 'technique', 'peu-commune', 1, 'soi', [draw(3)], { cost: 0 }), ...sousMur },
  c('encore', 'Encore', 'normal', 'technique', 'peu-commune', 0, 'ennemi', [st('paralysie', 1)], { effects: [st('paralysie', 2)] }, ['epuisee']),
  c('copie', 'Copie', 'normal', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'copie' }], { keywords: [] }, ['epuisee']),
  c('voile-miroir', 'Voile Miroir', 'psy', 'attaque', 'peu-commune', 2, 'tous', [dmg(8), briseUn([st('peur', 2, 'tous')])], { effects: [dmg(11), briseUn([st('peur', 2, 'tous')])] }),
  { ...c('psyko', 'Psyko', 'psy', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(14), st('confusion', 1)], { effects: [dmg(19), st('confusion', 1)] }), ...sousMur },
  c('reflet-magik', 'Reflet Magik', 'psy', 'technique', 'peu-commune', 1, 'soi', [wall('mur-protection'), draw(1)], { cost: 0 }),
  // ——— Rares ———
  c('vague-psy', 'Vague Psy', 'psy', 'attaque', 'rare', 2, 'ennemi', [dmg(16), briseMur('mur-protection', [pa(2)])], { effects: [dmg(22), briseMur('mur-protection', [pa(2)])] }),
  c('grand-mur', 'Grand Mur', 'psy', 'technique', 'rare', 2, 'soi', [wall('mur-protection'), wall('mur-lumiere')], { cost: 1 }, ['epuisee']),
  c('pantomime', 'Pantomime', 'fee', 'talent', 'rare', 1, 'soi', [power('pantomime', 1)], { cost: 0 }),
  // ——— Cartes classiques (capacités que M. Mime apprend dans les jeux) ———
  c('rafale-psy', 'Rafale Psy', 'psy', 'attaque', 'commune', 1, 'tous', [dmg(5, { siMur: 2 }), st('confusion', 1, 'tous')], { effects: [dmg(7, { siMur: 2 }), st('confusion', 1, 'tous')] }),
  c('poing-de-feu', 'Poing de Feu', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { siMur: 3 }), st('brulure', 1)], { effects: [dmg(9, { siMur: 3 }), st('brulure', 2)] }),
  c('poing-glace', 'Poing Glace', 'glace', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { siMur: 3 }), st('gel', 1)], { effects: [dmg(9, { siMur: 3 }), st('gel', 1)] }),
  c('poing-eclair', 'Poing Éclair', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { siMur: 3 }), st('paralysie', 1)], { effects: [dmg(9, { siMur: 3 }), st('paralysie', 1)] }),
  c('vampibaiser', 'Vampibaiser', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { drain: true, siMur: 2 })], { effects: [dmg(9, { drain: true, siMur: 2 })] }),
  c('rayon-charge', 'Rayon Chargé', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('attaque', 1, 'soi')], { effects: [dmg(8), st('attaque', 1, 'soi')] }),
  c('feu-ensorcele', 'Feu Ensorcelé', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(7), st('attaque', -1)], { effects: [dmg(10), st('attaque', -1)] }),
  c('tour-de-magie', 'Tour de Magie', 'psy', 'technique', 'commune', 0, 'soi', [draw(2)], { effects: [draw(3)] }, ['epuisee']),
  c('ball-ombre', 'Ball’Ombre', 'spectre', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(13, { siMur: 4 }), st('defense', -1)], { effects: [dmg(17, { siMur: 4 }), st('defense', -1)] }),
  c('eco-sphere', 'Éco-Sphère', 'plante', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(14, { siMur: 4 })], { effects: [dmg(19, { siMur: 4 })] }),
  c('machination', 'Machination', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [st('attaque', 2, 'soi')], { effects: [st('attaque', 3, 'soi')] }, ['epuisee']),
  c('plenitude', 'Plénitude', 'psy', 'technique', 'peu-commune', 1, 'soi', [st('attaque', 1, 'soi'), st('defense', 1, 'soi')], { cost: 0 }, ['epuisee']),
  c('clonage', 'Clonage', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'perte-pv', amount: 5 }, { kind: 'clone', amount: 15 }], { effects: [{ kind: 'perte-pv', amount: 5 }, { kind: 'clone', amount: 20 }] }),
  c('exploforce', 'Exploforce', 'combat', 'attaque', 'rare', 2, 'ennemi', [dmg(22, { siMur: 6 })], { effects: [dmg(28, { siMur: 6 })] }, ['ephemere']),
  c('force-ajoutee', 'Force Ajoutée', 'psy', 'attaque', 'rare', 2, 'ennemi', [dmg(6, { parSoi: 'attaque', parSoiX: 3 })], { effects: [dmg(9, { parSoi: 'attaque', parSoiX: 4 })] }),
  c('champ-psychique', 'Champ Psychique', 'psy', 'technique', 'rare', 1, 'soi', [{ kind: 'meteo', id: 'champ-psychique', turns: 5 }, draw(1)], { cost: 0 }),
  // ——— Nouvelle vague : murs, Brisé selon le mur, Technicien ———
  c('gifle-verre', 'Gifle de Verre', 'psy', 'attaque', 'commune', 0, 'ennemi', [dmg(2), briseUn([draw(1)])], { effects: [dmg(4), briseUn([draw(1)])] }),
  c('paroi-psy', 'Paroi Psy', 'psy', 'technique', 'commune', 1, 'soi', [wall('mur-lumiere'), prot(4)], { effects: [wall('mur-lumiere'), prot(7)] }),
  c('barricade', 'Barricade', 'normal', 'technique', 'commune', 1, 'soi', [wall('mur-protection'), prot(4)], { effects: [wall('mur-protection'), prot(7)] }),
  c('coup-de-coude', 'Coup de Coude', 'combat', 'attaque', 'commune', 1, 'ennemi', [dmg(8), selonMur([dmg(4)], [draw(1)])], { effects: [dmg(11), selonMur([dmg(5)], [draw(1)])] }),
  c('ecras-face', 'Écras’Face', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(4)], { effects: [dmg(6)] }),
  c('pas-de-cote', 'Pas de Côté', 'fee', 'technique', 'commune', 0, 'soi', [prot(3), selonMur([], [draw(1)])], { effects: [prot(5), selonMur([], [draw(1)])] }),
  c('charme', 'Doux Charme', 'fee', 'technique', 'commune', 0, 'ennemi', [st('attaque', -2)], { effects: [st('attaque', -3)] }, ['epuisee']),
  { ...c('geste-invisible', 'Geste Invisible', 'normal', 'technique', 'commune', 0, 'soi', [selonMur([prot(3)], [draw(1)])], { effects: [selonMur([prot(5)], [draw(2)])] }), ...sousMur },
  c('eclat-miroir', 'Éclat de Miroir', 'psy', 'attaque', 'commune', 1, 'tous', [dmg(4), briseUn([st('confusion', 1, 'tous')])], { effects: [dmg(6), briseUn([st('confusion', 1, 'tous')])] }),
  c('renfort', 'Renfort', 'normal', 'technique', 'commune', 1, 'soi', [prolonge(2), prot(5)], { effects: [prolonge(2), prot(8)] }),
  c('coup-epaule', 'Coup d’Épaule', 'combat', 'attaque', 'commune', 1, 'ennemi', [dmg(9), briseUn([prot(6)])], { effects: [dmg(12), briseUn([prot(8)])] }),
  c('mastic', 'Mastic', 'normal', 'technique', 'commune', 0, 'soi', [prolonge(1), prot(2)], { effects: [prolonge(2), prot(3)] }),
  c('rideau-scene', 'Rideau de Scène', 'fee', 'technique', 'commune', 1, 'soi', [wall('mur-lumiere'), draw(1)], { cost: 0 }),
  c('balayette', 'Balayette', 'combat', 'attaque', 'commune', 1, 'tous', [dmg(5), selonMur([st('attaque', -1, 'tous')], [prot(4)])], { effects: [dmg(7), selonMur([st('attaque', -1, 'tous')], [prot(6)])] }),
  c('feuille-magik', 'Feuille Magik', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(8), selonMur([], [dmg(3)])], { effects: [dmg(11), selonMur([], [dmg(4)])] }),
  c('danse-folle', 'Danse-Folle', 'psy', 'technique', 'commune', 1, 'tous', [st('confusion', 1, 'tous')], { cost: 0 }),
  c('double-baffe', 'Double Baffe', 'normal', 'attaque', 'peu-commune', 0, 'ennemi', [multi(2, 2)], { effects: [multi(3, 2)] }),
  c('bris-glace', 'Bris de Glace', 'psy', 'attaque', 'peu-commune', 1, 'ennemi', [briseTout([dmg(10)], [dmg(10)])], { effects: [briseTout([dmg(14)], [dmg(14)])] }),
  { ...c('effet-rebond', 'Effet Rebond', 'psy', 'technique', 'peu-commune', 1, 'soi', [selonMur([prot(8)], [draw(2)])], { effects: [selonMur([prot(11)], [draw(3)])] }), ...sousMur },
  c('mortier', 'Mortier', 'normal', 'technique', 'peu-commune', 1, 'soi', [prolonge(3), draw(1)], { cost: 0 }),
  c('echo-vitre', 'Écho Vitré', 'psy', 'technique', 'peu-commune', 0, 'soi', [briseMur('mur-lumiere', [draw(2)])], { effects: [briseMur('mur-lumiere', [draw(3)])] }),
  c('brise-ecran', 'Brise-Écran', 'psy', 'attaque', 'peu-commune', 0, 'ennemi', [briseUn([dmg(3), draw(1)])], { effects: [briseUn([dmg(5), draw(1)])] }),
  c('miroir-brise', 'Miroir Brisé', 'psy', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10), briseUn([st('gel', 1)])], { effects: [dmg(14), briseUn([st('gel', 1)])] }),
  c('poussee-murale', 'Poussée Murale', 'combat', 'attaque', 'peu-commune', 2, 'ennemi', [degatsMurs(2)], { effects: [degatsMurs(3)] }),
  c('garde-large', 'Garde Large', 'normal', 'technique', 'peu-commune', 2, 'tous', [wall('mur-protection'), st('attaque', -1, 'tous')], { cost: 1 }),
  c('prevention', 'Prévention', 'normal', 'technique', 'peu-commune', 1, 'soi', [murManquant, prot(3)], { effects: [murManquant, prot(6)] }),
  c('prisme-eclate', 'Prisme Éclaté', 'psy', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5), briseMur('mur-lumiere', [dmg(9), draw(1)])], { effects: [dmg(7), briseMur('mur-lumiere', [dmg(12), draw(1)])] }),
  c('briseur-garde', 'Briseur de Garde', 'combat', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5), briseMur('mur-protection', [dmg(6), prot(8)])], { effects: [dmg(7), briseMur('mur-protection', [dmg(8), prot(11)])] }),
  c('onde-vitree', 'Onde Vitrée', 'psy', 'attaque', 'peu-commune', 1, 'tous', [degatsMurs(1)], { effects: [degatsMurs(2)] }),
  c('eclat-magique', 'Lueur Féerique', 'fee', 'attaque', 'peu-commune', 2, 'tous', [dmg(9), selonMur([], [dmg(5)])], { effects: [dmg(12), selonMur([], [dmg(7)])] }),
  c('permuforce', 'Permuforce', 'psy', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'vol-attaque', amount: 2 }], { effects: [{ kind: 'vol-attaque', amount: 3 }] }, ['epuisee']),
  c('permugarde', 'Permugarde', 'psy', 'technique', 'peu-commune', 1, 'soi', [st('defense', 2, 'soi')], { effects: [st('defense', 3, 'soi')] }, ['epuisee']),
  c('recyclage', 'Recyclage', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'recupere-epuisee', count: 1 }], { cost: 0 }),
  c('maconnerie', 'Maçonnerie', 'normal', 'talent', 'rare', 1, 'soi', [power('maconnerie', 1)], { cost: 0 }),
  c('vitrail', 'Vitrail', 'psy', 'talent', 'rare', 1, 'soi', [power('vitrail', 1)], { cost: 0 }),
  c('scene-ouverte', 'Scène Ouverte', 'fee', 'talent', 'rare', 1, 'soi', [power('scene-ouverte', 1)], { cost: 0 }),
  c('reconstruction', 'Reconstruction', 'psy', 'talent', 'rare', 2, 'soi', [power('reconstruction', 1)], { cost: 1 }),
  c('effondrement', 'Effondrement', 'combat', 'attaque', 'rare', 2, 'tous', [briseTout([dmg(12)], [dmg(12)])], { effects: [briseTout([dmg(16)], [dmg(16)])] }),
  c('forteresse', 'Forteresse', 'psy', 'technique', 'rare', 2, 'soi', [murManquant, murManquant, prolonge(2)], { cost: 1 }, ['epuisee']),
  { ...c('grand-numero', 'Grand Numéro', 'psy', 'technique', 'rare', 0, 'soi', [selonMur([pa(1)], [draw(2)]), prolonge(1)], { effects: [selonMur([pa(2)], [draw(3)]), prolonge(1)] }, ['epuisee']), ...sousMur },
  c('double-vitrage', 'Double Vitrage', 'psy', 'talent', 'rare', 2, 'soi', [power('double-vitrage', 1)], { cost: 1 }),
  c('mur-invisible', 'Mur Invisible', 'normal', 'talent', 'rare', 2, 'soi', [power('mur-invisible', 1)], { cost: 1 }),
  c('rideau-final', 'Rideau Final', 'fee', 'attaque', 'rare', 3, 'ennemi', [degatsMurs(4), briseTout([pa(1)], [draw(2)])], { effects: [degatsMurs(5), briseTout([pa(1)], [draw(2)])] }),
  // ——— Légendaire ———
  c('zone-magique', 'Zone Magique', 'psy', 'talent', 'legendaire', 3, 'soi', [power('zone-magique', 1)], { cost: 2 }),
];

// M. Mime : il pose des murs (Protection, Mur Lumière), les brise pour des effets puissants (Brisé),
// et son talent Technicien renforce de 3 toutes les valeurs des cartes à 0 PA.
import type { CardDef, Effect } from '../core/model';
import { cardMaker, dmg, draw, heal, multi, pa, power, prot, st, wall } from './card-kit';

const c = cardMaker('mime', 'mime');
/** Brisé : brise ton mur le plus usé ; l'effet dépend du mur brisé. */
const brise = (protection: Effect[], lumiere: Effect[]): Effect => ({ kind: 'brise', protection, lumiere });
const sousMur = { requires: { mur: true } };

export const MIME_CARDS: CardDef[] = [
  // ——— Deck de départ ———
  c('torgnoles', 'Torgnoles', 'normal', 'attaque', 'depart', 1, 'ennemi', [multi(3, 2)], { effects: [multi(4, 2)] }),
  c('protection', 'Protection', 'normal', 'technique', 'depart', 1, 'soi', [wall('mur-protection')], { cost: 0 }),
  c('mur-lumiere', 'Mur Lumière', 'psy', 'technique', 'depart', 1, 'soi', [wall('mur-lumiere')], { cost: 0 }),
  // ——— Communes ———
  c('choc-mental', 'Choc Mental', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(7), st('confusion', 1)], { effects: [dmg(10), st('confusion', 1)] }),
  c('bluff', 'Bluff', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(2), st('peur', 1)], { effects: [dmg(4), st('peur', 1)] }, ['innee', 'epuisee']),
  c('bouclier', 'Bouclier', 'psy', 'technique', 'commune', 0, 'soi', [prot(3)], { effects: [prot(5)] }),
  c('brise-mur', 'Casse-Brique', 'combat', 'attaque', 'commune', 1, 'ennemi', [dmg(7), brise([dmg(8)], [draw(2)])], { effects: [dmg(10), brise([dmg(10)], [draw(2)])] }),
  c('eclats-verre', 'Éclats de Verre', 'psy', 'technique', 'commune', 0, 'tous', [brise([dmg(4)], [prot(4)])], { effects: [brise([dmg(6)], [prot(6)])] }),
  c('vibra-soin', 'Vibra Soin', 'fee', 'technique', 'commune', 1, 'soi', [heal(6)], { effects: [heal(9)] }, ['epuisee']),
  c('rune-protect', 'Rune Protect', 'normal', 'technique', 'commune', 1, 'soi', [wall('mur-lumiere'), { kind: 'purge' }], { cost: 0 }),
  // ——— Peu communes ———
  { ...c('choc-psy', 'Choc Psy', 'psy', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(12)], { effects: [dmg(16)] }), ...sousMur },
  { ...c('mimique', 'Mimique', 'normal', 'technique', 'peu-commune', 1, 'soi', [draw(3)], { cost: 0 }), ...sousMur },
  c('encore', 'Encore', 'normal', 'technique', 'peu-commune', 0, 'ennemi', [st('paralysie', 1)], { effects: [st('paralysie', 2)] }, ['epuisee']),
  c('copie', 'Copie', 'normal', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'copie' }], { keywords: [] }, ['epuisee']),
  c('voile-miroir', 'Voile Miroir', 'psy', 'attaque', 'peu-commune', 2, 'tous', [dmg(8), brise([st('peur', 2, 'tous')], [dmg(8)])], { effects: [dmg(11), brise([st('peur', 2, 'tous')], [dmg(11)])] }),
  { ...c('psyko', 'Psyko', 'psy', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(14), st('confusion', 1)], { effects: [dmg(19), st('confusion', 1)] }), ...sousMur },
  c('reflet-magik', 'Reflet Magik', 'psy', 'technique', 'peu-commune', 1, 'soi', [wall('mur-protection'), draw(1)], { cost: 0 }),
  // ——— Rares ———
  c('vague-psy', 'Vague Psy', 'psy', 'attaque', 'rare', 2, 'ennemi', [dmg(16), brise([pa(2)], [heal(8)])], { effects: [dmg(22), brise([pa(2)], [heal(8)])] }),
  c('grand-mur', 'Grand Mur', 'psy', 'technique', 'rare', 2, 'soi', [wall('mur-protection'), wall('mur-lumiere')], { cost: 1 }, ['epuisee']),
  c('pantomime', 'Pantomime', 'fee', 'talent', 'rare', 1, 'soi', [power('pantomime', 1)], { cost: 0 }),
  // ——— Cartes classiques (capacités que M. Mime apprend dans les jeux) ———
  c('rafale-psy', 'Rafale Psy', 'psy', 'attaque', 'commune', 1, 'tous', [dmg(5), st('confusion', 1, 'tous')], { effects: [dmg(7), st('confusion', 1, 'tous')] }),
  c('poing-de-feu', 'Poing de Feu', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('brulure', 1)], { effects: [dmg(9), st('brulure', 2)] }),
  c('poing-glace', 'Poing Glace', 'glace', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('gel', 1)], { effects: [dmg(9), st('gel', 1)] }),
  c('poing-eclair', 'Poing Éclair', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('paralysie', 1)], { effects: [dmg(9), st('paralysie', 1)] }),
  c('vampibaiser', 'Vampibaiser', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { drain: true })], { effects: [dmg(9, { drain: true })] }),
  c('rayon-charge', 'Rayon Chargé', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('attaque', 1, 'soi')], { effects: [dmg(8), st('attaque', 1, 'soi')] }),
  c('feu-ensorcele', 'Feu Ensorcelé', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(7), st('attaque', -1)], { effects: [dmg(10), st('attaque', -1)] }),
  c('tour-de-magie', 'Tour de Magie', 'psy', 'technique', 'commune', 0, 'soi', [draw(2)], { effects: [draw(3)] }, ['epuisee']),
  c('ball-ombre', 'Ball’Ombre', 'spectre', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(13), st('defense', -1)], { effects: [dmg(17), st('defense', -1)] }),
  c('eco-sphere', 'Éco-Sphère', 'plante', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(14)], { effects: [dmg(19)] }),
  c('machination', 'Machination', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [st('attaque', 2, 'soi')], { effects: [st('attaque', 3, 'soi')] }, ['epuisee']),
  c('plenitude', 'Plénitude', 'psy', 'technique', 'peu-commune', 1, 'soi', [st('attaque', 1, 'soi'), st('defense', 1, 'soi')], { cost: 0 }, ['epuisee']),
  c('clonage', 'Clonage', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'perte-pv', amount: 5 }, { kind: 'clone', amount: 15 }], { effects: [{ kind: 'perte-pv', amount: 5 }, { kind: 'clone', amount: 20 }] }),
  c('exploforce', 'Exploforce', 'combat', 'attaque', 'rare', 2, 'ennemi', [dmg(22)], { effects: [dmg(28)] }, ['ephemere']),
  c('force-ajoutee', 'Force Ajoutée', 'psy', 'attaque', 'rare', 2, 'ennemi', [dmg(6, { parSoi: 'attaque', parSoiX: 3 })], { effects: [dmg(9, { parSoi: 'attaque', parSoiX: 4 })] }),
  c('champ-psychique', 'Champ Psychique', 'psy', 'technique', 'rare', 1, 'soi', [{ kind: 'meteo', id: 'champ-psychique', turns: 5 }, draw(1)], { cost: 0 }),
  // ——— Légendaire ———
  c('zone-magique', 'Zone Magique', 'psy', 'talent', 'legendaire', 3, 'soi', [power('zone-magique', 1)], { cost: 2 }),
];

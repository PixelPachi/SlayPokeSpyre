// Cartes de Champion : 4 cartes par Pokémon jouable, débloquées pour tous les modes
// une fois le Tournoi des Champions gagné avec ce Pokémon.
import type { CardDef, CharacterId, Effect } from '../core/model';
import { bebeAtk, bebePow, bebeProt, cardMaker, dmg, draw, invoc, multi, pa, prot, st } from './card-kit';

const aura = (amount: number): Effect => ({ kind: 'aura', amount });

const ri = cardMaker('riolu', 'riolu-ch');
const vi = cardMaker('vipelierre', 'vip-ch');
const ka = cardMaker('kangourex', 'kan-ch');
const ca = cardMaker('caninos', 'can-ch');
const me = cardMaker('mew', 'mew-ch');
const qu = cardMaker('quelorior', 'quel-ch');
const du = cardMaker('duo', 'duo-ch');
const mi = cardMaker('mime', 'mime-ch');
const mu = cardMaker('munja', 'mun-ch');
const zo = cardMaker('zorua', 'zor-ch');
const ev = cardMaker('evoli', 'evo-ch');

export const TOURNOI_CARDS: CardDef[] = [
  // ——— Riolu ———
  ri('direct', 'Direct du Champion', 'combat', 'attaque', 'commune', 1, 'ennemi', [dmg(7), aura(3)], { effects: [dmg(10), aura(4)] }),
  ri('garde', 'Garde du Vainqueur', 'combat', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'aura-protection', mult: 1 }, draw(1)], { effects: [{ kind: 'aura-protection', mult: 1.5 }, draw(1)] }),
  ri('onde', 'Onde de Ferveur', 'combat', 'attaque', 'peu-commune', 2, 'tous', [dmg(6), aura(5)], { effects: [dmg(9), aura(6)] }),
  ri('souffle', 'Souffle du Vainqueur', 'combat', 'technique', 'rare', 0, 'soi', [{ kind: 'perte-pv', amount: 4 }, pa(2), aura(6)], { effects: [{ kind: 'perte-pv', amount: 3 }, pa(2), aura(9)] }, ['epuisee']),
  // ——— Vipélierre ———
  vi('liane', 'Liane Triomphale', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('ligote', 1)], { effects: [dmg(9), st('ligote', 1)] }),
  vi('racines', 'Racines du Podium', 'plante', 'technique', 'commune', 1, 'ennemi', [st('vampigraine', 4), prot(4)], { effects: [st('vampigraine', 6), prot(6)] }),
  vi('spirale', 'Spirale Florale', 'plante', 'attaque', 'peu-commune', 2, 'tous', [dmg(7), st('vampigraine', 2, 'tous')], { effects: [dmg(10), st('vampigraine', 3, 'tous')] }),
  vi('floraison', 'Floraison Royale', 'plante', 'technique', 'rare', 1, 'ennemi', [{ kind: 'multiplie-statut', status: 'vampigraine', mult: 2 }], { cost: 0 }, ['epuisee']),
  // ——— Kangourex ———
  ka('coup-double', 'Coup Double Maternel', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(5), bebeAtk(2)], { effects: [dmg(7), bebeAtk(2)] }),
  ka('calin', 'Câlin Protecteur', 'normal', 'technique', 'commune', 1, 'soi', [prot(6), bebeProt(6)], { effects: [prot(9), bebeProt(9)] }),
  ka('ruee', 'Ruée Familiale', 'normal', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(8), { kind: 'bebe-furie', bonus: 1 }], { effects: [dmg(10), { kind: 'bebe-furie', bonus: 2 }] }),
  ka('berceuse', 'Berceuse du Champion', 'normal', 'technique', 'rare', 1, 'soi', [invoc(6), bebePow(2)], { effects: [invoc(9), bebePow(3)] }, ['epuisee']),
  // ——— Caninos ———
  ca('crocs', 'Crocs du Podium', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(5), st('brulure', 2), st('elan', 1, 'soi')], { effects: [dmg(7), st('brulure', 3), st('elan', 1, 'soi')] }),
  ca('course', 'Course Ardente', 'feu', 'technique', 'commune', 1, 'soi', [st('elan', 3, 'soi'), draw(1)], { effects: [st('elan', 4, 'soi'), draw(1)] }),
  ca('eruption', 'Éruption Triomphale', 'feu', 'attaque', 'peu-commune', 2, 'ennemi', [{ kind: 'detonation', status: 'brulure', per: 3 }], { effects: [{ kind: 'detonation', status: 'brulure', per: 4 }] }),
  ca('flamme', 'Flamme Olympique', 'feu', 'attaque', 'rare', 2, 'tous', [dmg(6, { parSoi: 'elan', parSoiX: 1 }), st('brulure', 2, 'tous')], { effects: [dmg(9, { parSoi: 'elan', parSoiX: 1 }), st('brulure', 3, 'tous')] }),
  // ——— Mew ———
  me('rafale', 'Psyko-Rafale', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(7), draw(1)], { effects: [dmg(10), draw(1)] }),
  me('souvenir', 'Souvenir Ancestral', 'psy', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'ajoute-carte', from: 'tous', count: 1, free: true }], { effects: [{ kind: 'ajoute-carte', from: 'tous', count: 2, free: true }] }, ['epuisee']),
  me('prisme', 'Prisme Psychique', 'psy', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(4, { parTypesMain: 2 })], { effects: [dmg(4, { parTypesMain: 3 })] }),
  me('genome', 'Génome Parfait', 'psy', 'technique', 'rare', 2, 'soi', [st('attaque', 1, 'soi'), st('defense', 1, 'soi'), draw(2)], { cost: 1 }, ['epuisee']),
  // ——— Quelorior ———
  qu('pinceau', 'Pinceau Doré', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), { kind: 'argent', amount: 5 }], { effects: [dmg(9), { kind: 'argent', amount: 8 }] }),
  qu('croquis', 'Croquis Express', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'copie' }], { cost: 0 }, ['epuisee']),
  qu('palette', 'Palette Éclatante', 'normal', 'attaque', 'peu-commune', 2, 'aleatoire', [multi(4, 3)], { effects: [multi(5, 4)] }),
  qu('chef-d-oeuvre', 'Chef-d’Œuvre', 'normal', 'attaque', 'rare', 3, 'ennemi', [dmg(14, { parArgent: 2 })], { cost: 2 }),
  // ——— Posipi & Négapi ———
  { ...du('etincelle', 'Étincelle Champion', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(5), { kind: 'si-relais', fx: [dmg(5)] }], { effects: [dmg(7), { kind: 'si-relais', fx: [dmg(7)] }] }), duoSide: 'posipi' },
  { ...du('bouclier', 'Bouclier Négatif', 'electrik', 'technique', 'commune', 1, 'soi', [prot(7), { kind: 'si-relais', fx: [draw(1)] }], { effects: [prot(10), { kind: 'si-relais', fx: [draw(1)] }] }), duoSide: 'negapi' },
  du('tonnerre', 'Tonnerre Partagé', 'electrik', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10), { kind: 'duo-soin', amount: 4 }], { effects: [dmg(13), { kind: 'duo-soin', amount: 6 }] }),
  du('synchro', 'Synchro Victorieuse', 'electrik', 'technique', 'rare', 1, 'soi', [{ kind: 'duo-relais' }, pa(1), draw(1)], { cost: 0 }, ['epuisee']),
  // ——— M. Mime ———
  mi('mur', 'Mur Triomphal', 'psy', 'technique', 'commune', 1, 'soi', [{ kind: 'mur-manquant' }, prot(3)], { effects: [{ kind: 'mur-manquant' }, prot(6)] }),
  mi('pantomime', 'Pantomime Éclatante', 'psy', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5), { kind: 'brise', protection: [prot(8)], lumiere: [dmg(10)] }], { effects: [dmg(7), { kind: 'brise', protection: [prot(11)], lumiere: [dmg(14)] }] }),
  mi('rappel', 'Rappel en Scène', 'psy', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'prolonge-murs', amount: 2 }, draw(1)], { effects: [{ kind: 'prolonge-murs', amount: 3 }, draw(1)] }),
  mi('rideau', 'Tombée du Rideau', 'psy', 'attaque', 'rare', 2, 'tous', [{ kind: 'degats-murs', per: 2 }], { effects: [{ kind: 'degats-murs', per: 3 }] }),
  // ——— Munja ———
  mu('griffe', 'Griffe d’Outre-Monde', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { parEpuisee: 1 })], { effects: [dmg(8, { parEpuisee: 1 })] }),
  mu('carapace', 'Exuvie Dorée', 'insecte', 'technique', 'peu-commune', 1, 'soi', [st('mue', 1, 'soi'), { kind: 'epuise-choix', count: 1, draw: 1 }], { effects: [st('mue', 1, 'soi'), prot(4), { kind: 'epuise-choix', count: 1, draw: 1 }] }),
  mu('pacte', 'Pacte Funeste', 'spectre', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'ajoute-malediction', count: 1, to: 'defausse' }, pa(1), draw(2)], { effects: [{ kind: 'ajoute-malediction', count: 1, to: 'defausse' }, pa(1), draw(3)] }),
  mu('requiem', 'Requiem du Ninja', 'spectre', 'attaque', 'rare', 2, 'tous', [dmg(6, { parMalediction: 2 })], { effects: [dmg(9, { parMalediction: 2 })] }),
  // ——— Zorua ———
  zo('feinte', 'Feinte Royale', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('tourmente', 1)], { effects: [dmg(9), st('tourmente', 1)] }),
  zo('masque', 'Masque du Champion', 'tenebres', 'technique', 'commune', 1, 'soi', [{ kind: 'prot-deguise', amount: 5, bonus: 5 }], { effects: [{ kind: 'prot-deguise', amount: 7, bonus: 7 }] }),
  zo('illusion', 'Illusion Sournoise', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [{ kind: 'vol-attaque', amount: 1 }, dmg(7)], { effects: [{ kind: 'vol-attaque', amount: 2 }, dmg(9)] }),
  zo('trone', 'Trône Volé', 'tenebres', 'technique', 'rare', 1, 'ennemi', [{ kind: 'vol-bonus' }, draw(1)], { cost: 0 }, ['epuisee']),
  // ——— Évoli ———
  ev('charge', 'Charge Prometteuse', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(7)], { effects: [dmg(10)], keywords: ['adaptable'] }),
  ev('calin', 'Câlin Évolutif', 'normal', 'technique', 'commune', 1, 'soi', [{ kind: 'protection-par-pioche', per: 2, base: 4 }], { effects: [{ kind: 'protection-par-pioche', per: 3, base: 5 }] }),
  ev('eveil', 'Éveil Multiple', 'normal', 'technique', 'peu-commune', 1, 'soi', [draw(2), { kind: 'soigne-statut' }], { effects: [draw(3), { kind: 'soigne-statut' }] }),
  ev('potentiel', 'Potentiel Infini', 'normal', 'technique', 'rare', 2, 'ennemi', [{ kind: 'atout-evolutif' }], { cost: 1 }, ['epuisee']),
];

/** Cartes de champion de chaque Pokémon (débloquées par une victoire au tournoi). */
export function championCards(c: CharacterId): string[] {
  return TOURNOI_CARDS.filter((d) => d.character === c).map((d) => d.id);
}

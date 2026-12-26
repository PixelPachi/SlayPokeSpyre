// Cartes de Champion : 4 cartes par Pokémon jouable, débloquées pour tous les modes
// une fois le Tournoi des Champions gagné avec ce Pokémon.
import type { CardDef, CharacterId, Effect } from '../core/model';
import { cardMaker, dmg, draw, pa, prot, st } from './card-kit';

const ch = (id: string, n: number): Effect => ({ kind: 'champion', id, n });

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
const ze = cardMaker('zeraora', 'zer-ch');
const br = cardMaker('brindibou', 'brin-ch');
const cm = cardMaker('cremy', 'crem-ch');
const cmo = (id: string, n: number, o?: string): Effect => ({ kind: 'cremy', id, n, ...(o ? { o } : {}) });
const bri = (id: string, n: number): Effect => ({ kind: 'brindibou', id, n });

export const TOURNOI_CARDS: CardDef[] = [
  // ——— Riolu ———
  ri('direct', 'Direct du Champion', 'combat', 'attaque', 'commune', 1, 'ennemi', [ch('direct', 7)], { effects: [ch('direct', 10)] }),
  ri('garde', 'Garde du Vainqueur', 'combat', 'technique', 'peu-commune', 1, 'soi', [ch('aura-clone', 1)], { effects: [ch('aura-clone', 1.5)] }),
  ri('onde', 'Onde de Ferveur', 'combat', 'attaque', 'rare', 2, 'tous', [ch('onde', 4)], { effects: [ch('onde', 8)] }),
  ri('souffle', 'Souffle du Vainqueur', 'combat', 'technique', 'peu-commune', 0, 'soi', [ch('souffle', 10)], { effects: [ch('souffle', 16)] }, ['epuisee']),
  // ——— Vipélierre ———
  vi('liane', 'Liane Triomphale', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parStatut: 'ligote', parStatutX: 5 }), st('ligote', 1)], { effects: [dmg(6, { parStatut: 'ligote', parStatutX: 7 }), st('ligote', 1)] }),
  vi('racines', 'Racines du Podium', 'plante', 'technique', 'commune', 1, 'ennemi', [st('vampigraine', 3), ch('racines', 1)], { effects: [st('vampigraine', 4), ch('racines', 2)] }),
  vi('spirale', 'Spirale Florale', 'plante', 'attaque', 'peu-commune', 2, 'tous', [dmg(5), ch('spirale', 2)], { effects: [dmg(8), ch('spirale', 1)] }),
  vi('floraison', 'Floraison Royale', 'plante', 'technique', 'rare', 1, 'soi', [ch('floraison', 1)], { effects: [ch('floraison', 2)] }, ['epuisee']),
  // ——— Kangourex ———
  ka('coup-double', 'Coup Double Maternel', 'normal', 'attaque', 'commune', 1, 'ennemi', [ch('coup-double', 3)], { effects: [ch('coup-double', 5)] }),
  ka('calin', 'Câlin Protecteur', 'normal', 'technique', 'commune', 1, 'soi', [ch('calin', 5)], { effects: [ch('calin', 8)] }),
  ka('ruee', 'Ruée Familiale', 'normal', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(4, { parBebePvMax: true })], { effects: [dmg(8, { parBebePvMax: true })] }),
  ka('berceuse', 'Berceuse du Champion', 'normal', 'technique', 'rare', 1, 'ennemi', [{ kind: 'bebe-soin', amount: 99 }, st('sommeil', 1)], { cost: 0 }, ['epuisee']),
  // ——— Caninos ———
  ca('crocs', 'Crocs du Podium', 'feu', 'attaque', 'commune', 1, 'ennemi', [st('brulure', 2), ch('crocs', 5)], { effects: [st('brulure', 3), ch('crocs', 7)] }),
  ca('course', 'Course Ardente', 'feu', 'technique', 'commune', 1, 'soi', [ch('course', 3)], { effects: [ch('course', 5)] }),
  ca('eruption', 'Éruption Triomphale', 'feu', 'attaque', 'peu-commune', 2, 'tous', [ch('eruption', 3)], { effects: [ch('eruption', 4)] }),
  ca('flamme', 'Flamme Olympique', 'feu', 'attaque', 'rare', 2, 'tous', [ch('flamme', 4)], { effects: [ch('flamme', 8)] }, ['epuisee']),
  // ——— Mew ———
  me('rafale', 'Psyko-Rafale', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(0, { parTypesMain: 3 })], { effects: [dmg(0, { parTypesMain: 4 })] }),
  me('souvenir', 'Souvenir Ancestral', 'psy', 'technique', 'peu-commune', 1, 'soi', [ch('souvenir', 1)], { effects: [ch('souvenir', 2)] }, ['epuisee']),
  me('prisme', 'Prisme Psychique', 'psy', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10, { jugement: true })], { effects: [dmg(14, { jugement: true })] }),
  me('genome', 'Génome Parfait', 'psy', 'technique', 'rare', 2, 'ennemi', [ch('genome', 1)], { cost: 1 }, ['epuisee']),
  // ——— Quelorior ———
  qu('pinceau', 'Pinceau Doré', 'normal', 'attaque', 'commune', 1, 'ennemi', [ch('pinceau', 6)], { effects: [ch('pinceau', 9)] }),
  qu('croquis', 'Croquis Express', 'normal', 'technique', 'peu-commune', 1, 'ennemi', [ch('croquis', 1)], { effects: [ch('croquis', 2)] }, ['epuisee']),
  qu('palette', 'Palette Éclatante', 'normal', 'attaque', 'peu-commune', 2, 'aleatoire', [ch('palette', 3)], { effects: [ch('palette', 5)] }),
  qu('chef-d-oeuvre', 'Chef-d’Œuvre', 'normal', 'attaque', 'rare', 2, 'ennemi', [ch('chef', 3)], { effects: [ch('chef', 4)] }),
  // ——— Posipi & Négapi ———
  { ...du('etincelle', 'Étincelle Champion', 'electrik', 'attaque', 'commune', 1, 'ennemi', [ch('etincelle', 5)], { effects: [ch('etincelle', 8)] }), duoSide: 'posipi' },
  { ...du('bouclier', 'Bouclier Négatif', 'electrik', 'technique', 'commune', 1, 'soi', [prot(6), { kind: 'epine-tour', amount: 4 }], { effects: [prot(9), { kind: 'epine-tour', amount: 6 }] }), duoSide: 'negapi' },
  du('tonnerre', 'Tonnerre Partagé', 'electrik', 'attaque', 'peu-commune', 2, 'ennemi', [ch('tonnerre', 4)], { effects: [ch('tonnerre', 3)] }),
  du('synchro', 'Synchro Victorieuse', 'electrik', 'technique', 'rare', 1, 'soi', [{ kind: 'duo-relais' }, prot(5), pa(1)], { cost: 0 }, ['epuisee']),
  // ——— M. Mime ———
  mi('mur', 'Mur Triomphal', 'psy', 'technique', 'commune', 1, 'soi', [{ kind: 'mur-manquant' }, { kind: 'selon-mur', protection: [prot(4)], lumiere: [prot(4)] }], { effects: [{ kind: 'mur-manquant' }, { kind: 'selon-mur', protection: [prot(7)], lumiere: [prot(7)] }] }),
  mi('pantomime', 'Pantomime Éclatante', 'psy', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5), { kind: 'brise', protection: [prot(8)], lumiere: [dmg(10)] }], { effects: [dmg(7), { kind: 'brise', protection: [prot(11)], lumiere: [dmg(14)] }] }),
  mi('rappel', 'Rappel en Scène', 'psy', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'recupere-epuisee', count: 1 }, { kind: 'prolonge-murs', amount: 1 }], { effects: [{ kind: 'recupere-epuisee', count: 2 }, { kind: 'prolonge-murs', amount: 1 }] }),
  mi('rideau', 'Tombée du Rideau', 'psy', 'attaque', 'rare', 2, 'tous', [{ kind: 'brise-tout', protection: [dmg(12)], lumiere: [dmg(12)] }], { effects: [{ kind: 'brise-tout', protection: [dmg(17)], lumiere: [dmg(17)] }] }),
  // ——— Munja ———
  mu('griffe', 'Griffe d’Outre-Monde', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parMalediction: 3 })], { effects: [dmg(6, { parMalediction: 4 })] }),
  mu('carapace', 'Exuvie Dorée', 'insecte', 'technique', 'peu-commune', 1, 'soi', [st('mue', 2, 'soi'), { kind: 'purge-maledictions', block: 2 }], { effects: [st('mue', 2, 'soi'), { kind: 'purge-maledictions', block: 4 }] }, ['epuisee']),
  mu('pacte', 'Pacte Funeste', 'spectre', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'epuise-choix', count: 1 }, pa(2)], { effects: [{ kind: 'epuise-choix', count: 1, draw: 1 }, pa(2)] }),
  mu('requiem', 'Requiem du Ninja', 'spectre', 'attaque', 'rare', 2, 'tous', [dmg(6, { seuilEpuisee: { min: 10, amount: 30 } })], { effects: [dmg(9, { seuilEpuisee: { min: 8, amount: 30 } })] }),
  // ——— Zorua ———
  zo('feinte', 'Feinte Royale', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6), { kind: 'statut-si-attaque', status: 'ratage', stacks: 1 }], { effects: [dmg(9), { kind: 'statut-si-attaque', status: 'ratage', stacks: 1 }] }),
  zo('masque', 'Masque du Champion', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'second-visage' }, prot(5)], { effects: [{ kind: 'second-visage' }, prot(9)] }),
  zo('illusion', 'Illusion Sournoise', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(4), st('leurre', 1)], { effects: [dmg(7), st('leurre', 1)] }),
  zo('trone', 'Trône Volé', 'tenebres', 'technique', 'rare', 1, 'ennemi', [{ kind: 'vol-bonus' }, draw(1)], { cost: 0 }, ['epuisee']),
  // ——— Zeraora ———
  ze('poing', 'Poing de l’Arène', 'electrik', 'attaque', 'commune', 1, 'ennemi', [ch('poing-arene', 6)], { effects: [ch('poing-arene', 9)] }),
  ze('marque', 'Marque du Vainqueur', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [ch('marque-vainqueur', 2)], { effects: [ch('marque-vainqueur-x2', 3)] }),
  ze('eclair', 'Éclair Olympique', 'electrik', 'attaque', 'peu-commune', 2, 'tous', [ch('eclair-olympique', 4)], { effects: [ch('eclair-olympique', 6)] }),
  ze('plasma', 'Plasma Couronné', 'electrik', 'technique', 'rare', 1, 'soi', [ch('plasma-couronne', 1)], { cost: 0 }, ['epuisee']),
  // ——— Crèmy ———
  cm('gateau-podium', 'Gâteau du Podium', 'fee', 'technique', 'peu-commune', 1, 'soi', [cmo('poser', 1, 'etoile'), cmo('poser', 1, 'baie')], { cost: 0 }),
  cm('creme-victoire', 'Crème de la Victoire', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(7), cmo('deguster', 1)], { effects: [dmg(10), cmo('deguster', 1)] }),
  cm('buffet-champion', 'Buffet du Champion', 'fee', 'technique', 'rare', 2, 'soi', [cmo('poser', 3, 'hasard')], { cost: 1 }, ['epuisee']),
  cm('arome-tournoi', 'Arôme du Tournoi', 'fee', 'talent', 'peu-commune', 1, 'soi', [st('arome', 1, 'soi'), cmo('slot', 1)], { cost: 0 }),
  // ——— Brindibou ———
  br('fleche', 'Flèche de l’Arène', 'vol', 'attaque', 'commune', 1, 'ennemi', [dmg(7, { tir: true }), st('visee', 2, 'soi')], { effects: [dmg(10, { tir: true }), st('visee', 3, 'soi')] }),
  br('regard', 'Regard du Vainqueur', 'psy', 'technique', 'peu-commune', 1, 'soi', [st('visee', 6, 'soi'), bri('observer', 2)], { effects: [st('visee', 9, 'soi'), bri('observer', 3)] }),
  br('pluie', 'Pluie Olympique', 'vol', 'attaque', 'peu-commune', 2, 'tous', [dmg(5), bri('plume', 1)], { effects: [dmg(7), bri('plume', 2)] }),
  br('couronne', 'Couronne de Plumes', 'plante', 'technique', 'rare', 1, 'soi', [bri('fleche', 1), bri('visee-mult', 2)], { cost: 0 }, ['epuisee']),
  // ——— Évoli ———
  ev('charge', 'Charge Prometteuse', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { parAdaptable: 1 })], { effects: [dmg(7, { parAdaptable: 2 })], keywords: ['adaptable'] }),
  ev('calin', 'Câlin Évolutif', 'normal', 'technique', 'commune', 1, 'soi', [{ kind: 'protection-par-pioche', per: 2, base: 4 }], { effects: [{ kind: 'protection-par-pioche', per: 3, base: 5 }] }),
  ev('eveil', 'Éveil Multiple', 'normal', 'technique', 'peu-commune', 1, 'ennemi', [ch('eveil', 2)], { effects: [ch('eveil', 3)] }),
  ev('potentiel', 'Potentiel Infini', 'normal', 'technique', 'rare', 2, 'ennemi', [{ kind: 'atout-evolutif' }], { cost: 1 }, ['epuisee']),
];

/** Cartes de champion de chaque Pokémon (débloquées par une victoire au tournoi). */
export function championCards(c: CharacterId): string[] {
  return TOURNOI_CARDS.filter((d) => d.character === c).map((d) => d.id);
}

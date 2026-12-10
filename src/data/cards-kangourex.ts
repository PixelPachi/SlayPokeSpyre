// Cartes de Kangourex : capacités de Kangourex et de Méga-Kangourex (niveau, CT, reproduction, tuteurs).
// Identité : le Bébé Kangourex (familier qui attaque à la fin de chaque tour et encaisse les coups à sa place),
// l'Invocation (le Bébé grandit ou revient), poings et coups puissants,
// et la Rage : Kangourex gagne 1 Rage à chaque perte de PV (Sacrifice, Clonage, Damoclès l'alimentent),
// que Frénésie, Colère, Avalanche, Trépignement, Mâchouille, Dégommage et Rancune exploitent.
import type { CardDef } from '../core/model';
import {
  wall, bebeAtk, invoc, bebePow, bebeProt, breakBlock, cardMaker, dmg, draw, hpLoss, multi, pa, power, prot, st,
} from './card-kit';

const c = cardMaker('kangourex', 'kan');

export const KANGOUREX_CARDS: CardDef[] = [
  // ——— Départ ———
  c('coup-main', "Coup d'Main", 'normal', 'technique', 'commune', 1, 'soi', [invoc(3), bebePow(1)], { effects: [invoc(5), bebePow(1)] }),
  c('garde-maternelle', 'Garde Maternelle', 'normal', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8), { kind: 'bebe-protection', amount: 8 }] }), // remplace Abri au départ
  c('combo-griffe', 'Combo Griffe', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parCopie: 4 })], { effects: [dmg(6, { parCopie: 4 })] }),
  c('coup-double', 'Coup Double', 'normal', 'attaque', 'commune', 1, 'ennemi', [multi(4, 2)], { effects: [multi(6, 2)] }),

  // ——— Carte full art ———
  { ...c('assaut-du-petit', 'Assaut du Petit', 'normal', 'attaque', 'rare', 1, 'ennemi', [dmg(10, { parBebePvMax: true })], { effects: [dmg(14, { parBebePvMax: true })] }), fullArt: true, special: true },

  // ——— Communes ———
  c('garde-large', 'Garde Large', 'normal', 'technique', 'commune', 1, 'soi', [prot(5), invoc(4)], { effects: [prot(7), invoc(6)] }),
  c('boul-armure', "Boul'Armure", 'normal', 'technique', 'commune', 0, 'soi', [prot(4), st('rage', 1, 'soi')], { effects: [prot(6), st('rage', 1, 'soi')] }),
  c('protection', 'Protection', 'normal', 'technique', 'peu-commune', 1, 'soi', [wall('mur-protection'), invoc(3)], { effects: [wall('mur-protection'), invoc(4)] }),
  c('mur-de-fer', 'Mur de Fer', 'acier', 'technique', 'peu-commune', 2, 'soi', [prot(12), st('defense', 1, 'soi')], { effects: [prot(16), st('defense', 1, 'soi')] }),
  c('mimi-queue', 'Mimi-Queue', 'normal', 'technique', 'commune', 0, 'tous', [st('defense', -1, 'tous'), bebeAtk()], { effects: [st('defense', -2, 'tous'), bebeAtk()] }),
  c('rugissement', 'Rugissement', 'normal', 'technique', 'commune', 1, 'tous', [st('attaque', -1, 'tous'), st('rage', 2, 'soi')], { effects: [st('attaque', -1, 'tous'), st('rage', 3, 'soi')] }),
  c('bluff', 'Bluff', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(3), st('peur', 2)], { effects: [dmg(5), st('peur', 3)] }, ['epuisee', 'innee']),
  c('morsure', 'Morsure', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { siBebe: 3 }), st('peur', 1)], { effects: [dmg(7, { siBebe: 4 }), st('peur', 1)] }),
  c('ecrasement', 'Écrasement', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parBebe: 1 }), st('paralysie', 1)], { effects: [dmg(6, { parBebe: 1 }), st('paralysie', 1)] }),
  c('coup-d-boule', "Coup d'Boule", 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), bebeAtk()], { effects: [dmg(8), bebeAtk()] }),
  c('tomberoche', 'Tomberoche', 'roche', 'attaque', 'commune', 1, 'ennemi', [dmg(6), bebeProt(4)], { effects: [dmg(8), bebeProt(6)] }),
  c('aeropique', 'Aéropique', 'vol', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { siBebe: 3 })], { effects: [dmg(9, { siBebe: 4 })] }, ['conservee']),
  c('facade', 'Façade', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(7, { facade: true, parSoi: 'rage', parSoiX: 1 })], { effects: [dmg(10, { facade: true, parSoi: 'rage', parSoiX: 1 })] }),
  c('coupe', 'Coupe', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { siBebe: 4 })], { effects: [dmg(7, { siBebe: 5 })] }),
  c('eclate-roc', 'Éclate-Roc', 'combat', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { parSoi: 'rage', parSoiX: 1 }), st('defense', -1)], { effects: [dmg(7, { parSoi: 'rage', parSoiX: 1 }), st('defense', -2)] }),
  c('pietisol', 'Piétisol', 'sol', 'attaque', 'commune', 1, 'tous', [dmg(4, { parSoi: 'rage', parSoiX: 1 })], { effects: [dmg(6, { parSoi: 'rage', parSoiX: 1 })] }),
  c('calinerie', 'Câlinerie', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(4), invoc(3)], { effects: [dmg(6), invoc(4)] }),
  c('vibraqua', 'Vibraqua', 'eau', 'attaque', 'commune', 1, 'ennemi', [dmg(6), bebeProt(5)], { effects: [dmg(9), bebeProt(7)] }),
  c('griffe-ombre', 'Griffe Ombre', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { parSoi: 'rage', parSoiX: 1 }), draw(1)], { effects: [dmg(8, { parSoi: 'rage', parSoiX: 1 }), draw(1)] }),
  c('poing-comete', 'Poing Comète', 'normal', 'attaque', 'commune', 1, 'ennemi', [multi(2, 2, 4), bebeAtk()], { effects: [multi(3, 2, 4), bebeAtk()] }),
  c('uppercut', 'Uppercut', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(5), { kind: 'bebe-attaque', times: 1, status: 'confusion', stacks: 1 }], { effects: [dmg(7), { kind: 'bebe-attaque', times: 1, status: 'confusion', stacks: 2 }] }),
  c('frenesie', 'Frénésie', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parSoi: 'rage', parSoiX: 2 }), { kind: 'bebe-perd-pv', amount: 2 }], { effects: [dmg(6, { parSoi: 'rage', parSoiX: 2 }), { kind: 'bebe-perd-pv', amount: 2 }] }),
  c('plaquage', 'Plaquage', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(5), { kind: 'bebe-attaque', times: 1, status: 'paralysie', stacks: 1 }], { effects: [dmg(7), { kind: 'bebe-attaque', times: 1, status: 'paralysie', stacks: 2 }] }),
  c('balayage', 'Balayage', 'combat', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parBebe: 1 }), st('attaque', -1)], { effects: [dmg(6, { parBebe: 1 }), st('attaque', -1)] }),
  c('poing-eclair', 'Poing Éclair', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(4), bebeAtk(), bebePow(1)], { effects: [dmg(6), bebeAtk(), bebePow(1)] }),
  c('furie', 'Furie', 'normal', 'attaque', 'commune', 1, 'ennemi', [{ kind: 'bebe-furie', bonus: 0 }], { effects: [{ kind: 'bebe-furie', bonus: 1 }] }),
  c('vengeance', 'Vengeance', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { revanche: true, siBebe: 3 })], { effects: [dmg(7, { revanche: true, siBebe: 4 })] }),
  c('groz-yeux', "Groz'Yeux", 'normal', 'technique', 'commune', 0, 'ennemi', [st('defense', -1), draw(1)], { effects: [st('defense', -2), draw(1)], keywords: [] }, ['epuisee']),
  c('clairvoyance', 'Clairvoyance', 'normal', 'technique', 'commune', 1, 'soi', [draw(2), invoc(2)], { effects: [draw(3), invoc(3)] }),
  c('chant-canon', 'Chant Canon', 'normal', 'attaque', 'commune', 1, 'tous', [dmg(3), bebeAtk()], { effects: [dmg(5), bebeAtk()] }),
  c('retour', 'Retour', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), invoc(3)], { effects: [dmg(8), invoc(5)] }),
  c('rune-protect', 'Rune Protect', 'normal', 'technique', 'commune', 1, 'soi', [{ kind: 'protection-pv-bebe', mult: 1 }], { effects: [invoc(3), { kind: 'protection-pv-bebe', mult: 1 }] }),

  // ——— Peu communes ———
  c('puissance', 'Puissance', 'normal', 'technique', 'peu-commune', 1, 'soi', [bebePow(2), { kind: 'protection-par-bebe', mult: 1 }], { effects: [bebePow(3), { kind: 'protection-par-bebe', mult: 1 }] }),
  c('machouille', 'Mâchouille', 'tenebres', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10, { parSoi: 'rage', parSoiX: 1 }), st('defense', -1)], { effects: [dmg(13, { parSoi: 'rage', parSoiX: 1 }), st('defense', -1)] }),
  c('tenacite', 'Ténacité', 'normal', 'technique', 'peu-commune', 1, 'soi', [invoc(8), bebeProt(4), st('tenace', 1, 'soi')], { effects: [invoc(11), bebeProt(6), st('tenace', 1, 'soi')] }),
  c('contre', 'Contre', 'combat', 'attaque', 'peu-commune', 1, 'ennemi', [{ kind: 'degats-pv-perdus', amount: 4, per: 3 }], { effects: [{ kind: 'degats-pv-perdus', amount: 4, per: 2 }] }),
  c('colere', 'Colère', 'dragon', 'attaque', 'peu-commune', 2, 'aleatoire', [st('rage', 2, 'soi'), multi(6, 3), st('confusion', 2, 'soi')], { effects: [st('rage', 3, 'soi'), multi(7, 3), st('confusion', 2, 'soi')] }),
  c('hurlement', 'Hurlement', 'normal', 'technique', 'peu-commune', 1, 'tous', [st('peur', 2, 'tous'), { kind: 'bebe-garde' }, bebeProt(6)], { effects: [st('peur', 3, 'tous'), { kind: 'bebe-garde' }, bebeProt(9)] }, ['epuisee']),
  c('queue-de-fer', 'Queue de Fer', 'acier', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(7), bebeAtk(), st('defense', -1)], { effects: [dmg(9), bebeAtk(), st('defense', -2)] }),
  c('tunnel', 'Tunnel', 'sol', 'attaque', 'peu-commune', 2, 'ennemi', [prot(6), bebeProt(6), dmg(10)], { effects: [prot(8), bebeProt(8), dmg(13)] }),
  c('ball-ombre', "Ball'Ombre", 'spectre', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10, { parSoi: 'rage', parSoiX: 2 }), st('defense', -1)], { effects: [dmg(13, { parSoi: 'rage', parSoiX: 2 }), st('defense', -1)] }),
  c('casse-brique', 'Casse-Brique', 'combat', 'attaque', 'peu-commune', 1, 'ennemi', [breakBlock, dmg(8)], { effects: [breakBlock, dmg(11)] }),
  c('lance-flammes', 'Lance-Flammes', 'feu', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10, { parSoi: 'rage', parSoiX: 1 }), st('brulure', 3)], { effects: [dmg(13, { parSoi: 'rage', parSoiX: 1 }), st('brulure', 4)] }),
  c('repos', 'Repos', 'psy', 'technique', 'peu-commune', 2, 'soi', [{ kind: 'repos', turns: 3 }, invoc(6)], { cost: 1 }, ['epuisee']),
  c('larcin', 'Larcin', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [bebeAtk(), draw(1), pa(1)], { effects: [bebeAtk(2), draw(1), pa(1)] }, ['epuisee']),
  c('degommage', 'Dégommage', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6, { parSoi: 'rage', parSoiX: 4 }), { kind: 'perd-statut', status: 'rage' }], { effects: [dmg(9, { parSoi: 'rage', parSoiX: 4 }), { kind: 'perd-statut', status: 'rage' }] }),
  c('vampi-poing', 'Vampi-Poing', 'combat', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10, { drain: true }), invoc(3)], { effects: [dmg(14, { drain: true }), invoc(4)] }),
  c('avalanche', 'Avalanche', 'glace', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(8, { revanche: true, parSoi: 'rage', parSoiX: 1 }), st('gel', 1)], { effects: [dmg(11, { revanche: true, parSoi: 'rage', parSoiX: 1 }), st('gel', 1)] }),
  c('eboulement', 'Éboulement', 'roche', 'attaque', 'peu-commune', 2, 'tous', [dmg(8), bebeProt(5)], { effects: [dmg(11), bebeProt(7)] }),
  c('clonage', 'Clonage', 'normal', 'technique', 'peu-commune', 1, 'soi', [hpLoss(4), { kind: 'clone', amount: 15 }], { effects: [hpLoss(3), { kind: 'clone', amount: 18 }] }),
  c('souvenir', 'Souvenir', 'spectre', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'souvenir' }], { cost: 0 }),
  c('escalade', 'Escalade', 'normal', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10), bebePow(1)], { effects: [dmg(13), bebePow(1)] }),
  c('projection', 'Projection', 'combat', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(4, { parBebe: 1 }), st('peur', 1)], { effects: [dmg(6, { parBebe: 2 }), st('peur', 1)] }),
  c('riposte', 'Riposte', 'combat', 'technique', 'peu-commune', 1, 'soi', [bebeProt(6), { kind: 'bebe-vers-joueur' }, bebeAtk()], { effects: [bebeProt(9), { kind: 'bebe-vers-joueur' }, bebeAtk()] }),
  c('entrave', 'Entrave', 'normal', 'technique', 'peu-commune', 1, 'ennemi', [st('attaque', -2), { kind: 'bebe-garde' }], { effects: [st('attaque', -3), { kind: 'bebe-garde' }] }, ['epuisee']),
  c('marto-poing', 'Marto-Poing', 'combat', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(12, { parBebe: 2 })], { effects: [dmg(16, { parBebe: 2 })] }),
  c('eclate-griffe', 'Éclate Griffe', 'normal', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6), { kind: 'bebe-attaque', times: 1, status: 'defense', stacks: -1 }], { effects: [dmg(8), { kind: 'bebe-attaque', times: 1, status: 'defense', stacks: -2 }] }),
  c('brouhaha', 'Brouhaha', 'normal', 'attaque', 'peu-commune', 2, 'tous', [multi(3, 3), { kind: 'bebe-attaque', times: 1, status: 'confusion', stacks: 1 }], { effects: [multi(4, 3), { kind: 'bebe-attaque', times: 1, status: 'confusion', stacks: 1 }] }),
  c('poing-de-feu', 'Poing de Feu', 'feu', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5), { kind: 'bebe-attaque', times: 1, status: 'brulure', stacks: 2 }], { effects: [dmg(7), { kind: 'bebe-attaque', times: 1, status: 'brulure', stacks: 3 }] }),
  c('poing-boost', 'Poing Boost', 'combat', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5), st('attaque', 1, 'soi')], { effects: [dmg(7), st('attaque', 1, 'soi')] }),
  c('ultimapoing', 'Ultimapoing', 'normal', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10), bebeAtk(2)], { effects: [dmg(14), bebeAtk(2)] }),
  c('frappe-atlas', 'Frappe Atlas', 'combat', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5, { parBebe: 1 })], { effects: [dmg(7, { parBebe: 1 }), draw(1)] }),
  c('sacrifice', 'Sacrifice', 'combat', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(12), hpLoss(4), bebePow(1)], { effects: [dmg(16), hpLoss(4), bebePow(1)] }),
  c('double-baffe', 'Double Baffe', 'normal', 'attaque', 'peu-commune', 1, 'ennemi', [bebeAtk(2), invoc(2)], { effects: [bebeAtk(2), invoc(4)] }),
  c('trepignement', 'Trépignement', 'sol', 'attaque', 'peu-commune', 2, 'ennemi', [{ kind: 'protection-par-soi', status: 'rage', mult: 2 }, dmg(8)], { effects: [{ kind: 'protection-par-soi', status: 'rage', mult: 3 }, dmg(10)] }),
  c('lance-soleil', 'Lance-Soleil', 'plante', 'attaque', 'peu-commune', 2, 'tous', [{ kind: 'lance-soleil', amount: 23 }], { effects: [{ kind: 'lance-soleil', amount: 30 }] }),

  // ——— Nouvelles : liens entre la Rage et le Bébé ———
  c('entrainement', 'Entraînement Intensif', 'combat', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'bebe-perd-pv', amount: 3 }, bebePow(1)], { effects: [{ kind: 'bebe-perd-pv', amount: 3 }, bebePow(2)] }),
  c('garde-parentale', 'Garde Parentale', 'normal', 'talent', 'peu-commune', 1, 'soi', [power('garde-parentale', 1)], { cost: 0 }),
  c('colere-maternelle', 'Colère Maternelle', 'normal', 'talent', 'rare', 2, 'soi', [power('furie-maternelle', 1)], { cost: 1 }),
  c('duo-de-choc', 'Duo de Choc', 'combat', 'talent', 'rare', 2, 'soi', [power('duo-de-choc', 1)], { cost: 1 }),

  // ——— Rares ———
  c('mega-evolution', 'Méga-Évolution', 'normal', 'talent', 'rare', 3, 'soi', [power('amour-filial', 1), bebePow(2)], { cost: 2 }),
  c('dynamo-poing', 'Dynamo-Poing', 'combat', 'attaque', 'rare', 2, 'ennemi', [dmg(14, { parSoi: 'rage', parSoiX: 2 }), st('confusion', 2)], { effects: [dmg(18, { parSoi: 'rage', parSoiX: 2 }), st('confusion', 3)] }),
  c('dernier-recours', 'Dernier Recours', 'normal', 'attaque', 'rare', 2, 'ennemi', [dmg(14, { parBebe: 3 })], { effects: [dmg(20, { parBebe: 3 })] }, ['epuisee']),
  c('giga-impact', 'Rancune', 'spectre', 'talent', 'rare', 1, 'soi', [power('rancune', 1)], { effects: [power('rancune', 1), st('rage', 3, 'soi')] }),
  c('second-souffle', 'Second Souffle', 'normal', 'technique', 'rare', 1, 'soi', [invoc(15)], { effects: [invoc(20)] }, ['epuisee']),
  c('exploforce', 'Exploforce', 'combat', 'attaque', 'rare', 2, 'ennemi', [dmg(14, { parBebe: 2 }), st('defense', -1)], { effects: [dmg(18, { parBebe: 2 }), st('defense', -2)] }),
  c('mitra-poing', 'Mitra-Poing', 'combat', 'attaque', 'rare', 3, 'ennemi', [dmg(26, { parSoi: 'rage', parSoiX: 2 }), { kind: 'perd-statut', status: 'rage' }], { effects: [dmg(34, { parSoi: 'rage', parSoiX: 3 }), { kind: 'perd-statut', status: 'rage' }] }, ['epuisee']),
  c('croissance', 'Croissance', 'plante', 'talent', 'rare', 2, 'soi', [power('croissance', 3)], { effects: [power('croissance', 4)] }),
  c('seisme', 'Séisme', 'sol', 'attaque', 'rare', 2, 'tous', [dmg(9, { parSoi: 'rage', parSoiX: 1 }), bebeAtk()], { effects: [dmg(12, { parSoi: 'rage', parSoiX: 1 }), bebeAtk()] }),
  c('effort', 'Effort', 'normal', 'attaque', 'rare', 1, 'ennemi', [{ kind: 'degats-pv-perdus', amount: 2, per: 2 }], { effects: [{ kind: 'degats-pv-perdus', amount: 6, per: 2 }] }),
  c('rengorgement', 'Rengorgement', 'normal', 'talent', 'rare', 1, 'soi', [power('eveil', 1)], { effects: [power('eveil', 1), bebePow(1)] }),
  c('ultimawashi', 'Ultimawashi', 'normal', 'attaque', 'rare', 2, 'ennemi', [dmg(16), { kind: 'bebe-attaque', times: 2, status: 'peur', stacks: 1 }], { effects: [dmg(22), { kind: 'bebe-attaque', times: 2, status: 'peur', stacks: 1 }] }),
  c('damocles', 'Damoclès', 'normal', 'attaque', 'rare', 2, 'ennemi', [dmg(20), hpLoss(5), bebeAtk(2)], { effects: [dmg(26), hpLoss(5), bebeAtk(2)] }),
];

// Cartes de Zeraora : enchaînements (Courant), Marques électriques (perte de PV à chaque Marque reçue)
// et quelques exécutions. Le Poing Plasma se forge à 10 Courant (carte unique, voir core/combat/zeraora.ts).
import type { CardDef, Effect } from '../core/model';
import { cardMaker, dmg, draw, hpLoss, multi, pa, power, prot, st } from './card-kit';

const c = cardMaker('zeraora', 'zer');

const cur = (n: number): Effect => st('courant', n, 'soi');
const mk = (n: number): Effect => st('marque', n);
const mkAll = (n: number): Effect => st('marque', n, 'tous');
/** Dégâts + X par Courant. */
const dC = (amount: number, x = 1): Effect => dmg(amount, { parSoi: 'courant', parSoiX: x });
const z = (id: string, n: number, fx?: Effect[]): Effect => ({ kind: 'zeraora', id, n, ...(fx ? { fx } : {}) });
/** Effets bonus avec au moins N Courant. */
const siC = (n: number, fx: Effect[]): Effect => z('si-courant', n, fx);
const protC = (mult: number): Effect => ({ kind: 'protection-par-soi', status: 'courant', mult });

export const ZERAORA_CARDS: CardDef[] = [
  // ——— Carte unique, forgée à 10 Courant (jamais en récompense) ———
  { ...c('poing-plasma', 'Poing Plasma', 'electrik', 'attaque', 'rare', 2, 'ennemi', [dC(16), mk(3)], { effects: [dC(20, 2), mk(4)] }), special: true },

  // ——— Méga-Évolution (Zeraoranite) ———
  { ...c('mega-evolution', 'Méga-Évolution', 'electrik', 'talent', 'rare', 3, 'soi', [z('mega', 1)], { cost: 2 }), special: true },

  // ——— Départ ———
  c('etincelle', 'Étincelle', 'electrik', 'attaque', 'depart', 1, 'ennemi', [dmg(6)], { effects: [dmg(9)] }),
  c('detection', 'Détection', 'combat', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
  c('vive-attaque', 'Vive-Attaque', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(3), cur(1)], { effects: [dmg(5), cur(1)] }),
  c('chargeur', 'Chargeur', 'electrik', 'technique', 'commune', 1, 'soi', [cur(3), draw(1)], { effects: [cur(4), draw(1)] }),

  // ——— Communes (28) ———
  c('allumage', 'Allumage', 'electrik', 'technique', 'commune', 0, 'soi', [cur(2)], { effects: [cur(3)] }, ['conservee']),
  c('eclair', 'Arc Volt', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(5), cur(1)], { effects: [dmg(7), cur(2)] }),
  c('vif-eclair', 'Vif Éclair', 'electrik', 'attaque', 'commune', 0, 'ennemi', [dmg(3), siC(3, [draw(1)])], { effects: [dmg(5), siC(3, [draw(1)])] }),
  c('double-pied', 'Double Pied', 'combat', 'attaque', 'commune', 1, 'ennemi', [multi(3, 2), cur(1)], { effects: [multi(4, 2), cur(1)] }),
  c('pied-voltige', 'Pied Voltige', 'combat', 'attaque', 'commune', 1, 'ennemi', [dC(4)], { effects: [dC(6)] }),
  c('crocs-eclair', 'Crocs Éclair', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(6), mk(1)], { effects: [dmg(8), mk(2)] }),
  c('toile-elek', 'Toile Élek', 'electrik', 'technique', 'commune', 1, 'tous', [mkAll(1), cur(2)], { effects: [mkAll(2), cur(2)] }),
  c('garde-large', 'Garde Large', 'normal', 'technique', 'commune', 1, 'soi', [prot(6), cur(1)], { effects: [prot(9), cur(1)] }),
  c('hate', 'Hâte', 'psy', 'technique', 'commune', 0, 'soi', [cur(2), draw(1)], { effects: [cur(3), draw(1)] }, ['epuisee']),
  c('rayon-signal', 'Rayon Signal', 'insecte', 'attaque', 'commune', 1, 'ennemi', [dmg(6), mk(1)], { effects: [dmg(9), mk(1)] }),
  c('ombre-portee', 'Ombre Fulgurante', 'spectre', 'attaque', 'commune', 0, 'ennemi', [dmg(3), mk(1)], { effects: [dmg(5), mk(1)] }),
  c('feinte', 'Feinte', 'normal', 'attaque', 'commune', 1, 'ennemi', [{ kind: 'casse-protection' }, dmg(5), cur(1)], { effects: [{ kind: 'casse-protection' }, dmg(8), cur(1)] }),
  c('griffe', 'Griffe', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(7)], { effects: [dmg(10)] }),
  c('mach-punch', 'Mach Punch', 'combat', 'attaque', 'commune', 0, 'ennemi', [dmg(4)], { effects: [dmg(6)] }),
  c('recharge', 'Recharge', 'electrik', 'technique', 'commune', 1, 'soi', [prot(5), cur(2)], { effects: [prot(8), cur(3)] }),
  c('plaie-croix', 'Griffes Croisées', 'insecte', 'attaque', 'commune', 1, 'ennemi', [dmg(3, { hits: 2, parCoup: { status: 'marque', stacks: 1 } })], { effects: [dmg(4, { hits: 2, parCoup: { status: 'marque', stacks: 1 } })] }),
  c('electrocution', 'Électrocution', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parStatut: 'marque' })], { effects: [dmg(6, { parStatut: 'marque', parStatutX: 2 })] }),
  c('groz-yeux', "Groz'Yeux", 'normal', 'technique', 'commune', 1, 'ennemi', [mk(8)], { cost: 0 }, ['epuisee']),
  c('regard-noir', 'Regard Noir', 'tenebres', 'technique', 'commune', 1, 'ennemi', [mk(3), st('attaque', -1)], { effects: [mk(4), st('attaque', -1)] }),
  c('coup-bas', 'Coup Sournois', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { siIntentAttaque: 10 }), mk(1)], { effects: [dmg(8, { siIntentAttaque: 13 }), mk(1)] }),
  c('pisto-poing', 'Pisto-Poing', 'acier', 'attaque', 'commune', 1, 'ennemi', [multi(2, 3)], { effects: [multi(3, 3)] }),
  c('dynamo-poing', 'Dynamo-Poing', 'combat', 'attaque', 'commune', 2, 'ennemi', [dmg(10), cur(2)], { effects: [dmg(14), cur(3)] }),
  c('poing-eclair', 'Poing Éclair', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('paralysie', 1)], { effects: [dmg(8), st('paralysie', 2)] }),
  c('cage-eclair', 'Cage Plasma', 'electrik', 'technique', 'commune', 1, 'ennemi', [st('paralysie', 1), mk(2)], { effects: [st('paralysie', 1), mk(3)] }),
  c('demi-tour', 'Volte-Face', 'insecte', 'attaque', 'commune', 1, 'ennemi', [dmg(5), draw(1)], { effects: [dmg(7), draw(1)] }),
  c('aiguisage', 'Griffes Aiguisées', 'normal', 'technique', 'commune', 0, 'soi', [st('affutage', 3, 'soi'), cur(1)], { effects: [st('affutage', 5, 'soi'), cur(1)] }),
  c('garde-statique', 'Garde Statique', 'electrik', 'technique', 'commune', 1, 'soi', [prot(4), protC(1)], { effects: [prot(6), protC(1)] }),
  c('rideau-electrik', 'Rideau Électrik', 'electrik', 'technique', 'commune', 1, 'soi', [protC(2), { kind: 'perd-statut', status: 'courant' }], { effects: [protC(3), { kind: 'perd-statut', status: 'courant' }] }),
  c('sprint-statique', 'Sprint Statique', 'electrik', 'technique', 'commune', 1, 'soi', [draw(2), z('garde-courant', 1)], { effects: [draw(3), z('garde-courant', 1)] }),

  // ——— Peu communes (32) ———
  c('machoire-electrique', 'Mâchoire Électrique', 'electrik', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(8), mk(3)], { effects: [dmg(11), mk(4)] }),
  c('electacle', 'Électacle', 'electrik', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10), siC(5, [pa(1)])], { effects: [dmg(13), siC(5, [pa(1)])] }),
  c('eclair-fou', 'Éclair Fou', 'electrik', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(10), hpLoss(3), cur(2)], { effects: [dmg(14), hpLoss(3), cur(2)] }),
  c('lame-de-minuit', 'Griffe Nocturne', 'tenebres', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(12), mk(2)], { effects: [dmg(16), mk(3)] }),
  c('tranche-nuit', 'Tranche-Ombre', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6, { doubleSiBlesse: true })], { effects: [dmg(9, { doubleSiBlesse: true })] }),
  c('ombre-traquante', 'Ombre Traquante', 'spectre', 'technique', 'peu-commune', 1, 'tous', [mkAll(2), draw(1)], { effects: [mkAll(3), draw(1)] }),
  c('mauvais-oeil', 'Mauvais Œil', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [z('marque-courant', 2)], { effects: [z('marque-courant', 1)] }),
  c('regard-medusant', 'Regard Médusant', 'normal', 'technique', 'peu-commune', 2, 'ennemi', [mk(4), st('paralysie', 1)], { effects: [mk(6), st('paralysie', 1)] }),
  c('uppercut', 'Uppercut', 'combat', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(7), siC(5, [dmg(6)])], { effects: [dmg(9), siC(5, [dmg(8)])] }),
  c('close-combat', 'Close Combat', 'combat', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(18), st('defense', -1, 'soi')], { effects: [dmg(24), st('defense', -1, 'soi')] }),
  c('puissance', 'Puissance', 'normal', 'technique', 'peu-commune', 1, 'soi', [st('attaque', 1, 'soi'), cur(2)], { effects: [st('attaque', 2, 'soi'), cur(2)] }, ['epuisee']),
  c('danse-lames', 'Danse Lames', 'normal', 'technique', 'peu-commune', 1, 'soi', [st('attaque', 2, 'soi')], { effects: [st('attaque', 3, 'soi')] }, ['epuisee']),
  c('decharge', 'Décharge', 'electrik', 'attaque', 'peu-commune', 1, 'ennemi', [z('decharge', 2)], { effects: [z('decharge', 3)] }),
  c('onde-de-choc', 'Onde de Choc', 'electrik', 'attaque', 'peu-commune', 2, 'tous', [z('decharge-tous', 1)], { cost: 1 }),
  c('surcharge', 'Surcharge', 'electrik', 'technique', 'peu-commune', 0, 'soi', [z('double-courant', 1)], { keywords: [] }, ['epuisee']),
  c('courant-continu', 'Courant Continu', 'electrik', 'technique', 'peu-commune', 1, 'soi', [z('garde-courant', 1), cur(3)], { effects: [z('garde-courant', 1), cur(5)] }),
  c('influx', 'Influx', 'electrik', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'pioche-par-soi', status: 'courant', per: 3 }], { effects: [{ kind: 'pioche-par-soi', status: 'courant', per: 2 }] }),
  c('bouclier-plasma', 'Bouclier Plasma', 'electrik', 'technique', 'peu-commune', 2, 'soi', [prot(8), protC(1)], { effects: [prot(12), protC(1)] }),
  c('turbo-charge', 'Turbo-Charge', 'electrik', 'technique', 'peu-commune', 0, 'soi', [siC(4, [pa(1), draw(1)])], { effects: [siC(3, [pa(1), draw(1)])] }, ['epuisee']),
  c('traque', 'Traque', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6), z('execution-marque', 2)], { effects: [dmg(8), z('execution-marque', 3)] }),
  c('hallali', 'Hallali', 'normal', 'attaque', 'peu-commune', 2, 'tous', [dmg(5), z('execution-tous', 6)], { effects: [dmg(7), z('execution-tous', 9)] }),
  c('foudroiement', 'Foudroiement', 'electrik', 'technique', 'peu-commune', 1, 'tous', [z('declenche-marques', 1)], { cost: 0 }),
  c('reperage', 'Repérage', 'tenebres', 'technique', 'peu-commune', 0, 'ennemi', [mk(2), draw(1)], { effects: [mk(3), draw(1)] }),
  c('arc-electrique', 'Arc Électrique', 'electrik', 'technique', 'peu-commune', 1, 'ennemi', [z('propage-marque', 1)], { effects: [mk(1), z('propage-marque', 1)] }),
  c('electro-toile', 'Électro-Toile', 'electrik', 'attaque', 'peu-commune', 1, 'tous', [dmg(3), mkAll(1)], { effects: [dmg(4), mkAll(2)] }),
  c('morsure-plasma', 'Morsure Plasma', 'electrik', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(4, { hits: 3, parCoup: { status: 'marque', stacks: 1 } })], { effects: [dmg(5, { hits: 3, parCoup: { status: 'marque', stacks: 1 } })] }),
  c('pas-eclair', 'Pas Éclair', 'electrik', 'technique', 'peu-commune', 1, 'soi', [prot(6), cur(2), draw(1)], { effects: [prot(8), cur(2), draw(1)] }),
  c('contre-courant', 'Contre-Courant', 'combat', 'technique', 'peu-commune', 1, 'soi', [prot(5), { kind: 'epine-tour', amount: 3 }, cur(1)], { effects: [prot(7), { kind: 'epine-tour', amount: 5 }, cur(1)] }),
  c('reflexe-volt', 'Réflexe Volt', 'electrik', 'technique', 'peu-commune', 0, 'soi', [prot(4), cur(1)], { effects: [prot(6), cur(1)] }, ['conservee']),
  c('reacteur-plasma', 'Réacteur Plasma', 'electrik', 'talent', 'peu-commune', 1, 'soi', [power('zer-reacteur', 2)], { effects: [power('zer-reacteur', 3)] }),
  c('appel-plasma', 'Appel du Plasma', 'electrik', 'talent', 'peu-commune', 1, 'soi', [power('zer-appel-plasma', 1)], { cost: 0 }),
  c('champ-magnetique', 'Champ Magnétique', 'electrik', 'talent', 'peu-commune', 2, 'soi', [power('zer-champ-magnetique', 1)], { cost: 1 }),
  c('instinct-traqueur', 'Instinct Traqueur', 'tenebres', 'talent', 'peu-commune', 1, 'soi', [power('zer-traqueur', 2)], { effects: [power('zer-traqueur', 3)] }),

  // ——— Rares (15) ———
  { ...c('charge-foudre', 'Charge Foudre', 'electrik', 'attaque', 'rare', 2, 'ennemi', [dmg(25), hpLoss(6)], { effects: [dmg(32), hpLoss(6)] }), freeIfCourant: 6 },
  c('coup-de-grace', 'Coup de Grâce', 'electrik', 'attaque', 'rare', 2, 'ennemi', [dmg(10), z('execution-courant', 15)], { effects: [dmg(14), z('execution-courant', 20)] }),
  c('vitesse-extreme', 'Vitesse Extrême', 'normal', 'attaque', 'rare', 0, 'ennemi', [dmg(6), cur(2), draw(1)], { effects: [dmg(8), cur(3), draw(1)] }),
  c('fatal-foudre', 'Foudre Fatale', 'electrik', 'attaque', 'rare', 3, 'ennemi', [dC(18, 2)], { effects: [dC(24, 2)] }),
  c('tonnerre', 'Tonnerre Plasma', 'electrik', 'attaque', 'rare', 2, 'tous', [dmg(12), st('paralysie', 1, 'tous')], { effects: [dmg(16), st('paralysie', 1, 'tous')] }),
  c('danse-plasma', 'Danse Plasma', 'electrik', 'talent', 'rare', 2, 'soi', [power('zer-danse-plasma', 5)], { effects: [power('zer-danse-plasma', 7)] }),
  c('surtension', 'Surtension', 'electrik', 'talent', 'rare', 2, 'soi', [power('zer-surtension', 1)], { cost: 1 }),
  c('foudre-latente', 'Foudre Latente', 'electrik', 'talent', 'rare', 2, 'soi', [power('zer-foudre-latente', 1)], { cost: 1 }),
  c('tempete-plasma', 'Tempête Plasma', 'electrik', 'attaque', 'rare', 2, 'ennemi', [dmg(3, { hits: 1, hitsParSoi: 'courant', hitsParSoiPer: 2 })], { effects: [dmg(4, { hits: 1, hitsParSoi: 'courant', hitsParSoiPer: 2 })] }),
  c('sentence', 'Sentence', 'tenebres', 'technique', 'rare', 2, 'tous', [z('marque-courant-tous', 1)], { cost: 1 }, ['epuisee']),
  c('proie', 'Proie', 'tenebres', 'technique', 'rare', 1, 'ennemi', [{ kind: 'multiplie-statut', status: 'marque', mult: 2 }], { keywords: [] }, ['epuisee']),
  c('survoltage', 'Survoltage', 'electrik', 'technique', 'rare', 1, 'soi', [cur(5), pa(1)], { effects: [cur(7), pa(1)] }, ['epuisee']),
  c('coup-fulgurant', 'Coup Fulgurant', 'combat', 'attaque', 'rare', 1, 'ennemi', [dmg(4, { hitsParJouees: true })], { effects: [dmg(5, { hitsParJouees: true })] }),
  c('predateur', 'Prédateur', 'tenebres', 'attaque', 'rare', 2, 'ennemi', [dmg(8), z('declenche-cible', 2)], { effects: [dmg(10), z('declenche-cible', 3)] }),
  c('foudre-celeste', 'Foudre Céleste', 'electrik', 'attaque', 'rare', 3, 'tous', [dmg(10), mkAll(3)], { effects: [dmg(14), mkAll(4)] }),
];

/** Carte forgée à 10 Courant : « plasma:N » = Poing Plasma (amélioré) avec +N à toutes ses valeurs. */
export const PLASMA_ID = 'zer-poing-plasma';
export function plasmaDef(defId: string, upgraded: boolean, base: CardDef): CardDef {
  const n = Math.max(0, parseInt(defId.split(':')[1] ?? '0', 10) || 0);
  const effects = base.effects.map((e): Effect => {
    if (e.kind === 'degats') return { ...e, amount: e.amount + n };
    if (e.kind === 'statut') return { ...e, stacks: e.stacks + n };
    return e;
  });
  return { ...base, id: defId, effects, name: `Poing Plasma${upgraded ? '+' : ''}${n ? ` (+${n})` : ''}`, artName: 'Poing Plasma' };
}

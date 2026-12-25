// Cartes de la Nuit Noire : 4 cartes par Pokémon jouable, débloquées pour tous les modes
// une fois Éthernatos vaincu avec ce Pokémon. Bonus quand tu es Dynamax.
import type { CardDef, CharacterId, Effect } from '../core/model';
import { addCards, bebeAtk, bebePow, bebeProt, cardMaker, dmg, draw, invoc, pa, prot, si, st, wall } from './card-kit';

const dyn = (fx: Effect[]): Effect => si({ dynamax: true }, fx);
const plus1: Effect = { kind: 'prolonge-dynamax', amount: 1 };
const aura = (amount: number): Effect => ({ kind: 'aura', amount });
const cur = (n: number): Effect => st('courant', n, 'soi');
const b = (id: string, n: number): Effect => ({ kind: 'brindibou', id, n });
const cr = (id: string, n: number, o?: string): Effect => ({ kind: 'cremy', id, n, ...(o ? { o } : {}) });
const pose = (o: string, n = 1): Effect => cr('poser', n, o);
const chg = (p: 'plus' | 'moins', n: number, on?: 'tous'): Effect => ({ kind: 'pole', id: 'charge', p, n, on });
const argent = (amount: number): Effect => ({ kind: 'argent', amount });

const ri = cardMaker('riolu', 'riolu-nn');
const vi = cardMaker('vipelierre', 'vip-nn');
const ka = cardMaker('kangourex', 'kan-nn');
const ca = cardMaker('caninos', 'can-nn');
const me = cardMaker('mew', 'mew-nn');
const qu = cardMaker('quelorior', 'quel-nn');
const du = cardMaker('duo', 'duo-nn');
const mi = cardMaker('mime', 'mime-nn');
const mu = cardMaker('munja', 'mun-nn');
const zo = cardMaker('zorua', 'zor-nn');
const ev = cardMaker('evoli', 'evo-nn');
const ze = cardMaker('zeraora', 'zer-nn');
const br = cardMaker('brindibou', 'brin-nn');
const cm = cardMaker('cremy', 'crem-nn');

const RAW: CardDef[] = [
  // ——— Riolu ———
  ri('poing-dynamax', 'Poing Dynamax', 'combat', 'attaque', 'commune', 1, 'ennemi', [dmg(7), aura(2), dyn([aura(4)])], { effects: [dmg(10), aura(3), dyn([aura(5)])] }),
  ri('aura-ecarlate', 'Aura Écarlate', 'combat', 'technique', 'peu-commune', 1, 'soi', [aura(5), prot(5), dyn([plus1])], { effects: [aura(7), prot(7), dyn([plus1])] }),
  ri('onde-infinimax', 'Onde Infinimax', 'combat', 'attaque', 'peu-commune', 2, 'tous', [dmg(6), dyn([dmg(6)])], { effects: [dmg(9), dyn([dmg(8)])] }),
  ri('lame-du-prince', 'Lame du Prince', 'acier', 'attaque', 'rare', 2, 'ennemi', [dmg(13), si({ aura: 10 }, [dmg(8)])], { effects: [dmg(17), si({ aura: 10 }, [dmg(10)])] }),
  // ——— Vipélierre ———
  vi('vegemax-vipere', 'Végémax Vipère', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('ligote', 1), dyn([st('vampigraine', 3)])], { effects: [dmg(9), st('ligote', 1), dyn([st('vampigraine', 4)])] }),
  vi('liane-gigamax', 'Liane Gigamax', 'plante', 'technique', 'peu-commune', 1, 'ennemi', [st('ligote', 1), st('vampigraine', 3), dyn([st('ligote', 1)])], { effects: [st('ligote', 2), st('vampigraine', 3), dyn([st('ligote', 1)])] }),
  vi('champ-de-la-nuit', 'Champ de la Nuit', 'plante', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'meteo', id: 'champ-herbu', turns: 5 }, prot(5), dyn([plus1])], { effects: [{ kind: 'meteo', id: 'champ-herbu', turns: 5 }, prot(8), dyn([plus1])] }),
  vi('tempete-florale-max', 'Tempête Florale Max', 'plante', 'attaque', 'rare', 2, 'tous', [dmg(5, { parStatut: 'vampigraine', parStatutX: 1 }), dyn([st('vampigraine', 3, 'tous')])], { effects: [dmg(8, { parStatut: 'vampigraine', parStatutX: 2 }), dyn([st('vampigraine', 3, 'tous')])] }),
  // ——— Kangourex ———
  ka('charge-dynamax', 'Charge Dynamax', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), bebeAtk(), dyn([bebeAtk()])], { effects: [dmg(9), bebeAtk(), dyn([bebeAtk()])] }),
  ka('calin-gigamax', 'Câlin Gigamax', 'normal', 'technique', 'peu-commune', 1, 'soi', [invoc(5), bebePow(1), dyn([bebePow(2)])], { effects: [invoc(7), bebePow(1), dyn([bebePow(2)])] }),
  ka('bouclier-maternel', 'Bouclier Maternel', 'normal', 'technique', 'peu-commune', 1, 'soi', [prot(6), bebeProt(6), dyn([plus1])], { effects: [prot(9), bebeProt(9), dyn([plus1])] }),
  ka('ruee-infinimax', 'Ruée Infinimax', 'normal', 'attaque', 'rare', 2, 'ennemi', [dmg(8), bebeAtk(2), dyn([bebeAtk(2)])], { effects: [dmg(12), bebeAtk(2), dyn([bebeAtk(2)])] }),
  // ——— Caninos ———
  ca('pyromax-ardent', 'Pyromax Ardent', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('brulure', 2), dyn([st('brulure', 2)])], { effects: [dmg(9), st('brulure', 3), dyn([st('brulure', 2)])] }),
  ca('flamme-gigamax', 'Flamme Gigamax', 'feu', 'attaque', 'peu-commune', 2, 'tous', [dmg(4), st('brulure', 2), dyn([{ kind: 'detonation', status: 'brulure', per: 2 }])], { effects: [dmg(6), st('brulure', 3), dyn([{ kind: 'detonation', status: 'brulure', per: 2 }])] }),
  ca('crocs-de-la-nuit', 'Crocs de la Nuit', 'feu', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5, { parStatut: 'brulure', parStatutX: 2 }), dyn([plus1])], { effects: [dmg(7, { parStatut: 'brulure', parStatutX: 3 }), dyn([plus1])] }),
  ca('soleil-ecarlate', 'Soleil Écarlate', 'feu', 'technique', 'rare', 1, 'tous', [{ kind: 'meteo', id: 'zenith', turns: 5 }, st('brulure', 3), dyn([pa(1)])], { cost: 0 }, ['epuisee']),
  // ——— Mew ———
  me('psychomax', 'Psychomax', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { siAutrePoke: 3 }), dyn([draw(1)])], { effects: [dmg(9, { siAutrePoke: 3 }), dyn([draw(1)])] }),
  me('genome-gigamax', 'Génome Gigamax', 'psy', 'technique', 'peu-commune', 1, 'soi', [addCards(1), dyn([addCards(1)])], { cost: 0 }, ['epuisee']),
  me('rayon-eternel', 'Rayon Éternel', 'psy', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(0, { parTypesMain: 3 }), dyn([dmg(8)])], { effects: [dmg(0, { parTypesMain: 4 }), dyn([dmg(8)])] }),
  me('eveil-ancestral', 'Éveil Ancestral', 'psy', 'technique', 'rare', 1, 'soi', [{ kind: 'choix-type', count: 1 }, dyn([plus1])], { effects: [{ kind: 'choix-type', count: 2 }, dyn([plus1])] }, ['epuisee']),
  // ——— Quelorior ———
  qu('pinceau-dynamax', 'Pinceau Dynamax', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), argent(4), dyn([argent(6)])], { effects: [dmg(9), argent(5), dyn([argent(8)])] }),
  qu('toile-gigamax', 'Toile Gigamax', 'normal', 'technique', 'peu-commune', 0, 'ennemi', [{ kind: 'gribouille', enchant: false }, dyn([draw(1)])], { effects: [{ kind: 'gribouille', enchant: true }, dyn([draw(1)])] }, ['epuisee']),
  qu('fresque-ecarlate', 'Fresque Écarlate', 'normal', 'technique', 'peu-commune', 1, 'soi', [draw(2), prot(3), dyn([plus1])], { effects: [draw(2), prot(6), dyn([plus1])] }),
  qu('chef-d-oeuvre-infini', 'Chef-d’Œuvre Infini', 'normal', 'attaque', 'rare', 2, 'ennemi', [dmg(12), argent(10), dyn([dmg(10)])], { effects: [dmg(16), argent(12), dyn([dmg(12)])] }),
  // ——— Posipi & Négapi ———
  du('fulguromax-plus', 'Fulguromax Plus', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(6), chg('plus', 1), dyn([chg('plus', 1)])], { effects: [dmg(9), chg('plus', 1), dyn([chg('plus', 2)])] }),
  du('fulguromax-moins', 'Fulguromax Moins', 'electrik', 'technique', 'commune', 1, 'ennemi', [chg('moins', 2), prot(5), dyn([prot(5)])], { effects: [chg('moins', 2), prot(8), dyn([prot(6)])] }),
  du('orage-gigamax', 'Orage Gigamax', 'electrik', 'attaque', 'peu-commune', 2, 'tous', [dmg(5), chg('plus', 1, 'tous'), dyn([plus1])], { effects: [dmg(8), chg('plus', 1, 'tous'), dyn([plus1])] }),
  du('decharge-infinie', 'Décharge Infinie', 'electrik', 'attaque', 'rare', 2, 'ennemi', [{ kind: 'pole', id: 'decharge', p: 'plus', n: 4 }, dyn([{ kind: 'pole', id: 'decharge', p: 'moins', n: 4 }])], { effects: [{ kind: 'pole', id: 'decharge', p: 'plus', n: 5 }, dyn([{ kind: 'pole', id: 'decharge', p: 'moins', n: 5 }])] }),
  // ——— M. Mime ———
  mi('psychomax-mime', 'Psychomax Mimé', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { siMur: 4 }), dyn([prot(4)])], { effects: [dmg(9, { siMur: 5 }), dyn([prot(5)])] }),
  mi('mur-gigamax', 'Mur Gigamax', 'psy', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'mur-manquant' }, dyn([plus1])], { cost: 0 }),
  mi('mime-infini', 'Mime Infini', 'psy', 'attaque', 'peu-commune', 1, 'ennemi', [{ kind: 'degats-murs', per: 2 }, dyn([draw(1)])], { effects: [{ kind: 'degats-murs', per: 3 }, dyn([draw(1)])] }),
  mi('rideau-de-la-nuit', 'Rideau de la Nuit', 'psy', 'technique', 'rare', 2, 'soi', [wall('mur-protection'), wall('mur-lumiere'), dyn([plus1])], { cost: 1 }, ['epuisee']),
  // ——— Munja ———
  mu('spectromax', 'Spectromax', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { parEpuisee: 1 }), dyn([st('defense', -1)])], { effects: [dmg(7, { parEpuisee: 1 }), dyn([st('defense', -1)])] }),
  mu('ombre-gigamax', 'Ombre Gigamax', 'spectre', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'epuise-choix', count: 1 }, pa(1), dyn([draw(2)])], { effects: [{ kind: 'epuise-choix', count: 1, draw: 1 }, pa(1), dyn([draw(2)])] }),
  mu('mue-de-la-nuit', 'Mue de la Nuit', 'insecte', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'protection-par-epuisee', per: 2 }, dyn([plus1])], { effects: [{ kind: 'protection-par-epuisee', per: 3 }, dyn([plus1])] }),
  mu('requiem-infinimax', 'Requiem Infinimax', 'spectre', 'attaque', 'rare', 2, 'tous', [dmg(5, { parEpuisee: 1 }), dyn([{ kind: 'epuise-malediction', count: 2 }])], { effects: [dmg(7, { parEpuisee: 1 }), dyn([{ kind: 'epuise-malediction', count: 2 }])] }),
  // ——— Zorua ———
  zo('sombromax', 'Sombromax', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('tourmente', 1), dyn([st('tourmente', 1)])], { effects: [dmg(9), st('tourmente', 1), dyn([st('tourmente', 1)])] }),
  zo('illusion-gigamax', 'Illusion Gigamax', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'second-visage' }, dyn([plus1])], { effects: [{ kind: 'second-visage' }, prot(5), dyn([plus1])] }),
  zo('masque-ecarlate', 'Masque Écarlate', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'prot-deguise', amount: 7, bonus: 4 }, dyn([prot(5)])], { effects: [{ kind: 'prot-deguise', amount: 10, bonus: 5 }, dyn([prot(5)])] }),
  zo('nuit-sans-fin', 'Nuit sans Fin', 'tenebres', 'attaque', 'rare', 2, 'tous', [dmg(5, { doubleSiStatut: 'tourmente' }), dyn([st('tourmente', 2)])], { effects: [dmg(8, { doubleSiStatut: 'tourmente' }), dyn([st('tourmente', 2)])] }),
  // ——— Zeraora ———
  ze('fulguromax-plasma', 'Fulguromax Plasma', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parSoi: 'courant', parSoiX: 1 }), cur(1), dyn([cur(2)])], { effects: [dmg(6, { parSoi: 'courant', parSoiX: 1 }), cur(1), dyn([cur(2)])] }),
  ze('marque-gigamax', 'Marque Gigamax', 'tenebres', 'technique', 'peu-commune', 1, 'tous', [st('marque', 2, 'tous'), dyn([st('marque', 2, 'tous')])], { effects: [st('marque', 3, 'tous'), dyn([st('marque', 2, 'tous')])] }),
  ze('courant-infini', 'Courant Infini', 'electrik', 'technique', 'peu-commune', 0, 'soi', [cur(3), dyn([plus1])], { effects: [cur(4), dyn([plus1])] }),
  ze('plasma-de-la-nuit', 'Plasma de la Nuit', 'electrik', 'attaque', 'rare', 2, 'ennemi', [dmg(6, { parStatut: 'marque', parStatutX: 3 }), dyn([cur(3)])], { effects: [dmg(9, { parStatut: 'marque', parStatutX: 4 }), dyn([cur(3)])] }),
  // ——— Brindibou ———
  br('aeromax-plume', 'Aéromax Plume', 'vol', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { tir: true }), st('visee', 2, 'soi'), dyn([st('visee', 3, 'soi')])], { effects: [dmg(9, { tir: true }), st('visee', 2, 'soi'), dyn([st('visee', 4, 'soi')])] }),
  br('regard-gigamax', 'Regard Gigamax', 'psy', 'technique', 'peu-commune', 1, 'soi', [b('observer', 2), dyn([b('plume', 1)])], { effects: [b('observer', 3), dyn([b('plume', 1)])] }),
  br('plumes-de-la-nuit', 'Plumes de la Nuit', 'spectre', 'technique', 'peu-commune', 1, 'soi', [b('plume', 2), dyn([plus1])], { effects: [b('plume', 3), dyn([plus1])] }),
  br('fleche-infinimax', 'Flèche Infinimax', 'vol', 'attaque', 'rare', 2, 'ennemi', [dmg(14, { tir: true }), dyn([b('visee-mult', 2)])], { effects: [dmg(18, { tir: true }), dyn([b('visee-mult', 2)])] }),
  // ——— Crèmy ———
  cm('enchantomax-sucre', 'Enchantomax Sucré', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(6), pose('etoile'), dyn([pose('hasard')])], { effects: [dmg(9), pose('etoile'), dyn([pose('hasard')])] }),
  cm('gateau-gigamax', 'Gâteau Gigamax', 'fee', 'technique', 'peu-commune', 1, 'soi', [pose('hasard', 2), dyn([pose('hasard', 1)])], { cost: 0 }),
  cm('degustation-nocturne', 'Dégustation Nocturne', 'fee', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5), cr('deguster', 1), dyn([plus1])], { effects: [dmg(8), cr('deguster', 1), dyn([plus1])] }),
  cm('tarte-infinimax', 'Tarte Infinimax', 'fee', 'technique', 'rare', 2, 'soi', [pose('hasard', 3), cr('deguster', 1), dyn([cr('deguster', 1)])], { cost: 1 }, ['epuisee']),
  // ——— Évoli ———
  ev('normalomax', 'Normalomax Évolutif', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { parAdaptable: 1 }), dyn([draw(1)])], { effects: [dmg(7, { parAdaptable: 2 }), dyn([draw(1)])] }, ['adaptable']),
  ev('douceur-gigamax', 'Douceur Gigamax', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'protection-par-pioche', per: 2, base: 4 }, dyn([plus1])], { effects: [{ kind: 'protection-par-pioche', per: 3, base: 5 }, dyn([plus1])] }),
  ev('eveil-de-la-nuit', 'Éveil de la Nuit', 'normal', 'technique', 'peu-commune', 1, 'soi', [draw(2), dyn([pa(1)])], { effects: [draw(3), dyn([pa(1)])] }, ['adaptable']),
  ev('evolution-infinimax', 'Évolution Infinimax', 'normal', 'attaque', 'rare', 2, 'ennemi', [dmg(12), { kind: 'purge' }, dyn([dmg(10)])], { effects: [dmg(16), { kind: 'purge' }, dyn([dmg(12)])] }),
];

/** Bonus contre un Pokémon Dynamax ou Gigamax : sur la première attaque de chaque carte d'attaque. */
const DYNA_BONUS: Record<string, number> = { commune: 6, 'peu-commune': 8, rare: 10 };
function withDyna(effects: Effect[], n: number): Effect[] {
  let done = false;
  return effects.map((e) => (e.kind === 'degats' && !done ? ((done = true), { ...e, siDyna: n }) : e));
}
const dynaFx = (effects: Effect[], n: number): Effect[] => (effects.some((e) => e.kind === 'degats') ? withDyna(effects, n) : [...effects, si({ cibleDyna: true }, [dmg(n)])]);
export const NUIT_CARDS: CardDef[] = RAW.map((d) => {
  if (d.category !== 'attaque') return d;
  const n = DYNA_BONUS[d.rarity] ?? 4;
  return { ...d, effects: dynaFx(d.effects, n), upgrade: d.upgrade?.effects ? { ...d.upgrade, effects: dynaFx(d.upgrade.effects, n + 2) } : d.upgrade };
});

/** Cartes de la Nuit Noire de chaque Pokémon (débloquées en vainquant Éthernatos). */
export function nuitCards(c: CharacterId): string[] {
  return NUIT_CARDS.filter((d) => d.character === c).map((d) => d.id);
}

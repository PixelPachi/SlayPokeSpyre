// Cartes du Boss Rush : 4 cartes par Pokémon jouable, débloquées pour tous les modes
// une fois le Boss Rush remporté avec ce Pokémon. Bonus contre un gardien ou un dominant.
import type { CardDef, CharacterId, Effect } from '../core/model';
import { addCards, bebeAtk, bebePow, cardMaker, dmg, draw, invoc, pa, prot, si, st } from './card-kit';

const g = (fx: Effect[]): Effect => si({ gardien: true }, fx);
const aura = (amount: number): Effect => ({ kind: 'aura', amount });
const cur = (n: number): Effect => st('courant', n, 'soi');
const b = (id: string, n: number): Effect => ({ kind: 'brindibou', id, n });
const cr = (id: string, n: number, o?: string): Effect => ({ kind: 'cremy', id, n, ...(o ? { o } : {}) });
const pose = (o: string, n = 1): Effect => cr('poser', n, o);
const chg = (p: 'plus' | 'moins', n: number): Effect => ({ kind: 'pole', id: 'charge', p, n });
const argent = (amount: number): Effect => ({ kind: 'argent', amount });
const gribouille = (enchant: boolean): Effect => ({ kind: 'gribouille', enchant });

const ri = cardMaker('riolu', 'riolu-br');
const vi = cardMaker('vipelierre', 'vip-br');
const ka = cardMaker('kangourex', 'kan-br');
const ca = cardMaker('caninos', 'can-br');
const me = cardMaker('mew', 'mew-br');
const qu = cardMaker('quelorior', 'quel-br');
const du = cardMaker('duo', 'duo-br');
const mi = cardMaker('mime', 'mime-br');
const mu = cardMaker('munja', 'mun-br');
const zo = cardMaker('zorua', 'zor-br');
const ev = cardMaker('evoli', 'evo-br');
const ze = cardMaker('zeraora', 'zer-br');
const br = cardMaker('brindibou', 'brin-br');
const cm = cardMaker('cremy', 'crem-br');

export const RUSH_CARDS: CardDef[] = [
  // ——— Riolu ———
  ri('poing-du-marathon', 'Poing du Marathon', 'combat', 'attaque', 'commune', 1, 'ennemi', [dmg(6), aura(2), g([aura(3)])], { effects: [dmg(9), aura(3), g([aura(4)])] }),
  ri('garde-spatiale', 'Garde Spatiale', 'combat', 'technique', 'commune', 1, 'soi', [prot(5), { kind: 'protection-aura', per: 3 }, g([prot(4)])], { effects: [prot(8), { kind: 'protection-aura', per: 2 }, g([prot(4)])] }),
  ri('aurasphere-spatiale', 'Aurasphère Spatiale', 'combat', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(12), si({ aura: 8 }, [dmg(6)]), g([dmg(6)])], { effects: [dmg(16), si({ aura: 8 }, [dmg(8)]), g([dmg(6)])] }),
  ri('fureur-de-palkia', 'Fureur de Palkia', 'dragon', 'technique', 'rare', 1, 'soi', [aura(8), g([pa(2)])], { cost: 0 }, ['epuisee']),
  // ——— Vipélierre ———
  vi('fouet-du-marathon', 'Fouet du Marathon', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { parStatut: 'vampigraine', parStatutX: 1 }), g([st('vampigraine', 3)])], { effects: [dmg(7, { parStatut: 'vampigraine', parStatutX: 2 }), g([st('vampigraine', 3)])] }),
  vi('graine-tenace', 'Graine Tenace', 'plante', 'technique', 'commune', 1, 'ennemi', [st('vampigraine', 4), g([st('vampigraine', 3)])], { effects: [st('vampigraine', 6), g([st('vampigraine', 4)])] }),
  vi('etreinte-spatiale', 'Étreinte Spatiale', 'plante', 'technique', 'peu-commune', 1, 'ennemi', [st('ligote', 1), prot(4), g([st('defense', -1)])], { effects: [st('ligote', 1), prot(7), g([st('defense', -1)])] }),
  vi('lance-soleil-celeste', 'Lance-Soleil Céleste', 'plante', 'attaque', 'rare', 2, 'ennemi', [dmg(15), si({ cible: 'ligote' }, [dmg(8)]), g([st('ligote', 1)])], { effects: [dmg(20), si({ cible: 'ligote' }, [dmg(10)]), g([st('ligote', 1)])] }),
  // ——— Kangourex ———
  ka('coup-spatial', 'Coup Spatial', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(5), bebeAtk(), g([bebePow(1)])], { effects: [dmg(8), bebeAtk(), g([bebePow(1)])] }),
  ka('garde-du-marathon', 'Garde du Marathon', 'normal', 'technique', 'commune', 1, 'soi', [prot(5), invoc(4), g([invoc(4)])], { effects: [prot(7), invoc(6), g([invoc(4)])] }),
  ka('duo-mere-bebe', 'Duo Mère-Bébé', 'normal', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(8, { parBebe: 1 }), bebeAtk(), g([bebeAtk()])], { effects: [dmg(11, { parBebe: 1 }), bebeAtk(), g([bebeAtk()])] }),
  ka('colere-de-la-portee', 'Colère de la Portée', 'normal', 'technique', 'rare', 1, 'soi', [bebePow(2), st('rage', 2, 'soi'), g([bebePow(2)])], { cost: 0 }, ['epuisee']),
  // ——— Caninos ———
  ca('morsure-du-marathon', 'Morsure du Marathon', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(5), { kind: 'pioche-si-statut', status: 'brulure', amount: 1 }, g([st('brulure', 3)])], { effects: [dmg(8), { kind: 'pioche-si-statut', status: 'brulure', amount: 1 }, g([st('brulure', 3)])] }),
  ca('garde-brulante', 'Garde Brûlante', 'feu', 'technique', 'commune', 1, 'ennemi', [prot(3), { kind: 'protection-par-statut', status: 'brulure', mult: 1 }, g([st('brulure', 2)])], { effects: [prot(5), { kind: 'protection-par-statut', status: 'brulure', mult: 1 }, g([st('brulure', 3)])] }),
  ca('detonation-spatiale', 'Détonation Spatiale', 'feu', 'attaque', 'peu-commune', 2, 'ennemi', [{ kind: 'detonation', status: 'brulure', per: 3 }, g([dmg(8)])], { effects: [{ kind: 'detonation', status: 'brulure', per: 4 }, g([dmg(8)])] }),
  ca('brasier-des-gardiens', 'Brasier des Gardiens', 'feu', 'attaque', 'rare', 2, 'tous', [dmg(6), st('brulure', 3), g([st('brulure', 3)])], { effects: [dmg(9), st('brulure', 4), g([st('brulure', 3)])] }),
  // ——— Mew ———
  me('psyko-marathon', 'Psyko-Marathon', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { siAutrePoke: 2 }), g([dmg(4)])], { effects: [dmg(9, { siAutrePoke: 2 }), g([dmg(5)])] }),
  me('bulle-spatiale', 'Bulle Spatiale', 'psy', 'technique', 'commune', 1, 'soi', [prot(6), si({ autrePoke: true }, [prot(3)]), g([prot(4)])], { effects: [prot(8), si({ autrePoke: true }, [prot(4)]), g([prot(4)])] }),
  me('copie-des-gardiens', 'Copie des Gardiens', 'psy', 'technique', 'peu-commune', 1, 'soi', [addCards(2, 'neutre'), g([draw(1)])], { cost: 0 }, ['epuisee']),
  me('distorsion-ancestrale', 'Distorsion Ancestrale', 'psy', 'attaque', 'rare', 2, 'ennemi', [dmg(0, { parTypesMain: 3 }), g([pa(1)])], { effects: [dmg(0, { parTypesMain: 4 }), g([pa(1)])] }),
  // ——— Quelorior ———
  qu('croquis-du-marathon', 'Croquis du Marathon', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), g([argent(8)])], { effects: [dmg(9), g([argent(10)])] }),
  qu('esquisse-spatiale', 'Esquisse Spatiale', 'normal', 'technique', 'commune', 1, 'soi', [prot(5), draw(1), g([draw(1)])], { effects: [prot(8), draw(1), g([draw(1)])] }),
  qu('gribouille-des-gardiens', 'Gribouille des Gardiens', 'normal', 'technique', 'peu-commune', 0, 'ennemi', [gribouille(false), g([pa(1)])], { effects: [gribouille(true), g([pa(1)])] }, ['epuisee']),
  qu('toile-spatiale', 'Toile Spatiale', 'normal', 'attaque', 'rare', 2, 'tous', [dmg(7), argent(5), g([dmg(5)])], { effects: [dmg(10), argent(6), g([dmg(6)])] }),
  // ——— Posipi & Négapi ———
  du('etincelle-du-marathon', 'Étincelle du Marathon', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(6), g([chg('plus', 2)])], { effects: [dmg(9), g([chg('plus', 2)])] }),
  du('rempart-spatial', 'Rempart Spatial', 'electrik', 'technique', 'commune', 1, 'soi', [prot(6), { kind: 'epine-tour', amount: 3 }, g([prot(4)])], { effects: [prot(9), { kind: 'epine-tour', amount: 4 }, g([prot(4)])] }),
  du('relais-des-gardiens', 'Relais des Gardiens', 'electrik', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'duo-relais' }, g([draw(1), pa(1)])], { effects: [{ kind: 'duo-relais' }, prot(4), g([draw(1), pa(1)])] }, ['epuisee']),
  du('court-circuit-spatial', 'Court-Circuit Spatial', 'electrik', 'attaque', 'rare', 2, 'ennemi', [dmg(10), chg('moins', 1), g([dmg(8)])], { effects: [dmg(14), chg('moins', 2), g([dmg(8)])] }),
  // ——— M. Mime ———
  mi('gifle-du-marathon', 'Gifle du Marathon', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { siMur: 3 }), g([dmg(4)])], { effects: [dmg(9, { siMur: 3 }), g([dmg(5)])] }),
  mi('barriere-spatiale', 'Barrière Spatiale', 'psy', 'technique', 'commune', 1, 'soi', [prot(5), si({ mur: true }, [prot(3)]), g([prot(4)])], { effects: [prot(8), si({ mur: true }, [prot(3)]), g([prot(4)])] }),
  mi('prolongation', 'Prolongation', 'psy', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'prolonge-murs', amount: 2 }, g([draw(2)])], { effects: [{ kind: 'prolonge-murs', amount: 3 }, g([draw(2)])] }),
  mi('grand-final-des-gardiens', 'Grand Final des Gardiens', 'psy', 'attaque', 'rare', 2, 'tous', [{ kind: 'brise-tout', protection: [dmg(10)], lumiere: [dmg(10)] }, g([dmg(6)])], { effects: [{ kind: 'brise-tout', protection: [dmg(14)], lumiere: [dmg(14)] }, g([dmg(6)])] }),
  // ——— Munja ———
  mu('griffe-du-marathon', 'Griffe du Marathon', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parMalediction: 2 }), g([dmg(5)])], { effects: [dmg(6, { parMalediction: 3 }), g([dmg(5)])] }),
  mu('carapace-spatiale', 'Carapace Spatiale', 'insecte', 'technique', 'commune', 1, 'soi', [st('mue', 1, 'soi'), prot(3), g([prot(5)])], { effects: [st('mue', 1, 'soi'), prot(6), g([prot(5)])] }),
  mu('pacte-des-gardiens', 'Pacte des Gardiens', 'spectre', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'epuise-choix', count: 1 }, g([pa(1), draw(1)])], { effects: [{ kind: 'epuise-choix', count: 1, draw: 1 }, g([pa(1), draw(1)])] }),
  mu('neant-spatial', 'Néant Spatial', 'spectre', 'attaque', 'rare', 2, 'ennemi', [dmg(8, { seuilEpuisee: { min: 8, amount: 24 } }), g([dmg(8)])], { effects: [dmg(10, { seuilEpuisee: { min: 6, amount: 28 } }), g([dmg(8)])] }),
  // ——— Zorua ———
  zo('feinte-du-marathon', 'Feinte du Marathon', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(7, { doubleSiStatut: 'tourmente' }), g([st('tourmente', 1)])], { effects: [dmg(9, { doubleSiStatut: 'tourmente' }), g([st('tourmente', 1)])] }),
  zo('leurre-spatial', 'Leurre Spatial', 'tenebres', 'technique', 'commune', 1, 'ennemi', [st('leurre', 1), prot(4), g([prot(4)])], { effects: [st('leurre', 1), prot(7), g([prot(4)])] }),
  zo('visage-des-gardiens', 'Visage des Gardiens', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'second-visage' }, g([draw(2)])], { cost: 0 }),
  zo('tricherie-spatiale', 'Tricherie Spatiale', 'tenebres', 'attaque', 'rare', 2, 'ennemi', [dmg(10, { parAttaqueCible: 3 }), g([st('attaque', -1)])], { effects: [dmg(14, { parAttaqueCible: 3 }), g([st('attaque', -2)])] }),
  // ——— Zeraora ———
  ze('volt-du-marathon', 'Volt du Marathon', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parSoi: 'courant', parSoiX: 1 }), g([st('marque', 2)])], { effects: [dmg(6, { parSoi: 'courant', parSoiX: 1 }), g([st('marque', 2)])] }),
  ze('garde-plasma-spatiale', 'Garde Plasma Spatiale', 'electrik', 'technique', 'commune', 1, 'soi', [{ kind: 'protection-par-soi', status: 'courant', mult: 2 }, cur(1), g([prot(4)])], { effects: [{ kind: 'protection-par-soi', status: 'courant', mult: 3 }, cur(1), g([prot(4)])] }),
  ze('eclair-des-gardiens', 'Éclair des Gardiens', 'electrik', 'attaque', 'peu-commune', 2, 'tous', [dmg(5), st('marque', 1, 'tous'), g([st('marque', 2, 'tous')])], { effects: [dmg(7), st('marque', 1, 'tous'), g([st('marque', 2, 'tous')])] }),
  ze('vitesse-spatiale', 'Vitesse Spatiale', 'electrik', 'technique', 'rare', 1, 'soi', [cur(4), draw(2), g([pa(1)])], { cost: 0 }, ['epuisee']),
  // ——— Brindibou ———
  br('tir-du-marathon', 'Tir du Marathon', 'vol', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { tir: true }), g([st('visee', 4, 'soi')])], { effects: [dmg(9, { tir: true }), g([st('visee', 4, 'soi')])] }),
  br('oeil-spatial', 'Œil Spatial', 'psy', 'technique', 'commune', 1, 'soi', [st('visee', 5, 'soi'), g([draw(1)])], { effects: [st('visee', 7, 'soi'), g([draw(1)])] }),
  br('vol-des-gardiens', 'Vol des Gardiens', 'vol', 'attaque', 'peu-commune', 2, 'tous', [dmg(5), b('plume', 1), g([b('observer', 2)])], { effects: [dmg(7), b('plume', 1), g([b('observer', 2)])] }),
  br('fleche-spatiale', 'Flèche Spatiale', 'vol', 'attaque', 'rare', 2, 'ennemi', [dmg(10, { tir: true }), si({ cible: 'cloue' }, [dmg(8)]), g([b('fleche', 1)])], { effects: [dmg(14, { tir: true }), si({ cible: 'cloue' }, [dmg(8)]), g([b('fleche', 1)])] }),
  // ——— Crèmy ———
  cm('creme-du-marathon', 'Crème du Marathon', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(6), g([pose('coeur')])], { effects: [dmg(9), g([pose('coeur')])] }),
  cm('glacage-spatial', 'Glaçage Spatial', 'fee', 'technique', 'commune', 1, 'soi', [prot(5), pose('fleur'), g([prot(4)])], { effects: [prot(8), pose('fleur'), g([prot(4)])] }),
  cm('festin-des-gardiens', 'Festin des Gardiens', 'fee', 'technique', 'peu-commune', 1, 'soi', [cr('deguster', 1), g([cr('deguster', 1), draw(1)])], { cost: 0 }),
  cm('piece-montee-spatiale', 'Pièce Montée Spatiale', 'fee', 'technique', 'rare', 2, 'soi', [pose('hasard', 2), st('arome', 1, 'soi'), g([pose('hasard', 2)])], { cost: 1 }, ['epuisee']),
  // ——— Évoli ———
  ev('charge-du-marathon', 'Charge du Marathon', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), g([dmg(4)])], { effects: [dmg(9), g([dmg(5)])] }, ['adaptable']),
  ev('esquive-spatiale', 'Esquive Spatiale', 'normal', 'technique', 'commune', 1, 'soi', [prot(5), draw(1), g([prot(4)])], { effects: [prot(7), draw(1), g([prot(4)])] }),
  ev('adaptation-des-gardiens', 'Adaptation des Gardiens', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'protection-par-pioche', per: 2 }, g([draw(2)])], { effects: [{ kind: 'protection-par-pioche', per: 3 }, g([draw(2)])] }),
  ev('potentiel-spatial', 'Potentiel Spatial', 'normal', 'technique', 'rare', 1, 'ennemi', [{ kind: 'atout-evolutif' }, g([pa(1)])], { cost: 0 }, ['epuisee']),
];

/** Cartes du Boss Rush de chaque Pokémon (débloquées en remportant le Boss Rush). */
export function rushCards(c: CharacterId): string[] {
  return RUSH_CARDS.filter((d) => d.character === c).map((d) => d.id);
}

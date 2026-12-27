// Cartes de skin : 4 communes liées à la mécanique du skin + 1 talent légendaire.
// Proposées uniquement quand on joue avec ce skin (champ `skin`).
import type { CardDef, CharacterId, Effect } from '../core/model';
import { bebeAtk, bebePow, bebeProt, cardMaker, dmg, draw, heal, hpLoss, multi, power, prot, smult, st } from './card-kit';
import type { CardMaker } from './card-kit';

const aura = (amount: number): Effect => ({ kind: 'aura', amount });
/** Ressac : dégâts égaux à la Protection du Bébé × mult (consume : le Bébé la perd). */
const protBebeDmg = (mult: number, consume: boolean): Effect => ({ kind: 'degats-prot-bebe', mult, consume });
const invoc = (amount: number): Effect => ({ kind: 'invocation', amount });
const bebeSoin = (amount: number): Effect => ({ kind: 'bebe-soin', amount });

function skin(character: CharacterId, prefix: string, id: string, cards: CardDef[]): CardDef[] {
  void character; void prefix;
  return cards.map((d) => ({ ...d, skin: id }));
}

const rio = cardMaker('riolu', 'rio');
const vip = cardMaker('vipelierre', 'vip');
const kan = cardMaker('kangourex', 'kan');
const mew = cardMaker('mew', 'mew');
const reve = (count: number): Effect => ({ kind: 'reve', count });
const can = cardMaker('caninos', 'can');
const duo = cardMaker('duo', 'duo');
const duoSide = (s: 'posipi' | 'negapi'): CardMaker => (...a) => ({ ...duo(...a), duoSide: s });
const PF = duoSide('posipi');
const NP = duoSide('negapi');
const purge: Effect = { kind: 'purge' };
const mime = cardMaker('mime', 'mime');
const ecl = cardMaker('evoli', 'ecl');
const mur = (m: 'mur-protection' | 'mur-lumiere'): Effect => ({ kind: 'mur', mur: m });
const quel = cardMaker('quelorior', 'quel');
const zor = cardMaker('zorua', 'zor');
const nin = cardMaker('munja', 'nin');
const zer = cardMaker('zeraora', 'zer');
const noe = cardMaker('munja', 'noe');
const bhi = cardMaker('brindibou', 'bhi');
/** Brindibou d'Hisui : Saignement, Tirs (Flèche-Plume), effets propres à Brindibou. */
const sg = (n: number, on: 'cible' | 'tous' = 'cible'): Effect => st('saignement', n, on);
const btir = (n: number): Effect => dmg(n, { tir: true });
const bfx = (id: string, n: number): Effect => ({ kind: 'brindibou', id, n });
const ecarlate = (n: number): Effect => bfx('plume-ecarlate', n);
const grief = (n: number, on: 'cible' | 'soi' | 'tous' = 'cible'): Effect => st('rancoeur', n, on);
/** Carte signature full art d'un skin (bénédiction de Célébi) : jamais proposée en récompense. */
const sig = (d: CardDef, skinId: string): CardDef => ({ ...d, skin: skinId, fullArt: true, special: true });

export const SKIN_CARDS: CardDef[] = [
  // ——— Cartes signature full art des skins (bénédiction de Célébi) ———
  sig(rio('fournaise-cramoisie', 'Fournaise Cramoisie', 'feu', 'attaque', 'rare', 2, 'tous', [dmg(8), st('brulure', 4, 'tous'), aura(3)], { cost: 1 }), 'magma'),
  sig(rio('etreinte-feerique', 'Étreinte Féerique', 'fee', 'attaque', 'rare', 2, 'ennemi', [multi(4, 4), st('attraction', 2)], { effects: [multi(5, 4), st('attraction', 3)] }), 'feerique'),
  sig(vip('grand-elixir', 'Grand Élixir', 'poison', 'technique', 'rare', 2, 'tous', [st('vampigraine', 5, 'tous'), prot(8)], { cost: 1 }), 'alchimiste'),
  sig(kan('maree-du-gardien', 'Marée du Gardien', 'eau', 'technique', 'rare', 2, 'soi', [prot(12), bebeProt(8), { kind: 'double-prot-bebe' }], { cost: 1 }), 'oceanique'),
  sig(can('procession-des-ames', 'Procession des Âmes', 'spectre', 'technique', 'rare', 2, 'soi', [{ kind: 'ames-trio', to: 'main' }], { keywords: ['innee'] }), 'lanterne'),
  sig(kan('embrasement-familial', 'Embrasement Familial', 'feu', 'attaque', 'rare', 2, 'tous', [dmg(10), st('brulure', 2, 'tous'), bebeAtk(1)], { cost: 1 }), 'dragon'),
  sig(can('roc-ancestral', 'Roc Ancestral', 'roche', 'talent', 'rare', 2, 'soi', [power('roc-ancestral', 1)], { keywords: ['innee'] }), 'hisui'),
  sig(mime('grand-gala-de-glace', 'Grand Gala de Glace', 'glace', 'technique', 'rare', 2, 'tous', [{ kind: 'mur', mur: 'mur-protection' }, { kind: 'mur', mur: 'mur-lumiere' }, prot(10), st('gel', 2, 'tous')], { cost: 1 }), 'galar'),
  sig(mew('erreur-fatale', 'Erreur Fatale', 'normal', 'talent', 'rare', 1, 'soi', [power('glitch-amplifie', 1)], { cost: 0 }), 'glitch'),
  sig(ecl('grande-eclipse', 'Grande Éclipse', 'psy', 'technique', 'rare', 2, 'soi', [{ kind: 'prochaine-gratuite' }, { kind: 'equinoxe' }, draw(1)], { cost: 1 }), 'eclipse'),
  { ...zer('plasma-primordial', 'Plasma Primordial', 'electrik', 'attaque', 'rare', 2, 'ennemi', [st('courant', 10, 'soi'), dmg(0, { parSoi: 'courant', parSoiX: 2 })], { cost: 1 }, ['epuisee']), fullArt: true, special: true },
  sig(mew('songe-infini', 'Songe Infini', 'fee', 'technique', 'rare', 2, 'soi', [reve(3), draw(1)], { cost: 1 }), 'onirique'),
  sig(duo('nectar-venimeux', 'Nectar Venimeux', 'poison', 'technique', 'rare', 2, 'tous', [st('poison', 4, 'tous'), heal(6)], { effects: [st('poison', 6, 'tous'), heal(8)] }), 'nectar'),
  sig(quel('fresque-murale', 'Fresque Murale', 'normal', 'technique', 'rare', 2, 'soi', [{ kind: 'tag-main' }], { cost: 1 }, ['epuisee']), 'tag'),
  sig(quel('banco', 'Banco !', 'normal', 'attaque', 'rare', 2, 'ennemi', [dmg(10), { kind: 'argent', amount: 15 }], { effects: [dmg(14), { kind: 'argent', amount: 20 }] }), 'flambeur'),
  // ——— Vipélierre Tisserand de Soie Astrale : remplace Tempête Verte ———
  { ...vip('dard-de-soie', 'Dard de Soie', 'psy', 'attaque', 'depart', 1, 'ennemi', [dmg(6)], { effects: [dmg(9)] }), skin: 'tisserand' },
  { ...vip('abri-de-soie', 'Abri de Soie', 'psy', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }), skin: 'tisserand' },
  // Bénédiction de Célébi pour le Tisserand (carte signature full art)
  { ...vip('apocalypsis-luminis', 'Apocalypsis Luminis', 'psy', 'attaque', 'legendaire', 3, 'tous', [{ kind: 'permucoeur', times: 2 }, dmg(10)], { cost: 2 }, ['epuisee']), skin: 'tisserand', fullArt: true, special: true },
  { ...vip('tempete-de-soie', 'Tempête de Soie', 'psy', 'attaque', 'depart', 2, 'ennemi', [dmg(0, { parEnchant: 5 })], { effects: [dmg(0, { parEnchant: 7 })] }), skin: 'tisserand' },
  // ——— Riolu Cramoisi : l'Aura devient de la Brûlure ———
  ...skin('riolu', 'rio', 'magma', [
    // Cartes de départ du skin
    rio('petit-poing-feu', 'Petit Poing Feu', 'feu', 'attaque', 'depart', 1, 'ennemi', [dmg(2), st('brulure', 1)], { effects: [dmg(4), st('brulure', 1)] }),
    rio('armure-magma', 'Armure Magma', 'feu', 'technique', 'depart', 1, 'soi', [prot(3), aura(2)], { effects: [prot(5), aura(2)] }),
    rio('detonation-energetique', 'Détonation Énergétique', 'feu', 'attaque', 'depart', 1, 'ennemi', [{ kind: 'detonation', status: 'brulure', per: 2, paSi: 5 }], { effects: [{ kind: 'detonation', status: 'brulure', per: 2, paSi: 3 }] }),
    rio('poing-braise', 'Poing Braise', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(5), { kind: 'detonation', status: 'brulure', per: 2 }], { effects: [dmg(8), { kind: 'detonation', status: 'brulure', per: 2 }] }),
    rio('aura-ardente', 'Aura Ardente', 'feu', 'technique', 'commune', 1, 'soi', [prot(5), aura(3)], { effects: [prot(7), aura(4)] }),
    rio('nitrocharge', 'Nitrocharge', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('brulure', 2)], { effects: [dmg(8), st('brulure', 3)] }),
    rio('roue-de-feu', 'Roue de Feu', 'feu', 'attaque', 'commune', 1, 'tous', [dmg(3), st('brulure', 1, 'tous')], { effects: [dmg(5), st('brulure', 2, 'tous')] }),
    rio('coeur-de-magma', 'Cœur de Magma', 'feu', 'talent', 'legendaire', 3, 'soi', [power('coeur-magma', 1)], { cost: 2 }),
    // Cartes du Cramoisi : Brûlure / Magma (Orbe Rouge) et Aura ardente
    rio('coulee-de-lave', 'Coulée de Lave', 'feu', 'attaque', 'commune', 1, 'tous', [dmg(3), st('brulure', 2, 'tous')], { effects: [dmg(4), st('brulure', 3, 'tous')] }),
    rio('poing-volcan', 'Poing Volcan', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { contre: 'brulure' })], { effects: [dmg(9, { contre: 'brulure' })] }),
    rio('bouclier-de-lave', 'Bouclier de Lave', 'feu', 'technique', 'commune', 1, 'soi', [prot(6), aura(2)], { effects: [prot(9), aura(2)] }),
    rio('etincelle-ardente', 'Étincelle Ardente', 'feu', 'technique', 'commune', 0, 'ennemi', [st('brulure', 2)], { effects: [st('brulure', 3)] }),
    rio('eruption', 'Éruption', 'feu', 'attaque', 'peu-commune', 2, 'ennemi', [{ kind: 'detonation', status: 'brulure', per: 3 }], { effects: [{ kind: 'detonation', status: 'brulure', per: 4 }] }),
    rio('flammes-jumelles', 'Flammes Jumelles', 'feu', 'attaque', 'peu-commune', 1, 'ennemi', [{ kind: 'degats', amount: 3, hits: 2, parCoup: { status: 'brulure', stacks: 1 } }], { effects: [{ kind: 'degats', amount: 4, hits: 2, parCoup: { status: 'brulure', stacks: 1 } }] }),
    rio('coeur-ardent', 'Cœur Ardent', 'feu', 'technique', 'peu-commune', 1, 'soi', [aura(4)], { effects: [aura(6)] }),
    rio('roche-fondue', 'Roche Fondue', 'roche', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(4, { parStatut: 'brulure', parStatutX: 2 })], { effects: [dmg(5, { parStatut: 'brulure', parStatutX: 3 })] }),
    rio('magma-primordial', 'Magma Primordial', 'feu', 'talent', 'rare', 1, 'soi', [power('braises', 2)], { cost: 0 }),
    rio('super-volcan', 'Super-Volcan', 'feu', 'attaque', 'rare', 3, 'tous', [{ kind: 'detonation', status: 'brulure', per: 4 }, aura(3)], { cost: 2 }, ['epuisee']),
  ]),
  // ——— Lucario Féerique : attaques Fée et Attraction ———
  ...skin('riolu', 'rio', 'feerique', [
    rio('vent-feerique', 'Vent Féerique', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { contre: 'attraction' })], { effects: [dmg(7, { contre: 'attraction' })] }),
    rio('bisou', 'Bisou', 'fee', 'technique', 'commune', 1, 'ennemi', [st('attraction', 2), prot(3)], { effects: [st('attraction', 3), prot(5)] }),
    rio('doux-baiser', 'Doux Baiser', 'fee', 'attaque', 'commune', 1, 'ennemi', [multi(3, 2), { kind: 'statut', status: 'confusion', stacks: 4, on: 'cible', si: 'attraction' }], { effects: [multi(4, 2), { kind: 'statut', status: 'confusion', stacks: 4, on: 'cible', si: 'attraction' }] }),
    rio('voile-rose', 'Voile Rose', 'fee', 'technique', 'commune', 1, 'soi', [prot(7), aura(1)], { effects: [prot(10), aura(1)] }),
    rio('charme-celeste', 'Charme Céleste', 'fee', 'talent', 'legendaire', 3, 'soi', [power('charme-celeste', 1)], { cost: 2 }),
    // Deck de départ du Lucario Féerique
    rio('frappe-caline', 'Frappe Câline', 'fee', 'attaque', 'depart', 1, 'ennemi', [dmg(5)], { effects: [dmg(8)] }),
    rio('voile-coeur', 'Voile Cœur', 'fee', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
    rio('poing-pastel', 'Poing Pastel', 'fee', 'attaque', 'depart', 1, 'ennemi', [dmg(7), prot(3)], { effects: [dmg(10), prot(4)] }),
    rio('coeur-a-coeur', 'Cœur à Cœur', 'fee', 'attaque', 'depart', 1, 'ennemi', [multi(2, 2)], { effects: [multi(3, 2), draw(1)] }),
    // Cartes du Lucario Féerique : Attraction et double coup du Foulard Rose
    rio('baiser-volant', 'Baiser Volant', 'fee', 'attaque', 'commune', 0, 'ennemi', [dmg(3)], { effects: [dmg(5)] }),
    rio('calin-repete', 'Câlin Répété', 'fee', 'attaque', 'commune', 1, 'ennemi', [multi(3, 2)], { effects: [multi(4, 2)] }),
    rio('oeillade', 'Œillade', 'fee', 'technique', 'commune', 1, 'ennemi', [st('attraction', 2), prot(4)], { effects: [st('attraction', 3), prot(6)] }),
    rio('garde-caline', 'Garde Câline', 'fee', 'technique', 'commune', 1, 'ennemi', [prot(6), st('attraction', 1)], { effects: [prot(9), st('attraction', 1)] }),
    rio('coup-de-foudre', 'Coup de Foudre', 'fee', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6, { contre: 'attraction' }), draw(1)], { effects: [dmg(9, { contre: 'attraction' }), draw(1)] }),
    rio('pluie-de-petales', 'Pluie de Pétales', 'fee', 'attaque', 'peu-commune', 2, 'tous', [dmg(5), st('attraction', 1, 'tous')], { effects: [dmg(7), st('attraction', 2, 'tous')] }),
    rio('coeur-brise', 'Cœur Brisé', 'fee', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(4, { parStatut: 'attraction', parStatutX: 4 })], { effects: [dmg(5, { parStatut: 'attraction', parStatutX: 5 })] }),
    rio('amour-fou', 'Amour Fou', 'fee', 'talent', 'rare', 1, 'soi', [power('amour-fou', 1)], { cost: 0 }),
    rio('pouvoir-lunaire', 'Rayon Lunaire Rose', 'fee', 'attaque', 'rare', 2, 'ennemi', [dmg(16), st('attaque', -1)], { effects: [dmg(22), st('attaque', -1)] }),
    rio('danse-charmante', 'Danse Charmante', 'fee', 'technique', 'rare', 1, 'tous', [st('attraction', 2, 'tous')], { cost: 0 }, ['epuisee']),
  ]),
  // ——— Vipélierre Alchimiste : Poison et stats inversées ———
  ...skin('vipelierre', 'vip', 'alchimiste', [
    vip('fiole-toxique', 'Fiole Toxique', 'poison', 'attaque', 'commune', 1, 'ennemi', [dmg(4), st('poison', 3)], { effects: [dmg(5), st('poison', 5)] }),
    vip('transmutation', 'Transmutation', 'poison', 'technique', 'commune', 1, 'ennemi', [st('attaque', -2), st('defense', -1)], { effects: [st('attaque', -3), st('defense', -2)] }),
    vip('brume-acide', 'Brume Acide', 'poison', 'technique', 'commune', 1, 'tous', [st('poison', 2, 'tous')], { effects: [st('poison', 3, 'tous')] }),
    vip('distillation', 'Distillation', 'poison', 'technique', 'commune', 1, 'ennemi', [smult('poison', 2)], { effects: [smult('poison', 2), prot(4)] }, ['epuisee']),
    vip('pierre-philosophale', 'Pierre Philosophale', 'poison', 'talent', 'legendaire', 3, 'soi', [power('pierre-philosophale', 1)], { cost: 2 }),
    // Deck de départ de l'Alchimiste
    vip('dard-chimique', 'Dard Chimique', 'poison', 'attaque', 'depart', 1, 'ennemi', [dmg(1), st('vampigraine', 3)], { effects: [dmg(3), st('vampigraine', 4)] }),
    vip('melange-protecteur', 'Mélange Protecteur', 'poison', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
    // Cartes de l'Alchimiste : Poison sous toutes ses formes
    vip('goutte-acide', 'Goutte Acide', 'poison', 'technique', 'commune', 0, 'ennemi', [st('vampigraine', 2)], { effects: [st('vampigraine', 3)] }),
    vip('fiole-explosive', 'Fiole Explosive', 'poison', 'attaque', 'commune', 1, 'tous', [dmg(3), st('poison', 2, 'tous')], { effects: [dmg(4), st('poison', 3, 'tous')] }),
    vip('elixir-de-garde', 'Élixir de Garde', 'poison', 'technique', 'commune', 1, 'ennemi', [prot(5), st('poison', 2)], { effects: [prot(8), st('poison', 3)] }),
    vip('precipite', 'Précipité', 'poison', 'technique', 'commune', 1, 'ennemi', [st('defense', -2), st('poison', 2)], { effects: [st('defense', -3), st('poison', 3)] }),
    vip('reaction-en-chaine', 'Réaction en Chaîne', 'poison', 'technique', 'peu-commune', 1, 'tous', [{ kind: 'declenche-poison' }], { cost: 0 }),
    vip('corrosion', 'Corrosion', 'poison', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(4, { parStatut: 'poison', parStatutX: 2 })], { effects: [dmg(6, { parStatut: 'poison', parStatutX: 3 })] }),
    vip('alambic', 'Alambic', 'poison', 'talent', 'peu-commune', 1, 'soi', [power('pics-toxik', 2)], { cost: 0 }),
    vip('concentre-mortel', 'Concentré Mortel', 'poison', 'technique', 'rare', 2, 'ennemi', [st('poison', 7)], { effects: [st('poison', 10)] }),
    vip('grand-oeuvre', 'Grand Œuvre', 'poison', 'technique', 'rare', 2, 'tous', [st('poison', 3, 'tous'), { kind: 'declenche-poison' }], { cost: 1 }, ['epuisee']),
    vip('toxine-instable', 'Toxine Instable', 'poison', 'attaque', 'rare', 1, 'ennemi', [dmg(5), { kind: 'multiplie-statut', status: 'poison', mult: 2 }], { effects: [dmg(8), { kind: 'multiplie-statut', status: 'poison', mult: 2 }] }, ['epuisee']),
  ]),
  // ——— Tisserand de Soie Astrale : Psy / Ténèbres, cartes tissées ———
  ...skin('vipelierre', 'vip', 'tisserand', [
    vip('fil-astral', 'Fil Astral', 'psy', 'technique', 'commune', 1, 'soi', [{ kind: 'double-tisse' }], { effects: [{ kind: 'double-tisse' }, draw(1)] }),
    vip('toile-onirique', 'Toile Onirique', 'psy', 'technique', 'commune', 1, 'soi', [{ kind: 'double-enchant' }], { effects: [{ kind: 'double-enchant' }, draw(1)] }),
    vip('lame-du-neant', 'Lame du Néant', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [{ kind: 'epuise-main', perCard: 7 }, st('peur', 1)], { effects: [{ kind: 'epuise-main', perCard: 9 }, st('peur', 1)] }),
    vip('cocon-stellaire', 'Cocon Stellaire', 'psy', 'technique', 'commune', 1, 'soi', [prot(6), draw(1)], { effects: [prot(9), draw(1)] }),
    vip('trame-du-destin', 'Trame du Destin', 'psy', 'talent', 'legendaire', 3, 'soi', [power('trame-destin', 1)], { effects: [power('trame-destin', 2)] }),
    // Enchantements : Permucœur, cartes enchantées en main
    vip('fil-d-argent', 'Fil d’Argent', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { parEnchant: 3 })], { effects: [dmg(7, { parEnchant: 4 })] }),
    vip('broderie-astrale', 'Broderie Astrale', 'psy', 'technique', 'commune', 2, 'soi', [prot(6), { kind: 'permucoeur' }], { effects: [prot(10), { kind: 'permucoeur' }] }, ['epuisee']),
    vip('navette-stellaire', 'Navette Stellaire', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parEnchantMain: 2 })], { effects: [dmg(6, { parEnchantMain: 3 })] }),
    vip('voile-etoile', 'Voile Étoilé', 'psy', 'technique', 'commune', 1, 'soi', [{ kind: 'protection-enchant-main', amount: 4, per: 2 }], { effects: [{ kind: 'protection-enchant-main', amount: 6, per: 3 }] }),
    vip('metier-a-tisser', 'Métier à Tisser', 'psy', 'technique', 'peu-commune', 3, 'soi', [{ kind: 'permucoeur' }, { kind: 'permucoeur' }], { cost: 2 }, ['epuisee']),
    vip('aiguille-du-destin', 'Aiguille du Destin', 'psy', 'attaque', 'peu-commune', 2, 'ennemi', [{ kind: 'degats', amount: 3, hits: 3, parEnchant: 2 }], { effects: [{ kind: 'degats', amount: 4, hits: 3, parEnchant: 2 }] }),
    vip('tapisserie-celeste', 'Tapisserie Céleste', 'psy', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'pioche-enchant-main', max: 3 }], { effects: [{ kind: 'pioche-enchant-main', max: 4 }], cost: 0 }),
    vip('couture-tenebreuse', 'Couture Ténébreuse', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6), st('peur', 1), { kind: 'permucoeur' }], { effects: [dmg(9), st('peur', 2), { kind: 'permucoeur' }] }),
    vip('constellation-tissee', 'Constellation Tissée', 'psy', 'attaque', 'rare', 2, 'tous', [dmg(0, { parEnchantDistinct: 4 })], { effects: [dmg(0, { parEnchantDistinct: 5 })] }),
    vip('soie-eternelle', 'Soie Éternelle', 'psy', 'talent', 'rare', 4, 'soi', [power('soie-eternelle', 1)], { cost: 3, keywords: ['innee'] }),
  ]),
  // ——— Kangourex Gardien Océanique : Eau et Protection du Bébé ———
  ...skin('kangourex', 'kan', 'oceanique', [
    kan('bulles-marines', 'Bulles Marines', 'eau', 'attaque', 'commune', 1, 'tous', [dmg(4), bebeProt(2)], { effects: [dmg(6), bebeProt(3)] }),
    kan('aqua-queue', 'Aqua-Queue', 'eau', 'attaque', 'commune', 0, 'ennemi', [dmg(3), bebeAtk(1)], { effects: [dmg(5), bebeAtk(1)] }),
    kan('vague-protectrice', 'Vague Protectrice', 'eau', 'technique', 'commune', 1, 'soi', [prot(5), bebeProt(5)], { effects: [prot(7), bebeProt(7)] }),
    kan('deferlante', 'Déferlante', 'eau', 'attaque', 'commune', 1, 'ennemi', [bebeAtk(3), bebeProt(2)], { effects: [bebeAtk(3), bebeProt(4)] }),
    kan('maree-protectrice', 'Marée Protectrice', 'eau', 'talent', 'legendaire', 3, 'soi', [power('maree-protectrice', 1)], { cost: 2 }),
    // Deck de départ du Gardien Océanique : la Protection du Bébé devient une arme (Ressac)
    kan('pistolet-a-o', 'Jet du Gardien', 'eau', 'attaque', 'depart', 1, 'ennemi', [dmg(4), bebeProt(3)], { effects: [dmg(6), bebeProt(4)] }),
    kan('aqua-garde', 'Aqua-Garde', 'eau', 'technique', 'depart', 1, 'soi', [prot(4), bebeProt(4)], { effects: [prot(6), bebeProt(6)] }),
    kan('ressac', 'Ressac', 'eau', 'attaque', 'depart', 1, 'ennemi', [protBebeDmg(1, false)], { effects: [dmg(3), protBebeDmg(1, false)] }),
    kan('coquillage-natal', 'Coquillage Natal', 'eau', 'technique', 'depart', 1, 'soi', [invoc(4), bebeSoin(4)], { effects: [invoc(6), bebeSoin(6)] }),
    // Cartes du Gardien Océanique (récompenses)
    kan('hydrocanon', 'Raz-de-Marée Maternel', 'eau', 'attaque', 'rare', 2, 'ennemi', [protBebeDmg(2, true)], { effects: [protBebeDmg(3, true)] }),
    kan('surf', 'Grande Vague', 'eau', 'attaque', 'peu-commune', 2, 'tous', [protBebeDmg(1, false), bebeProt(4)], { effects: [protBebeDmg(1, false), bebeProt(7)] }),
    kan('vague-de-fond', 'Vague de Fond', 'eau', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'bebe-vers-joueur' }, bebeAtk(1)], { effects: [bebeProt(4), { kind: 'bebe-vers-joueur' }, bebeAtk(1)] }),
    kan('courant-marin', 'Courant Marin', 'eau', 'talent', 'peu-commune', 1, 'soi', [power('courant-marin', 1)], { cost: 0 }),
    kan('plongee', 'Plongée', 'eau', 'technique', 'commune', 1, 'soi', [prot(7), bebeProt(3)], { effects: [prot(10), bebeProt(4)] }),
    kan('cascade', 'Chute d’Eau', 'eau', 'attaque', 'commune', 1, 'ennemi', [dmg(6), { kind: 'bebe-attaque', times: 1, status: 'peur', stacks: 1 }], { effects: [dmg(8), { kind: 'bebe-attaque', times: 1, status: 'peur', stacks: 1 }] }),
    kan('coquilame', 'Coquilame', 'eau', 'attaque', 'commune', 1, 'ennemi', [dmg(4), protBebeDmg(0.5, false)], { effects: [dmg(6), protBebeDmg(0.5, false)] }),
    kan('bouclier-nacre', 'Bouclier de Nacre', 'eau', 'technique', 'commune', 0, 'soi', [bebeProt(4)], { effects: [bebeProt(6)] }),
    kan('maree-haute', 'Marée Haute', 'eau', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'double-prot-bebe' }], { cost: 0 }, ['epuisee']),
    kan('danse-pluie', 'Danse de la Pluie', 'eau', 'technique', 'rare', 1, 'soi', [{ kind: 'meteo', id: 'pluie', turns: 5 }, bebeProt(5)], { effects: [{ kind: 'meteo', id: 'pluie', turns: 5 }, bebeProt(8), draw(1)] }),
  ]),
  // ——— Kangourex Mère Dragon : le Bébé Draby grandit (Drackhaus, Drattak) ———
  ...skin('kangourex', 'kan', 'dragon', [
    kan('dracogriffe', 'Griffe de Mère Dragon', 'dragon', 'attaque', 'depart', 1, 'ennemi', [dmg(6)], { effects: [dmg(9)] }),
    kan('couvaison', 'Couvaison', 'dragon', 'technique', 'depart', 1, 'soi', [prot(4), bebeProt(3)], { effects: [prot(6), bebeProt(4)] }),
    kan('oeuf-draconique', 'Œuf Draconique', 'dragon', 'technique', 'depart', 1, 'soi', [{ kind: 'bebe-pvmax', amount: 4 }, bebePow(1)], { effects: [{ kind: 'bebe-pvmax', amount: 6 }, bebePow(1)] }, ['epuisee']),
    kan('souffle-du-petit', 'Souffle du Petit', 'dragon', 'attaque', 'depart', 1, 'ennemi', [bebeAtk(2)], { cost: 0 }),
    kan('dracosouffle', 'Souffle Draconique', 'dragon', 'attaque', 'commune', 1, 'ennemi', [dmg(4), bebeAtk(1)], { effects: [dmg(7), bebeAtk(1)] }),
    kan('ecaille-maternelle', 'Écaille Maternelle', 'dragon', 'technique', 'commune', 1, 'soi', [prot(7), bebeProt(4)], { effects: [prot(10), bebeProt(6)] }),
    kan('flammeche-du-petit', 'Flammèche du Petit', 'feu', 'attaque', 'commune', 1, 'ennemi', [{ kind: 'bebe-attaque', times: 1, status: 'brulure', stacks: 2 }], { effects: [{ kind: 'bebe-attaque', times: 2, status: 'brulure', stacks: 2 }] }),
    kan('nid-de-dragon', 'Nid de Dragon', 'dragon', 'technique', 'commune', 1, 'soi', [bebeSoin(6), { kind: 'bebe-pvmax', amount: 2 }], { effects: [bebeSoin(9), { kind: 'bebe-pvmax', amount: 3 }] }),
    kan('danse-draco-maternelle', 'Danse Draco Maternelle', 'dragon', 'technique', 'peu-commune', 1, 'soi', [bebePow(2), st('attaque', 1, 'soi')], { effects: [bebePow(3), st('attaque', 1, 'soi')] }),
    kan('colere-draconique', 'Colère Draconique', 'dragon', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(8, { parBebe: 1 })], { effects: [dmg(11, { parBebe: 1 })] }),
    kan('vol-plane', 'Vol Plané', 'vol', 'technique', 'peu-commune', 1, 'soi', [prot(6), { kind: 'bebe-garde' }], { effects: [prot(9), { kind: 'bebe-garde' }] }),
    kan('charge-draco', 'Charge Draco', 'dragon', 'attaque', 'peu-commune', 2, 'tous', [dmg(8), bebeAtk(1)], { effects: [dmg(11), bebeAtk(1)] }),
    kan('draco-meteore-maternel', 'Météore Maternel', 'dragon', 'attaque', 'rare', 3, 'tous', [dmg(16), bebeAtk(1)], { effects: [dmg(22), bebeAtk(1)] }),
    kan('lien-draconique', 'Lien Draconique', 'dragon', 'talent', 'rare', 2, 'soi', [power('amour-filial', 1)], { cost: 1 }),
    kan('eveil-du-dragon', 'Éveil du Dragon', 'feu', 'talent', 'legendaire', 3, 'soi', [power('eveil-dragon', 1)], { cost: 2 }),
  ]),
  // ——— Mew Onirique : Rêves (copies aux valeurs doublées) et Somnolence ———
  ...skin('mew', 'mew', 'onirique', [
    // Deck de départ de Mew Onirique
    { ...mew('griffe-onirique', 'Griffe Onirique', 'fee', 'attaque', 'depart', 1, 'ennemi', [dmg(5)], { effects: [dmg(8)] }), sleepOk: true },
    mew('repos-onirique', 'Repos Onirique', 'psy', 'technique', 'depart', 1, 'soi', [heal(5)], { effects: [heal(8)] }),
    mew('hypnose-des-reves', 'Hypnose des Rêves', 'psy', 'technique', 'depart', 1, 'ennemi', [st('sommeil', 1)], { cost: 0 }, ['epuisee']),
    mew('songe', 'Songe', 'psy', 'technique', 'commune', 1, 'soi', [reve(1), prot(4)], { effects: [reve(1), prot(7)] }),
    mew('reve-eveille', 'Rêve Éveillé', 'fee', 'technique', 'commune', 0, 'soi', [reve(1)], { effects: [reve(1), draw(1)] }),
    mew('poussiere-de-lune', 'Poussière de Lune', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('somnolence', 1, 'soi')], { effects: [dmg(9), st('somnolence', 1, 'soi')] }),
    mew('nuage-duveteux', 'Nuage Duveteux', 'fee', 'technique', 'commune', 1, 'soi', [prot(6), st('somnolence', 1, 'soi')], { effects: [prot(9), st('somnolence', 1, 'soi')] }),
    mew('berceuse-lunaire', 'Berceuse Lunaire', 'psy', 'technique', 'peu-commune', 1, 'ennemi', [st('sommeil', 1), st('somnolence', 1, 'soi')], { cost: 0 }, ['epuisee']),
    mew('songe-prophetique', 'Songe Prophétique', 'psy', 'technique', 'peu-commune', 1, 'soi', [reve(2)], { cost: 0 }),
    mew('marchand-de-sable', 'Marchand de Sable', 'psy', 'attaque', 'peu-commune', 2, 'tous', [dmg(5, { parSoi: 'somnolence', parSoiX: 3 })], { effects: [dmg(7, { parSoi: 'somnolence', parSoiX: 3 })] }),
    mew('reve-lucide', 'Rêve Lucide', 'psy', 'talent', 'rare', 1, 'soi', [power('reve-lucide', 1)], { cost: 0 }),
    mew('sommeil-profond', 'Sommeil Profond', 'psy', 'technique', 'rare', 1, 'soi', [st('somnolence', 3, 'soi'), prot(8)], { effects: [st('somnolence', 3, 'soi'), prot(12)] }),
    mew('monde-des-reves', 'Monde des Rêves', 'fee', 'talent', 'legendaire', 3, 'soi', [power('monde-des-reves', 1)], { cost: 2 }),
  ]),
  // ——— Mew Glitch : toutes ses cartes sont Glitchées (MissingNo.), il joue avec les tirages ———
  ...skin('mew', 'mew', 'glitch', [
    // Deck de départ
    mew('octet-corrompu', 'Octet Corrompu', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(6)], { effects: [dmg(9)] }),
    mew('pare-feu', 'Pare-Feu', 'psy', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
    mew('bug-d-affichage', 'Bug d’Affichage', 'psy', 'technique', 'depart', 0, 'soi', [{ kind: 'reglitch' }, draw(1)], { effects: [{ kind: 'reglitch' }, draw(2)] }),
    mew('erreur-404', 'Erreur 404', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(0, { parGlitchMain: 2 })], { effects: [dmg(0, { parGlitchMain: 3 })] }),
    // Cartes du skin
    mew('corruption', 'Corruption', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(7), { kind: 'reglitch' }], { effects: [dmg(10), { kind: 'reglitch' }] }),
    mew('pixel-mort', 'Pixel Mort', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(4)], { effects: [dmg(6)] }),
    mew('ctrl-z', 'Ctrl+Z', 'psy', 'technique', 'commune', 1, 'soi', [prot(6), { kind: 'reglitch' }], { effects: [prot(9), { kind: 'reglitch' }] }),
    mew('copier-coller', 'Copier-Coller', 'psy', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'glitch-copie' }], { cost: 0 }),
    mew('fuite-memoire', 'Fuite Mémoire', 'psy', 'attaque', 'peu-commune', 2, 'tous', [dmg(0, { parGlitchMain: 2 })], { effects: [dmg(0, { parGlitchMain: 3 })] }),
    mew('sauvegarde-corrompue', 'Sauvegarde Corrompue', 'psy', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'glitch-fige' }, prot(4)], { effects: [{ kind: 'glitch-fige' }, prot(8)] }),
    mew('ecran-bleu', 'Écran Bleu', 'psy', 'technique', 'peu-commune', 2, 'tous', [st('confusion', 2, 'tous'), st('peur', 1, 'tous'), { kind: 'reglitch' }], { cost: 1 }),
    mew('missingno-sauvage', 'MissingNo. Sauvage', 'normal', 'technique', 'rare', 1, 'soi', [{ kind: 'glitch-hasard', count: 2 }], { effects: [{ kind: 'glitch-hasard', count: 3 }] }, ['epuisee']),
    mew('code-source', 'Code Source', 'psy', 'talent', 'rare', 2, 'soi', [power('code-source', 1)], { cost: 1 }),
    mew('debordement', 'Débordement de Pile', 'normal', 'attaque', 'rare', 2, 'aleatoire', [multi(3, 5)], { effects: [multi(4, 6)] }),
    mew('missing-number', 'Missing Number', 'normal', 'attaque', 'legendaire', 3, 'ennemi', [dmg(15, { parGlitchMain: 3 })], { effects: [dmg(20, { parGlitchMain: 4 })] }, ['epuisee']),
  ]),
  // ——— Caninos Chien de la Lanterne : la pioche brûle les ennemis ———
  ...skin('caninos', 'can', 'lanterne', [
    can('feu-follet-ame', 'Feu Follet Ardent', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(4), st('brulure', 2), draw(1)], { effects: [dmg(6), st('brulure', 2), draw(1)] }),
    can('appel-des-ames', 'Appel des Âmes', 'spectre', 'technique', 'commune', 1, 'soi', [{ kind: 'pioche-ame', count: 3, dmg: 5 }], { effects: [{ kind: 'pioche-ame', count: 3, dmg: 8 }] }),
    // Talent (commun) : voir sa pioche dans l'ordre, et choisir la carte du dessus ce tour
    can('oeil-spectral', 'Œil Spectral', 'spectre', 'talent', 'commune', 1, 'soi', [power('pioche-visible', 1), { kind: 'choix-dessus' }], { cost: 0 }),
    can('ombre-errante', 'Ombre Errante', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(5), { kind: 'ajoute-pioche', id: 'can-ame', count: 3 }], { effects: [dmg(7), { kind: 'ajoute-pioche', id: 'can-ame', count: 3 }] }),
    can('voile-spectral', 'Voile Spectral', 'spectre', 'technique', 'commune', 0, 'soi', [{ kind: 'pioche-spectre', count: 1, block: 5 }], { effects: [{ kind: 'pioche-spectre', count: 2, block: 5 }] }),
    can('bucher-des-ames', 'Bûcher des Âmes', 'spectre', 'talent', 'legendaire', 2, 'soi', [power('bucher-ames', 2)], { effects: [power('bucher-ames', 5)] }),
    // Âmes créées en combat (0 PA, épuisées) : jamais proposées en récompense
    can('ame-ardente', 'Âme Ardente', 'spectre', 'attaque', 'depart', 0, 'aleatoire', [dmg(5), draw(1)], { effects: [dmg(8), draw(1)] }, ['epuisee']),
    can('ame-maudite', 'Âme Maudite', 'spectre', 'technique', 'depart', 0, 'ennemi', [st('maudit', 2), draw(1)], { effects: [st('maudit', 3), draw(1)] }, ['epuisee']),
    can('ame-gardienne', 'Âme Gardienne', 'spectre', 'technique', 'depart', 0, 'soi', [prot(4), draw(1)], { effects: [prot(6), draw(1)] }, ['epuisee']),
    // Cartes du skin : créer des Âmes, maudire, piocher
    can('rodeur-spectral', 'Rôdeur Spectral', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(6), { kind: 'ajoute-pioche', id: 'can-ame-ardente', count: 1 }], { effects: [dmg(9), { kind: 'ajoute-pioche', id: 'can-ame-ardente', count: 1 }] }),
    can('malefice-des-ames', 'Maléfice des Âmes', 'spectre', 'technique', 'commune', 1, 'ennemi', [st('maudit', 3), draw(1)], { effects: [st('maudit', 4), draw(1)] }),
    can('lanterne-gardienne', 'Lanterne Gardienne', 'feu', 'technique', 'commune', 1, 'soi', [prot(7), { kind: 'ajoute-pioche', id: 'can-ame-gardienne', count: 1 }], { effects: [prot(10), { kind: 'ajoute-pioche', id: 'can-ame-gardienne', count: 1 }] }),
    can('flamme-fantome', 'Flamme Fantôme', 'spectre', 'attaque', 'commune', 1, 'tous', [dmg(3), draw(1)], { effects: [dmg(5), draw(1)] }),
    can('cortege-des-ames', 'Cortège des Âmes', 'spectre', 'technique', 'peu-commune', 3, 'soi', [{ kind: 'ames-trio', to: 'pioche' }], { cost: 2 }, ['epuisee']),
    can('hurlement-spectral', 'Hurlement Spectral', 'spectre', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5), st('maudit', 2), { kind: 'ajoute-pioche', id: 'can-ame-maudite', count: 1 }], { effects: [dmg(7), st('maudit', 3), { kind: 'ajoute-pioche', id: 'can-ame-maudite', count: 1 }] }),
    can('danse-des-feux-follets', 'Danse des Feux Follets', 'spectre', 'technique', 'peu-commune', 0, 'tous', [st('maudit', 1, 'tous'), draw(2)], { effects: [st('maudit', 2, 'tous'), draw(2)] }),
    can('pacte-des-ames', 'Pacte des Âmes', 'spectre', 'technique', 'peu-commune', 2, 'soi', [{ kind: 'ajoute-main', id: 'can-ame-ardente', count: 2 }], { keywords: [] }, ['epuisee']),
    can('requiem-spectral', 'Requiem Spectral', 'spectre', 'attaque', 'rare', 2, 'ennemi', [dmg(10, { doubleSiStatut: 'maudit' })], { effects: [dmg(14, { doubleSiStatut: 'maudit' })] }),
    can('lanterne-des-defunts', 'Lanterne des Défunts', 'feu', 'talent', 'rare', 2, 'soi', [power('lanterne-defunts', 1)], { cost: 1 }),
  ]),
  // ——— Caninos d'Hisui : Roche et contrecoup sans danger (Tête de Roc) ———
  ...skin('caninos', 'can', 'hisui', [
    // Départ : contrecoup sans danger grâce à Tête de Roc
    can('charge-rocheuse', 'Charge Rocheuse', 'roche', 'attaque', 'depart', 1, 'ennemi', [dmg(6), hpLoss(2)], { effects: [dmg(9), hpLoss(2)] }),
    can('garde-de-granite', 'Garde de Granite', 'roche', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
    can('coup-de-boule-ancestral', 'Coup de Boule Ancestral', 'roche', 'attaque', 'depart', 2, 'ennemi', [dmg(16), hpLoss(5)], { effects: [dmg(21), hpLoss(5)] }),
    // Contrecoup : chaque PV qu'il aurait perdu nourrit le skin
    can('fracass-roc', 'Fracass’Roc', 'roche', 'attaque', 'commune', 1, 'ennemi', [dmg(9), hpLoss(3)], { effects: [dmg(12), hpLoss(3)] }),
    can('eboulis', 'Éboulis', 'roche', 'attaque', 'commune', 2, 'ennemi', [multi(3, 3), st('peur', 2), hpLoss(2)], { effects: [multi(4, 3), st('peur', 2), hpLoss(2)] }),
    can('roc-boulet', 'Roc-Boulet', 'roche', 'attaque', 'commune', 2, 'tous', [dmg(9), hpLoss(4)], { effects: [dmg(12), hpLoss(4)] }),
    can('carapace-roc', 'Carapace de Roc', 'roche', 'technique', 'commune', 1, 'soi', [{ kind: 'protection-contrecoup', amount: 5, per: 2 }], { effects: [{ kind: 'protection-contrecoup', amount: 8, per: 2 }] }),
    can('ardeur-rocheuse', 'Ardeur Rocheuse', 'roche', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parContrecoup: 2 })], { effects: [dmg(6, { parContrecoup: 3 })] }),
    can('lance-roc-ardent', 'Lance-Roc Ardent', 'feu', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6), st('brulure', 2), hpLoss(2)], { effects: [dmg(8), st('brulure', 3), hpLoss(2)] }),
    can('eclat-de-granite', 'Éclat de Granite', 'roche', 'attaque', 'peu-commune', 0, 'ennemi', [dmg(5), hpLoss(2)], { effects: [dmg(8), hpLoss(2)] }),
    can('tete-de-pierre', 'Tête de Pierre', 'roche', 'talent', 'peu-commune', 1, 'soi', [power('tete-dure', 3)], { effects: [power('tete-dure', 5)] }),
    can('meteore-roc', 'Météore Roc', 'roche', 'attaque', 'rare', 3, 'tous', [dmg(14), hpLoss(10)], { effects: [dmg(19), hpLoss(10)] }),
    can('fureur-ancestrale', 'Fureur Ancestrale', 'feu', 'talent', 'rare', 2, 'soi', [power('fureur-ancestrale', 1)], { cost: 1 }),
    can('avalanche', 'Avalanche', 'roche', 'talent', 'legendaire', 3, 'soi', [power('avalanche', 3)], { cost: 2, keywords: ['innee'] }),
  ]),
  // ——— M. Mime de Galar : murs de glace, Gel, Brise-Glace et Stalactites ———
  ...skin('mime', 'mime', 'galar', [
    mime('eclats-givres', 'Éclats Givrés', 'glace', 'attaque', 'depart', 1, 'ennemi', [dmg(5), st('gel', 1)], { effects: [dmg(7), st('gel', 1)] }),
    mime('garde-givree', 'Garde Givrée', 'glace', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
    mime('mur-de-givre', 'Mur de Givre', 'glace', 'technique', 'depart', 1, 'soi', [mur('mur-protection')], { cost: 0 }),
    mime('miroir-de-glace', 'Miroir de Glace', 'psy', 'technique', 'depart', 1, 'soi', [mur('mur-lumiere')], { cost: 0 }),
    { ...mime('stalactite', 'Stalactite de Glace', 'glace', 'attaque', 'depart', 0, 'ennemi', [dmg(4), st('gel', 1)], { effects: [dmg(6), st('gel', 1)] }, ['epuisee']), special: true },
    mime('brise-glace', 'Brise-Glace', 'glace', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { contre: 'gel' })], { effects: [dmg(9, { contre: 'gel' })] }),
    mime('bise-glaciale', 'Bise Glaciale', 'glace', 'attaque', 'commune', 1, 'tous', [dmg(3), st('gel', 1, 'tous')], { effects: [dmg(5), st('gel', 1, 'tous')] }),
    mime('lyophilisation', 'Lyophilisation', 'glace', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { parStatut: 'gel', parStatutX: 3 })], { effects: [dmg(7, { parStatut: 'gel', parStatutX: 4 })] }),
    mime('rideau-de-neige', 'Rideau de Neige', 'glace', 'technique', 'commune', 1, 'soi', [prot(6), { kind: 'prolonge-murs', amount: 1 }], { effects: [prot(9), { kind: 'prolonge-murs', amount: 1 }] }),
    mime('triple-axel-givre', 'Triple Axel Givré', 'glace', 'attaque', 'peu-commune', 2, 'ennemi', [{ kind: 'degats', amount: 4, hits: 3, contre: 'gel' }], { effects: [{ kind: 'degats', amount: 5, hits: 3, contre: 'gel' }] }),
    mime('pluie-de-stalactites', 'Pluie de Stalactites', 'glace', 'attaque', 'peu-commune', 1, 'tous', [{ kind: 'brise-tout', protection: [], lumiere: [] }, dmg(5), st('gel', 1, 'tous')], { effects: [{ kind: 'brise-tout', protection: [], lumiere: [] }, dmg(8), st('gel', 1, 'tous')] }),
    mime('froid-mordant', 'Froid Mordant', 'glace', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(8), st('gel', 2)], { effects: [dmg(11), st('gel', 2)] }),
    mime('reflet-givre', 'Reflet Givré', 'psy', 'technique', 'peu-commune', 1, 'soi', [mur('mur-lumiere'), mur('mur-protection')], { cost: 0 }, ['epuisee']),
    mime('tempete-de-neige', 'Tempête de Neige', 'glace', 'attaque', 'rare', 3, 'tous', [dmg(12), st('gel', 2, 'tous')], { effects: [dmg(16), st('gel', 2, 'tous')] }),
    mime('palais-de-glace', 'Palais de Glace', 'glace', 'talent', 'rare', 2, 'soi', [power('palais-glace', 1)], { cost: 1 }),
    mime('ere-glaciaire', 'Ère Glaciaire', 'glace', 'talent', 'legendaire', 3, 'soi', [power('ere-glaciaire', 1)], { cost: 2 }),
  ]),
  // ——— Posipi & Négapi Nectar et Venin : Posipi (Fée) soutient, Négapi (Poison) empoisonne ———
  ...skin('duo', 'duo', 'nectar', [
    NP('dard-venin', 'Dard Venin', 'poison', 'attaque', 'depart', 1, 'ennemi', [dmg(3), st('poison', 2)], { effects: [dmg(4), st('poison', 3)] }),
    PF('voile-nacre', 'Voile Nacré', 'fee', 'technique', 'depart', 1, 'soi', [prot(5), heal(1)], { effects: [prot(8), heal(2)] }),
    PF('doux-parfum', 'Doux Parfum', 'fee', 'technique', 'depart', 0, 'soi', [heal(1), draw(1)], { effects: [heal(2), draw(1)] }),
    NP('puredpois', 'Purédpois', 'poison', 'attaque', 'depart', 1, 'tous', [dmg(1), st('poison', 2, 'tous')], { effects: [dmg(2), st('poison', 3, 'tous')] }),
    { ...duo('decharge-relais', 'Décharge Relais', 'poison', 'attaque', 'depart', 0, 'tous', [{ kind: 'declenche-poison' }], { effects: [st('poison', 2, 'tous'), { kind: 'declenche-poison' }] }, ['epuisee']), special: true },
    PF('aromatherapie', 'Aromathérapie', 'plante', 'technique', 'commune', 1, 'soi', [purge, { kind: 'decouverte', pool: 'aromates', count: 3 }], { effects: [purge, { kind: 'decouverte', pool: 'aromates', count: 3, upgraded: true }] }),
    PF('voeu-nacre', 'Vœu Nacré', 'fee', 'technique', 'commune', 1, 'soi', [heal(3), prot(3)], { effects: [heal(5), prot(5)] }),
    PF('garde-feerique', 'Garde Féerique', 'fee', 'technique', 'commune', 1, 'soi', [prot(6), st('epine', 2, 'soi')], { effects: [prot(9), st('epine', 3, 'soi')] }),
    NP('toxine', 'Toxine', 'poison', 'technique', 'commune', 1, 'ennemi', [st('poison', 5)], { effects: [st('poison', 7)] }),
    NP('choc-venin', 'Choc Venin', 'poison', 'attaque', 'commune', 1, 'ennemi', [dmg(2, { parStatut: 'poison', parStatutX: 1 })], { effects: [dmg(4, { parStatut: 'poison', parStatutX: 1 })] }),
    duo('venin-corrosif', 'Venin Corrosif', 'poison', 'talent', 'legendaire', 3, 'soi', [power('venin-corrosif', 2)], { cost: 2 }),
  ]),
  // ——— Zorua d'Hisui : la Rancœur exécute les ennemis dont elle dépasse les PV ———
  ...skin('zorua', 'zor', 'zhisui', [
    zor('griffe-rancuniere', 'Griffe Rancunière', 'spectre', 'attaque', 'depart', 1, 'ennemi', [dmg(4), grief(2)], { effects: [dmg(6), grief(3)] }),
    zor('voile-spectral', 'Voile Spectral', 'spectre', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
    { ...zor('masque-kitsune', 'Masque de Kitsune', 'spectre', 'technique', 'depart', 0, 'soi', [], { imposteur: { inflict: { status: 'rancoeur', stacks: 2 } } }, ['imposteur']), imposteur: {} },
    zor('malediction-hisui', 'Malédiction d’Hisui', 'spectre', 'technique', 'commune', 1, 'ennemi', [grief(6)], { effects: [grief(9)] }),
    zor('ombre-rancuniere', 'Ombre Rancunière', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(5), { kind: 'statut', status: 'rancoeur', stacks: 3, on: 'cible', si: 'rancoeur' }], { effects: [dmg(7), { kind: 'statut', status: 'rancoeur', stacks: 4, on: 'cible', si: 'rancoeur' }] }),
    zor('cri-spectral', 'Cri Spectral', 'spectre', 'attaque', 'commune', 1, 'tous', [dmg(2), grief(2, 'tous')], { effects: [dmg(3), grief(3, 'tous')] }),
    zor('garde-du-grief', 'Garde du Grief', 'normal', 'technique', 'commune', 1, 'soi', [prot(6), grief(1, 'tous')], { effects: [prot(9), grief(2, 'tous')] }),
    zor('ressentiment', 'Ressentiment', 'spectre', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6), st('attaque', -1), grief(2)], { effects: [dmg(9), st('attaque', -1), grief(3)] }),
    zor('grief-redouble', 'Grief Redoublé', 'spectre', 'technique', 'peu-commune', 1, 'ennemi', [smult('rancoeur', 2)], { cost: 0, keywords: ['epuisee'] }, ['epuisee']),
    zor('esprit-vengeur', 'Esprit Vengeur', 'spectre', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(3, { parStatut: 'rancoeur', parStatutX: 1 })], { effects: [dmg(6, { parStatut: 'rancoeur', parStatutX: 1 })] }),
    { ...zor('danse-des-masques', 'Danse des Masques', 'spectre', 'technique', 'peu-commune', 0, 'soi', [], { imposteur: { block: 5, inflict: { status: 'rancoeur', stacks: 4 } } }, ['imposteur']), imposteur: { block: 3, inflict: { status: 'rancoeur', stacks: 3 } } },
    zor('rancune-contagieuse', 'Rancune Contagieuse', 'spectre', 'technique', 'rare', 1, 'ennemi', [{ kind: 'propage-statut', status: 'rancoeur' }], { cost: 0, keywords: ['epuisee'] }, ['epuisee']),
    zor('coup-de-grace', 'Coup de Grâce', 'spectre', 'attaque', 'rare', 2, 'ennemi', [dmg(8), { kind: 'execute-rancoeur' }], { effects: [dmg(11), { kind: 'execute-rancoeur' }] }),
    zor('rancune-eternelle', 'Rancune Éternelle', 'spectre', 'talent', 'rare', 2, 'soi', [power('rancune-eternelle', 1)], { cost: 1 }),
    zor('grief-absolu', 'Grief Absolu', 'spectre', 'talent', 'legendaire', 3, 'soi', [power('grief-absolu', 1)], { cost: 2 }),
  ]),
  sig({ ...zor('masque-de-rancune', 'Masque de la Rancune', 'spectre', 'technique', 'rare', 2, 'tous', [grief(8, 'tous'), { kind: 'execute-rancoeur' }], { cost: 1 }) }, 'zhisui'),
  // ——— Brindibou d'Hisui : Saignement (seulement avec une Flèche plantée), corps à corps, Flèche arrachée en 3 coups = Saignement doublé ———
  // Plume Écarlate (créée par l'Archéduc d'Hisui et les cartes de Plumes ; jamais en récompense)
  { ...bhi('plume-ecarlate', 'Plume Écarlate', 'combat', 'attaque', 'rare', 0, 'ennemi', [dmg(2), bfx('saigne-plume', 1)], { effects: [dmg(4), bfx('saigne-plume', 1)] }, ['ephemere', 'epuisee']), skin: 'bhisui', special: true },
  ...skin('brindibou', 'bhi', 'bhisui', [
    // Départ
    bhi('serres-d-hisui', 'Serres d’Hisui', 'vol', 'attaque', 'depart', 1, 'ennemi', [dmg(5), sg(1)], { effects: [dmg(7), sg(2)] }),
    bhi('garde-d-hisui', 'Garde d’Hisui', 'plante', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
    bhi('tir-ecarlate', 'Tir Écarlate', 'vol', 'attaque', 'depart', 1, 'ennemi', [btir(4), sg(2)], { effects: [btir(6), sg(3)] }),
    // Communes : plusieurs coups pour arracher la Flèche, Saignement, Plumes Écarlates
    bhi('griffes-croisees', 'Griffes Croisées', 'vol', 'attaque', 'commune', 1, 'ennemi', [multi(2, 3)], { effects: [multi(3, 3)] }),
    bhi('entaille', 'Entaille', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), sg(2)], { effects: [dmg(8), sg(3)] }),
    bhi('remiges-ecarlates', 'Rémiges Écarlates', 'combat', 'technique', 'commune', 1, 'soi', [ecarlate(2)], { effects: [ecarlate(3)] }),
    bhi('saignee', 'Saignée', 'combat', 'technique', 'commune', 1, 'ennemi', [sg(4)], { effects: [sg(6)] }),
    bhi('tir-barbele', 'Tir Barbelé', 'vol', 'attaque', 'commune', 1, 'ennemi', [btir(3), sg(3)], { effects: [btir(5), sg(4)] }),
    bhi('posture-du-ronin', 'Posture du Rōnin', 'combat', 'technique', 'commune', 1, 'soi', [prot(6), ecarlate(1)], { effects: [prot(9), ecarlate(1)] }),
    bhi('double-pied', 'Double Pied', 'combat', 'attaque', 'commune', 1, 'ennemi', [multi(4, 2), { kind: 'si', cond: { cible: 'saignement' }, fx: [draw(1)] }], { effects: [multi(6, 2), { kind: 'si', cond: { cible: 'saignement' }, fx: [draw(1)] }] }),
    bhi('feuille-aceree', 'Feuille Acérée', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(5), sg(1), prot(3)], { effects: [dmg(7), sg(2), prot(4)] }),
    // Peu communes
    bhi('hemorragie', 'Hémorragie', 'combat', 'technique', 'peu-commune', 1, 'ennemi', [smult('saignement', 2)], { cost: 0 }, ['epuisee']),
    bhi('arrachage', 'Arrachage', 'vol', 'attaque', 'peu-commune', 2, 'ennemi', [multi(2, 5)], { effects: [multi(3, 5)] }),
    bhi('lame-sanglante', 'Lame Sanglante', 'combat', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(4, { parStatut: 'saignement', parStatutX: 1 })], { effects: [dmg(6, { parStatut: 'saignement', parStatutX: 2 })] }),
    bhi('plumes-barbelees', 'Plumes Barbelées', 'combat', 'talent', 'peu-commune', 1, 'soi', [power('bhi-plumes-sang', 1)], { effects: [power('bhi-plumes-sang', 2)] }),
    bhi('instinct-du-chasseur', 'Instinct du Chasseur', 'combat', 'talent', 'peu-commune', 1, 'soi', [power('bhi-instinct', 1)], { cost: 0 }),
    bhi('fleche-barbelee', 'Flèche Barbelée', 'vol', 'attaque', 'peu-commune', 2, 'ennemi', [btir(8), sg(4)], { effects: [btir(11), sg(5)] }),
    bhi('ronde-des-serres', 'Ronde des Serres', 'vol', 'attaque', 'peu-commune', 1, 'tous', [dmg(4), sg(2, 'tous')], { effects: [dmg(6), sg(3, 'tous')] }),
    // Rares
    bhi('serres-du-ronin', 'Serres du Rōnin', 'combat', 'attaque', 'rare', 2, 'ennemi', [multi(4, 3), st('defense', -1)], { effects: [multi(5, 3), st('defense', -1)] }),
    bhi('exsanguination', 'Exsanguination', 'combat', 'technique', 'rare', 2, 'ennemi', [bfx('saigner', 2)], { effects: [bfx('saigner', 3)] }),
    bhi('sang-tenace', 'Sang Tenace', 'combat', 'talent', 'rare', 2, 'soi', [power('bhi-sang-tenace', 1)], { cost: 1 }),
    bhi('pluie-ecarlate', 'Pluie Écarlate', 'plante', 'attaque', 'rare', 2, 'tous', [multi(3, 2), sg(3, 'tous')], { effects: [multi(4, 2), sg(4, 'tous')] }),
    // Légendaire
    bhi('voie-de-l-archer', 'Voie de l’Archer d’Hisui', 'combat', 'talent', 'legendaire', 3, 'soi', [power('bhi-voie', 1)], { cost: 2 }, ['innee']),
  ]),
  // Carte signature full art : Triple Flèche, la capacité de l'Archéduc d'Hisui
  sig(bhi('triple-fleche', 'Triple Flèche', 'combat', 'attaque', 'rare', 2, 'ennemi', [multi(5, 3), sg(3), st('defense', -1)], { cost: 1 }), 'bhisui'),
  // ——— Munja · Ningale → Ninjask : PV normaux, les Mues donnent +1 Attaque (−1 Mue par perte de PV), la Vitesse rend une carte gratuite ———
  ...skin('munja', 'nin', 'ningale', [
    nin('combo-griffe', 'Combo-Griffe', 'normal', 'attaque', 'depart', 1, 'ennemi', [multi(2, 3)], { effects: [multi(3, 3)] }),
    nin('garde-terreuse', 'Garde Terreuse', 'sol', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
    nin('agilite', 'Agilité', 'psy', 'technique', 'depart', 1, 'soi', [st('vitesse', 2, 'soi')], { effects: [st('vitesse', 3, 'soi')] }, ['epuisee']),
    // Vitesse
    nin('pique-aerien', 'Piqué Aérien', 'vol', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('vitesse', 1, 'soi')], { effects: [dmg(9), st('vitesse', 1, 'soi')] }),
    nin('va-et-vient', 'Va-et-Vient', 'insecte', 'attaque', 'commune', 1, 'ennemi', [dmg(7), draw(1)], { effects: [dmg(10), draw(1)] }),
    nin('survinsecte', 'Survinsecte', 'insecte', 'attaque', 'commune', 1, 'ennemi', [dmg(5), st('vitesse', 1, 'soi')], { effects: [dmg(6), st('vitesse', 2, 'soi')] }),
    nin('lame-d-air', 'Lame d’Air', 'vol', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(3, { hits: 2, hitsParSoi: 'vitesse', hitsParSoiPer: 2 })], { effects: [dmg(4, { hits: 2, hitsParSoi: 'vitesse', hitsParSoiPer: 2 })] }),
    nin('entaille-croisee', 'Entaille Croisée', 'insecte', 'attaque', 'commune', 2, 'ennemi', [multi(7, 2)], { effects: [multi(10, 2)] }),
    nin('rafale-argentee', 'Rafale Argentée', 'insecte', 'attaque', 'peu-commune', 2, 'tous', [dmg(7), st('vitesse', 1, 'soi'), st('mue', 1, 'soi')], { effects: [dmg(10), st('vitesse', 1, 'soi'), st('mue', 1, 'soi')] }),
    nin('vrombissement', 'Vrombissement', 'insecte', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(8, { parSoi: 'vitesse', parSoiX: 5 }), { kind: 'perd-statut', status: 'vitesse' }], { effects: [dmg(11, { parSoi: 'vitesse', parSoiX: 6 }), { kind: 'perd-statut', status: 'vitesse' }] }),
    nin('turbo', 'Turbo', 'insecte', 'talent', 'rare', 2, 'soi', [power('turbo-ninjask', 1)], { cost: 1 }),
    // Mues
    nin('ecailles-muees', 'Écailles Muées', 'insecte', 'technique', 'commune', 0, 'soi', [st('mue', 1, 'soi'), draw(1)], { effects: [st('mue', 1, 'soi'), draw(2)] }, ['epuisee']),
    nin('tranche', 'Tranche', 'normal', 'attaque', 'commune', 2, 'ennemi', [dmg(10, { parSoi: 'mue', parSoiX: 2 })], { effects: [dmg(13, { parSoi: 'mue', parSoiX: 2 })] }),
    nin('aile-d-acier', 'Aile d’Acier', 'acier', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(11), st('mue', 1, 'soi')], { effects: [dmg(15), st('mue', 1, 'soi')] }),
    nin('serres-d-acier', 'Serres d’Acier', 'acier', 'attaque', 'commune', 1, 'ennemi', [dmg(5), st('mue', 1, 'soi')], { effects: [dmg(7), st('mue', 1, 'soi')] }),
    nin('peau-neuve', 'Peau Neuve', 'insecte', 'talent', 'peu-commune', 1, 'soi', [power('peau-neuve', 1)], { cost: 0 }),
    nin('mue-eclatee', 'Mue Éclatée', 'insecte', 'attaque', 'rare', 2, 'tous', [dmg(0, { parSoi: 'mue', parSoiX: 5 }), { kind: 'perd-statut', status: 'mue' }], { effects: [dmg(0, { parSoi: 'mue', parSoiX: 7 }), { kind: 'perd-statut', status: 'mue' }] }),
    // Épuisement
    nin('delestage', 'Délestage', 'insecte', 'technique', 'commune', 0, 'soi', [{ kind: 'epuise-choix', count: 1, draw: 1 }], { effects: [{ kind: 'epuise-choix', count: 1, draw: 2 }] }),
    nin('acceleration', 'Accélération', 'insecte', 'technique', 'peu-commune', 1, 'soi', [draw(2), { kind: 'epuise-choix', count: 1 }], { effects: [draw(3), { kind: 'epuise-choix', count: 1 }] }),
    nin('picpic', 'Picpic', 'vol', 'attaque', 'commune', 1, 'ennemi', [multi(3, 2), st('vitesse', 1, 'soi')], { effects: [multi(4, 2), st('vitesse', 1, 'soi')] }),
    // Défense
    nin('ailes-bourdonnantes', 'Ailes Bourdonnantes', 'insecte', 'technique', 'commune', 1, 'soi', [prot(7), st('vitesse', 1, 'soi')], { effects: [prot(10), st('vitesse', 1, 'soi')] }),
    nin('envol', 'Envol', 'vol', 'technique', 'peu-commune', 2, 'soi', [prot(14), st('vitesse', 1, 'soi')], { effects: [prot(19), st('vitesse', 1, 'soi')] }),
    // Ningale
    nin('ponction', 'Ponction', 'insecte', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { drain: true })], { effects: [dmg(9, { drain: true })] }),
    nin('coud-boue', 'Coud’Boue', 'sol', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('attaque', -1)], { effects: [dmg(8), st('attaque', -1)] }),
    // Rare
    sig(nin('double-eclosion', 'Double Éclosion', 'insecte', 'attaque', 'legendaire', 3, 'tous', [st('vitesse', 4, 'soi'), st('mue', 2, 'soi'), dmg(0, { parSoi: 'mue', parSoiX: 3 })], { cost: 2 }, ['epuisee']), 'ningale'),
    nin('eclosion-ninjask', 'Éclosion Ninjask', 'insecte', 'technique', 'rare', 3, 'soi', [st('vitesse', 4, 'soi'), { kind: 'mues-doubles' }], { cost: 2 }, ['epuisee']),
  ]),
  // ——— Munja · Noël : la Hotte, un Cadeau par tour, sage ou turbulent, Boules de Noël et Étoile, Charbon jouable ———
  ...skin('munja', 'noe', 'noel', [
    noe('ball-glace', 'Ball’Glace', 'glace', 'attaque', 'depart', 1, 'ennemi', [dmg(6), st('gel', 1)], { effects: [dmg(9), st('gel', 1)] }),
    noe('faux-chage', 'Faux-Chage de Noël', 'glace', 'attaque', 'depart', 1, 'ennemi', [dmg(10, { nonLetal: true })], { effects: [dmg(14, { nonLetal: true })] }),
    noe('depit-mere-noel', 'Dépit de Mère Noël', 'spectre', 'technique', 'depart', 1, 'ennemi', [{ kind: 'depit-noel' }], { cost: 0 }),
    noe('guirlande', 'Guirlande', 'glace', 'technique', 'depart', 1, 'soi', [st('mue', 1, 'soi')], { cost: 0 }, ['epuisee']),
    // Hotte et épuisement
    noe('emballage', 'Emballage', 'normal', 'technique', 'commune', 0, 'soi', [{ kind: 'epuise-choix', count: 1, draw: 1 }], { effects: [{ kind: 'epuise-choix', count: 1, draw: 2 }] }),
    noe('papier-cadeau', 'Papier Cadeau', 'normal', 'technique', 'commune', 1, 'soi', [{ kind: 'epuise-choix', count: 2 }, st('mue', 1, 'soi')], { effects: [{ kind: 'epuise-choix', count: 2 }, st('mue', 2, 'soi')] }, ['epuisee']),
    noe('lettre-pere-noel', 'Lettre au Père Noël', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'choix-epuisee', free: true }], { cost: 0 }),
    noe('distribution', 'Distribution', 'glace', 'attaque', 'peu-commune', 2, 'tous', [dmg(0, { parEpuisee: 2 })], { effects: [dmg(0, { parEpuisee: 3 })] }),
    noe('livraison-express', 'Livraison Express', 'normal', 'technique', 'rare', 1, 'soi', [{ kind: 'epuise-main-pioche' }], { cost: 0 }),
    noe('cheminee', 'Cheminée', 'feu', 'talent', 'peu-commune', 1, 'soi', [power('cheminee', 1)], { cost: 0 }),
    // Cadeaux
    noe('cadeau', 'Cadeau', 'normal', 'attaque', 'commune', 1, 'ennemi', [{ kind: 'ouvre-cadeau' }], { cost: 0 }),
    noe('pile-de-cadeaux', 'Pile de Cadeaux', 'normal', 'technique', 'commune', 1, 'soi', [{ kind: 'ajoute-cadeaux', count: 2 }], { effects: [{ kind: 'ajoute-cadeaux', count: 3 }] }),
    noe('ruban-dore', 'Ruban Doré', 'fee', 'technique', 'commune', 0, 'soi', [{ kind: 'ruban' }], { effects: [{ kind: 'ruban' }, { kind: 'ajoute-cadeaux', count: 1 }] }),
    noe('surprise', 'Surprise !', 'normal', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(0, { parCadeaux: 4 })], { effects: [dmg(0, { parCadeaux: 5 })] }),
    noe('atelier-des-lutins', 'Atelier des Lutins', 'normal', 'talent', 'peu-commune', 1, 'soi', [power('atelier-lutins', 1)], { cost: 0 }),
    noe('feu-de-charbon', 'Feu de Charbon', 'feu', 'talent', 'peu-commune', 1, 'soi', [power('feu-de-charbon', 1)], { cost: 0 }),
    noe('paquet-piege', 'Paquet Piégé', 'tenebres', 'talent', 'rare', 1, 'soi', [power('paquet-piege', 1)], { cost: 0 }),
    // Sage ou turbulent, Charbon
    noe('chant-de-noel', 'Chant de Noël', 'fee', 'technique', 'commune', 1, 'soi', [prot(6), { kind: 'sage', nice: 1 }], { effects: [prot(9), { kind: 'sage', nice: 1 }] }),
    noe('liste-pere-noel', 'Liste du Père Noël', 'normal', 'technique', 'commune', 0, 'soi', [{ kind: 'liste-noel' }, draw(1)], { effects: [{ kind: 'liste-noel' }, draw(2)] }),
    noe('betise', 'Bêtise', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(8), { kind: 'sage', nice: 1, naughty: -1 }], { effects: [dmg(11), { kind: 'sage', nice: 1, naughty: -1 }] }),
    noe('charbon-ardent', 'Charbon Ardent', 'feu', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(6, { parCharbon: 4 })], { effects: [dmg(9, { parCharbon: 5 })] }),
    noe('sucre-d-orge', 'Sucre d’Orge', 'fee', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'retire-charbon' }, st('mue', 1, 'soi')], { effects: [{ kind: 'retire-charbon' }, st('mue', 2, 'soi')] }, ['epuisee']),
    // Boules de Noël et Gel
    noe('chute-de-neige', 'Chute de Neige', 'glace', 'attaque', 'commune', 1, 'ennemi', [dmg(5), st('gel', 2)], { effects: [dmg(7), st('gel', 2)] }),
    noe('tempete-de-noel', 'Tempête de Noël', 'glace', 'attaque', 'peu-commune', 2, 'tous', [dmg(7), st('gel', 1, 'tous')], { effects: [dmg(10), st('gel', 1, 'tous')] }),
    noe('boule-scintillante', 'Boule Scintillante', 'glace', 'technique', 'commune', 1, 'soi', [st('mue', 2, 'soi')], { cost: 0 }, ['epuisee']),
    noe('sapin-illumine', 'Sapin Illuminé', 'plante', 'talent', 'rare', 2, 'soi', [power('sapin-illumine', 4)], { cost: 1 }),
    noe('etoile-du-berger', 'Étoile du Berger', 'fee', 'technique', 'rare', 2, 'soi', [{ kind: 'etoile' }], { cost: 1 }, ['epuisee']),
    noe('neige-eternelle', 'Neige Éternelle', 'glace', 'attaque', 'peu-commune', 0, 'tous', [{ kind: 'gel-degats', amount: 6 }], { effects: [{ kind: 'gel-degats', amount: 9 }] }),
    sig(noe('nuit-de-noel', 'Nuit de Noël', 'glace', 'technique', 'legendaire', 3, 'soi', [{ kind: 'ouvre-cadeaux-main' }, { kind: 'ajoute-cadeaux', count: 3 }], { cost: 2, effects: [{ kind: 'ouvre-cadeaux-main' }, { kind: 'ajoute-cadeaux', count: 4 }] }, ['epuisee']), 'noel'),
    // Le Cadeau reçu à chaque tour (pas dans les récompenses)
    { ...noe('liste-sage', 'Sage', 'fee', 'technique', 'depart', 0, 'soi', [{ kind: 'point-noel', side: 'sage' }], { effects: [{ kind: 'point-noel', side: 'sage' }, draw(1)] }), special: true },
    { ...noe('liste-turbulent', 'Turbulent', 'tenebres', 'technique', 'depart', 0, 'soi', [{ kind: 'point-noel', side: 'turbulent' }], { effects: [{ kind: 'point-noel', side: 'turbulent' }, draw(1)] }), special: true },
    { ...noe('cadeau-surprise', 'Cadeau Surprise', 'normal', 'technique', 'depart', 1, 'ennemi', [{ kind: 'ouvre-cadeau' }], { cost: 0 }, ['epuisee']), special: true },
  ]),
  // ——— Évoli Éclipse : cartes Solaires (1re carte du tour) et Lunaires (2e carte du tour) ———
  ...skin('evoli', 'ecl', 'eclipse', [
    // Départ
    ecl('rayon-aurore', 'Rayon d’Aurore', 'feu', 'attaque', 'depart', 1, 'ennemi', [dmg(6)], { effects: [dmg(9)] }, ['solaire']),
    ecl('voile-crepuscule', 'Voile de Crépuscule', 'normal', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }, ['lunaire']),
    ecl('regard-eclipse', 'Regard d’Éclipse', 'normal', 'technique', 'depart', 0, 'soi', [st('attaque', 1, 'soi')], { effects: [st('attaque', 1, 'soi'), draw(1)] }),
    ecl('equinoxe', 'Équinoxe', 'normal', 'technique', 'depart', 0, 'soi', [{ kind: 'equinoxe' }], { effects: [{ kind: 'equinoxe' }, draw(1)] }),
    // Communes
    ecl('aurore-vive', 'Aurore Vive', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(7)], { effects: [dmg(10)] }, ['solaire']),
    ecl('griffe-crepuscule', 'Griffe Crépuscule', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(4), prot(3)], { effects: [dmg(6), prot(4)] }, ['lunaire']),
    ecl('eclat-du-matin', 'Éclat du Matin', 'fee', 'technique', 'commune', 0, 'soi', [draw(1)], { effects: [draw(2)] }, ['solaire']),
    ecl('pas-lunaire', 'Pas Lunaire', 'normal', 'technique', 'commune', 1, 'soi', [prot(7)], { effects: [prot(10)] }, ['lunaire']),
    ecl('rayon-dore', 'Rayon Doré', 'normal', 'attaque', 'commune', 1, 'tous', [dmg(4)], { effects: [dmg(6)] }, ['solaire']),
    ecl('morsure-nocturne', 'Morsure Nocturne', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('attaque', -1)], { effects: [dmg(8), st('attaque', -1)] }, ['lunaire']),
    ecl('chaleur-solaire', 'Chaleur Solaire', 'feu', 'technique', 'commune', 1, 'soi', [prot(5), heal(2)], { effects: [prot(7), heal(3)] }, ['solaire']),
    ecl('voile-etoile', 'Voile d’Étoiles', 'fee', 'technique', 'commune', 1, 'soi', [prot(4), draw(1)], { effects: [prot(6), draw(1)] }, ['lunaire']),
    // Peu communes
    ecl('double-astre', 'Double Astre', 'psy', 'attaque', 'peu-commune', 1, 'ennemi', [multi(3, 2)], { effects: [multi(4, 2)] }, ['solaire', 'lunaire']),
    ecl('midi', 'Midi', 'normal', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'pa', amount: 1 }], { effects: [{ kind: 'pa', amount: 1 }, draw(1)] }, ['solaire', 'epuisee']),
    ecl('minuit', 'Minuit', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [draw(2)], { cost: 0 }, ['lunaire']),
    ecl('couronne-solaire', 'Couronne Solaire', 'feu', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(12), st('brulure', 2)], { effects: [dmg(16), st('brulure', 3)] }, ['solaire']),
    ecl('halo-lunaire', 'Halo Lunaire', 'fee', 'technique', 'peu-commune', 1, 'soi', [prot(6), st('defense', 1, 'soi')], { effects: [prot(9), st('defense', 1, 'soi')] }, ['lunaire']),
    ecl('crepuscule', 'Crépuscule', 'tenebres', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(9), prot(6)], { effects: [dmg(12), prot(8)] }, ['solaire', 'lunaire']),
    ecl('lumiere-astrale', 'Lumière Astrale', 'psy', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6)], { effects: [dmg(9)] }, ['solaire', 'adaptable']),
    // Rares
    ecl('eruption-solaire', 'Éruption Solaire', 'feu', 'attaque', 'rare', 3, 'tous', [dmg(14)], { cost: 2 }, ['solaire']),
    ecl('pleine-lune', 'Pleine Lune', 'fee', 'attaque', 'rare', 2, 'ennemi', [dmg(18)], { effects: [dmg(24)] }, ['lunaire']),
    ecl('eclipse-totale', 'Éclipse Totale', 'tenebres', 'technique', 'rare', 1, 'soi', [prot(10), draw(1)], { cost: 0 }, ['solaire', 'lunaire', 'epuisee']),
    ecl('lever-du-soleil', 'Lever du Soleil', 'feu', 'talent', 'rare', 1, 'soi', [power('lever-soleil', 1)], { cost: 0 }),
    ecl('lune-montante', 'Lune Montante', 'tenebres', 'talent', 'rare', 1, 'soi', [power('lune-montante', 1)], { cost: 0 }),
    // Mentali Solaire (acte 2)
    { ...ecl('prisme-solaire', 'Prisme Solaire', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('attaque', 1, 'soi')], { effects: [dmg(9), st('attaque', 1, 'soi')] }, ['solaire']), eeveeForm: 'mentali' as const },
    { ...ecl('psyko-aube', 'Psyko-Aube', 'psy', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(13)], { effects: [dmg(17)] }, ['solaire']), eeveeForm: 'mentali' as const },
    { ...ecl('clairvoyance-doree', 'Clairvoyance Dorée', 'psy', 'technique', 'commune', 0, 'soi', [draw(2)], { effects: [draw(3)] }, ['solaire']), eeveeForm: 'mentali' as const },
    { ...ecl('aura-de-midi', 'Aura de Midi', 'psy', 'technique', 'peu-commune', 1, 'soi', [st('attaque', 2, 'soi')], { cost: 0 }, ['solaire', 'epuisee']), eeveeForm: 'mentali' as const },
    { ...ecl('lumi-psy', 'Lumi-Psy', 'psy', 'attaque', 'commune', 1, 'tous', [dmg(5)], { effects: [dmg(7)] }, ['solaire']), eeveeForm: 'mentali' as const },
    { ...ecl('diademe-solaire', 'Diadème Solaire', 'psy', 'talent', 'rare', 2, 'soi', [power('lever-soleil', 2)], { cost: 1 }), eeveeForm: 'mentali' as const },
    // Noctali Lunaire (acte 2)
    { ...ecl('croc-de-minuit', 'Croc de Minuit', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('defense', 1, 'soi')], { effects: [dmg(8), st('defense', 1, 'soi')] }, ['lunaire']), eeveeForm: 'noctali' as const },
    { ...ecl('tenebres-lunaires', 'Ténèbres Lunaires', 'tenebres', 'attaque', 'rare', 2, 'ennemi', [dmg(8, { parSoi: 'defense', parSoiX: 3 })], { effects: [dmg(12, { parSoi: 'defense', parSoiX: 3 })] }, ['lunaire']), eeveeForm: 'noctali' as const },
    { ...ecl('garde-nocturne', 'Garde Nocturne', 'tenebres', 'technique', 'commune', 1, 'soi', [prot(8), st('defense', 1, 'soi')], { effects: [prot(11), st('defense', 1, 'soi')] }, ['lunaire']), eeveeForm: 'noctali' as const },
    { ...ecl('regard-de-lune', 'Regard de Lune', 'tenebres', 'technique', 'commune', 0, 'ennemi', [st('attaque', -2)], { effects: [st('attaque', -3)] }, ['lunaire']), eeveeForm: 'noctali' as const },
    { ...ecl('anneaux-lunaires', 'Anneaux Lunaires', 'fee', 'technique', 'peu-commune', 1, 'soi', [heal(5), prot(4)], { effects: [heal(7), prot(6)] }, ['lunaire']), eeveeForm: 'noctali' as const },
    { ...ecl('anneaux-d-argent', 'Anneaux d’Argent', 'tenebres', 'talent', 'rare', 2, 'soi', [power('lune-montante', 2)], { cost: 1 }), eeveeForm: 'noctali' as const },
  ]),

];

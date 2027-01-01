// Évoli : cartes Évoli (Adaptable), les 9 attaques Évo et les 7 cartes de chacune de ses évolutions.
import type { CardDef, EeveeEvo, Effect } from '../core/model';
import { cardMaker, dmg, draw, heal, multi, pa, power, prot, si, st, wall } from './card-kit';

const c = cardMaker('evoli', 'evo');
const A = ['adaptable'] as const;
const ad = (effects: Effect[], extra: Partial<CardDef['upgrade']> = {}): CardDef['upgrade'] => ({ effects, keywords: [...A], ...extra });
const ADAPT: Effect = { kind: 'adaptable' };
/** Si Évoli n'a pas évolué (acte 1, ou resté Évoli avec la Pierre Stase). */
const NON_EVOLUE = { evoli: true } as const;

export const EVOLI_CARDS: CardDef[] = [
  // ——— Départ ———
  c('meteore', 'Météores', 'normal', 'attaque', 'depart', 1, 'tous', [dmg(4)], ad([dmg(6)])),
  c('pelage-doux', 'Pelage Doux', 'normal', 'technique', 'depart', 1, 'soi', [prot(5)], ad([prot(8)])),
  c('regard-touchant', 'Regard Touchant', 'fee', 'technique', 'depart', 0, 'ennemi', [st('attaque', -1)], { effects: [st('attaque', -2)] }, [...A]),
  c('adaptation', 'Adaptation', 'normal', 'technique', 'depart', 1, 'soi', [draw(1)], { cost: 0 }, [...A]),
  // ——— Les 9 attaques Évo : elles décident de l'évolution à l'acte 2 ———
  c('thalasso', 'Évo-Thalasso', 'eau', 'attaque', 'rare', 1, 'ennemi', [dmg(8, { drain: true })], { effects: [dmg(11, { drain: true })] }),
  c('dynamo', 'Évo-Dynamo', 'electrik', 'attaque', 'rare', 1, 'ennemi', [dmg(7), st('paralysie', 1)], { effects: [dmg(10), st('paralysie', 1)] }),
  c('flambo', 'Évo-Flambo', 'feu', 'attaque', 'rare', 1, 'ennemi', [dmg(7), st('brulure', 1)], { effects: [dmg(10), st('brulure', 1)] }),
  c('psycho', 'Évo-Psycho', 'psy', 'attaque', 'rare', 1, 'ennemi', [dmg(5), st('attaque', 1, 'soi'), wall('mur-lumiere')], { effects: [dmg(8), st('attaque', 1, 'soi'), wall('mur-lumiere')] }),
  c('tenebro', 'Évo-Ténébro', 'tenebres', 'attaque', 'rare', 1, 'ennemi', [dmg(4), prot(4), wall('mur-protection')], { effects: [dmg(6), prot(6), wall('mur-protection')] }),
  c('ecolo', 'Évo-Écolo', 'plante', 'attaque', 'rare', 1, 'ennemi', [dmg(3), st('vampigraine', 3)], { effects: [dmg(5), st('vampigraine', 4)] }),
  c('congelo', 'Évo-Congelo', 'glace', 'attaque', 'rare', 1, 'ennemi', [dmg(4), st('gel', 2)], { effects: [dmg(6), st('gel', 2)] }),
  c('fabulo', 'Évo-Fabulo', 'fee', 'attaque', 'rare', 1, 'ennemi', [dmg(5), st('attraction', 1)], { effects: [dmg(8), st('attraction', 1)] }),
  c('chardasso', 'Évo-Chardasso', 'normal', 'attaque', 'rare', 3, 'ennemi', [dmg(0, { parTailleDeck: 2 })], { cost: 2 }),
  // ——— Communes ———
  c('charge-duveteuse', 'Charge Duveteuse', 'normal', 'attaque', 'commune', 2, 'ennemi', [dmg(13)], ad([dmg(17)])),
  c('double-queue', 'Double Queue', 'normal', 'attaque', 'commune', 1, 'ennemi', [multi(3, 2)], ad([multi(4, 2)])),
  c('bond-vif', 'Bond Vif', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(3), draw(1)], ad([dmg(5), draw(1)])),
  c('morsure-espiegle', 'Morsure Espiègle', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { peurChance: 1 })], ad([dmg(8, { peurChance: 1 })])),
  c('patte-agile', 'Patte Agile', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(8)], ad([dmg(11)])),
  c('roulade-duvet', 'Roulé-Boulé', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { cumul: 3 })], ad([dmg(5, { cumul: 3 })])),
  c('boule-de-poils', 'Boule de Poils', 'normal', 'technique', 'commune', 1, 'soi', [prot(7)], ad([prot(10)])),
  c('regard-curieux', 'Regard Curieux', 'normal', 'technique', 'commune', 0, 'soi', [draw(1)], ad([draw(2)]), [...A]),
  c('reniflage', 'Reniflage', 'normal', 'technique', 'commune', 1, 'soi', [{ kind: 'choix-dessus' }, draw(1)], ad([{ kind: 'choix-dessus' }, draw(1)], { cost: 0 })),
  c('cache-cache', 'Cache-Cache', 'normal', 'technique', 'commune', 1, 'ennemi', [prot(5), st('attaque', -1)], ad([prot(8), st('attaque', -1)])),
  c('mimi-queue', 'Mimi-Queue Joueuse', 'normal', 'technique', 'commune', 0, 'tous', [st('defense', -1, 'tous')], ad([st('defense', -2, 'tous')])),
  c('pas-de-cote', 'Pas de Côté', 'normal', 'technique', 'commune', 1, 'soi', [prot(4), draw(1)], ad([prot(6), draw(1)])),
  // ——— Peu communes ———
  c('retour', 'Retour Affectueux', 'normal', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5, { parAdaptable: 2 })], { effects: [dmg(8, { parAdaptable: 3 })] }),
  c('joie-de-vivre', 'Joie de Vivre', 'fee', 'technique', 'peu-commune', 1, 'soi', [heal(4), { kind: 'soigne-statut' }], ad([heal(6), { kind: 'soigne-statut' }])),
  c('pierre-evolutive', 'Pierre Évolutive', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'choix-type', count: 1 }], { effects: [{ kind: 'choix-type', count: 2 }] }, ['epuisee']),
  c('rugissement-mignon', 'Rugissement Mignon', 'normal', 'technique', 'peu-commune', 1, 'tous', [st('attaque', -1, 'tous')], ad([st('attaque', -1, 'tous')])),
  c('polyvalence', 'Polyvalence', 'normal', 'talent', 'peu-commune', 1, 'soi', [power('polyvalence', 1)], { keywords: ['innee'] }),
  c('coup-du-sort', 'Coup du Sort', 'normal', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(8), ADAPT], ad([dmg(11), ADAPT])),
  c('queue-de-fer', 'Queue d’Acier', 'acier', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(14), st('defense', -1)], ad([dmg(18), st('defense', -1)])),
  c('mimique', 'Mimique', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'copie' }], { cost: 0 }),
  c('eclat-polychrome', 'Éclat Polychrome', 'normal', 'attaque', 'peu-commune', 1, 'tous', [dmg(4)], { effects: [dmg(6)] }, [...A]),
  // ——— Rares ———
  c('megaphone', 'Mégaphone', 'normal', 'attaque', 'rare', 3, 'tous', [dmg(34)], { effects: [dmg(44)] }),
  c('heritage', 'Héritage Évolutif', 'normal', 'talent', 'rare', 2, 'soi', [power('heritage-evoli', 1)], { cost: 1 }),
  c('prisme-evolutif', 'Prisme Évolutif', 'normal', 'attaque', 'rare', 1, 'ennemi', [dmg(0, { parTypesMain: 4 })], { effects: [dmg(0, { parTypesMain: 6 })] }),
  { ...c('dernier-recours', 'Dernier Recours', 'normal', 'attaque', 'rare', 1, 'ennemi', [dmg(20)], { effects: [dmg(26)] }), requires: { seule: true } },
  c('coeur-adaptable', 'Cœur Adaptable', 'normal', 'technique', 'rare', 1, 'soi', [{ kind: 'adaptable-main' }], { cost: 0 }, ['epuisee']),
  // ——— Cartes qui grandissent avec les cartes piochées pendant le tour ———
  c('course-folle', 'Course Folle', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(4, { parPioche: 2 })], ad([dmg(5, { parPioche: 3 })])),
  c('flair-infaillible', 'Flair Infaillible', 'normal', 'technique', 'commune', 0, 'soi', [draw(1), { kind: 'protection-par-pioche', per: 2 }], ad([draw(1), { kind: 'protection-par-pioche', per: 3 }])),
  c('queue-frenetique', 'Queue Frénétique', 'normal', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(2, { hits: 1, hitsParPioche: true })], ad([dmg(3, { hits: 1, hitsParPioche: true })])),
  c('tourbillon-de-poils', 'Tourbillon de Poils', 'normal', 'attaque', 'peu-commune', 2, 'tous', [dmg(2, { parPioche: 3 })], ad([dmg(4, { parPioche: 4 })])),
  c('curiosite-insatiable', 'Curiosité Insatiable', 'normal', 'attaque', 'rare', 1, 'ennemi', [draw(2), dmg(0, { parPioche: 3 })], { effects: [draw(3), dmg(0, { parPioche: 3 })] }),
  // ——— Évoli resté Évoli (Pierre Stase) : plus fortes tant qu'il n'a pas évolué ———
  c('petit-mais-costaud', 'Petit mais Costaud', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), si(NON_EVOLUE, [dmg(5)])], ad([dmg(8), si(NON_EVOLUE, [dmg(7)])]), [...A]),
  c('fourrure-eternelle', 'Fourrure Éternelle', 'normal', 'technique', 'commune', 1, 'soi', [prot(6), si(NON_EVOLUE, [prot(5)])], ad([prot(8), si(NON_EVOLUE, [prot(7)])]), [...A]),
  c('lien-eternel', 'Lien Éternel', 'normal', 'technique', 'peu-commune', 1, 'soi', [draw(2), si(NON_EVOLUE, [pa(1)])], ad([draw(2), si(NON_EVOLUE, [pa(1)])], { cost: 0 }), [...A]),
  c('potentiel-cache', 'Potentiel Caché', 'normal', 'attaque', 'rare', 2, 'ennemi', [dmg(4, { parAdaptable: 2 })], ad([dmg(6, { parAdaptable: 3 })]), [...A]),
  c('forme-eternelle', 'Forme Éternelle', 'normal', 'talent', 'rare', 1, 'soi', [power('forme-eternelle', 1)], { cost: 0 }),
  // ——— Légendaires ———
  c('evolution-ultime', 'Évolution Ultime', 'normal', 'talent', 'legendaire', 3, 'soi', [power('evolution-ultime', 1)], { cost: 2 }),
  // Carte signature (Célébi), full art : la même quelle que soit l'évolution
  { ...c('atout-evolutif', 'Atout Évolutif', 'normal', 'attaque', 'legendaire', 2, 'ennemi', [dmg(6), { kind: 'atout-evolutif' }], { cost: 1 }, ['epuisee']), fullArt: true, special: true },
];

/** Cartes d'une évolution : cadre de son type, proposées seulement sous cette forme. */
function evoCards(form: EeveeEvo, prefix: string, list: CardDef[]): CardDef[] {
  return list.map((d) => ({ ...d, id: `evo-${prefix}-${d.id.replace(/^evo-/, '')}`, eeveeForm: form }));
}

export const EVOLUTION_CARDS: CardDef[] = [
  ...evoCards('aquali', 'aqu', [
    c('vague-de-fond', 'Vague de Fond', 'eau', 'attaque', 'commune', 1, 'ennemi', [dmg(6), prot(4)], { effects: [dmg(9), prot(5)] }),
    c('raz-de-maree', 'Raz-de-Marée', 'eau', 'attaque', 'rare', 2, 'tous', [dmg(12), heal(4)], { effects: [dmg(16), heal(6)] }),
    c('hydroqueue', 'Hydroqueue', 'eau', 'attaque', 'commune', 1, 'ennemi', [dmg(7)], { effects: [dmg(10)] }),
    c('deferlante', 'Déferlante', 'eau', 'attaque', 'peu-commune', 2, 'tous', [dmg(10)], { effects: [dmg(14)] }),
    c('siphon', 'Siphon', 'eau', 'attaque', 'rare', 2, 'ennemi', [dmg(12, { drain: true })], { effects: [dmg(16, { drain: true })] }),
    c('acidarmure', 'Armure Liquide', 'eau', 'technique', 'commune', 1, 'soi', [prot(10)], { effects: [prot(14)] }),
    c('chant-de-pluie', 'Chant de Pluie', 'eau', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'meteo', id: 'pluie', turns: 3 }, draw(1)], { cost: 0 }),
    c('brume-apaisante', 'Brume Apaisante', 'eau', 'technique', 'commune', 1, 'soi', [heal(5), { kind: 'purge' }], { effects: [heal(8), { kind: 'purge' }] }),
    c('jet-ecume', 'Jet d’Écume', 'eau', 'attaque', 'commune', 0, 'ennemi', [dmg(3)], ad([dmg(5)]), [...A]),
    c('hydro-rempart', 'Hydro-Rempart', 'eau', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(3, { parProtection: true })], { effects: [dmg(6, { parProtection: true })] }),
    c('coeur-ocean', 'Cœur d’Océan', 'eau', 'talent', 'rare', 2, 'soi', [power('coeur-ocean', 1)], { cost: 1 }),
  ]),
  ...evoCards('pyroli', 'pyr', [
    c('flammeche-vive', 'Flammèche Vive', 'feu', 'attaque', 'commune', 0, 'ennemi', [dmg(3), st('brulure', 1)], { effects: [dmg(4), st('brulure', 2)] }),
    c('fournaise', 'Fournaise', 'feu', 'attaque', 'rare', 2, 'tous', [dmg(8), st('brulure', 2, 'tous')], { effects: [dmg(11), st('brulure', 3, 'tous')] }),
    c('crocs-ardents', 'Crocs Ardents', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(5), { kind: 'detonation', status: 'brulure', per: 2 }], { effects: [dmg(7), { kind: 'detonation', status: 'brulure', per: 3 }] }),
    c('boutefeu', 'Boutefeu', 'feu', 'attaque', 'rare', 2, 'ennemi', [dmg(18), { kind: 'perte-pv', amount: 3 }], { effects: [dmg(24), { kind: 'perte-pv', amount: 3 }] }),
    c('combustion', 'Combustion', 'feu', 'attaque', 'peu-commune', 1, 'ennemi', [{ kind: 'detonation', status: 'brulure', per: 3 }], { effects: [{ kind: 'detonation', status: 'brulure', per: 4 }] }),
    c('rugissement-ardent', 'Rugissement Ardent', 'feu', 'technique', 'commune', 1, 'tous', [st('brulure', 2, 'tous')], { effects: [st('brulure', 3, 'tous')] }),
    c('voile-ardent', 'Voile Ardent', 'feu', 'technique', 'commune', 1, 'soi', [prot(7), { kind: 'epine-tour', amount: 3 }], { effects: [prot(10), { kind: 'epine-tour', amount: 4 }] }),
    c('ardeur', 'Ardeur', 'feu', 'technique', 'peu-commune', 0, 'soi', [st('attaque', 1, 'soi')], { effects: [st('attaque', 1, 'soi'), draw(1)] }),
    c('danse-flammes', 'Danse Flammes', 'feu', 'technique', 'commune', 1, 'ennemi', [st('brulure', 2)], ad([st('brulure', 3)]), [...A]),
    c('flamme-rancuniere', 'Flamme Rancunière', 'feu', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(7, { contre: 'brulure' })], { effects: [dmg(10, { contre: 'brulure' })] }),
    c('brasier-interieur', 'Brasier Intérieur', 'feu', 'talent', 'rare', 2, 'soi', [power('braises', 1)], { cost: 1 }),
  ]),
  ...evoCards('voltali', 'vol', [
    c('etincelle-vive', 'Étincelle Vive', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(3, { parPioche: 2 })], { effects: [dmg(4, { parPioche: 3 })] }),
    c('tonnerre-eclair', 'Tonnerre Éclair', 'electrik', 'attaque', 'rare', 2, 'ennemi', [dmg(10, { parPioche: 3 }), st('paralysie', 1)], { effects: [dmg(13, { parPioche: 4 }), st('paralysie', 1)] }),
    c('foudre-fatale', 'Foudre Fatale', 'electrik', 'attaque', 'rare', 2, 'ennemi', [dmg(15), st('paralysie', 1)], { effects: [dmg(19), st('paralysie', 1)] }),
    c('eclair-vif', 'Éclair Vif', 'electrik', 'attaque', 'commune', 0, 'ennemi', [dmg(4)], { effects: [dmg(6)] }),
    c('aiguillon-volt', 'Aiguillon Volt', 'electrik', 'attaque', 'peu-commune', 1, 'ennemi', [multi(3, 3)], { effects: [multi(4, 3)] }),
    c('cage-electrique', 'Cage Électrique', 'electrik', 'technique', 'commune', 1, 'ennemi', [st('paralysie', 2)], { effects: [st('paralysie', 3)] }),
    c('hate-eclair', 'Hâte Éclair', 'electrik', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'pa', amount: 1 }, draw(1)], { cost: 0 }),
    c('charge-statique', 'Charge Statique', 'electrik', 'technique', 'commune', 1, 'soi', [prot(6), st('affutage', 4, 'soi')], { effects: [prot(9), st('affutage', 6, 'soi')] }),
    c('pic-volt', 'Pic Volt', 'electrik', 'attaque', 'commune', 1, 'ennemi', [dmg(5)], ad([dmg(7)]), [...A]),
    c('electrochoc', 'Électrochoc', 'electrik', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(7, { contre: 'paralysie' })], { effects: [dmg(10, { contre: 'paralysie' })] }),
    c('electrisation', 'Électrisation', 'electrik', 'talent', 'rare', 2, 'soi', [power('electrisation', 1)], { cost: 1 }),
  ]),
  ...evoCards('mentali', 'men', [
    c('clairvoyance', 'Clairvoyance', 'psy', 'technique', 'commune', 1, 'soi', [draw(2)], { cost: 0 }),
    c('choc-psychique', 'Choc Psychique', 'psy', 'attaque', 'rare', 2, 'ennemi', [dmg(10, { parSoi: 'attaque', parSoiX: 3 })], { effects: [dmg(14, { parSoi: 'attaque', parSoiX: 3 })] }),
    c('force-ajoutee', 'Force Ajoutée', 'psy', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { parSoi: 'attaque' })], { effects: [dmg(8, { parSoi: 'attaque' })] }),
    c('onde-psy', 'Onde Psy', 'psy', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(14), st('defense', -1)], { effects: [dmg(18), st('defense', -1)] }),
    c('premonition', 'Prémonition', 'psy', 'attaque', 'rare', 1, 'ennemi', [{ kind: 'degats-differes', amount: 14, name: 'Prémonition' }], { effects: [{ kind: 'degats-differes', amount: 20, name: 'Prémonition' }] }),
    c('meditation', 'Méditation', 'psy', 'technique', 'peu-commune', 1, 'soi', [st('attaque', 1, 'soi'), st('defense', 1, 'soi')], { cost: 0 }),
    c('regard-hypnotique', 'Regard Hypnotique', 'psy', 'technique', 'rare', 1, 'ennemi', [st('sommeil', 1)], { cost: 0 }, ['epuisee']),
    c('reflet-psy', 'Reflet Psy', 'psy', 'technique', 'commune', 1, 'soi', [prot(6), wall('mur-lumiere')], { effects: [prot(9), wall('mur-lumiere')] }),
    c('concentration', 'Concentration', 'psy', 'technique', 'commune', 1, 'soi', [draw(1)], ad([draw(1)], { cost: 0 }), [...A]),
    c('puissance-mentale', 'Puissance Mentale', 'psy', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6), si({ soi: 'attaque', min: 3 }, [dmg(6)])], { effects: [dmg(9), si({ soi: 'attaque', min: 3 }, [dmg(8)])] }),
    c('troisieme-oeil', 'Troisième Œil', 'psy', 'talent', 'rare', 2, 'soi', [power('aiguisage', 1)], { cost: 1 }),
  ]),
  ...evoCards('noctali', 'noc', [
    c('ombre-lunaire', 'Ombre Lunaire', 'tenebres', 'technique', 'commune', 1, 'ennemi', [prot(6), st('attaque', -1)], { effects: [prot(9), st('attaque', -1)] }),
    c('nuit-lunaire', 'Nuit Lunaire', 'tenebres', 'attaque', 'rare', 2, 'ennemi', [dmg(8, { parSoi: 'defense', parSoiX: 4 })], { effects: [dmg(12, { parSoi: 'defense', parSoiX: 4 })] }),
    c('croc-lunaire', 'Croc Lunaire', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('defense', 1, 'soi')], { effects: [dmg(8), st('defense', 1, 'soi')] }),
    c('eclipse', 'Éclipse', 'tenebres', 'attaque', 'rare', 2, 'ennemi', [dmg(10, { parSoi: 'defense', parSoiX: 3 })], { effects: [dmg(14, { parSoi: 'defense', parSoiX: 3 })] }),
    c('riposte-nocturne', 'Riposte Nocturne', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(7, { doubleSiFrappe: true })], { effects: [dmg(9, { doubleSiFrappe: true })] }),
    c('garde-lunaire', 'Garde Lunaire', 'tenebres', 'technique', 'commune', 1, 'soi', [prot(8), st('defense', 1, 'soi')], { effects: [prot(11), st('defense', 1, 'soi')] }),
    c('clair-de-lune', 'Clair de Lune', 'fee', 'technique', 'peu-commune', 1, 'soi', [heal(6)], { effects: [heal(9)] }),
    c('regard-noir', 'Regard Noir', 'tenebres', 'technique', 'commune', 0, 'ennemi', [st('attaque', -2)], { effects: [st('attaque', -3)] }),
    c('voile-sombre', 'Voile Sombre', 'tenebres', 'technique', 'commune', 1, 'soi', [prot(5)], ad([prot(8)]), [...A]),
    c('chatiment-lunaire', 'Châtiment Lunaire', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6), si({ soi: 'defense', min: 3 }, [dmg(6)])], { effects: [dmg(9), si({ soi: 'defense', min: 3 }, [dmg(8)])] }),
    c('corps-lunaire', 'Corps Lunaire', 'tenebres', 'talent', 'rare', 2, 'soi', [power('corps-lunaire', 1)], { cost: 1 }),
  ]),
  ...evoCards('phyllali', 'phy', [
    c('feuille-magik', 'Feuille Magik', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(7), st('vampigraine', 1)], { effects: [dmg(9), st('vampigraine', 2)] }),
    c('canopee', 'Canopée', 'plante', 'technique', 'rare', 1, 'tous', [st('vampigraine', 3, 'tous'), heal(4)], { effects: [st('vampigraine', 5, 'tous'), heal(6)] }),
    c('lame-sylvestre', 'Lame Sylvestre', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(8)], { effects: [dmg(11)] }),
    c('tempete-florale', 'Tempête Florale', 'plante', 'attaque', 'rare', 2, 'tous', [dmg(8), st('vampigraine', 1, 'tous')], { effects: [dmg(11), st('vampigraine', 2, 'tous')] }),
    c('seve-vorace', 'Sève Vorace', 'plante', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(7, { drain: true })], { effects: [dmg(10, { drain: true })] }),
    c('bain-de-soleil', 'Bain de Soleil', 'plante', 'technique', 'peu-commune', 1, 'soi', [heal(6)], { effects: [heal(9)] }),
    c('pluie-de-graines', 'Pluie de Graines', 'plante', 'technique', 'commune', 1, 'ennemi', [st('vampigraine', 3)], { effects: [st('vampigraine', 5)] }),
    c('feuillage', 'Feuillage', 'plante', 'technique', 'commune', 1, 'ennemi', [prot(7), st('vampigraine', 1)], { effects: [prot(10), st('vampigraine', 2)] }),
    c('graine-eveil', 'Graine d’Éveil', 'plante', 'technique', 'commune', 1, 'ennemi', [st('vampigraine', 2)], ad([st('vampigraine', 3)]), [...A]),
    c('racines-voraces', 'Racines Voraces', 'plante', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(7, { contre: 'vampigraine' })], { effects: [dmg(10, { contre: 'vampigraine' })] }),
    c('floraison', 'Floraison', 'plante', 'talent', 'rare', 2, 'soi', [power('floraison', 1)], { cost: 1 }),
  ]),
  ...evoCards('givrali', 'giv', [
    c('eclat-de-glace', 'Éclat de Glace', 'glace', 'attaque', 'commune', 0, 'ennemi', [dmg(4)], { effects: [dmg(5), st('gel', 1)] }),
    c('blizzard-eternel', 'Blizzard Éternel', 'glace', 'attaque', 'rare', 2, 'tous', [dmg(9), st('gel', 1, 'tous')], { effects: [dmg(12), st('gel', 2, 'tous')] }),
    c('poudreuse', 'Poudreuse Glacée', 'glace', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('gel', 1)], { effects: [dmg(8), st('gel', 1)] }),
    c('laser-givre', 'Laser Givré', 'glace', 'attaque', 'rare', 2, 'ennemi', [dmg(13), st('gel', 1)], { effects: [dmg(17), st('gel', 1)] }),
    c('crocs-givre', 'Crocs Givrés', 'glace', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(7, { doubleSiStatut: 'gel' })], { effects: [dmg(9, { doubleSiStatut: 'gel' })] }),
    c('chute-de-grele', 'Chute de Grêle', 'glace', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'meteo', id: 'grele', turns: 3 }, prot(4)], { effects: [{ kind: 'meteo', id: 'grele', turns: 3 }, prot(7)] }),
    c('voile-givre', 'Voile Givré', 'glace', 'technique', 'rare', 2, 'soi', [wall('mur-protection'), wall('mur-lumiere')], { cost: 1, keywords: ['epuisee'] }, ['epuisee']),
    c('souffle-givre', 'Souffle Givré', 'glace', 'technique', 'commune', 1, 'ennemi', [prot(5), st('gel', 1)], { effects: [prot(8), st('gel', 1)] }),
    c('flocon-dansant', 'Flocon Dansant', 'glace', 'attaque', 'commune', 0, 'ennemi', [dmg(3)], ad([dmg(5)]), [...A]),
    c('avalanche-givree', 'Avalanche Givrée', 'glace', 'attaque', 'peu-commune', 2, 'tous', [dmg(6, { contre: 'gel' })], { effects: [dmg(8, { contre: 'gel' })] }),
    c('hiver-eternel', 'Hiver Éternel', 'glace', 'talent', 'rare', 2, 'soi', [power('hiver-eternel', 1)], { cost: 1 }),
  ]),
  ...evoCards('nymphali', 'nym', [
    c('voix-feerique', 'Voix Féerique', 'fee', 'attaque', 'commune', 1, 'tous', [dmg(5)], { effects: [dmg(7), st('attraction', 1, 'tous')] }),
    c('lien-feerique', 'Lien Féerique', 'fee', 'technique', 'rare', 1, 'soi', [heal(6), prot(6), { kind: 'purge' }], { effects: [heal(9), prot(9), { kind: 'purge' }] }),
    c('eclat-feerique', 'Éclat Féerique', 'fee', 'attaque', 'peu-commune', 2, 'tous', [dmg(10)], { effects: [dmg(14)] }),
    c('calinerie', 'Câlinerie', 'fee', 'attaque', 'rare', 2, 'ennemi', [dmg(15), st('attaque', -1)], { effects: [dmg(19), st('attaque', -1)] }),
    c('ruban-charmeur', 'Ruban Charmeur', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('attraction', 1)], { effects: [dmg(8), st('attraction', 1)] }),
    c('oeillade', 'Œillade', 'fee', 'technique', 'commune', 0, 'ennemi', [st('attaque', -2)], { effects: [st('attaque', -3)] }),
    c('voile-brumeux', 'Voile Brumeux', 'fee', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'meteo', id: 'champ-brumeux', turns: 3 }, prot(5)], { effects: [{ kind: 'meteo', id: 'champ-brumeux', turns: 3 }, prot(8)] }),
    c('bisou-soignant', 'Bisou Soignant', 'fee', 'technique', 'commune', 1, 'soi', [heal(5), { kind: 'purge' }], { effects: [heal(8), { kind: 'purge' }] }),
    c('clin-doeil', 'Clin d’Œil Féerique', 'fee', 'technique', 'commune', 0, 'ennemi', [st('attaque', -1)], ad([st('attaque', -2)]), [...A]),
    c('baiser-charmeur', 'Baiser Charmeur', 'fee', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(7, { contre: 'attraction' })], { effects: [dmg(10, { contre: 'attraction' })] }),
    c('rubans-feeriques', 'Rubans Féeriques', 'fee', 'talent', 'rare', 2, 'soi', [power('rubans-feeriques', 1)], { cost: 1 }),
  ]),
];

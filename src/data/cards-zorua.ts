// Zorua : cartes de départ (Imposteur, Tricherie, Tourmente).
import type { CardDef } from '../core/model';
import { breakBlock, cardMaker, dmg, draw, multi, power, prot, st } from './card-kit';

const c = cardMaker('zorua', 'zor');

export const ZORUA_CARDS: CardDef[] = [
  c('tricherie', 'Tricherie', 'tenebres', 'attaque', 'depart', 1, 'ennemi', [dmg(4, { attaqueCible: true })], { effects: [dmg(7, { attaqueCible: true })] }),
  c('tourmente', 'Tourmente', 'tenebres', 'technique', 'depart', 1, 'ennemi', [prot(3), st('tourmente', 1)], { effects: [prot(6), st('tourmente', 1)] }),
  // Déguisement en Pijako (accueil de la Guilde) : ses deux capacités
  { ...c('babil', 'Babil', 'normal', 'technique', 'depart', 1, 'soi', [{ kind: 'copie' }], { cost: 0 }), special: true },
  { ...c('chant-canon', 'Chant Canon', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(3, { cumul: 3 })], { effects: [dmg(5, { cumul: 3 })] }), special: true },
  { ...c('possessif', 'Possessif', 'tenebres', 'technique', 'depart', 0, 'soi', [], { imposteur: { block: 4 } }, ['imposteur']) },
  // ——— Imposteur : transformer ses cartes ———
  { ...c('imitation', 'Imitation', 'normal', 'technique', 'commune', 0, 'soi', [], { imposteur: { upgraded: true, inflict: { status: 'tourmente', stacks: 1 } } }, ['imposteur']), imposteur: { upgraded: true } },
  c('copie-conforme', 'Copie Conforme', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'copie-imitee' }], { cost: 0 }),
  c('faux-semblant', 'Faux-Semblant', 'tenebres', 'technique', 'commune', 1, 'soi', [prot(6), { kind: 'pioche-si-imite', count: 2 }], { effects: [prot(9), { kind: 'pioche-si-imite', count: 2 }] }),
  c('illusion-parfaite', 'Illusion Parfaite', 'tenebres', 'talent', 'rare', 2, 'soi', [power('illusion-parfaite', 1)], { cost: 1 }),
  { ...c('multi-masques', 'Multi-Masques', 'tenebres', 'technique', 'peu-commune', 0, 'soi', [], { imposteur: { extraToDraw: 1, boost: { status: 'defense', stacks: 1 } } }, ['imposteur']), imposteur: { extraToDraw: 1 } },
  c('mille-visages', 'Mille Visages', 'tenebres', 'talent', 'legendaire', 3, 'soi', [power('mille-visages', 1)], { cost: 2 }),
  // ——— Fourberie : retourner la force de l'ennemi ———
  c('machination', 'Machination', 'tenebres', 'technique', 'commune', 1, 'ennemi', [st('attaque', 2, 'soi'), { kind: 'machination' }], { effects: [st('attaque', 3, 'soi'), { kind: 'machination' }] }),
  c('larcin-sournois', 'Larcin Sournois', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'vol-bonus' }], { cost: 0 }),
  c('retour-de-baton', 'Retour de Bâton', 'tenebres', 'attaque', 'peu-commune', 2, 'ennemi', [{ kind: 'retour-baton' }], { cost: 1 }, ['epuisee']),
  c('groz-yeux', 'Groz’Yeux', 'normal', 'technique', 'commune', 0, 'ennemi', [st('defense', -1), draw(1)], { effects: [st('defense', -2), draw(1)] }),
  c('tricherie-totale', 'Tricherie Totale', 'tenebres', 'attaque', 'rare', 2, 'ennemi', [dmg(12, { attaqueCible: true, attaqueCibleX: 2 })], { effects: [dmg(16, { attaqueCible: true, attaqueCibleX: 2 })] }),
  c('permutation', 'Permutation', 'psy', 'technique', 'rare', 1, 'ennemi', [{ kind: 'permutation' }], { cost: 0 }, ['epuisee']),
  // ——— Déguisement : jouer avec les capacités imitées ———
  c('metamorphe', 'Métamorphe', 'normal', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'metamorphe' }], { cost: 0 }),
  c('role', 'Rôle', 'psy', 'technique', 'commune', 1, 'ennemi', [{ kind: 'role' }, draw(1)], { cost: 0 }),
  c('fausse-identite', 'Fausse Identité', 'tenebres', 'talent', 'peu-commune', 1, 'soi', [power('fausse-identite', 1)], { keywords: ['innee'] }),
  c('comedien', 'Comédien', 'tenebres', 'talent', 'rare', 2, 'soi', [power('comedien', 1)], { cost: 1 }),
  // ——— Illusion : tromper l'ennemi ———
  c('poursuite', 'Poursuite', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(7, { doubleSiStatut: 'tourmente' })], { effects: [dmg(9, { doubleSiStatut: 'tourmente' })] }),
  c('feinte', 'Feinte', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [breakBlock, dmg(5)], { effects: [breakBlock, dmg(8)] }),
  c('vibrobscur', 'Vibrobscur', 'tenebres', 'attaque', 'peu-commune', 2, 'tous', [dmg(10, { peurChance: 0.3 })], { effects: [dmg(14, { peurChance: 0.3 })] }),
  c('leurre', 'Leurre', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [st('leurre', 1)], { cost: 0 }),
  c('mauvais-sort', 'Mauvais Sort', 'spectre', 'technique', 'peu-commune', 1, 'tous', [st('tourmente', 1, 'tous'), dmg(4)], { effects: [st('tourmente', 1, 'tous'), dmg(7)] }),
  c('coup-fourbe', 'Coup Fourbe', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(9, { siIntentAttaque: 14 })], { effects: [dmg(12, { siIntentAttaque: 18 })] }),
  c('cauchemar-illusoire', 'Cauchemar Illusoire', 'tenebres', 'talent', 'legendaire', 3, 'soi', [power('cauchemar-illusoire', 1)], { cost: 2 }),
  // ——— Grande vague : les bases ———
  c('griffe', 'Griffe', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6)], { effects: [dmg(9)] }),
  c('morsure', 'Morsure', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(7, { peurChance: 0.3 })], { effects: [dmg(10, { peurChance: 0.3 })] }),
  c('ecran-fumee', 'Écran de Fumée', 'normal', 'technique', 'commune', 1, 'ennemi', [prot(5), st('attaque', -1)], { effects: [prot(7), st('attaque', -1)] }),
  c('esquive', 'Esquive', 'normal', 'technique', 'commune', 1, 'soi', [prot(7)], { effects: [prot(10)] }),
  c('vive-attaque', 'Vive-Attaque', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(4), draw(1)], { effects: [dmg(6), draw(1)] }),
  c('machouille', 'Mâchouille', 'tenebres', 'attaque', 'commune', 2, 'ennemi', [dmg(13), st('defense', -1)], { effects: [dmg(17), st('defense', -1)] }),
  c('grondement', 'Grondement', 'tenebres', 'technique', 'commune', 0, 'tous', [st('attaque', -1, 'tous')], { effects: [st('attaque', -1, 'tous'), draw(1)] }, ['epuisee']),
  c('lame-nocturne', 'Lame Nocturne', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6, { bonusSiStatut: 4 })], { effects: [dmg(8, { bonusSiStatut: 5 })] }),
  c('cri-ruse', 'Cri Rusé', 'tenebres', 'technique', 'commune', 1, 'soi', [prot(4), draw(1)], { effects: [prot(7), draw(1)] }),
  c('garde-illusoire', 'Garde Illusoire', 'tenebres', 'technique', 'commune', 1, 'soi', [{ kind: 'prot-deguise', amount: 8, bonus: 3 }], { effects: [{ kind: 'prot-deguise', amount: 11, bonus: 4 }] }),
  c('griffe-sombre', 'Griffe Sombre', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [multi(4, 2)], { effects: [multi(6, 2)] }),
  c('pas-furtif', 'Pas Furtif', 'tenebres', 'technique', 'commune', 0, 'soi', [draw(2), { kind: 'defausse-choix', count: 1 }], { effects: [draw(3), { kind: 'defausse-choix', count: 1 }] }),
  c('fausse-retraite', 'Fausse Retraite', 'tenebres', 'technique', 'commune', 1, 'soi', [prot(5)], { effects: [prot(8)] }, ['conservee']),
  c('charme-trompeur', 'Charme Trompeur', 'normal', 'technique', 'commune', 1, 'ennemi', [st('attraction', 1)], { cost: 0 }),
  // ——— Grande vague : Imposteur ———
  { ...c('reflet-trompeur', 'Reflet Trompeur', 'tenebres', 'technique', 'commune', 0, 'soi', [], { imposteur: { block: 7 } }, ['imposteur']), imposteur: { block: 3 } },
  { ...c('contrefacon', 'Contrefaçon', 'tenebres', 'technique', 'commune', 0, 'soi', [], { imposteur: { discount: 1, boost: { status: 'attaque', stacks: 1 } } }, ['imposteur']), imposteur: { discount: 1 } },
  c('double-jeu', 'Double Jeu', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(5, { siCopieEnMain: 9 })], { effects: [dmg(7, { siCopieEnMain: 12 })] }),
  c('recherche-masque', 'Recherche de Masque', 'tenebres', 'technique', 'commune', 1, 'soi', [{ kind: 'cherche-imposteur' }], { cost: 0 }),
  c('doublure', 'Doublure', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'ajoute-main', id: 'zor-possessif', count: 1 }], { cost: 0 }),
  c('kaleidoscope', 'Kaléidoscope', 'psy', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'kaleidoscope' }], { cost: 0 }),
  c('plagiat', 'Plagiat', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'plagiat' }, draw(1)], { cost: 0 }),
  c('mascarade', 'Mascarade', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'prot-par-imposteur', per: 4 }], { effects: [{ kind: 'prot-par-imposteur', per: 6 }] }),
  c('souvenir-vole', 'Souvenir Volé', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'souvenir-vole' }], { cost: 0 }, ['epuisee']),
  c('echange-standard', 'Échange Standard', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'echange-pioche' }], { cost: 0 }),
  c('faussaire', 'Faussaire', 'tenebres', 'talent', 'peu-commune', 1, 'soi', [power('faussaire', 1)], { effects: [power('faussaire', 1), prot(6)] }),
  c('carnaval', 'Carnaval', 'tenebres', 'talent', 'rare', 2, 'soi', [power('carnaval', 1)], { cost: 1 }),
  c('illusion-grandeur', 'Illusion de Grandeur', 'psy', 'technique', 'rare', 1, 'soi', [{ kind: 'ameliore-main' }], { cost: 0 }, ['epuisee']),
  c('grand-imposteur', 'Grand Imposteur', 'tenebres', 'talent', 'rare', 3, 'soi', [power('grand-imposteur', 1)], { cost: 2 }),
  // ——— Grande vague : Fourberie ———
  c('vol-furtif', 'Vol Furtif', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6), { kind: 'vol-attaque', amount: 1 }], { effects: [dmg(9), { kind: 'vol-attaque', amount: 1 }] }),
  c('provoc', 'Provoc', 'tenebres', 'technique', 'commune', 1, 'ennemi', [st('attaque', 2), prot(8)], { effects: [st('attaque', 2), prot(11)] }),
  c('flatterie', 'Flatterie', 'tenebres', 'technique', 'commune', 0, 'ennemi', [st('attaque', 2), st('confusion', 2)], { effects: [st('attaque', 2), st('confusion', 3)] }),
  c('fanfaronnade', 'Fanfaronnade', 'normal', 'technique', 'commune', 1, 'ennemi', [st('attaque', 3), draw(2)], { effects: [st('attaque', 3), draw(3)] }),
  c('represailles', 'Représailles', 'tenebres', 'attaque', 'commune', 2, 'ennemi', [dmg(8, { doubleSiFrappe: true })], { effects: [dmg(11, { doubleSiFrappe: true })] }),
  c('riposte-sournoise', 'Riposte Sournoise', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5, { parAttaqueCible: 3 })], { effects: [dmg(7, { parAttaqueCible: 4 })] }),
  c('usurpation', 'Usurpation', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'copie-protection' }, { kind: 'vol-attaque', amount: 1 }], { effects: [{ kind: 'copie-protection' }, { kind: 'vol-attaque', amount: 2 }] }),
  c('abus-pouvoir', 'Abus de Pouvoir', 'tenebres', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(4, { parAttaqueCible: 4 })], { effects: [dmg(6, { parAttaqueCible: 5 })] }),
  c('poing-fourbe', 'Poing Fourbe', 'tenebres', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(14, { attaqueCible: true })], { effects: [dmg(19, { attaqueCible: true })] }),
  c('racket', 'Racket', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [prot(5), { kind: 'argent', amount: 15 }], { effects: [prot(8), { kind: 'argent', amount: 25 }] }, ['epuisee']),
  c('escroquerie', 'Escroquerie', 'tenebres', 'talent', 'rare', 2, 'soi', [power('escroquerie', 1)], { cost: 1 }),
  c('retournement', 'Retournement', 'tenebres', 'technique', 'rare', 1, 'ennemi', [{ kind: 'retournement' }], { cost: 0 }, ['epuisee']),
  // ——— Grande vague : Déguisement ———
  c('mimetisme', 'Mimétisme', 'normal', 'technique', 'commune', 1, 'soi', [{ kind: 'prot-deguise', amount: 5, bonus: 3 }, draw(1)], { effects: [{ kind: 'prot-deguise', amount: 7, bonus: 4 }, draw(1)] }),
  c('coup-emprunte', 'Coup Emprunté', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6)], { effects: [dmg(9)] }),
  c('repertoire', 'Répertoire', 'normal', 'technique', 'commune', 1, 'ennemi', [{ kind: 'metamorphe', count: 1 }], { cost: 0 }),
  c('doublure-scene', 'Doublure de Scène', 'tenebres', 'technique', 'commune', 0, 'soi', [{ kind: 'doublure-scene' }], { effects: [{ kind: 'doublure-scene' }, draw(1)] }),
  c('second-visage', 'Second Visage', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'second-visage' }], { cost: 0 }, ['epuisee']),
  c('masque-use', 'Masque Usé', 'tenebres', 'technique', 'peu-commune', 0, 'soi', [{ kind: 'masque-use' }], { effects: [{ kind: 'masque-use' }, draw(1)] }, ['epuisee']),
  c('grand-final', 'Grand Final', 'tenebres', 'technique', 'peu-commune', 2, 'soi', [{ kind: 'grand-final' }], { cost: 1 }),
  c('danse-trompeuse', 'Danse Trompeuse', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [{ kind: 'degats', amount: 3, hits: 3, hitsSiDeguise: 4 }], { effects: [{ kind: 'degats', amount: 4, hits: 3, hitsSiDeguise: 4 }] }),
  c('typage', 'Typage', 'tenebres', 'talent', 'peu-commune', 1, 'soi', [power('typage', 1)], { keywords: ['innee'] }),
  c('brume-illusoire', 'Brume Illusoire', 'tenebres', 'talent', 'peu-commune', 1, 'soi', [power('brume-illusoire', 1)], { effects: [power('brume-illusoire', 1), st('defense', 1, 'soi')] }),
  c('role-principal', 'Rôle Principal', 'tenebres', 'talent', 'rare', 3, 'soi', [power('role-principal', 1)], { cost: 2 }),
  c('changement-costume', 'Changement de Costume', 'tenebres', 'technique', 'rare', 1, 'ennemi', [{ kind: 'second-visage', act: true }], { cost: 0 }, ['epuisee']),
  // ——— Grande vague : Illusion (Tourmente) ———
  c('ombre-trompeuse', 'Ombre Trompeuse', 'tenebres', 'technique', 'commune', 1, 'ennemi', [prot(4), st('tourmente', 1)], { effects: [prot(7), st('tourmente', 1)] }),
  c('oeil-trouble', 'Œil Trouble', 'tenebres', 'technique', 'commune', 0, 'ennemi', [st('tourmente', 1), draw(1)], { effects: [st('tourmente', 2), draw(1)] }),
  c('mirage', 'Mirage', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(6), { kind: 'prot-si-statut', status: 'tourmente', amount: 4 }], { effects: [dmg(8), { kind: 'prot-si-statut', status: 'tourmente', amount: 6 }] }),
  c('torpeur', 'Torpeur', 'tenebres', 'technique', 'commune', 1, 'ennemi', [st('tourmente', 2)], { effects: [st('tourmente', 3)] }),
  c('brouillard-noir', 'Brouillard Noir', 'tenebres', 'technique', 'commune', 2, 'tous', [st('tourmente', 1, 'tous'), prot(6)], { effects: [st('tourmente', 1, 'tous'), prot(10)] }),
  c('hallucination', 'Hallucination', 'psy', 'technique', 'peu-commune', 1, 'ennemi', [st('confusion', 3), st('tourmente', 1)], { effects: [st('confusion', 4), st('tourmente', 2)] }),
  c('supercherie', 'Supercherie', 'tenebres', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10, { multParStatut: 'tourmente' })], { effects: [dmg(13, { multParStatut: 'tourmente' })] }),
  c('persecution', 'Persécution', 'tenebres', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(0, { parStatut: 'tourmente', parStatutX: 3 })], { effects: [dmg(0, { parStatut: 'tourmente', parStatutX: 5 })] }),
  c('peur-panique', 'Peur Panique', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [st('peur', 2), st('tourmente', 1)], { effects: [st('peur', 3), st('tourmente', 1)] }),
  c('diversion', 'Diversion', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [{ kind: 'relance-intention' }], { cost: 0 }),
  c('contre-feinte', 'Contre-Feinte', 'tenebres', 'technique', 'peu-commune', 1, 'ennemi', [prot(8), { kind: 'statut-si-attaque', status: 'tourmente', stacks: 1 }], { effects: [prot(11), { kind: 'statut-si-attaque', status: 'tourmente', stacks: 2 }] }),
  c('rire-moqueur', 'Rire Moqueur', 'tenebres', 'technique', 'peu-commune', 1, 'tous', [{ kind: 'affaiblit', amount: 2 }], { effects: [{ kind: 'affaiblit', amount: 3 }] }),
  c('echo-trompeur', 'Écho Trompeur', 'tenebres', 'talent', 'peu-commune', 1, 'soi', [power('echo-trompeur', 1)], { keywords: ['innee'] }),
  c('malice', 'Malice', 'tenebres', 'talent', 'peu-commune', 1, 'soi', [power('malice', 1)], { effects: [power('malice', 1), st('tourmente', 1, 'tous')] }),
  c('labyrinthe', 'Labyrinthe', 'tenebres', 'talent', 'rare', 2, 'soi', [power('labyrinthe', 1)], { cost: 1 }),
  c('nuit-noire', 'Nuit Noire', 'tenebres', 'technique', 'rare', 3, 'tous', [st('tourmente', 1, 'tous'), { kind: 'nuit-noire' }], { cost: 2 }, ['epuisee']),
  { ...c('illusion-ultime', 'Illusion Ultime', 'tenebres', 'attaque', 'rare', 3, 'ennemi', [dmg(30)], { effects: [dmg(40)] }, ['epuisee']), freeIfEnemyStatus: 'tourmente' },
  // ——— Carte signature full art (Célébi) ———
  { ...c('maitre-illusion', 'Maître de l’Illusion', 'tenebres', 'talent', 'rare', 3, 'soi', [power('maitre-illusion', 1)], { cost: 2 }, ['innee']), fullArt: true, special: true },
];

// Toutes les cartes de Zorua, une fois améliorées, gagnent le mot-clé Imposteur
for (const d of ZORUA_CARDS) {
  const kw = d.upgrade.keywords ?? d.keywords ?? [];
  if (!kw.includes('imposteur')) d.upgrade = { ...d.upgrade, keywords: [...kw, 'imposteur'] };
}

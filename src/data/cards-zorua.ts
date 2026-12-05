// Zorua : cartes de départ (Imposteur, Tricherie, Tourmente).
import type { CardDef } from '../core/model';
import { breakBlock, cardMaker, dmg, draw, power, prot, st } from './card-kit';

const c = cardMaker('zorua', 'zor');

export const ZORUA_CARDS: CardDef[] = [
  c('tricherie', 'Tricherie', 'tenebres', 'attaque', 'depart', 1, 'ennemi', [dmg(4, { attaqueCible: true })], { effects: [dmg(7, { attaqueCible: true })] }),
  c('tourmente', 'Tourmente', 'tenebres', 'technique', 'depart', 1, 'ennemi', [prot(3), st('tourmente', 1)], { effects: [prot(6), st('tourmente', 1)] }),
  // Déguisement en Pijako (accueil de la Guilde) : ses deux capacités
  { ...c('babil', 'Babil', 'normal', 'technique', 'depart', 1, 'soi', [{ kind: 'copie' }], { cost: 0 }), special: true },
  { ...c('chant-canon', 'Chant Canon', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(3, { cumul: 3 })], { effects: [dmg(5, { cumul: 3 })] }), special: true },
  c('possessif', 'Possessif', 'tenebres', 'technique', 'depart', 0, 'soi', [], { keywords: ['imposteur', 'innee'] }, ['imposteur']),
  // ——— Imposteur : transformer ses cartes ———
  { ...c('imitation', 'Imitation', 'normal', 'technique', 'commune', 0, 'soi', [], { keywords: ['imposteur', 'innee'] }, ['imposteur']), imposteur: { upgraded: true } },
  c('copie-conforme', 'Copie Conforme', 'normal', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'copie-imitee' }], { cost: 0 }),
  c('faux-semblant', 'Faux-Semblant', 'tenebres', 'technique', 'commune', 1, 'soi', [prot(6), { kind: 'pioche-si-imite', count: 2 }], { effects: [prot(9), { kind: 'pioche-si-imite', count: 2 }] }),
  c('illusion-parfaite', 'Illusion Parfaite', 'tenebres', 'talent', 'rare', 2, 'soi', [power('illusion-parfaite', 1)], { cost: 1 }),
  { ...c('multi-masques', 'Multi-Masques', 'tenebres', 'technique', 'peu-commune', 0, 'soi', [], { keywords: ['imposteur', 'innee'] }, ['imposteur']), imposteur: { extraToDraw: 1 } },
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
];

// Cartes de Crèmy (→ Charmilly) : poser des sucreries (comme les orbes du Défectueux), les déguster,
// l'Arôme (Focus) et une archétype par sucrerie. Mécaniques : core/combat/cremy.ts, data/cremy.ts.
import type { CardDef, Effect } from '../core/model';
import { cardMaker, dmg, draw, heal, multi, pa, power, prot, st } from './card-kit';

const c = cardMaker('cremy', 'crem');
const cr = (id: string, n = 0, o?: string, fx?: Effect[]): Effect => ({ kind: 'cremy', id, n, ...(o ? { o } : {}), ...(fx ? { fx } : {}) });
const pose = (o: string, n = 1): Effect => cr('poser', n, o);
const deg = (n = 1): Effect => cr('deguster', n);
const arome = (n: number): Effect => st('arome', n, 'soi');

export const CREMY_CARDS: CardDef[] = [
  // ——— Départ ———
  c('charge', 'Charge', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(6)], { effects: [dmg(9)] }),
  c('garde-sucree', 'Garde Sucrée', 'fee', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
  c('etoile-sucre', 'Étoile en Sucre', 'fee', 'technique', 'depart', 1, 'soi', [pose('etoile')], { cost: 0 }),
  c('degustation', 'Dégustation', 'fee', 'technique', 'depart', 1, 'soi', [deg(2)], { cost: 0 }),

  // ——— Communes ———
  c('etoile-filante', 'Étoile Filante', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(6), pose('etoile')], { effects: [dmg(9), pose('etoile')] }),
  c('glacage', 'Glaçage', 'fee', 'technique', 'commune', 1, 'soi', [pose('baie'), draw(1)], { effects: [pose('baie'), draw(2)] }),
  c('mur-de-creme', 'Mur de Crème', 'fee', 'technique', 'commune', 1, 'soi', [prot(4), pose('baie')], { effects: [prot(7), pose('baie')] }),
  c('doux-baiser', 'Doux Baiser', 'fee', 'technique', 'commune', 1, 'ennemi', [st('attraction', 1), pose('coeur')], { effects: [st('attraction', 2), pose('coeur')] }),
  c('charme-sucre', 'Charme Sucré', 'fee', 'technique', 'commune', 1, 'ennemi', [st('attaque', -2), pose('coeur')], { effects: [st('attaque', -3), pose('coeur')] }),
  c('graine-sucree', 'Graine Sucrée', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(5), pose('fleur')], { effects: [dmg(8), pose('fleur')] }),
  c('fleur-de-sucre', 'Fleur de Sucre', 'plante', 'technique', 'commune', 1, 'soi', [prot(3), pose('fleur')], { effects: [prot(6), pose('fleur')] }),
  c('voeu', 'Vœu', 'fee', 'technique', 'commune', 1, 'soi', [heal(3), pose('fraise')], { effects: [heal(5), pose('fraise')] }),
  c('eclat-sucre', 'Éclat Sucré', 'fee', 'attaque', 'commune', 2, 'tous', [dmg(9)], { effects: [dmg(12)] }),
  c('tempete-sucree', 'Tempête Sucrée', 'fee', 'attaque', 'commune', 1, 'ennemi', [cr('par-orn', 3)], { effects: [cr('par-orn', 4)] }),
  c('repasse-en-cuisine', 'Repasse en Cuisine', 'fee', 'technique', 'commune', 1, 'soi', [cr('deguster-repose')], { cost: 0 }),
  c('bisou', 'Bisou', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(5), st('attraction', 1)], { effects: [dmg(8), st('attraction', 2)] }),
  c('croc-sucre', 'Croc Sucré', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(5), deg()], { effects: [dmg(8), deg()] }),
  c('cuilleree', 'Cuillerée', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(3), cr('si-orn', 1, undefined, [draw(1)])], { effects: [dmg(5), cr('si-orn', 1, undefined, [draw(1)])] }),
  c('pirouette', 'Pirouette', 'fee', 'technique', 'commune', 0, 'soi', [draw(2), { kind: 'defausse-choix', count: 1 }], { effects: [draw(3), { kind: 'defausse-choix', count: 1 }] }),
  c('gaufrette', 'Gaufrette', 'normal', 'technique', 'commune', 0, 'soi', [prot(4)], { effects: [prot(7)] }),
  c('chantilly', 'Chantilly', 'fee', 'technique', 'commune', 1, 'soi', [prot(5), cr('si-orn', 3, undefined, [prot(5)])], { effects: [prot(7), cr('si-orn', 3, undefined, [prot(7)])] }),
  c('vive-attaque', 'Vive-Attaque', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(4)], { effects: [dmg(6)] }),
  c('poussiere-etoile', 'Poussière d’Étoile', 'fee', 'technique', 'commune', 1, 'soi', [pose('etoile', 2)], { effects: [pose('etoile', 2), draw(1)] }),
  c('sorbet', 'Sorbet', 'glace', 'technique', 'commune', 1, 'soi', [prot(6), cr('par-type', 0, 'baie', [draw(1)])], { effects: [prot(9), cr('par-type', 0, 'baie', [draw(1)])] }),

  // ——— Peu communes ———
  c('creme-fouettee', 'Crème Fouettée', 'fee', 'technique', 'peu-commune', 1, 'soi', [pose('hasard', 2)], { cost: 0 }),
  c('calinerie', 'Câlinerie', 'fee', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(12), pose('coeur')], { effects: [dmg(16), pose('coeur')] }),
  c('trefle-porte-bonheur', 'Trèfle Porte-Bonheur', 'plante', 'technique', 'peu-commune', 2, 'soi', [pose('trefle')], { cost: 1 }),
  c('noeud-ruban', 'Nœud Ruban', 'fee', 'technique', 'peu-commune', 1, 'soi', [pose('ruban')], { cost: 0 }),
  c('parfum-gourmand', 'Parfum Gourmand', 'fee', 'talent', 'peu-commune', 1, 'soi', [arome(1), pose('hasard')], { effects: [arome(2), pose('hasard')] }),
  c('arome-doux', 'Arôme Doux', 'fee', 'talent', 'peu-commune', 1, 'soi', [arome(1)], { effects: [arome(2)] }),
  c('creme-glacee', 'Crème Glacée', 'glace', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6), pose('baie')], { effects: [dmg(9), pose('baie')] }),
  c('bouclier-patissier', 'Bouclier Pâtissier', 'fee', 'technique', 'peu-commune', 2, 'soi', [prot(7), pose('baie', 2)], { effects: [prot(10), pose('baie', 2)] }),
  c('aromatherapie', 'Aromathérapie', 'plante', 'technique', 'peu-commune', 1, 'soi', [pose('fleur'), pose('fraise')], { cost: 0 }, ['epuisee']),
  c('danse-fleurs', 'Danse Fleurs', 'plante', 'attaque', 'peu-commune', 2, 'aleatoire', [multi(3, 3), pose('fleur')], { effects: [multi(4, 3), pose('fleur')] }),
  c('voile-aroma', 'Voile Aroma', 'fee', 'talent', 'peu-commune', 1, 'soi', [power('crem-voile-aroma', 1)], { effects: [power('crem-voile-aroma', 2)] }),
  c('vitrine', 'Vitrine', 'fee', 'talent', 'peu-commune', 2, 'soi', [cr('slot', 1)], { cost: 1 }),
  c('boucle-sucree', 'Boucle Sucrée', 'fee', 'talent', 'peu-commune', 1, 'soi', [power('crem-boucle', 1)], { cost: 0 }),
  c('coeur-fondant', 'Cœur Fondant', 'fee', 'attaque', 'peu-commune', 1, 'ennemi', [cr('par-attraction', 3)], { effects: [cr('par-attraction', 4)] }),
  c('regard-doux', 'Regard Doux', 'fee', 'technique', 'peu-commune', 1, 'tous', [st('attraction', 2, 'tous'), pose('coeur')], { effects: [st('attraction', 3, 'tous'), pose('coeur')] }),
  c('fraise-glacee', 'Fraise Glacée', 'fee', 'technique', 'peu-commune', 1, 'soi', [pose('fraise', 2)], { cost: 0 }),
  c('gourmand', 'Gourmand', 'normal', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10), deg(2)], { effects: [dmg(14), deg(2)] }),
  c('vampibaiser', 'Vampibaiser', 'fee', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(4), st('vampigraine', 3)], { effects: [dmg(6), st('vampigraine', 5)] }),
  c('ruban-feerique', 'Ruban Féerique', 'fee', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(7), cr('par-type', 0, 'ruban', [st('attaque', 1, 'soi')])], { effects: [dmg(10), cr('par-type', 0, 'ruban', [st('attaque', 1, 'soi')])] }),
  c('tourbillon-creme', 'Tourbillon Crémeux', 'fee', 'technique', 'peu-commune', 1, 'soi', [cr('deguster-repose'), cr('deguster-repose')], { cost: 0 }),
  c('meteores', 'Météores', 'fee', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10), cr('par-type', 0, 'etoile', [draw(1)])], { effects: [dmg(14), cr('par-type', 0, 'etoile', [draw(1)])] }),

  // ——— Rares ———
  c('recette-maison', 'Recette de la Maison', 'fee', 'talent', 'rare', 1, 'soi', [power('crem-recette', 1)], { cost: 0 }),
  c('gateau-etage', 'Gâteau Étagé', 'fee', 'technique', 'rare', 1, 'soi', [cr('deguster-tout')], { cost: 0 }),
  { ...c('gourmandise', 'Gourmandise', 'fee', 'technique', 'rare', 0, 'soi', [deg(1)], { effects: [cr('deguster-plus', 1)] }), xCost: true },
  c('fondant', 'Fondant', 'fee', 'technique', 'rare', 0, 'soi', [cr('fondant')], { effects: [cr('fondant'), draw(1)] }, ['epuisee']),
  c('constellation', 'Constellation', 'fee', 'talent', 'rare', 2, 'soi', [power('crem-constellation', 1)], { cost: 1 }),
  c('creme-montee', 'Crème Montée', 'fee', 'talent', 'rare', 2, 'soi', [power('crem-montee', 1)], { cost: 1 }),
  c('arc-en-ciel', 'Arc-en-Ciel Sucré', 'fee', 'technique', 'rare', 2, 'soi', [pose('etoile'), pose('baie'), pose('fraise')], { effects: [pose('etoile'), pose('baie'), pose('fraise')], cost: 1 }, ['epuisee']),
  c('aura-sucree', 'Aura Sucrée', 'fee', 'talent', 'rare', 4, 'soi', [power('crem-aura-sucree', 1)], { cost: 3 }, ['ephemere']),
  c('double-creme', 'Double Crème', 'fee', 'talent', 'rare', 3, 'soi', [power('crem-double', 1)], { cost: 2 }),
  c('explosion-saveurs', 'Explosion de Saveurs', 'fee', 'attaque', 'rare', 3, 'aleatoire', [cr('par-deguste', 3)], { effects: [cr('par-deguste', 4)] }),
  c('piece-montee', 'Pièce Montée', 'fee', 'talent', 'rare', 1, 'soi', [cr('piece-montee', 4), power('crem-piece-montee', 1)], { effects: [cr('piece-montee', 5), power('crem-piece-montee', 1)] }),
  c('final-gourmand', 'Final Gourmand', 'fee', 'attaque', 'rare', 3, 'tous', [dmg(18), heal(8)], { effects: [dmg(24), heal(10)], cost: 2 }, ['epuisee']),
  c('trefle-quatre-feuilles', 'Trèfle à Quatre Feuilles', 'plante', 'technique', 'rare', 1, 'soi', [pose('trefle'), pa(1)], { cost: 0 }, ['epuisee']),
  // ——— Le Four (2e archétype) : enfourner une carte, elle cuit un tour et revient Dorée (améliorée pour le combat, 1 PA de moins) ———
  c('enfourner', 'Enfourner', 'feu', 'technique', 'commune', 1, 'soi', [prot(5), cr('enfourner', 1)], { effects: [prot(8), cr('enfourner', 1)] }),
  c('pate-feuilletee', 'Pâte Feuilletée', 'normal', 'technique', 'commune', 0, 'soi', [draw(1), cr('enfourner', 1)], { effects: [draw(2), cr('enfourner', 1)] }),
  c('coup-de-rouleau', 'Coup de Rouleau', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(7), cr('si-four', 0, undefined, [dmg(4)])], { effects: [dmg(10), cr('si-four', 0, undefined, [dmg(5)])] }),
  c('fournee-express', 'Fournée Express', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(5), cr('par-cuite', 2)], { effects: [dmg(7), cr('par-cuite', 3)] }),
  c('prechauffage', 'Préchauffage', 'feu', 'technique', 'commune', 1, 'soi', [prot(6), cr('prechauffe', 1)], { effects: [prot(9), cr('prechauffe', 1)] }),
  c('mie-doree', 'Mie Dorée', 'normal', 'technique', 'commune', 1, 'soi', [prot(4), cr('par-doree', 0, undefined, [prot(3)])], { effects: [prot(6), cr('par-doree', 0, undefined, [prot(4)])] }),
  c('four-a-bois', 'Four à Bois', 'feu', 'talent', 'peu-commune', 1, 'soi', [power('crem-four-bois', 1)], { cost: 0 }),
  c('croute-doree', 'Croûte Dorée', 'normal', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(10), cr('par-doree', 0, undefined, [dmg(5)])], { effects: [dmg(14), cr('par-doree', 0, undefined, [dmg(6)])] }),
  c('pain-perdu', 'Pain Perdu', 'normal', 'technique', 'peu-commune', 1, 'soi', [cr('enfourner-defausse', 1), draw(1)], { cost: 0 }),
  c('tarte-tatin', 'Tarte Tatin', 'feu', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(8), cr('enfourner-copie', 0)], { effects: [dmg(11), cr('enfourner-copie', 0)] }),
  c('minuteur', 'Minuteur', 'normal', 'technique', 'peu-commune', 0, 'soi', [cr('minuteur')], { effects: [cr('minuteur'), draw(1)] }),
  c('grand-four', 'Grand Four', 'feu', 'talent', 'rare', 2, 'soi', [power('crem-grand-four', 1)], { cost: 1 }),
  c('fournee-royale', 'Fournée Royale', 'feu', 'attaque', 'rare', 2, 'tous', [dmg(8), cr('par-cuite-tous', 3)], { effects: [dmg(11), cr('par-cuite-tous', 4)] }),
  c('chef-patissier', 'Chef Pâtissier', 'fee', 'talent', 'rare', 1, 'soi', [power('crem-chef', 1)], { cost: 0 }),
  c('piece-de-resistance', 'Pièce de Résistance', 'feu', 'technique', 'rare', 2, 'soi', [cr('enfourner-main', 0, undefined, [prot(3)])], { effects: [cr('enfourner-main', 0, undefined, [prot(5)])] }, ['epuisee']),
  // ——— Carte signature full art (bénédiction de Célébi) ———
  { ...c('festin-royal', 'Festin Royal', 'fee', 'technique', 'rare', 3, 'soi', [cr('deguster-tout'), pose('fraise'), pose('coeur'), pose('etoile'), arome(2)], { cost: 2 }, ['epuisee']), fullArt: true, special: true },
];

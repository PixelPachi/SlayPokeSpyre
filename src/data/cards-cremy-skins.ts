// Cartes des skins de Crèmy : Wagashi (la Cérémonie du Thé, la variété des sucreries) et Chocolatière
// (le Coffret de Pralinés : on choisit ses sucreries). 4 cartes de départ + 25 cartes chacun.
import type { CardDef, Effect } from '../core/model';
import { cardMaker, dmg, draw, heal, multi, pa, power, prot, st } from './card-kit';

const c = cardMaker('cremy', 'crem');
const cr = (id: string, n = 0, o?: string, fx?: Effect[]): Effect => ({ kind: 'cremy', id, n, ...(o ? { o } : {}), ...(fx ? { fx } : {}) });
const pose = (o: string, n = 1): Effect => cr('poser', n, o);
const deg = (n = 1): Effect => cr('deguster', n);
const arome = (n: number): Effect => st('arome', n, 'soi');
const argent = (amount: number): Effect => ({ kind: 'argent', amount });
const skin = (id: string, cards: CardDef[]): CardDef[] => cards.map((d) => ({ ...d, id: d.id.replace(/^crem-/, `${id === 'wagashi' ? 'wag' : 'choc'}-`), skin: id }));

export const WAGASHI_CARDS: CardDef[] = skin('wagashi', [
  // ——— Départ ———
  c('coup-d-eventail', 'Coup d’Éventail', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(4), st('attraction', 1)], { effects: [dmg(6), st('attraction', 2)] }),
  c('garde-du-salon', 'Garde du Salon', 'fee', 'technique', 'depart', 1, 'soi', [prot(4), heal(1)], { effects: [prot(6), heal(2)] }),
  c('degustation-du-the', 'Dégustation du Thé', 'fee', 'technique', 'depart', 1, 'soi', [deg(2)], { cost: 0 }),
  c('plateau-de-the', 'Plateau de Thé', 'fee', 'technique', 'depart', 1, 'soi', [pose('hasard'), draw(1)], { cost: 0 }),
  // ——— Communes ———
  c('baguettes-agiles', 'Baguettes Agiles', 'normal', 'attaque', 'commune', 1, 'ennemi', [multi(3, 2), pose('fraise')], { effects: [multi(4, 2), pose('fraise')] }),
  c('fouet-a-the', 'Fouet à Thé', 'normal', 'technique', 'commune', 1, 'soi', [prot(4), pose('baie')], { effects: [prot(7), pose('baie')] }),
  c('feuille-de-cerisier', 'Feuille de Cerisier', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(5), pose('fleur')], { effects: [dmg(8), pose('fleur')] }),
  c('pluie-de-konpeito', 'Pluie de Konpeitō', 'fee', 'attaque', 'commune', 1, 'aleatoire', [multi(2, 3), pose('etoile')], { effects: [multi(3, 3), pose('etoile')] }),
  c('reverence', 'Révérence', 'normal', 'technique', 'commune', 0, 'soi', [draw(1), pose('hasard')], { effects: [draw(1), pose('hasard'), prot(3)] }),
  c('tasse-fumante', 'Tasse Fumante', 'feu', 'technique', 'commune', 1, 'soi', [heal(3), pose('fraise')], { effects: [heal(5), pose('fraise')] }),
  c('coeur-modele', 'Cœur Modelé', 'fee', 'technique', 'commune', 1, 'ennemi', [st('attraction', 1), pose('coeur')], { effects: [st('attraction', 2), pose('coeur')] }),
  c('bouchee-delicate', 'Bouchée Délicate', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), deg()], { effects: [dmg(9), deg()] }),
  c('eventail-de-papier', 'Éventail de Papier', 'vol', 'technique', 'commune', 1, 'tous', [st('attaque', -1, 'tous'), prot(4)], { effects: [st('attaque', -1, 'tous'), prot(7)] }),
  c('pas-de-geta', 'Pas de Geta', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(4), cr('si-variete', 3, undefined, [draw(1)])], { effects: [dmg(6), cr('si-variete', 3, undefined, [draw(1)])] }),
  c('mochi-moelleux', 'Mochi Moelleux', 'fee', 'technique', 'commune', 1, 'soi', [prot(6), cr('si-variete', 3, undefined, [prot(4)])], { effects: [prot(8), cr('si-variete', 3, undefined, [prot(5)])] }),
  // ——— Peu communes ———
  c('the-ceremoniel', 'Thé Cérémoniel', 'fee', 'technique', 'peu-commune', 2, 'soi', [cr('deguster-suite', 3)], { cost: 1 }),
  c('assortiment', 'Assortiment de Wagashi', 'fee', 'technique', 'peu-commune', 1, 'soi', [pose('fraise'), pose('baie'), pose('etoile')], { cost: 0 }),
  c('brochette-de-dango', 'Brochette de Dango', 'plante', 'technique', 'peu-commune', 2, 'soi', [pose('trefle')], { cost: 1 }),
  c('taiyaki-croustillant', 'Taiyaki Croustillant', 'eau', 'technique', 'peu-commune', 1, 'soi', [pose('ruban'), prot(3)], { effects: [pose('ruban'), prot(6)] }),
  c('harmonie-des-saveurs', 'Harmonie des Saveurs', 'fee', 'attaque', 'peu-commune', 1, 'ennemi', [cr('par-variete', 4)], { effects: [cr('par-variete', 6)] }),
  c('jardin-zen', 'Jardin Zen', 'plante', 'talent', 'peu-commune', 1, 'soi', [power('wag-zen', 1)], { effects: [power('wag-zen', 2)] }),
  c('tempete-de-sakura', 'Tempête de Sakura', 'plante', 'attaque', 'peu-commune', 2, 'tous', [dmg(7), pose('fleur')], { effects: [dmg(10), pose('fleur')] }),
  c('the-matcha', 'Thé Matcha', 'plante', 'technique', 'peu-commune', 0, 'soi', [pa(1), draw(1)], { effects: [pa(1), draw(2)] }, ['epuisee']),
  // ——— Rares ———
  c('maitre-de-the', 'Maître de Thé', 'fee', 'talent', 'rare', 2, 'soi', [power('wag-maitre', 1)], { cost: 1 }),
  c('hanami', 'Hanami', 'fee', 'technique', 'rare', 2, 'soi', [cr('poser-diff', 4)], { effects: [cr('poser-diff', 5)] }),
  c('ichigo-ichie', 'Ichigo Ichie', 'fee', 'attaque', 'rare', 2, 'ennemi', [cr('par-deguste', 2)], { effects: [cr('par-deguste', 3)] }, ['epuisee']),
  c('plateau-laque', 'Plateau Laqué', 'normal', 'talent', 'rare', 1, 'soi', [cr('slot', 1), pose('hasard')], { cost: 0 }),
  c('kintsugi', 'Kintsugi', 'fee', 'technique', 'rare', 2, 'soi', [cr('deguster-tout'), prot(5)], { cost: 1 }),
  // ——— Légendaire ———
  c('voie-du-the', 'Voie du Thé', 'fee', 'talent', 'legendaire', 3, 'soi', [power('wag-voie', 1)], { cost: 2 }, ['innee']),
]);

export const CHOCOLATIERE_CARDS: CardDef[] = skin('chocolatiere', [
  // ——— Départ ———
  c('coup-de-spatule', 'Coup de Spatule', 'normal', 'attaque', 'depart', 1, 'ennemi', [dmg(4), st('poison', 1)], { effects: [dmg(6), st('poison', 2)] }),
  c('garde-cacao', 'Garde Cacao', 'fee', 'technique', 'depart', 1, 'soi', [prot(4), argent(2)], { effects: [prot(6), argent(3)] }),
  c('degustation-de-pralines', 'Dégustation de Pralinés', 'fee', 'technique', 'depart', 1, 'soi', [deg(2)], { cost: 0 }),
  c('boite-de-chocolats', 'Boîte de Chocolats', 'fee', 'technique', 'depart', 1, 'soi', [cr('coffret', 3)], { cost: 0 }),
  // ——— Communes ———
  c('eclat-de-cacao', 'Éclat de Cacao', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), pose('baie')], { effects: [dmg(9), pose('baie')] }),
  c('ganache', 'Ganache', 'fee', 'technique', 'commune', 1, 'soi', [prot(6), cr('si-orn', 2, undefined, [prot(3)])], { effects: [prot(9), cr('si-orn', 2, undefined, [prot(4)])] }),
  c('cerise-confite', 'Cerise Confite', 'plante', 'technique', 'commune', 1, 'soi', [heal(3), pose('fraise')], { effects: [heal(5), pose('fraise')] }),
  c('bonbon-coeur', 'Bonbon Cœur', 'fee', 'technique', 'commune', 1, 'ennemi', [st('attraction', 1), pose('coeur')], { effects: [st('attraction', 2), pose('coeur')] }),
  c('feuille-d-or', 'Feuille d’Or', 'fee', 'attaque', 'commune', 1, 'ennemi', [dmg(5), pose('etoile'), argent(2)], { effects: [dmg(8), pose('etoile'), argent(3)] }),
  c('tablette', 'Tablette', 'normal', 'attaque', 'commune', 2, 'tous', [dmg(8)], { effects: [dmg(11)] }),
  c('fondue', 'Fondue', 'feu', 'attaque', 'commune', 1, 'ennemi', [dmg(4), st('brulure', 2)], { effects: [dmg(6), st('brulure', 3)] }),
  c('mendiant', 'Mendiant', 'normal', 'technique', 'commune', 0, 'soi', [pose('hasard')], { effects: [pose('hasard'), draw(1)] }),
  c('cacao-amer', 'Cacao Amer', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(5), st('poison', 2)], { effects: [dmg(7), st('poison', 3)] }),
  c('papillote', 'Papillote', 'fee', 'technique', 'commune', 1, 'soi', [cr('coffret', 2), draw(1)], { effects: [cr('coffret', 3), draw(1)] }),
  c('brisures', 'Brisures de Chocolat', 'normal', 'attaque', 'commune', 0, 'ennemi', [dmg(3), cr('si-orn', 1, undefined, [draw(1)])], { effects: [dmg(5), cr('si-orn', 1, undefined, [draw(1)])] }),
  // ——— Peu communes ———
  c('temperage', 'Tempérage', 'feu', 'talent', 'peu-commune', 1, 'soi', [power('choc-temperage', 1)], { effects: [power('choc-temperage', 2)] }),
  c('truffes-en-cascade', 'Truffes en Cascade', 'fee', 'technique', 'peu-commune', 2, 'soi', [pose('baie', 2), prot(4)], { effects: [pose('baie', 2), prot(7)] }),
  c('chocolat-chaud', 'Chocolat Chaud', 'feu', 'technique', 'peu-commune', 1, 'soi', [heal(4), deg()], { effects: [heal(6), deg()] }),
  c('fontaine-de-chocolat', 'Fontaine de Chocolat', 'fee', 'attaque', 'peu-commune', 2, 'aleatoire', [multi(3, 4)], { effects: [multi(4, 4)] }),
  c('palet-d-or', 'Palet d’Or', 'fee', 'technique', 'peu-commune', 2, 'soi', [pose('trefle')], { cost: 1 }),
  c('coffret-garni', 'Coffret Garni', 'fee', 'technique', 'peu-commune', 1, 'soi', [pose('hasard', 2), prot(3)], { effects: [pose('hasard', 2), prot(6)] }),
  c('fil-de-caramel', 'Fil de Caramel', 'normal', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6), pose('ruban')], { effects: [dmg(9), pose('ruban')] }),
  c('praline-croquant', 'Praliné Croquant', 'normal', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5), cr('par-arome', 3)], { effects: [dmg(8), cr('par-arome', 3)] }),
  // ——— Rares ———
  c('maitre-chocolatier', 'Maître Chocolatier', 'fee', 'talent', 'rare', 2, 'soi', [power('choc-maitre', 1)], { cost: 1 }),
  c('fondant-noir', 'Fondant Noir', 'tenebres', 'attaque', 'rare', 2, 'ennemi', [dmg(14), deg()], { effects: [dmg(19), deg()] }),
  c('vitrine-doree', 'Vitrine Dorée', 'fee', 'talent', 'rare', 1, 'soi', [cr('slot', 1), arome(1)], { cost: 0 }),
  c('grand-cru', 'Grand Cru', 'fee', 'technique', 'rare', 2, 'soi', [cr('deguster-tout'), arome(1)], { cost: 1 }),
  c('pluie-de-cacao', 'Pluie de Cacao', 'plante', 'attaque', 'rare', 2, 'tous', [dmg(6), st('brulure', 2, 'tous')], { effects: [dmg(9), st('brulure', 3, 'tous')] }),
  // ——— Légendaire ———
  c('la-chocolaterie', 'La Chocolaterie', 'fee', 'talent', 'legendaire', 3, 'soi', [power('choc-chocolaterie', 1)], { cost: 2 }, ['innee']),
]);

/** Les pralinés du Coffret : cartes à 0 PA qui posent leur sucrerie, puis disparaissent. */
const PRALINES: [string, string][] = [['fraise', 'Praliné Cerise'], ['baie', 'Truffe Noire'], ['coeur', 'Cœur Praliné'], ['etoile', 'Étoile Dorée'], ['trefle', 'Palet Menthe'], ['fleur', 'Fleur de Cacao'], ['ruban', 'Ruban Caramel']];
export const PRALINE_CARDS: CardDef[] = PRALINES.map(([o, name]) => ({
  ...c(`praline-${o}`, name, 'fee', 'technique', 'commune', 0, 'soi', [cr('praline', 1, o)], { effects: [cr('praline', 1, o), draw(1)] }, ['epuisee', 'ephemere']),
  id: `choc-praline-${o}`, skin: 'chocolatiere', special: true,
}));

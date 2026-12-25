// Cartes de Brindibou (→ Efflèche → Archéduc) : la Flèche-Plume et la Visée (les Tirs), la Vision Nocturne
// (Observer : défausser le dessus de la pioche, cartes « si Observée ») et les Plumes Spectrales d'Archéduc.
// Mécaniques : core/combat/brindibou.ts.
import type { CardDef, Effect, SiCond } from '../core/model';
import { cardMaker, dmg, draw, heal, hpLoss, multi, power, prot, st } from './card-kit';

const c = cardMaker('brindibou', 'brin');

/** Tir : avec une Flèche-Plume, + la Visée, puis la cible est Clouée. */
const tir = (n: number, extra: Partial<Extract<Effect, { kind: 'degats' }>> = {}): Effect => dmg(n, { tir: true, ...extra });
const vis = (n: number): Effect => st('visee', n, 'soi');
const b = (id: string, n = 0, fx?: Effect[]): Effect => ({ kind: 'brindibou', id, n, ...(fx ? { fx } : {}) });
const obs = (n: number): Effect => b('observer', n);
const plume = (n: number): Effect => b('plume', n);
const si = (cond: SiCond, fx: Effect[]): Effect => ({ kind: 'si', cond, fx });
/** Effets bonus si la cible est Clouée. */
const cl = (fx: Effect[]): Effect => si({ cible: 'cloue' }, fx);
const withObserve = (d: CardDef, onObserve: Effect[]): CardDef => ({ ...d, onObserve });

export const BRINDIBOU_CARDS: CardDef[] = [
  // ——— Plume Spectrale (créée par Archéduc et les cartes Spectre ; jamais en récompense) ———
  { ...c('plume-spectrale', 'Plume Spectrale', 'spectre', 'attaque', 'rare', 0, 'ennemi', [dmg(3), vis(1)], { effects: [dmg(5), vis(2)] }, ['ephemere', 'epuisee']), special: true },

  // ——— Départ ———
  c('picpic', 'Picpic', 'vol', 'attaque', 'depart', 1, 'ennemi', [dmg(6)], { effects: [dmg(9)] }),
  c('plumage', 'Plumage', 'vol', 'technique', 'depart', 1, 'soi', [prot(5)], { effects: [prot(8)] }),
  c('tir-plume', 'Tir Plume', 'vol', 'attaque', 'commune', 1, 'ennemi', [tir(5)], { effects: [tir(8)] }),
  c('oeil-percant', 'Œil Perçant', 'normal', 'technique', 'commune', 0, 'soi', [vis(2)], { effects: [vis(4)] }),

  // ——— Communes ———
  c('feuillage', 'Feuillage', 'plante', 'attaque', 'commune', 1, 'ennemi', [dmg(5), vis(2)], { effects: [dmg(7), vis(3)] }),
  c('tranch-herbe', "Tranch'Herbe", 'plante', 'attaque', 'commune', 1, 'tous', [dmg(4)], { effects: [dmg(6)] }),
  c('tir-precis', 'Tir Précis', 'vol', 'attaque', 'commune', 1, 'ennemi', [tir(5), vis(1)], { effects: [tir(8), vis(1)] }),
  c('flechette', 'Fléchette', 'vol', 'attaque', 'commune', 0, 'ennemi', [tir(2)], { effects: [tir(4)] }),
  c('mise-en-joue', 'Mise en Joue', 'normal', 'technique', 'commune', 1, 'soi', [vis(5)], { effects: [vis(7)] }),
  c('regard-fixe', 'Regard Fixe', 'normal', 'technique', 'commune', 1, 'soi', [vis(8), draw(1)], { effects: [vis(11), draw(1)] }, ['epuisee']),
  c('observation', 'Observation', 'psy', 'technique', 'commune', 0, 'soi', [obs(3)], { effects: [obs(4)] }),
  c('clairvoyance', 'Clairvoyance', 'psy', 'technique', 'commune', 1, 'soi', [obs(3), vis(3)], { effects: [obs(4), vis(4)] }),
  c('vol-de-nuit', 'Vol de Nuit', 'vol', 'attaque', 'commune', 1, 'ennemi', [dmg(6), b('si-observe', 0, [dmg(4)])], { effects: [dmg(8), b('si-observe', 0, [dmg(5)])] }),
  c('coup-de-serre', 'Coup de Serre', 'vol', 'attaque', 'commune', 1, 'ennemi', [dmg(7), cl([draw(1)])], { effects: [dmg(10), cl([draw(1)])] }),
  c('rappel', 'Rappel', 'normal', 'technique', 'commune', 0, 'soi', [b('arracher'), draw(1)], { effects: [b('arracher'), draw(1), vis(3)] }),
  c('arrache-plume', 'Arrache-Plume', 'vol', 'attaque', 'commune', 1, 'ennemi', [dmg(5), b('arracher', 1, [dmg(5)])], { effects: [dmg(7), b('arracher', 1, [dmg(7)])] }),
  c('plume-fantome', 'Plume Fantôme', 'spectre', 'technique', 'commune', 1, 'soi', [plume(2)], { effects: [plume(3)] }),
  c('vol-spectral', 'Vol Spectral', 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(5), plume(1)], { effects: [dmg(7), plume(1)] }),
  c('duvet', 'Duvet', 'normal', 'technique', 'commune', 1, 'soi', [prot(6), vis(2)], { effects: [prot(9), vis(3)] }),
  c('feuilles-abri', 'Feuilles Abri', 'plante', 'technique', 'commune', 1, 'soi', [prot(7), obs(1)], { effects: [prot(10), obs(2)] }),
  c('picore', 'Picore', 'vol', 'attaque', 'commune', 1, 'ennemi', [multi(4, 2)], { effects: [multi(5, 2)] }),
  c('triple-feuille', 'Triple Feuille', 'plante', 'attaque', 'commune', 1, 'ennemi', [multi(3, 3)], { effects: [multi(4, 3)] }),
  c('bec-rapace', 'Bec Rapace', 'vol', 'attaque', 'commune', 2, 'ennemi', [dmg(11, { contre: 'cloue' })], { effects: [dmg(15, { contre: 'cloue' })] }),
  c('esquive', 'Esquive Ailée', 'vol', 'technique', 'commune', 1, 'soi', [prot(5), plume(1)], { effects: [prot(8), plume(1)] }),
  c('hululement', 'Hululement', 'normal', 'technique', 'commune', 1, 'tous', [st('peur', 1, 'tous'), obs(2)], { effects: [st('peur', 2, 'tous'), obs(2)] }),
  c('pluie-de-graines', 'Pluie de Graines', 'plante', 'attaque', 'commune', 1, 'aleatoire', [multi(2, 3)], { effects: [multi(3, 3)] }),
  c('visee-nocturne', 'Visée Nocturne', 'tenebres', 'technique', 'commune', 1, 'soi', [vis(2), b('si-observe', 0, [vis(2)])], { effects: [vis(3), b('si-observe', 0, [vis(3)])] }),
  c('bouclier-plume', 'Bouclier Plume', 'vol', 'technique', 'commune', 2, 'soi', [prot(6), b('protection-visee', 0.5)], { effects: [prot(9), b('protection-visee', 0.5)] }),
  c('chasse-de-nuit', 'Chasse de Nuit', 'tenebres', 'attaque', 'commune', 1, 'ennemi', [dmg(5), b('par-observee', 3)], { effects: [dmg(7), b('par-observee', 4)] }),
  c('envol', 'Envol', 'vol', 'technique', 'commune', 1, 'soi', [b('observer', 2, [draw(2)])], { effects: [b('observer', 3, [draw(2)])] }),
  c('rafale-de-plumes', 'Rafale de Plumes', 'vol', 'attaque', 'commune', 1, 'tous', [multi(3, 2)], { effects: [multi(4, 2)] }),
  c('brindille', 'Brindille', 'plante', 'attaque', 'commune', 0, 'ennemi', [dmg(2), vis(2)], { effects: [dmg(3), vis(3)] }),
  c('plumes-douces', 'Plumes Douces', 'fee', 'technique', 'commune', 1, 'tous', [st('attaque', -1, 'tous'), vis(2)], { effects: [st('attaque', -2, 'tous'), vis(2)] }),
  c('contre-vent', 'Contre-Vent', 'vol', 'technique', 'commune', 1, 'soi', [prot(5), obs(2)], { effects: [prot(8), obs(2)] }),
  c('tir-courbe', 'Tir Courbe', 'vol', 'attaque', 'commune', 1, 'ennemi', [cl([draw(2)]), tir(4)], { effects: [cl([draw(2)]), tir(6)] }),
  c('tir-feuille', 'Tir Feuille', 'plante', 'attaque', 'commune', 1, 'ennemi', [tir(5), prot(3)], { effects: [tir(7), prot(5)] }),
  c('plongeon', 'Plongeon', 'vol', 'attaque', 'commune', 1, 'ennemi', [dmg(7), obs(1)], { effects: [dmg(10), obs(1)] }),
  c('aile-d-ombre', "Aile d'Ombre", 'spectre', 'attaque', 'commune', 1, 'ennemi', [dmg(6), st('peur', 1)], { effects: [dmg(9), st('peur', 1)] }),
  c('coup-d-aile', "Coup d'Aile", 'vol', 'attaque', 'commune', 1, 'tous', [dmg(5)], { effects: [dmg(7)] }),
  withObserve(c('plume-cachee', 'Plume Cachée', 'vol', 'attaque', 'commune', 1, 'ennemi', [dmg(7)], { effects: [dmg(10)] }), [plume(1)]),
  withObserve(c('feuille-cachee', 'Feuille Cachée', 'plante', 'technique', 'commune', 1, 'soi', [prot(6)], { effects: [prot(9)] }), [vis(5)]),

  // ——— Peu communes ———
  c('tir-percant', 'Tir Perçant', 'vol', 'attaque', 'peu-commune', 2, 'ennemi', [tir(10), st('defense', -1)], { effects: [tir(14), st('defense', -1)] }),
  c('salve', 'Salve', 'vol', 'attaque', 'peu-commune', 2, 'ennemi', [tir(7), b('si-fleche', 0, [tir(7)])], { effects: [tir(9), b('si-fleche', 0, [tir(9)])] }),
  c('clouage', 'Clouage', 'vol', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6, { hitsSiStatut: { status: 'cloue', hits: 2 } })], { effects: [dmg(8, { hitsSiStatut: { status: 'cloue', hits: 2 } })] }),
  c('feuille-tranchante', 'Feuille Tranchante', 'plante', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(8), cl([vis(3)])], { effects: [dmg(11), cl([vis(4)])] }),
  c('vue-percante', 'Vue Perçante', 'normal', 'talent', 'peu-commune', 1, 'soi', [power('brin-concentration', 2)], { effects: [power('brin-concentration', 3)] }),
  c('vision-nocturne', 'Vision Nocturne', 'tenebres', 'talent', 'peu-commune', 1, 'soi', [power('brin-vision-nocturne', 2)], { effects: [power('brin-vision-nocturne', 3)] }),
  c('vol-plane', 'Vol Plané', 'vol', 'talent', 'peu-commune', 1, 'soi', [power('brin-vol-plane', 1)], { cost: 0 }),
  c('retour-de-fleche', 'Retour de Flèche', 'vol', 'talent', 'peu-commune', 1, 'soi', [power('brin-retour', 1)], { effects: [power('brin-retour', 2)] }),
  c('carquois', 'Carquois', 'normal', 'technique', 'peu-commune', 1, 'soi', [b('fleche', 1)], { cost: 0 }, ['epuisee']),
  c('longue-portee', 'Tir Longue Portée', 'vol', 'attaque', 'peu-commune', 3, 'ennemi', [b('visee-mult', 2), tir(6)], { cost: 2 }),
  { ...c('patience', 'Patience', 'normal', 'technique', 'peu-commune', 0, 'soi', [vis(10), b('sans-attaque')], { effects: [vis(12), b('sans-attaque')] }, ['epuisee']), requires: { premiere: true } },
  c('arc-tendu', 'Arc Tendu', 'normal', 'technique', 'peu-commune', 1, 'soi', [b('visee-mult', 2)], { cost: 0 }, ['epuisee']),
  c('plumes-coupantes', 'Plumes Coupantes', 'vol', 'attaque', 'peu-commune', 1, 'aleatoire', [multi(2, 4)], { effects: [multi(3, 4)] }),
  c('nuee-de-plumes', 'Nuée de Plumes', 'spectre', 'technique', 'peu-commune', 2, 'soi', [plume(4)], { cost: 1 }),
  c('vol-silencieux', 'Vol Silencieux', 'tenebres', 'technique', 'peu-commune', 1, 'soi', [prot(6), plume(1), b('si-observe', 0, [plume(1)])], { effects: [prot(9), plume(1), b('si-observe', 0, [plume(1)])] }),
  c('feinte-ailee', 'Feinte Ailée', 'vol', 'attaque', 'peu-commune', 0, 'ennemi', [dmg(3), draw(1)], { effects: [dmg(5), draw(1)] }),
  c('serres-d-ombre', "Serres d'Ombre", 'spectre', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(9), st('peur', 1), plume(1)], { effects: [dmg(12), st('peur', 1), plume(1)] }),
  c('oeil-de-nuit', 'Œil de Nuit', 'tenebres', 'technique', 'peu-commune', 0, 'soi', [obs(2), vis(2)], { effects: [obs(3), vis(3)] }),
  c('bourrasque', 'Bourrasque', 'vol', 'attaque', 'peu-commune', 2, 'tous', [dmg(8), obs(1)], { effects: [dmg(11), obs(1)] }),
  c('rapace-plongeant', 'Rapace Plongeant', 'vol', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(15), hpLoss(3)], { effects: [dmg(20), hpLoss(3)] }),
  c('voile-d-ombre', "Voile d'Ombre", 'spectre', 'technique', 'peu-commune', 2, 'soi', [prot(12), plume(1)], { effects: [prot(16), plume(1)] }),
  c('feuilles-soignantes', 'Feuilles Soignantes', 'plante', 'technique', 'peu-commune', 1, 'soi', [heal(4), prot(4)], { effects: [heal(6), prot(6)] }, ['epuisee']),
  c('plume-boomerang', 'Plume Boomerang', 'vol', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(6), b('arracher', 1)], { effects: [dmg(9), b('arracher', 1)] }),
  c('ombre-chasseuse', 'Ombre Chasseuse', 'spectre', 'attaque', 'peu-commune', 1, 'ennemi', [dmg(5, { hitsSiStatut: { status: 'cloue', hits: 3 } })], { effects: [dmg(6, { hitsSiStatut: { status: 'cloue', hits: 3 } })] }),
  c('vigilance', 'Vigilance', 'normal', 'technique', 'peu-commune', 1, 'soi', [prot(8), b('si-fleche', 0, [vis(3)])], { effects: [prot(11), b('si-fleche', 0, [vis(4)])] }),
  c('envol-spectral', 'Envol Spectral', 'spectre', 'technique', 'peu-commune', 0, 'soi', [plume(1), draw(1)], { effects: [plume(2), draw(1)] }, ['epuisee']),
  c('sentinelle', 'Sentinelle', 'normal', 'technique', 'peu-commune', 2, 'soi', [prot(10), vis(4)], { effects: [prot(14), vis(5)] }),
  c('tempete-de-plumes', 'Tempête de Plumes', 'vol', 'attaque', 'peu-commune', 2, 'aleatoire', [multi(3, 5)], { effects: [multi(4, 5)] }),
  c('cri-spectral', 'Cri Spectral', 'spectre', 'technique', 'peu-commune', 1, 'tous', [st('peur', 1, 'tous'), plume(2)], { effects: [st('peur', 1, 'tous'), plume(3)] }),
  c('perchoir', 'Perchoir', 'normal', 'technique', 'peu-commune', 1, 'soi', [heal(3), vis(4)], { effects: [heal(5), vis(5)] }, ['epuisee']),
  withObserve(c('embuscade', 'Embuscade', 'tenebres', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(12)], { effects: [dmg(16)] }), [draw(1), vis(3)]),
  withObserve(c('ombre-furtive', 'Ombre Furtive', 'tenebres', 'technique', 'peu-commune', 0, 'soi', [draw(1)], { effects: [draw(1), vis(2)] }), [draw(2)]),

  // ——— Rares ———
  c('tisse-ombre', 'Tisse Ombre', 'spectre', 'attaque', 'rare', 1, 'ennemi', [tir(7), plume(2)], { effects: [tir(10), plume(2)] }),
  c('ombre-tisseuse', 'Ombre Tisseuse', 'spectre', 'talent', 'rare', 2, 'soi', [power('brin-tisse-ombre', 1)], { cost: 1 }),
  c('plumage-spectral', 'Plumage Spectral', 'spectre', 'talent', 'rare', 2, 'soi', [power('brin-plumage', 1)], { cost: 1 }),
  c('plumes-aiguisees', 'Plumes Aiguisées', 'spectre', 'talent', 'rare', 1, 'soi', [power('brin-plumes-aiguisees', 1), plume(2)], { cost: 0 }),
  c('fleche-fatale', 'Flèche Fatale', 'vol', 'attaque', 'rare', 2, 'ennemi', [tir(8), b('execution-cloue', 12)], { effects: [tir(10), b('execution-cloue', 16)] }),
  c('tir-de-l-aube', "Tir de l'Aube", 'plante', 'attaque', 'rare', 3, 'ennemi', [tir(16)], { effects: [tir(22)] }),
  c('pluie-de-fleches', 'Pluie de Flèches', 'vol', 'attaque', 'rare', 2, 'tous', [dmg(6, { contre: 'cloue' })], { effects: [dmg(9, { contre: 'cloue' })] }),
  c('oeil-du-rapace', 'Œil du Rapace', 'normal', 'technique', 'rare', 3, 'soi', [b('visee-mult', 3)], { cost: 2 }, ['epuisee']),
  c('grand-envol', 'Grand Envol', 'vol', 'technique', 'rare', 1, 'soi', [b('observer', 6, [draw(2)])], { effects: [b('observer', 8, [draw(2)])] }, ['epuisee']),
  c('ombre-percante', 'Ombre Perçante', 'spectre', 'attaque', 'rare', 2, 'ennemi', [tir(10), plume(3)], { effects: [tir(14), plume(3)] }),
  c('retour-des-fleches', 'Retour des Flèches', 'normal', 'technique', 'rare', 1, 'soi', [b('arracher', 0, [vis(4), draw(1)])], { cost: 0 }),
  c('chasse-royale', 'Chasse Royale', 'tenebres', 'attaque', 'rare', 2, 'ennemi', [dmg(10), b('par-observee', 4)], { effects: [dmg(14), b('par-observee', 5)] }),
  // ——— Carte signature full art (bénédiction de Célébi) ———
  { ...c('fleche-lunaire', 'Flèche Lunaire', 'vol', 'attaque', 'rare', 2, 'ennemi', [tir(12), vis(3), plume(3)], { effects: [tir(16), vis(4), plume(3)], cost: 1 }), fullArt: true, special: true },
];

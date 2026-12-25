// Talents des Pokémon sauvages : au premier tour, chacun joue sa « carte Talent » (Pico Défense pour Grindur,
// Intimidation pour Arbok…), qui reste active tout le combat. Copiée par Quelorior, elle devient une carte Talent.
import type { EnemyDef, EnemyMove, PowerId } from '../core/model';

export type EnemyTalentId = 'pico-defense' | 'peau-dure' | 'intimidation' | 'statik' | 'point-poison' | 'corps-ardent' | 'fermete' | 'regeneration' | 'coque-armure' | 'cran' | 'medic-nature' | 'distorsion-spatiale';

export const ENEMY_TALENTS: Record<EnemyTalentId, { name: string; type: EnemyMove['pokeType']; text: string; copy: { power: PowerId; amount: number } }> = {
  'pico-defense': { name: 'Pico Défense', type: 'acier', text: 'Chaque coup que tu lui portes te renvoie 3 dégâts.', copy: { power: 'peau-dure', amount: 2 } },
  'peau-dure': { name: 'Peau Dure', type: 'dragon', text: 'Chaque coup que tu lui portes te renvoie 2 dégâts.', copy: { power: 'peau-dure', amount: 2 } },
  intimidation: { name: 'Intimidation', type: 'tenebres', text: 'En s’activant, baisse ton Attaque de 1 ; puis −1 encore à chacun de ses tours sur 3.', copy: { power: 'intimidation', amount: 1 } },
  statik: { name: 'Statik', type: 'electrik', text: 'Chaque coup que tu lui portes a 30 % de chances de te donner 1 Paralysie.', copy: { power: 'electrisation', amount: 1 } },
  'point-poison': { name: 'Point Poison', type: 'poison', text: 'Chaque coup que tu lui portes a 30 % de chances de t’infliger 2 Poison.', copy: { power: 'pics-toxik', amount: 1 } },
  'corps-ardent': { name: 'Corps Ardent', type: 'feu', text: 'Chaque coup que tu lui portes a 30 % de chances de t’infliger 2 Brûlure.', copy: { power: 'braises', amount: 1 } },
  fermete: { name: 'Fermeté', type: 'roche', text: 'Survit une fois à un coup fatal avec 1 PV.', copy: { power: 'fermete', amount: 1 } },
  regeneration: { name: 'Régé-Force', type: 'psy', text: 'Récupère 5 % de ses PV max (au moins 4) à chacun de ses tours.', copy: { power: 'aqua-anneau', amount: 3 } },
  'coque-armure': { name: 'Coque Armure', type: 'eau', text: 'Gagne 6 % de ses PV max en Protection (au moins 5) à chacun de ses tours.', copy: { power: 'voile-aurore', amount: 4 } },
  cran: { name: 'Cran', type: 'combat', text: 'La première fois qu’il subit un statut négatif, il gagne Attaque +2.', copy: { power: 'aiguisage', amount: 1 } },
  'distorsion-spatiale': { name: 'Distorsion Spatiale', type: 'dragon', text: 'La première carte que tu joues à chaque tour coûte 1 PA de plus.', copy: { power: 'aiguisage', amount: 1 } },
  'medic-nature': { name: 'Médic Nature', type: 'normal', text: 'À chacun de ses tours, se débarrasse d’un statut négatif.', copy: { power: 'medic-nature', amount: 1 } },
};

/** Talent de chaque Pokémon sauvage concerné. */
export const ENEMY_TALENT_OF: Record<string, EnemyTalentId> = {
  grindur: 'pico-defense', qwilfish: 'pico-defense',
  'qwilfish-hisui': 'pico-defense', 'voltorbe-hisui': 'statik', ampibidou: 'statik', gribouraigne: 'point-poison', cradopaud: 'point-poison', charbambin: 'corps-ardent', 'colimucus-hisui': 'coque-armure', leveinard: 'medic-nature',
  carmache: 'peau-dure',
  abo: 'intimidation', arbok: 'intimidation', mascaiman: 'intimidation', granbull: 'intimidation', mastouffe: 'intimidation', khelocrok: 'intimidation',
  pikachu: 'statik', electrode: 'statik', zeblitz: 'statik', elekable: 'statik',
  rozbouton: 'point-poison', venipatte: 'point-poison', nidoking: 'point-poison', nidoqueen: 'point-poison',
  magmar: 'corps-ardent', galopa: 'corps-ardent', flambusard: 'corps-ardent',
  racaillou: 'fermete', gravalanch: 'fermete', grolem: 'fermete', onix: 'fermete', steelix: 'fermete', dinoclier: 'fermete', donphan: 'fermete', magneti: 'fermete', galekid: 'fermete',
  ramoloss: 'regeneration', corayon: 'regeneration',
  kabuto: 'coque-armure', kokiyas: 'coque-armure', crustabri: 'coque-armure', krabby: 'coque-armure', ecrapince: 'coque-armure', coquiperl: 'coque-armure', lokhlass: 'coque-armure', osselait: 'coque-armure', ossatueur: 'coque-armure',
  machoc: 'cran', machopeur: 'cran', makuhita: 'cran', ursaring: 'cran',
  staross: 'medic-nature', altaria: 'medic-nature', tylton: 'medic-nature',
  // Dominants : leur talent d'origine quand il colle aux mécaniques du jeu
  rattatac: 'cran', mackogneur: 'cran', mouscoto: 'cran',
  migalos: 'point-poison', chapignon: 'point-poison', zeroid: 'point-poison',
  flagadoss: 'regeneration',
  chartor: 'corps-ardent', maganon: 'corps-ardent',
  galegon: 'fermete', tarinorme: 'fermete', rhinoferos: 'fermete',
  bastiodon: 'coque-armure', lamantine: 'coque-armure',
  mygavolt: 'statik', lamperoie: 'statik',
  sharpedo: 'peau-dure',
  drattak: 'intimidation',
  // Boss Rush : talent unique de Palkia
  'palkia-rush': 'distorsion-spatiale',
};

/** La « carte Talent » qu'un Pokémon joue au premier tour. */
export const talentMove = (t: EnemyTalentId): EnemyMove => ({ id: `talent-${t}`, name: ENEMY_TALENTS[t].name, weight: 0, intent: 'boost', pokeType: ENEMY_TALENTS[t].type, talent: t });

/** Ajoute la carte Talent aux Pokémon concernés (sans toucher à ceux qui ont déjà une ouverture). */
export function withOpener(e: EnemyDef): EnemyDef {
  const t = ENEMY_TALENT_OF[e.id];
  if (!t || e.opener || e.pattern) return e;
  const mv = talentMove(t);
  return { ...e, moves: [...e.moves, mv], opener: mv.id };
}

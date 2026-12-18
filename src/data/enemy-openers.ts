// Capacités d'ouverture des Pokémon sauvages : au premier tour, chacun utilise sa capacité fétiche
// (Picots pour Grindur, Intimidation pour Arbok…), puis il se bat normalement.
import type { EnemyDef, EnemyMove } from '../core/model';

const m = (id: string, name: string, intent: EnemyMove['intent'], extra: Partial<EnemyMove>): EnemyMove => ({ id: `ouv-${id}`, name, weight: 0, intent, ...extra });

const PICOTS = m('picots', 'Picots', 'boost', { pokeType: 'acier', selfStatus: { status: 'epine', stacks: 3 } });
const PEAU_DURE = m('peau-dure', 'Peau Dure', 'boost', { pokeType: 'dragon', selfStatus: { status: 'epine', stacks: 2 }, block: 6 });
const INTIMIDATION = m('intimidation', 'Intimidation', 'handicap', { playerStatus: { status: 'attaque', stacks: -1 } });
const CAGE_ECLAIR = m('cage-eclair', 'Cage-Éclair', 'handicap', { pokeType: 'electrik', playerStatus: { status: 'paralysie', stacks: 1 } });
const TOXIK = m('toxik', 'Toxik', 'handicap', { pokeType: 'poison', playerStatus: { status: 'poison', stacks: 3 } });
const FEU_FOLLET = m('feu-follet', 'Feu Follet', 'handicap', { pokeType: 'feu', playerStatus: { status: 'brulure', stacks: 3 } });
const FERMETE = m('fermete', 'Fermeté', 'defense', { pokeType: 'roche', block: 12, selfStatus: { status: 'defense', stacks: 1 } });
const AMNESIE = m('amnesie', 'Amnésie', 'boost', { pokeType: 'psy', selfStatus: { status: 'defense', stacks: 2 } });
const REPLI = m('repli', 'Repli', 'defense', { pokeType: 'eau', block: 10, selfStatus: { status: 'defense', stacks: 1 } });
const GONFLETTE = m('gonflette', 'Gonflette', 'boost', { pokeType: 'combat', selfStatus: { status: 'attaque', stacks: 2 } });
const RUGISSEMENT = m('rugissement', 'Rugissement', 'handicap', { playerStatus: { status: 'attaque', stacks: -1 } });
const DANSE_DRACO = m('danse-draco', 'Danse Draco', 'boost', { pokeType: 'dragon', selfStatus: { status: 'attaque', stacks: 1 }, block: 6 });
const REFLET = m('reflet', 'Reflet Magik', 'defense', { pokeType: 'psy', block: 12 });

/** Capacité d'ouverture de chaque Pokémon sauvage concerné. */
export const ENEMY_OPENERS: Record<string, EnemyMove> = {
  grindur: PICOTS, qwilfish: PICOTS,
  carmache: PEAU_DURE,
  abo: INTIMIDATION, arbok: INTIMIDATION, mascaiman: INTIMIDATION, granbull: INTIMIDATION, mastouffe: INTIMIDATION, khelocrok: INTIMIDATION,
  pikachu: CAGE_ECLAIR, electrode: CAGE_ECLAIR, zeblitz: CAGE_ECLAIR, elekable: CAGE_ECLAIR,
  rozbouton: TOXIK, venipatte: TOXIK, nidoking: TOXIK, nidoqueen: TOXIK,
  magmar: FEU_FOLLET, galopa: FEU_FOLLET, flambusard: FEU_FOLLET,
  racaillou: FERMETE, gravalanch: FERMETE, grolem: FERMETE, onix: FERMETE, steelix: FERMETE, dinoclier: FERMETE, donphan: FERMETE, magneti: FERMETE, galekid: FERMETE,
  ramoloss: AMNESIE, corayon: AMNESIE,
  kabuto: REPLI, kokiyas: REPLI, crustabri: REPLI, krabby: REPLI, ecrapince: REPLI, coquiperl: REPLI, lokhlass: REPLI, osselait: REPLI, ossatueur: REPLI,
  machoc: GONFLETTE, machopeur: GONFLETTE, makuhita: GONFLETTE, ursaring: GONFLETTE,
  staross: REFLET, altaria: DANSE_DRACO, tylton: RUGISSEMENT,
};

/** Ajoute la capacité d'ouverture aux Pokémon concernés (sans toucher à ceux qui ont déjà la leur). */
export function withOpener(e: EnemyDef): EnemyDef {
  const o = ENEMY_OPENERS[e.id];
  if (!o || e.opener || e.pattern) return e;
  return { ...e, moves: [...e.moves, { ...o }], opener: o.id };
}

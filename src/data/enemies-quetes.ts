// Adversaires des quêtes et de la Team Rocket (combats d'événement : PV et dégâts ajustés à l'acte par le duel).
import type { EnemyDef } from '../core/model';

export const QUEST_ENEMIES: EnemyDef[] = [
  // ── Quête d'Absol (acte 2) : Deoxys tombé du ciel, et Absol sous son emprise ──
  {
    id: 'deoxys-quete', name: 'Deoxys', dex: 386, types: ['psy'], hp: [62, 66],
    moves: [
      { id: 'psyko-dx', name: 'Psyko', weight: 25, intent: 'attaque', pokeType: 'psy', damage: 12 },
      { id: 'vitesse-extreme-dx', name: 'Vitesse Extrême', weight: 20, intent: 'attaque', pokeType: 'normal', damage: 6, hits: 2 },
      { id: 'forme-defense-dx', name: 'Forme Défense', weight: 20, intent: 'defense', block: 16, selfStatus: { status: 'defense', stacks: 1 } },
      { id: 'forme-attaque-dx', name: 'Forme Attaque', weight: 15, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 } },
      // Capacité signature : une énorme décharge psychique qui l'épuise (Attaque −2)
      { id: 'psycho-boost-dx', name: 'Psycho Boost', weight: 20, intent: 'attaque', pokeType: 'psy', damage: 22, selfStatus: { status: 'attaque', stacks: -2 }, signature: true },
    ],
  },
  {
    id: 'absol-quete', name: 'Absol', dex: 359, types: ['tenebres'], hp: [40, 44],
    moves: [
      { id: 'tranche-nuit-ab', name: 'Tranche-Nuit', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 11 },
      { id: 'coupe-psycho-ab', name: 'Coupe Psycho', weight: 25, intent: 'attaque', pokeType: 'psy', damage: 8, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'danse-lames-ab', name: 'Danse-Lames', weight: 20, intent: 'boost', selfStatus: { status: 'attaque', stacks: 2 } },
      { id: 'mauvais-presage-ab', name: 'Mauvais Présage', weight: 20, intent: 'handicap', playerStatus: { status: 'peur', stacks: 2 } },
    ],
  },
  // ── Team Rocket : les Pokémon de Jessie ──
  {
    id: 'rocket-arbok', name: 'Arbok (de Jessie)', dex: 24, types: ['poison'], hp: [38, 42],
    moves: [
      { id: 'crochet-venin-rk', name: 'Crochet Venin', weight: 35, intent: 'attaque', pokeType: 'poison', damage: 9, playerStatus: { status: 'poison', stacks: 3 } },
      { id: 'ligotage-rk', name: 'Ligotage', weight: 30, intent: 'attaque', pokeType: 'normal', damage: 5, playerStatus: { status: 'ligote', stacks: 1 } },
      { id: 'grimace-rk', name: 'Grimace', weight: 35, intent: 'handicap', playerStatus: { status: 'paralysie', stacks: 2 } },
    ],
  },
  {
    id: 'rocket-seviper', name: 'Séviper (de Jessie)', dex: 336, types: ['poison'], hp: [38, 42],
    moves: [
      { id: 'queue-poison-rk', name: 'Queue-Poison', weight: 35, intent: 'attaque', pokeType: 'poison', damage: 10, playerStatus: { status: 'poison', stacks: 2 } },
      { id: 'machouille-rk', name: 'Mâchouille', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 11 },
      { id: 'grincement-rk', name: 'Grincement', weight: 30, intent: 'handicap', playerStatus: { status: 'defense', stacks: -2 } },
    ],
  },
  {
    id: 'rocket-qulbutoke', name: 'Qulbutoké (de Jessie)', dex: 202, types: ['psy'], hp: [48, 52],
    moves: [
      { id: 'riposte-rk', name: 'Riposte', weight: 35, intent: 'defense', block: 14, selfStatus: { status: 'epine', stacks: 3 } },
      { id: 'voile-miroir-rk', name: 'Voile Miroir', weight: 30, intent: 'defense', block: 18 },
      { id: 'encore-rk', name: 'Encore', weight: 35, intent: 'handicap', playerStatus: { status: 'confusion', stacks: 2 } },
    ],
  },
  // ── Team Rocket : les Pokémon de James ──
  {
    id: 'rocket-smogogo', name: 'Smogogo (de James)', dex: 110, types: ['poison'], hp: [40, 44],
    moves: [
      { id: 'detritus-rk', name: 'Détritus', weight: 35, intent: 'attaque', pokeType: 'poison', damage: 10, playerStatus: { status: 'poison', stacks: 2 } },
      { id: 'puredpois-rk', name: 'Purédpois', weight: 30, intent: 'attaque', pokeType: 'poison', damage: 7, playerStatus: { status: 'poison', stacks: 3 } },
      { id: 'brouillard-rk', name: 'Brouillard', weight: 35, intent: 'defense', block: 12, ally: true },
    ],
  },
  {
    id: 'rocket-empiflor', name: 'Empiflor (de James)', dex: 71, types: ['plante', 'poison'], hp: [40, 44],
    moves: [
      { id: 'tranch-herbe-rk', name: 'Tranch’Herbe', weight: 30, intent: 'attaque', pokeType: 'plante', damage: 5, hits: 2 },
      { id: 'poudre-toxik-rk', name: 'Poudre Toxik', weight: 30, intent: 'handicap', playerStatus: { status: 'poison', stacks: 4 } },
      // Empiflor avale James… et le recrache (il mord fort)
      { id: 'engloutir-rk', name: 'Engloutir', weight: 40, intent: 'attaque', pokeType: 'plante', damage: 12, drain: true },
    ],
  },
  {
    id: 'rocket-vortente', name: 'Vortente (de James)', dex: 455, types: ['plante'], hp: [40, 44],
    moves: [
      { id: 'fouet-lianes-rk', name: 'Fouet Lianes', weight: 30, intent: 'attaque', pokeType: 'plante', damage: 5, hits: 2 },
      { id: 'machouille-vt', name: 'Mâchouille', weight: 35, intent: 'attaque', pokeType: 'tenebres', damage: 11 },
      { id: 'vampigraine-rk', name: 'Vampigraine', weight: 35, intent: 'handicap', playerStatus: { status: 'vampigraine', stacks: 3 } },
    ],
  },
];

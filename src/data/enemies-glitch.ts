// Monde Glitché (acte 2) : son gardien est un Mewtwo corrompu par les données de MissingNo.
import type { EnemyDef } from '../core/model';

export const GLITCH_ENEMIES: EnemyDef[] = [
  {
    id: 'mewtwo-corrompu', name: 'M̷e̶w̴t̷w̸o̵ Corrompu', dex: 150, types: ['psy'], hp: [175, 175], look: 'corrompu',
    gimmick: { id: 'corrompu', name: 'Données corrompues', text: 'Toutes ses attaques sont glitchées : type, puissance et effets tirés au hasard. À chaque tour, il change de type et glitche une carte de ta main (jusqu’à ce qu’elle la quitte).' },
    moves: [
      { id: 'psyko-corrompu', art: 'psyko-corrompu', name: 'P̴s̷y̶k̸o̵', weight: 25, intent: 'attaque', pokeType: 'psy', damage: 13, playerStatus: { status: 'confusion', stacks: 2 } },
      { id: 'aurasphere-corrompue', art: 'aurasphere-corrompue', name: 'Au̷r̶asphère', weight: 20, intent: 'attaque', pokeType: 'combat', damage: 15 },
      { id: 'ball-ombre-corrompue', art: 'ball-ombre-corrompue', name: 'B̸a̴l̵l̷’Ombre', weight: 20, intent: 'attaque', pokeType: 'spectre', damage: 6, hits: 2, playerStatus: { status: 'defense', stacks: -1 } },
      { id: 'barriere-corrompue', art: 'barriere-corrompue', name: 'Ba̵rr̶iè̸re', weight: 15, intent: 'defense', block: 20, selfStatus: { status: 'defense', stacks: 2 } },
      { id: 'erreur-fatale', name: 'E̴r̷r̸e̶u̵r̷ F̸a̴t̷a̶l̵e̸', weight: 20, intent: 'attaque', pokeType: 'psy', damage: 5, hits: 4, signature: true },
    ],
  },
];

// Cartes des quêtes en deux temps (full art), de la Team Rocket, et la poupée maudite de Branette.
import type { CardDef } from '../core/model';
import { dmg, heal, hpLoss, multi, st } from './card-kit';

/** Rancune de Branette : malédiction jouable. Après 5 utilisations (sur toute la run), elle devient Revanche Maudite. */
export const RANCUNE_USES = 5;
export const RANCUNE_IDS = ['mal-rancune', ...Array.from({ length: RANCUNE_USES - 1 }, (_, i) => `mal-rancune-${i + 1}`)];
export const REVANCHE_ID = 'revanche-maudite';

/** La carte suivante après une utilisation de la Rancune (ou Revanche Maudite à la 5e). */
export function nextRancune(defId: string): string | null {
  const m = /(mal-rancune(?:-(\d))?)$/.exec(defId);
  if (!m) return null;
  const n = (m[2] ? parseInt(m[2], 10) : 0) + 1;
  return defId.slice(0, m.index) + (n >= RANCUNE_USES ? REVANCHE_ID : `mal-rancune-${n}`);
}

export const QUEST_CARDS: CardDef[] = [
  // Shaymin (Forme Céleste) : Fulmigraine
  {
    id: 'n-fulmigraine', name: 'Fulmigraine', character: 'normal', pokeType: 'plante', category: 'attaque', rarity: 'rare',
    cost: 2, target: 'tous', effects: [dmg(14), heal(6)], upgrade: { effects: [dmg(18), heal(8)] }, keywords: ['epuisee'], fullArt: true, special: true,
  },
  // Léviator : Colère du Léviator
  {
    id: 'n-colere-leviator', name: 'Colère du Léviator', character: 'normal', pokeType: 'eau', category: 'attaque', rarity: 'rare',
    cost: 2, target: 'ennemi', effects: [multi(8, 3), st('attaque', 1, 'soi')], upgrade: { effects: [multi(10, 3), st('attaque', 2, 'soi')] }, keywords: ['epuisee'], fullArt: true, special: true,
  },
  // Deoxys : Psycho Boost (énorme, mais il t'épuise)
  {
    id: 'n-psycho-boost', name: 'Psycho Boost', character: 'normal', pokeType: 'psy', category: 'attaque', rarity: 'rare',
    cost: 1, target: 'ennemi', effects: [dmg(28), st('attaque', -2, 'soi')], upgrade: { effects: [dmg(36), st('attaque', -2, 'soi')] }, fullArt: true, special: true,
  },
  // Team Rocket : Double Ennuis (Jessie et James)
  {
    id: 'n-double-ennuis', name: 'Double Ennuis', character: 'normal', pokeType: 'tenebres', category: 'attaque', rarity: 'rare',
    cost: 1, target: 'tous', effects: [multi(5, 2), st('poison', 2, 'tous')], upgrade: { effects: [multi(7, 2), st('poison', 3, 'tous')] }, fullArt: true, special: true,
  },
  // Branette : la malédiction qui se joue (et fait mal), 5 étapes
  ...RANCUNE_IDS.map((id, i): CardDef => ({
    id, name: `Rancune de Branette (${i}/${RANCUNE_USES})`, artName: 'Rancune de Branette', character: 'normal', pokeType: 'spectre', category: 'technique', rarity: 'depart',
    cost: 1, target: 'ennemi', effects: [hpLoss(7), dmg(4)], upgrade: { effects: [hpLoss(5), dmg(7)] }, special: true,
  })),
  // … qui devient une carte terrible
  {
    id: REVANCHE_ID, name: 'Revanche Maudite', character: 'normal', pokeType: 'spectre', category: 'attaque', rarity: 'rare',
    cost: 1, target: 'tous', effects: [dmg(20), st('peur', 2, 'tous')], upgrade: { effects: [dmg(26), st('peur', 2, 'tous')] }, keywords: ['epuisee'], special: true,
  },
];

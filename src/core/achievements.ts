// Succès : des défis à accomplir au fil des parties, dont certains très difficiles.
import type { CharacterId } from './model';
import type { Run } from './run';
import { cardDef } from '../data/cards';
import { beatenBosses, writeSave, type SaveData } from './save';

/** Ce que l'on sait du dernier combat terminé. */
export interface FightSummary {
  won: boolean;
  boss: boolean;
  turns: number;
  hpLost: number;
  hpLeft: number;
  peakAura: number;
  maxHit: number;
  peakBlock: number;
  peakPoison: number;
  peakBurn: number;
  maxCardsTurn: number;
  enemies: string[];
}

export interface AchievementCtx {
  save: SaveData;
  run?: Run;
  fight?: FightSummary;
  /** Fin de run : victoire (Dialga Primal apaisé ou Arceus vaincu) ou défaite. */
  runEnd?: { victory: boolean };
}

export interface AchievementDef {
  id: string;
  name: string;
  text: string;
  icon: string;
  /** Succès très difficile (affiché en doré). */
  hard?: boolean;
  check: (c: AchievementCtx) => boolean;
}

const ALL_CHARS: CharacterId[] = ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo'];
const won = (c: AchievementCtx) => !!c.runEnd?.victory && !!c.run;

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'premiers-pas', name: 'Premiers pas', icon: '👣', text: 'Gagner un premier combat.', check: (c) => !!c.fight?.won },
  { id: 'gardien', name: 'Gardien vaincu', icon: '🛡️', text: 'Vaincre le gardien d’une zone.', check: (c) => !!c.fight?.won && !!c.fight.boss },
  { id: 'maitre-du-temps', name: 'Maître du Temps', icon: '⏳', text: 'Apaiser Dialga Primal au sommet de la Tour du Temps.', check: (c) => won(c) },
  { id: 'legende-originelle', name: 'Légende originelle', icon: '🌌', hard: true, text: 'Vaincre Arceus dans la Salle Originelle.', check: (c) => won(c) && c.run!.bossIds.includes('arceus') },
  { id: 'aurafarmer', name: 'Aurafarmer', icon: '🔷', hard: true, text: 'Avoir 999 Aura en même temps.', check: (c) => (c.fight?.peakAura ?? 0) >= 999 },
  { id: 'one-punch', name: 'One Punch', icon: '👊', hard: true, text: 'Infliger 200 dégâts en un seul coup.', check: (c) => (c.fight?.maxHit ?? 0) >= 200 },
  { id: 'gros-coup', name: 'Coup critique', icon: '💥', text: 'Infliger 50 dégâts en un seul coup.', check: (c) => (c.fight?.maxHit ?? 0) >= 50 },
  { id: 'forteresse', name: 'Forteresse', icon: '🏰', hard: true, text: 'Avoir 150 Protection en même temps.', check: (c) => (c.fight?.peakBlock ?? 0) >= 150 },
  { id: 'pharmacien', name: 'Pharmacien', icon: '🧪', text: 'Infliger 50 Poison à un même ennemi.', check: (c) => (c.fight?.peakPoison ?? 0) >= 50 },
  { id: 'pyromane', name: 'Pyromane', icon: '🔥', text: 'Infliger 40 Brûlure à un même ennemi.', check: (c) => (c.fight?.peakBurn ?? 0) >= 40 },
  { id: 'frenesie', name: 'Frénésie', icon: '🌀', hard: true, text: 'Jouer 15 cartes en un seul tour.', check: (c) => (c.fight?.maxCardsTurn ?? 0) >= 15 },
  { id: 'kamikaze', name: 'Sur le fil', icon: '❤️‍🩹', text: 'Gagner un combat avec 1 seul PV.', check: (c) => !!c.fight?.won && c.fight.hpLeft === 1 },
  { id: 'sans-egratignure', name: 'Sans une égratignure', icon: '✨', text: 'Vaincre un gardien sans perdre de PV.', check: (c) => !!c.fight?.won && c.fight.boss && c.fight.hpLost === 0 },
  { id: 'eclair', name: 'Éclair', icon: '⚡', hard: true, text: 'Vaincre un gardien en un seul tour.', check: (c) => !!c.fight?.won && c.fight.boss && c.fight.turns <= 1 },
  { id: 'cresus', name: 'Riche comme Crésus', icon: '💰', text: 'Avoir 1 000 ₽ en réserve pendant une run.', check: (c) => (c.run?.money ?? 0) >= 1000 },
  { id: 'arc-en-ciel', name: 'Arc-en-ciel', icon: '🌈', text: 'Avoir 5 cartes chromatiques dans ton deck.', check: (c) => (c.run?.deck.filter((k) => cardDef(k.defId).chroma).length ?? 0) >= 5 },
  { id: 'chasseur-chromatique', name: 'Chasseur de chromatiques', icon: '⭐', text: 'Croiser 20 Pokémon chromatiques différents.', check: (c) => (c.save.seenShiny?.length ?? 0) >= 20 },
  { id: 'pokedex', name: 'Pokédex bien rempli', icon: '📕', text: 'Croiser 150 Pokémon différents.', check: (c) => (c.save.seen?.length ?? 0) >= 150 },
  { id: 'minimaliste', name: 'Minimaliste', icon: '🃏', hard: true, text: 'Apaiser Dialga Primal avec un deck de 12 cartes ou moins.', check: (c) => won(c) && c.run!.deck.length <= 12 },
  { id: 'ascete', name: 'Ascète', icon: '🧘', hard: true, text: 'Apaiser Dialga Primal avec seulement ton objet de départ.', check: (c) => won(c) && c.run!.relics.filter((r) => r !== 'rouage-temps' && r !== 'rouage-espace').length <= 1 },
  { id: 'equipe-complete', name: 'Équipe au complet', icon: '🎒', text: 'Débloquer tous les Pokémon jouables.', check: (c) => ALL_CHARS.every((ch) => c.save.characters?.includes(ch)) },
  { id: 'dresseur-accompli', name: 'Dresseur accompli', icon: '🏆', hard: true, text: 'Apaiser Dialga Primal avec chacun des 7 Pokémon.', check: (c) => ALL_CHARS.every((ch) => beatenBosses(c.save, ch).includes('dialga-primal')) },
  { id: 'collectionneur', name: 'Collectionneur de skins', icon: '🎨', text: 'Débloquer 10 skins.', check: (c) => skinCount(c.save) >= 10 },
];

let skinCounter: (s: SaveData) => number = () => 0;
/** Branché par l'interface (évite une dépendance circulaire avec les skins). */
export function setSkinCounter(f: (s: SaveData) => number): void { skinCounter = f; }
function skinCount(s: SaveData): number { return skinCounter(s); }

/** Vérifie les succès, enregistre les nouveaux et les renvoie (pour l'annonce). */
export function checkAchievements(c: AchievementCtx): AchievementDef[] {
  const got = (c.save.achievements ??= {});
  const fresh: AchievementDef[] = [];
  for (const a of ACHIEVEMENTS) {
    if (got[a.id]) continue;
    let ok = false;
    try { ok = a.check(c); } catch { ok = false; }
    if (ok) { got[a.id] = Date.now(); fresh.push(a); }
  }
  if (fresh.length) writeSave(c.save);
  return fresh;
}

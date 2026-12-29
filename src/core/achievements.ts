// Succès : des défis à accomplir au fil des parties, dont certains très difficiles.
import type { CharacterId } from './model';
import type { Run } from './run';
import { cardDef } from '../data/cards';
import { beatenBosses, writeSave, type SaveData } from './save';
import { TOURNOI_ROSTER } from '../data/champions';
import { SKINS } from '../data/skins';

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
  /** Personnage joué, Méga-Évolution, fusion Multipi. */
  char?: CharacterId;
  mega?: boolean;
  fused?: boolean;
  /** Compteurs des mécaniques (meteo, attaque, rage, bebe, detonation, detonationDmg, copies, signature, synchro, autres). */
  c?: Record<string, number>;
}

export interface AchievementCtx {
  save: SaveData;
  run?: Run;
  fight?: FightSummary;
  /** Fin de run : victoire (Dialga Primal apaisé ou Arceus vaincu) ou défaite. */
  runEnd?: { victory: boolean };
}

/** Fin d'un Tournoi des Champions gagné. */
const tournoiWon = (c: AchievementCtx) => c.run?.mode === 'tournoi' && c.run.tournoiRound >= 7;

export interface AchievementDef {
  id: string;
  name: string;
  text: string;
  icon: string;
  /** Succès très difficile (affiché en doré). */
  hard?: boolean;
  /** Succès propre à un personnage. */
  char?: CharacterId;
  check: (c: AchievementCtx) => boolean;
}

const ALL_CHARS: CharacterId[] = ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy', 'porygon'];
const won = (c: AchievementCtx) => !!c.runEnd?.victory && !!c.run;
/** Compteur `k` du dernier combat, si on jouait `ch` (0 sinon). */
const n = (c: AchievementCtx, ch: CharacterId, k: string) => (c.fight?.char === ch ? c.fight.c?.[k] ?? 0 : 0);
const as = (c: AchievementCtx, ch: CharacterId) => c.fight?.char === ch;

export const ACHIEVEMENTS: AchievementDef[] = [
  // ——— Aventure ———
  { id: 'premiers-pas', name: 'Premiers pas', icon: '👣', text: 'Gagner un premier combat.', check: (c) => !!c.fight?.won },
  { id: 'gardien', name: 'Gardien vaincu', icon: '🛡️', text: 'Vaincre le gardien d’une zone.', check: (c) => !!c.fight?.won && !!c.fight.boss },
  { id: 'maitre-du-temps', name: 'Maître du Temps', icon: '⏳', text: 'Apaiser Dialga Primal au sommet de la Tour du Temps.', check: (c) => won(c) },
  { id: 'boss-rush-5', name: 'Maître de l’espace', icon: '🌀', hard: true, text: 'Remporter 5 fois le Boss Rush (Palkia vaincu).', check: (c) => (c.save.rushWins ?? 0) >= 5 },
  // Tournoi des Champions
  { id: 'partie-perso', name: 'Programmeur de Parties', icon: '🧩', text: 'Terminer une partie personnalisée.', check: (c) => (c.save.persoWins ?? 0) >= 1 },
  { id: 'tournoi-1', name: 'Premier Titre', icon: '🏆', text: 'Remporter le Tournoi des Champions.', check: (c) => (c.save.tournoiWins ?? 0) >= 1 },
  { id: 'tournoi-3', name: 'Grand Champion', icon: '🏆', hard: true, text: 'Remporter 3 fois le Tournoi des Champions.', check: (c) => (c.save.tournoiWins ?? 0) >= 3 },
  { id: 'tournoi-tous', name: 'Légende de l’Arène', icon: '👑', hard: true, text: 'Remporter le Tournoi des Champions avec chacun des Pokémon.', check: (c) => TOURNOI_ROSTER.every((ch) => c.save.completions?.[`${ch}:tournoi`] !== undefined) },
  { id: 'tournoi-skin', name: 'Star du Podium', icon: '✨', text: 'Remporter le Tournoi des Champions avec un skin.', check: (c) => tournoiWon(c) && !!c.run?.skin },
  { id: 'tournoi-detrone', name: 'Passation de Pouvoir', icon: '🔁', text: 'Battre ton propre Champion en titre au Tournoi des Champions.', check: (c) => tournoiWon(c) && !!c.run?.tournoiFoes[6]?.former },
  { id: 'tournoi-increvable', name: 'Increvable', icon: '🩹', hard: true, text: 'Remporter le Tournoi des Champions sans jamais passer par l’Infirmerie.', check: (c) => tournoiWon(c) && !c.run?.tournoiHealUsed },
  { id: 'tournoi-chroma', name: 'Éclat dans l’Arène', icon: '🌟', text: 'Vaincre un champion chromatique au Tournoi des Champions.', check: (c) => !!c.run?.tournoiShinyBeaten },
  { id: 'legende-originelle', name: 'Légende originelle', icon: '🌌', hard: true, text: 'Vaincre Arceus dans la Salle Originelle.', check: (c) => won(c) && c.run!.bossIds.includes('arceus') },
  { id: 'envers-du-monde', name: 'L’envers du monde', icon: '🌀', hard: true, text: 'Vaincre Giratina Originel dans le Monde Distorsion.', check: (c) => won(c) && c.run!.bossIds.includes('giratina-originel') },
  { id: 'equipe-complete', name: 'Équipe au complet', icon: '🎒', text: 'Débloquer tous les Pokémon jouables.', check: (c) => ALL_CHARS.every((ch) => c.save.characters?.includes(ch)) },
  { id: 'dresseur-accompli', name: 'Dresseur accompli', icon: '🏆', hard: true, text: 'Apaiser Dialga Primal avec chacun des Pokémon jouables.', check: (c) => ALL_CHARS.every((ch) => beatenBosses(c.save, ch).includes('dialga-primal')) },
  { id: 'collectionneur', name: 'Collectionneur de skins', icon: '👗', text: 'Débloquer 10 skins.', check: (c) => skinCount(c.save) >= 10 },
  // ——— Multijoueur ———
  { id: 'coop-premier', name: 'Main dans la main', icon: '🤝', text: 'Gagner un combat en multijoueur.', check: (c) => !!c.run?.coop && !!c.fight?.won },
  { id: 'coop-gardien', name: 'Tandem de choc', icon: '⚔️', text: 'Vaincre un gardien en multijoueur. Récompense : la Love Ball peut tomber en multi.', check: (c) => !!c.run?.coop && !!c.fight?.won && !!c.fight.boss },
  { id: 'coop-victoire', name: 'Duo légendaire', icon: '🏆', text: 'Apaiser Dialga Primal en multijoueur.', check: (c) => won(c) && !!c.run!.coop },
  { id: 'coop-releve', name: 'Jamais sans toi', icon: '💞', text: 'Relever ton allié K.O. 3 fois dans une même run. Récompense : le Bonbon Cœur peut tomber en multi.', check: (c) => (c.run?.coop && (c.run.coopStats?.['coop-releve'] ?? 0) >= 3) || false },
  { id: 'coop-bouclier', name: 'Garde rapprochée', icon: '🛡️', text: 'Donner 30 Protection à ton allié dans un même combat.', check: (c) => !!c.run?.coop && (c.fight?.c?.['coop-bouclier'] ?? 0) >= 30 },
  { id: 'coop-cartes', name: 'Esprit d’équipe', icon: '🙌', text: 'Jouer 4 cartes de coopération dans un même combat.', check: (c) => !!c.run?.coop && (c.fight?.c?.['coop-cartes-combat'] ?? 0) >= 4 },
  { id: 'coop-cadeaux', name: 'Cœur sur la main', icon: '🎁', text: 'Faire 5 cadeaux à ton allié dans une même run.', check: (c) => (c.run?.coop && (c.run.coopStats?.['coop-cadeaux'] ?? 0) >= 5) || false },
  { id: 'coop-trio', name: 'Trio de légende', icon: '🔱', text: 'Apaiser Dialga Primal à trois en multijoueur.', check: (c) => won(c) && !!c.run!.coop && (c.run!.coopN ?? 2) >= 3 },
  { id: 'coop-inseparables', name: 'Inséparables', icon: '💎', hard: true, text: 'Apaiser Dialga Primal en multijoueur sans jamais tomber K.O.', check: (c) => won(c) && !!c.run!.coop && !(c.run!.coopStats?.['coop-ko']) },
  { id: 'coop-5', name: 'Amis pour la vie', icon: '🌟', hard: true, text: 'Apaiser Dialga Primal 5 fois en multijoueur.', check: (c) => (c.save.coopWins ?? 0) >= 5 },
  { id: 'pokedex', name: 'Pokédex bien rempli', icon: '📕', text: 'Croiser 150 Pokémon différents.', check: (c) => (c.save.seen?.length ?? 0) >= 150 },
  { id: 'chasseur-chromatique', name: 'Chasseur de chromatiques', icon: '⭐', text: 'Croiser 20 Pokémon chromatiques différents.', check: (c) => (c.save.seenShiny?.length ?? 0) >= 20 },
  // ——— Combat ———
  { id: 'gros-coup', name: 'Coup critique', icon: '💥', text: 'Infliger 50 dégâts en un seul coup.', check: (c) => (c.fight?.maxHit ?? 0) >= 50 },
  { id: 'one-punch', name: 'One Punch', icon: '👊', hard: true, text: 'Infliger 200 dégâts en un seul coup.', check: (c) => (c.fight?.maxHit ?? 0) >= 200 },
  { id: 'forteresse', name: 'Forteresse', icon: '🏰', hard: true, text: 'Avoir 150 Protection en même temps.', check: (c) => (c.fight?.peakBlock ?? 0) >= 150 },
  { id: 'pharmacien', name: 'Pharmacien', icon: '🧪', text: 'Infliger 50 Poison à un même ennemi.', check: (c) => (c.fight?.peakPoison ?? 0) >= 50 },
  { id: 'pyromane', name: 'Pyromane', icon: '🔥', text: 'Infliger 40 Brûlure à un même ennemi.', check: (c) => (c.fight?.peakBurn ?? 0) >= 40 },
  { id: 'marchand-de-sable', name: 'Marchand de sable', icon: '💤', text: 'Endormir 3 ennemis dans un même combat.', check: (c) => (c.fight?.c?.endormis ?? 0) >= 3 },
  { id: 'frenesie', name: 'Frénésie', icon: '🌪️', hard: true, text: 'Jouer 15 cartes en un seul tour.', check: (c) => (c.fight?.maxCardsTurn ?? 0) >= 15 },
  { id: 'kamikaze', name: 'Sur le fil', icon: '❤️‍🩹', text: 'Gagner un combat avec 1 seul PV (sauf avec Munja).', check: (c) => !!c.fight?.won && c.fight.hpLeft === 1 && c.fight.char !== 'munja' },
  { id: 'sans-egratignure', name: 'Sans une égratignure', icon: '✨', text: 'Vaincre un gardien sans perdre de PV.', check: (c) => !!c.fight?.won && c.fight.boss && c.fight.hpLost === 0 },
  { id: 'eclair', name: 'Éclair', icon: '⚡', hard: true, text: 'Vaincre un gardien en un seul tour.', check: (c) => !!c.fight?.won && c.fight.boss && c.fight.turns <= 1 },
  // ——— Runs ———
  { id: 'cresus', name: 'Riche comme Crésus', icon: '💰', text: 'Avoir 1 000 ₽ en réserve pendant une run.', check: (c) => (c.run?.money ?? 0) >= 1000 },
  { id: 'arc-en-ciel', name: 'Arc-en-ciel', icon: '🌈', text: 'Avoir 5 cartes chromatiques dans ton deck.', check: (c) => (c.run?.deck.filter((k) => cardDef(k.defId).chroma).length ?? 0) >= 5 },
  { id: 'brocanteur', name: 'Brocanteur', icon: '🧺', text: 'Tenir 12 objets en même temps pendant une run.', check: (c) => (c.run?.relics.length ?? 0) >= 12 },
  { id: 'grand-deck', name: 'Bibliothèque ambulante', icon: '📚', text: 'Avoir 40 cartes dans ton deck.', check: (c) => (c.run?.deck.length ?? 0) >= 40 },
  { id: 'minimaliste', name: 'Minimaliste', icon: '🃏', hard: true, text: 'Apaiser Dialga Primal avec un deck de 12 cartes ou moins.', check: (c) => won(c) && c.run!.deck.length <= 12 },
  { id: 'ascete', name: 'Ascète', icon: '🧘', hard: true, text: 'Apaiser Dialga Primal avec seulement ton objet de départ.', check: (c) => won(c) && c.run!.relics.filter((r) => r !== 'rouage-temps' && r !== 'rouage-espace').length <= 1 },
  { id: 'meteorologue', name: 'Météorologue', icon: '🌦️', text: 'Changer 4 fois de météo dans un même combat.', check: (c) => (c.fight?.c?.meteo ?? 0) >= 4 },
  { id: 'archeologue', name: 'Archéologue', icon: '🔤', text: 'Déchiffrer le mur des Zarbi dans les Ruines Alpha.', check: (c) => !!c.run?.seenEvents.includes('zarbi-mur') },
  { id: 'cartomancien', name: 'Cartomancien', icon: '🔮', text: 'Rencontrer 5 arcanes du tarot dans une même run.', check: (c) => (c.run?.seenEvents.filter((e) => e.startsWith('tarot-')).length ?? 0) >= 5 },
  { id: 'braqueur', name: 'Braquage au marché', icon: '🦎', hard: true, text: 'Vaincre Kecleon dans son propre marché.', check: (c) => !!c.fight?.won && c.fight.enemies.includes('kecleon') },
  { id: 'renaissance', name: 'Renaissance', icon: '🔔', text: 'Vaincre Ho-Oh au sommet de la Tour Carillon.', check: (c) => !!c.fight?.won && c.fight.boss && c.fight.enemies.includes('ho-oh') },
  { id: 'chiens-legendaires', name: 'Les trois bêtes', icon: '🐾', hard: true, text: 'Vaincre Raikou, Entei et Suicune dans une même run.', check: (c) => ['raikou', 'entei', 'suicune'].every((d) => c.run?.dogsBeaten?.includes(d)) },
  { id: 'mega-taupiqueur', name: 'Sous terre', icon: '🕳️', text: 'Vaincre Méga-Taupiqueur dans sa grotte.', check: (c) => !!c.fight?.won && c.fight.boss && c.fight.enemies.includes('taupiqueur-gardien') },
  { id: 'collection-signatures', name: 'Collection privée', icon: '🗝️', text: 'Avoir 5 cartes signature d’ennemis dans ton deck.', check: (c) => (c.run?.deck.filter((k) => { try { return !!cardDef(k.defId).copiedSignature; } catch { return false; } }).length ?? 0) >= 5 },
  { id: 'intouchable', name: 'Intouchable', icon: '🛡', hard: true, text: 'Apaiser Dialga Primal sans jamais finir un combat sous la moitié de tes PV.', check: (c) => won(c) && (c.run!.lowestHpPct ?? 0) >= 50 },
  // ——— Riolu ———
  { id: 'riolu-aura', name: 'Disciple de l’Aura', icon: '🔵', char: 'riolu', text: 'Avoir 50 Aura en même temps avec Riolu.', check: (c) => as(c, 'riolu') && (c.fight!.peakAura ?? 0) >= 50 },
  { id: 'riolu-mega', name: 'Gardien de l’Aura', icon: '💠', char: 'riolu', hard: true, text: 'Vaincre un gardien avec Riolu Méga-évolué en ayant eu 100 Aura.', check: (c) => as(c, 'riolu') && !!c.fight!.won && c.fight!.boss && !!c.fight!.mega && c.fight!.peakAura >= 100 },
  { id: 'aurafarmer', name: 'Aurafarmer', icon: '🔷', char: 'riolu', hard: true, text: 'Avoir 999 Aura en même temps avec Riolu.', check: (c) => as(c, 'riolu') && (c.fight!.peakAura ?? 0) >= 999 },
  // ——— Vipélierre ———
  { id: 'vip-vampigraine', name: 'Jardin vorace', icon: '🌱', char: 'vipelierre', text: 'Poser 15 Vampigraine sur un même ennemi avec Vipélierre.', check: (c) => n(c, 'vipelierre', 'vampigraine') >= 15 },
  { id: 'vip-contestation', name: 'Esprit de contradiction', icon: '🌿', char: 'vipelierre', hard: true, text: 'Atteindre Attaque +20 avec Vipélierre.', check: (c) => n(c, 'vipelierre', 'attaque') >= 20 },
  // ——— Kangourex ———
  { id: 'kang-bebe', name: 'Petit costaud', icon: '🍼', char: 'kangourex', text: 'Le Bébé attaque 15 fois dans un même combat.', check: (c) => n(c, 'kangourex', 'bebe') >= 15 },
  { id: 'kang-rage', name: 'Furie maternelle', icon: '💢', char: 'kangourex', hard: true, text: 'Accumuler 15 Rage avec Kangourex.', check: (c) => n(c, 'kangourex', 'rage') >= 15 },
  // ——— Caninos ———
  { id: 'can-deto', name: 'Feu d’artifice', icon: '🎆', char: 'caninos', text: 'Déclencher 4 Détonations dans un même combat avec Caninos.', check: (c) => n(c, 'caninos', 'detonation') >= 4 },
  { id: 'can-big-deto', name: 'Éruption', icon: '🌋', char: 'caninos', hard: true, text: 'Infliger 80 dégâts avec une seule Détonation.', check: (c) => n(c, 'caninos', 'detonationDmg') >= 80 },
  // ——— Mew ———
  { id: 'mew-gene', name: 'Gène ancestral', icon: '🧬', char: 'mew', text: 'Jouer des cartes de 3 autres Pokémon dans un même combat avec Mew.', check: (c) => n(c, 'mew', 'autres') >= 3 },
  { id: 'mew-origine', name: 'Ancêtre de tous', icon: '🩷', char: 'mew', hard: true, text: 'Apaiser Dialga Primal avec Mew et des cartes de 5 autres Pokémon dans ton deck.', check: (c) => won(c) && c.run!.character === 'mew' && new Set(c.run!.deck.map((k) => cardDef(k.defId).character).filter((x) => x !== 'normal' && x !== 'mew')).size >= 5 },
  // ——— Quelorior ———
  { id: 'quel-copie', name: 'Copiste', icon: '🖌️', char: 'quelorior', text: 'Copier 6 capacités dans un même combat avec Quelorior.', check: (c) => n(c, 'quelorior', 'copies') >= 6 },
  { id: 'quel-chef', name: 'Chef-d’œuvre', icon: '🎨', char: 'quelorior', hard: true, text: 'Vaincre un gardien avec Quelorior en ayant copié 3 capacités signature.', check: (c) => as(c, 'quelorior') && !!c.fight!.won && c.fight!.boss && n(c, 'quelorior', 'signature') >= 3 },
  // ——— Posipi & Négapi ———
  { id: 'duo-synchro', name: 'Synchronisés', icon: '🔋', char: 'duo', text: 'Créer 3 Décharges Synchro dans un même combat.', check: (c) => n(c, 'duo', 'synchro') >= 3 },
  { id: 'duo-haute-tension', name: 'Haute tension', icon: '⚡', char: 'duo', text: 'Déclencher 5 Courts-circuits dans un même combat.', check: (c) => n(c, 'duo', 'court-circuit') >= 5 },
  { id: 'duo-court-max', name: 'Survolté', icon: '💥', char: 'duo', hard: true, text: 'Déclencher un Court-circuit de 12 charges ou plus.', check: (c) => n(c, 'duo', 'court-max') >= 12 },
  { id: 'duo-multipi', name: 'Plus que la somme', icon: '➕', char: 'duo', hard: true, text: 'Vaincre un gardien sous la forme fusionnée de Multipi.', check: (c) => as(c, 'duo') && !!c.fight!.won && c.fight!.boss && !!c.fight!.fused },
  // ——— M. Mime ———
  { id: 'mime-murs', name: 'Mime de génie', icon: '🧱', char: 'mime', text: 'Poser 4 murs dans un même combat avec M. Mime.', check: (c) => n(c, 'mime', 'murs-poses') >= 4 },
  { id: 'mime-technicien', name: 'Technicien hors pair', icon: '🎩', char: 'mime', hard: true, text: 'Jouer 12 cartes à 0 PA dans un même combat avec M. Mime.', check: (c) => n(c, 'mime', 'zeroPA') >= 12 },
  // ——— Munja ———
  { id: 'munja-mue', name: 'Mue éternelle', icon: '🐚', char: 'munja', text: 'Accumuler 8 Mue avec Munja.', check: (c) => n(c, 'munja', 'mue') >= 8 },
  { id: 'munja-maudit', name: 'Âme maudite', icon: '👻', char: 'munja', hard: true, text: 'Piocher 10 malédictions dans un même combat avec Munja.', check: (c) => n(c, 'munja', 'maledictions') >= 10 },
  // ——— Zorua ———
  { id: 'zor-imposteur', name: 'Maître du déguisement', icon: '🎭', char: 'zorua', text: 'Vaincre un gardien sous un déguisement avec Zorua.', check: (c) => as(c, 'zorua') && !!c.fight!.won && c.fight!.boss && n(c, 'zorua', 'deguise') >= 1 },
  { id: 'zor-tourmente', name: 'Tourmenteur', icon: '😈', char: 'zorua', hard: true, text: 'Infliger 10 Tourmente à un même ennemi avec Zorua.', check: (c) => n(c, 'zorua', 'tourmente') >= 10 },
  // ——— Évoli ———
  { id: 'zer-courant', name: 'Haute Tension', icon: '⚡', char: 'zeraora', text: 'Atteindre 20 Courant en un seul tour avec Zeraora.', check: (c) => n(c, 'zeraora', 'courant') >= 20 },
  { id: 'zer-enchainement', name: 'Éclair continu', icon: '🌩️', char: 'zeraora', text: 'Jouer 12 cartes en un seul tour avec Zeraora.', check: (c) => as(c, 'zeraora') && (c.fight?.maxCardsTurn ?? 0) >= 12 },
  { id: 'zer-plasma', name: 'Poing légendaire', icon: '👊', char: 'zeraora', hard: true, text: 'Renforcer le Poing Plasma jusqu’à +3 dans une même run.', check: (c) => c.run?.character === 'zeraora' && c.run.deck.some((k) => (parseInt(/(?:^|:)plasma:(\d+)$/.exec(k.defId)?.[1] ?? '0', 10) || 0) >= 3) },
  { id: 'zer-marques', name: 'Chasse ouverte', icon: '🎯', char: 'zeraora', text: 'Faire perdre 60 PV avec les Marques dans un même combat.', check: (c) => n(c, 'zeraora', 'marquePv') >= 60 },
  { id: 'zer-execution', name: 'Coup de grâce', icon: '☠️', char: 'zeraora', text: 'Exécuter un gardien ou un Pokémon dominant.', check: (c) => n(c, 'zeraora', 'execBoss') >= 1 },
  { id: 'zer-mega', name: 'Foudre Méga', icon: '💎', char: 'zeraora', hard: true, text: 'Vaincre un gardien sous la forme de Méga-Zeraora.', check: (c) => !!c.fight?.won && !!c.fight.boss && n(c, 'zeraora', 'mega') >= 1 },
  // ——— Brindibou ———
  { id: 'brin-tir', name: 'Tir parfait', icon: '🏹', char: 'brindibou', text: 'Infliger 40 dégâts en un seul Tir avec Brindibou.', check: (c) => n(c, 'brindibou', 'brinTirDmg') >= 40 },
  { id: 'brin-observe', name: 'Œil de la nuit', icon: '🦉', char: 'brindibou', text: 'Défausser 6 cartes avec Observer en un seul tour avec Brindibou.', check: (c) => n(c, 'brindibou', 'brinObserve') >= 6 },
  { id: 'brin-plumes', name: 'Nuée spectrale', icon: '🪶', char: 'brindibou', text: 'Jouer 10 Plumes Spectrales dans un même combat avec Brindibou.', check: (c) => n(c, 'brindibou', 'brinPlume') >= 10 },
  { id: 'brin-execution', name: 'Flèche du destin', icon: '☠️', char: 'brindibou', text: 'Exécuter un gardien ou un Pokémon dominant Cloué.', check: (c) => n(c, 'brindibou', 'brinExecBoss') >= 1 },
  { id: 'crem-gourmet', name: 'Fin gourmet', icon: '🍰', char: 'cremy', text: 'Déguster 10 sucreries dans un même combat avec Crèmy.', check: (c) => n(c, 'cremy', 'crem-deguste') >= 10 },
  { id: 'crem-vitrine', name: 'Vitrine complète', icon: '🍬', char: 'cremy', text: 'Avoir 5 sucreries posées en même temps avec Crèmy.', check: (c) => n(c, 'cremy', 'crem-orbs') >= 5 },
  { id: 'crem-buffet', name: 'Grand Buffet', icon: '🍱', char: 'cremy', hard: true, text: 'Préparer un festin légendaire avec Crèmy… (secret)', check: (c) => n(c, 'cremy', 'crem-buffet') >= 1 },
  { id: 'crem-charmilly', name: 'Chef pâtissier', icon: '🎂', char: 'cremy', hard: true, text: 'Apaiser Dialga Primal avec Charmilly.', check: (c) => won(c) && c.run!.character === 'cremy' },
  { id: 'crem-tricolore', name: 'Mélange parfait', icon: '🌈', char: 'cremy', hard: true, text: 'Apaiser Dialga Primal avec Charmilly Mélange Tricolore.', check: (c) => won(c) && c.run!.character === 'cremy' && c.run!.cremyCreme === 'tricolore' },
  // ——— Porygon ———
  { id: 'pory-debug', name: 'Débogage réussi', icon: '💾', char: 'porygon', text: 'Débloquer Porygon en gagnant une partie personnalisée avec lui.', check: (c) => !!c.save.characters?.includes('porygon') },
  { id: 'pory-2', name: 'Mise à jour', icon: '🔼', char: 'porygon', text: 'Faire évoluer Porygon en Porygon2 avec l’Améliorator.', check: (c) => c.run?.character === 'porygon' && c.run.porygonStage >= 1 },
  { id: 'pory-z', name: 'Version Z', icon: '💿', char: 'porygon', text: 'Faire évoluer Porygon2 en Porygon-Z avec le Disque Étrange.', check: (c) => c.run?.character === 'porygon' && c.run.porygonStage >= 2 },
  { id: 'pory-dialga', name: 'Système restauré', icon: '⏳', char: 'porygon', hard: true, text: 'Apaiser Dialga Primal avec Porygon-Z.', check: (c) => won(c) && c.run!.character === 'porygon' && c.run!.porygonStage >= 2 },
  { id: 'pory-rush', name: 'Exécution sans bug', icon: '🌀', char: 'porygon', hard: true, text: 'Remporter le Boss Rush avec Porygon.', check: (c) => c.save.completions?.['porygon:boss-rush'] !== undefined },
  { id: 'pory-tournoi', name: 'Champion virtuel', icon: '🏆', char: 'porygon', hard: true, text: 'Remporter le Tournoi des Champions avec Porygon.', check: (c) => c.save.completions?.['porygon:tournoi'] !== undefined },
  { id: 'pory-nuit', name: 'Pare-feu', icon: '🌑', char: 'porygon', hard: true, text: 'Dissiper la Nuit Noire avec Porygon.', check: (c) => c.save.completions?.['porygon:nuit'] !== undefined },
  { id: 'brin-archeduc', name: 'Archer des ombres', icon: '👑', char: 'brindibou', hard: true, text: 'Apaiser Dialga Primal avec Brindibou.', check: (c) => won(c) && c.run!.character === 'brindibou' },
  { id: 'evo-adaptable', name: 'Touche-à-tout', icon: '🦊', char: 'evoli', text: 'Déclencher 8 effets Adaptable dans un même combat avec Évoli.', check: (c) => n(c, 'evoli', 'adaptable') >= 8 },
  { id: 'evo-pioche', name: 'Curiosité sans fin', icon: '🃏', char: 'evoli', text: 'Piocher 10 cartes pendant un même tour avec Évoli.', check: (c) => n(c, 'evoli', 'piocheTour') >= 10 },
  { id: 'evo-reste', name: 'Rester soi-même', icon: '🤎', char: 'evoli', hard: true, text: 'Apaiser Dialga Primal en restant Évoli (Pierre Stase).', check: (c) => won(c) && c.run!.character === 'evoli' && !!c.run!.eeveeStayed },
  // ——— Skins ———
  ...skinAchievements(),
  // ——— Évoli : un par évolution, sur le talent gagné en évoluant ———
  { id: 'evo-aquali', name: 'Fils de l’onde', icon: '💧', char: 'evoli', text: 'Récupérer 30 PV avec Absorb Eau dans un même combat (Aquali).', check: (c) => n(c, 'evoli', 'absorbEau') >= 30 },
  { id: 'evo-pyroli', name: 'Cœur ardent', icon: '🔥', char: 'evoli', text: 'Infliger 15 Brûlure avec Torche dans un même combat (Pyroli).', check: (c) => n(c, 'evoli', 'torche') >= 15 },
  { id: 'evo-voltali', name: 'Survolté', icon: '⚡', char: 'evoli', text: 'Infliger 40 dégâts en un coup à un ennemi paralysé (Voltali).', check: (c) => n(c, 'evoli', 'voltParalyse') >= 40 },
  { id: 'evo-mentali', name: 'Esprit lumineux', icon: '🔮', char: 'evoli', text: 'Copier 6 Attaque ou Défense ennemies avec Synchro dans un même combat (Mentali).', check: (c) => n(c, 'evoli', 'synchro') >= 6 },
  { id: 'evo-noctali', name: 'Enfant de la nuit', icon: '🌙', char: 'evoli', text: 'Avoir 8 Défense, donc +8 Attaque avec Lueur Lunaire (Noctali).', check: (c) => n(c, 'evoli', 'lueurLunaire') >= 8 },
  { id: 'evo-phyllali', name: 'Feuille vivante', icon: '🍃', char: 'evoli', text: 'Bloquer 8 statuts avec Feuille Garde dans un même combat (Phyllali).', check: (c) => n(c, 'evoli', 'feuilleGarde') >= 8 },
  { id: 'evo-givrali', name: 'Âme de givre', icon: '❄️', char: 'evoli', text: 'Récupérer 25 PV avec Corps Gel dans un même combat (Givrali).', check: (c) => n(c, 'evoli', 'corpsGel') >= 25 },
  { id: 'evo-nymphali', name: 'Ruban enchanteur', icon: '🎀', char: 'evoli', text: 'Infliger 35 dégâts en un coup avec une attaque Peau Féerique (Nymphali).', check: (c) => n(c, 'evoli', 'peauFeerique') >= 35 },
];

/** Un succès par skin, tiré de la mécanique du skin. */
function skinAchievements(): AchievementDef[] {
  const NAMES: Record<string, string> = { riolu: 'Riolu', vipelierre: 'Vipélierre', kangourex: 'Kangourex', caninos: 'Caninos', mew: 'Mew', quelorior: 'Quelorior', duo: 'Posipi et Négapi', mime: 'M. Mime', munja: 'Munja', zorua: 'Zorua', zeraora: 'Zeraora', brindibou: 'Brindibou', cremy: 'Crèmy', evoli: 'Évoli', porygon: 'Porygon' };
  const sk = (c: AchievementCtx, ch: CharacterId, skin: string) => as(c, ch) && c.run?.skin === skin;
  const out: AchievementDef[] = [];
  // Chromatiques : leur passif donne des Étincelles
  const SHINY: [CharacterId, string, number][] = [['riolu', 'Aura dorée', 20], ['vipelierre', 'Sève scintillante', 20], ['kangourex', 'Bébé porte-bonheur', 15], ['caninos', 'Flamme dorée', 25], ['mew', 'Mirage étincelant', 15],
    ['quelorior', 'Chef-d’œuvre chromatique', 20], ['duo', 'Pôles scintillants', 25], ['mime', 'Rideau scintillant', 20], ['munja', 'Garde dorée', 20], ['zorua', 'Imposteur prismatique', 20], ['evoli', 'Évolution prismatique', 20], ['zeraora', 'Survoltage doré', 20], ['brindibou', 'Plumes dorées', 20], ['cremy', 'Crème scintillante', 20], ['porygon', 'Œuf doré', 15]];
  for (const [ch, name, goal] of SHINY) out.push({ id: `skin-shiny-${ch}`, name, icon: '✨', char: ch, text: `Gagner ${goal} Étincelles dans un même combat avec ${NAMES[ch]} Chromatique.`, check: (c) => sk(c, ch, 'shiny') && (c.fight!.c?.etincelles ?? 0) >= goal });
  // Primordiaux : leur nom appelle un face-à-face avec Dialga Primal
  for (const ch of (Object.keys(NAMES) as CharacterId[]).filter((x) => SKINS[x]?.some((k) => k.id === 'primordial'))) out.push({ id: `skin-primordial-${ch}`, name: `${NAMES[ch]} des origines`, icon: '🐉', char: ch, hard: true, text: `Apaiser Dialga Primal avec ${NAMES[ch]} Primordial.`, check: (c) => won(c) && c.run!.character === ch && c.run!.skin === 'primordial' });
  const deckOf = (c: AchievementCtx) => c.run?.deck ?? [];
  const def = (id: string) => { try { return cardDef(id); } catch { return undefined; } };
  out.push(
    { id: 'skin-magma', name: 'Justicier cramoisi', icon: '🔥', char: 'riolu', text: 'Infliger 30 Brûlure à un même ennemi avec Riolu Cramoisi.', check: (c) => sk(c, 'riolu', 'magma') && (c.fight!.peakBurn ?? 0) >= 30 },
    { id: 'skin-feerique', name: 'Poing féerique', icon: '🎀', char: 'riolu', text: 'Infliger 40 dégâts en un seul coup avec Lucario Féerique.', check: (c) => sk(c, 'riolu', 'feerique') && (c.fight!.maxHit ?? 0) >= 40 },
    { id: 'skin-alchimiste', name: 'Grand alchimiste', icon: '⚗️', char: 'vipelierre', text: 'Infliger 40 Poison à un même ennemi avec Vipélierre Alchimiste.', check: (c) => sk(c, 'vipelierre', 'alchimiste') && (c.fight!.peakPoison ?? 0) >= 40 },
    { id: 'skin-tisserand', name: 'Tisserand des étoiles', icon: '🕸️', char: 'vipelierre', text: 'Avoir une carte portant 3 enchantements avec le Tisserand de Soie Astrale.', check: (c) => c.run?.character === 'vipelierre' && c.run.skin === 'tisserand' && deckOf(c).some((k) => (def(k.defId)?.enchants?.length ?? 0) >= 3) },
    { id: 'skin-oceanique', name: 'Gardienne des mers', icon: '🌊', char: 'kangourex', text: 'Avoir 8 cartes de type Eau dans ton deck avec le Gardien Océanique.', check: (c) => c.run?.character === 'kangourex' && c.run.skin === 'oceanique' && deckOf(c).filter((k) => def(k.defId)?.pokeType === 'eau').length >= 8 },
    { id: 'skin-dragon', name: 'La couvée a grandi', icon: '🐲', char: 'kangourex', text: 'Vaincre un gardien de l’acte 3 avec la Mère Dragon (Bébé Drattak).', check: (c) => sk(c, 'kangourex', 'dragon') && !!c.fight!.won && c.fight!.boss && (c.run?.act ?? 0) >= 3 },
    { id: 'skin-lanterne', name: 'Veilleur des âmes', icon: '🏮', char: 'caninos', text: 'Déclencher Feu des Âmes 12 fois dans un même combat avec le Chien de la Lanterne.', check: (c) => sk(c, 'caninos', 'lanterne') && (c.fight!.c?.feuAmes ?? 0) >= 12 },
    { id: 'skin-hisui', name: 'Crâne de pierre', icon: '🪨', char: 'caninos', text: 'Éviter 5 contrecoups avec Tête de Roc dans un même combat avec Caninos d’Hisui.', check: (c) => sk(c, 'caninos', 'hisui') && (c.fight!.c?.teteDeRoc ?? 0) >= 5 },
    { id: 'skin-onirique', name: 'Rêve éveillé', icon: '💭', char: 'mew', text: 'S’endormir 2 fois dans un même combat avec Mew Onirique.', check: (c) => sk(c, 'mew', 'onirique') && (c.fight!.c?.reveSommeil ?? 0) >= 2 },
    { id: 'skin-glitch', name: 'Données corrompues', icon: '👾', char: 'mew', text: 'Avoir des cartes de 6 Pokémon différents dans ton deck avec Mew Glitch.', check: (c) => c.run?.character === 'mew' && c.run.skin === 'glitch' && new Set(deckOf(c).map((k) => def(k.defId)?.character).filter((x) => x && x !== 'normal' && x !== 'mew')).size >= 6 },
    { id: 'skin-nectar', name: 'Doux poison', icon: '🍯', char: 'duo', text: 'Infliger 30 Poison à un même ennemi avec Nectar et Venin.', check: (c) => sk(c, 'duo', 'nectar') && (c.fight!.peakPoison ?? 0) >= 30 },
    { id: 'skin-galar', name: 'Pluie de glace', icon: '🧊', char: 'mime', text: 'Faire tomber 5 Stalactites de Glace dans un même combat avec M. Mime de Galar.', check: (c) => sk(c, 'mime', 'galar') && (c.fight!.c?.stalactites ?? 0) >= 5 },
    { id: 'skin-noel', name: 'Hotte pleine', icon: '🎁', char: 'munja', text: 'Ouvrir 8 Cadeaux dans un même combat avec Munja Noël.', check: (c) => sk(c, 'munja', 'noel') && (c.fight!.c?.cadeaux ?? 0) >= 8 },
    { id: 'skin-ningale', name: 'Plus vite que l’ombre', icon: '🦗', char: 'munja', text: 'Jouer 6 cartes gratuites grâce à la Vitesse dans un même combat avec Ningale.', check: (c) => sk(c, 'munja', 'ningale') && (c.fight!.c?.turbo ?? 0) >= 6 },
    { id: 'skin-eclipse', name: 'Jour et nuit', icon: '🌗', char: 'evoli', text: 'Déclencher 8 bonus Solaire ou Lunaire dans un même combat avec Évoli Éclipse.', check: (c) => sk(c, 'evoli', 'eclipse') && (c.fight!.c?.astralBonus ?? 0) >= 8 },
    { id: 'skin-wagashi', name: 'Grand Maître du Thé', icon: '🍵', char: 'cremy', text: 'Faire 3 Cérémonies du Thé dans un même combat avec Crèmy Wagashi.', check: (c) => sk(c, 'cremy', 'wagashi') && (c.fight!.c?.['wag-ceremonie'] ?? 0) >= 3 },
    { id: 'skin-chocolatiere', name: 'Boîte de Luxe', icon: '🍫', char: 'cremy', text: 'Jouer 5 pralinés dans un même combat avec Crèmy Chocolatière.', check: (c) => sk(c, 'cremy', 'chocolatiere') && (c.fight!.c?.['choc-praline'] ?? 0) >= 5 },
    { id: 'skin-bhisui', name: 'Saignée d’Hisui', icon: '🏹', char: 'brindibou', text: 'Faire monter le Saignement d’un ennemi à 20 en arrachant une Flèche avec Brindibou d’Hisui.', check: (c) => sk(c, 'brindibou', 'bhisui') && (c.fight!.c?.bhiSaignement ?? 0) >= 20 },
    { id: 'skin-zhisui', name: 'Rancune éternelle', icon: '🦊', char: 'zorua', text: 'Exécuter 3 ennemis par la Rancœur dans un même combat avec Zorua d’Hisui.', check: (c) => sk(c, 'zorua', 'zhisui') && (c.fight!.c?.rancoeurKills ?? 0) >= 3 },
    { id: 'skin-flambeur', name: 'Le casse du siècle', icon: '🎰', char: 'quelorior', text: 'Placer 1 000 ₽ chez Kecleon pendant une run avec Quelorior Flambeur.', check: (c) => c.run?.character === 'quelorior' && c.run.skin === 'flambeur' && (c.run.kecleonInvest ?? 0) >= 1000 },
    { id: 'skin-tag', name: 'Street art', icon: '🎨', char: 'quelorior', text: 'Avoir des cartes taguées de 4 couleurs différentes dans ton deck avec le Tagueur de Rue.', check: (c) => c.run?.character === 'quelorior' && c.run.skin === 'tag' && new Set(deckOf(c).filter((k) => k.defId.startsWith('tag:')).map((k) => k.defId.split(':')[1])).size >= 4 },
  );
  return out;
}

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
    if (c.run?.mode === 'perso' && a.id !== 'partie-perso' && a.id !== 'pory-debug') continue; // partie personnalisée : seul son propre succès
    let ok = false;
    try { ok = a.check(c); } catch { ok = false; }
    if (ok) { got[a.id] = Date.now(); fresh.push(a); }
  }
  if (fresh.length) writeSave(c.save);
  return fresh;
}

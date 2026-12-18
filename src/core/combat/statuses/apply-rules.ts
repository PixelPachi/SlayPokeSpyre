// Règles de pose des statuts : objets, terrains, talents et gardiens qui modifient ou annulent un statut
// au moment où il est posé, puis leurs réactions une fois le statut posé.
// L'ordre des listes est celui du jeu : il ne faut pas le changer.
import { BAD_STATUSES } from '../../../data/berries';
import type { AfterApplyRule, ApplyRule } from './index';
import { talentOnStatus } from '../enemy-talents';
import type { EnemyState } from '../types';

const isStat = (s: string) => s === 'attaque' || s === 'defense';

export const BEFORE_APPLY: ApplyRule[] = [
  // Contestation (Vipélierre) : ses baisses de stats deviennent des hausses, et inversement
  (x) => { if (x.who === 'player' && x.c.player.character === 'vipelierre' && !x.c.weaver && !x.c.alchemist && !x.c.shinySkin && isStat(x.status)) x.stacks = -x.stacks; },
  // Orbe Rouge (Riolu Cramoisi) : la Brûlure posée sur un ennemi devient du Magma
  (x) => { if (x.who !== 'player' && x.status === 'brulure' && x.stacks > 0 && x.c.has('orbe-rouge')) x.status = 'magma'; },
  // Grain Miracle : +2 Vampigraine posée sur un ennemi
  (x) => { if (x.who !== 'player' && x.status === 'vampigraine' && x.stacks > 0 && x.c.has('grain-miracle')) x.stacks += 2; },
  // Roche Chaude : +1 Brûlure posée sur un ennemi
  (x) => { if (x.who !== 'player' && x.status === 'brulure' && x.stacks > 0 && x.c.has('roche-chaude')) x.stacks += 1; },
  // Champ Brumeux : aucun statut négatif
  (x) => x.stacks > 0 && x.c.terrain?.id === 'champ-brumeux' && BAD_STATUSES.includes(x.status),
  // Carapace Mue : immunité à la Peur et à la Paralysie
  (x) => {
    if (x.who === 'player' && x.stacks > 0 && x.c.has('carapace-mue') && (x.status === 'peur' || x.status === 'paralysie')) { x.c.relicFired('carapace-mue'); return true; }
  },
  // Herbe Mental : le premier statut négatif du combat est annulé
  (x) => {
    if (x.who === 'player' && x.stacks > 0 && BAD_STATUSES.includes(x.status) && x.c.has('herbe-purifiante') && !x.c.mentalUsed) { x.c.mentalUsed = true; x.c.relicFired('herbe-purifiante'); return true; }
  },
  // Grosses Bottes : immunité à la Brûlure
  (x) => {
    if (x.who === 'player' && x.stacks > 0 && x.c.has('grosses-bottes') && x.status === 'brulure') { x.c.relicFired('grosses-bottes'); return true; }
  },
  // Champ Électrifié : pas de Sommeil ; Champ Psychique : pas de Confusion
  (x) => x.stacks > 0 && x.c.terrain?.id === 'champ-electrifie' && x.status === 'sommeil',
  (x) => x.stacks > 0 && x.c.terrain?.id === 'champ-psychique' && x.status === 'confusion',
  // Air Lock (gardien) : bloque les hausses d'Attaque et de Défense du joueur
  (x) => {
    if (x.who === 'player' && x.stacks > 0 && isStat(x.status) && x.c.bossAlive('air-lock')) {
      x.c.events.push({ type: 'player-move', name: 'Air Lock bloque la hausse !' });
      return true;
    }
  },
  // Alchimiste : la Vampigraine qu'il inflige devient du Poison
  (x) => { if (x.c.alchemist && x.who !== 'player' && x.status === 'vampigraine') x.status = 'poison'; },
];

export const AFTER_APPLY: AfterApplyRule[] = [
  // Cran (Pokémon sauvage) : premier statut négatif → Attaque +2
  (x) => { if (x.who !== 'player') talentOnStatus(x.c, x.f as EnemyState, x.status, x.stacks); },
  // Records pour les succès
  (x, v) => { if (x.who === 'player' && (x.status === 'attaque' || x.status === 'rage' || x.status === 'mue')) x.c.achPeak(x.status, v); },
  (x, v) => { if (x.who !== 'player' && (x.status === 'vampigraine' || x.status === 'tourmente')) x.c.achPeak(x.status, v); },
  (x, v) => { if (x.who !== 'player' && x.status === 'poison') x.c.stats.peakPoison = Math.max(x.c.stats.peakPoison ?? 0, v); },
  (x, v) => { if (x.who !== 'player' && x.status === 'brulure') x.c.stats.peakBurn = Math.max(x.c.stats.peakBurn ?? 0, v); },
  // Flamme Dorée (Caninos) : brûler un ennemi pendant son tour donne 1 Étincelle
  (x) => { if (x.status === 'brulure' && x.stacks > 0 && x.who !== 'player' && x.c.phase === 'joueur' && x.c.player.character === 'caninos') x.c.gainSpark(1); },
  // L'événement visible par l'interface
  (x) => { x.c.events.push({ type: 'status', target: x.who, status: x.status, stacks: x.stacks }); },
  // Vampigraine posée sur un ennemi pendant ton tour : Herbe Miroir, Piquants, Graine Herbe
  (x) => {
    const { c, f } = x;
    if (x.who === 'player' || x.status !== 'vampigraine' || x.stacks <= 0 || c.phase !== 'joueur') return;
    if (c.has('herbe-miroir')) c.gainBlock(c.player, 'player', 2); // Herbe Miroir
    if (c.has('piquants')) c.addStatus(c.player, 'player', 'epine', 2); // Piquants
    // Graine Herbe : la Vampigraine posée sur un ennemi se propage à tous les autres
    if (c.has('graine-herbe') && !c.spreading) {
      c.spreading = true;
      for (const e of c.aliveEnemies()) if (e !== f) c.addStatus(e, e.uid, 'vampigraine', x.requested);
      c.spreading = false;
    }
  },
  // Croc Rasoir : la Brûlure que tu infliges inflige aussi 1 Peur
  (x) => {
    if (x.who !== 'player' && x.status === 'brulure' && x.stacks > 0 && x.c.phase === 'joueur' && x.c.has('croc-rasoir') && !x.c.spreading) {
      x.c.spreading = true; x.c.addStatus(x.f, x.who, 'peur', 1); x.c.spreading = false;
    }
  },
  // Colère Maternelle (Kangourex) : chaque Rage gagnée donne +1 Puissance au Bébé
  (x) => { const f = x.c.player.familiar; const n = x.c.player.powers['furie-maternelle']; if (x.who === 'player' && x.status === 'rage' && x.stacks > 0 && n && f && f.hp > 0) f.power += x.stacks * n; },
  // Pokémon endormis (objectif du skin Mew Onirique)
  (x) => { if (x.who !== 'player' && x.status === 'sommeil' && x.stacks > 0 && x.c.phase === 'joueur') x.c.achAdd('endormis'); },
  // Balle Fer : gagner de la Rage donne de la Protection
  (x) => { if (x.who === 'player' && x.status === 'rage' && x.stacks > 0 && x.c.has('balle-fer')) x.c.gainBlock(x.c.player, 'player', 2 * x.stacks); },
];

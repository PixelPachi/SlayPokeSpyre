import { wallCut } from './statuses/walls';
import { nemesisUp } from './nemesis';
import { frenzied } from './zones4';
import { CURSES, cardDef, scaleX } from '../../data/cards';
// Dégâts : calcul pur d'un coup, bonus des objets, prévisualisations affichées sur les cartes et les intentions.
import { SAME_TYPE_BONUS, effectivenessOf, hasImmunity, typeMultiplier, type PokeType } from '../types';
import type { Fighter, EnemyState } from './types';
import type { Combat } from './engine';
import { applyDamageModifiers } from './statuses';
import type { CardDef, Effect, Card, EnemyMove } from '../model';
import { PLATES, GEMS } from './constants';
import { BAD_STATUSES } from '../../data/berries';
import { baseName, hasAnyStatus, stacksOf } from './utils';
import { isWeather, FIELD_TURNS } from '../weather';
import { coopOf } from './coop-api';

/** Dégâts d'un coup : base + Attaque → bonus de type → table des types → Paralysie/Brûlure/Peur → arrondi. */
export function computeDamage(base: number, attacker: Fighter, defender: Fighter, type: PokeType) {
  // Lueur Lunaire (Noctali) : la Défense s'ajoute à l'Attaque
  let dmg = Math.max(0, base + (attacker.statuses.attaque ?? 0) + (attacker.mueAttaque ? (attacker.statuses.mue ?? 0) * attacker.mueAttaque : 0) + (attacker.evoTalent === 'noctali' ? Math.max(0, attacker.statuses.defense ?? 0) : 0));
  if (defender.evoTalent === 'pyroli' && type === 'feu') return { amount: 0, effectiveness: effectivenessOf(0, true) }; // Torche
  if (attacker.types.includes(type)) dmg *= SAME_TYPE_BONUS;
  if (attacker.evoTalent === 'voltali' && (defender.statuses.paralysie ?? 0) > 0) dmg *= 1.25; // Absorb Volt
  if (defender.evoTalent === 'givrali' && (attacker.statuses.gel ?? 0) > 0) dmg *= 0.75; // Corps Gel
  const mult = typeMultiplier(type, defender.types);
  dmg *= mult;
  dmg = applyDamageModifiers(dmg, attacker, defender); // Paralysie, Brûlure, Peur (statuses/modifiers.ts)
  const floor = base > 0 ? Math.max(1, Math.floor(dmg + 1e-9)) : Math.floor(dmg + 1e-9); // au moins 1 dégât
  return {
    amount: Math.max(0, floor - wallCut(defender)), // murs : 5 dégâts de moins par coup
    effectiveness: effectivenessOf(mult, hasImmunity(type, defender.types)),
  };
}

/** Bonus fixes des objets sur une attaque. */
export function relicFlat(c: Combat, d: CardDef): number {
  let b = 0;
  if (d.category === 'attaque') {
    if (c.has('energie-booster') && !c.firstAttackDone) b += 8; // Énergie Booster : première attaque du combat
    if (c.has('bonbon-rage') && c.player.hp * 2 <= c.player.maxHp) b += 3; // Bonbon Rage
    if (c.has('photo-dechiree')) b += 3; // Photo Déchirée (Munja)
    if (c.player.powers.typage && c.disguise && d.pokeType === c.player.types[0]) b += 3 * c.player.powers.typage; // Typage (Zorua)
    if (c.player.powers['roi-maudit']) b += 3 * c.player.powers['roi-maudit'] * c.hand.filter((k) => CURSES.includes(k.defId)).length; // Roi des Malédictions
    if (c.has('chaine-pouvoir') && c.attacksTotal % 6 === 5) b += 12; // Chaîne Pouvoir : 6e attaque
  }
  if (c.player.powers.zenith && d.pokeType === 'feu') b += c.player.powers.zenith;
  if (c.player.powers['zenith-plante'] && d.pokeType === 'plante') b += c.player.powers['zenith-plante'];
  if (c.has('plaque-poing') && d.pokeType === 'combat') b += 2;
  if (c.has('plaque-fer') && d.pokeType === 'acier') b += 3;
  if (c.has('plaque-herbe') && d.pokeType === 'plante') b += 2;
  if (c.has('mouchoir-soie') && d.pokeType === 'normal') b += 2;
  if (c.has('plaque-flamme') && d.pokeType === 'feu') b += 2;
  if (c.has('plaque-esprit') && d.pokeType === 'psy') b += 2;
  // Plaques d'Arceus (objets communs) : +3 au type de la plaque
  for (const [id, t] of PLATES) if (t === d.pokeType && c.has(id)) b += 3;
  if (c.has('gant-punch') && /poing|punch/i.test(d.name)) b += 3;
  if (c.has('griffe-rasoir') && d.cost === 0) b += 3;
  if (c.has('rosee-ame') && (d.pokeType === 'psy' || d.pokeType === 'dragon')) b += 3;
  if (c.has('lentille-zoom') && (c.playingCard?.uid ?? 0) >= 100000) b += 3; // carte créée pendant le combat
  if (c.has('metronome')) b += c.attacksThisTurn;
  // Roulette : +2 dégâts par tranche de 100 Pokédollars
  if (c.has('roulette')) b += 2 * Math.floor((c.moneyStart + c.moneyGained) / 100);
  if (c.has('loupe') && d.target === 'tous') b += 2;
  if (c.has('love-ball') && (coopOf(c)?.allyAttacksNow() ?? 0) > 0) b += 3; // Love Ball (multi) : ton allié a déjà attaqué ce tour
  // Plus (Posipi) : la prochaine carte Négapi frappe plus fort
  if (c.duo && !c.nectar && d.duoSide === (c.shinySkin ? 'posipi' : 'negapi') && c.duoBoth()) b += c.duo.plus;
  if (c.fused) b += c.fusedPlus;
  const gem = GEMS[d.pokeType];
  if (gem && c.has(gem) && !c.gemsUsed.has(d.pokeType)) b += 5;
  return b;
}

/** Multiplicateurs des objets sur une attaque. */
export function relicMult(c: Combat, super_: boolean): number {
  let m = 1;
  if (c.has('orbe-vie')) m *= 1.3;
  if (c.has('bandeau-choix')) m *= 1.5;
  if (c.has('lentilscope') && !c.firstAttackDone) m *= 2;
  if (c.has('ceinture-pro') && super_) m *= 1.25;
  return m;
}

/** Pokémon ennemi Dynamax ou Gigamax (tant qu'il n'a pas repris sa taille normale), ou Éthernatos. */
export function isDynaFoe(c: Combat, e: EnemyState): boolean {
  const g = c.gimmickOf(e);
  return (g === 'dynamax' && !e.flags.dynaDone) || g === 'eternatos' || g === 'infinimax';
}

/** Dégâts d'une attaque du joueur, objets compris. */
export function playerDamage(c: Combat, base: number, d: CardDef, t: Fighter) {
  // Cartes de la Nuit Noire : dégâts en plus contre un Pokémon Dynamax / Gigamax
  const dyna = d.effects.find((x): x is Extract<Effect, { kind: 'degats' }> => x.kind === 'degats' && !!x.siDyna);
  if (dyna && 'defId' in t && isDynaFoe(c, t as EnemyState)) base += dyna.siDyna!;
  const r = computeDamage(base + c.relicFlat(d) + (c.zoneRule === 'soleil-noir' ? 3 : 0), c.player, t, d.pokeType); // Soleil Noir (Ultra-Brèche)
  let tech = 1;
  if (c.adaptability && c.player.types.includes(d.pokeType)) tech *= 1.35; // Adaptabilité (Évoli)
  if (d.peauFeerique) tech *= 1.25; // Peau Féerique (Nymphali)
  if (nemesisUp(c, 'porygon')) tech *= 0.75; // Némésis de Porygon : Antivirus
  const amount = Math.floor(r.amount * tech * c.relicMult(r.effectiveness === 'super') * c.fieldMult(d.pokeType, c.has('lunettes-filtre')) + 1e-9);
  if (c.player.evoTalent === 'voltali' && (t.statuses.paralysie ?? 0) > 0) c.achPeak('voltParalyse', amount); // succès Voltali
  if (d.peauFeerique) c.achPeak('peauFeerique', amount); // succès Nymphali
  return { amount, effectiveness: r.effectiveness };
}

/** Dégâts de base d'une carte avant types et statuts (Aura comprise), ou null si elle n'attaque pas. */
export function baseDamage(c: Combat, d: CardDef): number | null {
  const p = c.player;
  for (const e of d.effects) {
    switch (e.kind) {
      case 'degats': {
        const mult = d.effects.find((x): x is Extract<Effect, { kind: 'aura-mult' }> => x.kind === 'aura-mult');
        let base = e.amount + (e.parProtection ? p.block + (p.statuses.clone ?? 0) : 0) + (e.cumul ? c.cumul[baseName(d.name)] ?? 0 : 0) + (e.parCopie ? e.parCopie * c.copiesOf(d) : 0) + (e.parEpuisee ? e.parEpuisee * c.exhaustCount() : 0) + (e.parMalediction ? e.parMalediction * c.curseCount() : 0) + (e.parCadeaux ? e.parCadeaux * c.giftsOpened : 0) + (e.parCharbon ? e.parCharbon * c.coalCount() : 0);
        if (e.seuilEpuisee && c.exhaustCount() >= e.seuilEpuisee.min) base = e.seuilEpuisee.amount;
        if (e.champ && c.terrain?.id === e.champ) base *= 2;
        if (e.facade && c.hasBadStatus()) base *= 2;
        if (e.revanche && p.hpLostEnemyTurn > 0) base *= 2;
        if (e.parSoi) base += (p.statuses[e.parSoi] ?? 0) * (e.parSoiX ?? 1);
        if (e.tir && c.brin.arrows > 0) base += p.statuses.visee ?? 0; // Tir : + Visée avec une Flèche-Plume
        if (e.siAutrePoke && c.otherPokeTurn === c.turn) base += e.siAutrePoke; // Mew
        if (e.siMur && (p.statuses['mur-protection'] || p.statuses['mur-lumiere'])) base += e.siMur; // M. Mime
        if (e.meilleureStat) base += Math.max(0, (p.statuses.defense ?? 0) - (p.statuses.attaque ?? 0)); // Photo-Geyser
        if (e.doubleSiDernierType && c.lastPlayed?.pokeType === e.doubleSiDernierType) base *= 2; // Flamme / Foudre Fusion
        if (e.parEnchant) base += e.parEnchant * (d.enchants?.length ?? (d.enchant ? 1 : 0));
        if (e.parEnchantDistinct) base += e.parEnchantDistinct * c.distinctEnchantsInHand(); // Constellation Tissée
        if (e.parEnchantMain) base += e.parEnchantMain * c.enchantedInHand(); // Tisserand
        if (p.powers['roc-ancestral'] && d.category === 'attaque') base += p.powers['roc-ancestral'] * (d.effects.reduce((t, x) => t + (x.kind === 'perte-pv' ? x.amount : 0), 0) + (e.recul ?? 0)); // Roc Ancestral
        if (e.parTailleDeck) base += e.parTailleDeck * c.deckSize;
        if (e.parPioche) base += e.parPioche * c.drawnTurn;
        if (e.parContrecoup) base += e.parContrecoup * c.recoilAvoided;
        if (e.parArgent) base += e.parArgent * Math.floor((c.moneyStart + c.moneyGained) / 50);
        if (e.parAdaptable) base += e.parAdaptable * c.adaptableCount;
        if (e.parGlitchMain) base += e.parGlitchMain * c.hand.filter((k) => c.glitchDefs.has(k.uid) || cardDef(k.defId, k.upgraded).glitch).length;
        if (e.parTypesMain) base += e.parTypesMain * new Set(c.hand.map((k) => c.def(k).pokeType)).size;
        if (d.category === 'attaque') base += (p.statuses.affutage ?? 0) + (c.has('gants-blancs') && p.statuses['mur-protection'] ? 2 : 0) + ((d.pokeType === 'dragon' || d.pokeType === 'acier') ? p.powers['cristal-adamant'] ?? 0 : 0);
        return base + (e.noAura || (c.crimson && !mult) ? 0 : p.aura * (mult ? mult.amount : 1));
      }
      case 'degats-aura':
        return p.aura * e.mult;
      case 'degats-pv-perdus':
        return e.amount + Math.floor((p.maxHp - p.hp) / e.per) + (c.crimson ? 0 : p.aura);
      case 'tout-ou-rien':
        return p.hp - 1;
      case 'lance-soleil':
        return e.amount;
      case 'concentration':
        return e.amount + (c.crimson ? 0 : p.aura);
    }
  }
  return null;
}

/** Dégâts affichés sur une carte (contre la cible si elle est donnée). */
/** La carte telle qu'elle se résoudra si on la joue maintenant : coût X, chromatique (5 Étincelles), Fil Astral, Toile Onirique. */
export function playDef(c: Combat, card: Card): CardDef {
  let d = c.def(card);
  if (d.xCost) d = scaleX(d, c.costOf(card) + (c.player.powers['surtension'] ?? 0)); // Coût X : × les PA dépensés
  if (c.chromaCharm && !d.keywords?.includes('injouable') && (c.chromaUids.has(card.uid) || (c.player.statuses.etincelle ?? 0) >= 5)) d = c.chromaTransform(d);
  if (c.doubleWoven > 0 && card.defId.includes('tissage:')) d = scaleX(d, 2, true);
  else if (c.doubleEnchanted > 0 && (d.enchant || d.enchants?.length)) d = scaleX(d, 2, true);
  return d;
}

/** Statut posé sur un ennemi, sans effet de bord, avec les règles de pose qui changent sa valeur (aperçu). */
function tempStatus(c: Combat, t: EnemyState, status: string, stacks: number): void {
  let st = status, n = stacks;
  if (n <= 0) return;
  if (c.terrain?.id === 'champ-brumeux' && BAD_STATUSES.includes(st as never)) return;
  if (c.alchemist && st === 'vampigraine') st = 'poison';
  if (st === 'brulure' && c.has('orbe-rouge')) st = 'magma';
  if (st === 'brulure' && c.has('roche-chaude')) n += 1;
  if (st === 'vampigraine' && c.has('grain-miracle')) n += 2;
  const s = t.statuses as Record<string, number>;
  s[st] = (s[st] ?? 0) + n;
}

/** Ce qui change avant le premier coup quand la carte se joue : Étincelles dépensées (carte chromatique),
 *  Relais du Duo Nectar (Poison sur les ennemis), Aura de Riolu Cramoisi changée en Brûlure sur la cible.
 *  Applique ces changements pour l'aperçu et renvoie de quoi tout remettre en place. */
function preparePlay(c: Combat, card: Card, d: CardDef, t: EnemyState | undefined): () => void {
  const p = c.player;
  const pSt = { ...p.statuses }, aura = p.aura, types = p.types, block = p.block;
  const spark = p.statuses.etincelle;
  const tSt = t ? { ...t.statuses } : null, tDis = t?.flags.disguiseBroken;
  if (c.chromaCharm && !d.keywords?.includes('injouable') && !c.chromaUids.has(card.uid) && (spark ?? 0) >= 5) p.statuses.etincelle = spark! - 5;
  const hit = d.effects.find((e): e is Extract<Effect, { kind: 'degats' }> => e.kind === 'degats');
  // Relais du Duo : celui en retrait passe devant avant que la carte ne frappe
  if (c.duo && d.duoSide && d.duoSide !== c.duo.front) {
    const to = c.duoOther(c.duo.front);
    if (c.nectar) { p.types = to === 'posipi' ? ['fee'] : ['poison']; if (t && to === 'negapi') tempStatus(c, t, 'poison', 2 + (c.has('fiole-nectar') ? 1 : 0)); }
    else if (to === 'negapi') p.block += 3; // Entrée en scène de Négapi : +3 Protection
    if (c.has('aimant')) p.block += 3; // Aimant
  }
  // Effets de la carte joués avant son premier coup : statuts (Plasma Primordial, Double Éclosion, Mauvais Sort), Visée doublée
  for (const e of d.effects) {
    if (e.kind === 'degats') break;
    if (e.kind === 'statut' && e.on === 'soi') { const st = p.statuses as Record<string, number>; st[e.status] = (st[e.status] ?? 0) + e.stacks; }
    else if (e.kind === 'statut' && t && (e.on === 'cible' || e.on === 'tous')) tempStatus(c, t, e.status, e.stacks);
    else if (e.kind === 'brindibou' && e.id === 'visee-mult' && (p.statuses.visee ?? 0) > 0) p.statuses.visee = p.statuses.visee! * e.n;
  }
  if (t) {
    if (c.crimson && aura > 0 && hit && !hit.noAura && !c.auraScaling(d)) tempStatus(c, t, 'brulure', aura);
  }
  return () => {
    for (const k of Object.keys(p.statuses)) if (!(k in pSt)) delete (p.statuses as Record<string, number>)[k];
    Object.assign(p.statuses, pSt);
    p.aura = aura; p.types = types; p.block = block;
    if (t && tSt) { t.statuses = tSt; if (tDis === undefined) delete t.flags.disguiseBroken; else t.flags.disguiseBroken = tDis; }
  };
}

/** Dégâts affichés sur une carte (contre la cible si elle est donnée), pour son premier coup. La carte est retirée de la main
 *  pendant le calcul, comme quand elle se résout (Erreur 404, Prisme Évolutif…). */
export function previewCardDamage(c: Combat, card: Card, targetUid?: number): number | null {
  const i = c.hand.indexOf(card);
  if (i >= 0) c.hand.splice(i, 1);
  const t = targetUid !== undefined ? c.enemy(targetUid) : undefined;
  const d = playDef(c, card);
  const restore = preparePlay(c, card, d, t);
  try { return previewCardDamageIn(c, card, targetUid, d); } finally { restore(); if (i >= 0) c.hand.splice(i, 0, card); }
}

function previewCardDamageIn(c: Combat, _card: Card, targetUid: number | undefined, d0: CardDef): number | null {
  let d = d0;
  let base = c.baseDamage(d);
  if (base === null) return null;
  const target = targetUid !== undefined ? c.enemy(targetUid) : undefined;
  const hit = d.effects.find((e): e is Extract<Effect, { kind: 'degats' }> => e.kind === 'degats');
  // Part de l'Aura dans les dégâts de base (les bonus « double si… » ne la doublent pas)
  const auraMult = d.effects.find((x): x is Extract<Effect, { kind: 'aura-mult' }> => x.kind === 'aura-mult');
  const auraPart = hit && !hit.noAura && !(c.crimson && !auraMult) ? c.player.aura * (auraMult ? auraMult.amount : 1) : 0;
  // Mauvais Rêve : ne frappe pas une cible qui n'est pas affaiblie
  if (hit?.siAffaibli && target && !hasAnyStatus(target) && (target.statuses.attaque ?? 0) >= 0 && (target.statuses.defense ?? 0) >= 0) return 0;
  if (hit && target && ((hit.contreStatut && hasAnyStatus(target)) || (hit.contre && stacksOf(target, hit.contre) > 0))) base = (base - auraPart) * 2 + auraPart;
  if (hit && target && (hit.jugement || hit.typeDernier) && c.lastPlayed) d = { ...d, pokeType: c.lastPlayed.pokeType }; // Jugement copié
  if (hit && target && d.category === 'attaque' && c.player.powers['amour-fou'] && (target.statuses.attraction ?? 0) > 0) base += 3 * c.player.powers['amour-fou']; // Amour Fou
  if (hit?.parStatut && target) base += stacksOf(target, hit.parStatut) * (hit.parStatutX ?? 1);
  if (hit?.attaqueCible && target) base += Math.max(0, target.statuses.attaque ?? 0) * (hit.attaqueCibleX ?? 1) - (c.player.statuses.attaque ?? 0); // Tricherie
  if (hit?.siIntentAttaque && target && target.intent.damage !== undefined) base += hit.siIntentAttaque - hit.amount; // Coup Bas
  if (hit?.siCopieEnMain && c.hand.some((k) => c.isCopy(k))) base += hit.siCopieEnMain - hit.amount; // Double Jeu
  if (hit?.bonusSiStatut && target && hasAnyStatus(target)) base += hit.bonusSiStatut; // Lame Nocturne
  if (hit?.parAttaqueCible && target) base += Math.max(0, target.statuses.attaque ?? 0) * hit.parAttaqueCible;
  if (hit?.doubleSiStatut && target && stacksOf(target, hit.doubleSiStatut) > 0) base *= 2; // Poursuite
  if (hit?.doubleSiFrappe && target && target.attackedTurn !== undefined && target.attackedTurn >= c.turn - 1) base *= 2; // Représailles
  if (hit?.multParStatut && target) base *= 1 + stacksOf(target, hit.multParStatut); // Supercherie
  if (hit?.doubleSiBlesse && target && target.hp * 2 < target.maxHp) base *= 2; // Croc Fatal
  if (hit?.jugement && target && typeMultiplier(d.pokeType, target.types) < 2) base *= 2; // Jugement : toujours super efficace
  if (hit) base += c.babyBonus(hit);
  if (!target) {
    // Sans cible : bonus de type et statuts du joueur seulement
    let dmg = Math.max(0, base + c.relicFlat(d) + (c.player.statuses.attaque ?? 0) + (c.player.mueAttaque ? (c.player.statuses.mue ?? 0) * c.player.mueAttaque : 0));
    if (c.player.types.includes(d.pokeType)) dmg *= SAME_TYPE_BONUS;
    if (c.adaptability && c.player.types.includes(d.pokeType)) dmg *= 1.35;
    if (d.peauFeerique) dmg *= 1.25;
    if (nemesisUp(c, 'porygon')) dmg *= 0.75;
    if ((c.player.statuses.brulure ?? 0) > 0) dmg *= 0.75;
    return Math.floor(Math.floor(dmg + 1e-9) * c.relicMult(false) + 1e-9);
  }
  let amount = c.playerDamage(base, d, target).amount;
  if (hit?.minDegats) amount = Math.max(amount, hit.minDegats); // Tricherie
  // Talents de gardien qui réduisent les dégâts (aperçu, sans effet de bord)
  const g = c.gimmickOf(target);
  if (g === 'cuirasse' && target.flags.cuirasse !== c.turn) amount = Math.floor(amount / 2);
  if (g === 'fantome-inconnu' && (target.flags.touches ?? 0) < 3) amount = Math.floor(amount / 2);
  if (g === 'reine' && c.aliveEnemies().some((x) => x !== target)) amount = Math.floor(amount / 2);
  if (g === 'multiecaille' && target.hp >= target.maxHp) amount = Math.floor(amount / 2);
  if (g === 'torche' && d.pokeType === 'feu') amount = Math.floor(amount / 2);
  return zoneGuard(c, target, amount, false);
}

/** Nombre de fois que la carte va se jouer (Photocopie, Double Crème, Inspiration, Écho). */
function playReps(c: Combat, card: Card, d: CardDef): number {
  let reps = c.doubleNext > 0 && !d.effects.some((e) => e.kind === 'double-jeu') ? 2 : 1;
  const dc = c.player.powers['crem-double'] ?? 0;
  if (dc && c.cardsThisTurn === 0 && !d.effects.some((e) => e.kind === 'pouvoir' && e.power === 'crem-double')) reps += dc;
  if (c.inspireActive && !d.effects.some((e) => e.kind === 'inspiration')) reps += 1;
  if (d.keywords?.includes('echo') && !c.echoed.has(card.uid)) reps += 1;
  return reps;
}

/** Aperçu complet sur une cible, coup par coup comme à la résolution : l'Aura ne compte qu'au premier coup, les statuts
 *  posés à chaque coup (Brûlure, Marque…) comptent pour les suivants, Abri / Mue / Déguisement annulent un coup,
 *  et la carte peut être jouée plusieurs fois. */
export function previewOn(c: Combat, card: Card, targetUid: number): { perHit: number; hits: string; total: number; eff: 'super' | 'normal' | 'faible' | 'immunite'; blocked: number; seq?: number[] } | null {
  const t = c.enemy(targetUid);
  if (!t) return null;
  const d = playDef(c, card);
  const hit = d.effects.find((e): e is Extract<Effect, { kind: 'degats' }> => e.kind === 'degats');
  const i = c.hand.indexOf(card);
  if (i >= 0) c.hand.splice(i, 1);
  const restore = preparePlay(c, card, d, t);
  const abri = t.statuses.abri, mue = t.statuses.mue;
  try {
    // Nombre de coups comme à la résolution (Coup Fulgurant, Tempête Plasma, Danse Trompeuse…)
    const n = !hit ? 1 : (hit.hitsParSoi ? Math.floor((c.player.statuses[hit.hitsParSoi] ?? 0) / (hit.hitsParSoiPer ?? 1)) : 0) + (hit.hitsParJouees ? c.cardsThisTurn : 0) + (hit.hitsParPioche ? c.drawnTurn : 0)
      + (hit.parPosipi ? (c.duo?.posipiTurn ?? 0) : hit.hitsSiDeguise && c.disguise ? hit.hitsSiDeguise : hit.hitsSiStatut && stacksOf(t, hit.hitsSiStatut.status) > 0 ? hit.hitsSiStatut.hits : (hit.hits ?? 1));
    const hits = hit?.hitsMax && hit.hitsMax !== n ? `${n}-${hit.hitsMax}` : String(n);
    const reps = hit ? playReps(c, card, d) : 1;
    const seq: number[] = [];
    let blk = t.block;
    for (let r = 0; r < reps; r++) for (let k = 0; k < Math.max(1, n); k++) {
      const a = c.player.aura;
      if (k > 0) c.player.aura = 0; // l'Aura ne s'ajoute qu'au premier coup de chaque passage
      let v = previewCardDamageIn(c, card, targetUid, d);
      c.player.aura = k > 0 ? a : c.player.powers['coeur-aura'] ? Math.floor(a / 2) : 0;
      if (v === null) return null;
      if (n === 0) { v = 0; seq.push(0); break; }
      // Déguisement (Mimiqui) : le premier coup se brise dessus (zoneGuard le compte déjà à 0), les suivants passent
      if (c.gimmickOf(t) === 'deguisement' && !t.flags.disguiseBroken) { t.flags.disguiseBroken = 1; v = 0; }
      if (v > 0 && (t.statuses.abri ?? 0) > 0) { t.statuses.abri!--; v = 0; }
      if (v > blk && (t.statuses.mue ?? 0) > 0) { t.statuses.mue!--; v = blk; }
      blk = Math.max(0, blk - v);
      seq.push(v);
      if (hit?.parCoup) tempStatus(c, t, hit.parCoup.status, hit.parCoup.stacks);
      for (const pc of hit?.parCoupFusion ?? []) tempStatus(c, t, pc.status, pc.stacks);
    }
    const total = seq.reduce((x, y) => x + y, 0);
    const mult = typeMultiplier(d.pokeType, t.types);
    const eff = effectivenessOf(mult, hasImmunity(d.pokeType, t.types));
    const uniform = seq.every((x) => x === seq[0]);
    return { perHit: seq[0] ?? 0, hits: reps > 1 && uniform ? String(seq.length) : hits, total, eff, blocked: Math.min(t.block, total), ...(uniform ? {} : { seq }) };
  } finally {
    if (abri === undefined) delete t.statuses.abri; else t.statuses.abri = abri;
    if (mue === undefined) delete t.statuses.mue; else t.statuses.mue = mue;
    restore();
    if (i >= 0) c.hand.splice(i, 0, card);
  }
}

/** Dégâts par coup annoncés par l'intention d'un ennemi. */
/** Dégâts (par coup) d'une capacité précise de l'ennemi, tels qu'ils te toucheront. */
export function previewMoveDamage(c: Combat, e: EnemyState, m: EnemyMove): number | null {
  if (m.damage === undefined) return null;
  if (c.chained(e)) return 0;
  return enemyHitPreview(c, e, m, afterTickStatuses(c, e), c.player);
}

/** Statuts de l'ennemi au moment où il frappera : la Brûlure (et le Magma) baissent de 1 au début de son tour,
 *  donc une Brûlure à 1 ne réduira plus ses dégâts. */
function afterTickStatuses(c: Combat, e: EnemyState): EnemyState {
  const st = { ...e.statuses };
  for (const k of ['brulure', 'magma'] as const) {
    if ((st[k] ?? 0) > 0 && !c.player.powers['brasier-eternel']) { st[k] = st[k]! - 1; if (!st[k]) delete st[k]; }
  }
  return { ...e, statuses: st } as EnemyState;
}

/** Dégâts d'un coup ennemi tels qu'ils seront vraiment infligés : terrain et météo, résistance (Ballon…),
 *  gardien gelé (dégâts divisés par deux). */
function enemyHitPreview(c: Combat, e: EnemyState, m: EnemyMove, atk: EnemyState, def: Fighter): number {
  return withMoveField(c, m, () => enemyHitPreviewIn(c, e, m, atk, def));
}

/** La capacité installe une météo ou un champ juste avant de frapper (Raz-de-Marée, Éruption Sacrée…) :
 *  calcule comme si ce terrain était déjà là, puis remet tout en place. */
export function withMoveField<T>(c: Combat, m: EnemyMove, fn: () => T): T {
  if (!m.meteo) return fn();
  const w = c.weather, t = c.terrain;
  if (isWeather(m.meteo)) c.weather = { id: m.meteo, turns: FIELD_TURNS } as typeof c.weather;
  else c.terrain = { id: m.meteo, turns: FIELD_TURNS } as typeof c.terrain;
  try { return fn(); } finally { c.weather = w; c.terrain = t; }
}

function enemyHitPreviewIn(c: Combat, e: EnemyState, m: EnemyMove, atk: EnemyState, def: Fighter): number {
  const type = m.pokeType ?? 'normal';
  const frozenBoss = c.boss && (e.statuses.gel ?? 0) >= 3;
  const base = frozenBoss ? Math.floor(m.damage! / 2) : m.damage!;
  let a = Math.floor(computeDamage(base + c.moveBonus(e, m), atk, def, type).amount * c.fieldMult(type, c.has('lunettes-filtre')));
  if (c.resists.has(type)) a = Math.floor(a / 2);
  return a;
}

/** Champion : dégâts par coup de chacune de ses cartes, en tenant compte des effets des cartes jouées avant (Peur, Attaque…). */
export function previewChampionDamages(c: Combat, e: EnemyState): (number | null)[] {
  const moves = [e.intent, ...(e.extraIntents ?? [])];
  const atk = afterTickStatuses(c, e);
  const def = { ...c.player, statuses: { ...c.player.statuses } } as typeof c.player;
  return moves.map((m) => {
    const out = m.damage === undefined || c.chained(e) ? (m.damage === undefined ? null : 0)
      : enemyHitPreview(c, e, m, atk, def);
    if (m.playerStatus) def.statuses[m.playerStatus.status] = (def.statuses[m.playerStatus.status] ?? 0) + m.playerStatus.stacks;
    if (m.selfStatus) atk.statuses[m.selfStatus.status] = (atk.statuses[m.selfStatus.status] ?? 0) + m.selfStatus.stacks;
    return out;
  });
}

/** Champion Zeraora : PV que tu perdras par ses Marques, carte par carte (chaque Marque posée te fait perdre ta Marque totale). */
export function previewChampionMarkLoss(c: Combat, e: EnemyState): number[] {
  let m = c.player.statuses.marque ?? 0;
  return [e.intent, ...(e.extraIntents ?? [])].map((x) => {
    if (x.playerStatus?.status !== 'marque' || c.chained(e)) return 0;
    m += x.playerStatus.stacks;
    return m;
  });
}

export function previewIntentDamage(c: Combat, e: EnemyState): number | null {
  return previewMoveDamage(c, e, e.intent);
}

/** Dégâts en plus d'une capacité ennemie : montée en puissance, Jackpot (par tranche de 10 ₽ du joueur). */
export function moveBonus(c: Combat, e: EnemyState, m: EnemyMove): number {
  return (c.zoneRule === 'soleil-noir' && m.damage !== undefined ? 3 : 0)
    + (m.bonusAttaque ? Math.max(0, e.statuses.attaque ?? 0) : 0) + (m.bonusDefense ? Math.max(0, e.statuses.defense ?? 0) : 0) // Gladius Maximus, Aegis Maxima
    + (c.ascDmg && m.damage ? Math.round(m.damage * c.ascDmg) : 0) // Ascension
    + (m.escalate ? (e.flags[m.id] ?? 0) * m.escalate : 0) + (m.perMoney ? m.perMoney * Math.floor((c.moneyStart + c.moneyGained) / (m.moneyStep ?? 10)) : 0);
}

/** Talents des gardiens des nouvelles zones qui réduisent les dégâts reçus (aperçu si `apply` est faux). */
export function zoneGuard(c: Combat, t: EnemyState, amount: number, apply: boolean): number {
  const g = c.gimmickOf(t);
  if (t.flags.vanished) return 0; // Disparition (Giratina) : intouchable
  // Frénésie (Hachécateur) : immunisé tant qu'un Baume ne l'a pas apaisé
  if (frenzied(c, t)) return 0;
  if (g === 'forme-parfaite') amount = Math.floor(amount * 0.85); // Zygarde Forme Parfaite
  if (g === 'infinimax' && c.dynaTurns <= 0) amount = Math.floor(amount * 0.5); // Éthernatos Infinimax : seul le Dynamax le blesse vraiment
  if (g === 'prisme-armure') amount = Math.floor(amount * 0.75);
  if (g === 'dynamax' && !t.flags.dynaDone) amount = Math.floor(amount * 0.7);
  if (g === 'deguisement' && !t.flags.disguiseBroken && amount > 0) {
    if (apply) { t.flags.disguiseBroken = 1; c.events.push({ type: 'enemy-move', uid: t.uid, name: 'Le déguisement se brise !' }); }
    return 0;
  }
  return amount;
}

/** Bonus de dégâts liés au Bébé Kangourex (s'il est debout). */
export function babyBonus(c: Combat, e: Extract<Effect, { kind: 'degats' }>): number {
  const f = c.player.familiar;
  if (!f || f.hp <= 0) return 0;
  return (e.siBebe ?? 0) + (e.parBebe ? f.power * e.parBebe : 0) + (e.parBebePvMax ? f.maxHp : 0);
}

/** Ce que fera le Bébé à la fin du tour : dégâts par coup et nombre de coups (pour l'affichage). */
export function babyPlan(c: Combat): { dmg: number; times: number } | null {
  const f = c.player.familiar;
  if (!f || f.hp <= 0) return null;
  return { dmg: Math.max(0, f.power + (c.player.statuses.attaque ?? 0)), times: (f.mega ? 2 : 1) + (c.player.powers['amour-filial'] ?? 0) };
}

import { wallCut } from './statuses/walls';
import { frenzied } from './zones4';
import { CURSES, cardDef } from '../../data/cards';
// Dégâts : calcul pur d'un coup, bonus des objets, prévisualisations affichées sur les cartes et les intentions.
import { SAME_TYPE_BONUS, effectivenessOf, hasImmunity, typeMultiplier, type PokeType } from '../types';
import type { Fighter, EnemyState } from './types';
import type { Combat } from './engine';
import { applyDamageModifiers } from './statuses';
import type { CardDef, Effect, Card, EnemyMove } from '../model';
import { PLATES, GEMS } from './constants';
import { baseName, hasAnyStatus, stacksOf } from './utils';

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
        if (e.parEnchant) base += e.parEnchant * (d.enchants?.length ?? (d.enchant ? 1 : 0));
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
export function previewCardDamage(c: Combat, card: Card, targetUid?: number): number | null {
  const d = c.def(card);
  let base = c.baseDamage(d);
  if (base === null) return null;
  const target = targetUid !== undefined ? c.enemy(targetUid) : undefined;
  const hit = d.effects.find((e): e is Extract<Effect, { kind: 'degats' }> => e.kind === 'degats');
  // Mauvais Rêve : ne frappe pas une cible qui n'est pas affaiblie
  if (hit?.siAffaibli && target && !hasAnyStatus(target) && (target.statuses.attaque ?? 0) >= 0 && (target.statuses.defense ?? 0) >= 0) return 0;
  if (hit?.contreStatut && target && hasAnyStatus(target)) base += hit.amount;
  if (hit?.contre && target && stacksOf(target, hit.contre) > 0) base += hit.amount;
  if (hit?.parStatut && target) base += stacksOf(target, hit.parStatut) * (hit.parStatutX ?? 1);
  if (hit?.attaqueCible && target) base += Math.max(0, target.statuses.attaque ?? 0) * (hit.attaqueCibleX ?? 1) - (c.player.statuses.attaque ?? 0); // Tricherie
  if (hit?.siIntentAttaque && target && target.intent.damage !== undefined) base += hit.siIntentAttaque - hit.amount; // Coup Bas
  if (hit?.siCopieEnMain && c.hand.some((k) => c.isCopy(k))) base += hit.siCopieEnMain - hit.amount; // Double Jeu
  if (hit?.bonusSiStatut && target && hasAnyStatus(target)) base += hit.bonusSiStatut; // Lame Nocturne
  if (hit?.parAttaqueCible && target) base += Math.max(0, target.statuses.attaque ?? 0) * hit.parAttaqueCible;
  if (hit?.doubleSiStatut && target && (target.statuses[hit.doubleSiStatut] ?? 0) > 0) base *= 2; // Poursuite
  if (hit?.doubleSiFrappe && target && target.attackedTurn !== undefined && target.attackedTurn >= c.turn - 1) base *= 2; // Représailles
  if (hit?.multParStatut && target) base *= 1 + (target.statuses[hit.multParStatut] ?? 0); // Supercherie
  if (hit) base += c.babyBonus(hit);
  if (!target) {
    // Sans cible : bonus de type et statuts du joueur seulement
    let dmg = Math.max(0, base + c.relicFlat(d) + (c.player.statuses.attaque ?? 0) + (c.player.mueAttaque ? (c.player.statuses.mue ?? 0) * c.player.mueAttaque : 0));
    if (c.player.types.includes(d.pokeType)) dmg *= SAME_TYPE_BONUS;
    if (c.adaptability && c.player.types.includes(d.pokeType)) dmg *= 1.35;
    if (d.peauFeerique) dmg *= 1.25;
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

/** Aperçu complet sur une cible : dégâts par coup, nombre de coups, efficacité, et Protection qui absorbera. */
export function previewOn(c: Combat, card: Card, targetUid: number): { perHit: number; hits: string; total: number; eff: 'super' | 'normal' | 'faible' | 'immunite'; blocked: number } | null {
  const per = c.previewCardDamage(card, targetUid);
  const t = c.enemy(targetUid);
  if (per === null || !t) return null;
  const d = c.def(card);
  const hit = d.effects.find((e): e is Extract<Effect, { kind: 'degats' }> => e.kind === 'degats');
  // Nombre de coups comme à la résolution (Coup Fulgurant, Tempête Plasma, Danse Trompeuse…)
  const n = !hit ? 1 : (hit.hitsParSoi ? Math.floor((c.player.statuses[hit.hitsParSoi] ?? 0) / (hit.hitsParSoiPer ?? 1)) : 0) + (hit.hitsParJouees ? c.cardsThisTurn : 0) + (hit.hitsParPioche ? c.drawnTurn : 0)
    + (hit.parPosipi ? (c.duo?.posipiTurn ?? 0) : hit.hitsSiDeguise && c.disguise ? hit.hitsSiDeguise : hit.hitsSiStatut && stacksOf(t, hit.hitsSiStatut.status) > 0 ? hit.hitsSiStatut.hits : (hit.hits ?? 1));
  const hits = hit?.hitsMax && hit.hitsMax !== n ? `${n}-${hit.hitsMax}` : String(n);
  const mult = typeMultiplier(d.pokeType, t.types);
  const eff = effectivenessOf(mult, hasImmunity(d.pokeType, t.types));
  const total = per * n;
  return { perHit: per, hits, total, eff, blocked: Math.min(t.block, total) };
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
    + (m.escalate ? (e.flags[m.id] ?? 0) * m.escalate : 0) + (m.perMoney ? m.perMoney * Math.floor((c.moneyStart + c.moneyGained) / 10) : 0);
}

/** Talents des gardiens des nouvelles zones qui réduisent les dégâts reçus (aperçu si `apply` est faux). */
export function zoneGuard(c: Combat, t: EnemyState, amount: number, apply: boolean): number {
  const g = c.gimmickOf(t);
  if (t.flags.vanished) return 0; // Disparition (Giratina) : intouchable
  // Frénésie (Hachécateur) : immunisé tant qu'un Baume ne l'a pas apaisé
  if (frenzied(c, t)) return 0;
  if (g === 'forme-parfaite') amount = Math.floor(amount * 0.75); // Zygarde Forme Parfaite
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

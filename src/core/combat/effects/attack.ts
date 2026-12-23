// Effets d'attaque : dégâts (simples, multi-coups, selon l'Aura ou les PV perdus), détonation, frappes différées.
import type { EffectHandlers } from './types';
import { baseName, hasAnyStatus, stacksOf } from '../utils';
import { cardDef } from '../../../data/cards';
import { typeMultiplier } from '../../types';
import { afterShot, shotBonus } from '../brindibou';

export const ATTACK_EFFECTS: EffectHandlers = {
  degats: (c, eff, d, target, p) => {
    const hits = (eff.hitsParSoi ? Math.floor((c.player.statuses[eff.hitsParSoi] ?? 0) / (eff.hitsParSoiPer ?? 1)) : 0) + (eff.hitsParJouees ? c.cardsThisTurn : 0) + (eff.hitsParPioche ? c.drawnTurn : 0) + (eff.parPosipi ? (c.duo?.posipiTurn ?? 0) : eff.hitsSiDeguise && c.disguise ? eff.hitsSiDeguise : eff.hitsMax ? c.rng.int(eff.hits ?? 1, eff.hitsMax) : eff.hitsSiStatut && target && stacksOf(target, eff.hitsSiStatut.status) > 0 ? eff.hitsSiStatut.hits : (eff.hits ?? 1));
    let base = eff.amount + (eff.parProtection ? p.block + (p.statuses.clone ?? 0) : 0) + (eff.cumul ? c.cumul[baseName(d.name)] ?? 0 : 0) + (eff.parCopie ? eff.parCopie * c.copiesOf(d) : 0) + (eff.parEpuisee ? eff.parEpuisee * c.exhaustCount() : 0) + (eff.parMalediction ? eff.parMalediction * c.curseCount() : 0) + (eff.parCadeaux ? eff.parCadeaux * c.giftsOpened : 0) + (eff.parCharbon ? eff.parCharbon * c.coalCount() : 0);
    if (eff.seuilEpuisee && c.exhaustCount() >= eff.seuilEpuisee.min) base = eff.seuilEpuisee.amount;
    if (eff.champ && c.terrain?.id === eff.champ) base *= 2;
    if (eff.facade && c.hasBadStatus()) base *= 2;
    if (eff.revanche && p.hpLostEnemyTurn > 0) base *= 2;
    if (eff.parSoi) base += (p.statuses[eff.parSoi] ?? 0) * (eff.parSoiX ?? 1);
    if (eff.siAutrePoke && c.otherPokeTurn === c.turn) base += eff.siAutrePoke; // Mew
    if (eff.siMur && (p.statuses['mur-protection'] || p.statuses['mur-lumiere'])) base += eff.siMur; // M. Mime
    if (eff.meilleureStat) base += Math.max(0, (p.statuses.defense ?? 0) - (p.statuses.attaque ?? 0)); // Photo-Geyser : la Défense si elle est meilleure
    if (eff.doubleSiDernierType && c.lastPlayed?.pokeType === eff.doubleSiDernierType) base *= 2; // Flamme / Foudre Fusion
    // Jugement copié : le type de ta dernière carte, toujours super efficace
    if ((eff.jugement || eff.typeDernier) && c.lastPlayed) d = { ...d, pokeType: c.lastPlayed.pokeType };
    if (eff.parEnchant) base += eff.parEnchant * (d.enchants?.length ?? (d.enchant ? 1 : 0)); // Tempête de Soie
    if (eff.parEnchantDistinct) base += eff.parEnchantDistinct * c.distinctEnchantsInHand(); // Constellation Tissée
    if (eff.parTailleDeck) base += eff.parTailleDeck * c.deckSize; // Évo-Chardasso
    if (eff.parAdaptable) base += eff.parAdaptable * c.adaptableCount; // Retour Affectueux
    if (eff.parGlitchMain) base += eff.parGlitchMain * c.hand.filter((k) => c.glitchDefs.has(k.uid) || cardDef(k.defId, k.upgraded).glitch).length; // Mew Glitch
    if (eff.parTypesMain) base += eff.parTypesMain * new Set(c.hand.map((k) => c.def(k).pokeType)).size; // Prisme Évolutif
    // Roc Ancestral (Caninos d'Hisui) : le contrecoup de la carte s'ajoute à ses dégâts
    if (p.powers['roc-ancestral'] && d.category === 'attaque') base += p.powers['roc-ancestral'] * (d.effects.reduce((t, e) => t + (e.kind === 'perte-pv' ? e.amount : 0), 0) + (eff.recul ?? 0));
    if (eff.parContrecoup) base += eff.parContrecoup * c.recoilAvoided; // Caninos d'Hisui
    if (eff.parPioche) base += eff.parPioche * c.drawnTurn; // Évoli : cartes piochées ce tour
    if (eff.parArgent) base += eff.parArgent * Math.floor((c.moneyStart + c.moneyGained) / 50); // Jackpot copié : selon tes ₽
    if (eff.parEnchantMain) base += eff.parEnchantMain * c.enchantedInHand(); // Tisserand
    if (d.category === 'attaque') base += (p.statuses.affutage ?? 0) + (c.has('gants-blancs') && p.statuses['mur-protection'] ? 2 : 0) + ((d.pokeType === 'dragon' || d.pokeType === 'acier') ? p.powers['cristal-adamant'] ?? 0 : 0); // Charge, Gants Blancs, Cristal Adamant
    // Tir (Brindibou) : avec une Flèche-Plume, la Visée s'ajoute aux dégâts
    const shot = eff.tir ? c.brin.arrows > 0 : false;
    if (shot) base += shotBonus(c);
    let dealt = 0;
    let recoil = false;
    const hitUids = new Set<number>();
    for (let i = 0; i < hits && c.phase === 'joueur'; i++) {
      let targets = c.targetsFor(d, target);
      // Tri-Morsure / Triple Salve copiées : chaque coup vise un ennemi encore épargné
      if (eff.ciblesDifferentes) { const pool = c.aliveEnemies().filter((e) => !hitUids.has(e.uid)); const pick = pool.length ? c.rng.pick(pool) : c.aliveEnemies()[0]; targets = pick ? [pick] : []; if (pick) hitUids.add(pick.uid); }
      if (!targets.length) break;
      let bonus = 0;
      if (eff.noAura) c.cardAuraUsed = true;
      else bonus = c.auraFor(d, targets);
      for (const t of targets) {
        if (eff.siAffaibli && !hasAnyStatus(t) && (t.statuses.attaque ?? 0) >= 0 && (t.statuses.defense ?? 0) >= 0) { c.events.push({ type: 'player-move', name: 'La cible n’est pas affaiblie' }); continue; }
        const sv = (id: string) => (t.statuses[id as keyof typeof t.statuses] ?? 0) + (id === 'brulure' ? t.statuses.magma ?? 0 : 0); // le Magma compte comme de la Brûlure
        let b = (eff.contreStatut && hasAnyStatus(t)) || (eff.contre && sv(eff.contre) > 0) ? base * 2 : base;
        if (eff.parStatut) b += sv(eff.parStatut) * (eff.parStatutX ?? 1);
        b += c.babyBonus(eff);
        if (eff.recul && t.block > 0) recoil = true;
        c.nonLethal = !!eff.nonLetal;
        // Tricherie (Zorua) : l'Attaque de la cible remplace la tienne
        const cheat = eff.attaqueCible ? Math.max(0, t.statuses.attaque ?? 0) * (eff.attaqueCibleX ?? 1) - (p.statuses.attaque ?? 0) : 0;
        if (eff.siIntentAttaque && t.intent.damage !== undefined) b += eff.siIntentAttaque - eff.amount; // Coup Bas
        if (eff.siCopieEnMain && c.hand.some((k) => c.isCopy(k))) b += eff.siCopieEnMain - eff.amount; // Double Jeu
        if (eff.bonusSiStatut && hasAnyStatus(t)) b += eff.bonusSiStatut; // Lame Nocturne
        if (eff.parAttaqueCible) b += Math.max(0, t.statuses.attaque ?? 0) * eff.parAttaqueCible; // Riposte Sournoise
        if (d.category === 'attaque' && p.powers['amour-fou'] && (t.statuses.attraction ?? 0) > 0) b += 3 * p.powers['amour-fou']; // Amour Fou (Lucario Féerique)
        let hitDmg = b + bonus + cheat;
        if (eff.doubleSiStatut && sv(eff.doubleSiStatut) > 0) hitDmg *= 2; // Poursuite
        if (eff.doubleSiFrappe && t.attackedTurn !== undefined && t.attackedTurn >= c.turn - 1) hitDmg *= 2; // Représailles
        if (eff.multParStatut) hitDmg *= 1 + sv(eff.multParStatut); // Supercherie
        if (eff.doubleSiBlesse && t.hp * 2 < t.maxHp) hitDmg *= 2; // Croc Fatal
        if (eff.jugement && typeMultiplier(d.pokeType, t.types) < 2) hitDmg *= 2; // Jugement : toujours super efficace
        c.minHit = eff.minDegats ?? 0;
        dealt += c.strike(t, hitDmg, d);
        c.minHit = 0;
        c.nonLethal = false;
        if (d.target === 'aleatoire') c.lastRandomHit = t;
        if (eff.peurChance && t.hp > 0 && (eff.peurChance >= 1 || c.rng.next() < eff.peurChance)) c.addStatus(t, t.uid, 'peur', 1);
        // Statut à chaque coup sur l'ennemi touché (passe par l'effet « statut » : Pic Venin, etc. s'appliquent)
        if (eff.parCoup && t.hp > 0) c.resolve({ kind: 'statut', status: eff.parCoup.status, stacks: eff.parCoup.stacks, on: 'cible' }, d, t);
        for (const pc of eff.parCoupFusion ?? []) if (t.hp > 0) c.resolve({ kind: 'statut', status: pc.status, stacks: pc.stacks, on: 'cible' }, d, t);
      }
    }
    if (shot) c.achPeak('brinTirDmg', dealt);
    if (eff.tir && c.phase !== 'defaite') afterShot(c, target, shot); // la Flèche se plante : cible Clouée
    if (eff.drainTotal) c.healPlayer(dealt); // Rayon Spectral copié
    else if (eff.drain) c.healPlayer(Math.floor(dealt / 2));
    if (recoil && (c.phase === 'joueur' || c.phase === 'victoire')) { // le recul s'applique même si la carte a fini le combat
      if (c.rockHead) c.avoidRecoil(); else c.loseHp(p, 'player', eff.recul!, 'carte'); }
  },
  'degats-aura': (c, eff, d, target, p) => {
    const t = c.targetsFor(d, target)[0];
    const aura = p.aura;
    if (eff.consume !== false) c.takeAura();
    else c.cardAuraUsed = true; // ne consomme pas, mais ne s'ajoute pas une deuxième fois
    if (t) c.strike(t, aura * eff.mult, d);
  },
  'degats-pv-perdus': (c, eff, d, target, p) => {
    const t = c.targetsFor(d, target)[0];
    const base = eff.amount + Math.floor((p.maxHp - p.hp) / eff.per) + (t ? c.auraFor(d, [t]) : c.takeAura());
    if (t) c.strike(t, base, d);
  },
  'tout-ou-rien': (c, _eff, d, target, p) => {
    const t = c.targetsFor(d, target)[0];
    const base = p.hp - 1;
    if (t) c.strike(t, base, d);
    if (c.phase === 'joueur') c.loseHp(p, 'player', p.hp - 1, 'carte');
  },
  'casse-protection': (c, _eff, d, target) => {
    for (const t of d.target === 'tous' ? c.aliveEnemies() : target ? [target] : []) {
      if (t.block <= 0) continue;
      t.block = 0;
      c.events.push({ type: 'break', target: t.uid });
    }
  },
  'degats-differes': (c, eff, _d, target) => {
    if (target) { c.delayed.push({ uid: target.uid, amount: eff.amount, name: eff.name }); c.events.push({ type: 'player-move', name: `${eff.name ?? 'Prescience'} : ${eff.amount} dégâts au prochain tour` }); }
  },
  detonation: (c, eff, d, target, p) => {
    for (const t of d.target === 'tous' ? c.aliveEnemies() : target ? [target] : []) {
      const withMagma = eff.status === 'brulure';
      const v = (t.statuses[eff.status] ?? 0) + (withMagma ? t.statuses.magma ?? 0 : 0);
      if (v <= 0) continue;
      delete t.statuses[eff.status];
      if (withMagma) delete t.statuses.magma; // le Magma explose comme la Brûlure
      c.achAdd('detonation');
      const per = eff.per + (p.powers['feu-enfer'] ?? 0); // Feu d'Enfer
      c.achPeak('detonationDmg', v * per);
      c.strike(t, v * per, d);
      if (p.powers['feu-enfer'] && t.hp > 0) c.addStatus(t, t.uid, 'brulure', 2 * p.powers['feu-enfer']);
      if (eff.garde) c.gainBlock(c.player, 'player', v * eff.garde); // garde : Protection par point consommé
      if (eff.paSi !== undefined && v > eff.paSi) c.changeEnergy(1, d.name.replace(/\+$/, '')); // Détonation Énergétique
    }
    c.checkEnd();
  },
  'lance-soleil': (c, eff, d, target) => {
    // Au soleil (Zénith, Soleil Intense), le rayon part tout de suite ; sinon il se charge jusqu'au prochain tour
    const w = c.weather?.id;
    if (w === 'zenith' || w === 'soleil-intense') return c.resolve({ kind: 'degats', amount: eff.amount }, d, target);
    c.pendingSolar.push({ amount: eff.amount, d });
    c.events.push({ type: 'player-move', name: 'Lance-Soleil se charge…' });
  },
  concentration: (c, eff, d, target) => {
    const t = target ?? c.aliveEnemies()[0];
    if (!t) return;
    const bonus = c.auraFor(d, [t]);
    c.focus = { d, uid: t.uid };
    c.player.statuses.concentration = eff.amount + bonus;
    c.events.push({ type: 'status', target: 'player', status: 'concentration', stacks: eff.amount + bonus });
  },
  'auto-degats': (c, eff, _d, _target, p) => {
    c.dealDamage(p, 'player', eff.amount, 'normal');
  },
};

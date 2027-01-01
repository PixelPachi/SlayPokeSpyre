// Cartes : coût, jouabilité, jouer une carte, pioche, choix, baies, PA.
import { REVANCHE_ID, nextRancune } from '../../data/cards-quetes';
import { bake } from './cremy';
import { zeraoraCardPlayed } from './zeraora';
import { addPlumes, brindibouHit, observedDiscard, PLUME_ID } from './brindibou';
import { poser } from './cremy';
import { zoneGuard } from './damage';
import type { Combat } from './engine';
import { Rng } from '../rng';
import { mementoPicked } from './neutres-plus';
import type { CardDef, Card, DuoSide, Effect, StatusId } from '../model';
import { cardDef, scaleX, scaleValues, CARD_DEFS, CURSES, enchantId, isBadEgg, withEnchantBonus } from '../../data/cards';
import { MAX_TAGS, TAG_COLORS, TRAME_EXCLUDE, WEAVE_FX } from '../../data/tissage';
import { ENEMY_DEFS } from '../../data/enemies';
import { copyDef, copyId } from '../../data/copies';
import { technicien, baseName, hasAnyStatus } from './utils';
/** Effets qui comptent encore après la victoire (ils changent tes PV ou tes Pokédollars pour la suite de la run). */
const AFTER_WIN = new Set(['perte-pv', 'perte-pv-pct', 'soin', 'argent']);
import { isCopy } from '../../data/copies';
import type { EnemyState } from './types';
import { confusedPlayerAttack } from './statuses/confusion';
import { ALL_TYPES, GEMS, MAX_HAND } from './constants';
import type { PokeType } from '../types';
import type { BerryFx } from '../../data/berries';
import { BAD_STATUSES } from '../../data/berries';
import { triggerAdaptable } from './evoli';

export function copiesOf(self: Combat, d: CardDef): number {
  const id = d.id.replace(/^.*:/, '');
  const all = [...self.hand, ...self.drawPile, ...self.discardPile, ...self.exhaustPile];
  if (self.playingCard && !all.includes(self.playingCard)) all.push(self.playingCard);
  return all.filter((c) => c.defId === d.id || c.defId.endsWith(':' + id) || c.defId === id).length;
}

/** Évoli Éclipse : une fois évolué, ses cartes Adaptable deviennent Lunaires (Noctali) ou Solaires (Mentali). */
function astralKeywords(c: Combat, d: CardDef): CardDef['keywords'] {
  const kw = d.keywords;
  if (c.skin !== 'eclipse' || c.player.character !== 'evoli' || !kw?.includes('adaptable')) return kw;
  const add = c.eeveeEvo === 'noctali' ? 'lunaire' : c.eeveeEvo === 'mentali' ? 'solaire' : null;
  return add && !kw.includes(add) ? [...kw, add] : kw;
}

/** Bonus Solaire (1re carte du tour) et Lunaire (2e carte du tour) de la carte jouée maintenant.
 *  Pierre d'Éclipse (4e carte, une fois par combat) et Équinoxe : la carte compte comme les deux (sans cumul). */
export function astralFlags(c: Combat, d: CardDef): { sol: boolean; lun: boolean; stone: boolean } {
  if (c.phase !== 'joueur') return { sol: false, lun: false, stone: false };
  const kw = astralKeywords(c, d) ?? [];
  const n = c.cardsThisTurn;
  const stone = n === 3 && c.has('pierre-eclipse') && !c.used.has('pierre-eclipse');
  const both = stone || (!!c.equinox && c.equinox.turn === c.turn && c.equinox.idx === n);
  return { sol: both || (kw.includes('solaire') && n === 0), lun: both || (kw.includes('lunaire') && n === 1), stone };
}

export function def(c: Combat, card: Card): CardDef {
  const d0 = c.maxify(defBase(c, card)); // Dynamax (La Nuit Noire)
  const kw = astralKeywords(c, d0);
  const d = kw === d0.keywords ? d0 : { ...d0, keywords: kw };
  if (!kw && !c.equinox && !c.has('pierre-eclipse')) return d;
  // Solaire (1re carte jouée du tour) et Lunaire (2e carte jouée du tour) : toutes les valeurs +30 %
  const { sol, lun } = astralFlags(c, d);
  const f = (sol ? 1.3 : 1) * (lun ? 1.3 : 1);
  return f > 1 ? scaleValues(d, f) : d;
}

function defBase(c: Combat, card: Card): CardDef {
  const up = card.upgraded || c.goldUids.has(card.uid); // Dorée (le Four de Crèmy) : améliorée pour le combat
  // Carte Rêve (Mew Onirique) : valeurs doublées
  // Carte glitchée (MissingNo.) : la version tirée au hasard à la pioche
  const coop = !!(c as unknown as { coop?: unknown }).coop;
  if (c.tempGlitch.has(card.uid) && !c.hand.includes(card) && c.playingCard !== card) {
    // Disque Étrange : redevient normale. À plusieurs, l'affichage ne doit rien changer (chaque écran affiche des choses différentes,
    // et une carte d'un allié peut avoir le même numéro) : la carte est juste montrée normale, le tour l'efface pour tout le monde.
    if (coop) return cardDef(card.defId, up);
    c.tempGlitch.delete(card.uid); c.glitchDefs.delete(card.uid);
  }
  const g = c.glitchDefs.get(card.uid); if (g) return g;
  // Carte Glitchée arrivée en main sans passer par la pioche (copiée, ajoutée, ramenée de la défausse…) : elle tire ses valeurs maintenant
  if (!c.glitchFixed.has(card.uid) && (c.playingCard === card || c.hand.includes(card))) {
    const b = cardDef(card.defId, up);
    if (b.glitch) {
      // À plusieurs : tirage propre à la carte (pas le hasard partagé, que seul l'écran qui affiche la carte consommerait)
      let r = coop ? glitchRoll(c, b, false, new Rng(`glitch:${c.turn}:${card.uid}:${card.defId}:${c.enemies.map((e) => e.defId).join()}`)) : glitchRoll(c, b);
      if (c.dreamUids.has(card.uid)) r = scaleX({ ...r, name: `${r.name} (Rêve)`, dream: true, artName: r.artName ?? r.name.replace(/\+$/, '') }, 2, true);
      c.glitchDefs.set(card.uid, r);
      return r;
    }
  }
  if (c.dreamUids.has(card.uid)) { const base = cardDef(card.defId, up); return scaleX({ ...base, name: `${base.name} (Rêve)`, dream: true, artName: base.artName ?? base.name.replace(/\+$/, '') }, 2, true); } // garde l'illustration de la carte imitée
  // Trame du Destin : les enchantements ont +N à leurs valeurs
  const eb = c.player.powers['trame-destin'] ?? 0;
  const d0 = eb > 0 && card.defId.includes('ench:') ? withEnchantBonus(eb, () => cardDef(card.defId, up)) : cardDef(card.defId, up);
  const rt = d0.typeHasard ? c.rolledTypes.get(card.uid) : undefined;
  const d = rt ? { ...d0, pokeType: rt } : d0; // Puissance Cachée copiée : type tiré à la pioche
  // Feu de Charbon (Munja Noël) : le Charbon se joue, 1 PA, 3 Brûlure à la cible
  if (c.player.powers['feu-de-charbon'] && card.defId === 'charbon') return { ...d, category: 'technique', target: 'ennemi', keywords: [], effects: [{ kind: 'statut', status: 'brulure', stacks: 3, on: 'cible' }] };
  // Zorua : ses attaques Ténèbres prennent le type de son déguisement
  if (c.player.evoTalent === 'nymphali' && d.category === 'attaque' && d.pokeType === 'normal') return { ...d, pokeType: 'fee', peauFeerique: true };
  if (c.player.character === 'zorua' && d.category === 'attaque' && d.pokeType === 'tenebres' && c.player.types[0] && c.player.types[0] !== 'tenebres') return { ...d, pokeType: c.player.types[0] };
  // Pierre Dure : les attaques Normal deviennent Roche
  if (d.category === 'attaque' && d.pokeType === 'normal' && c.has('pierre-dure')) return { ...d, pokeType: 'roche' };
  // Peau Féerique : les attaques Normal deviennent Fée
  if (d.category === 'attaque' && d.pokeType === 'normal' && c.pixilate) return { ...d, pokeType: 'fee' };
  // Nectar et Venin : les cartes Fée apprises sont jouées par Posipi, les cartes Poison par Négapi
  // (une fusion n'a un côté que si ses deux cartes sont du même côté)
  if (c.nectar && d.fusion) {
    const side = (id: string): DuoSide | undefined => {
      const x = cardDef(id.replace(/\+$/, ''), id.endsWith('+'));
      return x.duoSide ?? (x.character !== 'duo' && (x.pokeType === 'fee' || x.pokeType === 'poison') ? (x.pokeType === 'fee' ? 'posipi' : 'negapi') : undefined);
    };
    const [a, b] = d.fusion.map(side);
    return a && a === b ? { ...d, duoSide: a } : d;
  }
  if (c.nectar && !d.duoSide && d.character !== 'duo' && (d.pokeType === 'fee' || d.pokeType === 'poison')) return { ...d, duoSide: d.pokeType === 'fee' ? 'posipi' : 'negapi' };
  // Technicien (M. Mime) : +2 à toutes les valeurs des cartes à 0 PA (y compris celles qui coûtent 0 PA pour le moment)
  if (c.player.character === 'mime' && !c.iceWalls && !d.xCost && d.category !== 'statut' && (d.cost === 0 || (c.hand.includes(card) && costOf(c, card, d) === 0))) return { ...d, effects: technicien(d.effects) };
  return d;
}

export function needsTarget(c: Combat, card: Card): boolean {
  return c.def(card).target === 'ennemi' && c.aliveEnemies().length > 1;
}

/** Coût réel d'une carte (0 pendant un tour de Lire-Esprit). */
export function costOf(c: Combat, card: Card, dIn?: CardDef): number {
  if (c.player.freeTurn) return 0;
  const d = dIn ?? c.def(card);
  if (c.freeUids.has(card.uid) || c.freeCombat.has(card.uid)) return 0;
  // Coût X : tous les PA restants
  if (d.xCost) return c.player.energy;
  if (c.nextFree > 0) return 0; // Grande Éclipse
  if (d.freeIfCourant && (c.player.statuses.courant ?? 0) >= d.freeIfCourant) return 0; // Charge Foudre (Zeraora)
  if (d.freeIfEnemyStatus && c.aliveEnemies().some((e) => (e.statuses[d.freeIfEnemyStatus!] ?? 0) > 0)) return 0; // Illusion Ultime
  let cost = Math.max(0, d.cost - (c.turnDiscount.get(card.uid) ?? 0)); // Contrefaçon
  if (c.goldUids.has(card.uid)) cost = Math.max(0, cost - 1); // Dorée (le Four de Crèmy)
  // Rêve Lucide (Mew Onirique) : les cartes Rêve coûtent moins
  if (c.dreamUids.has(card.uid) && c.player.powers['reve-lucide']) cost = Math.max(0, cost - c.player.powers['reve-lucide']);
  // Zorua : capacités imitées (Herbe Miroir : la première de chaque tour est gratuite ; Fausse Identité : moins chères)
  if (c.fleeting.has(card.uid)) {
    if (c.has('herbe-illusion') && !c.mirrorTurn) return 0;
    cost = Math.max(0, cost - (c.player.powers['fausse-identite'] ?? 0));
  }
  // Atelier des Lutins (Munja Noël) : les Cadeaux sont gratuits
  if (c.player.powers['atelier-lutins'] && (card.defId === 'noe-cadeau' || card.defId === 'noe-cadeau-surprise')) return 0;
  // Turbo (Ningale) : la prochaine carte à 1 PA est gratuite
  if (cost === 1 && c.ninjaFree > 0) return 0;
  // Orbe Adrénaline : la première carte à 1 PA de chaque tour est gratuite
  if (cost === 1 && c.has('orbe-adrenaline') && c.adrenalineTurn !== c.turn) return 0;
  // Herbe Pouvoir : une fois par combat, la première carte à 2 PA ou plus est gratuite
  if (cost >= 2 && c.has('herbe-pouvoir') && !c.used.has('herbe-pouvoir')) return 0;
  // Encens Bizarre (Mew) : la première capacité d'un autre Pokémon de chaque tour coûte 1 PA de moins
  if (cost > 0 && c.has('encens-bizarre') && !c.oddUsed && d.character !== 'mew' && d.character !== 'normal') cost -= 1;
  // Câble Link (Porygon) : la première carte fusionnée (Bad Egg ou fusion de la Pension) de chaque tour coûte 1 PA de moins
  if (cost > 0 && d.fusion && c.has('cable-link') && c.linkTurn !== c.turn) cost -= 1;
  // Moins (Négapi) : la prochaine carte Posipi à 2 PA ou plus coûte moins cher
  if (c.duo && !c.nectar && d.duoSide === (c.shinySkin ? 'negapi' : 'posipi') && d.cost >= 2 && c.duo.minus > 0 && c.duoBoth()) cost -= c.duo.minus;
  if (c.fused && d.cost >= 2 && c.fusedMinus > 0) cost -= c.fusedMinus;
  // Créativité (Mew) : les cartes créées pendant le combat coûtent 1 PA de moins
  if (c.player.powers['creation-reduite'] && card.uid >= 100000) cost -= c.player.powers['creation-reduite'];
  if (c.has('poudre-vite') && isCopy(d.id) && d.copiedSignature) cost -= 1; // Poudre Vite (Quelorior) : seulement les signatures
  // Distorsion Spatiale (Palkia, Boss Rush) : la première carte de chaque tour coûte 1 PA de plus
  if (c.cardsThisTurn === 0 && c.phase === 'joueur' && c.aliveEnemies().some((e) => e.talents?.includes('distorsion-spatiale'))) cost += 1;
  return Math.max(0, cost);
}

/** Carte de Tir (Brindibou) : elle a besoin d'une Flèche-Plume pour être jouée. */
export function isTirCard(d: CardDef): boolean {
  return d.effects.some((e) => e.kind === 'degats' && !!e.tir);
}

export function canPlay(c: Combat, card: Card): boolean {
  if (c.phase !== 'joueur') return false;
  const d = c.def(card);
  const possessed = isCurse(card) && !!c.player.powers.possession; // Possession (Munja) : les malédictions se jouent
  if ((d.keywords?.includes('injouable') && !possessed) || c.skipTurn || c.pendingChoice || c.pendingTag || c.pendingTop || c.pendingType || c.pendingPick) return false;
  // Court-Circuit : les cartes du partenaire K.O. sont injouables
  if (c.duo && d.duoSide && !c.duoSideAlive(d.duoSide)) return false;
  if (d.requires?.block && c.player.block < d.requires.block) return false;
  if (c.has('encens-plein') && c.cardsThisTurn >= 5) return false; // Encens Plein
  if (d.requires?.mur && !c.player.statuses['mur-protection'] && !c.player.statuses['mur-lumiere']) return false;
  if (d.requires?.aura && c.player.aura < d.requires.aura) return false;
  if (d.requires?.mue && !(c.player.statuses.mue ?? 0)) return false;
  if (d.requires?.seule && c.hand.length > 1) return false;
  if (d.requires?.premiere && c.cardsThisTurn > 0) return false; // Patience : première carte du tour
  if (d.category === 'attaque' && c.noAttackTurn === c.turn) return false; // Patience : plus d'attaque ce tour // Dernier Recours : seule carte de ta main
  if (d.keywords?.includes('imposteur') && !d.effects.length) return false; // Possessif : elle ne se joue pas, on la glisse sur une carte de la main
  if (d.requires?.notBoss && c.boss) return false;
  // Endormi : seules les cartes qui le permettent (Ronflement, Blabla Dodo) sont jouables
  const asleep = (c.player.statuses.sommeil ?? 0) > 0;
  if (d.requires?.asleep && !asleep) return false;
  if (asleep && !d.requires?.asleep && !d.sleepOk && !c.sleepBypass && !c.dreamUids.has(card.uid)) return false; // les Rêves se jouent endormi
  if (c.has('bandeau-choix') && d.category === 'attaque' && c.attacksThisTurn >= 1) return false;
  if (c.brin.arrows <= 0 && isTirCard(d)) return false; // Tir : il faut une Flèche-Plume encochée
  return c.costOf(card) <= c.player.energy;
}

export function play(self: Combat, cardUid: number, targetUid?: number): boolean {
  const card = self.hand.find((c) => c.uid === cardUid);
  if (!card || !self.canPlay(card)) return self.playCard(cardUid, targetUid);
  const name = baseName(self.def(card).name);
  const tgt = targetUid !== undefined ? self.enemy(targetUid)?.name : undefined;
  self.logMark({ type: 'play', name: self.def(card).name, target: self.def(card).target === 'ennemi' ? tgt ?? self.aliveEnemies()[0]?.name : undefined });
  const prev = self.statCard; // Blabla Dodo joue une carte pendant une autre
  self.statCard = name;
  (self.stats.cards[name] ??= { n: 0, dmg: 0 }).n++;
  const ok = self.playCard(cardUid, targetUid);
  self.syncLog();
  self.statCard = prev;
  return ok;
}

export function playCard(self: Combat, cardUid: number, targetUid?: number): boolean {
  // Cartes ajoutées par l'effet d'une carte de Zorua : elles sont Usurpées
  const card0 = self.hand.find((c) => c.uid === cardUid);
  const byZorua = !!card0 && self.def(card0).character === 'zorua';
  const uid0 = self.nextTempUid;
  const ok = playCardInner(self, cardUid, targetUid);
  if (ok && card0) self.playedCount[card0.defId] = (self.playedCount[card0.defId] ?? 0) + 1;
  if (byZorua) for (let u = uid0; u < self.nextTempUid; u++) self.copyUids.add(u);
  return ok;
}

function playCardInner(self: Combat, cardUid: number, targetUid?: number): boolean {
  const idx = self.hand.findIndex((c) => c.uid === cardUid);
  if (idx < 0) return false;
  const card = self.hand[idx];
  if (!self.canPlay(card)) return false;
  const d = self.def(card);

  // Imposteur (Zorua) : la copie se fait en glissant la carte sur une autre carte de la main (imitateCard) ;
  // une carte Imposteur sans effet propre ne se joue pas autrement
  if (d.keywords?.includes('imposteur') && !d.effects.length) return false;

  let target: EnemyState | undefined;
  if (d.target === 'ennemi') {
    target = targetUid !== undefined ? self.enemy(targetUid) : self.aliveEnemies()[0];
    if (!target || target.hp <= 0) return false;
  }

  // Munja Noël : sage (techniques) ou turbulent (attaques)
  if (self.noel && card.defId !== 'noe-cadeau-surprise' && card.defId !== 'noe-faux-chage' && card.defId !== 'charbon') { if (d.category === 'attaque') self.naughty++; else if (d.category === 'technique') self.nice++; }
  // Turbo : on regarde si c'est la gratuité de la Vitesse qui joue
  let turboUse = false;
  if (self.ninjaFree > 0) { self.ninjaFree--; turboUse = self.costOf(card) === 1; self.ninjaFree++; }
  const paid = self.costOf(card);
  if (self.nextFree > 0 && !d.xCost) { self.nextFree--; self.events.push({ type: 'player-move', name: `Grande Éclipse : ${d.name} est gratuite !` }); }
  if (turboUse) { self.achAdd('turbo'); self.ninjaFree--; self.events.push({ type: 'player-move', name: `Turbo : ${d.name} est gratuite !` }); self.draw(1); }
  // Coût X : les valeurs de la carte sont multipliées par les PA dépensés
  let xd = d.xCost ? scaleX(d, paid + (self.player.powers['surtension'] ?? 0)) : d; // Surtension (Multipi) : X + 1
  // Skin chromatique : à 5 Étincelles (ou carte créée déjà chromatique par Mew), la carte devient chromatique
  self.chromaPlaying = false;
  if (self.chromaCharm && !d.keywords?.includes('injouable') && (self.chromaUids.has(card.uid) || (self.player.statuses.etincelle ?? 0) >= 5)) {
    if (!self.chromaUids.delete(card.uid)) self.player.statuses.etincelle = (self.player.statuses.etincelle ?? 0) - 5;
    self.chromaPlaying = true;
    xd = self.chromaTransform(xd);
    self.events.push({ type: 'player-move', name: `✨ ${d.name} chromatique !` });
  }
  if (self.chromaPlaying || d.chroma) self.events.push({ type: 'chroma' });
  // Fil Astral / Toile Onirique : la prochaine carte tissée / enchantée frappe deux fois plus fort
  if (self.doubleWoven > 0 && card.defId.includes('tissage:')) { self.doubleWoven--; xd = scaleX(xd, 2, true); self.events.push({ type: 'player-move', name: 'Fil Astral : valeurs doublées !' }); }
  else if (self.doubleEnchanted > 0 && (d.enchant || d.enchants?.length)) { self.doubleEnchanted--; xd = scaleX(xd, 2, true); self.events.push({ type: 'player-move', name: 'Toile Onirique : valeurs doublées !' }); }
  if (d.cost >= 2 && paid === 0 && !self.player.freeTurn && self.has('herbe-pouvoir') && !self.used.has('herbe-pouvoir')) {
    self.used.add('herbe-pouvoir'); self.relicFired('herbe-pouvoir');
  }
  if (paid < d.cost && self.has('encens-bizarre') && !self.oddUsed && d.character !== 'mew' && d.character !== 'normal' && !self.player.freeTurn) {
    self.oddUsed = true; self.relicFired('encens-bizarre');
  }
  if (d.fusion && self.has('cable-link') && self.linkTurn !== self.turn && paid < d.cost && !self.player.freeTurn) { self.linkTurn = self.turn; self.relicFired('cable-link'); }
  self.player.energy -= paid;
  if (d.cost === 1 && paid === 0 && !d.xCost && !self.player.freeTurn && !self.freeUids.has(card.uid) && self.has('orbe-adrenaline') && self.adrenalineTurn !== self.turn) { self.adrenalineTurn = self.turn; self.relicFired('orbe-adrenaline'); }
  // Herbe Mental : la première carte à 0 PA du tour rend 1 PA
  if (d.cost === 0) self.achAdd('zeroPA');
  if (d.cost === 0 && self.has('herbe-mental') && self.mentalTurn !== self.turn) { self.mentalTurn = self.turn; self.relicFired('herbe-mental', () => { self.player.energy += 1; }); }
  self.hand.splice(idx, 1);
  self.playingCard = card;
  self.lastRandomHit = null;
  const affute = d.category === 'attaque' ? self.player.statuses.affutage ?? 0 : 0; // Charge consommée par cette attaque
  // Relais : la carte de celui en retrait le fait passer en première ligne
  self.duoRelayed = false;
  if (self.duo && d.duoSide && d.duoSide !== self.duo.front) { self.duoSwap('relais'); self.duoRelayed = true; }

  // Photocopie : la prochaine carte est jouée deux fois
  let reps = self.doubleNext > 0 && !d.effects.some((e) => e.kind === 'double-jeu') ? 2 : 1;
  if (reps === 2) {
    self.doubleNext--;
    self.events.push({ type: 'player-move', name: `Photocopie : ${d.name} × 2` });
  }
  // Double Crème (Crèmy) : la première carte de chaque tour est jouée une fois de plus
  const dc = self.player.powers['crem-double'] ?? 0;
  if (dc && self.cardsThisTurn === 0 && !d.effects.some((e) => e.kind === 'pouvoir' && e.power === 'crem-double')) { reps += dc; self.events.push({ type: 'player-move', name: `Double Crème : ${d.name} × 2` }); }
  // Inspiration (Quelorior) : ce tour-ci, chaque carte est jouée deux fois
  if (self.inspireActive && !d.effects.some((e) => e.kind === 'inspiration')) {
    reps += 1;
    self.events.push({ type: 'player-move', name: `Inspiration : ${d.name} × 2` });
  }
  // Écho : la première fois de chaque combat, la carte se joue deux fois
  if (d.keywords?.includes('echo') && !self.echoed.has(card.uid)) {
    self.echoed.add(card.uid);
    reps += 1;
    self.events.push({ type: 'player-move', name: `Écho : ${d.name} × 2` });
  }
  const aliveBefore = self.enemies.filter((e) => e.hp > 0);
  for (let r = 0; r < reps; r++) {
    self.cardAuraUsed = false;
    self.auraAtPlay = self.player.aura; // conditions « Avec X Aura » : l'Aura avant que l'attaque ne la consomme
    const t = target && target.hp > 0 ? target : d.target === 'ennemi' ? self.aliveEnemies()[0] : undefined;
    for (const eff of xd.effects) {
      // La carte a fini le combat : ses effets sur toi qui durent après (perte de PV, soins, Pokédollars) s'appliquent quand même
      if (self.phase !== 'joueur') { if (self.phase === 'victoire' && AFTER_WIN.has(eff.kind)) self.resolve(eff, xd, t); continue; }
      self.resolve(eff, xd, t);
    }
    // Talents d'évolution (Évoli, Célébi) : Torche, Absorb Eau, Absorb Volt
    if (xd.category === 'attaque' && self.phase === 'joueur' && self.player.evoTalent) {
      const ev = self.player.evoTalent;
      if (ev === 'pyroli' && xd.pokeType === 'normal') for (const e of d.target === 'tous' ? self.aliveEnemies() : t && t.hp > 0 ? [t] : []) { self.addStatus(e, e.uid, 'brulure', 1); self.achAdd('torche'); }
      if ((ev === 'aquali' && xd.pokeType === 'eau') || (ev === 'voltali' && xd.pokeType === 'electrik')) { self.healPlayer(3); if (ev === 'aquali') self.achAdd('absorbEau', 3); }
    }
    // Adaptable (Évoli) : un effet en plus selon sa forme
    if ((xd.keywords?.includes('adaptable') || self.adaptableUids.has(card.uid)) && self.phase === 'joueur') triggerAdaptable(self, t, { fromCard: true });
    const hit = d.effects.find((e): e is Extract<Effect, { kind: 'degats' }> => e.kind === 'degats');
    if (hit?.cumul) self.cumul[baseName(d.name)] = (self.cumul[baseName(d.name)] ?? 0) + hit.cumul;
  }
  // Arme de la Destinée : chaque Pokémon mis K.O. par la carte la renforce pour le reste de la run
  if (card.defId.includes('destinee:')) {
    const ko = aliveBefore.filter((e) => e.hp <= 0).length;
    if (ko) {
      card.defId = card.defId.replace(/destinee:(\d+):/, (_, k) => `destinee:${parseInt(k, 10) + ko}:`);
      self.enchantedCards.push({ uid: card.uid, defId: card.defId });
      self.events.push({ type: 'player-move', name: `L’Arme de la Destinée s’aiguise (+${ko} K.O.) !` });
    }
  }
  // Rancune de Branette : chaque utilisation la rapproche de Revanche Maudite (gardé dans le deck de la run)
  const rancune = nextRancune(card.defId);
  if (rancune) {
    card.defId = rancune;
    self.enchantedCards.push({ uid: card.uid, defId: card.defId });
    self.events.push({ type: 'player-move', name: rancune.endsWith(REVANCHE_ID) ? 'La Rancune de Branette se transforme en Revanche Maudite !' : 'La rancune de Branette grandit…' });
    if (rancune.endsWith(REVANCHE_ID)) self.events.push({ type: 'card-added', def: self.def(card), to: 'defausse', label: 'Revanche Maudite : la poupée prend sa revanche (gardée dans ton deck) !', big: true });
  }
  if (!d.effects.some((e) => e.kind === 'copie')) self.lastPlayed = d;
  if (self.phase === 'joueur') { self.lastPlayedCard = { uid: card.uid, defId: card.defId, upgraded: card.upgraded }; self.lastPlayedTurn = self.turn; }
  if (self.duo && d.duoSide && self.phase === 'joueur') self.duoAfterCard(d);
  // Mew Onirique : un Rêve joué donne 1 Somnolence ; à 5, Mew sombre dans le sommeil (à son prochain tour)
  if (self.dreamUids.delete(card.uid) && self.oniric && self.phase === 'joueur') self.addStatus(self.player, 'player', 'somnolence', 1);
  if (self.oniric && (self.player.statuses.somnolence ?? 0) >= 5 && !self.dreamSleepPending) {
    self.player.statuses.somnolence! -= 5;
    if (!self.player.statuses.somnolence) delete self.player.statuses.somnolence;
    self.dreamSleepPending = true;
    self.achAdd('reveSommeil');
    self.events.push({ type: 'player-move', name: 'Mew sombre doucement dans le sommeil…' });
  }
  // Duo de Choc (Kangourex) : ta première attaque de chaque tour fait aussi attaquer le Bébé
  if (self.player.powers['duo-de-choc'] && d.category === 'attaque' && self.phase === 'joueur' && self.duoChocTurn !== self.turn) { self.duoChocTurn = self.turn; self.familiarAttack(self.player.powers['duo-de-choc'], target && target.hp > 0 ? target : undefined); }
  // Scène Ouverte (M. Mime) : chaque carte à 0 PA frappe un ennemi au hasard
  const so = self.player.powers['scene-ouverte'];
  if (so && d.cost === 0 && !d.xCost && self.phase === 'joueur') { const alive = self.aliveEnemies(); if (alive.length) { self.strike(self.rng.pick(alive), 3 * so, d); self.checkEnd(); } }
  if (self.chromaCharm && self.phase === 'joueur') {
    // Flamme Dorée (Caninos chromatique) : la carte chromatique fait exploser la Brûlure de sa cible
    if (self.chromaPlaying && self.player.character === 'caninos' && target && target.hp > 0 && ((target.statuses.brulure ?? 0) > 0 || (target.statuses.magma ?? 0) > 0)) {
      const b = (target.statuses.brulure ?? 0) + (target.statuses.magma ?? 0); // le Magma explose avec la Brûlure
      delete target.statuses.brulure; delete target.statuses.magma;
      self.events.push({ type: 'player-move', name: `Flamme Dorée : la Brûlure explose (${b * 2}) !` });
      self.dealDamage(target, target.uid, b * 2, 'normal');
      self.checkEnd();
    }
    if (self.chromaPlaying && self.shinySkin && self.player.character === 'zeraora') { self.events.push({ type: 'player-move', name: 'Survoltage Doré : +3 Courant !' }); self.addStatus(self.player, 'player', 'courant', 3); }
    if (self.chromaPlaying && self.shinySkin && self.player.character === 'brindibou') addPlumes(self, 1, 'Plumes Dorées');
    if (self.chromaPlaying && self.shinySkin && self.player.character === 'cremy') poser(self, 'hasard');
    // Œuf Doré (Porygon chromatique) : +1 Étincelle par Bad Egg, une carte chromatique pond un Bad Egg gratuit
    if (self.shinySkin && self.player.character === 'porygon') {
      if (isBadEgg(card.defId)) self.gainSpark(1);
      if (self.chromaPlaying) { self.events.push({ type: 'player-move', name: 'Œuf Doré : un Bad Egg éclot !' }); self.resolve({ kind: 'ajoute-bad-egg', count: 1 }, d, undefined); }
    }
    if (self.chromaPlaying && self.shinySkin && self.player.character === 'munja') { self.addStatus(self.player, 'player', 'mue', 1); self.events.push({ type: 'player-move', name: 'Mue Dorée : +1 Mue !' }); }
    // Illusion Prismatique (Zorua chromatique) : la carte chromatique laisse une copie Fugace d'elle-même
    if (self.chromaPlaying && self.shinySkin && self.player.character === 'zorua' && !self.fleeting.has(card.uid) && self.hand.length < 10) {
      const k = { uid: self.nextTempUid++, defId: card.defId, upgraded: card.upgraded };
      self.hand.push(k); self.fleeting.add(k.uid); self.copyUids.add(k.uid);
      self.events.push({ type: 'player-move', name: 'Illusion Prismatique : un reflet apparaît !' });
    }
    self.gainSpark((paid === 0 ? 1 : 0) + (self.player.powers['eclat-absolu'] ?? 0));
  }
  self.chromaPlaying = false;
  // Multipi : chaque carte donne +2 dégâts à la suivante (Plus), +2 Protection et −1 PA à la prochaine carte à 2 PA ou plus (Moins)
  if (self.fused && self.phase === 'joueur') {
    // Pile Synchro (Multipi) : l'enchaînement de cartes Posipi / Négapi donne toujours son bonus
    if (d.duoSide && self.relics.has('pile-synchro')) {
      self.fusedSeq.push(d.duoSide);
      const last = self.fusedSeq.slice(-3).join(',');
      if (last === 'posipi,negapi,posipi' && !self.pileAtk) { self.pileAtk = true; self.relicFired('pile-synchro', () => self.addStatus(self.player, 'player', 'attaque', 1)); }
      if (last === 'negapi,posipi,negapi' && !self.pileDef) { self.pileDef = true; self.relicFired('pile-synchro', () => self.addStatus(self.player, 'player', 'defense', 1)); }
    }
    if (d.cost >= 2) self.fusedMinus = 0;
    self.fusedPlus = 2 + (self.player.powers['plus-synchro'] ?? 0);
    self.gainBlock(self.player, 'player', 2 + (self.player.powers['moins-synchro'] ?? 0));
    self.fusedMinus = 1;
  }
  if (d.category === 'attaque' || d.category === 'technique') self.fireTrames(d.category);
  // Foulard Rose : deux attaques sur le même Pokémon dans un tour → Attraction
  if (d.category === 'attaque' && target && self.has('foulard-rose') && target.hp > 0) {
    // (une attaque à plusieurs coups compte une fois par coup)
    const before = self.attacksOn[target.uid] ?? 0;
    const hits = Math.max(1, ...d.effects.map((e) => (e.kind === 'degats' ? e.hits ?? 1 : 1)));
    self.attacksOn[target.uid] = before + hits;
    if (before < 2 && before + hits >= 2) self.addStatus(target, target.uid, 'attraction', 2);
  }
  // Grelot Coque : chaque carte Attaque jouée soigne 1 PV
  if (d.category === 'attaque' && self.has('grelot-coque') && self.phase === 'joueur') self.healPlayer(1);
  // Quelorior : Poudre Métal (Protection) et Encens Veine (Pokédollars) sur les cartes copiées
  if (isCopy(d.id) && self.phase === 'joueur') {
    if (d.category === 'attaque' && self.has('poudre-metal')) self.gainBlock(self.player, 'player', 3);
    if (self.has('encens-veine')) self.moneyGained += 3;
  }
  // Solaire / Lunaire : talents qui réagissent au bonus, Pierre d'Éclipse consommée, compteur du skin Évoli Éclipse
  if (self.phase === 'joueur') {
    const fl = astralFlags(self, cardDef(card.defId, card.upgraded));
    if (fl.stone) self.used.add('pierre-eclipse');
    if (fl.sol && self.player.powers['lever-soleil']) self.gainBlock(self.player, 'player', 3 * self.player.powers['lever-soleil']);
    if (fl.lun && self.player.powers['lune-montante']) self.draw(self.player.powers['lune-montante']);
    const kws = def(self, card).keywords ?? [];
    if (kws.includes('lunaire') || kws.includes('solaire')) self.achAdd('astral');
    if (fl.sol || fl.lun) self.achAdd('astralBonus');
  }
  self.cardsThisTurn++;
  zeraoraCardPlayed(self, d, target); // +1 Courant, Champ Magnétique
  if (card.defId === PLUME_ID) self.achAdd('brinPlume');
  if (d.character !== self.player.character && d.character !== 'normal') self.otherPokeTurn = self.turn; // Mew : carte d'un autre Pokémon
  // Âme Tourmentée (Spiritomb) : tant qu'elle est en main, chaque carte jouée coûte 2 PV
  if (self.phase === 'joueur' && self.hand.some((k) => k.defId === 'ame-tourmentee')) { self.events.push({ type: 'player-move', name: 'Âme Tourmentée : −2 PV' }); self.loseHp(self.player, 'player', 2, 'carte'); }
  self.stats.maxCardsTurn = Math.max(self.stats.maxCardsTurn ?? 0, self.cardsThisTurn);
  if (self.phase === 'joueur' && self.cardsThisTurn >= 5 && self.bossAlive('decharge')) {
    self.events.push({ type: 'player-move', name: 'Décharge !' });
    self.loseHp(self.player, 'player', 2, 'carte');
  }
  if (d.category === 'technique') for (const e of self.aliveEnemies()) if (self.gimmickOf(e) === 'regard-royal') self.gainBlock(e, e.uid, 3);
  // Pression (Mewtwo) : ta 3e carte du tour le renforce
  if (self.phase === 'joueur' && self.cardsThisTurn === 3) for (const e of self.aliveEnemies()) if (self.gimmickOf(e) === 'pression') {
    self.events.push({ type: 'enemy-move', uid: e.uid, name: 'Pression !' });
    self.addStatus(e, e.uid, 'attaque', 1);
    self.gainBlock(e, e.uid, 6);
  }
  if (d.category === 'technique') {
    self.techsThisTurn++;
    // Amulette Claire : la 3e technique du tour blesse tous les ennemis
    if (self.techsThisTurn === 3 && self.has('amulette-claire') && self.phase === 'joueur') self.relicFired('amulette-claire', () => { for (const e of self.aliveEnemies()) self.dealDamage(e, e.uid, 5, 'normal'); self.checkEnd(); });
    if (self.has('encens-pur') && self.phase === 'joueur') self.relicFired('encens-pur', () => self.gainAura(2, true));
    if (self.techsThisTurn >= 3 && self.has('spray-gorge') && !self.sprayUsed && self.phase === 'joueur') {
      self.sprayUsed = true;
      self.relicFired('spray-gorge', () => self.changeEnergy(1, 'Spray Gorge'));
    }
  }
  // Avalanche (Caninos d'Hisui) : chaque attaque Roche frappe aussi tous les ennemis
  if (d.category === 'attaque' && d.pokeType === 'roche' && self.player.powers.avalanche && self.phase === 'joueur') {
    for (const e of self.aliveEnemies()) self.dealDamage(e, e.uid, self.player.powers.avalanche, 'normal');
  }
  confusedPlayerAttack(self, d); // Confusion : attaquer en étant confus coûte des PV
  if (d.category === 'attaque') {
    if (GEMS[d.pokeType] && self.has(GEMS[d.pokeType]!)) self.gemsUsed.add(d.pokeType);
    if (self.has('roche-royale') && self.phase === 'joueur') {
      const victims = d.target === 'tous' ? self.aliveEnemies() : target && target.hp > 0 ? [target] : [];
      for (const v of victims) if (self.rng.next() < 0.2) self.relicFired('roche-royale', () => self.addStatus(v, v.uid, 'peur', 1));
    }
    if (affute > 0) { const left = (self.player.statuses.affutage ?? 0) - affute; if (left > 0) self.player.statuses.affutage = left; else delete self.player.statuses.affutage; }
    self.attacksThisTurn++;
    self.attacksTotal++;
    self.firstAttackDone = true;
    // Dé Pipé : la 3e attaque du tour frappe aussi un ennemi au hasard
    if (self.attacksThisTurn === 3 && self.has('de-pipe') && self.phase === 'joueur') {
      const alive = self.aliveEnemies();
      if (alive.length) self.relicFired('de-pipe', () => { const e = self.rng.pick(alive); self.dealDamage(e, e.uid, 6, 'normal'); self.checkEnd(); });
    }
    if (self.has('orbe-vie') && self.phase === 'joueur') self.relicFired('orbe-vie', () => self.loseHp(self.player, 'player', 1, 'carte'));
  }

  // Talents et cartes Épuisées quittent le combat
  // Possession (Munja) : une malédiction jouée frappe un ennemi au hasard, puis elle est épuisée
  const possessed = isCurse(card) && !!self.player.powers.possession;
  if (possessed && self.phase === 'joueur') {
    const alive = self.aliveEnemies();
    if (alive.length) { const e = self.rng.pick(alive); self.events.push({ type: 'player-move', name: 'Possession !' }); self.dealDamage(e, e.uid, self.player.powers.possession!, 'normal'); }
  }
  const fleeting = self.fleeting.has(card.uid);
  if (fleeting && self.player.powers['brume-illusoire']) self.gainBlock(self.player, 'player', 3 * self.player.powers['brume-illusoire']); // Brume Illusoire
  if (fleeting && self.doubleFleeting && self.phase === 'joueur') { // Doublure de Scène : rejouée une fois
    self.doubleFleeting = false;
    self.events.push({ type: 'player-move', name: `Doublure de Scène : ${d.name} encore !` });
    for (const eff of d.effects) { if (self.phase !== 'joueur') break; const t = target && target.hp > 0 ? target : self.aliveEnemies()[0]; self.resolve(eff, d, t); }
  }
  if (fleeting && self.has('herbe-illusion') && !self.mirrorTurn) { self.mirrorTurn = true; self.relicFired('herbe-illusion'); }
  if (fleeting && !self.player.powers.comedien) self.fleeting.delete(card.uid); // capacité imitée : elle disparaît une fois jouée
  else if (d.category === 'talent' || d.keywords?.includes('epuisee') || possessed) self.exhaustCard(card);
  else self.discardPile.push(card);

  self.checkEnd();
  return true;
}

export function draw(c: Combat, n: number): void {
  const before = c.hand.length;
  c.drawCards(n);
  // Âme Apaisée (Spiritomb) : 5 dégâts à tous les ennemis par carte piochée pendant le tour
  const drawn = c.hand.length - before;
  // Cartes piochées pendant ton tour : cartes d'Évoli qui en dépendent, Adaptabilité+ (3 Protection par carte)
  if (drawn > 0 && !c.handDraw && c.phase === 'joueur') {
    c.drawnTurn += drawn;
    c.achPeak('piocheTour', c.drawnTurn);
    if (c.eeveePlus) c.gainBlock(c.player, 'player', 3 * drawn);
  }
  if (drawn > 0 && !c.handDraw && c.phase === 'joueur' && c.has('ame-apaisee')) {
    c.relicFired('ame-apaisee', () => { for (const e of c.aliveEnemies()) c.dealDamage(e, e.uid, 5 * drawn, 'normal'); });
    c.checkEnd();
  }
  // Maudit : chaque carte piochée pendant le tour fait perdre des PV aux ennemis maudits
  if (drawn > 0 && !c.handDraw && c.phase === 'joueur') {
    const cursed = c.aliveEnemies().filter((e) => (e.statuses.maudit ?? 0) > 0);
    for (const e of cursed) for (let i = 0; i < drawn; i++) if (e.hp > 0) c.dealDamage(e, e.uid, e.statuses.maudit ?? 0, 'normal');
    if (cursed.length) c.checkEnd();
  }
  // Feu des Âmes (Chien de la Lanterne) : chaque pioche pendant le tour brûle tous les ennemis
  if (c.soulDog && !c.handDraw && c.phase === 'joueur' && c.hand.length > before) {
    c.events.push({ type: 'player-move', name: 'Feu des Âmes !' });
    c.achAdd('feuAmes');
    for (const e of c.aliveEnemies()) c.dealDamage(e, e.uid, 2 + (c.player.powers['bucher-ames'] ?? 0), 'normal');
    c.checkEnd();
  }
}

export function drawCards(c: Combat, n: number): void {
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= MAX_HAND) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = c.rng.shuffle(c.discardPile);
      c.discardPile = [];
      // Sac Éjection : chaque mélange de la pioche fait piocher 1 carte de plus
      if (c.has('sac-ejection')) { c.relicFired('sac-ejection'); n++; }
    }
    const card = c.drawPile.pop()!;
    c.hand.push(card);
    if (cardDef(card.defId, card.upgraded).typeHasard) c.rolledTypes.set(card.uid, c.rng.pick(ALL_TYPES)); // Puissance Cachée copiée : nouveau type à chaque pioche
    if (c.tempGlitch.delete(card.uid)) c.glitchDefs.delete(card.uid); // Disque Étrange : la carte repiochée est redevenue normale
    // Glitchée (MissingNo.) : nouvelles valeurs à chaque pioche
    if (cardDef(card.defId, card.upgraded).glitch && !c.glitchFixed.has(card.uid)) c.glitchDefs.set(card.uid, glitchRoll(c, cardDef(card.defId, card.upgraded)));
    // Pacte Spectral (Munja) : piocher une malédiction donne de la Protection et une carte de plus
    const pact = c.player.powers['pacte-spectral'] ?? 0;
    if (pact && isCurse(card) && c.phase === 'joueur') n += pact;
    // Joyau Spectre : piocher une malédiction fait piocher une carte de plus
    if (isCurse(card) && c.has('joyau-spectre')) { c.relicFired('joyau-spectre'); n++; }
    if (isCurse(card) && c.phase === 'joueur') c.achAdd('maledictions'); // succès de Munja
    // Rune Purifiante (Munja) : une malédiction piochée frappe un ennemi au hasard
    if (isCurse(card) && c.has('rune-purifiante') && c.phase === 'joueur') {
      const alive = c.aliveEnemies();
      if (alive.length) { const e = c.rng.pick(alive); c.relicFired('rune-purifiante', () => c.dealDamage(e, e.uid, 5, 'normal')); c.checkEnd(); }
    }
    const od = c.def(card).onDraw;
    if (od?.length && c.phase === 'joueur') {
      c.events.push({ type: 'player-move', name: `${c.def(card).name} !` });
      for (const eff of od) c.resolve(eff, c.def(card), undefined);
      if (c.player.energy < 0) c.player.energy = 0;
    }
  }
}

export function hasKw(c: Combat, card: Card, kw: NonNullable<CardDef['keywords']>[number]): boolean {
  return c.def(card).keywords?.includes(kw) ?? false;
}

export function targetsFor(c: Combat, d: CardDef, target: EnemyState | undefined): EnemyState[] {
  if (d.target === 'tous') return c.aliveEnemies();
  if (d.target === 'aleatoire') return [c.rng.pick(c.aliveEnemies())].filter(Boolean);
  // Cible choisie : si elle est déjà K.O., les coups restants sont perdus (pas de report sur un autre ennemi)
  if (target) return target.hp > 0 ? [target] : [];
  const alive = c.aliveEnemies();
  return alive.length ? [c.rng.pick(alive)] : [];
}

/** Inflige un coup ; renvoie les PV réellement retirés. */
export function strike(c: Combat, t: EnemyState, base: number, d: CardDef): number {
  const before = t.hp;
  let { amount, effectiveness } = c.playerDamage(base, d, t);
  if (c.minHit) amount = Math.max(amount, c.minHit); // Tricherie : jamais moins que son minimum
  const g = c.gimmickOf(t);
  if (g === 'cuirasse' && t.flags.cuirasse !== c.turn) { t.flags.cuirasse = c.turn; amount = Math.floor(amount / 2); }
  if (g === 'fantome-inconnu') {
    const hits = (t.flags.touches ?? 0) + 1;
    t.flags.touches = hits;
    if (hits <= 3) amount = Math.floor(amount / 2);
    if (hits === 3) c.events.push({ type: 'enemy-move', uid: t.uid, name: 'Le spectre est révélé !' });
  }
  if (g === 'reine' && c.aliveEnemies().some((x) => x !== t)) amount = Math.floor(amount / 2);
  if (g === 'multiecaille' && t.hp >= t.maxHp) amount = Math.floor(amount / 2);
  if (g === 'torche' && d.pokeType === 'feu') { amount = Math.floor(amount / 2); c.addStatus(t, t.uid, 'attaque', 1); }
  amount = zoneGuard(c, t, amount, true);
  c.dealDamage(t, t.uid, amount, effectiveness);
  brindibouHit(c, t); // 3 coups sur une cible Clouée : la Flèche-Plume revient
  return before - t.hp;
}

export function discardRandom(self: Combat, n: number): void {
  for (let i = 0; i < n && self.hand.length; i++) {
    const [c] = self.hand.splice(self.rng.int(0, self.hand.length - 1), 1);
    self.discardPile.push(c);
    self.events.push({ type: 'player-move', name: `${self.def(c).name} est défaussée` });
  }
}

/** Don Ancestral : crée des cartes au hasard du type choisi, qui coûtent 0 ce tour. */
export function chooseType(self: Combat, t: PokeType): void {
  if (!self.pendingType) return;
  const n = self.pendingType.count;
  self.pendingType = null;
  const pool = Object.values(CARD_DEFS).filter((c) => c.pokeType === t && c.rarity !== 'depart' && !c.special && !c.skin && c.category !== 'statut'
    && !c.effects.some((e) => e.kind === 'ajoute-carte' || e.kind === 'choix-type') && !c.keywords?.includes('injouable'));
  for (let i = 0; i < n && pool.length; i++) {
    const pick = self.rng.pick(pool);
    const uid = self.nextTempUid++;
    self.freeUids.add(uid);
    if (self.hand.length < MAX_HAND) self.hand.push({ uid, defId: pick.id, upgraded: false });
    else self.discardPile.push({ uid, defId: pick.id, upgraded: false });
    self.events.push({ type: 'player-move', name: `Don Ancestral : ${pick.name}` });
  }
}

/** Message affiché au-dessus de ton Pokémon (utilisé par l'interface). */
export function announce(c: Combat, name: string): void {
  c.events.push({ type: 'player-move', name });
}

/** Œil Spectral : la carte choisie passe au-dessus de la pioche. */
export function chooseTop(self: Combat, uid: number): void {
  if (!self.pendingTop) return;
  self.pendingTop = false;
  const i = self.drawPile.findIndex((c) => c.uid === uid);
  if (i < 0) return;
  const [c] = self.drawPile.splice(i, 1);
  self.drawPile.push(c);
  self.events.push({ type: 'player-move', name: `${cardDef(c.defId, c.upgraded).name} au-dessus de la pioche` });
}

export function chooseCard(c: Combat, defId: string): void {
  if (!c.pendingChoice) return;
  const up = c.pendingChoice.upgraded;
  c.pendingChoice = null;
  if (defId === 'noe-liste-sage' || defId === 'noe-liste-turbulent') { // Liste du Père Noël : 2 points
    if (defId === 'noe-liste-sage') c.nice += 2; else c.naughty += 2;
    c.events.push({ type: 'player-move', name: `📜 Liste du Père Noël : ${c.nice} sage · ${c.naughty} turbulent${c.naughty > c.nice ? ' — gare au Charbon !' : ' — tu es sur la bonne liste !'}` });
    return;
  }
  if (c.hand.length < MAX_HAND) c.hand.push({ uid: c.nextTempUid++, defId, upgraded: up });
  else c.discardPile.push({ uid: c.nextTempUid++, defId, upgraded: up });
  c.events.push({ type: 'player-move', name: `${cardDef(defId, up).name} !` });
}

/** Gagne ou perd des PA en dehors du coût d'une carte (affiché à côté de l'orbe d'énergie). */
export function changeEnergy(c: Combat, delta: number, reason: string): void {
  const before = c.player.energy;
  c.player.energy = Math.max(0, before + delta);
  if (delta > 0 && (c.has('pinceau') || c.has('bombe-blanche'))) c.player.energy = Math.min(Math.max(3, before), c.player.energy); // Pinceau : jamais plus de 3 PA
  const real = c.player.energy - before;
  if (real) c.events.push({ type: 'energy', delta: real, reason });
}

/** Manger une baie pendant ton tour. */
export function useBerry(c: Combat, name: string, fx: BerryFx, targetUid?: number): boolean {
  if (c.phase !== 'joueur') return false;
  const p = c.player;
  c.events.push({ type: 'player-move', name: `${name} !` });
  if (fx.maxHp) { p.maxHp += fx.maxHp; if (c.duo) { c.duo.maxes[c.duo.front] = p.maxHp; c.duo.max = p.maxHp; } } // Duo : seul celui qui mange la baie gagne les PV max
  if (fx.heal) c.healPlayer(fx.heal);
  if (fx.cure) for (const s of fx.cure === 'tous' ? BAD_STATUSES : fx.cure) delete p.statuses[s];
  if (fx.cure === 'tous' && (p.statuses.attaque ?? 0) < 0) delete p.statuses.attaque;
  if (fx.cure === 'tous' && (p.statuses.defense ?? 0) < 0) delete p.statuses.defense;
  if (fx.energy) c.changeEnergy(fx.energy, name);
  if (fx.block) c.gainBlock(p, 'player', fx.block);
  for (const x of fx.self ?? []) c.addStatus(p, 'player', x.status, x.stacks);
  if (fx.resist) c.resists.add(fx.resist);
  if (fx.effects) {
    const card = { id: 'baie', name, character: p.character, pokeType: 'normal', category: 'technique', rarity: 'commune', cost: 0, target: 'ennemi', effects: fx.effects, upgrade: {} } as CardDef;
    const t = c.aliveEnemies().find((x) => x.uid === targetUid) ?? c.aliveEnemies()[0];
    for (const e of fx.effects) if (c.phase === 'joueur') c.resolve(e, card, t);
    c.checkEnd();
  }
  if (fx.draw) c.draw(fx.draw);
  if (fx.damageAll) {
    for (const e of c.aliveEnemies()) { c.dealDamage(e, e.uid, fx.damageAll, 'normal'); c.checkPhase(e); }
    c.checkEnd();
  }
  return true;
}

/** Façade : un statut néfaste ou une baisse de stat. */
export function hasBadStatus(c: Combat): boolean {
  const s = c.player.statuses;
  return hasAnyStatus(c.player) || (s.attaque ?? 0) < 0 || (s.defense ?? 0) < 0 || (s.gel ?? 0) > 0;
}

/** Une carte part dans les cartes épuisées. Voile Nocturne (Munja) : dégâts à un ennemi au hasard et Protection. */
export function exhaustCard(c: Combat, card: Card): void {
  c.exhaustPile.push(card);
  if (c.def(card).category === 'talent') return;
  if (c.phase !== 'joueur') return;
  if (c.noel && c.phase === 'joueur' && c.player.powers.cheminee && c.chimneyTurn !== c.turn) { c.chimneyTurn = c.turn; c.events.push({ type: 'player-move', name: 'Cheminée : tu pioches 1 carte' }); c.draw(c.player.powers.cheminee); }
  if (c.ninja && c.phase === 'joueur') {
    c.addStatus(c.player, 'player', 'vitesse', 1); // Turbo : chaque carte épuisée donne 1 Vitesse
    if (c.player.powers['peau-neuve'] && ++c.shedCount % 2 === 0) c.addStatus(c.player, 'player', 'mue', c.player.powers['peau-neuve']);
  }
  const d = c.def(card);
  if (c.shinySkin && c.chromaCharm && c.player.character === 'munja') c.gainSpark(1); // Mue Dorée
  // Voile Nocturne et Larcin : dégâts à un ennemi au hasard et Protection
  const hit = 4 * (c.player.powers['voile-nocturne'] ?? 0) + 3 * (c.player.powers.larcin ?? 0);
  const guard = 2 * (c.player.powers['voile-nocturne'] ?? 0) + 3 * (c.player.powers.larcin ?? 0);
  if (hit) { const alive = c.aliveEnemies(); if (alive.length) { const e = c.rng.pick(alive); c.dealDamage(e, e.uid, hit, 'normal'); } }
  if (guard) c.gainBlock(c.player, 'player', guard);
  // Ningale Éternel : chaque carte épuisée donne une Mue (3 par tour au plus)
  if (c.player.powers['ningale-eternel'] && c.ningaleTurn < 3 * c.player.powers['ningale-eternel']) { c.ningaleTurn++; c.addStatus(c.player, 'player', 'mue', 1); }
  // Poudre Argentée (Munja) : toutes les 4 cartes épuisées, 1 PA
  if (c.has('poudre-argentee') && c.exhaustCount() % 4 === 0) c.relicFired('poudre-argentee', () => c.resolve({ kind: 'pa', amount: 1 }, d, undefined));
  // Miroir Spectral : chaque carte épuisée fait piocher
  if (c.player.powers['miroir-spectral'] && c.phase === 'joueur' && !c.endingTurn) c.draw(c.player.powers['miroir-spectral']);
  // Effets « si cette carte est épuisée »
  if (d.onExhaust && c.phase === 'joueur') {
    c.exhaustingUid = card.uid;
    for (const eff of d.onExhaust) if (c.phase === 'joueur') c.resolve(eff, d, c.aliveEnemies()[0]);
    c.exhaustingUid = -1;
  }
  c.checkEnd();
}

/** Carte épuisée qu'on peut récupérer (ni talent, ni Épuisement éternel, ni la carte en train d'être épuisée). */
export function retrievable(c: Combat, k: Card): boolean {
  const d = c.def(k);
  return d.category !== 'talent' && !d.keywords?.includes('eternelle') && k.uid !== c.exhaustingUid;
}

/** Cartes épuisées pendant ce combat (les talents joués n'en font pas partie). */
export function exhaustCount(c: Combat): number {
  return c.exhaustPile.filter((k) => c.def(k).category !== 'talent').length;
}

/** Cartes proposées par le choix en attente. */
export function pickPool(c: Combat): Card[] {
  const p = c.pendingPick;
  if (!p) return [];
  if (p.imposteur !== undefined) return c.hand.filter((k) => k.uid !== p.imposteur && imitable(c, k));
  if (p.tagHand) return c.hand.filter((k) => taggable(c, k));
  if (p.recover) return c.discardPile.filter((k) => k.uid !== p.recoverSelf); // Recyclage : pas la carte qui recycle
  if (p.copyToHand) return c.discardPile;
  if (p.scry) return c.drawPile.filter((k) => p.scry!.includes(k.uid)).reverse(); // Observer : le dessus de la pioche d'abord
  return p.from === 'main' ? c.hand : p.from === 'defausse' ? c.discardPile : c.exhaustPile.filter((k) => retrievable(c, k));
}

/** Munja : la carte choisie est épuisée (main, défausse), revient en main (cartes épuisées) ou est échangée (Tour de Magie). */
export function pickCard(c: Combat, uid: number): void {
  const p = c.pendingPick;
  if (!p) return;
  if (p.imposteur !== undefined) return imitate(c, p.imposteur, uid);
  if (p.tagHand) { // Fresque Murale : choisir la bombe pour cette carte
    const k = c.hand.find((x) => x.uid === uid && taggable(c, x));
    if (!k) return;
    c.pendingPick = null;
    const have = c.def(k).tags ?? [];
    c.pendingTag = { inner: k.defId, options: Object.keys(TAG_COLORS).filter((fx) => WEAVE_FX[fx] && !TRAME_EXCLUDE.includes(fx) && !have.includes(fx)), upgraded: k.upgraded, uid: k.uid };
    return;
  }
  if (p.bake) { // Le Four : la carte choisie (main ou défausse) part au four
    const pile = p.from === 'defausse' ? c.discardPile : c.hand;
    const i = pile.findIndex((x) => x.uid === uid);
    if (i < 0) return;
    const [k] = pile.splice(i, 1);
    bake(c, k);
    p.count--;
    if (p.count <= 0 || !pile.length) finishPick(c);
    return;
  }
  if (p.scry) { // Observer : la carte choisie est défaussée
    const i = c.drawPile.findIndex((x) => x.uid === uid && p.scry!.includes(x.uid));
    if (i < 0) return;
    const [k] = c.drawPile.splice(i, 1);
    c.discardPile.push(k);
    c.events.push({ type: 'player-move', name: `${c.def(k).name} est défaussée` });
    observedDiscard(c, c.def(k));
    p.count--;
    if (p.count <= 0 || !pickPool(c).length || c.phase !== 'joueur') finishPick(c);
    return;
  }
  if (p.recover) { // Recyclage : la carte de la défausse revient en main
    const i = c.discardPile.findIndex((x) => x.uid === uid);
    if (i < 0) return;
    const [k] = c.discardPile.splice(i, 1);
    if (c.hand.length < MAX_HAND) { c.hand.push(k); if (p.recoverFree) c.freeUids.add(k.uid); } else c.discardPile.push(k);
    c.events.push({ type: 'player-move', name: `Recyclage : ${c.def(k).name} revient en main${p.recoverFree ? ' (gratuite ce tour)' : ''}` });
    p.count--;
    if (p.count <= 0 || !c.discardPile.length) finishPick(c);
    return;
  }
  if (p.copyToHand) { // Souvenir Volé : une copie de la carte choisie dans la défausse
    const k = c.discardPile.find((x) => x.uid === uid);
    if (!k) return;
    const copy = { uid: c.nextTempUid++, defId: k.defId, upgraded: k.upgraded };
    if (c.hand.length < MAX_HAND) c.hand.push(copy); else c.discardPile.push(copy);
    c.copyUids.add(copy.uid);
    c.events.push({ type: 'player-move', name: `Souvenir Volé : ${c.def(k).name}` });
    return finishPick(c);
  }
  if (p.discard || p.swapDraw) {
    const i = c.hand.findIndex((x) => x.uid === uid);
    if (i < 0) return;
    const [k] = c.hand.splice(i, 1);
    if (p.discard) { c.discardPile.push(k); c.events.push({ type: 'player-move', name: `${c.def(k).name} est défaussée` }); }
    else { // Échange Standard
      c.drawPile.splice(c.rng.int(0, c.drawPile.length), 0, k);
      const j = c.drawPile.length > 1 ? c.rng.int(0, c.drawPile.length - 1) : 0;
      let pickIdx = j;
      if (c.drawPile[pickIdx]?.uid === k.uid) pickIdx = (pickIdx + 1) % c.drawPile.length;
      const [n] = c.drawPile.splice(pickIdx, 1);
      if (n && n.uid !== k.uid) { c.hand.push(n); c.turnDiscount.set(n.uid, 99); c.events.push({ type: 'player-move', name: `Échange : ${c.def(n).name} (gratuite ce tour)` }); }
      else if (n) c.hand.push(n);
    }
    p.count--;
    if (p.count <= 0 || !c.hand.length) finishPick(c);
    return;
  }
  if (p.from === 'epuisement') {
    const i = c.exhaustPile.findIndex((k) => k.uid === uid && retrievable(c, k));
    if (i < 0) return;
    const [k] = c.exhaustPile.splice(i, 1);
    if (c.hand.length < MAX_HAND) { c.hand.push(k); if (p.recoverFree) c.freeUids.add(k.uid); } else c.discardPile.push(k);
    c.events.push({ type: 'player-move', name: `${c.def(k).name} revient en main${p.recoverFree ? ' (gratuite ce tour)' : ''}` });
  } else {
    const pile = p.from === 'main' ? c.hand : c.discardPile;
    const i = pile.findIndex((k) => k.uid === uid);
    if (i < 0) return;
    const [k] = pile.splice(i, 1);
    // Tour de Magie : une carte épuisée au hasard prend sa place
    const pool = c.exhaustPile.filter((x) => retrievable(c, x));
    const backs = p.swap ? c.rng.shuffle(pool).slice(0, Math.max(1, p.swapBack ?? 1)) : [];
    c.events.push({ type: 'player-move', name: `${c.def(k).name} est épuisée` });
    c.exhaustCard(k);
    if (p.memento) mementoPicked(c, c.def(k), p.memento);
    for (const back of backs) {
      c.exhaustPile.splice(c.exhaustPile.indexOf(back), 1);
      if (c.hand.length < MAX_HAND) c.hand.push(back); else c.discardPile.push(back);
      c.events.push({ type: 'player-move', name: `${c.def(back).name} revient en main` });
    }
    if (p.block && c.phase === 'joueur') c.gainBlock(c.player, 'player', p.block + (c.player.statuses.defense ?? 0));
  }
  p.count--;
  const left = pickPool(c).length && (!p.swap || c.exhaustPile.some((x) => retrievable(c, x)));
  if (p.count <= 0 || !left || c.phase !== 'joueur') finishPick(c);
}

/** Fin du choix (aussi quand on s'arrête avant, pour « jusqu'à X cartes ») : la pioche promise arrive. */
export function finishPick(c: Combat): void {
  const p = c.pendingPick;
  if (!p) return;
  c.pendingPick = null;
  if (p.draw && c.phase === 'joueur') c.draw(p.draw);
  if (p.playNormal && c.phase === 'joueur') { c.bypassImposteur = p.playNormal.uid; c.play(p.playNormal.uid, p.playNormal.target); c.bypassImposteur = -1; }
}

/** Carte qui peut recevoir un tag de plus (Fresque Murale) : ni statut ni malédiction, moins de 3 couleurs. */
export function taggable(c: Combat, k: Card): boolean {
  const d = c.def(k);
  return d.category !== 'statut' && d.category !== 'talent' && !isCurse(k) && (d.tags?.length ?? 0) < MAX_TAGS;
}

/** Malédiction (Vœu Brisé, Cauchemar, Poisse…). */
export function isCurse(card: Card): boolean {
  return CURSES.includes(card.defId) || card.defId === 'charbon';
}

/** Malédictions dans le deck du combat (main, pioche, défausse). */
export function curseCount(c: Combat): number {
  return [...c.hand, ...c.drawPile, ...c.discardPile].filter(isCurse).length;
}

/** Carte qu'un Imposteur peut imiter : n'importe quelle carte de la main, y compris un autre Imposteur. */
export function imitable(_c: Combat, _k: Card): boolean {
  return true;
}

/** Imposteur (Zorua) : la carte imposteur devient une copie de la carte choisie jusqu'à la fin du combat.
 *  Une nouvelle carte remplace l'ancienne dans la main : le deck de la run, lui, ne change pas. */
/** Rancœur (Zorua d'Hisui) : exécute les ennemis dont la Rancœur dépasse les PV restants (ou les égale avec Grief Absolu). */
/** Masque Kitsune : ajoute à la main la capacité d'un ennemi, gratuite jusqu'à la fin du combat. */
export function giveKitsuneCard(c: Combat, enemyId: string, moveId: string): void {
  const card = { uid: c.nextTempUid++, defId: copyId(enemyId, moveId), upgraded: false };
  if (!cardDef(card.defId)) return;
  c.freeCombat.add(card.uid);
  if (c.hand.length < MAX_HAND) c.hand.push(card); else c.discardPile.push(card);
}

/** Masque Kitsune : un gardien ou un Pokémon dominant à 50 Rancœur te cède sa capacité signature. */
export function kitsuneSignature(c: Combat, e: EnemyState): void {
  if (!c.has('masque-kitsune') || !(c.boss || c.elite) || c.kitsuneSig.has(e.uid) || (e.statuses.rancoeur ?? 0) < 50) return;
  const moves = ENEMY_DEFS[e.defId]?.moves ?? [];
  const sig = moves.find((m) => m.signature) ?? [...moves].sort((a, b) => (b.damage ?? 0) - (a.damage ?? 0))[0];
  if (!sig) return;
  c.kitsuneSig.add(e.uid);
  giveKitsuneCard(c, e.defId, sig.id);
  c.relicFired('masque-kitsune');
}

export function checkGrudge(c: Combat): void {
  const absolute = !!c.player.powers['grief-absolu'];
  for (const e of c.aliveEnemies()) {
    const r = e.statuses.rancoeur ?? 0;
    if (r > 0 && (r > e.hp || (absolute && r >= e.hp))) {
      c.events.push({ type: 'enemy-move', uid: e.uid, name: 'La Rancœur l’emporte !' });
      c.events.push({ type: 'grudge-kill', uid: e.uid });
      c.achAdd('rancoeurKills');
      c.loseHp(e, e.uid, e.hp, 'carte');
      // Masque Kitsune : l'ennemi exécuté laisse une de ses capacités, gratuite pour le combat
      if (c.has('masque-kitsune')) {
        const moves = (ENEMY_DEFS[e.defId]?.moves ?? []).filter((m) => !m.signature);
        if (moves.length) { giveKitsuneCard(c, e.defId, c.rng.pick(moves).id); c.relicFired('masque-kitsune'); }
      }
    }
  }
  c.checkEnd();
}

export function imitate(c: Combat, srcUid: number, targetUid: number): void {
  // Rancœur (Zorua d'Hisui) : chaque Imposteur déclenché maudit tous les ennemis
  if (c.grudge) for (const e of c.aliveEnemies()) c.addStatus(e, e.uid, 'rancoeur', 2);
  const i = c.hand.findIndex((k) => k.uid === srcUid);
  const model = c.hand.find((k) => k.uid === targetUid && k.uid !== srcUid);
  if (i < 0 || !model || !imitable(c, model)) return;
  const src = c.hand[i];
  const sd = c.def(src);
  c.pendingPick = null;
  const md = c.def(model);
  const copy = { uid: c.nextTempUid++, defId: md.keywords?.includes('imposteur') ? `leurre:${model.defId}` : model.defId, upgraded: model.upgraded || !!sd.imposteur?.upgraded };
  // Maître de l'Illusion : la copie gagne l'enchantement Écho pour le combat
  if (c.player.powers['maitre-illusion'] && !copy.defId.startsWith('ench:')) copy.defId = enchantId('echo', copy.defId);
  c.hand[i] = copy;
  c.copyUids.add(copy.uid);
  c.lastImitated = { defId: copy.defId, upgraded: copy.upgraded };
  if (c.shinySkin && c.chromaCharm) c.gainSpark(2); // Illusion Prismatique
  if (sd.imposteur?.block && c.phase === 'joueur') c.gainBlock(c.player, 'player', sd.imposteur.block + (c.player.statuses.defense ?? 0)); // Reflet Trompeur
  if (sd.imposteur?.boost) c.addStatus(c.player, 'player', sd.imposteur.boost.status, sd.imposteur.boost.stacks);
  if (sd.imposteur?.inflict) { const foes = c.aliveEnemies(); if (foes.length) { const t = foes[c.rng.int(0, foes.length - 1)]; c.addStatus(t, t.uid, sd.imposteur.inflict.status, sd.imposteur.inflict.stacks); } }
  if (sd.imposteur?.discount) c.turnDiscount.set(copy.uid, sd.imposteur.discount); // Contrefaçon
  if (c.plagiat > 0) { c.plagiat--; const pl = { uid: c.nextTempUid++, defId: copy.defId, upgraded: copy.upgraded }; c.copyUids.add(pl.uid); c.discardPile.push(pl); } // Plagiat
  if (c.player.powers.faussaire) c.gainBlock(c.player, 'player', 3 * c.player.powers.faussaire); // Faussaire
  if (c.player.powers['grand-imposteur']) c.draw(c.player.powers['grand-imposteur']); // Grand Imposteur
  c.imitatedTurn++;
  c.events.push({ type: 'player-move', name: `${sd.name} devient ${c.def(copy).name} !` });
  // Multi-Masques : d'autres copies vont dans la pioche
  for (let n = 0; n < (sd.imposteur?.extraToDraw ?? 0); n++) { const mm = { uid: c.nextTempUid++, defId: copy.defId, upgraded: copy.upgraded }; c.copyUids.add(mm.uid); c.drawPile.splice(c.rng.int(0, c.drawPile.length), 0, mm); }
  // Illusion Parfaite : +1 PA et la copie est gratuite ce tour
  const ip = c.player.powers['illusion-parfaite'] ?? 0;
  if (ip) { c.changeEnergy(ip, 'Illusion Parfaite'); c.freeUids.add(copy.uid); }
  // Masque Illusion : le premier effet Imposteur du combat se déclenche deux fois
  if (c.has('masque-illusion') && !c.used.has('masque-illusion')) {
    c.used.add('masque-illusion');
    c.relicFired('masque-illusion', () => {
      const extra = { uid: c.nextTempUid++, defId: copy.defId, upgraded: copy.upgraded };
      c.copyUids.add(extra.uid);
      if (c.hand.length < MAX_HAND) c.hand.push(extra); else c.discardPile.push(extra);
    });
  }
}

/** Zorua : prend la forme d'un ennemi (une fois par acte, géré par la run). */
export function disguiseAs(c: Combat, uid: number): boolean {
  const e = c.enemy(uid);
  if (!e || e.hp <= 0 || c.player.character !== 'zorua' || c.phase !== 'joueur') return false;
  const def = ENEMY_DEFS[e.defId];
  c.disguise = e.defId;
  c.disguiseCards = undefined;
  c.player.dex = e.dex;
  c.player.types = [...def.types];
  c.events.push({ type: 'player-move', name: `Imposteur : Zorua prend la forme de ${e.name} !` });
  if (c.has('joyau-tenebres')) c.relicFired('joyau-tenebres', () => c.addStatus(c.player, 'player', 'attaque', 1));
  giveDisguiseCard(c);
  return true;
}

/** Sous un déguisement : une capacité au hasard du Pokémon imité arrive en main (elle disparaît en fin de tour). */
export function giveDisguiseCard(c: Combat): void {
  if (c.hand.length >= MAX_HAND) return;
  // Déguisement en PNJ (Grodoudou, Pijako) : une de ses cartes
  if (c.disguiseCards?.length) {
    const card = { uid: c.nextTempUid++, defId: c.rng.pick(c.disguiseCards), upgraded: !!c.player.powers['role-principal'] };
    c.fleeting.add(card.uid);
    c.hand.push(card);
    c.events.push({ type: 'player-move', name: `Imposteur : ${cardDef(card.defId).name}` });
    return;
  }
  const def = c.disguise ? ENEMY_DEFS[c.disguise] : undefined;
  if (!def) return;
  const moves = def.moves.filter((m) => !m.mirrorOf && copyDef(copyId(def.id, m.id), false));
  if (!moves.length) return;
  const m = c.rng.pick(moves);
  const card = { uid: c.nextTempUid++, defId: copyId(def.id, m.id), upgraded: !!c.player.powers['role-principal'] };
  c.fleeting.add(card.uid);
  c.hand.push(card);
  c.events.push({ type: 'player-move', name: `Imposteur : ${m.name}` });
}

/** Imposteur (Zorua) : la carte src, glissée sur la carte target de la main, en devient une copie (gratuit). */
export function imitateCard(c: Combat, srcUid: number, targetUid: number): boolean {
  const src = c.hand.find((k) => k.uid === srcUid);
  const tgt = c.hand.find((k) => k.uid === targetUid);
  if (!src || !tgt || src.uid === tgt.uid || c.phase !== 'joueur' || c.pendingPick || c.skipTurn) return false;
  if (!c.def(src).keywords?.includes('imposteur') || !imitable(c, tgt)) return false;
  imitate(c, srcUid, targetUid);
  return true;
}

const GLITCH_FOE: StatusId[] = ['brulure', 'poison', 'peur', 'gel', 'paralysie', 'vampigraine', 'maudit', 'attraction'];
const GLITCH_SELF: StatusId[] = ['attaque', 'defense'];
/** MissingNo. : coût de 0 à 3, chaque valeur et chaque statut tirés au hasard (le type d'effet reste le même). */
/** better (Porygon-Z) : les valeurs ne baissent jamais, et le coût non plus ne monte pas. */
export function glitchRoll(c: Combat, d: CardDef, better = false, rng: Rng = c.rng): CardDef {
  // Erreur Fatale : chaque cumul élargit encore la plage (jusqu'à ×3, ×4…)
  const amp = c.player.powers['glitch-amplifie'] ?? 0;
  const r = (v: number) => (v > 0 ? (better ? rng.int(v + 1, Math.max(v + 2, Math.round(v * (2 + amp)))) : rng.int(1, Math.max(3 + amp, Math.round(v * (2 + amp))))) : v);
  const fx = (e: Effect): Effect => {
    const o: Record<string, unknown> = { ...e };
    for (const k of ['amount', 'stacks', 'per', 'count']) if (typeof o[k] === 'number') o[k] = r(o[k] as number);
    if (typeof o.hits === 'number') o.hits = better ? rng.int(o.hits as number, (o.hits as number) + 2) : rng.int(1, 4 + amp);
    if (e.kind === 'statut') o.status = rng.pick(e.on === 'soi' ? GLITCH_SELF : GLITCH_FOE);
    for (const k of ['protection', 'lumiere', 'effects', 'then']) if (Array.isArray(o[k])) o[k] = (o[k] as Effect[]).map(fx);
    return o as Effect;
  };
  // … et un type tiré au hasard parmi les 18
  return { ...d, cost: better ? (d.xCost ? d.cost : rng.int(0, Math.max(0, d.cost))) : rng.int(0, 3), xCost: better ? d.xCost : false, pokeType: rng.pick(ALL_TYPES), effects: d.effects.map(fx), glitch: true, keywords: [...(d.keywords ?? []).filter((k) => k !== 'glitchee'), 'glitchee'] };
}


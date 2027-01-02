// Ennemis : action du tour, intentions, Miroir Originel d'Arceus, gardiens (talents, phases, invocations).
import { isNemesis } from './nemesis';
import { activateTalent, talentOnTurn } from './enemy-talents';
import { championMove, GRIBOUILLE, resolveGribouille } from './champion';
import type { Combat } from './engine';
import { coopOf } from './coop-api';
import { teraIntent, zones4EnemyTurn } from './zones4';
import { hitAlly, togepiTakesHit, hitTogepi } from './nuit';
import { thawEnemy, enemyIncapacitated } from './statuses/skip-turn';
import type { EnemyState } from './types';
import type { EnemyMove, CardDef, Card, StatusId } from '../model';
import { computeDamage, withMoveField } from './damage';
import { TYPE_NAMES, BABY_FIGHTER, SHINY_CHANCE, MIRROR_X, ALL_TYPES, MAX_HAND } from './constants';
import { prickAttacker } from './statuses/shields';
import { hasWall } from './statuses/walls';
import { confusedEnemyAttack } from './statuses/confusion';
import { ENEMY_DEFS } from '../../data/enemies';
import { VIVILLON_PATTERNS } from '../../data/enemies-zones-3';
import { scaleX, cardDef, CURSES } from '../../data/cards';

/** Fait agir un ennemi (appelé un par un par l'interface, pour animer). */
export function enemyAct(c: Combat, uid: number): void {
  const e = c.enemy(uid);
  if (c.phase !== 'ennemi' || !e || e.hp <= 0) return;
  if (c.timeStop) { c.events.push({ type: 'enemy-move', uid, name: 'Figé dans le temps…' }); return; } // Hurle-Temps copié
  c.tickDots(e, uid);
  if (e.hp <= 0) return c.checkEnd();
  talentOnTurn(c, e); // talents des Pokémon sauvages
  // Némésis de Crèmy (Ronflex Glouton) : il dévore ta première sucrerie, sans son effet
  if (isNemesis(c, e) && c.player.character === 'cremy' && c.crem.orbs.length) { c.crem.orbs.shift(); c.crem.charges.shift(); c.events.push({ type: 'enemy-move', uid, name: `${e.name} dévore une de tes sucreries !` }); }
  if (c.gimmickOf(e) === 'clair-de-lune' && e.hp < e.maxHp) c.healEnemy(e, 4);
  if (c.gimmickOf(e) === 'ailes-aurore' && e.hp < e.maxHp) c.healEnemy(e, 8); // Ailes de l'Aurore
  if (e.flags.vanished) { e.flags.vanished = 0; c.events.push({ type: 'enemy-move', uid, name: `${e.name} ressurgit du Monde Distorsion !` }); }

  // Gel : à 3, l'ennemi passe son tour (un gardien inflige seulement la moitié de ses dégâts)
  const frozen = thawEnemy(c, e, uid);
  if (c.chained(e)) {
    c.relicFired('chaines-rouges', () => c.events.push({ type: 'enemy-move', uid, name: 'Entravé par les Chaînes Rouges !' }));
  } else if (!enemyIncapacitated(c, e, uid, frozen)) { // Gel, Attraction, Sommeil
    c.runMove(e, uid, e.intent, frozen);
    // Miroir Originel : Arceus joue aussi une deuxième de tes cartes
    for (const x0 of e.extraIntents ?? []) {
      if (c.phase !== 'ennemi' || e.hp <= 0) break;
      const x = x0.id === GRIBOUILLE ? resolveGribouille(c, e) : x0;
      if (!x) { c.events.push({ type: 'enemy-move', uid, name: 'Gribouille : rien à copier !' }); continue; }
      c.runMove(e, uid, x, frozen);
    }
  }
  zones4EnemyTurn(c, e); // Troupeau (Tauros), Décalquage (Tag-Tag) : après son action
  // Disparition (Giratina) : il reste intouchable jusqu'à son prochain tour
  if (e.intent.id === 'disparition' && c.gimmickOf(e) === 'revenant' && e.hp > 0) {
    e.flags.vanished = 1;
    c.events.push({ type: 'enemy-move', uid, name: `${e.name} disparaît dans le Monde Distorsion…` });
  }
  // Dynamax : il reprend sa taille normale après 3 tours
  if (c.gimmickOf(e) === 'dynamax' && !e.flags.dynaDone && (e.flags.dynaTurns = (e.flags.dynaTurns ?? 0) + 1) >= 3) {
    e.flags.dynaDone = 1;
    c.events.push({ type: 'enemy-move', uid, name: `${e.name.replace(' Dynamax', '')} reprend sa taille normale !` });
  }
  c.tickDurations(e);
  if (c.gimmickOf(e) === 'motif-changeant' && e.hp > 0) changePattern(c, e, true); // Prismillon change de motif
  c.rollIntent(e);
}

/** Prismillon : nouveau motif (sprite) et nouveau type. */
export function changePattern(c: Combat, e: EnemyState, announce: boolean): void {
  const pool = VIVILLON_PATTERNS.filter((p) => `666-${p.id}` !== e.altSprite);
  const p = c.rng.pick(pool);
  e.altSprite = `666-${p.id}`;
  e.types = [p.type];
  if (announce) c.events.push({ type: 'enemy-move', uid: e.uid, name: `${p.name} : ${e.name} devient de type ${TYPE_NAMES[p.type] ?? p.type} !` });
}

/** Une action d'ennemi (Arceus peut en enchaîner plusieurs dans un tour). */
export function runMove(c: Combat, e: EnemyState, uid: number, mv: EnemyMove, frozen: boolean): void {
  const m = frozen && c.boss && mv.damage ? { ...mv, damage: Math.floor(mv.damage! / 2) } : mv;
  if (m.id === 'hurle-temps') c.timeRoar = true;
  c.events.push({ type: 'enemy-move', uid, name: m.name, move: m, damage: m.damage !== undefined ? withMoveField(c, m, () => Math.floor(computeDamage(m.damage! + c.moveBonus(e, m), e, c.player, m.pokeType ?? 'normal').amount * c.fieldMult(m.pokeType ?? 'normal', c.has('lunettes-filtre')))) : undefined });
  if (m.meteo) c.setField(m.meteo);
  if (m.talent) activateTalent(c, e, m.talent); // carte Talent d'un Pokémon sauvage
  // Méga-Évolution : nouveau nom, nouveau sprite, Défense en plus
  if (m.mega) {
    e.name = m.mega.name;
    e.altSprite = m.mega.sprite;
    c.addStatus(e, uid, 'defense', m.mega.defense);
    c.events.push({ type: 'enemy-move', uid, name: `${m.mega.name} !` });
  }
  if (m.damage !== undefined && m.pokeType === 'glace' && c.gimmickOf(e) === 'glaciation') c.addStatus(c.player, 'player', 'gel', 1); // Glaciation
  if (m.damage !== undefined && c.gimmickOf(e) === 'criniere-couchant') c.addStatus(c.player, 'player', 'defense', -3); // Crinière du Couchant
  // Miroir Originel : Arceus prend le type de la carte qu'il vient d'utiliser (et la plaque qui va avec)
  if (c.gimmickOf(e) === 'miroir-originel' && m.pokeType && e.types[0] !== m.pokeType) {
    e.types = [m.pokeType];
    e.form = m.pokeType;
    c.events.push({ type: 'enemy-move', uid, name: `Arceus devient de type ${TYPE_NAMES[m.pokeType] ?? m.pokeType} !` });
  }
  // Soutien (Lumivole) : la Protection, le soin et le bonus vont à un allié encore debout
  const mate = m.ally ? c.aliveEnemies().find((x) => x.uid !== uid) : undefined;
  const sup = mate ?? e, supUid = mate ? mate.uid : uid;
  if (mate) c.events.push({ type: 'enemy-move', uid: mate.uid, name: `Soutenu par ${e.name} !` });
  if (m.block) c.gainBlock(sup, supUid, m.block);
  // Duo de champions : la Protection de l'un protège aussi l'autre
  if (m.block && c.champion?.character === 'duo') for (const o of c.aliveEnemies()) if (o.uid !== supUid) c.gainBlock(o, o.uid, m.block);
  if (m.heal) c.healEnemy(sup, m.heal);
  const extra = c.moveBonus(e, m);
  if (m.escalate) e.flags[m.id] = (e.flags[m.id] ?? 0) + 1;
  // Intangible (Munja) : les attaques et techniques ennemies passent à travers
  const ghost = (c.player.statuses.intangible ?? 0) > 0;
  const sheltered = ghost || (c.player.statuses['abri-total'] ?? 0) > 0; // Abri (Munja) : seules les attaques sont annulées
  if (ghost && (m.damage !== undefined || m.playerStatus || m.addCards || m.discard)) c.events.push({ type: 'enemy-move', uid, name: 'Ça passe à travers !' });
  else if (sheltered && m.damage !== undefined) c.events.push({ type: 'enemy-move', uid, name: 'Abri : l’attaque est annulée !' });
  c.attacker = e;
  // Nuit Noire (Zorua) : l'attaque échoue
  if (m.damage !== undefined && e.statuses.ratage) {
    delete e.statuses.ratage;
    c.events.push({ type: 'status', target: uid, status: 'ratage', stacks: -1 });
    c.events.push({ type: 'enemy-move', uid, name: `${e.name} rate son attaque !` });
    c.attacker = null;
    return;
  }
  if (m.damage !== undefined) e.attackedTurn = c.turn;
  hitAlly(c, e, m, extra); // Éthernatos : ses attaques touchent aussi l'allié
  // Mur de Glace (M. Mime de Galar) : attaquer à travers un mur donne 1 Gel
  if (m.damage !== undefined && c.iceWalls && !sheltered && hasWall(c.player)) { c.events.push({ type: 'enemy-move', uid, name: 'Le mur de glace gèle l’attaquant !' }); c.addStatus(e, uid, 'gel', 1); }
  // Leurre (Zorua) : l'attaque frappe un autre ennemi, ou l'attaquant lui-même s'il est seul
  if (m.damage !== undefined && e.statuses.leurre) {
    delete e.statuses.leurre;
    c.events.push({ type: 'status', target: uid, status: 'leurre', stacks: -1 });
    const others = c.aliveEnemies().filter((x) => x.uid !== uid);
    const victim = others.length ? c.rng.pick(others) : e;
    c.events.push({ type: 'enemy-move', uid, name: others.length ? `Leurré : ${e.name} frappe ${victim.name} !` : `Leurré : ${e.name} se frappe lui-même !` });
    for (let i = 0; i < (m.hits ?? 1) && victim.hp > 0; i++) c.dealDamage(victim, victim.uid, computeDamage(m.damage + extra, e, victim, m.pokeType ?? 'normal').amount, 'normal');
    c.checkEnd();
    c.attacker = null;
    return;
  }
  // Togepi : une attaque sur deux le vise lui plutôt que toi
  if (m.damage !== undefined && !sheltered && togepiTakesHit(c)) {
    c.events.push({ type: 'enemy-move', uid, name: `${e.name} attaque Togepi !` });
    const dealt = hitTogepi(c, e, m, extra);
    if (m.drain && e.hp > 0 && dealt > 0) c.healEnemy(e, Math.floor(dealt / 2));
    if (m.recoil && e.hp > 0) c.dealDamage(e, uid, m.recoil, 'normal');
  } else if (m.damage !== undefined && !sheltered) {
    // Le Bébé Kangourex peut être visé (3 chances sur 10)
    const fam = c.player.familiar;
    let dealt = 0;
    for (let i = 0; i < (m.hits ?? 1) && c.phase === 'ennemi'; i++) {
      if (c.player.statuses.intangible) { c.events.push({ type: 'enemy-move', uid, name: 'Ça passe à travers !' }); break; } // Pierre Nuit : Intangible en plein enchaînement
      // Le Bébé fait bouclier : tant qu'il est debout, il encaisse les coups ; le surplus touche Kangourex
      if (fam && fam.hp > 0 && !isNemesis(c, e)) { // la némésis de Kangourex passe à côté du Bébé
        const { amount, effectiveness } = computeDamage(m.damage + extra, e, BABY_FIGHTER, m.pokeType ?? 'normal');
        let hitAmount = Math.floor(amount * c.fieldMult(m.pokeType ?? 'normal', c.has('lunettes-filtre')));
        // La Protection de Kangourex est consommée avant que le Bébé soit touché (sauf attaque qui perce la Protection)
        const shield = m.pierce ? 0 : Math.min(c.player.block, hitAmount);
        if (shield > 0) {
          c.player.block -= shield;
          hitAmount -= shield;
          c.events.push({ type: 'damage', target: 'player', amount: 0, blocked: shield, effectiveness });
        }
        const left = hitAmount > 0 ? c.hitFamiliar(hitAmount, effectiveness) : 0;
        dealt += amount;
        if (left > 0) c.dealDamage(c.player, 'player', left, effectiveness);
        prickAttacker(c, e, uid); // Épine
        continue;
      }
      let { amount, effectiveness } = computeDamage(m.damage + extra, e, c.player, m.pokeType ?? 'normal');
      amount = Math.floor(amount * c.fieldMult(m.pokeType ?? 'normal', c.has('lunettes-filtre')));
      if (c.resists.has(m.pokeType ?? 'normal')) amount = Math.floor(amount / 2);
      // Perce-Protection (capacité) ou Téra-Voltage (moitié de la Protection ignorée)
      const hidden = m.pierce ? c.player.block : (c.gimmickOf(e) === 'teravolt' || c.gimmickOf(e) === 'turbobrasier') ? Math.ceil(c.player.block / 2) : 0;
      c.player.block -= hidden;
      c.dealDamage(c.player, 'player', amount, effectiveness);
      c.player.block += hidden;
      // Cauchemar Illusoire (Zorua) : sous Tourmente, l'ennemi se blesse d'une partie du coup
      const ci = c.player.powers['cauchemar-illusoire'] ?? 0;
      if (ci && (e.statuses.tourmente ?? 0) > 0 && amount > 0 && e.hp > 0) c.dealDamage(e, uid, Math.floor(amount * 0.25 * ci), 'normal');
      // Vulné-Assurance : une attaque super efficace subie donne Attaque +3 (une fois par combat)
      if (effectiveness === 'super' && !c.weaknessPolicyUsed && c.has('vulne-assurance') && c.player.hp > 0) {
        c.weaknessPolicyUsed = true;
        c.relicFired('vulne-assurance', () => c.addStatus(c.player, 'player', 'attaque', 3));
      }
      dealt += amount;
      prickAttacker(c, e, uid); // Épine : l'attaquant se pique à chaque coup
    }
    // Absorb-Volt (Zeraora) : une attaque Électrik lui donne 2 Courant
    if (m.pokeType === 'electrik' && c.player.character === 'zeraora' && c.player.hp > 0) { c.events.push({ type: 'player-move', name: 'Absorb-Volt : +2 Courant !' }); c.addStatus(c.player, 'player', 'courant', 2); }
    confusedEnemyAttack(c, e, uid); // Confusion : l'ennemi confus se blesse en attaquant
    // Drain : récupère la moitié des dégâts ; Contrecoup : se blesse
    if (m.drain && e.hp > 0 && dealt > 0) c.healEnemy(e, Math.floor(dealt / 2));
    // Bulbe : une attaque Eau te renforce
    if (m.pokeType === 'eau' && m.damage !== undefined && c.has('bulbe') && c.player.hp > 0) {
      c.relicFired('bulbe', () => { c.addStatus(c.player, 'player', 'attaque', 1); c.addStatus(c.player, 'player', 'defense', 1); });
    }
    if (m.recoil && e.hp > 0) c.dealDamage(e, uid, m.recoil, 'normal');
    if (c.has('casque-brut') && c.phase === 'ennemi' && e.hp > 0) {
      c.relicFired('casque-brut', () => c.dealDamage(e, uid, 3, 'normal'));
    }
  }
  c.attacker = null;
  if (m.playerStatus && c.phase === 'ennemi' && !ghost) {
    if (m.playerStatus.status === 'vampigraine') c.seedSource = uid; // c'est lui qui se soignera
    c.addStatus(c.player, 'player', m.playerStatus.status, m.playerStatus.stacks);
  }
  if (m.selfStatus) c.addStatus(sup, supUid, m.selfStatus.status, m.selfStatus.stacks);
  if (m.addCards && c.phase === 'ennemi' && !ghost) c.addBossCards(m.addCards.id, m.addCards.count, m.addCards.to);
  if (m.discard && c.phase === 'ennemi' && !ghost) exhaustByEnemy(c, m.discard, m.name);
  if (m.summon) c.summon(m.summon.id, m.summon.max);
  // Gromago (Corps en Or) : chaque attaque te vole 20 ₽ et le renforce
  if (m.damage !== undefined && !sheltered && c.gimmickOf(e) === 'corps-en-or' && c.phase === 'ennemi') {
    const lost = Math.min(20, Math.max(0, c.moneyStart + c.moneyGained));
    if (lost > 0) {
      c.moneyGained -= lost;
      c.events.push({ type: 'enemy-move', uid, name: `${e.name} te vole ${lost} ₽ !` });
      c.addStatus(e, uid, 'attaque', 1);
    }
  }
  // Mewtwo Corrompu : son type change à chaque tour
  if (c.gimmickOf(e) === 'corrompu' && e.hp > 0) e.types = [c.rng.pick(ALL_TYPES)];
  // Larcin Doré (Mordudor) : il te vole une carte rare pour le reste du combat
  if (m.id === 'larcin-dore' && c.gimmickOf(e) === 'voleur' && !c.stolen && c.phase === 'ennemi' && !ghost) c.stealCard(e);
  // Mordudor : il s'enfuit avec ta carte
  if (m.flee && c.phase === 'ennemi' && e.hp > 0) {
    c.escapedWith = c.stolen;
    c.events.push({ type: 'enemy-move', uid, name: c.stolen ? `${e.name} s'enfuit avec ${cardDef(c.stolen.defId).name} !` : `${e.name} s'enfuit !` });
    c.fled = true;
    c.phase = 'victoire';
  }
  e.history.push(m.id);
}

export function spawnEnemy(c: Combat, id: string): EnemyState {
  const d = ENEMY_DEFS[id];
  if (!d) throw new Error(`Ennemi inconnu : ${id}`);
  const hp = Math.round(c.rng.int(d.hp[0], d.hp[1]) * (c.enemyPower ?? 1) * (c.relics?.has('orbe-perle') ? 1.2 : 1));
  return {
    uid: c.nextEnemyUid++, defId: id, name: d.name, dex: d.dex, types: [...d.types],
    hp, maxHp: hp, block: 0, statuses: {}, intent: d.moves[0], history: [], flags: {},
    shiny: c.rng.next() < SHINY_CHANCE * (c.chromaCharm ? 3 : 1), phase: 1, step: 0,
    sleepResist: c.boss || c.elite || undefined,
  };
}

/** Choix pondéré, sans jamais répéter la même action 3 fois de suite. */
/** Arceus (Miroir Originel) : il copie une carte du deck du joueur, en plus fort ; Jugement tous les 4 tours. */
export function mirrorMove(self: Combat, e: EnemyState): EnemyMove {
  const def = ENEMY_DEFS[e.defId];
  e.step++;
  e.extraIntents = [];
  // Jugement prend le type de la plaque actuelle d'Arceus
  if (e.step % 4 === 0) return { ...def.moves.find((m) => m.id === 'jugement')!, pokeType: e.types[0] ?? 'normal' };
  // Multijoueur : il copie une carte du deck de chacun (deux à deux, trois à trois), avec le nom de son propriétaire
  const decks = coopOf(self)?.mirrorDecks();
  if (decks && decks.length >= 2) {
    const moves = decks.filter((d) => d.cards.length).map((d) => {
      const useful = d.cards.filter((c) => self.mirrorUseful(self.cardAsMove(c, e, false)));
      const card = self.rng.pick(useful.length ? useful : d.cards);
      const m = self.cardAsMove(card, e);
      return { ...m, name: `${m.name} (${d.name})` };
    });
    if (moves.length) { e.extraIntents = moves.slice(1); return moves[0]; }
  }
  // Il joue deux de tes cartes, avec exactement leurs effets (version améliorée comprise)
  const all = [...self.hand, ...self.drawPile, ...self.discardPile, ...self.exhaustPile];
  if (!all.length) return def.moves[0];
  // Il évite les cartes qui ne lui servent à rien (pioche, PA, effets réservés au joueur…)
  const useful = all.filter((c) => self.mirrorUseful(self.cardAsMove(c, e, false)));
  const pool = useful.length ? useful : all;
  const a = self.rng.pick(pool);
  const rest = pool.filter((c) => c !== a);
  const b = rest.length ? self.rng.pick(rest) : null;
  if (b) e.extraIntents = [self.cardAsMove(b, e)];
  return self.cardAsMove(a, e);
}

/** Une carte copiée a-t-elle un vrai effet entre les mains d'Arceus ? */
export function mirrorUseful(_c: Combat, m: EnemyMove): boolean {
  return (m.damage ?? 0) > 0 || !!m.playerStatus || (m.block ?? 0) > 0 || (m.heal ?? 0) > 0 || !!m.selfStatus;
}

/** La carte telle qu'Arceus la joue : une carte X est jouée avec X = 2. */
export function mirrorDef(c: Combat, defId: string, upgraded: boolean): CardDef {
  const d = c.def({ uid: -1, defId, upgraded });
  return d.xCost ? { ...scaleX(d, MIRROR_X), xCost: false, cost: MIRROR_X, artName: d.artName ?? d.name.replace(/\+$/, ''), name: `${d.name} (X=${MIRROR_X})` } : d;
}

/** Une carte du joueur jouée par Arceus : mêmes valeurs que la carte (améliorée ou non), X = 2 pour les cartes X. */
export function cardAsMove(c: Combat, card: Card, e?: EnemyState, filler = true): EnemyMove {
  const d = c.mirrorDef(card.defId, card.upgraded);
  let damage = 0, hits = 1, block = 0, heal = 0;
  let playerStatus: EnemyMove['playerStatus'];
  let selfStatus: EnemyMove['selfStatus'];
  const own = (s: StatusId) => e?.statuses[s] ?? 0;
  for (const eff of d.effects) {
    if (eff.kind === 'degats') { damage += eff.amount + (eff.parProtection ? block : 0); hits = Math.max(hits, eff.hitsMax ? c.rng.int(eff.hits ?? 1, eff.hitsMax) : eff.hits ?? 1); }
    else if (eff.kind === 'degats-aura' || eff.kind === 'degats-pv-perdus' || eff.kind === 'concentration' || eff.kind === 'lance-soleil') damage += 'amount' in eff && typeof eff.amount === 'number' ? eff.amount : 12;
    else if (eff.kind === 'protection') block += eff.amount;
    // Protections calculées : Arceus s'en sert aussi, à partir de son propre état
    else if (eff.kind === 'protection-par-soi') block += own(eff.status) * eff.mult;
    else if (eff.kind === 'protection-par-statut') block += (c.player.statuses[eff.status] ?? 0) * eff.mult;
    else if (eff.kind === 'protection-cible') block += c.player.block;
    else if (eff.kind === 'protection-aura' || eff.kind === 'aura-protection' || eff.kind === 'protection-par-bebe' || eff.kind === 'protection-pv-bebe' || eff.kind === 'bebe-protection') block += 8;
    else if (eff.kind === 'soin') heal += eff.amount;
    else if (eff.kind === 'statut' && eff.on !== 'soi' && !eff.si && !playerStatus) playerStatus = { status: eff.status, stacks: eff.stacks };
    else if (eff.kind === 'statut' && eff.on === 'soi' && (!selfStatus || eff.status === 'mue')) selfStatus = { status: eff.status, stacks: eff.stacks };
    // Cartes de Munja qui donnent des Mues plus tard ou sous condition : Arceus gagne ses Mues tout de suite
    else if ((eff.kind === 'mue-si-multi' || eff.kind === 'mue-differee') && selfStatus?.status !== 'mue') selfStatus = { status: 'mue', stacks: eff.amount };
    else if (eff.kind === 'pouvoir' && eff.power === 'eclosion-fantome' && selfStatus?.status !== 'mue') selfStatus = { status: 'mue', stacks: eff.amount };
  }
  const base = { id: `miroir-${d.id}`, name: d.name, weight: 0, pokeType: d.pokeType, signature: true, mirrorOf: card.defId, mirrorUp: card.upgraded,
    block: block || undefined, heal: heal || undefined, playerStatus, selfStatus };
  if (damage > 0) return { ...base, intent: 'attaque', damage: Math.round(damage / 1), hits };
  if (playerStatus) return { ...base, intent: 'handicap' };
  if (block && !selfStatus) return { ...base, intent: 'defense' };
  return { ...base, intent: 'boost', selfStatus: selfStatus ?? (block || heal || !filler ? undefined : { status: 'attaque', stacks: 1 }) };
}

export function rollIntent(c: Combat, e: EnemyState): void {
  const def = ENEMY_DEFS[e.defId];
  if (def.gimmick?.id === 'miroir-originel') { e.intent = c.mirrorMove(e); return; }
  if (def.gimmick?.id === 'champion') { e.intent = championMove(c, e); return; }
  // Méga-Évolution (Taupiqueur) : forcée au premier tour
  if (def.opener && !e.flags.opened) { e.flags.opened = 1; e.intent = def.moves.find((m) => m.id === def.opener) ?? def.moves[0]; return; }
  const order = e.phase === 2 && def.phase2 ? def.phase2.pattern : def.pattern;
  if (order) {
    const id = order[e.step % order.length];
    e.step++;
    e.intent = def.moves.find((m) => m.id === id) ?? def.moves[0];
    teraIntent(c, e);
    return;
  }
  const moves = def.moves;
  const [a, b] = e.history.slice(-2);
  const allowed = (a !== undefined && a === b ? moves.filter((m) => m.id !== a) : moves).filter((m) => m.weight > 0);
  e.intent = c.rng.weighted(allowed.length ? allowed : moves);
  // Danse d'Éveil (Prismillon) : le type de son motif actuel
  if (e.intent.id === 'danse-eveil') e.intent = { ...e.intent, pokeType: e.types[0] ?? 'insecte' };
  // Puissance Cachée (Zarbi) : le type est tiré au hasard (annoncé dans l'intention)
  if (e.intent.randomType) e.intent = { ...e.intent, pokeType: c.rng.pick(ALL_TYPES) };
  // Monde Glitché / Mewtwo Corrompu : l'attaque annoncée est glitchée
  if (c.zoneRule === 'glitch' || def.gimmick?.id === 'corrompu') e.intent = glitchMove(c, e.intent);
  teraIntent(c, e); // Bosquet Tagué : Téra Explosion
}

const GLITCH_HIT: StatusId[] = ['brulure', 'poison', 'peur', 'gel', 'paralysie', 'confusion'];
/** Attaque glitchée : type, puissance et effets tirés au hasard autour de l'attaque d'origine. */
export function glitchMove(c: Combat, m: EnemyMove): EnemyMove {
  if (m.flee || m.intent === 'recharge' || m.summon || m.glitch) return m;
  const r = (v: number) => c.rng.int(Math.max(1, Math.round(v * 0.5)), Math.max(2, Math.round(v * 1.6)));
  const g: EnemyMove = { ...m, glitch: true, pokeType: c.rng.pick(ALL_TYPES) };
  if (m.damage !== undefined) g.damage = r(m.damage);
  if (m.hits) g.hits = c.rng.int(1, m.hits + 1);
  if (m.block) g.block = r(m.block);
  if (m.heal) g.heal = r(m.heal);
  if (m.playerStatus && m.playerStatus.stacks > 0) g.playerStatus = { status: c.rng.pick(GLITCH_HIT), stacks: c.rng.int(1, m.playerStatus.stacks + 1) };
  else if (m.damage !== undefined && c.rng.next() < 0.35) g.playerStatus = { status: c.rng.pick(GLITCH_HIT), stacks: 1 };
  if (m.selfStatus && m.selfStatus.stacks > 0) g.selfStatus = { status: c.rng.pick(['attaque', 'defense'] as StatusId[]), stacks: c.rng.int(1, m.selfStatus.stacks + 1) };
  return g;
}

/** Gardien à deux phases : sous le seuil de PV, il change d'ordre d'actions et se renforce. */
export function checkPhase(c: Combat, e: EnemyState): void {
  const p2 = ENEMY_DEFS[e.defId]?.phase2;
  if (!p2 || e.phase === 2 || e.hp > e.maxHp * p2.below) return;
  e.phase = 2;
  e.step = 0;
  c.events.push({ type: 'enemy-move', uid: e.uid, name: p2.name });
  if (p2.block) c.gainBlock(e, e.uid, p2.block);
  if (p2.selfStatus) c.addStatus(e, e.uid, p2.selfStatus.status, p2.selfStatus.stacks);
  // Transformation (Necrozma Crinière du Couchant / Ailes de l'Aurore)
  if (p2.transform) { e.name = p2.transform.name; e.types = [...p2.transform.types]; e.altSprite = p2.transform.sprite; }
  c.rollIntent(e);
}

export function gimmickOf(_c: Combat, e: EnemyState): string | undefined {
  const def = ENEMY_DEFS[e.defId];
  // Rayon Simple : talent annulé (jamais celui d'un champion du Tournoi)
  if ((e.statuses.simple ?? 0) > 0 && def?.gimmick?.id !== 'champion') return undefined;
  if (e.phase === 2 && def?.phase2?.transform) return def.phase2.transform.gimmick.id;
  return def?.gimmick?.id;
}

export function bossAlive(c: Combat, id: string): boolean {
  return c.aliveEnemies().some((e) => c.gimmickOf(e) === id);
}

/** Cartes de gardien glissées dans le deck pour ce combat. */
export function addBossCards(c: Combat, id: string, count: number, to: 'pioche' | 'defausse' | 'main'): void {
  for (let i = 0; i < count; i++) {
    const card: Card = { uid: c.nextTempUid++, defId: id, upgraded: false };
    if (to === 'main' && c.hand.length < MAX_HAND) c.hand.push(card);
    else if (to === 'defausse') c.discardPile.push(card);
    else c.drawPile.splice(c.rng.int(0, c.drawPile.length), 0, card);
  }
  const where = to === 'main' ? 'ta main' : to === 'defausse' ? 'ta défausse' : 'ta pioche';
  c.events.push({ type: 'player-move', name: `${count} ${cardDef(id).name} dans ${where}` });
  c.events.push({ type: 'card-added', def: cardDef(id), to, count });
}

export function summon(c: Combat, id: string, max: number): void {
  if (c.aliveEnemies().filter((e) => e.defId === id).length >= max || c.aliveEnemies().length >= 4) return;
  const e = c.spawnEnemy(id);
  c.enemies.push(e);
  c.rollIntent(e);
  c.events.push({ type: 'enemy-move', uid: e.uid, name: 'Arrive en renfort !' });
}

/** Dialga Primal retenu par les Chaînes Rouges (ses 2 premiers tours). */
export function chained(c: Combat, e: EnemyState): boolean { return e.defId === 'dialga-primal' && c.turn <= 2 && c.has('chaines-rouges'); }

/** Attaque d'un gardien ou d'un dominant qui épuise tes cartes : au hasard dans ta main, puis ta défausse, puis ta pioche
 *  (les malédictions sont épargnées). Les cartes épuisées sont montrées à l'écran. */
export function exhaustByEnemy(c: Combat, n: number, by: string): void {
  const ok = (k: Card) => !CURSES.includes(k.defId) && c.def(k).category !== 'statut';
  const gone: Card[] = [];
  for (const pile of [c.hand, c.discardPile, c.drawPile]) {
    while (gone.length < n) {
      const pool = pile.filter(ok);
      if (!pool.length) break;
      const k = c.rng.pick(pool);
      pile.splice(pile.indexOf(k), 1);
      gone.push(k);
    }
  }
  if (!gone.length) return;
  for (const k of gone) c.exhaustCard(k);
  c.events.push({ type: 'card-exhausted', defs: gone.map((k) => c.def(k)), by });
  c.events.push({ type: 'player-move', name: `${gone.map((k) => c.def(k).name).join(', ')} ${gone.length > 1 ? 'sont épuisées' : 'est épuisée'}` });
}

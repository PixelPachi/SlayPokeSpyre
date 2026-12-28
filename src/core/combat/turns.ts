// Déroulement des tours : début et fin du tour du joueur, fin du tour ennemi, trames du Tisserand.
import { checkGrudge, glitchRoll } from './cards';
import { triggerAdaptable } from './evoli';
import type { Combat } from './engine';
import { frenzyTurnEnd } from './zones4';
import { allyAttack, dynamaxTurnEnd } from './nuit';
import { CHARACTERS } from '../../data/characters';
import { expireTenace, mysticGuard } from './statuses/shields';
import { releaseFocus } from './statuses/concentration';
import { paralysisEnergy } from './statuses/durations';
import { playerTurnSkips, playerSleepTick } from './statuses/skip-turn';
import { cardDef, CARD_DEFS, CURSES } from '../../data/cards';
import { HAND_SIZE, MAX_HAND } from './constants';
import { decayElan } from './statuses/stats';
import { tickEnemyWalls, tickWalls } from './statuses/walls';
import { trameFx } from '../../data/tissage';
import type { CardDef } from '../model';
import { championRelicsTurn } from './champion-relics';
import { zeraoraTurnEnd, zeraoraTurnStart } from './zeraora';
import { brindibouAfterDraw, brindibouTurnStart } from './brindibou';
import { cremyAfterDraw, cremyTurnEnd, cremyTurnStart, ovenAfterDraw } from './cremy';
import { polesTurnStart } from './effects/duo-poles';

export function startPlayerTurn(self: Combat): void {
  self.endingTurn = false;
  if (self.roleRestore && self.roleKeep) { self.player.types = self.roleRestore; self.roleRestore = null; self.roleKeep = false; } // Rôle (Zorua) : fin du tour ennemi
  // Photo de Ningale (Munja) : aucune Mue au début du tour → une carte de plus
  const noMue = !((self.player.statuses.mue ?? 0) > 0);
  self.turn++;
  self.logMark({ type: 'turn', who: 'joueur' });
  self.inspireActive = self.inspirePending;
  self.inspirePending = false;
  self.phase = 'joueur';
  self.attacksThisTurn = 0;
  self.cardsThisTurn = 0;
  self.drawnTurn = 0;
  self.techsThisTurn = 0;
  self.sprayUsed = false;
  self.oddUsed = false;
  self.gemsUsed.clear();
  self.freeUids.clear();
  // Prescience : les dégâts annoncés tombent maintenant
  for (const x of self.delayed.splice(0)) { const e = self.enemy(x.uid); if (e && e.hp > 0) { self.events.push({ type: 'player-move', name: `${x.name ?? 'Prescience'} !` }); self.dealDamage(e, e.uid, x.amount, 'normal'); } }
  if (self.aliveEnemies().length === 0) self.checkEnd();
  if (self.duo) { self.duo.seq = []; self.duo.posipiTurn = 0; } // la Décharge Synchro ne se crée qu’une fois par combat
  self.pileAtk = false; self.pileDef = false; self.fusedSeq = [];
  if (self.tempEpine) { self.player.statuses.epine = Math.max(0, (self.player.statuses.epine ?? 0) - self.tempEpine); self.tempEpine = 0; }
  if (self.player.familiar) self.player.familiar.block = 0;
  if (self.ally?.kind === 'togepi') self.ally.block = 0; // la Protection de Togepi retombe avec la tienne
  // Corail (Gardien Océanique) : le Bébé se protège à chaque tour
  if (self.has('corail') && self.player.familiar && self.player.familiar.hp > 0) self.player.familiar.block += 3;
  if (self.dragonStage() >= 2 && self.player.familiar && self.player.familiar.hp > 0) self.player.familiar.block += 3; // Drackhaus : carapace
  self.babyHits = 0;
  // Lumargile : la Protection n'est que divisée par deux au lieu de disparaître
  self.player.block = 0;
  if (self.elanBlock > 0) { const n = self.elanBlock; self.elanBlock = 0; self.gainBlock(self.player, 'player', n); }
  // Évoluroc : tant que le Pokémon n'a pas évolué, 3 Protection à chaque tour
  const chDef = CHARACTERS[self.player.character];
  if (self.has('evoluroc') && (chDef.evolutions?.length ?? 0) > 0 && self.player.dex === chDef.dex[0]) self.relicFired('evoluroc', () => self.gainBlock(self.player, 'player', 3));
  // Encens Doux (Kangourex) : le Bébé récupère 2 PV
  const fam0 = self.player.familiar;
  if (self.has('encens-doux') && fam0 && fam0.hp > 0 && fam0.hp < fam0.maxHp) { fam0.hp = Math.min(fam0.maxHp, fam0.hp + 2); self.relicFired('encens-doux'); }
  self.player.energy = self.player.maxEnergy;
  if (self.player.powers['coeur-du-temps'] && self.turn % 3 === 0) { self.player.energy += self.player.powers['coeur-du-temps']; self.events.push({ type: 'player-move', name: `Cœur du Temps : +${self.player.powers['coeur-du-temps']} PA` }); }
  if (self.turn === 1 && self.has('ralentiqueue')) self.relicFired('ralentiqueue', () => { self.player.energy = 1; }); // Ralentiqueue
  // Glace Éternelle : les PA gardés du tour précédent
  if (self.savedEnergy > 0 && self.has('glace-eternelle')) { self.player.energy += self.savedEnergy; self.relicFired('glace-eternelle'); }
  self.savedEnergy = 0;
  // Lichen Lumineux : 3 dégâts à tous à chaque tour ; Pare-Effet : 14 Protection au 2e tour
  if (self.has('lichen-lumineux')) self.relicFired('lichen-lumineux', () => { for (const e of self.aliveEnemies()) self.dealDamage(e, e.uid, 3, 'normal'); self.checkEnd(); });
  if (self.turn === 2 && self.has('pare-effet')) self.relicFired('pare-effet', () => self.gainBlock(self.player, 'player', 14));
  expireTenace(self);
  if (self.player.statuses['abri-total']) { delete self.player.statuses['abri-total']; self.events.push({ type: 'status', target: 'player', status: 'abri-total', stacks: -1 }); }
  if (self.player.statuses.intangible) { delete self.player.statuses.intangible; self.events.push({ type: 'status', target: 'player', status: 'intangible', stacks: -1 }); }
  if (self.nextMue) { self.addStatus(self.player, 'player', 'mue', self.nextMue); self.nextMue = 0; } // Ténacité (Munja)
  self.tickDots(self.player, 'player');
  if (self.player.hp <= 0) return self.checkEnd();
  // Orbe Toxique / Orbe Flamme : posés après les dégâts de statut du 1er tour, pour commencer vraiment avec 3 Poison / 2 Brûlure
  if (self.turn === 1 && self.has('orbe-toxique')) self.addStatus(self.player, 'player', 'poison', 3);
  if (self.turn === 1 && self.has('orbe-flamme')) self.addStatus(self.player, 'player', 'brulure', 2);
  // Mitra-Poing : la frappe concentrée part si aucun dégât n'a été subi
  if (releaseFocus(self)) return;
  // Distorsion du Temps (Dialga) : à partir du 3e tour, 1 PA de moins jusqu'à la fin du combat
  if (self.bossAlive('distorsion') && self.turn >= 3) self.changeEnergy(-1, 'Distorsion du Temps');
  // Hurle-Temps : le tour suivant, 2 PA de moins
  if (self.timeRoar) { self.timeRoar = false; self.changeEnergy(-2, 'Hurle-Temps'); }
  self.attacksOn = {};
  paralysisEnergy(self); // Paralysie : 1 PA de moins ce tour
  if (self.rechargePa) { const n = self.rechargePa; self.rechargePa = 0; self.changeEnergy(-n, 'Recharge'); }
  // Lance-Soleil chargé au tour précédent : le rayon frappe tous les ennemis
  for (const sol of self.pendingSolar.splice(0)) {
    self.events.push({ type: 'player-move', name: 'Lance-Soleil !' });
    for (const e of self.aliveEnemies()) self.strike(e, sol.amount, sol.d);
    self.checkEnd();
    if (self.phase !== 'joueur') return;
  }
  playerTurnSkips(self); // Gel à 3, Étourdi
  const pw = self.player.powers;
  // Venin Corrosif : le Poison des ennemis s'aggrave, le duo se soigne
  if (pw['venin-corrosif']) {
    const poisoned = self.aliveEnemies().filter((e) => (e.statuses.poison ?? 0) > 0);
    for (const e of poisoned) self.addStatus(e, e.uid, 'poison', pw['venin-corrosif']);
    if (poisoned.length) self.healPlayer(poisoned.length);
  }
  if (pw.plenitude) self.gainAura(pw.plenitude, true); // talent d'une carte : donne de l'Aura à tous
  if (pw['champ-herbu']) self.healPlayer(pw['champ-herbu']);
  if (pw.racines) self.gainBlock(self.player, 'player', pw.racines);
  if (pw['peau-dure']) self.addStatus(self.player, 'player', 'epine', pw['peau-dure']);
  if (pw.eveil && self.player.familiar) self.player.familiar.power += pw.eveil;
  if (pw.croissance) self.invoke(pw.croissance);
  if (pw.turbo) self.addStatus(self.player, 'player', 'elan', pw.turbo);
  zeraoraTurnStart(self); // Pile Plasma, Réacteur Plasma, Instinct Traqueur
  brindibouTurnStart(self); // Plume Spectrale d'Archéduc, Arc-Feuille, talents
  polesTurnStart(self); // Duo : Champ Plus
  cremyTurnStart(self); // Trèfles, Recette de la Maison, Crème Montée
  if (pw['courant-marin'] && self.player.familiar && self.player.familiar.hp > 0) { const g = 4 * pw['courant-marin']; self.player.familiar.block += g; self.events.push({ type: 'block', target: 'bebe', amount: g }); } // Courant Marin
  // Garde Parentale (Kangourex) : le Bébé gagne 3 Protection + 1 par Rage
  if (pw['garde-parentale'] && self.player.familiar && self.player.familiar.hp > 0) { const g = (3 + (self.player.statuses.rage ?? 0)) * pw['garde-parentale']; self.player.familiar.block += g; self.events.push({ type: 'block', target: 'bebe', amount: g }); }
  self.ningaleTurn = 0;
  self.rebuilt = 0;
  if (pw['mur-invisible'] && !self.player.statuses['mur-protection'] && !self.player.statuses['mur-lumiere']) self.resolve({ kind: 'mur', mur: 'mur-protection' }, cardDef('mime-protection'), undefined); // Mur Invisible (M. Mime)
  if (pw['ombre-eternelle']) self.resolve({ kind: 'recupere-epuisee', count: pw['ombre-eternelle'] }, cardDef('mun-griffe'), undefined); // Ombre Éternelle (Munja)
  if (pw['jet-de-sable']) for (let i = 0; i < pw['jet-de-sable']; i++) { const alive = self.aliveEnemies(); if (alive.length) { const e = self.rng.pick(alive); self.addStatus(e, e.uid, 'attaque', -1); } } // Jet de Sable (Munja)
  if (pw.malediction) { for (const e of self.aliveEnemies()) self.loseHp(e, e.uid, pw.malediction, 'carte'); self.checkEnd(); } // Malédiction (Munja)
  // Munja Noël : un Cadeau à chaque tour (deux au premier avec la Hotte du Père Noël)
  if (self.noel) self.addBossCards('noe-cadeau-surprise', 1 + (self.turn <= 1 && self.has('hotte-pere-noel') ? 1 : 0), 'main');
  // Turbo (Ningale : 1 Vitesse tous les 2 tours ; Ninjask : à chaque tour) + pouvoir Turbo
  if (self.ninja) {
    self.player.mueAttaque = 1;
    self.ninjaTurns++;
    const v = (self.player.dex === 291 ? 1 : self.ninjaTurns % 2 === 0 ? 1 : 0) + (pw['turbo-ninjask'] ?? 0);
    if (v) self.addStatus(self.player, 'player', 'vitesse', v);
  }
  if (pw['eclosion-fantome'] && !(self.player.statuses.mue ?? 0)) self.addStatus(self.player, 'player', 'mue', pw['eclosion-fantome']); // Éclosion Fantôme (Munja)
  if (pw.braises) for (const e of self.aliveEnemies()) self.addStatus(e, e.uid, 'brulure', pw.braises);
  // Talents copiés sur les Pokémon sauvages
  if (pw.intimidation) for (let i = 0; i < pw.intimidation; i++) { const alive = self.aliveEnemies(); if (alive.length) { const e = self.rng.pick(alive); self.addStatus(e, e.uid, 'attaque', -1); } }
  if (pw['medic-nature']) { const bad = (['brulure', 'poison', 'paralysie', 'peur', 'confusion', 'gel', 'attraction', 'ligote', 'tourmente'] as const).filter((s) => (self.player.statuses[s] ?? 0) > 0); if (bad.length) delete self.player.statuses[self.rng.pick(bad)]; }
  // Talents légendaires de skin
  if (pw['coeur-magma']) { self.gainAura(2 * pw['coeur-magma'], true); for (const e of self.aliveEnemies()) self.addStatus(e, e.uid, 'brulure', 2 * pw['coeur-magma']); }
  if (pw['charme-celeste']) for (const e of self.aliveEnemies()) self.addStatus(e, e.uid, 'attraction', pw['charme-celeste']);
  if (pw.souvenir) self.resolve({ kind: 'ajoute-carte', from: 'tous', count: pw.souvenir }, cardDef('abri'), undefined);
  if (pw.telekinesie) self.draw(pw.telekinesie);
  // Monde des Rêves (Mew Onirique) : un Rêve arrive dans ta main
  if (pw['monde-des-reves']) self.resolve({ kind: 'reve', count: pw['monde-des-reves'] }, cardDef('mew-morphing'), undefined);
  // Talents neutres
  if (pw['voile-aurore']) self.gainBlock(self.player, 'player', pw['voile-aurore']);
  if (pw['aqua-anneau']) self.healPlayer(pw['aqua-anneau']);
  // Évoli et ses évolutions
  if (pw['coeur-ocean']) { self.healPlayer(3 * pw['coeur-ocean']); self.gainBlock(self.player, 'player', 3 * pw['coeur-ocean']); }
  if (pw['corps-lunaire']) self.addStatus(self.player, 'player', 'defense', pw['corps-lunaire']);
  if (pw['rancune-eternelle']) for (const e of self.aliveEnemies()) self.addStatus(e, e.uid, 'rancoeur', 2 * pw['rancune-eternelle']);
  if (pw.floraison) for (const e of self.aliveEnemies()) self.addStatus(e, e.uid, 'vampigraine', pw.floraison);
  for (const [p, s] of [['electrisation', 'paralysie'], ['hiver-eternel', 'gel'], ['rubans-feeriques', 'attraction']] as const) {
    if (pw[p]) { const alive = self.aliveEnemies(); if (alive.length) { const e = self.rng.pick(alive); self.addStatus(e, e.uid, s, pw[p]!); } }
  }
  if (self.player.evoTalent === 'givrali' && (self.weatherActive() === 'neige' || self.weatherActive() === 'grele')) { self.healPlayer(5); self.achAdd('corpsGel', 5); } // Corps Gel
  if (pw['pics-toxik']) for (const e of self.aliveEnemies()) self.addStatus(e, e.uid, 'poison', pw['pics-toxik']);
  if (pw.aiguisage) self.addStatus(self.player, 'player', 'attaque', pw.aiguisage);
  if (pw['piege-de-roc']) { for (const e of self.aliveEnemies()) self.strike(e, pw['piege-de-roc'], cardDef('n-piege-de-roc')); self.checkEnd(); }
  // Volonté de Créfadet : Protection, puis Défense ou Attaque au hasard
  if (pw['volonte-crefadet']) {
    self.gainBlock(self.player, 'player', 10 * pw['volonte-crefadet']);
    self.addStatus(self.player, 'player', self.rng.next() < 0.5 ? 'defense' : 'attaque', pw['volonte-crefadet']);
  }
  if (pw['lire-esprit'] && self.player.aura >= 30) {
    self.player.freeTurn = true;
    self.player.aura -= 15;
    self.stats.peakAura = Math.max(self.stats.peakAura ?? 0, self.player.aura);
  self.events.push({ type: 'aura', amount: self.player.aura });
    self.events.push({ type: 'player-move', name: 'Énergie illimitée !' });
  }
  self.handDraw = true;
  // Écaille Poudreuse (Charmillon) : tant qu'elle encombre ta main, tu ne pioches que 3 cartes
  const scales = self.hand.some((c) => c.defId === 'g-ecaille-poudreuse');
  const photoId = self.has('photo-ningale') ? 'photo-ningale' : self.has('photo-encadree') ? 'photo-encadree' : '';
  const photo = noMue && photoId ? 1 : 0;
  if (photo) self.relicFired(photoId);
  self.draw(scales ? 3 : HAND_SIZE - (self.has('orbe-platine') ? 1 : 0) + (self.turn === 1 && self.has('pierre-ovale') ? 1 : 0) + (pw['lumi-queue'] ?? 0) + photo + (pw['danse-lames'] ?? 0) + 2 * (pw['danse-lames-plus'] ?? 0) + (self.zoneRule === 'gravite-ultra' ? 1 : 0));
  championRelicsTurn(self); // Rubans de Champion
  // Héritage Évolutif (Évoli) : l'effet Adaptable au début du tour
  for (let i = 0; i < (pw['heritage-evoli'] ?? 0); i++) triggerAdaptable(self);
  // Réveil de Mew Onirique : +2 PA et 2 cartes
  if (self.dreamWake) { self.dreamWake = false; self.player.energy += 2; self.draw(2); self.events.push({ type: 'player-move', name: 'Mew se réveille, plein d’énergie ! (+2 PA, +2 cartes)' }); }
  brindibouAfterDraw(self); // Vol Plané : Observer après la pioche du tour
  ovenAfterDraw(self); // Chef Pâtissier (Crèmy) : une carte de la main part au four
  cremyAfterDraw(self); // Chocolatière : le Coffret de Pralinés
  if (self.disguise) self.giveDisguiseCard(); // Zorua déguisé : une capacité du Pokémon imité
  self.imitatedTurn = 0;
  self.mirrorTurn = false;
  self.turnDiscount.clear();
  self.doubleFleeting = false;
  if (pw.carnaval) for (let i = 0; i < pw.carnaval; i++) if (self.hand.length < MAX_HAND) { const k = { uid: self.nextTempUid++, defId: 'zor-imitation', upgraded: false }; self.copyUids.add(k.uid); self.hand.push(k); } // Carnaval
  if (pw['echo-trompeur']) for (let i = 0; i < pw['echo-trompeur']; i++) { const alive = self.aliveEnemies(); if (alive.length) { const e = self.rng.pick(alive); self.addStatus(e, e.uid, 'tourmente', 1); } } // Écho Trompeur
  if (pw['ere-glaciaire']) for (const e of self.aliveEnemies()) self.addStatus(e, e.uid, 'gel', pw['ere-glaciaire']); // Ère Glaciaire
  // Disque Étrange : une carte au hasard de la main devient Glitchée (tant qu'elle reste en main)
  if (self.has('disque-etrange') || self.porygonZ) {
    for (const uid of self.tempGlitch) { const k = [...self.hand, ...self.drawPile, ...self.discardPile, ...self.exhaustPile].find((x) => x.uid === uid); if (!k || !self.hand.includes(k)) { self.tempGlitch.delete(uid); self.glitchDefs.delete(uid); } }
    const pool = self.hand.filter((k) => !self.glitchDefs.has(k.uid) && self.def(k).category !== 'statut' && !self.def(k).keywords?.includes('injouable'));
    if (pool.length) { const k = self.rng.pick(pool); self.tempGlitch.add(k.uid); self.glitchDefs.set(k.uid, glitchRoll(self, cardDef(k.defId, k.upgraded), self.porygonZ)); if (!self.porygonZ) self.relicFired('disque-etrange'); else self.events.push({ type: 'player-move', name: 'Code Douteux : une carte se glitche en mieux' }); }
  }
  if (pw['code-source']) { const n = self.hand.filter((k) => self.glitchDefs.has(k.uid)).length * pw['code-source']; if (n) self.gainBlock(self.player, 'player', n); } // Code Source (Mew Glitch)
  if (pw['soie-eternelle']) for (let i = 0; i < pw['soie-eternelle']; i++) self.resolve({ kind: 'permucoeur' }, cardDef('vip-soie-eternelle'), undefined); // Soie Éternelle
  if (pw['lanterne-defunts']) for (let i = 0; i < pw['lanterne-defunts']; i++) self.addBossCards(self.rng.pick(['can-ame-ardente', 'can-ame-maudite', 'can-ame-gardienne']), 1, 'main'); // Lanterne des Défunts
  if (pw['mille-visages']) for (let i = 0; i < pw['mille-visages']; i++) milleVisages(self); // Zorua (cumulable)
  // Roi des Malédictions : une malédiction arrive en main ; Linceul Spectral : une Mue par malédiction en main
  if (pw['roi-maudit']) self.resolve({ kind: 'ajoute-malediction', count: pw['roi-maudit'], to: 'main' }, cardDef('mun-griffe'), undefined);
  if (pw.linceul) { const n = self.hand.filter((k) => CURSES.includes(k.defId)).length * pw.linceul; if (n) self.addStatus(self.player, 'player', 'mue', n); }
  // Mewtwo Corrompu : à chaque tour, une carte de ta main est glitchée (jusqu'à ce qu'elle la quitte)
  for (const e of self.aliveEnemies()) {
    if (self.gimmickOf(e) !== 'corrompu') continue;
    const pool = self.hand.filter((k) => !self.glitchDefs.has(k.uid) && self.def(k).category !== 'statut');
    if (!pool.length) continue;
    const k = self.rng.pick(pool);
    self.glitchDefs.set(k.uid, glitchRoll(self, cardDef(k.defId, k.upgraded)));
    self.tempGlitch.add(k.uid);
    self.events.push({ type: 'enemy-move', uid: e.uid, name: `Corruption : ${cardDef(k.defId).name} est glitchée !` });
  }
  // Capsule Mémoire : la carte enfermée est jouée gratuitement au premier tour
  if (self.capsule && self.has('capsule-memoire')) {
    const cap = self.capsule;
    self.capsule = null;
    const k = { uid: self.nextTempUid++, defId: cap.defId, upgraded: cap.upgraded };
    self.hand.push(k);
    self.freeUids.add(k.uid);
    self.fleeting.add(k.uid); // elle retourne dans la capsule après avoir été jouée
    const alive = self.aliveEnemies();
    // L'écran de combat la montre et la joue avec son animation (playCapsule)
    self.pendingCapsule = { uid: k.uid, target: alive.length ? self.rng.pick(alive).uid : undefined };
  }
  // Danse Lames (Munja) : puis épuise une carte de ta main
  const dl = (pw['danse-lames'] ?? 0) + (pw['danse-lames-plus'] ?? 0);
  if (dl && self.hand.length) self.pendingPick = { from: 'main', count: Math.min(dl, self.hand.length), title: dl > 1 ? `Danse Lames : quelles ${Math.min(dl, self.hand.length)} cartes épuiser ?` : 'Danse Lames : quelle carte épuiser ?' };
  if (scales) self.events.push({ type: 'player-move', name: 'Écaille Poudreuse : tu ne pioches que 3 cartes' });
  self.handDraw = false;
  // Savoir de Créhelf : un talent de ton Pokémon au hasard, gratuit
  if (pw['savoir-crehelf']) {
    const mine = Object.values(CARD_DEFS).filter((d) => d.category === 'talent' && !d.special && d.rarity !== 'depart' && (!d.skin || d.skin === self.skin) && d.character === self.player.character);
    const pool = mine.length ? mine : Object.values(CARD_DEFS).filter((d) => d.category === 'talent' && !d.special && d.character === 'normal');
    for (let i = 0; i < pw['savoir-crehelf'] && self.hand.length < MAX_HAND && pool.length; i++) {
      const pick = self.rng.pick(pool);
      const uid = self.nextTempUid++;
      self.freeUids.add(uid);
      self.hand.push({ uid, defId: pick.id, upgraded: false });
      self.events.push({ type: 'player-move', name: `Savoir de Créhelf : ${pick.name}` });
    }
  }
  if (pw['eclat-eternel']) self.shineHand(pw['eclat-eternel']);
  self.gainSpark(1);
  self.fireTrames('debut-tour');
  // Trame du Destin (Tisserand) : une carte de la main est enchantée à chaque tour
  self.checkLucarite();
}

export function endPlayerTurn(self: Combat): void {
  if (self.phase !== 'joueur') return;
  self.endingTurn = true;
  if (self.roleRestore && !self.roleKeep) { self.player.types = self.roleRestore; self.roleRestore = null; } // type emprunté : fin du tour (Rôle : fin du tour ennemi)
  self.savedEnergy = Math.min(3, self.player.energy);
  if (self.player.powers['grief-absolu']) { checkGrudge(self); if (self.phase !== 'joueur') return; } // Grief Absolu : la Rancœur frappe aussi à la fin de ton tour
  // Pierre Lune : à la fin du 7e tour, 52 dégâts à tous les ennemis
  if (self.turn === 7 && self.has('pierre-lune')) { self.relicFired('pierre-lune', () => { for (const e of self.aliveEnemies()) self.dealDamage(e, e.uid, 52, 'normal'); }); self.checkEnd(); if ((self.phase as string) !== 'joueur') return; }
  self.fireTrames('fin-tour');
  if ((self.phase as string) !== 'joueur') return;
  zeraoraTurnEnd(self); // Foudre Latente, le Courant retombe
  if ((self.phase as string) !== 'joueur') return;
  cremyTurnEnd(self); // sucreries posées de Crèmy
  if ((self.phase as string) !== 'joueur') return;
  frenzyTurnEnd(self); // Hachécateur redevient frénétique
  self.endTurnRequested = false;
  self.skipTurn = false;
  self.pendingPick = null;
  // Maléfice (Munja) : chaque malédiction restée en main blesse tous les ennemis
  const curses = self.hand.filter((k) => CURSES.includes(k.defId)).length;
  if (curses && self.player.powers.malefice) { self.events.push({ type: 'player-move', name: 'Maléfice !' }); for (const e of self.aliveEnemies()) self.dealDamage(e, e.uid, curses * self.player.powers.malefice, 'normal'); self.checkEnd(); if ((self.phase as string) !== 'joueur') return; }
  for (const c of self.hand) {
    const d = self.def(c);
    if (self.dreamUids.delete(c.uid)) continue; // un Rêve non joué s'évapore
    if (!self.player.powers.comedien && self.fleeting.delete(c.uid)) continue; // capacité imitée par Zorua : elle disparaît (sauf Comédien)
    if (d.keywords?.includes('conservee')) continue;
    if (d.keywords?.includes('ephemere')) self.exhaustCard(c);
    else self.discardPile.push(c);
  }
  self.hand = self.hand.filter((c) => self.def(c).keywords?.includes('conservee'));
  // Disque Étrange : les cartes défaussées redeviennent normales
  for (const uid of [...self.tempGlitch]) if (!self.hand.some((k) => k.uid === uid)) { self.tempGlitch.delete(uid); self.glitchDefs.delete(uid); }
  // Vœu Brisé (malédiction) : 2 PV perdus par carte restée en main
  for (const c of self.hand) if (c.defId === 'voeu-brise' && self.player.hp > 0 && !mysticGuard(self, 'player')) {
    self.events.push({ type: 'hp-loss', target: 'player', amount: Math.min(2, self.player.hp), source: 'carte' });
    self.applyHpLoss(self.player, 'player', 2);
  }
  // Pinceau (Quelorior) : sans Protection en fin de tour, il en gagne 5
  if (self.has('pinceau') && self.player.block <= 0) self.relicFired('pinceau', () => self.gainBlock(self.player, 'player', 5));
  const fam = self.player.familiar;
  if (fam && fam.hp > 0) self.familiarAttack((fam.mega ? 2 : 1) + (self.player.powers['amour-filial'] ?? 0));
  if ((self.phase as string) === 'victoire') return; // le Bébé a gagné le combat
  allyAttack(self); // La Nuit Noire : Zacian ou Zamazenta frappe
  if ((self.phase as string) === 'victoire') return;
  dynamaxTurnEnd(self);
  if (self.cardsThisTurn >= 4 && self.bossAlive('ailes')) self.addStatus(self.player, 'player', 'confusion', 2);
  if (self.player.energy > 0 && self.bossAlive('sol-brulant')) self.addStatus(self.player, 'player', 'brulure', self.player.energy);
  decayElan(self);
  self.tickDurations(self.player);
  const wasAsleep = (self.player.statuses.sommeil ?? 0) > 0;
  playerSleepTick(self);
  // Mew Onirique : réveil après le tour de sommeil → +2 PA et 2 cartes au prochain tour ; ou endormissement
  if (self.oniric && wasAsleep && !self.player.statuses.sommeil) self.dreamWake = true;
  if (self.dreamSleepPending) { self.dreamSleepPending = false; self.player.statuses.sommeil = 1; self.events.push({ type: 'status', target: 'player', status: 'sommeil', stacks: 1 }); }
  self.phase = 'ennemi';
  self.logMark({ type: 'turn', who: 'ennemi' });
  self.player.freeTurn = false;
  self.player.hpLostEnemyTurn = 0;
  for (const e of self.aliveEnemies()) e.block = self.gimmickOf(e) === 'mur-roc' ? Math.floor(e.block / 2) : 0;
}

export function endEnemyTurn(c: Combat): void {
  if (c.phase !== 'ennemi') return;
  c.babyTaunt = false;
  c.timeStop = false;
  // Abattage : la baisse d'Attaque ne durait que ce tour
  for (const w of c.weakened.splice(0)) { const e = c.enemy(w.uid); if (e && e.hp > 0) c.addStatus(e, e.uid, 'attaque', w.amount); }
  // Murs : un tour de moins après chaque tour ennemi
  checkGrudge(c); // Rancœur : à la fin du tour ennemi
  tickWalls(c);
  tickEnemyWalls(c);
  c.tickField();
  if ((c.phase as string) !== 'ennemi') return;
  c.startPlayerTurn();
}

/** Déclenche les talents tissés d'une condition : effets offensifs sur un ennemi au hasard, les autres sur toi. */
export function fireTrames(c: Combat, trigger: string): void {
  for (const t of c.trames.filter((x) => x.trigger === trigger)) {
    const effects = t.fx.map((k) => trameFx(k));
    const foes = c.aliveEnemies();
    if (!foes.length) return;
    const target = c.rng.pick(foes);
    const d = { id: 'trame', name: t.name, character: 'normal', pokeType: 'psy', category: 'technique', rarity: 'rare', cost: 0, target: 'ennemi', effects, upgrade: {} } as CardDef;
    c.events.push({ type: 'player-move', name: t.name });
    for (const e of effects) {
      if (c.phase === 'victoire' || c.phase === 'defaite') return;
      c.resolve(e, d, e.kind === 'degats' || (e.kind === 'statut' && e.on !== 'soi') ? target : undefined);
    }
    c.checkEnd();
  }
}

/** Mille Visages (Zorua) : une carte au hasard de la main devient une copie de la meilleure (la plus chère, puis la plus rare). */
function milleVisages(self: Combat): void {
  const rank = { depart: 0, commune: 1, 'peu-commune': 2, rare: 3, legendaire: 4 } as Record<string, number>;
  const ok = self.hand.filter((k) => { const d = self.def(k); return d.category !== 'statut' && !CURSES.includes(k.defId) && !d.keywords?.includes('injouable'); });
  if (ok.length < 2) return;
  const best = [...ok].sort((a, b) => { const x = self.def(a), y = self.def(b); return (y.cost - x.cost) || ((rank[y.rarity] ?? 0) - (rank[x.rarity] ?? 0)); })[0];
  const pool = self.hand.filter((k) => k.uid !== best.uid && k.defId !== best.defId);
  if (!pool.length) return;
  const k = self.rng.pick(pool);
  const i = self.hand.indexOf(k);
  self.hand[i] = { uid: self.nextTempUid++, defId: best.defId, upgraded: best.upgraded };
  self.copyUids.add(self.hand[i].uid); // Mille Visages : la copie est Usurpée
  self.events.push({ type: 'player-move', name: `Mille Visages : ${self.def(k).name} devient ${self.def(best).name}` });
}

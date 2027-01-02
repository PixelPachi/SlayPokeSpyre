// Effets sur les cartes : pioche, ajout, épuisement, amélioration, copies, cartes jouées par d'autres cartes.
import { isNemesis } from '../nemesis';
import type { EffectHandlers } from './types';
import type { CardDef } from '../../model';
import { CARD_DEFS, CURSES, rollEnchant, enchantId, ENCHANTS, cardDef, randomBadEgg } from '../../../data/cards';
import { MAX_HAND } from '../constants';
import { glitchRoll } from '../cards';
import { ENEMY_DEFS } from '../../../data/enemies';
import { copyDef, copyId } from '../../../data/copies';
import { TAG_COLORS, TRAME_EXCLUDE, WEAVE_FX } from '../../../data/tissage';

export const CARDS_FLOW_EFFECTS: EffectHandlers = {
  pioche: (c, eff) => {
    c.draw(eff.amount);
  },
  // Frappe Psy / Boussole Magnétique copiées : les cartes piochées coûtent 0 ce tour
  'pioche-gratuite': (c, eff) => {
    const before = new Set(c.hand.map((k) => k.uid));
    c.draw(eff.amount);
    for (const k of c.hand) if (!before.has(k.uid)) c.freeUids.add(k.uid);
  },
  // Hurle-Temps copié : le temps s'arrête, les ennemis passent leur prochain tour (une fois par combat)
  'temps-arrete': (c) => {
    if (c.timeStopUsed) { c.events.push({ type: 'player-move', name: 'Le temps ne peut s’arrêter qu’une fois par combat' }); return; }
    c.timeStopUsed = true;
    c.timeStop = true;
    c.events.push({ type: 'player-move', name: 'Hurle-Temps : le temps s’arrête !' });
  },
  'statut-hasard': (c, eff, d, target) => {
    const pool = c.aliveEnemies().filter((e) => e.uid !== target?.uid);
    if (!pool.length) return;
    const e = c.rng.pick(pool);
    c.resolve({ kind: 'statut', status: eff.status, stacks: eff.stacks, on: 'cible' }, d, e);
  },
  // Couleur Caméléon copiée : prend le type de ta dernière carte jusqu'à la fin du tour
  // Recyclage (tag Kaki) : reprends une carte de ta défausse
  'recupere-defausse': (c, eff) => {
    const self = c.playingCard?.uid;
    const n = c.discardPile.filter((k) => k.uid !== self).length;
    if (!n) return;
    c.pendingPick = { from: 'defausse', count: Math.min(eff.count, n), title: eff.count > 1 ? `Recyclage : reprends ${eff.count} cartes de ta défausse` : 'Recyclage : quelle carte reprendre ?', recover: true, recoverFree: eff.free, recoverSelf: self };
  },
  // Fresque Murale (Quelorior Tagueur) : choisis une carte de ta main, puis sa nouvelle couleur
  'tag-main': (c) => {
    if (!c.hand.some((k) => c.pickTaggable(k))) { c.events.push({ type: 'player-move', name: 'Aucune carte à taguer' }); return; }
    c.pendingPick = { from: 'main', count: 1, title: 'Fresque Murale : quelle carte taguer ?', tagHand: true };
  },
  // Méga-Évolution copiée (Taupiqueur) : Quelorior méga-évolue jusqu'à la fin du combat
  'mega-quelorior': (c) => {
    if (c.playerMega) return;
    c.playerMega = true;
    c.events.push({ type: 'player-move', name: `${c.player.name} méga-évolue !` });
  },
  'type-dernier': (c, _eff, _d, _t, p) => {
    if (!c.lastPlayed) return;
    c.roleRestore ??= [...p.types];
    p.types = [c.lastPlayed.pokeType];
    c.events.push({ type: 'player-move', name: `Couleur Caméléon : type ${c.lastPlayed.pokeType} !` });
  },
  decouverte: (c, eff) => {
    const pool = Object.values(CARD_DEFS).filter((x) => x.id.startsWith('vip-arom-')).map((x) => x.id);
    c.pendingChoice = { ids: c.rng.shuffle(pool).slice(0, eff.count), upgraded: !!eff.upgraded };
  },
  'double-tisse': (c) => {
    c.doubleWoven++; return;
  },
  'ajoute-pioche': (c, eff) => {
    c.addBossCards(eff.id, eff.count, 'pioche');
  },
  'pioche-spectre': (self, eff, _d, _target, p) => {
    const before = new Set(self.hand.map((c) => c.uid));
    self.draw(eff.count);
    for (const c of self.hand.filter((x) => !before.has(x.uid))) {
      const cd = self.def(c);
      if (cd.pokeType === 'spectre' || c.defId.startsWith('can-ame')) self.gainBlock(p, 'player', eff.block + (p.statuses.defense ?? 0));
    }
  },
  'ames-trio': (self, eff) => { for (const id of ['can-ame-ardente', 'can-ame-maudite', 'can-ame-gardienne']) self.addBossCards(id, 1, eff.to); },
  'pioche-ame': (self, eff) => {
    const before = new Set(self.hand.map((c) => c.uid));
    self.draw(eff.count);
    if (self.hand.some((c) => !before.has(c.uid) && c.defId.startsWith('can-ame'))) {
      self.events.push({ type: 'player-move', name: 'Une Âme répond à l’appel !' });
      for (const e of self.aliveEnemies()) self.dealDamage(e, e.uid, eff.dmg, 'normal');
      self.checkEnd();
    }
  },
  'epuise-choix': (c, eff, d) => {
    if (c.hand.length) c.pendingPick = { from: 'main', count: eff.count, title: `${d.name} : quelle carte épuiser ?`, draw: eff.draw };
    else if (eff.draw) c.draw(eff.draw);
  },
  'recupere-epuisee': (c, eff) => {
    const back = c.rng.shuffle(c.exhaustPile.filter((k) => c.retrievable(k))).slice(0, eff.count);
    for (const k of back) {
      c.exhaustPile.splice(c.exhaustPile.indexOf(k), 1);
      if (c.hand.length < MAX_HAND) c.hand.push(k); else c.discardPile.push(k);
      c.events.push({ type: 'player-move', name: `${c.def(k).name} revient en main` });
    }
  },
  'echange-epuisement': (c, eff, d) => {
    if (c.hand.length && c.exhaustPile.some((k) => c.retrievable(k))) c.pendingPick = { from: 'main', count: eff.count, swap: true, swapBack: eff.back, title: (eff.back ?? 1) > 1 ? `${d.name} : quelle carte échanger contre ${eff.back} cartes épuisées ?` : `${d.name} : quelle carte échanger contre une carte épuisée ?` };
  },
  'epuise-defausse': (c, eff, d) => {
    if (c.discardPile.length) c.pendingPick = { from: 'defausse', count: eff.count, block: eff.block, optional: true, title: `${d.name} : épuise jusqu'à ${eff.count} cartes de ta défausse` };
  },
  'epuise-defausse-hasard': (c, eff) => {
    for (let i = 0; i < eff.count && c.discardPile.length; i++) {
      const [k] = c.discardPile.splice(c.rng.int(0, c.discardPile.length - 1), 1);
      c.events.push({ type: 'player-move', name: `${c.def(k).name} est épuisée` });
      c.exhaustCard(k);
    }
  },
  'mue-differee': (c, eff) => {
    const mue = (k: { defId: string }) => k.defId === 'mun-mue' || k.defId === 'mun-mue-innee';
    if (!c.drawPile.some(mue) && !c.discardPile.some(mue)) { c.nextMue += eff.amount; c.events.push({ type: 'player-move', name: `${eff.amount} Mue au prochain tour` }); }
  },
  hantise: (c, eff) => {
    const pool = c.exhaustPile.filter((k) => c.retrievable(k));
    const back = c.rng.shuffle(pool).slice(0, eff.count);
    for (const k of back) {
      c.exhaustPile.splice(c.exhaustPile.indexOf(k), 1);
      c.drawPile.splice(c.rng.int(0, c.drawPile.length), 0, k);
    }
    if (back.length) c.events.push({ type: 'player-move', name: `${back.length} carte${back.length > 1 ? 's' : ''} épuisée${back.length > 1 ? 's' : ''} dans ta pioche` });
    c.addBossCards(c.rng.pick(CURSES), 1, 'pioche');
  },
  'copie-epuisement': (c, eff, d) => {
    const id = d.id.replace(/\+$/, '');
    for (let i = 0; i < eff.count; i++) c.exhaustPile.push({ uid: c.nextTempUid++, defId: id, upgraded: d.name.endsWith('+') });
    c.events.push({ type: 'player-move', name: `${eff.count} ${d.name} dans tes cartes épuisées` });
  },
  'epuise-statuts': (c, eff, _d, target) => {
    const junk = c.hand.filter((k) => c.def(k).category === 'statut' || CURSES.includes(k.defId));
    for (const k of junk) { c.hand.splice(c.hand.indexOf(k), 1); c.exhaustCard(k); }
    if (junk.length) c.events.push({ type: 'player-move', name: `${junk.length} carte${junk.length > 1 ? 's' : ''} consumée${junk.length > 1 ? 's' : ''}` });
    if (junk.length && target && target.hp > 0 && eff.burn) c.addStatus(target, target.uid, 'brulure', eff.burn * junk.length);
    if (junk.length && target && target.hp > 0 && eff.dmg) { c.dealDamage(target, target.uid, eff.dmg * junk.length, 'normal'); c.checkEnd(); }
  },
  'copie-imitee': (c) => {
    const l = c.lastImitated;
    if (!l) { c.events.push({ type: 'player-move', name: 'Aucune carte usurpée' }); return; }
    const k = { uid: c.nextTempUid++, defId: l.defId, upgraded: l.upgraded };
    c.copyUids.add(k.uid); // Copie Conforme : copie d'une carte Usurpée
    if (c.hand.length < MAX_HAND) c.hand.push(k); else c.discardPile.push(k);
    c.events.push({ type: 'player-move', name: `Copie : ${cardDef(l.defId).name}` });
  },
  'pioche-si-imite': (c, eff) => { if (c.imitatedTurn > 0) c.draw(eff.count); },
  'defausse-choix': (c, eff, d) => {
    if (c.hand.length) { if (c.pendingPick?.discard && c.pendingPick.from === 'main') c.pendingPick.count += eff.count; else c.pendingPick = { from: 'main', count: eff.count, discard: true, title: `${d.name} : quelle carte défausser ?` }; }
  },
  'cherche-imposteur': (c) => {
    const i = c.drawPile.findIndex((k) => c.def(k).keywords?.includes('imposteur'));
    if (i < 0) { c.events.push({ type: 'player-move', name: 'Aucune carte Imposteur dans ta pioche' }); return; }
    const [k] = c.drawPile.splice(i, 1);
    if (c.hand.length < MAX_HAND) c.hand.push(k); else c.discardPile.push(k);
    c.events.push({ type: 'player-move', name: `${c.def(k).name} en main` });
  },
  'ajoute-main': (c, eff) => {
    for (let i = 0; i < eff.count; i++) {
      const k = { uid: c.nextTempUid++, defId: eff.id, upgraded: false };
      if (c.hand.length < MAX_HAND) c.hand.push(k); else c.discardPile.push(k);
    }
  },
  // ——— Mew Glitch : jouer avec les cartes glitchées ———
  reglitch: (c) => {
    let n = 0;
    for (const k of c.hand) {
      const base = cardDef(k.defId, k.upgraded);
      if (!base.glitch || c.glitchFixed.has(k.uid)) continue;
      c.glitchDefs.set(k.uid, glitchRoll(c, base)); n++;
    }
    c.events.push({ type: 'player-move', name: n ? `R̷e̵r̶o̷l̸l̵ : ${n} carte${n > 1 ? 's' : ''}` : 'Aucune carte glitchée en main' });
  },
  'glitch-fige': (c) => {
    let n = 0;
    for (const k of c.hand) if (c.glitchDefs.has(k.uid)) { c.glitchFixed.add(k.uid); n++; }
    c.events.push({ type: 'player-move', name: `Sauvegarde : ${n} carte${n > 1 ? 's' : ''} figée${n > 1 ? 's' : ''}` });
  },
  'glitch-copie': (c, _eff, d) => {
    const pool = c.hand.filter((k) => c.glitchDefs.has(k.uid) && !k.defId.includes(d.id.replace(/^.*:/, '')));
    if (!pool.length) { c.events.push({ type: 'player-move', name: 'Rien à copier' }); return; }
    const best = [...pool].sort((a, b) => c.def(a).cost - c.def(b).cost)[0]; // la moins chère
    const k = { uid: c.nextTempUid++, defId: best.defId, upgraded: best.upgraded };
    c.glitchDefs.set(k.uid, c.glitchDefs.get(best.uid)!);
    if (c.hand.length < MAX_HAND) c.hand.push(k); else c.discardPile.push(k);
    c.events.push({ type: 'player-move', name: `Copier-Coller : ${c.def(best).name}` });
  },
  'glitch-hasard': (c, eff) => {
    const pool = Object.values(CARD_DEFS).filter((x) => x.rarity !== 'depart' && !x.special && x.category !== 'statut' && !CURSES.includes(x.id));
    for (let i = 0; i < eff.count && pool.length; i++) {
      const k = { uid: c.nextTempUid++, defId: `glitch:${c.rng.pick(pool).id}`, upgraded: false };
      c.glitchDefs.set(k.uid, glitchRoll(c, cardDef(k.defId)));
      if (c.hand.length < MAX_HAND) c.hand.push(k); else c.discardPile.push(k);
    }
  },
  kaleidoscope: (c) => { c.kaleidoTurn = c.turn; c.events.push({ type: 'player-move', name: 'Kaléidoscope : toute ta main compte comme des copies' }); },
  plagiat: (c) => { c.plagiat++; },
  'souvenir-vole': (c, _eff, d) => {
    if (c.discardPile.length) c.pendingPick = { from: 'defausse', count: 1, copyToHand: true, title: `${d.name} : quelle carte copier ?` };
  },
  'echange-pioche': (c, _eff, d) => {
    if (c.hand.length && c.drawPile.length) c.pendingPick = { from: 'main', count: 1, swapDraw: true, title: `${d.name} : quelle carte échanger ?` };
  },
  'masque-use': (c) => { for (const k of c.hand) if (c.fleeting.has(k.uid)) c.turnDiscount.set(k.uid, 99); },
  'grand-final': (c) => {
    for (const k of c.hand.filter((x) => c.fleeting.has(x.uid))) {
      if (c.phase !== 'joueur') return;
      c.hand.splice(c.hand.indexOf(k), 1);
      c.fleeting.delete(k.uid);
      const x = c.def(k);
      c.events.push({ type: 'player-move', name: `Grand Final : ${x.name}` });
      for (const e of x.effects) { if (c.phase !== 'joueur') return; const alive = c.aliveEnemies(); c.resolve(e, x, alive.length ? c.rng.pick(alive) : undefined); }
    }
    c.checkEnd();
  },
  'doublure-scene': (c) => { c.doubleFleeting = true; },
  'second-visage': (c, eff, _d, target) => {
    if (!target || target.hp <= 0 || !c.disguiseAs(target.uid)) return;
    if (eff.act) c.costume = { enemyId: target.defId, dex: target.dex, types: [...target.types] }; // Changement de Costume : jusqu'à l'acte suivant
  },
  // Mew Onirique : copies Rêve (valeurs doublées) de cartes de ta pioche, qui disparaissent en fin de tour
  reve: (c, eff) => {
    const ok = (k: { defId: string; upgraded: boolean }) => { const d = cardDef(k.defId, k.upgraded); return !CURSES.includes(k.defId) && d.category !== 'statut' && !d.keywords?.includes('injouable') && !d.xCost; };
    for (let i = 0; i < eff.count && c.hand.length < MAX_HAND; i++) {
      const pool = c.drawPile.filter(ok).length ? c.drawPile.filter(ok) : c.discardPile.filter(ok);
      if (!pool.length) return;
      const src = c.rng.pick(pool);
      const k = { uid: c.nextTempUid++, defId: src.defId, upgraded: src.upgraded };
      c.dreamUids.add(k.uid);
      c.hand.push(k);
      c.events.push({ type: 'player-move', name: `Rêve : ${cardDef(k.defId, k.upgraded).name}` });
    }
  },
  metamorphe: (c, eff, _d, target) => {
    if (c.disguise) { for (let i = 0; i < (eff.count ?? 2); i++) c.giveDisguiseCard(); return; }
    if (!target || target.hp <= 0 || c.hand.length >= MAX_HAND) return;
    const def = ENEMY_DEFS[target.defId];
    const moves = def.moves.filter((m) => !m.mirrorOf && copyDef(copyId(def.id, m.id), false));
    if (!moves.length) return;
    const m = c.rng.pick(moves);
    const k = { uid: c.nextTempUid++, defId: copyId(def.id, m.id), upgraded: !!c.player.powers['role-principal'] };
    c.fleeting.add(k.uid);
    c.hand.push(k);
    c.events.push({ type: 'player-move', name: `Métamorphe : ${m.name}` });
  },
  'epuise-malediction': (c, eff) => {
    for (let i = 0; i < eff.count; i++) {
      const k = c.hand.find((x) => CURSES.includes(x.defId));
      if (!k) return;
      c.hand.splice(c.hand.indexOf(k), 1);
      c.events.push({ type: 'player-move', name: `${cardDef(k.defId).name} est épuisée` });
      c.exhaustCard(k);
    }
  },
  'rejoue-epuisees': (c, eff, d) => {
    const pool = c.exhaustPile.filter((k) => { const x = c.def(k); return x.category !== 'talent' && !x.effects.some((e) => e.kind === 'rejoue-epuisees') && !CURSES.includes(k.defId) && x.category !== 'statut'; });
    for (const k of c.rng.shuffle(pool).slice(0, eff.count)) {
      const x = c.def(k);
      c.events.push({ type: 'player-move', name: `${d.name} : ${x.name}` });
      for (const e of x.effects) {
        if (c.phase !== 'joueur') return;
        const alive = c.aliveEnemies();
        c.resolve(e, x, alive.length ? c.rng.pick(alive) : undefined);
      }
    }
    c.checkEnd();
  },
  'ajoute-malediction': (c, eff) => {
    for (let i = 0; i < eff.count; i++) c.addBossCards(c.rng.pick(CURSES), 1, eff.to);
  },
  'malediction-permanente': (c, eff) => {
    for (let i = 0; i < eff.count; i++) {
      const id = c.rng.pick(CURSES);
      c.copiedCards.push(id);
      c.discardPile.push({ uid: c.nextTempUid++, defId: id, upgraded: false });
      c.events.push({ type: 'player-move', name: `${cardDef(id).name} rejoint ton deck pour de bon` });
    }
  },
  'malediction-en-carte': (c) => {
    const pool = Object.values(CARD_DEFS).filter((x) => x.character === 'munja' && !x.special && !x.skin && (x.rarity === 'commune' || x.rarity === 'peu-commune')).map((x) => x.id);
    c.hand = c.hand.map((k) => {
      if (!CURSES.includes(k.defId) || !pool.length) return k;
      const card = { uid: c.nextTempUid++, defId: c.rng.pick(pool), upgraded: false };
      c.freeUids.add(card.uid);
      c.events.push({ type: 'player-move', name: `${cardDef(k.defId).name} → ${cardDef(card.defId).name}` });
      return card;
    });
  },
  'purge-maledictions': (c, eff, _d, _target, p) => {
    let n = 0;
    for (const pile of [c.hand, c.drawPile, c.discardPile]) {
      for (const k of pile.filter((x) => CURSES.includes(x.defId))) { pile.splice(pile.indexOf(k), 1); c.exhaustCard(k); n++; }
    }
    if (n) { c.events.push({ type: 'player-move', name: `${n} malédiction${n > 1 ? 's' : ''} exorcisée${n > 1 ? 's' : ''}` }); c.gainBlock(p, 'player', eff.block * n); }
  },
  'ceinture-force': (c) => {
    if (c.relics.has('ceinture-force')) return;
    c.relics.add('ceinture-force');
    c.events.push({ type: 'player-move', name: 'Tu noues une nouvelle Ceinture Force' });
  },
  'lien-destin': (c, eff, _d, target) => {
    if (!target || target.hp <= 0) return;
    if (c.exhaustCount() < eff.min) { c.events.push({ type: 'player-move', name: `Lien du Destin : il faut ${eff.min} cartes épuisées` }); return; }
    c.events.push({ type: 'player-move', name: 'Lien du Destin !' });
    target.hp = Math.min(target.hp, 1);
  },
  'choix-dessus': (c) => {
    if (c.drawPile.length) c.pendingTop = true;
  },
  'protection-contrecoup': (c, eff, _d, _t, p) => { c.gainBlock(p, 'player', eff.amount + eff.per * c.recoilAvoided + (p.statuses.defense ?? 0)); },
  'protection-enchant-main': (c, eff, _d, _t, p) => { c.gainBlock(p, 'player', eff.amount + eff.per * c.enchantedInHand() + (p.statuses.defense ?? 0)); },
  'pioche-enchant-main': (c, eff) => { const n = Math.min(eff.max, c.enchantedInHand()); if (n) c.draw(n); },
  'double-enchant': (c) => {
    c.doubleEnchanted++; return;
  },
  'epuise-main': (c, eff, d, target) => {
    // Lame du Néant : toute la main part dans les cartes épuisées
    const n = c.hand.length;
    for (const k of c.hand.splice(0)) c.exhaustCard(k);
    if (n) c.events.push({ type: 'player-move', name: `Lame du Néant : ${n} carte${n > 1 ? 's' : ''} détruite${n > 1 ? 's' : ''}` });
    if (n && target !== undefined) c.resolve({ kind: 'degats', amount: eff.perCard * n }, d, target);
  },
  trame: (c, eff, d) => {
    c.trames.push({ trigger: eff.trigger, fx: eff.fx, name: d.name });
    c.events.push({ type: 'player-move', name: `${d.name} est tissée !` });
  },
  'ameliore-main': (c) => {
    // Copies améliorées (les cartes du deck de la run ne changent pas)
    let n = 0;
    c.hand = c.hand.map((k) => {
      if (k.upgraded || k === c.playingCard || CURSES.includes(k.defId) || !canUpgradeId(k.defId)) return k; // une carte enchantée s'améliore aussi (l'enchantement garde ses valeurs)
      n++; return { ...k, upgraded: true };
    });
    if (n) c.events.push({ type: 'player-move', name: `${n} carte${n > 1 ? 's' : ''} améliorée${n > 1 ? 's' : ''} pour ce combat` });
  },
  'chroma-main': (c, eff) => {
    if (!eff.siChroma || c.chromaPlaying) c.shineHand(eff.count);
  },
  'pioche-par-soi': (c, eff, _d, _target, p) => {
    const n = Math.floor((p.statuses[eff.status] ?? 0) / eff.per);
    if (n > 0) c.draw(n);
  },
  'pioche-si-statut': (c, eff, _d, target) => {
    if (target && (target.statuses[eff.status] ?? 0) > 0) c.draw(eff.amount);
  },
  'ajoute-bad-egg': (c, eff) => {
    for (let i = 0; i < eff.count && c.hand.length < MAX_HAND; i++) {
      const id = randomBadEgg((l) => c.rng.pick(l), c.hand.map((k) => k.defId));
      const uid = c.nextTempUid++;
      c.freeCombat.add(uid);
      c.hand.push({ uid, defId: id, upgraded: false });
      c.events.push({ type: 'player-move', name: `Nouveau Bad Egg : ${cardDef(id).name}` });
    }
  },
  'ajoute-carte': (self, eff) => {
    const pool = Object.values(CARD_DEFS).filter((c) => c.rarity !== 'depart' && !c.special
      && (eff.from === 'neutre' ? c.character === 'normal' : true)
      && !c.effects.some((e) => e.kind === 'ajoute-carte'));
    for (let i = 0; i < eff.count && self.hand.length < MAX_HAND; i++) {
      const pick = self.rng.pick(pool);
      const uid = self.nextTempUid++;
      if (eff.free) self.freeUids.add(uid);
      if (self.shinySkin && self.player.character === 'mew' && self.rng.next() < 0.25) self.chromaUids.add(uid); // Mirage
      self.hand.push({ uid, defId: pick.id, upgraded: false });
      self.events.push({ type: 'player-move', name: `Nouvelle carte : ${pick.name}` });
    }
  },
  'joue-pioche': (c, eff) => {
    for (let i = 0; i < eff.count && c.phase === 'joueur'; i++) {
      if (!c.drawPile.length) {
        if (!c.discardPile.length) break;
        c.drawPile = c.rng.shuffle(c.discardPile); c.discardPile = [];
      }
      const card = c.drawPile.pop()!;
      const cd = c.def(card);
      const playable = cd.category !== 'statut' && !cd.keywords?.includes('injouable') && !cd.effects.some((e) => e.kind === 'joue-pioche');
      c.events.push({ type: 'player-move', name: playable ? `Atout : ${cd.name} !` : `Atout : ${cd.name} ne peut pas être jouée` });
      c.events.push({ type: 'show-card', def: cd, label: playable ? 'Atout joue' : 'Atout ne peut pas jouer', failed: !playable });
      if (playable) {
        c.cardAuraUsed = false;
        const t = cd.target === 'ennemi' && c.aliveEnemies().length ? c.rng.pick(c.aliveEnemies()) : undefined;
        for (const e of cd.effects) if (c.phase === 'joueur') c.resolve(e, cd, t);
      }
      (cd.category === 'talent' || cd.keywords?.includes('epuisee') ? c.exhaustPile : c.discardPile).push(card);
    }
    c.checkEnd();
  },
  permucoeur: (self, eff, d) => {
    // une autre carte de la main, enchantable (déjà enchantée seulement pour le Tisserand)
    const options = self.hand.filter((c) => {
      const cd = self.def(c);
      if (c.defId === d.id || cd.category === 'statut' || cd.keywords?.includes('injouable')) return false;
      if (cd.enchant && !self.weaver) return false;
      return !!rollEnchant(cd, () => 0.5, cd.enchants ?? []);
    });
    if (!options.length) return;
    // Permucœur joué : Tempête de Soie passe en priorité si elle est en main
    const silk = /vip-permucoeur|vip-apocalypsis/.test(self.playingCard?.defId ?? '') ? options.filter((c) => c.defId.includes('vip-tempete-de-soie')) : [];
    const card = self.rng.pick(silk.length ? silk : options);
    // Apocalypsis Luminis : la même carte est enchantée plusieurs fois
    for (let t = 0; t < (eff.times ?? 1); t++) {
      const cd = self.def(card);
      const k = rollEnchant(cd, () => self.rng.next(), cd.enchants ?? []);
      if (!k) return;
      card.defId = enchantId(k, card.defId);
      self.enchantedCards.push({ uid: card.uid, defId: card.defId });
      self.events.push({ type: 'player-move', name: `${d.name.replace(/\+$/, '')} : ${cd.name} devient ${ENCHANTS[k].name} !` });
      self.events.push({ type: 'show-card', def: self.def(card), label: `${d.name.replace(/\+$/, '')} · ${ENCHANTS[k].name} : ${ENCHANTS[k].text}` });
    }
  },
  gribouille: (c, eff, _d, target) => {
    if (!target) return;
    const def = ENEMY_DEFS[target.defId];
    if (!def) return;
    if (isNemesis(c, target)) { c.events.push({ type: 'player-move', name: `${target.name} brouille son image : rien à copier !` }); return; } // Némésis de Quelorior
    // la capacité qu'il prépare, sinon une de ses capacités au hasard
    // Champion (ou Arceus) : il prépare une vraie carte → Gribouille copie cette carte
    const shown = c.gimmickOf(target) === 'champion' ? [target.intent, ...(target.extraIntents ?? [])].filter((m) => m?.mirrorOf) : [];
    const real = shown[c.gribouillePick ?? 0] ?? shown[0];
    c.gribouillePick = null;
    const move = real ?? def.moves.find((m) => m.id === target.intent?.id) ?? c.rng.pick(def.moves);
    let id = real ? `copie:carte:${real.mirrorOf}` : copyId(target.defId, move.id);
    if (eff.enchant) { const k = rollEnchant(cardDef(id), () => c.rng.next()); if (k) id = enchantId(k, id); }
    if (!eff.tag) c.copiedCards.push(id); // Gribouille Taggué : seule la toile taguée rejoint le deck (à la fin du choix)
    c.achAdd('copies');
    if (move.signature) c.achAdd('signature');
    // Chef-d'œuvre (Quelorior chromatique) : 2 Étincelles, et une copie faite par une carte chromatique est améliorée
    c.gainSpark(2);
    // Gribouille Taggué : on choisit d'abord la couleur du tag (effet de tissage ajouté à la toile)
    if (eff.tag) {
      c.pendingTag = { inner: id, options: Object.keys(TAG_COLORS).filter((fx) => WEAVE_FX[fx] && !TRAME_EXCLUDE.includes(fx)), upgraded: c.chromaPlaying };
      c.events.push({ type: 'player-move', name: `Gribouille Taggué copie ${cardDef(id).name}… quelle couleur ?` });
      return;
    }
    if (c.chromaPlaying) c.copiedUpgraded.add(id);
    c.discardPile.push({ uid: c.nextTempUid++, defId: id, upgraded: c.chromaPlaying });
    c.events.push({ type: 'player-move', name: `Gribouille copie ${cardDef(id).name} !` });
    c.events.push({ type: 'card-added', def: cardDef(id), to: 'deck' });
  },
  'double-jeu': (c, eff) => {
    c.doubleNext += eff.amount;
    c.events.push({ type: 'player-move', name: eff.amount > 1 ? `Les ${eff.amount} prochaines cartes seront jouées 2 fois` : 'La prochaine carte sera jouée 2 fois' });
  },
  blabla: (self, _eff, _d, _target, p) => {
    const pool = self.hand.filter((c) => { const x = self.def(c); return !x.keywords?.includes('injouable') && !x.effects.some((e) => e.kind === 'blabla'); });
    if (!pool.length) return;
    const pick = self.rng.pick(pool);
    const pd = self.def(pick);
    self.events.push({ type: 'player-move', name: `Blabla Dodo : ${pd.name} !` });
    const wasFree = p.freeTurn;
    self.sleepBypass = true;
    p.freeTurn = true;
    const alive = self.aliveEnemies();
    self.play(pick.uid, pd.target === 'ennemi' && alive.length ? self.rng.pick(alive).uid : undefined);
    p.freeTurn = wasFree;
    self.sleepBypass = false;
  },
  copie: (c, _eff, _d, target) => {
    const last = c.lastPlayed;
    if (!last) return;
    c.events.push({ type: 'player-move', name: `Photocopie : ${last.name}` });
    c.events.push({ type: 'show-card', def: last, label: 'Photocopie rejoue' });
    for (const e of last.effects) if (c.phase === 'joueur') c.resolve(e, last, target ?? c.aliveEnemies()[0]);
  },
  metronome: (self, _eff, _d, target, p) => {
    const ok = (c: CardDef) => c.category !== 'talent' && !c.requires && !c.special && !c.effects.some((e) => ['metronome', 'copie', 'fuite', 'fin-tour', 'concentration', 'double-jeu'].includes(e.kind));
    const mine = Object.values(CARD_DEFS).filter((c) => c.character === p.character && ok(c));
    // Pokémon sans cartes à lui (Porygon) : Métronome tire parmi les cartes neutres
    const pool = mine.length ? mine : Object.values(CARD_DEFS).filter((c) => c.character === 'normal' && ok(c));
    const pick = self.rng.pick(pool);
    self.events.push({ type: 'player-move', name: `Métronome : ${pick.name}` });
    self.events.push({ type: 'show-card', def: pick, label: 'Métronome tire' });
    // la capacité tirée vise la même cible (au hasard seulement si elle est déjà K.O.)
    const t = target && target.hp > 0 ? target : self.aliveEnemies().length ? self.rng.pick(self.aliveEnemies()) : undefined;
    for (const e of pick.effects) if (self.phase === 'joueur') self.resolve(e, pick, t);
  },
};

/** La carte a-t-elle une version améliorée ? (cartes enchantées, taguées, copiées… comprises) */
function canUpgradeId(defId: string): boolean {
  if (CARD_DEFS[defId]) return !!CARD_DEFS[defId].upgrade;
  try { const a = cardDef(defId, false), b = cardDef(defId, true); return JSON.stringify({ ...a, name: '' }) !== JSON.stringify({ ...b, name: '' }); } catch { return false; }
}

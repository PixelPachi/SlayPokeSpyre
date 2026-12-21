// Duo Posipi / Négapi : PV des deux côtés, formes, échanges (Relais, Court-Circuit).
import type { Combat } from './engine';
import type { DuoSide, Card, CardDef } from '../model';
import { MAX_HAND } from './constants';
import { cardDef } from '../../data/cards';

export function duoOther(_c: Combat, s: DuoSide): DuoSide { return s === 'posipi' ? 'negapi' : 'posipi'; }

/** PV actuels de Posipi et Négapi (celui de devant = PV du joueur). */
export function duoHp(c: Combat): Record<DuoSide, number> {
  const d = c.duo!;
  return { ...d.hp, [d.front]: c.player.hp };
}

export function duoSideAlive(c: Combat, s: DuoSide): boolean {
  const d = c.duo!;
  return s === d.front ? c.player.hp > 0 : d.hp[s] > 0;
}

/** Les deux sont debout : sinon Court-Circuit, les bonus Plus et Moins disparaissent. */
export function duoBoth(c: Combat): boolean {
  return !!c.duo && c.player.hp > 0 && c.duo.hp[c.duoOther(c.duo.front)] > 0;
}

export function duoForm(c: Combat): void {
  const f = c.duo!.front;
  c.player.name = f === 'posipi' ? 'Posipi' : 'Négapi';
  c.player.dex = f === 'posipi' ? 311 : 312;
  if (c.nectar) c.player.types = f === 'posipi' ? ['fee'] : ['poison'];
}

export function duoSwap(c: Combat, reason: 'relais' | 'ko'): void {
  const d = c.duo!;
  const to = c.duoOther(d.front);
  d.hp[d.front] = c.player.hp;
  d.maxes[d.front] = c.player.maxHp;
  d.front = to;
  d.max = d.maxes[to];
  c.player.maxHp = d.maxes[to];
  c.player.hp = d.hp[to];
  c.duoForm();
  // Frotte-Frimousse : chaque Relais électrise tous les ennemis
  const ff = c.player.powers['frotte-frimousse'] ?? 0;
  if (reason === 'relais' && ff > 0) {
    c.events.push({ type: 'player-move', name: `Frotte-Frimousse : ${ff} dégâts à tous !` });
    for (const e of c.aliveEnemies()) c.dealDamage(e, e.uid, ff, 'normal');
    c.checkEnd();
  }
  if (reason === 'relais' && c.has('aimant')) c.relicFired('aimant', () => c.gainBlock(c.player, 'player', 3)); // Aimant
  c.events.push({ type: 'duo-swap', front: to, ko: reason === 'ko' });
  if (reason === 'ko') return;
  // Nectar et Venin : Posipi arrive en soignant, Négapi en empoisonnant tous les ennemis
  if (c.nectar) {
    if (to === 'posipi') c.healPlayer(3);
    else for (const e of c.aliveEnemies()) c.addStatus(e, e.uid, 'poison', 2 + (c.has('fiole-nectar') ? 1 : 0));
    // Décharge Relais : une carte qui fait agir tout de suite le Poison des ennemis (une seule en main)
    if (!c.hand.some((x) => x.defId === 'duo-decharge-relais')) {
      const card: Card = { uid: c.nextTempUid++, defId: 'duo-decharge-relais', upgraded: false };
      if (c.hand.length < MAX_HAND) { c.hand.push(card); c.events.push({ type: 'card-added', def: cardDef('duo-decharge-relais'), to: 'main' }); }
    }
    return;
  }
  // Entrée en scène : Posipi lance 2 dégâts à un ennemi au hasard, Négapi gagne 3 Protection
  if (to === 'posipi') {
    const alive = c.aliveEnemies();
    if (alive.length) { const e = c.rng.pick(alive); c.dealDamage(e, e.uid, 2, 'normal'); }
  } else c.gainBlock(c.player, 'player', 3);
}

/** Après une carte Posipi ou Négapi : bonus Plus / Moins et Surcharge. */
export function duoAfterCard(c: Combat, d: CardDef): void {
  const D = c.duo!;
  const side = d.duoSide!;
  const both = c.duoBoth();
  if (side === 'posipi') D.posipiTurn++;
  // Nectar et Venin : pas de bonus Plus / Moins ni de Surcharge
  if (c.nectar) { D.seq.push(side); return; }
  // Pôles Inversés (chromatiques) : Posipi donne la Protection et le coût réduit, Négapi les dégâts bonus
  const role = c.shinySkin ? c.duoOther(side) : side;
  if (role === 'posipi') {
    if (d.cost >= 2) D.minus = 0;
    if (both) D.plus += 2 + (c.player.powers['plus-synchro'] ?? 0) + (c.has('graine-electrik') ? 1 : 0);
  } else {
    D.plus = 0;
    if (both) { c.gainBlock(c.player, 'player', 2 + (c.player.powers['moins-synchro'] ?? 0) + (c.has('graine-electrik') ? 1 : 0)); D.minus += 1; }
  }
  D.seq.push(side);
  // Pile Synchro : Posipi → Négapi → Posipi donne +1 Attaque, Négapi → Posipi → Négapi +1 Défense (une fois chacun par tour)
  if (c.relics.has('pile-synchro')) {
    const last = D.seq.slice(-3).join(',');
    if (last === 'posipi,negapi,posipi' && !c.pileAtk) { c.pileAtk = true; c.relicFired('pile-synchro', () => c.addStatus(c.player, 'player', 'attaque', 1)); }
    if (last === 'negapi,posipi,negapi' && !c.pileDef) { c.pileDef = true; c.relicFired('pile-synchro', () => c.addStatus(c.player, 'player', 'defense', 1)); }
  }
  const surge = c.has('balle-lumiere') ? ['posipi,negapi,posipi', 'negapi,posipi,negapi'].includes(D.seq.slice(-3).join(',')) : D.seq.slice(-4).join(',') === 'posipi,negapi,posipi,negapi';
  if (!D.surged && both && surge) {
    D.surged = true;
    const card: Card = { uid: c.nextTempUid++, defId: 'duo-decharge-synchro', upgraded: false };
    c.achAdd('synchro');
    if (c.hand.length < MAX_HAND) c.hand.push(card); else c.discardPile.push(card);
    c.events.push({ type: 'player-move', name: 'Surcharge ! Décharge Synchro !' });
    c.gainSpark(5);
    c.events.push({ type: 'card-added', def: cardDef('duo-decharge-synchro'), to: 'main' });
  }
}

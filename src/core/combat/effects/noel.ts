// Munja Noël : la Hotte (cartes épuisées), les Cadeaux, sage ou turbulent, les Boules de Noël et l'Étoile.
import type { CardDef } from '../../model';
import type { Combat } from '../engine';
import type { EnemyState } from '../types';
import type { EffectHandlers } from './types';
import { MAX_HAND } from '../constants';
import { retrievable } from '../cards';

const GIFT_ID = 'noe-cadeau-surprise';

/** Ouvre un Cadeau : une carte de la Hotte qui revient améliorée, des dégâts, un soin pour l'ennemi… ou du Charbon. */
export function openGift(c: Combat, d: CardDef, target: EnemyState | undefined): void {
  const t = target && target.hp > 0 ? target : c.aliveEnemies()[0];
  c.giftsOpened++;
  c.achAdd('cadeaux');
  const safe = c.ribbon;
  c.ribbon = false;
  const hotte = c.exhaustPile.filter((k) => retrievable(c, k) && k.defId !== GIFT_ID);
  let r = c.rng.next();
  if (safe) r = r * 0.65; // Ruban Doré : seulement les bonnes surprises
  if (r < 0.3 && hotte.length) {
    const k = c.rng.pick(hotte);
    c.exhaustPile.splice(c.exhaustPile.indexOf(k), 1);
    const up = { ...k, upgraded: true }; // améliorée pour ce combat (copie : le deck de la run ne change pas)
    if (c.hand.length < MAX_HAND) c.hand.push(up); else c.discardPile.push(up);
    c.events.push({ type: 'player-move', name: `🎁 Cadeau : ${c.def(up).name} sort de la Hotte, améliorée !` });
  } else if (r < 0.65 || (r < 0.3 && !hotte.length)) {
    const dmg = c.rng.pick([6, 12, 18]);
    c.events.push({ type: 'player-move', name: `🎁 Cadeau : ${dmg} dégâts !` });
    if (t) { c.strike(t, dmg, { ...d, pokeType: 'normal', category: 'attaque' }); c.checkEnd(); }
  } else if (r < 0.85) {
    if (t) {
      c.events.push({ type: 'player-move', name: `🎁 Cadeau : oups, ${t.name} récupère 10 PV…` });
      c.healEnemy(t, 10);
      const trap = c.player.powers['paquet-piege'] ?? 0;
      if (trap) { c.events.push({ type: 'player-move', name: 'Paquet Piégé !' }); c.dealDamage(t, t.uid, 20 * trap, 'normal'); c.checkEnd(); }
    }
  } else {
    c.events.push({ type: 'player-move', name: '🎁 Cadeau : du Charbon…' });
    c.addBossCards('charbon', 1, 'main');
  }
}

/** Allume l'Étoile : +3 Attaque jusqu'à la fin du combat, une seule fois. */
export function lightStar(c: Combat): void {
  if (c.starLit) return;
  c.starLit = true;
  c.achAdd('etoile');
  c.events.push({ type: 'player-move', name: '⭐ L’Étoile s’allume : +3 Attaque !' });
  c.addStatus(c.player, 'player', 'attaque', 3);
}

export const NOEL_EFFECTS: Partial<EffectHandlers> = {
  'ouvre-cadeau': (c, _eff, d, target) => openGift(c, d, target),
  'ouvre-cadeaux-main': (c, _eff, d) => {
    const gifts = c.hand.filter((k) => k.defId === GIFT_ID || k.defId === 'noe-cadeau');
    for (const k of gifts) {
      c.hand.splice(c.hand.indexOf(k), 1);
      c.exhaustPile.push(k);
      const alive = c.aliveEnemies();
      if (!alive.length) break;
      openGift(c, d, c.rng.pick(alive));
    }
  },
  'ajoute-cadeaux': (c, eff) => c.addBossCards(GIFT_ID, eff.count, 'main'),
  ruban: (c) => { c.ribbon = true; c.events.push({ type: 'player-move', name: 'Ruban Doré : ton prochain Cadeau sera une bonne surprise' }); },
  sage: (c, eff) => { c.nice += eff.nice ?? 0; c.naughty = Math.max(0, c.naughty + (eff.naughty ?? 0)); },
  'liste-noel': (c) => { c.pendingChoice = { ids: ['noe-liste-sage', 'noe-liste-turbulent'], upgraded: false, title: `Liste du Père Noël — ${c.nice} sage · ${c.naughty} turbulent`, hint: 'Ajoute 2 points du côté de ton choix.' }; },
  equinoxe: (c) => { c.equinox = { turn: c.turn, idx: c.cardsThisTurn + 1 }; },
  'point-noel': (c, eff) => { if (eff.side === 'sage') c.nice += 2; else c.naughty += 2; },
  'depit-noel': (c, _eff, _d, target) => {
    const per = target && target.hp > 0 ? c.previewIntentDamage(target) : null;
    const total = per ? per * (target!.intent.hits ?? 1) : 0;
    if (!total) { c.events.push({ type: 'player-move', name: 'Dépit de Mère Noël : la cible n’attaque pas' }); return; }
    if (c.naughty > c.nice) { c.events.push({ type: 'player-move', name: `Dépit de Mère Noël (turbulent) : ${total} dégâts !` }); c.dealDamage(target!, target!.uid, total, 'normal'); c.checkEnd(); }
    else c.gainBlock(c.player, 'player', total);
  },
  'retire-charbon': (c) => {
    for (const pile of [c.hand, c.discardPile, c.drawPile]) {
      const i = pile.findIndex((k) => k.defId === 'charbon');
      if (i >= 0) { const [k] = pile.splice(i, 1); c.events.push({ type: 'player-move', name: `${c.def(k).name} fond comme un sucre d’orge` }); return; }
    }
  },
  etoile: (c) => lightStar(c),
  'gel-degats': (c, eff) => {
    const n = c.aliveEnemies().filter((e) => (e.statuses.gel ?? 0) > 0).length;
    if (n) for (const e of c.aliveEnemies()) c.dealDamage(e, e.uid, eff.amount * n, 'normal');
    c.checkEnd();
  },
  'epuise-main-pioche': (c) => {
    const n = c.hand.length;
    for (const k of [...c.hand]) { c.hand.splice(c.hand.indexOf(k), 1); c.exhaustCard(k); }
    if (n) c.draw(n);
  },
  'choix-epuisee': (c, eff) => {
    if (!c.exhaustPile.some((k) => retrievable(c, k))) return;
    c.pendingPick = { from: 'epuisement', count: 1, title: 'Lettre au Père Noël : quelle carte reprendre dans la Hotte ?', recoverFree: !!eff.free };
  },
};

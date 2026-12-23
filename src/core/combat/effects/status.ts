// Effets de statut : poser, retirer, propager ou multiplier des statuts.
import type { EffectHandlers } from './types';
import type { Fighter, Who } from '../types';
import { BAD_STATUSES } from '../../../data/berries';
import { CARD_DEFS } from '../../../data/cards';
import { MAX_HAND } from '../constants';

export const STATUS_EFFECTS: EffectHandlers = {
  statut: (c, eff, d, target, p) => {
    // Carte à cible aléatoire (Braises Vives) : le statut « cible » va sur le dernier ennemi touché
    const t = target ?? (d.target === 'aleatoire' && c.lastRandomHit && c.lastRandomHit.hp > 0 ? c.lastRandomHit : undefined);
    const list: [Fighter, Who][] =
      eff.on === 'soi' ? [[p, 'player']]
      : eff.on === 'tous' ? c.aliveEnemies().map((e) => [e, e.uid] as [Fighter, Who])
      : t ? [[t, t.uid]] : [];
    for (const [f, who] of list) {
      if (eff.si && (f.statuses[eff.si] ?? 0) <= 0) continue;
      let n = eff.stacks;
      // Pic Venin (Vipélierre) : chaque statut infligé à un ennemi en inflige 1 de plus
      if (who !== 'player' && c.has('pic-venin')) n += n > 0 ? 1 : -1;
      if (who !== 'player' && eff.status === 'poison' && n > 0 && c.has('fiole-nectar')) n += 1; // Fiole Nectar-Venin
      c.addStatus(f, who, eff.status, n);
    }
  },
  'declenche-poison': (c) => {
    // Le Poison de chaque ennemi agit tout de suite (sans diminuer)
    for (const e of c.aliveEnemies()) { const v = e.statuses.poison ?? 0; if (v > 0) c.dealDamage(e, e.uid, v, 'normal'); }
    c.checkEnd();
  },
  purge: (c, _eff, _d, _target, p) => {
    for (const s of BAD_STATUSES) { const v = p.statuses[s] ?? 0; if (v > 0) { delete p.statuses[s]; c.events.push({ type: 'status', target: 'player', status: s, stacks: -v }); } }
  },
  'perd-statut': (c, eff, _d, _target, p) => {
    const v = p.statuses[eff.status] ?? 0;
    if (v) { delete p.statuses[eff.status]; c.events.push({ type: 'status', target: 'player', status: eff.status, stacks: -v }); }
  },
  'statut-par-soi': (c, eff, d, target, p) => {
    const v = p.statuses[eff.from] ?? 0;
    if (v > 0) for (const t of d.target === 'tous' ? c.aliveEnemies() : target ? [target] : []) c.addStatus(t, t.uid, eff.status, v);
  },
  'propage-statut': (c, eff, _d, target) => {
    const v = target ? target.statuses[eff.status] ?? 0 : 0;
    if (v > 0) for (const e of c.aliveEnemies()) if (e !== target) c.addStatus(e, e.uid, eff.status, v);
  },
  'statut-mult': (c, eff, _d, target) => {
    for (const t of eff.on === 'tous' ? c.aliveEnemies() : target ? [target] : []) {
      for (const s of eff.status === 'brulure' ? (['brulure', 'magma'] as const) : [eff.status]) { // le Magma compte comme de la Brûlure
        const v = t.statuses[s] ?? 0;
        if (v > 0) c.addStatus(t, t.uid, s, v * (eff.mult - 1));
      }
    }
  },
  'multiplie-statut': (c, eff, _d, target) => {
    const t = target;
    for (const s of eff.status === 'brulure' ? (['brulure', 'magma'] as const) : [eff.status]) {
      const n = t?.statuses[s] ?? 0;
      if (t && n > 0) c.addStatus(t, t.uid, s, n * (eff.mult - 1));
    }
  },
  affaiblit: (c, eff, d, target) => {
    // (sur une carte qui vise tous les ennemis : chacun est affaibli)
    for (const t of d.target === 'tous' ? c.aliveEnemies() : target ? [target] : []) {
      c.addStatus(t, t.uid, 'attaque', -eff.amount);
      c.weakened.push({ uid: t.uid, amount: eff.amount });
    }
  },
  repos: (c, eff, _d, _target, p) => {
    c.healPlayer(Math.ceil(p.maxHp * (eff.healPct ?? 0.5))); // Repos : la moitié des PV
    c.addStatus(p, 'player', 'sommeil', eff.turns);
    if ((p.statuses.sommeil ?? 0) > 0) c.events.push({ type: 'player-move', name: 'Tu t’endors… Zzz' });
  },
  'ajoute-sommeil': (c) => {
    const pool = Object.values(CARD_DEFS).filter((x) => x.requires?.asleep);
    if (!pool.length || c.hand.length >= MAX_HAND) return;
    const pick = c.rng.pick(pool);
    c.hand.push({ uid: c.nextTempUid++, defId: pick.id, upgraded: false });
    c.events.push({ type: 'player-move', name: `Nouvelle carte : ${pick.name}` });
  },
};

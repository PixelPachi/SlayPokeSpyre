// Effets de ressources : PA, Aura, soins, PV, Étincelles, argent, météo, talents, fin de tour, fuite.
import type { EffectHandlers } from './types';

export const RESOURCES_EFFECTS: EffectHandlers = {
  pa: (c, eff, d) => {
    c.changeEnergy(eff.amount, d.name);
  },
  'perte-pv-pct': (c, eff, _d, _target, p) => {
    c.loseHp(p, 'player', Math.floor(p.maxHp * eff.pct / 100), 'carte');
  },
  'perte-pv': (c, eff, d, _target, p) => {
    // Tête de Roc (Caninos d'Hisui) : pas de contrecoup de ses attaques (Bélier, Fracass'Tête…)
    if (c.rockHead && d.category === 'attaque') { c.avoidRecoil(); return; }
    c.loseHp(p, 'player', eff.amount, 'carte');
  },
  aura: (c, eff) => {
    c.gainAura(eff.amount, true);
  },
  meteo: (c, eff) => {
    c.setField(eff.id, eff.turns);
  },
  'baie-aleatoire': (c, eff) => {
    c.berryGifts += eff.count;
  },
  'aura-mult': (c, eff, _d, _target, p) => {
    c.gainAura(p.aura * (eff.amount - 1), true);
  },
  'protection-par-pioche': (c, eff, _d, _t, p) => {
    c.gainBlock(p, 'player', (eff.base ?? 0) + eff.per * c.drawnTurn);
  },
  soin: (c, eff) => {
    c.healPlayer(eff.amount);
  },
  pouvoir: (c, eff, _d, _target, p) => {
    p.powers[eff.power] = (p.powers[eff.power] ?? 0) + eff.amount;
    c.events.push({ type: 'power', power: eff.power, amount: p.powers[eff.power]! });
  },
  etincelle: (c, eff) => {
    c.gainSpark(eff.amount); return;
  },
  'soin-par-statut': (c, eff, _d, target) => {
    const n = target ? (target.statuses[eff.status] ?? 0) * eff.mult : 0;
    if (n > 0) c.healPlayer(n);
  },
  inspiration: (c) => {
    c.inspirePending = true;
    c.events.push({ type: 'player-move', name: 'Inspiration : au prochain tour, tout se joue deux fois !' });
  },
  'choix-type': (c, eff) => {
    c.pendingType = { count: eff.count };
  },
  'perte-argent': (c, eff) => {
    const lost = Math.min(eff.amount, Math.max(0, c.moneyStart + c.moneyGained));
    c.moneyGained -= lost;
    if (lost) c.events.push({ type: 'player-move', name: `−${lost} ₽…` });
  },
  'defausse-hasard': (c, eff) => {
    c.discardRandom(eff.count);
  },
  argent: (c, eff) => {
    c.moneyGained += eff.amount;
    c.events.push({ type: 'player-move', name: `+${eff.amount} ₽ !` });
  },
  recharge: (c, eff) => {
    c.rechargePa += eff.amount;
  },
  'soin-cible': (c, eff, _d, target) => {
    if (target && target.hp > 0) {
      const h = Math.min(eff.amount, target.maxHp - target.hp);
      if (h > 0) {
        target.hp += h;
        c.events.push({ type: 'heal', target: target.uid, amount: h });
      }
    }
  },
  fuite: (c) => {
    if (c.boss) return;
    for (const e of c.aliveEnemies()) c.events.push({ type: 'enemy-move', uid: e.uid, name: "S'enfuit !" });
    c.fled = true;
    c.phase = 'victoire';
  },
  'fin-tour': (c) => {
    c.endTurnRequested = true;
  },
  'consomme-aura': (c, eff, _d, _target, p) => {
    p.aura = Math.max(0, p.aura - eff.amount);
    c.events.push({ type: 'aura', amount: p.aura });
  },
};

// Effets du Duo (Relais, inversion) et du Bébé Kangourex.
import type { EffectHandlers } from './types';

export const DUO_BABY_EFFECTS: EffectHandlers = {
  'si-relais': (c, eff, d, target) => {
    if (c.duoRelayed) for (const f of eff.fx) c.resolve(f, d, target);
  },
  'duo-inversion': (c) => {
    if (!c.duo || !c.duoBoth()) return;
    const o = c.duoOther(c.duo.front);
    const a = c.player.hp;
    c.player.hp = Math.min(c.player.maxHp, c.duo.hp[o]);
    c.duo.hp[o] = Math.min(c.duo.maxes[o], a);
    c.events.push({ type: 'player-move', name: 'Inversion de Pôles : les PV sont échangés !' });
  },
  'duo-relais': (c, _eff, d) => {
    if (!c.duo || c.duo.hp[c.duoOther(c.duo.front)] <= 0) return;
    c.duoSwap('relais');
    c.duoRelayed = true;
    // La carte compte comme une carte de celui qui passe devant : bonus Plus et Moins, Pile Synchro, Surcharge
    if (c.phase === 'joueur') c.duoAfterCard({ ...d, duoSide: c.duo.front, cost: 0 });
  },
  'duo-soin': (c, eff) => {
    if (!c.duo) return void c.healPlayer(eff.amount);
    const o = c.duoOther(c.duo.front);
    if (c.duo.hp[o] <= 0) return;
    const h = Math.min(eff.amount, c.duo.maxes[o] - c.duo.hp[o]);
    c.duo.hp[o] += h;
    c.events.push({ type: 'player-move', name: `${o === 'posipi' ? 'Posipi' : 'Négapi'} récupère ${h} PV` });
  },
  'protection-par-bebe': (c, eff, _d, _target, p) => {
    const f = p.familiar;
    if (f && f.hp > 0) c.gainBlock(p, 'player', f.power * eff.mult);
  },
  'bebe-garde': (c, _eff, _d, _target, p) => {
    if (p.familiar && p.familiar.hp > 0) { c.babyTaunt = true; c.events.push({ type: 'player-move', name: 'Le Bébé protège sa maman !' }); }
  },
  'bebe-perd-pv': (c, eff, _d, _target, p) => {
    const f = p.familiar;
    if (!f || f.hp <= 1) return;
    const n = Math.min(eff.amount, f.hp - 1);
    f.hp -= n;
    c.events.push({ type: 'damage', target: 'bebe', amount: n, blocked: 0, effectiveness: 'normal' });
    if (p.character === 'kangourex') c.addStatus(p, 'player', 'rage', 1 + (p.powers.rancune ?? 0));
  },
  'degats-prot-bebe': (c, eff, d, target, p) => {
    const f = p.familiar;
    if (!f || f.hp <= 0 || f.block <= 0) return;
    const n = Math.floor(f.block * eff.mult);
    if (eff.consume) f.block = 0;
    if (!n) return;
    c.events.push({ type: 'player-move', name: `Ressac : ${n} !` });
    for (const e of d.target === 'tous' ? c.aliveEnemies() : target && target.hp > 0 ? [target] : []) c.strike(e, n, d);
    c.checkEnd();
  },
  'double-prot-bebe': (c, _eff, _d, _target, p) => {
    const f = p.familiar;
    if (!f || f.hp <= 0 || f.block <= 0) return;
    const n = f.block; f.block += n;
    c.events.push({ type: 'block', target: 'bebe', amount: n });
  },
  'bebe-vers-joueur': (c, _eff, _d, _target, p) => {
    if (p.familiar && p.familiar.block > 0) c.gainBlock(p, 'player', p.familiar.block);
  },
  'bebe-attaque': (c, eff, _d, target) => {
    c.familiarAttack(eff.times, target, eff.status, eff.stacks);
  },
  invocation: (c, eff) => {
    c.invoke(eff.amount);
  },
  'bebe-furie': (c, eff, _d, target) => {
    c.familiarAttack(1 + eff.bonus + c.babyHits, target);
  },
  'protection-pv-bebe': (c, eff, _d, _target, p) => {
    const f = p.familiar;
    if (f && f.hp > 0) c.gainBlock(p, 'player', f.hp * eff.mult);
  },
  souvenir: (c, _eff, _d, _target, p) => {
    const f = p.familiar;
    if (!f || f.hp <= 0) return;
    const n = f.hp;
    f.hp = 0;
    c.events.push({ type: 'player-move', name: 'Souvenir ! Le Bébé se sacrifie !' });
    c.events.push({ type: 'ko', target: 'bebe' });
    for (const t of c.aliveEnemies()) c.dealDamage(t, t.uid, n, 'normal');
    c.gainBlock(p, 'player', n);
    c.checkEnd();
  },
  'bebe-puissance': (c, eff, _d, _target, p) => {
    if (p.familiar) {
      p.familiar.power += eff.amount;
      c.events.push({ type: 'status', target: 'bebe', status: 'attaque', stacks: eff.amount });
    }
  },
  'bebe-soin': (c, eff, _d, _target, p) => {
    if (p.familiar) {
      const f = p.familiar;
      const heal = Math.min(eff.amount, f.maxHp - f.hp);
      if (heal > 0) {
        f.hp += heal;
        c.events.push({ type: 'heal', target: 'bebe', amount: heal });
      }
    }
  },
  'bebe-pvmax': (c, eff, _d, _target, p) => {
    if (p.familiar) {
      p.familiar.maxHp += eff.amount;
      p.familiar.hp += eff.amount;
      c.events.push({ type: 'heal', target: 'bebe', amount: eff.amount });
    }
  },
  'bebe-protection': (c, eff, _d, _target, p) => {
    if (p.familiar && p.familiar.hp > 0) {
      p.familiar.block += eff.amount;
      c.events.push({ type: 'block', target: 'bebe', amount: eff.amount });
    }
  },
};

// Effets de défense : Protection sous toutes ses formes, murs, Brisé, Clonage, Épine.
import type { EffectHandlers } from './types';

export const DEFENSE_EFFECTS: EffectHandlers = {
  'aura-protection': (c, eff, _d, _target, p) => {
    const a = p.aura;
    p.aura = p.powers['coeur-aura'] ? Math.floor(a / 2) : 0; // Cœur d'Aura
    c.events.push({ type: 'aura', amount: p.aura });
    c.gainBlock(p, 'player', Math.floor(a * eff.mult));
  },
  protection: (c, eff, d, _target, p) => {
    c.gainBlock(p, 'player', eff.amount + (p.statuses.defense ?? 0) + (d.category === 'technique' && c.has('gants-blancs') && p.statuses['mur-lumiere'] ? 2 : 0));
  },
  'epine-tour': (c, eff, _d, _target, p) => {
    c.addStatus(p, 'player', 'epine', eff.amount);
    c.tempEpine += eff.amount;
  },
  'protection-aura': (c, eff, _d, _target, p) => {
    const n = Math.floor(p.aura / eff.per);
    if (n > 0) c.gainBlock(p, 'player', n);
  },
  'protection-par-soi': (c, eff, _d, _target, p) => {
    const n = (p.statuses[eff.status] ?? 0) * eff.mult;
    if (n > 0) c.gainBlock(p, 'player', n);
  },
  brise: (c, eff, d, target, p) => {
    // Brisé : le mur le plus usé (Protection en cas d'égalité) est brisé
    const pr = p.statuses['mur-protection'] ?? 0;
    const lu = p.statuses['mur-lumiere'] ?? 0;
    if (!pr && !lu) return;
    const which = pr && (!lu || pr <= lu) ? 'mur-protection' : 'mur-lumiere';
    delete p.statuses[which];
    c.achAdd('brise');
    if (c.shinySkin && p.character === 'mime') c.gainSpark(2); // Rideau Scintillant
    c.events.push({ type: 'player-move', name: `${which === 'mur-protection' ? 'Mur Protection' : 'Mur Lumière'} brisé !` });
    if (p.powers.pantomime) { p.energy += p.powers.pantomime; c.draw(p.powers.pantomime); }
    if (c.has('room-service')) c.relicFired('room-service', () => { for (const e of c.aliveEnemies()) c.strike(e, 6, d); c.checkEnd(); });
    for (const sub of which === 'mur-protection' ? eff.protection : eff.lumiere) { if (c.phase !== 'joueur') break; c.resolve(sub, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]); }
  },
  mur: (c, eff, _d, _target, p) => {
    const turns = c.has('lumargile') ? 7 : 5;
    c.achPeak(eff.mur, turns);
    c.achAdd('murs-poses'); // M. Mime : se débloque après 5 murs posés
    if (c.shinySkin && p.character === 'mime') c.gainSpark(2); // Rideau Scintillant
    if ((p.statuses[eff.mur] ?? 0) < turns) { p.statuses[eff.mur] = turns; c.events.push({ type: 'status', target: 'player', status: eff.mur, stacks: turns }); }
    if (c.has('poudre-claire')) c.relicFired('poudre-claire', () => c.gainBlock(p, 'player', 4));
  },
  'mue-si-multi': (c, eff, _d, target, p) => {
    if (target && target.hp > 0 && target.intent.damage !== undefined && (target.intent.hits ?? 1) > 1) c.addStatus(p, 'player', 'mue', eff.amount);
  },
  'onde-folie': (c, eff, _d, target) => {
    if (!target || target.hp <= 0 || target.intent.damage === undefined) { c.events.push({ type: 'player-move', name: 'Aucune attaque à détourner' }); return; }
    const m = target.intent;
    const total = (m.damage! + c.moveBonus(target, m)) * (m.hits ?? 1);
    const self = Math.floor(total * eff.pct / 100);
    target.intent = { id: 'confus', name: 'Désorienté', weight: 0, intent: 'inconnu' };
    c.events.push({ type: 'enemy-move', uid: target.uid, name: `${target.name} se blesse dans sa folie !` });
    if (self > 0) c.dealDamage(target, target.uid, self, 'normal');
    c.checkEnd();
  },
  'protection-par-malediction': (c, eff, _d, _target, p) => {
    const n = eff.per * c.curseCount();
    if (n > 0) c.gainBlock(p, 'player', n + (p.statuses.defense ?? 0));
  },
  'protection-par-epuisee': (c, eff, _d, _target, p) => {
    const n = eff.per * c.exhaustCount();
    if (n > 0) c.gainBlock(p, 'player', n + (p.statuses.defense ?? 0));
  },
  'protection-par-statut': (c, eff, _d, target, p) => {
    const n = target ? (target.statuses[eff.status] ?? 0) * eff.mult : 0;
    if (n > 0) c.gainBlock(p, 'player', n);
  },
  clone: (c, eff, _d, _target, p) => {
    c.addStatus(p, 'player', 'clone', eff.amount);
  },
  // Dépit (Munja) : copie la Protection annoncée par l'intention de l'ennemi (rien si elle n'en donne pas)
  'copie-protection': (c, _eff, _d, target, p) => {
    const b = target?.intent?.block ?? 0;
    if (b > 0) c.gainBlock(p, 'player', b);
    else c.events.push({ type: 'player-move', name: 'Dépit : rien à copier' });
  },
  'protection-cible': (c, _eff, _d, target, p) => {
    if (target && target.block > 0) c.gainBlock(p, 'player', target.block);
  },
};

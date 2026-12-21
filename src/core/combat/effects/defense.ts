// Effets de défense : Protection sous toutes ses formes, murs, Brisé, Clonage, Épine.
import type { EffectHandlers } from './types';
import type { Combat } from '../engine';
import type { CardDef, Effect } from '../../model';

/** Brise un mur précis et déclenche son effet (et tous les bonus liés aux murs brisés). */
function breakWall(c: Combat, which: 'mur-protection' | 'mur-lumiere', subs: Effect[], d: CardDef, target: Parameters<Combat['resolve']>[2]): void {
  const p = c.player;
  delete p.statuses[which];
  c.achAdd('brise');
  if (c.shinySkin && p.character === 'mime') c.gainSpark(2); // Rideau Scintillant
  c.events.push({ type: 'player-move', name: `${which === 'mur-protection' ? 'Mur Protection' : 'Mur Lumière'} brisé !` });
  if (p.powers.pantomime) { p.energy += p.powers.pantomime; c.draw(p.powers.pantomime); }
  if (c.iceWalls) c.achAdd('stalactites');
  if (c.iceWalls) c.addBossCards('mime-stalactite', 1 + (p.powers['palais-glace'] ?? 0), 'main'); // Mur de Glace : le mur brisé tombe en Stalactites
  if (c.has('room-service')) c.relicFired('room-service', () => { for (const e of c.aliveEnemies()) c.strike(e, 6, d); c.checkEnd(); });
  if (p.powers.vitrail) { for (const e of c.aliveEnemies()) c.strike(e, 4 * p.powers.vitrail, d); c.checkEnd(); } // Vitrail
  for (const sub of subs) { if (c.phase !== 'joueur') break; c.resolve(sub, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]); }
  // Reconstruction : le mur se reforme pour 2 tours (N fois par tour)
  if (p.powers.reconstruction && c.rebuilt < p.powers.reconstruction && c.phase === 'joueur' && !p.statuses[which]) {
    c.rebuilt++; p.statuses[which] = 2; c.events.push({ type: 'player-move', name: 'Reconstruction !' });
  }
}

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
    // Brisé : le mur le plus usé (Protection en cas d'égalité) est brisé, ou celui que la carte vise
    const pr = p.statuses['mur-protection'] ?? 0;
    const lu = p.statuses['mur-lumiere'] ?? 0;
    const which = eff.mur ? (p.statuses[eff.mur] ? eff.mur : null) : !pr && !lu ? null : pr && (!lu || pr <= lu) ? 'mur-protection' : 'mur-lumiere';
    if (which) breakWall(c, which, which === 'mur-protection' ? eff.protection : eff.lumiere, d, target);
  },
  'brise-tout': (c, eff, d, target, p) => {
    for (const w of ['mur-protection', 'mur-lumiere'] as const) if (p.statuses[w] && c.phase === 'joueur') breakWall(c, w, w === 'mur-protection' ? eff.protection : eff.lumiere, d, target);
  },
  'selon-mur': (c, eff, d, target, p) => {
    for (const w of ['mur-protection', 'mur-lumiere'] as const) {
      if (!p.statuses[w]) continue;
      for (const sub of w === 'mur-protection' ? eff.protection : eff.lumiere) { if (c.phase !== 'joueur') return; c.resolve(sub, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]); }
    }
  },
  'prolonge-murs': (c, eff, _d, _target, p) => {
    for (const w of ['mur-protection', 'mur-lumiere'] as const) if (p.statuses[w]) { p.statuses[w]! += eff.amount; c.events.push({ type: 'status', target: 'player', status: w, stacks: eff.amount }); }
  },
  'degats-murs': (c, eff, d, target, p) => {
    const n = eff.per * ((p.statuses['mur-protection'] ?? 0) + (p.statuses['mur-lumiere'] ?? 0));
    if (!n) return;
    const hit = (e: NonNullable<typeof target>) => { if (e.hp > 0) c.strike(e, n, d); };
    if (d.target === 'tous') c.aliveEnemies().forEach(hit); else if (target) hit(target);
    c.checkEnd();
  },
  'foulard-coup': (c, _eff, _d, target) => {
    if (!target || target.hp <= 0) return;
    c.attacksOn[target.uid] = (c.attacksOn[target.uid] ?? 0) + 1;
    if (c.attacksOn[target.uid] === 2 && c.has('foulard-rose')) c.addStatus(target, target.uid, 'attraction', 2);
  },
  'mur-manquant': (c, _eff, d, target, p) => {
    const w = !p.statuses['mur-protection'] ? 'mur-protection' : !p.statuses['mur-lumiere'] ? 'mur-lumiere' : null;
    if (w) c.resolve({ kind: 'mur', mur: w }, d, target);
  },
  mur: (c, eff, _d, _target, p) => {
    if (p.powers.maconnerie) c.gainBlock(p, 'player', 3 * p.powers.maconnerie); // Maçonnerie
    const turns = c.has('lumargile') ? 7 : 5;
    c.achPeak(eff.mur, turns);
    c.achAdd('murs-poses'); // M. Mime : se débloque après 5 murs posés
    if (c.shinySkin && p.character === 'mime') c.gainSpark(2); // Rideau Scintillant
    if ((p.statuses[eff.mur] ?? 0) < turns) { p.statuses[eff.mur] = turns; c.events.push({ type: 'status', target: 'player', status: eff.mur, stacks: turns }); }
    if (c.has('poudre-claire')) c.relicFired('poudre-claire', () => c.gainBlock(p, 'player', 4));
  },
  'prot-deguise': (c, eff, _d, _target, p) => {
    c.gainBlock(p, 'player', eff.amount + (c.disguise ? eff.bonus : 0) + (p.statuses.defense ?? 0));
  },
  'prot-par-imposteur': (c, eff, _d, _target, p) => {
    const n = c.hand.filter((k) => c.def(k).keywords?.includes('imposteur')).length * eff.per;
    if (n) c.gainBlock(p, 'player', n + (p.statuses.defense ?? 0));
  },
  'prot-si-statut': (c, eff, _d, target, p) => {
    if (target && (target.statuses[eff.status] ?? 0) > 0) c.gainBlock(p, 'player', eff.amount + (p.statuses.defense ?? 0));
  },
  'statut-si-attaque': (c, eff, _d, target) => {
    if (target && target.hp > 0 && target.intent.damage !== undefined) c.addStatus(target, target.uid, eff.status, eff.stacks);
  },
  'vol-attaque': (c, eff, _d, target, p) => {
    if (!target || target.hp <= 0) return;
    const n = Math.min(eff.amount, Math.max(0, target.statuses.attaque ?? 0));
    if (n) { c.addStatus(target, target.uid, 'attaque', -n); c.addStatus(p, 'player', 'attaque', n); }
  },
  retournement: (c, _eff, _d, target) => {
    if (!target || target.hp <= 0) return;
    for (const s of ['attaque', 'defense'] as const) { const v = target.statuses[s] ?? 0; if (v > 0) c.addStatus(target, target.uid, s, -2 * v); }
    c.events.push({ type: 'player-move', name: 'Retournement !' });
  },
  'relance-intention': (c, _eff, _d, target) => {
    if (!target || target.hp <= 0) return;
    c.rollIntent(target);
    c.events.push({ type: 'player-move', name: `Diversion : ${target.name} change d’idée` });
  },
  'nuit-noire': (c) => {
    for (const e of c.aliveEnemies()) if ((e.statuses.tourmente ?? 0) > 0) c.addStatus(e, e.uid, 'ratage', 1);
  },
  machination: (c, _eff, _d, target, p) => {
    if (!target || target.hp <= 0) return;
    const gap = (target.statuses.attaque ?? 0) - (p.statuses.attaque ?? 0);
    if (gap > 0) c.addStatus(p, 'player', 'attaque', gap);
  },
  'vol-bonus': (c, _eff, _d, target, p) => {
    if (!target || target.hp <= 0) return;
    for (const s of ['attaque', 'defense'] as const) {
      const v = target.statuses[s] ?? 0;
      if (v > 0) { delete target.statuses[s]; c.events.push({ type: 'status', target: target.uid, status: s, stacks: -v }); c.addStatus(p, 'player', s, v); }
    }
  },
  'retour-baton': (c, _eff, _d, target) => {
    if (!target || target.hp <= 0) return;
    const m = target.intent;
    if (m.damage === undefined) { c.events.push({ type: 'player-move', name: 'La cible ne prépare pas d’attaque' }); return; }
    const total = (m.damage + c.moveBonus(target, m)) * (m.hits ?? 1);
    c.events.push({ type: 'player-move', name: 'Retour de Bâton !' });
    c.dealDamage(target, target.uid, total, 'normal');
    c.checkEnd();
  },
  permutation: (c, _eff, _d, target, p) => {
    if (!target || target.hp <= 0) return;
    const KEYS = ['attaque', 'defense', 'poison', 'brulure', 'paralysie', 'peur', 'confusion', 'attraction', 'tourmente', 'gel', 'vampigraine'] as const;
    for (const s of KEYS) {
      const a = p.statuses[s as never] ?? 0, b = target.statuses[s as never] ?? 0;
      if (a === b) continue;
      if (b) (p.statuses as Record<string, number>)[s] = b; else delete (p.statuses as Record<string, number>)[s];
      if (a) (target.statuses as Record<string, number>)[s] = a; else delete (target.statuses as Record<string, number>)[s];
    }
    c.events.push({ type: 'player-move', name: 'Permutation !' });
  },
  role: (c, _eff, _d, target, p) => {
    if (!target || target.hp <= 0) return;
    c.roleRestore ??= [...p.types];
    p.types = [...target.types];
    c.roleKeep = true;
    c.events.push({ type: 'player-move', name: `Rôle : tu prends le type de ${target.name}` });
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
  // Dépit (Munja) : Protection égale à la moitié des dégâts annoncés par l'intention de l'ennemi
  'copie-protection': (c, _eff, _d, target, p) => {
    const per = target && target.hp > 0 ? c.previewIntentDamage(target) : null;
    const total = per ? per * (target!.intent.hits ?? 1) : 0;
    const b = Math.floor(total / 2);
    if (b > 0) c.gainBlock(p, 'player', b);
    else c.events.push({ type: 'player-move', name: 'Dépit : la cible n’attaque pas' });
  },
  'protection-cible': (c, _eff, _d, target, p) => {
    if (target && target.block > 0) c.gainBlock(p, 'player', target.block);
  },
};

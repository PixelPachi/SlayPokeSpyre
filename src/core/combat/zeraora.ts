// Zeraora : le Courant (+1 par carte jouée, retombe à 0 à la fin du tour), Absorb-Volt, le Poing Plasma
// forgé à 10 Courant, les Marques électriques (perte de PV à chaque Marque reçue) et les exécutions.
// Aucun import d'exécution vers engine.ts (seulement `import type`) : pas de dépendance circulaire.
import type { CardDef, Effect, StatusId } from '../model';
import type { Combat } from './engine';
import type { EnemyState, Fighter, Who } from './types';
import type { EffectHandlers } from './effects/types';
import { isPlasmaId } from '../../data/cards';
import { MAX_HAND } from './constants';

/** État de Zeraora pendant un combat. */
export interface ZerState {
  /** Tour où le Courant ne retombe pas (Sprint Statique, Courant Continu). */
  keepTurn: number;
  /** Absorb-Volt : tour où les 5 Courant ont déjà rendu 1 PA. */
  voltTurn: number;
  /** Tour où le Poing Plasma s'est déjà forgé ou renforcé. */
  plasmaTurn: number;
  /** Poing Plasma créé pendant ce combat (à ajouter au deck de la run). */
  forged: number[];
  /** Méga-Zeraora (carte Méga-Évolution) : chaque gain de Courant donne 1 de plus. */
  mega: boolean;
  /** Marques posées pendant l'effet en cours : toutes les Marques se déclenchent une fois l'effet fini. */
  markPending: boolean;
  /** Profondeur des effets en cours de résolution. */
  depth: number;
}
export const newZerState = (): ZerState => ({ keepTurn: -1, voltTurn: -1, plasmaTurn: -1, forged: [], mega: false, markPending: false, depth: 0 });

/** Les Marques se déclenchent : chaque ennemi marqué perd autant de PV que sa Marque (Protection ignorée). */
export function procMarks(c: Combat): void {
  c.zer.markPending = false;
  let hit = false;
  for (const e of c.aliveEnemies()) {
    const m = e.statuses.marque ?? 0;
    if (m > 0) { const before = e.hp; c.events.push({ type: 'marque', target: e.uid }); c.loseHp(e, e.uid, m, 'marque'); c.achAdd('marquePv', before - e.hp); hit = true; }
  }
  if (hit) c.checkEnd();
}
/** Fin d'un effet de carte : les Marques posées pendant l'effet se déclenchent. */
export function zeraoraEffectDone(c: Combat): void {
  if (c.zer.depth === 0 && c.zer.markPending) procMarks(c);
}

const isPlasma = isPlasmaId; // même enchanté (ench:…:plasma:n)
/** Le Poing Plasma se forge pour Zeraora (ou avec la Pile Plasma). */
const forges = (c: Combat) => c.player.character === 'zeraora' || c.has('pile-plasma');

/** Début du tour : Pile Plasma, Réacteur Plasma, Instinct Traqueur. */
export function zeraoraTurnStart(c: Combat): void {
  if (c.has('pile-plasma')) c.relicFired('pile-plasma', () => c.addStatus(c.player, 'player', 'courant', 2));
  const pw = c.player.powers;
  if (pw['zer-reacteur']) c.addStatus(c.player, 'player', 'courant', pw['zer-reacteur']);
  if (pw['zer-traqueur']) {
    const alive = c.aliveEnemies();
    if (alive.length) { const e = c.rng.pick(alive); c.addStatus(e, e.uid, 'marque', pw['zer-traqueur']); }
  }
}

/** Fin du tour : Foudre Latente, puis le Courant retombe (la moitié reste avec Surtension). */
export function zeraoraTurnEnd(c: Combat): void {
  const fl = c.player.powers['zer-foudre-latente'];
  if (fl) for (const e of c.aliveEnemies()) {
    const m = e.statuses.marque ?? 0;
    if (m > 0) c.loseHp(e, e.uid, m * fl, 'marque');
  }
  if (fl) c.checkEnd();
  const cur = c.player.statuses.courant ?? 0;
  if (cur <= 0 || c.zer.keepTurn === c.turn) return;
  const keep = c.player.powers['zer-surtension'] ? Math.floor(cur / 2) : 0;
  if (keep !== cur) c.addStatus(c.player, 'player', 'courant', keep - cur);
}

/** Après chaque carte jouée : +1 Courant (Zeraora), Champ Magnétique. */
export function zeraoraCardPlayed(c: Combat, d: CardDef, target: EnemyState | undefined): void {
  if (c.phase !== 'joueur') return;
  const cm = c.player.powers['zer-champ-magnetique'];
  if (cm && d.category === 'attaque' && target && target.hp > 0) c.addStatus(target, target.uid, 'marque', cm);
  if (c.player.character === 'zeraora') c.addStatus(c.player, 'player', 'courant', 1);
}

/** Avant une pose de statut : Absorb-Volt transforme la Paralysie en Courant, Méga-Zeraora gagne 1 Courant de plus.
 *  Renvoie le cumul à poser (0 : pose annulée). */
export function zeraoraStacks(c: Combat, f: Fighter, status: StatusId, stacks: number): number {
  if (f !== c.player || stacks <= 0) return stacks;
  if (status === 'courant' && c.zer.mega) return stacks + 1;
  if (c.player.character !== 'zeraora' || status !== 'paralysie') return stacks;
  c.events.push({ type: 'player-move', name: 'Absorb-Volt : la Paralysie devient du Courant !' });
  c.addStatus(c.player, 'player', 'courant', 2 * stacks);
  return 0;
}

/** Après une pose de statut : Marques (perte de PV), paliers du Courant (Absorb-Volt, Danse Plasma, Poing Plasma). */
export function zeraoraAfterStatus(c: Combat, f: Fighter, who: Who, status: StatusId, stacks: number, total: number): void {
  // Marques (comme les Marques de la Gardienne) : poser une Marque déclenche les Marques de tous les ennemis
  // Marques posées sur toi (Zeraora champion) : tu perds autant de PV que ta Marque totale
  if (status === 'marque' && who === 'player' && stacks > 0) { c.events.push({ type: 'marque', target: 'player' }); c.loseHp(f, 'player', total, 'marque'); return; }
  if (status === 'marque' && typeof who === 'number' && stacks > 0) {
    c.zer.markPending = true;
    if (c.zer.depth === 0) procMarks(c);
    return;
  }
  if (status !== 'courant' || f !== c.player || stacks <= 0) return;
  c.achPeak('courant', total); // succès Haute Tension
  const prev = total - stacks;
  // Absorb-Volt : 5 Courant rendent 1 PA (une fois par tour)
  if (c.player.character === 'zeraora' && prev < 5 && total >= 5 && c.phase === 'joueur' && c.zer.voltTurn !== c.turn) {
    c.zer.voltTurn = c.turn;
    c.player.energy += 1;
    c.events.push({ type: 'player-move', name: 'Absorb-Volt : +1 PA !' });
    if (c.shinySkin) c.gainSpark(1); // Survoltage Doré
  }
  // Danse Plasma : chaque multiple de 5 atteint frappe tous les ennemis
  const dp = c.player.powers['zer-danse-plasma'];
  if (dp) for (let k = Math.floor(prev / 5) + 1; k <= Math.floor(total / 5); k++) {
    c.events.push({ type: 'player-move', name: 'Danse Plasma !' });
    for (const e of c.aliveEnemies()) c.dealDamage(e, e.uid, dp, 'normal');
    c.checkEnd();
  }
  // 10 Courant : le Poing Plasma se forge, puis s'améliore, puis gagne +1 à ses valeurs
  if (forges(c) && prev < 10 && total >= 10 && c.phase === 'joueur' && c.zer.plasmaTurn !== c.turn) {
    c.zer.plasmaTurn = c.turn;
    forgePlasma(c);
  }
}

/** Le Poing Plasma : un seul exemplaire. Absent → forgé en main ; normal → amélioré ; amélioré → +1 à ses valeurs. */
/** Où se trouve une carte (pour l'animation qui la montre puis la renvoie à sa place). */
function pileOf(c: Combat, k: { uid: number }): 'main' | 'pioche' | 'defausse' {
  return c.hand.some((x) => x.uid === k.uid) ? 'main' : c.drawPile.some((x) => x.uid === k.uid) ? 'pioche' : 'defausse';
}

export function forgePlasma(c: Combat): void {
  forgePlasmaIn(c);
  // Appel du Plasma : le Poing Plasma revient dans la main à chaque forge (s'il y a de la place)
  if (!c.player.powers['zer-appel-plasma']) return;
  const piles = [c.drawPile, c.discardPile, c.exhaustPile];
  for (const pile of piles) {
    const i = pile.findIndex((x) => isPlasma(x.defId));
    if (i < 0) continue;
    if (c.hand.length >= MAX_HAND) return;
    const [k] = pile.splice(i, 1);
    c.hand.push(k);
    c.events.push({ type: 'player-move', name: 'Appel du Plasma : le Poing Plasma revient dans ta main !' });
    return;
  }
}

function forgePlasmaIn(c: Combat): void {
  const all = [...c.hand, ...c.drawPile, ...c.discardPile, ...c.exhaustPile];
  const k = all.find((x) => isPlasma(x.defId));
  if (!k) {
    const card = { uid: c.nextTempUid++, defId: 'plasma:0', upgraded: false };
    if (c.hand.length < MAX_HAND) c.hand.push(card); else c.discardPile.push(card);
    c.zer.forged.push(card.uid);
    c.events.push({ type: 'player-move', name: 'Le Poing Plasma se forge !' });
    c.events.push({ type: 'card-added', def: c.def(card), to: c.hand.includes(card) ? 'main' : 'defausse', label: 'Poing Plasma forgé : il rejoint ton deck !', big: true });
    return;
  }
  if (!k.upgraded) {
    k.upgraded = true;
    c.events.push({ type: 'player-move', name: 'Le Poing Plasma s’améliore !' });
    c.events.push({ type: 'card-added', def: c.def(k), to: pileOf(c, k), label: 'Poing Plasma amélioré (gardé dans ton deck) !', big: true });
    return;
  }
  const n = (parseInt(/plasma:(\d+)$/.exec(k.defId)?.[1] ?? '0', 10) || 0) + 1;
  k.defId = k.defId.replace(/(zer-poing-plasma|plasma:\d+)$/, `plasma:${n}`); // garde ses enchantements
  c.events.push({ type: 'player-move', name: `Poing Plasma : +${n} à toutes ses valeurs !` });
  c.events.push({ type: 'card-added', def: c.def(k), to: pileOf(c, k), label: `Poing Plasma renforcé : +${n} à toutes ses valeurs (gardé dans ton deck) !`, big: true });
}

/** Les cartes Poing Plasma du combat (pour reporter leur état dans le deck de la run). */
export function plasmaCards(c: Combat): { uid: number; defId: string; upgraded: boolean; forged: boolean }[] {
  return [...c.hand, ...c.drawPile, ...c.discardPile, ...c.exhaustPile].filter((k) => isPlasma(k.defId)).map((k) => ({ uid: k.uid, defId: k.defId, upgraded: k.upgraded, forged: c.zer.forged.includes(k.uid) }));
}

/** Met la cible K.O. si elle est sous le seuil. */
function execute(c: Combat, t: EnemyState | undefined, threshold: number): void {
  if (!t || t.hp <= 0 || t.hp > threshold) return;
  c.events.push({ type: 'player-move', name: `Exécution : ${t.name} est mis K.O. !` });
  if (c.gimmickOf(t)) c.achAdd('execBoss'); // succès Coup de grâce (gardien ou dominant)
  c.loseHp(t, t.uid, t.hp, 'carte');
  c.checkEnd();
}

export const ZERAORA_EFFECTS: Partial<EffectHandlers> = {
  zeraora: (c, eff, d, t, p) => {
    const n = eff.n;
    const cur = p.statuses.courant ?? 0;
    switch (eff.id) {
      case 'si-courant':
        if (cur >= n) for (const fx of eff.fx ?? []) c.resolve(fx, d, t && t.hp > 0 ? t : undefined);
        break;
      case 'garde-courant': c.zer.keepTurn = c.turn; break;
      case 'double-courant': if (cur > 0) c.addStatus(p, 'player', 'courant', cur); break;
      case 'decharge':
        if (cur > 0 && t && t.hp > 0) c.resolve({ kind: 'degats', amount: cur * n, noAura: true }, { ...d, target: 'ennemi' }, t);
        if (cur > 0) c.resolve({ kind: 'perd-statut', status: 'courant' }, d, t);
        break;
      case 'decharge-tous':
        if (cur > 0) for (const e of c.aliveEnemies()) c.resolve({ kind: 'degats', amount: cur * n, noAura: true }, { ...d, target: 'ennemi' }, e);
        if (cur > 0) c.resolve({ kind: 'perd-statut', status: 'courant' }, d, t);
        break;
      case 'marque-courant': if (t && t.hp > 0 && Math.floor(cur / n) > 0) c.addStatus(t, t.uid, 'marque', Math.floor(cur / n)); break;
      case 'marque-courant-tous': if (Math.floor(cur / n) > 0) for (const e of c.aliveEnemies()) c.addStatus(e, e.uid, 'marque', Math.floor(cur / n)); break;
      case 'declenche-marques':
        for (const e of c.aliveEnemies()) { const m = e.statuses.marque ?? 0; if (m > 0) c.loseHp(e, e.uid, m * n, 'marque'); }
        c.checkEnd();
        break;
      case 'declenche-cible':
        if (t && t.hp > 0 && (t.statuses.marque ?? 0) > 0) { c.loseHp(t, t.uid, (t.statuses.marque ?? 0) * n, 'marque'); c.checkEnd(); }
        break;
      case 'propage-marque': {
        const m = t?.statuses.marque ?? 0;
        if (t && m > 0) for (const e of c.aliveEnemies()) if (e !== t) c.addStatus(e, e.uid, 'marque', m);
        break;
      }
      case 'mega':
        if (c.zer.mega) break;
        c.zer.mega = true;
        c.achAdd('mega');
        if (p.character === 'zeraora') { p.dex = 10319; p.name = 'Méga-Zeraora'; p.isMega = true; }
        c.events.push({ type: 'player-move', name: `${p.character === 'zeraora' ? 'Zeraora' : p.name} méga-évolue !` });
        c.addStatus(p, 'player', 'attaque', 3);
        c.addStatus(p, 'player', 'defense', 3);
        break;
      case 'execution': execute(c, t, n); break;
      case 'execution-courant': execute(c, t, n + cur); break;
      case 'execution-marque': execute(c, t, (t?.statuses.marque ?? 0) * n); break;
      case 'execution-tous': for (const e of c.aliveEnemies()) execute(c, e, n); break;
    }
  },
};

/** Texte des effets propres à Zeraora. `sub` écrit le texte d'effets imbriqués. */
export function zeraoraFxText(e: Extract<Effect, { kind: 'zeraora' }>, sub: (fx: Effect[]) => string): string {
  const n = e.n;
  switch (e.id) {
    case 'si-courant': return `Avec au moins <b>${n}</b> Courant : ${sub(e.fx ?? [])}`;
    case 'garde-courant': return 'Ton Courant ne retombe pas à la fin de ce tour.';
    case 'double-courant': return 'Double ton Courant.';
    case 'decharge': return `Inflige <b>${n}</b> dégâts par Courant. Ton Courant retombe à 0.`;
    case 'decharge-tous': return `Inflige <b>${n}</b> dégât${n > 1 ? 's' : ''} par Courant à tous les ennemis. Ton Courant retombe à 0.`;
    case 'marque-courant': return n === 1 ? 'Applique autant de Marque que ton Courant.' : `Applique 1 Marque par tranche de ${n} Courant.`;
    case 'marque-courant-tous': return n === 1 ? 'Applique à tous les ennemis autant de Marque que ton Courant.' : `Applique à tous les ennemis 1 Marque par tranche de ${n} Courant.`;
    case 'declenche-marques': return n === 1 ? 'Déclenche les Marques : chaque ennemi marqué perd autant de PV que sa Marque.' : `Chaque ennemi marqué perd ${n} × sa Marque en PV.`;
    case 'declenche-cible': return `La cible perd <b>${n}</b> × sa Marque en PV.`;
    case 'propage-marque': return 'Chaque autre ennemi reçoit autant de Marque que la cible.';
    case 'mega': return 'Zeraora méga-évolue pour le combat : Attaque +3, Défense +3, et chaque gain de Courant donne 1 Courant de plus.';
    case 'execution': return `<b>Exécution</b> : si la cible a ${n} PV ou moins, elle est mise K.O.`;
    case 'execution-courant': return `<b>Exécution</b> : si la cible a ${n} PV ou moins (+1 par Courant), elle est mise K.O.`;
    case 'execution-marque': return `<b>Exécution</b> : si la cible a ${n === 1 ? 'autant de' : `${n} × sa Marque en`} PV ${n === 1 ? 'que sa Marque ' : ''}ou moins, elle est mise K.O.`;
    case 'execution-tous': return `<b>Exécution</b> : les ennemis à ${n} PV ou moins sont mis K.O.`;
    default: return '';
  }
}

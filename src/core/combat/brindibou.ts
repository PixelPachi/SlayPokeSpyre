// Brindibou (→ Efflèche → Archéduc) : la Flèche-Plume et la Visée (façon Fool de Slay the Spire 2),
import { isNemesis } from './nemesis';
// la Vision Nocturne (Observer : regarder le dessus de la pioche et défausser) et les Plumes Spectrales.
// Aucun import d'exécution vers engine.ts (seulement `import type`) : pas de dépendance circulaire.
import type { CardDef, Effect } from '../model';
import type { Combat } from './engine';
import type { EnemyState } from './types';
import type { EffectHandlers } from './effects/types';
import { MAX_HAND } from './constants';

export const PLUME_ID = 'brin-plume-spectrale';
/** Brindibou d'Hisui : la Plume Écarlate (Combat) remplace la Plume Spectrale. */
export const PLUME_ECARLATE = 'bhi-plume-ecarlate';
/** Coups à porter sur une cible Clouée pour récupérer la Flèche. */
export const HITS_TO_RECOVER = 3;

/** État de Brindibou pendant un combat. */
export interface BrinState {
  /** Flèches-Plumes disponibles (pas plantées). */
  arrows: number;
  /** Cartes défaussées par Observer ce tour. */
  observedTurn: number;
  /** Tour du dernier Observer. */
  observeTurn: number;
}
export const newBrinState = (): BrinState => ({ arrows: 1, observedTurn: 0, observeTurn: -1 });

const isBrin = (c: Combat) => c.player.character === 'brindibou';
/** Archéduc : la dernière évolution de Brindibou (ou Archéduc d'Hisui). */
export const isDecidueye = (c: Combat) => isBrin(c) && (c.player.dex === 724 || c.player.dex === 9724);

/** Début du combat : Longue Portée (1 Flèche-Plume et 6 Visée). */
export function brindibouStart(c: Combat): void {
  if (c.has('carquois')) c.brin.arrows += 1;
  // Archer d'Hisui : 3 Visée seulement (il se bat au corps à corps)
  const v = (isBrin(c) ? (c.archer ? 3 : 6) : 0) + (c.has('lentille-visee') ? 6 : 0);
  if (v) c.player.statuses.visee = (c.player.statuses.visee ?? 0) + v;
}

/** Début du tour : Plume Spectrale d'Archéduc, talents, Arc-Feuille. */
export function brindibouTurnStart(c: Combat): void {
  c.brin.observedTurn = 0;
  const pw = c.player.powers;
  if (isDecidueye(c)) addPlumes(c, 1, 'Archéduc');
  if (pw['brin-plumage']) addPlumes(c, pw['brin-plumage'], 'Plumage Spectral');
  if (pw['brin-concentration']) c.addStatus(c.player, 'player', 'visee', pw['brin-concentration']);
  // Arc-Feuille : une Flèche plantée depuis 2 tours revient d'elle-même
  if (c.has('arc-feuille')) for (const e of c.enemies) {
    if ((e.statuses.cloue ?? 0) > 0 && e.flags.cloueTurn !== undefined && c.turn - e.flags.cloueTurn >= 2) c.relicFired('arc-feuille', () => recover(c, e, 1, 'Arc-Feuille'));
  }
}

/** Après la pioche du tour : Vol Plané observe le dessus de la pioche (une fois la main piochée). */
export function brindibouAfterDraw(c: Combat): void {
  const n = c.player.powers['brin-vol-plane'];
  if (n) observe(c, 2 * n);
}

/** Plumes Spectrales : cartes à 0 PA, Éphémères, qui disparaissent une fois jouées. */
export function addPlumes(c: Combat, n: number, why?: string): void {
  let added = 0;
  const id = c.archer ? PLUME_ECARLATE : PLUME_ID; // Brindibou d'Hisui : Plumes Écarlates
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= MAX_HAND) break;
    c.hand.push({ uid: c.nextTempUid++, defId: id, upgraded: !!c.player.powers['brin-plumes-aiguisees'] });
    added++;
  }
  if (added && c.archer) c.events.push({ type: 'player-move', name: `${why ? `${why} : ` : ''}+${added} Plume${added > 1 ? 's' : ''} Écarlate${added > 1 ? 's' : ''}` });
  else if (added) c.events.push({ type: 'player-move', name: `${why ? `${why} : ` : ''}+${added} Plume${added > 1 ? 's' : ''} Spectrale${added > 1 ? 's' : ''}` });
}

/** Un Tir part : la Visée s'ajoute aux dégâts (calculée avant), la Flèche se plante dans la cible. */
export function shotBonus(c: Combat): number {
  return c.brin.arrows > 0 ? c.player.statuses.visee ?? 0 : 0;
}
export function afterShot(c: Combat, t: EnemyState | undefined, hadArrow: boolean): void {
  if (!hadArrow) { c.events.push({ type: 'player-move', name: 'Pas de Flèche-Plume : tir sans Visée' }); return; }
  delete c.player.statuses.visee;
  c.events.push({ type: 'status', target: 'player', status: 'visee', stacks: 0 });
  c.brin.arrows--;
  if (c.player.powers['brin-tisse-ombre']) addPlumes(c, c.player.powers['brin-tisse-ombre'], 'Tisse Ombre');
  if (!t || t.hp <= 0) { c.brin.arrows++; c.events.push({ type: 'player-move', name: 'La Flèche-Plume revient !' }); return; } // cible K.O. : la Flèche se récupère aussitôt
  if (isNemesis(c, t)) { c.brin.arrows++; c.events.push({ type: 'enemy-move', uid: t.uid, name: 'La Flèche-Plume ricoche sur son plumage d’acier !' }); return; } // Némésis : pas de Cloué
  t.statuses.cloue = (t.statuses.cloue ?? 0) + 1;
  t.flags.brinHits = 0;
  t.flags.cloueTurn = c.turn;
  c.events.push({ type: 'status', target: t.uid, status: 'cloue', stacks: 1 });
  c.events.push({ type: 'enemy-move', uid: t.uid, name: 'Clouée par la Flèche-Plume !' });
  // Arc d'Hisui : la Flèche qui se plante fait saigner
  if (c.has('arc-hisui')) c.relicFired('arc-hisui', () => c.addStatus(t, t.uid, 'saignement', 2));
}

/** Récupère des Flèches plantées dans un ennemi. */
export function recover(c: Combat, e: EnemyState, n = 99, why = 'La Flèche-Plume revient'): number {
  const k = Math.min(n, e.statuses.cloue ?? 0);
  if (k <= 0) return 0;
  e.statuses.cloue = (e.statuses.cloue ?? 0) - k;
  if (!e.statuses.cloue) delete e.statuses.cloue;
  e.flags.brinHits = 0;
  c.brin.arrows += k;
  c.events.push({ type: 'player-move', name: `${why}${k > 1 ? ` (×${k})` : ''} !` });
  if (c.shinySkin && isBrin(c)) c.gainSpark(k); // Plumes Dorées
  if (c.player.powers['brin-retour']) c.addStatus(c.player, 'player', 'visee', 3 * c.player.powers['brin-retour'] * k);
  return k;
}

/** Chaque coup sur une cible Clouée : au 3e, la Flèche revient. */
export function brindibouHit(c: Combat, t: EnemyState): void {
  if (!(t.statuses.cloue ?? 0) || t.hp <= 0) return;
  t.flags.brinHits = (t.flags.brinHits ?? 0) + 1;
  if (t.flags.brinHits < HITS_TO_RECOVER) return;
  // Brindibou d'Hisui : arracher la Flèche en 3 coups double le Saignement de la cible
  const bleed = c.archer ? t.statuses.saignement ?? 0 : 0;
  if (bleed > 0) {
    c.addStatus(t, t.uid, 'saignement', bleed);
    c.events.push({ type: 'enemy-move', uid: t.uid, name: 'Flèche arrachée : le Saignement double !' });
    c.achPeak('bhiSaignement', t.statuses.saignement ?? 0);
  }
  recover(c, t, 1);
  if (c.archer && c.player.powers['bhi-instinct']) addPlumes(c, c.player.powers['bhi-instinct'], 'Instinct du Chasseur');
}

/** Un ennemi Cloué est mis K.O. : toutes ses Flèches reviennent. */
export function brindibouKo(c: Combat, t: EnemyState): void {
  if ((t.statuses.cloue ?? 0) > 0) recover(c, t, 99);
}

/** Observer X : regarde les X cartes du dessus de ta pioche et défausse celles que tu veux. */
export function observe(c: Combat, n: number, drawAfter = 0): void {
  if (!c.drawPile.length || c.pendingPick) { if (drawAfter) c.draw(drawAfter); return; }
  const top = c.drawPile.slice(-n).map((k) => k.uid);
  c.brin.observeTurn = c.turn;
  // la pioche promise par la carte n'arrive qu'une fois les cartes défaussées
  c.pendingPick = { from: 'pioche', count: top.length, optional: true, scry: top, title: `Observer ${top.length} : défausse les cartes que tu veux`, ...(drawAfter ? { draw: drawAfter } : {}) };
}

/** Une carte défaussée par Observer : Vision Nocturne, effets « si observée ». */
export function observedDiscard(c: Combat, d: CardDef): void {
  c.brin.observedTurn++;
  c.achPeak('brinObserve', c.brin.observedTurn);
  const pw = c.player.powers;
  if (pw['brin-vision-nocturne']) c.addStatus(c.player, 'player', 'visee', pw['brin-vision-nocturne']);
  if (d.onObserve?.length && c.phase === 'joueur') {
    c.events.push({ type: 'player-move', name: `${d.name} : effet d’Observer !` });
    for (const eff of d.onObserve) if (c.phase === 'joueur') c.resolve(eff, d, c.aliveEnemies()[0]);
  }
}

export const BRINDIBOU_EFFECTS: EffectHandlers = {
  brindibou: (c, eff, d, target, p) => {
    switch (eff.id) {
      case 'plume': case 'plume-ecarlate': addPlumes(c, eff.n); break;
      case 'fleche': c.brin.arrows += eff.n; c.events.push({ type: 'player-move', name: `+${eff.n} Flèche-Plume` }); break;
      case 'arracher': { // Rappel : les Flèches plantées reviennent (toutes, ou celles de la cible)
        const list = d.target === 'ennemi' && target ? [target] : c.enemies;
        let k = 0;
        for (const e of list) k += recover(c, e, 99, 'Rappel');
        if (!k) c.events.push({ type: 'player-move', name: 'Aucune Flèche à rappeler' });
        if (k && eff.fx) for (let i = 0; i < k; i++) for (const f of eff.fx) if (c.phase === 'joueur') c.resolve(f, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]);
        break;
      }
      case 'sans-attaque': c.noAttackTurn = c.turn; c.events.push({ type: 'player-move', name: 'Patience : plus d’attaque ce tour' }); break;
      case 'observer': observe(c, eff.n, (eff.fx ?? []).reduce((t, f) => t + (f.kind === 'pioche' ? f.amount : 0), 0)); break;
      case 'visee-mult': { const v = p.statuses.visee ?? 0; if (v) c.addStatus(p, 'player', 'visee', v * (eff.n - 1)); break; }
      case 'protection-visee': c.gainBlock(p, 'player', Math.floor((p.statuses.visee ?? 0) * eff.n) + (p.statuses.defense ?? 0)); break;
      case 'execution-cloue': // Exécution : une cible Clouée sous le seuil est mise K.O.
        if (target && target.hp > 0 && (target.statuses.cloue ?? 0) > 0 && target.hp <= eff.n + (p.statuses.visee ?? 0)) {
          c.events.push({ type: 'player-move', name: `Exécution : ${target.name} est mis K.O. !` });
          if (c.gimmickOf(target)) c.achAdd('brinExecBoss');
          c.loseHp(target, target.uid, target.hp, 'carte');
        }
        break;
      case 'si-observe': if (c.brin.observeTurn === c.turn) for (const f of eff.fx ?? []) if (c.phase === 'joueur') c.resolve(f, d, target && target.hp > 0 ? target : c.aliveEnemies()[0]); break;
      case 'si-fleche': if (c.brin.arrows > 0) for (const f of eff.fx ?? []) if (c.phase === 'joueur') c.resolve(f, d, target); break;
      case 'saigne-plume': { // Plume Écarlate : Saignement (+ Plumes Barbelées)
        const n = eff.n + (p.powers['bhi-plumes-sang'] ?? 0);
        if (target && target.hp > 0 && n > 0) c.addStatus(target, target.uid, 'saignement', n);
        break;
      }
      case 'saigner': { // Exsanguination : la cible subit son Saignement n fois tout de suite (même sans Flèche, sans le faire baisser)
        const s = target?.statuses.saignement ?? 0;
        if (target && s > 0) for (let i = 0; i < eff.n && target.hp > 0; i++) c.loseHp(target, target.uid, s, 'saignement');
        c.checkEnd();
        break;
      }
      case 'par-observee': { // dégâts + n par carte défaussée par Observer ce tour
        const bonus = eff.n * c.brin.observedTurn;
        if (bonus && target && target.hp > 0) { c.strike(target, bonus, d); c.checkEnd(); }
        break;
      }
    }
  },
};

/** Texte des effets uniques de Brindibou. */
export function brindibouFxText(e: Extract<Effect, { kind: 'brindibou' }>, sub: (fx: Effect[]) => string): string {
  switch (e.id) {
    case 'plume': return `Ajoute ${e.n > 1 ? `${e.n} <b>Plumes Spectrales</b>` : 'une <b>Plume Spectrale</b>'} à ta main.`;
    case 'plume-ecarlate': return `Ajoute ${e.n > 1 ? `${e.n} <b>Plumes Écarlates</b>` : 'une <b>Plume Écarlate</b>'} à ta main.`;
    case 'fleche': return `Gagne ${e.n > 1 ? `${e.n} Flèches-Plumes` : 'une Flèche-Plume'} pour ce combat.`;
    case 'arracher': return `<b>Rappel</b> : ${e.n ? 'les Flèches plantées dans la cible reviennent' : 'toutes tes Flèches plantées reviennent'}.${e.fx ? ` Par Flèche rappelée : ${sub(e.fx)}` : ''}`;
    case 'sans-attaque': return 'Tu ne peux plus jouer d’attaque ce tour.';
    case 'observer': { const k = (e.fx ?? []).reduce((t, f) => t + (f.kind === 'pioche' ? f.amount : 0), 0); return `<b>Observer ${e.n}</b>${k ? `, puis pioche ${k} carte${k > 1 ? 's' : ''}` : ''}.`; }
    case 'visee-mult': return `${e.n === 2 ? 'Double' : `Multiplie par ${e.n}`} ta <b>Visée</b>.`;
    case 'protection-visee': return `Gagne ${e.n === 1 ? 'autant' : e.n === 0.5 ? 'la moitié' : `${e.n} ×`} de ta <b>Visée</b> en Protection.`;
    case 'execution-cloue': return `<b>Exécution</b> : si la cible est <b>Clouée</b> et a ${e.n} PV ou moins (+1 par Visée), elle est mise K.O.`;
    case 'si-observe': return `Si tu as Observé ce tour : ${sub(e.fx ?? [])}`;
    case 'si-fleche': return `Si tu as une Flèche-Plume : ${sub(e.fx ?? [])}`;
    case 'par-observee': return `Inflige ${e.n} dégâts de plus par carte défaussée par Observer ce tour.`;
    case 'saigne-plume': return `Applique ${e.n} <b>Saignement</b>.`;
    case 'saigner': return `La cible subit ${e.n > 1 ? `${e.n} fois ` : ''}son <b>Saignement</b> tout de suite, même sans Flèche plantée (il ne baisse pas).`;
    default: return '';
  }
}

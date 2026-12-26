// Effets uniques des cartes de Champion (débloquées par le Tournoi des Champions).
import { stacksOf } from '../utils';
import type { CardDef, Effect, StatusId } from '../../model';
import type { Combat } from '../engine';
import type { EnemyState } from '../types';
import type { EffectHandlers } from './types';
import { TOURNOI_CARDS } from '../../../data/cards-tournoi';
import { copyDef, copyId, isCopy } from '../../../data/copies';
import { applyForm } from '../evoli';
import { EEVEE_EVOS } from '../../../data/evoli';
import { forgePlasma } from '../zeraora';

const NEG: StatusId[] = ['brulure', 'poison', 'vampigraine', 'ligote', 'paralysie', 'peur', 'confusion', 'gel', 'tourmente'];

/** Une frappe normale (Attaque, types, Protection… comptent) sur une cible. */
function hit(c: Combat, d: CardDef, t: EnemyState | undefined, amount: number, extra: Partial<Extract<Effect, { kind: 'degats' }>> = {}): void {
  if (!t || t.hp <= 0) return;
  c.resolve({ kind: 'degats', amount, ...extra }, { ...d, target: 'ennemi' }, t);
}

/** Ajoute une carte en main pour ce combat, gratuite ce tour. */
function addFree(c: Combat, defId: string, upgraded = false): void {
  const k = { uid: c.nextTempUid++, defId, upgraded };
  c.hand.push(k);
  c.freeUids.add(k.uid);
  c.events.push({ type: 'player-move', name: `${c.def(k).name} rejoint ta main !` });
}

export const CHAMPION_EFFECTS: Partial<EffectHandlers> = {
  champion: (c, eff, d, t) => {
    const n = eff.n;
    const p = c.player;
    switch (eff.id) {
      // Riolu
      case 'direct': hit(c, d, t, t && t.hp > p.hp ? n * 2 : n); break;
      case 'aura-clone': {
        const a = p.aura;
        if (a > 0) { c.resolve({ kind: 'consomme-aura', amount: a }, d, t); c.resolve({ kind: 'clone', amount: Math.round(a * n) }, d, t); }
        break;
      }
      case 'onde': {
        const dmg = n + Math.floor(p.aura / 2);
        for (const e of c.aliveEnemies()) hit(c, d, e, dmg, { noAura: true });
        c.resolve({ kind: 'aura-mult', amount: 2 }, d, t);
        break;
      }
      case 'souffle':
        if (p.hp < p.maxHp / 2) { c.healPlayer(n); p.energy += 2; c.events.push({ type: 'player-move', name: 'Second souffle : +2 PA !' }); } else c.draw(2);
        break;
      // Vipélierre
      case 'racines': c.gainBlock(p, 'player', c.aliveEnemies().reduce((s, e) => s + (e.statuses.vampigraine ?? 0), 0) * n); break;
      case 'spirale': {
        const all = c.aliveEnemies();
        const src = [...all].sort((a, b) => NEG.reduce((s, k) => s + (b.statuses[k] ?? 0), 0) - NEG.reduce((s, k) => s + (a.statuses[k] ?? 0), 0))[0];
        if (!src) break;
        for (const e of all) if (e !== src) for (const k of NEG) if ((src.statuses[k] ?? 0) > 0) c.addStatus(e, e.uid, k, Math.ceil(src.statuses[k]! / n));
        break;
      }
      case 'floraison':
        for (let i = 0; i < n; i++) for (const e of c.aliveEnemies()) {
          const v = e.statuses.vampigraine ?? 0;
          if (v <= 0) continue;
          c.loseHp(e, e.uid, v, 'vampigraine');
          c.healPlayer(Math.ceil(v / 2));
        }
        c.checkEnd();
        break;
      // Kangourex
      case 'coup-double':
        for (let i = 0; i < 2; i++) { hit(c, d, t, n); if (p.familiar && p.familiar.hp > 0) c.resolve({ kind: 'bebe-puissance', amount: 1 }, d, t); }
        break;
      case 'calin': {
        const fam = p.familiar;
        const pb = p.block, fb = fam && fam.hp > 0 ? fam.block : 0;
        c.gainBlock(p, 'player', n + fb);
        if (fam && fam.hp > 0) c.resolve({ kind: 'bebe-protection', amount: n + pb }, d, t);
        break;
      }
      // Caninos
      case 'crocs': hit(c, d, t, n); if (t && stacksOf(t, 'brulure') > 0) c.addStatus(p, 'player', 'elan', stacksOf(t, 'brulure')); break;
      case 'course': c.addStatus(p, 'player', 'elan', n); c.elanKeepTurn = c.turn; break;
      case 'eruption':
        for (const e of c.aliveEnemies()) {
          const b = stacksOf(e, 'brulure'); // le Magma compte comme de la Brûlure
          if (b <= 0) continue;
          hit(c, d, e, b * n, { noAura: true });
          if (e.hp > 0) for (const k of ['brulure', 'magma'] as const) if (e.statuses[k]) e.statuses[k] = Math.ceil(e.statuses[k]! / 2);
        }
        break;
      case 'flamme': {
        const el = p.statuses.elan ?? 0;
        for (const e of c.aliveEnemies()) { hit(c, d, e, n + 2 * el, { noAura: true }); if (e.hp > 0 && el > 0) c.addStatus(e, e.uid, 'brulure', el); }
        if (el > 0) c.addStatus(p, 'player', 'elan', -el);
        break;
      }
      // Mew
      case 'souvenir': {
        const pool = TOURNOI_CARDS.filter((x) => x.character !== 'mew');
        for (let i = 0; i < n; i++) addFree(c, c.rng.pick(pool).id);
        break;
      }
      case 'genome':
        if (t) {
          if ((t.statuses.attaque ?? 0) > 0) c.addStatus(p, 'player', 'attaque', t.statuses.attaque!);
          if ((t.statuses.defense ?? 0) > 0) c.addStatus(p, 'player', 'defense', t.statuses.defense!);
        }
        c.addStatus(p, 'player', 'attaque', n);
        break;
      // Quelorior
      case 'pinceau': {
        const before = t?.hp ?? 0;
        hit(c, d, t, n);
        const dealt = Math.max(0, before - (t?.hp ?? 0));
        if (dealt) { c.moneyGained += dealt; c.events.push({ type: 'player-move', name: `Pinceau Doré : +${dealt} ₽ !` }); }
        break;
      }
      case 'croquis': {
        if (!t) break;
        const real = [t.intent, ...(t.extraIntents ?? [])].find((m) => m?.mirrorOf);
        const id = real ? real.mirrorOf! : copyId(t.defId, t.intent.id);
        if (real || copyDef(id, false)) addFree(c, id, n > 1);
        break;
      }
      case 'palette': {
        const st: StatusId[] = ['brulure', 'poison', 'gel', 'paralysie', 'confusion', 'peur'];
        for (let i = 0; i < 4; i++) {
          const alive = c.aliveEnemies();
          if (!alive.length) break;
          const e = c.rng.pick(alive);
          hit(c, d, e, n);
          if (e.hp > 0) c.addStatus(e, e.uid, c.rng.pick(st), 1);
        }
        break;
      }
      case 'chef': {
        const all = [...c.hand, ...c.drawPile, ...c.discardPile, ...c.exhaustPile];
        hit(c, d, t, n * Math.max(1, all.filter((k) => isCopy(k.defId)).length));
        break;
      }
      // Posipi & Négapi
      case 'etincelle': {
        const missing = c.duo ? Math.max(0, c.duo.maxes.negapi - c.duo.hp.negapi) : 0;
        hit(c, d, t, n + Math.floor(missing / 2));
        break;
      }
      case 'tonnerre': {
        const tot = c.duo ? c.duo.hp.posipi + c.duo.hp.negapi : p.hp;
        hit(c, d, t, Math.floor(tot / n));
        break;
      }
      // Évoli
      // Zeraora
      case 'poing-arene': hit(c, d, t, n); if ((p.statuses.courant ?? 0) >= 5) hit(c, d, t, n); break;
      case 'marque-vainqueur': if (t && t.hp > 0) c.addStatus(t, t.uid, 'marque', Math.max(n, c.cardsThisTurn)); break;
      case 'marque-vainqueur-x2': if (t && t.hp > 0) c.addStatus(t, t.uid, 'marque', Math.max(n, 2 * c.cardsThisTurn)); break; // Marque du Vainqueur+ : 2 par carte jouée
      case 'eclair-olympique': {
        const times = Math.max(1, Math.floor((p.statuses.courant ?? 0) / 3));
        for (let k = 0; k < times; k++) for (const e of c.aliveEnemies()) hit(c, d, e, n);
        break;
      }
      case 'plasma-couronne': forgePlasma(c); break;
      case 'eveil': {
        const forms = c.rng.shuffle([...EEVEE_EVOS]).slice(0, n);
        for (const f of forms) applyForm(c, f.id, t);
        c.adaptableCount += forms.length;
        c.events.push({ type: 'player-move', name: `Éveil : ${forms.map((f) => f.name).join(' et ')} !` });
        break;
      }
    }
  },
};

/** Texte des effets de Champion (cartes). */
export function championFxText(id: string, n: number): string {
  switch (id) {
    case 'direct': return `Inflige <b>${n}</b> dégâts, <b>doublés</b> si la cible a plus de PV que toi.`;
    case 'aura-clone': return `Consomme ton Aura : gagne ${n === 1 ? 'autant' : `${n} fois autant`} de <b>Clonage</b> (Protection qui ne disparaît pas).`;
    case 'onde': return `Inflige <b>${n}</b> + la moitié de ton Aura en dégâts à tous les ennemis, puis <b>double</b> ton Aura.`;
    case 'souffle': return `Sous la moitié de tes PV : récupère <b>${n}</b> PV et gagne 2 PA. Sinon, pioche 2 cartes.`;
    case 'racines': return `Gagne <b>${n}</b> Protection par Vampigraine sur tous les ennemis.`;
    case 'spirale': return `L’ennemi le plus affaibli répand ${n === 1 ? 'tous' : 'la moitié de'} ses statuts négatifs sur les autres ennemis.`;
    case 'floraison': return `La Vampigraine de chaque ennemi agit tout de suite${n > 1 ? ` <b>${n}</b> fois` : ''}.`;
    case 'coup-double': return `Frappe 2 fois : <b>${n}</b> dégâts. Chaque coup donne 1 Puissance au Bébé.`;
    case 'calin': return `Toi et le Bébé gagnez <b>${n}</b> Protection, plus la Protection de l’autre.`;
    case 'crocs': return `Inflige <b>${n}</b> dégâts. Gagne autant d’Élan que la Brûlure de la cible.`;
    case 'course': return `Gagne <b>${n}</b> Élan. Ton Élan n’est pas divisé par deux à la fin de ce tour.`;
    case 'eruption': return `Chaque ennemi Brûlé subit <b>${n}</b> dégâts par Brûlure et en garde la moitié.`;
    case 'flamme': return `Consomme ton Élan : inflige <b>${n}</b> + 2 par Élan à tous les ennemis et leur applique autant de Brûlure.`;
    case 'souvenir': return `Ajoute ${n > 1 ? `<b>${n}</b> cartes` : '1 carte'} de Champion d’un autre Pokémon dans ta main, gratuite${n > 1 ? 's' : ''} ce tour.`;
    case 'genome': return `Copie les bonus d’Attaque et de Défense de la cible, et gagne <b>${n}</b> Attaque.`;
    case 'pinceau': return `Inflige <b>${n}</b> dégâts. Gagne 1 ₽ par dégât infligé.`;
    case 'croquis': return `Ajoute dans ta main une copie de la capacité que la cible prépare, gratuite ce tour${n > 1 ? ' (améliorée)' : ''}.`;
    case 'palette': return `4 coups de <b>${n}</b> dégâts sur des ennemis au hasard ; chaque coup applique un statut au hasard.`;
    case 'chef': return `Inflige <b>${n}</b> dégâts par toile (carte copiée) dans ton deck.`;
    case 'etincelle': return `Inflige <b>${n}</b> dégâts, +1 par tranche de 2 PV qui manquent à Négapi.`;
    case 'tonnerre': return `Inflige 1 dégât par tranche de <b>${n}</b> PV de Posipi et Négapi réunis.`;
    case 'poing-arene': return `Inflige <b>${n}</b> dégâts, une deuxième fois si tu as au moins 5 Courant.`;
    case 'marque-vainqueur': return `Applique autant de Marques que de cartes déjà jouées ce tour (au moins <b>${n}</b>).`;
    case 'marque-vainqueur-x2': return `Applique 2 Marques par carte déjà jouée ce tour (au moins <b>${n}</b>).`;
    case 'eclair-olympique': return `Inflige <b>${n}</b> dégâts à tous les ennemis, une fois par tranche de 3 Courant (au moins une fois).`;
    case 'plasma-couronne': return 'Forge le Poing Plasma tout de suite (ou l’améliore, ou le renforce de +1).';
    case 'eveil': return `Déclenche l’effet Adaptable de <b>${n}</b> évolutions au hasard.`;
    default: return '';
  }
}

// Cartes neutres « uniques » : Moi d'Abord, Explosion, Ball'Météo, Renversement, Partage Force,
// Anti-Soin, Mémento, Rayon Simple. Aucun import d'exécution vers engine.ts (pas de dépendance circulaire).
import type { CardDef, Effect } from '../model';
import type { PokeType } from '../types';
import type { WeatherId } from '../weather';
import type { Combat } from './engine';
import type { EffectHandlers } from './effects/types';
import { coopOf } from './coop-api';
import { togepiPool } from './nuit';
import { cardDef } from '../../data/cards';

/** Ball'Météo : type et effet selon la météo active. */
const BALL_METEO: Partial<Record<WeatherId, { type: PokeType; mult?: number; fx?: Effect[] }>> = {
  pluie: { type: 'eau', mult: 2 }, deluge: { type: 'eau', mult: 2 },
  zenith: { type: 'feu', fx: [{ kind: 'statut', status: 'brulure', stacks: 2, on: 'cible' }] },
  'soleil-intense': { type: 'feu', fx: [{ kind: 'statut', status: 'brulure', stacks: 2, on: 'cible' }] },
  grele: { type: 'glace', fx: [{ kind: 'statut', status: 'gel', stacks: 1, on: 'cible' }] },
  neige: { type: 'glace', fx: [{ kind: 'statut', status: 'gel', stacks: 1, on: 'cible' }] },
  'tempete-sable': { type: 'roche', fx: [{ kind: 'protection', amount: 6 }] },
  brouillard: { type: 'spectre', fx: [{ kind: 'statut', status: 'confusion', stacks: 1, on: 'cible' }] },
  turbulence: { type: 'vol', fx: [{ kind: 'pioche', amount: 1 }] },
};

export const NEUTRES_PLUS_EFFECTS: EffectHandlers = {
  neutre: (c, eff, d, target, p) => {
    const t = target && target.hp > 0 ? target : c.aliveEnemies()[0];
    switch (eff.id) {
      case 'moi-d-abord': { // l'attaque que la cible prépare, jouée par toi
        if (!t) break;
        const m = [t.intent, ...(t.extraIntents ?? [])].find((x) => (x?.damage ?? 0) > 0);
        if (!m) { c.events.push({ type: 'player-move', name: 'Moi d’Abord : la cible n’attaque pas !' }); break; }
        c.events.push({ type: 'player-move', name: `Moi d’Abord : ${m.name} !` });
        const dd: CardDef = { ...d, pokeType: m.pokeType ?? 'normal' };
        c.resolve({ kind: 'degats', amount: Math.round(m.damage! * eff.n / 100), hits: m.hits ?? 1 }, dd, t);
        if (m.playerStatus && t.hp > 0) c.addStatus(t, t.uid, m.playerStatus.status, m.playerStatus.stacks);
        break;
      }
      case 'explosion': { // perd la moitié de ses PV actuels
        const loss = Math.floor(p.hp / 2);
        if (loss > 0) c.loseHp(p, 'player', loss, 'carte');
        break;
      }
      case 'ball-meteo': {
        const w = c.weatherActive();
        const b = w ? BALL_METEO[w] : undefined;
        if (!t) break;
        c.resolve({ kind: 'degats', amount: eff.n * (b?.mult ?? 1) }, { ...d, pokeType: b?.type ?? 'normal' }, t);
        for (const f of b?.fx ?? []) if (c.phase === 'joueur') c.resolve(f, d, t.hp > 0 ? t : c.aliveEnemies()[0]);
        break;
      }
      case 'renversement': {
        if (!t) break;
        for (const s of ['attaque', 'defense'] as const) if (t.statuses[s]) t.statuses[s] = -t.statuses[s]!;
        if (eff.n) t.block = 0;
        c.events.push({ type: 'enemy-move', uid: t.uid, name: 'Renversement : ses boosts s’inversent !' });
        break;
      }
      case 'partage-force': {
        if (!t) break;
        for (const s of eff.n ? (['attaque', 'defense'] as const) : (['attaque'] as const)) {
          const avg = Math.round(((p.statuses[s] ?? 0) + (t.statuses[s] ?? 0)) / 2);
          p.statuses[s] = avg; t.statuses[s] = avg;
          if (!avg) { delete p.statuses[s]; delete t.statuses[s]; }
        }
        c.events.push({ type: 'player-move', name: 'Partage Force !' });
        break;
      }
      case 'memento': { // choisis une carte de ta main à épuiser
        if (!t || !c.hand.length) break;
        c.pendingPick = { from: 'main', count: 1, title: 'Mémento : épuise une carte (la cible perd de l’Attaque selon son coût)', memento: { uid: t.uid, per: eff.n } };
        break;
      }
      // ——— Multijoueur : cartes de coopération ———
      case 'coop-coup-de-main': { // ton allié gagne de l'Attaque
        if (!coopOf(c)?.withAlly(() => c.addStatus(c.player, 'player', 'attaque', eff.n))) c.events.push({ type: 'player-move', name: 'Coup d’Main : pas d’allié…' });
        else c.events.push({ type: 'player-move', name: `Coup d’Main : ton allié gagne ${eff.n} Attaque !` });
        break;
      }
      case 'coop-garde-large': { // toi et ton allié gagnez de la Protection
        c.gainBlock(p, 'player', eff.n);
        const n = coopOf(c)?.withAllies(() => c.gainBlock(c.player, 'player', eff.n)) ?? 0;
        if (n) c.achAdd('coop-bouclier', eff.n * n);
        break;
      }
      case 'coop-voeu': { // ton allié récupère des PV (toi, s'il n'y a pas d'allié)
        if (!coopOf(c)?.withAlly(() => c.healPlayer(eff.n))) c.healPlayer(Math.ceil(eff.n / 2));
        break;
      }
      case 'coop-apres-vous': { // ton allié pioche
        if (!coopOf(c)?.withAlly(() => c.draw(eff.n))) c.draw(1);
        break;
      }
      case 'coop-assistance': { // joue des cartes au hasard du deck de ton allié
        const ok = new Set(togepiPool().map((x) => x.id));
        const mine = (coopOf(c)?.allyCards() ?? []).filter((k) => ok.has(k.defId));
        for (let i = 0; i < eff.n; i++) {
          if (c.phase !== 'joueur' || !c.aliveEnemies().length) break;
          const k = mine.length ? c.rng.pick(mine) : undefined;
          const pick = k ? cardDef(k.defId, k.upgraded) : c.rng.pick(togepiPool());
          c.events.push({ type: 'show-card', def: pick, label: 'Assistance' });
          const tt = c.rng.pick(c.aliveEnemies());
          for (const f of pick.effects) { if (c.phase !== 'joueur') break; c.resolve(f, pick, tt && tt.hp > 0 ? tt : c.aliveEnemies()[0]); }
          c.checkEnd();
        }
        break;
      }
      case 'coop-combinee': { // dégâts doublés si l'allié a attaqué à son dernier tour
        if (!t) break;
        const twice = (coopOf(c)?.allyLastAttacks() ?? 0) > 0;
        if (twice) c.events.push({ type: 'player-move', name: 'Attaque Combinée !' });
        c.resolve({ kind: 'degats', amount: eff.n * (twice ? 2 : 1) }, d, t);
        break;
      }
      case 'coop-releve': { // relève l'allié K.O., sinon le soigne
        const api = coopOf(c);
        if (api?.allyKo()) { api.reviveAlly(eff.n); c.events.push({ type: 'player-move', name: 'Ton allié se relève !' }); }
        else if (!api?.withAlly(() => c.healPlayer(Math.round(eff.n / 4)))) c.healPlayer(Math.round(eff.n / 8));
        break;
      }
      case 'rayon-simple': {
        if (!t) break;
        c.addStatus(t, t.uid, 'simple', c.boss ? 2 : 99);
        c.events.push({ type: 'enemy-move', uid: t.uid, name: 'Rayon Simple : talent annulé !' });
        break;
      }
    }
  },
};

/** Mémento : la carte choisie est épuisée, la cible perd de l'Attaque selon son coût. */
export function mementoPicked(c: Combat, d: CardDef, m: { uid: number; per: number }): void {
  const t = c.enemies.find((e) => e.uid === m.uid && e.hp > 0);
  if (!t) return;
  const loss = m.per * Math.max(1, d.cost);
  c.addStatus(t, t.uid, 'attaque', -loss);
}

export function neutresPlusText(e: Extract<Effect, { kind: 'neutre' }>): string {
  switch (e.id) {
    case 'moi-d-abord': return `Utilise l’attaque que la cible s’apprête à faire, avec ${e.n - 100 >= 0 ? '+' : ''}${e.n - 100} % de dégâts (et ses effets).`;
    case 'explosion': return 'Tu perds la moitié de tes PV actuels.';
    case 'ball-meteo': return `Inflige ${e.n} dégâts. Change de type et gagne un bonus selon la météo.`;
    case 'renversement': return `Inverse l’Attaque et la Défense de la cible.${e.n ? ' Retire sa Protection.' : ''}`;
    case 'partage-force': return e.n ? 'Ton Attaque et ta Défense deviennent la moyenne des tiennes et de celles de la cible (pour elle aussi).' : 'Ton Attaque et celle de la cible deviennent la moyenne des deux.';
    case 'memento': return `Épuise une carte de ta main : la cible perd ${e.n} Attaque par PA de cette carte (au moins ${e.n}).`;
    case 'coop-coup-de-main': return `Ton allié gagne ${e.n} Attaque.`;
    case 'coop-garde-large': return `Toi et tes alliés gagnez ${e.n} Protection.`;
    case 'coop-voeu': return `Ton allié récupère ${e.n} PV (toi, ${Math.ceil(e.n / 2)} PV si tu es seul).`;
    case 'coop-apres-vous': return `Ton allié pioche ${e.n} cartes (toi, 1 carte si tu es seul).`;
    case 'coop-assistance': return `Joue ${e.n} cartes au hasard du deck de ton allié, gratuitement.`;
    case 'coop-combinee': return `Inflige ${e.n} dégâts, le double si ton allié a joué une attaque à son dernier tour.`;
    case 'coop-releve': return `Si ton allié est K.O., il se relève avec ${e.n} % de ses PV. Sinon, il récupère ${Math.round(e.n / 4)} PV.`;
    case 'rayon-simple': return 'Annule le talent d’un dominant pour tout le combat, ou celui d’un gardien pendant 2 tours.';
  }
  return '';
}

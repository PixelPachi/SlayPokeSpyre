// Cartes neutres « uniques » : Moi d'Abord, Explosion, Ball'Météo, Renversement, Partage Force,
// Anti-Soin, Mémento, Rayon Simple. Aucun import d'exécution vers engine.ts (pas de dépendance circulaire).
import type { CardDef, Effect } from '../model';
import type { PokeType } from '../types';
import type { WeatherId } from '../weather';
import type { Combat } from './engine';
import type { EffectHandlers } from './effects/types';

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
    case 'ball-meteo': return `Inflige ${e.n} dégâts. Change de type selon la météo, avec un bonus : Pluie ×2, Soleil 2 Brûlure, Grêle ou Neige 1 Gel, Sable 6 Protection…`;
    case 'renversement': return `Inverse l’Attaque et la Défense de la cible.${e.n ? ' Retire sa Protection.' : ''}`;
    case 'partage-force': return e.n ? 'Ton Attaque et ta Défense deviennent la moyenne des tiennes et de celles de la cible (pour elle aussi).' : 'Ton Attaque et celle de la cible deviennent la moyenne des deux.';
    case 'memento': return `Épuise une carte de ta main : la cible perd ${e.n} Attaque par PA de cette carte (au moins ${e.n}).`;
    case 'rayon-simple': return 'Annule le talent d’un dominant pour tout le combat, ou celui d’un gardien pendant 2 tours.';
  }
  return '';
}

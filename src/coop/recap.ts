// Multijoueur : le récap de fin de run à deux (qui a fait quoi, la carte MVP de chacun, et un titre pour rire).
import type { Run } from '../core/run';
import { CHARACTERS } from '../data/characters';
import { skinSprite } from '../data/skins';
import { asset, esc } from '../ui/util';

export interface CoopRecap {
  name: string;
  sprite: string;
  dealt: number; taken: number; blocked: number; healed: number;
  maxHit: number; maxHitCard: string;
  mvp: { name: string; dmg: number; n: number } | null;
  fights: number; cards: number;
  /** Pour ton allié : relevés, Protection donnée, cadeaux, cartes de coopération ; et tes K.O. */
  releve: number; bouclier: number; cadeaux: number; coop: number; ko: number;
}

/** Ce que ce joueur a fait pendant la run. */
export function buildRecap(run: Run): CoopRecap {
  const f = run.fightStats;
  const cs = run.coopStats ?? {};
  const cards = Object.entries(f.cards);
  const top = [...cards].filter(([, v]) => v.dmg > 0).sort((a, b) => b[1].dmg - a[1].dmg)[0];
  const dex = run.form?.dex ?? CHARACTERS[run.character].dex[0];
  return {
    name: run.form?.name ?? CHARACTERS[run.character].name,
    sprite: skinSprite(dex, run.skin),
    dealt: f.dealt, taken: f.taken, blocked: f.blocked, healed: f.healed, maxHit: f.maxHit, maxHitCard: f.maxHitCard,
    mvp: top ? { name: top[0], dmg: top[1].dmg, n: top[1].n } : null,
    fights: f.fights, cards: cards.reduce((n, [, v]) => n + v.n, 0),
    releve: cs['coop-releve'] ?? 0, bouclier: cs['coop-bouclier'] ?? 0, cadeaux: cs['coop-cadeaux'] ?? 0, coop: cs['coop-cartes'] ?? 0, ko: cs['coop-ko'] ?? 0,
  };
}

/** Lignes comparées (la meilleure valeur gagne une étoile ; pour les K.O. et les dégâts subis, c'est la plus petite). */
const ROWS: { k: keyof CoopRecap; label: string; low?: boolean }[] = [
  { k: 'dealt', label: 'Dégâts infligés' },
  { k: 'maxHit', label: 'Plus gros coup' },
  { k: 'blocked', label: 'Absorbés par la Protection' },
  { k: 'healed', label: 'PV récupérés' },
  { k: 'taken', label: 'Dégâts subis', low: true },
  { k: 'bouclier', label: 'Protection donnée à l’allié' },
  { k: 'releve', label: 'Allié relevé' },
  { k: 'coop', label: 'Cartes de coopération jouées' },
  { k: 'cadeaux', label: 'Cadeaux faits' },
  { k: 'ko', label: 'Fois K.O.', low: true },
];

/** Note globale (pour l'MVP) : les dégâts comptent, mais aider son allié aussi. */
function score(r: CoopRecap): number {
  return r.dealt + r.blocked * 0.6 + r.healed * 0.5 + r.bouclier * 1.5 + r.releve * 60 + r.cadeaux * 15 + r.coop * 10 - r.ko * 40;
}

/** Un titre pour chacun, d'après ce qu'il a fait de mieux que l'autre. */
function title(me: CoopRecap, other: CoopRecap): string {
  const rel = (a: number, b: number) => (a + 1) / (b + 1);
  const cands: [number, string][] = [
    [rel(me.dealt, other.dealt), 'Le Bulldozer'],
    [rel(me.blocked, other.blocked), 'Le Roc'],
    [rel(me.bouclier + me.releve * 30, other.bouclier + other.releve * 30) * 1.1, 'L’Ange Gardien'],
    [rel(me.healed, other.healed) * 0.9, 'L’Increvable'],
    [rel(me.cadeaux, other.cadeaux) * 0.8, 'Le Cœur Généreux'],
    [rel(me.maxHit, other.maxHit) * 0.95, 'Le Coup de Massue'],
    [rel(me.coop, other.coop) * 0.8, 'L’Esprit d’Équipe'],
  ];
  cands.sort((a, b) => b[0] - a[0]);
  return cands[0][0] > 1.05 ? cands[0][1] : 'Le Fidèle Compagnon';
}

/** Le grand récap, par-dessus l'écran de fin. */
export function showRecap(root: HTMLElement, me: CoopRecap, other: CoopRecap, victory: boolean): void {
  root.querySelector('.coop-recap')?.remove();
  const mvp = score(me) >= score(other) ? 0 : 1;
  const pair = [me, other];
  const star = (row: typeof ROWS[number], i: number) => {
    const a = Number(pair[i][row.k]), b = Number(pair[1 - i][row.k]);
    return a !== b && (row.low ? a < b : a > b) ? ' best' : '';
  };
  const box = document.createElement('div');
  box.className = 'coop-recap';
  box.innerHTML = `<div class="coop-recap-card">
      <h2>${victory ? 'Victoire à deux !' : 'Fin de l’aventure à deux'}</h2>
      <div class="cr-heads">${pair.map((r, i) => `
        <div class="cr-head ${i === mvp ? 'mvp' : ''}">
          ${i === mvp ? '<span class="cr-mvp">⭐ MVP</span>' : ''}
          <img src="${asset(r.sprite)}" alt="">
          <b>${esc(r.name)}</b><small>${i === 0 ? 'Toi' : 'Ton allié'}</small>
          <em>${esc(title(r, pair[1 - i]))}</em>
        </div>`).join('<div class="cr-vs">🤝</div>')}</div>
      <div class="cr-rows">${ROWS.map((row) => `
        <div class="cr-row"><b class="${star(row, 0)}">${Number(me[row.k])}</b><span>${row.label}</span><b class="${star(row, 1)}">${Number(other[row.k])}</b></div>`).join('')}
      </div>
      <div class="cr-mvps">${pair.map((r) => `<div><small>Carte MVP</small>${r.mvp ? `<b>${esc(r.mvp.name)}</b><span>${r.mvp.dmg} dégâts · ×${r.mvp.n}</span>` : '<b>—</b>'}</div>`).join('')}</div>
      <button class="btn primary cr-ok">Super !</button>
    </div>`;
  // Sous l'annonce d'un skin débloqué (elle reste au-dessus)
  const skin = root.querySelector('.skin-unlock');
  if (skin) root.insertBefore(box, skin); else root.appendChild(box);
  box.querySelector('.cr-ok')!.addEventListener('click', () => box.remove());
  box.addEventListener('click', (e) => { if (e.target === box) box.remove(); });
}

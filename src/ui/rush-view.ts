// Modes de jeu (Ascension, Boss Rush) et écrans propres au Boss Rush : la grande carte des Colonnes Lances
// et le choix des 5 cartes ajoutées au deck de départ.
import type { Run } from '../core/run';
import { RUSH_STEPS } from '../core/run';
import { ENEMY_DEFS } from '../data/enemies';
import { allCards, cardDef } from '../data/cards';
import { wildCopies } from '../data/signatures';
import { nodeIcon } from './map-view';
import { renderCard } from './card';
import { topbar } from './run-ui';
import { bindDeck } from './node-views';
import { asset, esc } from './util';
import { sfx } from '../audio/audio';

export type GameMode = 'ascension' | 'rush' | 'tournoi' | 'nuit' | 'perso' | 'jour';

/** Écran « Nouvelle partie » : choisir le mode de jeu avant le Pokémon. */
/** Modes verrouillés : texte de la condition à remplir. */
export type ModeLocks = Partial<Record<GameMode, string>>;
export function renderModeSelect(root: HTMLElement, onPick: (m: GameMode) => void, onBack: () => void, locks: ModeLocks = {}): void {
  const modes = [
    { id: 'ascension', name: 'Ascension', text: 'Grimpe la Tour du Temps : trois actes, des cartes à explorer, et Dialga Primal au sommet.', img: 'ui/modes/ascension.webp' },
    { id: 'rush', name: 'Boss Rush', text: 'Une seule grande carte : 9 Pokémon dominants, 3 gardiens, et Palkia au bout des Colonnes Lances. Rapporte moins d’EXP.', img: 'ui/modes/boss-rush.webp' },
  ];
  // Troisième colonne : trois emplacements pour les prochains modes de jeu
  const soon = [
    { id: 'tournoi', name: 'Tournoi des Champions', text: '7 duels contre les autres Pokémon jouables, qui jouent leurs propres cartes.', img: 'ui/modes/tournoi.webp' },
    { id: 'nuit', name: 'La Nuit Noire', text: 'Galar : une grande carte, Zacian ou Zamazenta à l’embranchement (il combat ensuite avec toi), dominants Gigamax et Éthernatos au bout. Dynamax pour le combat final.', img: 'ui/modes/nuit-noire.webp' },
    { id: 'perso', name: 'Partie personnalisée · Run du jour', text: 'Règle ta propre partie (sans EXP), ou tente la Run du jour : la même pour tout le monde.', img: 'ui/modes/perso.webp' },
  ];
  root.innerHTML = `
    <div class="mode-screen">
      <img class="mode-bg" src="${asset('title/ecran-titre.jpg')}" alt="">
      <div class="mode-shade"></div>
      <button class="btn back-title">← Écran titre</button>
      <h1 class="mode-title">Choisis ton mode de jeu</h1>
      <div class="mode-row">
        ${modes.map((m) => { const lk = locks[m.id as GameMode]; return `<button class="mode-card ${lk ? 'soon mode-locked' : ''}" data-mode="${m.id}" ${lk ? 'disabled' : ''}>
          <div class="mode-img"><img src="${asset(m.img)}" alt="" onerror="this.style.display='none'">${lk ? '<span class="mode-lock">🔒</span>' : ''}</div>
          <b>${esc(m.name)}</b><span>${esc(lk ? `Verrouillé : ${lk}` : m.text)}</span>
        </button>`; }).join('')}
        <div class="mode-stack">
          ${soon.map((m) => { const lk = m.id ? locks[m.id as GameMode] : undefined; return `<button class="mode-card mini ${m.id && !lk ? '' : 'soon'} ${lk ? 'mode-locked' : ''}" ${m.id && !lk ? `data-mode="${m.id}"` : 'disabled'}>
            <div class="mode-img"><img src="${asset(m.img)}" alt="" onerror="this.src='${asset('ui/modes/en-construction.webp')}'">${lk ? '<span class="mode-lock">🔒</span>' : ''}</div>
            <div class="mode-mini-txt"><b>${esc(m.name)}</b><span>${esc(lk ? `Verrouillé : ${lk}` : m.text)}</span></div>
          </button>`; }).join('')}
        </div>
      </div>
    </div>`;
  root.querySelector('.back-title')!.addEventListener('click', onBack);
  root.querySelectorAll<HTMLElement>('.mode-card:not(.soon)').forEach((b) => b.addEventListener('click', () => { sfx('clic'); onPick(b.dataset.mode as GameMode); }));
}

const STEP_INFO: Record<string, { label: string; text: string }> = {
  elite: { label: 'Pokémon dominant', text: 'Baie, 80 ₽ et une capacité au choix' },
  boss: { label: 'Gardien', text: 'Objet de gardien, ₽ et une capacité rare' },
  boutique: { label: 'Marché Kecleon', text: 'Cartes, objets et améliorations (pas de baies)' },
  centre: { label: 'Centre Pokémon', text: 'Repos (40 % des PV max) ou entraînement' },
  evenement: { label: 'Événement', text: 'Qui sait ce qui t’attend ?' },
  final: { label: 'Palkia', text: 'Le maître de l’espace' },
};

const dexOf = (id: string) => { const e = ENEMY_DEFS[id]; return e?.sprite ?? String(e?.dex ?? 0); };

/** La grande carte du Boss Rush : trois sections puis Palkia, une étape après l'autre. */
export function renderRushMap(root: HTMLElement, run: Run, onNext: () => void): void {
  const rows = [1, 2, 3].map((act) => RUSH_STEPS.map((s, i) => ({ ...s, i })).filter((s) => s.act === act));
  const node = (s: { type: string; act: number; i: number }) => {
    const state = s.i < run.rushStep ? 'done' : s.i === run.rushStep ? 'next' : 'later';
    const info = STEP_INFO[s.type];
    // Les dominants restent une surprise : on ne montre que l'icône des dominants
    const enemy = s.type === 'boss' ? run.rushBosses[s.act - 1]?.split('+')[0] : s.type === 'final' ? 'palkia-rush' : null;
    const icon = enemy ? `<img src="${asset(`sprites/pokemon/front/${dexOf(enemy)}.png`)}" alt="">` : nodeIcon(s.type as 'elite' | 'boutique' | 'centre' | 'evenement');
    const name = enemy ? ENEMY_DEFS[enemy]?.name ?? info.label : info.label;
    const gift = s.type === 'elite' && run.rushRelicAt.includes(s.i) ? '<i class="rush-gift" data-tip="Ce combat donne aussi un objet tenu">🎁</i>' : '';
    return `<button class="rush-node ${state} rush-${s.type}" ${state === 'next' ? '' : 'disabled'} data-tip="${esc(`${info.label} — ${info.text}`)}">
      <div class="rush-icon">${icon}${gift}</div><small>${state === 'done' ? 'Terminé' : esc(name)}</small>
    </button>`;
  };
  root.innerHTML = `
    <div class="rush-map" style="--rush-bg:url('${new URL(asset('illustrations/cartes/colonnes-lances.webp'), location.href).href}')">
      ${topbar(run, 'Boss Rush · Colonnes Lances')}
      <div class="weather weather-cristaux"></div>
      <h1 class="rush-title">Boss Rush — Colonnes Lances</h1>
      <div class="rush-rows">
        ${rows.map((r, k) => `<div class="rush-row ${run.act === k + 1 ? 'current' : ''}"><div class="rush-row-label">${k === 2 ? 'Section 3 · Final' : `Section ${k + 1}`}</div><div class="rush-path">${r.map(node).join('<span class="rush-link"></span>')}</div></div>`).join('')}
      </div>
    </div>`;
  root.querySelector('.rush-node.next')?.addEventListener('click', onNext);
  bindDeck(root, run);
}

/** Avant le premier combat : « Début du Boss Rush » sur le décor des Colonnes Lances, sans l'interface. */
export function renderRushIntro(root: HTMLElement, done: () => void): void {
  root.innerHTML = `<div class="rush-intro" style="--rush-bg:url('${new URL(asset('illustrations/cartes/colonnes-lances.webp'), location.href).href}')"><div class="rush-intro-text">Début du Boss Rush</div></div>`;
  let left = false;
  const go = () => { if (left) return; left = true; root.querySelector('.rush-intro')?.classList.add('out'); setTimeout(done, 700); };
  root.querySelector('.rush-intro')!.addEventListener('click', go);
  setTimeout(go, 3200);
}

/** Début du Boss Rush : 15 cartes de ton Pokémon, tu en ajoutes jusqu'à 5 à ton deck de départ. */
export function renderRushDraft(root: HTMLElement, run: Run, done: () => void): void {
  const pool: string[] = [];
  // Quelorior : 15 capacités de Pokémon adverses copiées (sans capacité signature)
  if (run.noCardGain) pool.push(...wildCopies(run, 15, (id) => cardDef(id).name));
  // Skin avec ses propres cartes : au moins 5 d'entre elles dans la sélection
  const skinCards = run.skin ? allCards().filter((d) => d.skin === run.skin && !d.special && !d.eeveeForm && d.rarity !== 'depart' && d.category !== 'statut' && (d.character === run.character || d.character === 'normal')).map((d) => d.id) : [];
  while (!run.noCardGain && pool.length < Math.min(5, skinCards.length)) { const id = run.rng.pick(skinCards); if (!pool.includes(id)) pool.push(id); }
  // Les doublons de capacité (normale + chromatique) restent possibles : en prendre plusieurs peut être un avantage
  const add = (id: string) => { if (pool.length < 15 && !pool.includes(id)) pool.push(id); };
  for (let k = 0; k < 8 && !run.noCardGain && pool.length < 15; k++) for (const id of run.cardChoices(k < 4 ? 'elite' : 'combat', 15, 0)) add(id);
  // Peu de cartes débloquées : on complète avec des cartes neutres pour en proposer toujours 15
  for (let k = 0; k < 10 && !run.noCardGain && pool.length < 15; k++) for (const id of run.cardChoices('combat', 15, 1)) add(id);
  const picked = new Set<number>();
  const draw = () => {
    root.innerHTML = `
      <div class="rush-draft">
        ${topbar(run, 'Boss Rush · Préparation')}
        <h1 class="node-title">Prépare ton équipe</h1>
        <p class="node-sub">${run.noCardGain ? 'Quelorior a croqué 15 capacités adverses : choisis-en jusqu’à 5 pour ton deck de départ.' : 'Choisis jusqu’à 5 capacités à ajouter à ton deck de départ.'}</p>
        <div class="rush-draft-grid">${pool.map((id, i) => `<div class="rush-draft-card ${picked.has(i) ? 'on' : ''} ${!picked.has(i) && picked.size >= 5 ? 'full' : ''}" data-i="${i}">${renderCard(cardDef(id))}</div>`).join('')}</div>
        <button class="btn primary rush-draft-ok">${picked.size ? `Ajouter ${picked.size} carte${picked.size > 1 ? 's' : ''} (${picked.size}/5)` : 'Partir sans carte en plus'}</button>
      </div>`;
    root.querySelectorAll<HTMLElement>('.rush-draft-card').forEach((el) => el.addEventListener('click', () => {
      const i = Number(el.dataset.i);
      if (picked.has(i)) picked.delete(i); else if (picked.size < 5) picked.add(i);
      sfx('clic');
      draw();
    }));
    root.querySelector('.rush-draft-ok')!.addEventListener('click', () => {
      for (const i of picked) run.addCard(pool[i]);
      run.rushDraftDone = true;
      done();
    });
    bindDeck(root, run);
  };
  draw();
}

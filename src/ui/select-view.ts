import { SKINS, skinDef, skinSprite, primordialTypes } from '../data/skins';
import { equipSkin, equippedSkin, skinDetail, skinProgress, skinUnlocked } from '../core/save';
// Écran de sélection du personnage (section 9 du GDD : illustration plein écran + fiche à gauche).
import type { CharacterId } from '../core/model';
import { ASC_LEVELS } from '../data/ascension';
import { TYPE_LABELS } from '../core/types';
import { cardDef, randomBadEgg } from '../data/cards';
import { Rng } from '../core/rng';
import { renderCard } from './card';
import type { SaveData } from '../core/save';
import { characterLevel, playableCharacters } from '../core/save';
import { LEVEL_EXP, MAX_LEVEL } from '../data/unlocks';
import { relicIcon } from './run-ui';
import { relicDef } from '../data/relics';
import { CHARACTERS } from '../data/characters';
import { TYPE_COLORS } from './labels';
import { asset, esc } from './util';

// Dos de cartes de chaque Pokémon (icône du deck de départ)
const BACK_FILES = import.meta.glob<string>('../assets/ui/dos-*.webp', { eager: true, query: '?url', import: 'default' });
const BACKS: Partial<Record<string, string>> = Object.fromEntries(Object.entries(BACK_FILES).map(([p, u]) => [p.split('/').pop()!.replace('dos-', '').replace('.webp', ''), u]));

const ORDER: CharacterId[] = ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy', 'porygon'];
/** Bandeau de portraits en pages de 11 : la flèche à droite passe aux Pokémon suivants (Zeraora prend la place de Riolu). */
const PAGE_SIZE = 11;
const PAGES: CharacterId[][] = Array.from({ length: Math.ceil(ORDER.length / PAGE_SIZE) }, (_, i) => ORDER.slice(i * PAGE_SIZE, (i + 1) * PAGE_SIZE));
/** Carré de sélection sur deux lignes : la nouvelle ligne (Munja) au-dessus de la première. */
const ILLUSTRATIONS: Partial<Record<CharacterId, string>> = {
  riolu: 'illustrations/riolu.webp',
  vipelierre: 'illustrations/vipelierre.webp',
  kangourex: 'illustrations/kangourex.webp',
  caninos: 'illustrations/caninos.webp',
  mew: 'illustrations/mew.webp',
  quelorior: 'illustrations/quelorior.webp',
  duo: 'illustrations/duo.webp',
  mime: 'illustrations/mime.webp',
  munja: 'illustrations/munja.webp',
  zorua: 'illustrations/zorua.webp',
  evoli: 'illustrations/evoli.webp',
  zeraora: 'illustrations/zeraora.webp',
  brindibou: 'illustrations/brindibou.webp',
  cremy: 'illustrations/cremy.webp',
  porygon: 'illustrations/porygon.webp',
};
const UNLOCK_TEXT: Record<CharacterId, string> = {
  riolu: '',
  vipelierre: "Battre le gardien de l'acte 1",
  kangourex: "Battre le gardien de l'acte 2",
  caninos: 'Atteindre le sommet de la tour',
  mew: '???',
  quelorior: '???',
  duo: 'Gagner la Tour du Temps (apaiser Dialga Primal) avec Riolu, Vipélierre et Caninos',
  mime: 'Poser 5 fois un Mur Protection ou un Mur Lumière',
  munja: 'Remporter un combat avec 1 PV',
  zorua: 'Battre un Zorua sauvage',
  evoli: 'Avoir 8 types de cartes différents dans un même deck',
  zeraora: 'Infliger 30 Paralysie (tous Pokémon et toutes runs confondus)',
  brindibou: 'Mettre K.O. 20 Pokémon de type Vol (tous Pokémon et toutes runs confondus)',
  cremy: 'Manger 15 baies (toutes runs confondues)',
  porygon: 'Gagner une partie personnalisée avec Porygon',
};

/** Choix du niveau d'Ascension (aventure classique). */
export interface AscPick { max: (c: CharacterId) => number; get: (c: CharacterId) => number; set: (c: CharacterId, n: number) => void }

export function renderSelect(root: HTMLElement, save: SaveData, onStart: (c: CharacterId) => void, onBack?: () => void, startLabel = 'Grimper la Tour du Temps', custom = false, asc?: AscPick): void {
  let current: CharacterId = 'riolu';
  let page = 0; // page du bandeau de portraits (11 par page)
  let lastStarter: string[] = [];
  // Porygon : toujours jouable en partie personnalisée
  const UNLOCKED = custom ? [...playableCharacters(save), 'porygon' as CharacterId] : playableCharacters(save);

  const draw = () => {
    const ch = CHARACTERS[current];
    const locked = !UNLOCKED.includes(current);
    const ill = ILLUSTRATIONS[current];
    // La fiche suit le skin équipé : types, talent, objet et deck de départ
    const skin = locked ? undefined : skinDef(current, equippedSkin(save, current));
    const types = skin?.types ?? skin?.baseForm?.types ?? (skin?.addDragon ? primordialTypes(ch.types) : ch.types);
    const talent = skin?.talent ?? ch.talent;
    const relic = skin?.relic ?? ch.starterRelic;
    let starter = skin?.deck?.length ? [...skin.deck] : [...ch.starterDeck];
    // Porygon : aperçu de 10 Bad Eggs (ceux de la partie seront tirés au hasard)
    if (current === 'porygon') { const r = new Rng('porygon-apercu'); starter = []; for (let i = 0; i < 10; i++) starter.push(randomBadEgg((l) => r.pick(l), starter)); }
    if (skin?.firstCard && starter.length) starter[0] = skin.firstCard;
    starter = [...starter, ...(skin?.extraCards ?? [])];
    // (les types sont déjà affichés en badges : pas besoin de les répéter dans les effets du skin)
    const perks = (skin?.perks ?? []).filter((x) => !/^Type /.test(x));
    lastStarter = starter;
    const changed = (b: boolean) => (b ? ' skin-changed' : '');
    root.innerHTML = `
      <div class="select ${locked ? 'locked' : ''}">
        ${ill ? `<img class="select-bg" src="${asset(skin && skin.id !== 'normal' ? `illustrations/skins/${current}-${skin.id}.webp` : ill)}" onerror="this.onerror=null;this.src='${asset(ill)}'" alt="">` : '<div class="select-bg secret"></div>'}
        <div class="select-shade"></div>
        ${onBack ? '<button class="btn back-title">← Écran titre</button>' : ''}
        <div class="select-sheet sheet-wide">
          ${locked ? '' : `<button class="sheet-deck-btn" data-tip="Deck de départ (${starter.length} cartes)"><span class="deck-stack">${[0, 1, 2].map(() => `<img src="${BACKS[current] ?? BACKS.riolu}" alt="">`).join('')}</span><b>${starter.length}</b></button>`}
          <div class="sheet-name">${locked && (current === 'mew' || current === 'quelorior') ? '???' : esc(skin?.baseForm?.name ?? ch.name)}</div>
          <div class="sheet-types">${types.map((t) => `<span class="type-badge" style="background:${TYPE_COLORS[t]}">${TYPE_LABELS[t]}</span>`).join('')}</div>
          ${locked ? `<p class="sheet-locked">Verrouillé<br><small>${esc(UNLOCK_TEXT[current])}${current === 'brindibou' ? ` : ${Math.min(20, save.volKos ?? 0)} / 20` : ''}${current === 'cremy' ? ` : ${Math.min(15, save.berriesEaten ?? 0)} / 15` : ''}${current === 'zeraora' ? ` : ${Math.min(30, save.paralysisInflicted ?? 0)} / 30` : ''}</small></p>` : `<div class="sheet-cols"><div class="sheet-col">
            <div class="sheet-row${changed(!!skin?.maxHp)}"><b>PV</b> ${skin?.maxHp ?? ch.maxHp}</div>
            <div class="sheet-row${changed(!!skin?.talent)}"><b>Talent — ${esc(talent.name)}</b><br>${esc(talent.text)}</div>
            ${relic ? `<div class="sheet-row sheet-relic${changed(!!skin?.relic)}">${relicIcon(relic)}<div><b>Objet — ${esc(relicDef(relic).name)}</b><br>${esc(relicDef(relic).text)}</div></div>` : ''}
            ${perks.length ? `<div class="sheet-row skin-changed"><b>Skin ${esc(skin!.name)}</b><br>${perks.map(esc).join('<br>')}</div>` : ''}
            </div><div class="sheet-col">
            ${skinBlock(save, current)}
            ${expBlock(save, current)}
            </div></div>
            <div class="sheet-actions">
              ${asc ? ascBlock(asc, current) : ''}
              <button class="btn primary start">${startLabel}</button>
            </div>`}
        </div>
        <div class="select-roster roster-cards">
          ${PAGES[page].map((id) => {
            const lockedId = !UNLOCKED.includes(id);
            return `<button class="roster roster-card ${id === current ? 'on' : ''} ${lockedId ? 'locked' : ''}" data-id="${id}" data-tip="${lockedId ? 'Verrouillé' : esc(CHARACTERS[id].name)}">
              <img src="${asset(`ui/roster/${id}.webp`)}" alt="">
            </button>`;
          }).join('')}
          ${Array.from({ length: PAGE_SIZE - PAGES[page].length }, () => '<span class="roster-card roster-ghost"></span>').join('')}
          ${PAGES.length > 1 ? `<button class="roster-page" data-tip="${page < PAGES.length - 1 ? 'Pokémon suivants' : 'Retour aux premiers Pokémon'}">${page < PAGES.length - 1 ? '▼' : '▲'}</button>` : ''}
        </div>
      </div>`;
    fitSheet();
  };

  /** Petits écrans (mobile) : la fiche est réduite pour tenir entière entre le haut et les portraits, sans défiler. */
  const fitSheet = () => {
    const sheet = root.querySelector<HTMLElement>('.select-sheet.sheet-wide');
    const roster = root.querySelector<HTMLElement>('.select-roster');
    if (!sheet || !roster) return;
    sheet.style.transform = 'none'; sheet.style.top = '0px';
    const natural = sheet.offsetHeight;
    const avail = roster.offsetTop - 64; // place pour le bouton « Écran titre » en haut à gauche
    const z = Math.min(1, avail / natural);
    sheet.style.transformOrigin = 'top left';
    sheet.style.transform = z < 1 ? `scale(${z})` : 'none';
    sheet.style.top = `${Math.max(52, (avail - natural * z) / 2 + 52)}px`;
  };
  window.addEventListener('resize', () => { if (root.isConnected) fitSheet(); });

  root.onclick = (ev) => {
    const t = ev.target as HTMLElement;
    if (t.closest('.roster-page')) { page = (page + 1) % PAGES.length; return draw(); }
    const r = t.closest<HTMLElement>('.roster');
    if (r) {
      current = r.dataset.id as CharacterId;
      return draw();
    }
    const sk = t.closest<HTMLElement>('.skin-btn');
    if (sk) {
      if (sk.classList.contains('locked')) return;
      equipSkin(save, current, sk.dataset.skin || undefined);
      return draw();
    }
    if (t.closest('.sheet-deck-btn')) return showStarter(root, lastStarter, CHARACTERS[current].name);
    if (t.closest('.starter-overlay') && (t.classList.contains('starter-overlay') || t.closest('.starter-close'))) { root.querySelector('.starter-overlay')?.remove(); return; }
    if (t.closest('.back-title') && onBack) {
      root.onclick = null;
      return onBack();
    }
    const ab = t.closest<HTMLElement>('.asc-step');
    if (ab && asc) { asc.set(current, Math.max(0, Math.min(asc.max(current), asc.get(current) + Number(ab.dataset.d)))); return draw(); }
    if (t.closest('.start')) {
      root.onclick = null;
      onStart(current);
    }
  };
  draw();
}

/** Condition de déblocage seule : la première phrase du texte du skin (ses effets s'affichent sur la fiche une fois équipé). */
function skinCondition(goal: string): string {
  return goal.split(/(?<=\.)\s+(?=[A-ZÀÂÉÈÊÎÔÙÇŒ])/)[0];
}

/** Deck de départ : les cartes elles-mêmes, par-dessus l'écran de sélection. */
function showStarter(root: HTMLElement, ids: string[], who: string): void {
  root.querySelector('.starter-overlay')?.remove();
  const counts = new Map<string, number>();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  root.insertAdjacentHTML('beforeend', `<div class="starter-overlay"><div class="starter-box">
    <h2>Deck de départ — ${esc(who)}</h2>
    <div class="starter-cards">${[...counts].map(([id, n]) => `<div class="starter-card">${renderCard(cardDef(id))}${n > 1 ? `<span class="gained-n">×${n}</span>` : ''}</div>`).join('')}</div>
    <button class="btn starter-close">Fermer</button></div></div>`);
}

function expBlock(save: SaveData, c: CharacterId): string {
  const exp = save.exp[c] ?? 0;
  const lvl = characterLevel(save, c);
  const cur = LEVEL_EXP[lvl - 1];
  const next = lvl < MAX_LEVEL ? LEVEL_EXP[lvl] : null;
  const pct = next ? Math.round(((exp - cur) / (next - cur)) * 100) : 100;
  return `
    <div class="sheet-row sheet-exp">
      <b>Niveau ${lvl}</b> <span>${next ? `${exp - cur} / ${next - cur} EXP` : 'niveau max'}</span>
      <div class="exp-bar"><div style="width:${pct}%"></div></div>
    </div>`;
}


/** Skins du personnage : normal + skins à débloquer (objectifs cumulés sur toutes les runs). */
function skinBlock(save: SaveData, c: CharacterId): string {
  const skins = SKINS[c] ?? [];
  if (!skins.length) return '';
  const dex = CHARACTERS[c].dex[0];
  const cur = equippedSkin(save, c);
  return `<div class="sheet-row sheet-skins"><b>Skins</b><div class="skin-list">
    <button class="skin-btn ${!cur ? 'on' : ''}" data-skin=""><img src="${asset(skinSprite(dex))}" alt=""><span>Normal</span></button>
    ${skins.map((k) => {
      const ok = skinUnlocked(save, c, k);
      const [n, goal] = skinProgress(save, c, k);
      return `<button class="skin-btn ${cur === k.id ? 'on' : ''} ${ok ? '' : 'locked'}" data-skin="${k.id}" data-tip="<b>${esc(k.name)}</b><br>${ok ? `${esc(k.goalText)}<br>Débloqué !` : `${esc(skinCondition(k.goalText))} (${skinDetail(save, c, k)})<br>Se cumule sur toutes tes runs.`}">
        <img src="${asset(skinSprite(dex, k.id))}" alt=""><span>${k.id === 'shiny' ? '★ ' : ''}${esc(k.name)}</span>
        ${ok ? '' : `<small>${n}/${goal}</small><i class="skin-bar" style="--p:${(n / goal) * 100}%"></i>`}
      </button>`;
    }).join('')}
  </div></div>`;
}

/** Bloc Ascension de la fiche : niveau choisi (◀ ▶) et ce qu'il ajoute. */
function ascBlock(asc: AscPick, c: CharacterId): string {
  const max = asc.max(c);
  if (!max) return '<div class="asc-pick asc-none" data-tip="Apaise Dialga Primal avec ce Pokémon pour débloquer l’Ascension 1 : 20 niveaux de difficulté, comme dans Slay the Spire.">Ascension : apaise Dialga Primal pour la débloquer</div>';
  const n = Math.min(asc.get(c), max);
  const lv = ASC_LEVELS.find((l) => l.n === n);
  const all = ASC_LEVELS.filter((l) => l.n <= n).map((l) => `<b>${l.n}.</b> ${esc(l.text)}`).join('<br>');
  return `<div class="asc-pick ${n ? 'on' : ''}" ${n ? `data-tip="${esc(`<b>Ascension ${n}</b><br>${all}`)}"` : ''}>
    <button class="asc-step" data-d="-1" ${n <= 0 ? 'disabled' : ''}>◀</button>
    <span class="asc-label">${n ? `Ascension ${n}` : 'Normal'}<small>${lv ? esc(lv.text) : `Jusqu’à l’Ascension ${max} débloquée`}</small></span>
    <button class="asc-step" data-d="1" ${n >= max ? 'disabled' : ''}>▶</button>
  </div>`;
}

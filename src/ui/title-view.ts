import { lang, setLang, type Lang } from '../core/i18n';
import { PATCH_NOTES } from '../data/patch-notes';
import { SIGNATURE_CARDS } from '../data/events-celebi';
import { EEVEE_EVOS } from '../data/evoli';
import { soundIcon } from '../audio/audio';
// Écran titre et Glossaire (objets tenus, baies, Pokémon croisés et leur version chromatique).
import type { SaveData, AlbumEntry } from '../core/save';
import { allRelics } from '../data/relics';
import { BERRIES } from '../data/berries';
import { ENEMY_DEFS } from '../data/enemies';
import { DOMINANT_ENEMIES } from '../data/enemies-dominants';
import { RUSH_ZONE, ZONES } from '../data/zones';
import { berryCard, berryIcon, relicCard, relicIcon } from './run-ui';
import { CHARACTERS } from '../data/characters';
import { skinSprite } from '../data/skins';
import { renderCard } from './card';
import { termsHtml } from './glossary-terms';
import { allCards, cardDef, CURSES, neutralPool } from '../data/cards';
import { SKINS } from '../data/skins';
import { characterLevel, playableCharacters, nuitWon, rushWon, tournoiWon, championRelic, testMode } from '../core/save';
import { championCards } from '../data/cards-tournoi';
import { nuitCards } from '../data/cards-nuit';
import { rushCards } from '../data/cards-rush';
import { RELIC_DEFS } from '../data/relics';
import { UNLOCKS } from '../data/unlocks';
import { copyDef, copyId } from '../data/copies';
import type { CardDef, CharacterId, EnemyDef } from '../core/model';
import { TYPE_LABELS } from '../core/types';
import { achIcon, asset, esc } from './util';
import { ACHIEVEMENTS } from '../core/achievements';
import { fmtChrono, RUSH_STEPS } from '../core/run';

export interface TitleActions {
  /** Résumé de la run sauvegardée, ou null. */
  resume: string | null;
  onContinue: () => void;
  onPlay: () => void;
  onGlossary: () => void;
  onAchievements: () => void;
  onHistory: () => void;
  onSave: () => void;
  onCoop?: () => void;
}

export function renderTitle(root: HTMLElement, a: TitleActions): void {
  const items: { cls: string; label: string; sub?: string }[] = [
    ...(a.resume ? [{ cls: 't-continue', label: 'Continuer', sub: a.resume }] : []),
    { cls: 't-play', label: a.resume ? 'Nouvelle partie' : 'Jouer' },
    ...(a.onCoop ? [{ cls: 't-coop', label: 'Multijoueur' }] : []),
    { cls: 't-glossary', label: 'Glossaire' },
    { cls: 't-achievements', label: 'Succès' },
    { cls: 't-history', label: 'Historique' },
    { cls: 't-save', label: 'Sauvegarde' },
  ];
  // Poussières de temps qui montent doucement
  const motes = Array.from({ length: 34 }, (_, i) => {
    const x = (i * 37) % 100, d = 9 + ((i * 7) % 9), delay = -((i * 13) % 17), size = 2 + (i % 4);
    return `<i style="left:${x}%;width:${size}px;height:${size}px;animation-duration:${d}s;animation-delay:${delay}s"></i>`;
  }).join('');
  root.innerHTML = `
    <div class="title-screen">
      <img class="title-bg" src="${asset('title/ecran-titre.jpg')}" alt="" onerror="this.src='${asset('backgrounds/sommet-tour-du-temps.jpg')}'">
      <div class="title-shade"></div>
      <div class="title-motes">${motes}</div>
      <div class="title-logo">
        <h1>SlayPoke<span>Spyre</span></h1>
        <p>L'ascension de la Tour du Temps</p>
      </div>
      <nav class="title-menu">
        ${items.map((it, i) => `<button class="t-item ${it.cls}" style="animation-delay:${0.25 + i * 0.09}s"><span>${esc(it.label)}</span>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</button>`).join('')}
      </nav>
      <div class="title-foot">Fan-game Pokémon non officiel</div>
      <button class="title-lang" data-tip="Langue / Language (English: bêta, traduction en cours)"><span class="${lang() === 'fr' ? 'on' : ''}" data-lang="fr">FR</span><span class="${lang() === 'en' ? 'on' : ''}" data-lang="en">EN</span></button>
      <button class="title-patch"><b>📜</b><span>Notes de mise à jour</span><small>${esc(PATCH_NOTES[0].date)}</small></button>
      <button class="tb-sound title-sound" data-tip="Régler le son">${soundIcon()}</button>
    </div>`;
  root.onclick = (ev) => {
    const t = ev.target as HTMLElement;
    if (t.closest('.t-continue')) return a.onContinue();
    if (t.closest('.t-play')) {
      if (a.resume) return confirmBox(root, 'Commencer une nouvelle partie ?', 'La run en cours sera perdue (ta progression et tes niveaux sont gardés).', 'Nouvelle partie', a.onPlay);
      return a.onPlay();
    }
    if (t.closest('.t-coop')) return a.onCoop?.();
    if (t.closest('.t-glossary')) return a.onGlossary();
    if (t.closest('.t-achievements')) return a.onAchievements();
    if (t.closest('.t-history')) return a.onHistory();
    if (t.closest('.t-save')) return a.onSave();
    if (t.closest('.title-patch')) return patchNotes(root);
    const lg = t.closest<HTMLElement>('[data-lang]');
    if (lg && lg.dataset.lang !== lang()) return setLang(lg.dataset.lang as Lang);
  };
}

/** Notes de mise à jour (bouton à droite de l'écran titre). */
function patchNotes(root: HTMLElement): void {
  const box = document.createElement('div');
  box.className = 'overlay patch-box';
  box.innerHTML = `<div class="panel patch-panel"><button class="btn patch-close">✕</button><h2>Notes de mise à jour</h2>
    <div class="patch-list">${PATCH_NOTES.map((n) => `<section><h3>${esc(n.title)}<small>${esc(n.date)}</small></h3><ul>${n.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></section>`).join('')}</div></div>`;
  const close = () => box.remove();
  box.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === box || (e.target as HTMLElement).closest('.patch-close')) close(); });
  root.appendChild(box);
}

/** Petite fenêtre de confirmation par-dessus l'écran. */
export function confirmBox(root: HTMLElement, title: string, text: string, ok: string, onOk: () => void, cancel = 'Annuler'): void {
  const box = document.createElement('div');
  box.className = 'overlay confirm-box';
  box.innerHTML = `<div class="panel"><h2>${esc(title)}</h2><p>${esc(text)}</p>
    <div class="row"><button class="btn primary ok">${esc(ok)}</button><button class="btn no">${esc(cancel)}</button></div></div>`;
  box.querySelector('.ok')!.addEventListener('click', (e) => { e.stopPropagation(); box.remove(); onOk(); });
  box.querySelector('.no')!.addEventListener('click', (e) => { e.stopPropagation(); box.remove(); });
  root.appendChild(box);
}

type Tab = 'cartes' | 'motscles' | 'objets' | 'baies' | 'pokemon' | 'succes' | 'completion' | 'historique' | 'champions' | 'rush' | 'album' | 'stats';
const TAB_LABELS: Record<Tab, string> = { cartes: 'Cartes', motscles: 'Mots-clés', objets: 'Objets tenus', baies: 'Baies', pokemon: 'Pokémon', succes: 'Succès', completion: 'Complétion', historique: 'Parties', album: 'Album photo', champions: 'Galerie des champions', rush: 'Boss Rush', stats: 'Statistiques' };
/** Écrans ouverts depuis l'écran titre : le Glossaire, les Succès (avec la Complétion) et l'Historique. */
const SECTIONS = {
  glossaire: { title: 'Glossaire', tabs: ['cartes', 'motscles', 'objets', 'baies', 'pokemon'] as Tab[] },
  succes: { title: 'Succès', tabs: ['succes', 'completion'] as Tab[] },
  historique: { title: 'Historique', tabs: ['historique', 'stats', 'album', 'rush', 'champions'] as Tab[] },
};

export function renderGlossary(root: HTMLElement, save: SaveData, onBack: () => void, section: keyof typeof SECTIONS = 'glossaire'): void {
  const sec = SECTIONS[section];
  let tab: Tab = section === 'historique' ? 'historique' : sec.tabs[0];
  let openDeck = -1;
  let termQuery = '';
  // Onglet Cartes : un Pokémon (ou « neutres » / « ennemis ») et un skin
  let who: CharacterId | 'neutres' | 'ennemis' | 'dominants' | 'gardiens' = 'riolu';
  let enemySel = '';
  let skinSel = '';
  const upSet = new Set<string>();
  const seen = new Set(testMode() ? Object.values(ENEMY_DEFS).map((e) => e.dex) : save.seen ?? []);
  const shiny = new Set(save.seenShiny ?? []);
  // Un Pokémon par n° (les variantes de duel partagent le même Pokémon)
  const mons = [...new Map(Object.values(ENEMY_DEFS).map((e) => [e.dex, e.name.replace(/ \(.*\)$/, '')])).entries()].sort((a, b) => a[0] - b[0]);
  const relics = allRelics();
  const order = ['depart', 'commun', 'peu-commun', 'rare', 'gardien', 'ruban', 'quete'];
  const label: Record<string, string> = { depart: 'Objets de départ', commun: 'Communs', 'peu-commun': 'Peu communs', rare: 'Rares', gardien: 'Reliques de gardien', ruban: 'Rubans de Champion', quete: 'Objets spéciaux et de quête' };
  // Rubans de Champion : leur propre catégorie (gagnés au Tournoi, chacun réservé à son Pokémon)
  const cat = (x: (typeof relics)[number]) => (x.champion ? 'ruban' : x.rarity);

  const body = (): string => {
    if (tab === 'cartes') return cardsHtml(save, who, skinSel, seen, upSet, enemySel);
    if (tab === 'motscles') return `<input class="gl-search" type="search" placeholder="Rechercher un mot-clé…" value="${esc(termQuery)}"><div class="gl-terms-wrap">${termsHtml(termQuery)}</div>`;
    if (tab === 'objets') {
      return order.map((r) => {
        const list = relics.filter((x) => cat(x) === r);
        return list.length ? `<h3>${label[r]} · ${list.length}</h3>${r === 'ruban' ? '<p class="gl-note">Gagne le Tournoi des Champions avec un Pokémon pour débloquer son Ruban : il ne se trouve ensuite qu’avec ce Pokémon, dans tous les modes.</p>' : ''}<div class="gl-grid">${list.map((x) => relicCard(x.id)).join('')}</div>` : '';
      }).join('');
    }
    if (tab === 'historique') return historyHtml(save, openDeck);
    if (tab === 'album') return albumHtml(save);
    if (tab === 'stats') return statsHtml(save);
    if (tab === 'champions') return historyHtml(save, openDeck, true);
    if (tab === 'rush') return rushRecordsHtml(save) + historyHtml(save, openDeck, false, true);
    if (tab === 'completion') return completionHtml(save);
    if (tab === 'succes') {
      const got = save.achievements ?? {};
      const n = ACHIEVEMENTS.filter((a) => got[a.id]).length;
      return `<p class="gl-note">${n} / ${ACHIEVEMENTS.length} succès obtenus · les succès dorés sont les plus difficiles.</p>
        <div class="ach-grid">${ACHIEVEMENTS.map((a) => `<div class="ach-card ${got[a.id] ? 'got' : 'locked'} ${a.hard ? 'hard' : ''}">
          ${achIcon(a, !got[a.id])}
          <div><b>${esc(a.name)}${a.char ? ` <i class="ach-char">${esc(CHARACTERS[a.char].name)}</i>` : ''}</b><em>${esc(a.text)}</em>${got[a.id] ? `<small>Obtenu le ${new Date(got[a.id]).toLocaleDateString('fr-FR')}</small>` : ''}</div>
        </div>`).join('')}</div>`;
    }
    if (tab === 'baies') {
      return `<p class="gl-note">Clique une baie dans la barre du haut pour la manger. Certaines baies sont exclusives à un personnage.</p><div class="gl-grid">${BERRIES.map((b) => berryCard(b.id)).join('')}</div>`;
    }
    return `<p class="gl-note">${[...seen].filter((d) => mons.some(([m]) => m === d)).length} / ${mons.length} Pokémon croisés · ${shiny.size} chromatique${shiny.size > 1 ? 's' : ''}</p>
      <div class="gl-mons">${mons.map(([dex, name]) => {
        const known = seen.has(dex);
        const gim = Object.values(ENEMY_DEFS).find((e) => e.dex === dex && e.gimmick)?.gimmick;
        const tip = known ? `<b>${esc(name)}</b>${gim ? `<br>★ <b>${esc(gim.name)}</b> : ${esc(gim.text)}` : ''}` : 'Pas encore croisé';
        return `<div class="gl-mon ${known ? '' : 'unknown'} ${gim ? 'boss' : ''}" data-tip="${tip}">
          <div class="gl-sprites">
            <img src="${asset(`sprites/pokemon/front/${dex}.png`)}" alt="">
            ${shiny.has(dex) ? `<img class="shiny" src="${asset(`sprites/pokemon/shiny/${dex}.png`)}" alt="" data-tip="${esc(name)} chromatique">` : ''}
          </div>
          <span>${known ? esc(name) : '???'}${shiny.has(dex) ? ' <b class="star">★</b>' : ''}</span>
          ${gim && known ? `<em class="gl-gim">${esc(gim.name)}</em>` : gim ? '<em class="gl-gim">Gardien</em>' : ''}
          <small>n° ${String(dex).padStart(3, '0')}</small>
        </div>`;
      }).join('')}</div>`;
  };

  const draw = () => {
    root.innerHTML = `
      <div class="glossary">
        <div class="gl-head">
          <button class="btn gl-back">← Retour</button>
          <h1>${sec.title}</h1>
          <div class="gl-tabs">
            ${sec.tabs.map((t) => `<button class="gl-tab ${t === tab ? 'on' : ''}" data-tab="${t}">${TAB_LABELS[t]}</button>`).join('')}
          </div>
        </div>
        <div class="gl-body">${body()}</div>
      </div>`;
  };
  // Recherche dans les mots-clés : on ne redessine que la liste (le champ garde le focus)
  root.oninput = (ev) => {
    const inp = ev.target as HTMLInputElement;
    if (!inp.classList.contains('gl-search')) return;
    termQuery = inp.value;
    const w = root.querySelector('.gl-terms-wrap');
    if (w) w.innerHTML = termsHtml(termQuery);
  };
  root.onclick = (ev) => {
    const t = ev.target as HTMLElement;
    const b = t.closest<HTMLElement>('.gl-tab');
    if (b) { tab = b.dataset.tab as Tab; return draw(); }
    const w = t.closest<HTMLElement>('[data-who]');
    if (w) { who = w.dataset.who as typeof who; skinSel = ''; enemySel = ''; return draw(); }
    const en = t.closest<HTMLElement>('[data-enemy]');
    if (en) { enemySel = enemySel === en.dataset.enemy ? '' : en.dataset.enemy!; const y = root.querySelector('.gl-body')?.scrollTop ?? 0; draw(); const b2 = root.querySelector('.gl-body'); if (b2) b2.scrollTop = y; return; }
    const fl = t.closest<HTMLElement>('[data-flip]');
    if (fl) { const id = fl.dataset.flip!; if (upSet.has(id)) upSet.delete(id); else upSet.add(id); const y = root.querySelector('.gl-body')?.scrollTop ?? 0; draw(); const b2 = root.querySelector('.gl-body'); if (b2) b2.scrollTop = y; return; }
    const sk = t.closest<HTMLElement>('[data-skinsel]');
    if (sk) { skinSel = sk.dataset.skinsel!; return draw(); }
    const hd = t.closest<HTMLElement>('.hist-deck-btn');
    if (hd) { const i = Number(hd.dataset.i); openDeck = openDeck === i ? -1 : i; return draw(); }
    if (t.closest('.gl-back')) { root.onclick = null; root.oninput = null; onBack(); }
  };
  draw();
}

/** Complétion : un succès par personnage (gagner une run) et un par skin (gagner une run avec ce skin). */
function completionHtml(save: SaveData): string {
  const comp = save.completions ?? {};
  const owned = new Set(playableCharacters(save));
  const entries = ROSTER.map((c) => ({ c, list: [{ key: c, skin: undefined as string | undefined, name: CHARACTERS[c].name, dex: CHARACTERS[c].dex[0], form: false, rush: false, tournoi: false }, ...SKINS[c].map((k) => ({ key: `${c}:${k.id}`, skin: k.id as string | undefined, name: k.name, dex: k.dex?.[0] ?? CHARACTERS[c].dex[0], form: false, rush: false, tournoi: false })), ...(c === 'evoli' ? EEVEE_EVOS.map((e) => ({ key: `evoli:forme:${e.id}`, skin: undefined, name: e.name, dex: e.dex, form: true, rush: false, tournoi: false })) : []), { key: `${c}:boss-rush`, skin: undefined, name: 'Boss Rush terminé', dex: 484, form: false, rush: true, tournoi: false }, { key: `${c}:tournoi`, skin: undefined, name: 'Tournoi gagné', dex: CHARACTERS[c].dex[0], form: false, rush: false, tournoi: true }] }));
  const total = entries.reduce((n, e) => n + e.list.length, 0);
  const got = entries.reduce((n, e) => n + e.list.filter((x) => x.key in comp).length, 0);
  const pct = Math.round((got / Math.max(1, total)) * 100);
  return `<p class="gl-note">Complétion : <b>${got} / ${total}</b> (${pct} %) · gagne une run avec chaque Pokémon et avec chacun de ses skins, le Boss Rush et le Tournoi des Champions avec chaque Pokémon.</p>
    <div class="comp-bar"><i style="width:${pct}%"></i></div>
    ${entries.map(({ c, list }) => {
      const known = owned.has(c);
      const n = list.filter((x) => x.key in comp).length;
      return `<h3>${known ? esc(CHARACTERS[c].name) : '???'} · ${n} / ${list.length}</h3>
      <div class="ach-grid">${list.map((x) => {
        const done = x.key in comp;
        const date = comp[x.key] ? `Obtenu le ${new Date(comp[x.key]).toLocaleDateString('fr-FR')}` : 'Obtenu';
        const sprite = asset(skinSprite(x.dex, x.skin));
        const own = !x.rush && !x.tournoi && !x.form && COMP_ICONS.has(x.key) ? asset(`ui/completion/${c}${x.skin ? `-${x.skin}` : ''}.png`) : undefined;
        return `<div class="ach-card comp-card ${done ? 'got' : 'locked'}">
          <img class="comp-ico" src="${x.rush ? asset(`ui/rush/${c}.png`) : x.tournoi ? asset(`ui/tournoi/${c}.png`) : own ?? sprite}" onerror="this.src='${sprite}'" alt="">
          <div><b>${known ? esc(x.skin || x.form || x.rush || x.tournoi ? x.name : 'Run gagnée') : '???'}</b><em>${x.tournoi ? `Remporter le Tournoi des Champions avec ${known ? esc(CHARACTERS[c].name) : 'ce Pokémon'}${c === 'porygon' ? '.' : ' : débloque 4 cartes et un Ruban de Champion.'}` : x.rush ? `Remporter le Boss Rush avec ${known ? esc(CHARACTERS[c].name) : 'ce Pokémon'} (n’importe quel skin).` : x.form ? `Gagner une run en ayant évolué en ${known ? esc(x.name) : '???'}.` : x.skin ? `Gagner une run avec le skin ${known ? esc(x.name) : '???'}.` : `Gagner une run avec ${known ? esc(CHARACTERS[c].name) : 'ce Pokémon'}.`}</em>${done ? `<small>${date}</small>` : ''}</div>
        </div>`;
      }).join('')}</div>`;
    }).join('')}`;
}

/** Icônes de complétion dessinées (sinon le sprite du Pokémon). */
const COMP_ICONS = new Set(['cremy', 'cremy:shiny']);

const ROSTER: CharacterId[] = ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy', 'porygon'];

/** Album photo : les moments forts des runs, comme des photos-souvenirs. */
const ALBUM_KINDS: Record<string, { label: string; icon: string }> = {
  victoire: { label: 'Victoire', icon: '🏆' }, gardien: { label: 'Gardien vaincu', icon: '⚔️' }, shiny: { label: 'Chromatique', icon: '✨' },
  record: { label: 'Record', icon: '💥' }, quete: { label: 'Quête', icon: '📜' }, perso: { label: 'Nouveau Pokémon', icon: '🎉' },
  skin: { label: 'Nouveau skin', icon: '🎨' }, intact: { label: 'Sans une égratignure', icon: '🛡️' }, pension: { label: 'Pension', icon: '🏡' },
  combo: { label: 'Tempête de cartes', icon: '🃏' }, forteresse: { label: 'Forteresse', icon: '🏰' },
};
/** Illustrations des souvenirs (src/assets/album) : victoire de chaque Pokémon, quêtes, exploits. */
const ALBUM_SCENES = import.meta.glob<string>('../assets/album/*.webp', { eager: true, query: '?url', import: 'default' });
const albumScene = (name: string): string | undefined => ALBUM_SCENES[`../assets/album/${name}.webp`];
const QUEST_SCENES: Record<string, string> = { 'n-fulmigraine': 'shaymin', 'n-colere-leviator': 'leviator', 'n-psycho-boost': 'deoxys', 'n-double-ennuis': 'team-rocket' };
/** L'illustration d'un souvenir (aussi pour les anciens souvenirs, d'après leur type et leur Pokémon). */
function sceneFor(e: AlbumEntry): string | undefined {
  if (e.scene) return albumScene(e.scene) ?? (e.char ? albumScene(`${e.scene}-${e.char}`) : undefined);
  if (e.kind === 'victoire' && e.char) return albumScene(`victoire-${e.char}`);
  if (e.kind === 'quete' && e.card) { const q = Object.keys(QUEST_SCENES).find((id) => e.img.endsWith(id)); return q ? albumScene(QUEST_SCENES[q]) : undefined; }
  return undefined;
}
function albumHtml(save: SaveData): string {
  const list = save.album ?? [];
  if (!list.length) return '<p class="gl-note">Ton album est encore vide. Tes plus beaux moments s’y colleront tout seuls : Pokémon chromatiques croisés, gardiens vaincus, coups records, quêtes accomplies, victoires et nouveaux Pokémon !</p>';
  return `<p class="gl-note">${list.length} souvenir${list.length > 1 ? 's' : ''} · les plus récents en premier</p>
    <div class="album-grid">${list.map((e, i) => {
      const k = ALBUM_KINDS[e.kind] ?? ALBUM_KINDS.victoire;
      let pic = `<img class="album-sprite ${e.kind === 'shiny' ? 'shiny' : ''}" src="${asset(e.img)}" alt="">`;
      if (e.card) { try { pic = `<div class="album-card">${renderCard(cardDef(e.img))}</div>`; } catch { /* carte disparue */ } }
      const sc = sceneFor(e);
      if (sc) pic = `<img class="album-scene" src="${sc}" alt="">${e.card ? '' : `<img class="album-mini ${e.kind === 'shiny' ? 'shiny' : ''}" src="${asset(e.img)}" alt="">`}`;
      return `<div class="album-photo kind-${e.kind}" style="--tilt:${((i * 37) % 7) - 3}deg">
        <div class="album-pic">${pic}</div>
        <b>${k.icon} ${esc(e.title)}</b><span>${esc(e.text)}</span><small>${new Date(e.date).toLocaleDateString('fr-FR')}</small>
      </div>`;
    }).join('')}</div>`;
}

/** Glossaire › Cartes : par Pokémon (et skin), les cartes neutres, et les capacités des ennemis croisés. */
/** Gardiens et dominants, d'après les zones (le reste : Pokémon sauvages). */
let ENEMY_CLASSES: { gardiens: Set<string>; dominants: Set<string> } | null = null;
function enemyClasses(): { gardiens: Set<string>; dominants: Set<string> } {
  if (ENEMY_CLASSES) return ENEMY_CLASSES;
  const gardiens = new Set<string>();
  const dominants = new Set<string>();
  for (const z of [...ZONES, RUSH_ZONE]) {
    for (const b of [z.boss, ...(z.altBosses ?? [])]) for (const id of b.split('+')) gardiens.add(id);
    for (const g of z.elites) for (const id of g) dominants.add(id);
  }
  for (const d of DOMINANT_ENEMIES) dominants.add(d.id);
  // talent propre sans être listé : gardien (Sommet, Boss Rush…)
  for (const [id, e] of Object.entries(ENEMY_DEFS)) if (e.gimmick && !dominants.has(id)) gardiens.add(id);
  for (const id of gardiens) dominants.delete(id);
  return (ENEMY_CLASSES = { gardiens, dominants });
}

/** Capacités de Pijako (déguisement de Zorua) : rangées avec les ennemis. */
const PIJAKO_CARDS = ['zor-babil', 'zor-chant-canon'];

function cardsHtml(save: SaveData, who: CharacterId | 'neutres' | 'ennemis' | 'dominants' | 'gardiens', skinSel: string, seen: Set<number>, up: Set<string>, enemySel = ''): string {
  // Clic sur une carte : elle se retourne sur sa version améliorée
  const fc = (d: CardDef): string => {
    const u = up.has(d.id) && !!Object.keys(d.upgrade ?? {}).length;
    return `<div class="gl-flip ${u ? 'up' : ''}" data-flip="${d.id}" data-tip="${u ? 'Version améliorée — clique pour revenir' : 'Clique pour voir la version améliorée'}">${renderCard(u ? cardDef(d.id, true) : d)}</div>`;
  };
  const playable = playableCharacters(save);
  const chips = `<div class="glc-chips">
    ${ROSTER.map((c) => {
      const locked = !playable.includes(c);
      return `<button class="glc-chip ${who === c ? 'on' : ''} ${locked ? 'locked' : ''}" data-who="${c}" data-tip="${locked ? 'Pas encore débloqué' : esc(CHARACTERS[c].name)}"><img src="${asset(skinSprite(CHARACTERS[c].dex[0]))}" alt=""><span>${locked ? '???' : esc(CHARACTERS[c].name)}</span></button>`;
    }).join('')}
    <button class="glc-chip ${who === 'neutres' ? 'on' : ''}" data-who="neutres"><span>Neutres</span></button>
    <button class="glc-chip ${who === 'ennemis' ? 'on' : ''}" data-who="ennemis"><span>Ennemis</span></button>
    <button class="glc-chip ${who === 'dominants' ? 'on' : ''}" data-who="dominants"><span>Dominants</span></button>
    <button class="glc-chip ${who === 'gardiens' ? 'on' : ''}" data-who="gardiens"><span>Gardiens</span></button>
  </div>`;
  if (who === 'neutres') {
    return `${chips}<p class="gl-note">Tous les Pokémon peuvent les apprendre : elles apparaissent parfois en récompense et au Marché Kecleon.</p>
      <div class="deck-grid gl-cards">${neutralPool().filter((d) => !d.skin).map((d) => fc(d)).join('')}${allCards().filter((d) => d.character === 'normal' && d.special && d.id.startsWith('lac-')).map((d) => `<div class="collect">${fc(d)}<span class="tag celebi-tag">Pokémon des lacs</span></div>`).join('')}${allCards().filter((d) => d.id === 'n-deferlement-ames').map((d) => `<div class="collect">${fc(d)}<span class="tag celebi-tag">Spiritomb</span></div>`).join('')}</div>`;
  }
  if (who === 'ennemis' || who === 'dominants' || who === 'gardiens') {
    const cls = enemyClasses();
    const rank = (id: string) => (cls.gardiens.has(id) ? 'gardiens' : cls.dominants.has(id) ? 'dominants' : 'ennemis');
    const all = Object.entries(ENEMY_DEFS).filter(([id]) => rank(id) === who && !id.startsWith('champ-'));
    // un seul sprite par Pokémon (les variantes du même n° sont regroupées)
    const byDex = new Map<number, [string, EnemyDef][]>();
    for (const [id, e] of all) byDex.set(e.dex, [...(byDex.get(e.dex) ?? []), [id, e]]);
    const seenN = [...byDex.keys()].filter((d) => seen.has(d)).length;
    const label = who === 'gardiens' ? 'gardiens' : who === 'dominants' ? 'Pokémon dominants' : 'Pokémon sauvages';
    const grid = `<div class="gle-grid">${[...byDex.entries()].map(([dex, list]) => {
      const [id, e] = list[0];
      const known = seen.has(dex);
      return `<button class="gle-mon ${known ? '' : 'unknown'} ${enemySel === id ? 'on' : ''}" ${known ? `data-enemy="${id}" data-tip="${esc(e.name)}"` : 'data-tip="Pas encore croisé"'}><img src="${asset(`sprites/pokemon/front/${dex}.png`)}" alt=""></button>`;
    }).join('')}</div>`;
    const sel = enemySel && byDex.get(ENEMY_DEFS[enemySel]?.dex ?? -1);
    const detail = sel ? sel.map(([id, e]) => `<h3 class="glc-enemy"><img src="${asset(`sprites/pokemon/front/${e.dex}.png`)}" alt="">${esc(e.name)}${e.gimmick ? ` <small>· ${esc(e.gimmick.name)}</small>` : ''}</h3>
        ${e.gimmick ? `<p class="gl-note">${esc(e.gimmick.text)}</p>` : ''}
        <div class="deck-grid gl-cards">${e.moves.map((m) => { const d = copyDef(copyId(id, m.id), false); return d ? renderCard(d) : ''; }).join('')}</div>`).join('') : '<p class="gl-note">Clique sur un Pokémon pour voir ses capacités.</p>';
    return `${chips}<p class="gl-note">Les capacités des ${label} que tu as croisés (${seenN} / ${byDex.size}). Gribouille peut les copier.</p>
      ${grid}
      <div class="gle-detail">${detail}</div>
      ${who === 'gardiens' ? `<h3>Malédictions et cartes de gardien</h3>
      <div class="deck-grid gl-cards">${CURSES.map((id) => fc(cardDef(id))).join('')}${allCards().filter((d) => d.onDraw && !CURSES.includes(d.id)).map((d) => fc(d)).join('')}</div>` : ''}
      ${who === 'ennemis' ? `<h3 class="glc-enemy"><img src="${asset('sprites/pokemon/front/441.png')}" alt="">Pijako (Guilde de Grodoudou)</h3>
      <div class="deck-grid gl-cards">${PIJAKO_CARDS.map((id) => fc(cardDef(id))).join('')}</div>` : ''}`;
  }
  const c = who;
  if (!playable.includes(c)) return `${chips}<p class="gl-note">Débloque ce Pokémon pour voir ses cartes.</p>`;
  const skins = SKINS[c] ?? [];
  const skinChips = `<div class="glc-skins">
    <button class="glc-skin ${!skinSel ? 'on' : ''}" data-skinsel="">Normal</button>
    ${skins.map((k) => `<button class="glc-skin ${skinSel === k.id ? 'on' : ''}" data-skinsel="${k.id}"><img src="${asset(skinSprite(k.dex?.[0] ?? CHARACTERS[c].dex[0], k.id))}" alt="">${esc(k.name)}</button>`).join('')}
  </div>`;
  if (skinSel) {
    const k = skins.find((x) => x.id === skinSel)!;
    const base = new Set(CHARACTERS[c].starterDeck);
    const ids = [...new Set([...(k.cards ?? []), ...(k.deck ?? []), ...(k.firstCard ? [k.firstCard] : []), ...(k.extraCards ?? [])])].filter((id) => !base.has(id) && ((k.cards ?? []).includes(id) || !Object.values(UNLOCKS[c] ?? {}).flat().includes(id)));
    const typeCards = k.typeCards?.length ? allCards().filter((d) => d.character === 'normal' && k.typeCards!.includes(d.pokeType) && d.rarity !== 'depart') : [];
    return `${chips}${skinChips}
      <p class="gl-note"><b>${esc(k.name)}</b> — ${esc(k.goalText)}</p>
      ${ids.length ? `<h3>Cartes de départ du skin</h3><div class="deck-grid gl-cards">${ids.map((id) => fc(cardDef(id))).join('')}</div>` : ''}
      ${allCards().some((d) => d.skin === k.id) ? `<h3>Cartes obtenables seulement avec ce skin</h3><div class="deck-grid gl-cards">${allCards().filter((d) => d.skin === k.id && d.rarity !== 'depart' && !d.eeveeForm).map((d) => fc(d)).join('')}</div>` : ''}
      ${k.id === 'eclipse' ? ([['mentali', 'Mentali Solaire', 196], ['noctali', 'Noctali Lunaire', 197]] as const).map(([f, name, dex]) => `<h3 class="glc-enemy"><img src="${asset(skinSprite(dex, 'eclipse'))}" alt="">${name} <small>· cartes obtenables une fois évolué</small></h3>
        <div class="deck-grid gl-cards">${allCards().filter((d) => d.skin === k.id && d.eeveeForm === f).map((d) => fc(d)).join('')}</div>`).join('') : ''}
      ${typeCards.length ? `<h3>Cartes de type ${k.typeCards!.map((t) => TYPE_LABELS[t]).join(', ')} qu'il peut apprendre</h3><div class="deck-grid gl-cards">${typeCards.map((d) => fc(d)).join('')}</div>` : ''}
      ${!ids.length && !typeCards.length && !allCards().some((d) => d.skin === k.id) ? '<p class="gl-note">Ce skin garde les mêmes cartes que le Pokémon de base.</p>' : ''}
`;
  }
  const lvl = characterLevel(save, c);
  const levelOf = new Map<string, number>();
  for (const [l, ids] of Object.entries(UNLOCKS[c] ?? {})) for (const id of ids) levelOf.set(id, Number(l));
  const order = ['depart', 'commune', 'peu-commune', 'rare', 'legendaire'];
  const champIds = new Set([...championCards(c), ...nuitCards(c), ...rushCards(c)]);
  // Les cartes propres à un skin sont rangées sous ce skin, pas avec le Pokémon de base
  const skinOnly = new Set((SKINS[c] ?? []).flatMap((k) => [...(k.cards ?? []), ...(k.deck ?? []), ...(k.firstCard ? [k.firstCard] : []), ...(k.extraCards ?? [])])
    .filter((id) => !CHARACTERS[c].starterDeck.includes(id) && !Object.values(UNLOCKS[c] ?? {}).flat().includes(id)));
  const cards = allCards().filter((d) => d.character === c && d.id !== 'duo-decharge-synchro' && !skinOnly.has(d.id) && !d.skin && !PIJAKO_CARDS.includes(d.id) && !champIds.has(d.id))
    .sort((a, b) => Number(!!a.special) - Number(!!b.special) || (levelOf.get(a.id) ?? 0) - (levelOf.get(b.id) ?? 0) || order.indexOf(a.rarity) - order.indexOf(b.rarity));
  const unlocked = cards.filter((d) => (levelOf.get(d.id) ?? 0) <= lvl).length;
  const cell = (d: CardDef): string => {
      const need = levelOf.get(d.id) ?? 0;
      const locked = need > lvl;
      // Étiquettes : « Départ » seulement pour le deck de départ, « Bénédiction de Célébi » seulement pour la carte signature
      const tag = locked ? `<span class="lock">Niveau ${need}</span>`
        : SIGNATURE_CARDS[c] === d.id ? '<span class="tag celebi-tag">Bénédiction de Célébi</span>'
        : d.id === 'mun-mue-innee' ? '<span class="tag celebi-tag">Photo Encadrée</span>'
        : d.rarity === 'depart' || CHARACTERS[c].starterDeck.includes(d.id) ? '<span class="tag">Départ</span>' : '';
      return `<div class="collect ${locked ? 'locked' : ''}">${fc(d)}${tag}</div>`;
  };
  const note = `<p class="gl-note">${unlocked} / ${cards.length} cartes débloquées (niveau ${lvl}). Gagne de l'EXP en fin de run pour en débloquer de nouvelles dans les récompenses.</p>`;
  const extraSection = (title: string, ok: boolean, how: string, ids: string[], lock: string): string => !ids.length ? '' : `<h3 class="glc-enemy">${title} <small>· ${ok ? 'débloquées : elles apparaissent dans les récompenses de tous les modes' : how}</small></h3>
    <div class="deck-grid gl-cards">${ids.map((id) => `<div class="collect ${ok ? '' : 'locked'}">${fc(cardDef(id))}${ok ? '' : `<span class="lock">${lock}</span>`}</div>`).join('')}</div>`;
  // Cartes de Champion : débloquées en gagnant le Tournoi des Champions avec ce Pokémon
  const won = tournoiWon(save, c);
  const ruban = RELIC_DEFS[championRelic(c) ?? ''];
  const champ = (!championCards(c).length && !ruban ? '' : `<h3 class="glc-enemy">🏆 Cartes de Champion <small>· ${won ? 'débloquées : elles apparaissent dans les récompenses de tous les modes' : 'gagne le Tournoi des Champions avec ce Pokémon pour les débloquer'}${ruban ? ` · Ruban : <b>${esc(ruban.name)}</b> — ${esc(ruban.text)}` : ''}</small></h3>
    <div class="deck-grid gl-cards">${championCards(c).map((id) => `<div class="collect ${won ? '' : 'locked'}">${fc(cardDef(id))}${won ? '' : '<span class="lock">Tournoi</span>'}</div>`).join('')}</div>`)
    + extraSection('🌑 Cartes de la Nuit Noire', nuitWon(save, c), 'vaincs Éthernatos dans la Nuit Noire avec ce Pokémon pour les débloquer', nuitCards(c), 'Nuit Noire')
    + extraSection('⏱️ Cartes du Boss Rush', rushWon(save, c), 'remporte le Boss Rush avec ce Pokémon pour les débloquer', rushCards(c), 'Boss Rush');
  // Évoli : ses propres cartes, puis les cartes de chaque évolution
  if (c === 'evoli') {
    return `${chips}${skinChips}${note}
      <h3>Évoli</h3><div class="deck-grid gl-cards">${cards.filter((d) => !d.eeveeForm).map(cell).join('')}</div>
      ${EEVEE_EVOS.map((e) => `<h3 class="glc-enemy"><img src="${asset(`sprites/pokemon/front/${e.dex}.png`)}" alt="">${e.name} <small>· ${esc(e.talent.name)} : ${esc(e.talent.text)}</small></h3>
        <div class="deck-grid gl-cards">${cards.filter((d) => d.eeveeForm === e.id).map(cell).join('')}</div>`).join('')}${champ}`;
  }
  return `${chips}${skinChips}${note}
    <div class="deck-grid gl-cards">${cards.map(cell).join('')}</div>${champ}`;
}

/** Écran Sauvegarde : sauvegarde automatique, export / import d'un fichier. */
export function renderSaveScreen(root: HTMLElement, info: { hasRun: string | null; onExport: () => void; onImport: (text: string) => void; onBack: () => void }): void {
  root.innerHTML = `
    <div class="glossary save-screen">
      <div class="gl-head"><button class="btn gl-back">← Retour</button><h1>Sauvegarde</h1></div>
      <div class="gl-body save-body">
        <p><b>La sauvegarde est automatique.</b> Ta progression (niveaux, cartes débloquées, Pokémon jouables, Glossaire)
        et ta run en cours sont enregistrées à chaque étape. Ferme le jeu quand tu veux : tu reprendras là où tu t'étais arrêté.</p>
        <p class="save-run">${info.hasRun ? `Run en cours : <b>${esc(info.hasRun)}</b>` : 'Aucune run en cours.'}</p>
        <div class="row">
          <button class="btn primary s-export">Exporter un fichier de sauvegarde</button>
          <label class="btn s-import">Importer un fichier<input type="file" accept=".json,application/json" hidden></label>
        </div>
        <p class="gl-note">Le fichier sert de copie de secours, ou pour continuer sur un autre ordinateur ou un autre navigateur.</p>
      </div>
    </div>`;
  root.querySelector('.gl-back')!.addEventListener('click', info.onBack);
  root.querySelector('.s-export')!.addEventListener('click', info.onExport);
  root.querySelector<HTMLInputElement>('.s-import input')!.addEventListener('change', async (ev) => {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (f) info.onImport(await f.text());
  });
}

/** Historique : les 5 dernières parties, avec le résultat, les Pokémon du dernier combat et le deck. */
function historyHtml(save: SaveData, openDeck: number, gallery = false, rush = false): string {
  const list = gallery ? save.tournoiGallery ?? [] : rush ? save.rushHistory ?? [] : save.history ?? [];
  if (rush && !list.length) return '<p class="gl-note">Aucune run de Boss Rush terminée pour l\'instant. Tes 10 dernières runs apparaîtront ici, avec leur score et leur chrono.</p>';
  if (gallery && !list.length) return '<p class="gl-note">Aucune victoire au Tournoi des Champions pour l\'instant. Chaque Pokémon qui remporte le tournoi entre dans cette galerie, avec son deck gagnant.</p>';
  if (!list.length) return '<p class="gl-note">Aucune partie terminée pour l\'instant. Tes 5 dernières parties apparaîtront ici.</p>';
  return `<p class="gl-note">${rush ? `${list.length > 1 ? `Tes ${list.length} dernières runs de Boss Rush` : 'Ta dernière run de Boss Rush'} (la plus récente en haut). L'onglet garde les 10 dernières.` : gallery ? `Tes ${list.length} victoire${list.length > 1 ? 's' : ''} au Tournoi des Champions. Le plus récent est le Champion en titre qui t'attend au prochain tournoi.` : `${list.length > 1 ? `Tes ${list.length} dernières parties (la plus récente en haut).` : 'Ta dernière partie.'} L'historique garde les 5 dernières.`}</p>
    <div class="hist-list">${list.map((r, i) => {
      const dex = CHARACTERS[r.character].dex[Math.min(r.act, CHARACTERS[r.character].dex.length) - 1] ?? CHARACTERS[r.character].dex[0];
      const date = new Date(r.date).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      const counts = new Map<string, { id: string; up: boolean; n: number }>();
      for (const c of r.deck) { const k = c.id + (c.up ? '+' : ''); const e = counts.get(k); if (e) e.n++; else counts.set(k, { ...c, n: 1 }); }
      return `<div class="hist-run ${r.victory ? 'win' : 'lose'} ${gallery && i === 0 ? 'holder' : ''}">
        <div class="hist-top">
          <img class="hist-sprite" src="${asset(skinSprite(dex, r.skin))}" alt="">
          <div class="hist-main">
            <div class="hist-title">${gallery ? `${i === 0 ? '👑 Champion en titre' : '🏆 Champion'} · ${esc(r.form)}${r.skin ? ` <small>(${esc(SKINS[r.character]?.find((k) => k.id === r.skin)?.name ?? r.skin)})</small>` : ''}` : `${r.victory ? '🏆 Victoire' : '💀 Défaite'} · ${esc(r.form)}${r.coopWith ? ` <small class="hist-coop">🤝 avec ${esc(r.coopWith)}</small>` : ''}`}</div>
            ${rush ? `<div class="hist-rush"><span>Score <b>${r.rushScore !== undefined ? r.rushScore.toLocaleString('fr-FR') : '—'}</b></span><span>⏱ <b>${r.rushTime ? fmtChrono(r.rushTime) : '—'}</b></span><span>Étape <b>${r.victory ? RUSH_STEPS.length : Math.min(RUSH_STEPS.length, (r.rushStep ?? r.floor) + 1)} / ${RUSH_STEPS.length}</b></span></div>` : ''}
            <div class="hist-sub">${date} · ${gallery ? 'Tournoi des Champions' : rush ? 'Boss Rush · Colonnes Lances' : `étage ${r.floor} · ${esc(r.zone)}`} · ${r.deck.length} cartes · ${r.maxHp} PV max · +${r.exp} EXP</div>
            <div class="hist-killer">${r.victory ? 'Dernier adversaire :' : 'Mis K.O. par :'} ${r.killedBy.map((k) => `<span><img src="${asset(`sprites/pokemon/front/${k.dex}.png`)}" alt="">${esc(k.name)}</span>`).join('') || '—'}</div>
          </div>
          <button class="btn small hist-deck-btn" data-i="${i}">${openDeck === i ? 'Masquer le deck' : 'Voir le deck'}</button>
        </div>
        <div class="hist-items">${r.relics.map((id) => relicIcon(id)).join('')}${r.berries.map((id) => berryIcon(id)).join('')}</div>
        ${openDeck === i ? `<div class="hist-deck">${[...counts.values()].map((c) => `<div class="hist-card">${renderCard(cardDef(c.id, c.up))}${c.n > 1 ? `<b class="hist-n">×${c.n}</b>` : ''}</div>`).join('')}</div>` : ''}
      </div>`;
    }).join('')}</div>`;
}

/** Boss Rush : meilleur score et meilleur chrono (en victoire) de chaque Pokémon. */
/** Statistiques : victoires par Pokémon, cartes les plus jouées, Pokémon les plus coriaces, gardiens vaincus. */
function statsHtml(save: SaveData): string {
  const ps = save.playStats;
  const life = save.stats ?? {};
  const sum = (k: string) => Object.values(life).reduce((a, st) => a + ((st as Record<string, number> | undefined)?.[k] ?? 0), 0);
  const chars = (Object.keys(CHARACTERS) as CharacterId[]).filter((c) => ps?.chars[c]?.runs || life[c]?.combats);
  const runs = Object.values(ps?.chars ?? {}).reduce((a, c) => a + (c?.runs ?? 0), 0);
  const wins = Object.values(ps?.chars ?? {}).reduce((a, c) => a + (c?.wins ?? 0), 0);
  const pct = (w: number, n: number) => (n ? Math.round((w / n) * 100) : 0);
  const tile = (icon: string, v: string | number, label: string) => `<div class="st-tile"><span class="st-ic">${icon}</span><b>${v}</b><small>${label}</small></div>`;
  const tiles = `<div class="st-tiles">
    ${tile('🎮', runs, 'parties jouées')}
    ${tile('🏆', wins, 'victoires')}
    ${tile('📈', `${pct(wins, runs)} %`, 'de victoires')}
    ${tile('⚔️', sum('combats') + sum('elites') + sum('bosses'), 'combats gagnés')}
    ${tile('👑', sum('bosses'), 'gardiens vaincus')}
    ${tile('✨', sum('shinies'), 'chromatiques vaincus')}
  </div>`;
  if (!chars.length) return `${tiles}<p class="gl-note">Termine une partie pour voir tes statistiques ici.</p>`;
  const rows = chars.map((c) => {
    const p = ps?.chars[c] ?? { runs: 0, wins: 0, best: 0 };
    const l = life[c] ?? {};
    const r = pct(p.wins, p.runs);
    return `<div class="st-row">
      <img src="${asset(skinSprite(CHARACTERS[c].dex[0]))}" alt="">
      <b class="st-name">${esc(CHARACTERS[c].name)}</b>
      <span class="st-bar" data-tip="${p.wins} victoire${p.wins > 1 ? 's' : ''} sur ${p.runs} partie${p.runs > 1 ? 's' : ''}"><i style="width:${r}%"></i><em>${p.runs ? `${r} %` : '—'}</em></span>
      <span>${p.wins} / ${p.runs}</span>
      <span data-tip="Meilleur étage atteint">🗼 ${p.best || '—'}</span>
      <span data-tip="Combats gagnés">⚔️ ${(l.combats ?? 0) + (l.elites ?? 0) + (l.bosses ?? 0)}</span>
      <span data-tip="Gardiens vaincus">👑 ${l.bosses ?? 0}</span>
    </div>`;
  }).join('');
  const topCards = Object.entries(ps?.cards ?? {}).filter(([id]) => { try { return !!cardDef(id); } catch { return false; } }).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const killers = Object.entries(ps?.killers ?? {}).sort((a, b) => b[1].n - a[1].n).slice(0, 5);
  const bosses = Object.entries(ps?.bosses ?? {}).filter(([id]) => ENEMY_DEFS[id]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const modeName: Record<string, string> = { ascension: 'Ascension', rush: 'Boss Rush', tournoi: 'Tournoi', nuit: 'Nuit Noire', jour: 'Run du jour' };
  const modes = Object.entries(ps?.modes ?? {}).filter(([m]) => modeName[m]);
  const mon = (name: string, dex: number, n: number, unit: string) => `<div class="st-mon"><img src="${asset(`sprites/pokemon/front/${dex}.png`)}" alt=""><b>${esc(name)}</b><small>${n} ${unit}</small></div>`;
  return `${tiles}
    <h3>Par Pokémon</h3><div class="st-table">${rows}</div>
    ${topCards.length ? `<h3>Cartes les plus jouées</h3><div class="st-cards">${topCards.map(([id, n], i) => `<div class="st-card"><span class="st-rank">${i + 1}</span>${renderCard(cardDef(id))}<b>${n} fois</b></div>`).join('')}</div>` : ''}
    <div class="st-cols">
      ${killers.length ? `<div><h3>Les plus coriaces</h3><p class="gl-note">Les Pokémon qui t'ont le plus souvent mis K.O.</p><div class="st-mons">${killers.map(([name, k]) => mon(name, k.dex, k.n, k.n > 1 ? 'défaites' : 'défaite')).join('')}</div></div>` : ''}
      ${bosses.length ? `<div><h3>Gardiens vaincus</h3><p class="gl-note">Ceux que tu as calmés le plus souvent.</p><div class="st-mons">${bosses.map(([id, n]) => mon(ENEMY_DEFS[id].name, ENEMY_DEFS[id].dex, n, 'fois')).join('')}</div></div>` : ''}
      ${modes.length ? `<div><h3>Par mode</h3><div class="st-modes">${modes.map(([m, v]) => `<div class="st-mode"><b>${modeName[m]}</b><span>${v.wins} / ${v.runs}</span><small>${pct(v.wins, v.runs)} % de victoires</small></div>`).join('')}</div></div>` : ''}
    </div>
    ${ps ? `<p class="gl-note">Parties et cartes jouées comptées depuis le ${new Date(ps.since).toLocaleDateString('fr-FR')} ; combats et gardiens depuis le début.</p>` : '<p class="gl-note">Les parties et les cartes jouées seront comptées à partir de ta prochaine partie.</p>'}`;
}

function rushRecordsHtml(save: SaveData): string {
  const best = save.rushBest ?? {};
  const chars = (Object.keys(CHARACTERS) as CharacterId[]).filter((c) => best[c]);
  if (!chars.length) return '';
  const topScore = Math.max(...chars.map((c) => best[c]!.score));
  const times = chars.map((c) => best[c]!.time).filter((t): t is number => !!t);
  const topTime = times.length ? Math.min(...times) : 0;
  return `<h3>Records par Pokémon</h3>
    <div class="rush-records">${chars.map((c) => {
      const b = best[c]!;
      const ch = CHARACTERS[c];
      return `<div class="rush-rec">
        <img src="${asset(skinSprite(ch.dex[0], b.scoreSkin))}" alt="">
        <div class="rush-rec-main">
          <b>${esc(ch.name)}</b>
          <span class="${b.score === topScore ? 'top' : ''}">🏅 ${b.score.toLocaleString('fr-FR')} pts</span>
          <span class="${b.time && b.time === topTime ? 'top' : ''}">⏱ ${b.time ? fmtChrono(b.time) : '<i>pas encore de victoire</i>'}</span>
          <small>${b.wins} victoire${b.wins > 1 ? 's' : ''} / ${b.runs} run${b.runs > 1 ? 's' : ''}</small>
        </div>
      </div>`;
    }).join('')}</div>
    <p class="gl-note rush-formula">Score : 150 par dominant, 400 par gardien ; en cas de victoire, +1 000 pour Palkia, +10 par PV restant et un bonus de rapidité (1 point par seconde sous 40 minutes).</p>
    <h3>Dernières runs</h3>`;
}

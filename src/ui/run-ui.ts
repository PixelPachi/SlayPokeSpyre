// Éléments communs aux écrans d'une run : barre du haut et fenêtre du deck.
import { BERRY_DEFS } from '../data/berries';
import { ASC_LEVELS } from '../data/ascension';
import type { Card } from '../core/model';
import type { Run } from '../core/run';
import { fmtChrono } from '../core/run';
import { cardDef } from '../data/cards';
import { relicDef } from '../data/relics';
import { asset } from './util';
import { renderCard, upDiff } from './card';
import { esc } from './util';
import { CHARACTERS } from '../data/characters';
import { skinDef, skinSprite } from '../data/skins';

/** Sprites du héros pour les scènes (Posipi et Négapi ensemble tant qu'ils ne sont pas fusionnés). */
export function heroImgs(run: Run, cls: string): string {
  if (run.character === 'duo' && !run.duoFused) {
    return [311, 312].map((dex, i) => `<img class="${cls} duo-hero ${i ? 'duo-b' : 'duo-a'}" src="${asset(skinSprite(dex, run.skin))}" alt="">`).join('');
  }
  return `<img class="${cls}" src="${asset(skinSprite(run.form.dex, run.skin))}" alt="">`;
}

/** Talent (passif) du Pokémon joué, en tenant compte du skin (et des shiny). */
/** Porygon-Z : le Disque Étrange devient un talent. */
export const CODE_DOUTEUX = { name: 'Code Douteux', text: '+1 PA à chaque tour. Chaque tour, une carte au hasard de ta main est Glitchée tant qu’elle reste en main, mais toujours en mieux : valeurs supérieures, coût qui ne monte pas.' };

export function talentOf(run: Run): { name: string; text: string } {
  return skinDef(run.character, run.skin)?.talent ?? CHARACTERS[run.character].talent;
}

export function topbar(run: Run, label: string, hp = run.hp, duo?: { posipi: number; negapi: number; maxes: Record<'posipi' | 'negapi', number> }): string {
  if (!duo && run.duoHp && hp === run.hp) { run.syncDuo(); duo = { ...run.duoHp, maxes: { posipi: run.duoMaxOf('posipi'), negapi: run.duoMaxOf('negapi') } }; }
  return `
    <div class="topbar">
      <span class="tb-name">${esc(run.form.name)}</span>
      <span class="tb-talent" data-tip="<b>Talent — ${esc(talentOf(run).name)}</b><br>${esc(talentOf(run).text)}">✦ ${esc(talentOf(run).name)}</span>${run.character === 'porygon' && run.porygonStage === 2 ? `<span class="tb-talent" data-tip="<b>Deuxième talent — ${esc(CODE_DOUTEUX.name)}</b><br>${esc(CODE_DOUTEUX.text)}">✦ ${esc(CODE_DOUTEUX.name)}</span>` : ''}${run.relics.includes('ame-apaisee') ? '<span class="tb-talent" data-tip="<b>Deuxième talent — Âme Apaisée</b><br>Chaque carte piochée pendant ton tour inflige 5 dégâts à tous les ennemis.">✦ Âme Apaisée</span>' : ''}
      ${duo ? `<span class="tb-hp" data-tip="Points de vie de Posipi et Négapi (0 = K.O. jusqu’au prochain Centre Pokémon, soin d’événement ou acte)">Posipi ${duo.posipi}/${duo.maxes.posipi} · Négapi ${duo.negapi}/${duo.maxes.negapi}</span>` : `<span class="tb-hp" data-tip="Points de vie">PV ${hp}/${run.maxHp}</span>`}
      <span class="tb-money" data-tip="Pokédollars : à dépenser au Marché Kecleon">${run.money} ₽</span>
      <span class="tb-zone">${esc(label)}</span>
      ${run.mode === 'rush' ? `<span class="tb-chrono" data-tip="Chrono du Boss Rush (en pause quand le jeu est caché)">⏱ ${fmtChrono(run.rushTime ?? 0)}</span>` : ''}
      ${run.mode === 'tournoi' ? '' : `<span class="tb-floor" data-tip="Étage de la Tour du Temps">Étage ${run.floor}</span>`}
      ${run.ascension ? `<span class="tb-asc" data-tip="${esc(`<b>Ascension ${run.ascension}</b><br>${ASC_LEVELS.filter((l) => l.n <= run.ascension).map((l) => `${l.n}. ${l.text}`).join('<br>')}`)}">A${run.ascension}</span>` : ''}
      <button class="tb-deck" data-tip="Voir ton deck">Deck ${run.deck.length}</button>
      <span class="tb-berries">${berrySlots(run)}</span>
      <button class="tb-log" data-tip="Historique du combat">📜</button>
      <button class="tb-sound" data-tip="Réglages : son, vitesse, confort">⚙️</button>
      <button class="tb-menu" data-tip="Menu : sauvegarder et quitter">☰</button>
    </div>
    <div class="tb-relics relic-tray ${run.duoHp && !run.duoFused ? 'duo-tray' : ''}">${relicTrayHtml(run)}</div>`;
}

/** Objets tenus de la barre du haut. Duo : deux boîtes, rouge pour Posipi et bleue pour Négapi (les objets sans porteur agissent pour les deux). */
export function relicTrayHtml(run: Run): string {
  const note = (id: string) => (id === 'capsule-memoire' ? `<br><i>Contient : ${run.capsule ? esc(cardDef(run.capsule.defId, run.capsule.upgraded).name) : 'rien'}</i>` : '');
  if (!run.duoHp || run.duoFused) return run.relics.map((id) => relicIcon(id, '', note(id))).join('');
  const own = (s?: string) => run.relics.filter((id) => run.relicOwner[id] === s);
  const shared = run.relics.filter((id) => !run.relicOwner[id]);
  const box = (side: 'posipi' | 'negapi', label: string) => `<span class="duo-box ${side}" data-tip="Objets tenus par ${label} (ils n'agissent que quand ${label} est en première ligne)">${own(side).map((id) => relicIcon(id)).join('') || '<i class="duo-box-empty">—</i>'}</span>`;
  return `${shared.length ? `<span class="duo-box shared" data-tip="Objets sans porteur : ils agissent pour les deux">${shared.map((id) => relicIcon(id)).join('')}</span>` : ''}${box('posipi', 'Posipi')}${box('negapi', 'Négapi')}`;
}

/** Les 3 emplacements de baies (cliquer une baie : voir son effet ou la jeter). */
export function berrySlots(run: Run): string {
  return Array.from({ length: run.maxBerries }, (_, i) => {
    const id = run.berries[i];
    if (!id) return '<span class="berry-slot empty" data-tip="Emplacement de baie vide"></span>';
    return `<button class="berry-slot" data-berry-index="${i}">${berryIcon(id)}</button>`;
  }).join('');
}

export function berryIcon(id: string, cls = ''): string {
  const b = BERRY_DEFS[id];
  return `<img class="berry-icon ${cls}" src="${asset(`sprites/items/${b.sprite}.png`)}" alt="${esc(b.name)}"
    data-tip="<b>${esc(b.name)}</b><br>${b.text ? esc(b.text) : '<i>Effet à venir.</i>'}">`;
}

/** Grand affichage d'une baie (récompense, boutique). */
export function berryCard(id: string, extra = ''): string {
  const b = BERRY_DEFS[id];
  return `
    <div class="relic-card berry-card rarity-${b.rarity}">
      <img src="${asset(`sprites/items/${b.sprite}.png`)}" alt="">
      <div><b>${esc(b.name)}</b><span>${b.text ? esc(b.text) : 'Effet à venir.'}</span>${extra}</div>
    </div>`;
}

/** Icône d'un objet tenu avec son infobulle. */
export function relicIcon(id: string, cls = '', note = ''): string {
  const r = relicDef(id);
  return `<img class="relic-icon ${cls}" data-relic="${id}" src="${asset(`sprites/items/${r.sprite}.png`)}" alt="${esc(r.name)}"
    data-tip="<b>${esc(r.name)}</b>${r.rarity === 'depart' ? ' (objet de départ)' : ''}<br>${esc(r.text)}${note}">`;
}

/** Grand affichage d'un objet tenu (récompense, boutique, fin de run). */
export function relicCard(id: string, extra = ''): string {
  const r = relicDef(id);
  return `
    <div class="relic-card rarity-${r.rarity}" data-relic="${id}">
      <img src="${asset(`sprites/items/${r.sprite}.png`)}" alt="">
      <div><b>${esc(r.name)}</b><span>${esc(r.text)}</span>${extra}</div>
    </div>`;
}

export interface DeckPickOptions {
  /** Cartes Usurpées (Zorua) : affichées avec le cadre violet. */
  usurped?: Set<number>;
  /** Garder l'ordre donné (Œil Spectral : la pioche dans l'ordre). */
  keepOrder?: boolean;
  title: string;
  /** Cartes proposées (par défaut tout le deck). */
  cards?: Card[];
  /** Affiche la version améliorée (Centre Pokémon). */
  upgradePreview?: boolean;
  /** Sans `onPick`, la fenêtre sert juste à regarder. */
  onPick?: (uid: number) => void;
  cancelLabel?: string;
  onCancel?: () => void;
  /** Sélection de plusieurs cartes : un clic met une carte en surbrillance (un second clic l'enlève), puis un bouton valide. */
  multi?: {
    count: number; confirmLabel: string; onConfirm: (uids: number[]) => void;
    /** Peut-on ajouter cette carte à la sélection actuelle ? (les autres sont grisées) */
    allowed?: (selected: number[], uid: number) => boolean;
    /** Texte du titre selon la sélection actuelle. */
    title?: (selected: number[]) => string;
  };
}

/** Fenêtre qui montre des cartes du deck ; un clic sur une carte la choisit. */
export function openDeckOverlay(host: HTMLElement, o: DeckPickOptions, run: Run): void {
  const all = [...(o.cards ?? run.deck)];
  let cards = all;
  // Tri et filtres de la vue du deck
  let sort = o.keepOrder ? 'ordre' : 'nom';
  let cat = '';
  let up = false;
  const flags = new Set<string>();
  const RAR: Record<string, number> = { depart: 0, commune: 1, 'peu-commune': 2, rare: 3, legendaire: 4 };
  const apply = () => {
    let list = all.filter((c) => {
      const d = cardDef(c.defId, c.upgraded);
      if (cat && d.category !== cat) return false;
      if (flags.has('up') && !c.upgraded) return false;
      if (flags.has('ench') && !d.enchants?.length) return false;
      if (flags.has('chroma') && !d.chroma) return false;
      return true;
    });
    const key = (c: typeof all[number]) => cardDef(c.defId, c.upgraded);
    const byName = (a: typeof all[number], b: typeof all[number]) => key(a).name.localeCompare(key(b).name);
    if (sort === 'nom') list = list.sort(byName);
    if (sort === 'cout') list = list.sort((a, b) => (key(a).xCost ? 99 : key(a).cost) - (key(b).xCost ? 99 : key(b).cost) || byName(a, b));
    if (sort === 'type') list = list.sort((a, b) => key(a).pokeType.localeCompare(key(b).pokeType) || byName(a, b));
    if (sort === 'categorie') list = list.sort((a, b) => key(a).category.localeCompare(key(b).category) || byName(a, b));
    if (sort === 'rarete') list = list.sort((a, b) => (RAR[key(b).rarity] ?? 0) - (RAR[key(a).rarity] ?? 0) || byName(a, b));
    cards = list;
  };
  apply();
  const sel: number[] = [];
  const multiCls = (uid: number) => !o.multi ? '' : sel.includes(uid) ? 'pickable multi-on' : sel.length >= o.multi.count || (o.multi.allowed && !o.multi.allowed(sel, uid)) ? 'multi-off' : 'pickable';
  const gridHtml = () => cards.length
    ? cards.map((c) => renderCard(cardDef(c.defId, up || c.upgraded), { uid: c.uid, frame: o.usurped?.has(c.uid) ? 'usurpee' : undefined, classes: o.multi ? multiCls(c.uid) : o.onPick ? 'pickable' : up && !c.upgraded ? 'preview-up' : '' })).join('')
    : '<p class="deck-empty">Aucune carte ne correspond à ces filtres.</p>';
  const chip = (k: string, label: string, on: boolean, attr: string) => `<button class="deck-chip ${on ? 'on' : ''}" data-${attr}="${k}">${label}</button>`;
  const tools = () => `
      <select class="deck-sort">${[...(o.keepOrder ? [['ordre', 'Ordre de pioche']] : []), ['nom', 'Nom'], ['cout', 'Coût'], ['type', 'Type'], ['categorie', 'Catégorie'], ['rarete', 'Rareté']].map(([k, l]) => `<option value="${k}" ${k === sort ? 'selected' : ''}>Trier : ${l}</option>`).join('')}</select>
      ${chip('', 'Toutes', cat === '', 'cat')}${chip('attaque', 'Attaques', cat === 'attaque', 'cat')}${chip('technique', 'Techniques', cat === 'technique', 'cat')}${chip('talent', 'Talents', cat === 'talent', 'cat')}${chip('statut', 'Statuts', cat === 'statut', 'cat')}
      <span class="deck-sep"></span>
      ${chip('up', '+ Améliorées', flags.has('up'), 'flag')}${chip('ench', '✦ Enchantées', flags.has('ench'), 'flag')}${chip('chroma', '🌈 Chromatiques', flags.has('chroma'), 'flag')}
      <span class="deck-count">${cards.length} / ${all.length}</span>`;
  const redraw = () => { apply(); el.querySelector('.deck-tools')!.innerHTML = tools(); el.querySelector('.deck-grid')!.innerHTML = gridHtml(); };
  const el = document.createElement('div');
  el.className = 'overlay deck-overlay';
  el.innerHTML = `
    <div class="deck-panel">
      <h2>${esc(o.multi?.title?.(sel) ?? o.title)}</h2>
      ${o.onPick || o.multi ? '' : '<label class="deck-up-toggle"><input type="checkbox"> Voir les versions améliorées</label>'}
      ${all.length > 1 ? `<div class="deck-tools">${tools()}</div>` : ''}
      <div class="deck-grid">${gridHtml()}</div>
      <div class="deck-actions">${o.multi ? `<button class="btn primary multi-ok" disabled>${esc(o.multi.confirmLabel)} (0/${o.multi.count})</button>` : ''}<button class="btn close">${esc(o.cancelLabel ?? 'Fermer')}</button></div>
    </div>`;
  host.appendChild(el);
  const refreshMulti = () => {
    if (!o.multi) return;
    el.querySelector('.deck-grid')!.innerHTML = gridHtml();
    const ok = el.querySelector<HTMLButtonElement>('.multi-ok')!;
    ok.disabled = sel.length !== o.multi.count;
    ok.textContent = `${o.multi.confirmLabel} (${sel.length}/${o.multi.count})`;
    if (o.multi.title) el.querySelector('.deck-panel > h2')!.textContent = o.multi.title(sel);
  };
  // Aperçu des améliorations : chaque carte montre sa version + (pour envisager un entraînement)
  el.querySelector<HTMLInputElement>('.deck-up-toggle input')?.addEventListener('change', (ev) => {
    up = (ev.target as HTMLInputElement).checked;
    el.querySelector('.deck-grid')!.innerHTML = gridHtml();
  });
  el.addEventListener('change', (ev) => {
    const t = ev.target as HTMLElement;
    if (t.classList.contains('deck-sort')) { sort = (t as HTMLSelectElement).value; redraw(); }
  });
  el.addEventListener('click', (ev) => {
    const t = ev.target as HTMLElement;
    const ch = t.closest<HTMLElement>('.deck-chip');
    if (ch) {
      if (ch.dataset.cat !== undefined) cat = ch.dataset.cat;
      if (ch.dataset.flag) { const k = ch.dataset.flag; if (flags.has(k)) flags.delete(k); else flags.add(k); }
      return redraw();
    }
    // Amélioration : on montre la carte de base à gauche et sa version améliorée à droite avant de confirmer
    if (t.closest('.up-confirm')) {
      const uid = Number((t.closest('.up-compare') as HTMLElement).dataset.uid);
      el.remove();
      return o.onPick?.(uid);
    }
    if (t.closest('.up-other')) { el.querySelector('.up-compare')?.remove(); return; }
    if (t.closest('.up-compare')) return;
    const card = t.closest<HTMLElement>('.card');
    if (card && o.onPick && o.upgradePreview) {
      const c = cards.find((x) => x.uid === Number(card.dataset.uid))!;
      el.querySelector('.up-compare')?.remove();
      const box = document.createElement('div');
      box.className = 'up-compare';
      box.dataset.uid = String(c.uid);
      box.innerHTML = `<div class="up-title">Améliorer cette carte ?</div>
        <div class="up-row">
          <div class="up-col"><small>Actuelle</small>${renderCard(cardDef(c.defId, false))}</div>
          <div class="up-arrow">➜</div>
          <div class="up-col"><small>Améliorée</small>${upDiff(cardDef(c.defId, false), cardDef(c.defId, true))}</div>
        </div>
        <div class="up-actions"><button class="btn primary up-confirm">Améliorer</button><button class="btn up-other">Choisir une autre carte</button></div>`;
      el.appendChild(box);
      // Toujours centré sur ce qu'on voit, même si la liste de cartes a défilé
      const sc = [el, ...el.querySelectorAll<HTMLElement>('*')].find((x) => x !== box && !box.contains(x) && x.scrollTop > 0 && x.contains(box)) ?? (el.scrollTop > 0 ? el : null);
      if (sc) { box.style.top = `${sc.scrollTop}px`; box.style.bottom = 'auto'; box.style.height = `${sc.clientHeight}px`; }
      return;
    }
    if (o.multi && t.closest('.multi-ok')) {
      if (sel.length !== o.multi.count) return;
      el.remove();
      return o.multi.onConfirm([...sel]);
    }
    if (card && o.multi) {
      const uid = Number(card.dataset.uid);
      const i = sel.indexOf(uid);
      if (i >= 0) sel.splice(i, 1);
      else if (card.classList.contains('pickable')) sel.push(uid);
      return refreshMulti();
    }
    if (card && o.onPick) {
      el.remove();
      return o.onPick(Number(card.dataset.uid));
    }
    if (t.closest('.close') || t === el) {
      el.remove();
      o.onCancel?.();
    }
  });
}

// Tournoi des Champions : le tableau du tournoi et le vestiaire entre deux combats.
import type { Run } from '../core/run';
import type { CharacterId } from '../core/model';
import { CHARACTERS } from '../data/characters';
import { SKINS, skinSprite } from '../data/skins';
import { CHAMPION_STYLE, TOURNOI_ROUNDS, championForm } from '../data/champions';
import { allRelics } from '../data/relics';
import { topbar, openDeckOverlay, relicIcon } from './run-ui';
import { bindDeck, renderShop } from './node-views';
import { asset, esc } from './util';
import { sfx } from '../audio/audio';

type Done = () => void;

const bgVar = () => `--tournoi-bg:url('${new URL(asset('backgrounds/arene-champions.webp'), location.href).href}')`;

function foeLook(run: Run, i: number): { name: string; sprite: string; skin?: string; c: CharacterId } {
  const f = run.tournoiFoes[i];
  const form = championForm(f.character, i);
  const skin = f.skin ? SKINS[f.character]?.find((k) => k.id === f.skin) : undefined;
  const sprite = f.character === 'duo' ? 'sprites/pokemon/front/311.png' : skin ? skinSprite(form.dex, skin.id) : `sprites/pokemon/front/${form.dex}.png`;
  return { name: f.character === 'duo' ? CHARACTERS.duo.name : form.name, sprite, skin: skin?.name, c: f.character };
}

/** Le tableau : les 7 tours, le prochain adversaire et sa fiche. */
export function renderTournoiBracket(root: HTMLElement, run: Run, onFight: Done): void {
  const cur = run.tournoiRound;
  const look = foeLook(run, cur);
  const r = TOURNOI_ROUNDS[cur];
  const st = CHAMPION_STYLE[look.c];
  const slot = (i: number) => {
    const l = foeLook(run, i);
    const state = i < cur ? 'done' : i === cur ? 'next' : 'later';
    // Les adversaires à venir restent une surprise (silhouette), sauf le Champion en titre
    const hidden = state === 'later' && i !== TOURNOI_ROUNDS.length - 1;
    return `<div class="tn-slot ${state} ${hidden ? 'hidden' : ''} ${i === TOURNOI_ROUNDS.length - 1 ? 'titre' : ''}">
      <div class="tn-ico"><img src="${asset(l.sprite)}" alt="">${state === 'done' ? '<i class="tn-check">✔</i>' : ''}</div>
      <small>${esc(TOURNOI_ROUNDS[i].short)}</small>
    </div>`;
  };
  root.innerHTML = `
    <div class="tournoi-screen" style="${bgVar()}">
      ${topbar(run, `Tournoi des Champions · ${r.name}`)}
      <h1 class="tn-title">Tournoi des Champions</h1>
      <div class="tn-ladder">${TOURNOI_ROUNDS.map((_, i) => slot(i)).join('<span class="tn-link"></span>')}</div>
      <div class="tn-card">
        <div class="tn-round">${esc(r.name)}</div>
        <div class="tn-foe"><img class="${look.c === 'duo' ? 'duo' : ''}" src="${asset(look.sprite)}" alt="">${look.c === 'duo' ? `<img class="duo" src="${asset('sprites/pokemon/front/312.png')}" alt="">` : ''}</div>
        <div class="tn-name">${esc(look.name)}${look.skin ? ` <em>· ${esc(look.skin)}</em>` : ''}</div>
        <div class="tn-stats"><span>❤ ${look.c === 'duo' ? `2 × ${Math.round(r.hp * 0.55)}` : r.hp} PV</span><span>⚡ ${r.pa} PA${cur === 5 ? ' (+1 tous les 3 tours)' : ''}</span></div>
        <div class="tn-gimmick"><b>★ ${esc(st.gimmick)}</b><span>${esc(st.text)}</span></div>
        <p class="tn-hint">Le champion joue ses propres cartes : survole son intention pour voir celles qu’il va jouer.</p>
        <button class="btn primary tn-go">Entrer dans l’arène</button>
      </div>
    </div>`;
  root.querySelector('.tn-go')!.addEventListener('click', () => { sfx('clic'); onFight(); });
  bindDeck(root, run);
}

/** Avant le premier combat : présentation du tournoi. */
export function renderTournoiIntro(root: HTMLElement, done: Done): void {
  root.innerHTML = `<div class="rush-intro tournoi-intro" style="${bgVar()}"><div class="rush-intro-text">Que le Tournoi des Champions commence !</div></div>`;
  let left = false;
  const go = () => { if (left) return; left = true; root.querySelector('.rush-intro')?.classList.add('out'); setTimeout(done, 600); };
  root.querySelector('.rush-intro')!.addEventListener('click', go);
  setTimeout(go, 2600);
}

/** Vestiaire : soins, boutique ou entraînement ; soin complet avant la demi-finale et avant le Champion en titre. */
export function renderVestiaire(root: HTMLElement, run: Run, done: Done): void {
  const next = run.tournoiRound;
  const full = next === 4 || next === 6;
  if (full && !run.tournoiHealed) { run.tournoiHealed = true; run.hp = run.maxHp; if (run.duoHp) run.duoHp = { posipi: run.duoMaxOf('posipi'), negapi: run.duoMaxOf('negapi') }; }
  const heal = Math.round(run.maxHp * 0.4);
  const titre = next === 6;
  const relics = titre ? (run.tournoiRelics ??= rareRelics(run)) : [];
  const card = (cls: string, img: string, title: string, text: string, off = false) =>
    `<button class="choice centre-act ${cls}" ${off ? 'disabled' : ''}><img src="${asset(img)}" alt=""><b>${title}</b><span>${text}</span></button>`;
  root.innerHTML = `
    <div class="tournoi-screen vestiaire" style="${bgVar()}">
      ${topbar(run, 'Tournoi des Champions · Vestiaire')}
      <h1 class="tn-title">Vestiaire</h1>
      <p class="tn-sub">${full ? 'Tes Pokémon ont été entièrement soignés avant le prochain grand combat. ' : ''}${titre ? 'Avant d’affronter le Champion en titre, choisis un objet rare.' : `Prochain combat : ${esc(TOURNOI_ROUNDS[next].name)}. Une seule action !`}</p>
      <div class="choice-row centre-row">
        ${titre
          ? relics.map((id) => { const d = allRelics().find((x) => x.id === id)!; return `<button class="choice centre-act relic-pick" data-id="${id}">${relicIcon(id)}<b>${esc(d.name)}</b><span>${esc(d.text)}</span></button>`; }).join('')
          : [
            card('heal', 'ui/centre/soin.webp', 'Infirmerie', full ? 'Déjà en pleine forme' : `Récupère ${heal} PV`, full || run.hp >= run.maxHp),
            card('shop', 'sprites/pokemon/front/352.png', 'Boutique Kecleon', 'Achète des cartes et des objets'),
            card('train', 'ui/centre/entrainement.webp', 'Entraînement', 'Améliore 2 cartes, ou oublie 1 carte'),
          ].join('')}
      </div>
    </div>`;
  const finish = () => { run.tournoiVestiaire = false; run.tournoiHealed = false; run.tournoiRelics = undefined; done(); };
  root.querySelectorAll<HTMLElement>('.relic-pick').forEach((b) => b.addEventListener('click', () => { sfx('baie'); run.addRelic(b.dataset.id!); finish(); }));
  root.querySelector('.heal')?.addEventListener('click', () => { sfx('baie'); run.heal(heal); finish(); });
  root.querySelector('.shop')?.addEventListener('click', () => renderShop(root, run, finish));
  root.querySelector('.train')?.addEventListener('click', () => {
    const layer = document.createElement('div');
    layer.className = 'weave-layer';
    layer.innerHTML = `<div class="weave-box"><h2>Entraînement</h2><div class="choice-row">
      <button class="choice" data-k="up"><b>Améliorer 2 cartes</b><span>Choisis deux cartes de ton deck</span></button>
      <button class="choice" data-k="rm"><b>Oublier 1 carte</b><span>Retire une carte de ton deck</span></button>
      <button class="choice" data-k="back"><b>Retour</b><span>Choisir une autre action</span></button></div></div>`;
    root.querySelector('.tournoi-screen')!.appendChild(layer);
    layer.querySelector('[data-k="back"]')!.addEventListener('click', () => layer.remove());
    layer.querySelector('[data-k="rm"]')!.addEventListener('click', () => {
      layer.remove();
      openDeckOverlay(root, { title: 'Quelle carte oublier ?', cancelLabel: 'Retour', onPick: (uid) => { run.removeCard(uid); finish(); } }, run);
    });
    layer.querySelector('[data-k="up"]')!.addEventListener('click', () => {
      layer.remove();
      const pick = (left: number) => {
        const cards = run.deck.filter((c) => !c.upgraded);
        if (!left || !cards.length) return finish();
        openDeckOverlay(root, {
          title: `Choisis la carte à améliorer (${3 - left}/2)`, cards, upgradePreview: true, cancelLabel: left === 2 ? 'Retour' : 'Terminer',
          onPick: (uid) => { run.upgradeCard(uid); sfx('baie'); pick(left - 1); },
          onCancel: left === 2 ? undefined : finish,
        }, run);
      };
      pick(2);
    });
  });
  bindDeck(root, run);
}

function rareRelics(run: Run): string[] {
  const owned = new Set(run.relics);
  const pool = allRelics().filter((r) => r.rarity === 'rare' && !owned.has(r.id) && (r.owner === 'commun' || r.owner === run.character) && !r.champion && (r.owner === 'commun' || run.unlockedRelics.includes(r.id) || r.free));
  return run.rng.shuffle(pool.map((r) => r.id)).slice(0, 3);
}

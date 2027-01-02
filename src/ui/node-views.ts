import { championForm } from '../data/champions';
import { charmillyDex, cremeDef, currentCremySkin, evolutionCremes, orbImage, ORN_SPRITE, ORNS, setShownCreme, type CremeId } from '../data/cremy';
import { ENEMY_DEFS } from '../data/enemies';
import { wildCopies, rollSigs } from '../data/signatures';
import { saveHooks } from '../core/save';
import { EEVEE_EVOS, setEeveeForm } from '../data/evoli';
import type { EeveeEvo, Card } from '../core/model';
import { welcomeEvent } from '../data/events-accueil';
import { celebiEvent } from '../data/events-celebi';
import { lacsEvent } from '../data/events-lacs';
import { spiritombEvent } from '../data/events-spiritomb';
import { photoEvent } from '../data/events-munja';
import { casinoEvent } from '../data/events-casino';
import { isCopy, COPY_PREFIX } from '../data/copies';
import { UNREMOVABLE } from '../data/cards-spiritomb';
import { DESTINY_BLADES, MAX_TAGS, TRAME_EXCLUDE, TRIGGERS, WEAVE_FX, tagId, destineeId, trameFx, trameId, triggerChoices, weaveChoices, weaveId } from '../data/tissage';
import { zoneBgFrame } from '../data/zone-bg';
import { babySprite, skinSprite } from '../data/skins';
import { sfx } from '../audio/audio';
// Écrans des nœuds hors combat : récompenses, Centre Pokémon, Marché Kecleon, événement, trésor, fin de run.
import type { Run } from '../core/run';
import { cardPrice, fmtChrono } from '../core/run';
import { cardDef, CURSES, namedId, canFuse, fusionId } from '../data/cards';
import { LEVEL_EXP, MAX_LEVEL, levelFor, type ExpLine, RELIC_UNLOCKS, UNLOCKS } from '../data/unlocks';
import type { CharacterId } from '../core/model';
import { CHARACTERS } from '../data/characters';
import { EVENTS, type EventFight, type EventChoice, type EventPick, type GameEvent } from '../data/events';
import { TAROT_EVENTS } from '../data/events-tarot';
import { RARE_EVENTS } from '../data/events-rares';
import { QUEST_EVENTS, QUEST_FOLLOWUPS, pendingQuest, rocketEvent } from '../data/events-quetes';
/** Illustrations de scène des événements (src/assets/evenements/<id>.webp). */
const EVENT_SCENES = new Map(Object.entries(import.meta.glob<string>('../assets/evenements/*.{webp,png,jpg}', { eager: true, query: '?url', import: 'default' }))
  .map(([path, url]) => [path.split('/').pop()!.replace(/\.(webp|png|jpg)$/, ''), url]));
import { renderCard, upDiff } from './card';
import { tagOptions, tagPicker } from './tag-picker';
import { cardText } from './labels';
import { ENCHANTS } from '../data/cards';
import { berryPrice } from '../data/berries';
import { TYPE_LABELS } from '../core/types';
import { TYPE_COLORS } from './labels';
import { SHINY_CHANCE } from '../core/combat';
import { openTeraPicker } from './tera-picker';
import { heroImgs, openDeckOverlay, relicCard, relicIcon, relicTrayHtml, topbar, berryIcon, berrySlots } from './run-ui';
import { relicDef } from '../data/relics';
import { BERRY_DEFS } from '../data/berries';
import { relicPrice } from '../data/relics';
import { asset, esc, toast } from './util';
import { weatherParticles } from './combat-view';

type Done = () => void;

export function shell(run: Run, label: string, body: string, cls = ''): string {
  return `<div class="node-screen ${cls}">${topbar(run, label)}<div class="node-body">${body}</div></div>`;
}

export function bindDeck(root: HTMLElement, run: Run): void {
  root.querySelector('.tb-deck')?.addEventListener('click', () => openDeckOverlay(root, { title: 'Ton deck' }, run));
}

/** Récompenses après un combat : Pokédollars puis 1 carte parmi 3 (ou passer). */
/** Case « Voir améliorées » du choix de carte (gardée d'une récompense à l'autre). */
let rewardSeeUp = false;

export function renderReward(
  root: HTMLElement, run: Run, o: { money: number; cards: string[]; ownArt?: boolean; shinyUp?: boolean; title: string; label: string; relic?: string; relicChoices?: string[]; relicPools?: string[][]; berry?: string }, done: Done,
): void {
  // Butin façon Slay the Spire : une liste de récompenses, on clique sur chacune pour la prendre
  const loot: { kind: 'money' | 'relic' | 'relics' | 'pools' | 'berry' | 'cards'; taken: boolean; berry?: string }[] = [];
  if (o.money > 0) loot.push({ kind: 'money', taken: false });
  if (o.relic) loot.push({ kind: 'relic', taken: false });
  if (o.relicChoices?.length) loot.push({ kind: 'relics', taken: false });
  if (o.relicPools?.length) loot.push({ kind: 'pools', taken: false });
  // Baies : celle du butin + celles trouvées sans place pendant le combat (Don Naturel…)
  for (const b of [...(o.berry ? [o.berry] : []), ...run.pendingBerries.splice(0)]) loot.push({ kind: 'berry', taken: false, berry: b });
  // Quelorior n'apprend pas de cartes : il ne fait que copier (Gribouille)
  // … sauf ses propres cartes débloquées, proposées après un gardien (« Œuvre originale »)
  if (o.cards.length && (!run.noCardGain || o.ownArt)) loot.push({ kind: 'cards', taken: false });
  // Pokémon chromatique vaincu : une des capacités proposées est déjà améliorée
  // Munja Noël sage : une des capacités proposées est déjà améliorée
  const nice = run.niceReward && o.cards.length > 0;
  if (nice) run.niceReward = false;
  const santa = run.santaVerdict;
  run.santaVerdict = undefined;
  const upIdx = (o.shinyUp && run.ascension < 12) || nice ? o.cards.findIndex((id) => Object.keys(cardDef(id).upgrade ?? {}).length > 0) : -1;
  const row = (l: typeof loot[number]): string => {
    switch (l.kind) {
      case 'money':
        return `<span class="loot-icon money">₽</span><span><b>${o.money} Pokédollars</b></span>`;
      case 'relic':
        return `${relicIcon(o.relic!, 'loot-icon')}<span><b>${esc(relicDef(o.relic!).name)}</b><small>${esc(relicDef(o.relic!).text)}</small></span>`;
      case 'relics':
        return `<span class="loot-icon relics">${o.relicChoices!.map((id) => relicIcon(id)).join('')}</span><span><b>Choisis un objet tenu</b><small>1 parmi ${o.relicChoices!.length}</small></span>`;
      case 'pools':
        return `<span class="loot-icon relics">${o.relicPools!.flat().slice(0, 3).map((id) => relicIcon(id)).join('')}</span><span><b>Choisis un lot d’objets tenus</b><small>${o.relicPools!.length} lots de ${o.relicPools![0].length} objets : tu gardes tout le lot choisi</small></span>`;
      case 'berry': {
        const b = BERRY_DEFS[l.berry!];
        const full = run.berries.length >= run.maxBerries;
        return full
          ? `${berryIcon(l.berry!, 'loot-icon')}<span><b>${esc(b.name)} <em class="bag-full">🎒 Sac plein</em></b><small>Jette d’abord une baie (clique sur une baie en haut de l’écran) pour pouvoir la ramasser.</small></span>`
          : `${berryIcon(l.berry!, 'loot-icon')}<span><b>${esc(b.name)}</b><small>${esc(b.text)}</small></span>`;
      }
      case 'cards':
        return o.ownArt
          ? `<span class="loot-icon cards">🎨</span><span><b>Œuvre originale</b><small>Une de tes cartes débloquées : choisis 1 carte parmi ${o.cards.length}</small></span>`
          : `<span class="loot-icon cards">🂠</span><span><b>Apprendre une capacité</b><small>Choisis 1 carte parmi ${o.cards.length}</small></span>`;
    }
  };
  // Après un combat gagné, le butin s'affiche par-dessus la scène (Pokémon, zone) au lieu d'un nouvel écran
  const combatEl = root.querySelector<HTMLElement>('.combat');
  let layer: HTMLElement | null = null;
  if (combatEl) {
    combatEl.classList.add('rewarding');
    layer = document.createElement('div');
    layer.className = 'reward-layer';
    combatEl.appendChild(layer);
  }
  const panel = () => `
      <div class="loot-panel">
        ${santa ? `<div class="santa-verdict ${santa}"><img src="${asset(`ui/noel-${santa === 'sage' ? 'sage' : 'turbulent'}.png`)}" alt=""><span><b>${santa === 'sage' ? 'Sage' : 'Turbulent'}</b><small>${santa === 'sage' ? 'Une des capacités proposées est déjà améliorée.' : 'Un Charbon rejoint ton deck…'}</small></span></div>` : ''}
        <h1 class="node-title">${esc(o.title)}</h1>
        <div class="loot-list">${loot.map((l, i) => l.taken ? '' : `<button class="loot-row ${l.kind === 'berry' && run.berries.length >= run.maxBerries ? 'full' : ''}" data-i="${i}">${row(l)}</button>`).join('') || '<p class="node-sub">Tout est ramassé !</p>'}</div>
        <button class="btn primary proceed">Continuer ›</button>
      </div>`;
  const draw = () => {
    if (layer) {
      layer.innerHTML = panel();
      const bar = root.querySelector('.topbar');
      if (bar) bar.outerHTML = topbar(run, o.label);
    } else root.innerHTML = shell(run, o.label, panel(), 'reward');
    bindDeck(root, run);
    root.querySelectorAll<HTMLElement>('.loot-row').forEach((b) => b.addEventListener('click', () => {
      const l = loot[Number(b.dataset.i)];
      if (l.kind === 'money') { run.money += o.money; l.taken = true; sfx('argent'); }
      if (l.kind === 'relic') { run.addRelic(o.relic!); l.taken = true; sfx('tenu'); }
      if (l.kind === 'berry') {
        if (!run.addBerry(l.berry!)) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return draw(); }
        l.taken = true; sfx('baie');
      }
      if (l.kind === 'cards') return openCards(l);
      if (l.kind === 'relics') return openRelics(l);
      if (l.kind === 'pools') return openPools(l);
      draw();
    }));
    root.querySelector('.proceed')!.addEventListener('click', done);
  };
  const openRelics = (l: typeof loot[number]) => {
    const box = document.createElement('div');
    box.className = 'card-choice relic-choice';
    box.innerHTML = `<div class="card-choice-title">Choisis un objet tenu</div>
      <div class="relic-choice-row">${o.relicChoices!.map((id) => `<button class="relic-pick" data-relic="${id}">${relicCard(id)}</button>`).join('')}</div>
      <button class="btn skip-cards">Plus tard</button>`;
    box.addEventListener('click', (ev) => {
      const t = ev.target as HTMLElement;
      const r = t.closest<HTMLElement>('[data-relic]');
      if (r) { run.addRelic(r.dataset.relic!); l.taken = true; sfx('tenu'); box.remove(); return draw(); }
      if (t.closest('.skip-cards')) box.remove();
    });
    (layer ?? root.querySelector('.node-screen')!).appendChild(box);
  };
  const openPools = (l: typeof loot[number]) => {
    const box = document.createElement('div');
    box.className = 'card-choice relic-choice pool-choice';
    box.innerHTML = `<div class="card-choice-title">Choisis un lot : tu gardes ses 3 objets</div>
      ${o.relicPools!.map((pool, i) => `<div class="pool-row"><div class="relic-choice-row">${pool.map((id) => relicCard(id)).join('')}</div><button class="btn primary pool-pick" data-pool="${i}">Prendre ce lot</button></div>`).join('')}
      <button class="btn skip-cards">Plus tard</button>`;
    box.addEventListener('click', (ev) => {
      const t = ev.target as HTMLElement;
      const p = t.closest<HTMLElement>('[data-pool]');
      if (p) { for (const id of o.relicPools![Number(p.dataset.pool)]) run.addRelic(id); l.taken = true; sfx('tenu'); box.remove(); return draw(); }
      if (t.closest('.skip-cards')) box.remove();
    });
    (layer ?? root.querySelector('.node-screen')!).appendChild(box);
  };
  const openCards = (l: typeof loot[number]) => {
    if (o.cards.some((id) => id.includes('chroma:'))) sfx('shiny'); // une carte chromatique est proposée
    const box = document.createElement('div');
    box.className = 'card-choice';
    // « Voir améliorées » : montre les cartes telles qu'elles seraient une fois améliorées (on prend toujours la version normale)
    const canUp = (id: string, i: number) => i !== upIdx && Object.keys(cardDef(id).upgrade ?? {}).length > 0;
    const row = () => o.cards.map((id, i) => { const pv = rewardSeeUp && canUp(id, i); return renderCard(cardDef(id, i === upIdx || pv), { classes: `pickable ${i === upIdx ? 'shiny-up' : ''} ${pv ? 'preview-up' : ''}` }).replace('<div class="card', `<div data-pick="${id}" data-i="${i}" class="card`); }).join('');
    box.innerHTML = `<div class="card-choice-title">Choisis une capacité</div>
      ${o.cards.some(canUp) ? `<label class="see-up reward-see-up" data-tip="Montre les cartes comme elles seraient une fois améliorées (tu prends toujours la version normale)."><input type="checkbox" class="see-up-box" ${rewardSeeUp ? 'checked' : ''}> Voir améliorées</label>` : ''}
      <div class="card-row card-choice-row">${row()}</div>
      <button class="btn skip-cards">Passer</button>`;
    box.querySelector('.see-up-box')?.addEventListener('change', (ev) => { rewardSeeUp = (ev.target as HTMLInputElement).checked; box.querySelector('.card-choice-row')!.innerHTML = row(); });
    box.addEventListener('click', (ev) => {
      const t = ev.target as HTMLElement;
      if (t.closest('.see-up')) return;
      const c = t.closest<HTMLElement>('[data-pick]');
      if (c) { run.addCard(c.dataset.pick!, Number(c.dataset.i) === upIdx); l.taken = true; sfx('carte'); box.remove(); return draw(); }
      if (t.closest('.skip-cards')) box.remove();
    });
    (layer ?? root.querySelector('.node-screen')!).appendChild(box);
  };
  draw();
}

/** Centre Pokémon : soigner 30 % des PV max OU améliorer une carte. */
/** Prix d'une toile de Quelorior (carte copiée) vendue au Marché Kecleon. */
const TOILE_PRICE = 35;
function toilePrice(defId: string, upgraded: boolean): number {
  const d = cardDef(defId, upgraded);
  return (d.cost >= 2 ? TOILE_PRICE * 2 : TOILE_PRICE) + (upgraded ? 15 : 0) + TAG_SELL * (d.tags?.length ?? 0);
}
/** Toile taguée (Tagueur de Rue) : chaque couleur rapporte plus à la vente, et coûte plus cher sur l'Étal. */
const TAG_SELL = 25;
const TAG_BUY = 30;

export function renderCentre(root: HTMLElement, run: Run, done: Done): void {
  const pct = run.mode === 'rush' ? 40 : run.ascension >= 15 ? 25 : 30; // Boss Rush : le Centre soigne 40 % ; Ascension 15 : 25 %
  const heal = Math.floor(run.maxHp * pct / 100);
  const upgradable = run.deck.filter((c) => !c.upgraded);
  // Bombe de Peinture Blanche (Quelorior Tagueur) : toiles qui peuvent encore recevoir une couleur
  const taggable = run.deck.filter((c) => isCopy(c.defId) && (cardDef(c.defId).tags?.length ?? 0) < MAX_TAGS);
  root.innerHTML = shell(run, 'Centre Pokémon', `
    <h1 class="node-title">Centre Pokémon</h1>
    <p class="node-sub">« Bonjour ! Bienvenue au Centre Pokémon ${run.mode === 'nuit' ? 'de Galar' : 'de la Tour du Temps'}. »</p>
    <div class="choice-row centre-row">
      ${run.shedinja
        ? `<button class="choice centre-act meditate" ${run.relics.includes('ceinture-force') ? 'disabled' : ''}><img src="${asset('sprites/items/focus-sash.png')}" alt=""><b>Méditation de Munja</b><span>${run.relics.includes('ceinture-force') ? 'Tu tiens déjà une Ceinture Force' : 'Ajoute une Ceinture Force à tes objets tenus'}</span></button>`
        : `<button class="choice centre-act heal" ${run.relics.includes('cendre-sacree') ? 'disabled' : ''}><img src="${asset('ui/centre/soin.webp')}" alt=""><b>Se soigner</b><span>${run.relics.includes('cendre-sacree') ? 'Impossible : la Cendre Sacrée t’en empêche' : `Récupère ${Math.min(heal, run.maxHp - run.hp)} PV (${pct} % des PV max)`}</span></button>`}
      ${run.relics.includes('oeuf-de-dragon') ? `<button class="choice centre-act couver"><img src="${asset('sprites/items/oeuf-de-dragon.png')}" alt=""><b>Couver l’œuf</b><span>Œuf de Dragon : Draby commence chaque combat avec +1 Puissance et +1 Défense de plus (couvé ${run.dragonEgg} fois)</span></button>` : ''}
      ${run.relics.includes('bombe-blanche')
        ? `<button class="choice centre-act tag-art" ${taggable.length ? '' : 'disabled'}><img src="${asset('ui/centre/tag.webp')}" alt=""><b>Taguer</b><span>${taggable.length ? `Bombe de Peinture Blanche : ajoute une couleur à une toile copiée (${MAX_TAGS} au plus)` : 'Aucune toile à taguer'}</span></button>`
        : `<button class="choice centre-act upgrade" ${upgradable.length ? '' : 'disabled'}><img src="${asset('ui/centre/entrainement.webp')}" alt=""><b>S'entraîner</b><span>Améliore une carte de ton deck</span></button>`}
      ${run.relics.includes('noeud-destin') ? `<button class="choice centre-act weave"><img src="${asset('ui/centre/tissage.webp')}" alt=""><b>Tisser une carte</b><span>Nœud Destin : crée une carte en choisissant deux effets</span></button>` : ''}
      ${run.relics.includes('pointeau-adn') && run.duoHp ? `<button class="choice centre-act fuse"><img src="${asset('ui/centre/fusion.webp')}" onerror="this.src='${asset('sprites/items/dna-splicers.png')}'" alt=""><b>Fusionner</b><span>Pointeau ADN : Posipi et Négapi deviennent Multipi pour le reste de la run</span></button>` : ''}
      ${run.relics.includes('noeud-destin-plus') ? `<button class="choice centre-act weave-talent"><img src="${asset('ui/centre/talent.webp')}" alt=""><b>Tisser un talent</b><span>Nœud Destin + : une condition qui déclenche deux effets</span></button>` : ''}
    </div>`, 'centre');
  root.querySelector<HTMLElement>('.node-screen')!.style.setProperty('--centre-bg', `url("${new URL(asset('ui/centre/fond.webp'), location.href).href}")`);
  // Bombe de Peinture Blanche : choisir une toile, puis sa nouvelle couleur parmi 3
  root.querySelector('.tag-art')?.addEventListener('click', () => {
    openDeckOverlay(root, {
      title: 'Quelle toile taguer ?', cards: taggable, cancelLabel: 'Retour',
      onPick: (uid) => {
        const card = run.deck.find((x) => x.uid === uid)!;
        const have = cardDef(card.defId).tags ?? [];
        const layer = document.createElement('div');
        layer.className = 'weave-layer';
        const box = document.createElement('div');
        box.className = 'weave-box tag-choice';
        box.appendChild(tagPicker(card.defId, card.upgraded, tagOptions(have), (fx) => {
          card.defId = tagId(fx, card.defId);
          sfx('baie');
          done();
        }, 'Choisis la nouvelle couleur'));
        layer.appendChild(box);
        root.querySelector('.node-screen')!.appendChild(layer);
      },
    }, run);
  });
  // Œuf de Dragon (Mère Dragon) : couver l'œuf
  root.querySelector('.couver')?.addEventListener('click', () => { run.dragonEgg++; sfx('baie'); done(); });
  // Nœud Destin : premier effet parmi 3, second parmi 3 autres, puis la carte rejoint le deck
  root.querySelector('.weave')?.addEventListener('click', () => {
    const first = weaveChoices(() => run.rng.next());
    const pickStep = (title: string, keys: string[], onPick: (k: string) => void) => {
      root.querySelector('.weave-layer')?.remove();
      const layer = document.createElement('div');
      layer.className = 'weave-layer';
      layer.innerHTML = `<div class="weave-box"><h2>${title}</h2><div class="choice-row">${keys.map((k) => {
        const e = WEAVE_FX[k];
        const txt = cardText({ ...cardDef(weaveId(k, k)), effects: [e.make(false)] }, null, null);
        return `<button class="choice" data-k="${k}"><b>${e.name}</b><span>${txt}</span></button>`;
      }).join('')}</div></div>`;
      root.querySelector('.node-screen')!.appendChild(layer);
      layer.querySelectorAll<HTMLElement>('[data-k]').forEach((b) => b.addEventListener('click', () => onPick(b.dataset.k!)));
    };
    pickStep('Premier fil : choisis un effet (il donne son illustration à la carte)', first, (a) => {
      pickStep('Second fil : choisis un effet (le même peut se cumuler)', weaveChoices(() => run.rng.next()), (b) => {
        const id = weaveId(a, b);
        run.addCard(id);
        const layer = root.querySelector('.weave-layer')!;
        layer.innerHTML = `<div class="weave-box"><h2>Le Nœud Destin tisse une nouvelle carte !</h2><div class="weave-result"></div></div>`;
        nameCreatedCard(layer.querySelector('.weave-result')!, run, run.deck[run.deck.length - 1].uid, done);
      });
    });
  });
  // Nœud Destin + : condition, puis deux effets, puis on nomme le talent
  root.querySelector('.weave-talent')?.addEventListener('click', () => {
    const layer = document.createElement('div');
    layer.className = 'weave-layer';
    root.querySelector('.node-screen')!.appendChild(layer);
    const step = (title: string, opts: { k: string; name: string; txt: string }[], onPick: (k: string) => void) => {
      layer.innerHTML = `<div class="weave-box"><h2>${title}</h2><div class="choice-row">${opts.map((o) => `<button class="choice" data-k="${o.k}"><b>${o.name}</b><span>${o.txt}</span></button>`).join('')}</div></div>`;
      layer.querySelectorAll<HTMLElement>('[data-k]').forEach((b) => b.addEventListener('click', () => onPick(b.dataset.k!)));
    };
    const fxOpt = (k: string) => ({ k, name: WEAVE_FX[k].name, txt: cardText({ ...cardDef(weaveId(k, k)), effects: [trameFx(k)] }, null, null) });
    step('La condition du talent', triggerChoices(() => run.rng.next()).map((k) => ({ k, name: TRIGGERS[k], txt: 'déclenche les deux effets' })), (t) => {
      step(`${TRIGGERS[t]}… premier effet`, weaveChoices(() => run.rng.next(), TRAME_EXCLUDE).map(fxOpt), (a) => {
        step(`${TRIGGERS[t]}… second effet`, weaveChoices(() => run.rng.next(), TRAME_EXCLUDE).map(fxOpt), (b) => {
          run.addCard(trameId(t, a, b));
          layer.innerHTML = `<div class="weave-box"><h2>Le Nœud Destin + tisse un talent !</h2><div class="weave-result"></div></div>`;
          nameCreatedCard(layer.querySelector('.weave-result')!, run, run.deck[run.deck.length - 1].uid, done);
        });
      });
    });
  });
  // Lunatique (Quelorior) : vendre jusqu'à 3 toiles (cartes copiées avec Gribouille)
  root.querySelector('.sell-art')?.addEventListener('click', () => {
    let sold = 0;
    let gained = 0;
    const step = () => {
      const copies = run.deck.filter((c) => isCopy(c.defId));
      if (sold >= 3 || !copies.length) return done();
      openDeckOverlay(root, {
        title: sold ? `Toile vendue ! +${gained} ₽ au total. Encore ${3 - sold} au maximum.` : 'Quelle toile vendre ? (jusqu’à 3)',
        cards: copies, cancelLabel: sold ? 'Terminer' : 'Retour',
        onPick: (uid) => {
          const c = run.deck.find((x) => x.uid === uid)!;
          const price = toilePrice(c.defId, c.upgraded);
          run.removeCard(uid);
          run.money += price;
          gained += price;
          sold++;
          sfx('argent');
          root.querySelector('.tb-money')!.textContent = `${run.money} ₽`;
          step();
        },
        onCancel: () => { if (sold) done(); },
      }, run);
    };
    step();
  });
  // Pointeau ADN : la fusion en Multipi
  root.querySelector('.fuse')?.addEventListener('click', () => {
    run.fuseDuo();
    const layer = document.createElement('div');
    layer.className = 'weave-layer fuse-layer';
    layer.innerHTML = `<div class="weave-box"><h2>Posipi et Négapi fusionnent !</h2>
      <div class="fuse-anim"><img class="fa-p" src="${asset('sprites/pokemon/front/311.png')}" alt=""><img class="fa-n" src="${asset('sprites/pokemon/front/312.png')}" alt=""><img class="fa-x" src="${asset('sprites/pokemon/front/9311.png')}" alt=""></div>
      <p><b>Multipi</b> : ${run.hp}/${run.maxHp} PV, 1 PA de plus par tour, Plus et Moins sur toutes les cartes, objets regroupés.<br>Chaque paire Éclair Plus + Bouclier fusionne en une Éclair Pôle X.</p>
      <button class="btn primary">Continuer</button></div>`;
    root.querySelector('.node-screen')!.appendChild(layer);
    layer.querySelector('button')!.addEventListener('click', () => done());
  });
  bindDeck(root, run);
  root.querySelector('.heal')?.addEventListener('click', () => {
    run.heal(heal);
    done();
  });
  // Munja ne peut pas être soigné : à la place, la Méditation lui donne une Ceinture Force
  root.querySelector('.meditate')?.addEventListener('click', () => {
    run.addRelic('ceinture-force');
    done();
  });
  root.querySelector('.upgrade')!.addEventListener('click', () =>
    openDeckOverlay(root, {
      title: 'Choisis la carte à améliorer', cards: upgradable, upgradePreview: true, cancelLabel: 'Retour',
      onPick: (uid) => {
        run.upgradeCard(uid);
        done();
      },
    }, run));
}

/** Marché Kecleon : 5 cartes du personnage, 2 objets tenus, oublier une carte.
 *  Kecleon peut être chromatique (même chance que les ennemis) : tous les prix sont alors divisés par deux. */
export function renderShop(root: HTMLElement, run: Run, done: Done, onAttack?: (onWin: () => void) => void, bindAttack?: (attackNow: () => void) => void): void {
  // Kecleon n'a pas oublié : après une attaque, les marchés suivants sont vides
  if (run.kecleonHostile) {
    root.innerHTML = shell(run, 'Marché Kecleon', `
      <div class="kecleon-head">
        <div class="kecleon-gone">?</div>
        <div>
          <h1 class="node-title">Marché Kecleon… fermé</h1>
          <p class="node-sub">Les étals sont vides. Un panneau griffonné : « Interdit aux voleurs. » Kecleon se souvient de toi.</p>
        </div>
      </div>
      <div class="shop-actions"><button class="btn leave">Repartir</button></div>`, 'shop-screen');
    bindDeck(root, run);
    root.querySelector('.leave')!.addEventListener('click', done);
    return;
  }
  const shiny = run.rng.next() < SHINY_CHANCE;
  // Flambeur : ses placements chez Kecleon rapportent 25 % à chaque nouveau passage
  const interest = run.gambler && run.kecleonInvest > 0 ? Math.floor(run.kecleonInvest * 0.25) : 0;
  if (interest) run.money += interest;
  /** Ristourne du Flambeur : −5 % sur tout le marché par tranche de 50 ₽ placés (−50 % au plus). */
  const rebate = () => (run.gambler ? Math.min(0.5, Math.floor(run.kecleonInvest / 50) * 0.05) : 0);
  // Kecleon chromatique : moitié prix ; Flambeur : la ristourne de ses placements
  // Carte Membre : −20 % sur tout le marché, et chaque article acheté est aussitôt remplacé
  const member = run.relics.includes('carte-membre');
  const price = (p: number) => Math.floor(p * (shiny ? 0.5 : 1) * (1 - rebate()) * (member ? 0.8 : 1) * (run.ascension >= 16 ? 1.1 : 1)); // Ascension 16 : +10 %
  // Quelorior : les cartes sont exposées mais grisées, il ne peut pas les acheter
  // Boss Rush : Quelorior trouve chez Kecleon des capacités d'ennemis copiées (et, rarement, une signature)
  const rushCopies = run.mode === 'rush' && run.noCardGain;
  const offerIds = rushCopies
    ? wildCopies(run, 7, (id) => cardDef(id).name)
    : [...run.cardChoices('boutique', 5), ...run.neutralChoices(2)];
  let sigSlot = -1;
  if (rushCopies && run.rng.next() < 0.2) { const sig = rollSigs(run, 'dominant', 1)[0]; if (sig) { sigSlot = run.rng.int(0, offerIds.length - 1); offerIds[sigSlot] = sig; } } // rarement, une signature (plus chère)
  const offers: { id: string; base: number; price: number; sold: boolean; own?: boolean }[] = offerIds.map((id, i) => { const base = cardPrice(id) * (i === sigSlot ? 2 : 1); return { id, base, price: price(base), sold: false }; });
  const cardsLocked = run.noCardGain && !rushCopies;
  // Quelorior : une « Œuvre originale » en édition limitée, une de ses propres cartes débloquées (1 par marché)
  const own = cardsLocked ? run.ownArtChoices(1)[0] : undefined;
  if (own) { const base = Math.round(cardPrice(own) * 1.2); offers[0] = { id: own, base, price: price(base), sold: false, own: true }; }
  const locked = (o: { own?: boolean }) => cardsLocked && !o.own;
  if (offers.some((x) => x.id.includes('chroma:'))) setTimeout(() => sfx('shiny'), 400); // une carte chromatique en vitrine
  const items = run.rollRelics(2).map((id) => ({ id, base: relicPrice(id), price: price(relicPrice(id)), sold: false }));
  const berries = Array.from({ length: 3 }, () => run.rollBerry()).map((id) => ({ id, base: berryPrice(id), price: price(berryPrice(id)), sold: false }));
  let pickedItem: number | null = null;
  let pickedBerry: number | null = null;
  let looted = false;
  let sale = run.rng.int(0, 4);
  if (offers[sale]) offers[sale].base = Math.floor(offers[sale].base / 2);
  if (offers[sale]) offers[sale].price = price(offers[sale].base);
  let removed = false;
  let picked: number | null = null;
  /** Carte Membre : un nouvel article remplace celui qu'on vient d'acheter (pas quand le marché est pillé). */
  const restock = (kind: 'carte' | 'objet' | 'baie', i: number) => {
    if (!member || looted) return;
    if (kind === 'carte') {
      const shown = new Set(offers.map((o) => o.id));
      const pool = i >= 5 ? run.neutralChoices(4) : run.cardChoices('boutique', 4);
      const id = pool.find((x) => !shown.has(x)) ?? pool[0];
      if (id) offers[i] = { id, base: cardPrice(id), price: price(cardPrice(id)), sold: false };
      if (i === sale) sale = -1; // la promo à −50 % était sur la carte achetée
    } else if (kind === 'objet') {
      const shown = new Set(items.map((o) => o.id));
      const id = run.rollRelics(4).find((x) => !shown.has(x) && !run.relics.includes(x));
      if (id) items[i] = { id, base: relicPrice(id), price: price(relicPrice(id)), sold: false };
    } else {
      const id = run.rollBerry();
      berries[i] = { id, base: berryPrice(id), price: price(berryPrice(id)), sold: false };
    }
  };

  let carpetOpen = false;
  let rushTab: 'menu' | 'cartes' | 'objets' = 'menu';
  let carpetShown = false;
  // Quelorior : toiles vendues ici (3 au plus) ; les autres : l'Étal de Quelorior (ses 3 dernières toiles, d'une run à l'autre)
  let artSold = 0;
  let stallOpen = false;
  let seeUp = false; // « Voir améliorées » : aperçu des cartes améliorées sur le tapis
  const toiles = () => (run.character === 'quelorior' || run.mode === 'rush' ? [] : saveHooks.toiles?.list() ?? []);
  const toileBuyPrice = (t: { defId: string; upgraded: boolean }) => price(cardPrice(t.defId) + (t.upgraded ? 25 : 0) + TAG_BUY * (cardDef(t.defId).tags?.length ?? 0));
  let carpetScroll = 0;
  // Kecleon vaincu : les étals sont à toi
  const attackNow = () => onAttack?.(() => {
    looted = true;
    carpetOpen = true; // les étals s'ouvrent directement après la victoire
    for (const o of [...offers, ...items, ...berries]) o.price = 0;
    draw();
  });
  // Multijoueur : un ami a proposé d'attaquer et le vote est passé (le combat se lance de ce marché-ci)
  bindAttack?.(attackNow);
  const draw = () => {
    if (!looted && run.gambler) for (const o of [...offers, ...items, ...berries]) if (!o.sold) o.price = price(o.base); // la ristourne grandit avec les placements
    const removeCost = looted ? 0 : price(75 + 25 * run.removals);
    const upCost = looted ? 0 : price(50 + 25 * run.rushUpgrades); // Boss Rush : Kecleon améliore les cartes
    const full = run.berries.length >= run.maxBerries;
    const tip = (name: string, text: string) => `data-tip="<b>${esc(name)}</b><br>${esc(text)}"`;
    const priceTag = (o: { price: number; sold: boolean }, extra = '') => `<div class="price ${!o.sold && run.money < o.price ? 'too-expensive' : ''}">${o.sold ? 'Vendu' : `${o.price} ₽`}${extra}</div>`;
    const carpetHead = `
      <div class="carpet-head">
        <h2>${looted ? 'Sers-toi : tout est gratuit !' : shiny ? `★ Tout est à moitié prix !${member ? ' Et −20 % de plus (Carte Membre) !' : ''}` : member ? '💳 Carte Membre : −20 % sur tout, et Kecleon remplace tout ce que tu achètes !' : run.gambler && rebate() ? `💼 Ristourne de l’associé : −${Math.round(rebate() * 100)} % !` : 'Les articles de Kecleon'}</h2>
        <span class="carpet-money">${run.money} ₽</span>
        <label class="see-up" data-tip="Montre les cartes comme elles seraient une fois améliorées (on achète toujours la version normale)."><input type="checkbox" class="see-up-box" ${seeUp ? 'checked' : ''}> Voir améliorées</label>
        <button class="btn close-carpet">← Retour à l’échoppe</button>
      </div>
`;
    const carpetBody = `
      <h3 class="carpet-sec-title">Capacités</h3>
      <div class="card-row shop">
        ${offers.map((o, i) => `
          <div class="shop-item ${o.sold ? 'sold' : ''} ${locked(o) || (!o.sold && run.money < o.price) ? 'poor' : ''} ${locked(o) ? 'locked-card' : ''} ${o.own ? 'own-art' : ''} ${picked === i ? 'picked' : ''}" data-i="${i}" ${locked(o) ? 'data-tip="Quelorior n’apprend pas de capacités : il ne peut que les copier avec Gribouille."' : o.own ? 'data-tip="<b>Œuvre originale</b><br>Édition limitée : une de tes propres cartes débloquées. Une seule par marché."' : ''}>
            ${o.own ? '<div class="own-art-tag">🎨 Œuvre originale</div>' : ''}
            ${seeUp && Object.keys(cardDef(o.id).upgrade ?? {}).length ? `<div class="up-view">${upDiff(cardDef(o.id), cardDef(o.id, true))}</div>` : renderCard(cardDef(o.id))}
            ${locked(o) ? '<div class="price too-expensive">Indisponible</div>' : priceTag(o, i === sale && !o.sold ? ' <span class="sale">-50 %</span>' : '')}
            ${!locked(o) && picked === i && !o.sold && run.money >= o.price ? '<button class="btn primary buy">Acheter</button>' : ''}
          </div>`).join('')}
      </div>
      <div class="carpet-bottom v2">
        <div class="carpet-sec"><h3 class="carpet-sec-title">Objets tenus</h3><div class="carpet-tiles">
        ${items.map((o, i) => { const r = relicDef(o.id); return `
          <div class="shop-tile shop-relic ${o.sold ? 'sold' : ''} ${!o.sold && run.money < o.price ? 'poor' : ''} ${pickedItem === i ? 'picked' : ''}" data-i="${i}" ${tip(r.name, r.text)}>
            <img src="${asset(`sprites/items/${r.sprite}.png`)}" alt=""><span class="tile-name">${esc(r.name)}</span>
            ${priceTag(o)}
            ${pickedItem === i && !o.sold && run.money >= o.price ? '<button class="btn primary buy-relic">Acheter</button>' : ''}
          </div>`; }).join('')}
        </div></div>
        ${run.mode === 'rush' ? '' : `<div class="carpet-sec"><h3 class="carpet-sec-title">Baies</h3><div class="carpet-tiles">
        ${berries.map((o, i) => { const b = BERRY_DEFS[o.id]; const blocked = !o.sold && (run.money < o.price || full); return `
          <div class="shop-tile shop-berry ${o.sold ? 'sold' : ''} ${blocked ? 'poor' : ''} ${pickedBerry === i ? 'picked' : ''}" data-i="${i}" ${tip(b.name, full && !o.sold ? `${b.text} — Sac plein : jette une baie (clic sur une baie en haut) pour en acheter.` : b.text)}>
            <img src="${asset(`sprites/items/${b.sprite}.png`)}" alt=""><span class="tile-name">${esc(b.name)}</span>
            ${full && !o.sold ? '<div class="price too-expensive">Sac plein</div>' : priceTag(o)}
            ${pickedBerry === i && !blocked ? '<button class="btn primary buy-berry">Acheter</button>' : ''}
          </div>`; }).join('')}
        </div></div>`}
        <div class="carpet-sec services"><h3 class="carpet-sec-title">Services</h3>
        ${run.gambler && !looted ? `<div class="choice invest-box"><b>💼 Placer chez Kecleon</b><span data-tip="Chaque prochain passage chez Kecleon rapporte 25 % de ce que tu as placé. −5 % sur tout le marché par tranche de 50 ₽ placés (−50 % au plus).">Placé ${run.kecleonInvest} ₽ · +${Math.floor(run.kecleonInvest * 0.25)} ₽/passage · ristourne −${Math.round(rebate() * 100)} %</span>
          <div class="invest-btns">${[50, 100].map((v) => `<button class="btn invest" data-v="${v}" ${run.money < v ? 'disabled' : ''}>+${v} ₽</button>`).join('')}<button class="btn invest" data-v="all" ${run.money <= 0 ? 'disabled' : ''}>Tout (${run.money} ₽)</button></div></div>` : ''}
        <div class="carpet-tiles svc-tiles">
        ${run.character === 'quelorior' && !run.gambler ? (() => { const off = !(artSold < 3 && run.deck.some((c) => isCopy(c.defId))); return `<button class="shop-tile svc-tile sell-art ${off ? 'poor' : ''}" ${off ? 'disabled' : ''} ${tip('Vendre des toiles', `Lunatique : vends une carte copiée (${TOILE_PRICE} ₽, ${TOILE_PRICE * 2} ₽ si elle coûte 2 PA ou plus, +15 ₽ améliorée${run.skin === 'tag' ? `, +${TAG_SELL} ₽ par couleur de tag` : ''}). 3 toiles au plus par marché.`)}>
          <img src="${asset('sprites/items/pinceau.png')}" alt=""><span class="tile-name">Vendre des toiles</span><div class="price svc-sub">${artSold >= 3 ? 'Fini ici' : `encore ${3 - artSold}`}</div></button>`; })() : ''}
        ${toiles().length ? `<button class="shop-tile svc-tile open-stall ${stallOpen ? 'picked' : ''}" ${tip('Étal de Quelorior', `Ses ${toiles().length} dernières toiles vendues, à acheter.`)}>
          <img src="${asset('sprites/items/pinceau.png')}" alt=""><span class="tile-name">Étal de Quelorior</span><div class="price svc-sub">${toiles().length} toile${toiles().length > 1 ? 's' : ''}</div></button>` : ''}
        ${run.mode === 'rush' ? (() => { const off = run.money < upCost || !run.deck.some((c) => !c.upgraded && !CURSES.includes(c.defId)); return `<button class="shop-tile svc-tile rush-upgrade ${off ? 'poor' : ''}" ${off ? 'disabled' : ''} ${tip('Améliorer une capacité', 'Le prix monte de 25 ₽ à chaque fois.')}>
          <img src="${asset('ui/kecleon/ameliorer.webp')}" alt=""><span class="tile-name">Améliorer une capacité</span><div class="price ${run.money < upCost ? 'too-expensive' : ''}">${upCost} ₽</div></button>`; })() : ''}
        <button class="shop-tile svc-tile remove ${removed || run.money < removeCost ? 'poor' : ''}" ${removed || run.money < removeCost ? 'disabled' : ''} ${tip('Oublier une capacité', 'Retire une carte de ton deck. Une seule fois par marché.')}>
          <img src="${asset('ui/kecleon/retirer.webp')}" alt=""><span class="tile-name">Oublier une capacité</span><div class="price ${!removed && run.money < removeCost ? 'too-expensive' : ''}">${removed ? 'Déjà fait' : `${removeCost} ₽`}</div>
        </button>
        </div>
        </div>
      </div>`;
    // Boss Rush : quatre gros boutons (retirer, améliorer, cartes, objets tenus) à la place du tapis complet
    const rushMenu = `<div class="rush-shop-btns">
        <button class="rush-shop-btn rs-remove" ${removed || run.money < removeCost ? 'disabled' : ''}><img src="${asset('ui/kecleon/retirer.webp')}" alt=""><b>Oublier une capacité</b><span>${removed ? 'Déjà fait ici' : `${removeCost} ₽`}</span></button>
        <button class="rush-shop-btn rs-upgrade" ${run.money < upCost || !run.deck.some((c) => !c.upgraded && !CURSES.includes(c.defId) && c.defId !== 'charbon') ? 'disabled' : ''}><img src="${asset('ui/kecleon/ameliorer.webp')}" alt=""><b>Améliorer une capacité</b><span>${upCost} ₽ (+25 ₽ à chaque fois)</span></button>
        <button class="rush-shop-btn rs-cards"><img src="${asset('ui/kecleon/cartes.webp')}" alt=""><b>Acheter des capacités</b><span>${offers.filter((o) => !o.sold).length} en vitrine</span></button>
        <button class="rush-shop-btn rs-relics"><img src="${asset('ui/kecleon/objets.webp')}" alt=""><b>Objets tenus</b><span>${items.filter((o) => !o.sold).length} en vitrine</span></button>
      </div>`;
    const carpet = run.mode !== 'rush' ? carpetHead + carpetBody
      : `<div class="rush-shop tab-${rushTab}">${carpetHead}${rushTab === 'menu' ? `${rushMenu}<div class="rush-hidden">${carpetBody}</div>` : `<button class="btn rush-shop-back">← Les services de Kecleon</button>${carpetBody}`}</div>`;
    root.innerHTML = shell(run, 'Marché Kecleon', shopScene({
      keeper: looted ? '' : asset(`sprites/pokemon/${shiny ? 'shiny' : 'front'}/352.png`), heroHtml: heroImgs(run, 'shop-hero'),
      scenic: true, bg: looted ? 'backgrounds/marche-kecleon-vide.webp' : shiny ? 'backgrounds/marche-kecleon-shiny.webp' : 'backgrounds/marche-kecleon-v2.webp',
      carpetImg: 'illustrations/tapis-kecleon-v2.webp', carpetCls: 'v2',
      bubble: looted ? 'Kecleon a pris la fuite… Les étals sont à toi (clique dessus).' : interest ? `Tes placements ont rapporté ${interest} ₽, cher associé ! Clique sur moi pour voir mes articles.` : shiny ? '★ Kecleon chromatique ! Tout est à moitié prix. Clique sur moi !' : 'Bienvenue ! Clique sur moi pour voir mes articles !',
      title: looted ? 'Marché Kecleon… pillé !' : 'Marché Kecleon',
      actions: `${!looted && canDisguise(run) ? '<button class="btn disguise-kecleon">🦊 Prendre la forme de Kecleon</button>' : ''}${onAttack && !looted ? '<button class="btn danger attack-kecleon">Attaquer Kecleon</button>' : ''}<button class="btn primary leave">Quitter le marché</button>`,
      carpet: carpetOpen ? carpet : '',
    }), `shop-screen shop-place ${carpetShown ? 'carpet-stay' : ''}`);
    // Étal de Quelorior : une fenêtre par-dessus le marché, qu'on ferme pour revenir aux articles
    if (stallOpen && toiles().length) {
      root.insertAdjacentHTML('beforeend', `<div class="stall-overlay"><div class="stall-panel" style="background-image:url('${asset('backgrounds/etal-quelorior.webp')}')">
        <div class="stall-head"><h3 class="stall-title">🎨 L’étal de Quelorior</h3><span class="carpet-money">${run.money} ₽</span><button class="btn close-stall">✕ Fermer</button></div>
        <div class="card-row shop stall">${toiles().map((t, i) => {
          const pr = looted ? 0 : toileBuyPrice(t);
          return `<div class="stall-item toile ${run.money < pr ? 'poor' : ''}" data-t="${i}">${renderCard(cardDef(t.defId, t.upgraded))}<div class="price ${run.money < pr ? 'too-expensive' : ''}">${pr} ₽</div>${run.money >= pr ? '<button class="btn primary buy-toile">Acheter</button>' : ''}</div>`;
        }).join('')}</div></div></div>`);
      const ov = root.querySelector<HTMLElement>('.stall-overlay')!;
      ov.addEventListener('click', (ev) => { if (ev.target === ov) { stallOpen = false; draw(); } });
      ov.querySelector('.close-stall')?.addEventListener('click', () => { stallOpen = false; draw(); });
    }
    if (carpetOpen) {
      const c = root.querySelector<HTMLElement>('.carpet');
      if (c) {
        c.scrollTop = carpetScroll;
      }
      carpetShown = true;
    } else carpetShown = false;
    root.querySelector<HTMLElement>('.carpet')?.addEventListener('scroll', (ev) => { carpetScroll = (ev.target as HTMLElement).scrollTop; });
    root.querySelector('.shop-keeper')?.addEventListener('click', () => { carpetOpen = true; draw(); });
    root.querySelector('.disguise-kecleon')?.addEventListener('click', () => askDisguise(root, run, NPC_FORMS.kecleon, draw));
    root.querySelector('.shop-stall')?.addEventListener('click', () => { carpetOpen = true; draw(); });
    root.querySelectorAll<HTMLButtonElement>('.invest').forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.v === 'all' ? run.money : Number(b.dataset.v);
      if (v <= 0 || run.money < v) return;
      run.money -= v;
      run.kecleonInvest += v;
      sfx('clic');
      // Easter egg : 1 000 ₽ placés, Kecleon fait de toi son associé et te confie sa technique secrète
      if (run.kecleonInvest >= 1000 && !run.kecleonPartner) {
        run.kecleonPartner = true;
        const sig = `${COPY_PREFIX}kecleon:facture-salee`;
        run.addCard(sig);
        sfx('shiny');
        draw();
        toast(`🤝 Kecleon : « 1 000 ₽ ! Tu es mon associé maintenant. » Il te confie sa technique secrète : ${cardDef(sig).name} rejoint ton deck !`);
        return;
      }
      draw();
    }));
    root.querySelector('.close-carpet')?.addEventListener('click', () => { carpetOpen = false; picked = pickedItem = pickedBerry = null; draw(); });
    root.querySelectorAll<HTMLElement>('.shop-berry').forEach((el) =>
      el.addEventListener('click', (ev) => {
        const i = Number(el.dataset.i);
        const o = berries[i];
        if (o.sold) return;
        if ((ev.target as HTMLElement).closest('.buy-berry')) {
          if (run.money < o.price || run.berries.length >= run.maxBerries) return;
          run.money -= o.price;
          run.addBerry(o.id);
          o.sold = true;
          pickedBerry = null;
          restock('baie', i);
        } else {
          pickedBerry = pickedBerry === i ? null : i;
        }
        draw();
      }));
    root.querySelector('.attack-kecleon')?.addEventListener('click', (ev) => {
      const b = ev.currentTarget as HTMLButtonElement;
      // Deux clics : on ne déclenche pas un combat difficile par erreur
      if (!b.classList.contains('confirm')) {
        b.classList.add('confirm');
        b.textContent = 'Vraiment ? Combat très dur, et plus aucun marché ensuite';
        return;
      }
      attackNow();
    });
    bindDeck(root, run);
    // Un premier clic choisit la carte, le bouton « Acheter » confirme (pas d'achat par erreur)
    root.querySelector('.see-up-box')?.addEventListener('change', (ev) => { seeUp = (ev.target as HTMLInputElement).checked; draw(); });
    root.querySelectorAll<HTMLElement>('.shop-item').forEach((el) =>
      el.addEventListener('click', (ev) => {
        const i = Number(el.dataset.i);
        const o = offers[i];
        if (o.sold || locked(o)) return;
        if ((ev.target as HTMLElement).closest('.buy')) {
          if (run.money < o.price) return;
          run.money -= o.price;
          run.addCard(o.id);
          o.sold = true;
          picked = null;
          if (!rushCopies && !o.own) restock('carte', i); // l'Œuvre originale est en édition limitée
        } else {
          picked = picked === i ? null : i;
        }
        draw();
      }));
    root.querySelectorAll<HTMLElement>('.shop-relic:not(.shop-berry)').forEach((el) =>
      el.addEventListener('click', (ev) => {
        const i = Number(el.dataset.i);
        const o = items[i];
        if (o.sold) return;
        if ((ev.target as HTMLElement).closest('.buy-relic')) {
          if (run.money < o.price) return;
          run.money -= o.price;
          run.addRelic(o.id);
          sfx('tenu');
          o.sold = true;
          pickedItem = null;
          restock('objet', i);
        } else {
          pickedItem = pickedItem === i ? null : i;
        }
        draw();
      }));
    root.querySelector('.rush-shop-back')?.addEventListener('click', () => { rushTab = 'menu'; draw(); });
    root.querySelector('.rs-cards')?.addEventListener('click', () => { rushTab = 'cartes'; draw(); });
    root.querySelector('.rs-relics')?.addEventListener('click', () => { rushTab = 'objets'; draw(); });
    root.querySelector('.rs-remove')?.addEventListener('click', () => (root.querySelector('.remove') as HTMLElement | null)?.click());
    root.querySelector('.rs-upgrade')?.addEventListener('click', () => (root.querySelector('.rush-upgrade') as HTMLElement | null)?.click());
    root.querySelector('.rush-upgrade')?.addEventListener('click', () =>
      openDeckOverlay(root, {
        title: 'Quelle capacité améliorer ?', cancelLabel: 'Retour', upgradePreview: true, cards: run.deck.filter((c) => !c.upgraded && !CURSES.includes(c.defId) && c.defId !== 'charbon'),
        onPick: (uid) => {
          run.money -= upCost;
          run.rushUpgrades++;
          run.upgradeCard(uid);
          sfx('soin');
          draw();
        },
      }, run));
    root.querySelector('.remove')?.addEventListener('click', () =>
      openDeckOverlay(root, {
        title: 'Quelle capacité oublier ?', cancelLabel: 'Retour', cards: run.deck.filter((c) => !UNREMOVABLE.includes(c.defId)),
        onPick: (uid) => {
          run.money -= removeCost;
          run.removals++;
          run.removeCard(uid);
          removed = true;
          draw();
        },
      }, run));
    root.querySelector('.open-stall')?.addEventListener('click', () => { stallOpen = true; draw(); });
    root.querySelectorAll<HTMLElement>('.buy-toile').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const i = Number(b.closest<HTMLElement>('.toile')!.dataset.t);
      const t = toiles()[i];
      const pr = looted ? 0 : toileBuyPrice(t);
      if (!t || run.money < pr) return;
      run.money -= pr;
      run.addCard(t.defId, t.upgraded);
      saveHooks.toiles?.buy(i);
      sfx('baie');
      draw();
    }));
    root.querySelector('.sell-art')?.addEventListener('click', () => {
      openDeckOverlay(root, {
        title: 'Quelle toile vendre ?', cards: run.deck.filter((c) => isCopy(c.defId)), cancelLabel: 'Retour',
        onPick: (uid) => {
          const c = run.deck.find((x) => x.uid === uid)!;
          run.money += toilePrice(c.defId, c.upgraded);
          saveHooks.toiles?.sell({ defId: c.defId, upgraded: c.upgraded });
          run.removeCard(uid);
          artSold++;
          run.typeKills.ventes = (run.typeKills.ventes ?? 0) + 1; // skin Tagueur de Rue
          sfx('baie');
          draw();
        },
      }, run);
    });
    root.querySelector('.leave')?.addEventListener('click', done);
  };
  draw();
}

/** Place du marché : décor d'échoppe, le marchand à droite (on clique dessus pour ouvrir le tapis d'articles). */
export function shopScene(o: { keeper: string; keeperCls?: string; bubble: string; title: string; actions: string; carpet: string; theme?: string; bg?: string; hero?: string; heroHtml?: string; scenic?: boolean; carpetImg?: string; carpetCls?: string }): string {
  return `
    <div class="shop-scene ${o.theme ?? ''} ${o.bg ? 'has-bg' : ''} ${o.scenic ? 'scenic' : ''}" ${o.bg ? `style="background-image:url('${asset(o.bg)}')"` : ''}>
      <svg class="shop-decor" viewBox="0 0 1280 640" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="wood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--wood1)"/><stop offset="1" stop-color="var(--wood2)"/></linearGradient>
          <pattern id="stripes" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="40" height="80" fill="var(--awn1)"/><rect x="40" width="40" height="80" fill="var(--awn2)"/></pattern>
        </defs>
        <rect y="470" width="1280" height="170" fill="var(--ground)"/>
        <ellipse cx="640" cy="560" rx="560" ry="40" fill="#0005"/>
        <!-- Échoppe -->
        <rect x="160" y="150" width="20" height="340" fill="url(#wood)"/><rect x="1100" y="150" width="20" height="340" fill="url(#wood)"/>
        <path d="M120 150 L1160 150 L1120 250 L160 250 Z" fill="url(#stripes)" stroke="#2a1606" stroke-width="6"/>
        <path d="M160 250 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0 q32 30 64 0" fill="var(--awn1)" stroke="#2a1606" stroke-width="5"/>
        <rect x="200" y="300" width="880" height="34" rx="6" fill="url(#wood)" stroke="#2a1606" stroke-width="5"/>
        <rect x="220" y="334" width="840" height="150" fill="var(--wood2)" stroke="#2a1606" stroke-width="5"/>
        <g stroke="#2a1606" stroke-width="3" opacity="0.5"><line x1="220" y1="384" x2="1060" y2="384"/><line x1="220" y1="434" x2="1060" y2="434"/></g>
        <!-- Marchandises sur le comptoir -->
        <g stroke="#2a1606" stroke-width="4">
          <circle cx="290" cy="280" r="22" fill="#e8483f"/><path d="M268 280h44" /><circle cx="290" cy="280" r="7" fill="#fff"/>
          <rect x="340" y="250" width="56" height="50" rx="6" fill="#c9a061"/><rect x="420" y="262" width="40" height="38" rx="5" fill="#7ab8e8"/>
          <circle cx="510" cy="284" r="16" fill="#5b9bff"/><circle cx="545" cy="286" r="14" fill="#f5c84c"/><circle cx="578" cy="284" r="15" fill="#ff7aa8"/>
          <rect x="620" y="240" width="30" height="60" rx="8" fill="#9de0c8"/><rect x="664" y="252" width="30" height="48" rx="8" fill="#ffd27a"/>
        </g>
        <!-- Lanternes -->
        <g class="lanterns"><line x1="300" y1="250" x2="300" y2="290" stroke="#2a1606" stroke-width="3"/><circle cx="300" cy="300" r="0" fill="none"/>
          <ellipse class="lantern" cx="230" cy="290" rx="16" ry="22" fill="var(--lamp)" stroke="#2a1606" stroke-width="4"/>
          <ellipse class="lantern" cx="1050" cy="290" rx="16" ry="22" fill="var(--lamp)" stroke="#2a1606" stroke-width="4"/></g>
        <!-- Caisses -->
        <g stroke="#2a1606" stroke-width="5"><rect x="60" y="420" width="110" height="90" fill="url(#wood)"/><path d="M60 420l110 90M170 420l-110 90" stroke-width="3"/>
          <rect x="1150" y="440" width="90" height="72" fill="url(#wood)"/></g>
      </svg>
      <div class="shop-title"><h1 class="node-title">${o.title}</h1></div>
      <div class="shop-stall" title="Voir les articles"></div>
      ${o.heroHtml ?? (o.hero ? `<img class="shop-hero" src="${o.hero}" alt="">` : '')}
      ${o.scenic ? `<button class="shop-keeper hotspot" aria-label="Voir les articles"><span class="shop-bubble">${o.bubble}</span></button>`
        : o.keeper ? `<button class="shop-keeper ${o.keeperCls ?? ''}"><img src="${o.keeper}" alt=""><span class="shop-bubble">${o.bubble}</span></button>` : `<p class="shop-bubble alone">${o.bubble}</p>`}
      <div class="shop-scene-actions">${o.actions}</div>
      ${o.carpet ? `<div class="carpet-wrap"><div class="carpet painted ${o.carpetCls ?? ''}" style="background-image:url('${asset(o.carpetImg ?? (o.theme === 'dark' ? 'illustrations/tapis-marche-noir.webp' : 'illustrations/tapis-kecleon.webp'))}')">${o.carpet}</div></div>` : ''}
    </div>`;
}

/** Événement mystère. */
/** Multijoueur : l'événement est le même pour les deux joueurs, et chaque choix se vote. */
export interface EventCoop {
  /** L'hôte annonce l'événement tiré (l'invité reçoit le même en forcedId). */
  onPicked?(id: string, reversed: boolean): void;
  /** Vote d'un choix (n = étape de l'événement) : renvoie le choix retenu pour les deux. */
  choose(n: number, i: number): Promise<number>;
  /** Issue de l'événement pour ce joueur : un combat ? Renvoie true si le partenaire combat aussi. */
  outcome(fight: boolean): Promise<boolean>;
  partner: string;
}

export function renderEvent(root: HTMLElement, run: Run, done: Done, forcedId?: string, onFight?: (f: EventFight, coop?: boolean) => void, coop?: EventCoop): void {
  // Environ 4 événements sur 10 sont des arcanes majeurs, les autres des rencontres Pokémon ; jamais deux fois le même dans une run
  const fresh = (list: GameEvent[]) => list.filter((e) => !run.seenEvents.includes(e.id));
  const tarot = fresh(TAROT_EVENTS), classic = fresh(EVENTS).filter((e) => (!e.zone || e.zone === run.zone.id) && (!e.acts || e.acts.includes(run.act)) && (!e.when || e.when(run)) && (!e.chance || run.rng.next() < e.chance)); // les événements de zone restent dans leur zone
  // Ruines Alpha : les événements des Zarbi sortent bien plus souvent (1 chance sur 2 tant qu'il en reste)
  const unown = run.zone.id === 'ruines-alpha' ? classic.filter((e) => e.id === 'zarbi-mots' || e.id === 'miroir-zarbi' || e.id === 'zarbi-mur') : [];
  // Événements rares : 8 % des cases « ? », jamais deux fois le même
  const rares = fresh([...RARE_EVENTS, ...QUEST_EVENTS]).filter((e) => (!e.acts || e.acts.includes(run.act)) && (!e.when || e.when(run)));
  // Monde Glitché : MissingNo. surgit très souvent (et peut revenir)
  const glitchy = run.zone.id === 'monde-glitche' && run.rng.next() < 0.45 ? EVENTS.filter((e) => e.id === 'missingno') : [];
  const pool = glitchy.length ? glitchy : rares.length && run.rng.next() < 0.08 ? rares : unown.length && run.rng.next() < 0.5 ? unown : tarot.length && (run.rng.next() < 0.4 || !classic.length) ? tarot : classic.length ? classic : EVENTS.filter((e) => !e.zone);
  const forced = forcedId?.replace(/-inverse$/, '');
  // Quelorior Flambeur : le Casino de Léopardus tombe souvent (et peut revenir)
  const casino = forced === 'casino' || (!forced && run.gambler && run.rng.next() < 0.35);
  // Quêtes en deux temps : la suite arrive à la première case « ? » de l'acte suivant
  const quest = forced ? QUEST_FOLLOWUPS.find((e) => e.id === forced)?.id : pendingQuest(run);
  const ev: GameEvent = forced === 'team-rocket' ? rocketEvent(run) : quest && !casino ? QUEST_FOLLOWUPS.find((e) => e.id === quest)! : casino ? casinoEvent(run) : forced === 'accueil' ? welcomeEvent(run) : forced === 'celebi' ? celebiEvent(run) : forced === 'lacs' ? lacsEvent(run) : forced === 'spiritomb' || (!forced && run.relics.includes('cle-de-voute') && !run.seenEvents.includes('spiritomb')) ? spiritombEvent() : forced === 'photo-ningale' || (!forced && run.shedinja && run.act === 2 && run.relics.includes('photo-ningale') && !run.seenEvents.includes('photo-ningale')) ? photoEvent() : [...TAROT_EVENTS, ...EVENTS, ...RARE_EVENTS, ...QUEST_EVENTS].find((e) => e.id === forced) ?? run.rng.pick(pool);
  run.seenEvents.push(ev.id);
  // Arcane inversé (1 chance sur 4) : la carte est retournée, avec des effets extrêmes
  const reversed = !!ev.reversed && (forcedId ? forcedId.endsWith('-inverse') : run.rng.next() < 0.25);
  coop?.onPicked?.(ev.id, reversed);
  const built = ev.build?.(run);
  const text = reversed ? ev.reversed!.text : built?.text ?? ev.text;
  const baseChoices = reversed ? ev.reversed!.choices : built?.choices ?? ev.choices;
  // Aucun choix possible (deck trop petit, pas assez de ₽…) : on peut toujours repartir, jamais bloqué
  const choices = baseChoices.some((c) => choiceOk(c, run)) ? baseChoices
    : [...baseChoices, { label: 'Passer ton chemin', detail: 'Rien ne se passe', apply: () => 'Tu reprends ta route.' }];
  const title = reversed ? `${ev.title} (inversé)` : ev.title;
  const before = new Map(run.deck.map((c) => [c.uid, `${c.defId}|${c.upgraded}`]));
  const refreshBar = () => {
    root.querySelector('.tb-hp')!.textContent = `PV ${run.hp}/${run.maxHp}`;
    root.querySelector('.tb-money')!.textContent = `${run.money} ₽`;
    root.querySelector('.tb-deck')!.textContent = `Deck ${run.deck.length}`;
    root.querySelectorAll('.tb-berries').forEach((el) => (el.innerHTML = berrySlots(run)));
    root.querySelectorAll('.tb-relics').forEach((el) => (el.innerHTML = relicTrayHtml(run)));
  };
  const showResult = (text: string) => {
    // Cartes ajoutées, transformées ou enchantées par l'événement : on les montre
    const changed = run.deck.filter((c) => { const b = before.get(c.uid); return !b || b !== `${c.defId}|${c.upgraded}`; });
    const groups = new Map<string, { id: string; up: boolean; n: number }>();
    for (const c of changed) { const k = `${c.defId}|${c.upgraded}`; const g = groups.get(k); if (g) g.n++; else groups.set(k, { id: c.defId, up: c.upgraded, n: 1 }); }
    const shown = [...groups.values()].slice(0, 6);
    const cardsHtml = shown.length ? `<div class="event-gained"><small>${changed.length > 1 ? 'Nouvelles cartes' : 'Nouvelle carte'}</small><div class="event-gained-row">${shown.map((g) => `<div class="gained">${renderCard(cardDef(g.id, g.up))}${g.n > 1 ? `<span class="gained-n">×${g.n}</span>` : ''}</div>`).join('')}</div></div>` : '';
    root.querySelector('.event-choices')!.innerHTML = `<p class="event-result">${esc(text)}</p><div class="event-after">${cardsHtml}<button class="btn primary leave">Continuer</button></div>`;
    root.querySelector('.leave')!.addEventListener('click', done);
    refreshBar();
    if (run.pendingBerries.length) {
      // Baies données par l'événement sans place dans le sac : à ramasser si on libère un emplacement
      const list = run.pendingBerries.splice(0);
      const box = document.createElement('div');
      box.className = 'loot-list event-loot';
      const drawLoot = () => {
        box.innerHTML = list.map((id, i) => `<button class="loot-row ${run.berries.length >= run.maxBerries ? 'full' : ''}" data-i="${i}">${berryIcon(id, 'loot-icon')}<span><b>${esc(BERRY_DEFS[id].name)}</b><small>${run.berries.length >= run.maxBerries ? 'Sac plein : jette une baie (clic sur une baie en haut) pour la prendre' : 'Clique pour la ranger dans ton sac'}</small></span></button>`).join('');
      };
      box.addEventListener('click', (ev) => {
        const b = (ev.target as HTMLElement).closest<HTMLElement>('.loot-row');
        if (!b) return;
        const i = Number(b.dataset.i);
        if (!run.addBerry(list[i])) { drawLoot(); return; }
        list.splice(i, 1);
        sfx('baie');
        refreshBar();
        drawLoot();
      });
      drawLoot();
      root.querySelector('.event-result')!.after(box);
    }
  };
  // Illustration de scène (Gemini) : à gauche comme un arcane, les choix à droite
  const scene = ev.tarot ? undefined : EVENT_SCENES.get(ev.id) ?? (ev.image.includes('illustrations/') && !ev.images ? asset(ev.image) : undefined);
  const art = scene ? `<img class="tarot-card event-scene" src="${scene}" alt="${esc(ev.title)}">`
    : ev.tarot
    ? (ev.image
      ? `<img class="tarot-card ${reversed ? 'reversed' : ''}" src="${asset(ev.image)}" alt="${esc(ev.title)}">`
      : `<div class="tarot-card tarot-blank"><span>${esc(ev.title.split(' — ')[0])}</span><img src="${asset(ev.sprite ?? '')}" alt=""><b>${esc(ev.title.split(' — ')[1] ?? '')}</b></div>`)
    : ev.images ? `<div class="event-duo">${ev.images.map((im) => `<img class="event-img poke" src="${asset(im)}" alt="">`).join('')}</div>`
    : ev.image.includes('illustrations/') ? `<img class="event-illus" src="${asset(ev.image)}" alt="">`
    : `<img class="event-img ${ev.image.includes('sprites/pokemon') ? 'poke' : ''}" src="${asset(ev.image)}" alt="">`;
  // Célébi : l'illustration en plein écran, le dialogue et les choix par-dessus
  if (ev.id === 'celebi' || ev.id === 'lacs' || ev.id === 'spiritomb') {
    root.innerHTML = `<div class="node-screen welcome celebi ${ev.id === 'lacs' ? 'lacs' : ''}">${topbar(run, run.zone.name)}
      <div class="welcome-scene celebi-scene" style="background-image:url('${asset(ev.image)}')">
        <div class="welcome-dialog"><b>${esc(title)}</b><p class="event-text">${esc(text)}</p></div>
        <div class="event-choices welcome-choices celebi-choices">
          ${choices.map((c, i) => `<button class="choice" data-i="${i}" ${choiceOk(c, run) ? '' : 'disabled'}><b>${esc(c.label)}</b><span>${esc(c.detail)}</span></button>`).join('')}
        </div>
      </div></div>`;
  } else
  // Accueil de Grodoudou : la scène se passe dans le décor de la zone, ton Pokémon à gauche, la Guilde à droite
  if (ev.images && ev.id === 'accueil') {
    const fr = zoneBgFrame(run.zone.id);
    root.innerHTML = `<div class="node-screen welcome">${topbar(run, run.zone.name)}
      <div class="welcome-scene" style="background-image:url('${asset(run.zone.background)}');${fr ? `background-size:${fr[0]}px auto;background-position:center ${fr[1]}px` : ''}">
        <div class="weather weather-${run.zone.weather}">${weatherParticles(run.zone.weather)}</div>
        ${heroImgs(run, 'welcome-hero')}
        <div class="welcome-guild">${ev.images.map((im, i) => `<img class="welcome-npc n${i}" data-npc="${i ? 'pijako' : 'grodoudou'}" src="${asset(im)}" alt="">`).join('')}</div>
        <div class="welcome-dialog"><b>${esc(title)}</b><p class="event-text">${esc(text)}</p></div>
        <div class="event-choices welcome-choices">
          ${choices.map((c, i) => `<button class="choice" data-i="${i}" ${choiceOk(c, run) ? '' : 'disabled'}><b>${esc(c.label)}</b><span>${esc(c.detail)}</span></button>`).join('')}
        </div>
      </div></div>`;
  } else root.innerHTML = shell(run, 'Événement', `
    <div class="event-panel ${ev.rare ? 'rare-event' : ''} ${ev.tarot || scene ? 'tarot' : ''} ${scene ? 'has-scene' : ''} ${reversed ? 'is-reversed' : ''}">
      ${art}
      <div class="event-side">
        ${ev.rare ? '<div class="rare-event-badge">Événement rare</div>' : ''}<h1 class="node-title">${esc(title)}</h1>
        <p class="event-text">${esc(text)}</p>
        <div class="event-choices">
          ${choices.map((c, i) => {
            const ok = choiceOk(c, run);
            return `<button class="choice" data-i="${i}" ${ok ? '' : 'disabled'}><b>${esc(c.label)}</b><span>${esc(c.detail)}</span></button>`;
          }).join('')}
        </div>
      </div>
    </div>`, 'event');
  bindDeck(root, run);
  // Zorua : à l'accueil, cliquer sur Grodoudou ou Pijako propose de prendre sa forme
  root.querySelectorAll<HTMLElement>('.welcome-npc[data-npc]').forEach((im) => im.addEventListener('click', () => askDisguise(root, run, NPC_FORMS[im.dataset.npc!], () => {})));
  const results: string[] = [];
  const doPick = (p: EventPick, left: number) => {
    // Bosquet Tagué : le cristal Téracristallise une carte (type au hasard)
    if (p.pick === 'terastal') return openTeraPicker(root, run, { title: p.text, random: true }, (res) => { refreshBar(); showResult(res ?? 'Tu laisses le cristal briller sans y toucher.'); });
    // Bosquet Tagué : les Tag-Tag taguent une carte deux fois (deux couleurs de bombe)
    if (p.pick === 'taguer2') {
      const cards = run.deck.filter((c) => { const d = cardDef(c.defId, c.upgraded); return d.category !== 'statut' && !CURSES.includes(c.defId) && (d.tags?.length ?? 0) <= MAX_TAGS - 2; });
      if (!cards.length) return showResult('Aucune carte ne peut être taguée.');
      return openDeckOverlay(root, {
        title: p.text, cards, cancelLabel: 'Annuler',
        onPick: (uid) => {
          const card = run.deck.find((c) => c.uid === uid)!;
          const name = cardDef(card.defId, card.upgraded).name;
          const layer = document.createElement('div');
          layer.className = 'weave-layer';
          const box = document.createElement('div');
          box.className = 'weave-box tag-choice';
          layer.appendChild(box);
          (root.querySelector('.node-screen') ?? root).appendChild(layer);
          const step = (n: number) => {
            box.innerHTML = '';
            box.appendChild(tagPicker(card.defId, card.upgraded, tagOptions(cardDef(card.defId).tags ?? []), (fx) => {
              card.defId = tagId(fx, card.defId);
              sfx('baie');
              if (n === 1) return step(2);
              layer.remove();
              refreshBar();
              showResult(`Les Tag-Tag couvrent ${name} de peinture : deux couleurs, pour toute la run !`);
            }, n === 1 ? '1re couleur' : '2e couleur'));
          };
          step(1);
        },
        onCancel: () => showResult('Les Tag-Tag haussent les épaules et repartent peindre leurs arbres.'),
      }, run);
    }
    // Arme de la Destinée : on tisse l'arme (un fil d'attaque, puis un fil au choix) et on la nomme
    if (p.pick === 'destinee') {
      const step = (title: string, keys: string[], onPick: (k: string) => void) => {
        root.querySelector('.weave-layer')?.remove();
        const layer = document.createElement('div');
        layer.className = 'weave-layer';
        layer.innerHTML = `<div class="weave-box"><h2>${title}</h2><div class="choice-row">${keys.map((k) => {
          const e = WEAVE_FX[k];
          return `<button class="choice" data-k="${k}"><b>${e.name}</b><span>${cardText({ ...cardDef(weaveId(k, k)), effects: [e.make(false)] }, null, null)}</span></button>`;
        }).join('')}</div></div>`;
        (root.querySelector('.node-screen') ?? root).appendChild(layer);
        layer.querySelectorAll<HTMLElement>('[data-k]').forEach((b) => b.addEventListener('click', () => onPick(b.dataset.k!)));
      };
      const blades = [...DESTINY_BLADES].sort(() => run.rng.next() - 0.5).slice(0, 3);
      step('Le tranchant de l’arme : choisis son attaque', blades, (a) => step('L’âme de l’arme : choisis un second effet', weaveChoices(() => run.rng.next()), (b) => {
        run.addCard(destineeId(0, a, b));
        const layer = root.querySelector('.weave-layer')!;
        layer.innerHTML = `<div class="weave-box"><h2>L’Arme de la Destinée est forgée !</h2><p>Elle deviendra plus forte à chaque Pokémon qu’elle mettra K.O.</p><div class="weave-result"></div></div>`;
        nameCreatedCard(layer.querySelector('.weave-result')!, run, run.deck[run.deck.length - 1].uid, () => { layer.remove(); showResult('L’arme vibre entre tes mains, impatiente de servir.'); }, 'Prendre l’arme');
      }));
      return;
    }
    let cards = p.pick === 'ameliorer' ? run.deck.filter((c) => !c.upgraded && !CURSES.includes(c.defId) && c.defId !== 'charbon')
      : p.pick === 'enchanter' && p.enchant ? run.deck.filter((c) => ENCHANTS[p.enchant!]?.ok(cardDef(c.defId, c.upgraded)) && !cardDef(c.defId, c.upgraded).enchants?.includes(p.enchant!))
      : p.pick === 'glitcher' ? run.deck.filter((c) => { const d = cardDef(c.defId, c.upgraded); return !d.glitch && d.category !== 'statut' && !CURSES.includes(c.defId) && !d.keywords?.includes('injouable'); })
      : p.pick === 'enchanter' ? run.deck.filter((c) => { const d = cardDef(c.defId, c.upgraded); return (!d.enchant || run.weaver) && d.category !== 'statut' && !d.keywords?.includes('injouable'); })
      : run.deck.filter((c) => (p.pick !== 'retirer' && p.pick !== 'transformer' && p.pick !== 'monde') || !UNREMOVABLE.includes(c.defId));
    if (p.filter === 'enchantee') cards = cards.filter((c) => !!cardDef(c.defId, c.upgraded).enchants?.length);
    if (p.filter === 'epuisee') cards = cards.filter((c) => !!cardDef(c.defId, c.upgraded).keywords?.includes('epuisee'));
    if (p.filter === 'malediction') cards = cards.filter((c) => CURSES.includes(c.defId) || c.defId === 'charbon');
    // La Tempérance : fusionne deux cartes, comme à la Pension
    if (p.pick === 'fusionner') {
      const okPair = (a: Card, b: Card) => canFuse(cardDef(a.defId, a.upgraded), cardDef(b.defId, b.upgraded)) && (!run.noCardGain || isCopy(a.defId) || isCopy(b.defId));
      const elig = run.deck.filter((c) => run.deck.some((o) => o.uid !== c.uid && okPair(c, o)));
      if (elig.length < 2) return showResult([...results, 'Aucune paire de cartes ne peut fusionner.'].join(' '));
      openDeckOverlay(root, {
        title: p.text, cards: elig, cancelLabel: 'Annuler',
        onPick: (uidA) => {
          const a = run.deck.find((c) => c.uid === uidA)!;
          openDeckOverlay(root, {
            title: `${cardDef(a.defId, a.upgraded).name} + … ? Choisis la deuxième carte`, cards: run.deck.filter((o) => o.uid !== uidA && okPair(a, o)), cancelLabel: 'Annuler',
            onPick: (uidB) => {
              const b = run.deck.find((c) => c.uid === uidB)!;
              run.removeCard(uidA); run.removeCard(uidB);
              run.addCard(fusionId(a.defId, a.upgraded, b.defId, b.upgraded));
              sfx('soin'); refreshBar();
              showResult(`${cardDef(a.defId, a.upgraded).name} et ${cardDef(b.defId, b.upgraded).name} ne font plus qu’une : ${cardDef(run.deck[run.deck.length - 1].defId).name} !`);
            },
            onCancel: () => showResult('Manaphy repose ses jarres.'),
          }, run);
        },
        onCancel: () => showResult('Manaphy repose ses jarres.'),
      }, run);
      return;
    }
    if (!cards.length) return showResult([...results, 'Aucune carte ne convient.'].join(' '));
    openDeckOverlay(root, {
      title: p.text, cards, upgradePreview: p.pick === 'ameliorer', cancelLabel: results.length || p.pick === 'monde' ? 'Terminer' : 'Annuler',
      onPick: (uid) => {
        const card = run.deck.find((c) => c.uid === uid)!;
        const name = cardDef(card.defId).name;
        if (p.pick === 'ameliorer') { run.upgradeCard(uid); results.push(`${name} est améliorée !`); }
        else if (p.pick === 'retirer') { run.removeCard(uid); results.push(`Tu as oublié ${name}.`); }
        else if (p.pick === 'dupliquer') { run.addCard(card.defId, card.upgraded); results.push(`${name} est dupliquée.`); }
        else if (p.pick === 'glitcher') { card.defId = `glitch:${card.defId}`; run.typeKills.glitch = (run.typeKills.glitch ?? 0) + 1; results.push(`M̷i̴s̸s̵i̶n̷g̸N̵o̶. corrompt ${name} : elle devient Glitchée !`); }
        else if (p.pick === 'enchanter') {
          const k = run.enchantCard(uid, { force: p.enchant, min: p.minRarity });
          const tier = k ? (ENCHANTS[k].rarity === 'legendaire' ? ' ★ LÉGENDAIRE !' : ENCHANTS[k].rarity === 'epique' ? ' ◆ Épique !' : ENCHANTS[k].rarity === 'rare' ? ' ◆ Rare !' : '') : '';
          results.push(k ? `${name} est enchantée : ✦ ${ENCHANTS[k].name} (${ENCHANTS[k].text})${tier}` : `${name} ne peut pas être enchantée.`);
        }
        else if (p.pick === 'monde') {
          run.removeCard(uid);
          const id = run.foreignCard();
          run.addCard(id, card.upgraded);
          results.push(`${name} → ${cardDef(id).name}.`);
        }
        else {
          run.removeCard(uid);
          const id = run.cardChoices('combat', 1)[0];
          run.addCard(id, !!p.upgraded);
          results.push(`${name} devient ${cardDef(id).name} !`);
        }
        refreshBar();
        if (left > 1 && run.deck.length > 1) return doPick({ ...p, text: p.pick === 'monde' ? `Encore ${left - 1} au maximum. ${results.join(' ')}` : `Encore ${left - 1} carte${left - 1 > 1 ? 's' : ''} : ${p.text.replace(/^Encore \d+ cartes? : /, '')}` }, left - 1);
        if (p.then) return doPick({ pick: p.then, text: p.then === 'ameliorer' ? 'Puis, quelle carte renaît plus forte ?' : 'Choisis une carte.' }, 1);
        showResult(results.join(' '));
      },
      onCancel: () => showResult(results.length ? results.join(' ') : 'Tu renonces et reprends ta route.'),
    }, run);
  };
  // Infobulle : la carte proposée par le choix, au survol
  let stepCount = 0;
  const wire = (choices: EventChoice[]) => {
  const list = choices, stepN = stepCount++;
  root.querySelectorAll<HTMLElement>('.event-choices .choice').forEach((b) => {
    const id = choices[Number(b.dataset.i)]?.card;
    if (!id) return;
    b.classList.add('has-card');
    let tip: HTMLElement | null = null;
    const hide = () => { tip?.remove(); tip = null; };
    b.addEventListener('mouseenter', () => {
      hide();
      tip = document.createElement('div');
      tip.className = 'event-card-tip';
      tip.innerHTML = renderCard(cardDef(id));
      document.body.appendChild(tip);
      const r = b.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      // Au-dessus du choix (ou à côté s'il n'y a pas la place)
      const above = r.top - h - 12 >= 48;
      const left = above ? r.left + r.width / 2 - w / 2 : r.right + 14 + w <= window.innerWidth ? r.right + 14 : r.left - w - 14;
      const top = above ? r.top - h - 12 : r.top + r.height / 2 - h / 2;
      tip.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, left))}px`;
      tip.style.top = `${Math.max(8, Math.min(window.innerHeight - h - 8, top))}px`;
    });
    b.addEventListener('mouseleave', hide);
    b.addEventListener('click', hide);
  });
  // Un seul choix par étape : un double-clic (ou un clic pendant que la carte à choisir est ouverte) ne doit pas
  // appliquer l'effet deux fois (ex. PV max perdus en boucle)
  let chosen = false;
  root.querySelectorAll<HTMLElement>('.event-choices .choice').forEach((b) =>
    b.addEventListener('click', () => {
      if (chosen) return;
      chosen = true;
      root.querySelectorAll<HTMLButtonElement>('.event-choices .choice').forEach((x) => { x.disabled = true; });
      const mine = Number(b.dataset.i);
      if (!coop) return go(mine);
      // Multijoueur : on attend le choix du partenaire (si vous n'êtes pas d'accord, une pièce décide)
      b.classList.add('coop-my-choice');
      const wait = document.createElement('p');
      wait.className = 'coop-choice-wait';
      wait.textContent = `En attente du choix de ${coop.partner}…`;
      root.querySelector('.event-choices')!.appendChild(wait);
      void coop.choose(stepN, mine).then((j) => {
        wait.remove();
        if (j !== mine) toast(`${coop.partner} a choisi « ${list[j].label} » et la pièce lui donne raison !`);
        if (!choiceOk(list[j], run)) { void coop.outcome(false); return showResult('Tu ne peux pas suivre ce choix : tu passes ton chemin.'); }
        go(j);
      });
    }));
  const go = (idx: number): void => {
      const r = list[idx].apply(run);
      refreshBar();
      if (typeof r === 'string') { void coop?.outcome(false); return showResult(r); }
      if ('fight' in r) {
        root.querySelector('.event-choices')!.innerHTML = `<p class="event-result">${esc(r.text)}</p><button class="btn primary leave">Combattre !</button>`;
        const both = coop ? coop.outcome(true) : Promise.resolve(false);
        root.querySelector('.leave')!.addEventListener('click', () => { void both.then((together) => (onFight ? onFight(r, together) : done())); });
        return;
      }
      // Événement à plusieurs étapes : nouveau texte, nouveaux choix
      if ('step' in r) {
        root.querySelector('.event-text')!.textContent = r.step.text;
        const list = r.step.choices;
        root.querySelector('.event-choices')!.innerHTML = list.map((c, i) => `<button class="choice" data-i="${i}" ${choiceOk(c, run) ? '' : 'disabled'}><b>${esc(c.label)}</b><span>${esc(c.detail)}</span></button>`).join('');
        return wire(list);
      }
      // Choisis 1 carte parmi plusieurs
      if ('offer' in r) {
        void coop?.outcome(false);
        const box = root.querySelector('.event-choices')!;
        box.innerHTML = `<p class="event-result">${esc(r.text)}</p><div class="card-row card-choice-row event-offer">${r.offer.map((id) => renderCard(cardDef(id, !!r.upgraded), { classes: 'pickable' }).replace('<div class="card', `<div data-pick="${id}" class="card`)).join('')}</div><button class="btn leave-offer">Ne rien prendre</button>`;
        box.querySelectorAll<HTMLElement>('[data-pick]').forEach((c) => c.addEventListener('click', () => {
          run.addCard(c.dataset.pick!, !!r.upgraded);
          sfx('carte');
          showResult(`Tu gagnes ${cardDef(c.dataset.pick!, !!r.upgraded).name} !`);
        }));
        box.querySelector('.leave-offer')!.addEventListener('click', () => showResult('Tu laisses les cartes et reprends ta route.'));
        return;
      }
      void coop?.outcome(false);
      doPick(r, r.count ?? 1);
  };
  };
  wire(choices);
}

/** Trésor : une Poké Ball qui contient un objet tenu et quelques Pokédollars. */
/** Butin du Coffre mystère : le Rouage du Temps en premier (si débloqué), sinon au hasard un objet, une carte, beaucoup de ₽ ou 2 baies. */
export function treasureLoot(run: Run, big = false): { money: number; cards: string[]; relic?: string; relicChoices?: string[]; berry?: string } {
  if (run.cogsUnlocked && !run.relics.includes('rouage-temps')) return { money: 0, cards: [], relicChoices: ['rouage-temps', run.rollRelics(1)[0]] };
  const kinds: ('objet' | 'carte' | 'argent' | 'baies')[] = run.noCardGain ? ['objet', 'argent', 'baies'] : ['objet', 'carte', 'argent', 'baies'];
  const k = run.rng.pick(kinds);
  if (k === 'objet') return { money: 0, cards: [], relic: run.rollRelics(1)[0] };
  if (k === 'carte') return { money: 0, cards: run.cardChoices(big ? 'elite' : 'combat', 3) };
  if (k === 'argent') return { money: big ? run.rng.int(110, 170) : run.rng.int(70, 120), cards: [] };
  run.pendingBerries.push(run.rollBerry());
  return { money: 0, cards: [], berry: run.rollBerry() };
}

export function renderTreasure(root: HTMLElement, run: Run, done: Done): void {
  // La Poké Ball scintillante donne toujours un objet tenu (le Rouage du Temps d'abord, s'il est débloqué)
  // Rouage du Temps : au choix avec un objet au hasard (s'il n'est pas pris, il revient au prochain trésor)
  const cog = run.cogsUnlocked && !run.relics.includes('rouage-temps');
  renderReward(root, run, { money: 0, cards: [], ...(cog ? { relicChoices: ['rouage-temps', run.rollRelics(1)[0]] } : { relic: run.rollRelics(1)[0] }), title: 'Une Poké Ball scintillante !', label: 'Trésor' }, done);
}

/** Fin de run : défaite ou gardien vaincu, avec l'EXP gagnée et les cartes débloquées. */
export function renderRunEnd(
  root: HTMLElement, run: Run, victory: boolean,
  xp: { exp: number; lines: ExpLine[]; before: number; after: number; newCards: string[]; newRelics: string[]; total: number },
  onMenu: Done, onRetry: Done,
  rush?: { score: number; time: number; newScore: boolean; newTime: boolean },
): void {
  const name = CHARACTERS[run.character].name;
  const startTotal = xp.total - xp.exp;
  const startLvl = xp.before;
  root.innerHTML = `
    <div class="run-end ${victory ? 'win' : 'lose'} ${run.mode === 'rush' ? 'rush' : ''}">
      <h1>${run.mode === 'rush' ? (victory ? 'La faille est refermée !' : 'Fin du Boss Rush') : run.mode === 'perso' ? (victory ? 'Partie personnalisée terminée !' : 'Fin de la partie personnalisée') : run.mode === 'jour' ? (victory ? 'Run du jour réussie !' : 'Fin de la Run du jour') : run.mode === 'nuit' ? (victory ? 'La Nuit Noire est dissipée !' : 'Fin de la Nuit Noire') : victory ? 'Dialga Primal est apaisé !' : 'Fin de la run'}</h1>
      <p>${run.mode === 'rush'
        ? (victory ? `${esc(name)} a vaincu Palkia et refermé la faille qu’il avait ouverte au-dessus des Colonnes Lances. L’espace se recoud doucement… Merci d'avoir joué !`
          : `${esc(name)} est tombé à l'étape ${run.floor + 1} du Boss Rush, dans les Colonnes Lances.`)
        : run.mode === 'nuit'
        ? (victory ? `${esc(name)} et ${run.nuitAlly === 'zamazenta' ? 'Zamazenta' : 'Zacian'} ont vaincu Éthernatos : le ciel de Galar retrouve ses étoiles. Merci d'avoir joué !` : `${esc(name)} est tombé pendant la Nuit Noire, à l'étage ${run.floor}.`)
        : victory && (run.finalBoss || run.finalChampion)
        ? `${esc(name)} a atteint le sommet de la Tour du Temps et vaincu ${esc(finalFoeName(run))}. Merci d'avoir joué !`
        : victory
        ? `${esc(name)} a atteint le sommet de la Tour du Temps et rendu au temps son cours. Les engrenages se remettent à tourner… Merci d'avoir joué !`
        : `${esc(name)} est tombé à l'étage ${run.floor} de la Tour du Temps.`}</p>
      <div class="run-stats">
        ${rush ? `<div class="rush-stat ${rush.newScore ? 'record' : ''}"><b>${rush.score.toLocaleString('fr-FR')}</b><span>score${rush.newScore ? ' · <i>Nouveau record !</i>' : ''}</span></div>
        <div class="rush-stat ${rush.newTime ? 'record' : ''}"><b>⏱ ${fmtChrono(rush.time)}</b><span>chrono${rush.newTime ? ' · <i>Nouveau record !</i>' : ''}</span></div>` : ''}
        <div><b>${run.mode === 'rush' ? run.floor : run.floor}</b><span>${run.mode === 'rush' ? 'étapes franchies' : 'étage atteint'}</span></div>
        <div><b>${run.elitesDefeated}</b><span>dominants vaincus</span></div>
        <div><b>${run.deck.length}</b><span>cartes dans le deck</span></div>
      </div>
      <div class="end-cols">
      ${fightStatsHtml(run) || '<div class="fight-stats empty">Aucun combat livré.</div>'}
      <div class="exp-box">
        <div class="exp-detail">${xp.lines.map((l, i) => `
          <div class="exp-row" style="--d:${i}">
            <span>${esc(l.label)}${l.count !== undefined ? ` <em>× ${l.count}</em>` : ''}</span>
            <b>${l.amount < 0 ? '−' : '+'}${Math.abs(l.amount)}</b>
          </div>`).join('') || '<div class="exp-row" style="--d:0"><span>Aucune EXP cette fois…</span><b>+0</b></div>'}
        </div>
        <div class="exp-line"><b class="exp-total">+0 EXP</b> pour ${esc(name)} · <span class="exp-lvl">niveau ${startLvl}</span> <span class="lvl-up" hidden>Niveau supérieur !</span></div>
        <div class="exp-bar"><div class="exp-fill"></div></div>
        <div class="exp-next"></div>
      </div>
      </div>
      ${xp.newCards.length ? `
        <p class="unlock-title">Nouvelles capacités débloquées :</p>
        <div class="unlock-row">${xp.newCards.map((id) => renderCard(cardDef(id))).join('')}</div>` : ''}
      ${xp.newRelics.length ? `
        <p class="unlock-title">Nouveaux objets tenus débloqués :</p>
        <div class="reward-line">${xp.newRelics.map((id) => relicCard(id)).join('')}</div>` : ''}
      <div class="end-buttons">
        <button class="btn primary retry">Nouvelle run</button>
        <button class="btn menu">Menu principal</button>
      </div>
    </div>`;
  root.querySelector('.retry')!.addEventListener('click', onRetry);
  root.querySelector('.menu')!.addEventListener('click', onMenu);
  animateExp(root, xp.lines.length, startTotal, xp.total, () => { if (xp.after > xp.before) showLevelUp(root, run.character, xp); });
}

/** Statistiques de la run : dégâts, soins, plus gros coup, cartes les plus jouées et les plus destructrices. */
function fightStatsHtml(run: Run): string {
  const f = run.fightStats;
  if (!f || !f.fights) return '';
  const cards = Object.entries(f.cards);
  const most = [...cards].sort((a, b) => b[1].n - a[1].n)[0];
  const top = [...cards].filter(([, v]) => v.dmg > 0).sort((a, b) => b[1].dmg - a[1].dmg).slice(0, 5);
  const max = top[0]?.[1].dmg ?? 1;
  return `<div class="fight-stats">
      <div class="fs-grid">
        <div><b>${f.dealt}</b><span>dégâts infligés</span></div>
        <div><b>${f.taken}</b><span>dégâts subis</span></div>
        <div><b>${f.blocked}</b><span>absorbés par la Protection</span></div>
        <div><b>${f.healed}</b><span>PV récupérés</span></div>
        <div><b>${f.maxHit}</b><span>plus gros coup${f.maxHitCard ? ` (${esc(f.maxHitCard)})` : ''}</span></div>
        <div><b>${f.fights}</b><span>combats · ${f.turns} tours</span></div>
        <div><b>${cards.reduce((n, [, v]) => n + v.n, 0)}</b><span>cartes jouées${most ? ` · favorite : ${esc(most[0])} (×${most[1].n})` : ''}</span></div>
      </div>
      ${top.length ? `<div class="fs-top"><div class="fs-title">Cartes les plus destructrices</div>${top.map(([k, v]) => `
        <div class="fs-bar"><span class="fs-name">${esc(k)}</span><div class="fs-track"><div class="fs-fill" style="width:${Math.round((v.dmg / max) * 100)}%"></div></div><b>${v.dmg}</b><small>×${v.n}</small></div>`).join('')}</div>` : ''}
    </div>`;
}

/** Barre d'EXP animée : les lignes apparaissent une à une, le total compte, puis la barre se remplit (niveau par niveau). */
function animateExp(root: HTMLElement, nLines: number, from: number, to: number, done: () => void): void {
  const fill = root.querySelector<HTMLElement>('.exp-fill')!;
  const totalEl = root.querySelector<HTMLElement>('.exp-total')!;
  const lvlEl = root.querySelector<HTMLElement>('.exp-lvl')!;
  const upEl = root.querySelector<HTMLElement>('.lvl-up')!;
  const nextEl = root.querySelector<HTMLElement>('.exp-next')!;
  const show = (v: number) => {
    const lvl = levelFor(v);
    const cur = LEVEL_EXP[lvl - 1];
    const next = lvl < MAX_LEVEL ? LEVEL_EXP[lvl] : null;
    fill.style.width = `${next ? ((v - cur) / (next - cur)) * 100 : 100}%`;
    lvlEl.textContent = `niveau ${lvl}`;
    nextEl.textContent = next ? `${v - cur} / ${next - cur} EXP avant le niveau ${lvl + 1}` : 'Niveau maximum atteint';
    return lvl;
  };
  let lvl = show(from);
  const startDelay = 350 * Math.max(1, nLines) + 300;
  const gain = to - from;
  const dur = Math.min(3200, 900 + gain * 4);
  setTimeout(() => {
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 2);
      const v = Math.round(from + gain * e);
      totalEl.textContent = `+${v - from} EXP`;
      const l = show(v);
      if (l > lvl) {
        lvl = l;
        upEl.hidden = false;
        upEl.classList.remove('pop'); void upEl.offsetWidth; upEl.classList.add('pop');
        fill.parentElement!.classList.remove('flash'); void fill.offsetWidth; fill.parentElement!.classList.add('flash');
        sfx('soin');
      }
      if (k < 1) requestAnimationFrame(step);
      else setTimeout(done, 600);
    };
    requestAnimationFrame(step);
  }, startDelay);
}

/** Écran « Niveau supérieur ! » : les capacités et objets débloqués, niveau par niveau, avec le design des cartes. */
function showLevelUp(
  root: HTMLElement, character: CharacterId,
  xp: { before: number; after: number; newCards: string[]; newRelics: string[] },
): void {
  const table = UNLOCKS[character];
  const relicTable = RELIC_UNLOCKS[character] ?? {};
  const levels: { lvl: number; cards: string[]; relics: string[] }[] = [];
  for (let l = xp.before + 1; l <= xp.after; l++) {
    levels.push({
      lvl: l,
      cards: table && character !== 'mew' ? (table[l] ?? []).filter((id) => xp.newCards.includes(id)) : [],
      relics: (relicTable[l] ?? []).filter((id) => xp.newRelics.includes(id)),
    });
  }
  // Mew : ses déblocages mêlent ceux des autres personnages, on les montre en un seul groupe
  if (character === 'mew' || !table) levels[levels.length - 1].cards = xp.newCards;
  const name = CHARACTERS[character].name;
  const el = document.createElement('div');
  el.className = 'levelup';
  el.innerHTML = `
    <div class="levelup-inner">
      <img class="levelup-sprite" src="${asset(`sprites/pokemon/front/${CHARACTERS[character].dex[0]}.png`)}" alt="">
      <h1>Niveau ${xp.after} !</h1>
      <p>${esc(name)} ${xp.after - xp.before > 1 ? `gagne ${xp.after - xp.before} niveaux` : 'monte de niveau'} et peut apprendre de nouvelles capacités.</p>
      ${levels.map((g) => `
        <div class="levelup-group">
          ${levels.length > 1 ? `<h2>Niveau ${g.lvl}</h2>` : ''}
          <div class="levelup-cards">
            ${g.cards.map((id, i) => `<div class="levelup-card" style="--d:${i * 90}ms">${renderCard(cardDef(id))}</div>`).join('')}
            ${g.relics.map((id) => `<div class="levelup-relic">${relicCard(id)}</div>`).join('')}
          </div>
        </div>`).join('')}
      <button class="btn primary levelup-ok">Continuer</button>
    </div>`;
  root.appendChild(el);
  el.querySelector('.levelup-ok')!.addEventListener('click', () => el.remove());
}

/** Évolution entre deux actes : « Riolu évolue en Lucario ! » avec les deux sprites. */
function evolutionHtml(run: Run): string {
  const evo = run.justEvolved;
  if (run.character === 'evoli' && run.act === 2 && run.eeveeEvo) {
    const e = EEVEE_EVOS.find((x) => x.id === run.eeveeEvo)!;
    return `<div class="act-evo"><img class="evo-from" src="${asset('sprites/pokemon/front/133.png')}" alt=""><span class="evo-arrow">➜</span><img class="evo-to" src="${asset(`sprites/pokemon/front/${e.dex}.png`)}" alt="">
      <p><b>Évoli évolue en ${e.name} !</b><br>PV max +10 · type ${TYPE_LABELS[e.type]} · ses cartes Adaptable : ${e.adaptable}.</p></div>`;
  }
  if (run.character === 'cremy' && run.act === 2 && run.cremyCreme) {
    const k = cremeDef(run.cremyCreme)!;
    return `<div class="act-evo"><img class="evo-from" src="${asset(skinSprite(868, run.skin))}" alt=""><span class="evo-arrow">➜</span><img class="evo-to" src="${asset(skinSprite(run.form.dex, run.skin))}" alt="">
      <p><b>Crèmy évolue en Charmilly ${esc(k.name)} !</b><br>PV max +8 · ${esc(k.passive)}</p></div>`;
  }
  if (run.character === 'kangourex' && run.act <= 4) {
    return run.skin === 'dragon'
      ? `<div class="act-evo"><img src="${asset(babySprite(run.skin, run.act))}" alt=""><p>Le Bébé évolue en <b>${run.act >= 3 ? 'Drattak' : 'Drackhaus'}</b> ! ${run.act >= 3 ? 'Son attaque de fin de tour devient un <b>Lance-Flammes</b> sur tous les ennemis.' : 'Sa carapace lui donne <b>3 Protection</b> chaque tour.'}</p></div>`
      : `<div class="act-evo"><img src="${asset(babySprite(run.skin))}" alt=""><p>Le Bébé grandit : <b>+3 PV max</b> pour lui à chaque combat.</p></div>`;
  }
  if (!evo) return '';
  const gain = run.character === 'porygon' ? run.porygonJust?.hp ?? 0 : run.evolutions.find((e) => e.act === run.act)!.hp;
  return `
    <div class="act-evo">
      <img class="evo-from" src="${asset(skinSprite(evo.from.dex, run.skin))}" alt="">
      <span class="evo-arrow">➜</span>
      <img class="evo-to" src="${asset(skinSprite(evo.to.dex, run.skin))}" alt="">
      <p><b>${esc(evo.from.name)} évolue en ${esc(evo.to.name)} !</b><br>PV max +${gain}${run.character === 'porygon' && evo.to.dex === 474 ? ' · le Disque Étrange disparaît : talent Code Douteux (+1 PA, cartes Glitchées en mieux)' : ''}${evo.to.types.length > evo.from.types.length ? ` · nouveau type : ${evo.to.types.slice(evo.from.types.length).map((t) => TYPE_LABELS[t]).join(', ')}` : ''}</p>
    </div>`;
}

/** Crèmy, acte 2 : il évolue en Charmilly ; on choisit sa crème, sa sucrerie favorite décide de son ornement. */
export function renderCremeChoice(root: HTMLElement, run: Run, done: Done): void {
  const fav = run.cremyFav ?? run.favouriteOrn();
  const o = ORNS[fav];
  root.innerHTML = `<div class="act-intro eevee-choice creme-choice">
    <p class="act-num">Acte 2</p>
    <h1>Crèmy va évoluer en Charmilly !</h1>
    <p>Ta sucrerie la plus posée à l’acte 1 devient son ornement : <b><img class="orn-ico" src="${asset(currentCremySkin() ? orbImage(fav) : `sprites/items/${ORN_SPRITE[fav]}.png`)}" alt=""> ${esc(o.name)}</b> (+1 à toutes ses valeurs). Choisis maintenant sa crème : elle remplace l’Étoile de départ par un autre passif.</p>
    <div class="eevee-options creme-options">
      ${evolutionCremes().map((k) => `<button class="eevee-opt" data-creme="${k.id}" style="--evo:${k.color}">
        <img src="${asset(run.skin === 'primordial' ? skinSprite(869, 'primordial') : skinSprite(charmillyDex(k.id, fav), run.skin))}" alt=""><b>${esc(k.name)}</b>
        <small>${esc(k.passive)}</small><small class="creme-recette">Recette de la Maison : ${esc(k.recette)}</small></button>`).join('')}
    </div></div>`;
  root.querySelectorAll<HTMLElement>('.eevee-opt').forEach((b) => b.addEventListener('click', () => {
    run.chooseCreme(b.dataset.creme as CremeId);
    setShownCreme(run.cremyCreme);
    sfx('shiny');
    done();
  }));
}

/** Évoli, acte 2 : il évolue selon les attaques Évo de son deck (ou reste Évoli avec la Pierre Stase). */
export function renderEeveeChoice(root: HTMLElement, run: Run, done: Done): void {
  const opts = run.eeveeOptions();
  const stase = run.relics.includes('pierre-stase');
  if (!opts.length && !stase) {
    run.chooseEevee(null);
    root.innerHTML = `<div class="act-intro eevee-choice"><h1>Évoli reste Évoli</h1>
      <img class="eevee-solo" src="${asset('sprites/pokemon/front/133.png')}" alt="">
      <p>Aucune attaque Évo dans ton deck : Évoli ne trouve pas de forme qui lui ressemble… pour l’instant, il reste lui-même.</p>
      <button class="btn primary go">Continuer</button></div>`;
    root.querySelector('.go')!.addEventListener('click', done);
    return;
  }
  const evos = EEVEE_EVOS.filter((e) => opts.includes(e.id));
  root.innerHTML = `<div class="act-intro eevee-choice">
    <p class="act-num">Acte 2</p>
    <h1>Évoli va évoluer !</h1>
    <p>${run.skin === 'eclipse' ? 'Le soleil ou la lune ? Mentali Solaire rend tes cartes Adaptable Solaires, Noctali Lunaire les rend Lunaires.' : 'Chaque attaque Évo de ton deck éveille une forme possible. Choisis la sienne.'}</p>
    <div class="eevee-options">
      ${evos.map((e) => `<button class="eevee-opt" data-evo="${e.id}" style="--evo:${e.color}">
        <img src="${asset(`sprites/pokemon/front/${e.dex}.png`)}" alt=""><b>${run.skin === 'eclipse' ? (e.id === 'mentali' ? 'Mentali Solaire' : 'Noctali Lunaire') : e.name}</b>
        <span class="type-badge" style="background:${TYPE_COLORS[e.type]}">${TYPE_LABELS[e.type]}</span>
        <small>Adaptable : ${e.adaptable}.</small></button>`).join('')}
      ${stase ? `<button class="eevee-opt" data-evo="" style="--evo:#c8874a"><img src="${asset('sprites/pokemon/front/133.png')}" alt=""><b>Rester Évoli</b><span class="type-badge" style="background:${TYPE_COLORS.normal}">Normal</span><small>Pierre Stase : tes effets Adaptable se déclenchent deux fois.</small></button>` : ''}
    </div></div>`;
  root.querySelectorAll<HTMLElement>('.eevee-opt').forEach((b) => b.addEventListener('click', () => {
    run.chooseEevee((b.dataset.evo || null) as EeveeEvo | null);
    setEeveeForm(run.eeveeEvo);
    sfx('shiny');
    done();
  }));
}

const ACT_TITLES: Record<number, string> = { 1: 'La base de la tour', 2: 'Le cœur de la tour', 3: 'Les hauteurs', 4: 'Le sommet' };

/** Écran de passage d'un acte à l'autre. */
export function renderActIntro(root: HTMLElement, run: Run, done: Done): void {
  const z = run.zone;
  if (run.eeveeChoicePending) return renderEeveeChoice(root, run, () => renderActIntro(root, run, done));
  if (run.cremyChoicePending) return renderCremeChoice(root, run, () => renderActIntro(root, run, done));
  root.innerHTML = `
    <div class="act-intro" style="--sky:${z.palette[0]};--ground:${z.palette[1]};--shade:${z.palette[2]}">
      <p class="act-num">${run.act > 4 ? 'Acte secret' : run.act >= 4 ? 'Dernière étape' : `Acte ${run.act}`}</p>
      <h1>${esc(z.inverted ? 'L’envers du monde' : run.act > 4 ? 'Au-delà du temps et de l’espace' : ACT_TITLES[run.act] ?? '')}</h1>
      <p class="act-zone">${z.inverted ? 'Les Chaînes Rouges et les Rouages déchirent le ciel : tu tombes dans' : run.act > 4 ? 'Les deux Rouages résonnent : un escalier de lumière monte vers' : 'Une faille temporelle mène à'} <b>${esc(z.name)}</b><br><small>${esc(z.region)} · ${esc(z.season)}</small></p>
      ${evolutionHtml(run)}
      <p class="act-heal">${esc(run.form.name)} reprend son souffle : PV restaurés (${run.hp}/${run.maxHp}).</p>
      <button class="btn primary go">Continuer l'ascension</button>
    </div>`;
  root.querySelector('.go')!.addEventListener('click', done);
}

const SUMMIT_INFO: Record<string, { label: string; text: string; icon: string }> = {
  centre: { label: 'Centre Pokémon', text: 'Un dernier repos avant Dialga.', icon: 'centre' },
  boutique: { label: 'Marché Kecleon', text: 'Kecleon a suivi jusqu’ici. Dernières emplettes.', icon: 'boutique' },
  elite: { label: 'Noctunoir', text: 'Le gardien des ombres barre le passage.', icon: 'elite' },
  boss: { label: 'Dialga Primal', text: 'Le maître du temps, devenu fou. Apaise-le.', icon: 'boss' },
};

/** Run du jour : le Pokémon qui remplace Dialga Primal au sommet. */
function finalFoeName(run: Run): string {
  return run.finalChampion ? championForm(run.finalChampion, 6).name : ENEMY_DEFS[run.finalBoss ?? '']?.name ?? 'Dialga Primal';
}
function finalFoeSprite(run: Run): string {
  if (run.finalChampion) return `sprites/pokemon/front/${championForm(run.finalChampion, 6).dex}.png`;
  const e = ENEMY_DEFS[run.finalBoss ?? ''];
  return `sprites/pokemon/front/${e?.sprite ?? e?.dex ?? 483}.png`;
}

/** Le dominant du sommet, annoncé avec son vrai nom. */
function eliteInfo(run: Run): { label: string; text: string; icon: string } {
  const e = ENEMY_DEFS[run.summitElite[0]];
  return e?.dex === 477 ? SUMMIT_INFO.elite : { label: e?.name ?? 'Pokémon dominant', text: 'Un gardien de la forêt du futur barre le passage.', icon: 'elite' };
}

/** Le sommet : un escalier de quatre étapes. */
export function renderSummit(root: HTMLElement, run: Run, onNext: Done): void {
  const steps = ['elite', 'centre', 'boutique', 'boss'];
  const z = run.zone;
  root.innerHTML = `
    <div class="summit has-bg" style="--sky:${z.palette[0]};--ground:${z.palette[1]};--shade:${z.palette[2]};--summit-bg:url('${new URL(asset(`illustrations/cartes/${z.id}.webp`), location.href).href}')">
      ${topbar(run, `${z.name}`)}
      <div class="weather weather-temps">${weatherParticles('temps')}</div>
      <h1 class="summit-title">Sommet de la Tour du Temps</h1>
      <div class="summit-steps">
        ${steps.map((s, i) => {
          const info = s === 'elite' ? eliteInfo(run) : s === 'boss' && (run.finalBoss || run.finalChampion) ? { label: finalFoeName(run), text: run.finalChampion ? 'Un Pokémon jouable t’attend au sommet, en champion.' : 'Il a pris la place de Dialga Primal.', icon: 'boss' } : SUMMIT_INFO[s];
          const state = i < run.summitStep ? 'done' : i === run.summitStep ? 'next' : 'later';
          const img = s === 'boss' && (run.finalBoss || run.finalChampion) ? `<img class="summit-boss" src="${asset(finalFoeSprite(run))}" alt="">`
            : s === 'boss' ? `<img class="summit-boss primal" src="${asset('sprites/pokemon/dialga-primal.png')}" alt="">`
            : s === 'elite' ? `<img src="${asset(`sprites/pokemon/front/${ENEMY_DEFS[run.summitElite[0]]?.dex ?? 477}.png`)}" alt="">`
            : s === 'boutique' ? `<img src="${asset('sprites/pokemon/front/352.png')}" alt="">`
            : '<span class="summit-cross">✚</span>';
          return `<button class="summit-step ${state} step-${s}" ${state === 'next' ? '' : 'disabled'}>
              <div class="summit-icon">${img}</div>
              <div class="summit-label"><b>${esc(info.label)}</b><small>${state === 'done' ? 'Terminé' : esc(info.text)}</small></div>
            </button>`;
        }).join('<div class="summit-link"></div>')}
      </div>
    </div>`;
  root.querySelector('.summit-step.next')?.addEventListener('click', onNext);
  bindDeck(root, run);
}

/** Carte créée (tissage, fusion) : on l'affiche et le joueur peut lui donner un nom avant de continuer. */
export function nameCreatedCard(box: HTMLElement, run: Run, uid: number, done: () => void, okLabel = 'Ajouter au deck'): void {
  const card = run.deck.find((c) => c.uid === uid)!;
  const draw = () => {
    const d = cardDef(card.defId, card.upgraded);
    box.innerHTML = `<div class="named-card">${renderCard(d)}</div>
      <label class="name-card"><span>Nomme ta carte</span><input maxlength="22" value="${esc(d.name.replace(/\+$/, ''))}" spellcheck="false"></label>
      <button class="btn primary name-ok">${okLabel}</button>`;
    const input = box.querySelector('input')!;
    input.addEventListener('input', () => {
      const v = input.value.trim();
      if (!v) return;
      card.defId = namedId(v, card.defId);
      box.querySelector('.named-card')!.innerHTML = renderCard(cardDef(card.defId, card.upgraded));
    });
    input.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') (box.querySelector('.name-ok') as HTMLButtonElement).click(); });
    box.querySelector('.name-ok')!.addEventListener('click', () => done());
  };
  draw();
}

/** Choix d'événement possible ? Quelorior ne peut pas gagner ni transformer de cartes (seulement en dupliquer). */
function choiceOk(c: { available?: (r: Run) => boolean; detail: string }, run: Run): boolean {
  // Munja : les pertes de PV des événements ne lui coûtent rien, donc les conditions de PV ne le bloquent pas
  const asked = run.shedinja ? new Proxy(run, { get: (t, k) => (k === 'hp' ? Infinity : Reflect.get(t, k, t)) }) : run;
  if (!(c.available?.(asked) ?? true)) return false;
  // (sauf carte signature — Célébi, Pokémon des lacs — et récompenses mixtes avec un objet tenu ou des ₽ : il garde l'objet et les ₽)
  if (run.noCardGain && !/dupli|duel|combat contre|signature|objet|₽/i.test(c.detail) && /(gagne|ajoute)[^.·]*carte|carte rare|transforme|deviennent des cartes|au hasard : ₽, objet, carte/i.test(c.detail)) return false;
  return true;
}

/** Zorua : formes qu'il peut prendre hors combat (Kecleon au marché, la Guilde à l'accueil). */
const NPC_FORMS: Record<string, { id: string; name: string; dex: number; types: import('../core/types').PokeType[]; cards?: string[] }> = {
  kecleon: { id: 'kecleon', name: 'Kecleon', dex: 352, types: ['normal'] },
  grodoudou: { id: 'grodoudou', name: 'Grodoudou', dex: 40, types: ['normal', 'fee'], cards: ['rdd-torgnoles', 'rdd-abri', 'rdd-berceuse', 'rdd-metronome'] },
  pijako: { id: 'pijako', name: 'Pijako', dex: 441, types: ['normal', 'vol'], cards: ['zor-babil', 'zor-chant-canon'] },
};

/** Le talent Imposteur de Zorua sert une fois par acte. */
function canDisguise(run: Run): boolean {
  return run.canDisguise;
}

/** Demande à Zorua s'il prend la forme de ce Pokémon (hors combat). */
function askDisguise(root: HTMLElement, run: Run, npc: (typeof NPC_FORMS)[string], after: () => void): void {
  if (!canDisguise(run) || root.querySelector('.disguise-ask')) return;
  const box = document.createElement('div');
  box.className = 'card-choice disguise-ask';
  box.innerHTML = `<div class="card-choice-title">Imposteur : prendre la forme de ${esc(npc.name)} ?</div>
    <img class="disguise-preview" src="${asset(`sprites/pokemon/front/${npc.dex}.png`)}" alt="">
    <p class="disguise-note">Zorua prend son apparence et son type jusqu’au début de l’acte suivant. Au début de chaque tour de combat, une capacité de ${esc(npc.name)} arrive dans ta main. Une seule fois par acte.</p>
    <div class="disguise-btns"><button class="btn disguise-yes">Prendre sa forme</button><button class="btn ghost disguise-no">Non</button></div>`;
  box.addEventListener('click', (ev) => {
    const t = ev.target as HTMLElement;
    ev.stopPropagation();
    if (t.closest('.disguise-yes')) {
      run.disguise = { enemyId: npc.id, dex: npc.dex, types: [...npc.types], cards: npc.cards };
      run.useDisguise();
      box.remove();
      // le héros change d'apparence tout de suite
      root.querySelectorAll<HTMLImageElement>('.shop-hero, .welcome-hero').forEach((im) => { im.src = asset(`sprites/pokemon/front/${npc.dex}.png`); });
      root.querySelector('.disguise-kecleon')?.remove();
      after();
    } else if (t.closest('.disguise-no')) box.remove();
  });
  (root.querySelector('.node-screen') ?? root).appendChild(box);
}

// Nouveaux nœuds de la carte : Coffre mystère, Pension Pokémon (fusion de cartes), Marchand de CT.
import type { Run } from '../core/run';
import { cardPrice } from '../core/run';
import { CURSES, ENCHANTS, allCards, canFuse, cardDef, enchantId, fusionId, rollEnchant } from '../data/cards';
import { CHARACTERS } from '../data/characters';
import { isCopy } from '../data/copies';
import { allRelics } from '../data/relics';
import type { Card } from '../core/model';
import { renderCard } from './card';
import { bindDeck, nameCreatedCard, renderReward, shell, shopScene, treasureLoot } from './node-views';
import { heroImgs, openDeckOverlay, topbar } from './run-ui';
import { asset, esc } from './util';
import { sfx } from '../audio/audio';

type Done = () => void;

const refreshBar = (root: HTMLElement, run: Run, label: string) => {
  const bar = root.querySelector('.topbar');
  if (bar) bar.outerHTML = topbar(run, label);
  bindDeck(root, run);
};

/** Coffre mystère : ton Pokémon à gauche, le coffre (Mordudor ?) à droite ; on clique dessus pour l'ouvrir. */
export function renderChest(root: HTMLElement, run: Run, done: Done, thief?: (enemy: string, onWin: () => void) => void): void {
  const big = run.rng.next() < 0.25;
  const openSrc = asset('ui/coffre/scene-ouvert.webp');
  new Image().src = openSrc;
  root.innerHTML = shell(run, 'Coffre mystère', shopScene({
    keeper: '', heroHtml: heroImgs(run, 'shop-hero'), scenic: true, theme: 'coffre-scene', bg: 'ui/coffre/scene.webp',
    bubble: 'Un coffre ancien… Clique dessus pour l’ouvrir !',
    title: 'Un coffre mystère', actions: '<button class="btn primary leave-chest">Le laisser</button>', carpet: '',
  }), 'shop-screen shop-place');
  bindDeck(root, run);
  const scene = root.querySelector<HTMLElement>('.shop-scene')!;
  root.querySelector('.leave-chest')!.addEventListener('click', done);
  let opened = false;
  root.querySelector('.shop-keeper')!.addEventListener('click', () => {
    if (opened) return;
    opened = true;
    root.querySelector<HTMLButtonElement>('.leave-chest')!.disabled = true;
    scene.classList.add('chest-shake');
    window.setTimeout(() => openChest(), 700);
  });
  const bubble = (t: string) => { const b = root.querySelector('.shop-bubble'); if (b) b.textContent = t; };
  const openChest = () => {
    scene.classList.remove('chest-shake');
    // 1 chance sur 4 : le coffre était un Mordudor ! (1 fois sur 10, c'est Gromago)
    if (thief && run.rng.next() < 0.25) {
      const who = run.rng.next() < 0.1 ? 'gromago' : 'mordudor';
      scene.style.backgroundImage = `url('${openSrc}')`; // il bondit hors du coffre
      scene.insertAdjacentHTML('beforeend', `<img class="chest-thief-pop" src="${asset(`sprites/pokemon/front/${who === 'gromago' ? 1000 : 999}.png`)}" alt="">`);
      root.querySelector('.shop-title .node-title')!.textContent = who === 'gromago' ? 'Gromago surgit du coffre !' : 'Le coffre était un Mordudor !';
      bubble(who === 'gromago' ? 'Ses pièces d’or s’agitent… il en veut à tes Pokédollars !' : 'Un Mordudor se cachait dans le coffre !');
      sfx('defaite');
      window.setTimeout(() => thief(who, () => showLoot(true)), 1700);
      return;
    }
    scene.style.backgroundImage = `url('${openSrc}')`;
    bubble('Le coffre s’ouvre dans un éclat doré !');
    sfx('victoire');
    window.setTimeout(() => showLoot(false), 1100);
  };
  const showLoot = (afterThief: boolean) => {
    // Premier coffre (Rouages débloqués) : le Rouage du Temps ; sinon un objet, une carte, des ₽ ou 2 baies
    const loot = treasureLoot(run, big || afterThief);
    if (afterThief) loot.money += run.moneyReward('elite', 0); // le butin du voleur en plus
    renderReward(root, run, {
      ...loot,
      title: afterThief ? 'Le voleur est vaincu : son trésor est à toi !' : big ? 'Un gros trésor !' : 'Le coffre s’ouvre…', label: 'Coffre mystère',
    }, done);
    root.querySelector('h1')?.insertAdjacentHTML('beforebegin', `<img class="event-illus reward-illus" src="${openSrc}" alt="">`);
  };
}

/** Pension : le décor en plein écran, comme au Centre Pokémon. */
const pensionBg = (root: HTMLElement) => root.querySelector<HTMLElement>('.node-screen')?.style.setProperty('--centre-bg', `url("${new URL(asset('ui/pension/fond.webp'), location.href).href}")`);

/** Pension Pokémon : choisis deux cartes, elles fusionnent en une seule (effets cumulés, coût réduit d'1). */
export function renderPension(root: HTMLElement, run: Run, done: Done): void {
  if (run.relics.includes('missingno')) return renderCorruptEgg(root, run, done);
  if (run.character === 'quelorior' && run.skin === 'tag') return renderCharity(root, run, done);
  const label = 'Pension Pokémon';
  // Quelorior : seulement des fusions qui contiennent au moins une capacité copiée avec Gribouille
  const pairOk = (a: Card, b: Card) => canFuse(cardDef(a.defId, a.upgraded), cardDef(b.defId, b.upgraded)) && (!run.noCardGain || isCopy(a.defId) || isCopy(b.defId));
  const eligible = () => run.deck.filter((c) => run.deck.some((o) => o.uid !== c.uid && pairOk(c, o)));
  root.innerHTML = shell(run, label, `
    <h1 class="node-title">Pension Pokémon</h1>
    <p class="node-sub">« On s’occupe de tes capacités ! Confie-m’en deux, elles n’en feront plus qu’une. »</p>
    <div class="choice-row centre-row">
      <button class="choice centre-act fuse" ${eligible().length >= 2 ? '' : 'disabled'} data-tip="La carte fusionnée a les effets des deux cartes et coûte la somme des deux moins 1 (au moins le coût de la plus chère). Pas de talent ni de malédiction, et pas une attaque « tous les ennemis » avec une attaque « un ennemi »."><img src="${asset('ui/pension/fusion.webp')}" alt=""><b>Fusionner deux cartes</b><span>Ton deck perd une carte, mais elle devient plus forte</span></button>
      <button class="choice centre-act leave-p"><img src="${asset('ui/pension/repartir.webp')}" alt=""><b>Repartir</b><span>Pas aujourd’hui</span></button>
    </div>`, 'centre pension');
  pensionBg(root);
  bindDeck(root, run);
  root.querySelector('.leave-p')!.addEventListener('click', done);
  root.querySelector('.fuse')!.addEventListener('click', () => {
    openDeckOverlay(root, {
      title: 'Choisis la première carte', cards: eligible(), cancelLabel: 'Retour',
      onPick: (uidA) => {
        const a = run.deck.find((c) => c.uid === uidA)!;
        const da = cardDef(a.defId, a.upgraded);
        const partners = run.deck.filter((o) => o.uid !== uidA && pairOk(a, o));
        openDeckOverlay(root, {
          title: `${da.name} + … ? Choisis la deuxième carte`, cards: partners, cancelLabel: 'Retour',
          onPick: (uidB) => {
            const b = run.deck.find((c) => c.uid === uidB)!;
            const id = fusionId(a.defId, a.upgraded, b.defId, b.upgraded);
            run.removeCard(uidA);
            run.removeCard(uidB);
            run.addCard(id);
            sfx('soin');
            root.querySelector('.node-body')!.innerHTML = `
              <h1 class="node-title">Fusion réussie !</h1>
              <div class="fusion-result"></div>`;
            refreshBar(root, run, label);
            nameCreatedCard(root.querySelector('.fusion-result')!, run, run.deck[run.deck.length - 1].uid, done, 'Continuer');
          },
        }, run);
      },
    }, run);
  });
}

/** Mew Glitch : à la Pension, « Corrompre un œuf » : 3 fusions de deux cartes au hasard de tout le jeu, Glitchées. */
/** Quelorior Tagueur de Rue : à la Pension, il donne une œuvre (toile copiée) à une vente de charité contre un objet tenu. */
function renderCharity(root: HTMLElement, run: Run, done: Done): void {
  const label = 'Pension Pokémon';
  const works = run.deck.filter((c) => isCopy(c.defId));
  root.innerHTML = shell(run, label, `
    <h1 class="node-title">Vente de charité de la Pension</h1>
    <p class="node-sub">« Une œuvre pour les Pokémon de la Pension ? En remerciement, choisis un objet dans nos réserves ! »</p>
    <div class="choice-row centre-row">
      <button class="choice centre-act donate" ${works.length ? '' : 'disabled'} data-tip="Une toile classique rapporte un objet tenu peu commun ; une toile signature (capacité d’un gardien ou d’un dominant) rapporte un objet tenu rare."><img src="${asset('ui/pension/charite.webp')}" alt=""><b>Donner une œuvre</b><span>${works.length ? 'Elle quitte ton deck contre un objet tenu' : 'Aucune toile à donner'}</span></button>
      <button class="choice centre-act leave-p"><img src="${asset('ui/pension/repartir.webp')}" alt=""><b>Repartir</b><span>Pas aujourd’hui</span></button>
    </div>`, 'centre pension');
  pensionBg(root);
  bindDeck(root, run);
  root.querySelector('.leave-p')!.addEventListener('click', done);
  root.querySelector('.donate')?.addEventListener('click', () => {
    openDeckOverlay(root, {
      title: 'Quelle œuvre donner ?', cards: works, cancelLabel: 'Retour',
      onPick: (uid) => {
        const c = run.deck.find((x) => x.uid === uid)!;
        const d = cardDef(c.defId, c.upgraded);
        const relic = run.charityRelic(!!d.copiedSignature);
        run.removeCard(uid);
        if (relic) run.addRelic(relic);
        sfx(relic ? 'tenu' : 'soin');
        refreshBar(root, run, label);
        const r = allRelics().find((x) => x.id === relic);
        root.querySelector('.node-body')!.innerHTML = `<h1 class="node-title">${esc(d.name)} rejoint la collection de la Pension !</h1>
          ${r ? `<div class="charity-gift"><img src="${asset(`sprites/items/${r.sprite}.png`)}" alt=""><p><b>${esc(r.name)}</b><br><small>${r.text}</small></p></div>` : ''}
          <div class="shop-actions"><button class="btn go-on">Continuer</button></div>`;
        root.querySelector('.go-on')!.addEventListener('click', done);
      },
    }, run);
  });
}

function renderCorruptEgg(root: HTMLElement, run: Run, done: Done): void {
  const label = 'Pension Pokémon';
  const pool = allCards().filter((c) => c.rarity !== 'depart' && !c.special && c.category !== 'statut' && !CURSES.includes(c.id));
  const offers: string[] = [];
  for (let i = 0; i < 400 && offers.length < 3; i++) {
    const a = run.rng.pick(pool), b = run.rng.pick(pool);
    if (a.id === b.id || !canFuse(a, b)) continue;
    const id = `glitch:${fusionId(a.id, false, b.id, false)}`;
    if (!offers.includes(id)) offers.push(id);
  }
  root.innerHTML = shell(run, label, `
    <img class="event-illus" src="${asset('illustrations/evenements/evt-pension.webp')}" alt="">
    <h1 class="node-title">Pension Pokémon</h1>
    <p class="node-sub">« Euh… cet œuf grésille. Il ne devrait pas grésiller. »<br>
      <small>M̷i̴s̸s̵i̶n̷g̸N̵o̶. a corrompu la Pension : au lieu de fusionner deux de tes cartes, corromps un œuf et choisis une carte parmi trois fusions de deux cartes au hasard de tout le jeu, Glitchées.</small></p>
    <div class="choice-row">
      <button class="choice corrupt"><b>C̷o̵r̶r̷o̸m̵p̷r̶e un œuf</b><span>Choisis 1 carte parmi 3 fusions glitchées</span></button>
      <button class="choice leave-p"><b>Repartir</b><span>Pas aujourd’hui</span></button>
    </div>`, 'centre');
  bindDeck(root, run);
  root.querySelector('.leave-p')!.addEventListener('click', done);
  root.querySelector('.corrupt')!.addEventListener('click', () => {
    sfx('carte');
    root.querySelector('.node-body')!.innerHTML = `
      <h1 class="node-title">L’œuf éclot dans un nuage de pixels…</h1>
      <p class="node-sub">Choisis la carte qui en sort.</p>
      <div class="card-row reward">${offers.map((id, i) => `<div class="pick-egg" data-i="${i}">${renderCard(cardDef(id))}</div>`).join('')}</div>
      <div class="shop-actions"><button class="btn skip">Laisser l’œuf</button></div>`;
    root.querySelector('.skip')!.addEventListener('click', done);
    root.querySelectorAll<HTMLElement>('.pick-egg').forEach((el) => el.addEventListener('click', () => {
      const k = run.addCard(offers[Number(el.dataset.i)]);
      sfx('soin');
      refreshBar(root, run, label);
      // Carte corrompue : son nom ne peut pas être changé
      root.querySelector('.node-body')!.innerHTML = `<h1 class="node-title">Une carte corrompue rejoint ton deck !</h1>
        <div class="fusion-result"><div class="card-row">${renderCard(cardDef(k.defId, k.upgraded))}</div>
        <p class="node-sub"><small>Son nom est illisible… et impossible à changer.</small></p>
        <div class="shop-actions"><button class="btn go-on">Continuer</button></div></div>`;
      root.querySelector('.go-on')!.addEventListener('click', done);
    }));
  });
}

/** Marchand de CT : 3 capacités d'autres Pokémon, à acheter. */
export function renderTmShop(root: HTMLElement, run: Run, done: Done): void {
  const label = 'Marchand de CT';
  const ids = new Set<string>();
  for (let i = 0; i < 60 && ids.size < 3; i++) { const id = run.foreignCard(); if (cardDef(id).character !== 'normal') ids.add(id); }
  const offers = [...ids].map((id) => ({ id, price: Math.round(cardPrice(id) * 1.3), sold: false }));
  const draw = () => {
    root.innerHTML = shell(run, label, `
      <div class="kecleon-head">
        <img class="kecleon" src="${asset('sprites/pokemon/front/137.png')}" onerror="this.style.display='none'" alt="">
        <div>
          <h1 class="node-title">Marchand de CT</h1>
          <p class="node-sub">« Des Capsules Techniques venues de partout ! Des capacités que ton Pokémon n’apprendrait jamais seul… »</p>
        </div>
      </div>
      <div class="card-row shop">${offers.map((o, i) => {
        const d = cardDef(o.id);
        const who = CHARACTERS[d.character as keyof typeof CHARACTERS]?.name;
        return `<div class="shop-item ${o.sold ? 'sold' : ''} ${run.noCardGain || (!o.sold && run.money < o.price) ? 'poor' : ''} ${run.noCardGain ? 'locked-card' : ''}" data-i="${i}" ${run.noCardGain ? 'data-tip="Quelorior n’apprend pas de capacités : il ne peut que les copier avec Gribouille."' : ''}>
          ${renderCard(d)}
          <div class="price ${run.noCardGain ? 'too-expensive' : ''}">${run.noCardGain ? 'Indisponible' : o.sold ? 'Vendu' : `${o.price} ₽`}</div>
          ${who ? `<small class="tm-from">CT de ${esc(who)}</small>` : ''}
        </div>`;
      }).join('')}</div>
      <div class="shop-actions"><button class="btn leave">Repartir</button></div>`, 'shop-screen');
    bindDeck(root, run);
    root.querySelector('.leave')!.addEventListener('click', done);
    root.querySelectorAll<HTMLElement>('.shop-item').forEach((el) => el.addEventListener('click', () => {
      const o = offers[Number(el.dataset.i)];
      if (o.sold || run.noCardGain || run.money < o.price) return;
      run.money -= o.price;
      run.addCard(o.id);
      o.sold = true;
      sfx('baie');
      draw();
    }));
  };
  draw();
}

/** Annonce d'un « ? » qui cache un combat, un trésor ou le Marché noir. */
export function mysteryScreen(root: HTMLElement, run: Run, title: string, text: string, go: Done): void {
  root.innerHTML = shell(run, 'Événement', `
    <div class="mystery-q">?</div>
    <h1 class="node-title">${esc(title)}</h1>
    <p class="node-sub">${esc(text)}</p>
    <button class="btn primary go">Continuer</button>`, 'event');
  bindDeck(root, run);
  root.querySelector('.go')!.addEventListener('click', go);
}

/** Marché noir (dans les « ? ») : un Kecleon violet vend 3 cartes enchantées, plus chères. */
export function renderBlackMarket(root: HTMLElement, run: Run, done: Done): void {
  const label = 'Marché noir';
  const offers = run.cardChoices('boutique', 3).map((id) => {
    const base = cardDef(id);
    const k = rollEnchant(base, () => run.rng.next()) ?? 'garde';
    return { id: enchantId(k, id), k, price: Math.round(cardPrice(id) * 1.6), sold: false };
  });
  let open = false;
  const draw = () => {
    const carpet = `
      <div class="carpet-head"><h2>Capacités enchantées</h2><button class="btn close-carpet">← Retour à l’échoppe</button></div>
      <div class="card-row shop">${offers.map((o, i) => `
        <div class="shop-item ${o.sold ? 'sold' : ''} ${run.noCardGain || (!o.sold && run.money < o.price) ? 'poor' : ''} ${run.noCardGain ? 'locked-card' : ''}" data-i="${i}" ${run.noCardGain ? 'data-tip="Quelorior n’apprend pas de capacités : il ne peut que les copier avec Gribouille."' : ''}>
          ${renderCard(cardDef(o.id))}
          <div class="price ${run.noCardGain ? 'too-expensive' : ''}">${run.noCardGain ? 'Indisponible' : o.sold ? 'Vendu' : `${o.price} ₽`}</div>
          <small class="ench-tag ${ENCHANTS[o.k].rarity ?? 'commun'}">${ENCHANTS[o.k].rarity === 'legendaire' ? '★ Légendaire — ' : ENCHANTS[o.k].rarity === 'epique' ? '◆ Épique — ' : ENCHANTS[o.k].rarity === 'rare' ? '◆ Rare — ' : ''}✦ ${esc(ENCHANTS[o.k].name)} : ${esc(ENCHANTS[o.k].text)}</small>
        </div>`).join('')}</div>`;
    root.innerHTML = shell(run, label, shopScene({
      keeper: asset('sprites/pokemon/kecleon-violet.png'), keeperCls: 'hd', theme: 'dark', title: 'Marché noir', heroHtml: heroImgs(run, 'shop-hero'),
      scenic: true, bg: 'backgrounds/marche-noir-v2.webp', carpetImg: 'illustrations/tapis-marche-noir-v2.webp', carpetCls: 'v2',
      bubble: 'Psst… Des capacités enchantées, introuvables ailleurs. Clique sur moi…',
      actions: '<button class="btn primary leave">Repartir</button>', carpet: open ? carpet : '',
    }), 'shop-screen shop-place');
    bindDeck(root, run);
    root.querySelector('.leave')?.addEventListener('click', done);
    root.querySelector('.shop-keeper')?.addEventListener('click', () => { open = true; draw(); });
    root.querySelector('.shop-stall')?.addEventListener('click', () => { open = true; draw(); });
    root.querySelector('.close-carpet')?.addEventListener('click', () => { open = false; draw(); });
    root.querySelectorAll<HTMLElement>('.shop-item').forEach((el) => el.addEventListener('click', () => {
      const o = offers[Number(el.dataset.i)];
      if (o.sold || run.noCardGain || run.money < o.price) return;
      run.money -= o.price;
      run.addCard(o.id);
      o.sold = true;
      sfx('baie');
      draw();
    }));
  };
  draw();
}

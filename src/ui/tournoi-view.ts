// Tournoi des Champions : le tableau du tournoi et le vestiaire entre deux combats.
import type { Run } from '../core/run';
import type { CharacterId } from '../core/model';
import { CHARACTERS } from '../data/characters';
import { SKINS, skinSprite } from '../data/skins';
import { BRACKET_FILLERS, CHAMPION_CREME_TALENT, championCreme, CHAMPION_SKIN_TALENT, CHAMPION_STYLE, TOURNOI_ROUNDS, championForm } from '../data/champions';
import { Rng } from '../core/rng';
import { allRelics } from '../data/relics';
import { topbar, openDeckOverlay, relicIcon } from './run-ui';
import { bindDeck, renderCremeChoice, renderEeveeChoice, renderShop } from './node-views';
import { asset, esc } from './util';
import { sfx } from '../audio/audio';
import { cardDef } from '../data/cards';
import { renderCard } from './card';
import { championRelic } from '../core/save';
import { championCards } from '../data/cards-tournoi';

type Done = () => void;

const bgVar = (f = 'arene-champions') => `--tournoi-bg:url('${new URL(asset(`backgrounds/${f}.webp`), location.href).href}')`;

/** Icône « tête » d'un Pokémon jouable (et de son skin) pour le tableau. */
const headIcon = (c: CharacterId, skin?: string) => `ui/tetes/${c}${skin ? `-${skin}` : ''}.png?v=5`; // ?v : ne pas garder les anciennes icônes en cache

function foeLook(run: Run, i: number): { name: string; sprite: string; head: string; skin?: string; c: CharacterId } {
  const f = run.tournoiFoes[i];
  const form = championForm(f.character, i, f.skin, run.seed);
  const skin = f.skin ? SKINS[f.character]?.find((k) => k.id === f.skin) : undefined;
  const sprite = f.character === 'duo' ? 'sprites/pokemon/front/311.png' : skin ? skinSprite(form.dex, skin.id) : `sprites/pokemon/front/${form.dex}.png`;
  return { name: f.former ? `${form.name} (ton champion)` : f.character === 'duo' ? CHARACTERS.duo.name : form.name, sprite, head: headIcon(f.character, f.skin), skin: skin?.name, c: f.character };
}

/** Le tableau du tournoi : qualifications, puis un vrai bracket (huitièmes → finale) et le Champion en titre. */
export function renderTournoiBracket(root: HTMLElement, run: Run, onFight: Done): void {
  const cur = run.tournoiRound;
  const look = foeLook(run, cur);
  const r = TOURNOI_ROUNDS[cur];
  const foe = run.tournoiFoes[cur];
  const st = foe.former ? { gimmick: 'Ton champion', text: 'Le Pokémon et le deck de ta dernière victoire au tournoi : bats-le pour prendre sa place.' } : CHAMPION_STYLE[look.c];
  // Le reste du tableau est rempli de Pokémon tirés d'après la graine de la run
  const rng = new Rng(`${run.seed}:bracket`);
  const fillers = rng.shuffle([...BRACKET_FILLERS]);
  let fi = 0;
  const filler = () => `ui/tetes/autres/${fillers[fi++ % fillers.length]}.png?v=5`;
  // Huitièmes : 8 matchs (4 à gauche, 4 à droite). Le joueur est en haut à gauche.
  // Ses adversaires : 1/8 = tour 2, vainqueur du match voisin = tour 3, autre quart = tour 4, finale = tour 5 (côté droit).
  type Slot = { sprite: string; foe?: number; me?: boolean; head?: boolean };
  const eighth: Slot[] = Array.from({ length: 16 }, () => ({ sprite: filler(), head: true }));
  const fh = (i: number): Slot => ({ sprite: foeLook(run, i).head, foe: i, head: true });
  eighth[0] = { sprite: headIcon(run.character, run.skin), me: true, head: true };
  eighth[1] = fh(2);
  eighth[2 + rng.int(0, 1)] = fh(3);
  eighth[4 + rng.int(0, 3)] = fh(4);
  eighth[8 + rng.int(0, 7)] = fh(5);
  // Vainqueurs des autres matchs (une fois le tour joué) : l'adversaire prévu s'il y en a un, sinon au hasard
  const winners = (slots: Slot[]): Slot[] => Array.from({ length: slots.length / 2 }, (_, i) => {
    const a = slots[2 * i], b = slots[2 * i + 1];
    if (a.me) return a;
    if (a.foe !== undefined) return a;
    if (b.foe !== undefined) return b;
    return rng.next() < 0.5 ? a : b;
  });
  const quarter = winners(eighth), semi = winners(quarter), fin = winners(semi);
  const roundOf = [2, 3, 4, 5]; // tour du joueur pour chaque colonne (1/8, 1/4, 1/2, finale)
  // Une colonne est « jouée » quand le joueur a passé ce tour
  const played = (col: number) => cur > roundOf[col];
  const hiddenFoe = (_s: Slot) => false;
  const W = 1280, top = 128, H = 560;
  const colX = [150, 270, 385, 500]; // gauche ; la droite est symétrique
  const ys = (n: number, k: number) => top + (H / n) * (k + 0.5);
  let svg = '';
  let html = '';
  // Animation après une victoire : ton Pokémon avance d'abord, puis les autres vainqueurs, un par un
  const anim = run.tournoiAnim;
  run.tournoiAnim = false;
  const newCol = anim ? ({ 3: 1, 4: 2, 5: 3 } as Record<number, number>)[cur] : undefined;
  let otherIdx = 0;
  const delayOf = (s: Slot) => (s.me ? 0.7 : 1.5 + otherIdx++ * 0.16);
  const node = (x: number, y: number, s: Slot | null, cls = '', delay?: number) => {
    if (!s) { html += `<div class="bk-node empty ${cls}" style="left:${x}px;top:${y}px"></div>`; return; }
    const lost = !s.me && s.foe !== undefined && s.foe < cur;
    const justLost = anim && lost && s.foe === cur - 1;
    html += `<div class="bk-node ${s.me ? 'me' : ''} ${s.foe === cur ? 'next' : ''} ${hiddenFoe(s) ? 'hidden' : ''} ${lost ? 'lost' : ''} ${justLost ? 'just-lost' : ''} ${delay !== undefined ? 'pop' : ''} ${s.head ? 'head' : 'filler'} ${cls}" style="left:${x}px;top:${y}px;${delay !== undefined ? `animation-delay:${delay}s` : ''}"><img src="${asset(s.sprite)}" alt=""></div>`;
  };
  const line = (x1: number, y1: number, x2: number, y2: number, on: boolean, draw = false) => {
    const mx = (x1 + x2) / 2;
    svg += `<path d="M${x1} ${y1} H${mx} V${y2} H${x2}" class="${on ? 'on' : ''} ${draw ? 'draw' : ''}" pathLength="100"/>`;
  };
  const fx = W / 2, fy = top + H / 2 - 64;
  const cols: Slot[][] = [eighth, quarter, semi];
  for (const side of [0, 1]) {
    const X = (x: number) => (side ? W - x : x);
    for (let c = 0; c < 3; c++) {
      const list = cols[c].slice(side * cols[c].length / 2, (side + 1) * cols[c].length / 2);
      const n = list.length;
      list.forEach((s, k) => {
        const shown = c === 0 || played(c - 1);
        node(X(colX[c]), ys(n, k), shown ? s : null, '', shown && c === newCol ? delayOf(s) : undefined);
        // lien vers le match suivant
        const nx = c === 2 ? (side ? fx + 70 : fx - 70) : X(colX[c + 1]);
        const ny = c === 2 ? fy : ys(n / 2, Math.floor(k / 2));
        const lit = side === 0 && k === 0 && played(c);
        line(X(colX[c]) + (side ? -26 : 26), ys(n, k), nx + (side ? 26 : -26), ny, lit, lit && anim && cur === roundOf[c] + 1);
      });
    }
  }
  // Finale (au centre) et Champion en titre au-dessus
  node(fx - 70, fy, played(2) ? fin[0] : null, 'final', newCol === 3 ? delayOf(fin[0]) : undefined);
  node(fx + 70, fy, played(2) ? fin[1] : null, 'final', newCol === 3 ? delayOf(fin[1]) : undefined);
  html += `<div class="bk-label" style="left:${fx}px;top:${fy - 46}px">Finale</div>`;
  const titre = foeLook(run, 6);
  html += `<div class="bk-node titre head ${cur === 6 ? 'next' : ''}" style="left:${fx}px;top:${top + 40}px"><img src="${asset(titre.head)}" alt=""><i class="bk-crown">👑</i></div>`;
  html += `<div class="bk-label" style="left:${fx}px;top:${top - 44}px">Champion en titre</div>`;
  svg += `<path d="M${fx} ${fy - 30} V${top + 74}" class="${cur >= 6 ? 'on' : ''} ${anim && cur === 6 ? 'draw' : ''}" pathLength="100"/>`;
  // Qualifications : deux petits combats avant les huitièmes
  const qx = 50;
  [0, 1].forEach((i) => {
    const l = foeLook(run, i);
    html += `<div class="bk-node qual head ${i === cur ? 'next' : ''} ${i < cur ? 'lost' : ''} ${anim && i === cur - 1 ? 'just-lost' : ''}" style="left:${qx}px;top:${ys(8, 0) + (i ? 70 : 0) + 60}px"><img src="${asset(l.head)}" alt=""></div>`;
  });
  html += `<div class="bk-label" style="left:${qx}px;top:${ys(8, 0) + 18}px">Qualif.</div>`;
  svg += `<path d="M${qx + 26} ${ys(8, 0) + 95} H${colX[0] - 70} V${ys(8, 0)} H${colX[0] - 26}" class="${cur >= 2 ? 'on' : ''} ${anim && cur === 2 ? 'draw' : ''}" pathLength="100"/>`;
  ['1/8', '1/4', '1/2'].forEach((t, c) => { html += `<div class="bk-label" style="left:${colX[c]}px;top:${top - 18}px">${t}</div><div class="bk-label" style="left:${W - colX[c]}px;top:${top - 18}px">${t}</div>`; });
  root.innerHTML = `
    <div class="tournoi-screen" style="${bgVar()}">
      ${topbar(run, `Tournoi des Champions · ${r.name}`)}
      <div class="bracket"><svg viewBox="0 0 ${W} 720" width="${W}" height="720">${svg}</svg>${html}</div>
      <div class="tn-card bk-card">
        <div class="tn-round">${esc(r.name)}</div>
        <div class="tn-foe"><img src="${asset(look.sprite)}" alt="">${look.c === 'duo' && !foe.former ? `<img src="${asset('sprites/pokemon/front/312.png')}" alt="">` : ''}</div>
        <div class="tn-name">${esc(look.name)}${look.skin ? ` <em>· ${esc(look.skin)}</em>` : ''}</div>
        <div class="tn-stats"><span>❤ ${look.c === 'duo' ? `2 × ${Math.round(r.hp * 0.55)}` : r.hp} PV</span><span>⚡ ${r.pa} PA${cur === 5 ? ' (+1 / 3 tours)' : ''}</span></div>
        <div class="tn-gimmick"><b>★ ${esc(st.gimmick)}</b><span>${esc(st.text)}</span>${foe.character === 'cremy' && cur >= 3 && !foe.former ? `<b>🍦 ${esc(CHAMPION_CREME_TALENT[championCreme(run.seed)].name)}</b><span>${esc(CHAMPION_CREME_TALENT[championCreme(run.seed)].text)}</span>` : ''}${foe.skin && CHAMPION_SKIN_TALENT[foe.skin] ? `<b>✦ ${esc(CHAMPION_SKIN_TALENT[foe.skin].name)}</b><span>${esc(CHAMPION_SKIN_TALENT[foe.skin].text)}</span>` : ''}</div>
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
  // Évolution : le Pokémon passe à son stade suivant (PV max en plus) ; sans évolution, des PV Plus
  const nextEvo = run.evolutions.find((e) => e.act === run.act + 1);
  const eevee = run.character === 'evoli' && !run.eeveeEvo && !run.eeveeStayed && run.act === 1;
  const evoCard = () => nextEvo
    ? card('evolve', 'ui/tournoi/evolution.webp', `Évoluer en ${nextEvo.name}`, `+${nextEvo.hp} PV max`, false, `sprites/pokemon/front/${nextEvo.dex}.png`)
    : eevee ? card('evolve', 'ui/tournoi/evolution.webp', 'Évoluer', 'Choisis l’évolution d’Évoli', false, 'sprites/pokemon/front/133.png')
    : card('pvplus', 'ui/tournoi/pv-plus.webp', 'PV Plus', '+6 PV max', false, 'sprites/items/hp-up.png');
  // Bouton carré : grande icône (Gemini), repli sur une image du jeu tant qu'elle n'existe pas
  const card = (cls: string, img: string, title: string, text: string, off = false, fallback = 'ui/centre/soin.webp') =>
    `<button class="ves-btn ${cls}" ${off ? 'disabled' : ''}><span class="ves-ico"><img src="${asset(img)}" onerror="this.onerror=null;this.src='${asset(fallback)}'" alt=""></span><b>${title}</b><span>${text}</span></button>`;
  root.innerHTML = `
    <div class="tournoi-screen vestiaire" style="${bgVar('vestiaire')}">
      ${topbar(run, 'Tournoi des Champions · Vestiaire')}
      <h1 class="tn-title">Vestiaire</h1>
      <p class="tn-sub">${full ? 'Tes Pokémon ont été entièrement soignés avant le prochain grand combat. ' : ''}${titre ? 'Avant d’affronter le Champion en titre, choisis un objet rare.' : `Prochain combat : ${esc(TOURNOI_ROUNDS[next].name)}. Une seule action !`}</p>
      <div class="${titre ? 'choice-row centre-row' : 'ves-grid'}">
        ${titre
          ? relics.map((id) => { const d = allRelics().find((x) => x.id === id)!; return `<button class="choice centre-act relic-pick" data-id="${id}">${relicIcon(id)}<b>${esc(d.name)}</b><span>${esc(d.text)}</span></button>`; }).join('')
          : [
            card('heal', 'ui/tournoi/infirmerie.webp', 'Infirmerie', full ? 'Déjà en pleine forme' : `Récupère ${heal} PV`, full || run.hp >= run.maxHp, 'ui/centre/soin.webp'),
            card('shop', 'ui/tournoi/kecleon.webp', 'Stand Kecleon', 'Achète des cartes et des objets', false, 'sprites/pokemon/front/352.png'),
            card('train', 'ui/tournoi/entrainement.webp', 'Entraînement', 'Améliore 2 cartes, ou oublie 1 carte', false, 'ui/centre/entrainement.webp'),
            evoCard(),
          ].join('')}
      </div>
    </div>`;
  const finish = () => { run.tournoiVestiaire = false; run.tournoiHealed = false; run.tournoiRelics = undefined; done(); };
  root.querySelectorAll<HTMLElement>('.relic-pick').forEach((b) => b.addEventListener('click', () => { sfx('tenu'); run.addRelic(b.dataset.id!); finish(); }));
  root.querySelector('.heal')?.addEventListener('click', () => { sfx('baie'); run.heal(heal); run.tournoiHealUsed = true; finish(); });
  root.querySelector('.shop')?.addEventListener('click', () => renderShop(root, run, finish));
  root.querySelector('.evolve')?.addEventListener('click', () => {
    sfx('baie');
    run.act++;
    if (eevee) { run.eeveeChoicePending = true; return renderEeveeChoice(root, run, finish); }
    // Crèmy : il choisit la crème de Charmilly (son ornement favori vient des sucreries posées jusque-là)
    if (run.character === 'cremy' && !run.cremyCreme && nextEvo) { run.maxHp += nextEvo.hp; run.hp += nextEvo.hp; run.cremyFav = run.favouriteOrn(); run.cremyChoicePending = true; return renderCremeChoice(root, run, finish); }
    if (nextEvo) { if (run.duoHp) { run.duoGainMax('posipi', Math.ceil(nextEvo.hp / 2), true); run.duoGainMax('negapi', Math.floor(nextEvo.hp / 2), true); } else { run.maxHp += nextEvo.hp; run.hp += nextEvo.hp; } }
    finish();
  });
  root.querySelector('.pvplus')?.addEventListener('click', () => {
    sfx('baie');
    if (run.duoHp) { run.duoGainMax('posipi', 3, true); run.duoGainMax('negapi', 3, true); } else { run.maxHp += 6; run.hp += 6; }
    finish();
  });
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

/** Après une victoire : vole 2 cartes parmi toutes celles que le champion avait pour ce combat. */
export function renderSteal(root: HTMLElement, run: Run, name: string, cards: { defId: string; upgraded: boolean }[], done: Done): void {
  const seen = new Set<string>();
  const list = cards.filter((k) => { const key = `${k.defId}|${k.upgraded}`; if (seen.has(key)) return false; seen.add(key); return true; })
    .sort((a, b) => cardDef(a.defId).name.localeCompare(cardDef(b.defId).name));
  const picked = new Set<number>();
  root.innerHTML = `
    <div class="tournoi-screen steal" style="${bgVar('vestiaire')}">
      ${topbar(run, 'Tournoi des Champions · Butin')}
      <h1 class="tn-title">${esc(name)} est vaincu !</h1>
      <p class="tn-sub">Vole-lui <b>2 cartes</b> parmi toutes celles qu’il avait pour ce combat.</p>
      <div class="steal-grid">${list.map((k, i) => `<button class="steal-card" data-i="${i}">${renderCard(cardDef(k.defId, k.upgraded))}</button>`).join('')}</div>
      <div class="steal-bar"><button class="btn steal-skip">Ne rien voler</button><button class="btn primary steal-ok" disabled>Voler (0/2)</button></div>
    </div>`;
  const ok = root.querySelector<HTMLButtonElement>('.steal-ok')!;
  root.querySelectorAll<HTMLElement>('.steal-card').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.i);
    if (picked.has(i)) picked.delete(i); else if (picked.size < 2) picked.add(i); else return;
    b.classList.toggle('on', picked.has(i));
    sfx('clic');
    ok.disabled = picked.size === 0;
    ok.textContent = `Voler (${picked.size}/2)`;
  }));
  ok.addEventListener('click', () => { for (const i of picked) run.addCard(list[i].defId, list[i].upgraded); sfx('baie'); done(); });
  root.querySelector('.steal-skip')!.addEventListener('click', done);
  bindDeck(root, run);
}

/** Avant chaque combat : présentation du match (ton Pokémon contre le champion) et cloche. */
export function renderMatchIntro(root: HTMLElement, run: Run, done: Done): void {
  const cur = run.tournoiRound;
  const look = foeLook(run, cur);
  const me = run.form ?? { dex: CHARACTERS[run.character].dex[0], name: CHARACTERS[run.character].name };
  const mine = skinSprite(me.dex, run.skin);
  const foe = run.tournoiFoes[cur];
  const duo = look.c === 'duo' && !foe.former;
  root.innerHTML = `
    <div class="match-intro ${cur === TOURNOI_ROUNDS.length - 1 ? 'titre' : ''}" style="--vs-bg:url('${new URL(asset('backgrounds/tournoi-vs.webp'), location.href).href}')">
      <div class="mi-round">${esc(TOURNOI_ROUNDS[cur].name)}</div>
      <div class="mi-side left"><img class="mi-mon" src="${asset(mine)}" alt=""><div class="mi-name">${esc(me.name)}</div></div>
      <div class="mi-vs">VS</div>
      <div class="mi-side right"><div class="mi-mons">${duo ? `<img class="mi-mon" src="${asset(foe.skin ? skinSprite(311, foe.skin) : 'sprites/pokemon/front/311.png')}" alt=""><img class="mi-mon" src="${asset(foe.skin ? skinSprite(312, foe.skin) : 'sprites/pokemon/front/312.png')}" alt="">` : `<img class="mi-mon" src="${asset(look.sprite)}" alt="">`}</div><div class="mi-name">${esc(look.name)}${look.skin ? `<small>${esc(look.skin)}</small>` : ''}</div></div>
      <div class="mi-anim" style="background-image:url('${new URL(asset('backgrounds/tournoi-vs-anim.webp'), location.href).href}')"></div>
      <div class="mi-flash"></div>
    </div>`;
  setTimeout(() => sfx('cloche'), 350);
  let left = false;
  const go = () => { if (left) return; left = true; root.querySelector('.match-intro')?.classList.add('out'); setTimeout(done, 450); };
  root.querySelector('.match-intro')!.addEventListener('click', go);
  setTimeout(go, 2800);
}

/** Victoire au tournoi : cérémonie (podium, coupe, feux d'artifice) et récompenses débloquées. */
export function renderCeremony(root: HTMLElement, run: Run, first: boolean, done: Done): void {
  const me = run.form ?? { dex: CHARACTERS[run.character].dex[0], name: CHARACTERS[run.character].name };
  const ruban = championRelic(run.character);
  const cards = championCards(run.character);
  const sparks = Array.from({ length: 7 }, (_, i) => `<i class="fw" style="left:${8 + i * 13}%;animation-delay:${(i * 0.37) % 2}s;--h:${(i * 53) % 360}"></i>`).join('');
  root.innerHTML = `
    <div class="ceremony" style="--cer-bg:url('${new URL(asset('backgrounds/ceremonie.webp'), location.href).href}')">
      <div class="fws">${sparks}</div>
      <h1 class="cer-title">${esc(CHARACTERS[run.character].name)} remporte le Tournoi des Champions !</h1>
      ${first ? `<div class="cer-unlock"><h2>Débloqué pour tous les modes</h2><p class="cer-only">Le Ruban ne se trouve qu’avec ${esc(CHARACTERS[run.character].name)}.</p>
        <div class="cer-cards">${cards.map((id) => `<div class="cer-card">${renderCard(cardDef(id))}</div>`).join('')}${ruban ? `<div class="cer-ruban">${relicIcon(ruban)}<b>${esc(allRelics().find((r) => r.id === ruban)?.name ?? '')}</b></div>` : ''}</div></div>` : ''}
      <div class="cer-stage">
        <img class="cer-cup" src="${asset('ui/tournoi/coupe.webp')}" onerror="this.style.display='none'" alt="">
        <img class="cer-mon" src="${asset(skinSprite(me.dex, run.skin))}" alt="">
      </div>
      <p class="cer-note">👑 Ton champion défendra son titre au prochain tournoi !</p>
      <button class="btn primary cer-ok">Continuer</button>
    </div>`;
  sfx('victoire');
  root.querySelector('.cer-ok')!.addEventListener('click', () => { sfx('clic'); done(); });
}

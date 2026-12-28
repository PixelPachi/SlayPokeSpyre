// Carte de l'acte, façon Slay the Spire : on monte de nœud en nœud jusqu'au gardien.
import { lang } from '../core/i18n';
import { rocketSpot } from '../data/events-quetes';
import { LAC_GUIDES, type LacGuide } from '../data/events-lacs';
import { BOSS_ROW, CELL_HP, CELLS_FOR_CARD, MAP_COLS, MAP_ROWS, type MapNode, type NodeType, type Run } from '../core/run';
import { openTeraPicker } from './tera-picker';
import { ENEMY_DEFS } from '../data/enemies';
import { openDeckOverlay, topbar } from './run-ui';
import { asset, toast } from './util';
import { ULTRA_RULES } from '../data/zone-rules';

const ROW_H = 92;
const COL_W = 104;
const LEFT = 330; // marge à gauche (légende)
const BOTTOM = 90;
const BOSS_GAP = 170;
// Case de départ (accueil de la Guilde) sous le premier étage, à l'acte 1
let START = 0;
// Nombre d'étages de la carte affichée (l'acte secret en a moins)
let ROWS = MAP_ROWS;
let HEIGHT = BOTTOM + (ROWS - 1) * ROW_H + BOSS_GAP + 150;

/** Nom d'une case : en anglais, « Combat » se traduirait par le type Combat (« Fighting »), alors la case devient « Battle ». */
/** Légende de la carte repliée ou dépliée (gardé d'une run à l'autre). */
const legendOpen = (): boolean => { try { return localStorage.getItem('slaypokespyre-legend') !== '0'; } catch { return true; } };
/** Couleur principale de chaque Pokémon : le chemin survolé sur la carte prend sa couleur. */
const PATH_COLOR: Record<string, string> = {
  riolu: '#4a9dff', vipelierre: '#5ccf5a', kangourex: '#c9935a', caninos: '#ff8a2a', mew: '#ff9ad6', quelorior: '#b98bff', duo: '#ffd94a',
  mime: '#ff6fa8', munja: '#e0c060', zorua: '#a46cff', evoli: '#d9a066', zeraora: '#ffe04a', brindibou: '#8fd36a', cremy: '#ffa6cf', porygon: '#ff5f8f',
};

export function nodeLabel(t: NodeType): string {
  return t === 'combat' && lang() === 'en' ? 'Battle' : NODE_INFO[t].label;
}
export const NODE_INFO: Record<NodeType, { label: string; text: string }> = {
  combat: { label: 'Combat', text: 'Des Pokémon sauvages de la zone.' },
  evenement: { label: 'Événement', text: 'Une rencontre mystère, avec des choix.' },
  centre: { label: 'Centre Pokémon', text: 'Soigner 30 % des PV max, ou améliorer une carte.' },
  boutique: { label: 'Marché Kecleon', text: 'Acheter des cartes et des objets, oublier une carte. Si Kecleon est chromatique, tout est à moitié prix !' },
  elite: { label: 'Pokémon dominant', text: 'Un ennemi très fort, de meilleures récompenses.' },
  tresor: { label: 'Trésor', text: 'Une Poké Ball pleine de surprises.' },
  coffre: { label: 'Coffre mystère', text: 'Un trésor : Pokédollars et un objet tenu ou une baie. Mais 1 fois sur 4, c’est un Mordudor qui veut te voler une carte ! 2 au plus par acte.' },
  pension: { label: 'Pension Pokémon', text: 'Fusionne deux cartes de ton deck en une seule.' },
  ct: { label: 'Marchand de CT', text: 'Achète des capacités apprises par d’autres Pokémon.' },
  boss: { label: 'Gardien', text: 'Le boss de la zone.' },
  legende: { label: 'Légendaire', text: 'Un Pokémon légendaire garde l’embranchement. Vaincu, il combat à tes côtés.' },
};

// Monde Distorsion : la carte est à l'envers, on part du haut et on descend vers le gardien
let INV = false;
const flipY = (y: number) => (INV ? HEIGHT - y : y);
const pos = (n: { row: number; col: number; dx?: number; dy?: number }) => ({
  x: LEFT + n.col * COL_W + (n.dx ?? 0),
  y: flipY(HEIGHT - BOTTOM - START - n.row * ROW_H + (n.dy ?? 0)),
});
let BOSS_POS = { x: LEFT + ((MAP_COLS - 1) / 2) * COL_W, y: HEIGHT - BOTTOM - (ROWS - 1) * ROW_H - BOSS_GAP };

export function nodeIcon(type: NodeType, bossDex = 15): string {
  // Icônes peintes (Gemini) pour tous les lieux ; le gardien garde son sprite
  if (type !== 'boss') return `<img class="node-art" src="${asset(`ui/carte/${type}.png`)}" alt="">`;
  return `<img src="${asset(`sprites/pokemon/front/${bossDex}.png`)}" alt="">`;
}

export function renderMap(root: HTMLElement, run: Run, onPick: (row: number, col: number) => void, onStart?: () => void): void {
  ROWS = run.map.length || MAP_ROWS;
  START = run.act <= 3 ? ROW_H + 20 : 0; // Guilde (acte 1), Célébi (acte 2)
  HEIGHT = BOTTOM + START + (ROWS - 1) * ROW_H + BOSS_GAP + 150;
  INV = !!run.zone.inverted;
  BOSS_POS = { x: LEFT + ((MAP_COLS - 1) / 2) * COL_W, y: flipY(HEIGHT - BOTTOM - START - (ROWS - 1) * ROW_H - BOSS_GAP) };
  const zone = run.zone;
  const bossIds = run.bossId.split('+');
  const boss = ENEMY_DEFS[bossIds[0]];
  const bossName = bossIds.map((id) => ENEMY_DEFS[id].name).join(' & ');
  const avail = run.available();
  const isAvail = (n: MapNode) => avail !== 'boss' && avail.some((a) => a.row === n.row && a.col === n.col);
  const visited = (r: number, c: number) => run.visited.includes(`${r}-${c}`);
  const current = run.pos;

  // Chemins
  const lines: string[] = [];
  for (const row of run.map) {
    for (const n of row) {
      const a = pos(n);
      const targets = n.row === ROWS - 1 ? [BOSS_POS] : n.next.map((c) => pos(run.nodeAt(n.row + 1, c)!));
      const nextCols = n.row === ROWS - 1 ? [-1] : n.next;
      targets.forEach((b, i) => {
        const walked = visited(n.row, n.col) && (n.row === ROWS - 1 ? visited(BOSS_ROW, 0) : visited(n.row + 1, nextCols[i]));
        const fromHere = current && current.row === n.row && current.col === n.col;
        lines.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" data-from="${n.row}-${n.col}" data-to="${n.row === ROWS - 1 ? `${BOSS_ROW}-0` : `${n.row + 1}-${nextCols[i]}`}" class="path ${walked ? 'walked' : ''} ${fromHere ? 'open' : ''}"/>`);
      });
    }
  }

  // Case de départ : l'accueil de la Guilde (Grodoudou), d'où partent tous les chemins
  const startPos = { x: LEFT + ((MAP_COLS - 1) / 2) * COL_W, y: HEIGHT - BOTTOM - 10 };
  if (START) for (const n of run.map[0] ?? []) {
    const b = pos(n);
    lines.unshift(`<line x1="${startPos.x}" y1="${startPos.y}" x2="${b.x}" y2="${b.y}" data-from="start" data-to="0-${n.col}" class="path ${!run.needsWelcome && visited(0, n.col) ? 'walked' : ''} ${run.needsWelcome ? '' : !current ? 'open' : ''}"/>`);
  }
  const cell = (n: MapNode) => zone.rule === 'zygarde' && run.zygardeCells.includes(`${n.row}-${n.col}`);
  // Team Rocket : la montgolfière Miaouss plane au-dessus d'une case (une seule fois par run)
  const rocket = rocketSpot(run);
  const isRocket = (n: MapNode) => rocket === `${n.row}-${n.col}`;
  const nodes = run.map.flat().map((n) => {
    const p = pos(n);
    const cls = [
      'map-node', `node-${n.type}`,
      isAvail(n) ? 'available' : '',
      visited(n.row, n.col) ? 'visited' : '',
      current && current.row === n.row && current.col === n.col ? 'current' : '',
    ].join(' ');
    return `<button class="${cls}" style="left:${p.x}px;top:${p.y}px" data-row="${n.row}" data-col="${n.col}"
              data-tip="<b>${n.type === 'elite' && zone.eliteLabel ? zone.eliteLabel : nodeLabel(n.type)}</b><br>${n.type === 'elite' && zone.eliteLabel ? 'Un Pokémon Dynamax géant garde sa tanière.' : NODE_INFO[n.type].text}${cell(n) ? '<br>🟩 Une Cellule Zygarde : +2 PV max.' : ''}${isRocket(n) ? '<br>🎈 <b>La Team Rocket</b> plane au-dessus de cette case…' : ''}${n.legend ? `<br><b>${n.legend === 'zacian' ? 'Zacian' : 'Zamazenta'}</b> : ${n.legend === 'zacian' ? 'Gladius Maximus frappe un ennemi à chaque tour' : 'Aegis Maxima frappe un ennemi et te protège à chaque tour'}.` : ''}">${n.legend ? `<img src="${asset(`sprites/pokemon/front/${n.legend === 'zacian' ? 888 : 889}.png`)}" alt="">` : nodeIcon(n.type)}${cell(n) ? `<img class="zcell" src="${asset('sprites/items/zygarde-cell.png')}" alt="">` : ''}${isRocket(n) ? `<img class="rocket-balloon" src="${asset('ui/carte/ballon-rocket.webp')}" alt="">` : ''}</button>`;
  });
  const act = run.mode === 'nuit' ? 1 : run.act; // la Nuit Noire garde l'accueil de la Guilde
  if (START) nodes.unshift(`<button class="map-node node-start ${act === 2 ? 'celebi-start' : act === 3 ? 'celebi-start lacs-start' : ''} ${run.needsWelcome ? 'available' : 'visited'}" style="left:${startPos.x}px;top:${startPos.y}px" data-start="1"
      data-tip="${act === 3 ? "<b>Les gardiens des lacs</b><br>Créhelf, Créfollet et Créfadet t'attendent au bord d'un lac." : act === 2 ? "<b>Célébi</b><br>Célébi traverse le temps pour t'aider à calmer Dialga." : "<b>La Guilde de Grodoudou</b><br>Grodoudou et Pijako t'accueillent et te proposent leur aide avant l'ascension."}"><img src="${asset(`sprites/pokemon/${act === 3 ? `front/${LAC_GUIDES[(run.lacGuide ?? 'crefollet') as LacGuide].dex}` : act === 2 ? "shiny/251" : "front/40"}.png`)}" alt=""></button>`);
  const bossAvail = avail === 'boss';
  nodes.push(`<button class="map-node node-boss ${bossAvail ? 'available' : ''}" style="left:${BOSS_POS.x}px;top:${BOSS_POS.y}px"
      data-row="${BOSS_ROW}" data-col="0" data-tip="<b>Gardien${bossIds.length > 1 ? "s" : ""} : ${bossName}</b><br>Le boss de la zone ${zone.name}.">${boss.look === 'primal' ? `<img src="${asset('sprites/pokemon/dialga-primal.png')}" alt="">` : bossIds.length > 1 ? `<span class="duo-boss">${bossIds.map((id) => `<img src="${asset(`sprites/pokemon/front/${ENEMY_DEFS[id].dex}.png`)}" alt="">`).join('')}</span>` : boss.sprite ? `<img src="${asset(`sprites/pokemon/front/${boss.sprite}.png`)}" alt="">` : nodeIcon('boss', boss.dex)}</button>`);

  // Conditions de la zone (météo, Téracristal, Safari…) : dans leur propre encadré, sous la légende
  const conditions = [
    zone.rule === 'ultra' ? `<p class="zone-rule" data-tip="${ULTRA_RULES[run.ultraRule].text}"><b>⚠ ${ULTRA_RULES[run.ultraRule].name}</b><br><small>${ULTRA_RULES[run.ultraRule].text}</small></p>` : '',
    zone.rule === 'safari' ? '<p class="zone-rule"><b>🎯 Parc Safari</b><br><small>À chaque combat, un Appât (l’ennemi qui allait attaquer se met en défense) et un Caillou (3 dégâts, 0 PA) en main.</small></p>' : '',
    zone.rule === 'tera' ? `<p class="zone-rule"><b>💎 Téracristal</b><br><small>À chaque combat, un ennemi se Téracristallise. Chacun vaincu donne un Éclat Téra ; 3 Éclats changent le type d’une carte.</small><br><b>Éclats Téra : ${run.teraShards} / 3</b>${run.teraShards >= 3 ? '<br><button class="btn tera-use">Téracristalliser une carte</button>' : ''}</p>` : '',
    zone.rule === 'zygarde' ? `<p class="zone-rule"><b>🟩 Cellules Zygarde : ${run.cellsGot} / ${CELLS_FOR_CARD}</b><br><small>Chaque Cellule donne +${CELL_HP} PV max. À ${CELLS_FOR_CARD}, la carte signature de Zygarde rejoint ton deck.</small></p>` : '',
    zone.rule === 'meteo-sauvage' ? '<p class="zone-rule"><b>🌦 Météo sauvage</b><br><small>Pluie, tempête de sable ou neige : la météo change à chaque combat.</small></p>' : '',
  ].join('');

  root.innerHTML = `
    <div class="map-screen">
      ${topbar(run, run.mode === 'nuit' ? zone.name : `${zone.name} · ${run.act > 4 ? "acte secret" : `acte ${run.act}`}`)}
      <div class="map-scroll">
        <div class="map-canvas ${INV ? 'inverted' : ''}" style="height:${HEIGHT}px;background-image:linear-gradient(#0a0e1899, #0a0e18b3), url('${asset(`illustrations/cartes/${zone.id}.webp`)}')">
          <div class="map-title" style="top:${INV ? BOSS_POS.y + 70 : BOSS_POS.y - 130}px">Gardien${bossIds.length > 1 ? "s" : ""} : ${bossName}</div>
          <svg class="map-lines" width="1280" height="${HEIGHT}">${lines.join('')}</svg>
          ${nodes.join('')}
        </div>
      </div>
      <div class="map-side">
      <div class="map-legend ${legendOpen() ? '' : 'folded'}">
        <h3>${run.mode === 'nuit' ? 'La Nuit Noire' : run.act > 4 ? 'Au-delà du temps' : 'Tour du Temps'}</h3>
        <p>${run.mode === 'nuit' ? (run.nuitAlly ? `Vers Éthernatos, avec ${run.nuitAlly === 'zacian' ? 'Zacian' : 'Zamazenta'}` : 'Choisis ton chemin : Zacian ou Zamazenta') : run.act > 4 ? 'Acte secret' : `Acte ${run.act}`} · ${zone.name}<br><small>${zone.inverted ? 'La gravité est inversée : on descend vers Giratina' : run.act > 4 ? 'L’escalier qui monte vers Arceus' : `Une faille venue de ${zone.region}`}</small></p>
        <button class="legend-toggle">Légende <span>${legendOpen() ? '▴' : '▾'}</span></button>
        <div class="legend-body">
        ${(['combat', 'evenement', 'centre', 'boutique', 'elite', 'tresor', 'coffre', 'pension', 'ct'] as NodeType[])
          .map((t) => `<div class="legend-row"><span class="legend-icon node-${t}">${nodeIcon(t)}</span>${nodeLabel(t)}</div>`).join('')}
          <p class="legend-hint">Clique sur un nœud qui brille pour avancer.</p>
        </div>
      </div>
      ${conditions ? `<div class="map-conditions"><h4>Conditions de la zone</h4>${conditions}</div>` : ''}
      </div>
    </div>`;

  // Défilement : montrer l'étage actuel
  const scroll = root.querySelector<HTMLElement>('.map-scroll')!;
  const focusY = current ? pos({ row: Math.min(current.row, ROWS - 1), col: 0 }).y : HEIGHT + 60;
  scroll.scrollTop = INV ? (current ? Math.max(0, focusY - 160) : 0) : Math.max(0, focusY - scroll.clientHeight + 160);

  // Survol d'une case : le chemin depuis ta position s'allume, à la couleur de ton Pokémon
  const canvas = root.querySelector<HTMLElement>('.map-canvas')!;
  canvas.style.setProperty('--path-hl', PATH_COLOR[run.character] ?? '#f5c84c');
  const allLines = [...root.querySelectorAll<SVGLineElement>('.map-lines line')];
  const clearHl = () => allLines.forEach((l) => l.classList.remove('hl'));
  const findPath = (to: string): SVGLineElement[] | null => {
    const from = current ? `${current.row}-${current.col}` : 'start';
    const seen = new Set<string>();
    const dfs = (k: string): SVGLineElement[] | null => {
      if (k === to) return [];
      if (seen.has(k)) return null;
      seen.add(k);
      for (const l of allLines) if (l.dataset.from === k) { const r = dfs(l.dataset.to!); if (r) return [l, ...r]; }
      return null;
    };
    return dfs(from);
  };
  root.querySelectorAll<HTMLElement>('.map-node[data-row]').forEach((b) => {
    b.addEventListener('mouseenter', () => { clearHl(); const p = findPath(`${b.dataset.row}-${b.dataset.col}`); p?.forEach((l) => l.classList.add('hl')); });
    b.addEventListener('mouseleave', clearHl);
  });
  root.querySelector('.legend-toggle')?.addEventListener('click', () => {
    const lg = root.querySelector('.map-legend')!;
    const open = lg.classList.toggle('folded') === false;
    try { localStorage.setItem('slaypokespyre-legend', open ? '1' : '0'); } catch { /* stockage indisponible */ }
    root.querySelector('.legend-toggle span')!.textContent = open ? '▴' : '▾';
  });

  root.onclick = (ev) => {
    const t = ev.target as HTMLElement;
    if (t.closest('[data-start]') && run.needsWelcome) return onStart?.();
    if (t.closest('.tb-deck')) return openDeckOverlay(root, { title: 'Ton deck' }, run);
    // Bosquet Tagué : 3 Éclats Téra pour Téracristalliser une carte
    if (t.closest('.tera-use')) return openTeraPicker(root, run, { title: '3 Éclats Téra : quelle carte Téracristalliser ?' }, (res) => {
      if (res) { run.teraShards -= 3; toast(res); }
      renderMap(root, run, onPick, onStart);
    });
    const b = t.closest<HTMLElement>('.map-node.available');
    if (!b) return;
    const row = Number(b.dataset.row), col = Number(b.dataset.col);
    const node = run.map[row]?.find((n) => n.col === col);
    // Kit du Développeur (Porygon) : 3 fois par run, changer la rencontre de la case choisie
    const left = 3 - (run.devKitUses ?? 0);
    if (node && run.relics.includes('kit-developpeur') && left > 0 && node.type !== 'boss' && node.type !== 'legende' && !node.legend) {
      root.onclick = null;
      return openDevKit(root, node, left, (type) => {
        if (type && type !== node.type) { node.type = type; run.devKitUses = (run.devKitUses ?? 0) + 1; const rem = 3 - run.devKitUses; toast(`Kit du Développeur : la case devient ${nodeLabel(type)}${rem ? ` (encore ${rem} utilisation${rem > 1 ? 's' : ''})` : ' (dernière utilisation)'}`); }
        onPick(row, col);
      }, () => renderMap(root, run, onPick, onStart));
    }
    root.onclick = null;
    onPick(row, col);
  };
}

/** Kit du Développeur : choisir la rencontre de la case (ou la garder). */
const DEV_TYPES: NodeType[] = ['combat', 'elite', 'evenement', 'centre', 'boutique', 'tresor', 'coffre', 'pension', 'ct'];
function openDevKit(root: HTMLElement, node: MapNode, left: number, done: (t: NodeType | null) => void, cancel: () => void): void {
  const layer = document.createElement('div');
  layer.className = 'weave-layer devkit-layer';
  layer.innerHTML = `<div class="weave-box"><h2>Kit du Développeur</h2>
    <p>Changer la rencontre de cette case ? Encore <b>${left}</b> utilisation${left > 1 ? 's' : ''} pour la run.</p>
    <div class="devkit-types">${DEV_TYPES.map((t) => `<button class="devkit-type ${t === node.type ? 'on' : ''}" data-t="${t}" data-tip="<b>${nodeLabel(t)}</b><br>${NODE_INFO[t].text}"><span class="legend-icon node-${t}">${nodeIcon(t)}</span><b>${nodeLabel(t)}</b></button>`).join('')}</div>
    <div class="shop-actions"><button class="btn primary devkit-keep">Garder : ${nodeLabel(node.type)}</button><button class="btn devkit-cancel">Annuler</button></div></div>`;
  (root.querySelector('.map-screen') ?? root).appendChild(layer);
  layer.querySelector('.devkit-keep')!.addEventListener('click', () => { layer.remove(); done(null); });
  layer.querySelector('.devkit-cancel')!.addEventListener('click', () => { layer.remove(); cancel(); });
  layer.querySelectorAll<HTMLElement>('.devkit-type').forEach((btn) => btn.addEventListener('click', () => { layer.remove(); done(btn.dataset.t as NodeType); }));
}

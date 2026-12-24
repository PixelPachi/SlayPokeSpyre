// Animations d'attaque par type, dessinées en code (particules CSS) : flammes, éclaboussures, feuilles, éclairs…
import type { PokeType } from '../core/types';

interface Recipe {
  colors: string[];
  shape: 'dot' | 'drop' | 'leaf' | 'shard' | 'rock' | 'star' | 'bubble' | 'wisp' | 'slash' | 'spark';
  count: number;
  /** Direction des particules : explosion, montée, chute depuis le haut, tourbillon. */
  motion: 'burst' | 'rise' | 'fall' | 'swirl';
  spread: number;
  size: [number, number];
  ring?: string;
  bolt?: boolean;
  slashes?: string;
  flash?: string;
  shake?: boolean;
}

const R: Record<PokeType, Recipe> = {
  normal: { colors: ['#ffffff', '#ffe9b0'], shape: 'star', count: 12, motion: 'burst', spread: 90, size: [12, 22], ring: '#ffffff', flash: '#ffffff' },
  feu: { colors: ['#ffd23f', '#ff8c1a', '#ff4d1a', '#fff1a8'], shape: 'drop', count: 26, motion: 'rise', spread: 70, size: [14, 30], flash: '#ff8c1a', ring: '#ffb347' },
  eau: { colors: ['#9fe0ff', '#3fa9ff', '#e8f8ff'], shape: 'drop', count: 22, motion: 'burst', spread: 110, size: [8, 18], ring: '#7fd0ff' },
  plante: { colors: ['#7ad04e', '#3f9b2c', '#c8f08a'], shape: 'leaf', count: 16, motion: 'swirl', spread: 100, size: [12, 20] },
  electrik: { colors: ['#fff27a', '#ffd23f', '#ffffff'], shape: 'spark', count: 16, motion: 'burst', spread: 100, size: [6, 14], bolt: true, flash: '#fff27a' },
  glace: { colors: ['#e8faff', '#9fe6ff', '#ffffff'], shape: 'shard', count: 18, motion: 'burst', spread: 110, size: [10, 22], ring: '#bff0ff', flash: '#d8f6ff' },
  combat: { colors: ['#ffffff', '#ffb347', '#ff6b3d'], shape: 'star', count: 12, motion: 'burst', spread: 100, size: [10, 22], ring: '#ffd27a', shake: true },
  poison: { colors: ['#c06bff', '#8a3ad6', '#e3b8ff'], shape: 'bubble', count: 18, motion: 'rise', spread: 80, size: [8, 20] },
  sol: { colors: ['#c99a5e', '#8a5f2e', '#f0d09a'], shape: 'rock', count: 24, motion: 'rise', spread: 120, size: [12, 24], ring: '#c99a5e', shake: true },
  vol: { colors: ['#ffffff', '#dff1ff'], shape: 'slash', count: 0, motion: 'burst', spread: 0, size: [0, 0], slashes: '#e8f6ff' },
  psy: { colors: ['#ff8ad8', '#ffc4ef', '#c86bff'], shape: 'dot', count: 14, motion: 'swirl', spread: 90, size: [6, 12], ring: '#ff8ad8', flash: '#ffb3e6' },
  insecte: { colors: ['#b5e04a', '#7ab82c', '#e8ff9a'], shape: 'leaf', count: 22, motion: 'swirl', spread: 80, size: [8, 14], ring: '#b5e04a' },
  roche: { colors: ['#b8aa96', '#7c6f5e', '#e2d6c0'], shape: 'rock', count: 14, motion: 'fall', spread: 70, size: [18, 34], ring: '#d2c6b0', shake: true },
  spectre: { colors: ['#8a5cd6', '#3d2a66', '#c9a8ff'], shape: 'wisp', count: 12, motion: 'swirl', spread: 100, size: [16, 30] },
  dragon: { colors: ['#7a5cff', '#4fa8ff', '#c86bff'], shape: 'drop', count: 22, motion: 'burst', spread: 120, size: [12, 26], ring: '#8a6bff', flash: '#7a5cff', shake: true },
  tenebres: { colors: ['#2a1f3d', '#6b4a9a'], shape: 'wisp', count: 8, motion: 'burst', spread: 70, size: [14, 24], slashes: '#1a1026' },
  acier: { colors: ['#e8eef7', '#aab8cc', '#ffffff'], shape: 'spark', count: 22, motion: 'burst', spread: 110, size: [7, 14], ring: '#dfe8f5', flash: '#ffffff' },
  fee: { colors: ['#ff8fd8', '#ffffff', '#ffc4ec'], shape: 'star', count: 22, motion: 'swirl', spread: 100, size: [10, 20], flash: '#ffb3e6', ring: '#ffb3e6' },
  inconnu: { colors: ['#ff5abe', '#46e6e6', '#14121c', '#ffffff', '#e8a86e'], shape: 'star', count: 24, motion: 'burst', spread: 110, size: [8, 16], flash: '#46e6e6', ring: '#ff5abe' },
};

let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/** Joue l'animation d'une attaque de ce type au point (x, y) du calque d'effets. */
export function playVfx(layer: HTMLElement, x: number, y: number, type: PokeType, strength = 1): void {
  const r = R[type] ?? R.normal;
  // Impacts peints (Gemini) en plus pour Feu, Eau et Plante
  const sheet = ({ feu: 'impact-feu', eau: 'impact-eau', plante: 'impact-plante' } as Partial<Record<PokeType, string>>)[type];
  if (sheet && strength >= 0.8 && FX_IMG[sheet]?.length) playParticles(layer, x, y, { img: sheet, shape: 'spark', colors: ['#fff'], count: 5, motion: 'burst', spread: 60, size: 30 });
  const box = document.createElement('div');
  box.className = `vfx vfx-${type}`;
  box.style.left = `${x}px`;
  box.style.top = `${y}px`;
  let html = '';
  if (r.flash) html += `<i class="vfx-flash" style="--c:${r.flash}"></i>`;
  if (r.ring) html += `<i class="vfx-ring" style="--c:${r.ring}"></i>`;
  if (r.bolt) html += `<svg class="vfx-bolt" viewBox="0 0 60 220"><path d="M34 0 L14 92 L32 92 L8 220 L52 74 L32 74 L48 0z" fill="#fff27a" stroke="#fff" stroke-width="3"/></svg>`;
  if (r.slashes) for (let i = 0; i < 3; i++) html += `<i class="vfx-slash" style="--c:${r.slashes};--a:${-30 + i * 22}deg;--d:${i * 70}ms"></i>`;
  const n = Math.round(r.count * 1.5 * Math.min(1.6, strength));
  for (let i = 0; i < n; i++) {
    const ang = rnd() * Math.PI * 2;
    const dist = r.spread * 1.5 * (0.4 + rnd() * 0.8);
    let dx = Math.cos(ang) * dist;
    let dy = Math.sin(ang) * dist;
    let sx = 0;
    let sy = 0;
    if (r.motion === 'rise') { dx *= 0.6; dy = -Math.abs(dy) - 70 - rnd() * 90; sy = 40 * rnd(); }
    if (r.motion === 'fall') { sx = (rnd() - 0.5) * 140; sy = -260 - rnd() * 100; dx = sx * 0.3; dy = 10 + rnd() * 30; }
    const size = (r.size[0] + rnd() * (r.size[1] - r.size[0])) * 1.8;
    const color = r.colors[Math.floor(rnd() * r.colors.length)];
    const delay = Math.round(rnd() * (r.motion === 'fall' ? 260 : 140));
    const dur = 750 + Math.round(rnd() * 450);
    html += `<i class="vfx-p ${r.shape} ${r.motion}" style="--sx:${sx.toFixed(0)}px;--sy:${sy.toFixed(0)}px;--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--s:${size.toFixed(0)}px;--c:${color};--rot:${Math.round(rnd() * 360)}deg;animation-delay:${delay}ms;animation-duration:${dur}ms"></i>`;
  }
  box.innerHTML = html;
  layer.appendChild(box);
  if (r.shake) {
    const stage = layer.parentElement;
    stage?.classList.remove('vfx-shake');
    void stage?.offsetWidth;
    stage?.classList.add('vfx-shake');
  }
  setTimeout(() => box.remove(), 1700);
}

/** Bouclier qui apparaît sur un Pokémon quand il gagne de la Protection. */
export function playShield(layer: HTMLElement, x: number, y: number, size: number): void {
  const box = document.createElement('div');
  box.className = 'vfx vfx-shield';
  box.style.left = `${x}px`;
  box.style.top = `${y}px`;
  box.style.setProperty('--size', `${size}px`);
  box.innerHTML = `<svg class="shield-hex" viewBox="0 0 100 110"><path d="M50 4 L92 22 L92 58 C92 82 72 98 50 106 C28 98 8 82 8 58 L8 22 Z"
      fill="url(#shg)" stroke="#bfe6ff" stroke-width="4"/><defs><radialGradient id="shg" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#e8f6ff" stop-opacity="0.45"/>
      <stop offset="0.6" stop-color="#5bb8ff" stop-opacity="0.35"/><stop offset="1" stop-color="#2a6fd6" stop-opacity="0.15"/></radialGradient></defs></svg>
    <i class="shield-ring"></i>`;
  layer.appendChild(box);
  setTimeout(() => box.remove(), 1100);
}

/** Activation d'un talent : cercle runique et lumière qui monte, à la couleur du type. */
/** Exécution par la Rancœur : explosion de flammes rouges et blanches sur l'ennemi. */
export function playGrudgeBlast(layer: HTMLElement, x: number, y: number, w: number): void {
  const box = document.createElement('div');
  box.className = 'vfx vfx-grudge';
  box.style.left = `${x}px`;
  box.style.top = `${y}px`;
  box.style.setProperty('--s', `${Math.max(0.8, w / 110)}`);
  let flames = '';
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const r = 70 + Math.random() * 70;
    flames += `<i class="grudge-flame ${i % 3 === 0 ? 'w' : 'r'}" style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r * 0.8 - 30)}px;--d:${Math.round(Math.random() * 160)}ms;--h:${Math.round(34 + Math.random() * 40)}px"></i>`;
  }
  box.innerHTML = `<i class="grudge-flash"></i><i class="grudge-ring"></i>${flames}`;
  layer.appendChild(box);
  setTimeout(() => box.remove(), 1600);
}

export function playTalent(layer: HTMLElement, x: number, y: number, color: string): void {
  const box = document.createElement('div');
  box.className = 'vfx vfx-talent';
  box.style.left = `${x}px`;
  box.style.top = `${y}px`;
  box.style.setProperty('--c', color);
  let sparks = '';
  for (let i = 0; i < 16; i++) {
    sparks += `<i class="talent-spark" style="--x:${Math.round(Math.cos((i / 16) * Math.PI * 2) * 70)}px;--d:${i * 30}ms"></i>`;
  }
  box.innerHTML = `<svg class="talent-circle" viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="none" stroke="var(--c)" stroke-width="4"/>
      <circle cx="100" cy="100" r="70" fill="none" stroke="var(--c)" stroke-width="2" stroke-dasharray="6 10"/>
      <path d="M100 18 L171 141 L29 141 Z M100 182 L29 59 L171 59 Z" fill="none" stroke="var(--c)" stroke-width="2.5" opacity="0.8"/></svg>
    <i class="talent-pillar"></i>${sparks}`;
  layer.appendChild(box);
  setTimeout(() => box.remove(), 1500);
}

const TYPE_GLOW: Record<PokeType, string> = {
  normal: '#ffffff', feu: '#ff8c1a', eau: '#3fa9ff', plante: '#6cc644', electrik: '#ffe14a', glace: '#9fe6ff', combat: '#ff7a3d',
  poison: '#b25cff', sol: '#d4a35a', vol: '#cfe8ff', psy: '#ff6fd0', insecte: '#a8d63a', roche: '#c9b48a', spectre: '#8a5cd6',
  dragon: '#7a5cff', tenebres: '#5a3a8a', acier: '#dfe8f5', fee: '#ff9ad8', inconnu: '#46e6e6',
};

/** Attaques en rayon (Ultralaser, Laser Glace, Hydrocanon…) : un faisceau de la couleur du type part du lanceur vers la cible. */
export function playBeam(layer: HTMLElement, x1: number, y1: number, x2: number, y2: number, type: PokeType): void {
  const c = TYPE_GLOW[type] ?? '#fff';
  const len = Math.hypot(x2 - x1, y2 - y1);
  const beam = document.createElement('div');
  beam.className = 'vfx-beam';
  beam.style.cssText = `left:${x1}px;top:${y1}px;width:${len}px;transform:rotate(${Math.atan2(y2 - y1, x2 - x1)}rad);--c:${c}`;
  layer.appendChild(beam);
  setTimeout(() => beam.remove(), 650);
}

/** Attaques en projectile (Aurasphère, Ball'Ombre, Bulles d'O…) : une sphère file vers la cible. */
export function playOrb(layer: HTMLElement, x1: number, y1: number, x2: number, y2: number, type: PokeType): void {
  const orb = document.createElement('div');
  orb.className = 'vfx-orb';
  orb.style.cssText = `left:${x1}px;top:${y1}px;--dx:${x2 - x1}px;--dy:${y2 - y1}px;--c:${TYPE_GLOW[type] ?? '#fff'}`;
  layer.appendChild(orb);
  setTimeout(() => orb.remove(), 520);
}

/** Vampigraine : trois pousses sortent du sol au pied de la cible. */
export function playSprouts(layer: HTMLElement, x: number, y: number, w: number): void {
  const box = document.createElement('div');
  box.className = 'vfx-sprouts';
  box.style.cssText = `left:${x}px;top:${y}px`;
  const leaf = '<svg viewBox="0 0 30 40"><path d="M15 40V18" stroke="#3f8a2a" stroke-width="3"/><path d="M15 22C6 22 2 14 3 6c8 0 12 6 12 14z" fill="#6cc644" stroke="#2f6b1f" stroke-width="1.5"/><path d="M15 18c8 0 12-7 11-14-7 0-11 5-11 12z" fill="#8ad65a" stroke="#2f6b1f" stroke-width="1.5"/></svg>';
  box.innerHTML = [-1, 0, 1].map((i) => `<i style="left:${i * w * 0.28}px;animation-delay:${(i + 1) * 90}ms">${leaf}</i>`).join('');
  layer.appendChild(box);
  setTimeout(() => box.remove(), 1300);
}

/** Petite animation quand un statut est infligé (flammèches, bulles, étincelles, givre, cœurs, Zzz…). */
const STATUS_FX: Partial<Record<string, PokeType>> = { brulure: 'feu', poison: 'poison', paralysie: 'electrik', gel: 'glace', confusion: 'psy', attraction: 'fee', peur: 'tenebres', ligote: 'plante' };
export function playStatusFx(layer: HTMLElement, x: number, y: number, status: string): void {
  if (status === 'sommeil') {
    const z = document.createElement('div');
    z.className = 'vfx-zzz'; z.style.cssText = `left:${x}px;top:${y}px`;
    z.innerHTML = '<i>z</i><i>Z</i><i>Z</i>';
    layer.appendChild(z); setTimeout(() => z.remove(), 1400); return;
  }
  const p0 = PARTICLES[status];
  const p = p0 && FX_SHEET[status] ? { ...p0, img: FX_SHEET[status] } : p0;
  if (p) { playParticles(layer, x, y, p); if (STATUS_FX[status]) playVfx(layer, x, y, STATUS_FX[status]!, 0.35); return; }
  const t = STATUS_FX[status];
  if (t) playVfx(layer, x, y, t, 0.5);
}

// Particules peintes (Gemini) : 4 variantes par effet dans src/assets/vfx/<effet>-<n>.png
const FX_FILES = import.meta.glob<string>('../assets/vfx/*.png', { eager: true, query: '?url', import: 'default' });
const FX_IMG: Record<string, string[]> = {};
for (const [path, url] of Object.entries(FX_FILES)) {
  const m = path.match(/([a-z-]+)-\d+\.png$/);
  if (m) (FX_IMG[m[1]] ??= []).push(url);
}
/** Statut → planche peinte utilisée à la place des formes dessinées (si elle existe). */
const FX_SHEET: Record<string, string> = {
  brulure: 'flammeche', magma: 'goutte-magma', poison: 'bulle-poison', maudit: 'volute-maudite', rancoeur: 'volute-rancoeur',
  tourmente: 'spirale-tourmente', epine: 'epine', gel: 'eclat-glace', paralysie: 'eclair', attraction: 'coeur', mue: 'coquille-mue',
  rage: 'marque-colere', soin: 'etincelle-soin',
};

/** Petites particules dessinées (flammèches, bulles, flèches, épines, cœurs…). */
interface Particles { img?: string; shape: 'flame' | 'bubble' | 'up' | 'down' | 'spike' | 'heart' | 'wisp' | 'spark' | 'plus' | 'drop' | 'shell' | 'swirl' | 'speed' | 'anger' | 'zz'; colors: string[]; count: number; motion: 'rise' | 'fall' | 'burst' | 'ring' | 'orbit' | 'dash'; spread?: number; size?: number }
const PARTICLES: Record<string, Particles> = {
  brulure: { shape: 'flame', colors: ['#ffd23f', '#ff8c1a', '#ff4d1a'], count: 9, motion: 'rise', spread: 70, size: 18 },
  magma: { shape: 'drop', colors: ['#ff6a00', '#ffb000', '#c42000'], count: 8, motion: 'fall', spread: 60, size: 14 },
  poison: { shape: 'bubble', colors: ['#c06bff', '#8a2fd0', '#e3b6ff'], count: 9, motion: 'rise', spread: 60, size: 13 },
  maudit: { shape: 'wisp', colors: ['#6a2a8a', '#2a0f3a', '#b46ad6'], count: 7, motion: 'orbit', spread: 55, size: 18 },
  rancoeur: { shape: 'wisp', colors: ['#ffffff', '#ff3a50', '#ffd0d6'], count: 8, motion: 'rise', spread: 60, size: 18 },
  tourmente: { shape: 'swirl', colors: ['#7a4ab0', '#c08aff'], count: 4, motion: 'orbit', spread: 40, size: 22 },
  epine: { shape: 'spike', colors: ['#7ad04a', '#c8f07a', '#3f8a2a'], count: 10, motion: 'ring', spread: 56, size: 14 },
  mue: { shape: 'shell', colors: ['#fff6d0', '#e8d48a'], count: 6, motion: 'burst', spread: 50, size: 16 },
  elan: { shape: 'speed', colors: ['#bfefff', '#ffffff'], count: 6, motion: 'dash', spread: 50, size: 24 },
  rage: { shape: 'anger', colors: ['#ff3a3a', '#ff8a6a'], count: 4, motion: 'burst', spread: 40, size: 18 },
  somnolence: { shape: 'zz', colors: ['#bfe0ff'], count: 3, motion: 'rise', spread: 30, size: 16 },
  attraction: { shape: 'heart', colors: ['#ff6fb5', '#ffb3d9', '#ff3a8a'], count: 7, motion: 'rise', spread: 60, size: 15 },
  'attaque+': { shape: 'up', colors: ['#ff5a3a', '#ffb03a'], count: 5, motion: 'rise', spread: 50, size: 16 },
  'attaque-': { shape: 'down', colors: ['#5a8aff', '#9ab8ff'], count: 5, motion: 'fall', spread: 50, size: 16 },
  'defense+': { shape: 'up', colors: ['#4ad06a', '#a0f0b0'], count: 5, motion: 'rise', spread: 50, size: 16 },
  'defense-': { shape: 'down', colors: ['#ff9a3a', '#ffd08a'], count: 5, motion: 'fall', spread: 50, size: 16 },
  paralysie: { shape: 'spark', colors: ['#ffe14a', '#fff6a0'], count: 8, motion: 'burst', spread: 60, size: 14 },
  gel: { shape: 'spike', colors: ['#bff2ff', '#7ad6ff', '#ffffff'], count: 8, motion: 'ring', spread: 50, size: 13 },
  soin: { shape: 'plus', colors: ['#6cff8a', '#c8ffd4'], count: 7, motion: 'rise', spread: 55, size: 16 },
};
const SHAPES: Record<Particles['shape'], (c: string) => string> = {
  flame: (c) => `<svg viewBox="0 0 20 28"><path d="M10 1C13 8 18 11 18 18a8 8 0 0 1-16 0c0-5 3-7 4-11 1 3 2 4 4 5C10 9 9 5 10 1z" fill="${c}"/><path d="M10 14c2 3 4 4 4 7a4 4 0 0 1-8 0c0-2 2-4 4-7z" fill="#fff3b0" opacity=".85"/></svg>`,
  drop: (c) => `<svg viewBox="0 0 20 26"><path d="M10 1C14 9 18 13 18 18a8 8 0 0 1-16 0C2 13 6 9 10 1z" fill="${c}"/></svg>`,
  bubble: (c) => `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="${c}" opacity=".75" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/><circle cx="7" cy="7" r="2.2" fill="#fff" opacity=".8"/></svg>`,
  wisp: (c) => `<svg viewBox="0 0 20 30"><path d="M10 29C3 24 4 16 9 12c-3 6 3 7 4 2 1-4-3-7 0-13 4 6 6 10 5 16-1 7-4 10-8 12z" fill="${c}" opacity=".9"/></svg>`,
  swirl: (c) => `<svg viewBox="0 0 24 24"><path d="M12 12m-1 0a1 1 0 1 1 2 0a3 3 0 1 1-6 0a5 5 0 1 1 10 0a7 7 0 1 1-14 0" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  spike: (c) => `<svg viewBox="0 0 14 22"><path d="M7 1L13 21H1z" fill="${c}" stroke="#00000055" stroke-width="1"/></svg>`,
  shell: (c) => `<svg viewBox="0 0 22 18"><path d="M2 16C2 7 7 2 11 2s9 5 9 14z" fill="${c}" stroke="#a08a40" stroke-width="1.2"/><path d="M11 3v13M6 6l3 10M16 6l-3 10" stroke="#a08a40" stroke-width="1"/></svg>`,
  speed: (c) => `<svg viewBox="0 0 30 8"><rect x="0" y="3" width="30" height="2.4" rx="1.2" fill="${c}"/></svg>`,
  anger: (c) => `<svg viewBox="0 0 20 20"><path d="M3 8h5V3M17 8h-5V3M3 12h5v5M17 12h-5v5" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`,
  zz: (c) => `<svg viewBox="0 0 20 20"><text x="3" y="16" font-size="16" font-weight="900" fill="${c}">z</text></svg>`,
  heart: (c) => `<svg viewBox="0 0 20 18"><path d="M10 17S1 11 1 5.5A4.5 4.5 0 0 1 10 4a4.5 4.5 0 0 1 9 1.5C19 11 10 17 10 17z" fill="${c}"/></svg>`,
  up: (c) => `<svg viewBox="0 0 18 20"><path d="M9 1l8 9h-5v9H6v-9H1z" fill="${c}" stroke="#00000066" stroke-width="1"/></svg>`,
  down: (c) => `<svg viewBox="0 0 18 20"><path d="M9 19l8-9h-5V1H6v9H1z" fill="${c}" stroke="#00000066" stroke-width="1"/></svg>`,
  spark: (c) => `<svg viewBox="0 0 16 22"><path d="M10 1L2 13h5l-2 8 9-12H9z" fill="${c}"/></svg>`,
  plus: (c) => `<svg viewBox="0 0 18 18"><path d="M7 1h4v6h6v4h-6v6H7v-6H1V7h6z" fill="${c}" stroke="#2a8a40" stroke-width="1"/></svg>`,
};
export function playParticles(layer: HTMLElement, x: number, y: number, p: Particles): void {
  const box = document.createElement('div');
  box.className = `vfx-pt m-${p.motion}`;
  box.style.cssText = `left:${x}px;top:${y}px`;
  const spread = p.spread ?? 50, size = p.size ?? 16;
  const imgs = p.img ? FX_IMG[p.img] : undefined;
  let html = '';
  for (let i = 0; i < p.count; i++) {
    const a = (i / p.count) * Math.PI * 2;
    const dx = p.motion === 'ring' || p.motion === 'burst' || p.motion === 'orbit' ? Math.cos(a) * spread : (Math.random() - 0.5) * spread * 1.6;
    const dy = p.motion === 'ring' || p.motion === 'burst' || p.motion === 'orbit' ? Math.sin(a) * spread * 0.7 : (Math.random() - 0.5) * spread * 0.6;
    const s = size * 1.4 * (0.75 + Math.random() * 0.5);
    const rot = p.motion === 'ring' ? (a * 180) / Math.PI + 90 : 0;
    const inner = imgs?.length ? `<img src="${imgs[Math.floor(Math.random() * imgs.length)]}" alt="">` : SHAPES[p.shape](p.colors[i % p.colors.length]);
    const k = imgs?.length ? 1.6 : 1; // les particules peintes un peu plus grandes
    html += `<i class="${imgs?.length ? 'painted' : ''}" style="--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--r:${rot.toFixed(0)}deg;--d:${Math.round(Math.random() * 220)}ms;width:${(s * k).toFixed(0)}px;height:${(s * 1.3 * k).toFixed(0)}px">${inner}</i>`;
  }
  box.innerHTML = html;
  layer.appendChild(box);
  setTimeout(() => box.remove(), 1500);
}

/** Dégâts d'un statut à chaque tour (Brûlure, Poison, Malédiction…) : quelques particules. */
export function playTickFx(layer: HTMLElement, x: number, y: number, status: string): void {
  const p = PARTICLES[status];
  if (p) playParticles(layer, x, y, { ...p, img: FX_SHEET[status], count: Math.ceil(p.count / 2) });
}

/** Les attaques qui partent du lanceur : rayons et projectiles. */
export function attackShape(name: string): 'beam' | 'orb' | null {
  const n = name.toLowerCase();
  if (/laser|rayon|ultralaser|hydrocanon|lance-soleil|psyko|éco-sphère|giga impact|vibraqua|tonnerre|blizzard|lance-flammes|flamme bleue|flamme croix|draco-météore|canon|onde|luminocanon|dracochoc|souffle/.test(n)) return 'beam';
  if (/sphère|ball|bulle|boule|graine|bombe|pisto|aéropique|éclat|ombre portée|balle|flammèche|écume|projectile/.test(n)) return 'orb';
  return null;
}

/** Marque (Zeraora) : un éclair bleu tombe du ciel sur la cible et explose en bleu. */
export function playMarkStrike(layer: HTMLElement, x: number, y: number): void {
  const box = document.createElement('div');
  box.className = 'vfx-mark';
  box.style.cssText = `left:${x}px;top:${y}px`;
  // Éclair en zigzag tracé jusqu'au point d'impact
  const pts: string[] = [];
  const H = Math.max(160, y + 40);
  for (let i = 0; i <= 8; i++) pts.push(`${(i === 0 || i === 8 ? 0 : (i % 2 ? 1 : -1) * (10 + Math.random() * 16)).toFixed(0)},${(-H + (H * i) / 8).toFixed(0)}`);
  const pl = pts.join(' ');
  box.innerHTML = `<svg class="mk-bolt" viewBox="-40 ${-H} 80 ${H}" style="height:${H}px;top:${-H}px"><polyline points="${pl}" class="mk-glow"/><polyline points="${pl}" class="mk-core"/></svg><i class="mk-boom"></i><i class="mk-ring"></i>`;
  layer.appendChild(box);
  setTimeout(() => box.remove(), 700);
}

/** Crèmy : une sucrerie file de l'arc au-dessus de sa tête vers sa cible, puis éclate en paillettes sucrées.
 *  Dégustée : elle grossit d'abord (croquée), le trajet et l'éclat sont plus grands. */
export function playSweet(layer: HTMLElement, x1: number, y1: number, x2: number, y2: number, img: string, color: string, eaten: boolean): void {
  const self = Math.hypot(x2 - x1, y2 - y1) < 200; // effet sur soi (Fraise, Baie…) : elle descend sur Crèmy
  const el = document.createElement('div');
  el.className = `vfx-sweet${eaten ? ' eaten' : ''}`;
  el.style.cssText = `left:${x1}px;top:${y1}px;--dx:${x2 - x1}px;--dy:${y2 - y1}px;--c:${color}`;
  el.innerHTML = `<img src="${img}" alt="">`;
  layer.appendChild(el);
  const dur = eaten ? 600 : 460;
  setTimeout(() => {
    el.remove();
    const n = eaten ? 14 : 8;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('div');
      p.className = 'vfx-sugar';
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, r = (eaten ? 46 : 28) * (0.6 + Math.random() * 0.6);
      p.style.cssText = `left:${x2}px;top:${y2}px;--px:${Math.cos(a) * r}px;--py:${Math.sin(a) * r}px;--c:${i % 3 ? color : '#fff'}`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), 600);
    }
    if (eaten) { const ring = document.createElement('div'); ring.className = 'vfx-sugar-ring'; ring.style.cssText = `left:${x2}px;top:${y2}px;--c:${color}`; layer.appendChild(ring); setTimeout(() => ring.remove(), 520); }
  }, self ? dur * 0.8 : dur);
}

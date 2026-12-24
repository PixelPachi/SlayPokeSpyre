// Langue du jeu : français (par défaut, rien n'est modifié) ou anglais.
// En anglais, un traducteur passe sur le texte affiché (nœuds de texte de la page) et remplace chaque
// morceau par sa traduction : dictionnaire exact, puis gabarit où les nombres sont remplacés par « # ».
// Le jeu en français ne passe jamais par ici : le traducteur n'est installé qu'en anglais.
import { EN } from '../data/i18n-en';

export type Lang = 'fr' | 'en';
const KEY = 'slaypokespyre-lang';

export function lang(): Lang {
  try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'fr'; } catch { return 'fr'; }
}
export function setLang(l: Lang): void {
  try { localStorage.setItem(KEY, l); } catch { /* stockage indisponible */ }
  location.reload();
}

const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT']);
const done = new WeakMap<Text, string>();

/** Traduit un morceau de texte (garde les espaces autour et remet les nombres à leur place). */
export function tr(s: string): string {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
  if (!m || !m[2]) return s;
  const [, pre, core, post] = m;
  const hit = EN[core];
  if (hit !== undefined) return pre + hit + post;
  const nums: string[] = [];
  const key = core.replace(/[+−-]?\d+(?:[.,]\d+)?/g, (d) => { nums.push(d); return '#'; });
  if (nums.length) {
    const t = EN[key];
    if (t !== undefined) { let i = 0; return pre + t.replace(/#/g, () => nums[i++] ?? '') + post; }
  }
  const w = wild(core);
  return w === undefined ? s : pre + w + post;
}

// Gabarits avec « * » (n'importe quel texte, traduit à son tour) et « # » (un nombre)
const NUM = '([+−-]?\\d+(?:[.,]\\d+)?)';
let RULES: { re: RegExp; to: string }[] | null = null;
const cache = new Map<string, string | undefined>();
function wild(core: string): string | undefined {
  if (cache.has(core)) return cache.get(core);
  RULES ??= Object.entries(EN).filter(([k]) => k.includes('*')).sort((a, b) => b[0].length - a[0].length)
    .map(([k, to]) => ({ re: new RegExp('^' + k.replace(/[.?+^$()[\]{}|\\]/g, '\\$&').replace(/#/g, NUM).replace(/\*/g, '([\\s\\S]*?)') + '$'), to }));
  let out: string | undefined;
  for (const r of RULES) {
    const m = r.re.exec(core);
    if (!m) continue;
    const caps = m.slice(1);
    let i = 0;
    out = r.to.replace(/\{(\d+)\}|[*#]/g, (_tok, n) => { const v = n ? caps[Number(n) - 1] : caps[i++]; return v === undefined ? '' : /^[+−-]?\d/.test(v) ? v : tr(v); });
    break;
  }
  if (cache.size > 5000) cache.clear();
  cache.set(core, out);
  return out;
}

function translateText(n: Text): void {
  const v = n.nodeValue ?? '';
  if (done.get(n) === v) return;
  const out = tr(v);
  done.set(n, out);
  if (out !== v) n.nodeValue = out;
}

function walk(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) return translateText(root as Text);
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
  if (root.nodeType === Node.ELEMENT_NODE && SKIP.has((root as Element).tagName)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t = w.nextNode(); t; t = w.nextNode()) {
    const p = t.parentElement;
    if (p && SKIP.has(p.tagName)) continue;
    translateText(t as Text);
  }
  if (root.nodeType === Node.ELEMENT_NODE) {
    for (const el of [root as Element, ...(root as Element).querySelectorAll('[placeholder],[title],[alt]')]) {
      for (const a of ['placeholder', 'title', 'alt']) { const v = el.getAttribute(a); if (v) { const o = tr(v); if (o !== v) el.setAttribute(a, o); } }
    }
  }
}

/** En anglais : traduit la page puis tout ce qui s'y affiche ensuite. */
export function installTranslator(): void {
  if (lang() !== 'en') return;
  document.documentElement.lang = 'en';
  document.title = tr(document.title);
  walk(document.body);
  new MutationObserver((list) => {
    for (const r of list) {
      if (r.type === 'characterData') translateText(r.target as Text);
      else r.addedNodes.forEach(walk);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}

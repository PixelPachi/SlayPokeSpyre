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
  try { localStorage.setItem(KEY, l); sessionStorage.setItem('slaypokespyre-lang-switch', '1'); } catch { /* stockage indisponible */ }
  location.reload();
}

const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT']);
const done = new WeakMap<Text, string>();

/** Traduit un morceau de texte (garde les espaces autour et remet les nombres à leur place). */
/** Mots français qui ne doivent pas rester dans une phrase traduite. */
const FRW_LEFT = /\b(Inflige|Applique|Gagne|Pioche|Perds?|Récupère|dégâts|ennemis?|cartes?|par|coups?|subis?|les?|la|des?|du|et|une?|tours?)\b/;

export function tr(s: string): string {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
  if (!m || !m[2]) return s;
  const [, pre, core, post] = m;
  const hit = EN[core];
  if (hit !== undefined) return pre + hit + post;
  const nums: string[] = [];
  const key = core.replace(/[+−-]?\d+(?:[.,]\d+)?|[\uE000-\uE0FF]|\bX\b/g, (d) => { nums.push(d); return '#'; });
  if (nums.length) {
    const t = EN[key];
    if (t !== undefined) { let i = 0; return pre + t.replace(/#/g, () => nums[i++] ?? '') + post; }
  }
  // plusieurs phrases (« Inflige 9 dégâts. Pioche 1 carte. ») : chacune à part, avant les gabarits avec « * »
  // (sinon « * dégâts » avalerait « Gagne 5 Protection. Inflige 7 dégâts » et laisserait « Inflige » en français)
  const parts = core.split(/(?<=[.!?…:])\s+(?=[A-ZÀ-ÖØ-Þ\d\uE000-\uE0FF+−(«•·])/);
  if (parts.length > 1) {
    const outs = parts.map((x) => tr(x));
    if (outs.some((o, i) => o !== parts[i]) && !outs.some((o, i) => (o === parts[i] && FR.test(o)) || FRW_LEFT.test(o.replace(/Pok[ée](?:mon|dollars?|dex|ball)/gi, '')))) return pre + outs.join(' ') + post;
  }
  // tiret ou puce devant (« — Au début de chaque combat… ») : traduit la phrase derrière
  const lead = /^([—–•·]\s+)([\s\S]+)$/.exec(core);
  if (lead) { const inner = tr(lead[2]); if (inner !== lead[2]) return pre + lead[1] + inner + post; }
  const w = wild(core);
  if (w !== undefined) return pre + w + post;
  if (parts.length > 1) {
    const outs = parts.map((x) => tr(x));
    if (outs.some((o, i) => o !== parts[i]) && !outs.some((o, i) => o === parts[i] && FR.test(o))) return pre + outs.join(' ') + post;
  }
  // liste de noms (« Détection, Ruse et Poing-Karaté »)
  if (/, | et /.test(core)) {
    const bits = core.split(/(, | et )/);
    const outs = bits.map((x, i) => (i % 2 ? (x === ' et ' ? ' and ' : x) : tr(x)));
    if (outs.some((o, i) => o !== bits[i]) && !outs.some((o, i) => i % 2 === 0 && o === bits[i] && FR.test(o))) return pre + outs.join('') + post;
  }
  // symboles autour (« ✦ Justicier », « (Brûlure) ») : traduit le texte du milieu
  const sym = /^([^\p{L}\p{N}]+)?([\s\S]*?\p{L}[\s\S]*?)([^\p{L}\p{N}]+)?$/u.exec(core);
  if (sym && (sym[1] || sym[3])) {
    const inner = tr(sym[2]);
    if (inner !== sym[2]) return pre + (sym[1] ?? '') + inner + (sym[3] ?? '') + post;
  }
  return s;
}

// Gabarits avec « * » (n'importe quel texte, traduit à son tour) et « # » (un nombre)
const NUM = '([+−-]?\\d+(?:[.,]\\d+)?|[\\uE000-\\uE0FF]|X)';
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
    // chaque morceau capturé doit se traduire lui aussi (sinon la règle ne convient pas : on essaie la suivante)
    const tcaps = caps.map((v) => v === undefined || /^(?:[+−-]?\d+(?:[.,]\d+)?|[\uE000-\uE0FF]|X)$/.test(v) ? v : tr(v));
    if (caps.some((v, j) => v && tcaps[j] === v && FR.test(v))) continue;
    let i = 0;
    out = r.to.replace(/\{(\d+)\}|[*#]/g, (_tok, n) => { const v = n ? tcaps[Number(n) - 1] : tcaps[i++]; return v ?? ''; });
    break;
  }
  if (cache.size > 5000) cache.clear();
  cache.set(core, out);
  return out;
}

// Textes restés en français (pour repérer les oublis pendant les essais : window.__i18nMiss)
const FRW = /[éèàçêùôîœ]|\b(le|la|les|des|du|tu|ton|ta|tes|et|une?|pour|avec|sur|chaque|cartes?|dégâts|gagne|pioche|ennemis?)\b/i;
const FR = { test: (v: string): boolean => FRW.test(v.replace(/Pok[ée](?:mon|dollars?|dex|ball)|Flabébé|Négapi|Évoli|Vipélierre|Crèmy|Méga|Créhelf|Créfollet|Créfadet|Rhinoféros|Pyrobut/gi, '')) };
const MISS = new Set<string>();
(globalThis as { __i18nMiss?: Set<string> }).__i18nMiss = MISS;
function note(v: string, out: string): void { if (out === v && MISS.size < 3000 && FR.test(v)) MISS.add(v.trim()); }

function translateText(n: Text): void {
  const v = n.nodeValue ?? '';
  if (done.get(n) === v) return;
  const out = tr(v);
  note(v, out);
  done.set(n, out);
  if (out !== v) n.nodeValue = out;
}

// Phrase coupée par des balises (« Inflige <b>9</b> dégâts. ») : chaque balise devient un caractère réservé,
// la phrase entière est traduite, puis les balises sont remises à leur nouvelle place.
const INLINE = new Set(['B', 'STRONG', 'I', 'EM', 'SPAN', 'SMALL', 'U', 'SUP', 'SUB', 'MARK']);
const segDone = new WeakMap<Element, string>();
function translateSegments(el: Element): void {
  if (SKIP.has(el.tagName)) return;
  const sig = el.childNodes.length + '|' + (el.textContent ?? '');
  if (segDone.get(el) === sig) return;
  const kids = [...el.childNodes];
  const runs: ChildNode[][] = [];
  let cur: ChildNode[] = [];
  for (const n of kids) {
    if (n.nodeType === Node.TEXT_NODE || (n.nodeType === Node.ELEMENT_NODE && INLINE.has((n as Element).tagName))) cur.push(n);
    else { if (cur.length) runs.push(cur); cur = []; }
  }
  if (cur.length) runs.push(cur);
  for (const run of runs) {
    const els = run.filter((n) => n.nodeType === Node.ELEMENT_NODE) as Element[];
    if (!els.length || els.length > 200) continue;
    if (!run.some((n) => n.nodeType === Node.TEXT_NODE && /\p{L}/u.test(n.nodeValue ?? ''))) continue;
    let k = 0;
    const key = run.map((n) => n.nodeType === Node.TEXT_NODE ? n.nodeValue ?? '' : String.fromCharCode(0xE000 + k++)).join('').replace(/\s+/g, ' ');
    let out = tr(key);
    if (out === key) {
      // 2e essai : les mots mis en valeur (« <b>Aura</b> ») restent dans la phrase, seuls les nombres sont réservés
      k = 0;
      const words: { i: number; w: string }[] = [];
      const key2 = run.map((n) => {
        if (n.nodeType === Node.TEXT_NODE) return n.nodeValue ?? '';
        const i = k++;
        const t = n.textContent ?? '';
        if (/\p{L}/u.test(t)) { words.push({ i, w: t }); return t; }
        return String.fromCharCode(0xE000 + i);
      }).join('').replace(/\s+/g, ' ');
      const out2 = words.length ? tr(key2) : key2;
      if (out2 === key2) { note(key.replace(/[\uE000-\uE0FF]/g, '#'), key.replace(/[\uE000-\uE0FF]/g, '#')); continue; }
      out = out2;
      let from = 0;
      for (const { i, w } of words) {
        const tw = tr(w).trim();
        const at = tw ? out.indexOf(tw, from) : -1;
        if (at < 0) continue;
        out = out.slice(0, at) + String.fromCharCode(0xE000 + i) + out.slice(at + tw.length);
        from = at + 1;
      }
    }
    const parent = run[0].parentNode;
    if (!parent) continue;
    const after = run[run.length - 1].nextSibling;
    const used = new Set<number>();
    for (const ch of out) { const c = ch.charCodeAt(0); if (c >= 0xE000 && c <= 0xE0FF) used.add(c - 0xE000); }
    for (const n of run) if (n.nodeType === Node.TEXT_NODE || !used.has(els.indexOf(n as Element))) n.parentNode?.removeChild(n);
    const frag = document.createDocumentFragment();
    for (const piece of out.split(/([\uE000-\uE0FF])/)) {
      if (!piece) continue;
      const c = piece.charCodeAt(0);
      if (piece.length === 1 && c >= 0xE000 && c <= 0xE0FF) { const e = els[c - 0xE000]; if (e) frag.appendChild(e); }
      else { const t = document.createTextNode(piece); done.set(t, piece); frag.appendChild(t); }
    }
    parent.insertBefore(frag, after && after.parentNode === parent ? after : null);
  }
  segDone.set(el, el.childNodes.length + '|' + (el.textContent ?? ''));
}

function walk(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) return translateText(root as Text);
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
  if (root.nodeType === Node.ELEMENT_NODE && SKIP.has((root as Element).tagName)) return;
  if (root.nodeType === Node.ELEMENT_NODE) translateSegments(root as Element);
  (root as Element | DocumentFragment).querySelectorAll?.('*').forEach(translateSegments);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t = w.nextNode(); t; t = w.nextNode()) {
    const p = t.parentElement;
    if (p && SKIP.has(p.tagName)) continue;
    translateText(t as Text);
  }
  if (root.nodeType === Node.ELEMENT_NODE) {
    for (const el of [root as Element, ...(root as Element).querySelectorAll('[placeholder],[title],[alt]')]) {
      for (const a of ['placeholder', 'title', 'alt']) { const v = el.getAttribute(a); if (v) { const o = tr(v); note(v, o); if (o !== v) el.setAttribute(a, o); } }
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
      else { if (r.addedNodes.length && r.target.nodeType === Node.ELEMENT_NODE) translateSegments(r.target as Element); r.addedNodes.forEach(walk); }
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}

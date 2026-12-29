// Réglages du joueur (gardés sur l'appareil) : vitesse des animations, rappel de fin de tour, effets.

export interface Settings {
  /** Vitesse du tour ennemi et des enchaînements : 1 normale, 1.6 rapide, 2.5 très rapide. */
  speed: number;
  /** Le bouton « Fin du tour » s'illumine quand tu n'as plus aucune carte jouable. */
  endTurnHint: boolean;
  /** Moins de flashs, de tremblements et d'éclairs. */
  reduceFx: boolean;
}

const KEY = 'slaypokespyre-reglages';
const DEFAULTS: Settings = { speed: 1, endTurnHint: true, reduceFx: false };

let cur: Settings = (() => {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...DEFAULTS }; }
})();

export const settings = (): Settings => cur;

export function setSetting<K extends keyof Settings>(k: K, v: Settings[K]): void {
  cur = { ...cur, [k]: v };
  try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch { /* stockage indisponible */ }
  applySettings();
}

/** Une durée d'attente, raccourcie selon la vitesse choisie. */
export const paced = (ms: number): number => ms / (cur.speed || 1);

/** Classes sur <html> pour les réglages visuels. */
export function applySettings(): void {
  if (typeof document === 'undefined') return;
  const h = document.documentElement.classList;
  h.toggle('reduce-fx', cur.reduceFx);
  h.toggle('fast-anim', cur.speed > 1);
  document.documentElement.style.setProperty('--anim-speed', String(cur.speed || 1));
}

/** Chemin d'un fichier de public/, qui marche en local comme sur GitHub Pages. */
export const asset = (path: string): string => `${import.meta.env.BASE_URL}${path}`;

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** Infobulles : tout élément avec data-tip affiche son texte au survol. */
export function installTooltips(stage: HTMLElement): void {
  const tip = document.createElement('div');
  tip.className = 'tooltip';
  stage.appendChild(tip);
  stage.addEventListener('mousemove', (ev) => {
    const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-tip]');
    if (!el) {
      tip.classList.remove('show');
      return;
    }
    const r = stage.getBoundingClientRect();
    const scale = r.width / stage.offsetWidth;
    tip.innerHTML = el.dataset.tip!;
    tip.classList.add('show');
    let x = (ev.clientX - r.left) / scale + 16;
    let y = (ev.clientY - r.top) / scale + 18;
    if (x + Math.max(300, tip.offsetWidth) > stage.offsetWidth) x -= Math.max(300, tip.offsetWidth) + 20;
    if (x < 4) x = 4;
    if (y + tip.offsetHeight > stage.offsetHeight) y -= tip.offsetHeight + 30;
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  });
  stage.addEventListener('mouseleave', () => tip.classList.remove('show'));
  // Un clic change souvent d'écran : on cache l'infobulle pour qu'elle ne reste pas affichée
  stage.addEventListener('click', () => tip.classList.remove('show'), true);
}

/** Garde la scène 1280×720 à la taille de la fenêtre, sans déformer. */
export function fitStage(stage: HTMLElement): void {
  const fit = () => {
    const w = window.visualViewport?.width ?? window.innerWidth, h = window.visualViewport?.height ?? window.innerHeight;
    const s = Math.min(w / 1280, h / 720);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  };
  window.addEventListener('resize', fit);
  window.visualViewport?.addEventListener('resize', fit);
  fit();
}

/** Succès débloqué : un bandeau qui glisse en bas à droite (les suivants s'empilent). */
/** Icône d'un succès : l'image pixel art si elle existe, sinon l'emoji. */
export function achIcon(a: { id?: string; icon: string }, locked = false): string {
  if (!a.id) return `<span class="ach-ico">${a.icon}</span>`;
  return `<span class="ach-ico ach-img ${locked ? 'locked' : ''}"><img src="${asset(`ui/succes/${a.id}.png`)}" alt="" onerror="this.parentNode.textContent='${a.icon}'">${locked ? '<i>🔒</i>' : ''}</span>`;
}

export function showAchievement(a: { id?: string; name: string; text: string; icon: string; hard?: boolean }, delay = 0): void {
  setTimeout(() => {
    const host = document.querySelector('#stage') ?? document.body;
    let stack = host.querySelector<HTMLElement>('.ach-stack');
    if (!stack) { stack = document.createElement('div'); stack.className = 'ach-stack'; host.appendChild(stack); }
    const el = document.createElement('div');
    el.className = `ach-toast ${a.hard ? 'hard' : ''}`;
    el.innerHTML = `${achIcon(a)}<div><small>${a.hard ? 'Succès difficile débloqué !' : 'Succès débloqué !'}</small><b>${esc(a.name)}</b><em>${esc(a.text)}</em></div>`;
    stack.appendChild(el);
    setTimeout(() => el.classList.add('out'), 5200);
    setTimeout(() => el.remove(), 5800);
  }, delay);
}

/** Petit message qui s'affiche quelques secondes en haut de l'écran. */
export function toast(text: string): void {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  (document.querySelector('#stage') ?? document.body).appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

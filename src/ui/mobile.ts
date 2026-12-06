/**
 * Version téléphone : une couche par-dessus le jeu, sans rien changer aux règles.
 * Active sur les écrans tactiles (ou avec ?mobile) :
 * - message « tourne ton téléphone » en vertical ;
 * - bouton plein écran ;
 * - appui long = infobulle (le survol n'existe pas au doigt), et carte affichée en grand.
 */
export function installMobile(stage: HTMLElement): void {
  const forced = new URLSearchParams(location.search).has('mobile');
  const touch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (!forced && !touch) return;
  document.documentElement.classList.add('mobile');

  // Tourne ton téléphone
  const rotate = document.createElement('div');
  rotate.className = 'm-rotate';
  rotate.innerHTML = '<div class="m-phone">📱</div><b>Tourne ton téléphone</b><span>SlayPokeSpyre se joue à l’horizontale.</span>';
  document.body.appendChild(rotate);

  // Plein écran (pas sur iPhone : là, « Sur l'écran d'accueil » fait le même effet)
  const doc = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  if (doc.requestFullscreen || doc.webkitRequestFullscreen) {
    const fs = document.createElement('button');
    fs.className = 'm-fullscreen';
    fs.title = 'Plein écran';
    fs.textContent = '⛶';
    fs.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else {
          if (doc.requestFullscreen) await doc.requestFullscreen(); else doc.webkitRequestFullscreen?.();
          await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape').catch(() => {});
        }
      } catch { /* refusé par le navigateur */ }
    });
    document.body.appendChild(fs);
    document.addEventListener('fullscreenchange', () => fs.classList.toggle('on', !!document.fullscreenElement));
  }

  // Installer comme une appli (écran d'accueil), sauf si on y est déjà
  const standalone = window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as Navigator & { standalone?: boolean }).standalone;
  if (!standalone) {
    let prompt: (Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }) | null = null;
    window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); prompt = ev as typeof prompt; });
    const ins = document.createElement('button');
    ins.className = 'm-install';
    ins.textContent = '📲 Installer';
    ins.addEventListener('click', async () => {
      if (prompt) { await prompt.prompt(); const r = await prompt.userChoice; if (r.outcome === 'accepted') ins.remove(); prompt = null; return; }
      const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      const box = document.createElement('div');
      box.className = 'm-install-help';
      box.innerHTML = `<div><b>Mettre SlayPokeSpyre sur ton téléphone</b>${ios
        ? '<p>1. Touche le bouton <b>Partager</b> de Safari (le carré avec une flèche vers le haut).</p><p>2. Choisis <b>« Sur l’écran d’accueil »</b>.</p><p>3. Touche <b>Ajouter</b> : le jeu s’ouvrira en plein écran, comme une appli.</p>'
        : '<p>1. Ouvre le menu <b>⋮</b> du navigateur (en haut à droite).</p><p>2. Choisis <b>« Installer l’application »</b> ou <b>« Ajouter à l’écran d’accueil »</b>.</p><p>3. Le jeu s’ouvrira en plein écran, comme une appli.</p>'}<button>Compris</button></div>`;
      box.addEventListener('click', () => box.remove());
      document.body.appendChild(box);
    });
    document.body.appendChild(ins);
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});

  // Appui long : infobulle de l'élément, ou la carte en grand
  const tip = stage.querySelector<HTMLElement>('.tooltip');
  let timer = 0, start: { x: number; y: number } | null = null, zoom: HTMLElement | null = null, shown = false;
  const hide = () => {
    clearTimeout(timer);
    start = null;
    zoom?.remove();
    zoom = null;
    if (shown) tip?.classList.remove('show');
    shown = false;
  };
  stage.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'mouse') return;
    hide();
    start = { x: ev.clientX, y: ev.clientY };
    const target = ev.target as HTMLElement;
    timer = window.setTimeout(() => {
      const card = target.closest<HTMLElement>('.card');
      const r = stage.getBoundingClientRect();
      const scale = r.width / stage.offsetWidth;
      if (card && !card.closest('.m-zoom')) {
        zoom = document.createElement('div');
        zoom.className = 'm-zoom';
        const clone = card.cloneNode(true) as HTMLElement;
        clone.classList.remove('dragging', 'aiming', 'selected');
        for (const k of ['transform', 'left', 'top', 'right', 'bottom', 'rotate', 'translate', 'margin', 'z-index', 'opacity', 'transition']) clone.style.removeProperty(k);
        zoom.appendChild(clone);
        stage.appendChild(zoom);
        return;
      }
      const el = target.closest<HTMLElement>('[data-tip]');
      if (!el || !tip) return;
      tip.innerHTML = el.dataset.tip!;
      tip.classList.add('show');
      shown = true;
      let x = (start!.x - r.left) / scale - 150;
      let y = (start!.y - r.top) / scale - tip.offsetHeight - 30;
      if (y < 8) y = (start!.y - r.top) / scale + 30;
      x = Math.max(8, Math.min(stage.offsetWidth - 310, x));
      tip.style.left = `${x}px`;
      tip.style.top = `${y}px`;
    }, 420);
  });
  stage.addEventListener('pointermove', (ev) => {
    if (start && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 12) hide();
  });
  window.addEventListener('pointerup', () => { if (zoom || shown) setTimeout(hide, shown ? 1600 : 0); else hide(); });
  window.addEventListener('pointercancel', hide);
  // pas de menu « copier / enregistrer l'image » sur appui long
  stage.addEventListener('contextmenu', (ev) => { if (document.documentElement.classList.contains('mobile')) ev.preventDefault(); });
}

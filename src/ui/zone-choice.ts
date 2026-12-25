// Carte de Région : après le gardien des actes 1 et 2, on choisit sa prochaine zone parmi 3.
import type { Run } from '../core/run';
import type { ZoneDef } from '../data/zones';
import { ENEMY_DEFS } from '../data/enemies';
import { asset, esc } from './util';

const RULES: Record<string, string> = {
  'meteo-sauvage': 'Météo sauvage : elle change à chaque combat.',
  ultra: 'Règle Ultra tirée au sort à l’arrivée.',
  glitch: 'Attaques glitchées, ennemis de toutes les régions.',
  safari: 'Un Appât et un Caillou en main à chaque combat.',
  tera: 'Un ennemi Téracristallisé à chaque combat ; ses Éclats changent le type de tes cartes.',
  zygarde: 'Des Cellules Zygarde sur la carte : +2 PV max chacune, 7 pour la carte de Zygarde.',
};

const bossesOf = (z: ZoneDef) => [z.boss, ...(z.altBosses ?? [])].map((b) => b.split('+').map((id) => ENEMY_DEFS[id]).filter(Boolean));

export function renderZoneChoice(root: HTMLElement, run: Run, zones: ZoneDef[], done: (zoneId: string) => void): void {
  root.innerHTML = `
    <div class="zone-choice">
      <div class="zone-choice-head">
        <img src="${asset('sprites/items/carte-region.png')}" alt="">
        <div><h1>Carte de Région</h1><p>Où mènera la faille de l’acte ${run.act + 1} ? Choisis ta prochaine zone.</p></div>
      </div>
      <div class="zone-choice-row">
        ${zones.map((z) => {
          const bosses = bossesOf(z);
          return `<button class="zone-card" data-zone="${z.id}" style="--sky:${z.palette[0]};--ground:${z.palette[1]}">
            <div class="zone-card-art" style="background-image:url('${asset(`illustrations/cartes/${z.id}.webp`)}')"></div>
            <div class="zone-card-body">
              <h2>${esc(z.name)}</h2>
              <p class="zone-card-region">${esc(z.region)} · ${esc(z.season)}</p>
              <div class="zone-card-boss">${bosses.map((g) => g.map((e) => `<img src="${asset(`sprites/pokemon/front/${e.sprite ?? e.dex}.png`)}" alt="" title="${esc(e.name)}">`).join('')).join('<span>ou</span>')}</div>
              <p class="zone-card-guard">Gardien : ${bosses.map((g) => g.map((e) => esc(e.name)).join(' & ')).join(' ou ')}</p>
              ${z.rule ? `<p class="zone-card-rule">${RULES[z.rule] ?? ''}</p>` : ''}
            </div>
          </button>`;
        }).join('')}
      </div>
    </div>`;
  root.querySelectorAll<HTMLElement>('.zone-card').forEach((b) => b.addEventListener('click', () => done(b.dataset.zone!)));
}

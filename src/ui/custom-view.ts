// Partie personnalisée et Run du jour : l'écran qui propose les deux, la présentation de la Run du jour
// et le réglage d'une partie personnalisée (zones de chaque acte, objets tenus, objet de départ).
import type { CharacterId } from '../core/model';
import type { SaveData } from '../core/save';
import { dailySetup, startRelicPool, type CustomSetup, type DailySetup } from '../core/daily';
import { zonesOfAct } from '../data/zones';
import { CHARACTERS } from '../data/characters';
import { championForm } from '../data/champions';
import { ENEMY_DEFS } from '../data/enemies';
import { cardDef } from '../data/cards';
import { relicDef } from '../data/relics';
import { skinDef } from '../data/skins';
import { relicIcon } from './run-ui';
import { asset, esc } from './util';
import { sfx } from '../audio/audio';

const PORYGON = 'sprites/pokemon/front/137.png';
const enemySprite = (id: string) => { const e = ENEMY_DEFS[id]; return e?.look === 'primal' ? 'sprites/pokemon/dialga-primal.png' : `sprites/pokemon/front/${e?.sprite ?? e?.dex ?? 0}.png`; };
const charSprite = (c: CharacterId) => `sprites/pokemon/front/${CHARACTERS[c].dex[0]}.png`;

/** Pokémon final d'une partie : sprite et nom. */
function finalLook(s: CustomSetup): { sprite: string; name: string } {
  if (s.finalChampion) { const f = championForm(s.finalChampion, 6); return { sprite: `sprites/pokemon/front/${f.dex}.png`, name: `${f.name}, champion` }; }
  const id = s.finalBoss ?? 'dialga-primal';
  return { sprite: enemySprite(id), name: ENEMY_DEFS[id]?.name ?? id };
}

const fmtDate = (d: string) => { const [y, m, j] = d.split('-').map(Number); return new Date(y, m - 1, j).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); };

export interface CustomHubActions { onDaily: (s: DailySetup) => void; onCustom: () => void; onBack: () => void }

/** Choix entre la Run du jour et la Partie personnalisée. */
export function renderCustomHub(root: HTMLElement, save: SaveData, a: CustomHubActions): void {
  const d = dailySetup();
  const fin = finalLook(d);
  const res = save.daily?.[d.date];
  const ch = CHARACTERS[d.character];
  const startRelic = ch.starterRelic;
  root.innerHTML = `
    <div class="mode-screen custom-hub">
      <img class="mode-bg" src="${asset('title/ecran-titre.jpg')}" alt="">
      <div class="mode-shade"></div>
      <button class="btn back-title">← Modes de jeu</button>
      <h1 class="mode-title"><img class="porygon-head" src="${asset(PORYGON)}" alt="">Partie personnalisée · Run du jour</h1>
      <div class="custom-row">
        <div class="custom-panel daily-panel">
          <h2>Run du jour</h2>
          <p class="cp-sub">${esc(fmtDate(d.date))} · la même pour tout le monde</p>
          <div class="daily-hero"><img src="${asset(charSprite(d.character))}" alt=""><div><b>${esc(ch.name)}</b><span>${d.noStarter ? `Sans son objet de départ${startRelic ? ` (${esc(relicDef(startRelic).name)})` : ''}` : 'Avec son objet de départ'}</span></div></div>
          <div class="daily-line"><b>Objets tenus</b><span class="daily-relics">${d.relics.map((r) => relicIcon(r)).join('')}</span></div>
          ${d.cards?.length ? `<div class="daily-line"><b>Cartes en plus</b><span>${d.cards.map((id) => esc(cardDef(id).name)).join(' · ')}</span></div>` : ''}
          ${d.zones.map((z, i) => `<div class="daily-line"><b>Acte ${i + 1}</b><span>${esc(zonesOfAct(i + 1).find((x) => x.id === z)?.name ?? '?')}</span></div>`).join('')}
          <div class="daily-line daily-final"><b>Au sommet</b><span><img src="${asset(fin.sprite)}" alt="">${esc(fin.name)}</span></div>
          ${res ? `<p class="daily-res ${res.victory ? 'win' : ''}">Aujourd’hui : ${res.victory ? 'victoire !' : `défaite à l’étage ${res.floor}`}${res.tries > 1 ? ` (${res.tries} essais)` : ''}</p>` : ''}
          <button class="btn primary daily-go">${res ? 'Rejouer la Run du jour' : 'Lancer la Run du jour'}</button>
        </div>
        <div class="custom-panel perso-panel">
          <h2>Partie personnalisée</h2>
          <p class="cp-sub">Tu règles tout toi-même</p>
          <img class="porygon-big" src="${asset('sprites/pokemon/artwork/137.png')}" onerror="this.src='${asset(PORYGON)}'" alt="">
          <ul>
            <li>Le Pokémon que tu veux, avec son skin</li>
            <li>La zone de chaque acte</li>
            <li>Jusqu’à 3 objets tenus au départ</li>
            <li>Avec ou sans ton objet de départ</li>
          </ul>
          <p class="cp-note">Pas d’EXP ni de niveaux, et seul le succès de la partie personnalisée peut se débloquer.</p>
          <button class="btn primary perso-go">Préparer une partie</button>
        </div>
      </div>
    </div>`;
  root.querySelector('.back-title')!.addEventListener('click', a.onBack);
  root.querySelector('.daily-go')!.addEventListener('click', () => { sfx('clic'); a.onDaily(d); });
  root.querySelector('.perso-go')!.addEventListener('click', () => { sfx('clic'); a.onCustom(); });
}

/** Réglages d'une partie personnalisée, une fois le Pokémon choisi. */
export function renderCustomConfig(root: HTMLElement, character: CharacterId, skin: string | undefined, onStart: (s: CustomSetup) => void, onBack: () => void, initial?: CustomSetup): void {
  const s: CustomSetup = initial ? { ...initial, zones: [...initial.zones], relics: [...initial.relics] } : { zones: [null, null, null], relics: [], noStarter: false };
  const starter = skin === 'shiny' ? 'charme-chroma' : skinDef(character, skin)?.relic ?? CHARACTERS[character].starterRelic;
  const pool = startRelicPool(character).filter((id) => id !== starter);
  const rarOrder = ['commun', 'peu-commun', 'rare', 'gardien'];
  pool.sort((x, y) => rarOrder.indexOf(relicDef(x).rarity) - rarOrder.indexOf(relicDef(y).rarity) || relicDef(x).name.localeCompare(relicDef(y).name));
  const draw = () => {
    root.innerHTML = `
      <div class="custom-config">
        <button class="btn back-title">← Changer de Pokémon</button>
        <h1><img class="porygon-head" src="${asset(PORYGON)}" alt="">Partie personnalisée <small>· ${esc(CHARACTERS[character].name)}</small></h1>
        <div class="cc-cols">
          <div class="cc-zones">
            ${[1, 2, 3].map((act) => `<div class="cc-act"><b>Acte ${act}</b><div class="cc-zone-row">
              <button class="cc-zone ${s.zones[act - 1] ? '' : 'on'}" data-act="${act}" data-zone=""><span class="cc-rand">?</span><i>Au hasard</i></button>
              ${zonesOfAct(act).map((z) => `<button class="cc-zone ${s.zones[act - 1] === z.id ? 'on' : ''}" data-act="${act}" data-zone="${z.id}" data-tip="<b>${esc(z.name)}</b><br>${esc(z.region)}">
                <span style="background-image:url('${asset(`illustrations/cartes/${z.id}.webp`)}')"></span><i>${esc(z.name)}</i></button>`).join('')}
            </div></div>`).join('')}
            <div class="cc-act"><b>Au sommet</b><p class="cc-soon">Dialga Primal. Les conditions de run personnalisables arriveront plus tard.</p></div>
          </div>
          <div class="cc-relics">
            <b>Objets tenus au départ <small>${s.relics.length} / 3</small></b>
            <label class="cc-starter">${starter ? relicIcon(starter) : ''}<input type="checkbox" class="cc-nostart" ${s.noStarter ? 'checked' : ''} ${starter ? '' : 'disabled'}> Retirer mon objet de départ${starter ? ` (${esc(relicDef(starter).name)})` : ''}</label>
            <div class="cc-picked">${s.relics.map((id) => `<div class="relic-mini">${relicIcon(id)}<span>${esc(relicDef(id).name)}</span></div>`).join('') || '<i>Aucun objet choisi</i>'}</div>
            <div class="cc-relic-grid">${pool.map((id) => `<button class="cc-relic rar-${relicDef(id).rarity} ${s.relics.includes(id) ? 'on' : ''}" data-relic-pick="${id}">${relicIcon(id)}</button>`).join('')}</div>
          </div>
        </div>
        <button class="btn primary cc-go">Lancer la partie</button>
      </div>`;
    root.querySelector('.back-title')!.addEventListener('click', onBack);
    root.querySelectorAll<HTMLElement>('.cc-zone').forEach((b) => b.addEventListener('click', () => { s.zones[Number(b.dataset.act) - 1] = b.dataset.zone || null; sfx('clic'); draw(); }));
    root.querySelectorAll<HTMLElement>('.cc-relic').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.relicPick!;
      if (s.relics.includes(id)) s.relics = s.relics.filter((x) => x !== id);
      else if (s.relics.length < 3) s.relics.push(id);
      sfx('clic'); draw();
    }));
    root.querySelector<HTMLInputElement>('.cc-nostart')!.addEventListener('change', (e) => { s.noStarter = (e.target as HTMLInputElement).checked; });
    root.querySelector('.cc-go')!.addEventListener('click', () => { sfx('clic'); onStart(s); });
  };
  draw();
}

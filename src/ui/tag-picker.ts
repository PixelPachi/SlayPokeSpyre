// Gribouille Taggué / Bombe Blanche : toutes les bombes de peinture, on en sélectionne une puis on tague.
import { cardDef } from '../data/cards';
import { TAG_COLORS, TRAME_EXCLUDE, WEAVE_FX, tagFxName, tagId } from '../data/tissage';
import { renderCard } from './card';
import { asset } from './util';

/** Couleurs proposées : toutes, sauf les effets réservés au Nœud Destin et celles déjà sur la toile. */
export function tagOptions(have: string[] = []): string[] {
  return Object.keys(TAG_COLORS).filter((fx) => WEAVE_FX[fx] && !TRAME_EXCLUDE.includes(fx) && !have.includes(fx));
}

/** Panneau de choix : grille de bombes + aperçu de la toile taguée + bouton Taguer. */
export function tagPicker(inner: string, upgraded: boolean, options: string[], onPick: (fx: string) => void, title = 'Choisis ta bombe de peinture'): HTMLElement {
  const box = document.createElement('div');
  box.className = 'tag-picker';
  let sel = options[0];
  const preview = () => renderCard(cardDef(tagId(sel, inner), upgraded));
  box.innerHTML = `<div class="card-choice-title">${title}</div>
    <div class="tag-picker-body">
      <div class="tag-cans">${options.map((fx) => `<button class="tag-can ${fx === sel ? 'on' : ''}" data-fx="${fx}" style="--tag:${TAG_COLORS[fx].color}" data-tip="<b>${TAG_COLORS[fx].name}</b> · ${WEAVE_FX[fx].name}"><img src="${asset(`sprites/tags/${fx}.png`)}" alt=""><span>${TAG_COLORS[fx].name}</span></button>`).join('')}</div>
      <div class="tag-preview"><div class="tag-preview-card">${preview()}</div>
        <div class="tag-preview-name"></div>
        <button class="btn tag-go">Taguer !</button></div>
    </div>
    <div class="card-choice-hint">La toile taguée rejoint ton deck pour toute la run.</div>`;
  const name = box.querySelector<HTMLElement>('.tag-preview-name')!;
  const show = () => { name.innerHTML = `<span style="color:${TAG_COLORS[sel].color}">${TAG_COLORS[sel].name}</span> · ${tagFxName(sel)}`; };
  show();
  box.addEventListener('click', (ev) => {
    ev.stopPropagation();
    const t = ev.target as HTMLElement;
    const can = t.closest<HTMLElement>('.tag-can');
    if (can) {
      sel = can.dataset.fx!;
      box.querySelectorAll('.tag-can.on').forEach((x) => x.classList.remove('on'));
      can.classList.add('on');
      box.querySelector('.tag-preview-card')!.innerHTML = preview();
      show();
      return;
    }
    if (t.closest('.tag-go')) onPick(sel);
  });
  return box;
}

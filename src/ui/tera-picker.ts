// Bosquet Tagué : Téracristalliser une carte du deck (3 Éclats Téra, ou l'événement du cristal).
import type { Run } from '../core/run';
import type { Card } from '../core/model';
import type { PokeType } from '../core/types';
import { TYPE_LABELS } from '../core/types';
import { ALL_TYPES } from '../core/combat/constants';
import { CURSES, cardDef, teraId } from '../data/cards';
import { renderCard } from './card';
import { TYPE_COLORS } from './labels';
import { openDeckOverlay } from './run-ui';
import { asset } from './util';

/** Cartes qui peuvent changer de type (pas les malédictions ni les statuts). */
export function teraCards(run: Run): Card[] {
  return run.deck.filter((c) => { const d = cardDef(c.defId, c.upgraded); return d.category !== 'statut' && !CURSES.includes(c.defId) && !d.keywords?.includes('injouable'); });
}

/** Choix d'une carte, puis de son type Téra (ou un type au hasard si `random`). `done` reçoit le texte du résultat, ou rien si on annule. */
export function openTeraPicker(host: HTMLElement, run: Run, o: { title: string; random?: boolean }, done: (result?: string) => void): void {
  const cards = teraCards(run);
  if (!cards.length) return done('Aucune carte ne peut être Téracristallisée.');
  openDeckOverlay(host, {
    title: o.title, cards, cancelLabel: 'Annuler',
    onPick: (uid) => {
      const card = run.deck.find((c) => c.uid === uid)!;
      const before = cardDef(card.defId, card.upgraded);
      const apply = (t: PokeType) => {
        card.defId = teraId(t, card.defId);
        done(`${before.name} se Téracristallise : elle devient de type ${TYPE_LABELS[t]} pour toute la run !`);
      };
      if (o.random) return apply(run.rng.pick(ALL_TYPES.filter((t) => t !== before.pokeType)));
      const layer = document.createElement('div');
      layer.className = 'weave-layer tera-layer';
      layer.innerHTML = `<div class="weave-box"><h2>Quel type Téra pour ${before.name} ?</h2>
        <div class="tera-row"><div class="tera-preview">${renderCard(before)}</div>
        <div class="tera-types">${ALL_TYPES.filter((t) => t !== before.pokeType).map((t) => `<button class="tera-type" data-t="${t}" style="--type:${TYPE_COLORS[t]}"><img src="${asset(`ui/tera/${t}.png`)}" alt="">${TYPE_LABELS[t]}</button>`).join('')}</div></div>
        <button class="btn tera-cancel">Annuler</button></div>`;
      (host.querySelector('.map-screen, .node-screen') ?? host).appendChild(layer);
      layer.querySelectorAll<HTMLElement>('.tera-type').forEach((b) => {
        b.addEventListener('mouseenter', () => { layer.querySelector('.tera-preview')!.innerHTML = renderCard(cardDef(teraId(b.dataset.t!, card.defId), card.upgraded)); });
        b.addEventListener('click', () => { layer.remove(); apply(b.dataset.t as PokeType); });
      });
      layer.querySelector('.tera-cancel')!.addEventListener('click', () => { layer.remove(); done(); });
    },
    onCancel: () => done(),
  }, run);
}

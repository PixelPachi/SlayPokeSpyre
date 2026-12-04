// Munja, acte 2 : premier événement mystère, la Photo de Ningale (abandonner ou chérir ses souvenirs).
import type { Run } from '../core/run';
import type { GameEvent } from './events';

export function photoEvent(): GameEvent {
  return {
    id: 'photo-ningale',
    title: 'Le souvenir de Ningale',
    image: 'illustrations/evenements/photo-ningale.webp',
    text: 'Au détour d’un couloir de la tour, la vieille photo glisse de ta coquille. Ningale y sourit, insouciant, bien avant la mue qui t’a laissé vide. Ce souvenir te retient… ou te porte encore ?',
    choices: [
      {
        label: 'Déchirer la photo', detail: 'Abandonne tes souvenirs : la Photo de Ningale devient la Photo Déchirée (1 PA de plus par tour, tes attaques infligent 3 dégâts de plus)',
        apply: (r: Run) => {
          r.relics = r.relics.map((x) => (x === 'photo-ningale' ? 'photo-dechiree' : x));
          return 'Tu déchires la photo d’un geste sec. Il ne reste rien de Ningale… et rien ne te retient plus.';
        },
      },
      {
        label: 'Chérir le souvenir', detail: 'La photo est encadrée : 2 Mue de ton deck deviennent Innées, et tu gardes la carte en plus quand tu commences le tour sans Mue',
        apply: (r: Run) => {
          r.relics = r.relics.map((x) => (x === 'photo-ningale' ? 'photo-encadree' : x));
          let n = 0;
          for (const c of r.deck) if (c.defId === 'mun-mue' && n < 2) { c.defId = 'mun-mue-innee'; n++; }
          return `Tu glisses la photo dans un petit cadre. Le souvenir de Ningale veille sur toi${n ? ` : ${n} Mue de ton deck ${n > 1 ? 'deviennent Innées' : 'devient Innée'}` : ''}.`;
        },
      },
    ],
  };
}

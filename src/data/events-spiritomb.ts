// Spiritomb : rencontre forcée au prochain événement mystère si tu portes la Clé de Voûte.
import type { Run } from '../core/run';
import type { GameEvent } from './events';

export function spiritombEvent(): GameEvent {
  return {
    id: 'spiritomb',
    title: 'Spiritomb, le Pokémon Interdit',
    image: 'illustrations/evenements/spiritomb.webp',
    text: 'Ta Clé de Voûte se met à trembler. Sur un vieil autel de pierre fendu, un tourbillon d’âmes violettes s’élève en ricanant : Spiritomb. Les 108 âmes qu’il retient réclament la pierre qui les a scellées…',
    choices: [
      {
        label: 'Donner la Clé de Voûte', detail: 'Perds la Clé de Voûte (et son PA) · Ajoute la carte full art Déferlement d’Âmes à ton deck', card: 'n-deferlement-ames',
        apply: (r: Run) => {
          r.relics = r.relics.filter((x) => x !== 'cle-de-voute');
          r.addCard('n-deferlement-ames', false, true);
          return 'Spiritomb engloutit la pierre et ses âmes s’apaisent dans un dernier hurlement. Une vague spectrale te traverse : Déferlement d’Âmes rejoint ton deck !';
        },
      },
      {
        label: 'Briser la Clé de Voûte', detail: 'Perds la Clé de Voûte (et son PA) · Deuxième talent Âme Apaisée : chaque carte piochée pendant ton tour inflige 5 dégâts à tous les ennemis',
        apply: (r: Run) => {
          r.relics = r.relics.filter((x) => x !== 'cle-de-voute');
          r.addRelic('ame-apaisee');
          return 'La pierre éclate entre tes mains. Spiritomb est aspiré dans les éclats… mais une âme apaisée reste à tes côtés. Tu gagnes un deuxième talent : Âme Apaisée !';
        },
      },
      {
        label: 'Garder la Clé de Voûte', detail: 'Garde la Clé de Voûte · Ajoute la malédiction Âme Tourmentée (impossible à retirer)', card: 'ame-tourmentee',
        apply: (r: Run) => {
          r.addCard('ame-tourmentee', false, true);
          return 'Tu refermes la main sur la pierre. Spiritomb ricane : une âme tourmentée s’accroche à toi et ne te lâchera plus…';
        },
      },
    ],
  };
}

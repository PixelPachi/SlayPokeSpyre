// Événements qui donnent des cartes signature d'ennemis : le fantôme du gardien, le colporteur Kecleon et le mur des Zarbi.
import type { Run } from '../core/run';
import { cardDef } from './cards';
import { ENEMY_DEFS } from './enemies';
import { rollSigs, sigOf } from './signatures';
import type { EventChoice, GameEvent } from './events';

const poke = (dex: number) => `sprites/pokemon/front/${dex}.png`;
const hurt = (r: Run, n: number) => { r.hp = Math.max(1, r.hp - n); return n; };

/** Le dernier gardien vaincu dans cette run (celui de l'acte précédent). */
const lastBoss = (r: Run): string | undefined => [...r.bossIds].reverse().find((id) => ENEMY_DEFS[id] && sigOf(id));

/** Mur des Zarbi : chaque lettre lue coûte un peu plus de PV ; le mot complet ouvre le mur. */
const ZARBI_WORD = ['C', 'L', 'E', 'F'];
const ZARBI_COST = [2, 3, 4, 5];
function zarbiStep(i: number): EventChoice[] {
  const leave: EventChoice = { label: 'Partir', detail: 'Les PV perdus ne reviennent pas', apply: () => (i ? `Tu t’éloignes. Les Zarbi « ${ZARBI_WORD.slice(0, i).join('')} » s’éteignent un à un.` : 'Tu t’éloignes du mur sans le toucher.') };
  return [
    {
      label: i === 0 ? 'Toucher le mur' : 'Continuer à lire', detail: `−${ZARBI_COST[i]} PV : une lettre de plus`,
      apply: (r) => {
        hurt(r, ZARBI_COST[i]);
        const read = ZARBI_WORD.slice(0, i + 1).join(' ');
        if (i + 1 < ZARBI_WORD.length) return { step: { text: `Un Zarbi ${ZARBI_WORD[i]} s’illumine et aspire ton énergie (−${ZARBI_COST[i]} PV). Sur le mur, on lit déjà : ${read}… Les glyphes suivants frémissent.`, choices: zarbiStep(i + 1) } };
        return { offer: rollSigs(r, 'dominant', 3), text: `Le dernier Zarbi rejoint les autres (−${ZARBI_COST[i]} PV) : ${ZARBI_WORD.join('')} ! Le mur se fend et révèle trois techniques gravées par d’anciens Pokémon dominants. Choisis-en une.` };
      },
    },
    leave,
  ];
}

export const SIGNATURE_EVENTS: GameEvent[] = [
  {
    // Actes 2 et 3 : l'écho du gardien vaincu à l'acte précédent revient te défier
    id: 'fantome-gardien', acts: [2, 3], title: 'Le fantôme du gardien', image: poke(94),
    when: (r) => !!lastBoss(r), choices: [],
    text: 'Une brume glacée envahit le chemin. Une silhouette translucide se dresse devant toi.',
    build: (r) => {
      const boss = lastBoss(r)!;
      const name = ENEMY_DEFS[boss].name;
      const sig = sigOf(boss)!;
      return {
        text: `Une brume glacée envahit le chemin. Une silhouette translucide se dresse devant toi : ${name}, le gardien que tu as vaincu… Son regard vide te fixe. « Encore un combat. Le dernier. »`,
        choices: [
          { label: 'Affronter l’écho', detail: `Duel contre l’écho spectral de ${name} : sa carte signature améliorée`, card: sig, apply: () => ({ fight: boss, text: `L’écho de ${name} se jette sur toi dans un hurlement glacé !`, echo: { bossAct: Math.max(1, r.act - 1) }, reward: { card: sig, upgraded: true } }) },
          { label: 'Lui rendre hommage', detail: 'Récupère 15 % de tes PV', apply: (run) => `Tu t’inclines devant ${name}. Le fantôme s’apaise et se dissipe dans la brume. +${run.heal(Math.round(run.maxHp * 0.15))} PV.` },
          { label: 'Fuir', detail: 'Rien ne se passe', apply: () => 'Tu fais demi-tour en courant. Derrière toi, la brume se referme.' },
        ],
      };
    },
  },
  {
    // Partout : un Kecleon vend des techniques volées aux puissants
    id: 'colporteur-kecleon', title: 'Le colporteur Kecleon', image: poke(352),
    text: 'Un Kecleon surgit d’un coup, un grand sac sur le dos.', choices: [],
    build: (r) => {
      const offer = [...rollSigs(r, 'dominant', 2).map((id) => ({ id, price: 150 })), ...rollSigs(r, 'gardien', 1).map((id) => ({ id, price: 250 }))];
      return {
        text: 'Un Kecleon surgit en devenant visible d’un coup, un grand sac sur le dos. « Psst… Des techniques de Pokémon dominants, des secrets de gardiens… Tout est authentique. Enfin, presque. Un seul article par client ! »',
        choices: [
          ...offer.map(({ id, price }): EventChoice => ({
            label: `Acheter ${cardDef(id).name}`, detail: `−${price} ₽ : carte signature ${price > 150 ? 'de gardien' : 'de dominant'} (${cardDef(id).copiedFrom})`, card: id,
            available: (run) => run.money >= price,
            apply: (run) => { run.money -= price; run.addCard(id); return `Kecleon empoche tes ${price} ₽ et te glisse ${cardDef(id).name} dans la main avant de redevenir invisible. « Ravi d’avoir fait affaire ! »`; },
          })),
          { label: 'Partir', detail: 'Rien ne se passe', apply: () => 'Kecleon hausse les épaules et disparaît en changeant de couleur.' },
        ],
      };
    },
  },
  {
    // Ruines Alpha : un mur de Zarbi qui s'ouvre lettre par lettre
    id: 'zarbi-mur', zone: 'ruines-alpha', title: 'Le mur des Zarbi', image: poke(201),
    text: 'Sur un mur couvert de glyphes, des Zarbi s’agitent et s’alignent. Chaque fois que tu t’approches, l’un d’eux brille… mais ton énergie s’échappe vers le mur.',
    choices: zarbiStep(0),
  },
];

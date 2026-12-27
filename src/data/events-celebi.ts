// Rencontre obligatoire au début de l'acte 2 : Célébi traverse le temps pour t'aider à calmer Dialga.
import { eeveeEvo } from './evoli';
import type { Run } from '../core/run';
import type { CharacterId } from '../core/model';
import { cardDef } from './cards';
import type { GameEvent } from './events';

/** Carte full art « signature » donnée par la bénédiction de Célébi (les autres Pokémon viendront plus tard). */
export const SIGNATURE_CARDS: Partial<Record<CharacterId, string>> = { munja: 'mun-eclosion-fantome', zorua: 'zor-maitre-illusion', evoli: 'evo-atout-evolutif', kangourex: 'kan-assaut-du-petit', caninos: 'can-detonation-arcanine', riolu: 'coeur-d-aura', mew: 'mew-don-ancestral', quelorior: 'quel-inspiration', duo: 'duo-frotte-frimousse', vipelierre: 'vip-tempete-majestueuse', mime: 'mime-grand-numero', zeraora: 'zer-plasma-primordial', brindibou: 'brin-fleche-lunaire', cremy: 'crem-festin-royal', porygon: 'pory-couvee-corrompue' };

/** Carte signature full art propre à un skin (remplace celle du personnage quand on joue ce skin). */
export const SKIN_SIGNATURE_CARDS: Record<string, string> = { bhisui: 'bhi-triple-fleche', tisserand: 'vip-apocalypsis-luminis', magma: 'rio-fournaise-cramoisie', feerique: 'rio-etreinte-feerique', alchimiste: 'vip-grand-elixir', oceanique: 'kan-maree-du-gardien', lanterne: 'can-procession-des-ames', hisui: 'can-roc-ancestral', galar: 'mime-grand-gala-de-glace', dragon: 'kan-embrasement-familial', onirique: 'mew-songe-infini', nectar: 'duo-nectar-venimeux', flambeur: 'quel-banco', ningale: 'nin-double-eclosion', noel: 'noe-nuit-de-noel', tag: 'quel-fresque-murale', zhisui: 'zor-masque-de-rancune', glitch: 'mew-erreur-fatale', eclipse: 'ecl-grande-eclipse' };

export function celebiEvent(run: Run): GameEvent {
  const sig = run.duoFused ? 'duo-surtension' : (run.skin && SKIN_SIGNATURE_CARDS[run.skin]) || SIGNATURE_CARDS[run.character];
  const evo = run.character === 'evoli' && !run.eeveeTalent ? eeveeEvo(run.eeveeEvo) : undefined;
  return {
    id: 'celebi',
    title: 'Célébi, la voix de la forêt',
    image: 'illustrations/evenements/celebi.webp',
    text: 'Une lueur verte traverse la brume. Célébi apparaît, venu d’un autre temps : « Dialga souffre, et le temps se brise avec lui… Je ne peux pas le calmer seul. Laisse-moi t’aider à grimper jusqu’à lui. »',
    choices: [
      {
        label: 'Recevoir sa bénédiction', detail: sig ? `Ajoute ta carte signature full art à ton deck : ${cardDef(sig).name}` : 'Ajoute ta carte signature full art (pas encore disponible pour ce Pokémon)',
        available: () => !!sig, card: sig,
        apply: (r) => { r.addCard(sig!, false, true); return `Célébi pose son front contre le tien. Une force nouvelle t’envahit : ${cardDef(sig!).name} rejoint ton deck !`; },
      },
      evo ? {
        label: 'Accepter sa nouvelle forme', detail: `Ton talent Adaptabilité devient ${evo.talent.name} : ${evo.talent.text}`,
        apply: (r) => { r.eeveeTalent = true; return `Célébi sourit : « Tu es ${evo.name}, maintenant. » Une chaleur nouvelle t’envahit : ${evo.talent.name} s’éveille !`; },
      } : run.character === 'evoli' && run.eeveeStayed && !run.eeveePlus ? {
        label: 'Éveiller Adaptabilité+', detail: 'Ton talent devient Adaptabilité+ : même effet qu’Adaptabilité, et +3 Protection chaque fois que tu pioches une carte pendant ton tour',
        apply: (r) => { r.eeveePlus = true; return 'Célébi effleure ta fourrure : « Tu as choisi de rester toi-même… alors deviens-le pleinement. » Adaptabilité+ s’éveille !'; },
      } : {
        label: 'Renforcer ta vitalité', detail: '+10 PV max',
        apply: (r) => { r.maxHp += 10; r.hp += 10; return 'Une pluie de lumière verte t’enveloppe : +10 PV max !'; },
      },
      {
        label: 'Alléger ton fardeau', detail: 'Retire 3 cartes de ton deck',
        available: (r) => r.canThin(3),
        apply: () => ({ pick: 'retirer', count: 3, text: 'Célébi remonte le temps de tes souvenirs. Quelles capacités veux-tu oublier ?' }),
      },
    ],
  };
}

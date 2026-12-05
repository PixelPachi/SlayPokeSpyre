// Rencontre obligatoire au début de l'acte 3 : les trois Pokémon des lacs. Un seul des trois s'adresse à toi.
import type { Run } from '../core/run';
import { cardDef } from './cards';
import type { GameEvent } from './events';

export type LacGuide = 'crehelf' | 'crefollet' | 'crefadet';
export const LAC_GUIDES: Record<LacGuide, { name: string; dex: number; card: string; gift: string; say: string }> = {
  crehelf: { name: 'Créhelf', dex: 480, card: 'lac-savoir', gift: 'son Savoir',
    say: 'Créhelf garde les yeux clos, mais sa voix résonne dans ta tête : « Le savoir éclaire le chemin vers Dialga. Je peux te le transmettre… »' },
  crefollet: { name: 'Créfollet', dex: 481, card: 'lac-emotion', gift: 'son Émotion',
    say: 'Créfollet virevolte autour de toi en riant : « Tu as le cœur lourd ! La joie et la tristesse sont une force, laisse-moi te le montrer ! »' },
  crefadet: { name: 'Créfadet', dex: 482, card: 'lac-volonte', gift: 'sa Volonté',
    say: 'Créfadet te fixe d’un regard brûlant : « Pour affronter Dialga, il faut une volonté inébranlable. Montre-moi la tienne ! »' },
};

/** Le gardien qui te parle : au hasard, mais jamais le même que lors de la run précédente. */
function pickGuide(): LacGuide {
  const all: LacGuide[] = ['crehelf', 'crefollet', 'crefadet'];
  let last = '';
  try { last = localStorage.getItem('sps-dernier-lac') ?? ''; } catch { /* pas de stockage */ }
  const pool = all.filter((g) => g !== last);
  const g = pool[Math.floor(Math.random() * pool.length)];
  try { localStorage.setItem('sps-dernier-lac', g); } catch { /* pas de stockage */ }
  return g;
}

export function lacsEvent(run: Run): GameEvent {
  const id = (run.lacGuide ??= pickGuide()) as LacGuide;
  const g = LAC_GUIDES[id];
  const third = id === 'crehelf'
    ? { label: 'Méditer sur ton savoir', detail: 'Améliore 2 cartes de ton deck', apply: () => ({ pick: 'ameliorer' as const, count: 2, text: 'Créhelf partage ses souvenirs millénaires. Quelles capacités veux-tu perfectionner ?' }) }
    : id === 'crefollet'
    ? { label: 'Se laisser porter par ses émotions', detail: 'Transforme une carte de ton deck en une carte au hasard, améliorée', apply: () => ({ pick: 'transformer' as const, upgraded: true, text: 'Créfollet effleure tes souvenirs : quelle capacité veux-tu voir renaître, plus forte ?' }) }
    : { label: 'Endurcir ta volonté', detail: '+8 PV max', apply: (r: Run) => { r.maxHp += 8; r.hp += 8; return 'Créfadet frappe ton front du sien : une énergie farouche t’envahit. +8 PV max !'; } };
  return {
    id: 'lacs',
    title: `Les gardiens des lacs — ${g.name}`,
    image: 'illustrations/evenements/lacs.webp',
    text: `Au pied du dernier étage, trois lueurs flottent au-dessus d’un lac immobile : Créhelf, Créfollet et Créfadet. ${g.say}`,
    choices: [
      {
        label: `Recevoir ${g.gift}`, detail: `Ajoute une carte signature à ton deck : ${cardDef(g.card).name}`, card: g.card,
        apply: (r) => { r.addCard(g.card, false, true); return `${g.name} pose sa gemme contre ton front. ${cardDef(g.card).name} rejoint ton deck !`; },
      },
      {
        label: 'Accepter les Chaînes Rouges', detail: 'Objet tenu : Dialga Primal ne peut pas agir pendant ses 2 premiers tours',
        available: (r) => !r.relics.includes('chaines-rouges'),
        apply: (r) => { r.addRelic('chaines-rouges'); return 'Les trois Pokémon unissent leurs pouvoirs : une chaîne écarlate se forme entre leurs gemmes. « Elle retiendra Dialga, un court instant… »'; },
      },
      third,
    ],
  };
}

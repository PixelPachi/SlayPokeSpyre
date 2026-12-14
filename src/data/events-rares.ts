// Événements rares (8 % des cases « ? ») : une grosse récompense, mais elle se paie
// d'une malédiction, de PV ou de PV max. On peut toujours refuser.
import type { Run } from '../core/run';
import { cardDef } from './cards';
import { allRelics, relicDef } from './relics';
import type { GameEvent } from './events';
import { ENEMY_DEFS } from './enemies';
import { ZONES } from './zones';
import { ELITE_SIGNATURES } from './elite-signatures';
import { copyId } from './copies';
import './boss-gimmicks';

const poke = (dex: number) => `sprites/pokemon/front/${dex}.png`;
const hurt = (r: Run, n: number) => { r.hp = Math.max(1, r.hp - n); return n; };
const pct = (r: Run, p: number) => Math.max(1, Math.round(r.maxHp * p));
const gainMax = (r: Run, n: number) => { r.maxHp += n; r.hp += n; };
const loseMax = (r: Run, n: number) => { r.maxHp = Math.max(1, r.maxHp - n); r.hp = Math.min(r.hp, r.maxHp); };
const curse = (r: Run, id: string): string => { r.addCard(id); return cardDef(id).name; };
/** Un objet tenu rare (sinon le meilleur disponible). */
const rareRelic = (r: Run): string => {
  const pool = r.relicPool().filter((id) => !r.relics.includes(id));
  const rares = pool.filter((id) => allRelics().find((x) => x.id === id)?.rarity === 'rare');
  const id = rares.length ? r.rng.pick(rares) : pool.length ? r.rng.pick(pool) : undefined;
  if (!id) { r.money += 150; return '150 ₽ (tu as déjà tout)'; }
  r.addRelic(id);
  return relicDef(id).name;
};
const rareCard = (r: Run, upgraded = false): string => {
  const id = r.cardChoices('boss', 1)[0];
  r.addCard(id, upgraded);
  return `${cardDef(id).name}${upgraded ? '+' : ''}`;
};

/** Une capacité exclusive (carte signature) d'un gardien ou d'un dominant, à ajouter au deck. */
const sigCard = (r: Run, from: 'gardien' | 'dominant', upgraded = false): string => {
  const ids = from === 'gardien' ? [...new Set(ZONES.flatMap((z) => [z.boss, ...(z.altBosses ?? [])]).flatMap((b) => b.split('+')))] : Object.keys(ELITE_SIGNATURES);
  const pool = ids.flatMap((id) => (ENEMY_DEFS[id]?.moves ?? []).filter((m) => m.signature).map((m) => copyId(id, m.id)));
  const id = r.rng.pick(pool);
  r.addCard(id, upgraded);
  return `${cardDef(id).name}${upgraded ? '+' : ''}`;
};

export const RARE_EVENTS: GameEvent[] = [
  {
    id: 'rare-pacte-magireve', rare: true, title: 'Le pacte de Magirêve', image: poke(429),
    text: 'Une Magirêve flotte au-dessus d’un cercle de bougies violettes. « Un trésor contre une ombre… L’ombre te suivra, mais le trésor est réel. » Ses yeux brillent d’un éclat avide.',
    choices: [
      { label: 'Accepter le pacte', detail: 'Un objet tenu rare, mais Ombre Traquante rejoint ton deck', card: 'ombre-traquante', apply: (r) => `Le trésor tombe dans tes mains : ${rareRelic(r)}. Derrière toi, une silhouette s’étire : ${curse(r, 'ombre-traquante')}.` },
      { label: 'Payer de ta vie', detail: `−30 % de tes PV : une carte signature de gardien`, apply: (r) => { const n = hurt(r, pct(r, 0.3)); return `Magirêve aspire ton énergie (−${n} PV)… et te murmure la technique interdite d’un gardien : ${sigCard(r, 'gardien')}.`; } },
      { label: 'Souffler les bougies', detail: 'Rien ne se passe', apply: () => 'Magirêve ricane et se dissout dans l’obscurité.' },
    ],
  },
  {
    id: 'rare-source-suicune', rare: true, title: 'La source de Suicune', image: poke(245),
    text: 'Une eau d’une pureté parfaite jaillit entre les rochers. Suicune la garde, immobile. Boire à cette source guérit tout… mais on raconte qu’elle lave aussi la mémoire.',
    choices: [
      { label: 'Boire à la source', detail: 'Récupère tous tes PV et +8 PV max, mais Amnésie rejoint ton deck', card: 'amnesie', apply: (r) => { gainMax(r, 8); r.hp = r.maxHp; return `Une fraîcheur intense t’envahit : PV au maximum, +8 PV max. Mais certains souvenirs s’effacent… ${curse(r, 'amnesie')}.`; } },
      { label: 'Remplir une gourde', detail: 'Récupère 25 % de tes PV', apply: (r) => `L’eau apaise tes blessures : +${r.heal(pct(r, 0.25))} PV.` },
      { label: 'Saluer Suicune', detail: 'Rien ne se passe', apply: () => 'Suicune incline la tête, puis disparaît dans un tourbillon de brume.' },
    ],
  },
  {
    id: 'rare-preteur-miaouss', rare: true, title: 'Le prêteur Miaouss', image: poke(52),
    text: 'Un Miaouss en costume fait sauter une pièce d’or. « Besoin de liquidités, l’ami ? Je prête à tout le monde… à un petit taux. Très petit. Presque rien. »',
    choices: [
      { label: 'Emprunter 250 ₽', detail: '+250 ₽, mais Dette rejoint ton deck (−15 ₽ à chaque pioche)', card: 'dette', apply: (r) => { r.money += 250; return `Miaouss compte les billets avec un sourire en coin. +250 ₽… et ${curse(r, 'dette')} rejoint ton deck.`; } },
      { label: 'Vendre ton sang-froid', detail: '−12 PV, +100 ₽', apply: (r) => { const n = hurt(r, 12); r.money += 100; return `Miaouss te fait signer un drôle de contrat (−${n} PV). +100 ₽.`; } },
      { label: 'Refuser', detail: 'Rien ne se passe', apply: () => '« Dommage, l’offre ne se représentera pas ! »' },
    ],
  },
  {
    id: 'rare-lame-exagide', rare: true, title: 'La lame d’Exagide', image: poke(681),
    text: 'Une épée plantée dans la roche vibre à ton approche. Exagide ! Il se laisse empoigner… mais une lourde chaîne spectrale s’enroule déjà autour de sa garde.',
    choices: [
      { label: 'Empoigner la lame', detail: 'Améliore 3 cartes au hasard, mais Chaîne Maudite rejoint ton deck', card: 'chaine-maudite', apply: (r) => {
        const pool = r.deck.filter((c) => !c.upgraded); const names: string[] = [];
        for (let i = 0; i < 3 && pool.length; i++) { const c = pool.splice(r.rng.int(0, pool.length - 1), 1)[0]; r.upgradeCard(c.uid); names.push(cardDef(c.defId).name); }
        return `La lame aiguise tes techniques : ${names.join(', ') || 'aucune'}. La chaîne, elle, ne te lâche plus : ${curse(r, 'chaine-maudite')}.`;
      } },
      { label: 'Lui offrir ta force', detail: '−8 PV max : choisis 2 cartes à améliorer', apply: (r) => { loseMax(r, 8); return { pick: 'ameliorer', count: 2, text: 'Exagide absorbe ta vigueur (−8 PV max). Choisis les techniques à forger.' }; } },
      { label: 'Repartir', detail: 'Rien ne se passe', apply: () => 'Exagide se referme dans son bouclier, déçu.' },
    ],
  },
  {
    id: 'rare-brasier-lugulabre', rare: true, title: 'Le brasier de Lugulabre', image: poke(609),
    text: 'Un Lugulabre danse au-dessus d’un feu aux flammes bleues. « Tends la main, voyageur. Ce feu forge les plus grandes techniques… et ne s’éteint jamais vraiment. »',
    choices: [
      { label: 'Tendre la main', detail: 'Une carte de gardien au hasard, mais Braise Maudite rejoint ton deck', card: 'braise-maudite', apply: (r) => `Les flammes gravent une technique dans ta mémoire : ${rareCard(r)}. Ta main garde une braise qui ne refroidit pas : ${curse(r, 'braise-maudite')}.` },
      { label: 'Nourrir le feu de tes PV max', detail: '−10 PV max : un objet tenu rare', apply: (r) => { loseMax(r, 10); return `Lugulabre aspire une part de toi (−10 PV max) et recrache ${rareRelic(r)} !`; } },
      { label: 'Éteindre le feu', detail: '−5 PV', apply: (r) => `Tu étouffes les flammes à grand-peine (−${hurt(r, 5)} PV). Lugulabre s’en va, vexé.` },
    ],
  },
  {
    id: 'rare-anneau-hoopa', rare: true, title: 'L’anneau de Hoopa', image: poke(720),
    text: 'Un anneau doré flotte devant toi et Hoopa en surgit en riant. « Tu veux voir un tour ? Je change tes cartes en d’autres, encore mieux ! Ou alors… je te vole un truc, hihi ! »',
    choices: [
      { label: 'Passer dans l’anneau', detail: 'Transforme 2 cartes en cartes améliorées, mais Venin Ancien rejoint ton deck', card: 'venin-ancien', apply: (r) => { const c = curse(r, 'venin-ancien'); return { pick: 'transformer', count: 2, upgraded: true, text: `L’anneau te traverse… et quelque chose de toxique te colle à la peau : ${c}. Choisis les cartes à transformer.` }; } },
      { label: 'Demander un trésor', detail: '−10 PV max : une carte signature d’ennemi améliorée', apply: (r) => { loseMax(r, 10); return `Hoopa te fait passer à travers trois anneaux d’affilée (−10 PV max)… et revient avec la technique d’un Pokémon dominant : ${sigCard(r, 'dominant', true)} !`; } },
      { label: 'Ignorer Hoopa', detail: 'Rien ne se passe', apply: () => 'Hoopa boude et disparaît dans son anneau.' },
    ],
  },
  {
    id: 'rare-sablier-celebi', rare: true, title: 'Le sablier de Célébi', image: poke(251),
    text: 'Au milieu du chemin, un sablier géant fendu laisse couler un sable doré. Chaque grain semble contenir un instant. On pourrait en boire une poignée… et revivre un combat déjà gagné.',
    choices: [
      { label: 'Boire le sable doré', detail: 'Choisis 1 carte de dominant parmi 3, mais Mauvais Œil et Amnésie rejoignent ton deck', card: 'mauvais-oeil', apply: (r) => { const id = r.cardChoices('elite', 1)[0]; r.addCard(id, true); return `Un souvenir de victoire t’envahit : ${cardDef(id).name}+. Le temps se venge : ${curse(r, 'mauvais-oeil')} et ${curse(r, 'amnesie')}.`; } },
      { label: 'Remettre le sable', detail: '+5 PV max', apply: (r) => { gainMax(r, 5); return 'Le sablier se répare lentement. Tu te sens plus solide : +5 PV max.'; } },
    ],
  },
];

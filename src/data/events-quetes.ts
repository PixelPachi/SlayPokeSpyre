// Quêtes en deux temps (événements rares) : un Pokémon rencontré à un acte revient à l'acte suivant,
// avec une carte full art à la clé (comme Spiritomb et sa Clé de Voûte).
// Et aussi : la poupée maudite de Branette, et la Team Rocket dans sa montgolfière.
import type { Run } from '../core/run';
import type { EventChoice, GameEvent } from './events';

const poke = (dex: number) => `sprites/pokemon/front/${dex}.png`;
const hurt = (r: Run, n: number) => { r.hp = Math.max(1, r.hp - n); return n; };

/** Les quêtes : objet de quête reçu à la 1re partie, événement de suite forcé à l'acte suivant. */
export const QUESTS = [
  { id: 'shaymin', relic: 'gracidee', next: 'quete-shaymin-2' },
  { id: 'magicarpe', relic: 'ecaille-magicarpe', next: 'quete-leviator-2' },
  { id: 'absol', relic: 'presage-absol', next: 'quete-deoxys-2' },
  { id: 'togepi', relic: 'oeuf-togepi', next: 'quete-togepi-2' },
] as const;

/** Commence une quête : l'objet de quête et l'acte où elle a commencé (la suite vient à l'acte d'après). */
function startQuest(r: Run, q: (typeof QUESTS)[number]['id']): void {
  const def = QUESTS.find((x) => x.id === q)!;
  r.addRelic(def.relic);
  r.questActs = { ...r.questActs, [q]: r.act };
}
/** Finit une quête : l'objet de quête disparaît. */
function endQuest(r: Run, q: (typeof QUESTS)[number]['id']): void {
  const def = QUESTS.find((x) => x.id === q)!;
  r.relics = r.relics.filter((x) => x !== def.relic);
}

/** La suite d'une quête à jouer maintenant (à la première case « ? » de l'acte suivant), s'il y en a une. */
export function pendingQuest(r: Run): string | undefined {
  for (const q of QUESTS) {
    const at = r.questActs?.[q.id];
    if (at !== undefined && r.act > at && r.relics.includes(q.relic) && !r.seenEvents.includes(q.next)) return q.next;
  }
  return undefined;
}

/** Premières parties des quêtes : des événements rares, une seule fois par run. */
export const QUEST_EVENTS: GameEvent[] = [
  {
    id: 'quete-shaymin-1', rare: true, acts: [1, 2], title: 'Le champ fané', image: poke(492),
    text: 'Au milieu d’un champ de fleurs toutes fanées, un petit Shaymin tremble, roulé en boule. « Sans fleurs, je ne peux plus purifier l’air… Tu veux bien m’aider à les faire refleurir ? »',
    choices: [
      {
        label: 'L’aider à faire refleurir le champ', detail: '−8 PV · Quête : Shaymin te confie une Gracidée et te retrouvera à l’acte suivant',
        apply: (r) => { hurt(r, 8); startQuest(r, 'shaymin'); return 'Tu passes des heures à arroser et à dégager les tiges. Les premières fleurs rouvrent leurs pétales, et Shaymin te tend une fleur rose : une Gracidée. « Garde-la bien. On se reverra là-haut ! »'; },
      },
      { label: 'Continuer ta route', detail: 'Rien ne se passe', apply: () => 'Shaymin se cache sous une feuille sèche. Le champ reste triste et gris.' },
    ],
  },
  {
    id: 'quete-magicarpe-1', rare: true, acts: [1, 2], title: 'Le Magicarpe moqué', image: poke(129),
    text: 'Au bord d’une mare, une bande de Pokémon se moque d’un Magicarpe qui saute hors de l’eau en vain. « Trempette ! Trempette ! » ricanent-ils. Le pauvre Magicarpe te regarde avec de grands yeux ronds.',
    choices: [
      {
        label: 'Prendre sa défense', detail: '−6 PV · Quête : Magicarpe te donne une de ses écailles et ne t’oubliera pas',
        apply: (r) => { hurt(r, 6); startQuest(r, 'magicarpe'); return 'Tu chasses les moqueurs (ils t’envoient quelques coups au passage). Magicarpe frétille de joie et te laisse une écaille dorée. Dans ses yeux, une lueur nouvelle s’allume…'; },
      },
      {
        label: 'Lui offrir à manger', detail: '−40 ₽ · Quête : Magicarpe te donne une de ses écailles et ne t’oubliera pas', available: (r) => r.money >= 40,
        apply: (r) => { r.money -= 40; startQuest(r, 'magicarpe'); return 'Tu achètes un sac de granulés et nourris Magicarpe jusqu’à ce qu’il soit rond comme un ballon. Il te laisse une écaille dorée en remerciement.'; },
      },
      { label: 'Passer ton chemin', detail: 'Rien ne se passe', apply: () => 'Magicarpe retombe dans la mare. Les rires continuent derrière toi.' },
    ],
  },
  {
    id: 'quete-absol-1', rare: true, acts: [1], title: 'Le présage d’Absol', image: poke(359),
    text: 'Un Absol surgit d’un rocher et te barre la route, la corne dressée vers le ciel. Il ne t’attaque pas : il fixe les étoiles, inquiet. Absol n’apparaît que lorsqu’une catastrophe approche…',
    choices: [
      {
        label: 'Écouter son avertissement', detail: 'Quête : le Présage d’Absol. La catastrophe frappera à l’acte 2 : un combat contre un Pokémon légendaire',
        apply: (r) => { startQuest(r, 'absol'); return 'Absol pose sa corne sur ton front. Une vision te traverse : une météorite qui s’écrase au sommet de la tour, et une silhouette orange et bleue qui en sort. Absol disparaît dans la nuit, mais tu sais que vous vous reverrez.'; },
      },
      { label: 'Le chasser', detail: 'Rien ne se passe', apply: () => 'Absol recule sans un bruit et s’évanouit dans l’ombre. Le ciel semble un peu plus sombre…' },
    ],
  },
  {
    id: 'quete-togepi-1', rare: true, acts: [1, 2], when: (r) => !r.coop /* pas en Multijoueur */, title: 'L’œuf abandonné', image: 'sprites/pokemon/front/175.png',
    text: 'Dans un nid de paille, au pied d’un escalier, un œuf blanc couvert de taches rouges et bleues est resté tout seul. Il est encore tiède… et il vient de bouger. Personne ne semble revenir le chercher.',
    choices: [
      {
        label: 'Emporter l’œuf', detail: 'Quête : l’Œuf Mystère. Garde-le au chaud : il éclora à l’acte suivant',
        apply: (r) => { startQuest(r, 'togepi'); return 'Tu enveloppes l’œuf dans ton écharpe et le glisses contre toi. De temps en temps, tu sens un petit « toc toc » contre la coquille.'; },
      },
      {
        label: 'Le couver un moment avant de repartir', detail: '+5 PV · Rien d’autre',
        apply: (r) => { r.hp = Math.min(r.maxHp, r.hp + 5); return 'Tu t’assois près du nid et la chaleur de l’œuf te réconforte (+5 PV). Quand tu repars, une Leveinard vient prendre ta place.'; },
      },
    ],
  },
];

/** Suites des quêtes : forcées à la première case « ? » de l'acte suivant. */
export const QUEST_FOLLOWUPS: GameEvent[] = [
  {
    id: 'quete-shaymin-2', rare: true, title: 'La Gracidée en fleur', image: 'sprites/pokemon/front/10006.png',
    text: 'Ta Gracidée s’ouvre d’un coup et répand un parfum sucré. Dans un tourbillon de pétales, Shaymin apparaît… mais il a changé : des ailes, une collerette rouge. C’est sa Forme Céleste ! « Grâce à toi, le champ a refleuri. Laisse-moi te remercier ! »',
    choices: [
      {
        label: 'Lui rendre la Gracidée', detail: 'Perds la Gracidée · Ajoute la carte full art Fulmigraine à ton deck', card: 'n-fulmigraine',
        apply: (r) => { endQuest(r, 'shaymin'); r.addCard('n-fulmigraine', false, true); return 'Shaymin serre la fleur contre lui et s’illumine. Une explosion de graines dorées te traverse : Fulmigraine rejoint ton deck !'; },
      },
      {
        label: 'Garder la Gracidée', detail: 'La Gracidée devient Gracidée en Fleur : récupère 4 PV à la fin de chaque combat',
        apply: (r) => { endQuest(r, 'shaymin'); r.addRelic('gracidee-fleur'); return 'Shaymin sourit. « Alors garde-la : elle prendra soin de toi. » La Gracidée brille doucement entre tes mains.'; },
      },
    ],
  },
  {
    id: 'quete-leviator-2', rare: true, title: 'Le retour du Magicarpe', image: poke(130),
    text: 'L’eau d’un bassin se met à bouillonner. Un immense Léviator en jaillit en rugissant… et s’arrête net devant toi. Sur son ventre brille une écaille dorée, la même que celle que tu portes. Le Magicarpe moqué est devenu le plus redouté des Pokémon !',
    choices: [
      {
        label: 'Lui montrer son écaille', detail: 'Perds l’Écaille de Magicarpe · Ajoute la carte full art Colère du Léviator à ton deck', card: 'n-colere-leviator',
        apply: (r) => { endQuest(r, 'magicarpe'); r.addCard('n-colere-leviator', false, true); return 'Léviator reprend son écaille et pousse un rugissement qui fait trembler la tour. Sa fureur est désormais la tienne : Colère du Léviator rejoint ton deck !'; },
      },
      {
        label: 'Le laisser retourner à l’eau', detail: 'Perds l’Écaille de Magicarpe · +8 PV max',
        apply: (r) => { endQuest(r, 'magicarpe'); r.maxHp += 8; r.hp += 8; return 'Léviator frotte doucement sa tête contre toi et replonge. Tu te sens plus solide que jamais (+8 PV max).'; },
      },
    ],
  },
  {
    id: 'quete-deoxys-2', rare: true, title: 'La météorite', image: poke(386),
    text: 'Le présage d’Absol se réalise : une météorite s’écrase devant toi dans un fracas assourdissant. Des débris fumants sort Deoxys, le Pokémon venu de l’espace. À ses côtés, Absol, les yeux vides : il est sous son emprise ! Il faut les affronter tous les deux.',
    choices: [
      {
        label: 'Affronter Deoxys et Absol', detail: 'Combat contre Deoxys et Absol. Victoire : la carte full art Psycho Boost',
        apply: () => ({ fight: 'deoxys-quete', enemies: ['deoxys-quete', 'absol-quete'], text: 'Deoxys change de forme dans un éclair rose. Absol se met en garde à ses côtés !', reward: { card: 'n-psycho-boost', title: 'Absol est libéré ! Deoxys te laisse son pouvoir : Psycho Boost rejoint ton deck !' } }),
      },
      {
        label: 'Fuir la catastrophe', detail: '−15 PV · Perds le Présage d’Absol',
        apply: (r) => { endQuest(r, 'absol'); const n = hurt(r, 15); return `Tu fuis à travers les débris (−${n} PV). Derrière toi, Deoxys et Absol disparaissent dans le ciel…`; },
      },
    ],
  },
  {
    id: 'quete-togepi-2', rare: true, title: 'L’œuf éclot !', image: 'sprites/pokemon/front/175.png',
    text: 'Crac ! Crac ! La coquille de l’Œuf Mystère se fend de partout… et une petite tête ronde en sort, avec trois piques sur le crâne. « Togi togi ! » Togepi te regarde avec de grands yeux et lève ses petits bras : pour lui, c’est toi, sa famille.',
    choices: [
      {
        label: 'Accueillir Togepi', detail: 'Perds l’Œuf Mystère · Objet tenu Togepi : il combat à tes côtés (20 PV), lance Métronome à chaque tour et gagne autant de Protection que toi',
        apply: (r) => { endQuest(r, 'togepi'); r.addRelic('togepi'); return 'Togepi grimpe sur ton épaule en gazouillant. Il agite ses petits doigts de droite à gauche… Personne ne sait jamais ce que va donner son Métronome !'; },
      },
    ],
  },
];

/** La poupée maudite : une malédiction qui se joue (et fait mal), et qui devient une carte terrible après 5 utilisations. */
export const CURSE_EVENTS: GameEvent[] = [
  {
    id: 'poupee-branette', title: 'La poupée abandonnée', image: poke(354), chance: 0.6,
    text: 'Sur une marche de la tour, une vieille poupée de chiffon te fixe de ses yeux cousus. Soudain, elle se redresse : c’est un Branette ! « Tu m’emmènes ? Je ne pèse rien… et je sais me venger de ceux qui t’embêtent. Hi hi hi… »',
    choices: [
      {
        label: 'Emmener la poupée', detail: 'Ajoute la malédiction Rancune de Branette : elle se joue mais te fait perdre des PV. Après 5 utilisations, elle devient Revanche Maudite', card: 'mal-rancune',
        apply: (r) => { r.addCard('mal-rancune'); return 'Branette se glisse dans ton sac en ricanant. Sa rancune est désormais la tienne… Joue-la assez souvent, et elle se transformera.'; },
      },
      { label: 'La laisser sur sa marche', detail: 'Rien ne se passe', apply: () => 'Branette se laisse retomber, inerte. Tu sens ses yeux cousus dans ton dos jusqu’à l’étage suivant.' },
    ],
  },
];

/** Team Rocket : les Pokémon de Jessie et de James (un de chaque pour le combat). */
export const ROCKET_JESSIE = ['rocket-arbok', 'rocket-seviper', 'rocket-qulbutoke'];
export const ROCKET_JAMES = ['rocket-smogogo', 'rocket-empiflor', 'rocket-vortente'];

/** La montgolfière Miaouss se pose : petit dialogue, puis un duel contre deux Pokémon de Jessie et James. */
export function rocketEvent(r: Run): GameEvent {
  const seed = [...r.seed].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const duo = [ROCKET_JESSIE[seed % 3], ROCKET_JAMES[Math.floor(seed / 3) % 3]];
  const fightChoice: EventChoice = {
    label: 'Affronter la Team Rocket', detail: 'Combat contre deux Pokémon de Jessie et James. Victoire : la carte full art Double Ennuis',
    apply: () => ({ fight: duo[0], enemies: duo, text: '« Go ! » Jessie et James lancent leurs Pokémon pendant que Miaouss fait des grimaces depuis la nacelle !', reward: { card: 'n-double-ennuis', title: '« La Team Rocket s’envole vers d’autres cieux ! » Dans leur fuite, ils lâchent une carte : Double Ennuis rejoint ton deck !' } }),
  };
  return {
    id: 'team-rocket', title: 'La Team Rocket !', image: poke(52),
    text: 'Une montgolfière en forme de Miaouss descend lentement devant toi. « Nous sommes de retour ! » lance Jessie en prenant la pose. « Et cette fois, rien ne nous arrêtera ! » ajoute James, une rose à la main. Miaouss se penche par-dessus la nacelle : « Tes cartes nous intéressent, le Pokémon. Donne-les gentiment… ou on te les prend ! »',
    choices: [
      fightChoice,
      {
        label: 'Leur donner 60 ₽ pour qu’ils s’en aillent', detail: '−60 ₽', available: (x) => x.money >= 60,
        apply: (x) => { x.money -= 60; return '« Ah, enfin quelqu’un de raisonnable ! » Miaouss compte les pièces en ronronnant, et la montgolfière remonte dans le ciel.'; },
      },
    ],
  };
}

/** Où plane la montgolfière : un seul nœud, sur un seul des 3 premiers actes de la run (tiré à partir de la graine). */
export function rocketSpot(r: Run): string | null {
  if (r.rocketDone || !['ascension', 'perso', 'jour'].includes(r.mode) || r.act > 3) return null;
  const h = (s: string) => [...s].reduce((x, ch) => (x * 33 + ch.charCodeAt(0)) >>> 0, 5381);
  if ((h(`${r.seed}-rocket`) % 3) + 1 !== r.act) return null;
  const nodes = r.map.flat().filter((n) => n.row >= 2 && n.row <= r.map.length - 3 && (n.type === 'combat' || n.type === 'evenement'));
  if (!nodes.length) return null;
  const n = nodes[h(`${r.seed}-rocket-${r.act}`) % nodes.length];
  return `${n.row}-${n.col}`;
}

// Événements mystères (nœuds « ? » de la carte).
import type { Run } from '../core/run';
import { POKEMON_EVENTS } from './events-pokemon';
import { CURSE_EVENTS } from './events-quetes';
import { PSY_EVENTS } from './events-psy';
import { ZONE_EVENTS } from './events-zones';
import { SIGNATURE_EVENTS } from './events-signatures';

export interface EventChoice {
  label: string;
  /** Texte gris sous le choix (coût ou gain). */
  detail: string;
  /** Applique le choix ; renvoie le texte du résultat, ou ouvre le choix d'une carte du deck
   *  (retirer, améliorer, dupliquer, transformer ; count = combien de fois ; then = un second choix ensuite). */
  apply: (run: Run) => string | EventPick | EventFight | EventStep | EventOffer;
  available?: (run: Run) => boolean;
  /** Carte proposée par ce choix : affichée en infobulle au survol. */
  card?: string;
}

export type PickKind = 'retirer' | 'ameliorer' | 'dupliquer' | 'transformer' | 'monde' | 'enchanter' | 'glitcher' | 'destinee' | 'fusionner' | 'terastal' | 'taguer2';
export interface EventPick {
  pick: PickKind; text: string; count?: number; then?: PickKind;
  /** Enchanter : un enchantement précis (ex. Pérenne), ou une rareté minimale. */
  enchant?: string; minRarity?: 'rare' | 'epique';
  /** Seulement certaines cartes du deck. */
  filter?: 'enchantee' | 'epuisee' | 'malediction';
  /** Transformer : la nouvelle carte est déjà améliorée. */
  upgraded?: boolean;
}
/** Duel : lance un combat contre ce Pokémon ; victoire = une carte rare au choix et des ₽. */
export interface EventFight {
  fight: string; text: string; /** PV et Attaque de l'adversaire multipliés en plus. */ power?: number; /** La victoire rapporte aussi un objet tenu. */ relic?: boolean;
  /** Écho spectral d'un gardien : 60 % de PV, type Spectre en plus, puissance relative à son acte d'origine. */
  echo?: { bossAct: number };
  /** Récompense précise à la place de la carte au choix (ex. la carte signature du gardien). */
  reward?: { card: string; upgraded?: boolean; /** Titre de l'écran de récompense (sinon celui du Fantôme du gardien). */ title?: string };
  /** Plusieurs adversaires à la fois (Team Rocket, Deoxys et Absol). */
  enemies?: string[];
}
/** Étape suivante d'un événement à plusieurs étapes (Mur des Zarbi) : nouveau texte et nouveaux choix. */
export interface EventStep { step: { text: string; choices: EventChoice[] } }
/** Choisis 1 carte parmi plusieurs (ajoutée au deck), ou repars sans rien. */
export interface EventOffer { offer: string[]; upgraded?: boolean; text: string }

export interface GameEvent {
  id: string;
  /** Événement propre à une zone : il n'apparaît que là. */
  zone?: string;
  title: string;
  /** Image à afficher : sprite PokeAPI, ou carte de tarot (public/tarot) si tarot est vrai. */
  image: string;
  /** Plusieurs Pokémon côte à côte (ex. Grodoudou et Pijako). */
  images?: string[];
  /** Arcane majeur : la carte s'affiche en grand à gauche, les choix à droite. */
  tarot?: boolean;
  /** Sprite de secours quand l'arcane n'a pas encore d'illustration. */
  sprite?: string;
  /** Arcane inversé : la carte est retournée, avec des effets extrêmes. */
  reversed?: { text: string; choices: EventChoice[] };
  text: string;
  choices: EventChoice[];
  /** Événement rare : chance de faire partie du tirage à chaque case « ? » (ex. 0.15). */
  chance?: number;
  /** Événement rare (récompense contre malédiction) : bandeau doré. */
  rare?: boolean;
  /** Actes où l'événement peut apparaître (tous si absent). */
  acts?: number[];
  /** Condition d'apparition supplémentaire. */
  when?: (run: Run) => boolean;
  /** Texte et choix calculés pour la run (Kecleon, Fantôme du gardien). */
  build?: (run: Run) => { text?: string; choices: EventChoice[] };
}

export const EVENTS: GameEvent[] = [
  {
    // Acte 1 seulement : un Roucarnage messager apporte la Carte de Région
    id: 'roucarnage-messager', acts: [1], title: 'Le Roucarnage messager', image: 'sprites/pokemon/front/18.png',
    text: 'Un grand Roucarnage se pose devant toi dans un tourbillon de plumes. Une sacoche de facteur pend à son cou, et un parchemin roulé en dépasse : une carte de toute la région, annotée de failles temporelles.',
    choices: [
      { label: 'Prendre la Carte de Région', detail: 'Objet tenu : après le gardien des actes 1 et 2, choisis ta prochaine zone parmi 3', available: (r) => !r.relics.includes('carte-region'), apply: (r) => { r.addRelic('carte-region'); return 'Roucarnage te tend la carte d’un coup de bec et reprend son envol. Tu sauras où mènent les failles !'; } },
      { label: 'Voler sur son dos', detail: 'Récupère 25 % de tes PV', apply: (r) => `Roucarnage t’emmène survoler la forêt. L’air frais te requinque : +${r.heal(Math.round(r.maxHp * 0.25))} PV.` },
      { label: 'Le laisser repartir', detail: 'Rien ne se passe', apply: () => 'Roucarnage s’envole vers l’horizon, sa sacoche ballottant au vent.' },
    ],
  },
  {
    id: 'baies',
    title: 'Le buisson de Baies Oran',
    image: 'illustrations/evenements/evt-baies.webp',
    text: 'Au détour d’un sentier, un buisson ploie sous les Baies Oran. Elles brillent étrangement, comme si le temps s’était arrêté autour d’elles.',
    choices: [
      {
        label: 'Cueillir les baies', detail: 'Gagne 3 Baies Oran (si ton sac est plein, tu choisis lesquelles jeter)',
        apply: (r) => {
          for (let i = 0; i < 3; i++) r.giveBerry('oran');
          return 'Tu cueilles 3 Baies Oran !';
        },
      },
    ],
  },
  ...POKEMON_EVENTS,
  ...CURSE_EVENTS,
  ...PSY_EVENTS,
  ...ZONE_EVENTS,
  ...SIGNATURE_EVENTS,
];

import type { CharacterDef, CharacterId, Form } from '../core/model';

/** Formes de Porygon (il évolue avec ses objets, pas avec les actes). */
export const PORYGON_FORMS: Form[] = [
  { dex: 137, name: 'Porygon', types: ['normal'] },
  { dex: 233, name: 'Porygon2', types: ['normal'] },
  { dex: 474, name: 'Porygon-Z', types: ['normal'] },
];

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  riolu: {
    id: 'riolu', name: 'Riolu', dex: [447, 448], types: ['combat'], maxHp: 75,
    evolutions: [{ act: 2, dex: 448, name: 'Lucario', types: ['combat', 'acier'], hp: 10 }],
    mega: { stone: 'lucarite', dex: 10059, name: 'Méga-Lucario', types: ['combat', 'acier'], fromAct: 2 },
    talent: { name: 'Justicier', text: 'Commence chaque combat avec 3 Aura.' },
    // 4 attaques de base, 4 cartes bouclier, 2 cartes de son type
    starterRelic: 'ceinture-noire',
    starterDeck: [
      'ruse', 'ruse', 'ruse', 'ruse',
      'detection', 'detection', 'detection', 'detection',
      'poing-karate', 'aurasphere',
    ],
  },
  vipelierre: {
    id: 'vipelierre', name: 'Vipélierre', dex: [495, 496, 497], types: ['plante'], maxHp: 70,
    evolutions: [{ act: 2, dex: 496, name: 'Lianaja', types: ['plante'], hp: 6 }, { act: 3, dex: 497, name: 'Majaspic', types: ['plante'], hp: 8 }],
    talent: { name: 'Contestation', text: 'Ses baisses d’Attaque et de Défense deviennent des hausses, et inversement.' },
    starterRelic: 'grain-miracle',
    starterDeck: ['charge', 'charge', 'charge', 'charge', 'vip-ecran-de-feuilles', 'vip-ecran-de-feuilles', 'vip-ecran-de-feuilles', 'vip-ecran-de-feuilles', 'vampigraine', 'tempete-verte'],
  },
  kangourex: {
    id: 'kangourex', name: 'Kangourex', dex: [115], types: ['normal'], maxHp: 85,
    mega: { stone: 'kangourexite', dex: 10039, name: 'Méga-Kangourex', types: ['normal'], fromAct: 1 },
    talent: { name: 'Instinct maternel', text: 'Le Bébé Kangourex apparaît au début de chaque combat et encaisse les attaques à ta place tant qu’il est debout. Chaque fois que Kangourex ou son Bébé perd des PV, Kangourex gagne 1 Rage.' },
    starterRelic: 'lait-meumeu',
    starterDeck: ['ecras-face', 'ecras-face', 'ecras-face', 'ecras-face', 'kan-garde-maternelle', 'kan-garde-maternelle', 'kan-garde-maternelle', 'kan-garde-maternelle', 'kan-coup-main', 'kan-coup-double'],
  },
  caninos: {
    id: 'caninos', name: 'Caninos', dex: [58, 59], types: ['feu'], maxHp: 78,
    evolutions: [{ act: 2, dex: 59, name: 'Arcanin', types: ['feu'], hp: 12 }],
    talent: { name: 'Intimidation', text: 'Au premier tour, tous les ennemis ont Attaque −1.' },
    starterRelic: 'charbon',
    starterDeck: ['griffe', 'griffe', 'griffe', 'griffe', 'can-pelage-ardent', 'can-pelage-ardent', 'can-pelage-ardent', 'can-pelage-ardent', 'flammeche', 'morsure'],
  },
  mew: {
    id: 'mew', name: 'Mew', dex: [151], types: ['psy'], maxHp: 70,
    talent: { name: 'Gène ancestral', text: 'A accès aux cartes de tous les personnages.' },
    starterDeck: ['mew-ecras-face', 'mew-ecras-face', 'mew-ecras-face', 'mew-ecras-face', 'mew-bulle-psychique', 'mew-bulle-psychique', 'mew-bulle-psychique', 'mew-bulle-psychique', 'mew-morphing', 'mew-choc-mental'],
  },
  quelorior: {
    id: 'quelorior', name: 'Quelorior', dex: [235], types: ['normal'], maxHp: 72,
    talent: { name: 'Lunatique', text: 'Vend jusqu’à 3 toiles (cartes copiées) par Marché Kecleon ; ses 3 dernières toiles vendues restent sur l’Étal de Quelorior pour tous les Pokémon.' },
    starterRelic: 'pinceau',
    starterDeck: ['quel-gribouille', 'quel-gribouille'],
  },
  mime: {
    id: 'mime', name: 'M. Mime', dex: [122], types: ['psy', 'fee'], maxHp: 70,
    talent: { name: 'Technicien', text: 'Les cartes qui coûtent 0 PA ont toutes leurs valeurs augmentées de 2 (dégâts, Protection, soins, statuts).' },
    starterRelic: 'gants-blancs',
    starterDeck: ['mime-torgnoles', 'mime-torgnoles', 'mime-torgnoles', 'mime-torgnoles', 'abri', 'abri', 'abri', 'abri', 'mime-protection', 'mime-mur-lumiere'],
  },
  munja: {
    id: 'munja', name: 'Munja', dex: [292], types: ['insecte', 'spectre'], maxHp: 1,
    talent: { name: 'Garde Mystik', text: 'Ne subit de dégâts que des attaques (ni talents, ni météo, ni statuts, ni malédictions). Ses PV max restent à 1.' },
    starterRelic: 'photo-ningale',
    starterDeck: ['mun-griffe', 'mun-griffe', 'mun-griffe', 'mun-mue', 'mun-mue', 'mun-mue', 'mun-faux-chage', 'mun-faux-chage', 'mun-depit', 'mun-depit'],
  },
  zorua: {
    id: 'zorua', name: 'Zorua', dex: [570], types: ['tenebres'], maxHp: 65,
    evolutions: [{ act: 2, dex: 571, name: 'Zoroark', types: ['tenebres'], hp: 10 }],
    talent: { name: 'Imposteur', text: 'Une fois par acte, clique sur un ennemi pour prendre sa forme jusqu’au début de l’acte suivant : Zorua prend son apparence et son type. Sous un déguisement, ses attaques Ténèbres prennent le type du déguisement, et au début de chaque tour une capacité de ce Pokémon arrive dans ta main (si tu ne la joues pas, elle disparaît en fin de tour).' },
    starterRelic: 'masque-illusion',
    starterDeck: ['zor-tricherie', 'zor-tricherie', 'zor-tricherie', 'zor-tricherie', 'zor-tourmente', 'zor-tourmente', 'zor-tourmente', 'zor-tourmente', 'zor-possessif', 'zor-possessif'],
  },
  evoli: {
    id: 'evoli', name: 'Évoli', dex: [133], types: ['normal'], maxHp: 70,
    talent: { name: 'Adaptabilité', text: 'Les attaques de ton type infligent 35 % de dégâts en plus. À l’acte 2, Évoli évolue selon les attaques Évo de son deck.' },
    starterRelic: 'queue-evoli',
    starterDeck: ['evo-meteore', 'evo-meteore', 'evo-meteore', 'evo-meteore', 'evo-pelage-doux', 'evo-pelage-doux', 'evo-pelage-doux', 'evo-pelage-doux', 'evo-regard-touchant', 'evo-adaptation'],
  },
  zeraora: {
    id: 'zeraora', name: 'Zeraora', dex: [807], types: ['electrik'], maxHp: 72,
    talent: { name: 'Absorb-Volt', text: 'Chaque carte jouée donne 1 Courant (il retombe à 0 à la fin du tour). Le tour où tu atteins 5 Courant, récupère 1 PA. La Paralysie et les attaques Électrik ennemies te donnent 2 Courant au lieu de te gêner. À 10 Courant, le Poing Plasma se forge (une fois par tour).' },
    starterRelic: 'pile-plasma',
    starterDeck: ['zer-etincelle', 'zer-etincelle', 'zer-etincelle', 'zer-etincelle', 'zer-detection', 'zer-detection', 'zer-detection', 'zer-detection', 'zer-vive-attaque', 'zer-chargeur'],
  },
  brindibou: {
    id: 'brindibou', name: 'Brindibou', dex: [722, 723, 724], types: ['plante', 'vol'], maxHp: 72,
    evolutions: [{ act: 2, dex: 723, name: 'Efflèche', types: ['plante', 'vol'], hp: 6 }, { act: 3, dex: 724, name: 'Archéduc', types: ['plante', 'spectre'], hp: 8 }],
    talent: { name: 'Longue Portée', text: 'Chaque combat commence avec 1 Flèche-Plume et 6 Visée. Un Tir avec une Flèche ajoute ta Visée à ses dégâts (elle retombe à 0), puis la Flèche reste plantée : la cible est Clouée (+25 % de dégâts subis). 3 coups sur elle ou un K.O. font revenir la Flèche. Archéduc : chaque tour commence avec une Plume Spectrale en main.' },
    starterRelic: 'arc-feuille',
    starterDeck: ['brin-picpic', 'brin-picpic', 'brin-picpic', 'brin-picpic', 'brin-plumage', 'brin-plumage', 'brin-plumage', 'brin-plumage', 'brin-tir-plume', 'brin-oeil-percant'],
  },
  cremy: {
    id: 'cremy', name: 'Crèmy', dex: [868, 869], types: ['fee'], maxHp: 66,
    evolutions: [{ act: 2, dex: 869, name: 'Charmilly', types: ['fee'], hp: 4 }],
    talent: { name: 'Voile Sucré', text: 'Pose des sucreries (3 emplacements) : chacune a un effet à la fin de ton tour, et un effet plus fort quand tu la dégustes. Poser quand c’est plein déguste la plus ancienne. Chaque combat commence avec une Étoile. À l’acte 2, Crèmy évolue en Charmilly : tu choisis sa crème (un passif qui remplace l’Étoile de départ) et ta sucrerie la plus posée à l’acte 1 devient son ornement (+1 à ses valeurs).' },
    starterRelic: 'cuillere-argent',
    starterDeck: ['crem-charge', 'crem-charge', 'crem-charge', 'crem-charge', 'crem-garde-sucree', 'crem-garde-sucree', 'crem-garde-sucree', 'crem-garde-sucree', 'crem-etoile-sucre', 'crem-degustation'],
  },
  porygon: {
    id: 'porygon', name: 'Porygon', dex: [137, 233, 474], types: ['normal'], maxHp: 70,
    talent: { name: 'Bad Egg', text: 'N’a aucune carte à lui : il commence avec 10 Bad Eggs (fusions de deux cartes au hasard de tout le jeu, au nom corrompu) et toutes les cartes qu’il gagne sont des Bad Eggs. Évolue en Porygon2 (dès l’acte 2) s’il tient un Améliorator, puis en Porygon-Z (dès l’acte 3) s’il tient un Disque Étrange.' },
    starterDeck: [],
  },
  duo: {
    id: 'duo', name: 'Posipi & Négapi', dex: [311, 312], types: ['electrik'], maxHp: 80,
    talent: { name: 'Plus & Moins', text: 'Deux combattants de 40 PV (+3 par acte) : celui devant encaisse les coups, jouer une carte de l’autre le fait passer devant (Relais). Posipi : +2 dégâts à la prochaine carte Négapi. Négapi : +2 Protection et −1 PA à la prochaine carte Posipi à 2 PA ou plus. Alterner 4 fois crée une Décharge Synchro (une fois par combat).' },
    starterRelic: 'pile-synchro',
    starterDeck: ['duo-eclair', 'duo-eclair', 'duo-eclair', 'duo-eclair', 'duo-bouclier', 'duo-bouclier', 'duo-bouclier', 'duo-bouclier', 'duo-coup-main', 'duo-etincelle'],
  },
};

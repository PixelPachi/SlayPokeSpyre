// Skins des personnages : à débloquer avec des objectifs qui se cumulent sur plusieurs runs.
import type { CharacterId } from '../core/model';
import type { PokeType } from '../core/types';

export type SkinStat = 'decembre' | 'astral' | 'shinies' | 'elites' | 'bosses' | 'combats' | 'wins' | 'maxMoney' | `ko-${PokeType}` | `ko-${string}`;

export interface SkinDef {
  /** Cartes propres au skin (rangées sous ce skin dans le Glossaire). */
  cards?: string[];
  id: string;
  name: string;
  /** Statistique cumulée (avec ce personnage) et objectif à atteindre. */
  stat: SkinStat;
  goal: number;
  goalText: string;
  /** Seconde condition (statistique cumulée) à remplir en plus de la première. */
  also?: { stat: SkinStat; goal: number; label: string };
  /** Gardiens à vaincre avec ce personnage (ids d'ennemis) : remplace la statistique. */
  bosses?: string[];
  /** Nombre de gardiens de la liste à vaincre (par défaut : tous). */
  bossesNeeded?: number;
  /** Formes qui ont un sprite pour ce skin (n° du Pokédex). */
  dex?: number[];
  /** Skin primordial : le Pokémon gagne le type Dragon (Acier devient Dragon). */
  addDragon?: boolean;
  /** Le Bébé de Kangourex a son propre sprite pour ce skin (skins/<id>/bebe.png). */
  baby?: boolean;
  /** Prévu pour plus tard : le skin remplace le deck de départ et/ou l'objet tenu de départ. */
  deck?: string[];
  relic?: string;
  /** Remplace la première carte du deck de départ par celle-ci. */
  firstCard?: string;
  /** Condition en plus : mettre K.O. N Pokémon d'un type, ou de l'un de plusieurs types (toutes runs confondues). */
  kills?: { type: PokeType | PokeType[]; goal: number };
  /** Types du Pokémon avec ce skin (remplacent les siens). */
  types?: PokeType[];
  /** Objectif : avoir eu au moins N Pokédollars en réserve pendant une run. */
  maxMoney?: number;
  /** Peut obtenir les cartes de ces types, de tous les Pokémon. */
  typeCards?: PokeType[];
  /** … seulement celles débloquées (par l'EXP de leur Pokémon). */
  typeCardsUnlocked?: boolean;
  /** Le Pokémon perd son talent (ex. Contestation). */
  noTalent?: boolean;
  /** Cartes ajoutées au deck de départ. */
  extraCards?: string[];
  /** Le skin remplace la lignée d'évolution (ex. Arcanâme, évolution inventée du Chien de la Lanterne). */
  evolutions?: { act: number; dex: number; name: string; types: PokeType[]; hp: number }[];
  /** Forme de départ propre au skin (ex. Ningale pour Munja). */
  baseForm?: { name: string; types: PokeType[] };
  /** PV max de départ propres au skin (ex. Ningale : Munja perd sa limite de 1 PV). */
  maxHp?: number;
  /** Talent affiché sur la fiche de sélection quand le skin change le talent. */
  talent?: { name: string; text: string };
  /** Autres changements affichés sur la fiche de sélection. */
  perks?: string[];
}

const shiny = (stat: SkinStat, goal: number, goalText: string): SkinDef => ({ id: 'shiny', name: 'Chromatique', stat, goal, goalText });

// Même objectif pour tous : vaincre 5 Pokémon chromatiques en jouant ce Pokémon (cumulé sur toutes ses runs).
const SHINY_GOAL = shiny('shinies', 5, 'Vaincre 5 Pokémon chromatiques en jouant ce Pokémon');
// Bonus communs des chromatiques : Étincelles (à 5, la prochaine carte est chromatique : valeurs doublées)
/** Le talent chromatique remplace le talent de base (« Nom : texte »). */
const shinyPassive = (passive: string): SkinDef => {
  const [name, ...rest] = passive.split(' : ');
  const text = rest.join(' : ');
  return { ...SHINY_GOAL, talent: { name, text: text.charAt(0).toUpperCase() + text.slice(1) }, relic: 'charme-chroma' };
};

// Skin primordial : se débloque en apaisant Dialga Primal (victoire finale) avec ce Pokémon.
const primordial = (name: string, dex: number[], extra: Partial<SkinDef> = {}): SkinDef => ({
  id: 'primordial', name: 'Primordial', stat: 'bosses', goal: 1, bosses: ['dialga-primal'], dex,
  goalText: `Vaincre Dialga Primal en jouant ${name}. Le Pokémon gagne le type Dragon, et Hurle-Temps remplace une carte de son deck de départ.`, addDragon: true, perks: ['Gagne le type Dragon.'], firstCard: 'n-hurle-temps', ...extra,
});

export const SKINS: Record<CharacterId, SkinDef[]> = {
  riolu: [shinyPassive('Aura Dorée : 1 Étincelle par tranche de 3 Aura gagnée ; une Aurasphère chromatique transperce la Protection.'), {
    id: 'magma', name: 'Cramoisi', stat: 'bosses', goal: 1, bosses: ['camerupt', 'heatran'], bossesNeeded: 1, dex: [447, 448, 10059], types: ['combat', 'feu'],
    deck: ['rio-petit-poing-feu', 'rio-petit-poing-feu', 'rio-petit-poing-feu', 'rio-petit-poing-feu', 'rio-armure-magma', 'rio-armure-magma', 'rio-armure-magma', 'rio-armure-magma', 'rio-detonation-energetique'],
    relic: 'orbe-rouge',
    talent: { name: 'Justicier Cramoisi', text: 'Commence chaque combat avec 3 Aura. L’Aura inflige de la Brûlure à la cible au lieu de renforcer les attaques (sauf cartes d’Aura).' },
    goalText: 'Vaincre le gardien du Mont Chimnée (Camérupt) ou celui du Mont Abrupt (Heatran) en jouant Riolu. L’Aura ne renforce plus les attaques : elle inflige autant de Brûlure à la cible (sauf Aurasphère et les cartes d’Aura). L’Orbe Rouge remplace la Ceinture Noire : la Brûlure infligée devient du Magma (la cible subit 25 % de dégâts en plus).',
  }, primordial('Riolu', [447, 448, 10059]), {
    id: 'feerique', name: 'Lucario Féerique', stat: 'bosses', goal: 1, bosses: [], kills: { type: 'dragon', goal: 15 }, dex: [447, 448, 10059],
    goalText: 'Mettre K.O. 15 Pokémon de type Dragon en jouant Riolu. Il devient Fée, Peau Féerique remplace Justicier (ses attaques Normal deviennent Fée) et le Foulard Rose remplace la Ceinture Noire (attaquer deux fois le même Pokémon dans un tour lui inflige Attraction), son deck de départ devient féerique (Frappe Câline, Voile Cœur, Poing Pastel, Cœur à Cœur) et il a 10 cartes Attraction propres à ce skin.',
    talent: { name: 'Peau Féerique', text: 'Ses attaques Normal deviennent Fée. Ne commence plus les combats avec de l’Aura.' },
    types: ['fee'], relic: 'foulard-rose',
    deck: ['rio-frappe-caline', 'rio-frappe-caline', 'rio-frappe-caline', 'rio-frappe-caline', 'rio-voile-coeur', 'rio-voile-coeur', 'rio-voile-coeur', 'rio-voile-coeur', 'rio-poing-pastel', 'rio-coeur-a-coeur'],
  }],
  vipelierre: [shinyPassive('Vampigraine Scintillante : +1 Étincelle quand Vampigraine te soigne ; tes cartes chromatiques infligent 2 Vampigraine à tous les ennemis.'), primordial('Vipélierre', [495, 496, 497]), {
    id: 'alchimiste', name: 'Alchimiste', stat: 'bosses', goal: 1, bosses: ['brutapode'], dex: [495, 496, 497],
    goalText: 'Vaincre le gardien de la Forêt d’Empoigne (Brutapode) et mettre K.O. 15 Pokémon de type Poison en jouant Vipélierre. Il perd Contestation, ses Vampigraines deviennent du Poison, son deck de départ devient alchimique (Dard Chimique, Mélange Protecteur) avec Catalyse (double le Poison de la cible) et la Plaque Toxik à la place du Grain Miracle (elle transforme les baies en baies empoisonnées).',
    kills: { type: 'poison', goal: 15 }, relic: 'plaque-toxik',
    deck: ['vip-dard-chimique', 'vip-dard-chimique', 'vip-dard-chimique', 'vip-dard-chimique', 'vip-melange-protecteur', 'vip-melange-protecteur', 'vip-melange-protecteur', 'vip-melange-protecteur', 'vip-catalyse'],
    talent: { name: 'Alchimie', text: 'Perd Contestation. Toutes ses Vampigraines deviennent du Poison.' },
  }, {
    id: 'tisserand', name: 'Tisserand de Soie Astrale', stat: 'bosses', goal: 1, bosses: [], kills: { type: ['psy', 'tenebres'], goal: 15 }, dex: [495, 496, 497],
    goalText: 'Mettre K.O. 15 Pokémon de type Psy ou Ténèbres en jouant Vipélierre. Il devient Psy/Ténèbres et perd Contestation, il peut apprendre toutes les cartes Psy et Ténèbres débloquées, ses cartes peuvent porter plusieurs enchantements, il commence avec Permucœur (enchante une carte de ta main pour la run) et le Nœud Destin à la place du Grain Miracle (tisse une carte au Centre Pokémon).',
    types: ['psy', 'tenebres'], deck: ['vip-dard-de-soie', 'vip-dard-de-soie', 'vip-dard-de-soie', 'vip-dard-de-soie', 'vip-abri-de-soie', 'vip-abri-de-soie', 'vip-abri-de-soie', 'vip-abri-de-soie', 'vip-tempete-de-soie'], extraCards: ['vip-permucoeur'], relic: 'noeud-destin', noTalent: true, typeCards: ['psy', 'tenebres'], typeCardsUnlocked: true,
    talent: { name: 'Soie Astrale', text: 'Perd Contestation. Ses cartes peuvent porter plusieurs enchantements.' },
    perks: ['Apprend les cartes Psy et Ténèbres débloquées.', 'Deck de soie : Dard, Abri et Tempête de Soie (sans Vampigraine).'],
  }],
  kangourex: [shinyPassive('Bébé Porte-Bonheur : le Bébé reste (la Rage aussi) ; +3 ₽ par attaque du Bébé ; une carte chromatique le fait frapper deux fois plus.'), primordial('Kangourex', [115], { baby: true }), {
    id: 'oceanique', name: 'Gardien Océanique', stat: 'bosses', goal: 1, bosses: ['roigada'], dex: [115], baby: true,
    goalText: 'Vaincre le gardien du Puits Ramoloss (Roigada) en jouant Kangourex. Il devient de type Eau, le Corail remplace le Lait Meumeu (le Bébé gagne 3 Protection chaque tour), son deck de départ devient marin (Pistolet à O, Aqua-Garde, Ressac : la Protection du Bébé devient des dégâts, Coquillage Natal), il a 10 cartes Eau propres à ce skin et il peut obtenir toutes les cartes Eau du jeu. Pas de Méga-Évolution avec ce skin.',
    types: ['eau'], relic: 'corail', typeCards: ['eau'],
    perks: ['Peut obtenir toutes les cartes Eau du jeu.', 'Pas de Méga-Évolution avec ce skin.'],
    deck: ['kan-pistolet-a-o', 'kan-pistolet-a-o', 'kan-pistolet-a-o', 'kan-pistolet-a-o', 'kan-aqua-garde', 'kan-aqua-garde', 'kan-aqua-garde', 'kan-aqua-garde', 'kan-ressac', 'kan-coquillage-natal'],
  }, {
    id: 'dragon', name: 'Mère Dragon', stat: 'bosses', goal: 1, bosses: [], kills: { type: 'dragon', goal: 10 }, dex: [115], baby: true,
    goalText: 'Mettre K.O. 10 Pokémon de type Dragon en jouant Kangourex. Elle devient Feu/Dragon et couve un Draby, qui évolue à chaque acte : Drackhaus à l’acte 2 (carapace : 3 Protection chaque tour), puis Drattak à l’acte 3 (Lance-Flammes : son attaque de fin de tour touche tous les ennemis et brûle). L’Œuf de Dragon remplace le Lait Meumeu : au Centre Pokémon, couver l’œuf fait commencer chaque combat au Bébé avec +1 Puissance et +1 Défense (cumulable). Pas de Méga-Évolution avec ce skin.',
    types: ['feu', 'dragon'], relic: 'oeuf-de-dragon',
    talent: { name: 'Couvée Draconique', text: 'Le Bébé est un Draby. Acte 2 : Drackhaus (+1 Puissance, +4 PV, 3 Protection par tour). Acte 3 : Drattak (+2 Puissance), son attaque devient un Lance-Flammes sur tous les ennemis (1 Brûlure).' },
    perks: ['Pas de Méga-Évolution avec ce skin.'],
    deck: ['kan-dracogriffe', 'kan-dracogriffe', 'kan-dracogriffe', 'kan-dracogriffe', 'kan-couvaison', 'kan-couvaison', 'kan-couvaison', 'kan-couvaison', 'kan-oeuf-draconique', 'kan-souffle-du-petit'],
  }],
  caninos: [shinyPassive('Flamme Dorée : +1 Étincelle par Brûlure infligée ; une carte chromatique fait exploser la Brûlure de sa cible (2 dégâts par cumul).'), primordial('Caninos', [58, 59]), {
    id: 'lanterne', name: 'Chien de la Lanterne', stat: 'bosses', goal: 1, bosses: ['ossatueur-gardien'], dex: [58, 59, 9059],
    goalText: 'Vaincre le gardien de la Tour Pokémon de Lavanville (Ossatueur) en jouant Caninos. Feu des Âmes remplace Intimidation (chaque pioche pendant ton tour inflige 2 dégâts à tous les ennemis), la Lanterne Bleue remplace le Charbon (3 Âmes par combat), ses attaques de départ deviennent des Léchouilles des Âmes (Spectre, 2 dégâts, pioche 1) et il peut obtenir toutes les cartes Spectre du jeu.',
    talent: { name: 'Feu des Âmes', text: 'Chaque fois qu’il pioche pendant son tour (pas la main de départ), inflige 2 dégâts à tous les ennemis.' },
    perks: ['Peut obtenir toutes les cartes Spectre du jeu.', 'Évolue en Arcanin puis en Arcanâme.'],
    cards: ['can-lechouille-ame', 'can-voile-ectoplasme', 'can-morsure-spectrale', 'can-ame'],
    types: ['feu', 'spectre'], relic: 'lanterne-bleue', deck: ['can-lechouille-ame', 'can-lechouille-ame', 'can-lechouille-ame', 'can-lechouille-ame', 'can-voile-ectoplasme', 'can-voile-ectoplasme', 'can-voile-ectoplasme', 'can-voile-ectoplasme', 'can-flamme-maudite', 'can-morsure-spectrale'], typeCards: ['spectre'],
    evolutions: [
      { act: 2, dex: 59, name: 'Arcanin', types: ['feu', 'spectre'], hp: 12 },
      { act: 3, dex: 9059, name: 'Arcanâme', types: ['feu', 'spectre'], hp: 8 },
    ],
  }, {
    id: 'hisui', name: 'Caninos d’Hisui', stat: 'bosses', goal: 1, bosses: [], kills: { type: 'roche', goal: 15 }, dex: [58, 59],
    goalText: 'Mettre K.O. 15 Pokémon de type Roche en jouant Caninos. Il devient Feu/Roche, Tête de Roc remplace Intimidation (aucun contrecoup de ses attaques), la Pierre Dure remplace son objet de départ (ses attaques Normal deviennent Roche) et il peut apprendre toutes les cartes Roche du jeu. Ses cartes jouent sur le contrecoup : chaque contrecoup évité nourrit ses talents et ses attaques.',
    talent: { name: 'Tête de Roc', text: 'Ne perd aucun PV à cause de ses propres attaques ; chaque contrecoup évité compte pour ses cartes de skin. Remplace Intimidation.' },
    perks: ['Peut obtenir toutes les cartes Roche du jeu.', 'Évolue en Arcanin d’Hisui (Feu/Roche).'],
    types: ['feu', 'roche'], relic: 'pierre-dure', typeCards: ['roche'],
    deck: ['can-charge-rocheuse', 'can-charge-rocheuse', 'can-charge-rocheuse', 'can-charge-rocheuse', 'can-garde-de-granite', 'can-garde-de-granite', 'can-garde-de-granite', 'can-garde-de-granite', 'can-coup-de-boule-ancestral'],
    evolutions: [{ act: 2, dex: 59, name: 'Arcanin d’Hisui', types: ['feu', 'roche'], hp: 12 }],
  }],
  mew: [shinyPassive('Mirage : garde l’accès aux cartes de tous les personnages ; une carte créée en combat a 1 chance sur 4 d’être chromatique.'), primordial('Mew', [151]), {
    id: 'onirique', name: 'Mew Onirique', stat: 'ko-sommeil', goal: 10, dex: [151], types: ['psy', 'fee'],
    goalText: 'Endormir 10 Pokémon, avec n’importe quel personnage (toutes runs confondues). Mew devient Psy/Fée, son deck de départ devient onirique (Griffe Onirique jouable endormi, Repos Onirique, Hypnose des Rêves) et il joue avec les Rêves : des copies de ta pioche aux valeurs doublées. Chaque Rêve joué donne de la Somnolence ; à 5, Mew s’endort un tour (il ne joue que les Rêves et les cartes de sommeil) puis se réveille avec +2 PA et 2 cartes.',
    talent: { name: 'Gène ancestral · Onirisme', text: 'Cartes de tous les personnages. Chaque Rêve joué donne 1 Somnolence ; à 5, Mew dort un tour (Rêves et cartes de sommeil seulement), puis se réveille avec +2 PA et 2 cartes.' },
    deck: ['mew-griffe-onirique', 'mew-griffe-onirique', 'mew-griffe-onirique', 'mew-griffe-onirique', 'mew-repos-onirique', 'mew-repos-onirique', 'mew-repos-onirique', 'mew-hypnose-des-reves'],
    extraCards: ['mew-reve-eveille'],
    perks: ['10 cartes Rêve propres au skin.'],
  }, {
    id: 'glitch', name: 'Mew Glitch', stat: 'ko-glitch', goal: 1, dex: [151], types: ['inconnu'], relic: 'missingno',
    goalText: 'Laisser MissingNo. corrompre une carte, avec n’importe quel personnage. Mew devient de type ??? (neutre contre tout) : MissingNo. remplace son objet de départ et rend toutes ses cartes Glitchées (coût, valeurs et statuts tirés au hasard à chaque pioche), et il peut obtenir toutes les cartes du jeu, y compris celles des skins.',
    talent: { name: 'Gène ancestral · Corrompu', text: 'Peut obtenir toutes les cartes du jeu, skins compris.' },
    deck: ['mew-octet-corrompu', 'mew-octet-corrompu', 'mew-octet-corrompu', 'mew-octet-corrompu', 'mew-pare-feu', 'mew-pare-feu', 'mew-pare-feu', 'mew-pare-feu', 'mew-bug-d-affichage', 'mew-erreur-404'],
    perks: ['Toutes ses cartes sont Glitchées.', 'Cartes du skin : Reroll, figer, copier et multiplier les cartes glitchées.'],
  }],
  duo: [shinyPassive('Pôles Inversés : Posipi donne la Protection et le coût réduit, Négapi les dégâts bonus ; une Surcharge donne 5 Étincelles.'), primordial('Posipi et Négapi', [311, 312, 9311]), {
    id: 'nectar', name: 'Nectar et Venin', stat: 'bosses', goal: 1, bosses: [], kills: { type: 'poison', goal: 15 }, dex: [311, 312], types: ['fee', 'poison'],
    goalText: 'Mettre K.O. 15 Pokémon de type Poison en jouant Posipi et Négapi. Posipi devient Fée (soins, Protection, soutien) et Négapi Poison (Poison cumulatif). Pas de bonus Plus et Moins. Leur deck de départ change (Dard Venin, Voile Nacré, Doux Parfum, Purédpois), ils peuvent apprendre les cartes Fée et Poison, la Fiole Nectar-Venin remplace la Pile Synchro, et le Relais soigne (Posipi) ou empoisonne (Négapi).',
    talent: { name: 'Nectar et Venin', text: 'Posipi est Fée, Négapi Poison (sans Plus ni Moins). Relais : Posipi soigne 3 PV, Négapi inflige 2 Poison à tous, et une Décharge Relais rejoint ta main.' },
    perks: ['Peut apprendre les cartes Fée (jouées par Posipi) et Poison (jouées par Négapi).'],
    relic: 'fiole-nectar',
    deck: ['duo-dard-venin', 'duo-dard-venin', 'duo-dard-venin', 'duo-dard-venin', 'duo-voile-nacre', 'duo-voile-nacre', 'duo-voile-nacre', 'duo-voile-nacre', 'duo-doux-parfum', 'duo-puredpois'],
    typeCards: ['fee', 'poison'],
    cards: ['duo-dard-venin', 'duo-voile-nacre', 'duo-doux-parfum', 'duo-puredpois', 'duo-decharge-relais'],
  }],
  mime: [shinyPassive('Rideau Scintillant : +2 Étincelles chaque fois qu’un mur est posé ou brisé.'), primordial('M. Mime', [122]), {
    id: 'galar', name: 'M. Mime de Galar', stat: 'bosses', goal: 1, bosses: [], kills: { type: 'glace', goal: 15 }, dex: [122, 866], types: ['glace', 'psy'],
    goalText: 'Mettre K.O. 15 Pokémon de type Glace en jouant M. Mime. Il devient Glace/Psy et perd Technicien : son talent Mur de Glace transforme ses murs en murs de glace. Chaque attaque ennemie subie sous un mur inflige 1 Gel à l’attaquant, et chaque mur brisé tombe en Stalactite de Glace dans ta main. Il évolue en M. Glaquette.',
    talent: { name: 'Mur de Glace', text: 'Murs de glace : une attaque subie sous un mur gèle l’attaquant (1 Gel) ; un mur brisé donne une Stalactite de Glace (0 PA : 4 dégâts, 1 Gel). Remplace Technicien.' },
    perks: ['Évolue en M. Glaquette (Glace/Psy).', 'Brise-Glace : ses cartes frappent plus fort les ennemis gelés.'],
    deck: ['mime-eclats-givres', 'mime-eclats-givres', 'mime-eclats-givres', 'mime-eclats-givres', 'mime-garde-givree', 'mime-garde-givree', 'mime-garde-givree', 'mime-garde-givree', 'mime-mur-de-givre', 'mime-miroir-de-glace'],
    evolutions: [{ act: 2, dex: 866, name: 'M. Glaquette', types: ['glace', 'psy'], hp: 12 }],
  }],
  munja: [shinyPassive('Garde Mystik Dorée : garde Garde Mystik ; +1 Étincelle par carte épuisée ; une carte chromatique donne 1 Mue.'), primordial('Munja', [292]), {
    id: 'ningale', name: 'Ningale', stat: 'bosses', goal: 1, bosses: [], kills: { type: ['sol', 'insecte'], goal: 10 }, dex: [292, 291],
    baseForm: { name: 'Ningale', types: ['insecte', 'sol'] }, maxHp: 62, relic: 'mue-de-ningale',
    evolutions: [{ act: 2, dex: 291, name: 'Ninjask', types: ['insecte', 'vol'], hp: 10 }],
    goalText: 'Mettre K.O. 10 Pokémon de type Sol ou Insecte en jouant Munja. Munja redevient Ningale (Insecte/Sol), qui évolue en Ninjask (Insecte/Vol) à l’acte 2 : il a des PV normaux et perd Garde Mystik. Ses Mues ne se consomment plus : chacune donne +1 Attaque, et il en perd une à chaque perte de PV. Turbo : sa Vitesse monte toute seule (et à chaque carte épuisée) ; à 4, sa prochaine carte à 1 PA est gratuite et fait piocher une carte.',
    talent: { name: 'Turbo', text: '+1 Vitesse tous les 2 tours (Ningale) puis chaque tour (Ninjask), et par carte épuisée. À 4 Vitesse, la prochaine carte à 1 PA est gratuite et pioche 1 carte. Les Mues restent : +1 Attaque chacune, une perte de PV en retire une.' },
    perks: ['PV normaux (pas de limite à 1 PV).', 'Évolue en Ninjask (Insecte/Vol) à l’acte 2.'],
    deck: ['nin-combo-griffe', 'nin-combo-griffe', 'nin-combo-griffe', 'nin-combo-griffe', 'nin-garde-terreuse', 'nin-garde-terreuse', 'nin-garde-terreuse', 'nin-garde-terreuse', 'nin-agilite', 'mun-mue'],
  }, {
    id: 'noel', name: 'Munja Noël', stat: 'decembre', goal: 1, dex: [292], types: ['glace', 'spectre'], relic: 'hotte-pere-noel', baseForm: { name: 'Munja Noël', types: ['glace', 'spectre'] },
    goalText: 'Jouer une partie avec Munja en décembre. Munja Noël (Glace/Spectre) range ses cartes épuisées dans sa Hotte, reçoit un Cadeau à chaque tour, devient sage ou turbulent selon ses cartes jouées, et ses Mues deviennent des Boules de Noël.',
    talent: { name: 'Esprit de Noël', text: 'Garde son Garde Mystik. Les cartes épuisées vont dans la Hotte ; un Cadeau en main à chaque tour. Sage (plus de techniques que d’attaques) : récompense améliorée ; turbulent : un Charbon. Les Mues sont des Boules de Noël qui gèlent l’attaquant ; à 5, l’Étoile s’allume (+3 Attaque, une fois).' },
    perks: [],
    deck: ['noe-ball-glace', 'noe-ball-glace', 'noe-ball-glace', 'noe-guirlande', 'noe-guirlande', 'noe-guirlande', 'noe-faux-chage', 'noe-faux-chage', 'noe-depit-mere-noel', 'noe-depit-mere-noel'],
  }],
  cremy: [shinyPassive('Crème Scintillante : garde Voile Sucré ; +1 Étincelle par sucrerie dégustée ; une carte chromatique pose une sucrerie au hasard.'), primordial('Crèmy', [868, 869], { perks: ['Gagne le type Dragon.', 'Charmilly Primordial n’a qu’une seule forme, quelle que soit sa crème.'] }), {
    id: 'wagashi', name: 'Wagashi', stat: 'ko-matcha', goal: 2, dex: [868, 86910, 86911, 86912, 86913, 86914, 86915, 86916, 86920, 86921, 86922, 86923, 86924, 86925, 86926, 86940, 86941, 86942, 86943, 86944, 86945, 86946],
    goalText: 'Devenir 2 fois Charmilly Crème Matcha (dans 2 parties). Ses sucreries deviennent des pâtisseries japonaises (Mochi Fraise, Dorayaki, Nerikiri, Konpeitō, Dango, Sakura Mochi, Taiyaki), et la Cérémonie du Thé récompense la variété.',
    talent: { name: 'Cérémonie du Thé', text: 'Garde Voile Sucré. La première fois de chaque tour que tu dégustes 3 sortes de sucreries différentes : pioche 2 cartes et gagne 1 PA. Charmilly a le choix entre 3 crèmes : Sakura, Matcha et Yuzu.' },
    perks: ['Ses sucreries sont des wagashi : mêmes effets, nouveaux noms et nouvelles orbes.', 'Charmilly Wagashi : crème Sakura, Matcha ou Yuzu.'],
    deck: ['wag-coup-d-eventail', 'wag-coup-d-eventail', 'wag-coup-d-eventail', 'wag-coup-d-eventail', 'wag-garde-du-salon', 'wag-garde-du-salon', 'wag-garde-du-salon', 'wag-garde-du-salon', 'wag-plateau-de-the', 'wag-degustation-du-the'],
  }, {
    id: 'chocolatiere', name: 'Chocolatière', stat: 'elites', goal: 15, dex: [868, 86970, 86971, 86972, 86973, 86974, 86975, 86976, 86900, 86901, 86902, 86903, 86904, 86905, 86906, 86950, 86951, 86952, 86953, 86954, 86955, 86956],
    goalText: 'Vaincre 15 Pokémon dominants avec Crèmy. Ses sucreries deviennent des pralinés (Praliné Cerise, Truffe Noire, Cœur Praliné, Étoile Dorée, Palet Menthe, Fleur de Cacao, Ruban Caramel), et ses cartes Coffret te laissent choisir lesquels poser.',
    talent: { name: 'Écrin Doré', text: 'Garde Voile Sucré. Les pralinés que tu choisis dans un Coffret (Boîte de Chocolats, Papillote…) piochent aussi 1 carte. Charmilly a le choix entre 3 crèmes : Chocolat Noir, au Lait et Blanc.' },
    perks: ['Ses sucreries sont des pralinés : mêmes effets, nouveaux noms et nouvelles orbes.', 'Charmilly Chocolatière : Chocolat Noir, au Lait ou Blanc.'],
    deck: ['choc-coup-de-spatule', 'choc-coup-de-spatule', 'choc-coup-de-spatule', 'choc-coup-de-spatule', 'choc-garde-cacao', 'choc-garde-cacao', 'choc-garde-cacao', 'choc-garde-cacao', 'choc-boite-de-chocolats', 'choc-degustation-de-pralines'],
  }],
  brindibou: [shinyPassive('Plumes Dorées : garde Longue Portée ; +1 Étincelle par Flèche-Plume qui revient ; une carte chromatique crée une Plume Spectrale.'), primordial('Brindibou', [722, 723, 724]), {
    id: 'bhisui', name: 'Brindibou d’Hisui', stat: 'bosses', goal: 1, bosses: [], kills: { type: 'combat', goal: 15 }, dex: [722, 723, 724], types: ['plante', 'vol'],
    evolutions: [{ act: 2, dex: 723, name: 'Efflèche d’Hisui', types: ['plante', 'vol'], hp: 6 }, { act: 3, dex: 724, name: 'Archéduc d’Hisui', types: ['plante', 'combat'], hp: 8 }],
    goalText: 'Mettre K.O. 15 Pokémon de type Combat en jouant Brindibou. Il se bat au corps à corps : ses cartes infligent du Saignement, qui n’agit que sur un ennemi où une Flèche-Plume est plantée, et arracher la Flèche en 3 coups double ce Saignement. L’Arc d’Hisui remplace l’Arc-Feuille, les Plumes Écarlates (Combat, Saignement) remplacent les Plumes Spectrales, il peut apprendre toutes les cartes Combat du jeu et évolue en Archéduc d’Hisui (Plante/Combat).',
    talent: { name: 'Archer d’Hisui', text: 'Chaque combat commence avec 1 Flèche-Plume et 3 Visée. Le Saignement n’agit que si une Flèche est plantée dans l’ennemi, et arracher la Flèche en 3 coups double son Saignement. Archéduc d’Hisui : chaque tour commence avec une Plume Écarlate en main. Remplace Longue Portée.' },
    perks: ['Peut obtenir toutes les cartes Combat du jeu.', 'Ses Plumes sont des Plumes Écarlates (Combat, 1 Saignement).', 'Évolue en Efflèche d’Hisui puis en Archéduc d’Hisui (Plante/Combat).'],
    relic: 'arc-hisui', typeCards: ['combat'],
    deck: ['bhi-serres-d-hisui', 'bhi-serres-d-hisui', 'bhi-serres-d-hisui', 'bhi-serres-d-hisui', 'bhi-garde-d-hisui', 'bhi-garde-d-hisui', 'bhi-garde-d-hisui', 'bhi-garde-d-hisui', 'bhi-tir-ecarlate', 'bhi-griffes-croisees'],
  }],
  zeraora: [shinyPassive('Survoltage Doré : garde Absorb-Volt ; +1 Étincelle chaque fois que tu atteins 5 Courant ; une carte chromatique donne 3 Courant.'), primordial('Zeraora', [807, 10319])],
  evoli: [shinyPassive('Évolution Prismatique : garde Adaptabilité ; +1 Étincelle par effet Adaptable ; une carte chromatique déclenche aussi l’effet d’une autre évolution au hasard.'), primordial('Évoli', [133, 134, 135, 136, 196, 197, 470, 471, 700]), {
    id: 'eclipse', name: 'Évoli Éclipse', stat: 'astral', goal: 10, dex: [133, 196, 197],
    goalText: 'Jouer 10 cartes Solaires ou Lunaires, avec n’importe quel Pokémon (toutes runs confondues). Évoli Éclipse joue avec les bonus Solaire (1re carte du tour) et Lunaire (2e carte du tour), et évolue à l’acte 2 en Mentali Solaire ou en Noctali Lunaire.',
    talent: { name: 'Cycle Astral', text: 'À l’acte 2, évolue en Mentali Solaire ou en Noctali Lunaire : ses cartes Adaptable deviennent alors Solaires (Mentali) ou Lunaires (Noctali).' },
    relic: 'pierre-eclipse',
    deck: ['ecl-rayon-aurore', 'ecl-rayon-aurore', 'ecl-rayon-aurore', 'ecl-rayon-aurore', 'ecl-voile-crepuscule', 'ecl-voile-crepuscule', 'ecl-voile-crepuscule', 'ecl-voile-crepuscule', 'ecl-regard-eclipse', 'ecl-equinoxe'],
  }],
  zorua: [shinyPassive('Imposteur Prismatique : garde Imposteur ; +2 Étincelles par imitation ; une carte chromatique laisse une copie Fugace d’elle-même en main.'), primordial('Zorua', [570, 571]), {
    id: 'zhisui', name: 'Zorua d’Hisui', stat: 'bosses', goal: 1, bosses: [], kills: { type: ['normal', 'spectre'], goal: 15 }, relic: 'masque-kitsune', dex: [570, 571], types: ['normal', 'spectre'],
    evolutions: [{ act: 2, dex: 571, name: 'Zoroark d’Hisui', types: ['normal', 'spectre'], hp: 10 }],
    goalText: 'Mettre K.O. 15 Pokémon de type Normal ou Spectre en jouant Zorua. Il devient Normal/Spectre et remplace son déguisement par la Rancœur : chaque effet Imposteur donne 2 Rancœur à tous les ennemis, et un ennemi dont la Rancœur dépasse les PV restants à la fin de son tour est exécuté.',
    talent: { name: 'Rancœur', text: 'Chaque effet Imposteur donne 2 Rancœur à tous les ennemis ; en fin de tour, un ennemi dont la Rancœur dépasse ses PV est exécuté. Remplace Imposteur.' },
    perks: [],
    deck: ['zor-griffe-rancuniere', 'zor-griffe-rancuniere', 'zor-griffe-rancuniere', 'zor-griffe-rancuniere', 'zor-voile-spectral', 'zor-voile-spectral', 'zor-voile-spectral', 'zor-voile-spectral', 'zor-masque-kitsune', 'zor-masque-kitsune'],
  }],
  quelorior: [shinyPassive('Chef-d’œuvre : +2 Étincelles par copie de Gribouille ; une copie faite par une carte chromatique est améliorée pour la run.'), primordial('Quelorior', [235]), {
    id: 'flambeur', name: 'Flambeur', stat: 'maxMoney', goal: 500, maxMoney: 500, dex: [235],
    goalText: 'Avoir 500 Pokédollars en réserve pendant une run avec Quelorior. Son deck de départ devient 4 Jackpot (3 dégâts, +5 ₽), 4 Abri, ses Gribouilles et Atout, la Roulette remplace son objet de départ (+2 dégâts par tranche de 100 ₽) et il peut placer de l’argent chez Kecleon.',
    perks: ['Place des ₽ chez Kecleon (+25 % par passage, jusqu’à −50 % au marché) ; ne vend pas de toiles.', 'Tombe souvent sur le Casino de Léopardus.'],
    relic: 'roulette', deck: ['quel-jackpot', 'quel-jackpot', 'quel-jackpot', 'quel-jackpot', 'abri', 'abri', 'abri', 'abri', 'quel-gribouille', 'quel-gribouille', 'quel-atout'],
  }, {
    id: 'tag', name: 'Tagueur de Rue', stat: 'wins', goal: 1, also: { stat: 'ko-ventes', goal: 5, label: 'toiles vendues' }, dex: [235], cards: ['quel-gribouille-tag'],
    goalText: 'Gagner une run avec Quelorior et avoir vendu 5 toiles au Marché Kecleon (toutes runs confondues).',
    talent: { name: 'Lunatique', text: 'Chaque couleur de tag rapporte +25 ₽ à la vente chez Kecleon ; ses toiles taguées coûtent plus cher sur l’Étal.' },
    perks: ['Pension : au lieu de fusionner, donne une œuvre à la charité contre un objet tenu.'],
    relic: 'bombe-blanche', deck: ['quel-gribouille-tag', 'quel-gribouille-tag'],
  }],
  porygon: [{ ...shinyPassive('Œuf Doré : garde Bad Egg ; +1 Étincelle par Bad Egg joué ; une carte chromatique ajoute un Bad Egg dans ta main, gratuit pour le combat.'), maxHp: 30, perks: ['Commence avec 30 PV max.'] }],
} as Record<CharacterId, SkinDef[]>;

/** Chemin du sprite de combat selon le skin. */
/** Clé de statistique des K.O. d'un objectif de skin (« psy+tenebres » pour plusieurs types). */
export function killKey(type: PokeType | PokeType[]): string {
  return Array.isArray(type) ? type.join('+') : type;
}

/** Objectifs « K.O. de l'un de plusieurs types » : un Pokémon Psy/Ténèbres ne compte qu'une fois. */
export function killCombos(): PokeType[][] {
  return Object.values(SKINS).flat().map((k) => k.kills?.type).filter((t): t is PokeType[] => Array.isArray(t));
}

export function skinSprite(dex: number, skin?: string): string {
  if (skin === 'shiny') return `sprites/pokemon/shiny/${dex}.png`;
  // Une forme sans sprite pour ce skin (ex. Méga-Kangourex primordial) garde son sprite normal
  if (skin && Object.values(SKINS).flat().some((k) => k.id === skin && (!k.dex || k.dex.includes(dex)))) return `sprites/pokemon/skins/${skin}/${dex}.png`;
  return `sprites/pokemon/front/${dex}.png`;
}

/** Sprite du Bébé de Kangourex selon le skin. */
export function babySprite(skin?: string, act = 1): string {
  if (skin === 'dragon') return `sprites/pokemon/skins/dragon/bebe-${Math.min(3, Math.max(1, act))}.png`;
  return skin && SKINS.kangourex?.some((k) => k.id === skin && k.baby) ? `sprites/pokemon/skins/${skin}/bebe.png` : 'sprites/pokemon/bebe-kangourex-v2.png';
}

/** Skin d'un personnage (pour appliquer son deck / objet de départ). */
export function skinDef(c: CharacterId, skin?: string): SkinDef | undefined {
  return skin ? SKINS[c]?.find((k) => k.id === skin) : undefined;
}

/** Types d'un Pokémon primordial (jamais plus de 2) : Acier devient Dragon ; un Pokémon à deux types
 *  garde son second type (M. Mime Psy/Fée → Fée/Dragon) ; sinon Dragon s'ajoute. */
export function primordialTypes(types: PokeType[]): PokeType[] {
  if (types.includes('dragon')) return types.slice(0, 2);
  if (types.includes('acier')) return (['dragon', ...types.filter((t) => t !== 'acier')] as PokeType[]).slice(0, 2);
  if (types.length >= 2) return [types[types.length - 1], 'dragon'];
  return [...types, 'dragon'];
}

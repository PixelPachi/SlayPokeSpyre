// Modèle de données du jeu (section 10 du GDD).
import type { PokeType } from './types';

export type CharacterId = 'riolu' | 'vipelierre' | 'kangourex' | 'caninos' | 'mew' | 'quelorior' | 'duo' | 'mime' | 'munja' | 'zorua' | 'evoli' | 'zeraora' | 'brindibou' | 'cremy' | 'porygon';
/** Évolutions d'Évoli (choisies au passage à l'acte 2). */
export type EeveeEvo = 'aquali' | 'voltali' | 'pyroli' | 'mentali' | 'noctali' | 'phyllali' | 'givrali' | 'nymphali';
/** Duo Posipi & Négapi : côté d'une carte (aucun = carte Duo bicolore). */
export type DuoSide = 'posipi' | 'negapi';

export type StatusId =
  | 'mur-protection' // mur Protection : 5 dégâts de moins par coup subi (X tours)
  | 'mur-lumiere' // mur Lumière : 5 dégâts de moins par coup subi (X tours)
  | 'affutage' // Draco-Charge : la prochaine attaque inflige +X dégâts par coup
  | 'etincelle' // skin chromatique : à 5, la prochaine carte est chromatique (valeurs doublées)
  | 'brulure' // perd X PV en début de tour, inflige 25 % de dégâts en moins, -1 par tour
  | 'poison' // perd X PV en début de tour, -1 par tour
  | 'vampigraine' // perd X PV en début de tour, le poseur récupère la moitié, -1 par tour
  | 'paralysie' // inflige 25 % de dégâts en moins, X tours
  | 'peur' // subit 25 % de dégâts en plus, X tours
  | 'confusion' // gagne 25 % de Protection en moins, X tours
  | 'sommeil' // saute son prochain tour
  | 'attaque' // +X dégâts par coup (peut être négatif)
  | 'defense' // +X Protection par carte (peut être négatif)
  | 'tenace' // ne peut pas tomber K.O. jusqu'à son prochain tour
  | 'gel' // à 3 Gel : passe son tour (un gardien inflige seulement la moitié de ses dégâts)
  | 'concentration' // Mitra-Poing : frappe au début du prochain tour si aucun dégât n'est subi d'ici là
  | 'etourdi' // passe son prochain tour
  | 'magma' // Riolu Cramoisi (Orbe Rouge) : comme la Brûlure, et la cible subit 25 % de dégâts en plus
  | 'somnolence' // Mew Onirique : chaque Rêve joué en donne 1 ; à 5, Mew s'endort
  | 'rage' // Kangourex : gagnée en perdant des PV, renforce les cartes de Rage
  | 'abri' // annule entièrement le prochain coup subi
  | 'ligote' // perd 6 PV par cumul au début du tour ; chaque cumul disparaît au bout de 3 tours
  | 'epine' // inflige X dégâts à l'ennemi qui l'attaque (chaque coup), dure tout le combat
  | 'attraction' // sous le charme : 1 chance sur 3 de rater son action
  | 'clone' // Clonage : Protection persistante, ne disparaît que si elle est cassée
  | 'elan' // Caninos : +1 dégât par point à toutes ses attaques, divisé par deux à la fin du tour
  | 'ratage' // Zorua (Nuit Noire) : la prochaine attaque de l'ennemi échoue
  | 'leurre' // Zorua (Leurre) : la prochaine attaque de l'ennemi frappe un autre ennemi (ou lui-même)
  | 'tourmente' // Zorua (Tourmente) : l'ennemi inflige 25 % de dégâts en moins (1 tour par cumul)
  | 'abri-total' // Munja (Abri) : les attaques ennemies sont annulées jusqu'à son prochain tour
  | 'intangible' // Munja (Hantise Giratina) : ignore les actions ennemies jusqu'à son prochain tour
  | 'maudit' // Caninos Lanterne : perd X PV à chaque carte que tu pioches pendant ton tour, -1 par tour
  | 'rancoeur' // Zorua d'Hisui : à la fin de son tour, la cible est exécutée si sa Rancœur dépasse ses PV restants
  | 'vitesse' // Ningale / Ninjask : à 4, la prochaine carte à 1 PA est gratuite (et pioche 1)
  | 'courant' // Zeraora : +1 par carte jouée, retombe à 0 à la fin du tour ; à 10, forge le Poing Plasma
  | 'visee' // Brindibou : s'ajoute aux dégâts du prochain Tir (avec une Flèche-Plume), puis retombe à 0
  | 'charge-plus' | 'charge-moins' // Duo : charges posées sur un ennemi (les deux ensemble = Court-circuit)
  | 'arome' // Crèmy : +1 aux valeurs de ses sucreries par stack
  | 'cloue' // Brindibou : Flèches-Plumes plantées ; +25 % de dégâts subis
  | 'saignement' // Brindibou d'Hisui : au début de son tour, perte de X PV (si une Flèche est plantée), puis −1
  | 'marque' // Zeraora : à chaque Marque reçue, perd autant de PV que sa Marque totale ; ne disparaît pas
  | 'anti-soin' // Anti-Soin : ne peut plus se soigner ni gagner de Protection (1 tour par cumul)
  | 'simple' // Rayon Simple : talent annulé (1 tour par cumul)
  | 'mue'; // Munja : empêche la prochaine perte de PV (un cumul par coup), ne disparaît que consommée

export type Statuses = Partial<Record<StatusId, number>>;

export type Target = 'ennemi' | 'tous' | 'aleatoire' | 'soi';

/** Talents (pouvoirs) : effets permanents pour tout le combat. */
export type PowerId =
  | 'plenitude' | 'lire-esprit' | 'peur-terrifiante' // Riolu
  | 'glitch-amplifie' // Mew Glitch : Erreur Fatale
  | 'zer-reacteur' | 'zer-champ-magnetique' | 'zer-traqueur' | 'zer-danse-plasma' | 'zer-surtension' | 'zer-foudre-latente' | 'zer-appel-plasma' // Zeraora
  | 'brin-plumage' | 'brin-concentration' | 'brin-vol-plane' | 'brin-tisse-ombre' | 'brin-retour' | 'brin-vision-nocturne' | 'brin-plumes-aiguisees' // Brindibou
  | 'bhi-plumes-sang' | 'bhi-instinct' | 'bhi-sang-tenace' | 'bhi-voie' // Brindibou d'Hisui
  | 'crem-recette' | 'crem-voile-aroma' | 'crem-boucle' | 'crem-montee' | 'crem-double' | 'crem-constellation' | 'crem-piece-montee' | 'crem-aura-sucree' | 'crem-four-bois' | 'crem-grand-four' | 'crem-chef' // Crèmy
  | 'wag-zen' | 'wag-maitre' | 'wag-voie' | 'choc-temperage' | 'choc-maitre' | 'choc-chocolaterie' // Crèmy Wagashi / Chocolatière
  | 'duo-surcharge-polaire' | 'duo-champ-plus' | 'duo-moins-absolu' // Duo : Court-circuit
  | 'champ-herbu' | 'racines' | 'zenith-plante' | 'peau-dure' // Vipélierre
  | 'amour-filial' | 'eveil' | 'rancune' | 'croissance' | 'furie-maternelle' | 'garde-parentale' | 'duo-de-choc' | 'courant-marin' // Kangourex
  | 'reve-lucide' | 'monde-des-reves' // Mew Onirique
  | 'amour-fou' // Lucario Féerique
  | 'zenith' | 'braises' | 'turbo' | 'elan-persistant' | 'brasier-eternel' // Caninos
  | 'plus-synchro' | 'moins-synchro' // Duo
  | 'pioche-visible' | 'creation-reduite' | 'eclat-absolu' | 'coeur-aura' | 'frotte-frimousse' | 'surtension'
  | 'coeur-magma' | 'charme-celeste' | 'pierre-philosophale' | 'trame-destin' | 'code-source' | 'maree-protectrice' | 'bucher-ames' | 'lanterne-defunts' | 'soie-eternelle' | 'avalanche' | 'tete-dure' | 'fureur-ancestrale' | 'palais-glace' | 'ere-glaciaire' | 'roc-ancestral' | 'eveil-dragon' | 'venin-corrosif' // talents légendaires de skin
  | 'savoir-crehelf' | 'volonte-crefadet' // Pokémon des lacs
  | 'eclat-eternel' // cartes chromatiques
  | 'intimidation' | 'fermete' | 'medic-nature' // talents copiés sur les Pokémon sauvages
  | 'voile-aurore' | 'aqua-anneau' | 'piege-de-roc' | 'pics-toxik' | 'lumi-queue' | 'aiguisage' // talents neutres
  | 'feu-enfer' // Caninos
  | 'pantomime' | 'zone-magique' | 'vitrail' | 'maconnerie' | 'reconstruction' | 'double-vitrage' | 'scene-ouverte' | 'mur-invisible' // M. Mime
  | 'eclosion-fantome' // Munja : une Mue au début de chaque tour
  | 'voile-nocturne' | 'danse-lames' | 'danse-lames-plus' | 'turbo-ninjask' | 'peau-neuve' | 'cheminee' | 'atelier-lutins' | 'feu-de-charbon' | 'lever-soleil' | 'lune-montante' | 'paquet-piege' | 'sapin-illumine' | 'larcin' | 'jet-de-sable' | 'malediction' | 'esprit-frappeur' // Munja
  | 'pacte-spectral' | 'miroir-spectral' | 'malefice' | 'possession' | 'carapace-vide' | 'ombre-eternelle' | 'linceul' | 'roi-maudit' | 'ningale-eternel'
  | 'illusion-parfaite' | 'mille-visages' | 'fausse-identite' | 'comedien' | 'cauchemar-illusoire' // Zorua
  | 'maitre-illusion' | 'faussaire' | 'carnaval' | 'grand-imposteur' | 'escroquerie' | 'typage' | 'brume-illusoire' | 'role-principal' | 'echo-trompeur' | 'malice' | 'labyrinthe' // Zorua // Munja : malédictions et Mue
  | 'cristal-adamant' | 'coeur-du-temps' // skins Primordial
  | 'souvenir' | 'telekinesie' // Mew
  | 'polyvalence' | 'heritage-evoli' | 'evolution-ultime' | 'coeur-ocean' | 'electrisation' | 'corps-lunaire' | 'floraison' | 'hiver-eternel' | 'rubans-feeriques' | 'forme-eternelle' // Évoli
  | 'rancune-eternelle' | 'grief-absolu'; // Zorua d'Hisui

/** Condition des effets « si » : Aura (avant l'attaque), statut de la cible ou du lanceur, mur actif, carte d'un autre Pokémon jouée ce tour. */
export type SiCond = { aura: number } | { cible: StatusId } | { soi: StatusId; min?: number } | { mur: true } | { autrePoke: true } | { gardien: true } | { dynamax: true } | { cibleDyna: true } | { evoli: true };

export type Effect =
  | {
      kind: 'degats'; amount: number;
      siAutrePoke?: number; // Mew : + X dégâts si tu as joué une carte d'un autre Pokémon ce tour
      siMur?: number; // M. Mime : + X dégâts si tu as un mur actif
      siDyna?: number; // Nuit Noire : + X dégâts contre un Pokémon Dynamax ou Gigamax (et Éthernatos)
      tir?: boolean; // Brindibou : Tir (avec une Flèche-Plume : + Visée, puis la cible est Clouée)
      hitsSiStatut?: { status: StatusId; hits: number }; // nombre de coups si la cible a ce statut (Mâchouille de Riolu)
      parEpuisee?: number; // Munja : + X dégâts par carte épuisée
      attaqueCible?: boolean; // Tricherie : l'Attaque de la cible remplace la tienne
      attaqueCibleX?: number; // Tricherie Totale : … multipliée
      doubleSiStatut?: StatusId;
      bonusSiStatut?: number; // Lame Nocturne : + X si la cible a un statut
      siCopieEnMain?: number; // Double Jeu : dégâts remplacés si tu as une carte copie en main
      parAttaqueCible?: number; // + X par point d'Attaque de la cible
      doubleSiFrappe?: boolean; // Représailles : doublés si la cible t'a attaqué au tour précédent
      multParStatut?: StatusId; // Supercherie : × (1 + cumuls de ce statut sur la cible)
      hitsSiDeguise?: number; // Danse Trompeuse : nombre de coups si Zorua est déguisé // Poursuite : dégâts doublés si la cible a ce statut
      siIntentAttaque?: number; // Coup Bas : dégâts remplacés si la cible prépare une attaque
      parMalediction?: number; // Munja : + X dégâts par malédiction dans ton deck (main, pioche, défausse)
      siAffaibli?: boolean; // Mauvais Rêve : ne frappe qu'une cible avec un statut ou une baisse de stat
      seuilEpuisee?: { min: number; amount: number }; // Munja : dégâts remplacés s'il y a assez de cartes épuisées
      hits?: number; hitsMax?: number; // nombre de coups (au hasard entre hits et hitsMax)
      drain?: boolean; // soigne de la moitié des dégâts infligés
      facade?: boolean; // dégâts doublés si le lanceur a Brûlure, Poison ou Paralysie
      revanche?: boolean; // dégâts doublés si le lanceur a perdu des PV au dernier tour ennemi
      contre?: StatusId; // dégâts doublés si la cible a ce statut (Vent Féerique : Attraction)
      contreStatut?: boolean; // dégâts doublés si la cible a un statut (Poison, Brûlure, Paralysie, Peur, Confusion…)
      parStatut?: StatusId; // + parStatutX dégâts par point de ce statut sur la cible
      parStatutX?: number;
      noAura?: boolean; // l'Aura ne s'ajoute pas (et n'est pas consommée)
      parProtection?: boolean; // + la Protection actuelle du lanceur
      champ?: string; // dégâts doublés si ce champ est actif
      parCopie?: number; // +parCopie dégâts par exemplaire de cette carte dans le deck (Combo Griffe)
      parBebePvMax?: boolean; // + les PV max du Bébé Kangourex (s'il est debout)
      cumul?: number; // chaque utilisation donne +cumul dégâts à toutes les cartes du même nom (pour le combat)
      peurChance?: number; // chance d'appliquer 1 Peur à chaque cible touchée
      parCoup?: { status: StatusId; stacks: number }; // statut appliqué à l'ennemi touché, à chaque coup (Braises Vives)
      parCoupFusion?: { status: StatusId; stacks: number }[]; // fusion : statuts de l'autre carte appliqués à chaque coup
      nonLetal?: boolean; // Faux-Chage : ne peut pas mettre la cible K.O. (elle garde au moins 1 PV)
      recul?: number; // le lanceur perd ce nombre de PV si la cible avait de la Protection
      siBebe?: number; // + ces dégâts si le Bébé Kangourex est debout
      parBebe?: number; // + Puissance du Bébé × ce nombre
      parSoi?: StatusId; // + parSoiX dégâts par point de ce statut sur le lanceur (Rage, Élan)
      parPosipi?: boolean; // Duo : frappe une fois par carte Posipi jouée ce tour
      parSoiX?: number;
      /** Dégâts en plus par enchantement présent sur la carte (Tempête de Soie). */
      parEnchant?: number;
      /** Dégâts en plus par carte enchantée dans ta main (Tisserand). */
      parEnchantMain?: number;
      /** Dégâts en plus par contrecoup évité ce combat (Caninos d'Hisui, Tête de Roc). */
      parContrecoup?: number;
      /** Dégâts par enchantement différent présent sur les cartes de ta main (Constellation Tissée). */
      parEnchantDistinct?: number;
      /** Évo-Chardasso : dégâts en plus par carte de ton deck. */
      parTailleDeck?: number;
      /** Retour : dégâts en plus par carte Adaptable jouée ce combat. */
      parAdaptable?: number;
      /** Prisme Évolutif : dégâts par type différent parmi les cartes de ta main. */
      parTypesMain?: number;
      /** Mew Glitch : + N dégâts par carte glitchée dans ta main. */
      parGlitchMain?: number;
      /** Mécanique cachée (Tricherie) : chaque coup inflige au moins ces dégâts, même contre une résistance. */
      minDegats?: number;
      // ——— Bonus des capacités signature copiées par Quelorior ———
      /** Roulade Folle : un coup de plus par carte déjà jouée ce tour. */
      hitsParJouees?: boolean;
      /** +X dégâts par carte piochée pendant ce tour (Évoli). */
      parPioche?: number;
      /** +X dégâts par tranche de 50 ₽ que tu as (Jackpot copié). */
      parArgent?: number;
      /** +1 coup par carte piochée pendant ce tour (Évoli). */
      hitsParPioche?: boolean;
      /** +1 coup par tranche de hitsParSoiPer cumuls de ce statut sur le lanceur (Lame d'Air de Ninjask). */
      hitsParSoi?: StatusId;
      /** Munja Noël : + X dégâts par Cadeau ouvert / par Charbon dans le deck. */
      parCadeaux?: number;
      parCharbon?: number;
      hitsParSoiPer?: number;
      /** Flamme / Foudre Fusion : dégâts doublés si la carte jouée juste avant est de ce type. */
      doubleSiDernierType?: PokeType;
      /** Jugement : prend le type de ta dernière carte et touche toujours super efficacement. */
      jugement?: boolean;
      /** Danse d'Éveil copiée : prend le type de ta dernière carte. */
      typeDernier?: boolean;
      /** Photo-Geyser : utilise ta meilleure stat (Attaque ou Défense). */
      meilleureStat?: boolean;
      /** Rayon Spectral : soigne de tous les dégâts infligés. */
      drainTotal?: boolean;
      /** Croc Fatal : dégâts doublés contre un ennemi sous la moitié de ses PV. */
      doubleSiBlesse?: boolean;
      /** Tri-Morsure / Triple Salve : chaque coup vise un ennemi différent. */
      ciblesDifferentes?: boolean;
    }
  | { kind: 'protection'; amount: number }
  | { kind: 'statut'; status: StatusId; stacks: number; on: 'cible' | 'soi' | 'tous'; si?: StatusId } // si : seulement si la cible a ce statut
  | { kind: 'pioche'; amount: number }
  | { kind: 'pa'; amount: number }
  | { kind: 'perte-pv'; amount: number } // se blesse soi-même (donne de l'Aura à Riolu)
  | { kind: 'aura'; amount: number }
  | { kind: 'repos'; turns: number; healPct?: number } // récupère ses PV (tous, ou une fraction) et s'endort
  | { kind: 'ajoute-sommeil' } // ajoute à la main une carte jouable endormi (pour ce combat)
  | { kind: 'blabla' } // joue gratuitement une carte de la main au hasard
  | { kind: 'baie-aleatoire'; count: number } // gagne une baie au hasard (mangée tout de suite si le sac est plein)
  | { kind: 'decouverte'; pool: 'aromates'; count: number; upgraded?: boolean } // choisis 1 carte parmi N, ajoutée pour ce combat
  | { kind: 'meteo'; id: import('./weather').WeatherId | import('./weather').TerrainId; turns: number } // météo ou terrain pour N tours
  | { kind: 'aura-mult'; amount: number } // multiplie l'Aura actuelle
  | { kind: 'degats-aura'; mult: number; consume?: boolean } // inflige Aura × mult dégâts (consomme l'Aura sauf consume: false)
  | { kind: 'aura-protection'; mult: number } // convertit l'Aura en Protection
  | { kind: 'degats-pv-perdus'; amount: number; per: number } // + 1 dégât par tranche de `per` PV perdus
  | { kind: 'tout-ou-rien' } // inflige des dégâts égaux à ses PV, puis tombe à 1 PV
  | { kind: 'copie' } // rejoue la dernière carte jouée
  | { kind: 'soin'; amount: number }
  | { kind: 'casse-protection' } // retire la Protection de la cible
  | { kind: 'metronome' } // joue l'effet d'une carte du personnage au hasard
  | { kind: 'pouvoir'; power: PowerId; amount: number }
  | { kind: 'statut-mult'; status: StatusId; mult: number; on: 'cible' | 'tous' } // multiplie un statut déjà posé
  | { kind: 'ajoute-carte'; from: 'tous' | 'neutre'; count: number; free?: boolean } // ajoute des cartes au hasard dans la main (pour ce combat)
  | { kind: 'bebe-attaque'; times: number; status?: StatusId; stacks?: number } // le Bébé Kangourex attaque tout de suite (et peut infliger un statut)
  | { kind: 'protection-par-statut'; status: StatusId; mult: number } // Protection = statut de la cible × mult
  | { kind: 'protection-aura'; per: number } // Protection +1 par tranche de « per » Aura (l'Aura n'est pas consommée)
  | { kind: 'protection-par-soi'; status: StatusId; mult: number } // Protection = ton propre statut × mult (Rage)
  | { kind: 'declenche-poison' } // le Poison de chaque ennemi agit tout de suite
  | { kind: 'etincelle'; amount: number } // gagne des Étincelles (skin chromatique)
  | { kind: 'chroma-main'; count: number; siChroma?: boolean } // des cartes au hasard de la main deviennent chromatiques
  | { kind: 'brise'; protection: Effect[]; lumiere: Effect[]; mur?: 'mur-protection' | 'mur-lumiere' } // Brisé : brise le mur le plus usé (ou celui indiqué), effet selon le mur
  | { kind: 'brise-tout'; protection: Effect[]; lumiere: Effect[] } // brise tous tes murs : chaque mur brisé déclenche son effet
  | { kind: 'selon-mur'; protection: Effect[]; lumiere: Effect[] } // effet de chaque mur actif, sans le briser
  | { kind: 'prolonge-murs'; amount: number } // tes murs durent N tours de plus
  | { kind: 'degats-murs'; per: number } // dégâts = N × tours restants de tes murs
  | { kind: 'mur-manquant' } // pose le mur qui te manque (Mur Protection si tu n'en as aucun)
  | { kind: 'copie-protection' } // Dépit (Munja) : gagne la Protection annoncée par l'intention de l'ennemi ciblé
  | { kind: 'mur'; mur: 'mur-protection' | 'mur-lumiere' } // active un mur pendant 5 tours (7 avec Lumargile)
  | { kind: 'ameliore-main' } // les cartes en main sont améliorées pour ce combat
  | { kind: 'purge' } // le lanceur perd tous ses statuts négatifs
  | { kind: 'ouvre-cadeau' } // Munja Noël : Cadeau (carte de la Hotte améliorée, dégâts, soin de l'ennemi ou Charbon)
  | { kind: 'ouvre-cadeaux-main' } // Nuit de Noël : ouvre tous les Cadeaux de la main
  | { kind: 'ajoute-cadeaux'; count: number }
  | { kind: 'ruban' } // Ruban Doré : le prochain Cadeau ne peut pas mal tourner
  | { kind: 'sage'; nice?: number; naughty?: number } // compte sage / turbulent
  | { kind: 'point-noel'; side: 'sage' | 'turbulent' } // choix de la Liste du Père Noël
  | { kind: 'depit-noel' }
  | { kind: 'equinoxe' } // Évoli Éclipse : la prochaine carte du tour compte comme Solaire et Lunaire // Dépit de Mère Noël : protection (sage) ou dégâts (turbulent) égaux à l'intention de la cible
  | { kind: 'liste-noel' }
  | { kind: 'retire-charbon' }
  | { kind: 'etoile' } // allume l'Étoile (+3 Attaque, une fois par combat)
  | { kind: 'gel-degats'; amount: number } // dégâts à chaque ennemi gelé
  | { kind: 'epuise-main-pioche' } // épuise la main, pioche autant
  | { kind: 'choix-epuisee'; free?: boolean } // reprends une carte épuisée de ton choix
  | { kind: 'mues-doubles' } // Éclosion Ninjask : les Mues comptent double pour l'Attaque jusqu'à la fin du tour
  | { kind: 'perd-statut'; status: StatusId } // le lanceur perd tout ce statut (consomme la Rage / l'Élan)
  | { kind: 'pioche-par-soi'; status: StatusId; per: number } // pioche 1 carte par tranche de « per » points de ton statut
  | { kind: 'soin-par-statut'; status: StatusId; mult: number } // soin = statut de la cible × mult
  | { kind: 'detonation'; status: StatusId; per: number; garde?: number; paSi?: number } // consomme le statut de la cible : dégâts = statut × per ; paSi : +1 PA si plus de paSi points consommés
  | { kind: 'inspiration' } // Inspiration (Quelorior) : au prochain tour, chaque carte jouée est jouée deux fois
  | { kind: 'choix-type'; count: number } // Don Ancestral (Mew) : choisis un type, crée autant de cartes de ce type, gratuites ce tour
  | { kind: 'statut-par-soi'; status: StatusId; from: StatusId } // applique à la cible autant de « status » que ton « from » (Détonation Arcanine : Brûlure = Élan)
  | { kind: 'propage-statut'; status: StatusId } // copie le statut de la cible sur tous les autres ennemis
  | { kind: 'pioche-si-statut'; status: StatusId; amount: number } // pioche si la cible a ce statut
  | { kind: 'protection-par-bebe'; mult: number } // Protection = Puissance du Bébé × mult
  | { kind: 'bebe-perd-pv'; amount: number } // le Bébé perd des PV (Kangourex gagne de la Rage), sans le mettre K.O.
  | { kind: 'degats-prot-bebe'; mult: number; consume: boolean } // dégâts = Protection du Bébé × mult
  | { kind: 'double-prot-bebe' } // double la Protection du Bébé
  | { kind: 'reve'; count: number } // copies Rêve de cartes de ta pioche : valeurs doublées, disparaissent en fin de tour
  | { kind: 'foulard-coup' } // compte comme une attaque de plus sur la cible pour le Foulard Rose
  | { kind: 'bebe-garde' } // le Bébé attire toutes les attaques ennemies ce tour-ci
  | { kind: 'bebe-vers-joueur' } // tu gagnes autant de Protection que le Bébé en a
  | { kind: 'bebe-puissance'; amount: number }
  | { kind: 'bebe-soin'; amount: number } // soigne le Bébé (le ramène s'il est K.O.)
  | { kind: 'bebe-pvmax'; amount: number }
  | { kind: 'bebe-protection'; amount: number }
  | { kind: 'joue-pioche'; count: number } // joue gratuitement les N cartes du dessus de la pioche (Atout)
  | { kind: 'argent'; amount: number } // gagne des Pokédollars (Jackpot)
  | { kind: 'permucoeur'; times?: number } // enchante au hasard une carte de la main, pour le reste de la run
  | { kind: 'multiplie-statut'; status: StatusId; mult: number } // multiplie le statut de la cible (Catalyse)
  | { kind: 'recharge'; amount: number } // au prochain tour, X PA de moins
  | { kind: 'trame'; trigger: string; fx: string[] } // Nœud Destin + : talent qui déclenche deux effets
  | { kind: 'ajoute-pioche'; id: string; count: number } // mélange des exemplaires d'une carte dans ta pioche (pour ce combat)
  | { kind: 'pioche-spectre'; count: number; block: number } // pioche ; chaque Âme ou carte Spectre piochée donne de la Protection
  | { kind: 'pioche-ame'; count: number; dmg: number } // pioche ; si une Âme arrive, dégâts à tous les ennemis
  | { kind: 'appat'; block: number } // Parc Safari : l'ennemi qui allait attaquer se met en défense (gagne `block` Protection)
  | { kind: 'baume' } // Plaine Obsidienne : apaise un Pokémon frénétique jusqu'à la fin du tour
  | { kind: 'choix-dessus' } // choisis une carte de ta pioche à mettre au-dessus
  | { kind: 'degats-differes'; amount: number; name?: string } // Prescience : dégâts au début de ton prochain tour
  | { kind: 'double-tisse' } // Fil Astral : la prochaine carte tissée a ses valeurs doublées
  | { kind: 'protection-contrecoup'; amount: number; per: number } // Carapace de Roc : Protection + par contrecoup évité ce combat
  | { kind: 'protection-enchant-main'; amount: number; per: number } // Voile Étoilé : Protection + par carte enchantée en main
  | { kind: 'pioche-enchant-main'; max: number } // Tapisserie Céleste : pioche 1 carte par carte enchantée en main
  | { kind: 'double-enchant' } // Toile Onirique : la prochaine carte enchantée a ses valeurs doublées
  | { kind: 'epuise-main'; perCard: number } // Lame du Néant : épuise la main, dégâts par carte épuisée
  | { kind: 'epuise-choix'; count: number; draw?: number } // Munja : choisis des cartes de ta main à épuiser (puis pioche)
  | { kind: 'echange-epuisement'; count: number; back?: number } // Tour de Magie : une carte de la main contre une carte épuisée au hasard
  | { kind: 'epuise-defausse'; count: number; block: number } // Rancune : choisis jusqu'à X cartes de ta défausse à épuiser
  | { kind: 'epuise-defausse-hasard'; count: number } // Croix Fantôme : épuise une carte au hasard de ta défausse
  | { kind: 'mue-si-multi'; amount: number } // Reflet : Mue si la cible prépare une attaque à plusieurs coups
  | { kind: 'onde-folie'; pct: number } // Onde Trouble : la cible annule son attaque et s'en inflige une partie
  | { kind: 'protection-par-malediction'; per: number } // Protection par malédiction dans ton deck
  | { kind: 'ajoute-malediction'; count: number; to: 'pioche' | 'main' | 'defausse' } // malédictions au hasard (pour ce combat)
  | { kind: 'malediction-permanente'; count: number } // malédictions au hasard ajoutées à ton deck pour de bon
  | { kind: 'malediction-en-carte' } // chaque malédiction de ta main devient une carte de Munja au hasard, gratuite ce tour
  | { kind: 'purge-maledictions'; block: number } // épuise toutes les malédictions du combat, Protection par carte
  | { kind: 'ceinture-force' } // récupère la Ceinture Force pour ce combat
  | { kind: 'epuise-malediction'; count: number } // Poing Ombre : épuise une malédiction de ta main
  | { kind: 'rejoue-epuisees'; count: number } // Danse Macabre : rejoue les effets de cartes épuisées au hasard
  | { kind: 'copie-imitee' } // Copie Conforme : une copie de la dernière carte imitée
  | { kind: 'pioche-si-imite'; count: number } // Faux-Semblant : pioche si une carte s'est transformée ce tour
  | { kind: 'machination' } // gagne l'écart d'Attaque si la cible en a plus que toi
  | { kind: 'vol-bonus' } // Larcin Sournois : vole les bonus d'Attaque et de Défense de la cible
  | { kind: 'retour-baton' } // inflige les dégâts de l'attaque prévue par la cible
  | { kind: 'permutation' } // échange tes statuts et bonus avec ceux de la cible
  | { kind: 'metamorphe'; count?: number } // capacités imitées en plus
  | { kind: 'role' }
  | { kind: 'prot-deguise'; amount: number; bonus: number } // Protection, plus si Zorua est déguisé
  | { kind: 'defausse-choix'; count: number } // choisis des cartes de ta main à défausser
  | { kind: 'cherche-imposteur' } // pioche une carte Imposteur
  | { kind: 'ames-trio'; to: 'main' | 'pioche' } // Caninos Lanterne : une Âme Ardente, une Maudite et une Gardienne
  | { kind: 'ajoute-main'; id: string; count: number } // ajoute des cartes en main
  | { kind: 'ajoute-bad-egg'; count: number } // Porygon : des Bad Eggs au hasard en main, gratuits pour le combat
  | { kind: 'reglitch' } // Mew Glitch : les cartes glitchées de ta main sont tirées à nouveau
  | { kind: 'glitch-fige' } // Mew Glitch : les cartes glitchées de ta main gardent leur version jusqu'à la fin du combat
  | { kind: 'glitch-copie' } // Mew Glitch : copie (même version) de la carte glitchée la moins chère de ta main
  | { kind: 'glitch-hasard'; count: number } // Mew Glitch : N cartes au hasard de tout le jeu, glitchées, en main
  | { kind: 'kaleidoscope' } // toutes les cartes de ta main comptent comme des copies ce tour
  | { kind: 'plagiat' } // la prochaine transformation met aussi une copie dans la défausse
  | { kind: 'prot-par-imposteur'; per: number } // Protection par carte Imposteur en main
  | { kind: 'souvenir-vole' } // une copie d'une carte de ta défausse en main
  | { kind: 'echange-pioche' } // une carte de ta main contre une carte de la pioche, gratuite ce tour
  | { kind: 'vol-attaque'; amount: number } // vole de l'Attaque à la cible
  | { kind: 'retournement' } // les bonus d'Attaque et de Défense de la cible deviennent des malus
  | { kind: 'second-visage'; act?: boolean } // Zorua prend la forme de la cible (combat, ou acte avec act)
  | { kind: 'masque-use' } // les capacités imitées en main sont gratuites ce tour
  | { kind: 'grand-final' } // joue gratuitement les capacités imitées en main
  | { kind: 'doublure-scene' } // la prochaine capacité imitée jouée ce tour est jouée deux fois
  | { kind: 'prot-si-statut'; status: StatusId; amount: number } // Protection si la cible a ce statut
  | { kind: 'statut-si-attaque'; status: StatusId; stacks: number } // statut si la cible prépare une attaque
  | { kind: 'relance-intention' } // la cible change d'intention
  | { kind: 'nuit-noire' } // les ennemis sous Tourmente ratent leur prochaine attaque // prend le type de la cible jusqu'à la fin du tour
  | { kind: 'perte-pv-pct'; pct: number } // perd X % de ses PV max (Garde Mystik : rien pour Munja)
  | { kind: 'recupere-epuisee'; count: number } // des cartes épuisées au hasard reviennent en main
  | { kind: 'mue-differee'; amount: number } // Ténacité : Mue au prochain tour s'il n'y a plus de carte Mue en pioche ni en défausse
  | { kind: 'hantise'; count: number } // Hantise : des cartes épuisées au hasard reviennent dans la pioche, plus une malédiction
  | { kind: 'protection-par-epuisee'; per: number } // Hurlement d'Outre-Tombe
  | { kind: 'copie-epuisement'; count: number } // ajoute des copies de cette carte aux cartes épuisées
  | { kind: 'epuise-statuts'; burn: number; dmg?: number } // Feu Follet : épuise les Statuts et Malédictions de la main, Brûlure par carte
  | { kind: 'lien-destin'; min: number } // Lien du Destin : la cible tombe à 1 PV s'il y a assez de cartes épuisées
  | { kind: 'pole'; id: 'charge' | 'si' | 'x2' | 'decharge' | 'prot' | 'court'; p?: 'plus' | 'moins'; n: number; on?: 'tous'; fx?: Effect[] } // Duo : charges + et − (Court-circuit)
  | { kind: 'si-relais'; fx: Effect[] } // Duo : effets bonus si la carte a déclenché un Relais
  | { kind: 'duo-inversion' } // Duo : échange les PV de Posipi et Négapi
  | { kind: 'duo-relais' } // Duo : fait passer le partenaire en première ligne
  | { kind: 'duo-soin'; amount: number } // Duo : soigne le partenaire en retrait
  | { kind: 'epine-tour'; amount: number } // Épine pour ce tour seulement
  | { kind: 'clone'; amount: number } // Protection persistante (ne se dissipe pas en début de tour)
  | { kind: 'lance-soleil'; amount: number } // X dégâts à tous les ennemis au début du prochain tour (tout de suite au soleil)
  | { kind: 'affaiblit'; amount: number } // la cible a X Attaque de moins pour ce tour
  | { kind: 'gribouille'; enchant: boolean; tag?: boolean } // copie la capacité de l'ennemi ciblé : elle rejoint le deck (enchantée si amélioré)
  | { kind: 'invocation'; amount: number } // le Bébé gagne X PV max et X PV ; s'il est K.O., il revient avec X PV
  | { kind: 'bebe-furie'; bonus: number } // le Bébé attaque 1 fois + 1 fois par attaque du Bébé déjà faite ce tour (+ bonus)
  | { kind: 'adaptable' } // Évoli : déclenche l'effet Adaptable (selon l'évolution)
  | { kind: 'protection-par-pioche'; per: number; base?: number } // Évoli : Protection par carte piochée pendant le tour
  | { kind: 'adaptable-main' } // Cœur Adaptable : les cartes de ta main gagnent Adaptable pour ce combat
  | { kind: 'soigne-statut' } // retire un de tes statuts négatifs
  | { kind: 'atout-evolutif' } // déclenche l'effet Adaptable de chacune des 8 évolutions
  | { kind: 'execute-rancoeur' } // exécute tout de suite les ennemis dont la Rancœur dépasse les PV
  | { kind: 'souvenir' } // le Bébé tombe K.O. : ses PV sont infligés à tous les ennemis et donnés en Protection
  | { kind: 'protection-pv-bebe'; mult: number } // Protection = PV actuels du Bébé × mult
  | { kind: 'protection-cible' } // gagne autant de Protection que la cible en a
  | { kind: 'soin-cible'; amount: number } // soigne aussi la cible
  | { kind: 'double-jeu'; amount: number } // les N prochaines cartes jouées le sont 2 fois
  | { kind: 'fuite' } // les ennemis s'enfuient : fin du combat sans récompense (pas contre un gardien)
  | { kind: 'fin-tour' } // termine le tour du joueur
  | { kind: 'concentration'; amount: number } // Mitra-Poing
  | { kind: 'auto-degats'; amount: number } // le lanceur subit ces dégâts (la Protection compte)
  | { kind: 'consomme-aura'; amount: number }
  | { kind: 'prochaine-gratuite' } // Grande Éclipse : la prochaine carte jouée est gratuite
  | { kind: 'si'; cond: SiCond; fx: Effect[] } // effets bonus sous condition
  | { kind: 'prolonge-dynamax'; amount: number } // le Dynamax dure X tours de plus
  | { kind: 'pioche-gratuite'; amount: number } // pioche ; les cartes piochées coûtent 0 ce tour
  | { kind: 'temps-arrete' } // Hurle-Temps copié : les ennemis passent leur prochain tour (une fois par combat)
  | { kind: 'statut-hasard'; status: StatusId; stacks: number } // applique un statut à un autre ennemi au hasard
  | { kind: 'type-dernier' }
  | { kind: 'mega-quelorior' } // Méga-Évolution copiée : Quelorior méga-évolue pour le combat
  | { kind: 'tag-main' }
  | { kind: 'recupere-defausse'; count: number; free?: boolean } // Recyclage (tag Kaki) : reprends des cartes de ta défausse en main // Fresque Murale : ajoute une couleur à une carte de ta main, pour toute la run
  | { kind: 'perte-argent'; amount: number } // malédiction Dette : tu perds des Pokédollars
  | { kind: 'defausse-hasard'; count: number }
  | { kind: 'champion'; id: string; n: number }
  | { kind: 'zeraora'; id: string; n: number; fx?: Effect[] }
  | { kind: 'brindibou'; id: string; n: number; fx?: Effect[] }
  | { kind: 'neutre'; id: string; n: number }
  | { kind: 'cremy'; id: string; n: number; o?: string; fx?: Effect[] }; // effets uniques des cartes de Champion (Tournoi) // malédiction Amnésie : défausse des cartes au hasard // Couleur Caméléon copiée : prend le type de ta dernière carte jusqu'à la fin du tour

export type Keyword = 'epuisee' | 'conservee' | 'ephemere' | 'innee' | 'injouable' | 'echo' | 'eternelle' | 'imposteur' | 'glitchee' | 'adaptable' | 'lunaire' | 'solaire';

export type CardCategory = 'attaque' | 'technique' | 'talent' | 'statut';
export type Rarity = 'depart' | 'commune' | 'peu-commune' | 'rare' | 'legendaire';

export interface CardDef {
  /** Arme de la Destinée : nombre de Pokémon mis K.O. (ses valeurs grandissent à chaque K.O.). */
  destinee?: number;
  /** Carte corrompue par MissingNo. : coût, valeurs et statuts tirés au hasard à chaque pioche. */
  glitch?: boolean;
  /** Bad Egg : fusion de deux cartes au nom glitché (Porygon, Pension corrompue). */
  badEgg?: boolean;
  id: string;
  name: string;
  character: CharacterId | 'normal';
  pokeType: PokeType;
  category: CardCategory;
  /** Enchantements empilés (Tisserand de Soie Astrale), du plus ancien au plus récent. */
  enchants?: string[];
  /** Carte copiée par Gribouille : nom du Pokémon d'origine. */
  copiedFrom?: string;
  rarity: Rarity;
  cost: number;
  target: Target;
  effects: Effect[];
  keywords?: Keyword[];
  /** Conditions pour jouer la carte. */
  requires?: { block?: number; aura?: number; notBoss?: boolean; asleep?: boolean; mur?: boolean; mue?: boolean; seule?: boolean; premiere?: boolean };
  /** Peut aussi être jouée endormi (Mew Onirique). */
  sleepOk?: boolean;
  /** Cartes de gardien : effet subi quand on la pioche. */
  onDraw?: Effect[];
  /** Illustration d'une autre carte (cartes fusionnées à la Pension). */
  artName?: string;
  /** Carte fusionnée : les deux cartes d'origine. */
  fusion?: [string, string];
  /** Enchantement du Marché noir (id). */
  enchant?: string;
  /** Duo : carte de Posipi ou de Négapi (aucune = carte Duo). */
  duoSide?: DuoSide;
  /** Carte d'une évolution d'Évoli : proposée seulement à cette forme. */
  eeveeForm?: EeveeEvo;
  /** Peau Féerique : attaque Normal devenue Fée (+25 %). */
  peauFeerique?: boolean;
  /** Toile de Quelorior : copie d'une capacité signature d'ennemi (cadre graffiti néon). */
  copiedSignature?: boolean;
  /** Puissance Cachée copiée : un type au hasard à chaque pioche. */
  typeHasard?: boolean;
  /** Carte Rêve (Mew Onirique) : illustration teintée de rose pâle. */
  dream?: boolean;
  /** Bonus d'une capacité signature copiée par Quelorior (affiché en infobulle). */
  copyBonus?: string;
  /** Tag de Quelorior (skin Tagueur de Rue) : effet de tissage ajouté, contour de la couleur du tag. */
  tag?: string;
  /** Toutes les couleurs de tag de la toile (dans l'ordre où elles ont été posées). */
  tags?: string[];
  /** Carte réservée à un skin (proposée seulement quand on le porte). */
  skin?: string;
  /** Carte de Multipi (Duo fusionné par le Pointeau ADN) : cadre violet, proposée seulement après la fusion. */
  duoFusion?: boolean;
  /** Coût X : dépense tous les PA restants ; les valeurs des effets sont multipliées par X (le nombre de coups si la carte frappe plusieurs fois). */
  xCost?: boolean;
  /** Carte chromatique (contour arc-en-ciel) : valeurs doublées. */
  chroma?: boolean;
  /** Carte Téracristallisée (Bosquet Tagué) : son type a changé pour la run (identifiant « tera:<type>:<carte> »). */
  tera?: PokeType;
  /** Capacité Dynamax (La Nuit Noire) : une attaque transformée pendant le Dynamax du joueur. */
  dynamax?: boolean;
  /** Carte « full art » : l'illustration remplit toute la carte (src/assets/cartes/full/<id>.webp). */
  fullArt?: boolean;
  /** Carte spéciale : jamais proposée en récompense ni en boutique (condition d'obtention unique, à venir). */
  special?: boolean;
  /** Version améliorée (Centre Pokémon). */
  /** Coûte 0 si un ennemi a ce statut (Illusion Ultime). */
  freeIfEnemyStatus?: StatusId;
  /** Zeraora : coûte 0 avec au moins ce Courant. */
  freeIfCourant?: number;
  /** Brindibou : effets quand la carte est défaussée par Observer. */
  onObserve?: Effect[];
  /** Imposteur (Zorua) : la copie est améliorée, et/ou d'autres copies vont dans la pioche. */
  imposteur?: { upgraded?: boolean; extraToDraw?: number; block?: number; discount?: number; boost?: { status: StatusId; stacks: number }; inflict?: { status: StatusId; stacks: number } };
  /** Effets déclenchés quand cette carte est épuisée (Munja). */
  onExhaust?: Effect[];
  upgrade: Partial<Pick<CardDef, 'cost' | 'effects' | 'keywords' | 'imposteur'>>;
}

/** Une carte dans un deck : une définition + son état. */
export interface Card {
  uid: number;
  defId: string;
  upgraded: boolean;
}

export interface CharacterDef {
  id: CharacterId;
  name: string;
  /** N° Pokédex de chaque stade d'évolution. */
  dex: number[];
  types: PokeType[];
  maxHp: number;
  talent: { name: string; text: string };
  starterDeck: string[];
  /** Objet tenu de départ (id dans data/relics.ts). */
  starterRelic?: string;
  /** Évolutions au début des actes : nouveau sprite, nom, types et PV max en plus. */
  evolutions?: { act: number; dex: number; name: string; types: PokeType[]; hp: number }[];
  /** Méga-Évolution : avec la Méga-Gemme tenue, au début de chaque combat. */
  mega?: { stone: string; dex: number; name: string; types: PokeType[]; fromAct: number };
}

/** Apparence du Pokémon joué à un moment de la run (stade d'évolution). */
export interface Form { dex: number; name: string; types: PokeType[] }

export type IntentKind = 'attaque' | 'defense' | 'boost' | 'handicap' | 'recharge' | 'inconnu';

export interface EnemyMove {
  id: string;
  name: string;
  /** Miroir Originel (Arceus) : la carte du joueur copiée (et si elle est améliorée). */
  mirrorOf?: string;
  mirrorUp?: boolean;
  /** Champion : une de TES cartes qu'il copie (Gène Ancestral de Mew, Gribouille de Quelorior). */
  copied?: boolean;
  weight: number;
  intent: IntentKind;
  /** Type de l'attaque (pour les dégâts). */
  pokeType?: PokeType;
  damage?: number;
  hits?: number;
  block?: number;
  /** Statut posé sur soi. */
  selfStatus?: { status: StatusId; stacks: number };
  /** Statut posé sur le joueur. */
  playerStatus?: { status: StatusId; stacks: number };
  /** Capacité exclusive d'un gardien (carte dorée). */
  signature?: boolean;
  /** Déclenche une météo ou un terrain (5 tours). */
  meteo?: import('./weather').WeatherId | import('./weather').TerrainId;
  /** Ajoute des cartes de gardien dans le deck du joueur pour ce combat. */
  addCards?: { id: string; count: number; to: 'pioche' | 'defausse' | 'main' };
  /** Ignore la Protection du joueur. */
  pierce?: boolean;
  /** Protection, soin et statut sur soi vont à un allié encore debout (Lumivole soutient Muciole). */
  ally?: boolean;
  /** Appelle un allié (id d'ennemi), au plus `max` en même temps. */
  summon?: { id: string; max: number };
  /** Épuise des cartes au hasard du joueur (main, défausse puis pioche), montrées à l'écran. */
  discard?: number;
  /** Se soigne. */
  heal?: number;
  /** Carte Talent d'un Pokémon sauvage : active ce talent pour le combat. */
  talent?: import('../data/enemy-openers').EnemyTalentId;
  /** Draine : récupère la moitié des dégâts infligés (Méga-Sangsue, Vampirisme…). */
  drain?: boolean;
  /** Contrecoup : perd ces PV après l'attaque (Bélier, Fracass'Tête…). */
  recoil?: number;
  /** Dégâts en plus à chaque nouvelle utilisation pendant le combat. */
  escalate?: number;
  /** Jackpot (Persian du Boss) : dégâts en plus par tranche de 10 ₽ que tu as. */
  perMoney?: number;
  /** Tranche de ₽ pour perMoney (10 par défaut). */
  moneyStep?: number;
  /** Copie par le joueur (Quelorior…) : dégâts par tranche de 50 ₽ (perMoney par défaut). */
  copyPerMoney?: number;
  /** Puissance Cachée (Zarbi) : un type tiré au hasard à chaque utilisation. */
  randomType?: boolean;
  /** Copiée par Quelorior, elle frappe tous les ennemis (Onde Originelle). */
  aoeCopie?: boolean;
  /** Ajoute encore l'Attaque (Gladius Maximus) ou la Défense (Aegis Maxima) du lanceur aux dégâts. */
  bonusAttaque?: boolean;
  bonusDefense?: boolean;
  /** Mordudor : s'enfuit (avec la carte volée). */
  flee?: boolean;
  /** Monde Glitché : attaque glitchée (type, puissance et effet tirés au hasard). */
  glitch?: boolean;
  /** Illustration propre (nom de fichier), quand le nom affiché est partagé ou déformé (Mewtwo Corrompu). */
  art?: string;
  /** Méga-Évolution : nouveau nom et sprite, et Défense en plus (l'Attaque passe par selfStatus). */
  mega?: { name: string; sprite: string; defense: number };
}

export type GimmickId =
  | 'venin-tenace' | 'cuirasse' | 'ailes' | 'reine' | 'boule-de-neige' | 'clair-de-lune' | 'regard-royal' | 'sol-brulant'
  | 'mur-roc' | 'decharge' | 'multiecaille' | 'tempete-sable' | 'air-lock' | 'torche' | 'teravolt' | 'turbobrasier' | 'distorsion' | 'fantome-inconnu' | 'miroir-originel' | 'champion' | 'pression' | 'double-tete' | 'glaciation'
  | 'mer-primaire' | 'dynamax' | 'lame-indomptable' | 'bouclier-tenace' | 'orichalque' | 'moteur-hadron' | 'deguisement'
  | 'prisme-armure' | 'criniere-couchant' | 'ailes-aurore' | 'revenant' | 'voleur' | 'corps-en-or' | 'corrompu'
  | 'motif-changeant' | 'mega-evolution' | 'renaissance' | 'nemesis'
  | 'troupeau' | 'decalquage' | 'frenetique' | 'rassemblement' | 'forme-parfaite' | 'eternatos' | 'infinimax';

export interface EnemyDef {
  id: string;
  name: string;
  dex: number;
  types: PokeType[];
  hp: [number, number];
  moves: EnemyMove[];
  /** Ordre fixe des actions (ids de moves), répété en boucle : remplace le tirage au hasard. */
  pattern?: string[];
  /** Action forcée au premier tour (Méga-Évolution de Taupiqueur), puis tirage normal. */
  opener?: string;
  /** Seconde phase quand les PV passent sous une fraction des PV max. */
  phase2?: { below: number; name: string; pattern: string[]; selfStatus?: { status: StatusId; stacks: number }; block?: number;
    /** Transformation (Necrozma) : nouveau nom, sprite, types et talent. */
    transform?: { name: string; sprite: string; types: PokeType[]; gimmick: { id: GimmickId; name: string; text: string } } };
  /** Classe CSS du sprite (ex. « primal » pour Dialga Primal). */
  look?: string;
  /** Fichier de sprite différent du n° du Pokédex (formes de Zarbi : « 201-b »). */
  sprite?: string;
  /** Talent propre à un gardien. */
  /** Agit même endormi (un futur gardien Ronflex…). */
  actsAsleep?: boolean;
  gimmick?: { id: GimmickId; name: string; text: string };
  /** Némésis (Ascension 20) : gardien qui contre ce Pokémon jouable. */
  nemesis?: CharacterId;
}

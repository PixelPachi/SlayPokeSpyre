import { TRIGGERS, trameFx } from '../data/tissage';
import { championFxText } from '../core/combat/effects/champion';
import { zeraoraFxText } from '../core/combat/zeraora';
import { brindibouFxText } from '../core/combat/brindibou';
import { neutresPlusText } from '../core/combat/neutres-plus';
import { cremyFxText, recetteText, sweetTipAttr } from '../core/combat/cremy';
import { CREMY_SKINS, currentCreme, currentCremySkin, ornMasc, ornShort, ORNS, setCremySkin, type OrnId } from '../data/cremy';
import { adaptableText } from '../data/evoli';
import { TERRAINS, WEATHER, isWeather } from '../core/weather';
// Textes et couleurs affichés à l'écran.
import type { CardDef, Effect, PowerId, StatusId } from '../core/model';
import { TYPE_LABELS, type PokeType } from '../core/types';

/** Noms des cartes Âme (créées en combat) pour les textes « Ajoute… ». */
const SOUL_NAMES: Record<string, string> = { 'can-ame': 'Âme', 'mun-ame': 'Âme', 'can-ame-ardente': 'Âme Ardente', 'can-ame-maudite': 'Âme Maudite', 'can-ame-gardienne': 'Âme Gardienne', 'mime-stalactite': 'Stalactite de Glace' };

export const TYPE_COLORS: Record<PokeType, string> = {
  normal: '#A8A77A', feu: '#EE8130', eau: '#6390F0', electrik: '#F7D02C', plante: '#7AC74C',
  glace: '#96D9D6', combat: '#C22E28', poison: '#A33EA1', sol: '#E2BF65', vol: '#A98FF3',
  psy: '#F95587', insecte: '#A6B91A', roche: '#B6A136', spectre: '#735797', dragon: '#6F35FC',
  tenebres: '#705746', acier: '#B7B7CE', fee: '#D685AD',
  inconnu: '#3a3546',
};

/** Code couleur des cartes de chaque personnage (les cartes communes restent grises). */
export const CHARACTER_COLORS: Record<string, string> = {
  riolu: '#3a7bd5', vipelierre: '#3f9f45', kangourex: '#8b6343', caninos: '#d6402b', mew: '#e57bb8', evoli: '#c8874a', quelorior: '#d9c08a', duo: '#e8c33a', mime: '#f08fb8', munja: '#b8965a', zorua: '#b0344e', zeraora: '#f2c230', porygon: '#e8578b', normal: '#8f8f8f',
};

export const STATUS_INFO: Record<StatusId, { label: string; color: string; text: (n: number) => string }> = {
  brulure: { label: 'Brûlure', color: '#ff7a2f', text: (n) => `Perd ${n} PV au début du tour et inflige 25 % de dégâts en moins. Baisse de 1 chaque tour.` },
  poison: { label: 'Poison', color: '#b45cd6', text: (n) => `Perd ${n} PV au début du tour. Baisse de 1 chaque tour.` },
  vampigraine: { label: 'Vampigraine', color: '#5fbf4a', text: (n) => `Perd ${n} PV au début du tour ; celui qui l'a posée récupère la moitié. Baisse de 1 chaque tour.` },
  paralysie: { label: 'Paralysie', color: '#f2cf2c', text: (n) => `Toi : 1 PA de moins au début de ton tour. Ennemi : inflige 25 % de dégâts en moins. Encore ${n} tour${n > 1 ? 's' : ''}.` },
  peur: { label: 'Peur', color: '#d94b4b', text: (n) => `Subit 25 % de dégâts en plus pendant ${n} tour${n > 1 ? 's' : ''}.` },
  confusion: { label: 'Confusion', color: '#c78bd9', text: (n) => `Lancer une attaque en étant confus inflige ${n} PV à soi-même. Disparaît deux tours après avoir été infligée.` },
  sommeil: { label: 'Sommeil', color: '#8fa7d9', text: (n) => `Endormi (encore ${n} tour${n > 1 ? 's' : ''} au plus) : un ennemi passe son tour et se réveille dès qu'il subit des dégâts ; toi, tu ne peux jouer que les cartes de sommeil (Ronflement, Blabla Dodo, Dévorêve, Cauchemar, Bâillement). Gardiens et dominants : ils agissent quand même, à −25 % de dégâts (pas cumulé avec la Brûlure ou la Paralysie).` },
  attaque: { label: 'Attaque', color: '#ff9b4a', text: (n) => `${n > 0 ? '+' : ''}${n} dégâts par coup.` },
  defense: { label: 'Défense', color: '#5aa5ff', text: (n) => `${n > 0 ? '+' : ''}${n} Protection par carte.` },
  tenace: { label: 'Tenace', color: '#ffd166', text: () => 'Ne peut pas tomber K.O. avant son prochain tour.' },
  attraction: { label: 'Attraction', color: '#ff6fb5', text: (n) => `Sous le charme : 1 chance sur 3 de ne pas agir. Encore ${n} tour(s).` },
  clone: { label: 'Clone', color: '#c9b8ff', text: (n) => `${n} Protection persistante : elle ne disparaît pas en début de tour, seulement quand elle est cassée.` },
  gel: { label: 'Gel', color: '#9fe3ff', text: (n) => `${n}/3. À 3 Gel, passe son tour (un gardien n'inflige que la moitié de ses dégâts).` },
  concentration: { label: 'Concentration', color: '#ff8a5c', text: (n) => `Au début du prochain tour, inflige ${n} dégâts… si aucun dégât n'est subi d'ici là.` },
  etourdi: { label: 'Étourdi', color: '#c9c9c9', text: () => 'Passe son prochain tour.' },
  abri: { label: 'Abri', color: '#9fe7a8', text: () => 'Le prochain coup subi est entièrement annulé.' },
  magma: { label: 'Magma', color: '#ff5a1f', text: (n) => `Perd ${n} PV au début de son tour (puis −1). Inflige 25 % de dégâts en moins et en subit 25 % de plus.` },
  rancoeur: { label: 'Rancœur', color: '#d23a5a', text: (n) => `À la fin de son tour, s’il lui reste moins de ${n} PV, il est exécuté. Ne diminue pas.` },
  maudit: { label: 'Maudit', color: '#5fd3ff', text: (n) => `Perd ${n} PV chaque fois que tu pioches une carte pendant ton tour. Diminue de 1 chaque tour.` },
  somnolence: { label: 'Somnolence', color: '#f2a7d8', text: (n) => `${n} Somnolence. Chaque Rêve joué en donne 1 ; à 5, Mew s’endort à son prochain tour (il ne joue que les Rêves et les cartes de sommeil), puis se réveille avec +2 PA et 2 cartes.` },
  rage: { label: 'Rage', color: '#e5484d', text: (n) => `${n} Rage. Kangourex en gagne 1 chaque fois qu’il perd des PV ; les cartes de Rage s’en servent.` },
  ligote: { label: 'Ligoté', color: '#c49a6c', text: (n) => `Perd ${6 * n} PV au début du tour (6 par cumul). Chaque cumul disparaît au bout de 3 tours.` },
  epine: { label: 'Épine', color: '#7fbf5a', text: (n) => `Chaque coup reçu d’un ennemi lui inflige ${n} dégât${n > 1 ? 's' : ''}. Dure tout le combat.` },
  'mur-protection': { label: 'Mur Protection', color: '#ffb36b', text: (n) => `Mur Protection : chaque coup que tu subis fait 5 dégâts de moins. Encore ${n} tour${n > 1 ? 's' : ''}.` },
  'mur-lumiere': { label: 'Mur Lumière', color: '#ffe98a', text: (n) => `Mur Lumière : chaque coup que tu subis fait 5 dégâts de moins. Encore ${n} tour${n > 1 ? 's' : ''}.` },
  affutage: { label: 'Charge', color: '#9d7bff', text: (n) => `Ta prochaine attaque inflige <b>${n}</b> dégâts de plus à chaque coup.` },
  etincelle: { label: 'Étincelles', color: '#ffe066', text: (n) => `${n}/5 — à 5 Étincelles, ta prochaine carte devient <b>chromatique</b> : ses dégâts, sa Protection, sa pioche, ses soins et ses statuts sont doublés.` },
  ratage: { label: 'Aveuglé', color: '#7a6bb0', text: () => 'Sa prochaine attaque échoue.' },
  leurre: { label: 'Leurre', color: '#c98bff', text: () => 'Sa prochaine attaque frappe un autre ennemi (ou lui-même s’il est seul).' },
  tourmente: { label: 'Tourmente', color: '#b0344e', text: (n) => `Inflige 25 % de dégâts en moins pendant ${n} tour${n > 1 ? 's' : ''}.` },
  'abri-total': { label: 'Abri total', color: '#8fd3ff', text: () => 'Les attaques ennemies sont annulées jusqu’à ton prochain tour. Épuisement éternel : la carte ne revient jamais des cartes épuisées.' },
  intangible: { label: 'Intangible', color: '#9b8cff', text: () => 'Les attaques et techniques ennemies passent à travers toi jusqu’à ton prochain tour.' },
  vitesse: { label: 'Vitesse', color: '#9fd6ff', text: (n) => `${n}/4 : à 4, elle est dépensée et ta prochaine carte à 1 PA est gratuite (et pioche 1 carte).` },
  mue: { label: 'Mue', color: '#d9c38c', text: (n) => `Annule la prochaine perte de PV (un cumul par coup qui passe la Protection). ${n} cumul${n > 1 ? 's' : ''}, ne disparaît que consommé.` },
  visee: { label: 'Visée', color: '#9be36b', text: (n) => `${n} Visée : ton prochain Tir avec une Flèche-Plume inflige ${n} dégâts de plus, puis la Visée retombe à 0.` },
  'anti-soin': { label: 'Anti-Soin', color: '#ff6a9a', text: (n) => `Ne peut plus se soigner ni gagner de Protection (${n} tour${n > 1 ? 's' : ''}).` },
  simple: { label: 'Rayon Simple', color: '#d8d8d8', text: (n) => n > 50 ? 'Son talent est annulé pour tout le combat.' : `Son talent est annulé (${n} tour${n > 1 ? 's' : ''}).` },
  'charge-plus': { label: 'Charge +', color: '#ff5a5a', text: (n) => `${n} charge(s) positive(s). Si l’ennemi reçoit aussi une Charge −, Court-circuit : 3 dégâts par charge.` },
  'charge-moins': { label: 'Charge −', color: '#4fa8ff', text: (n) => `${n} charge(s) négative(s). Si l’ennemi reçoit aussi une Charge +, Court-circuit : 3 dégâts par charge.` },
  arome: { label: 'Arôme', color: '#ffb3d9', text: (n) => `Les effets de tes sucreries gagnent ${n > 0 ? '+' : ''}${n} (sauf Trèfle et Ruban).` },
  saignement: { label: 'Saignement', color: '#c8322a', text: (n) => `Au début de son tour, s’il a une Flèche-Plume plantée, perd ${n} PV puis le Saignement baisse de 1. Sans Flèche plantée, il ne fait rien. Arracher la Flèche en 3 coups double le Saignement.` },
  cloue: { label: 'Clouée', color: '#c9a36b', text: (n) => `${n} Flèche${n > 1 ? 's' : ''}-Plume${n > 1 ? 's' : ''} plantée${n > 1 ? 's' : ''} : subit 25 % de dégâts en plus. 3 coups sur elle (ou un K.O.) font revenir une Flèche.` },
  courant: { label: 'Courant', color: '#ffe14a', text: (n) => `${n} Courant. Chaque carte jouée en donne 1 ; il retombe à 0 à la fin de ton tour. À 10 Courant, le Poing Plasma se forge (une fois par tour).` },
  marque: { label: 'Marque', color: '#ffc61a', text: (n) => `${n} Marque. Chaque fois que tu appliques des Marques (à n’importe quel ennemi), tous les ennemis marqués perdent autant de PV que leur Marque (la Protection ne compte pas). Ne disparaît pas.` },
  elan: { label: 'Élan', color: '#ffb84d', text: (n) => `Au début de ton prochain tour, gagne ${n} Protection. L’Élan est ensuite divisé par deux à la fin de ton tour.` },
};

export const POWER_INFO: Record<PowerId, { label: string; text: (n: number) => string }> = {
  'glitch-amplifie': { label: 'Erreur Fatale', text: (n) => `Tes cartes Glitchées tirent leurs valeurs entre 1 et ${2 + n} fois leur valeur normale (au lieu de 2 fois), et jusqu’à ${4 + n} coups.` },
  'brin-plumage': { label: 'Plumage Spectral', text: (n) => `Au début de ton tour, ${n > 1 ? `${n} Plumes Spectrales arrivent` : 'une Plume Spectrale arrive'} en main.` },
  'crem-recette': { label: 'Recette de la Maison', text: () => recetteText(currentCreme()) },
  'crem-voile-aroma': { label: 'Voile Aroma', text: (n) => `Chaque sucrerie dégustée donne ${3 * n} Protection.` },
  'crem-boucle': { label: 'Boucle Sucrée', text: (n) => `À la fin de ton tour, l’effet posé de ta première sucrerie se déclenche ${n} fois de plus.` },
  'crem-montee': { label: 'Crème Montée', text: (n) => `Au début de ton tour, pose ${n > 1 ? `${n} sucreries` : 'une sucrerie'} au hasard.` },
  'crem-double': { label: 'Double Crème', text: (n) => `La première carte de chaque tour est jouée deux fois${n > 1 ? ` (×${n})` : ''}.` },
  'crem-constellation': { label: 'Constellation', text: () => 'Tes Étoiles frappent tous les ennemis.' },
  'duo-surcharge-polaire': { label: 'Surcharge Polaire', text: (n) => `Tes Courts-circuits infligent ${3 + 2 * n} dégâts par charge.` },
  'duo-champ-plus': { label: 'Champ Plus', text: (n) => `Au début de ton tour, ${n} Charge + à tous les ennemis.` },
  'duo-moins-absolu': { label: 'Moins Absolu', text: (n) => `Chaque Court-circuit te donne ${3 * n} Protection.` },
  'crem-aura-sucree': { label: 'Aura Sucrée', text: (n) => `Au début de ton tour, gagne ${n} Arôme.` },
  'crem-four-bois': { label: 'Four à Bois', text: (n) => `Chaque carte qui sort du four te donne ${4 * n} Protection.` },
  'crem-grand-four': { label: 'Grand Four', text: () => 'Les cartes qui sortent du four sont gratuites ce tour.' },
  'wag-zen': { label: 'Jardin Zen', text: (n) => `À la fin de ton tour, si tu as 3 sortes de sucreries posées ou plus, gagne ${4 * n} Protection.` },
  'wag-maitre': { label: 'Maître de Thé', text: (n) => `Chaque Cérémonie du Thé donne aussi ${n} Arôme pour le tour.` },
  'wag-voie': { label: 'Voie du Thé', text: () => 'La Cérémonie du Thé se déclenche à chaque fois que tu dégustes 3 nouvelles sortes de sucreries, sans limite par tour.' },
  'choc-temperage': { label: 'Tempérage', text: (n) => `Chaque sucrerie dégustée donne ${2 * n} Protection.` },
  'choc-maitre': { label: 'Maître Chocolatier', text: (n) => `Au début de ton tour, pose ${n > 1 ? `${n} sucreries` : 'une sucrerie'} au hasard.` },
  'choc-chocolaterie': { label: 'La Chocolaterie', text: (n) => `Tes pralinés posent ${n + 1} sucreries au lieu d’une.` },
  'crem-chef': { label: 'Chef Pâtissier', text: (n) => `Au début de ton tour, enfourne ${n > 1 ? `${n} cartes` : 'une carte'} de ta main au hasard.` },
  'crem-piece-montee': { label: 'Pièce Montée', text: (n) => `Perd ${n} Arôme au début de ton tour.` },
  'brin-concentration': { label: 'Œil de Lynx', text: (n) => `Au début de ton tour, gagne ${n} Visée.` },
  'brin-vol-plane': { label: 'Vol Plané', text: (n) => `Au début de ton tour, Observe ${2 * n}.` },
  'brin-tisse-ombre': { label: 'Tisse Ombre', text: (n) => `Chaque Tir avec une Flèche-Plume crée ${n > 1 ? `${n} Plumes Spectrales` : 'une Plume Spectrale'}.` },
  'brin-retour': { label: 'Retour de Flèche', text: (n) => `Chaque Flèche-Plume qui revient donne ${3 * n} Visée.` },
  'brin-vision-nocturne': { label: 'Vision Nocturne', text: (n) => `Chaque carte défaussée par Observer donne ${n} Visée.` },
  'bhi-plumes-sang': { label: 'Plumes Barbelées', text: (n) => `Tes Plumes Écarlates infligent ${n} Saignement de plus.` },
  'bhi-instinct': { label: 'Instinct du Chasseur', text: (n) => `Chaque Flèche arrachée en 3 coups : ${n > 1 ? `${n} Plumes Écarlates arrivent` : 'une Plume Écarlate arrive'} en main.` },
  'bhi-sang-tenace': { label: 'Sang Tenace', text: () => 'Le Saignement des ennemis ne baisse plus.' },
  'bhi-voie': { label: 'Voie de l’Archer d’Hisui', text: () => 'Le Saignement agit même sans Flèche plantée, et deux fois avec.' },
  'brin-plumes-aiguisees': { label: 'Plumes Aiguisées', text: () => 'Tes Plumes Spectrales arrivent améliorées.' },
  'peur-terrifiante': { label: 'Aura Terrifiante', text: (n) => `Les ennemis sous Peur subissent ${25 + 25 * n} % de dégâts en plus (au lieu de 25 %).` },
  'zer-reacteur': { label: 'Réacteur Plasma', text: (n) => `Au début de chaque tour, gagne ${n} Courant.` },
  'zer-champ-magnetique': { label: 'Champ Magnétique', text: (n) => `Chaque attaque jouée applique ${n} Marque à sa cible.` },
  'zer-traqueur': { label: 'Instinct Traqueur', text: (n) => `Au début de chaque tour, applique ${n} Marque à un ennemi au hasard.` },
  'zer-danse-plasma': { label: 'Danse Plasma', text: (n) => `Chaque fois que ton Courant atteint un multiple de 5, inflige ${n} dégâts à tous les ennemis.` },
  'zer-appel-plasma': { label: 'Appel du Plasma', text: () => 'Quand le Poing Plasma se forge, s’améliore ou se renforce, il revient dans ta main.' },
  'zer-surtension': { label: 'Surtension', text: () => 'À la fin de ton tour, tu gardes la moitié de ton Courant.' },
  'zer-foudre-latente': { label: 'Foudre Latente', text: (n) => `À la fin de ton tour, chaque ennemi marqué perd ${n > 1 ? `${n} × ` : ''}sa Marque en PV.` },
  plenitude: { label: 'Plénitude', text: (n) => `Au début de chaque tour, gagne ${n} Aura.` },
  'lire-esprit': { label: 'Lire-Esprit', text: () => 'Si ton tour commence avec 30 Aura ou plus, consomme 15 Aura : tes cartes coûtent 0 PA pendant ce tour.' },
  'champ-herbu': { label: 'Champ Herbu', text: (n) => `Au début de chaque tour, récupère ${n} PV.` },
  racines: { label: 'Racines', text: (n) => `Au début de chaque tour, gagne ${n} Protection.` },
  croissance: { label: 'Croissance', text: (n) => `Au début de chaque tour, Invocation ${n}.` },
  'peau-dure': { label: 'Peau Dure', text: (n) => `Au début de chaque tour, gagne ${n} Épine.` },
  'zenith-plante': { label: 'Zénith', text: (n) => `Tes attaques Plante infligent ${n} dégâts de plus.` },
  'eveil-dragon': { label: 'Éveil du Dragon', text: () => 'Le Bébé devient Drattak pour ce combat : son attaque de fin de tour est un Lance-Flammes sur tous les ennemis (1 Brûlure).' },
  'amour-filial': { label: 'Amour Filial', text: (n) => `Le Bébé attaque ${n} fois de plus à la fin de chaque tour.` },
  eveil: { label: 'Éveil', text: (n) => `Au début de chaque tour, le Bébé gagne ${n} Puissance.` },
  zenith: { label: 'Zénith', text: (n) => `Tes attaques Feu infligent ${n} dégâts de plus.` },
  rancune: { label: 'Rancune', text: (n) => `Chaque fois que tu perds des PV, gagne ${n} Rage de plus.` },
  turbo: { label: 'Turbo', text: (n) => `Au début de chaque tour, gagne ${n} Élan.` },
  'plus-synchro': { label: 'Plus Synchro', text: (n) => `Chaque carte Posipi donne ${n} dégâts de plus à la prochaine carte Négapi.` },
  'moins-synchro': { label: 'Moins Synchro', text: (n) => `Chaque carte Négapi donne ${n} Protection de plus.` },
  'eclat-absolu': { label: 'Éclat Absolu', text: (n) => `Chaque carte jouée te donne ${n} Étincelle${n > 1 ? 's' : ''} de plus.` },
  surtension: { label: 'Surtension', text: (n) => `Tes cartes X agissent comme si X valait ${n > 1 ? `${n} de plus` : '1 de plus'}.` },
  'frotte-frimousse': { label: 'Frotte-Frimousse', text: (n) => `Chaque Relais inflige ${n} dégâts à tous les ennemis.` },
  'coeur-aura': { label: 'Cœur d’Aura', text: () => 'Quand ton Aura est consommée, elle ne retombe qu’à moitié.' },
  'pioche-visible': { label: 'Œil Spectral', text: () => 'Tu vois ta pioche dans l’ordre.' },
  'creation-reduite': { label: 'Créativité', text: (n) => `Les cartes créées pendant le combat coûtent ${n} PA de moins.` },
  'coeur-magma': { label: 'Cœur de Magma', text: (n) => `Au début de chaque tour, gagne ${2 * n} Aura et inflige ${2 * n} Brûlure à tous les ennemis.` },
  'charme-celeste': { label: 'Charme Céleste', text: (n) => `Au début de chaque tour, inflige ${n} Attraction à tous les ennemis.` },
  'pierre-philosophale': { label: 'Pierre Philosophale', text: () => 'Le Poison des ennemis ne diminue plus.' },
  'trame-destin': { label: 'Trame du Destin', text: (n) => `Les enchantements de tes cartes ont +${n} à toutes leurs valeurs jusqu’à la fin du combat.` },
  'maree-protectrice': { label: 'Marée Protectrice', text: () => 'Chaque fois que tu gagnes de la Protection, le Bébé en gagne autant. Le Bébé attaque toutes les cibles.' },
  intimidation: { label: 'Intimidation', text: (n) => `Au début de chaque tour, Attaque −${n} à un ennemi au hasard.` },
  fermete: { label: 'Fermeté', text: () => 'Une fois par combat, tu survis à un coup fatal avec 1 PV.' },
  'medic-nature': { label: 'Médic Nature', text: () => 'Au début de chaque tour, te débarrasse d’un statut négatif.' },
  'voile-aurore': { label: 'Voile Aurore', text: (n) => `Au début de chaque tour, gagne ${n} Protection.` },
  'rancune-eternelle': { label: 'Rancune Éternelle', text: (n) => `Au début de chaque tour, ${2 * n} Rancœur à tous les ennemis.` },
  'grief-absolu': { label: 'Grief Absolu', text: () => 'La Rancœur exécute dès qu’elle égale les PV restants, et aussi à la fin de ton tour.' },
  polyvalence: { label: 'Polyvalence', text: (n) => `Chaque fois qu’un effet Adaptable se déclenche, gagne ${2 * n} Protection.` },
  'forme-eternelle': { label: 'Forme Éternelle', text: (n) => `Tant qu’Évoli n’a pas évolué, chaque effet Adaptable inflige ${3 * n} dégâts à un ennemi au hasard.` },
  'heritage-evoli': { label: 'Héritage Évolutif', text: (n) => `Au début de chaque tour, déclenche ${n > 1 ? `${n} fois ` : ''}l’effet Adaptable.` },
  'evolution-ultime': { label: 'Évolution Ultime', text: (n) => `Une fois évolué, tes effets Adaptable déclenchent aussi celui d’Évoli (pioche 1 carte) et celui de ${n > 1 ? `${n} autres évolutions` : 'une autre évolution'} au hasard.` },
  'coeur-ocean': { label: 'Cœur d’Océan', text: (n) => `Au début de chaque tour, récupère ${3 * n} PV et gagne ${3 * n} Protection.` },
  electrisation: { label: 'Électrisation', text: (n) => `Au début de chaque tour, ${n} Paralysie à un ennemi au hasard.` },
  'corps-lunaire': { label: 'Corps Lunaire', text: (n) => `Au début de chaque tour, gagne ${n} Défense.` },
  floraison: { label: 'Floraison', text: (n) => `Au début de chaque tour, ${n} Vampigraine à tous les ennemis.` },
  'hiver-eternel': { label: 'Hiver Éternel', text: (n) => `Au début de chaque tour, ${n} Gel à un ennemi au hasard.` },
  'rubans-feeriques': { label: 'Rubans Féeriques', text: (n) => `Au début de chaque tour, ${n} Attraction à un ennemi au hasard.` },
  'aqua-anneau': { label: 'Anneau Hydro', text: (n) => `Au début de chaque tour, récupère ${n} PV.` },
  'piege-de-roc': { label: 'Piège de Roc', text: (n) => `Au début de chaque tour, inflige ${n} dégâts à tous les ennemis.` },
  'pics-toxik': { label: 'Pics Toxik', text: (n) => `Au début de chaque tour, applique ${n} Poison à tous les ennemis.` },
  'lumi-queue': { label: 'Lumi-Queue', text: (n) => `Au début de chaque tour, pioche ${n} carte${n > 1 ? 's' : ''} de plus.` },
  'aiguisage': { label: 'Aiguisage', text: (n) => `Au début de chaque tour, Attaque +${n}.` },
  'cristal-adamant': { label: 'Cristal Adamant', text: (n) => `Tes attaques Dragon et Acier infligent ${n} dégâts de plus à chaque coup.` },
  'coeur-du-temps': { label: 'Cœur du Temps', text: (n) => `Tous les 3 tours, gagne ${n} PA au début de ton tour.` },
  'furie-maternelle': { label: 'Colère Maternelle', text: (n) => `Chaque Rage gagnée donne ${n > 1 ? `+${n}` : '+1'} Puissance au Bébé.` },
  'garde-parentale': { label: 'Garde Parentale', text: (n) => `Au début de ton tour, le Bébé gagne ${3 * n} Protection, +${n} par Rage.` },
  'reve-lucide': { label: 'Rêve Lucide', text: (n) => `Tes cartes Rêve coûtent ${n} PA de moins.` },
  'monde-des-reves': { label: 'Monde des Rêves', text: (n) => `Au début de ton tour, ${n > 1 ? `${n} cartes Rêve arrivent` : 'une carte Rêve arrive'} dans ta main.` },
  'amour-fou': { label: 'Amour Fou', text: (n) => `Tes attaques infligent ${3 * n} dégâts de plus aux ennemis sous Attraction.` },
  'courant-marin': { label: 'Courant Marin', text: (n) => `Au début de ton tour, le Bébé gagne ${4 * n} Protection.` },
  'duo-de-choc': { label: 'Duo de Choc', text: (n) => `Ta première attaque de chaque tour fait aussi attaquer le Bébé${n > 1 ? ` ${n} fois` : ''}.` },
  pantomime: { label: 'Pantomime', text: (n) => `Quand un de tes murs est brisé, gagne ${n} PA et pioche ${n} carte${n > 1 ? 's' : ''}.` },
  'zone-magique': { label: 'Zone Magique', text: () => 'Tes murs (Protection, Mur Lumière) ne s’usent plus.' },
  vitrail: { label: 'Vitrail', text: (n) => `Quand un de tes murs est brisé, inflige ${4 * n} dégâts à tous les ennemis.` },
  maconnerie: { label: 'Maçonnerie', text: (n) => `Chaque mur posé te donne ${3 * n} Protection.` },
  reconstruction: { label: 'Reconstruction', text: (n) => `${n > 1 ? `Les ${n} premiers murs brisés` : 'Le premier mur brisé'} de chaque tour se reforme${n > 1 ? 'nt' : ''} pour 2 tours.` },
  'double-vitrage': { label: 'Double Vitrage', text: (n) => `Avec tes deux murs, chaque coup subi fait encore ${3 * n} dégâts de moins.` },
  'scene-ouverte': { label: 'Scène Ouverte', text: (n) => `Chaque carte à 0 PA jouée inflige ${3 * n} dégâts à un ennemi au hasard.` },
  'mur-invisible': { label: 'Mur Invisible', text: () => 'Au début de ton tour, si tu n’as aucun mur, pose un Mur Protection.' },
  'eclosion-fantome': { label: 'Éclosion Fantôme', text: (n) => `Au début de chaque tour, si tu n’as pas de Mue, gagne ${n} Mue.` },
  'voile-nocturne': { label: 'Voile Nocturne', text: (n) => `Chaque carte épuisée inflige ${4 * n} dégâts à un ennemi au hasard et donne ${2 * n} Protection.` },
  larcin: { label: 'Larcin', text: (n) => `Chaque carte épuisée donne ${3 * n} Protection et inflige ${3 * n} dégâts à un ennemi au hasard.` },
  'jet-de-sable': { label: 'Jet de Sable', text: (n) => `Au début de ton tour, ${n} Faiblesse (−1 Attaque) à un ennemi au hasard.` },
  malediction: { label: 'Malédiction', text: (n) => `Début de tour : tous les ennemis perdent ${n} PV, malgré leur Protection.` },
  'esprit-frappeur': { label: 'Esprit Frappeur', text: (n) => `Un ennemi qui brise une Mue ou déclenche la Ceinture Force subit ${n} dégâts.` },
  'maitre-illusion': { label: 'Maître de l’Illusion', text: () => 'Les cartes copiées par Imposteur gagnent l’enchantement Écho pour le combat.' },
  faussaire: { label: 'Faussaire', text: (n) => `Chaque transformation Imposteur donne ${3 * n} Protection.` },
  carnaval: { label: 'Carnaval', text: (n) => `Au début de ton tour, ${n > 1 ? `${n} Imitations arrivent` : 'une Imitation arrive'} dans ta main.` },
  'grand-imposteur': { label: 'Grand Imposteur', text: (n) => `Chaque transformation Imposteur fait piocher ${n > 1 ? `${n} cartes` : 'une carte'}.` },
  escroquerie: { label: 'Escroquerie', text: () => 'Chaque fois qu’un ennemi gagne de l’Attaque, tu en gagnes autant.' },
  typage: { label: 'Typage', text: (n) => `Déguisé : tes attaques du type de ton déguisement infligent ${3 * n} dégâts de plus.` },
  'brume-illusoire': { label: 'Brume Illusoire', text: (n) => `Chaque attaque du déguisement jouée donne ${3 * n} Protection.` },
  'role-principal': { label: 'Rôle Principal', text: () => 'Les attaques du déguisement arrivent améliorées.' },
  'echo-trompeur': { label: 'Écho Trompeur', text: (n) => `Au début de ton tour, ${n} Tourmente à un ennemi au hasard.` },
  malice: { label: 'Malice', text: (n) => `Chaque Tourmente que tu poses donne +${n} Attaque.` },
  labyrinthe: { label: 'Labyrinthe', text: () => 'La Tourmente des ennemis ne diminue plus.' },
  'illusion-parfaite': { label: 'Illusion Parfaite', text: (n) => `Chaque fois qu’une carte Imposteur se transforme : +${n} PA, et la carte Usurpée coûte 0 ce tour.` },
  'code-source': { label: 'Code Source', text: (n) => `Au début de ton tour, gagne ${n} Protection par carte glitchée dans ta main.` },
  'mille-visages': { label: 'Mille Visages', text: (n) => `Au début de ton tour, ${n > 1 ? `${n} cartes au hasard` : 'une carte au hasard'} de ta main ${n > 1 ? 'deviennent' : 'devient'} une copie de ta meilleure carte en main.` },
  'fausse-identite': { label: 'Fausse Identité', text: (n) => `Les attaques du déguisement coûtent ${n} PA de moins.` },
  comedien: { label: 'Comédien', text: () => 'Les attaques du déguisement ne disparaissent plus : elles restent dans ton deck jusqu’à la fin du combat.' },
  'cauchemar-illusoire': { label: 'Cauchemar Illusoire', text: (n) => `Les ennemis sous Tourmente se blessent de ${25 * n} % des dégâts qu’ils veulent t’infliger.` },
  'pacte-spectral': { label: 'Pacte Spectral', text: (n) => `Quand tu pioches une malédiction, pioche ${n > 1 ? `${n} cartes` : 'une carte'} de plus.` },
  'miroir-spectral': { label: 'Miroir Spectral', text: (n) => `Chaque fois qu’une carte est épuisée, pioche ${n > 1 ? `${n} cartes` : 'une carte'}.` },
  malefice: { label: 'Maléfice', text: (n) => `Fin de tour : chaque malédiction en main inflige ${n} dégâts à tous les ennemis.` },
  possession: { label: 'Possession', text: (n) => `Tes malédictions se jouent (0 PA) : elles infligent ${n} dégâts à un ennemi au hasard et sont épuisées.` },
  'carapace-vide': { label: 'Carapace Vide', text: (n) => `Chaque Mue perdue donne ${n} Protection.` },
  'ombre-eternelle': { label: 'Ombre Éternelle', text: (n) => `Au début de ton tour, ${n} carte${n > 1 ? 's' : ''} épuisée${n > 1 ? 's' : ''} au hasard revien${n > 1 ? 'nent' : 't'} en main.` },
  linceul: { label: 'Linceul Spectral', text: (n) => `Au début de ton tour, ${n} Mue par malédiction dans ta main.` },
  'roi-maudit': { label: 'Roi des Malédictions', text: (n) => `Au début de ton tour, ${n > 1 ? `${n} malédictions arrivent` : 'une malédiction arrive'} en main. Tes attaques infligent ${3 * n} dégâts de plus par malédiction en main.` },
  'ningale-eternel': { label: 'Ningale Éternel', text: (n) => `Chaque carte épuisée donne 1 Mue (${3 * n} par tour au plus).` },
  'lever-soleil': { label: 'Lever du Soleil', text: (n) => `Chaque fois qu’une carte déclenche son bonus Solaire, gagne ${3 * n} Protection.` },
  'lune-montante': { label: 'Lune Montante', text: (n) => `Chaque fois qu’une carte déclenche son bonus Lunaire, pioche ${n} carte${n > 1 ? 's' : ''}.` },
  'feu-de-charbon': { label: 'Feu de Charbon', text: () => 'Le Charbon se joue : 1 PA, 3 Brûlure à la cible.' },
  'atelier-lutins': { label: 'Atelier des Lutins', text: () => 'Tes Cadeaux coûtent 0 PA.' },
  cheminee: { label: 'Cheminée', text: (n) => `La première carte épuisée de chaque tour fait piocher ${n} carte${n > 1 ? 's' : ''}.` },
  'paquet-piege': { label: 'Paquet Piégé', text: (n) => `Quand un Cadeau soigne un ennemi, il subit ${20 * n} dégâts juste après.` },
  'sapin-illumine': { label: 'Sapin Illuminé', text: (n) => `Quand une Boule de Noël se brise, inflige ${n} dégâts à tous les ennemis.` },
  'turbo-ninjask': { label: 'Turbo', text: (n) => `Au début de chaque tour, gagne ${n} Vitesse de plus.` },
  'peau-neuve': { label: 'Peau Neuve', text: (n) => `Toutes les 2 cartes épuisées, gagne ${n} Mue.` },
  'danse-lames-plus': { label: 'Danse Lames+', text: (n) => `Au début de ton tour, pioche ${2 * n} cartes de plus, puis épuise ${n > 1 ? `${n} cartes` : 'une carte'} de ta main.` },
  'danse-lames': { label: 'Danse Lames', text: (n) => `Au début de ton tour, pioche ${n} carte${n > 1 ? 's' : ''} de plus, puis épuise ${n > 1 ? `${n} cartes` : 'une carte'} de ta main.` },
  'feu-enfer': { label: 'Feu d’Enfer', text: (n) => `Tes Détonations infligent +${n} dégât${n > 1 ? 's' : ''} par Brûlure consommée, puis rallument ${2 * n} Brûlure sur la cible.` },
  'eclat-eternel': { label: 'Éclat Éternel', text: (n) => `Au début de chaque tour, ${n > 1 ? `${n} cartes au hasard de ta main deviennent` : 'une carte au hasard de ta main devient'} <b>chromatique${n > 1 ? 's' : ''}</b>.` },
  'savoir-crehelf': { label: 'Savoir de Créhelf', text: (n) => `Au début de chaque tour, ajoute à ta main ${n > 1 ? `${n} talents` : 'un talent'} de ton Pokémon au hasard, qui coûte 0 PA.` },
  'volonte-crefadet': { label: 'Volonté de Créfadet', text: (n) => `Au début de chaque tour, gagne ${10 * n} Protection et Défense ou Attaque +${n} (au hasard).` },
  'venin-corrosif': { label: 'Venin Corrosif', text: (n) => `Au début de chaque tour, chaque ennemi empoisonné gagne ${n} Poison, et le duo récupère 1 PV par ennemi empoisonné.` },
  'roc-ancestral': { label: 'Roc Ancestral', text: (n) => `Les PV de contrecoup de tes attaques s'ajoutent à leurs dégâts${n > 1 ? ` (×${n})` : ''}.` },
  'palais-glace': { label: 'Palais de Glace', text: (n) => `Chaque mur brisé fait tomber ${n} Stalactite${n > 1 ? 's' : ''} de plus dans ta main.` },
  'ere-glaciaire': { label: 'Ère Glaciaire', text: (n) => `Au début de ton tour, inflige ${n} Gel à tous les ennemis.` },
  'tete-dure': { label: 'Tête Dure', text: (n) => `Chaque contrecoup évité par Tête de Roc te donne ${n} Protection.` },
  'fureur-ancestrale': { label: 'Fureur Ancestrale', text: (n) => `Chaque contrecoup évité par Tête de Roc te donne +${n} Attaque.` },
  'soie-eternelle': { label: 'Soie Éternelle', text: (n) => `Au début de ton tour, enchante ${n > 1 ? `${n} fois ` : ''}une carte de ta main au hasard pour le reste de la run (Permucœur).` },
  'lanterne-defunts': { label: 'Lanterne des Défunts', text: (n) => `Au début de ton tour, ${n} Âme${n > 1 ? 's' : ''} au hasard (Ardente, Maudite ou Gardienne) arrive${n > 1 ? 'nt' : ''} dans ta main.` },
  'bucher-ames': { label: 'Bûcher des Âmes', text: (n) => `Feu des Âmes inflige ${n} dégâts de plus.` },
  avalanche: { label: 'Avalanche', text: (n) => `Chaque attaque Roche que tu joues inflige aussi ${n} dégâts à tous les ennemis.` },
  'elan-persistant': { label: 'Vitesse Éternelle', text: () => 'Ton Élan ne se divise plus par deux à la fin du tour.' },
  'brasier-eternel': { label: 'Brasier Éternel', text: () => 'La Brûlure des ennemis ne diminue plus.' },
  braises: { label: 'Braises', text: (n) => `Au début de chaque tour, applique ${n} Brûlure à tous les ennemis.` },
  souvenir: { label: 'Souvenir', text: (n) => `Au début de chaque tour, ajoute ${n} carte${n > 1 ? 's' : ''} de n'importe quel Pokémon au hasard dans ta main.` },
  telekinesie: { label: 'Télékinésie', text: (n) => `Au début de chaque tour, pioche ${n} carte${n > 1 ? 's' : ''} de plus.` },
};

export const CATEGORY_LABELS: Record<CardDef['category'], string> = {
  attaque: 'Attaque', technique: 'Technique', talent: 'Talent', statut: 'Statut',
};

/** Statuts affichés autrement selon le skin (Alchimiste : Vampigraine → Poison). */
let STATUS_ALIAS: Partial<Record<StatusId, StatusId>> = {};
export function setStatusAlias(alias: Partial<Record<StatusId, StatusId>>): void { STATUS_ALIAS = alias; }

const KEYWORD_LABELS: Record<NonNullable<CardDef['keywords']>[number], string> = {
  epuisee: 'Épuisée', conservee: 'Conservée', ephemere: 'Éphémère', innee: 'Innée', injouable: 'Injouable', echo: 'Écho', eternelle: 'Épuisement éternel', imposteur: 'Imposteur', glitchee: 'Glitchée', adaptable: 'Adaptable', lunaire: 'Lunaire', solaire: 'Solaire',
};

const signed = (n: number) => (n > 0 ? `+${n}` : `−${-n}`);

/** Texte d'effet d'une carte. `dmg` = dégâts réels à afficher à la place de la valeur de base. */
/** Après « : », la phrase continue en minuscule (« Si la cible a Peur : pioche 1 carte »). */
const lcFirst = (t: string) => t.replace(/^((?:<[^>]+>|\s)*)(\p{Lu})(?!\p{Lu})/u, (_m, a: string, c: string) => a + c.toLowerCase());

export function cardText(d: CardDef, dmgIn: number | null, base: number | null): string {
  // Carte d'un skin de Crèmy (Wagashi, Chocolatière) : ses sucreries portent toujours les noms du skin
  const cur = currentCremySkin();
  if (d.skin && CREMY_SKINS[d.skin] && d.skin !== cur) {
    setCremySkin(d.skin);
    try { return cardTextInner(d, dmgIn, base); } finally { setCremySkin(cur); }
  }
  return cardTextInner(d, dmgIn, base);
}
function cardTextInner(d: CardDef, dmgIn: number | null, base: number | null): string {
  const parts: string[] = [];
  const hl = (v: number, b: number) => `<b class="${v > b ? 'up' : v < b ? 'down' : ''}">${v}</b>`;
  // Les dégâts calculés (Aura, types…) ne valent que pour le premier effet de dégâts de la carte :
  // sur une carte fusionnée, l'Aura n'est ajoutée qu'une fois, les effets suivants gardent leur valeur.
  let dmg = dmgIn;
  let seenDmg = false;
  for (const e of d.effects as Effect[]) {
    if (seenDmg) dmg = null;
    if (['degats', 'degats-aura', 'degats-pv-perdus', 'tout-ou-rien', 'concentration', 'lance-soleil'].includes(e.kind)) seenDmg = true;
    switch (e.kind) {
      case 'degats': {
        const v = dmg ?? e.amount;
        const who = d.target === 'tous' ? ' à tous les ennemis' : d.target === 'aleatoire' ? ' à un ennemi au hasard' : '';
        const times = e.hitsMax ? ` ${e.hits ?? 1} à ${e.hitsMax} fois` : e.hits && e.hits > 1 ? ` ${e.hits} fois` : '';
        if (e.parArgent && !e.amount && dmg === null) parts.push(`Inflige <b>${e.parArgent}</b> dégâts${who} par tranche de 50 ₽ que tu as${times}.`);
        else if (e.parTailleDeck && !e.amount && dmg === null) parts.push(`Inflige <b>${e.parTailleDeck}</b> dégâts${who} par carte de ton deck.`);
        else if (e.parGlitchMain && !e.amount && dmg === null) parts.push(`Inflige <b>${e.parGlitchMain}</b> dégâts${who} par carte glitchée dans ta main.`);
        else if (e.parTypesMain && !e.amount && dmg === null) parts.push(`Inflige <b>${e.parTypesMain}</b> dégâts${who} par type différent parmi les cartes de ta main.`);
        else if (e.parEnchantDistinct && !e.amount && dmg === null) parts.push(`Inflige <b>${e.parEnchantDistinct}</b> dégâts${who} par enchantement différent sur les cartes de ta main.`);
        else if (e.parEnchantMain && !e.amount && dmg === null) parts.push(`Inflige <b>${e.parEnchantMain}</b> dégâts${who} par carte enchantée dans ta main.`);
        else if (e.parEnchant && !e.amount && dmg === null) parts.push(`Inflige <b>${e.parEnchant}</b> dégâts par enchantement présent sur cette carte${who}.`);
        else if (e.parProtection && dmg === null) parts.push(`Inflige ${e.amount ? `${e.amount} + ` : ''}ta Protection en dégâts${who}${times}.`);
        else if (e.tir) parts.push(`<b>Tir</b> : inflige ${hl(v, base ?? e.amount)} dégâts${times}.`);
        else parts.push(`Inflige ${hl(v, base ?? e.amount)} dégâts${who}${times}.`);
        if (e.parEnchant && dmg !== null) parts.push(`<i>(${e.parEnchant} par enchantement sur cette carte)</i>`);
        if (e.parAdaptable) parts.push(`+${e.parAdaptable} par effet Adaptable déclenché ce combat.`);
        if (e.parArgent && dmg !== null) parts.push(`<i>(${e.parArgent} par tranche de 50 ₽ que tu as)</i>`);
        if (e.parPioche) parts.push(`+${e.parPioche} par carte piochée ce tour.`);
        if (e.parTailleDeck && dmg !== null) parts.push(`<i>(${e.parTailleDeck} par carte de ton deck)</i>`);
        if (e.parGlitchMain && dmg !== null) parts.push(`<i>(${e.parGlitchMain} par carte glitchée dans ta main)</i>`);
        if (e.parTypesMain && dmg !== null) parts.push(`<i>(${e.parTypesMain} par type différent dans ta main)</i>`);
        if (e.parContrecoup) parts.push(`+${e.parContrecoup} par contrecoup évité ce combat.`);
        if (e.parEnchantMain && (e.amount || dmg !== null)) parts.push(`+${e.parEnchantMain} par carte enchantée dans ta main.`);
        if (e.parProtection && dmg !== null) parts.push(`<i>(${e.amount ? `${e.amount} + ` : ''}ta Protection)</i>`);
        if (e.noAura) parts.push('<i>Sans bonus d’Aura.</i>');
        if (e.cumul) parts.push(`+${e.cumul} dégâts à chaque utilisation.`);
        if (e.parMalediction) parts.push(`+${e.parMalediction} par malédiction dans ton deck.`);
        if (e.parEpuisee) parts.push(`+${e.parEpuisee} par carte épuisée.`);
        if (e.parCadeaux) parts.push(`+${e.parCadeaux} par Cadeau ouvert ce combat.`);
        if (e.parCharbon) parts.push(`+${e.parCharbon} par Charbon dans ton deck.`);
        if (e.attaqueCible) parts.push(`Utilise l’<b>Attaque de la cible</b>${(e.attaqueCibleX ?? 1) > 1 ? ` ×${e.attaqueCibleX}` : ''} à la place de la tienne.`);
        if (e.doubleSiStatut) parts.push(`Doublés si la cible a ${STATUS_INFO[e.doubleSiStatut].label}.`);
        if (e.siCopieEnMain) parts.push(`<b>${e.siCopieEnMain}</b> si tu as une carte Usurpée en main.`);
        if (e.bonusSiStatut) parts.push(`+${e.bonusSiStatut} si la cible a un statut.`);
        if (e.parAttaqueCible) parts.push(`+${e.parAttaqueCible} par point d’Attaque de la cible.`);
        if (e.doubleSiFrappe) parts.push('Doublés si la cible t’a attaqué au tour précédent.');
        if (e.multParStatut) parts.push(`× (1 + ${STATUS_INFO[e.multParStatut].label} de la cible).`);
        if (e.hitsSiDeguise) parts.push(`${e.hitsSiDeguise} coups si Zorua est déguisé.`);
        if (e.siIntentAttaque) parts.push(`<b>${e.siIntentAttaque}</b> si la cible prépare une attaque.`);
        if (e.siAffaibli) parts.push('Cible affaiblie seulement.');
        if (e.seuilEpuisee) parts.push(`Avec au moins ${e.seuilEpuisee.min} cartes épuisées : <b>${e.seuilEpuisee.amount}</b> dégâts à la place.`);
        if (e.parCopie) parts.push(`+${e.parCopie} par exemplaire de <b>${d.name.replace(/\+$/, '')}</b> dans ton deck.`);
        if (e.peurChance) parts.push(e.peurChance >= 1 ? 'Applique 1 Peur.' : `${Math.round(e.peurChance * 100)} % : 1 Peur.`);
        if (e.nonLetal) parts.push('Ne peut pas mettre la cible K.O. (elle garde au moins 1 PV).');
        if (e.parCoup) parts.push(`Chaque coup applique ${e.parCoup.stacks} ${STATUS_INFO[e.parCoup.status].label} à l’ennemi touché.`);
        if (e.parCoupFusion?.length) parts.push(`Chaque coup applique ${e.parCoupFusion.map((x) => `${x.stacks} ${STATUS_INFO[x.status].label}`).join(' et ')} à l’ennemi touché.`);
        if (e.recul) parts.push(`Perd <b class="down">${e.recul}</b> PV si la cible avait de la Protection.`);
        if (e.facade) parts.push('Double si tu es affaibli (statut ou stat en baisse).');
        if (e.revanche) parts.push('Double si tu as perdu des PV au dernier tour ennemi.');
        if (e.champ) parts.push(`Double si le <b>${TERRAINS[e.champ as keyof typeof TERRAINS]?.name ?? e.champ}</b> est actif.`);
        if (e.drainTotal) parts.push('Récupère tous les dégâts infligés.');
        else if (e.drain) parts.push('Récupère la moitié des dégâts infligés.');
        if (e.hitsParJouees) parts.push('+1 coup par carte déjà jouée ce tour.');
        if (e.hitsParPioche) parts.push('+1 coup par carte piochée ce tour.');
        if (e.hitsParSoi) parts.push(`+1 coup par tranche de ${e.hitsParSoiPer ?? 1} ${STATUS_INFO[e.hitsParSoi].label}.`);
        if (e.doubleSiDernierType) parts.push(`Doublés si ta carte précédente était de type ${TYPE_LABELS[e.doubleSiDernierType]}.`);
        if (e.jugement) parts.push('Prend le type de ta carte précédente et touche toujours super efficacement.');
        if (e.typeDernier) parts.push('Prend le type de ta carte précédente.');
        if (e.meilleureStat) parts.push('Utilise ta Défense si elle dépasse ton Attaque.');
        if (e.doubleSiBlesse) parts.push('Doublés contre un ennemi sous la moitié de ses PV.');
        if (e.ciblesDifferentes) parts.push('Chaque coup vise un ennemi différent.');
        if (e.contreStatut) parts.push('Double si la cible a un statut.');
        if (e.contre) parts.push(`Double si la cible a ${STATUS_INFO[e.contre].label}.`);
        if (e.parStatut) parts.push(`+${e.parStatutX ?? 1} par ${STATUS_INFO[e.parStatut].label} sur la cible.`);
        // En combat, le nombre affiché compte déjà le bonus du Bébé
        if (e.siBebe && dmg === null) parts.push(`+${e.siBebe} si le Bébé est debout.`);
        if (e.parSoi) parts.push(`+${e.parSoiX ?? 1} par ${STATUS_INFO[e.parSoi].label}.`);
        if (e.siAutrePoke) parts.push(`+${e.siAutrePoke} après une carte d’un autre Pokémon ce tour.`);
        if (e.siMur) parts.push(`+${e.siMur} si tu as un mur actif.`);
        if (e.siDyna) parts.push(`+${e.siDyna} sur un Dynamax.`);
        if (e.hitsSiStatut) parts.push(`Frappe ${e.hitsSiStatut.hits} fois si la cible a ${STATUS_INFO[e.hitsSiStatut.status].label}.`);
        if (e.parPosipi) parts.push('Frappe une fois par carte <b>Posipi</b> jouée ce tour.');
        if (e.parBebePvMax && dmg === null) parts.push('+ les PV max du Bébé.');
        if (e.parBebe && dmg === null) parts.push(`+${e.parBebe === 1 ? '' : `${e.parBebe} × `}la Puissance du Bébé.`);
        if ((e.parBebe || e.siBebe || e.parBebePvMax) && dmg !== null) parts.push('<i>(Bébé compris)</i>');
        break;
      }
      case 'degats-aura':
        parts.push(`Inflige ${dmg !== null ? `${hl(dmg, 0)} dégâts (` : ''}Aura × ${e.mult}${dmg !== null ? ')' : ' dégâts'}.`);
        parts.push(e.consume === false ? "<b>Ne consomme pas</b> l'Aura." : "L'Aura retombe à 0.");
        break;
      case 'degats-pv-perdus':
        parts.push(`Inflige ${dmg !== null ? hl(dmg, e.amount) : e.amount} dégâts, +1 par ${e.per} PV perdus.`);
        break;
      case 'tout-ou-rien':
        parts.push(`Tombe à 1 PV. Inflige ${dmg !== null ? `<b>${dmg}</b>` : 'autant de'} dégâts et gagne autant d’Aura que de PV perdus.`);
        break;
      case 'aura-protection':
        parts.push(e.mult === 1 ? "Convertit toute ton Aura en Protection." : `Convertit ton Aura en Protection (× ${e.mult}).`);
        break;
      case 'pioche-gratuite': parts.push(`Pioche ${e.amount} carte${e.amount > 1 ? 's' : ''} : ${e.amount > 1 ? 'elles coûtent' : 'elle coûte'} 0 PA ce tour.`); break;
      case 'temps-arrete': parts.push('Le temps s’arrête : les ennemis passent leur prochain tour (une fois par combat).'); break;
      case 'statut-hasard': parts.push(`Applique ${e.stacks} ${STATUS_INFO[e.status].label} à un autre ennemi au hasard.`); break;
      case 'perte-argent': parts.push(`Tu perds ${e.amount} ₽.`); break;
      case 'defausse-hasard': parts.push(`Défausse ${e.count} carte${e.count > 1 ? 's' : ''} au hasard.`); break;
      case 'recupere-defausse': parts.push(`Reprends ${e.count > 1 ? `${e.count} cartes` : 'une carte'} de ta défausse en main${e.free ? ' : elle coûte 0 PA ce tour' : ''}.`); break;
      case 'tag-main': parts.push('Ajoute une couleur de tag (effet au choix) à une carte de ta main. Elle la garde pour toute la run.'); break;
      case 'mega-quelorior': parts.push('Méga-évolue jusqu’à la fin du combat.'); break;
      case 'type-dernier': parts.push('Prends le type de ta carte précédente jusqu’à la fin du tour.'); break;
      case 'casse-protection': parts.push(d.target === 'tous' ? 'Retire la Protection de tous les ennemis.' : 'Retire la Protection de la cible.'); break;
      case 'soin': parts.push(`Récupère <b>${e.amount}</b> PV.`); break;
      case 'copie': parts.push('Rejoue la dernière carte jouée.'); break;
      case 'adaptable': parts.push(`Déclenche l’effet Adaptable (${adaptableText()}).`); break;
      case 'protection-par-pioche': parts.push(`Gagne ${e.base ? `${e.base} Protection, +` : ''}${e.per} Protection par carte piochée ce tour.`); break;
      case 'adaptable-main': parts.push('Les cartes de ta main gagnent <b>Adaptable</b> pour ce combat.'); break;
      case 'soigne-statut': parts.push('Soigne un de tes statuts.'); break;
      case 'execute-rancoeur': parts.push('Exécute tout de suite les ennemis dont la <b>Rancœur</b> dépasse les PV restants.'); break;
      case 'atout-evolutif': parts.push('Déclenche l’effet <b>Adaptable</b> des 8 évolutions d’Évoli.'); break;
      case 'protection-cible': parts.push('Gagne autant de Protection que la cible en a.'); break;
      case 'copie-protection': parts.push('Gagne en Protection la moitié des dégâts que prépare la cible.'); break;
      case 'soin-cible': parts.push(`La cible récupère aussi <b>${e.amount}</b> PV.`); break;
      case 'double-jeu': parts.push(e.amount > 1 ? `Tes <b>${e.amount}</b> prochaines cartes sont jouées 2 fois.` : 'Ta prochaine carte est jouée 2 fois.'); break;
      case 'fuite': parts.push('Les ennemis fuient : fin du combat <b class="down">sans récompense</b>. Pas contre un gardien.'); break;
      case 'fin-tour': parts.push('Termine ton tour.'); break;
      case 'concentration': parts.push(`<b>Concentration</b> : ${dmg !== null ? hl(dmg, e.amount) : e.amount} dégâts au prochain tour si tu ne subis aucun dégât.`); break;
      case 'auto-degats': parts.push(`Subis <b class="down">${e.amount}</b> dégâts (ta Protection compte).`); break;
      case 'consomme-aura': parts.push(`Consomme <b>${e.amount}</b> Aura (requis).`); break;
      case 'metronome': parts.push('Joue l’effet d’une de tes cartes au hasard.'); break;
      case 'pouvoir': parts.push(POWER_INFO[e.power].text(e.amount)); break;
      case 'declenche-poison': parts.push('Le <b>Poison</b> de chaque ennemi agit tout de suite (sans diminuer).'); break;
      case 'purge': parts.push('Retire tous tes statuts négatifs.'); break;
      case 'mur': {
        // deux murs sur la même carte : une seule phrase courte
        const both = d.effects.filter((x) => x.kind === 'mur').length > 1;
        if (both) { if (d.effects.find((x) => x.kind === 'mur') === e) parts.push('Pose tes deux murs : Mur Protection et Mur Lumière.'); }
        else parts.push(`Pose un ${e.mur === 'mur-lumiere' ? 'Mur Lumière' : 'Mur Protection'} (5 tours : −5 dégâts par coup subi).`);
        break;
      }
      case 'brise': {
        const sub = (l: Effect[]) => cardText({ ...d, effects: l, keywords: undefined, requires: undefined }, null, null).replace(/<\/?p[^>]*>/g, ' ').trim();
        if (e.mur) parts.push(`<b>Brisé</b> : brise ton ${e.mur === 'mur-protection' ? 'Mur Protection' : 'Mur Lumière'} → ${lcFirst(sub(e.mur === 'mur-protection' ? e.protection : e.lumiere))}`);
        else if (JSON.stringify(e.protection) === JSON.stringify(e.lumiere)) parts.push(`<b>Brisé</b> : brise ton mur le plus usé → ${lcFirst(sub(e.protection))}`);
        else parts.push(`<b>Brisé</b> : brise ton mur le plus usé. Mur Protection → ${lcFirst(sub(e.protection))} Mur Lumière → ${lcFirst(sub(e.lumiere))}`);
        break;
      }
      case 'brise-tout': {
        const sub = (l: Effect[]) => cardText({ ...d, effects: l, keywords: undefined, requires: undefined }, null, null).replace(/<\/?p[^>]*>/g, ' ').trim();
        parts.push(!e.protection.length && !e.lumiere.length ? `<b>Brisé</b> : brise <b>tous</b> tes murs.` : JSON.stringify(e.protection) === JSON.stringify(e.lumiere) ? `<b>Brisé</b> : brise <b>tous</b> tes murs. Par mur brisé : ${lcFirst(sub(e.protection))}` : `<b>Brisé</b> : brise <b>tous</b> tes murs. Mur Protection → ${lcFirst(sub(e.protection))} Mur Lumière → ${lcFirst(sub(e.lumiere))}`);
        break;
      }
      case 'selon-mur': {
        const sub = (l: Effect[]) => cardText({ ...d, effects: l, keywords: undefined, requires: undefined }, null, null).replace(/<\/?p[^>]*>/g, ' ').trim();
        const pr = e.protection.length ? `Sous Mur Protection : ${sub(e.protection)}` : '';
        const lu = e.lumiere.length ? `Sous Mur Lumière : ${sub(e.lumiere)}` : '';
        parts.push([pr, lu].filter(Boolean).join(' '));
        break;
      }
      case 'prolonge-murs': parts.push(`Tes murs durent <b>${e.amount}</b> tour${e.amount > 1 ? 's' : ''} de plus.`); break;
      case 'degats-murs': parts.push(`Inflige <b>${e.per}</b> dégâts par tour restant de tes murs${d.target === 'tous' ? ' à tous les ennemis' : ''}.`); break;
      case 'mur-manquant': parts.push('Pose le mur qui te manque (5 tours ; Mur Protection si tu n’en as aucun).'); break;
      case 'ameliore-main': parts.push('Améliore les cartes de ta main pour ce combat.'); break;
      case 'etincelle': parts.push(`Gagne <b>${e.amount}</b> Étincelle${e.amount > 1 ? 's' : ''}.`); break;
      case 'chroma-main': parts.push(`${e.siChroma ? 'Si cette carte est chromatique, ' : ''}${e.count > 1 ? `${e.count} cartes au hasard de ta main deviennent` : `${e.siChroma ? 'une' : 'Une'} carte au hasard de ta main devient`} <b>chromatique${e.count > 1 ? 's' : ''}</b>.`); break;
      case 'ajoute-pioche': { const nm = SOUL_NAMES[e.id] ?? e.id; parts.push(`Ajoute <b>${e.count}</b> <b>${e.count > 1 && nm.startsWith('Âme ') ? nm.replace('Âme ', 'Âmes ') + 's' : nm}${e.count > 1 && nm === 'Âme' ? 's' : ''}</b> à ta pioche${e.id === 'mun-ame' ? ' (0 PA : pioche 2 cartes, épuisée)' : ''}.`); break; }
      case 'pioche-spectre': parts.push(`Pioche <b>${e.count}</b> carte${e.count > 1 ? 's' : ''}. Chaque Âme ou carte Spectre piochée : gagne <b>${e.block}</b> Protection.`); break;
      case 'appat': parts.push(`Si l'ennemi allait attaquer, il se jette sur l'Appât : il gagne ${e.block} Protection à la place.`); break;
      case 'baume': parts.push('Apaise un Pokémon <b>frénétique</b> : il peut être blessé jusqu’à la fin du tour.'); break;
      case 'pioche-ame': parts.push(`Pioche ${e.count} cartes. Si tu pioches une <b>Âme</b>, inflige ${e.dmg} dégâts à tous les ennemis.`); break;
      case 'choix-dessus': parts.push('Ce tour, choisis une carte de ta pioche à mettre au-dessus.'); break;
      case 'degats-differes': parts.push(`Inflige ${e.amount} dégâts au début de ton prochain tour.`); break;
      case 'double-tisse': parts.push('Double les valeurs de la prochaine carte <b>tissée</b> que tu joues.'); break;
      case 'protection-contrecoup': parts.push(`Gagne <b>${e.amount}</b> Protection, +${e.per} par contrecoup évité ce combat.`); break;
      case 'protection-enchant-main': parts.push(`Gagne <b>${e.amount}</b> Protection, +${e.per} par carte enchantée dans ta main.`); break;
      case 'pioche-enchant-main': parts.push(`Pioche 1 carte par carte enchantée dans ta main (${e.max} max).`); break;
      case 'double-enchant': parts.push('Double les valeurs de la prochaine carte <b>enchantée</b> que tu joues.'); break;
      case 'epuise-main': parts.push(`Épuise ta main et inflige ${e.perCard} dégâts par carte détruite.`); break;
      case 'epuise-choix': parts.push(`Épuise ${e.count > 1 ? `${e.count} cartes` : '1 carte'} de ta main.${e.draw ? ` Pioche ${e.draw} cartes.` : ''}`); break;
      case 'echange-epuisement': parts.push((e.back ?? 1) > 1 ? `Échange une carte de ta main contre ${e.back} cartes épuisées au hasard.` : `Échange ${e.count > 1 ? `${e.count} cartes` : 'une carte'} de ta main contre ${e.count > 1 ? 'des cartes épuisées' : 'une carte épuisée'} au hasard.`); break;
      case 'epuise-defausse': parts.push(`Épuise jusqu’à ${e.count} cartes de ta défausse. Gagne ${e.block} Protection par carte épuisée.`); break;
      case 'epuise-defausse-hasard': parts.push(`Épuise ${e.count > 1 ? `${e.count} cartes` : '1 carte'} au hasard de ta défausse.`); break;
      case 'mue-si-multi': parts.push(`Si la cible prépare une attaque à plusieurs coups, gagne ${e.amount} Mue.`); break;
      case 'onde-folie': parts.push(`La cible annule son attaque de ce tour et s’inflige ${e.pct} % des dégâts prévus.`); break;
      case 'mue-differee': parts.push(`Sans carte Mue en pioche ni en défausse : ${e.amount} Mue au prochain tour.`); break;
      case 'hantise': parts.push(`${e.count} cartes épuisées au hasard reviennent dans ta pioche, avec 1 Malédiction au hasard.`); break;
      case 'protection-par-epuisee': parts.push(`Gagne ${e.per} Protection par carte épuisée.`); break;
      case 'copie-epuisement': parts.push(`Ajoute ${e.count > 1 ? `${e.count} copies` : 'une copie'} de cette carte à tes cartes épuisées.`); break;
      case 'epuise-statuts': parts.push(`Épuise les Statuts et Malédictions de ta main : ${e.burn ? `${e.burn} Brûlure` : `${e.dmg} dégâts`} à la cible par carte épuisée.`); break;
      case 'protection-par-malediction': parts.push(`Gagne ${e.per} Protection par malédiction dans ton deck.`); break;
      case 'ajoute-malediction': parts.push(`Ajoute ${e.count > 1 ? `${e.count} malédictions` : '1 malédiction'} au hasard ${e.to === 'main' ? 'dans ta main' : e.to === 'defausse' ? 'dans ta défausse' : 'dans ta pioche'}.`); break;
      case 'malediction-permanente': parts.push(`Ajoute ${e.count > 1 ? `${e.count} malédictions` : '1 malédiction'} au hasard à ton deck, <b class="down">pour de bon</b>.`); break;
      case 'malediction-en-carte': parts.push('Chaque malédiction de ta main devient une carte de Munja au hasard, gratuite ce tour.'); break;
      case 'purge-maledictions': parts.push(`Épuise toutes les malédictions de ta main, ta pioche et ta défausse. ${e.block} Protection par carte.`); break;
      case 'ceinture-force': parts.push('Récupère la <b>Ceinture Force</b> pour ce combat.'); break;
      case 'epuise-malediction': parts.push(`Épuise ${e.count > 1 ? `${e.count} malédictions` : 'une malédiction'} de ta main.`); break;
      case 'rejoue-epuisees': parts.push(`Déclenche les effets de ${e.count} cartes épuisées au hasard.`); break;
      case 'copie-imitee': parts.push('Ajoute en main une copie de la dernière carte Usurpée.'); break;
      case 'pioche-si-imite': parts.push(`Si une carte s’est transformée ce tour, pioche ${e.count} cartes.`); break;
      case 'machination': parts.push('Si la cible a plus d’Attaque que toi, gagne la différence.'); break;
      case 'vol-bonus': parts.push('Vole les bonus d’Attaque et de Défense de la cible.'); break;
      case 'retour-baton': parts.push('Inflige autant de dégâts que l’attaque prévue par la cible.'); break;
      case 'permutation': parts.push('Échange tes statuts et bonus avec ceux de la cible.'); break;
      case 'metamorphe': parts.push('Déguisé : 2 capacités du Pokémon imité arrivent en main. Sinon : une capacité de la cible.'); break;
      case 'role': parts.push('Prends le type de la cible jusqu’à la fin du tour ennemi.'); break;
      case 'prot-deguise': parts.push(`Gagne <b>${e.amount}</b> Protection, +${e.bonus} si Zorua est déguisé.`); break;
      case 'defausse-choix': parts.push(`Défausse ${e.count > 1 ? `${e.count} cartes` : '1 carte'} de ta main.`); break;
      case 'cherche-imposteur': parts.push('Pioche une carte <b>Imposteur</b> de ta pioche.'); break;
      case 'ames-trio': parts.push(`Ajoute 1 <b>Âme Ardente</b>, 1 <b>Âme Maudite</b> et 1 <b>Âme Gardienne</b> ${e.to === 'main' ? 'dans ta main' : 'à ta pioche'}.`); break;
      case 'reglitch': parts.push('Reroll ta main.'); break;
      case 'glitch-fige': parts.push('<b>Fige</b> ta main : les cartes glitchées gardent leur coût et leurs valeurs actuels jusqu’à la fin du combat.'); break;
      case 'glitch-copie': parts.push('Ajoute en main une copie de la carte glitchée la moins chère de ta main (mêmes valeurs).'); break;
      case 'glitch-hasard': parts.push(`Ajoute en main ${e.count} carte${e.count > 1 ? 's' : ''} au hasard de tout le jeu, glitchée${e.count > 1 ? 's' : ''}.`); break;
      case 'ajoute-main': parts.push(`Ajoute ${e.count} ${e.id === 'zor-possessif' ? 'Possessif' : e.id === 'zor-imitation' ? 'Imitation' : SOUL_NAMES[e.id] ?? e.id} dans ta main.`); break;
      case 'kaleidoscope': parts.push('Toutes les cartes de ta main comptent comme des cartes Usurpées ce tour.'); break;
      case 'plagiat': parts.push('Ta prochaine transformation met aussi une copie dans ta défausse.'); break;
      case 'prot-par-imposteur': parts.push(`Gagne ${e.per} Protection par carte <b>Imposteur</b> en main.`); break;
      case 'souvenir-vole': parts.push('Ajoute en main une copie d’une carte de ta défausse.'); break;
      case 'echange-pioche': parts.push('Échange une carte de ta main contre une carte de ta pioche, gratuite ce tour.'); break;
      case 'vol-attaque': parts.push(`Vole ${e.amount} Attaque à la cible.`); break;
      case 'retournement': parts.push('Les bonus d’Attaque et de Défense de la cible deviennent des malus.'); break;
      case 'second-visage': parts.push(e.act ? 'Zorua prend la forme de la cible jusqu’au début de l’acte suivant (sans son talent).' : 'Zorua prend la forme de la cible pour ce combat (sans son talent).'); break;
      case 'masque-use': parts.push('Les attaques du déguisement de ta main sont gratuites ce tour.'); break;
      case 'grand-final': parts.push('Joue gratuitement toutes les attaques du déguisement de ta main.'); break;
      case 'doublure-scene': parts.push('La prochaine attaque du déguisement jouée ce tour est jouée deux fois.'); break;
      case 'prot-si-statut': parts.push(`Gagne ${e.amount} Protection si la cible a ${STATUS_INFO[e.status].label}.`); break;
      case 'statut-si-attaque': parts.push(`Si la cible attaque : ${e.stacks} ${STATUS_INFO[e.status].label}.`); break;
      case 'relance-intention': parts.push('La cible change d’intention.'); break;
      case 'nuit-noire': parts.push('Les ennemis sous Tourmente ratent leur prochaine attaque.'); break;
      case 'perte-pv-pct': parts.push(`Perds <b class="down">${e.pct} %</b> de tes PV max (Munja : rien).`); break;
      case 'recupere-epuisee': parts.push(`${e.count > 1 ? `${e.count} cartes épuisées` : '1 carte épuisée'} au hasard ${e.count > 1 ? 'reviennent' : 'revient'} en main.`); break;
      case 'lien-destin': parts.push(`Si tu as au moins ${e.min} cartes épuisées, la cible tombe à 1 PV.`); break;
      case 'prochaine-gratuite': parts.push('Ta prochaine carte jouée est gratuite.'); break;
      case 'prolonge-dynamax': parts.push(`Le Dynamax dure <b>${e.amount}</b> tour${e.amount > 1 ? 's' : ''} de plus.`); break;
      case 'si': {
        const inner = cardText({ ...d, effects: e.fx, keywords: undefined, requires: undefined }, null, null).replace(/<\/?p[^>]*>/g, ' ').replace(/<br>/g, ' ').trim();
        const k = e.cond;
        const head = 'aura' in k ? `Avec ${k.aura} Aura ou plus` : 'cible' in k ? `Si la cible a ${STATUS_INFO[k.cible].label}` : 'soi' in k ? `Si tu as ${(k.min ?? 1) > 1 ? `${k.min} ` : ''}${STATUS_INFO[k.soi].label}` : 'mur' in k ? 'Si tu as un mur actif' : 'gardien' in k ? 'Contre un gardien ou un dominant' : 'dynamax' in k ? 'En Dynamax' : 'cibleDyna' in k ? 'Contre un Pokémon Dynamax' : 'evoli' in k ? 'Si Évoli n’a pas évolué' : 'Si tu as joué une carte d’un autre Pokémon ce tour';
        parts.push(`${head} : ${lcFirst(inner)}`);
        break;
      }
      case 'si-relais': {
        const inner = cardText({ ...d, effects: e.fx }, null, null);
        parts.push(`<b>Relais</b> : ${inner.replace(/<br>/g, ' ')}`);
        break;
      }
      case 'duo-inversion': parts.push('Échange les PV de Posipi et Négapi.'); break;
      case 'pole': {
        const pl = e.p === 'moins' ? '<b>Charge −</b>' : '<b>Charge +</b>';
        const all = e.on === 'tous' ? ' à tous les ennemis' : '';
        if (e.id === 'charge') parts.push(`Applique ${e.n} ${pl}${all}.`);
        if (e.id === 'si') parts.push(`Si la cible a une ${pl} : ${lcFirst(cardText({ ...d, effects: e.fx ?? [], keywords: undefined }, null, null).replace(/<\/?p[^>]*>/g, ' ').trim())}`);
        if (e.id === 'x2') parts.push(`Double les ${pl} de la cible.`);
        if (e.id === 'decharge') parts.push(`Retire les ${pl} de la cible : ${e.n} dégâts par charge.`);
        if (e.id === 'prot') parts.push(`Gagne ${e.n} Protection par charge sur les ennemis.`);
        if (e.id === 'court') parts.push('Déclenche un <b>Court-circuit</b> sur chaque ennemi chargé.');
        break;
      }
      case 'duo-relais': parts.push('Ton partenaire passe en première ligne et cette carte compte comme une des siennes (entrée, Plus et Moins, Pile Synchro).'); break;
      case 'duo-soin': parts.push(`Soigne ${e.amount} PV à ton partenaire en retrait.`); break;
      case 'epine-tour': parts.push(`${e.amount} Épine jusqu’à ton prochain tour.`); break;
      case 'trame': {
        const fx = e.fx.map((k) => trameFx(k));
        const inner = cardText({ id: 'trame', name: '', character: 'normal', pokeType: 'psy', category: 'technique', rarity: 'rare', cost: 0, target: 'ennemi', effects: fx, upgrade: {} } as CardDef, null, null);
        parts.push(`<b>${TRIGGERS[e.trigger]}</b> : ${inner.replace(/<br>/g, ' ')}`);
        break;
      }
      case 'statut-mult': { const masc = ['saignement', 'poison', 'gel', 'courant'].includes(e.status); parts.push(`${e.mult === 2 ? 'Double' : `Multiplie par ${e.mult}`} ${masc ? 'le' : 'la'} ${STATUS_INFO[e.status].label} ${e.on === 'tous' ? 'de tous les ennemis' : 'de la cible'}.`); break; }
      case 'ajoute-bad-egg': parts.push(`Ajoute ${e.count} Bad Egg${e.count > 1 ? 's' : ''} au hasard dans ta main : ${e.count > 1 ? 'ils coûtent' : 'il coûte'} 0 PA pour ce combat.`); break;
      case 'ajoute-carte': parts.push(`Ajoute ${e.count} carte${e.count > 1 ? 's' : ''} ${e.from === 'neutre' ? 'neutre' : 'de n’importe quel Pokémon'} au hasard dans ta main${e.free ? ' (elles coûtent 0 PA ce tour)' : ''}.`); break;
      case 'bebe-attaque': parts.push(`${e.times > 1 ? `Le Bébé attaque ${e.times} fois` : 'Le Bébé attaque'}${e.status ? ` et inflige ${e.stacks} ${STATUS_INFO[e.status].label}` : ''}.`); break;
      case 'protection-aura': parts.push(`+1 Protection par ${e.per} Aura <i>(sans la consommer)</i>.`); break;
      case 'protection-par-soi': parts.push(`Gagne ${e.mult > 1 ? `${e.mult} × ` : ''}ta ${STATUS_INFO[e.status].label} en Protection.`); break;
      case 'ouvre-cadeau': parts.push('Ouvre un Cadeau : une carte de la Hotte revient améliorée, 6, 12 ou 18 dégâts… ou l’ennemi récupère 10 PV, ou un Charbon.'); break;
      case 'ouvre-cadeaux-main': parts.push('Ouvre tous les Cadeaux de ta main.'); break;
      case 'ajoute-cadeaux': parts.push(`Ajoute ${e.count} Cadeaux à ta main.`); break;
      case 'ruban': parts.push('Ton prochain Cadeau ne peut pas mal tourner.'); break;
      case 'sage': if ((e.naughty ?? 0) < 0) parts.push('Compte comme une technique (sage).'); else parts.push(`Compte pour ${1 + (e.nice ?? 0)} techniques (sage).`); break;
      case 'liste-noel': parts.push('Ajoute 2 points à Sage ou à Turbulent, au choix.'); break;
      case 'equinoxe': parts.push('La prochaine carte jouée ce tour compte comme <b>Solaire</b> et <b>Lunaire</b>.'); break;
      case 'point-noel': parts.push(e.side === 'sage' ? '+2 points Sage.' : '+2 points Turbulent.'); break;
      case 'depit-noel': parts.push('Sage : gagne autant de Protection que les dégâts que la cible prépare. Turbulent : lui inflige ce montant.'); break;
      case 'retire-charbon': parts.push('Retire un Charbon de ta main, ta défausse ou ta pioche.'); break;
      case 'etoile': parts.push('Allume l’Étoile : +3 Attaque jusqu’à la fin du combat (une fois par combat).'); break;
      case 'gel-degats': parts.push(`Inflige ${e.amount} dégâts à tous les ennemis pour chaque ennemi qui a au moins 1 Gel.`); break;
      case 'epuise-main-pioche': parts.push('Épuise ta main, puis pioche autant de cartes.'); break;
      case 'choix-epuisee': parts.push(`Reprends une carte de ta Hotte (cartes épuisées)${e.free ? ', gratuite ce tour' : ''}.`); break;
      case 'mues-doubles': parts.push('Tes Mues comptent double pour l’Attaque jusqu’à la fin du tour.'); break;
      case 'perd-statut': parts.push(`Consomme toute ta ${STATUS_INFO[e.status].label}.`); break;
      case 'pioche-par-soi': parts.push(`Pioche 1 carte par ${e.per} ${STATUS_INFO[e.status].label}.`); break;
      case 'protection-par-statut': parts.push(`Gagne ${e.mult > 1 ? `${e.mult} × ` : ''}la ${STATUS_INFO[e.status].label} de la cible en Protection.`); break;
      case 'soin-par-statut': parts.push(`Récupère ${e.mult > 1 ? `${e.mult} × ` : ''}la ${STATUS_INFO[e.status].label} de la cible en PV.`); break;
      case 'inspiration': parts.push('Au prochain tour, chaque carte jouée est jouée <b>deux fois</b>.'); break;
      case 'choix-type': parts.push(`Choisis un type : ${e.count > 1 ? `<b>${e.count}</b> cartes` : 'une carte'} de ce type au hasard, à 0 PA ce tour.`); break;
      case 'statut-par-soi': parts.push(`${STATUS_INFO[e.status].label} égale à ton ${STATUS_INFO[e.from].label}.`); break;
      case 'champion': parts.push(championFxText(e.id, e.n)); break;
      case 'neutre': parts.push(neutresPlusText(e)); break;
      case 'cremy': parts.push(cremyFxText(e, (fx) => lcFirst(cardText({ ...d, effects: fx, keywords: undefined }, null, null).replace(/<\/?p[^>]*>/g, ' ').trim()))); break;
      case 'brindibou': parts.push(brindibouFxText(e, (fx) => lcFirst(cardText({ ...d, effects: fx, keywords: undefined, onObserve: undefined }, null, null).replace(/<\/?p[^>]*>/g, ' ').trim()))); break;
      case 'zeraora': parts.push(zeraoraFxText(e, (fx) => cardText({ ...d, effects: fx, keywords: undefined, freeIfCourant: undefined, freeIfEnemyStatus: undefined }, null, null))); break;
      case 'detonation': if (e.status === 'brulure' && e.per === 2) { parts.push(`Déclenche Détonation${d.target === 'tous' ? ' sur tous les ennemis' : ''}${e.garde ? ` : gagne <b>${e.garde}</b> Protection par Brûlure consommée` : ''}.`); if (e.paSi !== undefined) parts.push(`Si plus de <b>${e.paSi}</b> Brûlure sont consommées, gagne 1 PA.`); break; }
        parts.push(`Consomme la ${STATUS_INFO[e.status].label} ${d.target === 'tous' ? 'de tous les ennemis' : 'de la cible'} : <b>${e.per}</b> dégâts par point.`); break;
      case 'propage-statut': parts.push(`Copie la ${STATUS_INFO[e.status].label} de la cible sur tous les autres ennemis.`); break;
      case 'pioche-si-statut': parts.push(`Si la cible a de la ${STATUS_INFO[e.status].label}, pioche ${e.amount}.`); break;
      case 'protection-par-bebe': parts.push(`Gagne ${e.mult > 1 ? `${e.mult} × ` : ''}la Puissance du Bébé en Protection.`); break;
      case 'bebe-garde': parts.push('Ce tour-ci, le Bébé attire toutes les attaques ennemies.'); break;
      case 'degats-prot-bebe': parts.push(`<b>Ressac</b> : inflige ${e.mult === 1 ? '' : e.mult === 0.5 ? 'la moitié de ' : `${e.mult} × `}la Protection du Bébé en dégâts${d.target === 'tous' ? ' à tous les ennemis' : ''}${e.consume ? ' ; le Bébé perd sa Protection' : ' (il la garde)'}.`); break;
      case 'double-prot-bebe': parts.push('Double la Protection du Bébé.'); break;
      case 'reve': parts.push(`Ajoute ${e.count > 1 ? `${e.count} cartes <b>Rêve</b>` : 'une carte <b>Rêve</b>'} en main : copie d’une carte de ta pioche, valeurs ×2, qui s’évapore en fin de tour.`); break;
      case 'foulard-coup': parts.push('Compte comme deux attaques sur la cible pour le <b>Foulard Rose</b>.'); break;
      case 'bebe-perd-pv': parts.push(`Le Bébé perd <b class="down">${e.amount}</b> PV (sans tomber K.O.) : Kangourex gagne de la Rage.`); break;
      case 'bebe-vers-joueur': parts.push('Gagne autant de Protection que le Bébé.'); break;
      case 'bebe-puissance': parts.push(`Le Bébé gagne <b>${e.amount}</b> Puissance.`); break;
      case 'bebe-soin': parts.push(`Soigne le Bébé de <b>${e.amount}</b> PV.`); break;
      case 'bebe-pvmax': parts.push(`Le Bébé gagne <b>${e.amount}</b> PV max.`); break;
      case 'bebe-protection': parts.push(`Le Bébé gagne <b>${e.amount}</b> Protection.`); break;
      case 'joue-pioche': parts.push(`Joue gratuitement les ${e.count} cartes du dessus de ta pioche.`); break;
      case 'argent': parts.push(`Gagne <b>${e.amount}</b> ₽.`); break;
      case 'permucoeur': parts.push((e.times ?? 1) > 1 ? `Enchante ${e.times} fois une autre carte de ta main, pour le reste de la run.` : 'Enchante au hasard une autre carte de ta main, pour le reste de la run.'); break;
      case 'multiplie-statut': parts.push(`${e.mult === 2 ? 'Double' : `Multiplie par ${e.mult}`} le ${STATUS_INFO[e.status].label} de la cible.`); break;
      case 'recharge': parts.push(`Au prochain tour, tu as <b>${e.amount}</b> PA de moins.`); break;
      case 'clone': parts.push(`Gagne <b>${e.amount}</b> Clone (Protection persistante).`); break;
      case 'lance-soleil': parts.push(`Au début de ton prochain tour, inflige <b>${e.amount}</b> dégâts à tous les ennemis. Au soleil, frappe tout de suite.`); break;
      case 'affaiblit': parts.push(`La cible a <b>${e.amount}</b> Attaque de moins ce tour.`); break;
      case 'gribouille': parts.push(e.tag
        ? `Copie la capacité de l'ennemi${e.enchant ? ', <b>enchantée</b>,' : ''} et la <b>tague</b> (couleur au choix). La toile taguée rejoint ton deck.`
        : `Copie la capacité que prépare l'ennemi${e.enchant ? ', <b>enchantée</b>' : ''} : elle rejoint ton deck pour la run.`); break;
      case 'invocation': parts.push(`Invocation <b>${e.amount}</b>.`); break;
      case 'bebe-furie': parts.push(`Le Bébé attaque ${e.bonus > 0 ? `${1 + e.bonus} fois` : 'une fois'}, plus 1 fois par attaque du Bébé déjà faite ce tour.`); break;
      case 'souvenir': parts.push('Le Bébé tombe K.O. : inflige ses PV en dégâts à tous les ennemis et gagne autant de Protection.'); break;
      case 'protection-pv-bebe': parts.push(`Gagne ${e.mult > 1 ? `${e.mult} × ` : ''}les PV du Bébé en Protection.`); break;
      case 'protection': parts.push(`Gagne <b>${e.amount}</b> Protection.`); break;
      case 'statut': {
        const s = STATUS_INFO[STATUS_ALIAS[e.status] ?? e.status].label;
        if (e.status === 'tenace') parts.push('<b>Tenace</b> : pas de K.O. avant ton prochain tour.');
        else if (e.status === 'etourdi') parts.push(e.on === 'soi' ? '<b>Étourdi</b> : tu passes ton prochain tour.' : `<b>Étourdi</b> : ${e.on === 'tous' ? 'les ennemis passent leur' : 'la cible passe son'} prochain tour (pas les gardiens).`);
        else if (e.status === 'affutage') parts.push(`Ta prochaine attaque inflige <b>+${e.stacks}</b> dégâts à chaque coup.`);
        else if (e.on === 'soi' && (e.status === 'attaque' || e.status === 'defense')) {
          // Valeur brute affichée (Contestation inverse l'effet en combat pour Vipélierre)
          parts.push(`${s} ${signed(e.stacks)}.`);
        } else if (e.on === 'soi') parts.push(['confusion', 'peur', 'paralysie', 'poison', 'brulure', 'sommeil', 'ligote'].includes(e.status) ? `Tu subis ${e.stacks} ${s}.` : `Gagne ${e.stacks} ${s}.`);
        else parts.push(`${e.si ? `Si la cible a ${STATUS_INFO[e.si].label} : applique` : 'Applique'} <b>${e.stacks}</b> ${s}${e.on === 'tous' ? ' à tous les ennemis' : ''}.`);
        break;
      }
      case 'baie-aleatoire': parts.push(`Gagne <b>${e.count}</b> baie${e.count > 1 ? 's' : ''} au hasard.`); break;
      case 'decouverte': parts.push(`Choisis 1 Aromate parmi ${e.count}${e.upgraded ? ' (améliorés)' : ''} : il rejoint ton deck jusqu'à la fin du combat.`); break;
      case 'pioche': parts.push(`Pioche <b>${e.amount}</b> carte${e.amount > 1 ? 's' : ''}.`); break;
      case 'pa': parts.push(`Gagne <b>${e.amount}</b> PA.`); break;
      case 'perte-pv': parts.push(d.character === 'riolu' ? `Perd <b>${e.amount}</b> PV <span class="aura-note">(+${e.amount} Aura)</span>.` : d.character === 'kangourex' ? `Perd <b>${e.amount}</b> PV <span class="aura-note">(+1 Rage)</span>.` : `Perd <b>${e.amount}</b> PV.`); break;
      case 'aura': parts.push(`Gagne <b>${e.amount}</b> Aura.`); break;
      case 'repos': parts.push(`Récupère <b>${Math.round((e.healPct ?? 0.5) * 100)} % de tes PV</b> et t’endors.`); break;
      case 'ajoute-sommeil': parts.push('Ajoute une carte de sommeil au hasard à ta main.'); break;
      case 'blabla': parts.push('Joue gratuitement une carte de ta main au hasard.'); break;
      case 'meteo': { const f = isWeather(e.id) ? WEATHER[e.id] : TERRAINS[e.id]; parts.push(`${isWeather(e.id) ? 'Météo' : 'Terrain'} <b>${f.name}</b> pendant ${e.turns} tours.`); break; }
      case 'aura-mult': parts.push(e.amount === 2 ? 'Double ton Aura.' : `Multiplie ton Aura par ${e.amount}.`); break;
    }
  }
  if (d.onDraw) {
    const t = d.onDraw.map((e) => e.kind === 'statut' ? `tu subis ${e.stacks} ${STATUS_INFO[e.status].label}` : e.kind === 'pa' ? `tu perds ${-e.amount} PA` : e.kind === 'perte-pv' ? `tu perds <b class="down">${e.amount}</b> PV` : '').filter(Boolean);
    const kind = d.id.startsWith('g-') ? 'Carte de gardien' : 'Malédiction';
    parts.push(t.length ? `${kind}. Quand tu la pioches, ${t.join(' et ')}.` : d.id === 'g-ecaille-poudreuse' ? `${kind}.` : `${kind}. Encombre ta main.`);
  }
  if (d.requires?.block) parts.push('<i>Jouable seulement avec de la Protection.</i>');
  if (d.requires?.asleep) parts.push('<i>Jouable seulement endormi.</i>');
  if (d.sleepOk) parts.push('<i>Jouable même endormi.</i>');
  if (d.requires?.mur) parts.push('<i>Jouable seulement sous un mur.</i>');
  if (d.requires?.mue) parts.push('<i>Jouable seulement avec au moins 1 Mue.</i>');
  if (d.requires?.premiere) parts.push('<i>Jouable seulement en première carte du tour.</i>');
  if (d.requires?.seule) parts.push('<i>Jouable seulement si c’est la dernière carte de ta main.</i>');
  if (d.requires?.aura && !d.effects.some((e) => e.kind === 'consomme-aura')) parts.push(`<i>Demande ${d.requires.aura} Aura.</i>`);
  if (d.id === 'g-ecaille-poudreuse') parts.push('Tant qu’elle encombre ta main au début de ton tour, tu ne pioches que <b>3</b> cartes.');
  if (d.id === 'voeu-brise') parts.push('Malédiction. À la fin de ton tour, si elle est dans ta main : perds <b class="down">2</b> PV.');
  if (d.imposteur?.upgraded) parts.push('La carte Usurpée est <b>améliorée</b>.');
  if (d.imposteur?.extraToDraw) parts.push(`Une copie de plus va dans ta pioche.`);
  if (d.imposteur?.block) parts.push(`En se transformant : ${d.imposteur.block} Protection.`);
  if (d.imposteur?.boost) parts.push(`En se transformant : ${STATUS_INFO[d.imposteur.boost.status].label} +${d.imposteur.boost.stacks}.`);
  if (d.imposteur?.inflict) parts.push(`En se transformant : ${d.imposteur.inflict.stacks} ${STATUS_INFO[d.imposteur.inflict.status].label} à un ennemi au hasard.`);
  if (d.imposteur?.discount) parts.push(`La carte Usurpée coûte ${d.imposteur.discount} PA de moins ce tour.`);
  if (d.freeIfCourant) parts.push(`<i>Coûte 0 avec au moins ${d.freeIfCourant} Courant.</i>`);
  if (d.freeIfEnemyStatus) parts.push(`<i>Coûte 0 si un ennemi a ${STATUS_INFO[d.freeIfEnemyStatus].label}.</i>`);
  if (d.onObserve?.length) parts.push(`<b>Si Observée et défaussée</b> : ${lcFirst(cardText({ ...d, effects: d.onObserve, onObserve: undefined, keywords: undefined }, null, null))}`);
  if (d.onExhaust?.length) parts.push(`<b>Si cette carte est épuisée</b> : ${cardText({ ...d, effects: d.onExhaust, onExhaust: undefined, keywords: undefined }, null, null)}`);
  for (const k of d.keywords ?? []) parts.push(k === 'adaptable' ? `<b class="adaptable">Adaptable</b> : ${adaptableText()}.` : `<i>${KEYWORD_LABELS[k]}.</i>`);
  if (d.destinee !== undefined) parts.push(`<i>Grandit à chaque K.O. (${d.destinee} K.O.)</i>`);
  if (d.xCost) parts.push('<i>Coût X : × les PA dépensés.</i>');
  if (d.typeHasard) parts.push('<i>Change de type au hasard à chaque pioche.</i>');
  // Zeraora : le mot « Courant » en jaune (hors Courant Marin, Contre-Courant et texte déjà coloré)
  // Deux effets identiques à la suite : une seule phrase « (×2) »
  const times = new Map<number, number>();
  for (let i = parts.length - 1; i > 0; i--) if (parts[i] === parts[i - 1]) { times.set(i - 1, (times.get(i) ?? 1) + 1); times.delete(i); parts.splice(i, 1); }
  for (const [i, n] of times) parts[i] = parts[i].startsWith('Pose le mur qui te manque') ? 'Pose les murs qui te manquent (5 tours).' : parts[i].replace(/\.?$/, ` (×${n}).`);
  const out = parts.join(' ').replace(/(?<![-\wÀ-ÿ"])Courant(?! Marin)(?![^<]*<\/span>)/g, '<span class="kw-courant">Courant</span>');
  // Crèmy : les noms des sucreries de leur couleur (hors texte déjà coloré)
  // Skin de Crèmy : les noms de base écrits dans un texte (« une Étoile », « tes Baies ») deviennent ceux du skin
  if (currentCremySkin() && (d.character === 'cremy' || d.id.startsWith('crem-'))) return out.replace(/(?<![-\wÀ-ÿ'’])(?:(une?|des|les|tes|ses) )?(Fraise|Baie|Cœur|Étoile|Trèfle|Fleur|Ruban)(s?)(?![\wÀ-ÿ])(?![^<]*<\/b>)/g, (_, art: string | undefined, w: string, s: string) => {
    const o = SWEET_IDS[w];
    const a = art === 'un' || art === 'une' ? (ornMasc(o) ? 'un ' : 'une ') : art ? `${art} ` : '';
    return `${a}<b class="sweet-name kw" style="color:${ORNS[o].color};--c:${ORNS[o].color}" data-tip="${sweetTipAttr(o)}">${ornShort(o, !!s)}</b>`;
  });
  if (d.character === 'cremy' || d.id.startsWith('crem-')) return out.replace(/(?<![-\wÀ-ÿ'’])(Fraise|Baie|Cœur|Étoile|Trèfle|Fleur|Ruban)(s?)(?![\wÀ-ÿ])(?![^<]*<\/b>)/g, (_, w: string, s: string) => { const o = SWEET_IDS[w]; return `<b class="sweet-name kw" style="color:${ORNS[o].color};--c:${ORNS[o].color}" data-tip="${sweetTipAttr(o)}">${w}${s}</b>`; });
  return out;
}
const SWEET_IDS: Record<string, OrnId> = { Fraise: 'fraise', Baie: 'baie', Cœur: 'coeur', Étoile: 'etoile', Trèfle: 'trefle', Fleur: 'fleur', Ruban: 'ruban' };

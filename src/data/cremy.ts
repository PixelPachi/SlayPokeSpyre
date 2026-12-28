// Crèmy (→ Charmilly) : ses sucreries (ornements posés comme les orbes du Défectueux) et ses crèmes.
// À l'acte 2, Crèmy évolue en Charmilly : on choisit sa crème (un passif chacune), et la sucrerie
// la plus posée pendant l'acte 1 devient son ornement favori (+1 à toutes ses valeurs).

export type OrnId = 'fraise' | 'baie' | 'coeur' | 'etoile' | 'trefle' | 'fleur' | 'ruban';
export type CremeId = 'vanille' | 'rubis' | 'matcha' | 'menthe' | 'citron' | 'salee' | 'melange-rubis' | 'melange-caramel' | 'tricolore';

export const ORN_IDS: OrnId[] = ['fraise', 'baie', 'coeur', 'etoile', 'trefle', 'fleur', 'ruban'];

export interface OrnDef {
  id: OrnId;
  name: string;
  icon: string;
  color: string;
  /** Texte de l'effet posé et de l'effet dégusté (valeurs de base). */
  pose: string;
  deguste: string;
}

export const ORNS: Record<OrnId, OrnDef> = {
  fraise: { id: 'fraise', name: 'Fraise en Sucre', icon: '🍓', color: '#ff6b81', pose: 'soigne 2 PV à la fin de ton tour', deguste: 'soigne 5 PV' },
  baie: { id: 'baie', name: 'Baie en Sucre', icon: '🫐', color: '#6f8cff', pose: '3 Protection à la fin de ton tour', deguste: '8 Protection' },
  coeur: { id: 'coeur', name: 'Cœur en Sucre', icon: '💗', color: '#ff7fc6', pose: '1 Attraction à un ennemi au hasard à la fin de ton tour', deguste: '3 dégâts par Attraction de l’ennemi le plus charmé' },
  etoile: { id: 'etoile', name: 'Étoile en Sucre', icon: '⭐', color: '#ffd23f', pose: '3 dégâts à un ennemi au hasard à la fin de ton tour', deguste: '6 dégâts à un ennemi au hasard' },
  trefle: { id: 'trefle', name: 'Trèfle en Sucre', icon: '🍀', color: '#3ecf6e', pose: '+1 PA au début de ton tour', deguste: '+1 PA et pioche 2 cartes' },
  fleur: { id: 'fleur', name: 'Fleur en Sucre', icon: '🌸', color: '#ff9e4f', pose: '2 Vampigraine à un ennemi au hasard à la fin de ton tour', deguste: '4 Vampigraine à tous les ennemis' },
  ruban: { id: 'ruban', name: 'Ruban en Sucre', icon: '🎀', color: '#b77cff', pose: 'ses dégâts augmentent de 4 à la fin de ton tour (commence à 6)', deguste: 'ses dégâts accumulés à l’ennemi qui a le moins de PV' },
};

export interface CremeDef {
  id: CremeId;
  name: string;
  /** Nom de la forme dans les sprites (PokeAPI). */
  sprite: string;
  color: string;
  passive: string;
  /** Recette de la Maison sous cette crème. */
  recette: string;
}

export const CREMES: CremeDef[] = [
  { id: 'vanille', name: 'Crème Vanille', sprite: 'vanilla-cream', color: '#f3d9c4', passive: 'Chaque combat commence avec une Étoile et une sucrerie de ton favori.', recette: 'Au début de ton tour, pose une sucrerie de ton favori.' },
  { id: 'rubis', name: 'Crème Rubis', sprite: 'ruby-cream', color: '#ff8fb1', passive: 'Chaque combat commence avec 2 Étoiles.', recette: 'Tes Étoiles infligent 3 dégâts de plus.' },
  { id: 'matcha', name: 'Crème Matcha', sprite: 'matcha-cream', color: '#a9d67a', passive: 'Chaque combat commence avec une Fleur et une Fraise.', recette: 'À la fin de ton tour, soigne 1 PV par sucrerie posée.' },
  { id: 'menthe', name: 'Crème Menthe', sprite: 'mint-cream', color: '#8fe3d8', passive: 'Chaque combat commence avec 2 Baies.', recette: 'Chaque sucrerie dégustée donne 4 Protection.' },
  { id: 'citron', name: 'Crème Citron', sprite: 'lemon-cream', color: '#f5e85a', passive: 'Chaque combat commence avec un Trèfle.', recette: 'Pioche 1 carte de plus au début de ton tour.' },
  { id: 'salee', name: 'Crème Salée', sprite: 'salted-cream', color: '#e9f1f4', passive: 'Un emplacement de sucrerie de plus ; chaque combat commence avec une Baie.', recette: 'L’effet posé de ta première sucrerie se déclenche deux fois.' },
  { id: 'melange-rubis', name: 'Mélange Rubis', sprite: 'ruby-swirl', color: '#ffb59c', passive: 'Chaque combat commence avec 2 Cœurs.', recette: 'Chaque Cœur dégusté donne aussi 2 Attraction à sa cible.' },
  { id: 'melange-caramel', name: 'Mélange Caramel', sprite: 'caramel-swirl', color: '#e6b47a', passive: 'Chaque combat commence avec un Ruban.', recette: 'Chaque sucrerie dégustée donne 1 Attaque.' },
  { id: 'tricolore', name: 'Mélange Tricolore', sprite: 'rainbow-swirl', color: '#f7d66b', passive: 'Chaque combat commence avec 3 sucreries au hasard.', recette: 'Au début de ton tour, pose une sucrerie au hasard.' },
];

/** Sucrerie (dans les sprites PokeAPI) de chaque ornement. */
export const ORN_SPRITE: Record<OrnId, string> = { fraise: 'strawberry-sweet', baie: 'berry-sweet', coeur: 'love-sweet', etoile: 'star-sweet', trefle: 'clover-sweet', fleur: 'flower-sweet', ruban: 'ribbon-sweet' };

/** N° de sprite d'une forme de Charmilly : 86900 + 10 × crème + sucrerie. */
export function charmillyDex(creme: CremeId, orn: OrnId): number {
  return 86900 + 10 * CREMES.findIndex((k) => k.id === creme) + ORN_IDS.indexOf(orn);
}

export const cremeDef = (id: CremeId | null | undefined): CremeDef | undefined => CREMES.find((k) => k.id === id);

/** Crème de Charmilly affichée sur les cartes (texte de Recette de la Maison). */
let shownCreme: CremeId | null = null;
export function setShownCreme(k: CremeId | null | undefined): void { shownCreme = k ?? null; }
export function currentCreme(): CremeId | null { return shownCreme; }

// ——— Skins de Crèmy : sucreries et crèmes propres au skin ———
// Les 7 emplacements gardent leurs effets (fraise = soin, baie = Protection…), mais changent de nom, de
// couleur, d'orbe et de sprite. Chaque skin propose 3 crèmes (des crèmes de base renommées).
export interface SkinOrn { name: string; plural: string; icon: string; color: string; masc: boolean; pose: string; deguste: string }
export interface CremySkinDef {
  orns: Record<OrnId, SkinOrn>;
  /** Crèmes proposées à l'évolution : crème de base (passif, Recette) → nom et couleur du skin. */
  cremes: { id: CremeId; name: string; color: string; passive: string }[];
}
const so = (name: string, icon: string, color: string, masc: boolean, pose: string, deguste: string, plural = `${name}s`): SkinOrn => ({ name, plural, icon, color, masc, pose, deguste });

export const CREMY_SKINS: Record<string, CremySkinDef> = {
  wagashi: {
    orns: {
      fraise: so('Mochi Fraise', '🍓', '#ff7f9a', true, 'soigne 1 PV par sorte de sucrerie posée à la fin de ton tour', 'soigne 3 PV + 1 par sorte de sucrerie posée', 'Mochis Fraise'),
      baie: so('Dorayaki', '🥞', '#d1914a', true, '2 Protection à la fin de ton tour', '4 Protection + 2 par sucrerie posée'),
      coeur: so('Nerikiri', '💗', '#ff8fc8', true, '1 Attraction à tous les ennemis à la fin de ton tour', 'retire l’Attraction de l’ennemi le plus charmé : 4 dégâts par Attraction retirée'),
      etoile: so('Konpeitō', '⭐', '#f5c542', true, '3 coups de 1 dégât au hasard à la fin de ton tour', '3 coups de 3 dégâts au hasard'),
      trefle: so('Dango', '🍡', '#6dc06a', true, 'pioche 1 carte au début de ton tour', '+2 PA'),
      fleur: so('Sakura Mochi', '🌸', '#ff9fbf', true, '2 Vampigraine à tous les ennemis à la fin de ton tour', 'soigne la moitié de la Vampigraine des ennemis', 'Sakura Mochis'),
      ruban: so('Taiyaki', '🐟', '#e0a24e', true, 'ses dégâts augmentent de 3 à la fin de ton tour (commence à 6)', 'ses dégâts accumulés à tous les ennemis'),
    },
    cremes: [
      { id: 'rubis', name: 'Crème Sakura', color: '#ffb7c9', passive: 'Chaque combat commence avec 2 Konpeitōs.' },
      { id: 'matcha', name: 'Crème Matcha', color: '#9fd07a', passive: 'Chaque combat commence avec un Sakura Mochi et un Mochi Fraise.' },
      { id: 'citron', name: 'Crème Yuzu', color: '#f6d64a', passive: 'Chaque combat commence avec un Dango.' },
    ],
  },
  chocolatiere: {
    orns: {
      fraise: so('Praliné Cerise', '🍒', '#e0405e', true, 'soigne 1 PV à la fin de ton tour', 'soigne 6 PV et +1 Arôme pour le combat', 'Pralinés Cerise'),
      baie: so('Truffe Noire', '🟤', '#a07050', false, '1 Poison à un ennemi au hasard à la fin de ton tour', '4 Poison à un ennemi au hasard', 'Truffes Noires'),
      coeur: so('Cœur Praliné', '💝', '#ff7fa8', true, '1 Attraction à un ennemi au hasard à la fin de ton tour', 'soigne autant de PV que l’Attraction de l’ennemi le plus charmé', 'Cœurs Pralinés'),
      etoile: so('Étoile Dorée', '✨', '#f2c14e', false, '+3 ₽ à la fin de ton tour', '8 dégâts à un ennemi au hasard et +5 ₽', 'Étoiles Dorées'),
      trefle: so('Palet Menthe', '🌿', '#4fd1a0', true, 'pioche 1 carte au début de ton tour', 'pioche 3 cartes', 'Palets Menthe'),
      fleur: so('Fleur de Cacao', '🌺', '#ff9a5c', false, '2 Brûlure à un ennemi au hasard à la fin de ton tour', '3 Brûlure à tous les ennemis', 'Fleurs de Cacao'),
      ruban: so('Ruban Caramel', '🍬', '#e8a63c', true, '−1 Attaque à un ennemi au hasard à la fin de ton tour', '−2 Attaque à tous les ennemis', 'Rubans Caramel'),
    },
    cremes: [
      { id: 'melange-caramel', name: 'Chocolat Noir', color: '#7a4a32', passive: 'Chaque combat commence avec un Ruban Caramel.' },
      { id: 'vanille', name: 'Chocolat au Lait', color: '#b07d55', passive: 'Chaque combat commence avec une Étoile Dorée et une sucrerie de ton favori.' },
      { id: 'salee', name: 'Chocolat Blanc', color: '#f1e4cc', passive: 'Un emplacement de sucrerie de plus ; chaque combat commence avec une Truffe Noire.' },
    ],
  },
};

const BASE_ORNS: Record<OrnId, { name: string; icon: string; color: string; pose: string; deguste: string }> = Object.fromEntries(ORN_IDS.map((o) => [o, { name: ORNS[o].name, icon: ORNS[o].icon, color: ORNS[o].color, pose: ORNS[o].pose, deguste: ORNS[o].deguste }])) as never;
const BASE_CREMES = CREMES.map((k) => ({ name: k.name, color: k.color, passive: k.passive }));
const BASE_MASC = new Set<OrnId>(['coeur', 'trefle', 'ruban']);
let cremySkin: string | undefined;

/** Applique (ou retire) les sucreries et crèmes d'un skin de Crèmy : noms, couleurs, icônes. */
export function setCremySkin(skin: string | undefined): void {
  const sk = skin ? CREMY_SKINS[skin] : undefined;
  cremySkin = sk ? skin : undefined;
  for (const o of ORN_IDS) Object.assign(ORNS[o], sk ? { name: sk.orns[o].name, icon: sk.orns[o].icon, color: sk.orns[o].color, pose: sk.orns[o].pose, deguste: sk.orns[o].deguste } : BASE_ORNS[o]);
  CREMES.forEach((k, i) => {
    const s = sk?.cremes.find((x) => x.id === k.id);
    Object.assign(k, s ? { name: s.name, color: s.color, passive: s.passive } : BASE_CREMES[i]);
  });
}
export const currentCremySkin = (): string | undefined => cremySkin;
export const cremySkinDef = (): CremySkinDef | undefined => (cremySkin ? CREMY_SKINS[cremySkin] : undefined);
/** Nom masculin (« un Dango ») ou féminin (« une Fraise ») ? */
export const ornMasc = (o: OrnId): boolean => cremySkinDef()?.orns[o].masc ?? BASE_MASC.has(o);
/** Nom court d'une sucrerie (sans « en Sucre »), au pluriel si demandé. */
export function ornShort(o: OrnId, plural = false): string {
  const sk = cremySkinDef()?.orns[o];
  if (sk) return plural ? sk.plural : sk.name;
  const n = ORNS[o].name.replace(' en Sucre', '');
  return plural && !n.endsWith('s') ? `${n}s` : n;
}
/** Crèmes proposées à l'évolution (celles du skin, ou les 9 de base). */
export const evolutionCremes = (): CremeDef[] => { const sk = cremySkinDef(); return sk ? sk.cremes.map((s) => CREMES.find((k) => k.id === s.id)!) : CREMES; };
/** Image d'orbe d'une sucrerie (ou de l'emplacement vide) selon le skin. */
export const orbImage = (o: OrnId | 'vide'): string => `ui/cremy/${cremySkin ? `${cremySkin}/` : ''}orbe-${o}.webp`;

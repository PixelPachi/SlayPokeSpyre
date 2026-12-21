// Évoli : ses huit évolutions (choisies au passage à l'acte 2), l'effet Adaptable de chacune et leurs talents.
import type { EeveeEvo } from '../core/model';
import type { PokeType } from '../core/types';

export interface EeveeEvoDef {
  id: EeveeEvo;
  name: string;
  dex: number;
  type: PokeType;
  /** Carte Évo qui débloque cette évolution. */
  evoCard: string;
  /** Effet Adaptable des cartes Évoli sous cette forme. */
  adaptable: string;
  /** Talent obtenu en acceptant sa nouvelle forme auprès de Célébi. */
  talent: { name: string; text: string };
  /** Couleur de l'évolution (cadres, logo). */
  color: string;
}

export const EEVEE_EVOS: EeveeEvoDef[] = [
  { id: 'aquali', name: 'Aquali', dex: 134, type: 'eau', evoCard: 'evo-thalasso', adaptable: 'gagne 3 Protection', color: '#3b8fe0',
    talent: { name: 'Absorb Eau', text: 'Tes attaques Eau te soignent de 3 PV.' } },
  { id: 'pyroli', name: 'Pyroli', dex: 136, type: 'feu', evoCard: 'evo-flambo', adaptable: 'déclenche la Détonation de la Brûlure de la cible (2 dégâts par Brûlure)', color: '#e8622c',
    talent: { name: 'Torche', text: 'Immunisé aux attaques Feu. Tes attaques Normal infligent 1 Brûlure.' } },
  { id: 'voltali', name: 'Voltali', dex: 135, type: 'electrik', evoCard: 'evo-dynamo', adaptable: 'inflige 4 dégâts', color: '#f2c531',
    talent: { name: 'Absorb Volt', text: 'Tes attaques Électrik te soignent de 3 PV. +25 % de dégâts contre un ennemi paralysé.' } },
  { id: 'mentali', name: 'Mentali', dex: 196, type: 'psy', evoCard: 'evo-psycho', adaptable: '+1 Attaque', color: '#c46fc9',
    talent: { name: 'Synchro', text: 'Quand un ennemi gagne de l’Attaque ou de la Défense, tu la gagnes aussi.' } },
  { id: 'noctali', name: 'Noctali', dex: 197, type: 'tenebres', evoCard: 'evo-tenebro', adaptable: '+1 Défense', color: '#3a3f55',
    talent: { name: 'Lueur Lunaire', text: 'Ta Défense s’ajoute aussi à ton Attaque.' } },
  { id: 'phyllali', name: 'Phyllali', dex: 470, type: 'plante', evoCard: 'evo-ecolo', adaptable: 'inflige 2 Vampigraine', color: '#5fb04a',
    talent: { name: 'Feuille Garde', text: 'Tu ne peux pas subir de statut.' } },
  { id: 'givrali', name: 'Givrali', dex: 471, type: 'glace', evoCard: 'evo-congelo', adaptable: 'inflige 1 Gel', color: '#7fd3e6',
    talent: { name: 'Corps Gel', text: 'Les ennemis qui ont du Gel t’infligent 25 % de dégâts en moins. +5 PV par tour quand il neige ou grêle.' } },
  { id: 'nymphali', name: 'Nymphali', dex: 700, type: 'fee', evoCard: 'evo-fabulo', adaptable: 'soigne un de tes statuts', color: '#f29ac4',
    talent: { name: 'Peau Féerique', text: 'Tes attaques Normal deviennent de type Fée et infligent 25 % de dégâts en plus.' } },
];

export const EEVEE_ADAPTABLE_BASE = 'pioche 1 carte';

export function eeveeEvo(id: EeveeEvo | null | undefined): EeveeEvoDef | undefined {
  return id ? EEVEE_EVOS.find((e) => e.id === id) : undefined;
}

/** Forme d'Évoli actuelle pour l'affichage des cartes (texte d'Adaptable). */
let shownForm: EeveeEvo | null = null;
export function setEeveeForm(f: EeveeEvo | null | undefined): void { shownForm = f ?? null; }
export function currentEeveeForm(): EeveeEvo | null { return shownForm; }

/** Effet Adaptable des autres Pokémon (une carte Adaptable obtenue hors d'Évoli) : lié à leur mécanique. */
export const OTHER_ADAPTABLE: Record<string, string> = {
  riolu: 'gagne 2 Aura',
  vipelierre: '2 Vampigraine sur un ennemi',
  kangourex: 'Invocation 2',
  caninos: 'gagne 2 Élan',
  mew: 'ajoute en main une carte au hasard d’un autre Pokémon',
  quelorior: 'ajoute en main une copie d’une carte de ta défausse',
  mime: 'pioche 1 carte qui coûte 0 ce tour',
  munja: 'gagne 1 Mue',
  zorua: '1 Tourmente sur un ennemi',
  duo: 'déclenche un Relais',
};
/** Pokémon joué (pour le texte d'Adaptable). */
let shownOwner = 'evoli';
let ownerSet: string | null = null;
export function setAdaptableOwner(c: string | null | undefined): void { shownOwner = c ?? 'evoli'; ownerSet = c ?? null; }
/** Pokémon joué en ce moment (null hors d'une run). */
export function adaptableOwner(): string | null { return ownerSet; }

/** Texte de l'effet Adaptable pour une forme (Évoli si aucune), ou celui du Pokémon joué s'il n'est pas Évoli. */
export function adaptableText(f: EeveeEvo | null = shownForm): string {
  if (shownOwner !== 'evoli' && OTHER_ADAPTABLE[shownOwner]) return OTHER_ADAPTABLE[shownOwner];
  return eeveeEvo(f)?.adaptable ?? EEVEE_ADAPTABLE_BASE;
}

// Capacités signature des dominants : une carte exclusive par dominant, avec le Pokémon dessiné dedans.
import type { EnemyMove } from '../core/model';
import { ENEMY_DEFS } from './enemies';

type Sig = Omit<EnemyMove, 'signature' | 'weight'> & { weight?: number };

export const ELITE_SIGNATURES: Record<string, Sig> = {
  // ——— Acte 1 ———
  rattatac: { id: 'croc-fatal', name: 'Croc Fatal', intent: 'attaque', pokeType: 'normal', damage: 18, playerStatus: { status: 'peur', stacks: 1 } },
  papilusion: { id: 'poudre-papillon', name: 'Poudre Papillon', intent: 'handicap', pokeType: 'insecte', playerStatus: { status: 'sommeil', stacks: 1 }, block: 8 },
  migalos: { id: 'toile-toxique', name: 'Toile Toxique', intent: 'handicap', pokeType: 'poison', playerStatus: { status: 'poison', stacks: 6 }, block: 6 },
  coxyclaque: { id: 'poing-etoile', name: 'Poing Étoilé', intent: 'attaque', pokeType: 'insecte', damage: 4, hits: 5 },
  chapignon: { id: 'spore-coup', name: 'Spore-Coup', intent: 'attaque', pokeType: 'plante', damage: 12, playerStatus: { status: 'sommeil', stacks: 1 } },
  pifeuil: { id: 'tornade-feuilles', name: 'Tornade de Feuilles', intent: 'attaque', pokeType: 'plante', damage: 6, hits: 3, playerStatus: { status: 'confusion', stacks: 2 } },
  cerifleur: { id: 'eclosion', name: 'Éclosion', intent: 'boost', pokeType: 'plante', meteo: 'zenith', heal: 12, selfStatus: { status: 'attaque', stacks: 2 } },
  cheniselle: { id: 'cocon-feuillu', name: 'Cocon Feuillu', intent: 'defense', pokeType: 'plante', block: 18, heal: 8 },
  couverdure: { id: 'cape-feuille', name: 'Cape de Feuilles', intent: 'boost', pokeType: 'insecte', block: 14, selfStatus: { status: 'defense', stacks: 2 } },
  manternel: { id: 'lame-maternelle', name: 'Lame Maternelle', intent: 'attaque', pokeType: 'plante', damage: 9, hits: 2, drain: true },
  xatu: { id: 'oracle-futur', name: 'Oracle du Futur', intent: 'attaque', pokeType: 'psy', damage: 16, pierce: true },
  mentali: { id: 'aube-psychique', name: 'Aube Psychique', intent: 'attaque', pokeType: 'psy', damage: 14, meteo: 'champ-psychique' },
  spectrum: { id: 'nuit-hantee', name: 'Nuit Hantée', intent: 'handicap', pokeType: 'spectre', meteo: 'brouillard', playerStatus: { status: 'peur', stacks: 2 } },
  ectoplasma: { id: 'festin-cauchemars', name: 'Festin de Cauchemars', intent: 'attaque', pokeType: 'spectre', damage: 10, playerStatus: { status: 'sommeil', stacks: 1 }, drain: true },
  // ——— Acte 2 ———
  nosferalto: { id: 'morsure-vampirique', name: 'Morsure Vampirique', intent: 'attaque', pokeType: 'vol', damage: 8, hits: 2, drain: true, playerStatus: { status: 'poison', stacks: 3 } },
  parasect: { id: 'spore-parasite', name: 'Spore Parasite', intent: 'handicap', pokeType: 'insecte', playerStatus: { status: 'vampigraine', stacks: 5 }, heal: 10 },
  flagadoss: { id: 'raz-de-maree', name: 'Raz-de-Marée', intent: 'attaque', pokeType: 'eau', damage: 18, meteo: 'pluie' },
  tentacruel: { id: 'etreinte-venin', name: 'Étreinte Venimeuse', intent: 'attaque', pokeType: 'poison', damage: 10, playerStatus: { status: 'ligote', stacks: 2 } },
  chartor: { id: 'eruption-cendree', name: 'Éruption Cendrée', intent: 'attaque', pokeType: 'feu', damage: 14, meteo: 'zenith', playerStatus: { status: 'brulure', stacks: 2 } },
  galegon: { id: 'charge-blindee', name: 'Charge Blindée', intent: 'attaque', pokeType: 'acier', damage: 22, block: 10 },
  bastiodon: { id: 'rempart', name: 'Rempart', intent: 'defense', pokeType: 'acier', block: 30, selfStatus: { status: 'defense', stacks: 1 } },
  tarinorme: { id: 'boussole-magnetique', name: 'Boussole Magnétique', intent: 'attaque', pokeType: 'acier', damage: 12, meteo: 'champ-electrifie', playerStatus: { status: 'paralysie', stacks: 2 } },
  mygavolt: { id: 'filet-electrique', name: 'Filet Électrique', intent: 'attaque', pokeType: 'electrik', damage: 5, hits: 3, playerStatus: { status: 'paralysie', stacks: 2 } },
  lamperoie: { id: 'decharge-abyssale', name: 'Décharge Abyssale', intent: 'attaque', pokeType: 'electrik', damage: 20, meteo: 'pluie' },
  lamantine: { id: 'blizzard-polaire', name: 'Blizzard Polaire', intent: 'attaque', pokeType: 'glace', damage: 13, meteo: 'grele', playerStatus: { status: 'gel', stacks: 1 } },
  lippoutou: { id: 'baiser-glace', name: 'Baiser Glacé', intent: 'handicap', pokeType: 'glace', playerStatus: { status: 'gel', stacks: 2 }, meteo: 'neige', heal: 8 },
  // ——— Acte 3 ———
  mackogneur: { id: 'quadruple-poing', name: 'Quadruple Poing', intent: 'attaque', pokeType: 'combat', damage: 7, hits: 4 },
  kicklee: { id: 'coup-de-pied-ressort', name: 'Pied Ressort', intent: 'attaque', pokeType: 'combat', damage: 26, pierce: true },
  ymphect: { id: 'mur-de-sable', name: 'Mur de Sable', intent: 'boost', pokeType: 'roche', meteo: 'tempete-sable', block: 24, selfStatus: { status: 'defense', stacks: 2 } },
  cizayox: { id: 'pinces-acier', name: 'Pinces d’Acier', intent: 'attaque', pokeType: 'acier', damage: 10, hits: 2, playerStatus: { status: 'defense', stacks: -2 } },
  drattak: { id: 'meteore-draco', name: 'Météore Draco', intent: 'attaque', pokeType: 'dragon', damage: 28, selfStatus: { status: 'attaque', stacks: -2 } },
  metalosse: { id: 'meteor-supreme', name: 'Météor Suprême', intent: 'attaque', pokeType: 'acier', damage: 24, pierce: true },
  maganon: { id: 'fournaise-ardente', name: 'Fournaise Ardente', intent: 'attaque', pokeType: 'feu', damage: 18, meteo: 'soleil-intense', playerStatus: { status: 'brulure', stacks: 3 } },
  dimoret: { id: 'griffe-givre', name: 'Griffe de Givre', intent: 'attaque', pokeType: 'glace', damage: 7, hits: 3, meteo: 'neige', playerStatus: { status: 'gel', stacks: 1 } },
  tranchodon: { id: 'tranche-dragon', name: 'Tranche-Dragon', intent: 'attaque', pokeType: 'dragon', damage: 30, recoil: 8 },
  trioxhydre: { id: 'tri-morsure', name: 'Tri-Morsure', intent: 'attaque', pokeType: 'tenebres', damage: 9, hits: 3, playerStatus: { status: 'peur', stacks: 2 } },
  rhinoferos: { id: 'perce-roc', name: 'Perce-Roc', intent: 'attaque', pokeType: 'sol', damage: 24, meteo: 'tempete-sable', pierce: true },
  // ——— Acte 4-5 ———
  noctunoir: { id: 'requiem', name: 'Requiem', intent: 'attaque', pokeType: 'spectre', damage: 16, meteo: 'brouillard', playerStatus: { status: 'peur', stacks: 2 } },
  massko: { id: 'tempete-sylvestre', name: 'Tempête Sylvestre', intent: 'attaque', pokeType: 'plante', damage: 9, hits: 3, meteo: 'champ-herbu' },
  'gallame-mega': { id: 'lame-sacree', name: 'Lame Sacrée', intent: 'attaque', pokeType: 'psy', damage: 36, pierce: true },
  'gardevoir-mega': { id: 'etreinte-feerique', name: 'Étreinte Féerique', intent: 'attaque', pokeType: 'fee', damage: 26, meteo: 'champ-brumeux', drain: true },
  // ——— Neuvartault, Grotte Taupiqueur, Tour Carillon ———
  floette: { id: 'pluie-de-petales', name: 'Pluie de Pétales', art: 'sig-pluie-de-petales', intent: 'attaque', pokeType: 'fee', damage: 5, hits: 3, playerStatus: { status: 'confusion', stacks: 1 } },
  pandarbare: { id: 'rixe-sauvage', name: 'Rixe Sauvage', intent: 'attaque', pokeType: 'combat', damage: 18, playerStatus: { status: 'peur', stacks: 1 }, recoil: 4 },
  'triopikeur-dominant': { id: 'triple-tunnel', name: 'Triple Tunnel', intent: 'attaque', pokeType: 'sol', damage: 5, hits: 3, block: 6 },
  'triopikeur-alola-dominant': { id: 'cheveux-d-acier', name: 'Chevelure d’Acier', intent: 'attaque', pokeType: 'acier', damage: 16, pierce: true },
  raikou: { id: 'fulgurance-celeste', name: 'Fulgurance Céleste', intent: 'attaque', pokeType: 'electrik', damage: 9, hits: 3, playerStatus: { status: 'paralysie', stacks: 2 } },
  entei: { id: 'eruption-sacree', name: 'Éruption Sacrée', intent: 'attaque', pokeType: 'feu', damage: 26, meteo: 'zenith', playerStatus: { status: 'brulure', stacks: 3 } },
  suicune: { id: 'aurore-purifiante', name: 'Aurore Purifiante', intent: 'attaque', pokeType: 'eau', damage: 16, heal: 16, meteo: 'pluie' },
  // ——— Parc Safari, Bosquet Tagué, Plaine Obsidienne, Grotte Termi ———
  insecateur: { id: 'tranche-eclair', name: 'Tranche Éclair', intent: 'attaque', pokeType: 'insecte', damage: 6, hits: 3, playerStatus: { status: 'defense', stacks: -1 } },
  scarabrute: { id: 'corne-broyeuse', name: 'Corne Broyeuse', intent: 'attaque', pokeType: 'insecte', damage: 16, playerStatus: { status: 'ligote', stacks: 2 } },
  filentrappe: { id: 'piege-de-fil', name: 'Piège de Fil', intent: 'defense', pokeType: 'insecte', block: 16, playerStatus: { status: 'ligote', stacks: 3 } },
  terracruel: { id: 'racines-voraces', name: 'Racines Voraces', intent: 'attaque', pokeType: 'plante', damage: 12, drain: true, meteo: 'champ-herbu' },
  cerbyllin: { id: 'sprint-bouclier', name: 'Sprint Bouclier', intent: 'attaque', pokeType: 'psy', damage: 15, block: 12 },
  ursaking: { id: 'assaut-frontal', name: 'Assaut Frontal', intent: 'attaque', pokeType: 'sol', damage: 26, selfStatus: { status: 'defense', stacks: -1 } },
  bruyverne: { id: 'bourrasque-sonique', name: 'Bourrasque Sonique', intent: 'attaque', pokeType: 'dragon', damage: 10, hits: 3, playerStatus: { status: 'confusion', stacks: 2 } },
  galeking: { id: 'rempart-d-acier', name: 'Rempart d’Acier', intent: 'attaque', pokeType: 'acier', damage: 20, block: 20 },
  // ——— La Nuit Noire : dominants Gigamax ———
  'papilusion-gigamax': { id: 'poudre-g-max', name: 'Poudre G-Max', intent: 'handicap', pokeType: 'insecte', playerStatus: { status: 'paralysie', stacks: 2 }, block: 10 },
  'miaouss-gigamax': { id: 'pactole-g-max', name: 'Pactole G-Max', intent: 'attaque', pokeType: 'normal', damage: 14, playerStatus: { status: 'confusion', stacks: 2 } },
  'pomdrapi-gigamax': { id: 'acidite-g-max', name: 'Acidité G-Max', intent: 'attaque', pokeType: 'plante', damage: 13, playerStatus: { status: 'defense', stacks: -2 } },
  'dratatin-gigamax': { id: 'nectar-g-max', name: 'Nectar G-Max', intent: 'defense', pokeType: 'plante', block: 16, heal: 12 },
  'dracaufeu-gigamax': { id: 'fournaise-g-max', name: 'Fournaise G-Max', intent: 'attaque', pokeType: 'feu', damage: 22, meteo: 'zenith', playerStatus: { status: 'brulure', stacks: 3 } },
  'ronflex-gigamax': { id: 'recolte-g-max', name: 'Récolte G-Max', intent: 'attaque', pokeType: 'normal', damage: 24, heal: 14 },
  'ectoplasma-gigamax': { id: 'hantise-g-max', name: 'Hantise G-Max', intent: 'attaque', pokeType: 'spectre', damage: 20, playerStatus: { status: 'peur', stacks: 2 } },
  'lokhlass-gigamax': { id: 'resonance-g-max', name: 'Résonance G-Max', intent: 'attaque', pokeType: 'glace', damage: 18, block: 18, meteo: 'neige', playerStatus: { status: 'gel', stacks: 1 } },
  // ——— Nouvelles zones ———
  sharpedo: { id: 'torpille-abyssale', name: 'Torpille Abyssale', intent: 'attaque', pokeType: 'eau', damage: 20, playerStatus: { status: 'peur', stacks: 1 } },
  serpang: { id: 'etau-des-abysses', name: 'Étau des Abysses', intent: 'attaque', pokeType: 'eau', damage: 8, playerStatus: { status: 'ligote', stacks: 3 } },
  rosabyss: { id: 'chant-des-profondeurs', name: 'Chant des Profondeurs', intent: 'handicap', pokeType: 'eau', playerStatus: { status: 'confusion', stacks: 2 }, heal: 10, ally: true },
  'corvaillus-dynamax': { id: 'rafale-g-max', name: 'Rafale G-Max', intent: 'attaque', pokeType: 'vol', damage: 22, meteo: 'turbulence' },
  'torgamord-dynamax': { id: 'morsure-g-max', name: 'Morsure G-Max', intent: 'attaque', pokeType: 'eau', damage: 20, playerStatus: { status: 'defense', stacks: -2 } },
  'monthracite-dynamax': { id: 'fournaise-g-max', name: 'Fournaise G-Max', intent: 'attaque', pokeType: 'roche', damage: 16, playerStatus: { status: 'brulure', stacks: 4 } },
  'fort-ivoire': { id: 'defenses-anciennes', name: 'Défenses Anciennes', intent: 'attaque', pokeType: 'sol', damage: 10, hits: 2, block: 12 },
  'flotte-meche': { id: 'murmure-spectral', name: 'Murmure Spectral', intent: 'attaque', pokeType: 'spectre', damage: 14, playerStatus: { status: 'peur', stacks: 2 } },
  'hotte-de-fer': { id: 'livraison-givree', name: 'Livraison Givrée', intent: 'attaque', pokeType: 'glace', damage: 18, meteo: 'neige', playerStatus: { status: 'gel', stacks: 2 } },
  'tetes-de-fer': { id: 'triple-salve', name: 'Triple Salve', intent: 'attaque', pokeType: 'tenebres', damage: 7, hits: 3 },
  'rugit-lune': { id: 'lune-rugissante', name: 'Lune Rugissante', intent: 'attaque', pokeType: 'dragon', damage: 24, selfStatus: { status: 'attaque', stacks: 1 } },
  'garde-de-fer': { id: 'lame-du-futur', name: 'Lame du Futur', intent: 'attaque', pokeType: 'fee', damage: 20, pierce: true },
  zeroid: { id: 'toxine-parasite', name: 'Toxine Parasite', intent: 'handicap', pokeType: 'poison', playerStatus: { status: 'poison', stacks: 8 }, block: 10 },
  mouscoto: { id: 'poing-ultra', name: 'Poing Ultra', intent: 'attaque', pokeType: 'combat', damage: 26 },
  cablifere: { id: 'surtension-ultra', name: 'Surtension Ultra', intent: 'attaque', pokeType: 'electrik', damage: 12, meteo: 'champ-electrifie', playerStatus: { status: 'paralysie', stacks: 2 } },
  katagami: { id: 'coupe-origami', name: 'Coupe Origami', intent: 'attaque', pokeType: 'acier', damage: 9, hits: 3 },
  engloutyran: { id: 'festin-infini', name: 'Festin Infini', intent: 'attaque', pokeType: 'tenebres', damage: 18, drain: true, discard: 1 },
};

for (const [id, s] of Object.entries(ELITE_SIGNATURES)) {
  const e = ENEMY_DEFS[id];
  if (e && !e.moves.some((m) => m.id === s.id)) e.moves.push({ weight: 22, ...s, signature: true });
}

// ——— Effets en plus sur des capacités ennemies courantes (pour varier les combats) ———
// Météo et terrain déclenchés par les capacités du même nom
const WEATHER_BY_NAME: Record<string, EnemyMove['meteo']> = {
  'Grêle': 'grele', 'Tempêtesable': 'tempete-sable', 'Tempête de Sable': 'tempete-sable', 'Zénith': 'zenith', 'Danse Pluie': 'pluie',
  'Brouillard': 'brouillard', 'Neige': 'neige', 'Déluge': 'deluge', 'Turbulence': 'turbulence', 'Soleil Intense': 'soleil-intense',
  'Champ Herbu': 'champ-herbu', 'Champ Électrifié': 'champ-electrifie', 'Champ Psychique': 'champ-psychique', 'Champ Brumeux': 'champ-brumeux',
};
type Extra = Partial<Pick<EnemyMove, 'playerStatus' | 'drain' | 'pierce' | 'recoil'>>;
const EXTRA_BY_NAME: Record<string, Extra> = {
  'Crocs Feu': { playerStatus: { status: 'brulure', stacks: 1 } },
  'Crocs Éclair': { playerStatus: { status: 'paralysie', stacks: 1 } },
  'Poing de Feu': { playerStatus: { status: 'brulure', stacks: 2 } },
  'Poing Éclair': { playerStatus: { status: 'paralysie', stacks: 1 } },
  'Poing Glace': { playerStatus: { status: 'gel', stacks: 1 } },
  'Ébullition': { playerStatus: { status: 'brulure', stacks: 2 } },
  'Lame d\'Air': { playerStatus: { status: 'peur', stacks: 1 } },
  'Éboulement': { playerStatus: { status: 'peur', stacks: 1 } },
  'Mâchouille': { playerStatus: { status: 'defense', stacks: -1 } },
  'Machouille': { playerStatus: { status: 'defense', stacks: -1 } },
  'Vampi-Poing': { drain: true }, 'Vampipoing': { drain: true }, 'Vampibaiser': { drain: true }, 'Dévorêve': { drain: true }, 'Méga-Sangsue': { drain: true },
  'Feinte': { pierce: true }, 'Aéropique': { pierce: true },
  'Bélier': { recoil: 3 }, 'Boutefeu': { recoil: 5 }, 'Fracass\'Tête': { recoil: 6 },
};
for (const e of Object.values(ENEMY_DEFS)) for (const m of e.moves) {
  if (m.signature) continue;
  const w = WEATHER_BY_NAME[m.name];
  if (w && !m.meteo) m.meteo = w;
  const x = EXTRA_BY_NAME[m.name];
  if (!x || m.damage === undefined) continue;
  if (x.playerStatus && !m.playerStatus) m.playerStatus = x.playerStatus;
  if (x.drain && !m.drain) m.drain = true;
  if (x.pierce && !m.pierce) m.pierce = true;
  if (x.recoil && !m.recoil) m.recoil = x.recoil;
}

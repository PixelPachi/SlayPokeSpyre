import { currentEeveeForm } from '../data/evoli';
// Images des cartes faites avec Gemini : un cadre par personnage (+ neutre) et une illustration par capacité.
// Il suffit de déposer les PNG dans src/assets/cartes/ : seules les images présentes sont utilisées,
// sinon la carte garde son cadre dessiné en CSS et l'icône de sa catégorie.

const FRAMES = import.meta.glob<string>('../assets/cartes/cadres/*.{png,webp}', { eager: true, query: '?url', import: 'default' });
// Illustrations des capacités (src/assets/cartes/illustrations/) :
//   neutres/<slug>.webp            version sans Pokémon, utilisée par au moins une carte du joueur
//   ennemis/<slug>.webp            version sans Pokémon, utilisée seulement par les ennemis
//   <perso>/<slug>.webp            version dessinée avec ce Pokémon
//   <perso>/<skin>/<slug>.webp     version propre à un skin (id du skin dans data/skins.ts)
const ARTS = import.meta.glob<string>('../assets/cartes/illustrations/**/*.{png,webp,jpg}', { eager: true, query: '?url', import: 'default' });

const byName = (files: Record<string, string>) =>
  new Map(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace(/\.(png|webp)$/, ''), url]));
const FRAME_URLS = byName(FRAMES);
const FULL = import.meta.glob<string>('../assets/cartes/full/*.{png,webp,jpg}', { eager: true, query: '?url', import: 'default' });
const FULL_URLS = new Map(Object.entries(FULL).map(([p, u]) => [p.split('/').pop()!.replace(/\.(png|webp|jpg)$/, ''), u]));
/** Illustration plein cadre d'une carte full art (par identifiant de base). */
export function fullArtUrl(id: string): string | undefined {
  return FULL_URLS.get(id.replace(/^.*:/, ''));
}
const ORBS = import.meta.glob<string>('../assets/orbes/*.{png,webp}', { eager: true, query: '?url', import: 'default' });
const ORB_URLS = byName(ORBS);
const BACKS = import.meta.glob<string>('../assets/ui/dos-*.{png,webp}', { eager: true, query: '?url', import: 'default' });
const BACK_URLS = byName(BACKS);

/** Dos de carte Gemini d'un personnage (pour la pioche). */
export function backUrl(character: string): string | undefined {
  if (cardSkin === 'tisserand' && character === 'vipelierre') return BACK_URLS.get('dos-vip-tisserand');
  if ((cardSkin === 'wagashi' || cardSkin === 'chocolatiere') && character === 'cremy') return BACK_URLS.get(`dos-crem-${cardSkin}`) ?? BACK_URLS.get('dos-cremy');
  return BACK_URLS.get(`dos-${character}`);
}

/** Orbe d'énergie Gemini d'un personnage (« neutre » pour les cartes communes). */
export function orbUrl(character: string): string | undefined {
  return ORB_URLS.get(frameFile(character)) ?? (character === 'quelorior' ? ORB_URLS.get('neutre') : undefined);
}
/** Dossiers des versions sans Pokémon (anciennement à la racine), dans l'ordre de recherche. */
const SHARED = ['neutres', 'ennemis'];
/**
 * Clés de recherche : « <slug> » pour les versions sans Pokémon (neutres/, ennemis/) et « <perso>/<slug> »
 * pour un personnage (son dossier, puis ses sous-dossiers de skin). Un même slug n'existe qu'une fois par niveau.
 */
const ART_URLS = (() => {
  const m = new Map<string, string>();
  const entries = Object.entries(ARTS).map(([path, url]) => ({ parts: path.split('/illustrations/')[1].replace(/\.(png|webp|jpg)$/, '').split('/'), url }));
  // Les fichiers les moins profonds d'abord : la version de base d'un personnage passe avant celle d'un skin
  entries.sort((a, b) => a.parts.length - b.parts.length || SHARED.indexOf(b.parts[0]) - SHARED.indexOf(a.parts[0]));
  for (const { parts, url } of entries) {
    const slug = parts[parts.length - 1];
    const key = SHARED.includes(parts[0]) ? slug : `${parts[0]}/${slug}`;
    if (!m.has(key)) m.set(key, url);
  }
  return m;
})();

/** Nom de fichier d'une capacité : « Écras'Face » → ecras-face. */
export function artSlug(name: string): string {
  return name.replace(/œ/g, 'oe').replace(/Œ/g, 'Oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Fichier du cadre : un par personnage, « neutre » pour les cartes que tout le monde peut apprendre. */
let cardSkin: string | undefined;
/** Skin de la run en cours qui change les cadres et les orbes (Nectar et Venin : rose nacré / violet-vert toxique). */
export function setCardSkin(skin: string | undefined): void { cardSkin = skin; }
/** Orbe de PA du joueur en combat : suit le skin joué (contrairement aux cadres, liés aux cartes). */
export function playerOrbKey(character: string): string {
  if (cardSkin === 'nectar' && character === 'duo') return 'duo-nectar-both';
  if (cardSkin === 'tisserand' && character === 'vipelierre') return 'vip-tisserand';
  if (cardSkin === 'magma' && character === 'riolu') return 'rio-magma';
  if (cardSkin === 'lanterne' && character === 'caninos') return 'can-lanterne';
  if (cardSkin === 'hisui' && character === 'caninos') return 'can-hisui';
  if (cardSkin === 'galar' && character === 'mime') return 'mime-galar';
  if (cardSkin === 'zhisui' && character === 'zorua') return 'zor-hisui';
  if (cardSkin === 'bhisui' && character === 'brindibou') return 'brin-hisui';
  if ((cardSkin === 'wagashi' || cardSkin === 'chocolatiere') && character === 'cremy' && ORB_URLS.has(`crem-${cardSkin}`)) return `crem-${cardSkin}`;
  if (cardSkin === 'glitch' && character === 'mew') return 'mew-glitch';
  if (cardSkin === 'dragon' && character === 'kangourex') return 'kan-dragon';
  if (cardSkin === 'noel' && character === 'munja') return 'mun-noel';
  if (cardSkin === 'eclipse' && character === 'evoli') return currentEeveeForm() === 'mentali' ? 'evo-eclipse-soleil' : currentEeveeForm() === 'noctali' ? 'evo-eclipse-lune' : 'evo-eclipse';
  if (cardSkin === 'ningale' && character === 'munja') return 'mun-ningale';
  if (character === 'evoli' && currentEeveeForm()) return `evo-${currentEeveeForm()}`;
  if (character === 'quelorior') return 'quel-pinceau'; // compteur de PA : la boule pinceau (bois, laiton, peinture)
  return character;
}
export function frameFile(character: string): string {
  // Le cadre suit la carte (clé donnée par frameKey), jamais le skin joué
  if (character === 'duo') return 'duo-both';
  if (character === 'chroma') return 'chroma';
  // Quelorior : ses propres cartes (Gribouille, Tournoi…) ont le cadre pinceau ; ses copies gardent toile / éclaboussure
  if (character === 'quelorior') return FRAME_URLS.has('quel-pinceau') ? 'quel-pinceau' : 'neutre';
  return character === 'normal' ? 'neutre' : character;
}

export function frameUrl(character: string): string | undefined {
  return FRAME_URLS.get(frameFile(character));
}

export function artUrl(name: string, character?: string): string | undefined {
  const slug = artSlug(name.replace(/\+$/, ''));
  return (character && ART_URLS.get(`${character}/${slug}`)) || ART_URLS.get(slug);
}

/** Illustration sans Pokémon pour une attaque ennemie : neutre, sinon celle de Caninos ou de Kangourex
 *  (sauf leurs cartes de départ, où leur Pokémon est dessiné). */
const WITH_POKEMON = new Set(['caninos/griffe', 'caninos/flammeche', 'caninos/morsure', 'kangourex/ecras-face', 'kangourex/coup-d-main', 'kangourex/coup-double']);
export function artNoPokemon(name: string): string | undefined {
  const slug = artSlug(name);
  for (const key of [slug, `caninos/${slug}`, `kangourex/${slug}`]) {
    if (!WITH_POKEMON.has(key) && ART_URLS.get(key)) return ART_URLS.get(key);
  }
  return undefined;
}

// Icônes Gemini des statuts, de l'Aura, des talents, de la Protection et des intentions ennemies.
const ICONS = import.meta.glob<string>('../assets/ui/statuts/*.png', { eager: true, query: '?url', import: 'default' });
const ICON_URLS = byName(ICONS);
/** Icône d'un statut / élément d'interface (undefined si l'image n'existe pas encore). */
export function iconUrl(name: string): string | undefined {
  return ICON_URLS.get(name);
}
/** Balise <img> de l'icône, ou chaîne vide. */
export function iconImg(name: string, cls = 'ico'): string {
  const u = ICON_URLS.get(name);
  return u ? `<img class="${cls}" src="${u}" alt="">` : '';
}

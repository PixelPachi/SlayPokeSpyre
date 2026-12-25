// Cadrage des décors de zone : [largeur du fond en px, décalage vertical en px] pour que
// le bord arrière des plateformes lisses tombe juste derrière les pieds des Pokémon (scène 1280×680).
export const ZONE_BG: Record<string, [number, number]> = {
  'bois-aux-chenes': [1280, -81],
  'bois-clematis': [1280, -103],
  'foret-d-empoigne': [1475, -234],
  'foret-de-jade': [1382, -182],
  'foret-de-vestigion': [1408, -197],
  'grotte-electrolithe': [1280, -58],
  'mont-abrupt': [1280, -84],
  'mont-argente': [1280, -70],
  'mont-chimnee': [1280, -94],
  'mont-couronne': [1280, -68],
  'mont-selenite': [1280, -99],
  'pilier-celeste': [1280, -102],
  'puits-ramoloss': [1280, -110],
  'route-victoire': [1288, -129],
  'sommet-tour-du-temps': [1280, -119],
  'tour-dragospire': [1280, -111],
  'salle-originelle': [1400, -4],
  'tour-lavanville': [1280, -96],
  'foret-de-neuvartault': [1280, -25],
  'grotte-taupiqueur': [1280, -75],
  'tour-carillon': [1280, -62],
  'colonnes-lances': [1280, -215],
  'parc-safari': [1280, -70],
  'bosquet-tague': [1280, -70],
  'plaine-obsidienne': [1280, -72],
  'grotte-termi': [1280, -100],
  'nuit-noire': [1280, -110],
};

/** Cadrage effectif : on garde la ligne des pieds (y≈390 dans la scène) au même endroit du décor,
 *  mais on agrandit l'image si besoin pour qu'elle couvre toute la hauteur de la scène (680 px)
 *  — sinon une bande de couleur unie apparaissait en bas de l'écran. Décors en 1600×894. */
export function zoneBgFrame(id: string): [number, number] | null {
  const fr = ZONE_BG[id];
  if (!fr) return null;
  const [w, off] = fr, ratio = 894 / 1600, feet = 390, sceneH = 684;
  const h = w * ratio;
  if (off <= 0 && off + h >= sceneH) return [w, off];
  // zoom autour de la ligne des pieds (limité à +20 %), puis on cale le bas de l'image sur le bas de la scène
  const s = Math.min(1.2, Math.max(1, (sceneH - feet) / (h - (feet - off))));
  const o = Math.min(0, Math.max(feet - (feet - off) * s, sceneH - h * s));
  return [Math.ceil(w * s), Math.floor(o)];
}

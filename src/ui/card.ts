import { TAG_COLORS, tagFxName } from '../data/tissage';
import { ENCHANTS, cardDef } from '../data/cards';
import { TERRAINS, WEATHER } from '../core/weather';
import { adaptableOwner, adaptableText, currentEeveeForm, eeveeEvo } from '../data/evoli';
import { CHARACTERS } from '../data/characters';
// Rendu HTML d'une carte, partagé par le combat, les récompenses, la boutique et le deck.
import type { CardDef } from '../core/model';
import { TYPE_LABELS } from '../core/types';
import { CATEGORY_LABELS, CHARACTER_COLORS, STATUS_INFO, TYPE_COLORS, cardText } from './labels';
import { asset, esc } from './util';
import { artNoPokemon, artUrl, orbUrl, frameUrl, fullArtUrl } from './card-assets';

export interface CardRenderOptions {
  uid?: number;
  /** Cadre imposé (ex. « usurpee » pour une carte copiée par Imposteur). */
  frame?: string;
  /** Texte d'effet déjà calculé (sinon le texte de base). */
  text?: string;
  classes?: string;
  style?: string;
  key?: string;
  stab?: boolean;
  /** Coût affiché s'il diffère du coût de base (tour gratuit). */
  cost?: number;
  costTooHigh?: boolean;
}

/** Cadre / orbe du Duo : les cartes du skin Nectar et Venin gardent toujours leurs couleurs rose nacré et violet-vert. */
/** Cadre et orbe d'une carte : les cartes propres au skin Tisserand gardent leur cadre astral partout (glossaire compris). */
function frameKey(d: CardDef): string {
  if (d.character === 'duo') return duoKey(d);
  if (d.badEgg && frameUrl('porygon')) return 'porygon'; // Bad Eggs : cadre corrompu de Porygon
  if (/(^|:)quel-gribouille-tag$/.test(d.id)) return 'quel-tag'; // mur de briques tagué (même enchanté)
  // Évoli Éclipse : cadre coupé en diagonale soleil / lune ; Mentali Solaire tout soleil, Noctali Lunaire toute lune
  if (d.skin === 'eclipse') {
    const k = d.eeveeForm === 'mentali' ? 'evo-eclipse-soleil' : d.eeveeForm === 'noctali' ? 'evo-eclipse-lune' : 'evo-eclipse';
    if (frameUrl(k)) return k;
  }
  if (d.eeveeForm) return `evo-${d.eeveeForm}`;
  // Toiles de Quelorior : une attaque copiée sur toile tendue, une technique copiée éclaboussée de peinture
  if (d.copiedFrom) return d.copiedSignature ? 'signature' : d.category === 'attaque' ? 'quel-toile' : 'quel-eclabousse';
  if (d.character === 'vipelierre' && (d.skin === 'tisserand' || d.id.includes('vip-permucoeur'))) return 'vip-tisserand';
  // Cartes tissées (Nœud Destin, talents tissés, Arme de la Destinée) : cadre du Tisserand
  if (/(^|:)(tissage|trame|destinee):/.test(d.id)) return 'vip-tisserand'; // même enchantée, renommée…
  if (d.character === 'riolu' && d.skin === 'magma') return 'rio-magma'; // (cadre déjà propre aux cartes du skin)
  // Cadres propres aux cartes d'un skin
  if (d.skin === 'onirique') return 'mew-onirique';
  if (d.skin === 'glitch') return 'mew-glitch';
  if (d.skin === 'lanterne') return 'can-lanterne';
  if (d.skin === 'hisui') return 'can-hisui';
  if (d.skin === 'galar') return 'mime-galar';
  if (d.skin === 'zhisui') return 'zor-hisui';
  if (d.skin === 'bhisui') return 'brin-hisui';
  if (d.skin === 'wagashi') return 'crem-wagashi';
  if (d.skin === 'chocolatiere') return 'crem-chocolatiere';
  if (d.skin === 'oceanique') return 'kan-oceanique';
  if (d.skin === 'dragon') return 'kan-dragon';
  if (d.skin === 'feerique') return 'rio-feerique';
  if (d.skin === 'alchimiste' || d.id === 'vip-catalyse') return 'vip-alchimiste';
  if (d.skin === 'noel') return 'mun-noel';
  if (d.skin === 'ningale') return 'mun-ningale';
  if (d.skin === 'shiny') return 'shiny'; // cartes exclusives au skin Chromatique : cadre nacré irisé
  return d.character;
}

function duoKey(d: CardDef): string {
  const side = d.duoFusion ? 'fusion' : d.duoSide ?? 'both';
  return d.skin === 'nectar' && side !== 'fusion' ? `duo-nectar-${side}` : `duo-${side}`;
}

/** Carte d'origine qui donne son illustration : pour une fusion, la première carte fusionnée (récursivement). */
function artSource(d: CardDef): CardDef {
  if (!d.fusion) return d;
  const first = d.fusion[0];
  return artSource(cardDef(first.replace(/\+$/, ''), first.endsWith('+')));
}

/** Attaque d'ennemi ou copie (Gribouille) : cadre ennemi et illustration sans Pokémon. */
const isEnemyCard = (d: CardDef) => d.id.startsWith('ennemi-') || (d.id.includes('copie:') && !d.id.includes('copie:carte:'));

/** Illustration d'une carte (une fusion reprend celle de sa première carte). */
function cardArt(d: CardDef): string | undefined {
  const src = artSource(d);
  // Signature copiée : une illustration dédiée (avec le Pokémon) si le nom est partagé avec une carte neutre (Jackpot, Blizzard)
  // Copie d'une capacité ennemie : la même illustration que quand l'ennemi l'utilise
  if (isEnemyCard(src)) return (src.copiedSignature ? artNoPokemon(`sig ${src.artName ?? src.name}`) : undefined) ?? artNoPokemon(src.artName ?? src.name);
  // Duo : d'abord l'illustration Gemini avec Posipi / Négapi (au nom de la carte), sinon l'attaque d'origine
  if (src.character === 'duo') return artUrl(src.name, 'duo') ?? artUrl(src.artName ?? src.name, 'duo') ?? artNoPokemon(src.artName ?? src.name);
  return artUrl(src.artName ?? src.name, src.character);
}

/** Couleurs de tag d'une toile (Quelorior Tagueur de Rue) et le dégradé qui teinte son cadre. */
const tagList = (d: CardDef): string[] => d.tags ?? (d.tag ? [d.tag] : []);
function tagFill(d: CardDef): string {
  const cs = tagList(d).map((t) => TAG_COLORS[t]?.color ?? '#fff');
  return cs.length > 1 ? `linear-gradient(135deg, ${cs.join(', ')})` : cs[0] ?? '#fff';
}

export function renderCard(d: CardDef, o: CardRenderOptions = {}): string {
  const base = d.effects.find((e) => e.kind === 'degats');
  const text = o.text ?? cardText(d, null, null);
  const enemy = isEnemyCard(artSource(d)); // une fusion garde le cadre de sa première carte
  // Duo : même cadre que les autres, recoloré (bordeaux / turquoise / bicolore, liserés dorés)
  // Carte chromatique : le cadre classique en arc-en-ciel
  // Toile de Quelorior (copie d'une capacité ennemie) : cadre toile / éclaboussure / graffiti, pas le cadre ennemi
  const copied = artSource(d).copiedFrom ? artSource(d) : undefined;
  const frame = o.frame && frameUrl(o.frame) ? frameUrl(o.frame) : d.chroma ? frameUrl('chroma') : copied ? frameUrl(frameKey(copied)) : enemy ? frameUrl('ennemi') : frameUrl(frameKey(d));
  const art = cardArt(d);
  // Full art : l'illustration remplit toute la carte, nom en haut et texte en bas sur un dégradé
  const full = d.fullArt && !enemy ? fullArtUrl(d.id) : undefined;
  if (full) {
    const orbF = orbUrl(frameKey(d));
    return `
    <div class="card full-art ${d.chroma ? 'chroma-card' : ''} ${d.enchant ? `enchanted ench-${ENCHANTS[d.enchant]?.rarity ?? 'commun'}` : ''} rarity-${d.rarity} ${o.classes ?? ''}" ${o.uid !== undefined ? `data-uid="${o.uid}"` : ''}
         style="--tc:${CHARACTER_COLORS[d.character]};--type:${TYPE_COLORS[d.pokeType]};${o.style ?? ''}">
      <div class="card-inner">
        <img class="fa-art" src="${full}" alt="" draggable="false">
        <div class="fa-shade"></div>
        <div class="card-type">${TYPE_LABELS[d.pokeType]}</div>
        <div class="card-banner"><div class="card-name" style="font-size:${nameSize(d.name)}px">${esc(d.name)}</div></div>
        <div class="card-cat">${CATEGORY_LABELS[d.category]}${o.stab && base ? ' <span class="stab" data-tip="Même type que ton Pokémon : dégâts ×1,25">★</span>' : ''}</div>
        <div class="card-text ${textLen(text) + (d.fusion ? 9 : 0) > 165 ? 'xlong xxlong' : textLen(text) + (d.fusion ? 9 : 0) > 115 ? 'xlong' : textLen(text) + (d.fusion ? 9 : 0) > 80 ? 'long' : ''}"><span>${badEggKw(d)}${withStatusTips(text)}</span></div>
        ${o.key ? `<div class="card-key">${o.key}</div>` : ''}
        ${d.tera ? `<img class="card-tera" src="${asset(`ui/tera/${d.tera}.png`)}" alt="" data-tip="<b>Téracristallisée</b><br>Cette carte est de type ${TYPE_LABELS[d.tera]} pour toute la run.">` : ''}
        ${d.chroma ? `<div class="card-chroma-tip" data-tip="<b>✨ Carte chromatique</b><br>Toutes ses valeurs sont doublées (dégâts, Protection, soins, pioche, statuts…). Elle garde ce cadre arc-en-ciel pour toute la run.">✨</div>` : ''}
        ${d.enchants?.length ? `<div class="card-ench" data-tip="<b>Enchantement${d.enchants.length > 1 ? 's' : ''}</b>${d.enchants.map((k) => ENCHANTS[k] ? `<br>• <b>${ENCHANTS[k].name}</b> : ${ENCHANTS[k].text}` : '').join('')}">✦${d.enchants.length > 1 ? d.enchants.length : ''}</div>` : ''}
      </div>
      <div class="card-cost ${orbF ? 'has-orb' : ''} ${o.costTooHigh ? 'too-much' : ''} ${o.cost !== undefined && o.cost < d.cost ? 'free' : ''}" ${orbF ? `style="--orb:url('${orbF}')"` : ''}>${d.xCost ? 'X' : o.cost ?? d.cost}</div>
    </div>`;
  }
  const orb = orbUrl(frameKey(d));
  return `
    <div class="card ${d.character === 'duo' ? `duo-card duo-${d.duoFusion ? 'fusion' : d.duoSide ?? 'both'}` : ''} ${d.enchant ? `enchanted ench-${ENCHANTS[d.enchant]?.rarity ?? 'commun'}` : ''} rarity-${d.rarity} ${d.chroma ? 'chroma-card' : ''} ${d.glitch ? 'glitch-card' : ''} ${frame ? `has-frame frame-${frameKey(d)}` : ''} ${enemy && !copied ? 'enemy-move-card' : ''} ${artSource(d).id.includes('copie:') ? 'copy-card' : ''} ${d.tag ? 'tagged' : ''} ${d.tera ? 'tera-card' : ''} ${d.dynamax ? 'dynamax-card' : ''} ${d.dream ? 'dream-card' : ''} ${o.classes ?? ''}" ${o.uid !== undefined ? `data-uid="${o.uid}"` : ''}
         style="--tc:${CHARACTER_COLORS[d.character]};--type:${TYPE_COLORS[d.pokeType]};${frame ? `--frame:url('${frame}');` : ''}${d.tag ? `--tag:${TAG_COLORS[d.tag]?.color ?? '#fff'};--tagfill:${tagFill(d)};` : ''}${o.style ?? ''}">
      <div class="card-inner">
        <div class="card-window">
          <div class="card-art">${art ? `<img src="${art}" alt="" draggable="false" onerror="if(!this.dataset.retry){this.dataset.retry=1;this.src=this.src.split('?')[0]+'?r='+Date.now()}">` : CATEGORY_ART[d.category]}</div>
          <div class="card-type">${TYPE_LABELS[d.pokeType]}</div>
        </div>
        ${frame && !d.chroma ? '<div class="card-tint"></div>' : ''}
        <div class="card-banner"><div class="card-name" style="font-size:${nameSize(d.name)}px">${esc(d.name)}</div></div>
        <div class="card-cat">${CATEGORY_LABELS[d.category]}${o.stab && base ? ' <span class="stab" data-tip="Même type que ton Pokémon : dégâts ×1,25">★</span>' : ''}</div>
        ${d.tag ? `<div class="card-tagtint"></div>${tagList(d).map((t, i) => `<div class="card-tagmark" style="--graf:url('${asset('sprites/tags/graffiti.png')}');--tag:${TAG_COLORS[t]?.color ?? '#fff'};--i:${i};--n:${tagList(d).length}"></div>`).join('')}` : ''}
        <div class="card-text ${textLen(text) + (d.fusion ? 9 : 0) > 165 ? 'xlong xxlong' : textLen(text) + (d.fusion ? 9 : 0) > 115 ? 'xlong' : textLen(text) + (d.fusion ? 9 : 0) > 80 ? 'long' : ''}"><span>${badEggKw(d)}${withStatusTips(text)}</span></div>
        ${o.key ? `<div class="card-key">${o.key}</div>` : ''}
        ${d.tera ? `<img class="card-tera" src="${asset(`ui/tera/${d.tera}.png`)}" alt="" data-tip="<b>Téracristallisée</b><br>Cette carte est de type ${TYPE_LABELS[d.tera]} pour toute la run.">` : ''}
        ${d.chroma ? `<div class="card-chroma-tip" data-tip="<b>✨ Carte chromatique</b><br>Toutes ses valeurs sont doublées (dégâts, Protection, soins, pioche, statuts…). Elle garde ce cadre arc-en-ciel pour toute la run.">✨</div>` : ''}
        ${d.rarity === 'legendaire' || d.rarity === 'rare' || (d.enchants ?? []).some((k) => ENCHANTS[k]?.rarity === 'legendaire') ? LEGEND_DECO : ''}
        ${d.enchants?.length ? `<div class="card-ench" data-tip="<b>Enchantement${d.enchants.length > 1 ? 's' : ''}</b>${d.enchants.map((k) => ENCHANTS[k] ? `<br>• <b>${ENCHANTS[k].name}</b> : ${ENCHANTS[k].text}` : '').join('')}">✦${d.enchants.length > 1 ? d.enchants.length : ''}</div>` : ''}
        ${d.tag ? `<div class="card-tags" data-tip="<b>Toile taguée</b>${tagList(d).map((t) => `<br>• <b>${TAG_COLORS[t]?.name ?? ''}</b> : ${tagFxName(t)}`).join('')}">${tagList(d).map((t, i) => `<img class="card-tag" style="--i:${i}" src="${asset(`sprites/tags/${t}.png`)}" alt="" draggable="false">`).join('')}</div>` : ''}
      </div>
      <div class="card-cost ${orb ? 'has-orb' : ''} ${o.costTooHigh ? 'too-much' : ''} ${o.cost !== undefined && o.cost < d.cost ? 'free' : ''}" ${orb ? `style="--orb:url('${orb}')"` : ''}>${d.xCost ? 'X' : o.cost ?? d.cost}</div>
    </div>`;
}

const CATEGORY_ART: Record<string, string> = {
  attaque: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="rgba(255,255,255,.18)"/><path d="M18 40l18-18 6 6-18 18z" fill="#fff" opacity=".9"/><path d="M38 14l12 12-4 4-12-12z" fill="#fff"/><path d="M14 44l6 6-4 2-4-4z" fill="#fff"/></svg>',
  technique: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="rgba(255,255,255,.18)"/><path d="M32 12l16 6v11c0 10-7 18-16 22-9-4-16-12-16-22V18z" fill="#fff" opacity=".9"/></svg>',
  talent: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="rgba(255,255,255,.18)"/><path d="M32 12l5 13h14l-11 8 4 14-12-9-12 9 4-14-11-8h14z" fill="#fff" opacity=".9"/></svg>',
  statut: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="rgba(0,0,0,.25)"/></svg>',
};

/** Longueur visible d'un texte de carte (sans les balises). */
function textLen(html: string): number {
  return html.replace(/<[^>]+>/g, '').length;
}

/** Taille du nom pour qu'il tienne sur une ligne dans le ruban (mesuré une fois par nom). */
const NAME_MAX = 15;
const NAME_WIDTH = 96;
const nameCache = new Map<string, number>();
// Mesures refaites une fois la police du titre chargée
if (typeof document !== 'undefined') void document.fonts?.ready.then(() => nameCache.clear());
let measureCtx: CanvasRenderingContext2D | null = null;
function nameSize(name: string): number {
  const hit = nameCache.get(name);
  if (hit) return hit;
  if (!measureCtx && typeof document !== 'undefined') measureCtx = document.createElement('canvas').getContext('2d');
  if (!measureCtx) return NAME_MAX;
  const font = getComputedStyle(document.documentElement).getPropertyValue('--font-title').trim() || 'sans-serif';
  measureCtx.font = `900 ${NAME_MAX}px ${font}`;
  const w = measureCtx.measureText(name).width + 3; // + contour du texte
  const size = Math.max(9, Math.min(NAME_MAX, Math.floor((NAME_MAX * NAME_WIDTH / w) * 10) / 10));
  nameCache.set(name, size);
  return size;
}

/** Infobulle sur les noms de statuts dans le texte d'une carte (Brûlure, Poison, Peur…). */
const kw = (label: string, color: string, text: string) => ({ label, color, text: () => text });
/** Infobulle d'Adaptable : seulement l'effet du Pokémon joué (tout le détail hors d'une run). */
function adaptableTip(full: string): string {
  const who = adaptableOwner();
  if (!who) return full;
  const name = who === 'evoli' ? (eeveeEvo(currentEeveeForm())?.name ?? 'Évoli') : (CHARACTERS[who as keyof typeof CHARACTERS]?.name ?? who);
  const t = adaptableText();
  return `${name} : ${t.charAt(0).toUpperCase()}${t.slice(1)}.`;
}
const EXTRA_KW = [
  kw('Détonation', '#ff6a2f', 'Consomme toute la Brûlure de la cible et lui inflige 2 dégâts par point de Brûlure consommé, tout de suite.'),
  kw('Invocation', '#e8b04a', 'Le Bébé gagne autant de PV max et de PV. S’il est K.O., il revient avec autant de PV.'),
  kw('Aura', '#4aa8ff', 'Chaque point d’Aura ajoute 1 dégât à ta prochaine attaque, puis l’Aura retombe à 0. Chaque PV perdu donne 1 Aura.'),
  // météos et terrains
  ...Object.values(WEATHER).map((w) => kw(w.name, '#7cc6ff', `Météo : ${w.text}`)),
  ...Object.values(TERRAINS).map((t) => kw(t.name, '#8fd16a', `Terrain : ${t.text}`)),
  // mots-clés des cartes
  kw('Épuisée', '#c9a0ff', 'Une fois jouée, la carte est retirée pour le reste du combat.'),
  kw('Conservée', '#c9a0ff', 'La carte reste dans ta main à la fin du tour au lieu d’être défaussée.'),
  kw('Glitchée', '#ff4fd8', 'Corrompue par MissingNo. : à chaque pioche, son coût (0 à 3), ses valeurs et ses statuts changent au hasard.'),
  kw('Éphémère', '#c9a0ff', 'Si la carte est encore dans ta main à la fin du tour, elle est épuisée.'),
  kw('Innée', '#c9a0ff', 'La carte est toujours dans ta main au début du combat.'),
  kw('Injouable', '#c9a0ff', 'Cette carte ne peut pas être jouée.'),
  kw('Brisé', '#9fd8ff', 'Brise ton mur le plus usé (Mur Protection ou Mur Lumière) : l’effet change selon le mur brisé. Sans mur, rien ne se passe.'),
  kw('Imposteur', '#b46bff', 'Glisse cette carte sur une autre carte de ta main : elle en devient une copie, une carte Usurpée, jusqu’à la fin du combat (gratuit).'),
  kw('Usurpée', '#b46bff', 'Carte copiée par Imposteur (ou autre effet de Zorua) : entourée de mauve pour tout le combat. Certains effets comptent les cartes Usurpées.'),
  kw('Usurpées', '#b46bff', 'Cartes copiées par Imposteur (ou autre effet de Zorua) : entourées de mauve pour tout le combat. Certains effets comptent les cartes Usurpées.'),
  kw('Épuisement éternel', '#c9a0ff', 'La carte ne peut jamais revenir des cartes épuisées.'),
  kw('Âme Ardente', '#5fd3ff', 'Carte créée pendant le combat (0 PA, épuisée) : inflige 5 dégâts à un ennemi au hasard et pioche 1 carte.'),
  kw('Âme Maudite', '#5fd3ff', 'Carte créée pendant le combat (0 PA, épuisée) : applique 2 Maudit et pioche 1 carte.'),
  kw('Âme Gardienne', '#5fd3ff', 'Carte créée pendant le combat (0 PA, épuisée) : donne 4 Protection et pioche 1 carte.'),
  { label: 'Adaptable', color: '#e0a35a', text: () => adaptableTip('Évoli : un effet en plus selon sa forme. Évoli : pioche 1 carte · Aquali : 3 Protection · Pyroli : Détonation de la Brûlure · Voltali : 4 dégâts · Mentali : +1 Attaque · Noctali : +1 Défense · Phyllali : 2 Vampigraine · Givrali : 1 Gel · Nymphali : 1 Attraction. Chez un autre Pokémon, l’effet suit sa mécanique (Kangourex : Invocation 2, Riolu : 2 Aura, Caninos : 2 Élan…).') },
  kw('Reroll', '#ff4fd8', 'Les cartes glitchées de ta main changent à nouveau de coût, de valeurs, de statuts et de type, comme si tu venais de les piocher (sauf les cartes figées).'),
  kw('tague', '#ff5cc8', 'Tag (Quelorior Tagueur de Rue) : choisis une bombe parmi toutes les couleurs. Chaque couleur ajoute un petit effet à la toile (dégâts, Protection, pioche, statut…) et colore son cadre. Jusqu’à 3 couleurs par toile.'),
  kw('Lunaire', '#b9c8ff', 'Si c’est la deuxième carte jouée du tour, toutes ses valeurs augmentent de 30 %.'),
  kw('Solaire', '#ffb347', 'Si c’est la première carte jouée du tour, toutes ses valeurs augmentent de 30 %.'),
  kw('Équinoxe', '#e8d28a', 'La prochaine carte jouée ce tour compte comme Solaire et Lunaire (les deux bonus, sans cumul).'),
  kw('selon la météo', '#7cc6ff', 'Ball’Météo : Pluie ou Déluge, type Eau et dégâts doublés · Soleil, type Feu et 2 Brûlure · Grêle ou Neige, type Glace et 1 Gel · Tempête de Sable, type Roche et 6 Protection · Brouillard, type Spectre et 1 Confusion · Turbulence, type Vol et pioche 1. Sans météo : type Normal.'),
  kw('Court-circuit', '#ffd84a', 'Quand un ennemi porte à la fois des Charges + et des Charges −, il explose : 3 dégâts par charge, puis toutes ses charges disparaissent.'),
  kw('Courts-circuits', '#ffd84a', 'Quand un ennemi porte à la fois des Charges + et des Charges −, il explose : 3 dégâts par charge, puis toutes ses charges disparaissent.'),
  kw('Pose', '#ff9ecb', 'Crèmy pose une sucrerie dans un emplacement libre (3 au départ). Chaque sucrerie a un effet à la fin de ton tour (le Trèfle au début). Si c’est plein, la plus ancienne est dégustée d’abord.'),
  kw('Déguste', '#ff9ecb', 'Mange la sucrerie la plus ancienne : son effet dégusté, plus fort, se déclenche et elle disparaît.'),
  kw('Tir', '#9be36b', 'Il faut une Flèche-Plume encochée pour jouer la carte. Le Tir ajoute toute ta Visée aux dégâts (elle retombe à 0), puis la Flèche reste plantée : la cible est Clouée.'),
  kw('Flèche-Plume', '#9be36b', 'Les Flèches de Brindibou, encochées sur son arc. Un Tir en utilise une ; elle revient après 3 coups sur la cible Clouée, si elle est mise K.O., ou avec Rappel.'),
  kw('Flèches-Plumes', '#9be36b', 'Les Flèches de Brindibou, encochées sur son arc. Un Tir en utilise une ; elle revient après 3 coups sur la cible Clouée, si elle est mise K.O., ou avec Rappel.'),
  kw('Observer', '#b9c8ff', 'Regarde les cartes du dessus de ta pioche et défausse celles que tu veux.'),
  kw('Écho', '#ffd76a', 'La première fois que la carte est jouée dans un combat, elle se joue deux fois.'),
];
const KW_INFOS = [...Object.values(STATUS_INFO), ...EXTRA_KW];
const KW = KW_INFOS.map((i) => i.label).sort((a, b) => b.length - a.length);
const KW_RE = new RegExp(`(^|[^\\p{L}])(${KW.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}])`, 'gu');
const KW_TIP = new Map(KW_INFOS.map((i) => [i.label, i]));
/** Bad Egg : le mot-clé en tête du texte, et l'infobulle montre les deux cartes fusionnées. */
/** Fusion de la Pension (doré) et Bad Egg (violet) : le mot-clé en tête du texte, son infobulle montre les deux cartes fusionnées. */
function badEggKw(d: CardDef): string {
  if (!d.fusion) return '';
  const parts = d.fusion.map((f) => { try { return renderCard(cardDef(f.replace(/\+$/, ''), f.endsWith('+'))); } catch { return ''; } }).join('');
  const word = d.badEgg ? 'Bad Egg' : 'Fusion';
  const tip = `<b>${word}</b><br>Fusion de ces deux cartes :<div class="tip-cards">${parts}</div>`.replace(/"/g, '&quot;');
  return `<span class="kw ${d.badEgg ? 'kw-badegg' : 'kw-fusion'}" data-tip="${tip}">${word}</span>. `;
}

function withStatusTips(html: string): string {
  // on ne touche qu'au texte, jamais à l'intérieur des balises
  return html.split(/(<[^>]+>)/).map((part) => part.startsWith('<') ? part : part.replace(KW_RE, (_m, pre: string, w: string) => {
    const info = KW_TIP.get(w)!;
    const tip = `<b>${info.label}</b><br>${info.text(1).replace(/"/g, '&quot;')}`;
    return `${pre}<span class="kw" style="--c:${info.color}" data-tip="${tip}">${w}</span>`;
  })).join('');
}

/** Cartes légendaires : coins dorés en filigrane, gemme au sommet et reflet qui passe. */
// Rare / légendaire : filigrane doré discret (fins coins ciselés, petit losange), sans clignotement
const LEGEND_CORNER = '<svg viewBox="0 0 40 40"><path d="M3 30V12Q3 3 12 3h18" fill="none" stroke="#f6dc8c" stroke-width="1.6"/><path d="M7 26V13q0-6 6-6h13" fill="none" stroke="#b8862c" stroke-width="1"/><path d="M3 3l3.2 3.2" stroke="#f6dc8c" stroke-width="1.2"/><rect x="1.2" y="1.2" width="4" height="4" transform="rotate(45 3.2 3.2)" fill="#fff1bf" stroke="#9a6b1c" stroke-width=".6"/></svg>';
const LEGEND_DECO = `<div class="legend-deco"><i class="tl">${LEGEND_CORNER}</i><i class="tr">${LEGEND_CORNER}</i><i class="bl">${LEGEND_CORNER}</i><i class="br">${LEGEND_CORNER}</i><b class="gem"></b><span class="shine"></span></div>`;

/** Version améliorée d'une carte, avec ce qui change surligné en vert (chiffres du texte, coût). */
export function upDiff(base: CardDef, up: CardDef): string {
  const html = renderCard(up, { classes: 'up-diffed' });
  if (typeof document === 'undefined') return html;
  const mk = (h: string) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild as HTMLElement; };
  const a = mk(renderCard(base)), b = mk(html);
  const nums = (el: Element | null) => (el?.textContent ?? '').match(/\d+/g) ?? [];
  const na = nums(a.querySelector('.card-text'));
  const textB = b.querySelector('.card-text');
  const sameText = (a.querySelector('.card-text')?.textContent ?? '').replace(/\d+/g, '#') === (textB?.textContent ?? '').replace(/\d+/g, '#');
  if (textB) {
    if (!sameText) textB.classList.add('up-changed');
    else {
      let k = 0;
      const walker = document.createTreeWalker(textB, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);
      for (const n of nodes) {
        const parts = n.data.split(/(\d+)/);
        if (parts.length === 1) continue;
        const frag = document.createDocumentFragment();
        parts.forEach((p, i) => {
          if (i % 2 === 1) {
            const old = na[k++];
            if (old !== p) { const s = document.createElement('span'); s.className = 'up-num'; s.textContent = p; frag.appendChild(s); return; }
          }
          if (p) frag.appendChild(document.createTextNode(p));
        });
        n.replaceWith(frag);
      }
    }
  }
  if (up.cost !== base.cost) b.querySelector('.card-cost')?.classList.add('up-cost');
  return b.outerHTML;
}

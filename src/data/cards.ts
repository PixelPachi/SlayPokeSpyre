// Toutes les cartes du jeu. Ajouter une carte = ajouter une entrée ici (aucun code à écrire).
// Règle du GDD : la plupart des cartes portent le nom d'une capacité que le Pokémon peut apprendre dans les jeux.
import type { CardDef, Effect, StatusId } from '../core/model';
import { stackEffects, trameDef, weaveDef, destineeDef, tagDef } from './tissage';
import { QUELORIOR_CARDS } from './cards-quelorior';
import { DUO_CARDS } from './cards-duo';
import { SKIN_CARDS } from './cards-skins';
import { CHOCOLATIERE_CARDS, PRALINE_CARDS, WAGASHI_CARDS } from './cards-cremy-skins';
import { copyDef, isCopy } from './copies';
import { VIPELIERRE_CARDS } from './cards-vipelierre';
import { KANGOUREX_CARDS } from './cards-kangourex';
import { CANINOS_CARDS } from './cards-caninos';
import { MEW_CARDS } from './cards-mew';
import { RIOLU_CARDS } from './cards-riolu';
import { COOP_CARDS, NEUTRAL_CARDS } from './cards-neutres';
import { RONDOUDOU_CARDS } from './cards-rondoudou';
import { LAC_CARDS } from './cards-lacs';
import { CHROMA_CARDS } from './cards-chroma';
import { MIME_CARDS } from './cards-mime';
import { MUNJA_CARDS } from './cards-munja';
import { ZORUA_CARDS } from './cards-zorua';
import { PLASMA_ID, plasmaDef, ZERAORA_CARDS } from './cards-zeraora';
import { BRINDIBOU_CARDS } from './cards-brindibou';
import { CREMY_CARDS } from './cards-cremy';
import { PORYGON_CARDS } from './cards-porygon';
import { EVOLI_CARDS, EVOLUTION_CARDS } from './cards-evoli';
import { PRIMORDIAL_CARDS } from './cards-primordial';
import { SPIRITOMB_CARDS } from './cards-spiritomb';
import { QUEST_CARDS } from './cards-quetes';
import { TOURNOI_CARDS } from './cards-tournoi';
import { NUIT_CARDS } from './cards-nuit';
import { RUSH_CARDS } from './cards-rush';

const CARDS: CardDef[] = [
  // ——— Carte bouclier de départ (commune à Vipélierre, Kangourex et Caninos) ———
  {
    id: 'abri', name: 'Abri', character: 'normal', pokeType: 'normal', category: 'technique',
    rarity: 'depart', cost: 1, target: 'soi',
    effects: [{ kind: 'protection', amount: 5 }],
    upgrade: { effects: [{ kind: 'protection', amount: 8 }] },
  },

  // ——— Attaques de base des starters (4 exemplaires dans chaque deck de départ) ———
  {
    id: 'charge', name: 'Charge', character: 'vipelierre', pokeType: 'normal', category: 'attaque',
    rarity: 'depart', cost: 1, target: 'ennemi',
    effects: [{ kind: 'degats', amount: 6 }],
    upgrade: { effects: [{ kind: 'degats', amount: 9 }] },
  },
  {
    id: 'ecras-face', name: "Écras'Face", character: 'kangourex', pokeType: 'normal', category: 'attaque',
    rarity: 'depart', cost: 1, target: 'ennemi',
    effects: [{ kind: 'degats', amount: 6 }],
    upgrade: { effects: [{ kind: 'degats', amount: 9 }] },
  },
  {
    id: 'griffe', name: 'Griffe', character: 'caninos', pokeType: 'normal', category: 'attaque',
    rarity: 'depart', cost: 1, target: 'ennemi',
    effects: [{ kind: 'degats', amount: 6 }],
    upgrade: { effects: [{ kind: 'degats', amount: 9 }] },
  },

  // ——— Vipélierre : départ ———
  {
    id: 'vampigraine', name: 'Vampigraine', character: 'vipelierre', pokeType: 'plante', category: 'technique',
    rarity: 'commune', cost: 1, target: 'ennemi',
    effects: [{ kind: 'statut', status: 'vampigraine', stacks: 4, on: 'cible' }],
    upgrade: { effects: [{ kind: 'statut', status: 'vampigraine', stacks: 6, on: 'cible' }] },
  },
  {
    id: 'tempete-verte', name: 'Tempête Verte', character: 'vipelierre', pokeType: 'plante', category: 'attaque',
    rarity: 'commune', cost: 2, target: 'ennemi',
    effects: [{ kind: 'degats', amount: 12 }, { kind: 'statut', status: 'attaque', stacks: -2, on: 'soi' }],
    upgrade: { effects: [{ kind: 'degats', amount: 16 }, { kind: 'statut', status: 'attaque', stacks: -2, on: 'soi' }] },
  },

  // ——— Caninos : départ ———
  {
    id: 'flammeche', name: 'Flammèche', character: 'caninos', pokeType: 'feu', category: 'attaque',
    rarity: 'commune', cost: 2, target: 'ennemi',
    effects: [{ kind: 'degats', amount: 8 }, { kind: 'statut', status: 'brulure', stacks: 2, on: 'cible' }],
    upgrade: { effects: [{ kind: 'degats', amount: 10 }, { kind: 'statut', status: 'brulure', stacks: 3, on: 'cible' }] },
  },
  {
    id: 'morsure', name: 'Morsure', character: 'caninos', pokeType: 'tenebres', category: 'attaque',
    rarity: 'commune', cost: 1, target: 'ennemi',
    effects: [{ kind: 'degats', amount: 7 }, { kind: 'statut', status: 'peur', stacks: 1, on: 'cible' }],
    upgrade: { effects: [{ kind: 'degats', amount: 9 }, { kind: 'statut', status: 'peur', stacks: 2, on: 'cible' }] },
  },
];

// Diable inversé : les attaques de départ deviennent Vampirisme, les protections de départ deviennent Soin
CARDS.push({
  id: 'diable-vampirisme', name: 'Vampirisme', character: 'normal', pokeType: 'insecte', category: 'attaque', rarity: 'depart',
  cost: 1, target: 'ennemi', effects: [{ kind: 'degats', amount: 4 }, { kind: 'soin', amount: 2 }],
  upgrade: { effects: [{ kind: 'degats', amount: 6 }, { kind: 'soin', amount: 3 }] },
}, {
  id: 'diable-soin', name: 'Soin', character: 'normal', pokeType: 'normal', category: 'technique', rarity: 'depart',
  cost: 1, target: 'soi', effects: [{ kind: 'soin', amount: 5 }],
  upgrade: { effects: [{ kind: 'soin', amount: 7 }] },
});
// Malédiction d'un vœu raté (L'Étoile) : injouable, elle encombre la main
CARDS.push({
  id: 'voeu-brise', name: 'Vœu Brisé', character: 'normal', pokeType: 'spectre', category: 'statut', rarity: 'depart',
  cost: 0, target: 'soi', effects: [], keywords: ['injouable', 'conservee'],
  upgrade: { effects: [] },
});
// Malédictions des coffres maudits : injouables, elles restent dans le deck (oublie-les au Marché Kecleon)
CARDS.push({
  id: 'cauchemar', name: 'Cauchemar', character: 'normal', pokeType: 'spectre', category: 'statut', rarity: 'depart',
  cost: 0, target: 'soi', effects: [], keywords: ['injouable'], onDraw: [{ kind: 'pa', amount: -1 }], upgrade: {},
});
CARDS.push({
  id: 'poisse', name: 'Poisse', character: 'normal', pokeType: 'tenebres', category: 'statut', rarity: 'depart',
  cost: 0, target: 'soi', effects: [], keywords: ['injouable'], onDraw: [{ kind: 'statut', status: 'confusion', stacks: 1, on: 'soi' }], upgrade: {},
});
// Nouvelles malédictions : injouables, elles agissent quand on les pioche
const curse = (id: string, name: string, pokeType: CardDef['pokeType'], onDraw: CardDef['onDraw']): CardDef => ({
  id, name, character: 'normal', pokeType, category: 'statut', rarity: 'depart', cost: 0, target: 'soi', effects: [], keywords: ['injouable'], onDraw, upgrade: {},
});
CARDS.push(
  curse('mauvais-oeil', 'Mauvais Œil', 'tenebres', [{ kind: 'statut', status: 'peur', stacks: 1, on: 'soi' }]),
  curse('entrave', 'Entrave', 'normal', [{ kind: 'statut', status: 'attaque', stacks: -1, on: 'soi' }]),
  curse('regard-noir', 'Regard Noir', 'spectre', [{ kind: 'perte-pv', amount: 4 }]),
  curse('torpeur', 'Torpeur', 'psy', [{ kind: 'statut', status: 'defense', stacks: -1, on: 'soi' }]),
  curse('gelure', 'Gelure', 'glace', [{ kind: 'statut', status: 'gel', stacks: 1, on: 'soi' }]),
  // Malédictions des événements rares
  curse('braise-maudite', 'Braise Maudite', 'feu', [{ kind: 'statut', status: 'brulure', stacks: 2, on: 'soi' }]),
  curse('venin-ancien', 'Venin Ancien', 'poison', [{ kind: 'statut', status: 'poison', stacks: 3, on: 'soi' }]),
  curse('dette', 'Dette', 'normal', [{ kind: 'perte-argent', amount: 15 }]),
  curse('amnesie', 'Amnésie', 'psy', [{ kind: 'defausse-hasard', count: 1 }]),
  curse('ombre-traquante', 'Ombre Traquante', 'spectre', [{ kind: 'statut', status: 'attaque', stacks: 1, on: 'tous' }]),
  curse('chaine-maudite', 'Chaîne Maudite', 'acier', [{ kind: 'statut', status: 'paralysie', stacks: 1, on: 'soi' }]),
);
// Ascension 10 : le Fardeau de l'Ascension, injouable et éphémère, impossible à oublier (comme dans Slay the Spire)
CARDS.push({ id: 'fardeau-ascension', name: 'Fardeau de l’Ascension', character: 'normal', pokeType: 'spectre', category: 'statut', rarity: 'depart', cost: 0, target: 'soi', effects: [], keywords: ['injouable', 'ephemere'], upgrade: {} });
// Charbon (Munja Noël) : une malédiction qui ne fait rien… sauf pour Munja Noël, qui la joue (3 Brûlure)
CARDS.push({ id: 'charbon', name: 'Charbon', character: 'normal', pokeType: 'feu', category: 'statut', rarity: 'depart', cost: 1, target: 'soi', effects: [], keywords: ['injouable'], upgrade: {} });
export const CURSES = ['voeu-brise', 'cauchemar', 'poisse', 'mauvais-oeil', 'entrave', 'regard-noir', 'torpeur', 'gelure', 'braise-maudite', 'venin-ancien', 'dette', 'amnesie', 'ombre-traquante', 'chaine-maudite'];
// Cartes de gardien : glissées dans ton deck pendant un combat de gardien, injouables, elles agissent quand on les pioche
const bossCard = (id: string, name: string, pokeType: CardDef['pokeType'], onDraw: CardDef['onDraw']): CardDef => ({
  id, name, character: 'normal', pokeType, category: 'statut', rarity: 'depart', cost: 0, target: 'soi', effects: [],
  keywords: ['injouable', 'ephemere'], upgrade: { effects: [] }, onDraw,
});
CARDS.push(
  bossCard('g-dard-venimeux', 'Dard Venimeux', 'poison', [{ kind: 'statut', status: 'poison', stacks: 2, on: 'soi' }]),
  bossCard('g-ecaille-poudreuse', 'Écaille Poudreuse', 'insecte', []),
  { ...bossCard('g-reve-lourd', 'Rêve Lourd', 'fee', [{ kind: 'pa', amount: -1 }]), keywords: ['injouable'] }, // pas Éphémère : il reste dans le deck
  bossCard('g-cendres', 'Cendres', 'feu', [{ kind: 'statut', status: 'brulure', stacks: 2, on: 'soi' }]),
  bossCard('g-electrocution', 'Électrocution', 'electrik', [{ kind: 'perte-pv', amount: 4 }]),
  bossCard('g-felure-temporelle', 'Fêlure Temporelle', 'dragon', [{ kind: 'pa', amount: -1 }]),
);
// Cartes de zone : données au début d'un combat, pour ce combat seulement (jamais en récompense)
const zoneCard = (d: Omit<CardDef, 'character' | 'rarity' | 'upgrade'>, upgrade: CardDef['upgrade'] = {}): CardDef => ({ ...d, character: 'normal', rarity: 'depart', upgrade, special: true });
CARDS.push(
  // Parc Safari : l'ennemi qui allait attaquer se jette sur l'Appât (il se met en défense)
  zoneCard({ id: 'z-appat', name: 'Appât', pokeType: 'normal', category: 'technique', cost: 1, target: 'ennemi', effects: [{ kind: 'appat', block: 6 }] }, { effects: [{ kind: 'appat', block: 9 }] }),
  zoneCard({ id: 'z-caillou', name: 'Caillou', pokeType: 'normal', category: 'attaque', cost: 0, target: 'ennemi', effects: [{ kind: 'degats', amount: 3 }] }, { effects: [{ kind: 'degats', amount: 5 }] }),
  // Plaine Obsidienne : apaise le Seigneur frénétique pour ce tour
  zoneCard({ id: 'z-baume', name: 'Baume', pokeType: 'plante', category: 'technique', cost: 1, target: 'ennemi', effects: [{ kind: 'baume' }] }, { cost: 0 }),
);
CARDS.push(...RIOLU_CARDS, ...VIPELIERRE_CARDS, ...KANGOUREX_CARDS, ...CANINOS_CARDS, ...MEW_CARDS, ...NEUTRAL_CARDS, ...COOP_CARDS, ...RONDOUDOU_CARDS, ...QUELORIOR_CARDS, ...DUO_CARDS, ...SKIN_CARDS, ...LAC_CARDS, ...CHROMA_CARDS, ...MIME_CARDS, ...MUNJA_CARDS, ...ZORUA_CARDS, ...ZERAORA_CARDS, ...BRINDIBOU_CARDS, ...CREMY_CARDS, ...WAGASHI_CARDS, ...CHOCOLATIERE_CARDS, ...PRALINE_CARDS, ...PORYGON_CARDS, ...EVOLI_CARDS, ...EVOLUTION_CARDS, ...PRIMORDIAL_CARDS, ...SPIRITOMB_CARDS, ...QUEST_CARDS, ...TOURNOI_CARDS, ...NUIT_CARDS, ...RUSH_CARDS);
// Ronflement et Blabla Dodo ne se jouent qu'endormi
for (const d of CARDS) if (/-(ronflement|blabla-dodo)$/.test(d.id) || ['n-devoreve', 'n-cauchemar', 'n-baillement'].includes(d.id)) d.requires = { ...d.requires, asleep: true };

export const CARD_DEFS: Record<string, CardDef> = Object.fromEntries(CARDS.map((c) => [c.id, c]));

/** Définition d'une carte, version améliorée appliquée si besoin. */
/** Id d'une carte fusionnée à la Pension (les « + » marquent les cartes améliorées). */
export function fusionId(a: string, upA: boolean, b: string, upB: boolean): string {
  return `fusion:${a}${upA ? '+' : ''}|${b}${upB ? '+' : ''}`;
}

/** Le Poing Plasma de Zeraora, même enchanté ou renforcé (ench:…:plasma:2, zer-poing-plasma…). */
export function isPlasmaId(defId: string): boolean {
  return /(^|:)(zer-poing-plasma|plasma:\d+)$/.test(defId);
}

/** Deux cartes peuvent-elles fusionner ? (pas de talent, de malédiction, ni de cibles incompatibles, ni le Poing Plasma) */
export function canFuse(a: CardDef, b: CardDef): boolean {
  const ok = (d: CardDef) => (d.category === 'attaque' || d.category === 'technique') && !d.keywords?.includes('injouable')
    && !d.onDraw && !d.fusion && !d.requires && !d.enchant && !isPlasmaId(d.id);
  if (!ok(a) || !ok(b)) return false;
  return true; // une attaque sur un ennemi fusionnée avec une attaque de zone devient une attaque de zone
}

const RANK = { depart: 0, commune: 1, 'peu-commune': 2, rare: 3, legendaire: 4 } as Record<string, number>;

function fusionDef(defId: string, upgraded: boolean): CardDef {
  const [ra, rb] = defId.slice(7).split('|');
  const A = cardDef(ra.replace(/\+$/, ''), ra.endsWith('+') || upgraded);
  const B = cardDef(rb.replace(/\+$/, ''), rb.endsWith('+') || upgraded);
  const aoe = A.target === 'tous' || B.target === 'tous';
  const target = aoe ? 'tous' : A.target === 'soi' ? B.target : A.target;
  let raw = [...A.effects, ...B.effects].map((e) => ({ ...e }) as Effect);
  // Attaque de zone : les statuts de la cible vont sur tous les ennemis
  if (aoe) for (const e of raw) if (e.kind === 'statut' && e.on === 'cible') e.on = 'tous';
  // Attaque à plusieurs coups : les statuts infligés à l'ennemi s'appliquent à chaque coup
  const multi = raw.find((e) => e.kind === 'degats' && ((e.hits ?? 1) > 1 || !!e.hitsMax));
  if (multi && multi.kind === 'degats') {
    const perHit = raw.filter((e) => e.kind === 'statut' && e.stacks !== 0 && !e.si && (e.on === 'cible' || (aoe && e.on === 'tous'))
      && Object.keys(e).every((k) => ['kind', 'status', 'stacks', 'on'].includes(k)));
    if (perHit.length) {
      const list: { status: StatusId; stacks: number }[] = [];
      for (const e of perHit) if (e.kind === 'statut') { const tw = list.find((x) => x.status === e.status); if (tw) tw.stacks += e.stacks; else list.push({ status: e.status, stacks: e.stacks }); }
      multi.parCoupFusion = [...(multi.parCoupFusion ?? []), ...list];
      raw = raw.filter((e) => !perHit.includes(e));
    }
  }
  const kw = [...new Set([...(A.keywords ?? []), ...(B.keywords ?? [])])];
  return {
    id: defId, name: `${A.name.replace(/\+$/, '')} & ${B.name.replace(/\+$/, '')}${upgraded ? '+' : ''}`,
    character: A.character, pokeType: A.pokeType,
    category: A.category === 'attaque' || B.category === 'attaque' ? 'attaque' : 'technique',
    rarity: (RANK[A.rarity] ?? 0) >= (RANK[B.rarity] ?? 0) ? A.rarity : B.rarity,
    cost: Math.max(A.cost, B.cost, A.cost + B.cost - 1), target,
    effects: stackEffects(raw), keywords: kw.length ? kw : undefined,
    upgrade: {}, artName: A.artName ?? A.name.replace(/\+$/, ''), fusion: [ra, rb],
    // Duo : deux cartes Négapi (ou deux Posipi) restent de ce côté (le Relais marche) ; un mélange donne une carte double
    duoSide: A.duoSide && A.duoSide === B.duoSide ? A.duoSide : undefined,
    // Deux cartes d'un même skin (ou d'une même évolution d'Évoli) : la fusion garde leur cadre
    skin: A.skin && A.skin === B.skin ? A.skin : undefined,
    eeveeForm: A.eeveeForm && A.eeveeForm === B.eeveeForm ? A.eeveeForm : undefined,
  };
}

/** Trame du Destin (Tisserand) : bonus ajouté à toutes les valeurs des enchantements pendant le calcul d'une carte. */
let EB = 0;
export function withEnchantBonus<T>(b: number, fn: () => T): T { const old = EB; EB = b; try { return fn(); } finally { EB = old; } }

/** Enchantements du Marché noir : un bonus ajouté à une carte. */
export type EnchantRarity = 'commun' | 'rare' | 'epique' | 'legendaire';
export const ENCHANTS: Record<string, { name: string; text: string; rarity?: EnchantRarity; hidden?: boolean; ok: (d: CardDef) => boolean; apply: (d: CardDef) => CardDef }> = {
  vif: { name: 'Vif', text: 'coûte 1 PA de moins', ok: (d) => d.cost > 0, apply: (d) => ({ ...d, cost: d.cost - 1 }) },
  force: {
    name: 'Puissant', text: '+3 dégâts', ok: (d) => d.effects.some((e) => e.kind === 'degats'),
    apply: (d) => {
      let done = false;
      return { ...d, effects: d.effects.map((e) => (!done && e.kind === 'degats' ? ((done = true), { ...e, amount: e.amount + 3 + EB }) : e)) };
    },
  },
  garde: { name: 'Gardien', text: '+4 Protection', ok: () => true, apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'protection', amount: 4 + EB }] }) },
  savoir: { name: 'Savant', text: 'pioche 1 carte', ok: () => true, apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'pioche', amount: 1 + EB }] }) },
  venin: {
    name: 'Venimeux', text: '+2 Poison', ok: (d) => d.target !== 'soi',
    apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'statut', status: 'poison', stacks: 2 + EB, on: d.target === 'tous' ? 'tous' : 'cible' }] }),
  },
  semeur: {
    name: 'Semeur', text: '+3 Vampigraine', ok: (d) => d.target !== 'soi',
    apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'statut', status: 'vampigraine', stacks: 3 + EB, on: d.target === 'tous' ? 'tous' : 'cible' }] }),
  },
  epineux: { name: 'Épineux', text: '+3 Épine', ok: () => true, apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'statut', status: 'epine', stacks: 3 + EB, on: 'soi' }] }) },
  eternel: {
    name: 'Éternel', text: 'reste en main à la fin du tour', ok: (d) => !d.keywords?.includes('conservee'),
    apply: (d) => ({ ...d, keywords: [...(d.keywords ?? []), 'conservee'] }),
  },
  // ——— Rares ———
  vampire: { name: 'Vampirique', rarity: 'rare', text: 'récupère 3 PV', ok: () => true, apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'soin', amount: 3 + EB }] }) },
  energique: { name: 'Énergique', rarity: 'rare', text: 'rend 1 PA', ok: (d) => d.cost > 0, apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'pa', amount: 1 + EB }] }) },
  brulant: {
    name: 'Brûlant', rarity: 'rare', text: '+3 Brûlure', ok: (d) => d.target !== 'soi',
    apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'statut', status: 'brulure', stacks: 3 + EB, on: d.target === 'tous' ? 'tous' : 'cible' }] }),
  },
  glacial: {
    name: 'Glacial', rarity: 'rare', text: '+1 Gel', ok: (d) => d.target !== 'soi',
    apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'statut', status: 'gel', stacks: 1 + EB, on: d.target === 'tous' ? 'tous' : 'cible' }] }),
  },
  charmeur: {
    name: 'Charmeur', rarity: 'rare', text: '+1 Attraction', ok: (d) => d.target === 'ennemi',
    apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'statut', status: 'attraction', stacks: 1 + EB, on: 'cible' }] }),
  },
  percant: {
    name: 'Perçant', rarity: 'rare', text: 'retire la Protection de la cible avant de frapper', ok: (d) => d.target === 'ennemi' && d.effects.some((e) => e.kind === 'degats') && !d.effects.some((e) => e.kind === 'casse-protection'),
    apply: (d) => ({ ...d, effects: [{ kind: 'casse-protection' }, ...d.effects] }),
  },
  fortifiant: { name: 'Fortifiant', rarity: 'rare', text: '+1 Attaque', ok: () => true, apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'statut', status: 'attaque', stacks: 1 + EB, on: 'soi' }] }) },
  lunaire: {
    name: 'Lunaire', rarity: 'rare', text: 'valeurs +30 % si c’est la deuxième carte jouée du tour', ok: (d) => d.category !== 'statut' && !d.keywords?.includes('lunaire') && !d.keywords?.includes('injouable'),
    apply: (d) => ({ ...d, keywords: [...(d.keywords ?? []), 'lunaire'] }),
  },
  solaire: {
    name: 'Solaire', rarity: 'rare', text: 'valeurs +30 % si c’est la première carte jouée du tour', ok: (d) => d.category !== 'statut' && !d.keywords?.includes('solaire') && !d.keywords?.includes('injouable'),
    apply: (d) => ({ ...d, keywords: [...(d.keywords ?? []), 'solaire'] }),
  },
  // Le Pendu (tarot) : la carte voit le monde à l'envers — ses dégâts deviennent de la Protection et inversement
  renverse: {
    name: 'Renversé', hidden: true, text: 'ses dégâts deviennent de la Protection, et sa Protection des dégâts',
    ok: (d) => (d.category === 'attaque' || d.category === 'technique') && d.effects.some((e) => e.kind === 'degats' || e.kind === 'protection') && d.effects.every((e) => e.kind !== 'degats' || !e.hits),
    apply: (d) => {
      const effects = d.effects.map((e): Effect => e.kind === 'degats' ? { kind: 'protection', amount: e.amount } : e.kind === 'protection' ? { kind: 'degats', amount: e.amount } : e);
      const hits = effects.some((e) => e.kind === 'degats');
      const target = hits ? (d.target === 'soi' ? 'ennemi' : d.target) : d.effects.some((e) => e.kind === 'statut' && (e.on === 'cible' || e.on === 'tous')) ? d.target : 'soi';
      return { ...d, effects, target, category: hits ? 'attaque' : 'technique' };
    },
  },
  // ——— Épiques (violets) ———
  perenne: {
    name: 'Pérenne', rarity: 'epique', text: 'annule l’effet Épuisée de la carte', ok: (d) => !!d.keywords?.includes('epuisee'),
    apply: (d) => { const kw = (d.keywords ?? []).filter((k) => k !== 'epuisee'); return { ...d, keywords: kw.length ? kw : undefined }; },
  },
  // ——— Légendaires ———
  echo: { name: 'Écho', rarity: 'legendaire', text: 'se joue deux fois à sa première utilisation de chaque combat', ok: (d) => !d.effects.some((e) => e.kind === 'decouverte') && !d.keywords?.includes('echo'), apply: (d) => ({ ...d, keywords: [...(d.keywords ?? []), 'echo'] }) },
  etreinte: {
    name: 'Étreignant', rarity: 'legendaire', text: 'applique 1 Ligoté', ok: (d) => d.target === 'ennemi',
    apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'statut', status: 'ligote', stacks: 1 + EB, on: 'cible' }] }),
  },
  mue: { name: 'Exuvial', rarity: 'legendaire', text: 'gagne 1 Mue', ok: (d) => d.category !== 'talent', apply: (d) => ({ ...d, effects: [...d.effects, { kind: 'statut', status: 'mue', stacks: 1 + EB, on: 'soi' }] }) },
  predestine: {
    name: 'Prédestiné', rarity: 'legendaire', text: 'Innée (toujours dans ta main au premier tour) et pioche 2 cartes',
    ok: (d) => d.category !== 'statut' && !d.keywords?.includes('innee') && !d.keywords?.includes('injouable'),
    apply: (d) => ({ ...d, keywords: [...(d.keywords ?? []), 'innee'], effects: [...d.effects, { kind: 'pioche', amount: 2 + EB }] }),
  },
  gratuit: { name: 'Divin', rarity: 'legendaire', text: 'coûte 0 PA', ok: (d) => d.cost > 1, apply: (d) => ({ ...d, cost: 0 }) },
  titan: {
    name: 'Titanesque', rarity: 'legendaire', text: '+8 dégâts et +8 Protection', ok: (d) => d.effects.some((e) => e.kind === 'degats'),
    apply: (d) => {
      let done = false;
      return { ...d, effects: [...d.effects.map((e) => (!done && e.kind === 'degats' ? ((done = true), { ...e, amount: e.amount + 8 + EB }) : e)), { kind: 'protection', amount: 8 + EB }] };
    },
  },
};

/** Chances d'obtenir un enchantement de chaque rareté. */
export const ENCHANT_ODDS: Record<EnchantRarity, number> = { commun: 0.8, rare: 0.13, epique: 0.05, legendaire: 0.02 };

/** Tire un enchantement qui convient à la carte : les rares et légendaires sont bien plus rares. */
export function rollEnchant(d: CardDef, rand: () => number, exclude: string[] = []): string | null {
  const ok = Object.keys(ENCHANTS).filter((k) => !ENCHANTS[k].hidden && ENCHANTS[k].ok(d) && !exclude.includes(k));
  if (!ok.length) return null;
  const x = rand();
  const L = ENCHANT_ODDS.legendaire, E = L + ENCHANT_ODDS.epique, R = E + ENCHANT_ODDS.rare;
  const want: EnchantRarity = x < L ? 'legendaire' : x < E ? 'epique' : x < R ? 'rare' : 'commun';
  const order: EnchantRarity[] = want === 'legendaire' ? ['legendaire', 'epique', 'rare', 'commun'] : want === 'epique' ? ['epique', 'commun', 'rare'] : want === 'rare' ? ['rare', 'commun'] : ['commun', 'rare'];
  for (const r of order) {
    const pool = ok.filter((k) => (ENCHANTS[k].rarity ?? 'commun') === r);
    if (pool.length) return pool[Math.floor(rand() * pool.length)];
  }
  return ok[0];
}

export function enchantId(enchant: string, defId: string): string {
  return `ench:${enchant}:${defId}`;
}

/** Carte créée renommée par le joueur : « nom:<nom encodé>:<identifiant> ». */
/** Carte Téracristallisée : « tera:<type>:<carte> » (un nouveau Téracristal remplace l'ancien). */
export const teraId = (type: string, id: string): string => `tera:${type}:${id.replace(/^tera:[^:]*:/, '')}`;
export const namedId = (name: string, id: string): string => `nom:${encodeURIComponent(name)}:${id.replace(/^nom:[^:]*:/, '')}`;

/** Carte chromatique : « chroma:<identifiant> » ; toutes les cartes du jeu peuvent l'être (valeurs doublées). */
export const chromaId = (id: string): string => (id.startsWith('chroma:') ? id : `chroma:${id}`);
/** Nom d'une fusion corrompue : lettres et chiffres en vrac (toujours le même pour une même carte), parfois un easter egg. */
const GLITCH_EGGS = ['S0L41L', 'M1SS1NGN0', 'ZZAZZ', 'G4M3 0V3R', 'B4D 3GG', 'L3V3L 255', 'PK▯MN', '??????', 'M3W M3W', 'C4RT3 ?!', 'P0K3B4LL', 'ER0R 404', '0xDEADBEEF', 'R0UG3+BL3U', 'H4CK3D', 'Ç4 BUG', 'N0 S1GN4L', 'F4NT0M3', '8TT 4ND R0LL', 'GL1TCH C1TY'];
function glitchName(id: string): string {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
  if (rnd() < 0.15) return GLITCH_EGGS[Math.floor(rnd() * GLITCH_EGGS.length)];
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?#/\\▒▓░ÆØ';
  const n = 5 + Math.floor(rnd() * 5);
  let s = '';
  for (let i = 0; i < n; i++) s += chars[Math.floor(rnd() * chars.length)];
  return s;
}

export const isChroma = (id: string): boolean => id.startsWith('chroma:') || id.includes(':chroma:');

export function cardDef(defId: string, upgraded = false): CardDef {
  if (defId.startsWith('glitch:')) {
    const inner = cardDef(defId.slice(7), upgraded);
    // Bad Egg (fusion corrompue de Mew Glitch, cartes de Porygon) : un nom sans queue ni tête, mais pas Glitchée de base
    if (inner.fusion && !inner.badEgg) return { ...inner, id: defId, name: `${glitchName(defId)}${upgraded ? '+' : ''}`, artName: inner.artName ?? inner.name.replace(/\+$/, ''), badEgg: true };
    return { ...inner, id: defId, artName: inner.artName ?? inner.name.replace(/\+$/, ''), glitch: true, keywords: [...(inner.keywords ?? []).filter((k) => k !== 'glitchee'), 'glitchee'] };
  }
  if (defId.startsWith('chroma:')) {
    const inner = cardDef(defId.slice(7), upgraded);
    return { ...chromaScale(inner), id: defId, artName: inner.artName ?? inner.name.replace(/\+$/, ''), chroma: true };
  }
  if (defId.startsWith('leurre:')) {
    // Copie d'une carte Imposteur : elle perd Imposteur (et ne peut donc plus se transformer)
    const inner = cardDef(defId.slice(7), upgraded);
    return { ...inner, id: defId, artName: inner.artName ?? inner.name.replace(/\+$/, ''), imposteur: undefined, keywords: (inner.keywords ?? []).filter((k) => k !== 'imposteur') };
  }
  if (defId.startsWith('nom:')) {
    const [, enc, ...rest] = defId.split(':');
    const inner = cardDef(rest.join(':'), upgraded);
    return { ...inner, id: defId, name: `${decodeURIComponent(enc)}${upgraded ? '+' : ''}`, artName: inner.artName ?? inner.name.replace(/\+$/, '') };
  }
  if (defId.startsWith('ench:')) {
    const [, k, ...rest] = defId.split(':');
    const inner = cardDef(rest.join(':'), upgraded);
    const e = ENCHANTS[k];
    const list = [...(inner.enchants ?? (inner.enchant ? [inner.enchant] : [])), k];
    return e ? { ...e.apply(inner), id: defId, name: inner.name, artName: inner.artName ?? inner.name.replace(/\+$/, ''), enchant: k, enchants: list } : inner;
  }
  if (defId.startsWith('tera:')) {
    // Téracristallisée (Bosquet Tagué) : la carte prend le type de son Téracristal pour toute la run
    const [, t, ...rest] = defId.split(':');
    const inner = cardDef(rest.join(':'), upgraded);
    return { ...inner, id: defId, pokeType: t as CardDef['pokeType'], tera: t as CardDef['pokeType'], artName: inner.artName ?? inner.name.replace(/\+$/, '') };
  }
  if (defId.startsWith('tag:')) {
    const [, , ...rest] = defId.split(':');
    const t = tagDef(defId, upgraded, cardDef(rest.join(':'), upgraded));
    if (t) return t;
  }
  if (defId.startsWith('fusion:')) return fusionDef(defId, upgraded);
  if (defId.startsWith('tissage:')) { const w = weaveDef(defId, upgraded); if (w) return w; }
  if (defId.startsWith('destinee:')) { const w = destineeDef(defId, upgraded); if (w) return w; }
  if (defId.startsWith('trame:')) { const w = trameDef(defId, upgraded); if (w) return w; }
  // Gribouille sur un champion (ou Arceus) : la copie d'une vraie carte de joueur
  if (defId.startsWith('copie:carte:')) {
    const inner = cardDef(defId.slice('copie:carte:'.length), upgraded);
    return { ...inner, id: defId, artName: inner.artName ?? inner.name.replace(/\+$/, ''), copiedFrom: inner.copiedFrom ?? 'un champion' };
  }
  if (defId.startsWith('garde:')) return gardeDef(defId, upgraded); // Pension : carte gardée pour plus tard (+N à toutes ses valeurs)
  if (defId.startsWith('plasma:')) return plasmaDef(defId, upgraded, cardDef(PLASMA_ID, upgraded)); // Poing Plasma renforcé (Zeraora)
  if (isCopy(defId)) { const cp = copyDef(defId, upgraded); if (cp) return cp; }
  const base = CARD_DEFS[defId];
  if (!base) throw new Error(`Carte inconnue : ${defId}`);
  if (!upgraded) return base;
  return { ...base, ...base.upgrade, name: `${base.name}+` };
}

/** Pension : « garde:N:<carte> » = la carte avec +N à ses dégâts, sa Protection, ses soins et ses statuts. */
function gardeDef(defId: string, upgraded: boolean): CardDef {
  const m = /^garde:(\d+):(.+)$/.exec(defId)!;
  const n = parseInt(m[1], 10) || 0;
  const inner = cardDef(m[2], upgraded);
  const bump = (e: Effect): Effect => {
    if (e.kind === 'degats' || e.kind === 'protection' || e.kind === 'soin') return { ...e, amount: e.amount + n };
    if (e.kind === 'statut' && e.stacks > 0) return { ...e, stacks: e.stacks + n };
    return e;
  };
  return { ...inner, id: defId, effects: inner.effects.map(bump), name: `${inner.name}${n ? ` (+${n})` : ''}`, artName: inner.artName ?? inner.name.replace(/\+$/, '') };
}

/** Cartes qu'un personnage peut obtenir en récompense (hors cartes de départ), limitées aux cartes débloquées. */
export function rewardPool(character: string, unlocked?: string[]): CardDef[] {
  return CARDS.filter((c) => c.character === character && c.rarity !== 'depart' && !c.special && (!unlocked || unlocked.includes(c.id)));
}

/** Cartes neutres que tous les Pokémon peuvent apprendre. */
export function neutralPool(): CardDef[] {
  return CARDS.filter((c) => c.character === 'normal' && c.rarity !== 'depart' && !c.special && !c.skin);
}

/** Bad Egg (Porygon, Pension corrompue de Mew Glitch) : fusion glitchée de deux cartes au hasard de tout le jeu. */
export function badEggPool(): CardDef[] {
  return allCards().filter((c) => c.rarity !== 'depart' && !c.special && c.category !== 'statut' && !CURSES.includes(c.id) && !c.id.includes(':'));
}
export function randomBadEgg(pick: <T>(list: readonly T[]) => T, avoid: string[] = []): string {
  const pool = badEggPool();
  for (let i = 0; i < 400; i++) {
    const a = pick(pool), b = pick(pool);
    if (a.id === b.id || !canFuse(a, b)) continue;
    const id = `glitch:${fusionId(a.id, false, b.id, false)}`;
    if (!avoid.includes(id)) return id;
  }
  const [a, b] = pool.filter((c) => c.category === 'attaque');
  return `glitch:${fusionId(a.id, false, b.id, false)}`;
}
export const isBadEgg = (defId: string): boolean => defId.includes('glitch:fusion:');

export function allCards(): CardDef[] {
  return CARDS;
}

/** Coût X : multiplie les valeurs des effets par X (le nombre de coups pour une carte à coups multiples). */
export function scaleX(d: CardDef, x: number, amountsOnly = false): CardDef {
  const effects = d.effects.map((e): Effect => {
    switch (e.kind) {
      case 'degats': return e.hits !== undefined && !amountsOnly ? { ...e, hits: e.hits * x, hitsMax: undefined } : { ...e, amount: e.amount * x };
      case 'protection': case 'pioche': case 'soin': case 'pa': return { ...e, amount: e.amount * x };
      case 'statut': return { ...e, stacks: e.stacks * x };
      case 'cremy': return (e.id === 'deguster' || e.id === 'deguster-plus') && e.n === 1 && !amountsOnly ? { ...e, id: 'deguster', n: x + (e.id === 'deguster-plus' ? 1 : 0) } : e; // Gourmandise : déguste X fois
      default: return e;
    }
  });
  return { ...d, effects };
}

/** Lunaire / Solaire : toutes les valeurs des effets multipliées (arrondi au supérieur). */
export function scaleValues(d: CardDef, f: number): CardDef {
  const effects = d.effects.map((e): Effect => {
    const o = { ...e } as Record<string, unknown>;
    for (const k of ['amount', 'stacks', 'dmg', 'bonus', 'perCard'] as const) if (typeof o[k] === 'number' && (o[k] as number) > 0 && k in e) o[k] = Math.ceil((o[k] as number) * f);
    return o as unknown as Effect;
  });
  return { ...d, effects };
}

/** Carte chromatique : double toutes les valeurs des effets (dégâts, Protection, statuts, multiplicateurs, bonus…). */
const CHROMA_FIELDS = ['amount', 'stacks', 'mult', 'dmg', 'bonus', 'perCard', 'parCopie', 'parBebe', 'siBebe', 'times'] as const;
export function chromaScale(d: CardDef): CardDef {
  const effects = d.effects.map((e): Effect => {
    const o = { ...e } as Record<string, unknown>;
    for (const k of CHROMA_FIELDS) if (typeof o[k] === 'number' && k in e) o[k] = (o[k] as number) * 2;
    return o as unknown as Effect;
  });
  return { ...d, effects };
}

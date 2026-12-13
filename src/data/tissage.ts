// Nœud Destin (Vipélierre Tisserand de Soie Astrale) : au Centre Pokémon, on tisse une carte à partir de deux effets.
// Identifiant : « tissage:<effet 1>:<effet 2> ».
import type { CardDef, Effect } from '../core/model';

interface WeaveFx { name: string; value: number; offensive: boolean; make: (up: boolean) => Effect }
const u = (n: number, up: boolean) => (up ? Math.ceil(n * 1.4) : n);

export const WEAVE_FX: Record<string, WeaveFx> = {
  lame: { name: 'Lame', value: 7, offensive: true, make: (up) => ({ kind: 'degats', amount: u(9, up) }) },
  rafale: { name: 'Rafale', value: 8, offensive: true, make: (up) => ({ kind: 'degats', amount: u(5, up), hits: 2 }) },
  // Multicoups : chaque coup applique aussi les statuts offensifs tissés avec
  aiguilles: { name: 'Aiguilles', value: 9, offensive: true, make: (up) => ({ kind: 'degats', amount: u(3, up), hits: 3 }) },
  tornade: { name: 'Tornade', value: 10, offensive: true, make: (up) => ({ kind: 'degats', amount: u(2, up), hits: 4 }) },
  bouclier: { name: 'Bouclier', value: 7, offensive: false, make: (up) => ({ kind: 'protection', amount: u(9, up) }) },
  savoir: { name: 'Savoir', value: 7, offensive: false, make: (up) => ({ kind: 'pioche', amount: up ? 3 : 2 }) },
  venin: { name: 'Venin', value: 6, offensive: true, make: (up) => ({ kind: 'statut', status: 'poison', stacks: u(4, up), on: 'cible' }) },
  braise: { name: 'Braise', value: 6, offensive: true, make: (up) => ({ kind: 'statut', status: 'brulure', stacks: u(4, up), on: 'cible' }) },
  trouble: { name: 'Trouble', value: 5, offensive: true, make: (up) => ({ kind: 'statut', status: 'confusion', stacks: up ? 4 : 3, on: 'cible' }) },
  effroi: { name: 'Effroi', value: 4, offensive: true, make: (up) => ({ kind: 'statut', status: 'peur', stacks: up ? 3 : 2, on: 'cible' }) },
  breche: { name: 'Brèche', value: 4, offensive: true, make: (up) => ({ kind: 'statut', status: 'defense', stacks: up ? -3 : -2, on: 'cible' }) },
  faiblesse: { name: 'Faiblesse', value: 4, offensive: true, make: (up) => ({ kind: 'statut', status: 'attaque', stacks: up ? -3 : -2, on: 'cible' }) },
  graine: { name: 'Graine', value: 5, offensive: true, make: (up) => ({ kind: 'statut', status: 'vampigraine', stacks: up ? 4 : 3, on: 'cible' }) },
  force: { name: 'Force', value: 8, offensive: false, make: (up) => ({ kind: 'statut', status: 'attaque', stacks: up ? 3 : 2, on: 'soi' }) },
  elan: { name: 'Élan', value: 9, offensive: false, make: (up) => ({ kind: 'pa', amount: up ? 2 : 1 }) },
  soin: { name: 'Soin', value: 5, offensive: false, make: (up) => ({ kind: 'soin', amount: u(6, up) }) },
  butin: { name: 'Butin', value: 4, offensive: false, make: (up) => ({ kind: 'argent', amount: u(12, up) }) },
  givre: { name: 'Givre', value: 6, offensive: true, make: (up) => ({ kind: 'statut', status: 'gel', stacks: up ? 3 : 2, on: 'cible' }) },
  // Fils de manipulation : pioche, contrôle du deck et effets spéciaux
  fil: { name: 'Fil', value: 3, offensive: false, make: (up) => ({ kind: 'pioche', amount: up ? 2 : 1 }) },
  clairvoyance: { name: 'Clairvoyance', value: 4, offensive: false, make: () => ({ kind: 'choix-dessus' }) },
  atout: { name: 'Atout', value: 9, offensive: false, make: (up) => ({ kind: 'joue-pioche', count: up ? 2 : 1 }) },
  eclat: { name: 'Éclat', value: 8, offensive: false, make: () => ({ kind: 'ameliore-main' }) },
  purification: { name: 'Purification', value: 4, offensive: false, make: () => ({ kind: 'purge' }) },
  perce: { name: 'Percée', value: 4, offensive: true, make: () => ({ kind: 'casse-protection' }) },
  prescience: { name: 'Prescience', value: 7, offensive: true, make: (up) => ({ kind: 'degats-differes', amount: u(14, up), name: 'Prescience tissée' }) },
  epines: { name: 'Épines', value: 5, offensive: false, make: (up) => ({ kind: 'statut', status: 'epine', stacks: u(4, up), on: 'soi' }) },
};

/** Cartes créées (tissage, fusion) : les effets identiques se cumulent, et chaque coup d'une attaque multiple
 *  applique les statuts offensifs (Rafale + Venin : chaque coup empoisonne). */
export function stackEffects(effects: Effect[]): Effect[] {
  const out: Effect[] = [];
  const simple = (e: Effect) => Object.keys(e).every((k) => ['kind', 'amount', 'hits', 'stacks', 'status', 'on'].includes(k));
  for (const e of effects) {
    const twin = out.find((o) => o.kind === e.kind && simple(o) && simple(e) && (
      (e.kind === 'degats' && o.kind === 'degats' && o.amount === e.amount) ||
      (e.kind === 'statut' && o.kind === 'statut' && o.status === e.status && o.on === e.on) ||
      ['protection', 'pioche', 'soin', 'argent', 'pa'].includes(e.kind)));
    if (!twin) { out.push({ ...e } as Effect); continue; }
    if (twin.kind === 'degats' && e.kind === 'degats') twin.hits = (twin.hits ?? 1) + (e.hits ?? 1);
    else if (twin.kind === 'statut' && e.kind === 'statut') twin.stacks += e.stacks;
    else if ('amount' in twin && 'amount' in e) (twin as { amount: number }).amount += (e as { amount: number }).amount;
  }
  const hits = Math.max(1, ...out.map((e) => (e.kind === 'degats' ? e.hits ?? 1 : 1)));
  if (hits > 1) for (const e of out) if (e.kind === 'statut' && e.on !== 'soi' && e.stacks > 0) e.stacks *= hits;
  return out;
}

/** Illustration d'une carte créée : celle de son premier effet. */
export const weaveArt = (k: string): string => `Tissage ${WEAVE_FX[k]?.name ?? 'Lame'}`;

export const weaveId = (a: string, b: string): string => `tissage:${a}:${b}`;

export function weaveDef(defId: string, upgraded: boolean): CardDef | undefined {
  const [, a, b] = defId.split(':');
  const A = WEAVE_FX[a], B = WEAVE_FX[b];
  if (!A || !B) return undefined;
  const effects = stackEffects([A.make(upgraded), B.make(upgraded)]);
  const attack = effects.some((e) => e.kind === 'degats');
  const offensive = A.offensive || B.offensive;
  const v = A.value + B.value;
  return {
    id: defId, name: a === b ? `Tissage ${A.name} ×2${upgraded ? '+' : ''}` : `Tissage ${A.name} & ${B.name}${upgraded ? '+' : ''}`, character: 'vipelierre', pokeType: attack ? 'psy' : 'tenebres',
    category: attack ? 'attaque' : 'technique', rarity: 'rare', cost: v <= 9 ? 0 : v <= 13 ? 1 : 2,
    target: offensive ? 'ennemi' : 'soi', effects, upgrade: {}, artName: weaveArt(a),
  };
}

/** Trois effets au hasard (sans ceux déjà choisis). */
export function weaveChoices(rand: () => number, exclude: string[] = []): string[] { // exclude vide : un même effet peut revenir deux fois
  const pool = Object.keys(WEAVE_FX).filter((k) => !exclude.includes(k));
  const out: string[] = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  return out;
}

// ——— Nœud Destin + : talents tissés « <condition> : effet 1 et effet 2 » ———
/** Fils interdits dans un talent tissé (ils s'enchaîneraient sans fin à chaque déclenchement). */
export const TRAME_EXCLUDE = ['atout', 'eclat', 'clairvoyance'];
export const TRIGGERS: Record<string, string> = {
  'debut-tour': 'Au début de ton tour',
  'fin-tour': 'À la fin de ton tour',
  attaque: 'Chaque fois que tu joues une Attaque',
  technique: 'Chaque fois que tu joues une Technique',
};
export const trameId = (t: string, a: string, b: string): string => `trame:${t}:${a}:${b}`;

/** Effet d'un talent tissé : la moitié de l'effet normal (il se déclenche souvent). */
export function trameFx(k: string): Effect {
  const e = { ...WEAVE_FX[k].make(false) } as Effect & { amount?: number; stacks?: number };
  if (typeof e.amount === 'number' && e.kind !== 'pa') e.amount = Math.max(1, Math.ceil(e.amount / 2));
  if (typeof e.stacks === 'number') e.stacks = Math.sign(e.stacks) * Math.max(1, Math.ceil(Math.abs(e.stacks) / 2));
  return e;
}

export function trameDef(defId: string, upgraded: boolean): CardDef | undefined {
  const [, t, a, b] = defId.split(':');
  if (!TRIGGERS[t] || !WEAVE_FX[a] || !WEAVE_FX[b]) return undefined;
  return {
    id: defId, name: `Trame ${WEAVE_FX[a].name} & ${WEAVE_FX[b].name}${upgraded ? '+' : ''}`, character: 'normal', pokeType: 'psy',
    category: 'talent', rarity: 'rare', cost: upgraded ? 1 : 2, target: 'soi',
    effects: [{ kind: 'trame', trigger: t, fx: [a, b] }], upgrade: {}, artName: weaveArt(a),
  };
}

/** Quatre conditions au hasard, on en propose trois. */
export function triggerChoices(rand: () => number): string[] {
  const pool = Object.keys(TRIGGERS);
  const out: string[] = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  return out;
}

// ——— Arme de la Destinée (événement rare) : carte tissée qui grandit à chaque Pokémon mis K.O. ———
// Identifiant : « destinee:<K.O.>:<effet 1>:<effet 2> ».
export const destineeId = (kills: number, a: string, b: string): string => `destinee:${kills}:${a}:${b}`;
/** Effets d'attaque proposés pour le premier fil (l'arme doit pouvoir mettre K.O.). */
export const DESTINY_BLADES = ['lame', 'rafale', 'aiguilles', 'tornade'];

export function destineeDef(defId: string, upgraded: boolean): CardDef | undefined {
  const [, k, a, b] = defId.split(':');
  const base = weaveDef(`tissage:${a}:${b}`, upgraded);
  if (!base) return undefined;
  const n = Math.max(0, parseInt(k, 10) || 0);
  // Chaque K.O. : +2 dégâts par coup, +2 Protection, +1 soin, +3 ₽, +1 cumul de statut
  const effects = base.effects.map((e): Effect => {
    if (e.kind === 'degats') return { ...e, amount: e.amount + 2 * n };
    if (e.kind === 'protection') return { ...e, amount: e.amount + 2 * n };
    if (e.kind === 'soin') return { ...e, amount: e.amount + n };
    if (e.kind === 'argent') return { ...e, amount: e.amount + 3 * n };
    if (e.kind === 'statut') return { ...e, stacks: e.stacks + (e.stacks < 0 ? -n : n) };
    return e;
  });
  return { ...base, id: defId, name: `Arme de la Destinée${upgraded ? '+' : ''}`, character: 'normal', pokeType: 'acier', rarity: 'rare', effects, destinee: n, artName: 'Arme de la Destinée' };
}

// ——— Quelorior Tagueur de Rue : Gribouille Taggué ajoute un effet de tissage à la toile copiée ———
// Identifiant : « tag:<effet>:<carte copiée> ». Chaque effet a sa couleur de bombe, qui colore le contour de la carte.
export const TAG_COLORS: Record<string, { color: string; name: string }> = {
  lame: { color: '#e53935', name: 'Rouge' },
  force: { color: '#7a1020', name: 'Bordeaux' },
  rafale: { color: '#ff8a65', name: 'Corail' },
  aiguilles: { color: '#f8a5c2', name: 'Rose' },
  trouble: { color: '#e040fb', name: 'Magenta' },
  tornade: { color: '#1de9b6', name: 'Turquoise' },
  bouclier: { color: '#1e6fe5', name: 'Bleu' },
  savoir: { color: '#00e5ff', name: 'Cyan' },
  venin: { color: '#7b1fa2', name: 'Violet' },
  effroi: { color: '#283593', name: 'Indigo' },
  breche: { color: '#6d4c41', name: 'Brun' },
  faiblesse: { color: '#9e9e9e', name: 'Gris' },
  graine: { color: '#76ff03', name: 'Vert pomme' },
  epines: { color: '#1b5e20', name: 'Vert forêt' },
  soin: { color: '#b9f6ca', name: 'Menthe' },
  elan: { color: '#ffee00', name: 'Jaune' },
  butin: { color: '#c8a200', name: 'Or' },
  braise: { color: '#ff6d00', name: 'Orange' },
  givre: { color: '#bfe9ff', name: 'Glacier' },
  fil: { color: '#8d8a3a', name: 'Kaki' },
  clairvoyance: { color: '#b39ddb', name: 'Lavande' },
  atout: { color: '#ffffff', name: 'Blanc' },
  eclat: { color: '#ffcc99', name: 'Pêche' },
  purification: { color: '#00897b', name: 'Sarcelle' },
  perce: { color: '#222222', name: 'Noir' },
  prescience: { color: '#5e1a4a', name: 'Prune' },
};
export const tagId = (fx: string, inner: string): string => `tag:${fx}:${inner}`;

/** Effet d'un tag (Quelorior Tagueur de Rue) : version affaiblie du tissage —
 *  dégâts, Protection et soin −40 %, statuts et bonus de stats −1. */
/** Couleurs de tag qui n'ont pas le même effet que le tissage : Cyan pioche 1 (Fil), Kaki recycle une carte de la défausse. */
const TAG_OVERRIDE: Record<string, { name: string; make: (up: boolean) => Effect }> = {
  savoir: { name: 'Fil', make: (up) => ({ kind: 'pioche', amount: up ? 2 : 1 }) },
  fil: { name: 'Recyclage', make: (up) => ({ kind: 'recupere-defausse', count: 1, ...(up ? { free: true } : {}) }) },
};
/** Nom de l'effet d'une couleur de tag. */
export function tagFxName(fx: string): string {
  return TAG_OVERRIDE[fx]?.name ?? WEAVE_FX[fx]?.name ?? fx;
}

export function tagFx(fx: string, up: boolean): Effect {
  const e = (TAG_OVERRIDE[fx] ?? WEAVE_FX[fx]).make(up);
  if (e.kind === 'degats' || e.kind === 'degats-differes' || e.kind === 'protection' || e.kind === 'soin') return { ...e, amount: Math.max(1, Math.floor(e.amount * 0.6)) };
  if (e.kind === 'statut') return { ...e, stacks: e.stacks > 0 ? Math.max(1, e.stacks - 1) : Math.min(-1, e.stacks + 1) };
  return e;
}

export function tagDef(defId: string, upgraded: boolean, inner: CardDef): CardDef | undefined {
  const fx = defId.split(':')[1];
  const F = WEAVE_FX[fx];
  if (!F) return undefined;
  const effects = [...inner.effects, tagFx(fx, upgraded)];
  // Un tag offensif sur une technique « sur soi » la fait viser un ennemi
  const target = F.offensive && inner.target === 'soi' ? 'ennemi' : inner.target;
  // Les couleurs se cumulent (Bombe de Peinture Blanche : jusqu'à 3 tags par toile)
  return { ...inner, id: defId, effects, target, tag: fx, tags: [...(inner.tags ?? []), fx], artName: inner.artName ?? inner.name.replace(/\+$/, '') };
}

/** Nombre maximum de couleurs sur une même toile. */
export const MAX_TAGS = 3;

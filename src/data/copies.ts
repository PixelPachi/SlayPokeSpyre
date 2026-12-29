// Gribouille (Quelorior) : une capacité ennemie copiée devient une carte du deck, jusqu'à la fin de la run.
// Identifiant : « copie:<id de l'ennemi>:<id de la capacité> ».
import { ENEMY_TALENTS } from './enemy-openers';
import type { CardDef, Effect, StatusId } from '../core/model';
import { ENEMY_DEFS } from './enemies';

export const COPY_PREFIX = 'copie:';
export const copyId = (enemyId: string, moveId: string): string => `${COPY_PREFIX}${enemyId}:${moveId}`;
export const isCopy = (defId: string): boolean => defId.includes(COPY_PREFIX);

type Dmg = Extract<Effect, { kind: 'degats' }>;
interface CopyCard { effects: Effect[]; target?: CardDef['target']; keywords?: CardDef['keywords'] }
const dmg = (k: CopyCard): Dmg | undefined => k.effects.find((e): e is Dmg => e.kind === 'degats');
// Touche tous les ennemis : les statuts « cible » vont alors sur chaque ennemi (sinon ils n'avaient pas de cible)
const tous = (k: CopyCard) => { k.target = 'tous'; for (const e of k.effects) if (e.kind === 'statut' && e.on === 'cible') e.on = 'tous'; };
const hit1 = (k: CopyCard) => { const d = dmg(k); if (d) d.hits = (d.hits ?? 1) + 1; };
const add = (...fx: Effect[]) => (k: CopyCard) => { k.effects.push(...fx); };
const soi = (status: StatusId, stacks: number) => add({ kind: 'statut', status, stacks, on: 'soi' });
const noSelf = (status: StatusId) => (k: CopyCard) => { k.effects = k.effects.filter((e) => !(e.kind === 'statut' && e.on === 'soi' && e.status === status)); };
const dmgSet = (f: Partial<Dmg>) => (k: CopyCard) => { const d = dmg(k); if (d) Object.assign(d, f); };

/** Bonus des capacités signature (gardiens, dominants) quand c'est Quelorior qui les copie. Les ennemis, eux, ne changent pas. */
export const COPY_BONUS: Record<string, { text: string; apply: (k: CopyCard) => void }> = {
  // ——— Gardiens ———
  'charge-os-spectrale': { text: 'Chaque coup applique 1 Peur.', apply: dmgSet({ parCoup: { status: 'peur', stacks: 1 } }) },
  'assaut-venimeux': { text: 'Double le Poison de la cible.', apply: add({ kind: 'multiplie-statut', status: 'poison', mult: 2 }) },
  'corne-titanesque': { text: '+1 Attaque.', apply: soi('attaque', 1) },
  'poudre-ecailles': { text: 'Touche tous les ennemis.', apply: tous },
  'roulade-folle': { text: '+1 coup par carte déjà jouée ce tour.', apply: dmgSet({ hitsParJouees: true }) },
  'appel-ouvrieres': { text: '2 Ouvrières en main.', apply: add({ kind: 'ajoute-main', id: 'quel-ouvriere', count: 2 }) },
  'double-laser': { text: 'Se joue deux fois.', apply: (k) => { const d = dmg(k); if (d) d.hits = (d.hits ?? 1) * 2; for (const e of k.effects) if (e.kind === 'statut') e.stacks *= 2; } },
  'berceuse-lunaire': { text: 'Endort aussi un ennemi.', apply: (k) => { k.target = 'ennemi'; k.effects.push({ kind: 'statut', status: 'sommeil', stacks: 1, on: 'cible' }); } },
  'prescience-royale': { text: 'Pioche 2 cartes.', apply: add({ kind: 'pioche', amount: 2 }) },
  'rupture-volcanique': { text: 'Touche tous les ennemis.', apply: tous },
  forteresse: { text: 'La Protection reste au tour suivant.', apply: (k) => { k.effects = k.effects.map((e) => (e.kind === 'protection' ? { kind: 'clone', amount: e.amount } : e)); } },
  'machoire-electrique': { text: '+1 PA.', apply: add({ kind: 'pa', amount: 1 }) },
  blizzard: { text: 'Touche tous les ennemis et lance Neige.', apply: (k) => { tous(k); k.effects.push({ kind: 'meteo', id: 'neige', turns: 5 }); } },
  'draco-meteore-celeste': { text: 'Sans baisse d’Attaque.', apply: noSelf('attaque') },
  'frappe-psy': { text: 'Pioche 1 carte, gratuite ce tour.', apply: add({ kind: 'pioche-gratuite', amount: 1 }) },
  'avalanche-pierres': { text: 'Lance Tempête de sable, +1 dégât par coup.', apply: (k) => { const d = dmg(k); if (d) d.amount += 1; k.effects.push({ kind: 'meteo', id: 'tempete-sable', turns: 5 }); } },
  fournaise: { text: 'La Brûlure s’étend à tous les ennemis.', apply: add({ kind: 'statut', status: 'brulure', stacks: 3, on: 'cible' }, { kind: 'propage-statut', status: 'brulure' }) },
  'plongeon-draconique': { text: '+7 Protection.', apply: add({ kind: 'protection', amount: 7 }) },
  'flamme-fusion': { text: 'Doublés après une carte Électrik.', apply: dmgSet({ doubleSiDernierType: 'electrik' }) },
  'foudre-fusion': { text: 'Doublés après une carte Feu.', apply: dmgSet({ doubleSiDernierType: 'feu' }) },
  'hurle-temps': { text: 'Le temps s’arrête : les ennemis passent leur tour.', apply: add({ kind: 'temps-arrete' }) },
  jugement: { text: 'Type de ta carte précédente, toujours super efficace.', apply: dmgSet({ jugement: true }) },
  electroderive: { text: 'Lance Champ Électrifié.', apply: add({ kind: 'meteo', id: 'champ-electrifie', turns: 5 }) },
  'photo-geyser': { text: 'Utilise ta meilleure stat.', apply: dmgSet({ meilleureStat: true }) },
  'choc-meteore': { text: '−3 Défense à la cible.', apply: add({ kind: 'statut', status: 'defense', stacks: -3, on: 'cible' }) },
  'rayon-spectral': { text: 'Soigne de tous les dégâts.', apply: dmgSet({ drainTotal: true }) },
  revenant: { text: 'Intangible jusqu’à ton prochain tour.', apply: soi('intangible', 1) },
  // ——— Dominants ———
  'croc-fatal': { text: 'Doublés sous la moitié des PV de la cible.', apply: dmgSet({ doubleSiBlesse: true }) },
  'poudre-papillon': { text: 'Endort aussi un autre ennemi.', apply: add({ kind: 'statut-hasard', status: 'sommeil', stacks: 1 }) },
  'toile-toxique': { text: 'Touche tous les ennemis.', apply: tous },
  'poing-etoile': { text: '+1 coup.', apply: hit1 },
  'tornade-feuilles': { text: 'Touche tous les ennemis.', apply: tous },
  'spore-coup': { text: 'Pioche 1 carte.', apply: add({ kind: 'pioche', amount: 1 }) },
  'cocon-feuillu': { text: 'Retire tes statuts négatifs.', apply: add({ kind: 'purge' }) },
  eclosion: { text: '+1 PA.', apply: add({ kind: 'pa', amount: 1 }) },
  'lame-maternelle': { text: 'Soigne aussi le Bébé ou le Duo.', apply: add({ kind: 'bebe-soin', amount: 4 }, { kind: 'duo-soin', amount: 4 }) },
  'cape-feuille': { text: '+3 Épine.', apply: soi('epine', 3) },
  'aube-psychique': { text: 'Pioche 2 cartes.', apply: add({ kind: 'pioche', amount: 2 }) },
  'oracle-futur': { text: 'Choisis la carte du dessus, puis pioche-la.', apply: add({ kind: 'choix-dessus' }, { kind: 'pioche', amount: 1 }) },
  'nuit-hantee': { text: 'Touche tous les ennemis.', apply: tous },
  'festin-cauchemars': { text: 'Soigne 8 PV par Sommeil de la cible.', apply: add({ kind: 'soin-par-statut', status: 'sommeil', mult: 8 }) },
  'morsure-vampirique': { text: '+1 coup.', apply: hit1 },
  'spore-parasite': { text: 'La Vampigraine s’étend à tous les ennemis.', apply: add({ kind: 'propage-statut', status: 'vampigraine' }) },
  'etreinte-venin': { text: 'Double d’abord le Ligoté de la cible.', apply: (k) => { k.effects.unshift({ kind: 'multiplie-statut', status: 'ligote', mult: 2 }); } },
  'raz-de-maree': { text: 'Touche tous les ennemis.', apply: tous },
  'eruption-cendree': { text: 'Touche tous les ennemis.', apply: tous },
  'charge-blindee': { text: 'Protection doublée.', apply: (k) => { for (const e of k.effects) if (e.kind === 'protection') e.amount *= 2; } },
  rempart: { text: 'La Protection reste au tour suivant.', apply: (k) => { k.effects = k.effects.map((e) => (e.kind === 'protection' ? { kind: 'clone', amount: e.amount } : e)); k.keywords = [...(k.keywords ?? []), 'epuisee']; } },
  'boussole-magnetique': { text: 'Pioche 1 carte, gratuite ce tour.', apply: add({ kind: 'pioche-gratuite', amount: 1 }) },
  'decharge-abyssale': { text: '+1 PA.', apply: add({ kind: 'pa', amount: 1 }) },
  'filet-electrique': { text: 'Touche tous les ennemis.', apply: tous },
  'blizzard-polaire': { text: 'Touche tous les ennemis.', apply: tous },
  'baiser-glace': { text: 'Soigne 4 PV par Gel de la cible.', apply: (k) => { k.target = 'ennemi'; k.effects.push({ kind: 'soin-par-statut', status: 'gel', mult: 4 }); } },
  'torpille-abyssale': { text: '+8 dégâts par Peur de la cible.', apply: dmgSet({ parStatut: 'peur', parStatutX: 8 }) },
  'etau-des-abysses': { text: '+2 dégâts par Ligoté de la cible.', apply: dmgSet({ parStatut: 'ligote', parStatutX: 2 }) },
  'chant-des-profondeurs': { text: 'Touche tous les ennemis.', apply: tous },
  'rafale-g-max': { text: 'Retire la Protection de tous les ennemis.', apply: (k) => { tous(k); k.effects.unshift({ kind: 'casse-protection' }); } },
  'morsure-g-max': { text: 'Touche tous les ennemis.', apply: tous },
  'fournaise-g-max': { text: 'La Brûlure s’étend à tous les ennemis.', apply: add({ kind: 'propage-statut', status: 'brulure' }) },
  'coup-de-pied-ressort': { text: '+1 PA.', apply: add({ kind: 'pa', amount: 1 }) },
  'quadruple-poing': { text: '+1 coup.', apply: hit1 },
  'pinces-acier': { text: '+2 Attaque.', apply: soi('attaque', 2) },
  'mur-de-sable': { text: '+3 Épine.', apply: soi('epine', 3) },
  'meteore-draco': { text: 'Sans baisse d’Attaque.', apply: noSelf('attaque') },
  'meteor-supreme': { text: '+1 Attaque.', apply: soi('attaque', 1) },
  'griffe-givre': { text: 'Chaque coup applique 1 Gel.', apply: dmgSet({ parCoup: { status: 'gel', stacks: 1 } }) },
  'fournaise-ardente': { text: 'Touche tous les ennemis.', apply: tous },
  'tranche-dragon': { text: 'Coup critique (×1,5).', apply: (k) => { const d = dmg(k); if (d) d.amount = Math.ceil(d.amount * 1.5); } },
  'tri-morsure': { text: 'Chaque coup vise un ennemi différent.', apply: dmgSet({ ciblesDifferentes: true }) },
  'perce-roc': { text: 'Retire la Protection de la cible.', apply: (k) => { k.effects.unshift({ kind: 'casse-protection' }); } },
  'jackpot-persian': { text: '+40 ₽.', apply: add({ kind: 'argent', amount: 40 }) },
  'defenses-anciennes': { text: '+1 coup.', apply: hit1 },
  'murmure-spectral': { text: 'Touche tous les ennemis.', apply: tous },
  'livraison-givree': { text: 'Pioche 2 cartes.', apply: add({ kind: 'pioche', amount: 2 }) },
  'triple-salve': { text: 'Chaque coup vise un ennemi différent.', apply: dmgSet({ ciblesDifferentes: true }) },
  'lune-rugissante': { text: '+2 Attaque.', apply: (k) => { noSelf('attaque')(k); soi('attaque', 2)(k); } },
  'lame-du-futur': { text: '+7 Protection.', apply: add({ kind: 'protection', amount: 7 }) },
  'toxine-parasite': { text: 'Touche tous les ennemis.', apply: tous },
  'poing-ultra': { text: '+2 Attaque.', apply: soi('attaque', 2) },
  'surtension-ultra': { text: '+1 PA.', apply: add({ kind: 'pa', amount: 1 }) },
  'coupe-origami': { text: '+1 coup.', apply: hit1 },
  'festin-infini': { text: 'Épuise une carte de ta main et soigne 10 PV.', apply: add({ kind: 'epuise-choix', count: 1 }, { kind: 'soin', amount: 10 }) },
  'tempete-sylvestre': { text: 'Chaque coup applique 2 Vampigraine.', apply: dmgSet({ parCoup: { status: 'vampigraine', stacks: 2 } }) },
  requiem: { text: 'Touche tous les ennemis.', apply: tous },
  'lame-sacree': { text: '+2 Attaque.', apply: soi('attaque', 2) },
  'etreinte-feerique': { text: 'Soigne 10 PV.', apply: add({ kind: 'soin', amount: 10 }) },
  'trou-noir': { text: 'Endort tous les ennemis.', apply: tous },
  'danse-lune': { text: 'Retire tes statuts négatifs.', apply: add({ kind: 'purge' }) },
  'facture-salee': { text: '+30 ₽.', apply: add({ kind: 'argent', amount: 30 }) },
  'larcin-dore': { text: '+25 ₽.', apply: add({ kind: 'argent', amount: 25 }) },
  'ruee-d-or': { text: 'Touche tous les ennemis, +20 ₽.', apply: (k) => { tous(k); k.effects.push({ kind: 'argent', amount: 20 }); } },
  'danse-eveil': { text: 'Prend le type de ta carte précédente, +1 coup.', apply: (k) => { const d = dmg(k); if (d) { d.typeDernier = true; d.hits = (d.hits ?? 1) + 1; } } },
  'mega-evolution': { text: 'Quelorior méga-évolue : Attaque +4 et Défense +4 pour le combat.', apply: (k) => {
    k.effects = [{ kind: 'statut', status: 'attaque', stacks: 4, on: 'soi' }, { kind: 'statut', status: 'defense', stacks: 4, on: 'soi' }, { kind: 'mega-quelorior' }];
    k.keywords = ['epuisee'];
  } },
  'mega-seisme': { text: 'Touche tous les ennemis.', apply: tous },
  'feu-sacre': { text: 'Retire tes statuts négatifs.', apply: add({ kind: 'purge' }) },
  'pluie-de-petales': { text: 'Touche tous les ennemis.', apply: tous },
  'rixe-sauvage': { text: '+2 Attaque.', apply: soi('attaque', 2) },
  'triple-tunnel': { text: '+1 coup.', apply: hit1 },
  'cheveux-d-acier': { text: '+2 Défense.', apply: soi('defense', 2) },
  'fulgurance-celeste': { text: 'Chaque coup applique 1 Paralysie.', apply: dmgSet({ parCoup: { status: 'paralysie', stacks: 1 } }) },
  'eruption-sacree': { text: 'Touche tous les ennemis.', apply: tous },
  'aurore-purifiante': { text: 'Retire tes statuts négatifs.', apply: add({ kind: 'purge' }) },
  'couleur-cameleon': { text: 'Prends le type de ta carte précédente.', apply: add({ kind: 'type-dernier' }) },
};

export function copyDef(defId: string, upgraded: boolean): CardDef | undefined {
  const [enemyId, moveId] = defId.slice(COPY_PREFIX.length).split(':');
  const m = ENEMY_DEFS[enemyId]?.moves.find((x) => x.id === moveId);
  if (!m) return undefined;
  // Capacité signature copiée par Quelorior : plus forte, pour valoir ses 2 PA (l'ennemi, lui, garde la sienne telle quelle)
  const sig = !!m.signature;
  const up = (n: number) => { const v = sig ? Math.ceil(n * 1.1) : n; return upgraded ? Math.ceil(v * 1.3) : v; };
  const stk = (n: number) => { const s = sig ? n + Math.sign(n) * (Math.abs(n) >= 6 ? 1 : 0) : n; return s + (upgraded && s > 0 ? 1 : 0); };
  const effects: Effect[] = [];
  // Gladius Maximus / Aegis Maxima : l'Attaque ou la Défense du lanceur s'ajoute encore aux dégâts
  if (m.damage !== undefined) effects.push({ kind: 'degats', amount: up(m.damage), hits: m.hits, drain: m.drain, ...(m.perMoney ? { parArgent: m.copyPerMoney ?? m.perMoney } : {}), ...(m.bonusAttaque ? { parSoi: 'attaque' as const } : m.bonusDefense ? { parSoi: 'defense' as const } : {}) });
  if (m.recoil) effects.push({ kind: 'perte-pv', amount: m.recoil });
  if (m.playerStatus) effects.push({ kind: 'statut', status: m.playerStatus.status, stacks: stk(m.playerStatus.stacks), on: 'cible' });
  // Mur Lumière / Protection : la copie pose le vrai mur
  if (m.selfStatus && (m.selfStatus.status === 'mur-lumiere' || m.selfStatus.status === 'mur-protection')) effects.push({ kind: 'mur', mur: m.selfStatus.status });
  else if (m.selfStatus) effects.push({ kind: 'statut', status: m.selfStatus.status, stacks: stk(m.selfStatus.stacks), on: 'soi' });
  // Météo ou terrain (Champ Psychique, Grêle…) : la copie la déclenche aussi
  if (m.meteo) effects.push({ kind: 'meteo', id: m.meteo, turns: 5 });
  if (m.block) effects.push({ kind: 'protection', amount: up(m.block) });
  if (m.heal) effects.push({ kind: 'soin', amount: up(m.heal) });
  if (!effects.length) effects.push({ kind: 'protection', amount: up(5) });
  // Carte Talent d'un Pokémon sauvage copiée : un vrai talent pour le joueur
  if (m.talent) {
    const t = ENEMY_TALENTS[m.talent];
    // Améliorée : valeurs un peu plus hautes (+50 %, au moins +1) ; 0 PA seulement pour les talents sans valeur (Fermeté, Médic Nature)
    const fixed = ['fermete', 'medic-nature'].includes(t.copy.power);
    return { id: defId, name: `${m.name}${upgraded ? '+' : ''}`, character: 'normal', pokeType: m.pokeType ?? 'normal', category: 'talent', rarity: 'commune', cost: upgraded && fixed ? 0 : 1, target: 'soi',
      effects: [{ kind: 'pouvoir', power: t.copy.power, amount: upgraded && !fixed ? t.copy.amount + Math.max(1, Math.round(t.copy.amount * 0.5)) : t.copy.amount }], upgrade: {}, artName: m.name, copiedFrom: ENEMY_DEFS[enemyId]!.name };
  }
  const offensive = m.damage !== undefined || !!m.playerStatus;
  // Bonus de la capacité signature copiée par Quelorior (Onde Originelle touche tout le monde, etc.)
  const k: CopyCard = { effects, target: offensive ? (m.aoeCopie ? 'tous' : 'ennemi') : 'soi' };
  const bonus = sig || m.id === 'hurle-temps' ? COPY_BONUS[m.id] : undefined; // Hurle-Temps (Dialga Primal) compte comme signature pour son bonus
  bonus?.apply(k);
  if (k.target === 'tous') tous(k); // Onde Originelle & co : les statuts vont sur tous les ennemis
  return {
    id: defId, name: `${m.name}${upgraded ? '+' : ''}`, character: 'normal', pokeType: m.pokeType ?? 'normal',
    category: m.damage !== undefined ? 'attaque' : 'technique', rarity: 'commune',
    // Coût fixe : 1 PA, 2 PA pour une capacité signature d'ennemi
    cost: m.signature ? 2 : 1,
    // Une copie qui baisse l'Attaque ou la Défense de la cible s'épuise (trop forte en boucle)
    keywords: k.keywords ?? (m.playerStatus && (m.playerStatus.status === 'attaque' || m.playerStatus.status === 'defense') && m.playerStatus.stacks < 0 ? ['epuisee'] : undefined),
    target: k.target ?? 'soi', effects: k.effects, upgrade: {}, copyBonus: bonus?.text, artName: m.art ?? m.name, copiedFrom: ENEMY_DEFS[enemyId]!.name, copiedSignature: sig || undefined, typeHasard: m.randomType || undefined,
  };
}

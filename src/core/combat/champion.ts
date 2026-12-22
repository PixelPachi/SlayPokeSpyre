// Tournoi des Champions : l'IA des champions. Chaque champion a un vrai deck de cartes de son Pokémon,
// pioche 5 cartes à chaque tour et en joue jusqu'à 3 selon ses PA ; ses cartes sont annoncées à l'avance.
import type { Card, CharacterId, EnemyMove } from '../model';
import type { PokeType } from '../types';
import type { Combat } from './engine';
import type { EnemyState } from './types';
import { typeMultiplier } from '../types';
import { championDecks } from '../tournoi';

export interface ChampionSetup {
  character: CharacterId;
  round: number;
  pa: number;
  hp: number;
  /** Multiplicateur des dégâts du champion (plus doux au début du tournoi). */
  dmg?: number;
  /** Deck de chaque ennemi du combat (dans l'ordre des ennemis). */
  decks: { defId: string; upgraded: boolean }[][];
  /** Forme affichée (évolution selon le tour). */
  form?: { dex: number; name: string; types: PokeType[] };
  /** Sprite (skin) du champion, ou ton sprite pour Zorua. */
  spriteUrl?: string;
  /** Nom affiché (Zorua prend le tien). */
  name?: string;
  skinName?: string;
}

interface Pile { draw: Card[]; discard: Card[] }

const EEVEE: { dex: number; name: string; type: PokeType }[] = [
  { dex: 134, name: 'Aquali', type: 'eau' }, { dex: 135, name: 'Voltali', type: 'electrik' }, { dex: 136, name: 'Pyroli', type: 'feu' },
  { dex: 196, name: 'Mentali', type: 'psy' }, { dex: 197, name: 'Noctali', type: 'tenebres' }, { dex: 470, name: 'Phyllali', type: 'plante' },
  { dex: 471, name: 'Givrali', type: 'glace' }, { dex: 700, name: 'Nymphali', type: 'fee' },
];

/** Prépare les champions au début du combat (PV, forme, piles de cartes). */
export function initChampions(c: Combat, setup: ChampionSetup): void {
  c.champion = setup;
  c.enemies.forEach((e, i) => {
    const hp = setup.character === 'duo' ? Math.round(setup.hp * 0.55) : setup.hp;
    e.maxHp = e.hp = hp;
    if (setup.form && setup.character !== 'duo') { e.dex = setup.form.dex; e.types = [...setup.form.types]; e.name = setup.form.name; }
    if (setup.name) e.name = setup.name;
    if (setup.spriteUrl && setup.character !== 'duo') e.spriteUrl = setup.spriteUrl;
    e.shiny = false;
    let n = 0;
    const cards = (setup.decks[i] ?? setup.decks[0] ?? []).map((k) => ({ uid: 900000 + i * 1000 + n++, defId: k.defId, upgraded: k.upgraded }));
    c.championPiles.set(e.uid, { draw: c.rng.shuffle(cards), discard: [] });
    if (setup.character === 'munja') c.addStatus(e, e.uid, 'mue', 2);
  });
}

function drawOne(c: Combat, p: Pile): Card | undefined {
  if (!p.draw.length) { p.draw = c.rng.shuffle(p.discard); p.discard = []; }
  return p.draw.pop();
}

/** Ajustements propres aux champions : effets que l'IA d'Arceus ignore. */
function adjust(c: Combat, m: EnemyMove, card: Card, who: CharacterId): EnemyMove {
  const d = c.mirrorDef(card.defId, card.upgraded);
  let block = m.block ?? 0, damage = m.damage ?? 0;
  let selfStatus = m.selfStatus;
  for (const eff of d.effects) {
    if (eff.kind === 'mur') block += 10;
    if (eff.kind === 'mur-manquant') block += 10;
    if (eff.kind === 'bebe-attaque') damage += 3 * eff.times;
    if (eff.kind === 'aura' && who === 'riolu') selfStatus = { status: 'attaque', stacks: 1 };
    if (eff.kind === 'statut' && eff.on === 'soi' && eff.status === 'elan' && who === 'caninos') selfStatus = { status: 'attaque', stacks: 1 };
    if (eff.kind === 'detonation') damage += 10;
    if (eff.kind === 'si-relais') for (const fx of eff.fx) if (fx.kind === 'degats') damage += fx.amount;
  }
  const out: EnemyMove = { ...m, block: block || undefined, selfStatus };
  if (damage > 0 && !m.damage) return { ...out, intent: 'attaque', damage, hits: 1 };
  if (damage > 0) out.damage = damage;
  if (out.intent === 'boost' && block && !selfStatus) out.intent = 'defense';
  return out;
}

export const GRIBOUILLE = 'gribouille-champion';

/** Gribouille du champion Quelorior : ta dernière carte jouée ce tour, rejouée contre toi. */
export function resolveGribouille(c: Combat, e: EnemyState): EnemyMove | null {
  const k = c.lastPlayedCard;
  if (!k || c.lastPlayedTurn !== c.turn) return null;
  const m = c.cardAsMove(k, e, false);
  if (!useful(m)) return null;
  const mult = c.champion?.dmg ?? 1;
  return { ...m, name: `Gribouille : ${m.name}`, copied: true, damage: m.damage ? Math.max(1, Math.round(m.damage * mult)) : m.damage };
}

const useful = (m: EnemyMove) => (m.damage ?? 0) > 0 || !!m.playerStatus || (m.block ?? 0) > 0 || (m.heal ?? 0) > 0 || !!m.selfStatus;

/** Tour d'un champion : pioche 5 cartes, en choisit jusqu'à 3 selon ses PA. */
export function championMove(c: Combat, e: EnemyState): EnemyMove {
  // Champion lancé hors du tournoi (tests, ?combat=champ-mew) : un deck par défaut
  if (!c.champion) {
    const who = (e.defId.startsWith('champ-duo') ? 'duo' : e.defId.replace('champ-', '')) as CharacterId;
    initChampions(c, { character: who, round: 2, pa: 2, hp: e.maxHp, decks: championDecks('defaut', 2, { character: who }) });
  }
  const s = c.champion!;
  const pile = c.championPiles.get(e.uid);
  e.step++;
  e.extraIntents = [];
  const who = s.character;
  // Évoli : évolue une fois sous la moitié de ses PV, dans la forme qui te gêne le plus
  if (who === 'evoli' && !e.flags.evolved && e.hp < e.maxHp / 2) {
    e.flags.evolved = 1;
    const best = [...EEVEE].sort((a, b) => typeMultiplier(b.type, c.player.types) - typeMultiplier(a.type, c.player.types))[0];
    const top = EEVEE.filter((x) => typeMultiplier(x.type, c.player.types) === typeMultiplier(best.type, c.player.types));
    const evo = c.rng.pick(top);
    e.name = evo.name; e.dex = evo.dex; e.types = [evo.type]; e.spriteUrl = undefined;
    c.addStatus(e, e.uid, 'attaque', 2);
    c.healEnemy(e, Math.round(e.maxHp * 0.1));
    c.events.push({ type: 'enemy-move', uid: e.uid, name: `Évoli évolue en ${evo.name} !` });
  }
  // Vipélierre : récupère des PV si tu es Ligoté ou sous Vampigraine
  if (who === 'vipelierre' && ((c.player.statuses.ligote ?? 0) > 0 || (c.player.statuses.vampigraine ?? 0) > 0) && e.hp < e.maxHp) c.healEnemy(e, 3 + s.round);
  if (!pile) return { id: 'garde', name: 'Garde', weight: 0, intent: 'defense', block: 8 + 2 * s.round };
  // PA : la Finale gagne 1 PA tous les 3 tours
  let pa = s.pa + (s.round === 5 ? Math.floor(e.step / 3) : 0) - (who === 'duo' ? 1 : 0);
  const hand: Card[] = [];
  for (let i = 0; i < 5; i++) { const k = drawOne(c, pile); if (k) hand.push(k); }
  const options = hand.map((k) => ({ k, m: adjust(c, c.cardAsMove(k, e, false), k, who), cost: c.mirrorDef(k.defId, k.upgraded).cost }))
    .filter((o) => useful(o.m));
  const order = c.rng.shuffle(options);
  // Une attaque d'abord si possible, puis le reste dans le désordre
  order.sort((a, b) => Number(!!b.m.damage) - Number(!!a.m.damage));
  const chosen: EnemyMove[] = [];
  for (const o of order) {
    if (chosen.length >= 3) break;
    if (o.cost > pa) continue;
    pa -= Math.max(0, o.cost);
    chosen.push(o.m);
  }
  pile.discard.push(...hand);
  // Bébé Kangourex : il frappe aussi
  if (who === 'kangourex') chosen.push({ id: 'bebe-champion', name: 'Bébé Kangourex', weight: 0, intent: 'attaque', pokeType: 'normal', damage: 2 + Math.ceil(s.round / 2), hits: 1 });
  // Mew : tous les 3 tours, une de tes cartes
  if (who === 'mew' && e.step % 3 === 0) {
    const all = [...c.hand, ...c.drawPile, ...c.discardPile];
    const ok = all.filter((k) => useful(c.cardAsMove(k, e, false)));
    if (ok.length) chosen.push({ ...c.cardAsMove(c.rng.pick(ok), e), copied: true });
  }
  // Quelorior : Gribouille copiera la dernière carte que tu joues pendant ton prochain tour (décidé au moment où il agit)
  if (who === 'quelorior') chosen.push({ id: GRIBOUILLE, name: 'Gribouille', weight: 0, intent: 'inconnu', copied: true });
  const mult = s.dmg ?? 1;
  if (mult !== 1) for (let i = 0; i < chosen.length; i++) if (chosen[i].damage) chosen[i] = { ...chosen[i], damage: Math.max(1, Math.round(chosen[i].damage! * mult)) };
  if (chosen.length && chosen.every((m) => m.id === GRIBOUILLE)) chosen.unshift({ id: 'garde', name: 'Garde', weight: 0, intent: 'defense', block: 6 + 2 * s.round });
  if (!chosen.length) return { id: 'garde', name: 'Garde', weight: 0, intent: 'defense', block: 8 + 2 * s.round };
  e.extraIntents = chosen.slice(1);
  return chosen[0];
}

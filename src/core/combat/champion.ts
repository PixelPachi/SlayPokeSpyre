// Tournoi des Champions : l'IA des champions. Chaque champion a un vrai deck de cartes de son Pokémon,
// pioche 5 cartes à chaque tour et en joue jusqu'à 3 selon ses PA ; ses cartes sont annoncées à l'avance.
import type { Card, CharacterId, EnemyMove } from '../model';
import type { PokeType } from '../types';
import type { Combat } from './engine';
import type { EnemyState } from './types';
import { typeMultiplier } from '../types';
import { championDecks } from '../tournoi';
import { glitchMove } from './enemy-ai';
import { ORN_IDS, ORNS, type OrnId } from '../../data/cremy';

/** Crèmy adverse : une sucrerie agit tout de suite (pas d'emplacements). */
function sweetFx(c: Combat, o: OrnId): { damage?: number; block?: number; heal?: number; player?: { status: 'vampigraine' | 'attaque'; stacks: number }; self?: number; pa?: number } {
  const k = c.champion?.creme;
  const r = Math.ceil((c.champion?.round ?? 0) / 2);
  const out: ReturnType<typeof sweetFx> = {};
  switch (o) {
    case 'fraise': out.heal = 5 + r; break;
    case 'baie': out.block = 8 + r; break;
    case 'coeur': out.player = { status: 'attaque', stacks: -1 }; break;
    case 'etoile': out.damage = 6 + r + (k === 'rubis' ? 3 : 0); break;
    case 'trefle': out.pa = 1; break;
    case 'fleur': out.player = { status: 'vampigraine', stacks: 4 }; break;
    case 'ruban': out.self = 1; break;
  }
  if (k === 'menthe') out.block = (out.block ?? 0) + 4;
  if (k === 'melange-caramel') out.self = (out.self ?? 0) + 1;
  return out;
}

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
  /** Duo : sprite de Posipi puis de Négapi (skin). */
  spriteUrls?: string[];
  /** Nom affiché (Zorua prend le tien). */
  name?: string;
  skinName?: string;
  /** Skin du champion (son talent d'adversaire). */
  skin?: string;
  /** Charmilly : sa crème (son passif). */
  creme?: import('../../data/cremy').CremeId;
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
    if (setup.spriteUrls?.[i]) e.spriteUrl = setup.spriteUrls[i];
    e.shiny = false;
    let n = 0;
    const cards = (setup.decks[i] ?? setup.decks[0] ?? []).map((k) => ({ uid: 900000 + i * 1000 + n++, defId: k.defId, upgraded: k.upgraded }));
    c.championPiles.set(e.uid, { draw: c.rng.shuffle(cards), discard: [] });
    if (setup.character === 'munja') c.addStatus(e, e.uid, 'mue', 2);
    if (setup.skin === 'primordial') { if (!e.types.includes('dragon')) e.types = [...e.types, 'dragon']; c.addStatus(e, e.uid, 'attaque', 2); }
    if (setup.skin === 'hisui') c.addStatus(e, e.uid, 'defense', 2);
  });
}

function drawOne(c: Combat, p: Pile): Card | undefined {
  if (!p.draw.length) { p.draw = c.rng.shuffle(p.discard); p.discard = []; }
  return p.draw.pop();
}

/** Ajustements propres aux champions : effets que l'IA d'Arceus ignore. */
function adjust(c: Combat, m: EnemyMove, card: Card, who: CharacterId, e?: EnemyState): EnemyMove {
  const d = c.mirrorDef(card.defId, card.upgraded);
  let block = m.block ?? 0, damage = m.damage ?? 0;
  let selfStatus = m.selfStatus;
  let meteo = m.meteo, pierce = m.pierce, drain = m.drain;
  let extraStatus: EnemyMove['playerStatus'];
  let heal = m.heal ?? 0, selfAtk = 0;
  sweetPa = 0;
  const names: string[] = [];
  for (const eff of d.effects) {
    // Murs : le champion pose un vrai mur (5 dégâts de moins par coup subi, 5 tours) ; un second mur sur la même carte devient de la Protection
    if (eff.kind === 'mur' || eff.kind === 'mur-manquant') {
      const has = (s: 'mur-protection' | 'mur-lumiere') => (e?.statuses[s] ?? 0) > 0;
      const wall = eff.kind === 'mur' ? eff.mur : !has('mur-protection') ? 'mur-protection' : !has('mur-lumiere') ? 'mur-lumiere' : null;
      if (wall && (!selfStatus || selfStatus.status === 'attaque')) selfStatus = { status: wall, stacks: 5 };
      else block += 10;
    }
    if (eff.kind === 'prolonge-murs') block += 4 * eff.amount;
    // Effets que l'IA d'Arceus ignore, joués pour de vrai par les champions
    if (eff.kind === 'meteo') meteo = eff.id;
    if (eff.kind === 'casse-protection') pierce = true;
    if (eff.kind === 'clone') block += eff.amount;
    if (eff.kind === 'invocation') block += Math.ceil(eff.amount / 2);
    if (eff.kind === 'epine-tour') block += eff.amount;
    if (eff.kind === 'degats-differes') damage += eff.amount;
    if (eff.kind === 'degats' && eff.drain) drain = true;
    if (eff.kind === 'statut-mult' && !m.playerStatus && !extraStatus) extraStatus = { status: eff.status, stacks: Math.max(1, (c.player.statuses[eff.status] ?? 0) * (eff.mult - 1)) };
    // Murs de M. Mime : selon les murs qu'il a posés
    if (eff.kind === 'selon-mur' || eff.kind === 'brise' || eff.kind === 'brise-tout') {
      const branches = [((e?.statuses['mur-protection'] ?? 0) > 0 ? eff.protection : null), ((e?.statuses['mur-lumiere'] ?? 0) > 0 ? eff.lumiere : null)].filter(Boolean) as typeof eff.protection[];
      const use = eff.kind === 'brise' ? branches.slice(0, 1) : branches;
      for (const fx of use) for (const x of fx) { if (x.kind === 'degats') damage += x.amount * (x.hits ?? 1); if (x.kind === 'protection') block += x.amount; }
    }
    if (eff.kind === 'degats-murs') damage += eff.per * ((e?.statuses['mur-protection'] ?? 0) + (e?.statuses['mur-lumiere'] ?? 0));
    if (eff.kind === 'bebe-attaque') damage += 3 * eff.times;
    if (eff.kind === 'aura' && who === 'riolu') selfStatus = { status: 'attaque', stacks: 1 };
    if (eff.kind === 'statut' && eff.on === 'soi' && eff.status === 'elan' && who === 'caninos') selfStatus = { status: 'attaque', stacks: 1 };
    if (eff.kind === 'detonation') damage += 10;
    if (eff.kind === 'champion') { if (d.category === 'attaque') damage += Math.max(4, Math.round(eff.n)); else block += 6; }
    if (eff.kind === 'si-relais') for (const fx of eff.fx) if (fx.kind === 'degats') damage += fx.amount;
    // Crèmy : ses sucreries font leur effet tout de suite ; « Déguster » refait l'effet de sa dernière sucrerie
    if (eff.kind === 'cremy' && e) {
      const apply = (o: OrnId) => {
        const fx = sweetFx(c, o);
        damage += fx.damage ?? 0; block += fx.block ?? 0; heal += fx.heal ?? 0; selfAtk += fx.self ?? 0; sweetPa += fx.pa ?? 0;
        if (fx.player && !extraStatus && !m.playerStatus) extraStatus = fx.player;
        names.push(ORNS[o].icon);
      };
      const last = (): OrnId => ORN_IDS[(e.flags.lastSweet ?? 4) - 1] ?? 'etoile';
      if (eff.id === 'poser') for (let i = 0; i < eff.n; i++) { const o = eff.o && eff.o !== 'hasard' ? eff.o as OrnId : c.rng.pick(ORN_IDS); apply(o); e.flags.lastSweet = ORN_IDS.indexOf(o) + 1; }
      if (eff.id === 'deguster') for (let i = 0; i < Math.max(1, eff.n); i++) apply(last());
      if (eff.id === 'deguster-repose' || eff.id === 'deguster-tout') { apply(last()); apply(last()); }
      if (eff.id === 'par-orn') damage += eff.n * 3;
      if (eff.id === 'par-attraction') damage += eff.n * 2;
      if (eff.id === 'par-deguste') damage += eff.n * 4;
    }
  }
  if (selfAtk && !selfStatus) selfStatus = { status: 'attaque', stacks: selfAtk };
  else if (selfAtk) block += 2 * selfAtk;
  // Crèmy : l'Attraction (sans effet sur toi) devient du charme : −1 Attaque par point
  if (who === 'cremy' && m.playerStatus?.status === 'attraction') m = { ...m, playerStatus: { status: 'attaque', stacks: -m.playerStatus.stacks } };
  const out: EnemyMove = { ...m, name: names.length ? `${m.name} ${names.join('')}` : m.name, pokeType: m.pokeType ?? (names.length ? 'fee' : undefined), heal: heal || undefined, block: block || undefined, selfStatus, meteo, pierce, drain, playerStatus: m.playerStatus ?? extraStatus };
  if (sweetPa) (out as EnemyMove & { sweetPa?: number }).sweetPa = sweetPa;
  if (damage > 0 && !m.damage) return { ...out, intent: 'attaque', damage, hits: 1 };
  if (damage > 0) out.damage = damage;
  if (out.intent === 'boost' && block && !selfStatus) out.intent = 'defense';
  if (out.intent === 'boost' && out.playerStatus && !damage) out.intent = 'handicap';
  if (!damage && (selfStatus?.status === 'mur-protection' || selfStatus?.status === 'mur-lumiere')) out.intent = 'defense';
  return out;
}

/** PA gagnés par les Trèfles de la carte qu'on vient d'ajuster. */
let sweetPa = 0;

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

const useful = (m: EnemyMove) => (m.damage ?? 0) > 0 || !!m.playerStatus || (m.block ?? 0) > 0 || (m.heal ?? 0) > 0 || !!m.selfStatus || !!m.meteo;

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
    const evo = s.skin === 'eclipse' ? (c.rng.next() < 0.5 ? { dex: 196, name: 'Mentali Solaire', type: 'psy' as PokeType } : { dex: 197, name: 'Noctali Lunaire', type: 'tenebres' as PokeType }) : c.rng.pick(top);
    e.name = evo.name; e.dex = evo.dex; e.types = [evo.type]; e.spriteUrl = s.skin === 'eclipse' ? `sprites/pokemon/skins/eclipse/${evo.dex}.png` : undefined;
    c.addStatus(e, e.uid, 'attaque', 2);
    c.healEnemy(e, Math.round(e.maxHp * 0.1));
    c.events.push({ type: 'enemy-move', uid: e.uid, name: `Évoli évolue en ${evo.name} !` });
  }
  // Vipélierre : récupère des PV si tu es Ligoté ou sous Vampigraine
  if (who === 'vipelierre' && ((c.player.statuses.ligote ?? 0) > 0 || (c.player.statuses.vampigraine ?? 0) > 0) && e.hp < e.maxHp) c.healEnemy(e, 3 + s.round);
  if (!pile) return { id: 'garde', name: 'Garde', weight: 0, intent: 'defense', block: 8 + 2 * s.round };
  // PA : la Finale gagne 1 PA tous les 3 tours
  let pa = s.pa + (s.round === 5 ? Math.floor(e.step / 3) : 0) - (who === 'duo' ? 1 : 0) + (s.skin === 'ningale' ? Math.floor(e.step / 2) : 0) + (s.creme === 'citron' ? 1 : 0);
  const hand: Card[] = [];
  for (let i = 0; i < 5; i++) { const k = drawOne(c, pile); if (k) hand.push(k); }
  const options = hand.map((k) => ({ k, m: adjust(c, c.cardAsMove(k, e, false), k, who, e), cost: c.mirrorDef(k.defId, k.upgraded).cost }))
    .filter((o) => useful(o.m));
  const order = c.rng.shuffle(options);
  // Une attaque d'abord si possible, puis le reste dans le désordre
  order.sort((a, b) => Number(!!b.m.damage) - Number(!!a.m.damage));
  const chosen: EnemyMove[] = [];
  for (const o of order) {
    if (chosen.length >= 3) break;
    if (o.cost > pa) continue;
    pa -= Math.max(0, o.cost);
    pa += (o.m as EnemyMove & { sweetPa?: number }).sweetPa ?? 0; // Trèfle : +1 PA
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
  // Zeraora : Survoltage — chaque carte lui donne 1 Courant ; à 5, son attaque suivante frappe une fois de plus
  if (who === 'zeraora') {
    let cur = e.statuses.courant ?? 0;
    for (let i = 0; i < chosen.length; i++) {
      cur++;
      const m = chosen[i];
      if (cur >= 5 && (m.damage ?? 0) > 0) { chosen[i] = { ...m, name: `${m.name} ⚡`, hits: (m.hits ?? 1) + 1 }; cur -= 5; }
    }
    c.addStatus(e, e.uid, 'courant', cur - (e.statuses.courant ?? 0));
  }
  // Brindibou : Visée — un tour sur trois, il vise au lieu d'attaquer ; sa prochaine attaque gagne toute sa Visée en dégâts
  if (who === 'brindibou') {
    if (e.step % 3 === 2) {
      for (let i = chosen.length - 1; i >= 0; i--) if ((chosen[i].damage ?? 0) > 0) chosen.splice(i, 1);
      chosen.push({ id: 'mise-en-joue', name: 'Mise en joue 🎯', weight: 0, intent: 'boost', selfStatus: { status: 'visee', stacks: 4 + 2 * s.round } });
    } else {
      const aim = e.statuses.visee ?? 0;
      const i = chosen.findIndex((m) => (m.damage ?? 0) > 0);
      if (aim > 0 && i >= 0) { chosen[i] = { ...chosen[i], name: `${chosen[i].name} 🎯`, damage: chosen[i].damage! + aim }; e.statuses.visee = 0; }
    }
  }
  // Crèmy : Sucreries — il pose une sucrerie (Baie : Protection) puis la déguste au tour suivant (Fraise : soin, Étoile : dégâts)
  // Crèmy : Voile Sucré — son Étoile en Sucre frappe à chaque tour ; Charmilly ajoute le passif de sa crème
  if (who === 'cremy') {
    const k = s.creme;
    const star = 2 + Math.floor(s.round / 2) + (k === 'rubis' ? 3 : 0);
    chosen.push({ id: 'voile-sucre', name: 'Voile Sucré ⭐', weight: 0, intent: 'attaque', pokeType: 'fee', damage: star, hits: k === 'salee' ? 2 : 1 });
    const extra = (o: OrnId, id: string): EnemyMove => {
      const fx = sweetFx(c, o);
      const name = `${ORNS[o].name.replace(' en Sucre', '')} ${ORNS[o].icon}`;
      return { id, name, weight: 0, intent: fx.damage ? 'attaque' : fx.player ? 'handicap' : fx.self ? 'boost' : 'defense', pokeType: 'fee', damage: fx.damage, block: fx.block, heal: fx.heal, playerStatus: fx.player, selfStatus: fx.self ? { status: 'attaque', stacks: fx.self } : undefined };
    };
    if (k === 'vanille') chosen.push(extra('fraise', 'creme-vanille'));
    if (k === 'matcha') chosen.push(extra('fleur', 'creme-matcha'));
    if (k === 'melange-rubis') chosen.push(extra('coeur', 'creme-rubis'));
    if (k === 'tricolore') chosen.push(extra(c.rng.pick(ORN_IDS.filter((o) => o !== 'trefle')), 'creme-tricolore'));
  }
  skinTalent(c, e, s, chosen);
  const mult = s.dmg ?? 1;
  if (mult !== 1) for (let i = 0; i < chosen.length; i++) if (chosen[i].damage) chosen[i] = { ...chosen[i], damage: Math.max(1, Math.round(chosen[i].damage! * mult)) };
  if (chosen.length && chosen.every((m) => m.id === GRIBOUILLE)) chosen.unshift({ id: 'garde', name: 'Garde', weight: 0, intent: 'defense', block: 6 + 2 * s.round });
  if (!chosen.length) return { id: 'garde', name: 'Garde', weight: 0, intent: 'defense', block: 8 + 2 * s.round };
  e.extraIntents = chosen.slice(1);
  return chosen[0];
}

const TYPES: PokeType[] = ['normal', 'feu', 'eau', 'plante', 'electrik', 'glace', 'combat', 'poison', 'sol', 'vol', 'psy', 'insecte', 'roche', 'spectre', 'dragon', 'tenebres', 'acier', 'fee'];

/** Talents des champions selon leur skin (inspirés du vrai talent du skin). */
function skinTalent(c: Combat, e: EnemyState, s: ChampionSetup, chosen: EnemyMove[]): void {
  const k = s.skin;
  if (!k) return;
  const each = (f: (m: EnemyMove) => EnemyMove) => { for (let i = 0; i < chosen.length; i++) if (chosen[i].id !== GRIBOUILLE) chosen[i] = f(chosen[i]); };
  const atk = (m: EnemyMove) => (m.damage ?? 0) > 0;
  switch (k) {
    case 'shiny':
      if (e.step % 3 === 0 && chosen[0]) { const m = chosen[0]; chosen[0] = { ...m, name: `${m.name} ✦`, damage: m.damage ? m.damage * 2 : m.damage, block: m.block ? m.block * 2 : m.block }; }
      break;
    case 'magma': each((m) => (atk(m) && !m.playerStatus ? { ...m, playerStatus: { status: 'brulure', stacks: 1 } } : m)); break;
    case 'feerique': each((m) => (atk(m) && m.pokeType === 'normal' ? { ...m, pokeType: 'fee' } : m)); break;
    case 'oceanique': each((m) => (atk(m) && m.pokeType === 'normal' ? { ...m, pokeType: 'eau' } : m)); break;
    case 'hisui': each((m) => (atk(m) ? { ...m, pokeType: 'roche' } : m)); break;
    case 'bhisui': each((m) => (atk(m) ? { ...m, pokeType: 'combat', damage: (m.damage ?? 0) + 2 } : m)); break;
    case 'alchimiste': each((m) => (m.playerStatus?.status === 'vampigraine' ? { ...m, playerStatus: { status: 'poison', stacks: m.playerStatus.stacks * 2 } } : m)); break;
    case 'tisserand': each((m) => ({ ...m, damage: m.damage ? m.damage + 2 : m.damage, block: m.block ? m.block + 2 : m.block })); break;
    case 'dragon': each((m) => (m.id === 'bebe-champion' ? { ...m, name: 'Draby : Lance-Flammes', pokeType: 'feu', damage: (m.damage ?? 0) + 2 } : m)); break;
    case 'lanterne': if (chosen.length) chosen.push({ id: 'feu-des-ames', name: 'Feu des Âmes', weight: 0, intent: 'attaque', pokeType: 'spectre', damage: 2, hits: chosen.length }); break;
    case 'onirique': if (e.step % 3 === 0) each((m) => (atk(m) ? { ...m, playerStatus: { status: 'confusion', stacks: 1 } } : m)); break;
    case 'glitch': each((m) => glitchMove(c, m)); break;
    case 'galar': each((m) => ((m.block ?? 0) > 0 && !m.playerStatus ? { ...m, playerStatus: { status: 'gel', stacks: 1 } } : m)); break;
    case 'nectar':
      if (e.defId.includes('posipi')) chosen.push({ id: 'nectar', name: 'Nectar', weight: 0, intent: 'boost', heal: 3, ally: true });
      else chosen.push({ id: 'venin', name: 'Venin', weight: 0, intent: 'handicap', playerStatus: { status: 'poison', stacks: 2 } });
      break;
    case 'noel': {
      const r = c.rng.int(0, 2);
      chosen.push(r === 0 ? { id: 'cadeau', name: 'Cadeau : soin', weight: 0, intent: 'boost', heal: 6 } : r === 1 ? { id: 'cadeau', name: 'Cadeau : Protection', weight: 0, intent: 'defense', block: 8 } : { id: 'cadeau', name: 'Cadeau piégé', weight: 0, intent: 'attaque', pokeType: 'glace', damage: 6 });
      break;
    }
    case 'zhisui': if (e.hp < e.maxHp / 2) c.addStatus(e, e.uid, 'attaque', 1); break;
    case 'flambeur': {
      const have = Math.max(0, c.moneyStart + c.moneyGained);
      const n = Math.min(5, have);
      if (n > 0) { c.moneyGained -= n; chosen.push({ id: 'flambeur', name: `Mise : ${n} ₽ volés`, weight: 0, intent: 'defense', block: n }); }
      break;
    }
    case 'tag': { const t = c.rng.pick(TYPES); each((m) => (atk(m) ? { ...m, pokeType: t } : m)); break; }
  }
}

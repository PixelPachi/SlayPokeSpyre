// Simulateur d'équilibrage : joue des runs complètes avec une IA simple et sort un rapport.
// Usage : npx tsx scripts/sim.ts [runsParPokémon=40] [pokémon,...]
// Joueur automatique : il essaie chaque carte (et chaque cible) sur une copie du combat, garde la meilleure, et mélange
// avec une estimation par effets (SIM_MIX, 1.5 par défaut). SIM_OLD=1 : l'ancien joueur (estimation seule).
import { Combat } from '../src/core/combat';
import { LAST_ACT, Run } from '../src/core/run';
import type { CharacterId } from '../src/core/model';
import { CHARACTERS } from '../src/data/characters';
import { ENEMY_DEFS } from '../src/data/enemies';
import { cardDef } from '../src/data/cards';
import { SKINS, skinDef } from '../src/data/skins';
import { writeFileSync } from 'fs';
import { BERRY_DEFS } from '../src/data/berries';
import { championSetup } from '../src/core/tournoi';
import { championEnemies, TOURNOI_ROUNDS } from '../src/data/champions';
import type { CardDef } from '../src/core/model';

const N = Number(process.argv[2] ?? 40);
const ONLY = (process.argv[3] ?? '').split(',').filter(Boolean) as CharacterId[];
const CHARS = (ONLY.length ? ONLY : Object.keys(CHARACTERS)) as CharacterId[];

export type FightOut = { victory: boolean; turns: number; stalled: boolean; dmgTaken: number };
const bugs: { seed: string; ch: string; where: string; err: string }[] = [];
const stalledFights = new Map<string, number>();
const fights = new Map<string, { n: number; lost: number; dmg: number; turns: number; kind: string }>();
const logFight = (ids: string[], kind: string, r: FightOut, maxHp: number) => {
  const k = ids.map((id) => ENEMY_DEFS[id]?.name ?? id).join(' + ');
  const v = fights.get(k) ?? { n: 0, lost: 0, dmg: 0, turns: 0, kind };
  v.n++; if (!r.victory) v.lost++; v.dmg += r.dmgTaken / maxHp; v.turns += r.turns; fights.set(k, v);
};
// Dégâts annoncés (intention affichée) contre dégâts vraiment subis, par capacité ennemie
export const dmgCheck = new Map<string, { n: number; bad: number; ex: string[]; maxHit: number; sum: number }>();
// Statistiques par ennemi : combats, PV ôtés au joueur, plus gros coup
export const foeStats = new Map<string, { fights: number; dmg: number; maxHit: number; maxMove: string; kills: number }>();
// Dégâts affichés sur les cartes du joueur contre dégâts vraiment infligés
export const cardCheck = new Map<string, { n: number; bad: number; ex: string[] }>();
const bug = (seed: string, ch: string, where: string, err: unknown) => {
  const msg = err instanceof Error ? `${err.message} @ ${(err.stack ?? '').split('\n')[1]?.trim()}` : String(err);
  if (bugs.length < 400) bugs.push({ seed, ch, where, err: msg });
};

// ——— Joueur automatique : il essaie chaque carte sur une copie du combat et garde celle qui améliore le plus la situation ———
function deepClone<T>(o: T, seen = new Map<unknown, unknown>()): T {
  if (o === null || typeof o !== 'object') return o;
  if (seen.has(o)) return seen.get(o) as T;
  if (o instanceof Map) { const m = new Map(); seen.set(o, m); for (const [k, v] of o) m.set(k, deepClone(v, seen)); return m as T; }
  if (o instanceof Set) { const s = new Set(); seen.set(o, s); for (const v of o) s.add(deepClone(v, seen)); return s as T; }
  if (Array.isArray(o)) { const a: unknown[] = []; seen.set(o, a); for (const v of o) a.push(deepClone(v, seen)); return a as T; }
  const c = Object.create(Object.getPrototypeOf(o)); seen.set(o, c);
  for (const k of Object.keys(o)) c[k] = deepClone((o as Record<string, unknown>)[k], seen);
  return c;
}
// Valeur d'un cumul de statut sur un ennemi (dégâts à venir, attaques affaiblies…) et sur soi
const FOE_ST: Record<string, number> = { poison: 1.1, brulure: 1.6, magma: 2, vampigraine: 1.3, ligote: 5, paralysie: 2.5, peur: 2.5, confusion: 1.2, sommeil: 9, gel: 2.5, etourdi: 9, attraction: 2.5, tourmente: 2.5, ratage: 6, leurre: 5, marque: 1.2, cloue: 2, 'charge-plus': 1.5, 'charge-moins': 1.5, 'anti-soin': 1.5, simple: 1, rancoeur: 2, maudit: 1 };
const SELF_ST: Record<string, number> = { aura: 0.55, attaque: 3, defense: 2, tenace: 4, abri: 6, 'abri-total': 12, intangible: 12, clone: 0.9, epine: 0.8, elan: 0.6, rage: 0.6, courant: 0.35, visee: 0.5, arome: 2, mue: 5, vitesse: 0.8, affutage: 0.8, concentration: 2, 'mur-protection': 2.5, 'mur-lumiere': 2.5, etincelle: 0.3,
  poison: -1.2, brulure: -1.6, paralysie: -2.5, peur: -2.5, confusion: -1.2, sommeil: -10, gel: -3, maudit: -1.5, somnolence: -0.5, 'anti-soin': -1.5 };
function stateValue(c: Combat): number {
  if (c.phase === 'victoire') return 1e6;
  const p = c.player;
  if (p.hp <= 0 || c.phase === 'defaite') return -1e6;
  let v = 0, incoming = 0;
  const alive = c.aliveEnemies();
  for (const e of alive) {
    v -= e.hp + e.block * 0.6 + 6;
    incoming += (c.previewIntentDamage(e) ?? 0) * (e.intent.hits ?? 1);
    for (const [k, n] of Object.entries(e.statuses ?? {})) {
      const w = k === 'attaque' ? -2.5 : k === 'defense' ? -1.2 : FOE_ST[k] ?? 0;
      v += Math.min(n as number, k === 'ligote' ? 4 : 30) * w * (n as number > 0 || k === 'attaque' || k === 'defense' ? 1 : 0);
    }
  }
  const shield = (p.statuses['abri-total'] ?? 0) > 0 || (p.statuses.intangible ?? 0) > 0;
  const taken = shield ? 0 : Math.max(0, incoming - p.block - (p.statuses.clone ?? 0));
  const low = p.hp / Math.max(1, p.maxHp) < 0.4;
  v -= taken * (low ? 2 : 1.3);
  if (p.maxHp <= 1 && !shield) {
    // Munja (1 PV) : chaque coup que ni la Protection ni une Mue n'arrête le met K.O.
    let blk = p.block, mue = p.statuses.mue ?? 0, unc = 0;
    for (const e of alive) { const d = c.previewIntentDamage(e) ?? 0; if (d > 0) for (let h = 0; h < (e.intent.hits ?? 1); h++) { if (blk >= d) blk -= d; else { blk = 0; if (mue > 0) mue--; else unc++; } } }
    if (unc > 0) v -= 400 * unc;
  } else if (taken >= p.hp && !(p.statuses.mue ?? 0) && !(p.statuses.tenace ?? 0)) v -= 400;
  v += p.hp * 1.4;
  for (const [k, n] of Object.entries(p.statuses ?? {})) v += (n as number) * (SELF_ST[k] ?? 0.3);
  v += c.hand.length * 1.1 + p.energy * 2.2;
  v += c.copiedCards.length * 12 + c.enchantedCards.length * 5 + (c.moneyGained ?? 0) * 0.15; // Quelorior : capacités copiées pour la run
  if (p.familiar) v += Math.max(0, p.familiar.hp) * 0.6 + ((p.familiar as { power?: number }).power ?? 0) * 2;
  return v;
}
/** Joue la carte sur une copie du combat (choix en attente résolus au plus simple) et renvoie la valeur obtenue. */
function tryPlay(c: Combat, uid: number, target: number | undefined): number | null {
  try {
    const k = deepClone(c);
    k.events = [];
    if (!k.play(uid, target)) return null;
    for (let i = 0; i < 6 && k.phase === 'joueur'; i++) {
      if (k.pendingCapsule) k.playCapsule();
      else if (k.pendingTag) k.chooseTag(k.pendingTag.options[0]);
      else if (k.pendingChoice) k.chooseCard(k.pendingChoice.ids[0]);
      else if (k.pendingType) k.chooseType('feu');
      else if (k.pendingPick) { k.pickCard(k.pickOptions()[0]?.uid ?? 0); if (k.pendingPick?.optional) k.finishPick(); }
      else if (k.pendingTop) k.chooseTop(k.drawPile[k.drawPile.length - 1]?.uid ?? 0);
      else break;
    }
    return stateValue(k);
  } catch { return null; }
}

function sane(c: Combat): string | null {
  for (const f of [c.player, ...c.enemies]) {
    if (!Number.isFinite(f.hp)) return `PV non numériques (${f.name})`;
    if (!Number.isFinite(f.block) || f.block < 0) return `Protection invalide (${f.name} ${f.block})`;
    if (f.hp > f.maxHp + 0.001) return `PV > PV max (${f.name} ${f.hp}/${f.maxHp})`;
    for (const [k, v] of Object.entries(f.statuses ?? {})) if (!Number.isFinite(v as number)) return `statut ${k}=${v} (${f.name})`;
  }
  if (!Number.isFinite(c.player.energy) || c.player.energy < 0) return `PA invalides (${c.player.energy})`;
  if (c.hand.length > 12) return `main trop grande (${c.hand.length})`;
  return null;
}

/** IA : joue d'abord ce qui coûte le plus et cible l'ennemi le plus fragile ; mange une baie de soin si besoin. */
export function playFight(run: Run, enemies: string[], seed: string, boss: boolean, elite = false, enemyPower?: number, champion?: import('../src/core/combat/champion').ChampionSetup, extra: Record<string, unknown> = {}): FightOut & { stolenUid?: number; fled?: boolean } {
  run.syncDuo();
  const c = new Combat({
    duoHp: run.duoHp ?? undefined, relicOwner: run.relicOwner, duoFused: run.duoFused,
    character: run.character, deck: run.deck, enemies, seed, hp: run.hp, maxHp: run.maxHp, relics: run.relics,
    form: run.form, act: run.act, money: run.money, familiarBonus: (run.act - 1) * 3, boss, elite, enemyPower, skin: run.skin, champion,
    capsule: run.capsule, disguise: run.disguise?.enemyId, disguiseCards: run.disguise?.cards, dragonEgg: run.dragonEgg,
    cremyCreme: run.cremyCreme, cremyFav: run.cremyFav,
    eeveeEvo: run.eeveeEvo, eeveeTalent: run.eeveeTalent, eeveeStayed: run.eeveeStayed,
    zoneRule: run.zone.rule === 'meteo-sauvage' ? 'meteo-sauvage' : run.zone.rule === 'glitch' ? 'glitch' : run.zone.rule === 'ultra' ? run.ultraRule : undefined,
    ...extra,
  });
  c.drainEvents();
  (globalThis as { __lastCombat?: Combat }).__lastCombat = c;
  const hp0 = run.hp;
  let turns = 0;
  for (; turns < 60 && c.phase === 'joueur'; turns++) {
    let stuck = 0;
    let lastSig = '';
    // Baie de soin quand les PV sont bas
    if (c.canDynamax && !c.dynaUsed) { c.dynamax(); c.drainEvents(); } // Dynamax dès que possible (Éthernatos, Champignon Dynamax)
    if (!c.duo && c.player.hp < c.player.maxHp * 0.4) {
      const i = run.berries.findIndex((id) => BERRY_DEFS[id]?.fx.heal);
      if (i >= 0) { const b = BERRY_DEFS[run.berries[i]]; if (c.useBerry(b.name, b.fx, c.aliveEnemies()[0]?.uid)) run.berries.splice(i, 1); c.drainEvents(); }
    }
    for (let k = 0; k < 25 && c.phase === 'joueur'; k++) {
      // Un choix en attente qui ne se résout jamais = partie figée
      const pend = c.pendingChoice || c.pendingType || c.pendingPick || c.pendingTop || c.pendingTag || c.pendingCapsule;
      const sig = pend ? `${c.hand.length}/${c.discardPile.length}/${c.drawPile.length}/${c.pendingPick?.count ?? ''}` : '';
      if (pend && sig !== lastSig) stuck = 0;
      lastSig = sig;
      if (pend && ++stuck > 8) { bug(seed, run.character, `choix bloqué contre ${enemies.join('+')}`, `${c.pendingPick ? `pendingPick ${c.pendingPick.title ?? ''} main=${c.hand.map((x) => c.def(x).name).join(",")} opts=${c.pickOptions().length}` : c.pendingTag ? 'pendingTag' : c.pendingChoice ? 'pendingChoice' : c.pendingType ? 'pendingType' : c.pendingTop ? 'pendingTop' : 'pendingCapsule'}`); c.pendingPick = null; c.pendingTag = null; c.pendingChoice = null; c.pendingType = null; c.pendingTop = false; c.pendingCapsule = null; }
      if (c.pendingCapsule) { c.playCapsule(); c.drainEvents(); continue; }
      if (c.pendingTag) { c.chooseTag(c.pendingTag.options[Math.floor(run.rng.next() * c.pendingTag.options.length)]); c.drainEvents(); continue; }
      if (c.pendingChoice) { c.chooseCard(c.pendingChoice.ids[0]); c.drainEvents(); continue; }
      if (c.pendingType) { c.chooseType('feu'); c.drainEvents(); continue; }
      if (c.pendingPick) { c.pickCard(c.pickOptions()[0]?.uid ?? 0); if (c.pendingPick?.optional) c.finishPick(); c.drainEvents(); continue; }
      if (c.pendingTop) { c.chooseTop(c.drawPile[c.drawPile.length - 1]?.uid ?? 0); c.drainEvents(); continue; }
      // Quelorior : comme un joueur, il garde Gribouille pour un tour où l'ennemi attaque (sinon il copie une parade)
      const foeAttacks = c.aliveEnemies().some((e) => e.intent.damage !== undefined);
      const playable = c.hand.filter((x) => c.canPlay(x) && (foeAttacks || c.turn > 6 || !c.def(x).effects.some((e) => e.kind === 'gribouille')));
      if (!playable.length) break;
      // Dégâts annoncés par les ennemis : se protéger d'abord s'ils dépassent la Protection
      const incoming = c.aliveEnemies().reduce((t, e) => t + (c.previewIntentDamage(e) ?? 0) * (e.intent.hits ?? 1), 0);
      // Munja (1 PV) : chaque coup non bloqué le met K.O., la Mue en absorbe un par cumul
      const hitsIn = c.aliveEnemies().reduce((t, e) => t + ((c.previewIntentDamage(e) ?? 0) > 0 ? (e.intent.hits ?? 1) : 0), 0);
      const shielded = (c.player.statuses['abri-total'] ?? 0) > 0 || (c.player.statuses.intangible ?? 0) > 0;
      const needDef = !shielded && incoming > c.player.block && !(c.player.maxHp <= 1 && (c.player.statuses.mue ?? 0) >= hitsIn);
      // Valeur estimée d'une carte : dégâts utiles (K.O. en priorité), Protection utile contre les coups annoncés, pioche, PA, talents
      const missing = Math.max(0, incoming - c.player.block);
      const evalCard = (x: typeof playable[number]): { v: number; t?: number } => {
        const d = c.def(x);
        const cost = c.costOf(x);
        let best = { v: -1, t: undefined as number | undefined };
        const targets = c.needsTarget(x) ? c.aliveEnemies() : [undefined];
        for (const t of targets) {
          let v = 0;
          const foes = d.target === 'tous' ? c.aliveEnemies() : t ? [t] : [];
          for (const f of foes) {
            const pv = c.previewOn(x, f.uid);
            if (!pv) continue;
            const eff = Math.min(pv.total, f.hp + f.block);
            v += Math.max(0, eff - Math.min(f.block, pv.total) * 0.7);
            if (pv.total >= f.hp + f.block) v += 10 + (c.previewIntentDamage(f) ?? 0) * (f.intent.hits ?? 1) * (needDef ? 1.2 : 0.6);
          }
          for (const e of d.effects) {
            if (e.kind === 'protection') v += Math.min(e.amount, missing) * 1.1 + Math.max(0, e.amount - missing) * 0.15;
            else if (e.kind === 'protection-par-soi') { const b = (c.player.statuses[e.status] ?? 0) * e.mult; v += Math.min(b, missing) * 1.1 + Math.max(0, b - missing) * 0.15; }
            else if (e.kind === 'mur' || e.kind === 'clone') v += needDef ? 8 : 3;
            else if (e.kind === 'pioche') v += 2.2 * e.amount;
            else if (e.kind === 'pa') v += 3.5 * e.amount;
            else if (e.kind === 'soin') v += Math.min(e.amount, c.player.maxHp - c.player.hp) * 0.8;
            else if (e.kind === 'statut') v += Math.abs(e.stacks) * (e.on === 'soi' ? 1.6 : e.on === 'tous' ? 1.4 * c.aliveEnemies().length : 1.4);
            else if (e.kind === 'pouvoir') v += c.turn <= 3 ? 14 : 5;
            else if (e.kind === 'baume') { const f = t ?? c.aliveEnemies()[0]; v += f && c.gimmickOf(f) === 'frenetique' && !f.flags.calme ? 30 : -5; } // Hachécateur : l'apaiser avant de frapper
            else if (e.kind === 'appat') { const f = t ?? c.aliveEnemies()[0]; v += f && f.intent.intent === 'attaque' ? (c.previewIntentDamage(f) ?? 0) * (f.intent.hits ?? 1) * 0.9 : -2; }
            else if (e.kind !== 'degats') v += 1.5;
          }
          if (d.category === 'talent') v += c.turn <= 3 ? 8 : 2;
          if (shieldedNeed && d.effects.some((e) => e.kind === 'statut' && e.on === 'soi' && ['mue', 'abri', 'abri-total', 'intangible'].includes(e.status))) v += 20;
          const score = v / (cost + 0.6);
          if (score > best.v) best = { v: score, t: t?.uid };
        }
        return best;
      };
      const shieldedNeed = needDef && c.player.maxHp <= 1;
      // Essai de chaque carte (et de chaque cible) sur une copie du combat : on garde le meilleur gain
      const base = stateValue(c);
      const LOOK = process.env.SIM_OLD ? null : playable.map((x) => {
        const d = c.def(x);
        let best = { v: -Infinity, t: undefined as number | undefined };
        for (const t of c.needsTarget(x) ? c.aliveEnemies() : [undefined]) {
          const val = tryPlay(c, x.uid, t?.uid);
          if (val === null) continue;
          let gain = val - base;
          if (d.category === 'talent') gain += c.turn <= 2 ? 10 : c.turn <= 4 ? 5 : 1; // talents : effet sur tout le combat
          if (d.effects.some((e) => e.kind === 'pouvoir')) gain += c.turn <= 3 ? 8 : 2;
          if (gain > best.v) best = { v: gain, t: t?.uid };
        }
        // Mélange avec l'ancienne estimation (mécaniques que la copie ne voit pas : sucreries, Bébé, déguisements…)
        if (best.v > -Infinity) best.v += Number(process.env.SIM_MIX ?? 1.5) * evalCard(x).v;
        return { x, ...best };
      }).filter((r) => r.v > -Infinity);
      const ranked = LOOK ? LOOK.sort((a, b) => b.v - a.v) : playable.map((x) => ({ x, ...evalCard(x) })).sort((a, b) => b.v - a.v);
      if (LOOK && (!ranked.length || ranked[0].v < 0.25)) break; // rien qui aide : fin du tour
      const score = (x: typeof playable[number]) => ranked.find((r) => r.x === x)?.v ?? 0;
      let card = ranked[0].x;
      const alive = c.aliveEnemies().sort((a, b) => a.hp - b.hp);
      let forced: number | undefined = ranked[0].t;
      // Munja (1 PV) : couvrir chaque coup annoncé (Protection puis Mue), sinon tuer un attaquant
      if (c.player.maxHp <= 1 && !shielded) {
        const hitsOf = (e: typeof alive[number]) => { const d = c.previewIntentDamage(e) ?? 0; return d > 0 ? Array(e.intent.hits ?? 1).fill(d) : []; };
        let blk = c.player.block, mue = c.player.statuses.mue ?? 0, unc = 0;
        for (const e of c.aliveEnemies()) for (const h of hitsOf(e)) { if (blk >= h) blk -= h; else { blk = 0; if (mue > 0) mue--; else unc++; } }
        if (unc > 0) {
          const atk = playable.filter((x) => c.def(x).effects.some((e) => e.kind === 'degats' && !e.nonLetal));
          const killable = c.aliveEnemies().filter((e) => hitsOf(e).length && atk.some((x) => { const e0 = c.def(x).effects.find((f) => f.kind === 'degats') as { amount: number; hits?: number }; return e0.amount * (e0.hits ?? 1) >= e.hp + e.block; }));
          const def = playable.filter((x) => score(x) >= 20 || c.def(x).effects.some((e) => e.kind === 'protection' || (e.kind === 'statut' && e.on === 'soi' && ['mue', 'abri', 'abri-total', 'intangible'].includes(e.status))));
          if (def.length) { card = def.sort((a, b) => c.def(a).cost - c.def(b).cost)[0]; forced = c.aliveEnemies().sort((a, b) => (c.previewIntentDamage(b) ?? 0) - (c.previewIntentDamage(a) ?? 0))[0]?.uid; }
          else if (killable.length) { card = atk[0]; forced = killable[0].uid; }
        }
      }
      const before = c.hand.length + c.player.energy;
      if (process.env.SIMDBG) console.log(`  T${c.turn} hp=${c.player.hp} blk=${c.player.block} mue=${c.player.statuses.mue ?? 0} PA=${c.player.energy} joue ${c.def(card).id} | ennemis ${c.aliveEnemies().map((e) => `${e.defId}(${e.hp}) ${c.previewIntentDamage(e)}x${e.intent.hits ?? 1}`).join(', ')}`);
      const tgt = c.needsTarget(card) ? forced ?? alive[0]?.uid : undefined;
      // Vérification : dégâts affichés sur la carte = dégâts infligés (carte à un seul effet de dégâts, cible qui survit)
      const dd = c.def(card);
      const simple = tgt !== undefined && dd.effects.length === 1 && dd.effects[0].kind === 'degats' && !dd.effects[0].hitsMax && !dd.effects[0].nonLetal && !c.player.familiar; // Faux-Chage : laisse 1 PV, pas un écart
      const tFoe = tgt !== undefined ? c.enemy(tgt) : undefined;
      const shown = simple && tFoe ? c.previewOn(card, tgt!) : null;
      const pool0 = tFoe ? tFoe.hp + tFoe.block : 0;
      const ok = c.play(card.uid, tgt);
      if (shown && tFoe && ok && tFoe.hp > 0 && c.phase === 'joueur') {
        const got = pool0 - (tFoe.hp + tFoe.block);
        const k = dd.id.replace(/^(glitch|chroma|ench:[^:]+):/, '');
        const v = cardCheck.get(k) ?? { n: 0, bad: 0, ex: [] };
        v.n++;
        if (got !== shown.total) { v.bad++; if (v.ex.length < 3) v.ex.push(`affiché ${shown.total}, infligé ${got} (${tFoe.defId})`); if (process.env.SIMCARD) console.log(`ÉCART ${k} affiché ${shown.total} infligé ${got} | ${run.character}/${run.skin ?? '-'} up=${card.upgraded} | objets ${run.relics.join(',')} | météo ${(c as unknown as { weather?: string }).weather ?? '-'} | joueur ${JSON.stringify(c.player.statuses)} | cible ${tFoe.defId} ${JSON.stringify(tFoe.statuses)} | pw ${JSON.stringify((c as unknown as { powers?: unknown }).powers ?? {})}`); }
        cardCheck.set(k, v);
      }
      c.drainEvents();
      const s = sane(c);
      if (s) { bug(seed, run.character, `carte ${c.def(card).id}`, s); break; }
      if (!ok || c.hand.length + c.player.energy === before && c.hand.includes(card)) break;
    }
    if (c.phase !== 'joueur') break;
    c.endPlayerTurn();
    for (const e of c.aliveEnemies()) {
      if ((c.phase as string) !== 'ennemi') break;
      const m = e.intent;
      const shownHit = c.previewIntentDamage(e);
      const fam = c.player.familiar && c.player.familiar.hp > 0;
      const st = c.player.statuses;
      const clean = shownHit !== null && !fam && !c.duo && !e.extraIntents?.length && !(st.abri || st['abri-total'] || st.intangible || st.mue || st.clone) && (e.statuses.sommeil ?? 0) <= 0 && !(e.statuses.attraction ?? 0) && !(e.statuses.confusion ?? 0) && !e.statuses.ratage && !e.statuses.leurre && !e.flags.vanished;
      const pool0 = c.player.hp + c.player.block;
      const ev0 = c.events.length;
      const gel0 = e.statuses.gel ?? 0;
      const pst = JSON.stringify(c.player.statuses), est = JSON.stringify(e.statuses);
      c.enemyAct(e.uid);
      // Dégâts vraiment reçus : les événements de dégâts sur le joueur (Protection comprise)
      const got = c.events.slice(ev0).reduce((t, x) => t + (x.type === 'damage' && x.target === 'player' ? (x.amount ?? 0) + ((x as { blocked?: number }).blocked ?? 0) : 0), 0);
      const newField = c.events.slice(ev0).some((x) => (x as { type: string }).type === 'meteo');
      const fs = foeStats.get(e.defId) ?? { fights: 0, dmg: 0, maxHit: 0, maxMove: '', kills: 0 };
      fs.dmg += got;
      if (got > fs.maxHit) { fs.maxHit = got; fs.maxMove = m.name; }
      foeStats.set(e.defId, fs);
      const died = e.hp <= 0 || c.player.hp <= 0 || c.events.slice(ev0).some((x) => x.type === 'ko');
      if (clean && !died && !newField && !m.hitsMax && !m.randomType && (gel0 < 3 || c.boss) && !(e.statuses.etourdi ?? 0)) {
        const want = shownHit! * (m.hits ?? 1);
        const k = `${ENEMY_DEFS[e.defId]?.name ?? e.defId} — ${m.name}`;
        const v = dmgCheck.get(k) ?? { n: 0, bad: 0, ex: [], maxHit: 0, sum: 0 };
        v.n++; v.sum += got; v.maxHit = Math.max(v.maxHit, got);
        if (got !== want) {
          v.bad++;
          if (process.env.SIMEV && v.ex.length < 2) console.log(`[${ENEMY_DEFS[e.defId]?.name} ${m.name}] affiché ${shownHit}x${m.hits ?? 1} subi ${got} | joueur ${pst} | ennemi ${est} | objets ${run.relics.join(',')} | ${c.events.slice(ev0).map((x) => x.type + ((x as { name?: string }).name ? ':' + (x as { name?: string }).name : '') + ((x as { amount?: number }).amount !== undefined ? '=' + (x as { amount?: number }).amount : '')).join(' ')}`);
          if (v.ex.length < 3) v.ex.push(`affiché ${shownHit}${(m.hits ?? 1) > 1 ? `×${m.hits}` : ''}, subi ${got}${c.weather || c.terrain ? ` [${c.weather?.id ?? ''}${c.terrain?.id ?? ''}]` : ''}${st['mur-protection'] || st['mur-lumiere'] ? ' [mur]' : ''}`);
        }
        dmgCheck.set(k, v);
      }
    }
    if ((c.phase as string) === 'ennemi') c.endEnemyTurn();
    c.drainEvents();
    let g = 0;
    while (c.skipTurn && c.phase === 'joueur' && g++ < 10) {
      c.endPlayerTurn();
      for (const e of c.aliveEnemies()) { if ((c.phase as string) !== 'ennemi') break; c.enemyAct(e.uid); }
      if ((c.phase as string) === 'ennemi') c.endEnemyTurn();
      c.drainEvents();
    }
    const s = sane(c);
    if (s) bug(seed, run.character, `tour ${turns} contre ${enemies.join('+')}`, s);
  }
  for (const id of new Set(enemies)) { const fs = foeStats.get(id) ?? { fights: 0, dmg: 0, maxHit: 0, maxMove: '', kills: 0 }; fs.fights++; if (c.phase === 'defaite') fs.kills++; foeStats.set(id, fs); }
  // Suites de combat comme dans le jeu
  for (const id of c.copiedCards) run.addCard(id, c.copiedUpgraded.has(id));
  if (c.moneyGained) run.money += c.moneyGained;
  for (const ch of c.enchantedCards) { const k = run.deck.find((x) => x.uid === ch.uid); if (k) k.defId = ch.defId; }
  if (c.duo && run.duoHp) run.duoHp = c.duoHp();
  run.hp = c.duo ? c.duoHp().posipi + c.duoHp().negapi : c.player.hp;
  if (c.consumedRelics?.length) run.relics = run.relics.filter((id) => !c.consumedRelics.includes(id));
  if (c.phase === 'joueur') { const sk = `${enemies.join('+')} | ${run.character}${run.skin ? '/' + run.skin : ''} | PV ennemis ${c.enemies.map((e) => e.hp).join('/')} | joueur ${c.player.hp}`; stalledFights.set(sk, (stalledFights.get(sk) ?? 0) + 1); }
  return { victory: c.phase === 'victoire', turns, stalled: c.phase === 'joueur', dmgTaken: Math.max(0, hp0 - run.hp), stolenUid: c.escapedWith?.uid, fled: c.fled };
}

/** Valeur d'une carte hors combat (choix des récompenses, améliorations). */
// Effets qui marchent pour tout le monde (les autres dépendent d'une mécanique propre à un Pokémon)
const GENERIC = new Set(['degats', 'protection', 'pioche', 'pa', 'soin', 'statut', 'mur', 'casse-protection', 'pouvoir', 'meteo', 'perte-pv', 'si']);
export function cardValue(d: CardDef, ch?: string): number {
  let v = { commune: 1, 'peu-commune': 2.5, rare: 4, legendaire: 5 }[d.rarity as string] ?? 0.5;
  // Mew (Gène ancestral) : une carte d'un autre Pokémon qui repose sur sa mécanique ne sert presque à rien
  const foreign = !!ch && d.character !== ch && d.character !== 'normal';
  for (const e of d.effects) {
    if (e.kind === 'degats') v += (e.amount * (e.hits ?? 1) * (d.target === 'tous' ? 1.6 : 1)) / 3;
    else if (e.kind === 'protection') v += e.amount / 4;
    else if (e.kind === 'pioche') v += e.amount * 1.2;
    else if (e.kind === 'pa') v += e.amount * 2;
    else if (e.kind === 'pouvoir') v += 3;
    else if (e.kind === 'statut') v += e.on === 'soi' && foreign ? 0 : 1;
    else v += foreign && !GENERIC.has(e.kind) ? -1.5 : 1;
  }
  if (d.category === 'statut' || d.keywords?.includes('injouable')) v -= 5;
  return v / Math.max(0.7, d.cost);
}

type RunOut = { ch: string; won: boolean; act: number; floor: number; prog: number; killer?: string; deck: string[]; relics: string[]; stalls: number };

export function simulate(ch: CharacterId, s: number, skin?: string, init?: (run: Run) => Run | void, seedBase = 'SIM'): RunOut {
  let seed = `${seedBase}-${ch}-${skin ?? 'base'}-${s}`;
  let run = new Run(seed, ch);
  if (process.env.ASC) run.setupAscension(Number(process.env.ASC));
  const made = init?.(run); if (made) { run = made; seed = run.seed; }
  run.welcomeDone = true; run.celebiDone = true; run.lacsDone = true;
  if (skin) run.applySkin(skin, skinDef(ch, skin));
  let stalls = 0;
  const done = (won: boolean, killer?: string): RunOut => ({ ch, won, act: run.act, floor: run.floor, prog: (run.act - 1) * 16 + run.floor + (won ? 16 : 0), killer, deck: run.deck.map((c) => c.defId), relics: [...run.relics], stalls });
  for (let steps = 0; steps < 400; steps++) {
    const av = run.available();
    if (av === 'boss') {
      // Run du jour : un Pokémon jouable en champion au sommet (même réglage que le jeu)
      const champ = run.act === LAST_ACT && run.finalChampion ? (() => { const st = championSetup(`${run.seed}-sommet`, TOURNOI_ROUNDS.length - 1, { character: run.finalChampion! }, run.deck); return { ...st, hp: Math.round(st.hp * 1.8) }; })() : undefined;
      const ids = champ ? championEnemies(run.finalChampion!) : run.encounter('boss');
      const mh = run.maxHp;
      const r = playFight(run, ids, `${seed}-boss-${run.act}`, true, false, undefined, champ, { dynamax: ids.includes('ethernatos') || run.relics.includes('champignon-dynamax'), ally: run.mode === 'nuit' ? run.nuitAlly ?? undefined : undefined });
      if (run.mode === 'nuit') { logFight(ids, 'Éthernatos', r, mh); return r.victory ? done(true) : done(false, ids.join('+')); }
      logFight(ids, `gardien acte ${run.act}`, r, mh);
      if (r.stalled) stalls++;
      if (!r.victory) return done(false, ids.join('+'));
      // Ascension 20 : la némésis juste après le gardien de l'acte 3
      if (run.ascension >= 20 && run.act === 3 && run.mode === 'ascension') {
        const ids2 = [run.pickAscBoss2()];
        const r2 = playFight(run, ids2, `${seed}-boss2-${run.act}`, true, false);
        logFight(ids2, 'némésis', r2, run.maxHp);
        if (!r2.victory) return done(false, ids2.join('+'));
      }
      if (run.act >= LAST_ACT) return done(true);
      const rel = run.bossRelicChoices()[0]; if (rel) run.addRelic(rel);
      run.addBerry(run.rollBerry());
      run.money += run.moneyReward('boss', 0);
      run.nextAct(); if (run.cremyChoicePending) { const ks = ['vanille', 'rubis', 'matcha', 'menthe', 'citron', 'salee', 'melange-rubis', 'melange-caramel', 'tricolore'] as const; run.chooseCreme(process.env.CREME as never ?? ks[s % ks.length]); } run.celebiDone = true; run.lacsDone = true; run.welcomeDone = true;
      continue;
    }
    // Choix du chemin : centre si PV bas, sinon combat / élite selon la forme
    const lowHp = run.hp < run.maxHp * 0.45;
    const pref = (n: { type: string }) => (lowHp ? (n.type === 'centre' ? 0 : n.type === 'elite' ? 9 : 3) : (n.type === 'elite' && run.hp > run.maxHp * 0.7 ? 0 : n.type === 'combat' ? 1 : 2));
    const node = [...av].sort((a, b) => pref(a) - pref(b) || run.rng.next() - 0.5)[0];
    run.moveTo(node.row, node.col);
    let type: string = node.type;
    // La Nuit Noire : Zacian ou Zamazenta à l'embranchement, puis il rejoint ton camp
    if (type === 'legende' && node.legend) {
      const ids = [`${node.legend}-nuit`];
      const mh = run.maxHp;
      const r = playFight(run, ids, `${seed}-legende`, true);
      logFight(ids, 'légendaire (Nuit Noire)', r, mh);
      if (!r.victory) return done(false, ids.join('+'));
      run.nuitMidpoint(node.legend);
      for (const id of run.nuitRelicPools()[0]) run.addRelic(id);
      const best = [...run.cardChoices('boss')].sort((a, b) => cardValue(cardDef(b), ch) - cardValue(cardDef(a), ch))[0]; if (best) run.addCard(best);
      continue;
    }
    if (type === 'evenement') { try { const m = run.rollMystery(); type = m === 'combat' ? 'combat' : m === 'tresor' ? 'tresor' : 'rien'; } catch (e) { bug(seed, ch, 'rollMystery', e); type = 'rien'; } }
    try {
      if (type === 'combat' || type === 'elite') {
        const ids = run.encounter(type);
        const mh = run.maxHp;
        const r = playFight(run, ids, `${seed}-${run.floor}`, false);
        logFight(ids, `${type === 'elite' ? 'dominant' : 'combat'} acte ${run.act}`, r, mh);
        if (run.character === 'cremy' && run.act === 1) { const a = (globalThis as { __lastCombat?: Combat }).__lastCombat?.stats.ach ?? {}; for (const o of ['fraise', 'baie', 'coeur', 'etoile', 'trefle', 'fleur', 'ruban'] as const) run.cremyUses[o] = (run.cremyUses[o] ?? 0) + (a[`crem-${o}`] ?? 0); }
        if (r.stalled) stalls++;
        if (!r.victory) return done(false, ids.join('+'));
        run.money += run.moneyReward(type, 0);
        const choices = run.noCardGain ? [] : run.cardChoices(type);
        // Récompense : la meilleure carte proposée (on passe si le deck est déjà gros et que rien n'est intéressant)
        const best = [...choices].sort((a, b) => cardValue(cardDef(b), ch) - cardValue(cardDef(a), ch))[0];
        // Deck compact : on ne prend que ce qui vaut le coup (et de moins en moins à mesure qu'il grossit)
        if (best && cardValue(cardDef(best), ch) > Math.max(1.5, (run.deck.length - 12) * 0.35)) run.addCard(best);
        if (type === 'elite') { const rel = run.rollRelics(1)[0]; if (rel) run.addRelic(rel); run.addBerry(run.rollBerry()); }
      } else if (type === 'centre') {
        if (run.hp < run.maxHp * 0.7) run.heal(Math.round(run.maxHp * 0.3));
        else { const c = run.deck.filter((x) => !x.upgraded).sort((a, b) => cardValue(cardDef(b.defId), ch) - cardValue(cardDef(a.defId), ch))[0]; if (c) run.upgradeCard(c.uid); }
      } else if (type === 'coffre' && run.rng.next() < 0.25) {
        // Coffre piégé : Mordudor (ou Gromago)
        const who = run.rng.next() < 0.1 ? 'gromago' : 'mordudor';
        const mh = run.maxHp;
        const r = playFight(run, [who], `${seed}-coffre-${run.floor}`, false, true, [1, 1, 1.5, 2.1, 2.4][run.act] ?? 2.4);
        logFight([who], `coffre acte ${run.act}`, r, mh);
        if (r.stalled) stalls++;
        if (!r.victory) return done(false, who);
        if (r.stolenUid !== undefined) run.removeCard(r.stolenUid);
        if (!r.fled) { const rel = run.rollRelics(1)[0]; if (rel) run.addRelic(rel); }
      } else if (type === 'tresor' || type === 'coffre') {
        const rel = run.rollRelics(1)[0]; if (rel) run.addRelic(rel);
      } else if (type === 'boutique' && run.money >= 75) {
        // Boutique : une bonne carte (ou un objet) si les moyens le permettent, puis retirer une carte de départ
        if (run.money >= 200) { const rel = run.rollRelics(1)[0]; if (rel) { run.addRelic(rel); run.money -= 150; } }
        if (run.money >= 150) { const ch = run.cardChoices('elite'); const best = [...ch].sort((a, b) => cardValue(cardDef(b), run.character) - cardValue(cardDef(a), run.character))[0]; if (best && cardValue(cardDef(best), run.character) > 2) { run.addCard(best); run.money -= 75; } }
        const starter = run.deck.find((x) => cardDef(x.defId).rarity === 'depart' && cardDef(x.defId).category === 'attaque') ?? run.deck.find((x) => cardDef(x.defId).rarity === 'depart');
        if (starter && run.deck.length > 6 && run.money >= 75) { run.removeCard(starter.uid); run.money -= 75; }
      }
    } catch (e) { bug(seed, ch, `nœud ${type} étage ${run.floor}`, e); }
  }
  return done(false, 'boucle');
}

export const simBugs = bugs;
export const simFights = fights;
if (!process.env.SIM_LIB) main();
function main(): void {
const results: RunOut[] = [];
const t0 = Date.now();
const WITH_SKINS = process.argv[4] === 'skins';
for (const ch of CHARS) for (const skin of [undefined, ...(WITH_SKINS ? (SKINS[ch] ?? []).map((k) => k.id) : [])]) for (let s = 0; s < N; s++) {
  try { const r = simulate(ch, s, skin); if (!skin) results.push(r); } catch (e) { bug(`SIM-${ch}-${skin ?? 'base'}-${s}`, `${ch}/${skin ?? 'base'}`, 'run', e); }
}

// ——— Rapport ———
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : '—');
const lines: string[] = [`# Rapport de simulation — ${results.length} runs (${N} par Pokémon) en ${Math.round((Date.now() - t0) / 1000)} s`, ''];
lines.push('## Jusqu’où va chaque Pokémon', '', '| Pokémon | Victoires | Meurt à l’acte 1 | Acte 2 | Acte 3 | Sommet | Étages moyens | Meilleure run | Tueur n°1 |', '|---|---|---|---|---|---|---|---|---|');
for (const ch of CHARS) {
  const r = results.filter((x) => x.ch === ch);
  const lost = r.filter((x) => !x.won);
  const at = (a: number) => pct(lost.filter((x) => (a === 4 ? x.act >= 4 : x.act === a)).length, r.length);
  const k = new Map<string, number>();
  for (const x of lost) if (x.killer) k.set(x.killer, (k.get(x.killer) ?? 0) + 1);
  const top = [...k].sort((a, b) => b[1] - a[1])[0];
  const bestAct = r.reduce((m, x) => Math.max(m, x.act), 0);
  lines.push(`| ${CHARACTERS[ch].name} | ${pct(r.filter((x) => x.won).length, r.length)} | ${at(1)} | ${at(2)} | ${at(3)} | ${at(4)} | ${(r.reduce((a, x) => a + x.prog, 0) / (r.length || 1)).toFixed(1)} | ${r.some((x) => x.won) ? 'victoire' : bestAct >= 4 ? 'sommet' : `acte ${bestAct}`} | ${top ? `${top[0].split('+').map((id) => ENEMY_DEFS[id]?.name ?? id).join(' + ')} (${top[1]})` : '—'} |`);
}
const killers = new Map<string, number>();
for (const r of results) if (!r.won && r.killer) killers.set(r.killer, (killers.get(r.killer) ?? 0) + 1);
lines.push('', '## Ennemis qui battent le plus souvent le joueur', '', '| Rencontre | Défaites |', '|---|---|');
for (const [k, v] of [...killers].sort((a, b) => b[1] - a[1]).slice(0, 20)) lines.push(`| ${k.split('+').map((id) => ENEMY_DEFS[id]?.name ?? id).join(' + ')} | ${v} |`);
// Progression moyenne (étages franchis) par Pokémon, puis écart des runs qui possédaient un objet / une carte
const chMean = new Map<string, number>();
for (const ch of CHARS) { const r = results.filter((x) => x.ch === ch); chMean.set(ch, r.reduce((a, x) => a + x.prog, 0) / (r.length || 1)); }
lines.push('', '## Progression moyenne (étages franchis, 16 par acte)', '', '| Pokémon | Étages |', '|---|---|');
for (const ch of CHARS) lines.push(`| ${CHARACTERS[ch].name} | ${chMean.get(ch)!.toFixed(1)} |`);
const corr = (key: 'relics' | 'deck') => {
  const m = new Map<string, number[]>();
  for (const r of results) for (const id of new Set(r[key])) m.set(id, [...(m.get(id) ?? []), r.prog - chMean.get(r.ch)!]);
  return [...m].filter(([, v]) => v.length >= 10).map(([id, v]) => ({ id, n: v.length, d: v.reduce((a, x) => a + x, 0) / v.length }));
};
const rel = corr('relics').filter((x) => !x.id.includes('pile') ).sort((a, b) => b.d - a.d);
lines.push('', '## Objets tenus : écart de progression (au moins 10 runs)', '', '| Objet | Écart | Runs |', '|---|---|---|');
for (const x of [...rel.slice(0, 10), ...rel.slice(-8)]) lines.push(`| ${x.id} | ${x.d >= 0 ? '+' : ''}${x.d.toFixed(1)} | ${x.n} |`);
const cards = corr('deck').filter((x) => cardDef(x.id).rarity !== 'depart').sort((a, b) => b.d - a.d);
lines.push('', '## Cartes : écart de progression (au moins 10 runs)', '', '| Carte | Écart | Runs |', '|---|---|---|');
for (const x of [...cards.slice(0, 12), ...cards.slice(-12)]) lines.push(`| ${cardDef(x.id).name} (${x.id}) | ${x.d >= 0 ? '+' : ''}${x.d.toFixed(1)} | ${x.n} |`);
lines.push('', '## Rencontres les plus dangereuses (au moins 8 combats)', '', '| Rencontre | Type | Combats | Défaites | PV perdus moyens | Tours |', '|---|---|---|---|---|---|');
for (const [k, v] of [...fights].filter(([, v]) => v.n >= 8).sort((a, b) => b[1].lost / b[1].n - a[1].lost / a[1].n || b[1].dmg / b[1].n - a[1].dmg / a[1].n).slice(0, 25))
  lines.push(`| ${k} | ${v.kind} | ${v.n} | ${pct(v.lost, v.n)} | ${Math.round((v.dmg / v.n) * 100)} % des PV max | ${(v.turns / v.n).toFixed(1)} |`);
lines.push('', '## Ennemis qui frappent le plus fort (au moins 10 combats)', '', '| Ennemi | Combats | Joueurs battus | PV ôtés par combat | Plus gros coup |', '|---|---|---|---|---|');
for (const [id, v] of [...foeStats].filter(([, v]) => v.fights >= 10).sort((a, b) => b[1].dmg / b[1].fights - a[1].dmg / a[1].fights).slice(0, 25))
  lines.push(`| ${ENEMY_DEFS[id]?.name ?? id} | ${v.fights} | ${v.kills} | ${(v.dmg / v.fights).toFixed(1)} | ${v.maxHit} (${v.maxMove}) |`);
const badMoves = [...dmgCheck].filter(([, v]) => v.bad > 0).sort((a, b) => b[1].bad - a[1].bad);
lines.push('', `## Vérification des dégâts ennemis : ${[...dmgCheck.values()].reduce((a, v) => a + v.n, 0)} attaques contrôlées, ${[...dmgCheck.values()].reduce((a, v) => a + v.bad, 0)} écarts`, '');
for (const [k, v] of badMoves.slice(0, 40)) lines.push(`- ${k} : ${v.bad}/${v.n} écarts (ex. ${v.ex.join(' ; ')})`);
const badCards = [...cardCheck].filter(([, v]) => v.bad > 0).sort((a, b) => b[1].bad - a[1].bad);
lines.push('', `## Vérification des dégâts des cartes : ${[...cardCheck.values()].reduce((a, v) => a + v.n, 0)} coups contrôlés, ${[...cardCheck.values()].reduce((a, v) => a + v.bad, 0)} écarts`, '');
for (const [k, v] of badCards.slice(0, 40)) lines.push(`- ${k} : ${v.bad}/${v.n} écarts (ex. ${v.ex.join(' ; ')})`);
lines.push('', `## Combats qui ne se terminent pas (60 tours sans fin) : ${[...stalledFights.values()].reduce((a, b) => a + b, 0)}`, '');
for (const [k, v] of [...stalledFights].sort((a, b) => b[1] - a[1]).slice(0, 25)) lines.push(`- ${k} ×${v}`);
lines.push('', `## Anomalies détectées (${bugs.length})`, '');
const grouped = new Map<string, typeof bugs>();
for (const b of bugs) { const k = `${b.where.replace(/\d+/g, '#')} — ${b.err}`; grouped.set(k, [...(grouped.get(k) ?? []), b]); }
for (const [k, v] of grouped) lines.push(`- ${k} (×${v.length}, ex. ${v[0].seed})`);
writeFileSync('scripts/sim-report.md', lines.join('\n'));
// Données brutes (tableur)
writeFileSync('/tmp/sim-data.json', JSON.stringify({
  n: N, results: results.map((r) => ({ ...r, name: CHARACTERS[r.ch as CharacterId].name, killerName: r.killer ? r.killer.split('+').map((id) => ENEMY_DEFS[id]?.name ?? id).join(' + ') : '' })),
  fights: [...fights].map(([k, v]) => ({ k, ...v })),
  foes: [...foeStats].map(([id, v]) => ({ id, name: ENEMY_DEFS[id]?.name ?? id, ...v })),
  dmgCheck: [...dmgCheck].map(([k, v]) => ({ k, ...v })),
  cardCheck: [...cardCheck].map(([k, v]) => ({ k, name: (() => { try { return cardDef(k).name; } catch { return k; } })(), ...v })),
  relics: corr('relics'), cards: corr('deck').map((x) => ({ ...x, name: cardDef(x.id).name, owner: cardDef(x.id).character })),
}));
console.log(lines.slice(0, 18).join('\n'));
console.log(`anomalies : ${bugs.length} (${grouped.size} types)`);

}

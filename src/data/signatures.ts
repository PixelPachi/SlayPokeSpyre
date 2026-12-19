// Cartes signature d'ennemis : les capacités exclusives des gardiens et des Pokémon dominants, en cartes jouables.
import type { Run } from '../core/run';
import { ENEMY_DEFS } from './enemies';
import { ZONES } from './zones';
import { copyDef } from './copies';
import { ELITE_SIGNATURES } from './elite-signatures';
import { copyId } from './copies';
import './boss-gimmicks';

/** Toutes les cartes signature d'un genre : gardiens (des zones) ou dominants. */
export function sigPool(from: 'gardien' | 'dominant'): string[] {
  const ids = from === 'gardien'
    ? [...new Set(ZONES.flatMap((z) => [z.boss, ...(z.altBosses ?? [])]).flatMap((b) => b.split('+')))]
    : Object.keys(ELITE_SIGNATURES);
  return ids.flatMap((id) => (ENEMY_DEFS[id]?.moves ?? []).filter((m) => m.signature).map((m) => copyId(id, m.id)));
}

/** La carte signature d'un ennemi précis (sa première capacité exclusive). */
export function sigOf(enemyId: string): string | undefined {
  const m = ENEMY_DEFS[enemyId]?.moves.find((x) => x.signature);
  return m ? copyId(enemyId, m.id) : undefined;
}

/** n cartes signature différentes tirées au hasard. */
export function rollSigs(r: Run, from: 'gardien' | 'dominant', n: number): string[] {
  const pool = [...sigPool(from)];
  const out: string[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(r.rng.int(0, pool.length - 1), 1)[0]);
  return out;
}

/** Cartes données par un événement : Quelorior n'apprend pas de capacités, il reçoit des capacités signature
 *  copiées (gardien pour une récompense de gardien, sinon dominant). */
export function eventCards(r: Run, kind: 'combat' | 'elite' | 'boss', n = 1): string[] {
  if (r.character === 'quelorior') return rollSigs(r, kind === 'boss' ? 'gardien' : 'dominant', n);
  return r.cardChoices(kind, n);
}

/** Capacités de Pokémon sauvages (actes 1 à 3) copiées par Quelorior, sans signature ni talent, noms tous différents. */
export function wildCopies(r: Run, n: number, cardName: (id: string) => string): string[] {
  const wild = [...new Set(ZONES.filter((z) => z.act >= 1 && z.act <= 3).flatMap((z) => z.encounters.flat()))];
  const moves = wild.flatMap((id) => (ENEMY_DEFS[id]?.moves ?? []).filter((m) => !m.signature && !m.talent && m.intent !== 'recharge').map((m) => copyId(id, m.id)))
    .filter((id) => { try { return !!copyDef(id, false); } catch { return false; } });
  const out: string[] = [];
  const seen = new Set<string>();
  while (out.length < n && moves.length) {
    const id = moves.splice(r.rng.int(0, moves.length - 1), 1)[0];
    const name = cardName(id);
    if (!seen.has(name)) { seen.add(name); out.push(id); }
  }
  return out;
}

// Gribouille (Quelorior) : une capacité ennemie copiée devient une carte du deck, jusqu'à la fin de la run.
// Identifiant : « copie:<id de l'ennemi>:<id de la capacité> ».
import type { CardDef, Effect } from '../core/model';
import { ENEMY_DEFS } from './enemies';

export const COPY_PREFIX = 'copie:';
export const copyId = (enemyId: string, moveId: string): string => `${COPY_PREFIX}${enemyId}:${moveId}`;
export const isCopy = (defId: string): boolean => defId.includes(COPY_PREFIX);

export function copyDef(defId: string, upgraded: boolean): CardDef | undefined {
  const [enemyId, moveId] = defId.slice(COPY_PREFIX.length).split(':');
  const m = ENEMY_DEFS[enemyId]?.moves.find((x) => x.id === moveId);
  if (!m) return undefined;
  // Capacité signature copiée par Quelorior : plus forte, pour valoir ses 2 PA (l'ennemi, lui, garde la sienne telle quelle)
  const sig = !!m.signature;
  const up = (n: number) => { const v = sig ? Math.ceil(n * 1.5) : n; return upgraded ? Math.ceil(v * 1.3) : v; };
  const stk = (n: number) => { const s = sig ? n + Math.sign(n) * Math.max(2, Math.ceil(Math.abs(n) / 2)) : n; return s + (upgraded && s > 0 ? 1 : 0); };
  const effects: Effect[] = [];
  // Gladius Maximus / Aegis Maxima : l'Attaque ou la Défense du lanceur s'ajoute encore aux dégâts
  if (m.damage !== undefined) effects.push({ kind: 'degats', amount: up(m.damage), hits: m.hits, drain: m.drain, ...(m.bonusAttaque ? { parSoi: 'attaque' as const } : m.bonusDefense ? { parSoi: 'defense' as const } : {}) });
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
  const offensive = m.damage !== undefined || !!m.playerStatus;
  return {
    id: defId, name: `${m.name}${upgraded ? '+' : ''}`, character: 'normal', pokeType: m.pokeType ?? 'normal',
    category: m.damage !== undefined ? 'attaque' : 'technique', rarity: 'commune',
    // Coût fixe : 1 PA, 2 PA pour une capacité signature d'ennemi
    cost: m.signature ? 2 : 1,
    // Une copie qui baisse l'Attaque ou la Défense de la cible s'épuise (trop forte en boucle)
    keywords: m.playerStatus && (m.playerStatus.status === 'attaque' || m.playerStatus.status === 'defense') && m.playerStatus.stacks < 0 ? ['epuisee'] : undefined,
    target: offensive ? (m.aoeCopie ? 'tous' : 'ennemi') : 'soi', effects, upgrade: {}, artName: m.name, copiedFrom: ENEMY_DEFS[enemyId]!.name, copiedSignature: sig || undefined,
  };
}

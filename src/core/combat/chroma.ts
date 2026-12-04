// Skin chromatique : Étincelles, main scintillante et cartes chromatiques (valeurs doublées).
import type { Combat } from './engine';
import { cardDef, scaleX } from '../../data/cards';
import type { CardDef, Effect } from '../model';

/** Skin chromatique : gagne des Étincelles (à 5, la prochaine carte est chromatique). */
export function gainSpark(c: Combat, n: number): void {
  if (!c.chromaCharm || n <= 0) return;
  // 5 Étincelles au plus : il faut les consommer (carte chromatique) pour en gagner d'autres
  const before = c.player.statuses.etincelle ?? 0;
  c.player.statuses.etincelle = Math.min(5, before + n);
  const got = c.player.statuses.etincelle - before;
  if (got > 0) c.events.push({ type: 'status', target: 'player', status: 'etincelle', stacks: got });
}

/** Des cartes au hasard de la main (pas encore chromatiques) le deviennent. */
export function shineHand(c: Combat, n: number): void {
  for (let i = 0; i < n; i++) {
    const pool = c.hand.filter((k) => !c.chromaUids.has(k.uid) && k !== c.playingCard && !cardDef(k.defId, k.upgraded).chroma && !cardDef(k.defId).keywords?.includes('injouable'));
    if (!pool.length) return;
    const k = c.rng.pick(pool);
    c.chromaUids.add(k.uid);
    c.events.push({ type: 'player-move', name: `✨ ${cardDef(k.defId).name} devient chromatique !` });
  }
}

/** La carte deviendra chromatique quand elle sera jouée. */
export function isChromaCard(c: Combat, uid: number): boolean { return c.chromaUids.has(uid); }

/** Carte chromatique : valeurs doublées, plus l'effet propre au Pokémon. */
export function chromaTransform(c: Combat, d: CardDef): CardDef {
  let x = scaleX(d, 2, true);
  const ch = c.player.character;
  let effects = x.effects.map((e): Effect => (e.kind === 'bebe-attaque' ? { ...e, times: e.times * 2 } : e)); // Kangourex : le Bébé frappe deux fois plus
  if (ch === 'riolu' && /aurasph/i.test(d.name)) effects = [{ kind: 'casse-protection' }, ...effects]; // Aura Dorée : transperce la Protection
  if (ch === 'vipelierre') effects = [...effects, { kind: 'statut', status: 'vampigraine', stacks: 2, on: 'tous' }]; // Vampigraine Scintillante
  x = { ...x, effects };
  return x;
}

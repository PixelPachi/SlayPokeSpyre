// Effets de carte : une table « kind → gestionnaire » remplace l'ancien grand `switch` de `resolve`.
// Chaque famille d'effets vit dans son fichier ; un effet inconnu ne fait rien (comme avant).
import type { CardDef, Effect } from '../../model';
import type { Combat } from '../engine';
import type { EnemyState } from '../types';
import type { EffectHandler, EffectHandlers } from './types';
import { ATTACK_EFFECTS } from './attack';
import { DEFENSE_EFFECTS } from './defense';
import { STATUS_EFFECTS } from './status';
import { CARDS_FLOW_EFFECTS } from './cards-flow';
import { RESOURCES_EFFECTS } from './resources';
import { DUO_BABY_EFFECTS } from './duo-baby';
import { DUO_POLES_EFFECTS } from './duo-poles';
import { NOEL_EFFECTS } from './noel';
import { CHAMPION_EFFECTS } from './champion';
import { ZERAORA_EFFECTS, zeraoraEffectDone } from '../zeraora';
import { CONDITION_EFFECTS } from './conditions';
import { BRINDIBOU_EFFECTS } from '../brindibou';
import { NEUTRES_PLUS_EFFECTS } from '../neutres-plus';
import { CREMY_EFFECTS } from '../cremy';
import { ZONES4_EFFECTS } from '../zones4';
import { checkGrudge } from '../cards';
import { allAdaptables, cureOneStatus, triggerAdaptable } from '../evoli';

const HANDLERS: EffectHandlers = {
  ...ATTACK_EFFECTS,
  ...DEFENSE_EFFECTS,
  ...STATUS_EFFECTS,
  ...CARDS_FLOW_EFFECTS,
  ...RESOURCES_EFFECTS,
  ...DUO_BABY_EFFECTS,
  ...DUO_POLES_EFFECTS,
  ...NOEL_EFFECTS,
  ...CHAMPION_EFFECTS,
  ...ZERAORA_EFFECTS,
  ...CONDITION_EFFECTS,
  ...BRINDIBOU_EFFECTS,
  ...NEUTRES_PLUS_EFFECTS,
  ...CREMY_EFFECTS,
  ...ZONES4_EFFECTS,
  // Évoli
  adaptable: (c, _eff, _d, target) => triggerAdaptable(c, target),
  'adaptable-main': (c) => { for (const k of c.hand) c.adaptableUids.add(k.uid); c.events.push({ type: 'player-move', name: 'Cœur Adaptable : ta main devient Adaptable !' }); },
  'soigne-statut': (c) => cureOneStatus(c),
  'execute-rancoeur': (c) => checkGrudge(c),
  'mues-doubles': (c) => { c.player.mueAttaque = 2; c.events.push({ type: 'player-move', name: 'Éclosion : tes Mues comptent double !' }); },
  'atout-evolutif': (c, _eff, _d, target) => allAdaptables(c, target),
};

/** Applique un effet de carte. */
export function resolveEffect(c: Combat, eff: Effect, d: CardDef, target: EnemyState | undefined): void {
  const handler = HANDLERS[eff.kind] as EffectHandler<Effect['kind']> | undefined;
  c.zer.depth++;
  try { handler?.(c, eff as never, d, target, c.player); } finally { c.zer.depth--; }
  zeraoraEffectDone(c); // Marques posées pendant l'effet : elles se déclenchent toutes

}

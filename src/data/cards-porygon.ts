// Porygon : sa seule carte à lui, une carte signature (full art). Tout le reste de son deck : des Bad Eggs.
import type { CardDef } from '../core/model';
import { cardMaker } from './card-kit';

const c = cardMaker('porygon', 'pory');

export const PORYGON_CARDS: CardDef[] = [
  { ...c('couvee-corrompue', 'Couvée Corrompue', 'normal', 'technique', 'rare', 4, 'soi', [{ kind: 'ajoute-bad-egg', count: 3 }], { cost: 3 }), fullArt: true, special: true },
];

// Cartes communes à tous les skins chromatiques : elles jouent avec les Étincelles et les cartes chromatiques.
// Proposées seulement en jouant un Pokémon avec son skin Chromatique (champ `skin: 'shiny'`).
import type { CardDef, Effect } from '../core/model';
import { cardMaker, dmg, draw, power, prot } from './card-kit';

const c = cardMaker('normal' as never, 'chr');
const spark = (amount: number): Effect => ({ kind: 'etincelle', amount });
const shine = (count: number, siChroma = false): Effect => ({ kind: 'chroma-main', count, ...(siChroma ? { siChroma } : {}) });

export const CHROMA_CARDS: CardDef[] = [
  c('eclat', 'Éclat Chromatique', 'normal', 'attaque', 'commune', 1, 'ennemi', [dmg(6), spark(2)], { effects: [dmg(9), spark(2)] }),
  c('paillettes', 'Paillettes', 'fee', 'technique', 'commune', 1, 'soi', [prot(6), spark(2)], { effects: [prot(9), spark(2)] }),
  c('poudre-etoile', 'Poudre d’Étoile', 'fee', 'technique', 'commune', 0, 'soi', [spark(1), draw(1)], { effects: [spark(2), draw(1)] }),
  c('rayon-prisme', 'Rayon Prismatique', 'normal', 'attaque', 'peu-commune', 2, 'ennemi', [dmg(6, { parSoi: 'etincelle', parSoiX: 3 })], { effects: [dmg(9, { parSoi: 'etincelle', parSoiX: 4 })] }),
  c('reflet-irise', 'Reflet Irisé', 'psy', 'technique', 'peu-commune', 1, 'soi', [shine(1), draw(1)], { cost: 0 }, ['epuisee']),
  c('eclat-dore', 'Éclat Doré', 'normal', 'attaque', 'rare', 1, 'ennemi', [dmg(10), shine(1, true)], { effects: [dmg(14), shine(1, true)] }),
  c('chance-chroma', 'Chance Chromatique', 'normal', 'technique', 'rare', 1, 'soi', [spark(5)], { cost: 0 }, ['epuisee']),
  c('eclat-eternel', 'Éclat Éternel', 'fee', 'talent', 'legendaire', 3, 'soi', [power('eclat-eternel', 1)], { cost: 2 }),
].map((d) => ({ ...d, skin: 'shiny' }));

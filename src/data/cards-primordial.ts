// Cartes communes à tous les skins Primordial : le pouvoir de Dialga Primal, le temps et le type Dragon.
// Proposées seulement en jouant un Pokémon avec son skin Primordial (champ `skin: 'primordial'`).
import type { CardDef } from '../core/model';
import { cardMaker, dmg, draw, pa, power, st } from './card-kit';

const c = cardMaker('normal' as never, 'prim');

export const PRIMORDIAL_CARDS: CardDef[] = [
  c('draco-rage', 'Draco-Rage', 'dragon', 'attaque', 'commune', 1, 'ennemi', [{ kind: 'casse-protection' }, dmg(7)], { effects: [{ kind: 'casse-protection' }, dmg(10)] }),
  c('vibrecaille', 'Vibrécaille', 'dragon', 'technique', 'peu-commune', 1, 'soi', [{ kind: 'perte-pv', amount: 5 }, st('attaque', 2, 'soi'), st('defense', 1, 'soi')], { cost: 0 }, ['epuisee']),
  c('faille-temporelle', 'Faille Temporelle', 'dragon', 'technique', 'peu-commune', 1, 'soi', [pa(2), draw(1)], { effects: [pa(2), draw(2)] }, ['epuisee']),
  c('arret-du-temps', 'Arrêt du Temps', 'acier', 'technique', 'rare', 2, 'tous', [st('gel', 1, 'tous')], { cost: 1 }, ['epuisee']),
  c('cristal-adamant', 'Cristal Adamant', 'acier', 'talent', 'rare', 1, 'soi', [power('cristal-adamant', 3)], { effects: [power('cristal-adamant', 4)] }),
  c('coeur-du-temps', 'Cœur du Temps', 'dragon', 'talent', 'legendaire', 2, 'soi', [power('coeur-du-temps', 2)], { cost: 1 }),
].map((d) => ({ ...d, skin: 'primordial' }));

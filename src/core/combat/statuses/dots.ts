// Statuts de dégâts sur la durée (DOT) : Poison, Brûlure, Vampigraine.
// Au début du tour du porteur : perte de X PV, puis -1 cumul (sauf exceptions ci-dessous).
import type { StatusId } from '../../model';
import type { Combat } from '../engine';
import type { Fighter, Who } from '../types';
import { decrement } from './stacks';

export interface DotDef {
  /** Remplace entièrement le tic (renvoie true si géré). */
  replaceTick?: (c: Combat, f: Fighter, who: Who, n: number) => boolean;
  /** Dégâts en plus des X cumuls (objets). */
  extraDamage?: (c: Combat, who: Who) => number;
  /** Après la perte de PV, avec les PV réellement perdus (plafonnés à X). */
  afterTick?: (c: Combat, f: Fighter, who: Who, drained: number) => void;
  /** Le cumul ne baisse pas ce tour (talents, gardiens). */
  keepsStacks?: (c: Combat, who: Who) => boolean;
}

/** Ordre de résolution au début du tour. */
export const DOT_ORDER: StatusId[] = ['poison', 'brulure', 'magma', 'vampigraine', 'saignement'];

export const DOT_DEFS: Partial<Record<StatusId, DotDef>> = {
  poison: {
    // Boue Noire : le Poison que tu subis te soigne au lieu de te blesser
    replaceTick: (c, f, who, n) => {
      if (who !== 'player' || !c.has('boue-noire')) return false;
      c.relicFired('boue-noire', () => c.healPlayer(n));
      if (!c.bossAlive('venin-tenace')) decrement(f, 'poison');
      return true;
    },
    extraDamage: (c, who) => (who !== 'player' && c.has('bande-etreinte') ? 1 : 0), // Bande Étreinte
    // Venin Tenace (gardien) : ton Poison ne baisse plus ; Pierre Philosophale : celui des ennemis non plus
    keepsStacks: (c, who) => (who === 'player' ? c.bossAlive('venin-tenace') : !!c.player.powers['pierre-philosophale']),
  },
  brulure: {
    extraDamage: (c, who) => (who !== 'player' && c.has('charbon') ? 1 : 0), // Charbon
    keepsStacks: (c, who) => who !== 'player' && !!c.player.powers['brasier-eternel'], // Brasier Éternel
  },
  // Magma : se consume comme la Brûlure
  magma: {
    extraDamage: (c, who) => (who !== 'player' && c.has('charbon') ? 1 : 0),
    keepsStacks: (c, who) => who !== 'player' && !!c.player.powers['brasier-eternel'],
  },
  // Saignement (Brindibou d'Hisui) : n'agit que si une Flèche-Plume est plantée (Clouée) ;
  // Voie de l'Archer d'Hisui : agit aussi sans Flèche, et deux fois avec ; Sang Tenace : ne baisse plus
  saignement: {
    replaceTick: (c, f, who, n) => {
      const nailed = (f.statuses.cloue ?? 0) > 0;
      const voie = who !== 'player' && !!c.player.powers['bhi-voie'];
      if (!nailed && !voie) return true; // sans Flèche plantée : rien, et il ne baisse pas
      const times = nailed && voie ? 2 : 1;
      for (let i = 0; i < times && f.hp > 0; i++) c.loseHp(f, who, n, 'saignement');
      if (!(who !== 'player' && c.player.powers['bhi-sang-tenace'])) decrement(f, 'saignement');
      return true;
    },
  },
  vampigraine: {
    extraDamage: (c, who) => (who !== 'player' && c.has('bande-etreinte') ? 1 : 0), // Bande Étreinte
    // On ne récupère que la moitié des PV vraiment perdus par la cible
    afterTick: (c, _f, who, drained) => {
      if (who !== 'player') {
        c.healPlayer(Math.floor(drained / 2));
        if (drained > 0 && c.player.character === 'vipelierre') c.gainSpark(1); // Vampigraine Scintillante
      } else {
        // Posée par un ennemi : c'est lui qui récupère la moitié des PV drainés
        const src = c.enemies.find((e) => e.uid === c.seedSource && e.hp > 0) ?? c.aliveEnemies()[0];
        if (src) c.healEnemy(src, Math.floor(drained / 2));
      }
    },
  },
};

/** Brûlure : le porteur inflige aussi 25 % de dégâts en moins. */
/** Brûlure / Magma : −25 % de dégâts. Un gardien ou dominant endormi aussi (non cumulable avec la Brûlure ni la Paralysie). */
export const burnMult = (attacker: Fighter) => ((attacker.statuses.brulure ?? 0) > 0 || (attacker.statuses.magma ?? 0) > 0
  || (attacker.sleepResist && ((attacker.statuses.sommeil ?? 0) > 0 || attacker.drowsy) && !(attacker.statuses.paralysie ?? 0) && !(attacker.statuses.tourmente ?? 0)) ? 0.75 : 1);
/** Magma : le porteur subit 25 % de dégâts en plus. */
export const magmaMult = (defender: Fighter) => ((defender.statuses.magma ?? 0) > 0 ? 1.25 : 1);

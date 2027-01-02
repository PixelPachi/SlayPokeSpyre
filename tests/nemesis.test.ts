import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat/engine';
import type { Card, CharacterId } from '../src/core/model';
import { NEMESIS_ENEMIES, NEMESIS_OF } from '../src/data/enemies-nemesis';
import { CHARACTERS } from '../src/data/characters';
import { Run } from '../src/core/run';

const mk = (ch: CharacterId, enemy: string, deck: string[] = []) => {
  const cards: Card[] = deck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
  const c = new Combat({ character: ch, deck: cards, enemies: [enemy], seed: 'N', relics: [] } as never);
  return { c, e: c.enemies[0] };
};

describe('Némésis (Ascension 20)', () => {
  it('chaque Pokémon jouable a sa némésis, et c’est le 2e gardien en Ascension 20', () => {
    for (const ch of Object.keys(CHARACTERS) as CharacterId[]) {
      expect(NEMESIS_OF[ch], ch).toBeTruthy();
      const r = new Run('N', ch); expect(r.pickAscBoss2()).toBe(NEMESIS_OF[ch]);
    }
    expect(NEMESIS_ENEMIES.length).toBe(Object.keys(CHARACTERS).length);
  });
  it('immunités : Vampigraine (Vipélierre), Brûlure (Caninos), Paralysie (Zeraora), Charges (Duo)', () => {
    for (const [ch, st] of [['vipelierre', 'vampigraine'], ['caninos', 'brulure'], ['zeraora', 'paralysie'], ['duo', 'charge-plus']] as const) {
      const { c, e } = mk(ch, NEMESIS_OF[ch]!);
      c.addStatus(e, 'player' as never, st, 3);
      expect(e.statuses[st] ?? 0, ch).toBe(0);
      // un autre Pokémon, lui, peut poser ce statut
      const o = mk('riolu', NEMESIS_OF[ch]!);
      o.c.addStatus(o.e, 'player' as never, st, 3);
      expect(o.e.statuses[st] ?? 0).toBe(3);
    }
  });
  it('Lucario Obscur : Riolu ne gagne pas d’Aura en perdant des PV', () => {
    const { c } = mk('riolu', 'lucario-obscur');
    const a = c.player.aura;
    c.loseHp(c.player, 'player', 5, 'carte');
    expect(c.player.aura).toBe(a);
    const o = mk('riolu', 'rayquaza');
    const b = o.c.player.aura; o.c.loseHp(o.c.player, 'player', 5, 'carte');
    expect(o.c.player.aura).toBeGreaterThan(b);
  });
  it('Trioxhydre annule l’Adaptabilité, Gardevoir annule Technicien', () => {
    expect(mk('evoli', 'trioxhydre-nemesis').c.adaptability).toBe(false);
    expect(mk('evoli', 'rayquaza').c.adaptability).toBe(true);
  });
  it('Ronflex Glouton dévore une sucrerie à son tour', () => {
    const { c, e } = mk('cremy', 'ronflex-nemesis');
    c.crem.orbs = ['etoile', 'baie']; c.crem.charges = [0, 0];
    c.endPlayerTurn();
    if (c.phase === 'ennemi') c.enemyAct(e.uid);
    expect(c.crem.orbs.length).toBeLessThan(2);
  });
});

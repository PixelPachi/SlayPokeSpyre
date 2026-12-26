// Cartes de la Nuit Noire (bonus Dynamax) et du Boss Rush (bonus contre un gardien ou un dominant).
import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { NUIT_CARDS, nuitCards } from '../src/data/cards-nuit';
import { RUSH_CARDS, rushCards } from '../src/data/cards-rush';
import { RELIC_DEFS } from '../src/data/relics';
import type { CharacterId } from '../src/core/model';
import { TOURNOI_ROSTER } from '../src/data/champions';

const fight = (character: CharacterId, defId: string, up: boolean, extra: Record<string, unknown> = {}) => {
  const filler = Array.from({ length: 8 }, (_, i) => ({ uid: 100 + i, defId: 'charge', upgraded: false }));
  const c = new Combat({ character, deck: [{ uid: 1, defId, upgraded: up }, ...filler], enemies: ['rattata', 'rattata'], seed: 'NUIT', hp: 60, maxHp: 80,
    ...(character === 'duo' ? { duoHp: { posipi: 40, negapi: 40 } } : {}), ...extra } as never);
  c.drainEvents();
  const k = [...c.hand, ...c.drawPile].find((x) => x.uid === 1)!;
  if (!c.hand.includes(k)) { c.drawPile.splice(c.drawPile.indexOf(k), 1); c.hand.push(k); }
  c.player.energy = 5;
  return c;
};

describe('Cartes de la Nuit Noire et du Boss Rush', () => {
  it('4 cartes par Pokémon jouable dans chaque série', () => {
    for (const ch of TOURNOI_ROSTER.filter((x) => x !== 'porygon')) { expect(nuitCards(ch), ch).toHaveLength(4); expect(rushCards(ch), ch).toHaveLength(4); }
  });
  for (const d of [...NUIT_CARDS, ...RUSH_CARDS]) for (const up of [false, true]) it(`${d.name}${up ? '+' : ''} se joue (et en Dynamax, contre un gardien)`, () => {
    for (const extra of [{}, { boss: true, dynamax: true }]) {
      const c = fight(d.character as CharacterId, d.id, up, extra);
      if ((extra as { dynamax?: boolean }).dynamax) c.dynamax();
      expect(c.playCard(1, c.enemies[0].uid)).toBe(true);
    }
  });
  it('bonus contre un gardien ou un dominant', () => {
    const a = fight('riolu', 'riolu-br-fureur-de-palkia', false);
    const b = fight('riolu', 'riolu-br-fureur-de-palkia', false, { elite: true });
    a.playCard(1, a.enemies[0].uid); b.playCard(1, b.enemies[0].uid);
    expect(b.player.energy - a.player.energy).toBe(2);
  });
  it('bonus en Dynamax, et le Dynamax qui dure un tour de plus', () => {
    const c = fight('riolu', 'riolu-nn-aura-ecarlate', false, { boss: true, dynamax: true });
    c.dynamax();
    expect(c.dynaTurns).toBe(3);
    c.playCard(1, c.enemies[0].uid);
    expect(c.dynaTurns).toBe(4);
    const n = fight('riolu', 'riolu-nn-aura-ecarlate', false);
    n.playCard(1, n.enemies[0].uid);
    expect(n.dynaTurns).toBe(0);
  });
  it('dégâts en plus contre un Pokémon Dynamax / Gigamax (pas une fois revenu à sa taille normale)', () => {
    const hit = (done: boolean) => {
      const c = fight('riolu', 'riolu-nn-poing-dynamax', false, { enemies: ['ronflex-gigamax'] });
      const e = c.enemies[0];
      e.flags.dynaDone = done ? 1 : 0; e.block = 0;
      const hp = e.hp;
      c.playCard(1, e.uid);
      return hp - e.hp;
    };
    expect(hit(false)).toBeGreaterThan(hit(true));
  });
  it('Champignon Dynamax : objet partagé (Nuit Noire remportée)', () => {
    expect(RELIC_DEFS['champignon-dynamax'].shared).toBe(true);
  });
});

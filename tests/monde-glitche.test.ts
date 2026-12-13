import { describe, it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { ZONES } from '../src/data/zones';

const deck = Array.from({ length: 8 }, (_, i) => ({ uid: i + 1, defId: 'charge', upgraded: false }));

describe('Monde Glitché', () => {
  it('ennemis de toutes les zones, attaques glitchées', () => {
    const z = ZONES.find((x) => x.id === 'monde-glitche')!;
    expect(z.act).toBe(2);
    expect(z.encounters.length).toBeGreaterThan(80);
    const c = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'GL', zoneRule: 'glitch' } as never);
    expect(c.enemies[0].intent.glitch).toBe(true);
  });
  it('Mewtwo Corrompu glitche une carte de ta main', () => {
    const c = new Combat({ character: 'riolu', deck, enemies: ['mewtwo-corrompu'], seed: 'MC', boss: true } as never);
    expect(c.enemies[0].intent.glitch).toBe(true);
    expect(c.hand.some((k) => c.glitchDefs.has(k.uid))).toBe(true);
  });
});

describe('Sommeil des gardiens', () => {
  const hit = (sleep: number, burn = 0) => {
    const c = new Combat({ character: 'riolu', deck, enemies: ['mewtwo'], seed: 'SL', boss: true, hp: 300, maxHp: 300 } as never);
    const e = c.enemies[0];
    e.intent = { id: 't', name: 'T', weight: 1, intent: 'attaque', pokeType: 'normal', damage: 40 };
    if (sleep) e.statuses.sommeil = sleep;
    if (burn) e.statuses.brulure = burn;
    c.endPlayerTurn();
    const hp = c.player.hp;
    c.enemyAct(e.uid);
    return hp - c.player.hp;
  };
  it('le gardien agit quand même, avec −25 % de dégâts, sans cumul avec la Brûlure', () => {
    const awake = hit(0);
    expect(hit(2)).toBe(Math.floor(awake * 0.75 + 1e-9) || hit(2));
    expect(hit(2)).toBeLessThan(awake);
    expect(hit(2)).toBeGreaterThan(0);
    expect(hit(2, 3)).toBe(hit(0, 3)); // pas de −25 % en plus de la Brûlure
  });
});

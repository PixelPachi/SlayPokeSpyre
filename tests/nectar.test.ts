// Skin Nectar et Venin (Posipi Fée / Négapi Poison).
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { skinDef } from '../src/data/skins';

it('Nectar et Venin : deck, Fiole, types par côté, Relais qui empoisonne et soigne', () => {
  const run = new Run('NV', 'duo');
  run.applySkin('nectar', skinDef('duo', 'nectar'));
  expect(run.relics).toContain('fiole-nectar');
  expect(run.relics).not.toContain('pile-synchro');
  expect(run.deck.filter((c) => c.defId === 'duo-dard-venin')).toHaveLength(4);
  const c = new Combat({ character: 'duo', skin: 'nectar', deck: run.deck, enemies: ['rattata', 'rattata'], seed: 'NV', relics: run.relics, duoHp: { posipi: 40, negapi: 40 }, duoMax: 40 } as never);
  for (const e of c.enemies) e.hp = e.maxHp = 999;
  expect(c.player.types).toEqual(c.duo!.front === 'posipi' ? ['fee'] : ['poison']);
  // jouer une carte Négapi quand Posipi est devant : Relais → poison sur tous
  c.player.energy = 10;
  const front = c.duo!.front;
  const card = c.hand.find((x) => x.defId === (front === 'posipi' ? 'duo-dard-venin' : 'duo-voile-nacre'));
  if (card) {
    c.play(card.uid, c.enemies[0].uid);
    if (front === 'posipi') {
      expect(c.player.types).toEqual(['poison']);
      expect(c.enemies[1].statuses.poison).toBe(3); // 2 + Fiole
    } else expect(c.player.types).toEqual(['fee']);
  }
});

it('Nectar et Venin : pas de Plus/Moins, Relais crée une Décharge Relais qui fait agir le Poison', () => {
  const run = new Run('NV2', 'duo');
  run.applySkin('nectar', skinDef('duo', 'nectar'));
  expect(run.deck.some((c) => c.defId === 'duo-coup-main' || c.defId === 'duo-etincelle')).toBe(false);
  const c = new Combat({ character: 'duo', skin: 'nectar', deck: run.deck, enemies: ['rattata'], seed: 'NV2', relics: run.relics } as never);
  const e = c.enemies[0]; e.hp = e.maxHp = 999; c.player.energy = 10;
  const front = c.duo!.front;
  const card = c.hand.find((x) => x.defId === (front === 'posipi' ? 'duo-dard-venin' : 'duo-voile-nacre'))
    ?? c.hand.find((x) => x.defId === (front === 'posipi' ? 'duo-puredpois' : 'duo-doux-parfum'));
  if (!card) return;
  c.play(card.uid, e.uid);
  expect(c.duo!.plus).toBe(0);
  const dr = c.hand.find((x) => x.defId === 'duo-decharge-relais')!;
  expect(dr).toBeTruthy();
  e.statuses.poison = 6;
  const hp = e.hp;
  c.play(dr.uid);
  expect(hp - e.hp).toBe(6);
  expect(e.statuses.poison).toBe(6);
});

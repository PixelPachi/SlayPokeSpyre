// Gardiens en duo (Bois Clématis) : Lumivole soutient Muciole ; Reshiram, gardien possible de la Tour Dragospire.
import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { ZONES } from '../src/data/zones';

describe('gardiens possibles', () => {
  it('Lumivole donne sa Protection à Muciole', () => {
    const c = new Combat({ character: 'riolu', deck: [], enemies: ['muciole', 'lumivole'], seed: 'DUO', relics: [] } as never);
    const [mu, lu] = c.enemies;
    lu.intent = { id: 'mur-lumiere', name: 'Mur Lumière', weight: 1, intent: 'defense', ally: true, block: 12 } as never;
    mu.intent = { id: 'lumiqueue', name: 'Lumiqueue', weight: 1, intent: 'boost' } as never;
    c.endPlayerTurn();
    c.enemyAct(lu.uid);
    expect(mu.block).toBeGreaterThan(0);
    expect(lu.block).toBe(0);
  });
  it('le gardien du Bois Clématis peut être le duo, celui de Dragospire Reshiram', () => {
    const seen = { duo: false, reshiram: false };
    for (let i = 0; i < 40; i++) {
      const r = new Run('s' + i, 'riolu');
      r.zone = ZONES.find((z) => z.id === 'bois-clematis')!;
      if (r.bossId === 'muciole+lumivole') seen.duo = true;
      r.zone = ZONES.find((z) => z.id === 'tour-dragospire')!;
      if (r.bossId === 'reshiram') seen.reshiram = true;
    }
    expect(seen).toEqual({ duo: true, reshiram: true });
  });
});

describe('Duo : PV max individuels', () => {
  it('Baie Grena / PV Plus : seul celui qui la prend gagne les PV max ; les pertes restent partagées', () => {
    const run = new Run('DUOMAX', 'duo');
    const base = run.duoMaxOf('posipi');
    expect(run.duoMaxOf('negapi')).toBe(base);
    run.duoGainMax('negapi', 3);
    expect(run.duoMaxOf('negapi')).toBe(base + 3);
    expect(run.duoMaxOf('posipi')).toBe(base);
    run.addRelic('pv-plus');
    expect(run.duoMaxOf('posipi')).toBe(base + 14);
    run.setRelicOwner('pv-plus', 'negapi');
    expect(run.duoMaxOf('posipi')).toBe(base);
    expect(run.duoMaxOf('negapi')).toBe(base + 17);
    run.maxHp -= 6; // perte d'événement : partagée
    expect(run.duoMaxOf('posipi')).toBe(base - 3);
    expect(run.duoMaxOf('negapi')).toBe(base + 14);
  });
});

it('Baie Grena en combat : seul celui de devant gagne les PV max', () => {
  const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'duo-eclair', upgraded: false }));
  const c = new Combat({ character: 'duo', deck, enemies: ['rattata'], seed: 'G', hp: 80, maxHp: 80, duoHp: { posipi: 40, negapi: 40 } } as never);
  const front = c.duo!.front, back = front === 'posipi' ? 'negapi' : 'posipi';
  c.useBerry('Grena', { maxHp: 3 });
  expect(c.player.maxHp).toBe(43);
  expect(c.duo!.maxes[back]).toBe(40);
});

it('Ligoté infligé au joueur : 2 cumuls au maximum', () => {
  const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'charge', upgraded: false }));
  const c = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'L', hp: 70, maxHp: 70 } as never);
  c.addStatus(c.player, 'player', 'ligote', 1);
  c.addStatus(c.player, 'player', 'ligote', 3);
  expect(c.player.statuses.ligote).toBe(2);
});

it('Court-circuit : Charge + puis Charge − font exploser l’ennemi (3 dégâts par charge)', () => {
  const deck = ['duo-polarite-plus', 'duo-polarite-moins', 'duo-reaction-en-chaine', 'duo-polarite-plus'].map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
  const c = new Combat({ character: 'duo', deck, enemies: ['rattata'], seed: 'CC', relics: [] } as never);
  c.hand = [...deck]; c.drawPile = []; c.player.energy = 9;
  const e = c.enemies[0]; e.hp = e.maxHp = 300; e.statuses = {}; e.block = 0;
  c.playCard(1, e.uid);
  expect(e.statuses['charge-plus']).toBe(2);
  c.playCard(2, e.uid);
  expect(300 - e.hp).toBe(12);
  expect(e.statuses['charge-plus'] ?? 0).toBe(0);
  c.playCard(4, e.uid);
  c.playCard(3);
  expect(300 - e.hp).toBe(20); // entrée en scène de Posipi (2) + Réaction en Chaîne : explosion forcée (2 charges, 6)
});


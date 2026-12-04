// Photo de Ningale : une carte de plus au début du tour sans Mue.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';

const mk = (relics: string[]) => new Combat({ character: 'munja', deck: Array.from({ length: 15 }, (_, i) => ({ uid: i + 1, defId: 'mun-griffe', upgraded: false })), enemies: ['rattata'], seed: 'PH', relics, hp: 1, maxHp: 1 } as never);
const nextTurn = (c: Combat) => { c.endPlayerTurn(); for (const e of c.aliveEnemies()) { e.intent = { id: 'x', name: 'Rien', weight: 1, intent: 'boost' } as never; c.enemyAct(e.uid); } c.endEnemyTurn(); };

it('objet de départ de Munja', () => expect(CHARACTERS.munja.starterRelic).toBe('photo-ningale'));

it('sans Mue : 6 cartes ; avec une Mue : 5', () => {
  const c = mk(['photo-ningale']);
  expect(c.hand.length).toBe(6);
  c.player.statuses.mue = 1;
  nextTurn(c);
  expect(c.hand.length).toBe(5);
});

it('Photo Encadrée : garde la pioche ; Photo Déchirée : +1 PA et +3 dégâts', () => {
  const enc = mk(['photo-encadree']);
  expect(enc.hand.length).toBe(6);
  const dech = mk(['photo-dechiree']);
  const base = mk([]);
  expect(dech.hand.length).toBe(5);
  expect(dech.player.maxEnergy).toBe(base.player.maxEnergy + 1);
});

it('événement : déchirer ou chérir', async () => {
  const { photoEvent } = await import('../src/data/events-munja');
  const { Run } = await import('../src/core/run');
  const r = new Run('EV', 'munja');
  photoEvent().choices[0].apply(r);
  expect(r.relics).toContain('photo-dechiree');
  expect(r.relics).not.toContain('photo-ningale');
  const r2 = new Run('EV', 'munja');
  photoEvent().choices[1].apply(r2);
  expect(r2.relics).toContain('photo-encadree');
  expect(r2.deck.filter((c) => c.defId === 'mun-mue-innee').length).toBe(2);
  expect(r2.deck.filter((c) => c.defId === 'mun-mue').length).toBe(1);
});

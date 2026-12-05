// Munja : 1 PV, Garde Mystik, Mue, Faux-Chage, Dépit, Éclosion Fantôme, Ceinture Force à usage unique.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';
import { Run, hasRecoil } from '../src/core/run';
import { cardDef } from '../src/data/cards';

const mk = (ids: string[], relics: string[] = []) => {
  const deck = ids.map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'munja', deck, enemies: ['rattata'], seed: 'MUN', relics, hp: 1, maxHp: 1 } as never);
  c.player.energy = 9;
  for (const e of c.enemies) { e.hp = e.maxHp = 100; e.statuses = {}; }
  c.drainEvents();
  const take = (id: string) => { const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id && !c.discardPile.includes(x) && !c.exhaustPile.includes(x))!; c.drawPile = c.drawPile.filter((x) => x !== k); if (!c.hand.includes(k)) c.hand.push(k); return k; };
  return { c, take };
};
const filler = Array(8).fill('mun-griffe');

it('deck de départ : 3 Griffe, 3 Mue, 2 Faux-Chage, 2 Dépit ; 1 PV', () => {
  expect(CHARACTERS.munja.starterDeck).toHaveLength(10);
  expect(CHARACTERS.munja.maxHp).toBe(1);
});

it('ses PV max restent à 1 et les pertes de PV hors combat ne lui coûtent rien', () => {
  const r = new Run('MUN', 'munja');
  r.maxHp += 10; r.hp += 10;
  expect([r.hp, r.maxHp]).toEqual([1, 1]);
  r.hp -= 15;
  expect(r.hp).toBe(1);
});

it('Garde Mystik : pas de perte de PV hors attaque (statut)', () => {
  const { c } = mk(filler);
  c.player.statuses.poison = 5;
  c.endPlayerTurn(); for (const e of c.aliveEnemies()) { e.intent = { id: 'x', name: 'Rien', weight: 1, intent: 'boost' } as never; c.enemyAct(e.uid); } c.endEnemyTurn();
  expect(c.player.hp).toBe(1);
  expect(c.phase).toBe('joueur');
});

it('Mue : un cumul par coup qui passe la Protection, rien consommé si la Protection suffit', () => {
  const { c } = mk(filler);
  const e = c.enemies[0];
  c.player.statuses.mue = 3;
  c.player.block = 100;
  c.dealDamage(c.player, 'player', 10, 'normal');
  expect(c.player.statuses.mue).toBe(3);
  c.player.block = 0;
  c.dealDamage(c.player, 'player', 10, 'normal');
  c.dealDamage(c.player, 'player', 10, 'normal');
  expect(c.player.statuses.mue).toBe(1);
  expect(c.player.hp).toBe(1);
  void e;
});

it('Faux-Chage ne met pas K.O.', () => {
  const { c, take } = mk(['mun-faux-chage', ...filler]);
  const e = c.enemies[0]; e.hp = 5;
  c.play(take('mun-faux-chage').uid, e.uid);
  expect(e.hp).toBe(1);
});

it('Dépit : Protection = moitié des dégâts annoncés (rien si la cible n’attaque pas)', () => {
  const { c, take } = mk(['mun-depit', 'mun-depit', ...filler]);
  const e = c.enemies[0];
  e.intent = { id: 'p', name: 'Armure', weight: 1, intent: 'defense', block: 18 } as never;
  c.play(take('mun-depit').uid, e.uid);
  expect(c.player.block).toBe(0);
  e.intent = { id: 'a', name: 'Charge', weight: 1, intent: 'attaque', damage: 8, hits: 2 } as never;
  const per = c.previewIntentDamage(e)!;
  c.play(take('mun-depit').uid, e.uid);
  expect(c.player.block).toBe(Math.floor(per * 2 / 2));
});

it('Ceinture Force : sauve à 1 PV puis disparaît', () => {
  const { c } = mk(filler, ['ceinture-force']);
  c.dealDamage(c.player, 'player', 10, 'normal');
  expect(c.player.hp).toBe(1);
  expect(c.consumedRelics).toContain('ceinture-force');
  c.dealDamage(c.player, 'player', 10, 'normal');
  expect(c.player.hp).toBe(0);
});

it('Éclosion Fantôme : une Mue au début de chaque tour', () => {
  const { c, take } = mk(['mun-eclosion-fantome', ...filler]);
  c.play(take('mun-eclosion-fantome').uid);
  c.endPlayerTurn(); for (const e of c.aliveEnemies()) { e.intent = { id: 'x', name: 'Rien', weight: 1, intent: 'boost' } as never; c.enemyAct(e.uid); } c.endEnemyTurn();
  expect(c.player.statuses.mue).toBe(1);
});

it('aucune carte à recul ne lui est proposée', () => {
  const r = new Run('MUN2', 'munja');
  for (let i = 0; i < 40; i++) for (const id of r.cardChoices('boss')) expect(hasRecoil(cardDef(id.replace(/^chroma:/, '')))).toBe(false);
});

it('Munja se débloque par une victoire à 1 PV (succès « Sur le fil »)', async () => {
  const { playableCharacters } = await import('../src/core/save');
  expect(playableCharacters({} as never)).not.toContain('munja');
  expect(playableCharacters({ achievements: { kamikaze: 1 } } as never)).toContain('munja');
  expect(playableCharacters({ characters: ['munja'] } as never)).toContain('munja');
});

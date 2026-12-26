// Quelorior : Gribouille copie la capacité de l'ennemi ciblé ; la copie rejoint le deck de la run.
import { describe, expect, it } from 'vitest';
import { Combat, makeDeck } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';
import { cardDef } from '../src/data/cards';
import { cardText } from '../src/ui/labels';
import { Run } from '../src/core/run';
import { ENEMY_DEFS } from '../src/data/enemies';
import { copyId } from '../src/data/copies';

const mk = (ids: string[]) => {
  const c = new Combat({ character: 'quelorior', deck: makeDeck(CHARACTERS.quelorior.starterDeck), enemies: ['rattatac'], seed: 'QUEL', relics: [] });
  c.drainEvents(); c.player.energy = 9;
  c.hand = makeDeck(ids).map((x, i) => ({ ...x, uid: 700 + i }));
  return c;
};

describe('Quelorior', () => {
  it('deck de départ : seulement des Gribouille, et le Pinceau', () => {
    const d = CHARACTERS.quelorior.starterDeck;
    expect(d.every((x) => x === 'quel-gribouille')).toBe(true);
    expect(CHARACTERS.quelorior.starterRelic).toBe('pinceau');
    expect(cardDef('quel-gribouille').cost).toBe(0);
  });
  it('copies : 1 PA, 2 PA pour une capacité signature ; Pinceau : 3 PA au plus et 5 Protection sans bouclier', () => {
    const sig = Object.entries(ENEMY_DEFS).flatMap(([id, e]) => e.moves.filter((m) => m.signature).map((m) => copyId(id, m.id)))[0];
    const norm = Object.entries(ENEMY_DEFS).flatMap(([id, e]) => e.moves.filter((m) => !m.signature).map((m) => copyId(id, m.id)))[0];
    expect(cardDef(sig).cost).toBe(2);
    expect(cardDef(norm).cost).toBe(1);
    const c = new Combat({ character: 'quelorior', deck: [1, 2].map((uid) => ({ uid, defId: 'quel-gribouille', upgraded: false })), enemies: ['rattata'], seed: 'PIN', relics: ['pinceau', 'orbe-adamant'] } as never);
    expect(c.player.maxEnergy).toBe(3);
    c.player.block = 0;
    c.endPlayerTurn();
    expect(c.player.block).toBe(5);
  });
  it('Gribouille copie la capacité préparée par la cible', () => {
    const c = mk(['quel-gribouille']);
    const e = c.aliveEnemies()[0];
    const intent = e.intent!.id;
    c.play(700, e.uid);
    expect(c.copiedCards).toEqual([`copie:rattatac:${intent}`]);
    const copy = cardDef(c.copiedCards[0]);
    expect(copy.name).toBe(e.intent!.name);
    expect(c.discardPile.some((x) => x.defId === c.copiedCards[0])).toBe(true);
    expect(cardText(copy, null, null).length).toBeGreaterThan(0);
  });
  it('Gribouille+ enchante la copie', () => {
    const c = mk(['quel-gribouille']);
    c.hand[0].upgraded = true;
    c.play(700, c.aliveEnemies()[0].uid);
    expect(c.copiedCards[0].startsWith('ench:')).toBe(true);
    expect(cardDef(c.copiedCards[0]).enchant).toBeTruthy();
  });
  it('la copie se joue et s’améliore', () => {
    const id = 'copie:rattatac:morsure';
    const d = cardDef(id), u = cardDef(id, true);
    const base = ENEMY_DEFS.rattatac.moves.find((m) => m.id === 'morsure')!.damage!;
    expect(d.effects[0]).toMatchObject({ kind: 'degats', amount: base });
    expect((u.effects[0] as { amount: number }).amount).toBeGreaterThan(base);
    const c = mk([]);
    c.hand = [{ uid: 1, defId: id, upgraded: false }];
    const e = c.aliveEnemies()[0], before = e.hp + e.block;
    c.play(1, e.uid);
    expect(e.hp + e.block).toBeLessThan(before);
  });
  it('ses récompenses sont des cartes neutres', () => {
    const run = new Run('QUELRUN', 'quelorior');
    const ids = run.cardChoices('combat');
    expect(ids).toHaveLength(3);
    for (const id of ids) expect(['normal', 'quelorior']).toContain(cardDef(id).character);
  });
});

describe('Quelorior : signatures copiées renforcées', () => {
  it('Poudre d’Écailles copiée garde la Paralysie du boss (signatures copiées moins fortes)', () => {
    const d = cardDef(copyId('charmillon', 'poudre-ecailles'));
    const st = d.effects.find((e) => e.kind === 'statut') as { stacks: number };
    expect(st.stacks).toBe(1);
  });
});

describe('Quelorior : pas de nouvelles cartes', () => {
  it('refuse les nouvelles cartes, accepte copies et doubles ; copies -Attaque/-Défense épuisées', () => {
    const run = new Run('NOC', 'quelorior');
    const n = run.deck.length;
    run.addCard('griffe');
    expect(run.deck.length).toBe(n);
    run.addCard('quel-gribouille');
    expect(run.deck.length).toBe(n + 1);
    const id = Object.entries(ENEMY_DEFS).flatMap(([eid, e]) => e.moves.filter((m) => m.playerStatus?.status === 'attaque' && m.playerStatus.stacks < 0).map((m) => copyId(eid, m.id)))[0];
    run.addCard(id);
    expect(run.deck.length).toBe(n + 2);
    expect(cardDef(id).keywords).toContain('epuisee');
    expect(run.noCardGain).toBe(true);
    expect(new Run('NOC', 'riolu').noCardGain).toBe(false);
  });
});

describe('Copies spéciales', () => {
  it('Jackpot copié : dégâts selon les ₽ ; Puissance Cachée copiée : type tiré à la pioche', async () => {
    const jp = cardDef(copyId('persian-rocket', 'jackpot-persian'));
    const d = jp.effects.find((e) => e.kind === 'degats') as { parArgent?: number };
    expect(d.parArgent).toBe(3);
    const pc = cardDef(copyId('zarbi-a', 'puissance-cachee'));
    expect(pc.typeHasard).toBe(true);
    const deck = Array.from({ length: 6 }, (_, i) => ({ uid: i + 1, defId: copyId('zarbi-a', 'puissance-cachee'), upgraded: false }));
    const c = new Combat({ character: 'quelorior', deck, enemies: ['rattata'], seed: 'PC', relics: [] } as never);
    expect(c.hand.every((k) => c.rolledTypes.has(k.uid))).toBe(true);
  });
});

it('une carte Rêve garde l’illustration de la carte imitée', async () => {
  const { renderCard } = await import('../src/ui/card');
  const deck = [{ uid: 1, defId: 'mew-griffe-onirique', upgraded: false }, ...Array.from({ length: 6 }, (_, i) => ({ uid: i + 2, defId: 'mew-repos-onirique', upgraded: false }))];
  const c = new Combat({ character: 'mew', skin: 'onirique', deck, enemies: ['rattata'], seed: 'RV', relics: [] } as never);
  c.dreamUids.add(1);
  const d = c.def({ uid: 1, defId: 'mew-griffe-onirique', upgraded: false });
  expect(d.name).toContain('(Rêve)');
  const html = renderCard(d);
  const ref = renderCard(cardDef('mew-griffe-onirique'));
  const img = (h: string) => /class="card-art"><img src="([^"]+)"/.exec(h)?.[1];
  expect(img(ref)).toBeTruthy();
  expect(img(html)).toBe(img(ref));
}, 120000);

it('copies qui touchent tous les ennemis : le statut s’applique à chacun (Toile Toxique, Blizzard)', () => {
  for (const [enemy, move, st] of [['migalos', 'toile-toxique', 'poison'], ['artikodin', 'blizzard', 'gel']] as const) {
    const d = cardDef(copyId(enemy, move));
    expect(d.target).toBe('tous');
    expect(d.effects.some((e) => e.kind === 'statut' && e.status === st && e.on === 'tous'), move).toBe(true);
    const deck = [{ uid: 1, defId: copyId(enemy, move), upgraded: false }, ...Array.from({ length: 6 }, (_, i) => ({ uid: i + 2, defId: 'charge', upgraded: false }))];
    const c = new Combat({ character: 'quelorior', deck, enemies: ['rattata', 'rattata'], seed: 'TT', relics: [] } as never);
    const card = [...c.hand, ...c.drawPile].find((k) => k.uid === 1)!;
    c.hand = [card]; c.player.energy = 5;
    for (const e of c.enemies) { e.hp = e.maxHp = 300; }
    c.play(1);
    for (const e of c.enemies) expect(e.statuses[st] ?? 0, `${move} ${st}`).toBeGreaterThan(0);
  }
});

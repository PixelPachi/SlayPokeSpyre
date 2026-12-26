// Tournoi des Champions : tirage, decks des champions, IA qui joue ses cartes, déblocages.
import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { championEnemies, TOURNOI_ROSTER, TOURNOI_ROUNDS } from '../src/data/champions';
import { championDecks, championSetup, drawFoes } from '../src/core/tournoi';
import { Rng } from '../src/core/rng';
import { TOURNOI_CARDS, championCards } from '../src/data/cards-tournoi';
import { cardDef } from '../src/data/cards';
import { RELIC_DEFS } from '../src/data/relics';
import { championRelic } from '../src/core/save';
import { CHARACTERS } from '../src/data/characters';

describe('Tournoi des Champions', () => {
  it('7 adversaires différents, jamais soi-même, le Champion en titre a un skin', () => {
    for (let i = 0; i < 30; i++) {
      const foes = drawFoes(new Rng('t' + i), 'riolu');
      expect(foes).toHaveLength(TOURNOI_ROUNDS.length);
      expect(new Set(foes.map((f) => f.character)).size).toBe(foes.length);
      expect(foes.some((f) => f.character === 'riolu')).toBe(false);
      expect(foes[6].skin).toBeTruthy();
      expect(foes[6].skin).not.toBe('shiny');
    }
  });
  it('chaque champion a un deck jouable et joue ses cartes pendant plusieurs tours', () => {
    for (const ch of TOURNOI_ROSTER) for (const round of [0, 3, 6]) {
      const decks = championDecks('S', round, { character: ch });
      for (const d of decks) expect(d.length).toBeGreaterThanOrEqual(6);
      const run = new Run('S' + ch, 'riolu');
      const setup = championSetup('S', round, { character: ch }, run.deck, { name: 'Riolu', sprite: 'x.png' });
      const c = new Combat({ character: 'riolu', deck: run.deck, enemies: championEnemies(ch), seed: `T${ch}${round}`, relics: [], hp: 999, maxHp: 999, champion: setup } as never);
      expect(c.enemies[0].maxHp).toBeGreaterThan(20);
      let acted = 0;
      for (let t = 0; t < 6 && c.player.hp > 0; t++) {
        for (const e of c.enemies) if (e.intent.mirrorOf || e.intent.id === 'bebe-champion') acted++;
        c.endPlayerTurn();
        for (const e of c.enemies) c.enemyAct(e.uid);
        c.endEnemyTurn();
      }
      expect(acted, `${ch} ${round}`).toBeGreaterThan(0);
    }
  });
  it('le dernier vainqueur devient le Champion en titre, avec le deck de sa run', () => {
    const deck = [...Array(6)].map(() => ({ defId: 'riolu-ch-direct', upgraded: true }));
    const foes = drawFoes(new Rng('h'), 'mew', { character: 'riolu', skin: 'magma', deck });
    expect(foes[6]).toMatchObject({ character: 'riolu', skin: 'magma', former: true });
    expect(foes.slice(0, 6).some((f) => f.character === 'riolu')).toBe(false);
    const d = championDecks('S', 6, foes[6]);
    expect(d[0].filter((k) => k.defId === 'riolu-ch-direct')).toHaveLength(6);
  });
  it('Gribouille (Quelorior) rejoue la dernière carte jouée pendant le tour', () => {
    const run = new Run('G', 'riolu');
    const setup = championSetup('G', 2, { character: 'quelorior' }, run.deck);
    const c = new Combat({ character: 'riolu', deck: run.deck, enemies: championEnemies('quelorior'), seed: 'G', relics: [], hp: 999, maxHp: 999, champion: setup } as never);
    const e = c.enemies[0];
    expect((e.extraIntents ?? []).some((m) => m.id === 'gribouille-champion')).toBe(true);
    const k = c.hand.find((x) => x.defId === 'ruse' || x.defId.includes('ruse')) ?? c.hand[0];
    c.playCard(k.uid, e.uid);
    c.endPlayerTurn();
    c.enemyAct(e.uid);
    const names = c.drainEvents().filter((x: { type: string }) => x.type === 'enemy-move').map((x) => (x as { name?: string }).name);
    expect(names.some((n: string | undefined) => n?.startsWith('Gribouille'))).toBe(true);
  });
  it('chaque skin de champion joue sans erreur', () => {
    const skins: Record<string, string[]> = { riolu: ['shiny', 'magma', 'primordial', 'feerique'], vipelierre: ['alchimiste', 'tisserand'], kangourex: ['oceanique', 'dragon'], caninos: ['lanterne', 'hisui'], mew: ['onirique', 'glitch'], duo: ['nectar'], mime: ['galar'], munja: ['ningale', 'noel'], evoli: ['eclipse'], zorua: ['zhisui'], quelorior: ['flambeur', 'tag'] };
    for (const [ch, list] of Object.entries(skins)) for (const skin of list) {
      const run = new Run('K', 'riolu');
      const setup = championSetup('K', 5, { character: ch as never, skin }, run.deck);
      const c = new Combat({ character: 'riolu', deck: run.deck, enemies: championEnemies(ch as never), seed: `K${skin}`, relics: [], hp: 999, maxHp: 999, money: 50, champion: setup } as never);
      for (let t = 0; t < 7; t++) { c.endPlayerTurn(); for (const e of c.aliveEnemies()) c.enemyAct(e.uid); c.endEnemyTurn(); if (t === 3) for (const e of c.enemies) e.hp = Math.floor(e.maxHp / 3); }
      expect(c.player.hp, `${ch} ${skin}`).toBeLessThan(999);
    }
  });
  it('Gribouille du joueur sur un champion copie la vraie carte annoncée', () => {
    const run = new Run('Q', 'quelorior');
    const setup = championSetup('Q', 2, { character: 'riolu' }, run.deck);
    const c = new Combat({ character: 'quelorior', deck: [{ uid: 1, defId: 'quel-gribouille', upgraded: false }], enemies: championEnemies('riolu'), seed: 'Q', relics: [], champion: setup } as never);
    const e = c.enemies[0];
    const want = e.intent.mirrorOf;
    expect(want).toBeTruthy();
    c.playCard(1, e.uid);
    expect(c.copiedCards.at(-1)).toBe(`copie:carte:${want}`);
    expect(cardDef(c.copiedCards.at(-1)!).name.replace('+', '')).toBe(cardDef(want!).name);
  });
  it('M. Mime champion pose de vrais murs', () => {
    let walls = 0;
    for (let s = 0; s < 6; s++) {
      const run = new Run('W' + s, 'riolu');
      const setup = championSetup('W' + s, 3, { character: 'mime' }, run.deck);
      const c = new Combat({ character: 'riolu', deck: run.deck, enemies: championEnemies('mime'), seed: 'W' + s, relics: [], hp: 999, maxHp: 999, champion: setup } as never);
      for (let t = 0; t < 5; t++) { c.endPlayerTurn(); for (const e of c.aliveEnemies()) c.enemyAct(e.uid); if ((c.enemies[0].statuses['mur-protection'] ?? 0) > 0 || (c.enemies[0].statuses['mur-lumiere'] ?? 0) > 0) walls++; c.endEnemyTurn(); }
    }
    expect(walls).toBeGreaterThan(0);
  });
  it('les champions posent leurs météos et terrains, et le Duo partage sa Protection', () => {
    let field = 0, shared = 0;
    for (let s = 0; s < 24; s++) for (const ch of ['vipelierre', 'duo', 'kangourex', 'caninos'] as const) {
      const run = new Run('M' + s, 'riolu');
      const setup = championSetup('M' + s, 4, { character: ch }, run.deck);
      const c = new Combat({ character: 'riolu', deck: run.deck, enemies: championEnemies(ch), seed: `M${ch}${s}`, relics: [], hp: 999, maxHp: 999, champion: setup } as never);
      for (let t = 0; t < 6; t++) {
        c.endPlayerTurn();
        for (const e of c.aliveEnemies()) {
          const moves = [e.intent, ...(e.extraIntents ?? [])];
          const blocks = ch === 'duo' && moves.some((m) => (m.block ?? 0) > 0);
          const other = c.enemies.find((o) => o.uid !== e.uid);
          const before = other?.block ?? 0;
          c.enemyAct(e.uid);
          if (blocks && other && other.hp > 0 && other.block > before) shared++;
          if (moves.some((m) => m.meteo) && (c.weather || c.terrain)) field++;
        }
        c.endEnemyTurn();
      }
    }
    expect(field).toBeGreaterThan(0);
    expect(shared).toBeGreaterThan(0);
  });
  it('4 cartes et un Ruban par Pokémon', () => {
    for (const ch of TOURNOI_ROSTER.filter((x) => x !== 'porygon')) { // Porygon n'a pas de cartes à lui
      expect(championCards(ch)).toHaveLength(4);
      for (const id of championCards(ch)) expect(cardDef(id).character).toBe(ch);
      expect(RELIC_DEFS[championRelic(ch)!]?.owner).toBe(ch);
    }
    expect(TOURNOI_CARDS).toHaveLength(56);
    expect(TOURNOI_ROSTER).toHaveLength(Object.keys(CHARACTERS).length); // tous les personnages jouables
  });
});

it('Rubans de Champion : seul leur Pokémon peut les obtenir, même tous débloqués', async () => {
  const { allRelics } = await import('../src/data/relics');
  const all = allRelics().map((r) => r.id);
  const rubans = allRelics().filter((r) => r.champion);
  for (const ch of Object.keys(CHARACTERS) as (keyof typeof CHARACTERS)[]) {
    const r = new Run('rb', ch, undefined, all);
    r.sharedRelics = all;
    for (const x of rubans) if (x.owner !== ch) expect(r.relicPool(), `${ch} : ${x.id}`).not.toContain(x.id);
  }
});

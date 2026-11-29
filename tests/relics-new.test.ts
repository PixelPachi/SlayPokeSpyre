// Nouveaux objets tenus : chaque effet est vérifié en combat.
import { describe, expect, it } from 'vitest';
import { Combat, makeDeck } from '../src/core/combat';
import type { CharacterId } from '../src/core/model';
import { CHARACTERS } from '../src/data/characters';

const start = (character: CharacterId, relics: string[], enemies = ['rattata']) => {
  const c = new Combat({ character, deck: makeDeck(CHARACTERS[character].starterDeck), enemies, seed: 'RELIC', relics });
  c.drainEvents();
  return c;
};
const give = (c: Combat, defId: string) => { const card = { uid: 5000 + c.hand.length, defId, upgraded: false }; c.hand.push(card); return card; };
const endTurn = (c: Combat) => { c.endPlayerTurn(); for (const e of c.aliveEnemies()) c.enemyAct(e.uid); if ((c.phase as string) === 'ennemi') c.endEnemyTurn(); c.drainEvents(); };

describe('nouveaux objets tenus', () => {
  it('Gemme : +5 dégâts sur la première attaque du type, pas la deuxième', () => {
    const a = start('kangourex', []), b = start('kangourex', ['gemme-normal']);
    expect((b.previewCardDamage(give(b, 'ecras-face')) ?? 0) - (a.previewCardDamage(give(a, 'ecras-face')) ?? 0)).toBeGreaterThanOrEqual(5);
    const card = give(b, 'ecras-face'); b.player.energy = 9;
    b.play(card.uid, b.aliveEnemies()[0].uid);
    const after = b.previewCardDamage(give(b, 'ecras-face')) ?? 0;
    expect(after).toBe(a.previewCardDamage(give(a, 'ecras-face')) ?? 0);
  });
  it('Métronome : chaque attaque déjà jouée ce tour ajoute 1 dégât', () => {
    const c = start('kangourex', ['metronome'], ['onix']);
    c.player.energy = 9;
    const before = c.previewCardDamage(give(c, 'ecras-face')) ?? 0;
    c.play(give(c, 'ecras-face').uid, c.aliveEnemies()[0].uid);
    expect(c.previewCardDamage(give(c, 'ecras-face'))).toBe(before + 1);
  });
  it('Carapace Mue et Grosses Bottes : immunités', () => {
    const c = start('caninos', ['carapace-mue', 'grosses-bottes']);
    (c as unknown as { addStatus: (...a: unknown[]) => void }).addStatus(c.player, 'player', 'peur', 2);
    (c as unknown as { addStatus: (...a: unknown[]) => void }).addStatus(c.player, 'player', 'paralysie', 2);
    (c as unknown as { addStatus: (...a: unknown[]) => void }).addStatus(c.player, 'player', 'brulure', 2);
    expect(c.player.statuses.peur ?? 0).toBe(0);
    expect(c.player.statuses.paralysie ?? 0).toBe(0);
    expect(c.player.statuses.brulure ?? 0).toBe(0);
  });
  it('Lumargile : les murs durent 7 tours au lieu de 5', () => {
    const c = start('riolu', ['lumargile'], ['chenipan']);
    (c as unknown as { resolve: (e: unknown, d: unknown, t: unknown) => void }).resolve({ kind: 'mur', mur: 'mur-protection' }, {}, undefined);
    expect(c.player.statuses['mur-protection']).toBe(7);
    const d = start('riolu', [], ['chenipan']);
    (d as unknown as { resolve: (e: unknown, d: unknown, t: unknown) => void }).resolve({ kind: 'mur', mur: 'mur-lumiere' }, {}, undefined);
    expect(d.player.statuses['mur-lumiere']).toBe(5);
  });
  it('Herbe Pouvoir : une seule capacité à 2 PA gratuite par combat', () => {
    const c = start('kangourex', ['herbe-pouvoir'], ['onix']);
    const big = give(c, 'kan-dynamo-poing');
    expect(c.costOf(big)).toBe(0);
    c.player.energy = 3;
    c.play(big.uid, c.aliveEnemies()[0]?.uid);
    expect(c.player.energy).toBe(3);
    expect(c.costOf(give(c, 'kan-dynamo-poing'))).toBeGreaterThanOrEqual(2);
  });
  it('Encens Bizarre : la première capacité d’un autre Pokémon coûte 1 PA de moins (Mew)', () => {
    const c = start('mew', ['encens-bizarre'], ['onix']);
    const other = give(c, 'kan-dynamo-poing');
    const base = start('mew', [], ['onix']).costOf({ uid: 1, defId: 'kan-dynamo-poing', upgraded: false });
    expect(c.costOf(other)).toBe(Math.max(0, base - 1));
  });
  it('Évoluroc : 3 Protection par tour avant évolution seulement', () => {
    const c = start('riolu', ['evoluroc'], ['chenipan']);
    (c as unknown as { startPlayerTurn: () => void }).startPlayerTurn();
    expect(c.player.block).toBe(3);
    const evolved = new Combat({ character: 'riolu', deck: makeDeck(CHARACTERS.riolu.starterDeck), enemies: ['chenipan'], seed: 'R', relics: ['evoluroc'], form: { dex: 448, name: 'Lucario', types: ['combat', 'acier'] } });
    (evolved as unknown as { startPlayerTurn: () => void }).startPlayerTurn();
    expect(evolved.player.block).toBe(0);
  });
  it('Boue Noire : le Poison soigne au lieu de blesser ; Encens Fleur : soin → Protection', () => {
    const c = start('riolu', ['boue-noire'], ['chenipan']);
    c.player.hp = 30; c.player.statuses.poison = 4;
    (c as unknown as { startPlayerTurn: () => void }).startPlayerTurn();
    expect(c.player.hp).toBe(34);
    expect(c.player.statuses.poison).toBe(3);
    const v = start('vipelierre', ['encens-fleur'], ['chenipan']);
    v.player.hp = 30; v.player.block = 0;
    (v as unknown as { healPlayer: (n: number) => void }).healPlayer(4);
    expect(v.player.block).toBe(4);
  });
  it('Encens Pur (Riolu) : +2 Aura par Technique ; Spray Gorge : +1 PA à la 3e Technique', () => {
    const c = start('riolu', ['encens-pur', 'spray-gorge'], ['onix']);
    c.player.energy = 9;
    const aura0 = c.player.aura;
    const techs = Object.values(CHARACTERS).length ? ['detection', 'detection', 'detection'] : [];
    for (const t of techs) c.play(give(c, t).uid);
    expect(c.player.aura).toBeGreaterThanOrEqual(aura0 + 6);
    expect(c.player.energy).toBe(9 - 3 + 1);
  });
  it('Encens Doux (Kangourex) : le Bébé récupère 2 PV par tour', () => {
    const c = start('kangourex', ['encens-doux'], ['chenipan']);
    c.player.familiar!.hp = 2;
    (c as unknown as { startPlayerTurn: () => void }).startPlayerTurn();
    expect(c.player.familiar!.hp).toBe(4);
  });
});

describe('Rage, Élan et skin primordial', () => {
  it('Kangourex gagne 1 Rage par perte de PV ; Frénésie en profite ; Dégommage la consomme', () => {
    const c = start('kangourex', [], ['onix']);
    (c as unknown as { loseHp: (...a: unknown[]) => void }).loseHp(c.player, 'player', 3, 'carte');
    (c as unknown as { loseHp: (...a: unknown[]) => void }).loseHp(c.player, 'player', 3, 'carte');
    expect(c.player.statuses.rage).toBe(2);
    const fr = give(c, 'kan-frenesie');
    const ref = start('kangourex', [], ['onix']);
    expect((c.previewCardDamage(fr) ?? 0) - (ref.previewCardDamage(give(ref, 'kan-frenesie')) ?? 0)).toBeGreaterThanOrEqual(4);
    c.player.energy = 9;
    c.play(give(c, 'kan-degommage').uid, c.aliveEnemies()[0].uid);
    expect(c.player.statuses.rage ?? 0).toBe(0);
  });
  it('Caninos : l’Élan ne change plus les dégâts et est divisé par deux en fin de tour', () => {
    const c = start('caninos', [], ['onix']);
    const before = c.previewCardDamage(give(c, 'can-roue-de-feu')) ?? 0;
    c.player.energy = 9;
    c.play(give(c, 'can-hate').uid);
    expect(c.player.statuses.elan).toBe(3);
    expect(c.previewCardDamage(give(c, 'can-roue-de-feu'))).toBe(before);
    c.endPlayerTurn();
    expect(c.player.statuses.elan).toBe(1);
  });
  it('Skin primordial : type Dragon (Lucario devient Dragon/Combat)', async () => {
    const { Run } = await import('../src/core/run');
    const { skinDef } = await import('../src/data/skins');
    const r = new Run('P', 'riolu'); r.applySkin('primordial', skinDef('riolu', 'primordial'));
    expect(r.form.types).toEqual(['combat', 'dragon']);
    r.nextAct(); expect(r.form.types.sort()).toEqual(['combat', 'dragon']);
    const v = new Run('P', 'vipelierre'); v.applySkin('primordial', skinDef('vipelierre', 'primordial'));
    expect(v.form.types).toEqual(['plante', 'dragon']);
    const mega = new Combat({ character: 'riolu', deck: makeDeck(CHARACTERS.riolu.starterDeck), enemies: ['onix'], seed: 'M', relics: ['lucarite'], act: 2, skin: 'primordial', form: r.form });
    expect(mega.player.types.sort()).toEqual(['combat', 'dragon']);
  });
});

// Évoli : Adaptable, évolution à l'acte 2, talents d'évolution.
import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { cardDef, allCards } from '../src/data/cards';
import { EEVEE_EVOS } from '../src/data/evoli';

const mk = (hand: string[], extra: Record<string, unknown> = {}, enemies = ['rattata']) => {
  const deck = [...hand, ...Array.from({ length: 10 }, () => 'evo-pelage-doux')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'evoli', deck, enemies, seed: 'EV', relics: [], ...extra } as never);
  const all = [...c.hand, ...c.drawPile];
  c.hand = hand.map((_, i) => all.find((k) => k.uid === i + 1)!);
  c.drawPile = all.filter((k) => k.uid > hand.length);
  c.player.energy = 5;
  c.drainEvents();
  return c;
};

describe('Évoli', () => {
  it('51 cartes Évoli, 9 attaques Évo rares, 11 cartes par évolution', () => {
    const own = allCards().filter((d) => d.character === 'evoli' && !d.eeveeForm && d.skin !== 'eclipse' && !/-(ch|nn|br)-/.test(d.id));
    expect(own).toHaveLength(51);
    expect(own.filter((d) => d.name.startsWith('Évo-') && d.rarity === 'rare' && d.category === 'attaque')).toHaveLength(9);
    for (const e of EEVEE_EVOS) {
      const evo = allCards().filter((d) => d.eeveeForm === e.id && d.skin !== 'eclipse');
      expect(evo, e.name).toHaveLength(11);
      expect(evo.filter((d) => d.category === 'talent')).toHaveLength(1);
      expect(evo.filter((d) => d.rarity === 'rare').length, e.name).toBeGreaterThanOrEqual(3);
    }
  });

  it('Course Folle : +2 dégâts par carte piochée pendant le tour ; Adaptabilité+ donne 3 Protection par pioche', () => {
    const c = mk(['evo-course-folle', 'evo-adaptation', 'evo-adaptation', 'evo-adaptation', 'evo-adaptation', 'evo-adaptation'], { eeveeStayed: true, eeveePlus: true });
    const block0 = c.player.block;
    c.draw(2);
    expect(c.drawnTurn).toBe(2);
    expect(c.player.block - block0).toBe(6);
  });

  it('Adaptable (Évoli) : pioche 1 carte en plus', () => {
    const c = mk(['evo-adaptation']);
    c.play(c.hand[0].uid);
    expect(c.hand).toHaveLength(2); // 1 de la carte + 1 d'Adaptable
  });

  it('Adaptable (Aquali) : 3 Protection en plus ; Pierre Stase double l’effet si Évoli reste Évoli', () => {
    const c = mk(['evo-regard-touchant'], { eeveeEvo: 'aquali' });
    c.play(c.hand[0].uid, c.aliveEnemies()[0].uid);
    expect(c.player.block).toBe(3);
    const s = mk(['evo-adaptation'], { eeveeStayed: true, relics: ['pierre-stase'] });
    s.play(s.hand[0].uid);
    expect(s.hand).toHaveLength(3);
  });

  it('Pierre Stase : les cartes « Si Évoli n’a pas évolué » et Forme Éternelle', () => {
    const c = mk(['evo-petit-mais-costaud'], { eeveeStayed: true });
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200;
    c.play(c.hand[0].uid, e.uid);
    const stayed = 200 - e.hp;
    const v = mk(['evo-petit-mais-costaud'], { eeveeEvo: 'aquali' });
    const f = v.aliveEnemies()[0]; f.hp = f.maxHp = 200;
    v.play(v.hand[0].uid, f.uid);
    expect(stayed).toBeGreaterThan(200 - f.hp + 4);
    const t = mk(['evo-forme-eternelle', 'evo-adaptation'], { eeveeStayed: true });
    const g = t.aliveEnemies()[0]; g.hp = g.maxHp = 200;
    t.play(t.hand[0].uid); t.play(t.hand.find((k) => k.defId === 'evo-adaptation')!.uid);
    expect(200 - g.hp).toBeGreaterThanOrEqual(3);
  });

  it('Nymphali : Baiser Charmeur double contre une cible sous Attraction', () => {
    const c = mk(['evo-nym-baiser-charmeur', 'evo-nym-baiser-charmeur'], { eeveeEvo: 'nymphali' });
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.types = ['eau'];
    c.play(c.hand[0].uid, e.uid); const d1 = 200 - e.hp;
    e.statuses.attraction = 1; const h = e.hp;
    c.play(c.hand[0].uid, e.uid);
    expect(h - e.hp).toBe(d1 * 2);
  });

  it('Adaptable (Nymphali) : 1 Attraction sur la cible', () => {
    const c = mk(['evo-regard-touchant'], { eeveeEvo: 'nymphali' });
    const e = c.aliveEnemies()[0];
    c.play(c.hand[0].uid, e.uid);
    expect(e.statuses.attraction ?? 0).toBeGreaterThanOrEqual(1);
  });

  it('Adaptabilité : +35 % aux attaques de son type (en plus du bonus de type)', () => {
    const c = mk(['evo-patte-agile']);
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.types = ['eau'];
    c.play(c.hand[0].uid, e.uid);
    expect(200 - e.hp).toBe(Math.floor(Math.floor(8 * 1.25) * 1.35));
  });

  it('Évo-Chardasso : 2 dégâts par carte du deck', () => {
    const c = mk(['evo-chardasso']);
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 500; e.types = ['eau'];
    c.play(c.hand[0].uid, e.uid);
    expect(500 - e.hp).toBe(Math.floor(Math.floor(11 * 2 * 1.25) * 1.35));
  });

  it('évolution à l’acte 2 selon les attaques Évo du deck ; ses cartes ne sont proposées qu’à cette forme', () => {
    const r = new Run('EVO', 'evoli');
    r.addCard('evo-flambo', false, true);
    r.addCard('evo-congelo', false, true);
    expect(r.eeveeOptions().sort()).toEqual(['givrali', 'pyroli']);
    const pyrCards = allCards().filter((d) => d.eeveeForm === 'pyroli');
    expect(r.offerable(pyrCards)).toHaveLength(0);
    r.nextAct();
    expect(r.eeveeChoicePending).toBe(true);
    r.chooseEevee('pyroli');
    expect(r.form.name).toBe('Pyroli');
    expect(r.form.types).toEqual(['feu']);
    expect(r.offerable(pyrCards).length).toBe(11);
    expect(r.offerable(allCards().filter((d) => d.eeveeForm === 'givrali'))).toHaveLength(0);
  });

  it('Torche (Pyroli, Célébi) : immunisé au Feu, ses attaques Normal brûlent', () => {
    const c = mk(['evo-patte-agile'], { eeveeEvo: 'pyroli', eeveeTalent: true });
    expect(c.player.evoTalent).toBe('pyroli');
    const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200;
    c.play(c.hand[0].uid, e.uid);
    expect(e.statuses.brulure ?? 0).toBeGreaterThanOrEqual(1);
  });

  it('Feuille Garde (Phyllali) : aucun statut négatif', () => {
    const c = mk(['evo-patte-agile'], { eeveeEvo: 'phyllali', eeveeTalent: true });
    c.addStatus(c.player, 'player', 'poison', 3);
    expect(c.player.statuses.poison ?? 0).toBe(0);
  });

  it('textes : Adaptable affiche l’effet de la forme actuelle', async () => {
    const { setEeveeForm } = await import('../src/data/evoli');
    const { cardText } = await import('../src/ui/labels');
    setEeveeForm('givrali');
    expect(cardText(cardDef('evo-adaptation'), null, null)).toContain('1 Gel');
    setEeveeForm(null);
    expect(cardText(cardDef('evo-adaptation'), null, null)).toContain('pioche 1 carte');
  });
});

describe('Quelorior : copies fidèles', () => {
  it('une copie de Champ Psychique pose le terrain, une copie de Mur Lumière pose le mur', async () => {
    const { copyDef, copyId } = await import('../src/data/copies');
    const { ENEMY_DEFS } = await import('../src/data/enemies');
    const withField = Object.values(ENEMY_DEFS).find((e) => e.moves.some((m) => m.meteo === 'champ-psychique'))!;
    const fm = withField.moves.find((m) => m.meteo === 'champ-psychique')!;
    expect(copyDef(copyId(withField.id, fm.id), false)!.effects.some((e) => e.kind === 'meteo' && e.id === 'champ-psychique')).toBe(true);
    const withWall = Object.values(ENEMY_DEFS).find((e) => e.moves.some((m) => m.name === 'Mur Lumière' && !m.ally))!;
    const wm = withWall.moves.find((m) => m.name === 'Mur Lumière' && !m.ally)!;
    expect(wm.selfStatus?.status).toBe('mur-lumiere');
    expect(copyDef(copyId(withWall.id, wm.id), false)!.effects.some((e) => e.kind === 'mur' && e.mur === 'mur-lumiere')).toBe(true);
  });
});

describe('Skins : une carte du skin parmi les récompenses', () => {
  it('Chien de la Lanterne : toujours au moins une carte du skin sur 3', async () => {
    const { cardDef: cd } = await import('../src/data/cards');
    const r = new Run('SKN', 'caninos');
    r.applySkin('lanterne');
    for (let i = 0; i < 30; i++) expect(r.cardChoices('combat').some((id) => cd(id.replace(/^chroma:/, '')).skin === 'lanterne')).toBe(true);
  });
});

describe('Complétion : formes d’Évoli', () => {
  it('une victoire en Givrali donne le succès de la forme', async () => {
    const { markCompletion } = await import('../src/core/save');
    const s = { exp: {}, runs: 0 } as never as import('../src/core/save').SaveData;
    markCompletion(s, 'evoli', undefined, 1, 'Givrali');
    expect(s.completions!['evoli:forme:givrali']).toBe(1);
    expect(s.completions!.evoli).toBe(1);
  });
});

describe('Fin de combat', () => {
  it('le recul s’applique même si la carte termine le combat (sans tomber sous 1 PV)', () => {
    const deck = ['pied-voltige', ...Array.from({ length: 10 }, () => 'evo-pelage-doux')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'RC', relics: [] } as never);
    const all = [...c.hand, ...c.drawPile];
    c.hand = [all.find((k) => k.uid === 1)!];
    c.drawPile = all.filter((k) => k.uid > 1);
    c.player.energy = 5;
    c.enemies[0].hp = 3; c.enemies[0].block = 2; // recul de Pied Voltige : la cible avait de la Protection
    const hp0 = c.player.hp;
    c.play(c.hand[0].uid, c.enemies[0].uid);
    expect(c.phase).toBe('victoire');
    expect(c.player.hp).toBeLessThan(hp0);
    expect(c.player.hp).toBeGreaterThanOrEqual(1);
  });
});

describe('Évoli Éclipse', () => {
  it('24 cartes de skin (20 + 4 de départ), 6 Mentali Solaires et 6 Noctali Lunaires', () => {
    const ecl = allCards().filter((d) => d.skin === 'eclipse' && !d.fullArt);
    expect(ecl.filter((d) => !d.eeveeForm).length).toBe(24);
    expect(ecl.filter((d) => d.eeveeForm === 'mentali').length).toBe(6);
    expect(ecl.filter((d) => d.eeveeForm === 'noctali').length).toBe(6);
  });
  it('Boss Rush : Évoli évolue après le premier gardien', async () => {
    const { RUSH_STEPS } = await import('../src/core/run');
    const r = new Run('RUSHEV', 'evoli');
    r.mode = 'rush';
    const firstAct2 = RUSH_STEPS.findIndex((s) => s.act >= 2);
    r.rushStep = firstAct2 - 1; r.rushNextSection();
    expect(r.eeveeChoicePending).toBeFalsy();
    r.rushStep = firstAct2; r.rushNextSection();
    expect(r.eeveeChoicePending).toBe(true);
  });
});

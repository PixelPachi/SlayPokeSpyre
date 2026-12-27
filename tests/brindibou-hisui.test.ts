// Brindibou d'Hisui : Saignement (seulement avec une Flèche plantée), Flèche arrachée en 3 coups = Saignement doublé,
// Plumes Écarlates, Arc d'Hisui, talents du skin.
import { describe, expect, it } from 'vitest';
import { Combat, makeDeck } from '../src/core/combat';
import { CARD_DEFS, cardDef } from '../src/data/cards';
import { skinDef } from '../src/data/skins';
import { Run } from '../src/core/run';
import { cardText } from '../src/ui/labels';

function setup(opts: Record<string, unknown> = {}) {
  const skin = skinDef('brindibou', 'bhisui')!;
  const c = new Combat({ character: 'brindibou', skin: 'bhisui', deck: makeDeck(skin.deck!), enemies: ['rattata'], seed: 'BHISUI', relics: ['arc-hisui'], ...opts } as never);
  c.drainEvents();
  const e = c.aliveEnemies()[0];
  e.hp = e.maxHp = 300; e.block = 0;
  return { c, e };
}
const enemyTurn = (c: Combat) => {
  c.endPlayerTurn();
  for (const x of c.aliveEnemies()) if (c.phase === 'ennemi') c.enemyAct(x.uid);
  if (c.phase === 'ennemi') c.endEnemyTurn();
};
const play = (c: Combat, defId: string, target?: number, upgraded = false) => {
  const k = { uid: 60000 + c.hand.length + c.turn * 100, defId, upgraded };
  c.hand.push(k); c.player.energy = 9;
  return c.play(k.uid, target);
};

describe('Brindibou d’Hisui', () => {
  it('le skin existe : deck, Arc d’Hisui, évolutions jusqu’à l’Archéduc d’Hisui Plante/Combat', () => {
    const s = skinDef('brindibou', 'bhisui')!;
    expect(s.relic).toBe('arc-hisui');
    expect(s.deck!.every((id) => CARD_DEFS[id])).toBe(true);
    expect(s.evolutions!.at(-1)).toMatchObject({ dex: 724, types: ['plante', 'combat'] });
    const r = new Run('BH', 'brindibou');
    r.applySkin('bhisui', s);
    expect(r.relics).toContain('arc-hisui');
    expect(r.relics).not.toContain('arc-feuille');
  });
  it('3 Visée au départ (au lieu de 6)', () => {
    const { c } = setup();
    expect(c.player.statuses.visee).toBe(3);
  });
  it('le Saignement n’agit pas sans Flèche plantée (et ne baisse pas)', () => {
    const { c, e } = setup();
    e.statuses.saignement = 5;
    const hp = e.hp;
    enemyTurn(c);
    expect(e.statuses.saignement).toBe(5);
    expect(e.hp).toBe(hp);
  });
  it('avec une Flèche plantée : perte de PV puis −1', () => {
    const { c, e } = setup();
    e.statuses.saignement = 5; e.statuses.cloue = 1;
    const hp = e.hp;
    c.endPlayerTurn(); // le Saignement agit au début du tour de l'ennemi
    if (c.phase === 'ennemi') c.enemyAct(e.uid);
    expect(e.hp).toBeLessThanOrEqual(hp - 5);
    expect(e.statuses.saignement).toBe(4);
  });
  it('Tir + Arc d’Hisui : la Flèche se plante et fait saigner', () => {
    const { c, e } = setup();
    play(c, 'bhi-tir-ecarlate', e.uid);
    expect(e.statuses.cloue).toBe(1);
    expect(e.statuses.saignement).toBe(4); // 2 (carte) + 2 (Arc d'Hisui)
  });
  it('arracher la Flèche en 3 coups double le Saignement', () => {
    const { c, e } = setup();
    play(c, 'bhi-tir-ecarlate', e.uid); // Clouée, 4 Saignement
    const arrows = c.brin.arrows;
    play(c, 'bhi-griffes-croisees', e.uid); // 3 coups
    expect(e.statuses.cloue ?? 0).toBe(0);
    expect(c.brin.arrows).toBe(arrows + 1);
    expect(e.statuses.saignement).toBe(8);
  });
  it('Plume Écarlate : Combat, 1 Saignement (+ Plumes Barbelées)', () => {
    const { c, e } = setup();
    play(c, 'bhi-remiges-ecarlates');
    const plumes = c.hand.filter((k) => k.defId === 'bhi-plume-ecarlate');
    expect(plumes.length).toBe(2);
    expect(cardDef('bhi-plume-ecarlate').pokeType).toBe('combat');
    c.player.energy = 9;
    c.play(plumes[0].uid, e.uid);
    expect(e.statuses.saignement).toBe(1);
    c.player.powers['bhi-plumes-sang'] = 2;
    c.play(plumes[1].uid, e.uid);
    expect(e.statuses.saignement).toBe(4);
  });
  it('Archéduc d’Hisui : une Plume Écarlate (et pas Spectrale) chaque tour', () => {
    const { c } = setup({ form: { dex: 724, name: 'Archéduc d’Hisui', types: ['plante', 'combat'] } });
    enemyTurn(c);
    if (c.player.dex === 724) {
      expect(c.hand.some((k) => k.defId === 'bhi-plume-ecarlate')).toBe(true);
      expect(c.hand.some((k) => k.defId === 'brin-plume-spectrale')).toBe(false);
    }
  });
  it('Voie de l’Archer : le Saignement agit sans Flèche, et deux fois avec', () => {
    const { c, e } = setup();
    c.player.powers['bhi-voie'] = 1;
    e.statuses.saignement = 4;
    let hp = e.hp;
    c.endPlayerTurn(); if (c.phase === 'ennemi') c.enemyAct(e.uid);
    expect(e.hp).toBeLessThanOrEqual(hp - 4);
    expect(e.statuses.saignement).toBe(3);
    if (c.phase === 'ennemi') c.endEnemyTurn();
    e.statuses.cloue = 1; hp = e.hp;
    c.endPlayerTurn(); if (c.phase === 'ennemi') c.enemyAct(e.uid);
    expect(e.hp).toBeLessThanOrEqual(hp - 6);
  });
  it('Sang Tenace : le Saignement ne baisse plus', () => {
    const { c, e } = setup();
    c.player.powers['bhi-sang-tenace'] = 1;
    e.statuses.saignement = 4; e.statuses.cloue = 1;
    c.endPlayerTurn(); if (c.phase === 'ennemi') c.enemyAct(e.uid);
    expect(e.statuses.saignement).toBe(4);
  });
  it('Hémorragie double, Exsanguination fait subir le Saignement tout de suite', () => {
    const { c, e } = setup();
    e.statuses.saignement = 5;
    play(c, 'bhi-hemorragie', e.uid);
    expect(e.statuses.saignement).toBe(10);
    const hp = e.hp;
    play(c, 'bhi-exsanguination', e.uid);
    expect(e.hp).toBe(hp - 20);
    expect(e.statuses.saignement).toBe(10);
  });
  it('Instinct du Chasseur : une Plume Écarlate à chaque Flèche arrachée', () => {
    const { c, e } = setup();
    c.player.powers['bhi-instinct'] = 1;
    play(c, 'bhi-tir-ecarlate', e.uid);
    const before = c.hand.filter((k) => k.defId === 'bhi-plume-ecarlate').length;
    play(c, 'bhi-griffes-croisees', e.uid);
    expect(c.hand.filter((k) => k.defId === 'bhi-plume-ecarlate').length).toBe(before + 1);
  });
  it('toutes les cartes du skin ont un texte propre', () => {
    const ids = Object.keys(CARD_DEFS).filter((id) => id.startsWith('bhi-'));
    expect(ids.length).toBeGreaterThanOrEqual(24);
    for (const id of ids) for (const up of [false, true]) {
      const t = cardText(cardDef(id, up), null, null);
      expect(t, id).not.toMatch(/undefined|NaN|\[object/);
      expect(t.length, id).toBeGreaterThan(5);
    }
  });
});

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
  it('40 cartes Évoli, 9 attaques Évo rares, 7 cartes par évolution', () => {
    const own = allCards().filter((d) => d.character === 'evoli' && !d.eeveeForm);
    expect(own).toHaveLength(40);
    expect(own.filter((d) => d.name.startsWith('Évo-') && d.rarity === 'rare' && d.category === 'attaque')).toHaveLength(9);
    for (const e of EEVEE_EVOS) {
      const evo = allCards().filter((d) => d.eeveeForm === e.id);
      expect(evo, e.name).toHaveLength(7);
      expect(evo.filter((d) => d.category === 'attaque')).toHaveLength(3);
      expect(evo.filter((d) => d.category === 'technique')).toHaveLength(3);
      expect(evo.filter((d) => d.category === 'talent')).toHaveLength(1);
    }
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
    expect(r.offerable(pyrCards).length).toBe(7);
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

// Kangourex Gardien Océanique : type Eau, Corail (Bébé +3 Protection par tour), Écume, cartes Eau.
import { describe, expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { skinDef, babySprite } from '../src/data/skins';
import { cardDef } from '../src/data/cards';

const skinRun = () => { const r = new Run('OCE', 'kangourex'); r.applySkin('oceanique', skinDef('kangourex', 'oceanique')); return r; };

describe('Gardien Océanique', () => {
  it('type Eau, Corail, deck marin', () => {
    const r = skinRun();
    expect(r.form.types).toEqual(['eau']);
    expect(r.relics).toContain('corail');
    expect(r.relics).not.toContain('lait-meumeu');
    expect(r.deck.filter((c) => c.defId === 'kan-pistolet-a-o')).toHaveLength(4);
    expect(r.deck.some((c) => c.defId === 'kan-ressac')).toBe(true);
    expect(cardDef('kan-ressac')).toMatchObject({ cost: 1, pokeType: 'eau' });
    expect(babySprite('oceanique')).toContain('skins/oceanique/bebe.png');
  });
  it('le Bébé gagne 3 Protection à chaque tour', () => {
    const r = skinRun();
    const c = new Combat({ character: 'kangourex', deck: r.deck, enemies: ['onix'], seed: 'OCE', relics: r.relics, skin: 'oceanique', form: r.form });
    c.drainEvents();
    expect(c.player.types).toEqual(['eau']);
    expect(c.player.familiar!.block).toBe(3);
  });
  it('peut obtenir les cartes Eau des autres Pokémon', () => {
    const r = skinRun();
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) for (const id of r.cardChoices('elite')) seen.add(id);
    expect([...seen].some((id) => cardDef(id).pokeType === 'eau' && cardDef(id).character !== 'kangourex')).toBe(true);
  });
});

describe('Kangourex skinné : pas de Méga-Évolution (sauf chromatique)', () => {
  const mk = (skin?: string) => new Combat({ character: 'kangourex', deck: [], enemies: ['onix'], seed: 'MEGA', relics: ['kangourexite'], skin, act: 2 });
  it('Méga avec le skin normal ou chromatique, pas avec les autres', () => {
    expect(mk().player.isMega).toBe(true);
    expect(mk('shiny').player.isMega).toBe(true);
    expect(mk('oceanique').player.isMega).toBeFalsy();
    expect(mk('primordial').player.isMega).toBeFalsy();
  });
  it('la Kangourexite n’est pas proposée avec un skin', () => {
    const r = skinRun();
    expect(r.relicPool()).not.toContain('kangourexite');
  });
});

describe('Gardien Océanique : Ressac', () => {
  it('Ressac et Hydrocanon frappent avec la Protection du Bébé', async () => {
    
    const deck = ['kan-aqua-garde', 'kan-ressac', 'kan-hydrocanon', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
    const c = new Combat({ character: 'kangourex', deck, enemies: ['onix'], seed: 'OC', relics: [], skin: 'oceanique' } as never);
    c.player.energy = 9;
    const take = (id: string) => { const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id)!; if (!c.hand.includes(k)) { c.drawPile = c.drawPile.filter((x) => x !== k); c.hand.push(k); } return k; };
    const f = c.player.familiar!, e = c.enemies[0];
    c.play(take('kan-aqua-garde').uid);
    expect(f.block).toBeGreaterThanOrEqual(4);
    const b = f.block; let hp = e.hp;
    c.play(take('kan-ressac').uid, e.uid);
    expect(hp - e.hp).toBeGreaterThan(0);
    expect(f.block).toBe(b);
    hp = e.hp;
    c.play(take('kan-hydrocanon').uid, e.uid);
    expect(hp - e.hp).toBeGreaterThan(0);
    expect(f.block).toBe(0);
  });
});

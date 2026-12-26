// Dégâts affichés (aperçu des cartes) = dégâts vraiment infligés, dans les cas où ils divergeaient.
import { describe, expect, it } from 'vitest';
import { Combat, makeDeck } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';
import type { CharacterId } from '../src/core/model';

function setup(character: CharacterId, cards: string[], opts: Record<string, unknown> = {}) {
  const c = new Combat({ character, deck: makeDeck([...cards, ...CHARACTERS[character].starterDeck]), enemies: ['rattata'], seed: 'APERCU', relics: [], ...opts } as never);
  c.drainEvents();
  const e = c.aliveEnemies()[0];
  e.hp = e.maxHp = 300;
  e.block = 0;
  return { c, e };
}
/** Joue la carte et renvoie [affiché, infligé]. */
function check(c: Combat, defId: string, uid: number, upgraded = false): [number, number] {
  const card = { uid: 90000 + c.hand.length, defId, upgraded };
  c.hand.push(card);
  c.player.energy = 9;
  const t = c.enemy(uid)!;
  const shown = c.previewOn(card, uid)!.total;
  const before = t.hp + t.block;
  c.play(card.uid, uid);
  return [shown, before - (t.hp + t.block)];
}

describe('aperçu des dégâts', () => {
  it('l’Aura ne compte qu’au premier coup d’une attaque à plusieurs coups', () => {
    const { c, e } = setup('riolu', []);
    c.player.aura = 6;
    const [shown, got] = check(c, 'rio-coeur-a-coeur', e.uid);
    expect(shown).toBe(got);
  });
  it('« Double si la cible a… » double la base, sans doubler l’Aura', () => {
    const { c, e } = setup('riolu', [], { skin: 'magma' });
    e.statuses.brulure = 3;
    c.player.aura = 0;
    const [shown, got] = check(c, 'rio-poing-volcan', e.uid);
    expect(shown).toBe(got);
  });
  it('Riolu Cramoisi : l’Aura devient du Magma sur la cible avant le coup', () => {
    const { c, e } = setup('riolu', [], { skin: 'magma', relics: ['orbe-rouge'] });
    c.player.aura = 8;
    const [shown, got] = check(c, 'rio-roche-fondue', e.uid);
    expect(shown).toBe(got);
  });
  it('les statuts posés à chaque coup comptent pour les coups suivants (Flammes Jumelles)', () => {
    const { c, e } = setup('riolu', [], { skin: 'magma', relics: ['orbe-rouge'] });
    const [shown, got] = check(c, 'rio-flammes-jumelles', e.uid);
    expect(shown).toBe(got);
  });
  it('carte chromatique à 5 Étincelles : valeurs chromatiques, Étincelles dépensées avant le coup', () => {
    const { c, e } = setup('riolu', [], { skin: 'shiny', relics: ['charme-chroma'] });
    c.player.statuses.etincelle = 6;
    const [shown, got] = check(c, 'chr-rayon-prisme', e.uid);
    expect(shown).toBe(got);
    c.player.statuses.etincelle = 5;
    const [s2, g2] = check(c, 'charge', e.uid);
    expect(s2).toBe(g2);
  });
  it('Erreur 404 ne se compte pas elle-même parmi les cartes glitchées en main', () => {
    const { c, e } = setup('mew', ['mew-erreur-404'], { skin: 'glitch' });
    const card = c.hand.find((k) => k.defId === 'mew-erreur-404') ?? { uid: 777, defId: 'mew-erreur-404', upgraded: false };
    if (!c.hand.includes(card)) c.hand.push(card);
    c.player.energy = 9;
    const shown = c.previewOn(card, e.uid)!.total;
    const before = e.hp;
    c.play(card.uid, e.uid);
    expect(shown).toBe(before - e.hp);
  });
  it('Photocopie : la carte jouée deux fois affiche ses deux passages', () => {
    const { c, e } = setup('cremy', []);
    c.doubleNext = 1;
    const [shown, got] = check(c, 'crem-charge', e.uid);
    expect(shown).toBe(got);
  });
  it('Relais du Duo Nectar : le type et le Poison de Négapi comptent', () => {
    const { c, e } = setup('duo', [], { skin: 'nectar' });
    e.statuses.poison = 4;
    const [shown, got] = check(c, 'duo-choc-venin', e.uid);
    expect(shown).toBe(got);
  });
  it('Relais vers Négapi : ses 3 Protection comptent pour Étincelle (dégâts selon la Protection)', () => {
    const { c, e } = setup('duo', []);
    if (c.duo!.front === 'negapi') c.duoSwap('relais');
    const [shown, got] = check(c, 'duo-etincelle', e.uid);
    expect(shown).toBe(got);
  });
  it('Mue ennemie : le coup qui passe la Protection est annulé', () => {
    const { c, e } = setup('mime', []);
    e.statuses.mue = 1;
    const [shown, got] = check(c, 'mime-torgnoles', e.uid);
    expect(shown).toBe(got);
  });
  it('Métronome marche avec Porygon (pas de cartes à lui)', () => {
    const { c, e } = setup('porygon', []);
    for (let i = 0; i < 20; i++) {
      const card = { uid: 95000 + i, defId: 'metronome', upgraded: false };
      c.hand.push(card); c.player.energy = 9;
      expect(() => c.play(card.uid, e.uid)).not.toThrow();
      if (c.phase !== 'joueur') break;
    }
  });
});

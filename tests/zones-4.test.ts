import { describe, it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';
import { cardDef, teraId } from '../src/data/cards';
import { CELLS_FOR_CARD, Run, ZYGARDE_CARD } from '../src/core/run';
import { ZONES } from '../src/data/zones';

const deck = CHARACTERS.riolu.starterDeck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
const fight = (enemies: string[], extra: Record<string, unknown> = {}) =>
  new Combat({ character: 'riolu', deck, enemies, seed: 'Z4', relics: [], hp: 500, maxHp: 500, ...extra } as never);
const round = (c: Combat) => { c.endPlayerTurn(); for (const e of c.enemies) c.enemyAct(e.uid); c.endEnemyTurn(); };
const playTemp = (c: Combat, defId: string, target?: number) => {
  c.player.energy = 9;
  const k = c.hand.find((x) => x.defId === defId) ?? (c.hand.push({ uid: 9000 + c.hand.length, defId, upgraded: false }), c.hand[c.hand.length - 1]);
  c.play(k.uid, target);
};

describe('Parc Safari', () => {
  it('un Appât et un Caillou en main au début de chaque combat (jamais dans le deck de la run)', () => {
    const c = fight(['doduo'], { zoneRule: 'safari' });
    expect(c.hand.some((k) => k.defId === 'z-appat')).toBe(true);
    expect(c.hand.some((k) => k.defId === 'z-caillou')).toBe(true);
    expect(deck.some((k) => k.defId.startsWith('z-'))).toBe(false);
    expect(cardDef('z-caillou').cost).toBe(0);
  });
  it('Appât : l’ennemi qui allait attaquer se met en défense ; Caillou : 3 dégâts', () => {
    const c = fight(['doduo'], { zoneRule: 'safari' });
    const e = c.enemies[0];
    e.intent = { id: 'picpic', name: 'Picpic', weight: 1, intent: 'attaque', pokeType: 'vol', damage: 5 };
    playTemp(c, 'z-appat', e.uid);
    expect(e.intent.intent).toBe('defense');
    expect(e.intent.block).toBe(6);
    const hp = e.hp; e.block = 0;
    playTemp(c, 'z-caillou', e.uid);
    expect(hp - e.hp).toBeGreaterThanOrEqual(3);
  });
  it('Tauros (Troupeau en Furie) gagne 1 Attaque à chacun de ses tours', () => {
    const c = fight(['tauros'], { boss: true });
    const t = c.enemies[0];
    const a = t.statuses.attaque ?? 0;
    round(c);
    expect(t.statuses.attaque).toBe(a + 1);
  });
});

describe('Bosquet Tagué', () => {
  it('un ennemi se Téracristallise : son type Téra remplace ses types et il lance parfois Téra Explosion', () => {
    const c = fight(['tissenboule', 'olivini'], { zoneRule: 'tera' });
    const tera = c.enemies.filter((e) => e.tera);
    expect(tera).toHaveLength(1);
    expect(tera[0].types).toEqual([tera[0].tera]);
    let seen = false;
    for (let i = 0; i < 40 && !seen; i++) { c.rollIntent(tera[0]); seen = tera[0].intent.id === 'tera-explosion'; }
    expect(seen).toBe(true);
    expect(tera[0].intent.pokeType).toBe(tera[0].tera);
  });
  it('une carte Téracristallisée change de type pour la run', () => {
    const d = cardDef(teraId('feu', 'poing-karate'));
    expect(d.pokeType).toBe('feu');
    expect(d.tera).toBe('feu');
    expect(cardDef(teraId('eau', teraId('feu', 'poing-karate'))).pokeType).toBe('eau'); // un nouveau Téracristal remplace l'ancien
  });
  it('Tag-Tag (Décalquage) recopie ton Attaque', () => {
    const c = fight(['tag-tag'], { boss: true });
    c.player.statuses.attaque = 6;
    const t = c.enemies[0];
    t.statuses.attaque = 0;
    round(c);
    expect(t.statuses.attaque ?? 0).toBeGreaterThanOrEqual(6);
  });
});

describe('Plaine Obsidienne', () => {
  it('Hachécateur frénétique : immunisé, sauf pendant le tour où un Baume l’a apaisé ; 5 Baumes dans la pioche', () => {
    const c = fight(['hachecateur'], { boss: true });
    const all = [...c.hand, ...c.drawPile, ...c.discardPile].filter((k) => k.defId === 'z-baume');
    expect(all).toHaveLength(5);
    const h = c.enemies[0];
    h.block = 0;
    const hp = h.hp;
    c.dealDamage(h, h.uid, 30, 'normal');
    expect(h.hp).toBe(hp);
    playTemp(c, 'z-baume', h.uid);
    h.block = 0;
    c.dealDamage(h, h.uid, 30, 'normal');
    expect(h.hp).toBeLessThan(hp);
    round(c);
    const hp2 = h.hp; h.block = 0;
    c.dealDamage(h, h.uid, 30, 'normal');
    expect(h.hp).toBe(hp2); // la frénésie revient au tour suivant
  });
  it('pas de Caninos ni de Zorua d’Hisui (Pokémon jouables) dans la zone', () => {
    const z = ZONES.find((x) => x.id === 'plaine-obsidienne')!;
    const ids = [...z.encounters.flat(), ...z.elites.flat(), z.boss];
    expect(ids.some((id) => /caninos|arcanin|zorua|zoroark/.test(id))).toBe(false);
  });
});

describe('Grotte Termi', () => {
  it('des Cellules Zygarde sur la carte : un bon chemin en ramasse au moins 7 ; +2 PV max chacune ; 7 = la carte de Zygarde', () => {
    const run = new Run('TERMI', 'riolu');
    run.zone = ZONES.find((z) => z.id === 'grotte-termi')!;
    run.setupZone();
    expect(run.zygardeCells.length).toBeGreaterThanOrEqual(CELLS_FOR_CARD);
    const max = run.maxHp;
    for (const k of run.zygardeCells.slice(0, CELLS_FOR_CARD)) { const [r, c] = k.split('-').map(Number); run.moveTo(r, c); }
    expect(run.cellsGot).toBe(CELLS_FOR_CARD);
    expect(run.maxHp).toBe(max + 2 * CELLS_FOR_CARD);
    expect(run.deck.some((k) => k.defId === ZYGARDE_CARD)).toBe(true);
  });
  it('Zygarde devient Forme Parfaite à la moitié de ses PV', () => {
    const c = fight(['zygarde'], { boss: true });
    const z = c.enemies[0];
    z.block = 0;
    c.dealDamage(z, z.uid, Math.ceil(z.hp * 0.6), 'normal');
    expect(z.phase).toBe(2);
    expect(z.altSprite).toBe('10120');
    expect(c.gimmickOf(z)).toBe('forme-parfaite');
  });
});

describe('Cartes full art', () => {
  it('Brindibou et Crèmy ont leur carte signature full art', async () => {
    const { SIGNATURE_CARDS } = await import('../src/data/events-celebi');
    for (const ch of ['brindibou', 'cremy'] as const) {
      const id = SIGNATURE_CARDS[ch]!;
      expect(cardDef(id).fullArt).toBe(true);
    }
  });
});

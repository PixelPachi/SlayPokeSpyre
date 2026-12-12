import { describe, it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { ZONES } from '../src/data/zones';
import { ULTRA_RULES } from '../src/data/zone-rules';
import { CHARACTERS } from '../src/data/characters';

const deck = CHARACTERS.riolu.starterDeck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
const fight = (enemies: string[], extra: Record<string, unknown> = {}) =>
  new Combat({ character: 'riolu', deck, enemies, seed: 'NZ', relics: [], hp: 500, maxHp: 500, ...extra } as never);
const round = (c: Combat) => { c.endPlayerTurn(); for (const e of c.enemies) c.enemyAct(e.uid); c.endEnemyTurn(); };
const hit = (c: Combat, uid: number) => {
  c.player.energy = 9;
  c.hand = [{ uid: 990 + c.turn, defId: 'poing-karate', upgraded: false }];
  c.play(990 + c.turn, uid);
};

describe('Nouvelles zones', () => {
  it('Terres Sauvages : une météo (pluie, sable ou neige) dure tout le combat', () => {
    const c = fight(['moumouton'], { zoneRule: 'meteo-sauvage' });
    expect(['pluie', 'tempete-sable', 'neige']).toContain(c.weather?.id);
    for (let i = 0; i < 6; i++) round(c);
    expect(['pluie', 'tempete-sable', 'neige']).toContain(c.weather?.id);
  });

  it('Kyogre : Déluge permanent ; Koraidon : Zénith ; Miraidon : Champ Électrifié', () => {
    expect(fight(['kyogre']).weather?.id).toBe('deluge');
    expect(fight(['koraidon']).weather?.id).toBe('zenith');
    expect(fight(['miraidon']).terrain?.id).toBe('champ-electrifie');
  });

  it('Tanière Dynamax : dégâts réduits pendant 3 tours, puis taille normale', () => {
    const c = fight(['corvaillus-dynamax']);
    const e = c.enemies[0];
    e.block = 0;
    let before = e.hp; hit(c, e.uid); const big = before - e.hp;
    for (let i = 0; i < 3; i++) round(c);
    expect(e.flags.dynaDone).toBe(1);
    e.block = 0; before = e.hp; hit(c, e.uid);
    expect(before - e.hp).toBeGreaterThan(big);
  });

  it('Necrozma se transforme à la moitié de ses PV (sprite, nom, talent)', () => {
    const c = fight(['necrozma-aurore']);
    const n = c.enemies[0];
    n.block = 0;
    n.hp = Math.floor(n.maxHp / 2) + 2;
    hit(c, n.uid);
    expect(n.phase).toBe(2);
    expect(n.name).toContain('Aurore');
    expect(n.altSprite).toBe('10156');
    expect(c.gimmickOf(n)).toBe('ailes-aurore');
  });

  it('Crinière du Couchant : chaque attaque fait perdre 3 Défense', () => {
    const c = fight(['necrozma-couchant']);
    const n = c.enemies[0];
    n.block = 0; n.hp = Math.floor(n.maxHp / 2) + 2;
    hit(c, n.uid);
    expect(c.gimmickOf(n)).toBe('criniere-couchant');
    for (let i = 0; i < 3; i++) round(c);
    expect(c.player.statuses.defense ?? 0).toBeLessThanOrEqual(-3);
  });

  it('Giratina disparaît (intouchable) puis frappe avec Revenant', () => {
    const c = fight(['giratina-originel']);
    const g = c.enemies[0];
    const seen: string[] = [];
    for (let i = 0; i < 3; i++) { seen.push(g.intent.id); round(c); }
    expect(seen[2]).toBe('disparition');
    expect(g.flags.vanished).toBe(1);
    const hp = g.hp; g.block = 0; hit(c, g.uid);
    expect(g.hp).toBe(hp);
    expect(g.intent.id).toBe('revenant');
    round(c);
    expect(g.flags.vanished).toBe(0);
  });

  it('Ultra-Brèche : les règles changent le combat', () => {
    const soleil = fight(['rocabot'], { zoneRule: 'soleil-noir' });
    const normal = fight(['rocabot']);
    expect(soleil.moveBonus(soleil.enemies[0], { id: 'x', name: 'x', weight: 1, intent: 'attaque', damage: 5 })).toBe(3);
    expect(normal.moveBonus(normal.enemies[0], { id: 'x', name: 'x', weight: 1, intent: 'attaque', damage: 5 })).toBe(0);
    expect(fight(['rocabot'], { zoneRule: 'gravite-ultra' }).hand.length).toBe(fight(['rocabot']).hand.length + 1);
    expect(fight(['rocabot'], { zoneRule: 'lumiere-ultra' }).enemies[0].block).toBe(12);
    // La forme de Necrozma suit la règle
    for (const r of Object.values(ULTRA_RULES)) expect(r.boss).toBe(r.form === 'couchant' ? 'necrozma-couchant' : 'necrozma-aurore');
  });

  it('Monde Distorsion : remplace la Salle Originelle si on a les Chaînes Rouges', () => {
    const a = new Run('DISTO', 'riolu');
    a.relics.push('chaines-rouges', 'rouage-temps', 'rouage-espace');
    for (let i = 0; i < 4; i++) a.nextAct();
    expect(a.zone.id).toBe('monde-distorsion');
    expect(a.bossId).toBe('giratina-originel');
    const b = new Run('DISTO', 'riolu');
    b.relics.push('rouage-temps', 'rouage-espace');
    for (let i = 0; i < 4; i++) b.nextAct();
    expect(b.zone.id).toBe('salle-originelle');
    expect(ZONES.find((z) => z.id === 'monde-distorsion')?.inverted).toBe(true);
  });
});

describe('Capacités exclusives copiées par Quelorior', async () => {
  const { copyDef, copyId } = await import('../src/data/copies');
  it('Onde Originelle touche tous les ennemis, Gladius/Aegis ajoutent la stat, Nitro Crash lance Zénith', () => {
    expect(copyDef(copyId('kyogre', 'onde-originelle'), false)!.target).toBe('tous');
    const g = copyDef(copyId('zacian', 'gladius-maximus'), false)!.effects.find((e) => e.kind === 'degats') as { parSoi?: string };
    expect(g.parSoi).toBe('attaque');
    const a = copyDef(copyId('zamazenta', 'aegis-maxima'), false)!.effects.find((e) => e.kind === 'degats') as { parSoi?: string };
    expect(a.parSoi).toBe('defense');
    expect(copyDef(copyId('koraidon', 'nitro-crash'), false)!.effects.some((e) => e.kind === 'meteo' && e.id === 'zenith')).toBe(true);
  });
  it('Gladius Maximus (ennemi) ajoute encore son Attaque', () => {
    const c = fight(['zacian']);
    const z = c.enemies[0];
    const move = { id: 'gladius-maximus', name: 'Gladius Maximus', weight: 1, intent: 'attaque' as const, damage: 20, bonusAttaque: true };
    expect(c.moveBonus(z, move)).toBe(z.statuses.attaque);
  });
});

describe('Bébé Kangourex et Protection', () => {
  it('la Protection de Kangourex est consommée avant que le Bébé soit touché', () => {
    const kdeck = CHARACTERS.kangourex.starterDeck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false }));
    const c = new Combat({ character: 'kangourex', deck: kdeck, enemies: ['onix'], seed: 'KB', relics: [], hp: 85, maxHp: 85 } as never);
    const f = c.player.familiar!;
    f.maxHp = f.hp = 20; f.block = 0; f.defense = 0;
    c.player.block = 10;
    const e = c.enemies[0];
    e.statuses = {};
    e.intent = { id: 'test', name: 'Test', weight: 1, intent: 'attaque', pokeType: 'normal', damage: 15 };
    c.endPlayerTurn();
    c.enemyAct(e.uid);
    expect(c.player.block).toBe(0);
    expect(f.hp).toBe(15);
    expect(c.player.hp).toBe(85);
  });
});

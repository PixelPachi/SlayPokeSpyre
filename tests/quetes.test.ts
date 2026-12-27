// Quêtes en deux temps, Rancune de Branette, Team Rocket, carte gardée à la Pension, album photo.
import { describe, expect, it } from 'vitest';
import { Combat, makeDeck } from '../src/core/combat';
import { cardDef } from '../src/data/cards';
import { Run } from '../src/core/run';
import { QUEST_EVENTS, QUEST_FOLLOWUPS, pendingQuest, rocketEvent, rocketSpot, CURSE_EVENTS } from '../src/data/events-quetes';
import { nextRancune } from '../src/data/cards-quetes';
import { pensionResult, pensionVisit, addAlbum, type SaveData, type PensionCard } from '../src/core/save';
import { ENEMY_DEFS } from '../src/data/enemies';
import { cardText } from '../src/ui/labels';

const choose = (r: Run, evId: string, i: number) => {
  const ev = [...QUEST_EVENTS, ...QUEST_FOLLOWUPS, ...CURSE_EVENTS].find((e) => e.id === evId)!;
  return ev.choices[i].apply(r);
};

describe('Quêtes en deux temps', () => {
  it('Shaymin : la Gracidée, puis Fulmigraine à l’acte suivant', () => {
    const r = new Run('QUETE-1', 'riolu');
    choose(r, 'quete-shaymin-1', 0);
    expect(r.relics).toContain('gracidee');
    expect(pendingQuest(r)).toBeUndefined(); // pas pendant le même acte
    r.act = 2;
    expect(pendingQuest(r)).toBe('quete-shaymin-2');
    choose(r, 'quete-shaymin-2', 0);
    expect(r.relics).not.toContain('gracidee');
    expect(r.deck.some((k) => k.defId === 'n-fulmigraine')).toBe(true);
    r.seenEvents.push('quete-shaymin-2');
    expect(pendingQuest(r)).toBeUndefined();
  });
  it('Magicarpe : Colère du Léviator ou +8 PV max', () => {
    const r = new Run('QUETE-2', 'riolu');
    choose(r, 'quete-magicarpe-1', 0);
    r.act = 3;
    expect(pendingQuest(r)).toBe('quete-leviator-2');
    const hp = r.maxHp;
    choose(r, 'quete-leviator-2', 1);
    expect(r.maxHp).toBe(hp + 8);
    expect(r.relics).not.toContain('ecaille-magicarpe');
  });
  it('Absol : seulement à l’acte 1, puis un duel contre Deoxys et Absol à l’acte 2', () => {
    expect(QUEST_EVENTS.find((e) => e.id === 'quete-absol-1')!.acts).toEqual([1]);
    const r = new Run('QUETE-3', 'riolu');
    choose(r, 'quete-absol-1', 0);
    r.act = 2;
    expect(pendingQuest(r)).toBe('quete-deoxys-2');
    const f = choose(r, 'quete-deoxys-2', 0) as { enemies: string[]; reward: { card: string } };
    expect(f.enemies).toEqual(['deoxys-quete', 'absol-quete']);
    expect(f.reward.card).toBe('n-psycho-boost');
    for (const id of f.enemies) expect(ENEMY_DEFS[id]).toBeTruthy();
  });
  it('les cartes full art existent et ont un texte', () => {
    for (const id of ['n-fulmigraine', 'n-colere-leviator', 'n-psycho-boost', 'n-double-ennuis']) {
      const d = cardDef(id);
      expect(d.fullArt).toBe(true);
      expect(cardText(d, null, null).length).toBeGreaterThan(5);
    }
  });
});

describe('Rancune de Branette', () => {
  it('5 utilisations la transforment en Revanche Maudite (enchantements gardés)', () => {
    let id = 'mal-rancune';
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) { id = nextRancune(id)!; seen.push(id); }
    expect(seen).toEqual(['mal-rancune-1', 'mal-rancune-2', 'mal-rancune-3', 'mal-rancune-4', 'revanche-maudite']);
    expect(nextRancune('ench:x:mal-rancune-4')).toBe('ench:x:revanche-maudite');
    expect(nextRancune('revanche-maudite')).toBeNull();
  });
  it('en combat : elle fait mal, puis se transforme à la 5e', () => {
    const c = new Combat({ character: 'riolu', deck: makeDeck(['charge']), enemies: ['rattata'], seed: 'RANCUNE' } as never);
    c.drainEvents();
    const e = c.aliveEnemies()[0];
    e.hp = e.maxHp = 500;
    const k = { uid: 77000, defId: 'mal-rancune-4', upgraded: false };
    c.hand.push(k); c.player.energy = 5;
    const hp = c.player.hp;
    c.play(k.uid, e.uid);
    expect(c.player.hp).toBeLessThan(hp);
    expect(k.defId).toBe('revanche-maudite');
    expect(c.enchantedCards.some((x) => x.uid === 77000 && x.defId === 'revanche-maudite')).toBe(true);
  });
  it('l’événement de la poupée donne la Rancune', () => {
    const r = new Run('POUPEE', 'riolu');
    choose(r, 'poupee-branette', 0);
    expect(r.deck.some((k) => k.defId === 'mal-rancune')).toBe(true);
  });
});

describe('Team Rocket', () => {
  it('une seule case, sur un seul des 3 premiers actes, et un duo Jessie + James', () => {
    let acts = 0;
    const r = new Run('ROCKET-7', 'riolu');
    for (let a = 1; a <= 3; a++) { r.act = a; if (rocketSpot(r)) acts++; }
    expect(acts).toBeLessThanOrEqual(1);
    // sur beaucoup de graines, la montgolfière apparaît sur chaque acte au moins une fois
    const where = new Set<number>();
    for (let i = 0; i < 40; i++) { const x = new Run(`RK-${i}`, 'riolu'); for (let a = 1; a <= 3; a++) { x.act = a; if (rocketSpot(x)) where.add(a); } }
    expect([...where].sort()).toEqual([1, 2, 3]);
    const ev = rocketEvent(r);
    const f = ev.choices[0].apply(r) as { enemies: string[] };
    expect(f.enemies).toHaveLength(2);
    for (const id of f.enemies) expect(ENEMY_DEFS[id]?.name).toMatch(/Jessie|James/);
    r.rocketDone = true;
    for (let a = 1; a <= 3; a++) { r.act = a; expect(rocketSpot(r)).toBeNull(); }
  });
});

describe('Pension : la carte gardée pour plus tard', () => {
  it('1re visite = améliorée, puis +1 à toutes ses valeurs à chaque visite', () => {
    let k: PensionCard = { defId: 'charge', upgraded: false, level: 0, visit: 'a' };
    k = pensionVisit(k, 'a'); // même visite : rien
    expect(k.level).toBe(0);
    k = pensionVisit(k, 'b');
    expect(pensionResult(k)).toEqual({ defId: 'charge', upgraded: true });
    k = pensionVisit(pensionVisit(k, 'c'), 'd');
    const res = pensionResult(k);
    expect(res).toEqual({ defId: 'garde:2:charge', upgraded: true });
    const base = cardDef('charge', true), up = cardDef(res.defId, true);
    const dmg = (d: typeof base) => (d.effects.find((e) => e.kind === 'degats') as { amount: number }).amount;
    expect(dmg(up)).toBe(dmg(base) + 2);
    expect(up.name).toBe(`${base.name} (+2)`);
  });
});

describe('Album photo', () => {
  it('ajoute les souvenirs en tête, 300 au plus', () => {
    const s = { exp: {}, runs: 0 } as SaveData;
    for (let i = 0; i < 305; i++) addAlbum(s, { kind: 'record', title: `#${i}`, text: '', img: '' });
    expect(s.album).toHaveLength(300);
    expect(s.album![0].title).toBe('#304');
  });
});

describe('Protecteur', () => {
  it('pas plus de 20 PV perdus par tour, puis ça repart au tour suivant', () => {
    const c = new Combat({ character: 'riolu', deck: makeDeck(['charge']), enemies: ['rattata'], seed: 'PROTEC', relics: ['protecteur'] } as never);
    c.drainEvents();
    c.player.hp = c.player.maxHp = 200;
    c.loseHp(c.player, 'player', 15, 'carte');
    c.loseHp(c.player, 'player', 15, 'carte');
    expect(c.player.hp).toBe(180);
    c.loseHp(c.player, 'player', 50, 'carte');
    expect(c.player.hp).toBe(180);
    c.turn++;
    c.loseHp(c.player, 'player', 50, 'carte');
    expect(c.player.hp).toBe(160);
  });
});

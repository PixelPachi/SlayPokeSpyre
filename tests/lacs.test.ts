// Pokémon des lacs (acte 3), Chaînes Rouges et Rune Sort.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { lacsEvent } from '../src/data/events-lacs';
import { cardDef } from '../src/data/cards';

const deck = Array.from({ length: 8 }, (_, i) => ({ uid: i + 1, defId: 'abri', upgraded: false }));

it('la rencontre des lacs ouvre l’acte 3, avec un seul des trois qui parle', () => {
  const run = new Run('LACS', 'riolu');
  run.act = 3;
  expect(run.needsWelcome).toBe(true);
  const ev = lacsEvent(run);
  expect(ev.choices).toHaveLength(3);
  expect(['crehelf', 'crefollet', 'crefadet']).toContain(run.lacGuide);
  ev.choices[1].apply(run);
  expect(run.relics).toContain('chaines-rouges');
  ev.choices[0].apply(run);
  expect(run.deck.some((c) => c.defId.startsWith('lac-'))).toBe(true);
});

it('les Chaînes Rouges bloquent Dialga Primal pendant 2 tours', () => {
  const c = new Combat({ character: 'riolu', deck, enemies: ['dialga-primal'], seed: 'CH', relics: ['chaines-rouges'], hp: 300, maxHp: 300, act: 4, boss: true } as never);
  const names: string[] = [];
  for (let t = 0; t < 3; t++) { c.endPlayerTurn(); for (const e of c.enemies) c.enemyAct(e.uid); c.endEnemyTurn(); names.push(c.drainEvents().filter((e) => e.type === 'enemy-move').map((e) => (e as { name: string }).name).join(' ')); }
  expect(names.filter((n) => n.includes('Chaînes Rouges'))).toHaveLength(2);
  expect(names[2]).not.toContain('Chaînes Rouges');
});

it('la Rune Sort retire 25 % des PV des dominants seulement', () => {
  const a = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'RS', relics: ['rune-sort'], elite: true } as never);
  const b = new Combat({ character: 'riolu', deck, enemies: ['rattata'], seed: 'RS', relics: ['rune-sort'] } as never);
  expect(a.enemies[0].hp).toBe(a.enemies[0].maxHp - Math.floor(a.enemies[0].maxHp * 0.25));
  expect(b.enemies[0].hp).toBe(b.enemies[0].maxHp);
});

it('Savoir de Créhelf ajoute un talent gratuit, Volonté de Créfadet donne 10 Protection et une stat', () => {
  const d = [{ uid: 1, defId: 'lac-savoir', upgraded: false }, { uid: 2, defId: 'lac-volonte', upgraded: false }, ...deck.map((c) => ({ ...c, uid: c.uid + 10 }))];
  const c = new Combat({ character: 'riolu', deck: d, enemies: ['rattata'], seed: 'SV', relics: [], hp: 200, maxHp: 200 } as never);
  c.player.energy = 9;
  for (const id of ['lac-savoir', 'lac-volonte']) { const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id)!; if (!c.hand.includes(k)) c.hand.push(k); c.play(k.uid); }
  c.endPlayerTurn(); for (const e of c.enemies) c.enemyAct(e.uid); c.endEnemyTurn();
  expect(c.player.block).toBeGreaterThanOrEqual(10);
  expect((c.player.statuses.attaque ?? 0) + (c.player.statuses.defense ?? 0)).toBe(1);
  const talent = c.hand.find((x) => cardDef(x.defId).category === 'talent' && cardDef(x.defId).character === 'riolu');
  expect(talent).toBeTruthy();
});

it('cartes chromatiques : Étincelles, carte rendue chromatique, Éclat Éternel', () => {
  const d = ['chr-paillettes', 'chr-reflet-irise', 'chr-eclat-eternel', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'riolu', deck: d, enemies: ['rattata'], seed: 'CHR', relics: ['charme-chroma'], skin: 'shiny', hp: 200, maxHp: 200 } as never);
  c.player.energy = 9;
  const take = (id: string) => { const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id)!; if (!c.hand.includes(k)) c.hand.push(k); return k; };
  c.player.statuses.etincelle = 0;
  c.play(take('chr-paillettes').uid);
  expect(c.player.statuses.etincelle).toBe(2);
  take('abri');
  c.play(take('chr-reflet-irise').uid);
  expect(c.hand.some((k) => c.isChromaCard(k.uid))).toBe(true);
  c.play(take('chr-eclat-eternel').uid);
  expect(c.player.powers['eclat-eternel']).toBe(1);
});

it('les cartes chromatiques ne sont proposées qu’avec le skin Chromatique', () => {
  const a = new Run('CHRO', 'riolu'); a.applySkin('shiny');
  const b = new Run('CHRO', 'riolu');
  const seen = (r: Run) => { const s = new Set<string>(); for (let i = 0; i < 200; i++) for (const id of r.cardChoices('combat')) s.add(id.replace(/\*$/, '')); return [...s]; };
  expect(seen(a).some((id) => id.startsWith('chr-'))).toBe(true);
  expect(seen(b).some((id) => id.startsWith('chr-'))).toBe(false);
});

it('Sable Ardent : Brûlure puis Détonation avec garde', () => {
  const d = ['can-sable-ardent', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'caninos', deck: d, enemies: ['kicklee'], seed: 'SA', relics: [] } as never);
  const k = [...c.hand, ...c.drawPile].find((x) => x.defId === 'can-sable-ardent')!; if (!c.hand.includes(k)) c.hand.push(k);
  const e = c.enemies[0]; const hp = e.hp; const b = c.player.block;
  c.play(k.uid, e.uid);
  expect(e.statuses.brulure ?? 0).toBe(0);
  expect(hp - e.hp).toBeGreaterThanOrEqual(6);
  expect(c.player.block - b).toBe(3);
});

it('Aromabrume améliore la main pour le combat, sans toucher au deck', () => {
  const deck2 = ['n-aromabrume', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'riolu', deck: deck2, enemies: ['rattata'], seed: 'AR', relics: [] } as never);
  const k = [...c.hand, ...c.drawPile].find((x) => x.defId === 'n-aromabrume')!; if (!c.hand.includes(k)) c.hand.push(k);
  c.play(k.uid);
  expect(c.hand.length).toBeGreaterThan(0);
  expect(c.hand.every((x) => x.upgraded)).toBe(true);
  expect(deck2.every((x) => !x.upgraded)).toBe(true);
});

it('Feu d’Enfer : Détonation plus forte qui rallume la Brûlure', () => {
  const d = ['can-feu-enfer', 'can-sable-ardent', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'caninos', deck: d, enemies: ['kicklee'], seed: 'FE', relics: [], hp: 200, maxHp: 200 } as never);
  c.player.energy = 9;
  const take = (id: string) => { const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id)!; if (!c.hand.includes(k)) c.hand.push(k); return k; };
  c.play(take('can-feu-enfer').uid);
  const e = c.enemies[0]; const hp = e.hp;
  c.play(take('can-sable-ardent').uid, e.uid);
  expect(hp - e.hp).toBeGreaterThanOrEqual(9);
  expect(e.statuses.brulure).toBe(2);
});

it('Draco-Charge : +5 par coup sur la prochaine attaque seulement', () => {
  const d = ['n-draco-charge', 'can-double-pied', 'can-double-pied', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'caninos', deck: d, enemies: ['kicklee'], seed: 'DC', relics: [], hp: 200, maxHp: 200 } as never);
  c.player.energy = 9;
  const e = c.enemies[0]; e.hp = e.maxHp = 500;
  const take = (id: string) => { const k = [...c.hand, ...c.drawPile].find((x) => x.defId === id && !c.discardPile.includes(x))!; if (!c.hand.includes(k)) c.hand.push(k); return k; };
  c.play(take('n-draco-charge').uid, e.uid);
  expect(c.player.statuses.affutage).toBe(5);
  let hp = e.hp; c.play(take('can-double-pied').uid, e.uid); const boosted = hp - e.hp;
  expect(c.player.statuses.affutage ?? 0).toBe(0);
  hp = e.hp; c.play(take('can-double-pied').uid, e.uid); const normal = hp - e.hp;
  expect(boosted - normal).toBe(10);
});

it('les murs retirent 5 dégâts à chaque coup subi, sans se cumuler, et s’usent après chaque tour ennemi', async () => {
  const { computeDamage } = await import('../src/core/combat');
  const att = { statuses: {}, types: ['normal'] } as never;
  const def = (s: Record<string, number>) => ({ statuses: s, types: ['combat'] }) as never;
  const base = computeDamage(20, att, def({}), 'eau').amount;
  expect(computeDamage(20, att, def({ 'mur-protection': 3 }), 'eau').amount).toBe(base - 5);
  expect(computeDamage(20, att, def({ 'mur-protection': 3, 'mur-lumiere': 2 }), 'eau').amount).toBe(base - 5);
  expect(computeDamage(3, att, def({ 'mur-lumiere': 1 }), 'eau').amount).toBe(0);
  const d = ['protection', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri', 'abri'].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'riolu', deck: d, enemies: ['rattata'], seed: 'MUR', relics: [], hp: 200, maxHp: 200 } as never);
  const k = [...c.hand, ...c.drawPile].find((x) => x.defId === 'protection')!; if (!c.hand.includes(k)) c.hand.push(k);
  c.play(k.uid);
  expect(c.player.statuses['mur-protection']).toBe(5);
  expect(c.player.block).toBe(0);
  c.endPlayerTurn(); for (const e of c.enemies) c.enemyAct(e.uid); c.endEnemyTurn();
  expect(c.player.statuses['mur-protection']).toBe(4);
});

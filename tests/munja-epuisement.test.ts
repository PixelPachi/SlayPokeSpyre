// Munja : cartes autour des cartes épuisées.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';

const mk = (hand: string[], extra: Partial<Record<string, unknown>> = {}) => {
  const deck = [...hand, ...Array.from({ length: 10 }, () => 'mun-griffe')].map((defId, i) => ({ uid: i + 1, defId, upgraded: false }));
  const c = new Combat({ character: 'munja', deck, enemies: ['rattata'], seed: 'EP', relics: [], hp: 1, maxHp: 1, ...extra } as never);
  // main contrôlée
  c.drawPile.push(...c.hand.splice(0));
  c.hand = hand.map((_id, i) => c.drawPile.splice(c.drawPile.findIndex((k) => k.uid === i + 1), 1)[0]);
  c.player.energy = 5;
  c.drainEvents();
  return c;
};
const play = (c: Combat, id: string) => { const k = c.hand.find((x) => x.defId === id)!; expect(c.play(k.uid, c.aliveEnemies()[0].uid)).toBe(true); };

it('Ombre Rampante : 7 dégâts puis choix de la carte à épuiser', () => {
  const c = mk(['mun-ombre-rampante', 'mun-griffe', 'mun-mue']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.types = ['eau'];
  play(c, 'mun-ombre-rampante');
  expect(e.hp).toBe(200 - Math.floor(7 * 1.25));
  expect(c.pendingPick?.from).toBe('main');
  expect(c.canPlay(c.hand[0])).toBe(false);
  c.pickCard(c.hand.find((x) => x.defId === 'mun-mue')!.uid);
  expect(c.pendingPick).toBeNull();
  expect(c.exhaustCount()).toBe(1);
});

it('Châtiment Spectral et Hurlement grandissent avec les cartes épuisées', () => {
  const c = mk(['mun-chatiment-spectral', 'mun-hurlement-outre-tombe']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.types = ['eau'];
  for (let i = 0; i < 4; i++) c.exhaustPile.push({ uid: 900 + i, defId: 'mun-griffe', upgraded: false });
  play(c, 'mun-chatiment-spectral');
  expect(e.hp).toBe(200 - Math.floor(17 * 1.25));
  play(c, 'mun-hurlement-outre-tombe');
  expect(c.player.block).toBe(8);
});

it('Tour de Magie échange une carte de la main contre une carte épuisée', () => {
  const c = mk(['mun-tour-de-magie', 'mun-griffe']);
  c.exhaustPile.push({ uid: 950, defId: 'mun-lien-du-destin', upgraded: false });
  play(c, 'mun-tour-de-magie');
  expect(c.pendingPick?.swap).toBe(true);
  c.pickCard(c.hand[0].uid);
  expect(c.hand.map((k) => k.uid)).toEqual([950]);
  expect(c.exhaustPile.some((k) => k.defId === 'mun-griffe')).toBe(true);
  expect(c.pendingPick).toBeNull();
});

it('Voile Nocturne : chaque carte épuisée blesse et protège', () => {
  const c = mk(['mun-voile-nocturne', 'mun-mue']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.types = ['eau'];
  play(c, 'mun-voile-nocturne');
  expect(c.exhaustCount()).toBe(0); // le talent ne compte pas
  play(c, 'mun-mue');
  expect(e.hp).toBe(196);
  expect(c.player.block).toBe(2);
});

it('Feu Follet brûle par Malédiction consumée ; Lien du Destin', () => {
  const c = mk(['mun-feu-follet', 'voeu-brise', 'cauchemar', 'mun-lien-du-destin']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 300;
  play(c, 'mun-feu-follet');
  expect(e.statuses.brulure).toBe(6);
  for (let i = 0; i < 13; i++) c.exhaustPile.push({ uid: 800 + i, defId: 'mun-griffe', upgraded: false });
  play(c, 'mun-lien-du-destin');
  expect(e.hp).toBe(1);
});

it('Hantise : 2 cartes épuisées et une malédiction dans la pioche', () => {
  const c = mk(['mun-hantise']);
  for (let i = 0; i < 3; i++) c.exhaustPile.push({ uid: 700 + i, defId: 'mun-griffe', upgraded: false });
  const before = c.drawPile.length;
  play(c, 'mun-hantise');
  expect(c.drawPile.length).toBe(before + 3);
  expect(c.exhaustCount()).toBe(1);
});

it('Griffe Ombre : 14 dégâts de base avec 3 cartes épuisées', () => {
  const c = mk(['mun-griffe-ombre', 'mun-griffe-ombre']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.types = ['eau'];
  play(c, 'mun-griffe-ombre');
  expect(e.hp).toBe(200 - Math.floor(8 * 1.25));
  for (let i = 0; i < 3; i++) c.exhaustPile.push({ uid: 600 + i, defId: 'mun-griffe', upgraded: false });
  play(c, 'mun-griffe-ombre');
  expect(e.hp).toBe(200 - Math.floor(8 * 1.25) - Math.floor(14 * 1.25));
});

it('Vantardise : épuise, puis pioche 2', () => {
  const c = mk(['mun-vantardise', 'mun-mue']);
  play(c, 'mun-vantardise');
  c.pickCard(c.hand[0].uid);
  expect(c.hand.length).toBe(2);
});

it('Rancune : jusqu’à 3 cartes de la défausse, 4 Protection chacune, on peut s’arrêter', () => {
  const c = mk(['mun-rancune']);
  c.discardPile.push(...c.drawPile.splice(0, 4));
  play(c, 'mun-rancune');
  expect(c.pendingPick?.from).toBe('defausse');
  c.pickCard(c.discardPile[0].uid);
  c.pickCard(c.discardPile[0].uid);
  c.finishPick();
  expect(c.player.block).toBe(8);
  expect(c.exhaustCount()).toBe(2);
});

it('Hantise Giratina : intangible pendant le tour ennemi, 22 dégâts au tour suivant', () => {
  const c = mk(['mun-hantise-giratina']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200;
  play(c, 'mun-hantise-giratina');
  expect(c.player.statuses.intangible).toBe(1);
  c.endPlayerTurn();
  e.intent = { id: 'x', name: 'Coup', weight: 1, intent: 'attaque', damage: 50, playerStatus: { status: 'peur', stacks: 2 } } as never;
  c.enemyAct(e.uid);
  expect(c.player.statuses.peur).toBeUndefined();
  c.endEnemyTurn();
  expect(c.player.statuses.intangible).toBeUndefined();
  expect(e.hp).toBe(178);
});

it('Onde Trouble : l’ennemi renonce à son attaque et s’inflige la moitié', () => {
  const c = mk(['mun-onde-trouble']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.statuses = {};
  e.intent = { id: 'x', name: 'Coup', weight: 1, intent: 'attaque', damage: 10, hits: 2 } as never;
  play(c, 'mun-onde-trouble');
  expect(e.hp).toBe(190);
  expect(e.intent.damage).toBeUndefined();
});

it('Reflet : Mue contre une attaque à plusieurs coups ; Ténacité : Mue au tour suivant sans carte Mue', () => {
  const c = mk(['mun-reflet', 'mun-tenacite']);
  const e = c.aliveEnemies()[0];
  e.intent = { id: 'x', name: 'Coup', weight: 1, intent: 'attaque', damage: 3, hits: 3 } as never;
  play(c, 'mun-reflet');
  expect(c.player.statuses.mue).toBe(1);
  expect(c.player.block).toBe(7);
  play(c, 'mun-tenacite');
  expect(c.player.statuses.tenace).toBe(1);
  expect(c.nextMue).toBe(2);
});

it('Abri : les attaques sont annulées jusqu’au prochain tour, et il ne revient jamais', () => {
  const c = mk(['mun-abri', 'mun-tour-de-magie', 'mun-griffe']);
  play(c, 'mun-abri');
  expect(c.player.statuses['abri-total']).toBe(1);
  play(c, 'mun-tour-de-magie'); // seule carte épuisée : l'Abri, qui ne peut pas revenir
  expect(c.pendingPick).toBeNull();
  c.endPlayerTurn();
  const e = c.aliveEnemies()[0];
  e.intent = { id: 'x', name: 'Coup', weight: 1, intent: 'attaque', damage: 50, hits: 3 } as never;
  c.player.statuses.mue = 1;
  c.enemyAct(e.uid);
  expect(c.player.statuses.mue).toBe(1);
  c.endEnemyTurn();
  expect(c.player.statuses['abri-total']).toBeUndefined();
});

it('Malédiction et Jet de Sable au début du tour ; Munja ne perd rien', () => {
  const c = mk(['mun-malediction', 'mun-jet-de-sable']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 100; e.block = 20;
  play(c, 'mun-malediction');
  play(c, 'mun-jet-de-sable');
  expect(c.player.hp).toBe(1);
  c.endPlayerTurn();
  e.intent = { id: 'x', name: 'Rien', weight: 1, intent: 'boost' } as never;
  c.enemyAct(e.uid); c.endEnemyTurn();
  expect(e.hp).toBe(94);
  expect(e.statuses.attaque).toBe(-1);
});

it('Esprit Frappeur : l’ennemi qui brise une Mue subit 30 dégâts', () => {
  const c = mk(['mun-esprit-frappeur']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 100;
  play(c, 'mun-esprit-frappeur');
  c.player.statuses.mue = 2;
  c.endPlayerTurn();
  e.intent = { id: 'x', name: 'Coup', weight: 1, intent: 'attaque', damage: 5, hits: 1 } as never;
  c.enemyAct(e.uid);
  expect(c.player.statuses.mue).toBe(1);
  expect(e.hp).toBe(70);
});

it('Mauvais Rêve : rien sur une cible saine ; épuisé, il ramène une carte', () => {
  const c = mk(['mun-mauvais-reve', 'mun-ombre-rampante']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 200; e.statuses = {};
  play(c, 'mun-mauvais-reve');
  expect(e.hp).toBe(200);
  const reve = c.discardPile.find((k) => k.defId === 'mun-mauvais-reve')!;
  c.discardPile.splice(c.discardPile.indexOf(reve), 1);
  c.hand.push(reve);
  c.exhaustPile.push({ uid: 990, defId: 'mun-griffe', upgraded: false });
  play(c, 'mun-ombre-rampante');
  c.pickCard(reve.uid);
  expect(c.hand.some((k) => k.uid === 990)).toBe(true);
});

it('Lévikinésie épuisée : 4 Confusion à tous les ennemis', () => {
  const c = mk(['mun-levikinesie', 'mun-vantardise']);
  play(c, 'mun-vantardise');
  c.pickCard(c.hand.find((k) => k.defId === 'mun-levikinesie')!.uid);
  expect(c.aliveEnemies()[0].statuses.confusion).toBe(4);
});

it('Malédictions : dégâts et Protection par malédiction, Possession, Maléfice', () => {
  const c = mk(['mun-lame-maudite', 'mun-coquille-hantee', 'mun-possession', 'voeu-brise', 'cauchemar']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 300; e.types = ['eau'];
  c.player.energy = 10;
  expect(c.curseCount()).toBe(2);
  play(c, 'mun-lame-maudite');
  expect(e.hp).toBe(300 - Math.floor(18 * 1.25));
  play(c, 'mun-coquille-hantee');
  expect(c.player.block).toBe(9);
  const before = e.hp;
  expect(c.canPlay(c.hand.find((k) => k.defId === 'voeu-brise')!)).toBe(false);
  play(c, 'mun-possession');
  play(c, 'voeu-brise');
  expect(e.hp).toBe(before - 6);
  expect(c.exhaustPile.some((k) => k.defId === 'voeu-brise')).toBe(true);
});

it('Rituel Maudit : les malédictions de la main deviennent des cartes de Munja gratuites', () => {
  const c = mk(['mun-rituel-maudit', 'poisse', 'entrave']);
  play(c, 'mun-rituel-maudit');
  expect(c.hand.length).toBe(2);
  for (const k of c.hand) { expect(k.defId.startsWith('mun-')).toBe(true); expect(c.costOf(k)).toBe(0); }
});

it('Pacte d’Outre-Tombe : malédiction ajoutée au deck pour de bon ; Exil les purge', () => {
  const c = mk(['mun-pacte-outre-tombe', 'mun-exil', 'regard-noir']);
  play(c, 'mun-pacte-outre-tombe');
  expect(c.copiedCards.length).toBe(1);
  expect(c.curseCount()).toBe(2);
  play(c, 'mun-exil');
  expect(c.curseCount()).toBe(0);
  expect(c.player.block).toBe(12);
});

it('Carapace Vide et Ningale Éternel', () => {
  const c = mk(['mun-carapace-vide', 'mun-ningale-eternel', 'mun-mue']);
  play(c, 'mun-carapace-vide');
  play(c, 'mun-ningale-eternel');
  play(c, 'mun-mue'); // Mue + 1 Mue de Ningale Éternel (la carte est épuisée)
  expect(c.player.statuses.mue).toBe(2);
  c.endPlayerTurn();
  const e = c.aliveEnemies()[0];
  e.intent = { id: 'x', name: 'Coup', weight: 1, intent: 'attaque', damage: 3, hits: 1 } as never;
  c.enemyAct(e.uid);
  expect(c.player.statuses.mue).toBe(1);
  expect(c.player.block).toBe(4);
});

it('Ajustements : Poing Ombre, Brise-Âme, Nuée d’Esprits, Miroir Spectral, Danse Macabre', () => {
  const c = mk(['mun-poing-ombre', 'poisse', 'mun-brise-ame', 'mun-nuee-esprits', 'mun-miroir-spectral', 'mun-danse-macabre']);
  const e = c.aliveEnemies()[0]; e.hp = e.maxHp = 500;
  c.player.energy = 10;
  play(c, 'mun-poing-ombre');
  expect(c.hand.some((k) => k.defId === 'poisse')).toBe(false);
  expect(c.exhaustPile.some((k) => k.defId === 'poisse')).toBe(true);
  expect(c.canPlay(c.hand.find((k) => k.defId === 'mun-brise-ame')!)).toBe(false);
  c.player.statuses.mue = 1;
  expect(c.canPlay(c.hand.find((k) => k.defId === 'mun-brise-ame')!)).toBe(true);
  play(c, 'mun-nuee-esprits');
  expect(c.drawPile.filter((k) => k.defId === 'mun-ame').length).toBe(3);
  play(c, 'mun-miroir-spectral');
  const n = c.hand.length;
  c.exhaustPile.push({ uid: 991, defId: 'mun-coupe', upgraded: false });
  const hp = e.hp;
  play(c, 'mun-danse-macabre'); // rejoue Coupe (9 à tous)
  expect(e.hp).toBeLessThan(hp);
  expect(c.hand.length).toBe(n - 1);
});

it('Vent Argenté et Sombre Présage épuisés', () => {
  const c = mk(['mun-tri-spectral', 'mun-vent-argente', 'mun-sombre-presage']);
  play(c, 'mun-tri-spectral');
  c.pickCard(c.hand.find((k) => k.defId === 'mun-vent-argente')!.uid);
  c.pickCard(c.hand.find((k) => k.defId === 'mun-sombre-presage')!.uid);
  expect(c.player.statuses.attaque).toBe(2);
  expect(c.player.statuses.defense).toBe(2);
  expect(c.aliveEnemies()[0].statuses.poison).toBe(4);
});

it('Objets de Munja : Tissu Fauche, Poudre Argentée, Pierre Nuit', () => {
  const c = mk(['mun-mue', 'mun-mue', 'mun-mue', 'mun-mue'], { relics: ['tissu-fauche', 'poudre-argentee', 'pierre-nuit'] });
  expect(c.player.statuses.mue).toBe(1);
  c.player.energy = 4;
  for (let i = 0; i < 4; i++) play(c, 'mun-mue');
  expect(c.player.energy).toBe(1); // 4 Mue à 1 PA, puis +1 PA à la 4e carte épuisée
  c.player.statuses.mue = 1;
  c.endPlayerTurn();
  const e = c.aliveEnemies()[0];
  e.intent = { id: 'x', name: 'Coup', weight: 1, intent: 'attaque', damage: 5, hits: 3 } as never;
  c.enemyAct(e.uid);
  expect(c.player.statuses.intangible).toBe(1);
  expect(c.player.hp).toBe(1);
});

// Renforts : nouveaux Pokémon sauvages par zone — illustrations, sprites, et combats sans erreur.
import { expect, it } from 'vitest';
// @ts-ignore (module Node, utilisé seulement par les tests)
import * as fs from 'fs';
import { REINFORCEMENT_ENEMIES } from '../src/data/enemies-renforts';
import { ZONES } from '../src/data/zones';
import { Combat } from '../src/core/combat';
import { artSlug } from '../src/ui/card-assets';

it('chaque capacité a une illustration et chaque Pokémon ses sprites', () => {
  const have = new Set([...fs.readdirSync('src/assets/cartes/illustrations/ennemis'), ...fs.readdirSync('src/assets/cartes/illustrations/neutres')].map((f) => f.replace(/\.\w+$/, '')));
  const miss: string[] = [];
  for (const e of REINFORCEMENT_ENEMIES) {
    for (const m of e.moves) if (!have.has(artSlug(m.name))) miss.push(`${e.id}:${m.name}`);
    for (const k of ['front', 'shiny']) if (!fs.existsSync(`public/sprites/pokemon/${k}/${e.dex}.png`)) miss.push(`${k}/${e.dex}`);
  }
  expect(miss).toEqual([]);
});

it('chaque renfort apparaît dans une zone, et ni aux Ruines Alpha ni à la Grotte Taupiqueur', () => {
  const zones = ZONES as { id: string; encounters: string[][] }[];
  for (const e of REINFORCEMENT_ENEMIES) expect(zones.some((z) => z.id !== 'monde-glitche' && z.encounters.flat().includes(e.id))).toBe(true);
  for (const z of zones.filter((x) => x.id === 'ruines-alpha' || x.id === 'grotte-taupiqueur')) for (const id of z.encounters.flat()) expect(REINFORCEMENT_ENEMIES.some((e) => e.id === id)).toBe(false);
});

it('combats de 6 tours contre chaque renfort sans erreur', () => {
  for (const e of REINFORCEMENT_ENEMIES) {
    const c = new Combat({ character: 'riolu', deck: Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, defId: 'pisto-poing', upgraded: false })), enemies: [e.id], seed: 'R' + e.id, relics: [], hp: 999, maxHp: 999 } as never);
    for (let t = 0; t < 6 && c.phase === 'joueur'; t++) { c.endPlayerTurn(); for (const x of c.aliveEnemies()) c.enemyAct(x.uid); c.endEnemyTurn(); }
    expect(c.player.hp).toBeGreaterThan(0);
  }
});

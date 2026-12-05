import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
const run = new Run('SIM-munja-base-0', 'munja');
const c = new Combat({ character: 'munja', deck: run.deck, enemies: ['chenipotte', 'chenipotte', 'zigzaton'], seed: 'T1', hp: run.hp, maxHp: run.maxHp, relics: run.relics, act: 1 } as never);
c.drainEvents();
for (let t = 0; t < 8 && c.phase === 'joueur'; t++) {
  const inc = c.aliveEnemies().map((e) => `${e.defId}:${c.previewIntentDamage(e)}x${e.intent.hits ?? 1}(${e.intent.name ?? e.intent.id})`).join(', ');
  console.log(`T${t} hp=${c.player.hp} blk=${c.player.block} mue=${c.player.statuses.mue ?? 0} PA=${c.player.energy} main=[${c.hand.map((k) => c.def(k).id.replace('mun-', '')).join(',')}] ennemis=${inc}`);
  for (let k = 0; k < 10; k++) {
    const p = c.hand.filter((x) => c.canPlay(x)); if (!p.length) break;
    const inc2 = c.aliveEnemies().reduce((s, e) => s + (c.previewIntentDamage(e) ?? 0) * (e.intent.hits ?? 1), 0);
    const d = p.find((x) => ['mun-mue', 'mun-depit'].includes(x.defId) && inc2 > c.player.block && !(c.player.statuses.mue)) ?? p.find((x) => !['mun-mue'].includes(x.defId)) ;
    if (!d) break;
    const tg = c.aliveEnemies().sort((a, b) => a.hp - b.hp)[0];
    c.play(d.uid, c.needsTarget(d) ? tg.uid : undefined); c.drainEvents();
    console.log(`   joue ${d.defId} -> blk=${c.player.block} mue=${c.player.statuses.mue ?? 0}`);
  }
  c.endPlayerTurn(); for (const e of c.aliveEnemies()) { if ((c.phase as string) !== 'ennemi') break; c.enemyAct(e.uid); } if ((c.phase as string) === 'ennemi') c.endEnemyTurn(); c.drainEvents();
}
console.log('fin', c.phase, c.player.hp);

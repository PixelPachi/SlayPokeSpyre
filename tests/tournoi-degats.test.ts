// Tournoi des Champions : les dégâts affichés (intention et cartes annoncées) correspondent aux dégâts réels.
import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
import { Run } from '../src/core/run';
import { championEnemies, TOURNOI_ROSTER } from '../src/data/champions';
import { championSetup } from '../src/core/tournoi';
it('les dégâts annoncés par chaque champion sont exactement ceux qu’il inflige', () => {
  const out: string[] = []; let ok = 0, bad = 0;
  for (const ch of TOURNOI_ROSTER) for (const round of [0, 3, 6]) for (let s = 0; s < 4; s++) {
    const run = new Run('D' + s, 'riolu');
    const setup = championSetup('D' + s, round, { character: ch }, run.deck);
    const c = new Combat({ character: 'riolu', deck: run.deck, enemies: championEnemies(ch), seed: `D${ch}${round}${s}`, relics: [], hp: 9999, maxHp: 9999, champion: setup } as never);
    for (let t = 0; t < 4; t++) {
      c.endPlayerTurn();
      for (const e of c.aliveEnemies()) {
        c.player.block = 0; c.player.statuses = {};
        const moves = [e.intent, ...(e.extraIntents ?? [])];
        const pd = c.previewChampionDamages(e);
        const exp = moves.reduce((sum, m, i) => sum + (pd[i] ?? 0) * (m.hits ?? 1), 0) + c.previewChampionMarkLoss(e).reduce((a, b) => a + b, 0);
        const hp = c.player.hp;
        c.enemyAct(e.uid);
        const got = hp - c.player.hp;
        if (got === exp) ok++; else { bad++; out.push(`${ch} R${round} s${s} t${t} ${e.name}: prévu ${exp} réel ${got} | ${moves.map((m) => `${m.name}[${m.damage ?? '-'}${m.hits && m.hits > 1 ? 'x' + m.hits : ''} ${m.playerStatus?.status ?? ''} ${m.selfStatus?.status ?? ''}]`).join(' ')}`); }
      }
      c.endEnemyTurn();
    }
  }
  expect(out.slice(0, 5)).toEqual([]);
  expect(ok).toBeGreaterThan(400);
  void bad;
});

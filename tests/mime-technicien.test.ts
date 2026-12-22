import { expect, it } from 'vitest';
import { Combat } from '../src/core/combat';
it('Technicien s’applique aussi aux cartes temporairement à 0 PA', () => {
  const mk = (free: boolean) => {
    const c = new Combat({ character: 'mime', deck: Array.from({ length: 6 }, (_, i) => ({ uid: i + 1, defId: 'abri', upgraded: false })).concat([{ uid: 50, defId: 'mime-torgnoles', upgraded: false }]), enemies: ['rattata'], seed: 'T', relics: [] } as never);
    const k = [...c.hand, ...c.drawPile].find((x) => x.uid === 50)!;
    if (!c.hand.includes(k)) { c.drawPile.splice(c.drawPile.indexOf(k), 1); c.hand.push(k); }
    const e = c.enemies[0]; e.hp = e.maxHp = 200; e.statuses = {};
    if (free) c.freeUids.add(50);
    c.player.energy = 3;
    c.playCard(50, e.uid);
    return 200 - e.hp;
  };
  const a = mk(false), b = mk(true);
  expect(b).toBeGreaterThan(a);
});

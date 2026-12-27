import { describe, it, expect } from 'vitest';
import { Combat } from '../src/core/combat';
import { CHARACTERS } from '../src/data/characters';
import { Run } from '../src/core/run';
import { QUEST_EVENTS, QUEST_FOLLOWUPS, pendingQuest } from '../src/data/events-quetes';
import { togepiPool } from '../src/core/combat/nuit';

const fight = (seed: string, character = 'riolu') =>
  new Combat({ character, deck: CHARACTERS[character as 'riolu'].starterDeck.map((id, i) => ({ uid: i + 1, defId: id, upgraded: false })), enemies: ['rattata', 'rattata'], seed, relics: ['togepi'], hp: 80, maxHp: 80, act: 1 } as never);

describe('Togepi (quête de l’Œuf Mystère)', () => {
  it('l’œuf pris à un acte éclot à l’acte suivant et donne l’objet Togepi', () => {
    const run = new Run('TOGE', 'riolu');
    const ev = QUEST_EVENTS.find((e) => e.id === 'quete-togepi-1')!;
    ev.choices[0].apply(run);
    expect(run.relics).toContain('oeuf-togepi');
    expect(pendingQuest(run)).toBeUndefined();
    run.act = 2;
    expect(pendingQuest(run)).toBe('quete-togepi-2');
    QUEST_FOLLOWUPS.find((e) => e.id === 'quete-togepi-2')!.choices[0].apply(run);
    expect(run.relics).toContain('togepi');
    expect(run.relics).not.toContain('oeuf-togepi');
  });

  it('chaque combat commence avec Togepi (20 PV), qui copie ta Protection', () => {
    const c = fight('T1');
    expect(c.ally?.kind).toBe('togepi');
    expect(c.ally?.hp).toBe(20);
    c.gainBlock(c.player, 'player', 7);
    expect(c.ally?.block).toBe(7);
  });

  it('Métronome joue une carte de n’importe quel Pokémon, sans planter, avec tous les personnages', () => {
    expect(new Set(togepiPool().map((d) => d.character)).size).toBeGreaterThan(8);
    for (const ch of Object.keys(CHARACTERS)) {
      for (let s = 0; s < 6; s++) {
        const c = fight(`M${ch}${s}`, ch);
        for (let t = 0; t < 4 && c.phase === 'joueur'; t++) {
          c.endPlayerTurn();
          for (const e of c.enemies) if (e.hp > 0 && (c.phase as string) === 'ennemi') c.enemyAct(e.uid);
          if ((c.phase as string) === 'ennemi') c.endEnemyTurn();
        }
        expect(c.events.some((e) => e.type === 'player-move' && String((e as { name: string }).name).startsWith('Togepi utilise Métronome'))).toBe(true);
      }
    }
  });

  it('les ennemis attaquent Togepi environ une fois sur deux', () => {
    let onTogepi = 0, total = 0;
    for (let s = 0; s < 40; s++) {
      const c = fight(`A${s}`);
      c.endPlayerTurn();
      for (const e of c.enemies) if (e.hp > 0 && (c.phase as string) === 'ennemi') { const n = c.events.length; c.enemyAct(e.uid); const ev = c.events.slice(n); if (ev.some((x) => x.type === 'damage')) { total++; if (ev.some((x) => x.type === 'damage' && (x as { target: unknown }).target === 'allie')) onTogepi++; } }
    }
    expect(total).toBeGreaterThan(20);
    expect(onTogepi / total).toBeGreaterThan(0.25);
    expect(onTogepi / total).toBeLessThan(0.75);
  });
});

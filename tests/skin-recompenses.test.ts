import { describe, expect, it } from 'vitest';
import { Run } from '../src/core/run';
import { allCards, cardDef } from '../src/data/cards';
import { skinDef, SKINS } from '../src/data/skins';
import type { CharacterId } from '../src/core/model';

describe('récompenses des skins', () => {
  it('chaque skin qui a des cartes les propose en récompense', () => {
    for (const [ch, list] of Object.entries(SKINS) as [CharacterId, { id: string }[]][]) {
      for (const sk of list) {
        const own = allCards().filter((c) => c.skin === sk.id && (c.character === ch || c.character === 'normal') && c.rarity !== 'depart' && !c.special);
        if (!own.length) continue;
        const r = new Run(`SK-${ch}-${sk.id}`, ch);
        r.applySkin(sk.id, skinDef(ch, sk.id));
        let seen = 0;
        for (let i = 0; i < 30; i++) seen += r.cardChoices('combat').filter((id) => cardDef(id).skin === sk.id).length;
        expect(seen, `${ch}/${sk.id}`).toBeGreaterThan(8);
      }
    }
  });
});

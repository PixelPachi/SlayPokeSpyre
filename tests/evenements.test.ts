import { it, expect } from 'vitest';
// @ts-ignore (module Node, utilisé seulement par les tests)
import { existsSync } from 'fs';
import { EVENTS } from '../src/data/events';
import { TAROT_EVENTS } from '../src/data/events-tarot';
import { ZONES } from '../src/data/zones';
import { Run } from '../src/core/run';
it('événements', () => {
  const zones = new Set(ZONES.map((z) => z.id));
  const pb: string[] = [];
  const ids = new Set<string>();
  const r = new Run('EVT', 'riolu'); r.money = 0; r.hp = 1; r.bossIds = ['prismillon']; r.act = 2;
  for (const e of [...EVENTS, ...TAROT_EVENTS]) {
    if (ids.has(e.id)) pb.push(`doublon ${e.id}`); ids.add(e.id);
    if (e.zone && !zones.has(e.zone)) pb.push(`zone inconnue ${e.id} ${e.zone}`);
    const choices = e.build ? e.build(r).choices : e.choices; // choix calculés pour la run (Kecleon, fantôme)
    if (!choices.length) pb.push(`sans choix ${e.id}`);
    const imgs = [e.image, ...(e.images ?? [])];
    for (const im of imgs) if (im && !existsSync(`public/${im}`) && !existsSync(`src/assets/${im}`)) pb.push(`image ${e.id} ${im}`);
    // au moins un choix toujours possible, même pauvre et à 1 PV
    if (!choices.some((c) => !c.available || c.available(r))) pb.push(`bloqué (0 ₽, 1 PV) ${e.id}`);
    if (e.reversed && !e.reversed.choices.some((c) => !c.available || c.available(r))) pb.push(`inversé bloqué ${e.id}`);
  }
  expect(pb).toEqual([]);
});

it('Quelorior reçoit des capacités signature copiées des événements (il refuse les cartes normales)', async () => {
  const { Run } = await import('../src/core/run');
  const { eventCards } = await import('../src/data/signatures');
  const { isCopy } = await import('../src/data/copies');
  const r = new Run('EVQ', 'quelorior');
  for (const k of ['combat', 'elite', 'boss'] as const) {
    const id = eventCards(r, k)[0];
    expect(isCopy(id), id).toBe(true);
    const before = r.deck.length; r.addCard(id); expect(r.deck.length).toBe(before + 1);
  }
});

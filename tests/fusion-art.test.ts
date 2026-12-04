// Fusions (Pension) : illustration de la première carte, côté du Duo conservé.
import { expect, it } from 'vitest';
import { cardDef, fusionId } from '../src/data/cards';
import { copyId } from '../src/data/copies';
import { renderCard } from '../src/ui/card';

const img = (html: string) => /class="card-art[^"]*"[^>]*?(?:src="([^"]+)"|background-image:url\('([^']+)'\))/.exec(html)?.slice(1).find(Boolean)
  ?? /<img[^>]+src="([^"]+)"/.exec(html)?.[1];

it('Duo : Négapi + Négapi reste Négapi, Posipi + Posipi reste Posipi, mélange = double', () => {
  expect(cardDef(fusionId('duo-bouclier', false, 'duo-etincelle', false)).duoSide).toBe('negapi');
  expect(cardDef(fusionId('duo-eclair', false, 'duo-coup-main', false)).duoSide).toBe('posipi');
  expect(cardDef(fusionId('duo-bouclier', false, 'duo-eclair', false)).duoSide).toBeUndefined();
});

it('une fusion affiche l’illustration de sa première carte', () => {
  for (const [a, b] of [['duo-eclair', 'duo-bouclier'], ['griffe', 'morsure'], [copyId('rattata', 'charge'), copyId('roucool', 'tornade')]]) {
    const f = renderCard(cardDef(fusionId(a, false, b, false)));
    const first = renderCard(cardDef(a));
    expect(img(f)).toBeTruthy();
    expect(img(f)).toBe(img(first));
  }
});

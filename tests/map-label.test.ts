import { expect, it } from 'vitest';
import { nodeLabel } from '../src/ui/map-view';
it('les cases de la carte ont un nom (pas de boucle infinie)', () => {
  expect(nodeLabel('combat')).toBe('Combat');
  expect(nodeLabel('boutique')).toBe('Marché Kecleon');
});

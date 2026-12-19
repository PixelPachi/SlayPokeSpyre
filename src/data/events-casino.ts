// Quelorior Flambeur : le Casino de Léopardus. Rouge ou noir à la roulette — tout ou rien, et il peut revenir dans la même run.
import type { Run } from '../core/run';
import type { GameEvent } from './events';

export function casinoEvent(run: Run): GameEvent {
  // La couleur gagnante est tirée dès l'arrivée : impossible de la deviner
  const winner: 'rouge' | 'noir' = run.rng.next() < 0.5 ? 'rouge' : 'noir';
  const bet = (color: 'rouge' | 'noir') => (r: Run) => {
    const stake = r.money;
    if (color === winner) { r.money += stake; return `La bille hésite… et tombe sur le ${winner} ! Léopardus siffle d’admiration et te tend tes gains : +${stake} ₽ (tu as maintenant ${r.money} ₽).`; }
    r.money = 0;
    return `La bille rebondit… et s’arrête sur le ${winner}. Léopardus ramasse tes ${stake} ₽ d’un coup de patte, un sourire en coin. « La maison gagne toujours. »`;
  };
  return {
    id: 'casino', title: 'Le Casino de Léopardus', image: 'sprites/pokemon/front/510.png',
    text: `Entre deux rochers, une tenture pourpre cache une salle de jeu clandestine. Léopardus fait tourner une roulette sous un lustre de cristaux : « Rouge ou noir, cher ami. Tu doubles tout… ou tu perds tout. » Tu as ${run.money} ₽ en poche.`,
    choices: [
      { label: '🔴 Tout miser sur le rouge', detail: `Gagne : ${run.money * 2} ₽ · Perd : 0 ₽`, available: (r) => r.money > 0, apply: bet('rouge') },
      { label: '⚫ Tout miser sur le noir', detail: `Gagne : ${run.money * 2} ₽ · Perd : 0 ₽`, available: (r) => r.money > 0, apply: bet('noir') },
      { label: 'Ne pas jouer', detail: 'Garder ton argent', apply: () => 'Tu salues Léopardus et repars. Il hausse les épaules : « Tu reviendras. Ils reviennent toujours. »' },
    ],
  };
}

// Météo et terrains : activation, multiplicateurs de dégâts, durée.
import type { Combat } from './engine';
import type { WeatherId, TerrainId } from '../weather';
import type { PokeType } from '../types';
import { WEATHER, TERRAINS, isWeather, FIELD_TURNS } from '../weather';
import type { Fighter, Who } from './types';
import { mysticGuard } from './statuses/shields';

/** Air Lock (Rayquaza) annule les effets de la météo. */
export function weatherActive(c: Combat): WeatherId | null {
  return c.weather && !c.bossAlive('air-lock') ? c.weather.id : null;
}

/** Multiplicateur de dégâts dû à la météo et au terrain. */
export function fieldMult(c: Combat, type: PokeType, goggles = false): number {
  const w = goggles ? null : c.weatherActive();
  return (w ? WEATHER[w].mult[type] ?? 1 : 1) * (c.terrain ? TERRAINS[c.terrain.id].mult[type] ?? 1 : 1);
}

export function setField(c: Combat, id: WeatherId | TerrainId, _turns?: number): void {
  if (isWeather(id) && c.weather?.id !== id) c.achAdd('meteo');
  // Toutes les météos et tous les champs durent 5 tours (relancer remet le compteur à 5)
  const turns = FIELD_TURNS;
  if (isWeather(id)) {
    c.weather = { id, turns };
    c.events.push({ type: 'meteo', id, name: `${WEATHER[id].icon} ${WEATHER[id].name} !` });
  } else {
    c.terrain = { id, turns };
    c.events.push({ type: 'meteo', id, name: `${TERRAINS[id].icon} ${TERRAINS[id].name} !` });
  }
}

/** Fin d'un tour complet : dégâts de météo, soin du Champ Herbu, puis les tours restants diminuent. */
export function tickField(c: Combat): void {
  const w = c.weatherActive();
  const chip = w ? WEATHER[w].chip : undefined;
  const fighters: [Fighter, Who][] = [[c.player, 'player'], ...c.aliveEnemies().map((e) => [e, e.uid] as [Fighter, Who])];
  if (chip) for (const [f, who] of fighters) {
    if (f.hp <= 0 || f.types.some((t) => chip.immune.includes(t))) continue;
    if (who === 'player' && c.has('lunettes-filtre')) continue;
    if (mysticGuard(c, who)) continue; // Garde Mystik (Munja)
    const n = Math.min(chip.dmg, f.hp);
    c.events.push({ type: 'hp-loss', target: who, amount: n, source: 'carte' });
    c.applyHpLoss(f, who, chip.dmg);
  }
  // Nuit Aurorale (Ultra-Brèche) : tout le monde perd 3 PV à la fin du tour
  if (c.zoneRule === 'nuit-aurorale') for (const [f, who] of fighters) {
    if (f.hp <= 0) continue;
    c.events.push({ type: 'hp-loss', target: who, amount: Math.min(3, f.hp), source: 'carte' });
    c.applyHpLoss(f, who, 3);
  }
  c.checkEnd();
  if (c.phase === 'victoire' || c.phase === 'defaite') return;
  const guard = w ? WEATHER[w].guard : undefined;
  if (guard) for (const [f, who] of fighters) if (f.hp > 0 && f.types.some((t) => guard.types.includes(t))) c.gainBlock(f, who, guard.block);
  if (c.terrain?.id === 'champ-herbu') {
    c.healPlayer(3);
    for (const e of c.aliveEnemies()) c.healEnemy(e, 3);
    const fam = c.player.familiar;
    if (fam && fam.hp > 0) fam.hp = Math.min(fam.maxHp, fam.hp + 3);
  }
  if (c.weather && --c.weather.turns <= 0) {
    c.events.push({ type: 'meteo', id: c.weather.id, name: `${WEATHER[c.weather.id].name} se dissipe.`, ended: true });
    c.weather = null;
  }
  // Glaciation (Artikodin) : la Grêle revient tant qu'il est en vie
  if (!c.weather && c.bossAlive('glaciation')) c.setField('grele');
  // Mer Primaire (Kyogre), Pulsation Orichalque (Koraidon) : la météo revient tant qu'ils sont en vie
  if (!c.weather && c.bossAlive('mer-primaire')) c.setField('deluge');
  if (!c.weather && c.bossAlive('orichalque')) {
    c.setField('zenith');
    for (const e of c.aliveEnemies()) if (c.gimmickOf(e) === 'orichalque') c.addStatus(e, e.uid, 'attaque', 1);
  }
  // Terres Sauvages : la météo du combat revient quand une autre se dissipe
  if (!c.weather && c.zoneWeather) { c.setField(c.zoneWeather); c.weather!.turns = 99; }
  if (c.terrain && --c.terrain.turns <= 0) {
    c.events.push({ type: 'meteo', id: c.terrain.id, name: `${TERRAINS[c.terrain.id].name} disparaît.`, ended: true });
    c.terrain = null;
  }
  // Moteur à Hadrons (Miraidon) : le Champ Électrifié revient tant qu'il est en vie
  if (!c.terrain && c.bossAlive('moteur-hadron')) {
    c.setField('champ-electrifie');
    for (const e of c.aliveEnemies()) if (c.gimmickOf(e) === 'moteur-hadron') c.addStatus(e, e.uid, 'attaque', 1);
  }
}

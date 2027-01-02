// Options du moteur de combat tirées d'une run (écran de combat, et le partenaire en Multijoueur).
import type { Combat } from './combat/engine';
import type { Run } from './run';

/** Options du moteur de combat pour une run (aussi utilisées par le mode Multijoueur pour le partenaire). */
export type CombatViewOpts = { seed: string; enemies: string[]; label: string; enemyPower?: number; boss?: boolean; elite?: boolean; oneHp?: boolean; echo?: boolean; champion?: import('../core/combat/champion').ChampionSetup };
export function combatOptions(run: Run, opts: CombatViewOpts): ConstructorParameters<typeof Combat>[0] {
  return {
    duoHp: run.duoHp ?? undefined, duoMax: run.duoHp ? { posipi: run.duoMaxOf('posipi'), negapi: run.duoMaxOf('negapi') } : undefined, relicOwner: run.relicOwner, duoFused: run.duoFused,
    cremyCreme: run.cremyCreme, cremyFav: run.cremyFav,
    ascension: run.ascension || undefined,
    character: run.character, deck: run.deck, enemies: opts.enemies, seed: opts.seed,
    hp: run.hp, maxHp: run.maxHp, relics: run.relics,
    form: run.form, disguise: run.disguise?.enemyId, disguiseCards: run.disguise?.cards, capsule: run.capsule, act: run.act, money: run.money, familiarBonus: (run.act - 1) * 3, dragonEgg: run.dragonEgg, eeveeEvo: run.eeveeEvo, eeveeTalent: run.eeveeTalent, eeveeStayed: run.eeveeStayed, eeveePlus: run.eeveePlus, enemyPower: opts.enemyPower, boss: opts.boss, elite: opts.elite, skin: run.skin, oneHp: opts.oneHp, echo: opts.echo, champion: opts.champion,
    ally: run.mode === 'nuit' ? run.nuitAlly ?? undefined : undefined, dynamax: opts.enemies.includes('ethernatos') || (!!opts.boss && run.relics.includes('champignon-dynamax')),
    zoneRule: run.zone.rule === 'meteo-sauvage' || run.zone.rule === 'glitch' || run.zone.rule === 'safari' || run.zone.rule === 'tera' ? run.zone.rule : run.zone.rule === 'ultra' ? run.ultraRule : undefined,
  };
}


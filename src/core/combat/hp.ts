import { ENEMY_DEFS } from '../../data/enemies';
import { nemesisUp } from './nemesis';
import { brindibouKo } from './brindibou';
// PV et Protection : dégâts reçus, pertes de PV, soins, Protection, Aura.
import type { Combat } from './engine';
import type { Fighter, Who, EnemyState, CombatEvent } from './types';
import type { Effectiveness } from '../types';
import { absorbWithAbri, absorbWithClone, absorbWithMue, espritFrappeur, mysticGuard, tenaceCap } from './statuses/shields';
import { breakConcentration } from './statuses/concentration';
import { frenzied } from './zones4';
import { wakeOnHit } from './statuses/skip-turn';
import type { StatusId, CardDef } from '../model';
import { talentOnHit, talentSturdy } from './enemy-talents';

/** Protecteur : PV perdus au plus par tour. */
export const PROTECTEUR_CAP = 20;

export function dealDamage(c: Combat, f: Fighter, who: Who, amount: number, effectiveness: Effectiveness): void {
  if (typeof who === 'number' && frenzied(c, f as EnemyState)) { if (amount > 0) c.events.push({ type: 'enemy-move', uid: who, name: 'Frénétique : aucun dégât !' }); return; } // Hachécateur
  if (absorbWithAbri(c, f, who, amount)) return; // Abri
  let blocked = Math.min(f.block, amount);
  f.block -= blocked;
  blocked += absorbWithClone(f, amount - blocked); // Clonage
  const rest = amount - blocked;
  c.events.push({ type: 'damage', target: who, amount: rest, blocked, effectiveness });
  // Zorua sauvage : son déguisement tombe au premier coup
  if (amount > 0 && typeof who === 'number' && (f as EnemyState).zorua) revealZorua(c, f as EnemyState);
  // Double Tête (Girafarig) : la tête de sa queue mord celui qui le frappe
  if (amount > 0 && typeof who === 'number' && c.phase === 'joueur' && c.gimmickOf(f as EnemyState) === 'double-tete' && c.player.hp > 0 && c.biteCard !== c.cardsThisTurn + c.turn * 100) {
    c.biteCard = c.cardsThisTurn + c.turn * 100; // une seule morsure par carte jouée (même à coups multiples)
    c.events.push({ type: 'enemy-move', uid: who, name: 'Double Tête : la queue mord !' });
    c.loseHp(c.player, 'player', 2, 'carte');
  }
  breakConcentration(c, who, rest);
  if (rest > 0) c.applyHpLoss(f, who, rest);
  wakeOnHit(c, f, who, rest);
  // Épines d'un ennemi (Picots de Grindur…) : chaque coup que tu lui portes te pique
  if (amount > 0 && typeof who === 'number' && c.phase === 'joueur' && (f.statuses.epine ?? 0) > 0 && c.player.hp > 0) c.loseHp(c.player, 'player', f.statuses.epine!, 'carte');
  if (amount > 0 && typeof who === 'number') talentOnHit(c, f as EnemyState); // talents des Pokémon sauvages
}

/** Perte de PV qui ignore la Protection (statuts, cartes à contrecoup). */
export function loseHp(c: Combat, f: Fighter, who: Who, amount: number, source: StatusId | 'carte'): void {
  if (amount <= 0) return;
  if (mysticGuard(c, who)) return; // Garde Mystik (Munja) : seules les attaques le blessent
  if (typeof who === 'number' && frenzied(c, f as EnemyState)) return; // Hachécateur frénétique : immunisé
  c.events.push({ type: 'hp-loss', target: who, amount, source });
  c.applyHpLoss(f, who, amount);
}

export function applyHpLoss(c: Combat, f: Fighter, who: Who, amount: number): void {
  let amt = amount;
  if (amt > 0 && absorbWithMue(c, f, who)) return; // Mue : la perte de PV est annulée
  // Faux-Chage : ne peut pas mettre la cible K.O.
  if (c.nonLethal && typeof who === 'number') amt = Math.min(amt, Math.max(0, f.hp - 1));
  // Combat déjà gagné (recul, contrecoup de la carte qui l'a fini) : on perd les PV, mais sans tomber K.O.
  if (c.phase === 'victoire' && who === 'player') amt = Math.min(amt, Math.max(0, f.hp - 1));
  // Ceinture Force : survit à un coup fatal avec 1 PV, puis l'objet est perdu
  if (who === 'player' && amt >= f.hp && c.has('ceinture-force')) {
    c.relicFired('ceinture-force');
    c.relics.delete('ceinture-force');
    c.consumedRelics.push('ceinture-force');
    c.events.push({ type: 'player-move', name: 'Ceinture Force ! Elle se déchire…' });
    espritFrappeur(c);
    amt = Math.max(0, f.hp - 1);
  }
  amt = tenaceCap(f, who, amt); // Tenace
  if (typeof who === 'number') amt = talentSturdy(c, f as EnemyState, amt); // Fermeté (talent sauvage)
  if (who === 'player' && amt >= f.hp && (c.player.powers.fermete ?? 0) > 0 && !c.fermeteUsed) { c.fermeteUsed = true; c.events.push({ type: 'player-move', name: 'Fermeté : tu tiens bon !' }); amt = Math.max(0, f.hp - 1); } // Fermeté copiée
  // Protecteur : tu ne peux pas perdre plus de 20 PV par tour
  if (who === 'player' && amt > 0 && c.has('protecteur')) {
    if (c.protecteurTurn !== c.turn) { c.protecteurTurn = c.turn; c.protecteurLost = 0; }
    const room = Math.max(0, PROTECTEUR_CAP - c.protecteurLost);
    if (amt > room) { amt = room; c.relicFired('protecteur'); c.events.push({ type: 'player-move', name: room ? `Protecteur : pas plus de ${PROTECTEUR_CAP} PV perdus ce tour !` : 'Protecteur : aucun dégât de plus ce tour !' }); }
  }
  const lost = Math.min(f.hp, amt);
  if (who === 'player' && c.has('protecteur') && c.protecteurTurn === c.turn) c.protecteurLost += lost;
  const wasAboveHalf = f.hp >= f.maxHp / 2;
  f.hp -= lost;
  // Rappel Max : le Pokémon revient avec 33 % de ses PV max, puis l'objet disparaît
  if (who === 'player' && f.hp <= 0 && c.relics.has('rappel-max')) {
    c.relics.delete('rappel-max');
    c.consumedRelics.push('rappel-max');
    f.hp = Math.max(1, Math.round(f.maxHp * 0.33));
    c.events.push({ type: 'relic', id: 'rappel-max' } as CombatEvent);
    c.events.push({ type: 'heal', target: 'player', amount: f.hp });
    c.events.push({ type: 'player-move', name: 'Rappel Max ! Ton Pokémon se relève !' });
  }
  if (who === 'player' && lost > 0 && c.player.character === 'kangourex' && f.hp > 0) {
    // Rage (Kangourex) : chaque perte de PV donne 1 Rage (Rancune en ajoute)
    c.addStatus(c.player, 'player', 'rage', 1 + (c.player.powers.rancune ?? 0));
  }
  if (who === 'player' && lost > 0 && c.ninja && (c.player.statuses.mue ?? 0) > 0) c.addStatus(c.player, 'player', 'mue', -1); // Ningale : une perte de PV coûte une Mue
  if (who === 'player' && lost > 0) {
    c.ceintureBonus = true;
    if (!nemesisUp(c, 'riolu')) c.gainAura(lost); // Aura : les PV perdus renforcent la prochaine attaque (pas face à Lucario Obscur)
    c.ceintureBonus = false;
    if (c.phase === 'ennemi') c.player.hpLostEnemyTurn += lost;
    if (wasAboveHalf && f.hp < f.maxHp / 2 && f.hp > 0 && c.has('bandeau') && !c.used.has('bandeau')) {
      c.used.add('bandeau');
      c.relicFired('bandeau', () => c.gainAura(10));
    }
  }
  // Court-Circuit : si l'un tombe, l'autre prend sa place (la partie continue)
  if (who === 'player' && f.hp <= 0 && c.duo && c.duo.hp[c.duoOther(c.duo.front)] > 0) {
    f.hp = 0;
    c.events.push({ type: 'player-move', name: `Court-Circuit ! ${c.player.name} est K.O. !` });
    c.duoSwap('ko');
    return;
  }
  // Renaissance (Ho-Oh) : la première fois qu'il tombe, il renaît de ses cendres
  if (f.hp <= 0 && typeof who === 'number' && c.gimmickOf(f as EnemyState) === 'renaissance' && !(f as EnemyState).flags.reborn) {
    const e = f as EnemyState;
    e.flags.reborn = 1;
    e.hp = Math.round(e.maxHp * 0.25);
    e.statuses = {}; // ses brûlures et ses poisons partent en fumée
    c.events.push({ type: 'heal', target: who, amount: e.hp });
    c.events.push({ type: 'enemy-move', uid: who, name: `${e.name} renaît de ses cendres !` });
    c.addStatus(e, who, 'attaque', 1);
    return;
  }
  if (f.hp <= 0) {
    f.hp = 0;
    c.events.push({ type: 'ko', target: who });
    if (typeof who === 'number') c.gainSpark(2);
    if (typeof who === 'number') brindibouKo(c, f as EnemyState); // ses Flèches-Plumes reviennent
    // Maxi Pépite : un K.O. rend 1 PA et fait piocher 1 carte
    if (typeof who === 'number' && c.has('maxi-pepite') && c.phase === 'joueur') c.relicFired('maxi-pepite', () => { c.changeEnergy(1, 'Maxi Pépite'); c.draw(1); });
    // Marque du Chasseur (Zeraora) : le premier K.O. de chaque combat rend 1 PA et fait piocher 2 cartes
    if (typeof who === 'number' && c.has('marque-chasseur') && !c.used.has('marque-chasseur') && c.phase === 'joueur') { c.used.add('marque-chasseur'); c.relicFired('marque-chasseur', () => { c.changeEnergy(1, 'Marque du Chasseur'); c.draw(2); }); }
    // Fiole Nectar-Venin : un ennemi empoisonné vaincu soigne le duo
    if (typeof who === 'number' && (f.statuses.poison ?? 0) > 0 && c.has('fiole-nectar') && c.player.hp > 0) c.relicFired('fiole-nectar', () => c.healPlayer(3));
    c.checkEnd();
  } else if (typeof who === 'number') c.checkPhase(f as EnemyState);
}

export function healPlayer(c: Combat, n: number): void {
  const boosted = (c.has('grosse-racine') ? Math.floor(n * 1.5) : n) * (c.zoneRule === 'lumiere-ultra' ? 2 : 1); // Lumière Ultra
  const heal = Math.min(boosted, c.player.maxHp - c.player.hp);
  if (heal <= 0) return;
  c.player.hp += heal;
  c.events.push({ type: 'heal', target: 'player', amount: heal });
  // Encens Fleur (Vipélierre) : chaque soin donne aussi de la Protection (5 max)
  if (c.has('encens-fleur')) c.relicFired('encens-fleur', () => c.gainBlock(c.player, 'player', Math.min(5, heal)));
}

export function healEnemy(c: Combat, e: EnemyState, n: number): void {
  if ((e.statuses['anti-soin'] ?? 0) > 0) return; // Anti-Soin
  const h = Math.min(n, e.maxHp - e.hp);
  if (h <= 0) return;
  e.hp += h;
  c.events.push({ type: 'heal', target: e.uid, amount: h });
}

export function gainBlock(c: Combat, f: Fighter, who: Who, amount: number): void {
  let n = amount;
  if (who !== 'player' && (f.statuses['anti-soin'] ?? 0) > 0) return; // Anti-Soin : pas de Protection
  n = Math.max(0, Math.floor(n));
  f.block += n;
  if (who === 'player') c.stats.peakBlock = Math.max(c.stats.peakBlock ?? 0, f.block);
  c.events.push({ type: 'block', target: who, amount: n });
  // Marée Protectrice : la Protection que tu gagnes va aussi au Bébé
  const fam = c.player.familiar;
  if (who === 'player' && n > 0 && c.player.powers['maree-protectrice'] && fam && fam.hp > 0) {
    fam.block += n;
    c.events.push({ type: 'block', target: 'bebe', amount: n });
  }
  // Togepi : la Protection que tu gagnes, il en gagne autant
  const al = c.ally;
  if (who === 'player' && n > 0 && al && al.kind === 'togepi' && al.hp > 0) {
    al.block += n;
    c.events.push({ type: 'block', target: 'allie', amount: n });
  }
}

/** `fromCard` : une carte (ou un objet) qui donne de l'Aura en donne à tous les Pokémon ; le reste (PV perdus…) seulement à Riolu. */
export function gainAura(c: Combat, n: number, fromCard = false): void {
  if (!fromCard && c.player.character !== 'riolu') return;
  c.player.aura += n;
  // Aura Dorée (Riolu chromatique) : 1 Étincelle par tranche de 3 Aura gagnée
  if (c.shinySkin && n > 0) { c.auraSpark += n; c.gainSpark(Math.floor(c.auraSpark / 3)); c.auraSpark %= 3; }
  if (c.has('ceinture-noire') && n > 0 && c.ceintureBonus) {
    c.player.aura += 1;
  }
  c.stats.peakAura = Math.max(c.stats.peakAura ?? 0, c.player.aura);
  c.events.push({ type: 'aura', amount: c.player.aura });
  c.checkLucarite();
}

/** L'Aura s'ajoute au premier coup d'une carte, puis retombe à 0 (une seule fois par carte). */
export function takeAura(c: Combat): number {
  if (c.cardAuraUsed) return 0;
  c.cardAuraUsed = true;
  const a = c.player.aura;
  if (a > 0) {
    // Cœur d'Aura : l'Aura consommée ne retombe qu'à moitié
    c.player.aura = c.player.powers['coeur-aura'] ? Math.floor(a / 2) : 0;
    c.events.push({ type: 'aura', amount: c.player.aura });
  }
  return a;
}

/** Bonus d'Aura d'une carte. Skin Cramoisi : l'Aura est consommée et inflige autant de Brûlure aux cibles. */
export function auraFor(c: Combat, d: CardDef, targets: EnemyState[]): number {
  if (!c.crimson || c.auraScaling(d)) return c.takeAura();
  const a = c.takeAura();
  if (a > 0) for (const t of targets) if (t.hp > 0) c.addStatus(t, t.uid, 'brulure', a);
  return 0;
}

/** Cartes dont les dégâts dépendent de l'Aura (Aurasphère, Vibrobscur, cartes qui multiplient l'Aura). */
export function auraScaling(_c: Combat, d: CardDef): boolean {
  return d.effects.some((e) => e.kind === 'degats-aura' || e.kind === 'aura-mult');
}

export function checkLucarite(c: Combat): void {
  if (!c.has('lucarite') || c.used.has('lucarite') || c.phase !== 'joueur' || c.player.aura < 25) return;
  c.used.add('lucarite');
  c.relicFired('lucarite', () => {
    c.draw(2);
    c.changeEnergy(1, 'Lucarite');
  });
}

/** Zorua sauvage démasqué : il reprend son apparence, son type et ses propres capacités. */
export function revealZorua(c: Combat, e: EnemyState): void {
  e.zorua = false;
  const z = ENEMY_DEFS.zorua;
  e.defId = z.id;
  e.dex = z.dex;
  e.name = z.name;
  e.types = [...z.types];
  e.form = undefined;
  c.metZorua = true;
  if (e.shiny) c.metZoruaShiny = true; // Zorua chromatique : noté comme tel dans le Glossaire
  c.events.push({ type: 'enemy-move', uid: e.uid, name: 'C’était un Zorua déguisé !' });
  c.rollIntent(e);
}

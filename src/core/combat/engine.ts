// Moteur de combat (section 4 du GDD). Aucune dépendance à l'affichage : l'interface lit l'état
// et les événements produits, et appelle les actions (jouer une carte, finir le tour…).
import type { Card, CardDef, DuoSide, EnemyMove, Effect, StatusId } from '../model';
import { copyId } from '../../data/copies';
import { Rng } from '../rng';
import { type Effectiveness, type PokeType } from '../types';
import { CARD_DEFS, cardDef, CURSES, ENCHANTS, enchantId, rollEnchant } from '../../data/cards';
import { CHARACTERS } from '../../data/characters';
import { primordialTypes, skinDef } from '../../data/skins';
import { ENEMY_DEFS } from '../../data/enemies';
import '../../data/boss-gimmicks';
import '../../data/enemy-fixes';
import '../../data/balance';
import '../../data/weather-moves';
import '../../data/elite-signatures';
import { type TerrainId, type WeatherId } from '../weather';
import { BAD_STATUSES, type BerryFx } from '../../data/berries';
import type { CombatEvent, CombatOptions, EnemyState, FightStats, Fighter, LogMark, Phase, PlayerState, Who } from './types';
import { BASE_ENERGY, MAX_HAND } from './constants';
import { relicFlat as relicFlatFn, relicMult as relicMultFn, playerDamage as playerDamageFn, baseDamage as baseDamageFn, previewCardDamage as previewCardDamageFn, previewOn as previewOnFn, previewIntentDamage as previewIntentDamageFn, moveBonus as moveBonusFn, babyBonus as babyBonusFn, babyPlan as babyPlanFn } from './damage';
import { baseName, hasAnyStatus } from './utils';
import { addStatus as addStatusFn, tickDots as tickDotsFn, tickDurations as tickDurationsFn } from './statuses';
import { dealDamage as dealDamageFn, loseHp as loseHpFn, applyHpLoss as applyHpLossFn, healPlayer as healPlayerFn, healEnemy as healEnemyFn, gainBlock as gainBlockFn, gainAura as gainAuraFn, takeAura as takeAuraFn, auraFor as auraForFn, auraScaling as auraScalingFn, checkLucarite as checkLucariteFn } from './hp';
import { gainSpark as gainSparkFn, shineHand as shineHandFn, isChromaCard as isChromaCardFn, chromaTransform as chromaTransformFn } from './chroma';
import { duoOther as duoOtherFn, duoHp as duoHpFn, duoSideAlive as duoSideAliveFn, duoBoth as duoBothFn, duoForm as duoFormFn, duoSwap as duoSwapFn, duoAfterCard as duoAfterCardFn } from './duo';
import { weatherActive as weatherActiveFn, fieldMult as fieldMultFn, setField as setFieldFn, tickField as tickFieldFn } from './field';
import { familiarAttack as familiarAttackFn, hitFamiliar as hitFamiliarFn, invoke as invokeFn } from './familiar';
import { enemyAct as enemyActFn, runMove as runMoveFn, spawnEnemy as spawnEnemyFn, mirrorMove as mirrorMoveFn, mirrorUseful as mirrorUsefulFn, mirrorDef as mirrorDefFn, cardAsMove as cardAsMoveFn, rollIntent as rollIntentFn, checkPhase as checkPhaseFn, gimmickOf as gimmickOfFn, bossAlive as bossAliveFn, addBossCards as addBossCardsFn, summon as summonFn, chained as chainedFn } from './enemy-ai';
import { startPlayerTurn as startPlayerTurnFn, endPlayerTurn as endPlayerTurnFn, endEnemyTurn as endEnemyTurnFn, fireTrames as fireTramesFn } from './turns';
import { copiesOf as copiesOfFn, def as defFn, needsTarget as needsTargetFn, costOf as costOfFn, canPlay as canPlayFn, play as playFn, playCard as playCardFn, draw as drawFn, drawCards as drawCardsFn, hasKw as hasKwFn, targetsFor as targetsForFn, strike as strikeFn, discardRandom as discardRandomFn, chooseType as chooseTypeFn, announce as announceFn, chooseTop as chooseTopFn, chooseCard as chooseCardFn, changeEnergy as changeEnergyFn, useBerry as useBerryFn, hasBadStatus as hasBadStatusFn } from './cards';


export class Combat {
  readonly rng: Rng;
  player: PlayerState;
  enemies: EnemyState[];
  drawPile: Card[];
  hand: Card[] = [];
  discardPile: Card[] = [];
  exhaustPile: Card[] = [];
  turn = 0;
  phase: Phase = 'joueur';
  /** @internal */ events: CombatEvent[] = [];
  /** Historique du combat (bouton de la barre du haut) : les événements, les cartes jouées et les débuts de tour. */
  readonly log: { turn: number; entry: CombatEvent | LogMark }[] = [];
  private logged = 0;
  /** Statistiques du combat, ajoutées à celles de la run (écran de fin). */
  readonly stats: FightStats = { cards: {}, dealt: 0, taken: 0, blocked: 0, healed: 0, maxHit: 0, maxHitCard: '' };
  /** @internal */ statCard = '';
  /** @internal */ nextEnemyUid = 1;
  /** @internal */ cardAuraUsed = false;
  /** @internal */ nextTempUid = 100000;
  /** Objets tenus consommés pendant ce combat (à retirer de la run). */
  consumedRelics: string[] = [];
  /** Cartes copiées par Gribouille : elles rejoignent le deck de la run. */
  copiedCards: string[] = [];
  /** @internal */ enemyPower?: number;
  /** @internal */ lastPlayed: CardDef | null = null;
  readonly relics: Set<string>;
  /** @internal */ used = new Set<string>(); // objets « une fois par combat » déjà déclenchés
  /** @internal */ attacksThisTurn = 0;
  /** Ennemi qui a posé la Vampigraine sur le joueur (c'est lui qui en profite). */
  /** @internal */ seedSource: number | null = null;
  /** Objets « une fois par tour » : gemmes déjà utilisées, techniques jouées, Spray Gorge, Encens Bizarre. */
  /** @internal */ gemsUsed = new Set<string>();
  /** @internal */ techsThisTurn = 0;
  /** @internal */ sprayUsed = false;
  /** @internal */ oddUsed = false;
  /** @internal */ cardsThisTurn = 0;
  /** @internal */ firstAttackDone = false;
  /** PA gardés pour le tour suivant (Glace Éternelle). */
  /** @internal */ savedEnergy = 0;
  /** Double Tête (Girafarig) : carte qui a déjà été punie. */
  /** @internal */ biteCard = -1;
  /** @internal */ weaknessPolicyUsed = false;
  /** Attaques jouées pendant le combat (Chaîne Pouvoir). */
  /** @internal */ attacksTotal = 0;
  /** @internal */ boss = false;
  /** Photocopie : nombre de prochaines cartes jouées deux fois. */
  doubleNext = 0;
  /** Close Combat : le tour du joueur doit se terminer (l'interface enchaîne). */
  endTurnRequested = false;
  /** Étourdi : ce tour est perdu (l'interface le passe). */
  skipTurn = false;
  /** Hurlement : les ennemis ont fui (victoire sans récompense). */
  fled = false;
  /** Ball'Ombre : dégâts gagnés par nom de carte pour ce combat. */
  /** @internal */ cumul: Record<string, number> = {};
  /** Mitra-Poing : carte et cible de la frappe concentrée. */
  /** @internal */ focus: { d: CardDef; uid: number } | null = null;

  constructor(opts: CombatOptions) {
    this.rng = new Rng(opts.seed);
    const ch = CHARACTERS[opts.character];
    const form = opts.form ?? { dex: ch.dex[0], name: ch.name, types: ch.types };
    this.player = {
      character: ch.id, name: form.name, dex: form.dex, types: [...form.types],
      hp: opts.hp ?? ch.maxHp, maxHp: opts.maxHp ?? ch.maxHp, block: 0, statuses: {},
      energy: BASE_ENERGY, maxEnergy: BASE_ENERGY, aura: 0,
      powers: {}, freeTurn: false, hpLostEnemyTurn: 0,
    };
    this.relics = new Set(opts.relics ?? []);
    this.boss = !!opts.boss;
    // Duo : deux combattants de 40 PV, celui en première ligne encaisse
    this.fused = ch.id === 'duo' && !!opts.duoFused;
    if (ch.id === 'duo' && !this.fused) {
      const max = Math.floor((opts.maxHp ?? ch.maxHp) / 2);
      const hp = opts.duoHp ?? { posipi: max, negapi: max };
      const front: DuoSide = hp.posipi > 0 ? 'posipi' : 'negapi';
      this.duo = { front, hp: { ...hp }, max, plus: 0, minus: 0, seq: [], surged: false, posipiTurn: 0, owner: { ...(opts.relicOwner ?? {}) } };
      this.player.maxHp = max;
      this.player.hp = Math.min(max, hp[front]);
      this.duoForm();
    }
    // Méga-Évolution : la Méga-Gemme tenue (et le bon stade) transforme le Pokémon pour tout le combat
    // Kangourex ne méga-évolue pas avec un skin (sauf chromatique)
    const megaLocked = ch.id === 'kangourex' && !!opts.skin && opts.skin !== 'shiny';
    const mega = !megaLocked && ch.mega && this.relics.has(ch.mega.stone) && (opts.act ?? 1) >= ch.mega.fromAct ? ch.mega : null;
    if (ch.id === 'kangourex') {
      const hp = 8 + (this.relics.has('lait-meumeu') ? 4 : 0) + (this.relics.has('poing-chance') ? 4 : 0) + (opts.familiarBonus ?? 0);
      this.player.familiar = { hp, maxHp: hp, power: 3 + (this.relics.has('grelot-zen') ? 2 : 0) + (this.relics.has('masse-os') ? 2 : 0), block: 0, mega: (!!opts.mega && !megaLocked) || !!mega };
    }
    if (mega) {
      this.player.name = mega.name;
      this.player.dex = mega.dex;
      this.player.types = [...mega.types];
      this.player.isMega = true;
    }
    // Skin primordial : gagne le type Dragon (remplace Acier)
    if (skinDef(ch.id, opts.skin)?.addDragon) this.player.types = primordialTypes(this.player.types);
    // Skins qui changent le type (Tisserand, Gardien Océanique) : y compris en Méga-Évolution
    const skinTypes = skinDef(ch.id, opts.skin)?.types;
    if (skinTypes) this.player.types = [...skinTypes];
    this.crimson = ch.id === 'riolu' && opts.skin === 'magma';
    this.pixilate = ch.id === 'riolu' && opts.skin === 'feerique';
    this.alchemist = ch.id === 'vipelierre' && opts.skin === 'alchimiste';
    this.enemyPower = opts.enemyPower;
    this.enemies = opts.enemies.map((id) => this.spawnEnemy(id));
    // Gardiens renforcés : +20 % de PV et Attaque +2 (+1 par acte au-delà du premier)
    if (this.boss) for (const e of this.enemies) {
      e.maxHp = e.hp = Math.round(e.hp * 1.2);
      e.statuses.attaque = (e.statuses.attaque ?? 0) + 2 + Math.max(0, (opts.act ?? 1) - 1);
    }
    // Encens Zen (offert par Grodoudou) : les ennemis n'ont qu'1 PV
    if (opts.oneHp) for (const e of this.enemies) e.hp = 1;
    if (opts.enemyPower && opts.enemyPower > 1) {
      for (const e of this.enemies) e.statuses.attaque = Math.round((opts.enemyPower - 1) * 4);
    }
    // Ballon : résistance aux attaques Sol
    if (this.relics.has('ballon')) this.resists.add('sol');
    // Lanterne Bleue (Caninos des âmes) : 3 Âmes rejoignent la pioche à chaque combat
    const souls = this.relics.has('lanterne-bleue') ? [0, 1, 2].map(() => ({ uid: this.nextTempUid++, defId: 'can-ame', upgraded: false })) : [];
    this.drawPile = this.rng.shuffle([...opts.deck, ...souls]);
    // Cartes Innées en haut de la pioche
    this.drawPile.sort((a, b) => Number(this.hasKw(a, 'innee')) - Number(this.hasKw(b, 'innee')));

    // Talents de départ
    // Skin chromatique : le talent chromatique remplace le talent de base (Justicier, Contestation, Intimidation, Technicien)
    this.shinySkin = opts.skin === 'shiny';
    this.skin = opts.skin;
    if (ch.id === 'riolu' && !this.pixilate && !this.shinySkin) this.gainAura(3);
    this.soulDog = ch.id === 'caninos' && opts.skin === 'lanterne';
    this.oceanBaby = ch.id === 'kangourex' && opts.skin === 'oceanique';
    this.nectar = ch.id === 'duo' && opts.skin === 'nectar';
    if (this.nectar && this.duo) this.duoForm();
    this.weaver = ch.id === 'vipelierre' && opts.skin === 'tisserand';
    this.moneyStart = opts.money ?? 0;
    // Intimidation (Caninos) ; le Chien de la Lanterne a Feu des Âmes à la place
    this.rockHead = ch.id === 'caninos' && opts.skin === 'hisui';
    if (ch.id === 'caninos' && !this.soulDog && !this.rockHead && !this.shinySkin) for (const e of this.enemies) this.addStatus(e, e.uid, 'attaque', -1);

    // Reliques de gardien : +1 PA par tour chacune, avec leur contrepartie
    const bossRelics = ['orbe-adamant', 'orbe-platine', 'orbe-perle', 'orbe-toxique', 'orbe-flamme', 'cendre-sacree', 'relique-or', 'cle-de-voute', 'encens-plein', 'ralentiqueue'].filter((id) => this.has(id));
    this.player.maxEnergy = Math.min(5, this.player.maxEnergy + bossRelics.length); // 5 PA au maximum
    if (this.fused) this.player.maxEnergy += 1; // Multipi : 1 PA de plus à chaque tour
    if (this.has('pinceau')) this.player.maxEnergy = Math.min(3, this.player.maxEnergy); // Pinceau : 3 PA au maximum
    this.player.energy = this.player.maxEnergy;
    if (this.has('orbe-adamant')) for (const e of this.enemies) this.addStatus(e, e.uid, 'attaque', 1);
    if (this.has('orbe-toxique')) this.addStatus(this.player, 'player', 'poison', 4);
    if (this.has('orbe-flamme')) this.addStatus(this.player, 'player', 'brulure', 2);
    // Pile Synchro (Duo) : chaque combat commence sur un Champ Électrifié
    if (this.has('lunettes-sages')) this.relicFired('lunettes-sages', () => this.gainAura(5, true));
    if (this.has('herbe-blanche')) this.relicFired('herbe-blanche', () => {
      this.addStatus(this.player, 'player', 'attaque', -1);
      this.addStatus(this.player, 'player', 'defense', -1);
    });
    if (this.has('pierre-plante')) this.relicFired('pierre-plante', () => { for (const e of this.enemies) this.addStatus(e, e.uid, 'vampigraine', 2); });
    if (this.has('pierre-feu')) this.relicFired('pierre-feu', () => { for (const e of this.enemies) this.addStatus(e, e.uid, 'brulure', 2); });
    if (this.has('bandeau-muscle')) this.relicFired('bandeau-muscle', () => this.addStatus(this.player, 'player', 'attaque', 1));
    if (this.has('bracelet-macho')) this.relicFired('bracelet-macho', () => { this.addStatus(this.player, 'player', 'attaque', 2); this.addStatus(this.player, 'player', 'defense', -1); });
    if (this.has('poke-poupee')) this.relicFired('poke-poupee', () => this.addStatus(this.player, 'player', 'clone', 5));
    if (opts.elite && this.has('rune-sort')) this.relicFired('rune-sort', () => {
      for (const e of this.enemies) { const n = Math.floor(e.hp * 0.25); e.hp -= n; this.events.push({ type: 'damage', target: e.uid, amount: n, blocked: 0, effectiveness: 'normal' }); }
    });
    if (this.has('lunettes-noires')) this.relicFired('lunettes-noires', () => { for (const e of this.enemies) this.addStatus(e, e.uid, 'defense', -1); });
    if (mega) this.relicFired(mega.stone, () => {
      this.events.push({ type: 'player-move', name: `${ch.name} méga-évolue !` });
      if (ch.id === 'riolu') { this.addStatus(this.player, 'player', 'attaque', 2); this.gainAura(10); }
    });

    for (const e of this.enemies) if (this.gimmickOf(e) === 'mur-roc') this.gainBlock(e, e.uid, 12);
    if (this.enemies.some((e) => this.gimmickOf(e) === 'tempete-sable')) this.setField('tempete-sable');
    if (this.enemies.some((e) => this.gimmickOf(e) === 'glaciation')) this.setField('grele');
    for (const e of this.enemies) this.rollIntent(e);
    this.startPlayerTurn();
    if (this.has('veste-combat')) this.relicFired('veste-combat', () => this.gainBlock(this.player, 'player', 10));
    // Carton Rouge, Boule Fumée, Assurance Échec : le combat commence par un coup d'éclat
    if (this.has('carton-rouge')) this.relicFired('carton-rouge', () => { for (const e of this.aliveEnemies()) this.dealDamage(e, e.uid, 5, 'normal'); this.checkEnd(); });
    if (this.has('boule-fumee')) this.relicFired('boule-fumee', () => { for (const e of this.aliveEnemies()) this.addStatus(e, e.uid, 'poison', 2); });
    if (this.has('assurance-echec')) this.relicFired('assurance-echec', () => { for (const e of this.aliveEnemies()) this.addStatus(e, e.uid, 'attaque', -1); });
    if (this.has('vive-griffe')) { this.handDraw = true; this.relicFired('vive-griffe', () => this.draw(2)); this.handDraw = false; }
    if (this.has('cuillere-tordue')) this.relicFired('cuillere-tordue', () => this.changeEnergy(1, 'Cuillère Tordue'));
    if (this.has('pierrallegee')) this.relicFired('pierrallegee', () => this.addStatus(this.player, 'player', 'elan', 5));
    if (this.has('graine-psy') && this.hand.length < MAX_HAND) this.relicFired('graine-psy', () => {
      const pool = Object.values(CARD_DEFS).filter((c) => c.rarity !== 'depart' && !c.special && !c.skin && c.category !== 'statut' && !c.effects.some((e) => e.kind === 'ajoute-carte'));
      const pick = this.rng.pick(pool);
      const uid = this.nextTempUid++;
      this.freeUids.add(uid);
      this.hand.push({ uid, defId: pick.id, upgraded: false });
      this.events.push({ type: 'player-move', name: `Graine Psy : ${pick.name}` });
    });
  }

  // ——— Objets tenus ———

  /** Combo Griffe : exemplaires de cette carte dans tout le deck (main, pioche, défausse, épuisées). */
  /** @internal */ playingCard: Card | null = null;
  /** @internal */ pileAtk = false;
  /** @internal */ fusedSeq: string[] = [];
  /** @internal */ pileDef = false;
  /** Évite qu'un objet qui pose un statut se redéclenche lui-même (Graine Herbe, Croc Rasoir). */
  /** @internal */ spreading = false;
  copiesOf(d: CardDef): number { return copiesOfFn(this, d); }

  /** @internal */ gainSpark(n: number): void { gainSparkFn(this, n); }

  /** @internal */ shineHand(n: number): void { shineHandFn(this, n); }
  /** La carte deviendra chromatique quand elle sera jouée. */
  isChromaCard(uid: number): boolean { return isChromaCardFn(this, uid); }

  /** @internal */ chromaTransform(d: CardDef): CardDef { return chromaTransformFn(this, d); }

  has(relic: string): boolean {
    // Duo : un objet tenu n'agit que si son porteur est en première ligne
    if (this.duo) { const o = this.duo.owner[relic]; if (o && o !== this.duo.front) return false; }
    return this.relics.has(relic);
  }

  // ——— Duo Posipi & Négapi ———

  /** @internal */ duoOther(s: DuoSide): DuoSide { return duoOtherFn(this, s); }
  /** PV actuels de Posipi et Négapi (celui de devant = PV du joueur). */
  duoHp(): Record<DuoSide, number> { return duoHpFn(this); }
  duoSideAlive(s: DuoSide): boolean { return duoSideAliveFn(this, s); }
  /** Les deux sont debout : sinon Court-Circuit, les bonus Plus et Moins disparaissent. */
  duoBoth(): boolean { return duoBothFn(this); }
  /** @internal */ duoForm(): void { duoFormFn(this); }
  /** @internal */ duoSwap(reason: 'relais' | 'ko'): void { duoSwapFn(this, reason); }
  /** @internal */ duoAfterCard(d: CardDef): void { duoAfterCardFn(this, d); }

  /** @internal */ relicFired(id: string, effect?: () => void): void {
    this.events.push({ type: 'relic', id });
    effect?.();
  }

  /** @internal */ relicFlat(d: CardDef): number { return relicFlatFn(this, d); }

  /** @internal */ relicMult(super_: boolean): number { return relicMultFn(this, super_); }

  /** @internal */ playerDamage(base: number, d: CardDef, t: Fighter) { return playerDamageFn(this, base, d, t); }

  // ——— Lecture ———

  def(card: Card): CardDef { return defFn(this, card); }

  aliveEnemies(): EnemyState[] {
    return this.enemies.filter((e) => e.hp > 0);
  }

  enemy(uid: number): EnemyState | undefined {
    return this.enemies.find((e) => e.uid === uid);
  }

  /** Vide et renvoie les événements produits depuis le dernier appel (pour les animations). */
  drainEvents(): CombatEvent[] {
    this.syncLog();
    const out = this.events;
    this.events = [];
    this.logged = 0;
    return out;
  }

  /** Recopie dans l'historique les événements pas encore notés, et compte les statistiques. */
  /** @internal */ syncLog(): void {
    for (; this.logged < this.events.length; this.logged++) {
      const ev = this.events[this.logged];
      if (ev.type === 'damage') {
        if (ev.target === 'player' || ev.target === 'bebe') { this.stats.taken += ev.amount; this.stats.blocked += ev.blocked; }
        else {
          this.stats.dealt += ev.amount;
          if (this.statCard) { const c = (this.stats.cards[this.statCard] ??= { n: 0, dmg: 0 }); c.dmg += ev.amount; }
          if (ev.amount > this.stats.maxHit) { this.stats.maxHit = ev.amount; this.stats.maxHitCard = this.statCard; }
        }
      }
      if (ev.type === 'heal' && ev.target === 'player') this.stats.healed += ev.amount;
      this.log.push({ turn: this.turn, entry: ev });
    }
  }

  /** @internal */ logMark(m: LogMark): void {
    this.syncLog();
    this.log.push({ turn: this.turn, entry: m });
  }

  needsTarget(card: Card): boolean { return needsTargetFn(this, card); }

  /** Coût réel d'une carte (0 pendant un tour de Lire-Esprit). */
  costOf(card: Card): number { return costOfFn(this, card); }

  canPlay(card: Card): boolean { return canPlayFn(this, card); }

  /** @internal */ baseDamage(d: CardDef): number | null { return baseDamageFn(this, d); }

  /** Dégâts affichés sur une carte (contre la cible si elle est donnée). */
  previewCardDamage(card: Card, targetUid?: number): number | null { return previewCardDamageFn(this, card, targetUid); }

  /** Aperçu complet sur une cible : dégâts par coup, nombre de coups, efficacité, et Protection qui absorbera. */
  previewOn(card: Card, targetUid: number): { perHit: number; hits: string; total: number; eff: 'super' | 'normal' | 'faible' | 'immunite'; blocked: number } | null { return previewOnFn(this, card, targetUid); }

  /** @internal */ babyBonus(e: Extract<Effect, { kind: 'degats' }>): number { return babyBonusFn(this, e); }

  /** Blabla Dodo joue une carte même si on dort. */
  /** @internal */ sleepBypass = false;

  /** Le Bébé attire toutes les attaques ennemies ce tour-ci (Garde Maternelle…). */
  babyTaunt = false;
  /** Attaques du Bébé faites ce tour (Furie). */
  babyHits = 0;
  /** Dialga a lancé Hurle-Temps : 2 PA de moins au prochain tour du joueur. */
  timeRoar = false;
  /** Cartes Écho déjà jouées deux fois ce combat. */
  /** @internal */ echoed = new Set<number>();
  /** Lance-Soleil chargés : ils frappent au début du prochain tour du joueur. */
  pendingSolar: { amount: number; d: CardDef }[] = [];
  /** Abattage : baisses d'Attaque qui ne durent que ce tour. */
  weakened: { uid: number; amount: number }[] = [];
  /** Recharge (Hurle-Temps du joueur) : PA en moins au prochain tour. */
  rechargePa = 0;
  /** Skin Cramoisi (Riolu) : l'Aura brûle la cible au lieu d'ajouter des dégâts (sauf cartes d'Aura comme Aurasphère). */
  crimson = false;
  /** Lucario Féerique (Peau Féerique) : les attaques Normal deviennent Fée. */
  pixilate = false;
  /** Caninos d'Hisui (Tête de Roc) : aucun contrecoup de ses propres attaques. */
  rockHead = false;
  /** @internal */ mentalUsed = false;
  /** Talents tissés (Nœud Destin +) actifs ce combat. */
  trames: { trigger: string; fx: string[]; name: string }[] = [];

  /** @internal */ fireTrames(trigger: string): void { fireTramesFn(this, trigger); }
  /** Duo Posipi & Négapi (null pour les autres personnages). */
  duo: { front: DuoSide; hp: Record<DuoSide, number>; max: number; plus: number; minus: number; seq: DuoSide[]; surged: boolean; posipiTurn: number; owner: Record<string, DuoSide> } | null = null;
  /** @internal */ duoRelayed = false;
  /** @internal */ doubleWoven = 0;
  /** Copies de Gribouille à ajouter améliorées au deck. */
  copiedUpgraded = new Set<string>();
  /** Skin chromatique : Étincelles et cartes chromatiques. */
  shinySkin = false;
  /** Skin du Pokémon (pour les cartes de skin). */
  skin?: string;
  /** @internal */ mentalTurn = -1;
  /** @internal */ adrenalineTurn = -1;
  /** Charme Chroma tenu : Étincelles, cartes chromatiques en combat, Pokémon chromatiques 3× plus fréquents. */
  get chromaCharm(): boolean { return this.has('charme-chroma'); }
  /** @internal */ chromaUids = new Set<number>();
  /** @internal */ chromaPlaying = false;
  /** @internal */ auraSpark = 0;
  /** Cartes gratuites jusqu'à la fin du tour (Machination de Mew). */
  /** @internal */ freeUids = new Set<number>();
  /** Prescience : dégâts qui tombent au début de ton prochain tour. */
  /** @internal */ delayed: { uid: number; amount: number }[] = [];
  /** Œil Spectral : choisir la carte du dessus de la pioche. */
  pendingTop = false;
  /** @internal */ doubleEnchanted = 0;
  /** Multipi : Plus et Moins s'appliquent à toutes les cartes. */
  fused = false;
  fusedPlus = 0;
  fusedMinus = 0;
  /** @internal */ tempEpine = 0;
  /** Élan accumulé au tour précédent : devient de la Protection au début du tour. */
  /** @internal */ elanBlock = 0;
  /** Foulard Rose : attaques reçues par chaque ennemi ce tour-ci. */
  /** @internal */ attacksOn: Record<number, number> = {};
  /** Skin Alchimiste (Vipélierre) : ses Vampigraines deviennent du Poison. */
  alchemist = false;
  /** Skin Chien de la Lanterne (Caninos) : chaque pioche pendant son tour inflige 12 dégâts à tous les ennemis. */
  soulDog = false;
  /** Gardien Océanique : les attaques du Bébé sont de type Eau. */
  oceanBaby = false;
  /** Nectar et Venin : Posipi Fée (soins), Négapi Poison. */
  nectar = false;
  /** Skin Tisserand de Soie Astrale (Vipélierre) : une carte peut porter plusieurs enchantements. */
  weaver = false;
  /** Pokédollars gagnés pendant le combat (Jackpot). */
  moneyGained = 0;
  /** @internal */ moneyStart = 0;
  /** Enchantements faits en combat (Permucœur), à reporter dans le deck de la run. */
  enchantedCards: { uid: number; defId: string }[] = [];
  /** Pioche de la main du tour en cours (ne déclenche pas Feu des Âmes). */
  /** @internal */ handDraw = false;
  /** Le Bébé n'enrage sa mère qu'une fois par combat. */
  /** @internal */ babyEnraged = false;

  /** @internal */ hasBadStatus(): boolean { return hasBadStatusFn(this); }

  /** Dégâts en plus d'une capacité ennemie : montée en puissance, Jackpot (par tranche de 10 ₽ du joueur). */
  moveBonus(e: EnemyState, m: EnemyMove): number { return moveBonusFn(this, e, m); }

  /** Dégâts par coup annoncés par l'intention d'un ennemi. */
  previewIntentDamage(e: EnemyState): number | null { return previewIntentDamageFn(this, e); }

  // ——— Actions du joueur ———

  play(cardUid: number, targetUid?: number): boolean { return playFn(this, cardUid, targetUid); }

  /** @internal */ playCard(cardUid: number, targetUid?: number): boolean { return playCardFn(this, cardUid, targetUid); }

  endPlayerTurn(): void { endPlayerTurnFn(this); }

  /** Fait agir un ennemi (appelé un par un par l'interface, pour animer). */
  enemyAct(uid: number): void { enemyActFn(this, uid); }

  /** @internal */ runMove(e: EnemyState, uid: number, mv: EnemyMove, frozen: boolean): void { runMoveFn(this, e, uid, mv, frozen); }

  endEnemyTurn(): void { endEnemyTurnFn(this); }

  // ——— Interne ———

  /** @internal */ spawnEnemy(id: string): EnemyState { return spawnEnemyFn(this, id); }

  /** @internal */ mirrorMove(e: EnemyState): EnemyMove { return mirrorMoveFn(this, e); }

  /** @internal */ mirrorUseful(m: EnemyMove): boolean { return mirrorUsefulFn(this, m); }

  /** La carte telle qu'Arceus la joue : une carte X est jouée avec X = 2. */
  mirrorDef(defId: string, upgraded: boolean): CardDef { return mirrorDefFn(this, defId, upgraded); }

  /** @internal */ cardAsMove(card: Card, e?: EnemyState, filler = true): EnemyMove { return cardAsMoveFn(this, card, e, filler); }

  /** @internal */ rollIntent(e: EnemyState): void { rollIntentFn(this, e); }

  /** @internal */ startPlayerTurn(): void { startPlayerTurnFn(this); }

  draw(n: number): void { drawFn(this, n); }

  /** @internal */ drawCards(n: number): void { drawCardsFn(this, n); }

  /** @internal */ hasKw(card: Card, kw: NonNullable<CardDef['keywords']>[number]): boolean { return hasKwFn(this, card, kw); }

  /** @internal */ auraScaling(d: CardDef): boolean { return auraScalingFn(this, d); }

  /** @internal */ auraFor(d: CardDef, targets: EnemyState[]): number { return auraForFn(this, d, targets); }

  /** @internal */ takeAura(): number { return takeAuraFn(this); }

  /** @internal */ targetsFor(d: CardDef, target: EnemyState | undefined): EnemyState[] { return targetsForFn(this, d, target); }

  /** @internal */ strike(t: EnemyState, base: number, d: CardDef): number { return strikeFn(this, t, base, d); }

  /** Applique un effet de carte. */
  /** @internal */ resolve(eff: Effect, d: CardDef, target: EnemyState | undefined): void {
    const p = this.player;
    switch (eff.kind) {
      case 'degats': {
        const hits = eff.parPosipi ? (this.duo?.posipiTurn ?? 0) : eff.hitsMax ? this.rng.int(eff.hits ?? 1, eff.hitsMax) : (eff.hits ?? 1);
        let base = eff.amount + (eff.parProtection ? p.block + (p.statuses.clone ?? 0) : 0) + (eff.cumul ? this.cumul[baseName(d.name)] ?? 0 : 0) + (eff.parCopie ? eff.parCopie * this.copiesOf(d) : 0);
        if (eff.champ && this.terrain?.id === eff.champ) base *= 2;
        if (eff.facade && this.hasBadStatus()) base *= 2;
        if (eff.revanche && p.hpLostEnemyTurn > 0) base *= 2;
        if (eff.parSoi) base += (p.statuses[eff.parSoi] ?? 0) * (eff.parSoiX ?? 1);
        if (eff.parEnchant) base += eff.parEnchant * (d.enchants?.length ?? (d.enchant ? 1 : 0)); // Tempête de Soie
        if (d.category === 'attaque') base += (p.statuses.affutage ?? 0) + (this.has('gants-blancs') && p.statuses['mur-protection'] ? 2 : 0) + ((d.pokeType === 'dragon' || d.pokeType === 'acier') ? p.powers['cristal-adamant'] ?? 0 : 0); // Charge, Gants Blancs, Cristal Adamant
        let dealt = 0;
        let recoil = false;
        for (let i = 0; i < hits && this.phase === 'joueur'; i++) {
          const targets = this.targetsFor(d, target);
          if (!targets.length) break;
          let bonus = 0;
          if (eff.noAura) this.cardAuraUsed = true;
          else bonus = this.auraFor(d, targets);
          for (const t of targets) {
            let b = (eff.contreStatut && hasAnyStatus(t)) || (eff.contre && (t.statuses[eff.contre] ?? 0) > 0) ? base * 2 : base;
            if (eff.parStatut) b += (t.statuses[eff.parStatut] ?? 0) * (eff.parStatutX ?? 1);
            b += this.babyBonus(eff);
            if (eff.recul && t.block > 0) recoil = true;
            dealt += this.strike(t, b + bonus, d);
            if (eff.peurChance && t.hp > 0 && this.rng.next() < eff.peurChance) this.addStatus(t, t.uid, 'peur', 1);
          }
        }
        if (eff.drain) this.healPlayer(Math.floor(dealt / 2));
        if (recoil && this.phase === 'joueur' && !this.rockHead) this.loseHp(p, 'player', eff.recul!, 'carte');
        return;
      }
      case 'degats-aura': {
        const t = this.targetsFor(d, target)[0];
        const aura = p.aura;
        if (eff.consume !== false) this.takeAura();
        else this.cardAuraUsed = true; // ne consomme pas, mais ne s'ajoute pas une deuxième fois
        if (t) this.strike(t, aura * eff.mult, d);
        return;
      }
      case 'degats-pv-perdus': {
        const t = this.targetsFor(d, target)[0];
        const base = eff.amount + Math.floor((p.maxHp - p.hp) / eff.per) + (t ? this.auraFor(d, [t]) : this.takeAura());
        if (t) this.strike(t, base, d);
        return;
      }
      case 'tout-ou-rien': {
        const t = this.targetsFor(d, target)[0];
        const base = p.hp - 1;
        if (t) this.strike(t, base, d);
        if (this.phase === 'joueur') this.loseHp(p, 'player', p.hp - 1, 'carte');
        return;
      }
      case 'aura-protection': {
        const a = p.aura;
        p.aura = p.powers['coeur-aura'] ? Math.floor(a / 2) : 0; // Cœur d'Aura
        this.events.push({ type: 'aura', amount: p.aura });
        this.gainBlock(p, 'player', Math.floor(a * eff.mult));
        return;
      }
      case 'protection':
        this.gainBlock(p, 'player', eff.amount + (p.statuses.defense ?? 0) + (d.category === 'technique' && this.has('gants-blancs') && p.statuses['mur-lumiere'] ? 2 : 0));
        return;
      case 'statut': {
        const list: [Fighter, Who][] =
          eff.on === 'soi' ? [[p, 'player']]
          : eff.on === 'tous' ? this.aliveEnemies().map((e) => [e, e.uid] as [Fighter, Who])
          : target ? [[target, target.uid]] : [];
        for (const [f, who] of list) {
          if (eff.si && (f.statuses[eff.si] ?? 0) <= 0) continue;
          let n = eff.stacks;
          // Pic Venin (Vipélierre) : chaque statut infligé à un ennemi en inflige 1 de plus
          if (who !== 'player' && this.has('pic-venin')) n += n > 0 ? 1 : -1;
          if (who !== 'player' && eff.status === 'poison' && n > 0 && this.has('fiole-nectar')) n += 1; // Fiole Nectar-Venin
          this.addStatus(f, who, eff.status, n);
        }
        return;
      }
      case 'casse-protection':
        for (const t of d.target === 'tous' ? this.aliveEnemies() : target ? [target] : []) {
          if (t.block <= 0) continue;
          t.block = 0;
          this.events.push({ type: 'break', target: t.uid });
        }
        return;
      case 'pioche':
        this.draw(eff.amount);
        return;
      case 'pa':
        this.changeEnergy(eff.amount, d.name);
        return;
      case 'perte-pv':
        // Tête de Roc (Caninos d'Hisui) : pas de contrecoup de ses attaques (Bélier, Fracass'Tête…)
        if (this.rockHead && d.category === 'attaque') { this.events.push({ type: 'player-move', name: 'Tête de Roc !' }); return; }
        this.loseHp(p, 'player', eff.amount, 'carte');
        return;
      case 'aura':
        this.gainAura(eff.amount, true);
        return;
      case 'meteo':
        this.setField(eff.id, eff.turns);
        return;
      case 'baie-aleatoire':
        this.berryGifts += eff.count;
        return;
      case 'decouverte': {
        const pool = Object.values(CARD_DEFS).filter((x) => x.id.startsWith('vip-arom-')).map((x) => x.id);
        this.pendingChoice = { ids: this.rng.shuffle(pool).slice(0, eff.count), upgraded: !!eff.upgraded };
        return;
      }
      case 'aura-mult':
        this.gainAura(p.aura * (eff.amount - 1), true);
        return;
      case 'soin':
        this.healPlayer(eff.amount);
        return;
      case 'double-tisse': this.doubleWoven++; return;
      case 'ajoute-pioche':
        this.addBossCards(eff.id, eff.count, 'pioche');
        return;
      case 'pioche-spectre': {
        const before = new Set(this.hand.map((c) => c.uid));
        this.draw(eff.count);
        for (const c of this.hand.filter((x) => !before.has(x.uid))) {
          const cd = this.def(c);
          if (cd.pokeType === 'spectre' || c.defId === 'can-ame') this.gainBlock(p, 'player', eff.block + (p.statuses.defense ?? 0));
        }
        return;
      }
      case 'pioche-ame': {
        const before = new Set(this.hand.map((c) => c.uid));
        this.draw(eff.count);
        if (this.hand.some((c) => !before.has(c.uid) && c.defId === 'can-ame')) {
          this.events.push({ type: 'player-move', name: 'Une Âme répond à l’appel !' });
          for (const e of this.aliveEnemies()) this.dealDamage(e, e.uid, eff.dmg, 'normal');
          this.checkEnd();
        }
        return;
      }
      case 'choix-dessus':
        if (this.drawPile.length) this.pendingTop = true;
        return;
      case 'degats-differes':
        if (target) { this.delayed.push({ uid: target.uid, amount: eff.amount }); this.events.push({ type: 'player-move', name: `Prescience : ${eff.amount} dégâts au prochain tour` }); }
        return;
      case 'double-enchant': this.doubleEnchanted++; return;
      case 'epuise-main': {
        // Lame du Néant : toute la main part dans les cartes épuisées
        const n = this.hand.length;
        this.exhaustPile.push(...this.hand.splice(0));
        if (n) this.events.push({ type: 'player-move', name: `Lame du Néant : ${n} carte${n > 1 ? 's' : ''} détruite${n > 1 ? 's' : ''}` });
        if (n && target !== undefined) this.resolve({ kind: 'degats', amount: eff.perCard * n }, d, target);
        return;
      }
      case 'si-relais':
        if (this.duoRelayed) for (const f of eff.fx) this.resolve(f, d, target);
        return;
      case 'duo-inversion': {
        if (!this.duo || !this.duoBoth()) return;
        const o = this.duoOther(this.duo.front);
        const a = this.player.hp;
        this.player.hp = Math.min(this.duo.max, this.duo.hp[o]);
        this.duo.hp[o] = Math.min(this.duo.max, a);
        this.events.push({ type: 'player-move', name: 'Inversion de Pôles : les PV sont échangés !' });
        return;
      }
      case 'duo-relais':
        if (this.duo && this.duo.hp[this.duoOther(this.duo.front)] > 0) { this.duoSwap('relais'); this.duoRelayed = true; }
        return;
      case 'duo-soin': {
        if (!this.duo) return void this.healPlayer(eff.amount);
        const o = this.duoOther(this.duo.front);
        if (this.duo.hp[o] <= 0) return;
        const h = Math.min(eff.amount, this.duo.max - this.duo.hp[o]);
        this.duo.hp[o] += h;
        this.events.push({ type: 'player-move', name: `${o === 'posipi' ? 'Posipi' : 'Négapi'} récupère ${h} PV` });
        return;
      }
      case 'epine-tour':
        this.addStatus(p, 'player', 'epine', eff.amount);
        this.tempEpine += eff.amount;
        return;
      case 'trame':
        this.trames.push({ trigger: eff.trigger, fx: eff.fx, name: d.name });
        this.events.push({ type: 'player-move', name: `${d.name} est tissée !` });
        return;
      case 'pouvoir':
        p.powers[eff.power] = (p.powers[eff.power] ?? 0) + eff.amount;
        this.events.push({ type: 'power', power: eff.power, amount: p.powers[eff.power]! });
        return;
      case 'protection-aura': {
        const n = Math.floor(p.aura / eff.per);
        if (n > 0) this.gainBlock(p, 'player', n);
        return;
      }
      case 'protection-par-soi': {
        const n = (p.statuses[eff.status] ?? 0) * eff.mult;
        if (n > 0) this.gainBlock(p, 'player', n);
        return;
      }
      case 'declenche-poison': {
        // Le Poison de chaque ennemi agit tout de suite (sans diminuer)
        for (const e of this.aliveEnemies()) { const v = e.statuses.poison ?? 0; if (v > 0) this.dealDamage(e, e.uid, v, 'normal'); }
        this.checkEnd();
        return;
      }
      case 'etincelle': this.gainSpark(eff.amount); return;
      case 'brise': {
        // Brisé : le mur le plus usé (Protection en cas d'égalité) est brisé
        const pr = p.statuses['mur-protection'] ?? 0;
        const lu = p.statuses['mur-lumiere'] ?? 0;
        if (!pr && !lu) return;
        const which = pr && (!lu || pr <= lu) ? 'mur-protection' : 'mur-lumiere';
        delete p.statuses[which];
        this.achAdd('brise');
        if (this.shinySkin && p.character === 'mime') this.gainSpark(2); // Rideau Scintillant
        this.events.push({ type: 'player-move', name: `${which === 'mur-protection' ? 'Mur Protection' : 'Mur Lumière'} brisé !` });
        if (p.powers.pantomime) { p.energy += p.powers.pantomime; this.draw(p.powers.pantomime); }
        if (this.has('room-service')) this.relicFired('room-service', () => { for (const e of this.aliveEnemies()) this.strike(e, 6, d); this.checkEnd(); });
        for (const sub of which === 'mur-protection' ? eff.protection : eff.lumiere) { if (this.phase !== 'joueur') break; this.resolve(sub, d, target && target.hp > 0 ? target : this.aliveEnemies()[0]); }
        return;
      }
      case 'mur': {
        const turns = this.has('lumargile') ? 7 : 5;
        this.achPeak(eff.mur, turns);
        if (this.shinySkin && p.character === 'mime') this.gainSpark(2); // Rideau Scintillant
        if ((p.statuses[eff.mur] ?? 0) < turns) { p.statuses[eff.mur] = turns; this.events.push({ type: 'status', target: 'player', status: eff.mur, stacks: turns }); }
        if (this.has('poudre-claire')) this.relicFired('poudre-claire', () => this.gainBlock(p, 'player', 4));
        return;
      }
      case 'ameliore-main': {
        // Copies améliorées (les cartes du deck de la run ne changent pas)
        let n = 0;
        this.hand = this.hand.map((k) => {
          if (k.upgraded || k === this.playingCard || !CARD_DEFS[k.defId]?.upgrade || CURSES.includes(k.defId)) return k;
          n++; return { ...k, upgraded: true };
        });
        if (n) this.events.push({ type: 'player-move', name: `${n} carte${n > 1 ? 's' : ''} améliorée${n > 1 ? 's' : ''} pour ce combat` });
        return;
      }
      case 'chroma-main':
        if (!eff.siChroma || this.chromaPlaying) this.shineHand(eff.count);
        return;
      case 'purge':
        for (const s of BAD_STATUSES) { const v = p.statuses[s] ?? 0; if (v > 0) { delete p.statuses[s]; this.events.push({ type: 'status', target: 'player', status: s, stacks: -v }); } }
        return;
      case 'perd-statut': {
        const v = p.statuses[eff.status] ?? 0;
        if (v) { delete p.statuses[eff.status]; this.events.push({ type: 'status', target: 'player', status: eff.status, stacks: -v }); }
        return;
      }
      case 'pioche-par-soi': {
        const n = Math.floor((p.statuses[eff.status] ?? 0) / eff.per);
        if (n > 0) this.draw(n);
        return;
      }
      case 'protection-par-statut': {
        const n = target ? (target.statuses[eff.status] ?? 0) * eff.mult : 0;
        if (n > 0) this.gainBlock(p, 'player', n);
        return;
      }
      case 'soin-par-statut': {
        const n = target ? (target.statuses[eff.status] ?? 0) * eff.mult : 0;
        if (n > 0) this.healPlayer(n);
        return;
      }
      case 'inspiration':
        this.inspirePending = true;
        this.events.push({ type: 'player-move', name: 'Inspiration : au prochain tour, tout se joue deux fois !' });
        return;
      case 'choix-type':
        this.pendingType = { count: eff.count };
        return;
      case 'statut-par-soi': {
        const v = p.statuses[eff.from] ?? 0;
        if (v > 0) for (const t of d.target === 'tous' ? this.aliveEnemies() : target ? [target] : []) this.addStatus(t, t.uid, eff.status, v);
        return;
      }
      case 'detonation': {
        for (const t of d.target === 'tous' ? this.aliveEnemies() : target ? [target] : []) {
          const v = t.statuses[eff.status] ?? 0;
          if (v <= 0) continue;
          delete t.statuses[eff.status];
          this.achAdd('detonation');
          const per = eff.per + (p.powers['feu-enfer'] ?? 0); // Feu d'Enfer
          this.achPeak('detonationDmg', v * per);
          this.strike(t, v * per, d);
          if (p.powers['feu-enfer'] && t.hp > 0) this.addStatus(t, t.uid, 'brulure', 2 * p.powers['feu-enfer']);
          if (eff.garde) this.gainBlock(this.player, 'player', v * eff.garde); // garde : Protection par point consommé
        }
        this.checkEnd();
        return;
      }
      case 'propage-statut': {
        const v = target ? target.statuses[eff.status] ?? 0 : 0;
        if (v > 0) for (const e of this.aliveEnemies()) if (e !== target) this.addStatus(e, e.uid, eff.status, v);
        return;
      }
      case 'pioche-si-statut':
        if (target && (target.statuses[eff.status] ?? 0) > 0) this.draw(eff.amount);
        return;
      case 'protection-par-bebe': {
        const f = p.familiar;
        if (f && f.hp > 0) this.gainBlock(p, 'player', f.power * eff.mult);
        return;
      }
      case 'bebe-garde':
        if (p.familiar && p.familiar.hp > 0) { this.babyTaunt = true; this.events.push({ type: 'player-move', name: 'Le Bébé protège sa maman !' }); }
        return;
      case 'bebe-vers-joueur':
        if (p.familiar && p.familiar.block > 0) this.gainBlock(p, 'player', p.familiar.block);
        return;
      case 'statut-mult': {
        for (const t of eff.on === 'tous' ? this.aliveEnemies() : target ? [target] : []) {
          const v = t.statuses[eff.status] ?? 0;
          if (v > 0) this.addStatus(t, t.uid, eff.status, v * (eff.mult - 1));
        }
        return;
      }
      case 'ajoute-carte': {
        const pool = Object.values(CARD_DEFS).filter((c) => c.rarity !== 'depart' && !c.special
          && (eff.from === 'neutre' ? c.character === 'normal' : true)
          && !c.effects.some((e) => e.kind === 'ajoute-carte'));
        for (let i = 0; i < eff.count && this.hand.length < MAX_HAND; i++) {
          const pick = this.rng.pick(pool);
          const uid = this.nextTempUid++;
          if (eff.free) this.freeUids.add(uid);
          if (this.shinySkin && this.player.character === 'mew' && this.rng.next() < 0.25) this.chromaUids.add(uid); // Mirage
          this.hand.push({ uid, defId: pick.id, upgraded: false });
          this.events.push({ type: 'player-move', name: `Nouvelle carte : ${pick.name}` });
        }
        return;
      }
      case 'bebe-attaque':
        this.familiarAttack(eff.times, target, eff.status, eff.stacks);
        return;
      case 'invocation':
        this.invoke(eff.amount);
        return;
      case 'joue-pioche': {
        for (let i = 0; i < eff.count && this.phase === 'joueur'; i++) {
          if (!this.drawPile.length) {
            if (!this.discardPile.length) break;
            this.drawPile = this.rng.shuffle(this.discardPile); this.discardPile = [];
          }
          const card = this.drawPile.pop()!;
          const cd = this.def(card);
          const playable = cd.category !== 'statut' && !cd.keywords?.includes('injouable') && !cd.effects.some((e) => e.kind === 'joue-pioche');
          this.events.push({ type: 'player-move', name: playable ? `Atout : ${cd.name} !` : `Atout : ${cd.name} ne peut pas être jouée` });
          this.events.push({ type: 'show-card', def: cd, label: playable ? 'Atout joue' : 'Atout ne peut pas jouer', failed: !playable });
          if (playable) {
            this.cardAuraUsed = false;
            const t = cd.target === 'ennemi' && this.aliveEnemies().length ? this.rng.pick(this.aliveEnemies()) : undefined;
            for (const e of cd.effects) if (this.phase === 'joueur') this.resolve(e, cd, t);
          }
          (cd.category === 'talent' || cd.keywords?.includes('epuisee') ? this.exhaustPile : this.discardPile).push(card);
        }
        this.checkEnd();
        return;
      }
      case 'argent':
        this.moneyGained += eff.amount;
        this.events.push({ type: 'player-move', name: `+${eff.amount} ₽ !` });
        return;
      case 'permucoeur': {
        // une autre carte de la main, enchantable (déjà enchantée seulement pour le Tisserand)
        const options = this.hand.filter((c) => {
          const cd = this.def(c);
          if (c.defId === d.id || cd.category === 'statut' || cd.keywords?.includes('injouable')) return false;
          if (cd.enchant && !this.weaver) return false;
          return !!rollEnchant(cd, () => 0.5, cd.enchants ?? []);
        });
        if (!options.length) return;
        // Permucœur joué : Tempête de Soie passe en priorité si elle est en main
        const silk = /vip-permucoeur|vip-apocalypsis/.test(this.playingCard?.defId ?? '') ? options.filter((c) => c.defId.includes('vip-tempete-de-soie')) : [];
        const card = this.rng.pick(silk.length ? silk : options);
        // Apocalypsis Luminis : la même carte est enchantée plusieurs fois
        for (let t = 0; t < (eff.times ?? 1); t++) {
          const cd = this.def(card);
          const k = rollEnchant(cd, () => this.rng.next(), cd.enchants ?? []);
          if (!k) return;
          card.defId = enchantId(k, card.defId);
          this.enchantedCards.push({ uid: card.uid, defId: card.defId });
          this.events.push({ type: 'player-move', name: `${d.name.replace(/\+$/, '')} : ${cd.name} devient ${ENCHANTS[k].name} !` });
          this.events.push({ type: 'show-card', def: this.def(card), label: `${d.name.replace(/\+$/, '')} · ${ENCHANTS[k].name} : ${ENCHANTS[k].text}` });
        }
        return;
      }
      case 'multiplie-statut': {
        const t = target;
        const n = t?.statuses[eff.status] ?? 0;
        if (t && n > 0) this.addStatus(t, t.uid, eff.status, n * (eff.mult - 1));
        return;
      }
      case 'recharge':
        this.rechargePa += eff.amount;
        return;
      case 'clone':
        this.addStatus(p, 'player', 'clone', eff.amount);
        return;
      case 'lance-soleil': {
        // Au soleil (Zénith, Soleil Intense), le rayon part tout de suite ; sinon il se charge jusqu'au prochain tour
        const w = this.weather?.id;
        if (w === 'zenith' || w === 'soleil-intense') return this.resolve({ kind: 'degats', amount: eff.amount }, d, target);
        this.pendingSolar.push({ amount: eff.amount, d });
        this.events.push({ type: 'player-move', name: 'Lance-Soleil se charge…' });
        return;
      }
      case 'affaiblit':
        if (!target) return;
        this.addStatus(target, target.uid, 'attaque', -eff.amount);
        this.weakened.push({ uid: target.uid, amount: eff.amount });
        return;
      case 'gribouille': {
        if (!target) return;
        const def = ENEMY_DEFS[target.defId];
        if (!def) return;
        // la capacité qu'il prépare, sinon une de ses capacités au hasard
        const move = def.moves.find((m) => m.id === target.intent?.id) ?? this.rng.pick(def.moves);
        let id = copyId(target.defId, move.id);
        if (eff.enchant) { const k = rollEnchant(cardDef(id), () => this.rng.next()); if (k) id = enchantId(k, id); }
        this.copiedCards.push(id);
        this.achAdd('copies');
        if (move.signature) this.achAdd('signature');
        // Chef-d'œuvre (Quelorior chromatique) : 2 Étincelles, et une copie faite par une carte chromatique est améliorée
        this.gainSpark(2);
        if (this.chromaPlaying) this.copiedUpgraded.add(id);
        this.discardPile.push({ uid: this.nextTempUid++, defId: id, upgraded: this.chromaPlaying });
        this.events.push({ type: 'player-move', name: `Gribouille copie ${cardDef(id).name} !` });
        this.events.push({ type: 'card-added', def: cardDef(id), to: 'deck' });
        return;
      }
      case 'bebe-furie':
        this.familiarAttack(1 + eff.bonus + this.babyHits, target);
        return;
      case 'protection-pv-bebe': {
        const f = p.familiar;
        if (f && f.hp > 0) this.gainBlock(p, 'player', f.hp * eff.mult);
        return;
      }
      case 'souvenir': {
        const f = p.familiar;
        if (!f || f.hp <= 0) return;
        const n = f.hp;
        f.hp = 0;
        this.events.push({ type: 'player-move', name: 'Souvenir ! Le Bébé se sacrifie !' });
        this.events.push({ type: 'ko', target: 'bebe' });
        for (const t of this.aliveEnemies()) this.dealDamage(t, t.uid, n, 'normal');
        this.gainBlock(p, 'player', n);
        this.checkEnd();
        return;
      }
      case 'bebe-puissance':
        if (p.familiar) {
          p.familiar.power += eff.amount;
          this.events.push({ type: 'status', target: 'bebe', status: 'attaque', stacks: eff.amount });
        }
        return;
      case 'bebe-soin':
        if (p.familiar) {
          const f = p.familiar;
          const heal = Math.min(eff.amount, f.maxHp - f.hp);
          if (heal > 0) {
            f.hp += heal;
            this.events.push({ type: 'heal', target: 'bebe', amount: heal });
          }
        }
        return;
      case 'bebe-pvmax':
        if (p.familiar) {
          p.familiar.maxHp += eff.amount;
          p.familiar.hp += eff.amount;
          this.events.push({ type: 'heal', target: 'bebe', amount: eff.amount });
        }
        return;
      case 'bebe-protection':
        if (p.familiar && p.familiar.hp > 0) {
          p.familiar.block += eff.amount;
          this.events.push({ type: 'block', target: 'bebe', amount: eff.amount });
        }
        return;
      case 'protection-cible':
        if (target && target.block > 0) this.gainBlock(p, 'player', target.block);
        return;
      case 'soin-cible':
        if (target && target.hp > 0) {
          const h = Math.min(eff.amount, target.maxHp - target.hp);
          if (h > 0) {
            target.hp += h;
            this.events.push({ type: 'heal', target: target.uid, amount: h });
          }
        }
        return;
      case 'double-jeu':
        this.doubleNext += eff.amount;
        this.events.push({ type: 'player-move', name: eff.amount > 1 ? `Les ${eff.amount} prochaines cartes seront jouées 2 fois` : 'La prochaine carte sera jouée 2 fois' });
        return;
      case 'fuite':
        if (this.boss) return;
        for (const e of this.aliveEnemies()) this.events.push({ type: 'enemy-move', uid: e.uid, name: "S'enfuit !" });
        this.fled = true;
        this.phase = 'victoire';
        return;
      case 'fin-tour':
        this.endTurnRequested = true;
        return;
      case 'concentration': {
        const t = target ?? this.aliveEnemies()[0];
        if (!t) return;
        const bonus = this.auraFor(d, [t]);
        this.focus = { d, uid: t.uid };
        this.player.statuses.concentration = eff.amount + bonus;
        this.events.push({ type: 'status', target: 'player', status: 'concentration', stacks: eff.amount + bonus });
        return;
      }
      case 'auto-degats':
        this.dealDamage(p, 'player', eff.amount, 'normal');
        return;
      case 'consomme-aura':
        p.aura = Math.max(0, p.aura - eff.amount);
        this.events.push({ type: 'aura', amount: p.aura });
        return;
      case 'repos':
        this.healPlayer(Math.ceil(p.maxHp * (eff.healPct ?? 1)));
        this.addStatus(p, 'player', 'sommeil', eff.turns);
        if ((p.statuses.sommeil ?? 0) > 0) this.events.push({ type: 'player-move', name: 'Tu t’endors… Zzz' });
        return;
      case 'ajoute-sommeil': {
        const pool = Object.values(CARD_DEFS).filter((x) => x.requires?.asleep);
        if (!pool.length || this.hand.length >= MAX_HAND) return;
        const pick = this.rng.pick(pool);
        this.hand.push({ uid: this.nextTempUid++, defId: pick.id, upgraded: false });
        this.events.push({ type: 'player-move', name: `Nouvelle carte : ${pick.name}` });
        return;
      }
      case 'blabla': {
        const pool = this.hand.filter((c) => { const x = this.def(c); return !x.keywords?.includes('injouable') && !x.effects.some((e) => e.kind === 'blabla'); });
        if (!pool.length) return;
        const pick = this.rng.pick(pool);
        const pd = this.def(pick);
        this.events.push({ type: 'player-move', name: `Blabla Dodo : ${pd.name} !` });
        const wasFree = p.freeTurn;
        this.sleepBypass = true;
        p.freeTurn = true;
        const alive = this.aliveEnemies();
        this.play(pick.uid, pd.target === 'ennemi' && alive.length ? this.rng.pick(alive).uid : undefined);
        p.freeTurn = wasFree;
        this.sleepBypass = false;
        return;
      }
      case 'copie': {
        const last = this.lastPlayed;
        if (!last) return;
        this.events.push({ type: 'player-move', name: `Photocopie : ${last.name}` });
        this.events.push({ type: 'show-card', def: last, label: 'Photocopie rejoue' });
        for (const e of last.effects) if (this.phase === 'joueur') this.resolve(e, last, target ?? this.aliveEnemies()[0]);
        return;
      }
      case 'metronome': {
        const pool = Object.values(CARD_DEFS).filter((c) =>
          c.character === p.character && c.category !== 'talent' && !c.requires && !c.special && !c.effects.some((e) => ['metronome', 'copie', 'fuite', 'fin-tour', 'concentration', 'double-jeu'].includes(e.kind)));
        const pick = this.rng.pick(pool);
        this.events.push({ type: 'player-move', name: `Métronome : ${pick.name}` });
        this.events.push({ type: 'show-card', def: pick, label: 'Métronome tire' });
        const t = this.aliveEnemies().length ? this.rng.pick(this.aliveEnemies()) : undefined;
        for (const e of pick.effects) if (this.phase === 'joueur') this.resolve(e, pick, t);
        return;
      }
    }
  }

  /** Ce que fera le Bébé à la fin du tour : dégâts par coup et nombre de coups (pour l'affichage). */
  babyPlan(): { dmg: number; times: number } | null { return babyPlanFn(this); }

  /** @internal */ familiarAttack(times: number, target?: EnemyState, status?: StatusId, stacks?: number): void { familiarAttackFn(this, times, target, status, stacks); }

  /** @internal */ hitFamiliar(amount: number, effectiveness: Effectiveness): number { return hitFamiliarFn(this, amount, effectiveness); }

  /** @internal */ invoke(n: number): void { invokeFn(this, n); }

  /** @internal */ checkPhase(e: EnemyState): void { checkPhaseFn(this, e); }

  /** @internal */ healPlayer(n: number): void { healPlayerFn(this, n); }

  /** Météo et terrain en cours (tours restants). */
  weather: { id: WeatherId; turns: number } | null = null;
  terrain: { id: TerrainId; turns: number } | null = null;

  /** Air Lock (Rayquaza) annule les effets de la météo. */
  weatherActive(): WeatherId | null { return weatherActiveFn(this); }

  /** Multiplicateur de dégâts dû à la météo et au terrain. */
  fieldMult(type: PokeType, goggles = false): number { return fieldMultFn(this, type, goggles); }

  setField(id: WeatherId | TerrainId, _turns?: number): void { setFieldFn(this, id, _turns); }

  /** @internal */ tickField(): void { tickFieldFn(this); }

  /** Baies gagnées pendant le combat (l'interface les ajoute au sac). */
  berryGifts = 0;
  /** Choix de carte en attente (Aromathérapie) : on ne peut rien jouer tant qu'on n'a pas choisi. */
  pendingChoice: { ids: string[]; upgraded: boolean } | null = null;
  /** Don Ancestral : en attente du type choisi (nombre de cartes à créer). */
  pendingType: { count: number } | null = null;
  /** Inspiration (Quelorior) : demandée ce tour, active au tour suivant. */
  /** @internal */ inspirePending = false;
  inspireActive = false;

  /** Don Ancestral : crée des cartes au hasard du type choisi, qui coûtent 0 ce tour. */
  chooseType(t: PokeType): void { chooseTypeFn(this, t); }

  /** Message affiché au-dessus de ton Pokémon (utilisé par l'interface). */
  announce(name: string): void { announceFn(this, name); }

  /** Œil Spectral : la carte choisie passe au-dessus de la pioche. */
  chooseTop(uid: number): void { chooseTopFn(this, uid); }

  chooseCard(defId: string): void { chooseCardFn(this, defId); }

  /** @internal */ changeEnergy(delta: number, reason: string): void { changeEnergyFn(this, delta, reason); }

  /** Types d'attaques ennemies réduits de moitié (baies de résistance). */
  resists = new Set<string>();

  /** Manger une baie pendant ton tour. */
  useBerry(name: string, fx: BerryFx, targetUid?: number): boolean { return useBerryFn(this, name, fx, targetUid); }

  /** @internal */ ceintureBonus = false; // vrai pendant un gain d'Aura venant d'une perte de PV

  /** Dialga Primal retenu par les Chaînes Rouges (ses 2 premiers tours). */
  chained(e: EnemyState): boolean { return chainedFn(this, e); }

  /** Succès : ajoute `n` à un compteur du combat. */
  /** @internal */ achAdd(k: string, n = 1): void { const a = (this.stats.ach ??= {}); a[k] = (a[k] ?? 0) + n; }
  /** Succès : garde le maximum atteint. */
  /** @internal */ achPeak(k: string, v: number): void { const a = (this.stats.ach ??= {}); a[k] = Math.max(a[k] ?? 0, v); }

  /** @internal */ checkLucarite(): void { checkLucariteFn(this); }

  /** @internal */ gainAura(n: number, fromCard = false): void { gainAuraFn(this, n, fromCard); }

  /** @internal */ gainBlock(f: Fighter, who: Who, amount: number): void { gainBlockFn(this, f, who, amount); }

  /** @internal */ dealDamage(f: Fighter, who: Who, amount: number, effectiveness: Effectiveness): void { dealDamageFn(this, f, who, amount, effectiveness); }

  /** @internal */ loseHp(f: Fighter, who: Who, amount: number, source: StatusId | 'carte'): void { loseHpFn(this, f, who, amount, source); }

  /** @internal */ applyHpLoss(f: Fighter, who: Who, amount: number): void { applyHpLossFn(this, f, who, amount); }

  /** Pose de statut : voir statuses/ (règles de pose, cycle de vie). @internal */
  addStatus(f: Fighter, who: Who, status: StatusId, stacks: number): void { addStatusFn(this, f, who, status, stacks); }

  /** Début du tour : Poison, Brûlure, Vampigraine, Ligoté. @internal */
  tickDots(f: Fighter, who: Who): void { tickDotsFn(this, f, who); }

  // ——— Gardiens ———

  gimmickOf(e: EnemyState): string | undefined { return gimmickOfFn(this, e); }

  /** @internal */ bossAlive(id: string): boolean { return bossAliveFn(this, id); }

  /** @internal */ healEnemy(e: EnemyState, n: number): void { healEnemyFn(this, e, n); }

  /** @internal */ addBossCards(id: string, count: number, to: 'pioche' | 'defausse' | 'main'): void { addBossCardsFn(this, id, count, to); }

  /** @internal */ discardRandom(n: number): void { discardRandomFn(this, n); }

  /** @internal */ summon(id: string, max: number): void { summonFn(this, id, max); }

  /** Fin du tour : Confusion, Paralysie, Peur, Attraction. @internal */
  tickDurations(f: Fighter): void { tickDurationsFn(f); }

  /** @internal */ checkEnd(): void {
    if (this.phase === 'victoire' || this.phase === 'defaite') return;
    if (this.player.hp <= 0) this.phase = 'defaite';
    else if (this.aliveEnemies().length === 0) {
      this.phase = 'victoire';
      if (this.has('restes') && this.player.hp < this.player.maxHp) this.relicFired('restes', () => this.healPlayer(3));
    }
  }
}

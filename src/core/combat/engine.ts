import { newZerState, type ZerState } from './zeraora';
import { brindibouStart, newBrinState, type BrinState } from './brindibou';
import { cremyStart, newCremState, type CremState } from './cremy';
// Moteur de combat (section 4 du GDD). Aucune dépendance à l'affichage : l'interface lit l'état
// et les événements produits, et appelle les actions (jouer une carte, finir le tour…).
import { initChampions } from './champion';
import { changePattern } from './enemy-ai';
import { teraStart } from './zones4';
import { newAlly, dynamax as dynamaxFn, maxMove, type AllyState } from './nuit';
import type { Card, CardDef, DuoSide, EnemyMove, Effect, StatusId } from '../model';
import { Rng } from '../rng';
import { ascCombat } from '../../data/ascension';
import { nemesisUp } from './nemesis';
import { ENEMY_DEFS } from '../../data/enemies';
import { type Effectiveness, type PokeType } from '../types';
import { CARD_DEFS, cardDef } from '../../data/cards';
import { CHARACTERS } from '../../data/characters';
import { primordialTypes, skinDef } from '../../data/skins';
import '../../data/boss-gimmicks';
import '../../data/enemy-fixes';
import '../../data/balance';
import '../../data/weather-moves';
import '../../data/elite-signatures';
import { type TerrainId, type WeatherId } from '../weather';
import { type BerryFx } from '../../data/berries';
import { ULTRA_RULES, WILD_WEATHERS } from '../../data/zone-rules';
import { TAG_COLORS, tagFxName, tagId } from '../../data/tissage';
import type { CombatEvent, CombatOptions, EnemyState, FightStats, Fighter, LogMark, Phase, PlayerState, Who } from './types';
import { BASE_ENERGY, MAX_HAND } from './constants';
import {
  relicFlat as relicFlatFn,
  relicMult as relicMultFn,
  playerDamage as playerDamageFn,
  baseDamage as baseDamageFn,
  previewCardDamage as previewCardDamageFn,
  previewOn as previewOnFn,
  previewIntentDamage as previewIntentDamageFn,
  previewMoveDamage as previewMoveDamageFn,
  previewChampionDamages as previewChampionDamagesFn,
  previewChampionMarkLoss as previewChampionMarkLossFn,
  moveBonus as moveBonusFn,
  babyBonus as babyBonusFn,
  babyPlan as babyPlanFn,
} from './damage';
import { addStatus as addStatusFn, tickDots as tickDotsFn, tickDurations as tickDurationsFn } from './statuses';
import {
  dealDamage as dealDamageFn,
  loseHp as loseHpFn,
  applyHpLoss as applyHpLossFn,
  healPlayer as healPlayerFn,
  healEnemy as healEnemyFn,
  gainBlock as gainBlockFn,
  gainAura as gainAuraFn,
  takeAura as takeAuraFn,
  auraFor as auraForFn,
  auraScaling as auraScalingFn,
  checkLucarite as checkLucariteFn,
} from './hp';
import {
  gainSpark as gainSparkFn,
  shineHand as shineHandFn,
  isChromaCard as isChromaCardFn,
  chromaTransform as chromaTransformFn,
} from './chroma';
import {
  duoOther as duoOtherFn,
  duoHp as duoHpFn,
  duoSideAlive as duoSideAliveFn,
  duoBoth as duoBothFn,
  duoForm as duoFormFn,
  duoSwap as duoSwapFn,
  duoAfterCard as duoAfterCardFn,
} from './duo';
import { weatherActive as weatherActiveFn, fieldMult as fieldMultFn, setField as setFieldFn, tickField as tickFieldFn } from './field';
import { familiarAttack as familiarAttackFn, hitFamiliar as hitFamiliarFn, invoke as invokeFn } from './familiar';
import {
  enemyAct as enemyActFn,
  runMove as runMoveFn,
  spawnEnemy as spawnEnemyFn,
  mirrorMove as mirrorMoveFn,
  mirrorUseful as mirrorUsefulFn,
  mirrorDef as mirrorDefFn,
  cardAsMove as cardAsMoveFn,
  rollIntent as rollIntentFn,
  checkPhase as checkPhaseFn,
  gimmickOf as gimmickOfFn,
  bossAlive as bossAliveFn,
  addBossCards as addBossCardsFn,
  summon as summonFn,
  chained as chainedFn,
} from './enemy-ai';
import {
  startPlayerTurn as startPlayerTurnFn,
  endPlayerTurn as endPlayerTurnFn,
  endEnemyTurn as endEnemyTurnFn,
  fireTrames as fireTramesFn,
} from './turns';
import {
  copiesOf as copiesOfFn,
  def as defFn,
  needsTarget as needsTargetFn,
  costOf as costOfFn,
  kitsuneSignature,
  canPlay as canPlayFn,
  play as playFn,
  playCard as playCardFn,
  draw as drawFn,
  drawCards as drawCardsFn,
  hasKw as hasKwFn,
  targetsFor as targetsForFn,
  strike as strikeFn,
  discardRandom as discardRandomFn,
  chooseType as chooseTypeFn,
  announce as announceFn,
  chooseTop as chooseTopFn,
  chooseCard as chooseCardFn,
  exhaustCard as exhaustCardFn,
  exhaustCount as exhaustCountFn,
  pickCard as pickCardFn,
  finishPick as finishPickFn,
  pickPool as pickPoolFn,
  taggable as taggableFn,
  imitateCard as imitateCardFn,
  disguiseAs as disguiseAsFn,
  giveDisguiseCard as giveDisguiseCardFn,
  curseCount as curseCountFn,
  retrievable as retrievableFn,
  changeEnergy as changeEnergyFn,
  useBerry as useBerryFn,
  hasBadStatus as hasBadStatusFn,
} from './cards';
import { resolveEffect } from './effects';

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
  /** Aura au moment où la carte en cours a été jouée. */
  auraAtPlay = 0;
  /** @internal */ nextTempUid = 100000;
  /** Cartes jouées pendant ce combat (par carte) : pour les Statistiques de l'Historique. */
  playedCount: Record<string, number> = {};
  /** Objets tenus consommés pendant ce combat (à retirer de la run). */
  consumedRelics: string[] = [];
  /** Cartes copiées par Gribouille : elles rejoignent le deck de la run. */
  copiedCards: string[] = [];
  /** @internal */ enemyPower?: number;
  /** Ascension : dégâts en plus des attaques ennemies (fraction). */
  ascDmg = 0;
  /** @internal */ lastPlayed: CardDef | null = null;
  /** Dernière carte jouée par le joueur (Gribouille du champion Quelorior). */
  lastPlayedCard: Card | null = null;
  /** Tournoi : rang de la carte annoncée visée par Gribouille (sinon la première). */
  gribouillePick: number | null = null;
  lastPlayedTurn = 0;
  /** Tournoi des Champions. */
  champion: import('./champion').ChampionSetup | null = null;
  /** @internal */ championPiles = new Map<number, { draw: Card[]; discard: Card[] }>();
  readonly relics: Set<string>;
  /** @internal */ used = new Set<string>(); // objets « une fois par combat » déjà déclenchés
  /** @internal */ attacksThisTurn = 0;
  /** Ennemi qui a posé la Vampigraine sur le joueur (c'est lui qui en profite). @internal */
  seedSource: number | null = null;
  /** Objets « une fois par tour » : gemmes déjà utilisées, techniques jouées, Spray Gorge, Encens Bizarre. @internal */
  gemsUsed = new Set<string>();
  /** @internal */ techsThisTurn = 0;
  /** @internal */ sprayUsed = false;
  /** @internal */ oddUsed = false;
  /** @internal */ linkTurn = -1; // Câble Link (Porygon)
  /** @internal */ cardsThisTurn = 0;
  /** Patience (Brindibou) : tour pendant lequel les attaques sont interdites. */
  noAttackTurn = -1;
  /** Fermeté copiée : déjà utilisée ce combat. */
  fermeteUsed = false;
  /** Protecteur : PV déjà perdus ce tour (au plus 20 par tour). */
  protecteurTurn = -1;
  protecteurLost = 0;
  /** Cartes piochées pendant ton tour (hors main de départ) : cartes d'Évoli, Adaptabilité+. */
  drawnTurn = 0;
  /** Adaptabilité+ (Évoli resté Évoli, offerte par Célébi) : 3 Protection par carte piochée pendant le tour. */
  eeveePlus = false;
  /** @internal */ firstAttackDone = false;
  /** PA gardés pour le tour suivant (Glace Éternelle). @internal */
  savedEnergy = 0;
  /** Double Tête (Girafarig) : carte qui a déjà été punie. @internal */
  biteCard = -1;
  /** @internal */ weaknessPolicyUsed = false;
  /** Attaques jouées pendant le combat (Chaîne Pouvoir). @internal */
  attacksTotal = 0;
  /** @internal */ boss = false;
  /** Photocopie : nombre de prochaines cartes jouées deux fois. */
  doubleNext = 0;
  /** Close Combat : le tour du joueur doit se terminer (l'interface enchaîne). */
  endTurnRequested = false;
  /** Étourdi : ce tour est perdu (l'interface le passe). */
  skipTurn = false;
  /** Hurlement : les ennemis ont fui (victoire sans récompense). */
  fled = false;
  /** Ball'Ombre : dégâts gagnés par nom de carte pour ce combat. @internal */
  cumul: Record<string, number> = {};
  /** Dernier ennemi touché par une carte à cible aléatoire (Braises Vives : ses statuts « cible » vont sur lui). @internal */
  lastRandomHit: EnemyState | null = null;
  /** Faux-Chage en cours : les coups ne peuvent pas mettre la cible K.O. @internal */
  nonLethal = false;
  /** Mitra-Poing : carte et cible de la frappe concentrée. @internal */
  focus: { d: CardDef; uid: number } | null = null;

  constructor(opts: CombatOptions) {
    this.rng = new Rng(opts.seed);
    const ch = CHARACTERS[opts.character];
    const form = opts.form ?? { dex: ch.dex[0], name: ch.name, types: ch.types };
    this.disguise = opts.disguise;
    this.disguiseCards = opts.disguiseCards;
    this.capsule = opts.capsule ?? null;
    this.player = {
      character: ch.id, name: form.name, dex: form.dex, types: [...form.types],
      hp: opts.hp ?? ch.maxHp, maxHp: opts.maxHp ?? ch.maxHp, block: 0, statuses: {},
      energy: BASE_ENERGY, maxEnergy: BASE_ENERGY, aura: 0,
      powers: {}, freeTurn: false, hpLostEnemyTurn: 0,
    };
    this.relics = new Set(opts.relics ?? []);
    this.boss = !!opts.boss;
    this.elite = !!opts.elite;
    // Duo : deux combattants de 40 PV, celui en première ligne encaisse
    this.fused = ch.id === 'duo' && !!opts.duoFused;
    if (ch.id === 'duo' && !this.fused) {
      const max = Math.floor((opts.maxHp ?? ch.maxHp) / 2);
      const hp = opts.duoHp ?? { posipi: max, negapi: max };
      const front: DuoSide = hp.posipi > 0 ? 'posipi' : 'negapi';
      const maxes = opts.duoMax ?? { posipi: max, negapi: max };
      this.duo = { front, hp: { ...hp }, max: maxes[front], maxes: { ...maxes }, plus: 0, minus: 0, seq: [], surged: false, posipiTurn: 0, owner: { ...(opts.relicOwner ?? {}) } };
      this.player.maxHp = maxes[front];
      this.player.hp = Math.min(maxes[front], hp[front]);
      this.duoForm();
    }
    // Méga-Évolution : la Méga-Gemme tenue (et le bon stade) transforme le Pokémon pour tout le combat
    // Kangourex ne méga-évolue pas avec un skin (sauf chromatique)
    const megaLocked = ch.id === 'kangourex' && !!opts.skin && opts.skin !== 'shiny';
    const mega = !megaLocked && ch.mega && this.relics.has(ch.mega.stone) && (opts.act ?? 1) >= ch.mega.fromAct ? ch.mega : null;
    if (ch.id === 'kangourex') {
      const hp = 3 + (this.relics.has('lait-meumeu') ? 4 : 0) + (this.relics.has('poing-chance') ? 4 : 0) + (opts.familiarBonus ?? 0);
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
    // Zorua sauvage : 1 chance sur 100 qu'un Pokémon d'un combat ordinaire soit un Zorua déguisé
    if (!opts.boss && !opts.elite) {
      const luck = new Rng(`${opts.seed}:zorua`);
      for (const e of this.enemies) if (luck.next() < (opts.zoruaChance ?? 0.01) && !ENEMY_DEFS[e.defId].gimmick) e.zorua = true;
    }
    // Gardiens renforcés : +20 % de PV et Attaque +2 (+1 par acte au-delà du premier)
    if (this.boss) for (const e of this.enemies) {
      e.maxHp = e.hp = Math.round(e.hp * 1.2);
      e.statuses.attaque = (e.statuses.attaque ?? 0) + 2 + Math.max(0, (opts.act ?? 1) - 1);
    }
    // Ascension : plus de dégâts, de PV, d'Attaque (et de Protection pour les gardiens) selon le niveau
    if (opts.ascension) {
      const a = ascCombat(opts.ascension, opts.boss ? 'boss' : opts.elite ? 'elite' : 'normal');
      this.ascDmg = a.dmg;
      for (const e of this.enemies) {
        if (a.hp) e.maxHp = e.hp = Math.round(e.hp * (1 + a.hp));
        if (a.atk) e.statuses.attaque = (e.statuses.attaque ?? 0) + a.atk;
        if (a.block) e.block = (e.block ?? 0) + a.block;
      }
    }
    // Fantôme du gardien : un écho spectral, plus fragile mais devenu Spectre
    if (opts.echo) for (const e of this.enemies) {
      e.maxHp = e.hp = Math.max(1, Math.round(e.hp * 0.6));
      if (!e.types.includes('spectre')) e.types = [...e.types, 'spectre'];
      e.name = `Écho de ${e.name}`;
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
    // Mère Dragon : le Bébé est un Draby qui évolue à chaque acte (Drackhaus, puis Drattak)
    if (ch.id === 'evoli') { this.eeveeEvo = opts.eeveeEvo ?? null; this.eeveeTalent = !!opts.eeveeTalent && !!this.eeveeEvo; this.eeveeStayed = !!opts.eeveeStayed; this.eeveePlus = !!opts.eeveePlus && !this.eeveeEvo; if (this.eeveeTalent) this.player.evoTalent = this.eeveeEvo!; }
    this.deckSize = opts.deck.length;
    this.dragonBaby = ch.id === 'kangourex' && opts.skin === 'dragon' ? Math.min(3, Math.max(1, opts.act ?? 1)) : 0;
    if (this.dragonBaby && this.player.familiar) { this.eggArmor = opts.dragonEgg ?? 0; this.player.familiar.power += this.dragonBaby - 1 + this.eggArmor; this.player.familiar.defense = this.eggArmor; if (this.dragonBaby >= 2) { this.player.familiar.maxHp += 4; this.player.familiar.hp += 4; } }
    this.oniric = ch.id === 'mew' && opts.skin === 'onirique';
    this.nectar = ch.id === 'duo' && opts.skin === 'nectar';
    if (this.nectar && this.duo) this.duoForm();
    this.weaver = ch.id === 'vipelierre' && opts.skin === 'tisserand';
    this.moneyStart = opts.money ?? 0;
    // Intimidation (Caninos) ; le Chien de la Lanterne a Feu des Âmes à la place
    this.rockHead = ch.id === 'caninos' && opts.skin === 'hisui';
    this.iceWalls = ch.id === 'mime' && opts.skin === 'galar';
    this.grudge = ch.id === 'zorua' && opts.skin === 'zhisui';
    this.archer = ch.id === 'brindibou' && opts.skin === 'bhisui';
    this.ninja = ch.id === 'munja' && opts.skin === 'ningale';
    this.noel = ch.id === 'munja' && opts.skin === 'noel';
    if (this.ninja) this.player.mueAttaque = 1;
    brindibouStart(this); // Longue Portée : 6 Visée (et Carquois)
    cremyStart(this, opts.cremyCreme, opts.cremyFav); // Crèmy : une Étoile ; Charmilly : selon sa crème
    if (ch.id === 'caninos' && !this.soulDog && !this.rockHead && !this.shinySkin) for (const e of this.enemies) this.addStatus(e, e.uid, 'attaque', -1);

    // Reliques de gardien : +1 PA par tour chacune, avec leur contrepartie
    // Porygon-Z : le Code Douteux garde le PA du Disque Étrange
    this.porygonZ = ch.id === 'porygon' && this.player.dex === 474;
    const bossRelics = ['orbe-adamant', 'orbe-platine', 'orbe-perle', 'orbe-toxique', 'orbe-flamme', 'cendre-sacree', 'relique-or', 'cle-de-voute', 'encens-plein', 'ralentiqueue', 'photo-dechiree', 'disque-etrange', 'zeraoranite'].filter((id) => this.has(id));
    if (this.porygonZ) bossRelics.push('code-douteux');
    this.player.maxEnergy = Math.min(5, this.player.maxEnergy + bossRelics.length); // 5 PA au maximum
    if (this.fused) this.player.maxEnergy += 1; // Multipi : 1 PA de plus à chaque tour
    if (this.has('pinceau') || this.has('bombe-blanche')) this.player.maxEnergy = Math.min(3, this.player.maxEnergy); // Pinceau : 3 PA au maximum
    this.player.energy = this.player.maxEnergy;
    if (this.has('orbe-adamant')) for (const e of this.enemies) this.addStatus(e, e.uid, 'attaque', 1);
    if (this.has('mue-de-ningale')) this.addStatus(this.player, 'player', 'mue', 1);
    if (this.has('oeuf-corrompu')) this.relicFired('oeuf-corrompu', () => this.resolve({ kind: 'ajoute-bad-egg', count: 1 }, cardDef('pory-couvee-corrompue'), undefined)); // Œuf Corrompu (Porygon)
    // (Orbe Toxique / Orbe Flamme : posés au début du 1er tour, après les dégâts de statut — voir startPlayerTurn)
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
    // Règles de zone et talents des gardiens des nouvelles zones
    this.zoneRule = opts.zoneRule;
    if (opts.zoneRule === 'meteo-sauvage') {
      this.zoneWeather = new Rng(`${opts.seed}:meteo-sauvage`).pick(WILD_WEATHERS);
      this.setField(this.zoneWeather);
      this.weather!.turns = 99; // dure tout le combat
    }
    if (opts.zoneRule === 'gravite-ultra') for (const e of this.enemies) this.addStatus(e, e.uid, 'attaque', 2);
    if (opts.zoneRule === 'lumiere-ultra') for (const e of this.enemies) this.gainBlock(e, e.uid, 12);
    if (opts.zoneRule && opts.zoneRule in ULTRA_RULES) this.events.push({ type: 'player-move', name: `Règle de l'Ultra-Brèche : ${ULTRA_RULES[opts.zoneRule as keyof typeof ULTRA_RULES].name}` });
    if (opts.zoneRule === 'tera') teraStart(this); // Bosquet Tagué : un ennemi se Téracristallise
    for (const e of this.enemies) {
      const g = this.gimmickOf(e);
      if (g === 'lame-indomptable') this.addStatus(e, e.uid, 'attaque', 3);
      if (g === 'bouclier-tenace') { this.gainBlock(e, e.uid, 20); this.addStatus(e, e.uid, 'defense', 2); }
      if (g === 'motif-changeant') changePattern(this, e, false); // Prismillon arrive avec un motif au hasard
    }
    if (this.enemies.some((e) => this.gimmickOf(e) === 'mer-primaire')) this.setField('deluge');
    if (this.enemies.some((e) => this.gimmickOf(e) === 'orichalque')) this.setField('zenith');
    if (this.enemies.some((e) => this.gimmickOf(e) === 'moteur-hadron')) this.setField('champ-electrifie');
    if (this.enemies.some((e) => this.gimmickOf(e) === 'tempete-sable')) this.setField('tempete-sable');
    if (this.enemies.some((e) => this.gimmickOf(e) === 'glaciation')) this.setField('grele');
    if (opts.champion) initChampions(this, opts.champion);
    // La Nuit Noire : le légendaire allié, et le Dynamax pour le combat final
    if (opts.ally) this.ally = newAlly(opts.ally);
    else if (this.has('togepi')) this.ally = newAlly('togepi'); // Togepi éclos de l'Œuf : il combat à tes côtés
    this.canDynamax = !!opts.dynamax;
    // Plaine Obsidienne : 5 Baumes pour apaiser le Seigneur frénétique
    if (this.enemies.some((e) => this.gimmickOf(e) === 'frenetique')) this.addBossCards('z-baume', 5, 'pioche');
    for (const e of this.enemies) this.rollIntent(e);
    this.startPlayerTurn();
    // Parc Safari : un Appât et un Caillou en main, pour tout le combat
    if (opts.zoneRule === 'safari') { this.addBossCards('z-appat', 1, 'main'); this.addBossCards('z-caillou', 1, 'main'); }
    if (this.has('veste-combat')) this.relicFired('veste-combat', () => this.gainBlock(this.player, 'player', 10));
    // Carton Rouge, Boule Fumée, Assurance Échec : le combat commence par un coup d'éclat
    if (this.has('carton-rouge')) this.relicFired('carton-rouge', () => { for (const e of this.aliveEnemies()) this.dealDamage(e, e.uid, 5, 'normal'); this.checkEnd(); });
    if (this.has('joyau-tenebres') && this.disguise) this.relicFired('joyau-tenebres', () => this.addStatus(this.player, 'player', 'attaque', 1)); // Joyau Ténèbres (Zorua)
    if (this.has('tissu-fauche')) this.relicFired('tissu-fauche', () => this.addStatus(this.player, 'player', 'mue', 1)); // Tissu Fauche (Munja)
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

  /** Combo Griffe : exemplaires de cette carte dans tout le deck (main, pioche, défausse, épuisées). @internal */
  playingCard: Card | null = null;
  /** La Nuit Noire : l'allié (Zacian ou Zamazenta), et le Dynamax du joueur (tours restants). */
  ally: AllyState | null = null;
  canDynamax = false;
  dynaUsed = false;
  dynaTurns = 0;
  /** Se Dynamaxer (une fois, pendant 3 tours) : les attaques deviennent des capacités Dynamax. */
  dynamax(): void { dynamaxFn(this); }
  /** Carte jouée telle qu'elle est maintenant (capacité Dynamax pendant le Dynamax). */
  maxify(d: CardDef): CardDef { return this.dynaTurns > 0 ? maxMove(d) : d; }
  /** Règle de zone (Terres Sauvages, Ultra-Brèche) et météo de fond des Terres Sauvages. */
  zoneRule?: CombatOptions['zoneRule'];
  zoneWeather?: WeatherId;
  /** @internal */ pileAtk = false;
  /** @internal */ fusedSeq: string[] = [];
  /** @internal */ pileDef = false;
  /** Évite qu'un objet qui pose un statut se redéclenche lui-même (Graine Herbe, Croc Rasoir). @internal */
  spreading = false;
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

  /** Recopie dans l'historique les événements pas encore notés, et compte les statistiques. @internal */
  syncLog(): void {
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
  /** Masque Kitsune : 50 Rancœur sur un gardien ou un dominant → sa capacité signature. */
  kitsuneCheck(f: Fighter): void { if (this.has('masque-kitsune')) kitsuneSignature(this, f as EnemyState); }

  canPlay(card: Card): boolean { return canPlayFn(this, card); }

  /** @internal */ baseDamage(d: CardDef): number | null { return baseDamageFn(this, d); }

  /** Dégâts affichés sur une carte (contre la cible si elle est donnée). */
  previewCardDamage(card: Card, targetUid?: number): number | null { return previewCardDamageFn(this, card, targetUid); }

  /** Aperçu complet sur une cible : dégâts par coup, nombre de coups, efficacité, et Protection qui absorbera. */
  previewOn(card: Card, targetUid: number): { perHit: number; hits: string; total: number; eff: 'super' | 'normal' | 'faible' | 'immunite'; blocked: number; seq?: number[] } | null { return previewOnFn(this, card, targetUid); }

  /** @internal */ babyBonus(e: Extract<Effect, { kind: 'degats' }>): number { return babyBonusFn(this, e); }

  /** Blabla Dodo joue une carte même si on dort. @internal */
  sleepBypass = false;

  /** Le Bébé attire toutes les attaques ennemies ce tour-ci (Garde Maternelle…). */
  babyTaunt = false;
  /** Attaques du Bébé faites ce tour (Furie). */
  babyHits = 0;
  /** Dialga a lancé Hurle-Temps : 2 PA de moins au prochain tour du joueur. */
  timeRoar = false;
  /** Méga-Évolution copiée par Quelorior : Méga-Quelorior pour le reste du combat. */
  playerMega = false;
  /** Cartes Écho déjà jouées deux fois ce combat. @internal */
  echoed = new Set<number>();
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
  /** Cartes glitchées (MissingNo.) : version tirée au hasard à la dernière pioche. */
  glitchDefs = new Map<number, CardDef>();
  /** Puissance Cachée copiée : type tiré à chaque pioche. */
  rolledTypes = new Map<number, PokeType>();
  /** Mew Glitch (Sauvegarde Corrompue) : cartes glitchées figées, elles ne changent plus à la pioche. */
  glitchFixed = new Set<number>();
  /** Disque Étrange : cartes glitchées seulement tant qu'elles sont en main. */
  tempGlitch = new Set<number>();
  /** M. Mime de Galar : murs de glace (Gel à chaque attaque subie sous un mur, Stalactites quand un mur se brise), sans Technicien. */
  iceWalls = false;
  /** Zorua d'Hisui : chaque effet Imposteur donne 2 Rancœur à tous les ennemis. */
  grudge = false;
  /** Brindibou d’Hisui : Saignement, Plumes Écarlates, Flèche arrachée en 3 coups = Saignement doublé. */
  archer = false;
  /** Munja · Ningale / Ninjask : Mues = Attaque, Turbo (Vitesse). */
  ninja = false;
  /** Grande Éclipse : cartes gratuites en attente (la prochaine jouée). */
  nextFree = 0;
  /** Turbo : cartes à 1 PA gratuites en attente. @internal */
  ninjaFree = 0;
  /** Peau Neuve : cartes épuisées comptées. @internal */
  shedCount = 0;
  /** Munja Noël : Hotte, Cadeaux, sage ou turbulent, Boules de Noël et Étoile. */
  noel = false;
  /** Équinoxe (Évoli Éclipse) : la carte jouée en position idx (ce tour-là) compte comme Solaire et Lunaire. */
  equinox: { turn: number; idx: number } | null = null;
  /** @internal */ giftsOpened = 0;
  /** @internal */ ribbon = false;
  /** @internal */ starLit = false;
  /** Sage (techniques) et turbulent (attaques) : compté pendant le combat. */
  nice = 0;
  naughty = 0;
  /** @internal */ chimneyTurn = -1;
  /** Charbons dans la pioche, la main et la défausse. */
  coalCount(): number { return [...this.hand, ...this.drawPile, ...this.discardPile].filter((k) => k.defId === 'charbon').length; }
  /** Tours de Ningale (1 Vitesse tous les 2 tours). @internal */
  ninjaTurns = 0;
  /** Contrecoups annulés par Tête de Roc pendant ce combat (Caninos d'Hisui). */
  recoilAvoided = 0;
  /** Tête de Roc annule un contrecoup : compteur + talents du skin. @internal */
  avoidRecoil(): void {
    this.achAdd('teteDeRoc');
    this.recoilAvoided++;
    this.events.push({ type: 'player-move', name: 'Tête de Roc !' });
    const pw = this.player.powers;
    if (pw['tete-dure']) this.gainBlock(this.player, 'player', pw['tete-dure']);
    if (pw['fureur-ancestrale']) this.addStatus(this.player, 'player', 'attaque', pw['fureur-ancestrale']);
  }
  /** @internal */ mentalUsed = false;
  /** Talents tissés (Nœud Destin +) actifs ce combat. */
  trames: { trigger: string; fx: string[]; name: string }[] = [];

  /** @internal */ fireTrames(trigger: string): void { fireTramesFn(this, trigger); }
  /** Duo Posipi & Négapi (null pour les autres personnages). */
  duo: { front: DuoSide; hp: Record<DuoSide, number>; max: number; maxes: Record<DuoSide, number>; plus: number; minus: number; seq: DuoSide[]; surged: boolean; posipiTurn: number; owner: Record<string, DuoSide> } | null = null;
  /** @internal */ duoRelayed = false;
  /** @internal */ doubleWoven = 0;
  /** Copies de Gribouille à ajouter améliorées au deck. */
  copiedUpgraded = new Set<string>();
  /** Skin chromatique : Étincelles et cartes chromatiques. */
  shinySkin = false;
  /** Zeraora : Courant gardé, Absorb-Volt, Poing Plasma. */
  zer: ZerState = newZerState();
  /** Brindibou : Flèches-Plumes disponibles, Observer. */
  brin: BrinState = newBrinState();
  /** Crèmy : sucreries posées (orbes). */
  crem: CremState = newCremState();
  /** Tour où une carte d'un autre Pokémon a été jouée (Mew). */
  otherPokeTurn = -1;
  /** Skin du Pokémon (pour les cartes de skin). */
  skin?: string;
  /** @internal */ mentalTurn = -1;
  /** @internal */ adrenalineTurn = -1;
  /** Charme Chroma tenu : Étincelles, cartes chromatiques en combat, Pokémon chromatiques 3× plus fréquents. */
  get chromaCharm(): boolean { return this.has('charme-chroma'); }
  /** @internal */ chromaUids = new Set<number>();
  /** @internal */ chromaPlaying = false;
  /** @internal */ auraSpark = 0;
  /** Cartes gratuites jusqu'à la fin du tour (Machination de Mew). @internal */
  freeUids = new Set<number>();
  /** Le Four (Crèmy) : cartes Dorées, 1 PA de moins pour le combat. */
  goldUids = new Set<number>();
  /** Mordudor : la carte qu'il t'a volée (retirée du combat), et s'il s'est enfui avec. */
  stolen: Card | null = null;
  escapedWith: Card | null = null;
  /** Hurle-Temps copié : les ennemis passent leur tour (une fois par combat). */
  timeStop = false;
  timeStopUsed = false;
  /** Cartes gratuites pour tout le combat (Masque Kitsune). */
  freeCombat = new Set<number>();
  /** Ennemis dont la capacité signature a déjà été volée (Masque Kitsune). */
  kitsuneSig = new Set<number>();
  /** @internal */ elite = false;
  /** Prescience : dégâts qui tombent au début de ton prochain tour. @internal */
  delayed: { uid: number; amount: number; name?: string }[] = [];
  /** Ténacité (Munja) : Mue gagnée au début du prochain tour. @internal */
  nextMue = 0;
  /** Œil Spectral : choisir la carte du dessus de la pioche. */
  pendingTop = false;
  /** @internal */ doubleEnchanted = 0;
  /** Multipi : Plus et Moins s'appliquent à toutes les cartes. */
  fused = false;
  fusedPlus = 0;
  fusedMinus = 0;
  /** @internal */ tempEpine = 0;
  /** Élan accumulé au tour précédent : devient de la Protection au début du tour. @internal */
  elanBlock = 0;
  /** Course Ardente : l'Élan n'est pas divisé à la fin de ce tour. */
  elanKeepTurn = 0;
  /** Foulard Rose : attaques reçues par chaque ennemi ce tour-ci. @internal */
  attacksOn: Record<number, number> = {};
  /** Skin Alchimiste (Vipélierre) : ses Vampigraines deviennent du Poison. */
  alchemist = false;
  /** Skin Chien de la Lanterne (Caninos) : chaque pioche pendant son tour inflige 12 dégâts à tous les ennemis. */
  soulDog = false;
  /** Gardien Océanique : les attaques du Bébé sont de type Eau. */
  oceanBaby = false;
  /** Mère Dragon : stade du Bébé (1 Draby, 2 Drackhaus, 3 Drattak) ; 0 = autre skin. */
  dragonBaby = 0;
  /** Dégâts minimum du coup en cours (Tricherie). */
  minHit = 0;
  /** Évoli : forme, talent d'évolution accepté, resté Évoli (Pierre Stase). */
  eeveeEvo: import('../model').EeveeEvo | null = null;
  eeveeTalent = false;
  eeveeStayed = false;
  /** Taille du deck au début du combat (Évo-Chardasso). */
  deckSize = 0;
  /** Effets Adaptable déclenchés ce combat (Retour Affectueux, Queue d'Évoli). */
  adaptableCount = 0;
  /** Cartes qui ont gagné Adaptable pour ce combat (Cœur Adaptable). */
  adaptableUids = new Set<number>();
  /** Talent d'évolution actif (Célébi : « accepter sa nouvelle forme »). */
  evoTalent(e: import('../model').EeveeEvo): boolean { return this.eeveeTalent && this.eeveeEvo === e; }
  /** Adaptabilité (Évoli, sans talent d'évolution) : +35 % aux attaques de son type. */
  get adaptability(): boolean { return this.player.character === 'evoli' && !this.eeveeTalent && !nemesisUp(this, 'evoli'); }
  /** Couvées de l'Œuf de Dragon : le Bébé commence le combat avec autant de Puissance et de Protection en plus. */
  eggArmor = 0;
  /** Stade effectif (Éveil du Dragon le fait passer à Drattak pour le combat). */
  dragonStage(): number { return this.dragonBaby && this.player.powers['eveil-dragon'] ? 3 : this.dragonBaby; }
  /** Nectar et Venin : Posipi Fée (soins), Négapi Poison. */
  nectar = false;
  /** Skin Tisserand de Soie Astrale (Vipélierre) : une carte peut porter plusieurs enchantements. */
  weaver = false;
  /** Pokédollars gagnés pendant le combat (Jackpot). */
  moneyGained = 0;
  /** @internal */ moneyStart = 0;
  /** Enchantements faits en combat (Permucœur), à reporter dans le deck de la run. */
  enchantedCards: { uid: number; defId: string }[] = [];
  /** Pioche de la main du tour en cours (ne déclenche pas Feu des Âmes). @internal */
  handDraw = false;
  /** Le Bébé n'enrage sa mère qu'une fois par combat. @internal */
  babyEnraged = false;

  /** @internal */ hasBadStatus(): boolean { return hasBadStatusFn(this); }

  /** Dégâts en plus d'une capacité ennemie : montée en puissance, Jackpot (par tranche de 10 ₽ du joueur). */
  moveBonus(e: EnemyState, m: EnemyMove): number { return moveBonusFn(this, e, m); }

  /** Dégâts par coup annoncés par l'intention d'un ennemi. */
  previewIntentDamage(e: EnemyState): number | null { return previewIntentDamageFn(this, e); }
  previewMoveDamage(e: EnemyState, m: EnemyMove): number | null { return previewMoveDamageFn(this, e, m); }
  previewChampionDamages(e: EnemyState): (number | null)[] { return previewChampionDamagesFn(this, e); }
  previewChampionMarkLoss(e: EnemyState): number[] { return previewChampionMarkLossFn(this, e); }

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

  /** Applique un effet de carte (voir effects/). @internal */
  resolve(eff: Effect, d: CardDef, target: EnemyState | undefined): void { resolveEffect(this, eff, d, target); }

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
  pendingChoice: { ids: string[]; upgraded: boolean; title?: string; hint?: string } | null = null;
  /** Gribouille Taggué : la toile copiée attend sa couleur de tag (3 effets de tissage proposés). */
  pendingTag: { inner: string; options: string[]; upgraded: boolean; /** Fresque : carte de la main retaguée */ uid?: number } | null = null;
  /** Gribouille Taggué : choisit la couleur (l'effet) du tag ; la toile taguée rejoint le deck. */
  chooseTag(fx: string): void {
    const p = this.pendingTag;
    if (!p) return;
    this.pendingTag = null;
    const id = tagId(fx, p.inner);
    // Fresque Murale : la carte de la main garde sa nouvelle couleur pour toute la run
    if (p.uid !== undefined) {
      const k = [...this.hand, ...this.drawPile, ...this.discardPile].find((x) => x.uid === p.uid);
      if (k) k.defId = id;
      this.enchantedCards.push({ uid: p.uid, defId: id });
      this.events.push({ type: 'player-move', name: `Tag ${TAG_COLORS[fx]?.name ?? ''} : ${cardDef(id).name} + ${tagFxName(fx)} !` });
      return;
    }
    this.copiedCards.push(id);
    if (p.upgraded) this.copiedUpgraded.add(id);
    this.discardPile.push({ uid: this.nextTempUid++, defId: id, upgraded: p.upgraded });
    this.events.push({ type: 'player-move', name: `Tag ${TAG_COLORS[fx]?.name ?? ''} : ${cardDef(id).name} + ${tagFxName(fx)} !` });
    this.events.push({ type: 'card-added', def: cardDef(id, p.upgraded), to: 'deck' });
  }
  /** Don Ancestral : en attente du type choisi (nombre de cartes à créer). */
  pendingType: { count: number } | null = null;
  /** Inspiration (Quelorior) : demandée ce tour, active au tour suivant. @internal */
  inspirePending = false;
  inspireActive = false;

  /** Don Ancestral : crée des cartes au hasard du type choisi, qui coûtent 0 ce tour. */
  chooseType(t: PokeType): void { chooseTypeFn(this, t); }

  /** Message affiché au-dessus de ton Pokémon (utilisé par l'interface). */
  announce(name: string): void { announceFn(this, name); }

  /** Œil Spectral : la carte choisie passe au-dessus de la pioche. */
  chooseTop(uid: number): void { chooseTopFn(this, uid); }

  chooseCard(defId: string): void { chooseCardFn(this, defId); }

  /** Munja : carte à choisir dans la main (pour l'épuiser) ou dans les cartes épuisées (pour la reprendre). */
  pendingPick: {
    from: 'main' | 'epuisement' | 'defausse' | 'pioche'; count: number; title: string;
    /** Observer (Brindibou) : les cartes du dessus de la pioche proposées. */
    scry?: number[];
    /** Tour de Magie : la carte choisie part, une carte épuisée au hasard la remplace. */
    swap?: boolean;
    /** Tour de Magie+ : nombre de cartes épuisées rendues contre la carte choisie. */
    swapBack?: number;
    /** Protection par carte choisie (Rancune). */
    block?: number;
    /** Cartes piochées une fois le choix fini (Vantardise). */
    draw?: number;
    /** Mémento : la cible perd de l'Attaque selon le coût de la carte épuisée. */
    memento?: { uid: number; per: number };
    /** On peut s'arrêter avant (« jusqu'à X cartes »). */
    optional?: boolean;
    /** Imposteur (Zorua) : la carte qui va imiter celle qu'on choisit. */
    imposteur?: number;
    /** Carte Imposteur qui a aussi son propre effet : « Jouer normalement » la joue à la place. */
    playNormal?: { uid: number; target?: number };
    /** Défausser la carte choisie (Pas Furtif), en copier une de la défausse (Souvenir Volé), l'échanger avec la pioche (Échange Standard). */
    discard?: boolean;
    copyToHand?: boolean;
    swapDraw?: boolean;
    /** Recyclage (tag Kaki) : la carte choisie dans la défausse revient en main. */
    recover?: boolean;
    /** Recyclage : la carte qui recycle ne peut pas se reprendre elle-même. */
    recoverSelf?: number;
    /** Recyclage amélioré : la carte reprise coûte 0 ce tour. */
    recoverFree?: boolean;
    /** Fresque Murale : la carte choisie reçoit un tag (choix de la bombe ensuite). */
    tagHand?: boolean;
    /** Le Four (Crèmy) : la carte choisie part au four. */
  } | null = null;
  /** Imposteur : la carte src devient une copie de la carte target de la main. */
  imitateCard(srcUid: number, targetUid: number): boolean { return imitateCardFn(this, srcUid, targetUid); }
  /** Capsule Mémoire : carte en main qui attend d'être jouée (avec son animation) au premier tour. */
  pendingCapsule: { uid: number; target?: number } | null = null;
  /** Capsule Mémoire : joue la carte enfermée. Renvoie la carte jouée (ou null). */
  playCapsule(): Card | null {
    const p = this.pendingCapsule;
    if (!p) return null;
    this.pendingCapsule = null;
    const k = this.hand.find((x) => x.uid === p.uid);
    if (!k) return null;
    this.relicFired('capsule-memoire');
    const target = p.target !== undefined && this.enemies.some((e) => e.uid === p.target && e.hp > 0) ? p.target : this.aliveEnemies()[0]?.uid;
    if (!this.play(k.uid, target)) { this.hand = this.hand.filter((x) => x.uid !== k.uid); this.fleeting.delete(k.uid); return null; }
    return k;
  }
  /** Fresque Murale : carte de la main qui peut recevoir une couleur. @internal */
  pickTaggable(k: Card): boolean { return taggableFn(this, k); }
  /** Termine un choix facultatif. */
  finishPick(): void { finishPickFn(this); }
  /** Cartes proposées par le choix en attente. */
  pickOptions(): Card[] { return pickPoolFn(this); }
  /** Carte épuisée récupérable. @internal */
  retrievable(k: Card): boolean { return retrievableFn(this, k); }
  /** Malédictions dans le deck du combat. */
  curseCount(): number { return curseCountFn(this); }
  /** Ningale Éternel : Mue gagnées ce tour. @internal */
  ningaleTurn = 0;
  /** @internal */ rebuilt = 0;
  /** @internal */ duoChocTurn = -1;
  /** Mew Onirique : cartes Rêve en main (valeurs doublées, disparaissent en fin de tour). */
  dreamUids = new Set<number>();
  /** @internal */ oniric = false;
  /** @internal */ dreamSleepPending = false;
  /** @internal */ dreamWake = false;
  /** Zorua : ennemi imité (id) et capacités imitées qui disparaissent en fin de tour. */
  disguise: string | undefined;
  disguiseCards: string[] | undefined;
  /** Un Zorua sauvage s'est révélé pendant ce combat. */
  metZorua = false;
  /** Le Zorua démasqué était chromatique (Glossaire). */
  metZoruaShiny = false;
  fleeting = new Set<number>();
  /** Zorua : dernière carte imitée, transformations ce tour, types d'avant Rôle, Herbe Miroir utilisée ce tour. @internal */
  lastImitated: { defId: string; upgraded: boolean } | null = null;
  imitatedTurn = 0;
  roleRestore: import('../types').PokeType[] | null = null;
  /** Rôle (Zorua) : le type emprunté dure jusqu’à la fin du tour ennemi. */
  roleKeep = false;
  mirrorTurn = false;
  /** Zorua : cartes copies (créées par Imposteur), tour de Kaléidoscope, Plagiat en attente, réductions du tour,
   *  Doublure de Scène, carte jouée normalement malgré Imposteur, forme gardée pour l'acte (Changement de Costume). @internal */
  copyUids = new Set<number>();
  kaleidoTurn = -1;
  plagiat = 0;
  turnDiscount = new Map<number, number>();
  doubleFleeting = false;
  bypassImposteur = -1;
  /** Capsule Mémoire (déjà jouée ce combat quand null). @internal */
  capsule: { defId: string; upgraded: boolean } | null = null;
  costume: { enemyId: string; dex: number; types: import('../types').PokeType[] } | null = null;
  /** Carte copie : créée par Imposteur, capacité imitée, ou toute la main sous Kaléidoscope. */
  isCopy(k: Card): boolean { return this.isUsurped(k) || this.kaleidoTurn === this.turn; }
  /** Carte Usurpée (cadre violet) : copiée par Imposteur ou ajoutée par l'effet d'une carte / d'un talent de Zorua. */
  isUsurped(k: Card): boolean { return this.copyUids.has(k.uid) || this.fleeting.has(k.uid); }
  /** Zorua : prend la forme d'un ennemi. */
  disguiseAs(uid: number): boolean { return disguiseAsFn(this, uid); }
  /** @internal */
  giveDisguiseCard(): void { giveDisguiseCardFn(this); }
  /** Pierre Nuit (Munja) : déjà utilisée ce combat. @internal */
  pierreNuit = false;
  /** Fin du tour du joueur en cours (Miroir Spectral ne pioche pas). @internal */
  endingTurn = false;
  /** Carte en train d'être épuisée (ses effets « si épuisée » ne la récupèrent pas). @internal */
  exhaustingUid = -1;
  /** Ennemi en train d'attaquer (Esprit Frappeur). @internal */
  attacker: EnemyState | null = null;
  /** Répond au choix en attente. */
  pickCard(uid: number): void { pickCardFn(this, uid); }
  /** Une carte part dans les cartes épuisées (déclenche Voile Nocturne). @internal */
  exhaustCard(card: Card): void { exhaustCardFn(this, card); }
  /** Nombre de cartes épuisées (les talents joués ne comptent pas). */
  exhaustCount(): number { return exhaustCountFn(this); }

  /** @internal */ changeEnergy(delta: number, reason: string): void { changeEnergyFn(this, delta, reason); }

  /** Porygon-Z : chaque tour, une carte de la main est Glitchée en mieux (valeurs supérieures). */
  porygonZ = false;

  /** Types d'attaques ennemies réduits de moitié (baies de résistance). */
  resists = new Set<string>();

  /** Manger une baie pendant ton tour. */
  useBerry(name: string, fx: BerryFx, targetUid?: number): boolean { return useBerryFn(this, name, fx, targetUid); }

  /** @internal */ ceintureBonus = false; // vrai pendant un gain d'Aura venant d'une perte de PV

  /** Dialga Primal retenu par les Chaînes Rouges (ses 2 premiers tours). */
  chained(e: EnemyState): boolean { return chainedFn(this, e); }

  /** Succès : ajoute `n` à un compteur du combat. @internal */
  achAdd(k: string, n = 1): void { const a = (this.stats.ach ??= {}); a[k] = (a[k] ?? 0) + n; }
  /** Succès : garde le maximum atteint. @internal */
  achPeak(k: string, v: number): void { const a = (this.stats.ach ??= {}); a[k] = Math.max(a[k] ?? 0, v); }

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

  /** Cartes enchantées dans la main (Tisserand de Soie Astrale). */
  /** Enchantements différents présents sur les cartes de la main. */
  distinctEnchantsInHand(): number { const s = new Set<string>(); for (const k of this.hand) { const cd = this.def(k); for (const e of cd.enchants ?? (cd.enchant ? [cd.enchant] : [])) s.add(e); } return s.size; }
  enchantedInHand(): number { return this.hand.filter((k) => { const cd = this.def(k); return (cd.enchants?.length ?? 0) > 0 || !!cd.enchant; }).length; }
  /** @internal */ addBossCards(id: string, count: number, to: 'pioche' | 'defausse' | 'main'): void { addBossCardsFn(this, id, count, to); }

  /** @internal */ discardRandom(n: number): void { discardRandomFn(this, n); }
  /** Mordudor : vole une carte rare (sinon la plus précieuse possible) du deck pour ce combat. */
  stealCard(e: EnemyState): void {
    const pool = [...this.drawPile, ...this.hand, ...this.discardPile].filter((k) => { try { const d = cardDef(k.defId); return d.category !== 'statut'; } catch { return false; } });
    const rank = (k: Card) => ({ legendaire: 4, rare: 3, 'peu-commune': 2, commune: 1, depart: 0 } as const)[cardDef(k.defId).rarity] + (k.upgraded ? 0.5 : 0);
    if (!pool.length) return;
    const rares = pool.filter((k) => rank(k) >= 3);
    const best = Math.max(...pool.map((k) => Math.floor(rank(k))));
    const pick = this.rng.pick(rares.length ? rares : pool.filter((k) => Math.floor(rank(k)) === best));
    this.drawPile = this.drawPile.filter((k) => k.uid !== pick.uid);
    this.hand = this.hand.filter((k) => k.uid !== pick.uid);
    this.discardPile = this.discardPile.filter((k) => k.uid !== pick.uid);
    this.stolen = pick;
    this.events.push({ type: 'enemy-move', uid: e.uid, name: `${e.name} vole ${cardDef(pick.defId).name} !` });
  }

  /** @internal */ summon(id: string, max: number): void { summonFn(this, id, max); }

  /** Fin du tour : Confusion, Paralysie, Peur, Attraction. @internal */
  tickDurations(f: Fighter): void {
    const keep = this.player.powers.labyrinthe && f !== this.player ? f.statuses.tourmente : undefined; // Labyrinthe (Zorua)
    tickDurationsFn(f);
    if (keep) f.statuses.tourmente = keep;
  }

  /** @internal */ checkEnd(): void {
    if (this.phase === 'victoire' || this.phase === 'defaite') return;
    if (this.player.hp <= 0) this.phase = 'defaite';
    else if (this.aliveEnemies().length === 0) {
      this.phase = 'victoire';
      if (this.has('restes') && this.player.hp < this.player.maxHp) this.relicFired('restes', () => this.healPlayer(3));
      if (this.has('gracidee-fleur') && this.player.hp < this.player.maxHp) this.relicFired('gracidee-fleur', () => this.healPlayer(4));
    }
  }
}

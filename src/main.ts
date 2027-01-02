import { cardDef } from './data/cards';
import { installTranslator, lang } from './core/i18n';
import { openDeckOverlay } from './ui/run-ui';
import { setCremySkin, setShownCreme } from './data/cremy';
import { setAdaptableOwner, setEeveeForm } from './data/evoli';
import { UNREMOVABLE } from './data/cards-spiritomb';
import { MAX_ASC } from './data/ascension';
import { SKINS, skinDef, skinSprite } from './data/skins';
import { RELIC_DEFS, allRelics, COOP_RELIC_UNLOCKS } from './data/relics';
import { rocketSpot } from './data/events-quetes';
import { mysteryScreen, renderBlackMarket, renderChest, renderPension, renderTmShop } from './ui/nodes-extra';
import { ZONES } from './data/zones';
import { hasTrack, installAudioUnlock, playCry, playTheme, setSoundMode, setVolume, sfx, soundMode, volumes } from './audio/audio';
import '@fontsource/lilita-one/400.css';
import './ui/style.css';
import type { CharacterId } from './core/model';
import { randomSeed, Rng } from './core/rng';
import { BOSS_ROW, CELL_HP, CELLS_FOR_CARD, ZYGARDE_CARD, LAST_ACT, Run, runHooks, SECRET_ACT, SUMMIT_STEPS, RUSH_STEPS, fmtChrono, rushScore } from './core/run';
import { SIGNATURE_CARDS, SKIN_SIGNATURE_CARDS } from './data/events-celebi';
import { renderModeSelect, renderRushMap, renderRushDraft, renderRushIntro, type GameMode } from './ui/rush-view';
import { renderCeremony, renderMatchIntro, renderSteal, renderTournoiBracket, renderTournoiIntro, renderVestiaire } from './ui/tournoi-view';
import { championSetup } from './core/tournoi';
import { championEnemies, TOURNOI_ROUNDS } from './data/champions';
import { CombatView } from './ui/combat-view';
import { renderMap } from './ui/map-view';
import { renderZoneChoice } from './ui/zone-choice';
import { renderCremeChoice, renderEeveeChoice } from './ui/node-views';
import { renderActIntro, renderSummit, renderCentre, renderEvent, renderReward, renderRunEnd, renderShop, renderTreasure, type EventCoop } from './ui/node-views';
import { renderSelect } from './ui/select-view';
import { renderCustomConfig, renderCustomHub } from './ui/custom-view';
import { dailySetup, startRelicPool, type CustomSetup, type DailySetup } from './core/daily';

/** Réglages de la dernière partie personnalisée / Run du jour (pour « Rejouer »). */
let lastCustom: CustomSetup | DailySetup | null = null;
import { asset, esc, fitStage, installTooltips, showAchievement, toast } from './ui/util';
import { installMobile } from './ui/mobile';
import { checkAchievements, setSkinCounter, type AchievementDef } from './core/achievements';
import { CHARACTERS } from './data/characters';
import { testMode, addHistory, recordPlayStats, beatenBosses, equippedSkin, skinUnlocked, recordRunStats, characterRelics, characterUnlocks, playableCharacters, clearRun, exportAll, grantExp, importAll, loadRunData, loadSave, recordEncounter, saveHooks, addAlbum, saveRun, unlockCharacters, writeSave } from './core/save';
import { confirmBox, renderGlossary, renderSaveScreen, renderTitle } from './ui/title-view';
import { expBreakdown } from './data/unlocks';
import { ENEMY_DEFS } from './data/enemies';
import { BERRY_DEFS, boostBerryFx, boostedBerryText, poisonedBerry } from './data/berries';
import type { EventFight } from './data/events';
import { berryIcon, berrySlots, relicIcon, relicTrayHtml } from './ui/run-ui';
import { setCardSkin } from './ui/card-assets';
import { setStatusAlias } from './ui/labels';
import { coopLink, setCoopLink, type CoopLink } from './coop/link';
import { CoopCombat } from './coop/combat';
import { applySettings, setSetting, settings } from './core/settings';
import type { Msg } from './coop/net';
import { buildRecap, showRecap, type CoopRecap } from './coop/recap';
import { renderCoopLobby, type CoopMode } from './coop/lobby';
import { cogsCheck, fightSync, partnerName, syncAct, tally, vote, waitScreen } from './coop/flow';

const stage = document.getElementById('stage')!;
const screen = document.getElementById('screen')!;

// Duo : à chaque nouvel objet tenu, on choisit qui le porte (il n'agit que quand son porteur est devant)
runHooks.relicPicked = (run, id) => {
  const r = RELIC_DEFS[id];
  if (!r) return;
  const box = document.createElement('div');
  box.className = 'duo-owner-pick';
  box.innerHTML = `<div class="dop-card">
      <img class="dop-item" src="${asset(`sprites/items/${r.sprite}.png`)}" alt="">
      <h2>Qui tient ${r.name} ?</h2>
      <p>${r.text}<br><i>L'objet n'agit que lorsque son porteur est en première ligne.</i></p>
      <div class="dop-row">
        <button class="dop posipi" data-s="posipi"><img src="${asset('sprites/pokemon/front/311.png')}" alt=""><b>Posipi</b></button>
        <button class="dop negapi" data-s="negapi"><img src="${asset('sprites/pokemon/front/312.png')}" alt=""><b>Négapi</b></button>
      </div>
    </div>`;
  (screen.parentElement ?? screen).appendChild(box); // hors de l'écran : survit au rafraîchissement de la boutique
  box.querySelectorAll<HTMLElement>('[data-s]').forEach((b) => b.addEventListener('click', () => {
    run.setRelicOwner(id, b.dataset.s as 'posipi' | 'negapi');
    box.remove();
    document.querySelectorAll('.tb-relics').forEach((el) => (el.innerHTML = relicTrayHtml(run)));
  }));
};
fitStage(stage);
installTooltips(stage);
installMobile(stage);
installAudioUnlock();
applySettings();
installTranslator(); // anglais : traduit le texte affiché (le français n'est pas touché)

// Bouton son (barre du haut, écran titre) : musique + effets → effets seuls → muet
// Réglages du son : un petit panneau avec le volume de la musique et des effets
const refreshSoundButtons = () => { /* le bouton ⚙️ ne change pas : l'état du son est dans le panneau */ };
stage.addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('.tb-sound');
  if (!b) return;
  ev.stopPropagation();
  openSettings();
}, true);

/** Panneau Réglages (au centre de l'écran) : son, vitesse, rappel de fin de tour, lecture, effets. */
function openSettings(): void {
  stage.querySelector('.settings-panel')?.remove();
  const v = volumes();
  const st = settings();
  const speeds: [number, string][] = [[1, 'Normale'], [1.6, 'Rapide'], [2.5, 'Très rapide']];
  const toggle = (k: 'endTurnHint' | 'reduceFx', title: string, sub: string) =>
    `<label class="st-toggle"><input type="checkbox" data-t="${k}" ${st[k] ? 'checked' : ''}><div><b>${title}</b><small>${sub}</small></div></label>`;
  const panel = document.createElement('div');
  panel.className = 'settings-panel';
  panel.innerHTML = `<div class="settings-card">
    <h2>Réglages</h2>
    <h3>Son</h3>
    <label class="st-row">🎵 Musique <input type="range" min="0" max="100" step="5" data-k="musique" value="${Math.round(v.musique * 100)}"><span>${Math.round(v.musique * 100)} %</span></label>
    <label class="st-row">💥 Effets <input type="range" min="0" max="100" step="5" data-k="effets" value="${Math.round(v.effets * 100)}"><span>${Math.round(v.effets * 100)} %</span></label>
    <button class="sp-mute">${soundMode() === 'muet' ? '🔊 Remettre le son' : '🔇 Couper le son'}</button>
    <h3>Vitesse des combats</h3>
    <div class="st-seg">${speeds.map(([k, l]) => `<button data-speed="${k}" class="${st.speed === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <h3>Confort</h3>
    ${toggle('endTurnHint', 'Rappel de fin de tour', 'Le bouton « Fin du tour » s’illumine quand tu n’as plus aucune carte jouable.')}
    ${toggle('reduceFx', 'Moins d’effets', 'Pas de flashs, d’éclairs ni de tremblements d’écran.')}
    <button class="btn primary st-close">Fermer</button>
  </div>`;
  stage.appendChild(panel);
  const close = () => panel.remove();
  panel.addEventListener('click', (e) => { if (e.target === panel) close(); });
  panel.querySelector('.st-close')!.addEventListener('click', close);
  panel.querySelectorAll<HTMLInputElement>('input[type=range]').forEach((inp) => inp.addEventListener('input', () => {
    if (soundMode() !== 'tout') setSoundMode('tout');
    setVolume(inp.dataset.k as 'musique' | 'effets', Number(inp.value) / 100);
    inp.nextElementSibling!.textContent = `${inp.value} %`;
    panel.querySelector('.sp-mute')!.textContent = '🔇 Couper le son';
    refreshSoundButtons();
  }));
  panel.querySelector('.sp-mute')!.addEventListener('click', () => {
    setSoundMode(soundMode() === 'muet' ? 'tout' : 'muet');
    panel.querySelector('.sp-mute')!.textContent = soundMode() === 'muet' ? '🔊 Remettre le son' : '🔇 Couper le son';
    refreshSoundButtons();
  });
  panel.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((btn) => btn.addEventListener('click', () => {
    setSetting('speed', Number(btn.dataset.speed));
    panel.querySelectorAll('[data-speed]').forEach((x) => x.classList.toggle('on', x === btn));
  }));
  panel.querySelectorAll<HTMLInputElement>('[data-t]').forEach((inp) => inp.addEventListener('change', () => {
    setSetting(inp.dataset.t as 'endTurnHint' | 'reduceFx', inp.checked);
  }));
}

/** Textes des cartes selon le skin équipé (Alchimiste : la Vampigraine s'affiche comme du Poison). */
function syncSkinLabels(run: Run): void {
  setStatusAlias(run.character === 'vipelierre' && run.skin === 'alchimiste' ? { vampigraine: 'poison' } : {});
  setCardSkin(run.skin);
  setEeveeForm(run.character === 'evoli' ? run.eeveeEvo : null);
  setShownCreme(run.character === 'cremy' ? run.cremyCreme : null);
  setCremySkin(run.character === 'cremy' ? run.skin : undefined);
  setAdaptableOwner(run.character);
}

let view: CombatView | null = null;
/** Run en cours (pour le menu des baies). */
let activeRun: Run | null = null;
// Chrono du Boss Rush : avance chaque seconde tant que le jeu est visible
let chronoLast = performance.now();
setInterval(() => {
  const now = performance.now();
  const dt = Math.min(2000, now - chronoLast);
  chronoLast = now;
  if (!activeRun || activeRun.mode !== 'rush' || document.hidden) return;
  activeRun.rushTime = (activeRun.rushTime ?? 0) + dt;
  document.querySelectorAll('.tb-chrono').forEach((el) => { el.textContent = `⏱ ${fmtChrono(activeRun!.rushTime)}`; });
}, 1000);

// Baies : cliquer une baie de la barre du haut ouvre un petit menu (effet à venir, jeter)
stage.addEventListener('click', (ev) => {
  const slot = (ev.target as HTMLElement).closest<HTMLElement>('.berry-slot[data-berry-index]');
  document.querySelector('.berry-menu')?.remove();
  document.querySelector('.berry-bag')?.remove();
  // Téléphone : les baies sont trop petites au doigt, toucher la barre des baies ouvre le sac en grand
  const bagEl = (ev.target as HTMLElement).closest<HTMLElement>('.tb-berries');
  if (bagEl && activeRun?.berries.length && document.documentElement.classList.contains('mobile')) { ev.stopPropagation(); return openBerryBag(activeRun); }
  if (!slot || !activeRun) return;
  openBerryMenu(activeRun, Number(slot.dataset.berryIndex), slot);
});

/** Téléphone : le sac de baies en grand, une ligne par baie. */
function openBerryBag(run: Run): void {
  const bag = document.createElement('div');
  bag.className = 'berry-bag';
  bag.innerHTML = `<div class="berry-bag-panel"><b class="berry-bag-title">Sac de baies</b>${run.berries.map((id, i) => `<button class="berry-bag-row" data-i="${i}">${berryIcon(id, 'berry-bag-icon')}<span><b>${BERRY_DEFS[id].name}</b><small>${BERRY_DEFS[id].text}</small></span></button>`).join('')}<button class="btn berry-bag-close">Fermer</button></div>`;
  bag.addEventListener('click', (e) => {
    e.stopPropagation();
    const row = (e.target as HTMLElement).closest<HTMLElement>('.berry-bag-row');
    if (row) { bag.remove(); return openBerryMenu(run, Number(row.dataset.i), null); }
    if ((e.target as HTMLElement).closest('.berry-bag-close') || e.target === bag) bag.remove();
  });
  stage.appendChild(bag);
}

/** Le petit menu d'une baie (Manger, Jeter…) ; sans case d'origine, il s'ouvre au centre (téléphone). */
function openBerryMenu(run: Run, i: number, slot: HTMLElement | null): void {
  {
  const b0 = BERRY_DEFS[run.berries[i]];
  // Cuillère en Argent (Crèmy) : effets des baies +50 %
  const b = run.relics.includes('cuillere-argent') ? { ...b0, fx: boostBerryFx(b0.fx), text: boostedBerryText(b0) } : b0;
  const menu = document.createElement('div');
  menu.className = 'berry-menu';
  if (slot) {
    const r = slot.getBoundingClientRect(), s = stage.getBoundingClientRect(), k = s.width / 1280;
    menu.style.left = `${(r.left - s.left) / k - 40}px`;
    menu.style.top = `${(r.bottom - s.top) / k + 6}px`;
  } else menu.classList.add('big');
  const inCombat = !!view && document.contains(stage.querySelector('.combat'));
  const canEat = inCombat || !b.combatOnly;
  // Duo hors combat : on choisit qui mange la baie (seul lui gagne les PV ou les PV max)
  const duoPick = !inCombat && canEat && !!run.duoHp && !run.duoFused && !!(b.fx.maxHp || b.fx.heal);
  menu.innerHTML = `<b>${b.name}</b><span>${b.text}</span>
    ${duoPick ? `<button class="btn small primary eat" data-side="posipi">Posipi la mange</button><button class="btn small primary eat" data-side="negapi">Négapi la mange</button>` : `<button class="btn small primary eat" ${canEat ? '' : 'disabled'}>${canEat ? 'Manger' : 'Seulement en combat'}</button>`}
    ${run.relics.includes('plaque-toxik') && !b.noDrop ? '<button class="btn small transmute">☠ Transformer en baie empoisonnée</button>' : ''}
    <button class="btn small toss">Jeter la baie</button>`;
  // Plaque Toxik (Vipélierre Alchimiste) : la baie devient une baie empoisonnée, plus forte si elle était rare
  menu.querySelector('.transmute')?.addEventListener('click', (e) => {
    e.stopPropagation();
    run.berries[i] = poisonedBerry(run.berries[i]);
    sfx('statut');
    menu.remove();
    document.querySelectorAll('.tb-berries').forEach((el) => (el.innerHTML = berrySlots(run)));
    toast(`${b.name} devient une ${BERRY_DEFS[run.berries[i]].name} !`);
    persist(run, run.inNode);
  });
  menu.querySelectorAll<HTMLElement>('.eat').forEach((btn) => btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const side = btn.dataset.side as 'posipi' | 'negapi' | undefined;
    const eaten = () => {
      berryEaten();
      run.berries.splice(i, 1);
      menu.remove();
      document.querySelectorAll('.tb-berries').forEach((el) => (el.innerHTML = berrySlots(run)));
      persist(run, run.inNode);
    };
    // Baie à un seul ennemi : on choisit la cible
    if (inCombat && b.single) { menu.remove(); view!.aimBerry(b.name, b.fx, eaten); return; }
    if (inCombat) {
      if (!view!.eatBerry(b.name, b.fx)) return;
    } else {
      sfx('croque');
      if (side) {
        if (b.fx.maxHp) run.duoGainMax(side, b.fx.maxHp);
        if (b.fx.heal) run.duoHealSide(side, b.fx.heal);
        document.querySelectorAll('.tb-hp').forEach((el) => (el.textContent = `Posipi ${run.duoHp!.posipi}/${run.duoMaxOf('posipi')} · Négapi ${run.duoHp!.negapi}/${run.duoMaxOf('negapi')}`));
      } else {
        if (b.fx.maxHp) run.maxHp += b.fx.maxHp;
        if (b.fx.heal) run.hp = Math.min(run.maxHp, run.hp + b.fx.heal);
        document.querySelectorAll('.tb-hp').forEach((el) => (el.textContent = `PV ${run.hp}/${run.maxHp}`));
      }
    }
    berryEaten();
    run.berries.splice(i, 1);
    menu.remove();
    document.querySelectorAll('.tb-berries').forEach((el) => (el.innerHTML = berrySlots(run)));
    persist(run, run.inNode);
  }));
  menu.querySelector('.toss')!.addEventListener('click', (e) => {
    e.stopPropagation();
    run.berries.splice(i, 1);
    menu.remove();
    document.querySelectorAll('.tb-berries').forEach((el) => (el.innerHTML = berrySlots(run)));
    // Une place s'est libérée : les baies du butin redeviennent ramassables
    document.querySelectorAll<HTMLElement>('.loot-row.full').forEach((el) => {
      el.classList.remove('full');
      const small = el.querySelector('small');
      if (small) small.textContent = 'Clique pour la ranger dans ton sac';
    });
    persist(run, run.inNode);
  });
  menu.addEventListener('click', (e) => e.stopPropagation());
  stage.appendChild(menu);
  }
}
const save = loadSave();
saveHooks.encounter = (list) => {
  // Album photo : première rencontre de chaque Pokémon chromatique
  const before = new Set(save.seenShiny ?? []);
  recordEncounter(save, list);
  const fresh = [...new Set(list.filter((e) => e.shiny && !before.has(e.dex)).map((e) => e.dex))];
  if (!fresh.length) return;
  const who = activeRun ? CHARACTERS[activeRun.character].name : '';
  for (const dex of fresh) {
    const name = Object.values(ENEMY_DEFS).find((e) => e.dex === dex)?.name.replace(/ \(.*\)$/, '') ?? 'Un Pokémon';
    addAlbum(save, { kind: 'shiny', title: 'Rencontre chromatique !', text: `${name} chromatique${who ? `, croisé avec ${who}` : ''}`, img: `sprites/pokemon/shiny/${dex}.png`, char: activeRun?.character });
  }
  writeSave(save);
};

/** Sprite du Pokémon joué (avec son skin et sa forme du moment). */
const heroSprite = (run: Run) => skinSprite(run.form?.dex ?? CHARACTERS[run.character].dex[0], run.skin);
/** Cartes full art des quêtes et de la Team Rocket, et le souvenir qui va avec. */
const QUEST_PHOTOS: Record<string, string> = { 'n-fulmigraine': 'Quête de Shaymin accomplie', 'n-colere-leviator': 'Quête de Magicarpe accomplie', 'n-psycho-boost': 'Deoxys et Absol vaincus', 'n-double-ennuis': 'La Team Rocket s’envole vers d’autres cieux' };
/** Album photo : les moments forts après un combat (coup record, premier gardien vaincu, quête, nouveau Pokémon). */
function albumAfter(run: Run, charsBefore: Set<string>): void {
  const who = CHARACTERS[run.character].name;
  const f = run.lastFight;
  if (f?.won && f.maxHit >= 40 && f.maxHit > (save.bestHit ?? 0)) {
    save.bestHit = f.maxHit;
    addAlbum(save, { kind: 'record', title: 'Coup record !', text: `${f.maxHit} dégâts en un seul coup avec ${who}`, img: heroSprite(run), char: run.character });
  }
  if (f?.won && f.boss) for (const id of f.enemies) {
    const e = ENEMY_DEFS[id];
    if (!e || (save.albumBosses ?? []).includes(id)) continue;
    save.albumBosses = [...(save.albumBosses ?? []), id];
    addAlbum(save, { kind: 'gardien', title: `${e.name.replace(/ \(.*\)$/, '')} vaincu !`, text: `Premier triomphe sur ce gardien, avec ${who}`, img: `sprites/pokemon/front/${e.dex}.png`, char: run.character });
  }
  for (const k of run.deck) {
    const id = Object.keys(QUEST_PHOTOS).find((q) => k.defId.endsWith(q));
    if (!id || run.albumCards.includes(id)) continue;
    run.albumCards.push(id);
    addAlbum(save, { kind: 'quete', title: QUEST_PHOTOS[id], text: `${cardDef(id).name} rejoint le deck de ${who}`, img: id, card: true, char: run.character });
  }
  // Gardien vaincu sans perdre un seul PV
  if (f?.won && f.boss && f.hpLost === 0) {
    const e = ENEMY_DEFS[f.enemies[0]];
    if (e) addAlbum(save, { kind: 'intact', title: 'Sans une égratignure !', text: `${e.name.replace(/ \(.*\)$/, '')} vaincu sans perdre un seul PV, avec ${who}`, img: heroSprite(run), char: run.character, scene: 'intact' });
  }
  // Records : cartes jouées en un seul tour, Protection accumulée
  if (f?.won && f.maxCardsTurn >= 10 && f.maxCardsTurn > (save.bestCombo ?? 0)) {
    save.bestCombo = f.maxCardsTurn;
    addAlbum(save, { kind: 'combo', title: 'Tempête de cartes !', text: `${f.maxCardsTurn} cartes jouées en un seul tour avec ${who}`, img: heroSprite(run), char: run.character, scene: 'combo' });
  }
  if (f?.won && f.peakBlock >= 80 && f.peakBlock > (save.bestBlock ?? 0)) {
    save.bestBlock = f.peakBlock;
    addAlbum(save, { kind: 'forteresse', title: 'Forteresse imprenable !', text: `${f.peakBlock} Protection d’un coup avec ${who}`, img: heroSprite(run), char: run.character, scene: 'forteresse' });
  }
  // Quêtes accomplies sans carte : Togepi éclos, Gracidée en Fleur
  for (const [relic, title, text, scene] of [
    ['togepi', 'Togepi est né !', `L’Œuf Mystère a éclos : Togepi voyage maintenant avec ${who}`, 'togepi'],
    ['gracidee-fleur', 'Quête de Shaymin accomplie', `Shaymin a confié sa Gracidée en Fleur à ${who}`, 'shaymin'],
  ] as const) if (run.relics.includes(relic) && !run.albumCards.includes(relic)) {
    run.albumCards.push(relic);
    addAlbum(save, { kind: 'quete', title, text, img: relic === 'togepi' ? 'sprites/pokemon/front/175.png' : 'sprites/pokemon/front/10006.png', char: run.character, scene });
  }
  for (const c of save.characters ?? []) if (!charsBefore.has(c)) {
    const ch = CHARACTERS[c as CharacterId];
    if (ch) addAlbum(save, { kind: 'perso', title: `${ch.name} rejoint l’équipe !`, text: `Nouveau Pokémon jouable, débloqué avec ${who}`, img: `sprites/pokemon/front/${ch.dex[0]}.png`, char: c });
  }
}
saveHooks.album = (e) => { addAlbum(save, e); writeSave(save); };
saveHooks.pension = {
  get: () => save.pensionCard,
  set: (c) => { save.pensionCard = c; writeSave(save); },
};
saveHooks.toiles = {
  list: () => save.toiles ?? [],
  sell: (c) => { save.toiles = [{ defId: c.defId, upgraded: c.upgraded }, ...(save.toiles ?? [])].slice(0, 3); writeSave(save); },
  buy: (i) => { save.toiles = (save.toiles ?? []).filter((_, j) => j !== i); writeSave(save); },
};

/** Sauvegarde automatique : à chaque étape de la run (inNode = le nœud est commencé mais pas fini). */
function persist(run: Run, inNode: boolean): void {
  run.inNode = inNode;
  run.maxMoney = Math.max(run.maxMoney ?? 0, run.money);
  if (run.coop) return; // Multijoueur : la run solo sauvegardée reste intacte
  saveRun(run.toJSON());
}

/** Résumé de la run sauvegardée (écran titre). */
function savedRunSummary(): string | null {
  const data = loadRunData();
  if (!data) return null;
  try {
    const run = Run.fromJSON(data);
    return `${run.form.name} · ${run.act > LAST_ACT ? 'Salle Originelle' : `acte ${run.act}`} · étage ${run.floor} · ${run.hp}/${run.maxHp} PV`;
  } catch {
    return null;
  }
}

// Menu pendant une run : bouton ☰ de la barre du haut
stage.addEventListener('click', (ev) => {
  if (!(ev.target as HTMLElement).closest('.tb-menu') || !activeRun) return;
  ev.stopPropagation();
  if (activeRun.coop) return confirmBox(screen, 'Pause', 'Quitter la partie multijoueur ? La run multijoueur s’arrête ici (l’EXP et les déblocages déjà gagnés sont gardés).', 'Quitter la partie', () => coopQuit(), 'Reprendre');
  confirmBox(screen, 'Pause', 'Ta run est sauvegardée automatiquement. En quittant pendant un combat ou un événement, tu le reprendras depuis son début.', 'Sauvegarder et quitter', () => {
    activeRun = null;
    title();
  }, 'Reprendre');
}, true);

// Garde anti-clic : juste après un changement d'écran, un clic (double clic, clic trop rapide)
// ne doit pas choisir une carte ou acheter quelque chose sans le vouloir.
let screenShownAt = 0;
screen.addEventListener('click', (ev) => {
  if (performance.now() - screenShownAt < 450) {
    ev.stopPropagation();
    ev.preventDefault();
  }
}, true);

function clear(): void {
  coopMapOff?.();
  coopMapOff = null;
  view?.destroy();
  view = null;
  screen.onclick = null;
  screenShownAt = performance.now();
}

function title(): void {
  clear();
  playTheme('titre');
  activeRun = null;
  setCardSkin(undefined); // hors run : chaque carte garde son propre cadre
  setCremySkin(undefined);
  setEeveeForm(null);
  setAdaptableOwner(null);
  const resume = savedRunSummary();
  renderTitle(screen, {
    resume,
    onContinue: continueRun,
    onPlay: () => {
      clearRun();
      modeSelect();
    },
    onGlossary: () => {
      clear();
      renderGlossary(screen, save, title);
    },
    onAchievements: () => {
      clear();
      renderGlossary(screen, save, title, 'succes');
    },
    onHistory: () => {
      clear();
      renderGlossary(screen, save, title, 'historique');
    },
    onSave: saveScreen,
    onCoop: () => {
      clear();
      renderCoopLobby(screen, save, { onStart: startCoopRun, onBack: title, cogs: coopCogs() });
    },
  });
}

/** Choix du mode de jeu. */
function modeSelect(): void {
      clear();
      // Boss Rush : après avoir apaisé Dialga Primal une première fois ; Tournoi : avec au moins 7 Pokémon débloqués
      const all = ['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy'] as CharacterId[];
      const dev = new URLSearchParams(location.search).has('tous');
      const dialga = dev || all.some((c) => beatenBosses(save, c).includes('dialga-primal'));
      const nChars = playableCharacters(save).length;
      renderModeSelect(screen, (m) => (m === 'perso' ? customHub() : menu(m)), title, {
        rush: dialga ? undefined : 'apaise Dialga Primal une première fois',
        nuit: dialga ? undefined : 'apaise Dialga Primal une première fois',
        tournoi: nChars >= 7 ? undefined : `débloque au moins 7 Pokémon (${nChars} / 7)`,
      });
}

/** Partie personnalisée · Run du jour. */
function customHub(): void {
  clear();
  playTheme('titre');
  renderCustomHub(screen, save, {
    onBack: modeSelect,
    onDaily: (d) => startRun(d.character, 'jour', d),
    onCustom: () => { clear(); renderSelect(screen, save, (c) => customConfig(c), customHub, 'Régler la partie', true); },
  });
}

/** Objets partagés débloqués : objets de départ des skins débloqués, Champignon Dynamax (Nuit Noire remportée). */
function sharedRelics(): string[] {
  return [...(Object.keys(SKINS) as CharacterId[]).flatMap((c) => SKINS[c].filter((k) => k.relic && RELIC_DEFS[k.relic]?.shared && skinUnlocked(save, c, k)).map((k) => k.relic!)), ...(save.nuitWins || testMode() ? ['champignon-dynamax'] : [])];
}

/** Partie personnalisée : seulement les objets que ce Pokémon peut déjà trouver (communs, débloqués par son niveau, partagés débloqués). */
function unlockedStartRelics(c: CharacterId): string[] {
  const own = new Set(characterRelics(save, c));
  const shared = new Set(sharedRelics());
  return startRelicPool(c).filter((id) => {
    const r = RELIC_DEFS[id];
    if (r.shared) return shared.has(id);
    if (r.owner === 'commun') return true;
    return r.owner === c && (r.free || own.has(id));
  });
}

/** Réglages d'une partie personnalisée pour ce Pokémon. */
function customConfig(c: CharacterId, initial?: CustomSetup): void {
  clear();
  renderCustomConfig(screen, c, equippedSkin(save, c), unlockedStartRelics(c), (s) => startRun(c, 'perso', s), () => { clear(); renderSelect(screen, save, (x) => customConfig(x), customHub, 'Régler la partie', true); }, initial);
}

function saveScreen(): void {
  clear();
  renderSaveScreen(screen, {
    hasRun: savedRunSummary(),
    onBack: title,
    onExport: () => {
      const blob = new Blob([exportAll(save)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `slaypokespyre-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast('Sauvegarde exportée !');
    },
    onImport: (text) => {
      if (!importAll(text)) return toast('Ce fichier n’est pas une sauvegarde de SlayPokeSpyre.');
      toast('Sauvegarde importée !');
      setTimeout(() => location.reload(), 600);
    },
  });
}

function continueRun(): void {
  const data = loadRunData();
  if (!data) return title();
  let run: Run;
  try {
    run = Run.fromJSON(data);
  } catch {
    clearRun();
    toast('La sauvegarde de la run est illisible.');
    return title();
  }
  activeRun = run;
  syncSkinLabels(run);
  if (run.mode === 'rush') return run.inNode ? rushEnter(run) : showRush(run);
  if (run.mode === 'tournoi') return run.inNode ? tournoiFight(run) : showTournoi(run);
  if (run.act === LAST_ACT) return run.inNode ? summitStep(run) : showSummit(run);
  if (run.inNode && run.pos) return enterNode(run, run.pos.row, run.pos.col);
  showMap(run);
}

function menu(mode: GameMode = new URLSearchParams(location.search).has('bossrush') ? 'rush' : new URLSearchParams(location.search).has('tournoi') ? 'tournoi' : new URLSearchParams(location.search).has('nuit') ? 'nuit' : 'ascension'): void {
  clear();
  playTheme('titre');
  const asc = mode === 'ascension' ? {
    max: (c: CharacterId) => (new URLSearchParams(location.search).has('tous') ? MAX_ASC : save.ascension?.[c] ?? 0),
    get: (c: CharacterId) => save.ascChosen?.[c] ?? 0,
    set: (c: CharacterId, n: number) => { (save.ascChosen ??= {})[c] = n; writeSave(save); },
  } : undefined;
  renderSelect(screen, save, (id) => startRun(id, mode, undefined, asc ? Math.min(asc.get(id), asc.max(id)) : 0), title, mode === 'rush' ? 'Lancer le Boss Rush' : mode === 'tournoi' ? 'Entrer dans le tournoi' : mode === 'nuit' ? 'Affronter la Nuit Noire' : undefined, false, asc);
}

function startRun(character: CharacterId, mode: GameMode = new URLSearchParams(location.search).has('bossrush') ? 'rush' : new URLSearchParams(location.search).has('tournoi') ? 'tournoi' : new URLSearchParams(location.search).has('nuit') ? 'nuit' : 'ascension', custom?: CustomSetup | DailySetup, ascLevel = 0): void {
  const params = new URLSearchParams(location.search);
  lastCustom = custom ?? null;
  // Run du jour : la même pour tout le monde (graine du jour, toutes les cartes et tous les objets du Pokémon, sans skin)
  const daily = mode === 'jour' && custom && 'date' in custom ? custom : null;
  const run = daily ? new Run(daily.seed, character, undefined, allRelics().filter((r) => r.owner === character).map((r) => r.id))
    : new Run(params.get('seed') ?? randomSeed(), character, characterUnlocks(save, character), characterRelics(save, character));
  if (!daily) run.applySkin(equippedSkin(save, character), skinDef(character, equippedSkin(save, character)));
  if (daily) run.dailyDate = daily.date;
  activeRun = run;
  if (mode === 'rush') run.setupRush();
  if (mode === 'tournoi') run.setupTournoi(save.tournoiChampion);
  if (mode === 'nuit') run.setupNuit();
  if (mode === 'ascension') run.setupAscension(Number(params.get('asc') ?? ascLevel)); // test : ?asc=20
  // Rouages du Temps et de l'Espace : seulement après avoir apaisé Dialga Primal avec au moins 3 Pokémon différents
  run.cogsUnlocked = coopCogs() || params.has('tous');
  if ((mode === 'perso' || mode === 'jour') && custom) run.setupCustom(mode, custom); // zones, objets, cartes, Pokémon final
  // Pour tester : ?acte=2 commence directement à l'acte 2 (?acte=5 : la Salle Originelle)
  const startAct = Math.min(SECRET_ACT, Number(params.get('acte') ?? 1));
  while (run.act < startAct) run.nextAct();
  if (run.act === LAST_ACT) run.summitStep = Math.min(3, Number(params.get('etape') ?? 0)); // ?acte=4&etape=3 : Dialga direct
  // Pour tester : ?zone=tour-lavanville choisit la zone de l'acte en cours
  if (params.get('skin')) run.applySkin(params.get('skin')!, skinDef(character, params.get('skin')!)); // test : ?skin=primordial
  syncSkinLabels(run);
  // Objets de départ des skins débloqués : tous les Pokémon peuvent les trouver (sauf ceux liés à une mécanique, comme le Corail)
  run.sharedRelics = sharedRelics();
  // Skins qui ouvrent les cartes d'autres types : on connaît les cartes débloquées par chaque Pokémon
  if (skinDef(character, run.skin)?.typeCardsUnlocked) run.extraUnlocked = (['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy'] as CharacterId[]).flatMap((c) => characterUnlocks(save, c));
  // Capsule Universelle : cartes débloquées de tous les Pokémon jouables et skins débloqués
  run.universalCards = playableCharacters(save).flatMap((c) => characterUnlocks(save, c));
  run.unlockedSkins = (Object.keys(SKINS) as CharacterId[]).flatMap((c) => SKINS[c].filter((k) => skinUnlocked(save, c, k)).map((k) => `${c}:${k.id}`));
  if (params.get('zone')) { const z = ZONES.find((x) => x.id === params.get('zone')); if (z) { run.zone = z; run.setupZone(); } }
  if (params.get('allie') && run.mode === 'nuit') run.nuitMidpoint(params.get('allie') === 'zamazenta' ? 'zamazenta' : 'zacian'); // test : ?nuit&allie=zacian
  // Pour tester : ?cartes=vip-aromatherapie,vip-don-naturel ajoute des cartes au deck
  for (const id of (params.get('cartes') ?? '').split(',').filter(Boolean)) run.addCard(id);
  // Pour tester : ?objets=kit-developpeur ajoute des objets tenus
  for (const id of (params.get('objets') ?? '').split(',').filter(Boolean)) run.addRelic(id);
  // Pour tester : ?baies=oran,sitrus remplit le sac de baies
  for (const id of (params.get('baies') ?? '').split(',').filter(Boolean)) run.addBerry(id);
  // Pour tester : ?evenement=tarot-diable ouvre directement cet événement
  // Pour tester : ?combat=apireine lance directement un combat contre ce gardien
  if (params.get('combat')) {
    clear();
    playTheme(params.get('combat')!.startsWith('dialga') ? 'dialga' : `gardien-${Math.min(3, run.act)}`);
    (window as unknown as { __vfx: (t: string, p?: boolean) => void }).__vfx = (t, p) => (t === 'bouclier' ? view?.demoShield() : t === 'talent' ? view?.demoTalent() : view?.demoVfx(t as never, p));
    view = new CombatView(screen, run, { seed: `${run.seed}-test`, enemies: params.get('combat')!.split(','), label: 'Test', boss: true }, () => showMap(run));
    (window as unknown as { __test: unknown }).__test = view; // tests automatisés (?combat)
    return;
  }
  if (params.has('boutique')) { clear(); return renderShop(screen, run, () => showMap(run), (onWin) => kecleonFight(run, onWin)); }
  // Pour tester l'écran de fin : ?fin=victoire ou ?fin=defaite (avec des statistiques d'exemple)
  if (params.get('fin')) {
    run.act = 3; Object.assign(run, { combatsWon: 14, elitesDefeated: 3, duelsWon: 1, eventsSeen: 6, shiniesMet: 1, bossesDefeated: 3, bossNames: ['Dardargnan', 'Camérupt', 'Rayquaza'], lastEnemies: ['heatran'],
      fightStats: { cards: { 'Aurasphère': { n: 18, dmg: 412 }, 'Ruse': { n: 40, dmg: 236 }, 'Poing-Karaté': { n: 12, dmg: 190 }, 'Détection': { n: 35, dmg: 0 } }, dealt: 1290, taken: 410, blocked: 380, healed: 95, maxHit: 58, maxHitCard: 'Aurasphère', turns: 96, fights: 17 } });
    return endRun(run, params.get('fin') === 'victoire');
  }
  // Pour tester : ?noeud=coffre | pension | ct
  if (params.get('noeud') === 'coffre') { clear(); return renderChest(screen, run, () => showMap(run), (who, onWin) => thiefFight(run, who, onWin)); }
  if (params.get('noeud') === 'pension') { clear(); return renderPension(screen, run, () => showMap(run)); }
  if (params.get('noeud') === 'marche-noir') { clear(); return renderBlackMarket(screen, run, () => showMap(run)); }
  if (params.get('noeud') === 'ct') { clear(); return renderTmShop(screen, run, () => showMap(run)); }
  if (params.get('noeud') === 'centre') { clear(); return renderCentre(screen, run, () => showMap(run)); }
  if (params.get('evenement')) { clear(); return renderEvent(screen, run, () => showMap(run), params.get('evenement')!, (f) => duel(run, f)); }
  if (run.mode === 'tournoi') { if (params.get('tour')) run.tournoiRound = Math.min(TOURNOI_ROUNDS.length - 1, Number(params.get('tour'))); return showTournoi(run); }
  if (run.mode === 'rush') { if (params.get('etape')) run.rushStep = Math.min(RUSH_STEPS.length - 1, Number(params.get('etape'))); return showRush(run); }
  if (run.act === LAST_ACT) return showSummit(run);
  showMap(run);
}

/** Annonce les succès débloqués. */
function announce(list: AchievementDef[]): void {
  list.forEach((a, k) => showAchievement(a, 600 + k * 900));
  if (list.length) setTimeout(() => sfx('victoire'), 600);
}
setSkinCounter((s) => Object.entries(SKINS).reduce((n, [ch, list]) => n + list.filter((k) => skinUnlocked(s, ch as CharacterId, k)).length, 0));
/** Crèmy : se débloque après 15 baies mangées (toutes runs confondues). */
function berryEaten(): void {
  save.berriesEaten = (save.berriesEaten ?? 0) + 1;
  if ((save.berriesEaten ?? 0) >= 15 && !(save.characters ?? []).includes('cremy')) {
    save.characters = [...(save.characters ?? []), 'cremy'];
    showAchievement({ name: 'Nouveau Pokémon : Crèmy', icon: '🍰', text: '15 baies mangées : Crèmy rejoint l’équipe !', hard: true }, 300);
  }
  writeSave(save);
}

runHooks.fightEnded = (run) => {
  const charsBefore = new Set<string>(save.characters ?? []);
  // M. Mime : se débloque après avoir posé 5 murs (Mur Protection ou Mur Lumière), toutes runs confondues
  const c = run.lastFight?.c ?? {};
  save.wallsPosed = (save.wallsPosed ?? 0) + (c['murs-poses'] ?? 0);
  save.astralPlayed = (save.astralPlayed ?? 0) + (c.astral ?? 0);
  if ((save.wallsPosed ?? 0) >= 5 && !(save.characters ?? []).includes('mime')) {
    save.characters = [...(save.characters ?? []), 'mime'];
    showAchievement({ name: 'Nouveau Pokémon : M. Mime', icon: '🤡', text: '5 murs posés : M. Mime rejoint l’équipe !', hard: true }, 300);
  }
  // Zorua : se débloque en battant un Zorua sauvage (caché sous l'apparence d'un autre Pokémon)
  if (run.metZorua && run.lastFight?.won && !(save.characters ?? []).includes('zorua')) {
    save.characters = [...(save.characters ?? []), 'zorua'];
    showAchievement({ name: 'Nouveau Pokémon : Zorua', icon: '🦊', text: 'Tu as battu un Zorua sauvage : il rejoint l’équipe !', hard: true }, 300);
  }
  // Munja : se débloque en remportant un combat avec 1 PV
  const f = run.lastFight;
  // Zeraora : se débloque en infligeant 30 Paralysie, tous Pokémon et toutes runs confondus
  save.paralysisInflicted = (save.paralysisInflicted ?? 0) + (c.paralysie ?? 0);
  if ((save.paralysisInflicted ?? 0) >= 30 && !(save.characters ?? []).includes('zeraora')) {
    save.characters = [...(save.characters ?? []), 'zeraora'];
    showAchievement({ name: 'Nouveau Pokémon : Zeraora', icon: '⚡', text: '30 Paralysie infligées : Zeraora rejoint l’équipe !', hard: true }, 300);
  }
  // Crèmy : les sucreries posées à l'acte 1 décident de l'ornement de Charmilly
  if (run.character === 'cremy' && run.act === 1) for (const o of ['fraise', 'baie', 'coeur', 'etoile', 'trefle', 'fleur', 'ruban'] as const) run.cremyUses[o] = (run.cremyUses[o] ?? 0) + (c[`crem-${o}`] ?? 0);
  // Brindibou : se débloque en mettant K.O. 20 Pokémon de type Vol, tous Pokémon et toutes runs confondus
  const vol = run.typeKills.vol ?? 0;
  save.volKos = (save.volKos ?? 0) + Math.max(0, vol - (run.volCounted ?? 0));
  run.volCounted = vol;
  if ((save.volKos ?? 0) >= 20 && !(save.characters ?? []).includes('brindibou')) {
    save.characters = [...(save.characters ?? []), 'brindibou'];
    showAchievement({ name: 'Nouveau Pokémon : Brindibou', icon: '🦉', text: '20 Pokémon Vol mis K.O. : Brindibou rejoint l’équipe !', hard: true }, 300);
  }
  if (f?.won && f.hpLeft === 1 && run.character !== 'munja' && !(save.characters ?? []).includes('munja')) {
    save.characters = [...(save.characters ?? []), 'munja'];
    showAchievement({ name: 'Nouveau Pokémon : Munja', icon: '👻', text: 'Victoire à 1 PV : Munja rejoint l’équipe !', hard: true }, 300);
  }
  albumAfter(run, charsBefore);
  writeSave(save);
  announce(checkAchievements({ save, run, fight: run.lastFight }));
};

/** Capsule Mémoire : on choisit la carte à enfermer dès que l'objet rejoint les objets tenus, par-dessus l'écran en cours. */
let capsuleOpen = false;
function promptCapsule(run: Run): void {
  if (capsuleOpen || run.capsule) return;
  capsuleOpen = true;
  const close = () => { capsuleOpen = false; run.capsulePending = false; persist(run, false); };
  setTimeout(() => openDeckOverlay(document.body, {
    title: 'Capsule Mémoire : quelle carte enfermer ? Elle sera jouée gratuitement au premier tour de chaque combat.',
    cards: run.deck.filter((c) => !UNREMOVABLE.includes(c.defId)), cancelLabel: 'Laisser vide',
    onPick: (uid) => {
      const c = run.deck.find((x) => x.uid === uid)!;
      run.capsule = { defId: c.defId, upgraded: c.upgraded };
      run.removeCard(uid);
      close();
    },
    onCancel: close,
  }, run), 0);
}
runHooks.capsule = (run) => promptCapsule(run);
// Porygon évolue en récupérant son objet en cours d'acte
runHooks.porygon = (run) => { const j = run.porygonJust; if (j) { sfx('soin'); toast(`${j.from.name} évolue en ${j.to.name} ! (PV max +${j.hp})`); } };

function showMap(run: Run): void {
  clear();
  run.enforceBadEggs(); // Porygon : une carte transformée par un événement redevient un Bad Egg
  announce(checkAchievements({ save, run })); // succès de run (₽, cartes chromatiques…)
  // Boss Rush : l'étape est terminée, on revient sur la grande carte (pas d'intro d'acte)
  if (run.mode === 'tournoi') { run.inNode = false; return showTournoi(run); }
  if (run.mode === 'rush') {
    if (run.inNode) { run.rushStep++; run.inNode = false; }
    if (run.capsulePending && !capsuleOpen) promptCapsule(run);
    return showRush(run);
  }
  // Multijoueur : au début de chaque acte, les deux joueurs prennent la même carte (celle de l'hôte)
  const link = coopLink();
  if (run.coop && run.coopAct !== run.act) {
    run.coopAct = run.act;
    if (link && !link.dead) {
      if (!link.host) waitScreen(screen, `En attente de ${partnerName(link)}…`, () => coopQuit());
      void syncAct(link, run).then(() => { if (activeRun === run) showMap(run); });
      return;
    }
  }
  // Début de run et début de chaque acte : fondu au noir avec le numéro de l'acte, la zone et le cri d'Arceus
  if (run.introAct !== run.act) {
    run.introAct = run.act;
    persist(run, false);
    return showActIntro(screen, run, () => showMap(run));
  }
  // Évolution en attente (Évoli, Crèmy) : la Nuit Noire change d'acte sans écran d'acte, et une partie rechargée peut en avoir une
  if (run.eeveeChoicePending) { clear(); return renderEeveeChoice(screen, run, () => { setEeveeForm(run.eeveeEvo); persist(run, false); showMap(run); }); }
  if (run.cremyChoicePending) { clear(); return renderCremeChoice(screen, run, () => { persist(run, false); showMap(run); }); }
  // Capsule Mémoire : choix encore en attente (ex. partie rechargée avant d'avoir choisi)
  if (run.capsulePending && !capsuleOpen) { promptCapsule(run); }
  playTheme(run.act === LAST_ACT ? 'sommet-tour-du-temps' : run.mode === 'nuit' ? 'terres-sauvages' : run.zone.id);
  if (run.act === LAST_ACT) return showSummit(run);
  persist(run, false);
  let voting = false;
  renderMap(screen, run, (row0, col0) => {
    // Multijoueur : chacun vote pour la case suivante
    if (run.coop && link && !link.dead) {
      if (voting) return;
      voting = true;
      coopVoteUi(run, row0, col0, link);
      void vote(link, run, row0, col0).then((p) => { if (activeRun === run) go(p.row, p.col); });
      return;
    }
    go(row0, col0);
  }, () => {
    // Première case : l'accueil de la Guilde de Grodoudou (acte 1), Célébi (acte 2)
    clear();
    if (run.act === 3) return renderEvent(screen, run, () => { run.lacsDone = true; showMap(run); }, 'lacs', (f) => duel(run, f));
    if (run.act === 2) return renderEvent(screen, run, () => { run.celebiDone = true; showMap(run); }, 'celebi', (f) => duel(run, f));
    playTheme('guilde-grodoudou');
    renderEvent(screen, run, () => { run.welcomeDone = true; showMap(run); }, 'accueil', (f) => duel(run, f));
  });
  if (run.coop && link && !link.dead) coopMapBanner(link);
  function go(row: number, col: number): void {
    const cells = run.cellsGot;
    run.moveTo(row, col);
    // Grotte Termi : une Cellule Zygarde ramassée en passant
    if (run.cellsGot > cells) toast(run.cellsGot === CELLS_FOR_CARD ? `${CELLS_FOR_CARD} Cellules Zygarde réunies ! ${cardDef(ZYGARDE_CARD).name} rejoint ton deck.` : `Cellule Zygarde : +${CELL_HP} PV max (${run.cellsGot} / ${CELLS_FOR_CARD})`);
    persist(run, true);
    enterNode(run, row, col);
  }
}

/** Boss Rush : la grande carte des Colonnes Lances (et, au tout début, le choix des 5 cartes). */
function showRush(run: Run): void {
  clear();
  if (!run.rushDraftDone) { persist(run, false); return renderRushDraft(screen, run, () => showRush(run)); }
  run.introAct = run.act;
  persist(run, false);
  // Avant le premier combat : « Début du Boss Rush » sur le décor des Colonnes Lances
  if (!run.rushIntroDone) {
    run.rushIntroDone = true;
    playTheme(run.zone.id);
    return renderRushIntro(screen, () => showRush(run));
  }
  playTheme(run.zone.id);
  renderRushMap(screen, run, () => rushEnter(run));
}

/** Tournoi des Champions : le tableau, ou le vestiaire après une victoire. */
function showTournoi(run: Run): void {
  clear();
  persist(run, false);
  playTheme('tournoi');
  if (!run.tournoiIntroDone) { run.tournoiIntroDone = true; return renderTournoiIntro(screen, () => showTournoi(run)); }
  if (run.tournoiVestiaire) return renderVestiaire(screen, run, () => showTournoi(run));
  renderTournoiBracket(screen, run, () => tournoiFight(run));
}

/** Tournoi des Champions : présentation du match, puis le combat contre le champion du tour. */
function tournoiFight(run: Run, skipIntro = false, co?: CoopFightInfo): void {
  if (!skipIntro && run.tournoiFoes[run.tournoiRound]) {
    run.inNode = true;
    persist(run, true);
    clear();
    playTheme(run.tournoiRound >= 6 ? 'tournoi-champion' : 'tournoi');
    return renderMatchIntro(screen, run, () => tournoiFight(run, true));
  }
  const round = run.tournoiRound;
  const foe = run.tournoiFoes[round];
  if (!foe) return endRun(run, true);
  if (coopSync(run, `tournoi${round}`, () => championEnemies(foe.character), (r) => tournoiFight(run, true, r ?? { enemies: [], partners: {}, key: '' }), co)) return;
  if (co && !co.key) co = undefined;
  run.inNode = true;
  persist(run, true);
  clear();
  const enemies = championEnemies(foe.character);
  run.lastEnemies = enemies;
  playTheme(round >= 6 ? 'tournoi-champion' : 'tournoi');
  // Multijoueur : le champion est construit comme chez l'hôte (son deck et son nom), pour que tout le monde affronte le même
  const host = co && !coopLink()?.host ? co.partners[0] : null;
  const hostRun = host ? Run.fromJSON(host) : run;
  const me = hostRun.form ?? { dex: CHARACTERS[hostRun.character].dex[0], name: CHARACTERS[hostRun.character].name };
  const setup = championSetup(run.seed, round, foe, hostRun.deck, { name: me.name, sprite: skinSprite(me.dex, hostRun.skin) });
  view = new CombatView(
    screen, run,
    { seed: `${run.seed}-tournoi-${round}`, enemies, label: TOURNOI_ROUNDS[round].name, elite: true, champion: setup, oneHp: co ? false : run.zenFights > 0, coop: coopOf(co) },
    (r) => {
      clear();
      run.hp = r.hp;
      run.inNode = false;
      if (r.consumed?.length) run.relics = run.relics.filter((id) => !r.consumed!.includes(id));
      if (!r.victory) return endRun(run, false);
      if (run.zenFights > 0 && --run.zenFights === 0) run.relics = run.relics.filter((id) => id !== 'encens-zen');
      const name = setup.name ?? setup.form?.name ?? CHARACTERS[foe.character].name;
      run.bossesDefeated++;
      run.bossIds.push(...enemies);
      if (foe.skin === 'shiny') run.tournoiShinyBeaten = true;
      run.tournoiRound++;
      run.tournoiAnim = true;
      if (run.tournoiRound >= TOURNOI_ROUNDS.length) {
        persist(run, false);
        return renderCeremony(screen, run, save.completions?.[`${run.character}:tournoi`] === undefined, () => endRun(run, true));
      }
      run.tournoiVestiaire = true;
      persist(run, false);
      // Butin : 2 cartes volées parmi toutes celles du champion, puis ₽, baie et 1 carte de ton Pokémon parmi 3
      const reward = () => renderReward(screen, run, {
        money: run.relics.includes('relique-or') ? 0 : run.rng.int(60, 120) * (run.relics.includes('piece-rune') ? 1.5 : 1) | 0,
        cards: run.cardChoices('combat'), label: 'Champion vaincu', title: `${name} est vaincu !`, berry: run.rollBerry(),
        // Qualif. 2 et quart de finale : un objet au choix parmi 3, dont un qui donne des PA ; les autres combats : un objet au hasard
        ...(round === 1 || round === 3 ? { relicChoices: run.bossRelicChoices() } : { relic: run.rollRelics(1)[0] }),
      }, () => showTournoi(run));
      // Quelorior n'apprend rien : il vole des toiles (copies des cartes du champion)
      const stolen = run.noCardGain ? setup.decks.flat().filter((k) => !k.defId.startsWith('copie:')).map((k) => ({ ...k, defId: `copie:carte:${k.defId}` })) : setup.decks.flat();
      renderSteal(screen, run, name, stolen, reward);
    },
  );
  (window as unknown as { __test: unknown }).__test = view;
}

/** Boss Rush : entre dans l'étape en cours (sauvegardée avant, pour la reprendre). */
function rushEnter(run: Run): void {
  const s = RUSH_STEPS[run.rushStep];
  if (!s) return endRun(run, true);
  run.rushNextSection();
  persist(run, true);
  if (run.cremyChoicePending) { clear(); return renderCremeChoice(screen, run, () => { persist(run, true); rushEnter(run); }); }
  if (run.eeveeChoicePending) { clear(); return renderEeveeChoice(screen, run, () => { setEeveeForm(run.eeveeEvo); persist(run, true); rushEnter(run); }); }
  const back = () => showMap(run);
  clear();
  switch (s.type) {
    case 'elite': case 'boss': case 'final':
      // Avant le premier gardien : deux Baies Oran pour souffler un peu
      if (s.type === 'boss' && s.act === 1 && !run.rushOranDone) {
        run.rushOranDone = true;
        run.giveBerry('oran'); run.giveBerry('oran');
        persist(run, true);
        return mysteryIntro(run, 'Un peu de répit…', 'Un Leveinard de passage te tend deux Baies Oran avant d’affronter le gardien !', () => rushFight(run, s.type as 'boss'));
      }
      return rushFight(run, s.type);
    case 'boutique': if (run.coop && coopLink() && !coopLink()!.dead) return coopShop(run, back); return renderShop(screen, run, back, (onWin) => kecleonFight(run, onWin));
    case 'centre': return renderCentre(screen, run, back);
    case 'evenement': run.eventsSeen++; return renderEvent(screen, run, back, undefined, (f) => duel(run, f));
  }
}

/** Boss Rush : combats de dominants (baie, 80 ₽, 3 cartes ; un par section donne un objet), de gardiens et contre Palkia. */
function rushFight(run: Run, kind: 'elite' | 'boss' | 'final', co?: CoopFightInfo): void {
  if (coopSync(run, `rush${run.rushStep}`, () => (kind === 'final' ? ['palkia-rush'] : run.encounter(kind)), (r) => rushFight(run, kind, r ?? { enemies: [], partners: {}, key: '' }), co)) return;
  if (co && !co.key) co = undefined;
  clear();
  const enemies = co ? co.enemies : kind === 'final' ? ['palkia-rush'] : run.encounter(kind);
  playTheme(kind === 'final' ? 'dialga' : kind === 'boss' ? `gardien-${Math.min(3, run.act)}` : run.zone.id);
  run.lastEnemies = enemies;
  const label = kind === 'final' ? 'Maître de l’espace' : kind === 'boss' ? 'Gardien' : 'Pokémon dominant';
  view = new CombatView(
    screen, run,
    { seed: `${run.seed}-rush-${run.rushStep}`, enemies, label, boss: kind !== 'elite', elite: kind === 'elite', oneHp: co ? false : run.zenFights > 0, coop: coopOf(co) },
    (r) => {
      clear();
      run.hp = r.hp;
      if (r.consumed?.length) run.relics = run.relics.filter((id) => !r.consumed!.includes(id));
      if (!r.victory) return endRun(run, false);
      if (run.zenFights > 0 && --run.zenFights === 0) run.relics = run.relics.filter((id) => id !== 'encens-zen');
      if (r.fled) return showMap(run);
      run.shiniesMet += r.shinies;
      if (kind === 'elite') {
        run.elitesDefeated++;
        return renderReward(screen, run, {
          money: run.relics.includes('relique-or') ? 0 : Math.floor(80 * (r.shinies > 0 ? 2 : 1) * (run.relics.includes('piece-rune') ? 1.5 : 1)), cards: run.cardChoices('elite'), shinyUp: r.shinies > 0, label,
          title: 'Pokémon dominant vaincu !', berry: run.rollBerry(), ...(run.rushRelicAt.includes(run.rushStep) ? { relic: run.rollRelics(1)[0] } : {}),
        }, () => showMap(run));
      }
      run.bossesDefeated++;
      run.bossNames.push(ENEMY_DEFS[enemies[0]]?.name ?? 'Gardien');
      run.bossIds.push(...enemies);
      if (kind === 'final') return endRun(run, true);
      // Très rarement (6 %), un gardien du Boss Rush propose la carte full art du Pokémon
      const bossCards = run.cardChoices('boss');
      const sig = run.duoFused ? 'duo-surtension' : (run.skin && SKIN_SIGNATURE_CARDS[run.skin]) || SIGNATURE_CARDS[run.character];
      if (sig && !run.noCardGain && !run.deck.some((c) => c.defId === sig) && run.rng.next() < 0.06) bossCards[run.rng.int(0, bossCards.length - 1)] = sig;
      // Quelorior : après un gardien, une « Œuvre originale » (une de ses propres cartes débloquées)
      const ownArt = run.noCardGain ? run.ownArtChoices(3) : [];
      renderReward(screen, run, {
        money: Math.floor(run.moneyReward('boss', r.shinies) * 1.5), cards: ownArt.length ? ownArt : bossCards, ownArt: ownArt.length > 0, shinyUp: r.shinies > 0, label,
        title: `${ENEMY_DEFS[enemies[0]]?.name ?? 'Le gardien'} est vaincu !`, relicChoices: run.bossRelicChoices(), berry: run.rollBerry(),
      }, () => showMap(run));
    },
  );
  (window as unknown as { __test: unknown }).__test = view;
}

/** Cinématique d'ouverture d'un acte : écran noir, « Acte 2 », le nom de la zone, et le cri d'Arceus. */
function showActIntro(root: HTMLElement, run: Run, done: () => void): void {
  const act = run.mode === 'nuit' ? 'La Nuit Noire' : run.act > LAST_ACT ? 'Acte secret' : run.act === LAST_ACT ? 'Acte 4 · Le sommet' : `Acte ${run.act}`;
  const zone = run.mode === 'nuit' ? 'Éthernatos s’éveille au cœur de Galar' : run.act === LAST_ACT ? 'Sommet de la Tour du Temps' : run.zone.name;
  root.innerHTML = `<div class="act-intro"><div class="act-num">${act}</div><div class="act-zone">${zone}</div><div class="act-region">${run.act >= LAST_ACT ? '' : `Une faille venue de ${run.zone.region}`}</div></div>`;
  setTimeout(() => playCry('audio/cri-arceus.ogg', 0.3), 450);
  let left = false;
  const go = () => { if (left) return; left = true; root.querySelector('.act-intro')?.classList.add('out'); setTimeout(done, 700); };
  root.querySelector('.act-intro')!.addEventListener('click', go);
  setTimeout(go, 3600);
}

/** Ouvre le nœud de la carte où se trouve le joueur. */
function enterNode(run: Run, row: number, col: number, coopWhat?: { what: string; ev?: string }): void {
  {
    if (row === BOSS_ROW) return fight(run, 'boss', true);
    // Multijoueur : l'hôte décide de ce que cache la case (Team Rocket, « ? », événement) ; l'invité suit
    const cLink = coopLink();
    const cNode = run.nodeAt(row, col)!;
    if (run.coop && cLink && !cLink.dead && !coopWhat && (!['combat', 'elite', 'boss'].includes(cNode.type) || rocketSpot(run) === `${row}-${col}`)) return coopEnterNode(cLink, run, row, col);
    if (coopWhat && coopWhat.what !== '__local') return coopNodeGo(run, row, col, coopWhat);
    const node = run.nodeAt(row, col)!;
    const back = () => showMap(run);
    clear();
    // Team Rocket : la montgolfière plane au-dessus de cette case (une fois par run)
    if (rocketSpot(run) === `${row}-${col}` && !coopWhat) {
      run.rocketDone = true;
      playTheme('repaire-rocket');
      return renderEvent(screen, run, back, 'team-rocket', (f) => duel(run, f));
    }
    switch (node.type) {
      case 'combat':
      case 'elite':
        return fight(run, node.type, true);
      case 'centre':
        return renderCentre(screen, run, back);
      case 'boutique':
        if (run.coop && coopLink() && !coopLink()!.dead) return coopShop(run, back);
        return renderShop(screen, run, back, (onWin) => kecleonFight(run, onWin));
      case 'evenement': {
        const q = run.rollMystery();
        if (q === 'combat') return mysteryIntro(run, 'Une embuscade !', 'Des Pokémon sauvages surgissent des fourrés !', () => fight(run, 'combat'));
        if (q === 'tresor') return mysteryIntro(run, 'Une trouvaille !', 'Quelque chose brille derrière un rocher…', () => renderTreasure(screen, run, back));
        if (q === 'marche-noir') return mysteryIntro(run, 'Une échoppe dans l’ombre…', 'Un Kecleon violet te fait signe depuis une ruelle.', () => renderBlackMarket(screen, run, back));
        run.eventsSeen++;
        return renderEvent(screen, run, back, undefined, (f) => duel(run, f));
      }
      case 'tresor':
        return renderTreasure(screen, run, back);
      case 'coffre':
        if (run.coop && coopLink() && !coopLink()!.dead) {
          // Multijoueur : voleur ou trésor, c'est pareil pour tout le monde (même tirage partout) ; le voleur se combat ensemble
          const r = new Rng(`${run.seed}-coffre-${run.act}-${run.floor}-${run.pos ? `${run.pos.row}.${run.pos.col}` : 's'}`);
          const thief = r.next() < 0.25 ? (r.next() < 0.1 ? 'gromago' : 'mordudor') : null;
          return renderChest(screen, run, back, (who, onWin) => thiefFight(run, who, onWin, true), { thief });
        }
        return renderChest(screen, run, back, (who, onWin) => thiefFight(run, who, onWin));
      case 'pension':
        return renderPension(screen, run, back);
      case 'ct':
        return renderTmShop(screen, run, back);
      case 'boss':
        return fight(run, 'boss', true);
      case 'legende':
        return legendFight(run, node.legend ?? 'zacian');
    }
  }
}

/** Multijoueur : attend que tout le monde arrive au même combat (l'hôte choisit les ennemis), puis le lance à plusieurs. */
type CoopFightInfo = { enemies: string[]; partners: Record<number, Record<string, unknown>>; key: string };
function coopSync(run: Run, type: string, enemies: () => string[], go: (co?: CoopFightInfo) => void, co?: CoopFightInfo): boolean {
  const link = coopLink();
  if (co || !run.coop || !link || link.dead) return false;
  clear();
  waitScreen(screen, `En attente de ${partnerName(link)}…`, () => coopQuit());
  void fightSync(link, run, type, enemies).then((r) => {
    if (activeRun !== run) return;
    if (!r) { toast(`${partnerName(link)} est parti : tu continues seul.`); return go(); }
    go(r);
  });
  return true;
}
const coopOf = (co?: CoopFightInfo) => { const link = coopLink(); return co && link ? new CoopCombat(link, co.partners, co.key) : undefined; };

/** La Nuit Noire : Zacian ou Zamazenta à l'embranchement ; vaincu, il rejoint ton camp. */
function legendFight(run: Run, kind: 'zacian' | 'zamazenta', co?: CoopFightInfo): void {
  if (coopSync(run, 'legende', () => [`${kind}-nuit`], (r) => legendFight(run, kind, r ?? { enemies: [`${kind}-nuit`], partners: {}, key: '' }), co)) return;
  if (co && !co.key) co = undefined;
  clear();
  const id = co?.enemies[0] ?? `${kind}-nuit`;
  playTheme('gardien-2');
  run.lastEnemies = [id];
  view = new CombatView(screen, run, { seed: `${run.seed}-${run.floor}-legende`, enemies: [id], label: 'Légendaire', boss: true, coop: coopOf(co) }, (r) => {
    clear();
    run.hp = r.hp;
    if (r.consumed?.length) run.relics = run.relics.filter((x) => !r.consumed!.includes(x));
    if (!r.victory) return endRun(run, false);
    run.shiniesMet += r.shinies;
    run.bossesDefeated++;
    run.bossNames.push(ENEMY_DEFS[id].name);
    run.bossIds.push(id);
    run.nuitMidpoint(id.startsWith('zamazenta') ? 'zamazenta' : 'zacian');
    renderReward(screen, run, {
      money: run.moneyReward('boss', r.shinies), cards: run.cardChoices('boss'), shinyUp: r.shinies > 0, label: 'Légendaire',
      title: `${ENEMY_DEFS[id].name} est vaincu… et rejoint ton camp !`, relicPools: run.nuitRelicPools(), berry: run.rollBerry(),
    }, () => showMap(run));
  });
}

/** Petit écran d'annonce quand un « ? » cache autre chose qu'un événement. */
function mysteryIntro(run: Run, title: string, text: string, go: () => void): void {
  clear();
  mysteryScreen(screen, run, title, text, go);
}

function fight(run: Run, type: 'combat' | 'elite' | 'boss', coopFight = false, co?: { enemies: string[]; partners: Record<number, Record<string, unknown>>; key: string }): void {
  clear();
  // Multijoueur : on attend le partenaire, puis le combat se joue à deux
  const link = coopLink();
  if (run.coop && coopFight && !co && link && !link.dead) {
    waitScreen(screen, `En attente de ${partnerName(link)}…`, () => coopQuit());
    void fightSync(link, run, type, () => run.encounter(type)).then((r) => {
      if (activeRun !== run) return;
      if (!r) { toast(`${partnerName(link)} est parti : tu continues seul.`); return fight(run, type); }
      fight(run, type, true, r);
    });
    return;
  }
  const labels = { combat: lang() === 'en' ? 'Battle' : 'Combat', elite: run.zone.eliteLabel ?? 'Pokémon dominant', boss: 'Gardien' };
  // Run du jour : un Pokémon jouable peut remplacer Dialga Primal, comme un champion du tournoi (en plus costaud)
  const champ = type === 'boss' && run.act === LAST_ACT && run.finalChampion ? finalChampionSetup(run) : undefined;
  const enemies = co ? co.enemies : champ ? championEnemies(run.finalChampion!) : run.encounter(type);
  if (champ) playTheme('tournoi-champion');
  else if (type === 'boss') playTheme(enemies.some((id) => id.startsWith('dialga')) ? 'dialga' : enemies.includes('giratina-originel') ? 'giratina' : run.act > LAST_ACT ? 'arceus' : run.mode === 'nuit' ? 'gardien-3' : `gardien-${Math.min(3, run.act)}`);
  else {
    const zt = run.act === LAST_ACT ? 'sommet-tour-du-temps' : run.mode === 'nuit' ? 'terres-sauvages' : run.zone.id;
    playTheme(hasTrack(`${zt}-combat`) ? `${zt}-combat` : zt); // musique de combat propre à la zone si elle existe
  }
  run.lastEnemies = enemies;
  view = new CombatView(
    screen,
    run,
    { seed: `${run.seed}-${run.floor}`, enemies, label: champ ? 'Champion du sommet' : labels[type], boss: type === 'boss', elite: type === 'elite', oneHp: co ? false : run.zenFights > 0, champion: champ, coop: co && link ? new CoopCombat(link, co.partners, co.key) : undefined },
    (r) => {
      clear();
      run.hp = r.hp;
      if (r.consumed?.length) run.relics = run.relics.filter((id) => !r.consumed!.includes(id));
      if (!r.victory) return endRun(run, false);
      if (run.zenFights > 0 && --run.zenFights === 0) run.relics = run.relics.filter((id) => id !== 'encens-zen'); // l'Encens Zen s'est consumé
      if (r.fled) return showMap(run); // Hurlement : les ennemis ont fui, pas de récompense
      run.shiniesMet += r.shinies;
      if (type === 'elite') run.elitesDefeated++;
      if (type === 'combat') run.combatsWon++;
      if (type === 'boss') {
        // Ascension 20 : à la fin de l'acte 3, un deuxième gardien t'attend juste après le premier (sans récompense entre les deux)
        if (run.ascension >= 20 && run.act === 3 && run.mode === 'ascension' && !run.ascBoss2Done && !run.coop) {
          if (!run.ascBoss2) {
            run.bossesDefeated++;
            run.bossNames.push(ENEMY_DEFS[enemies[0]]?.name ?? 'Gardien');
            run.bossIds.push(...enemies);
            run.ascBoss2 = run.pickAscBoss2();
            persist(run, true);
            return mysteryIntro(run, 'Ascension 20', `Un deuxième gardien surgit : ${ENEMY_DEFS[run.ascBoss2]?.name ?? 'un gardien'} !`, () => fight(run, 'boss'));
          }
          run.ascBoss2 = null; run.ascBoss2Done = true;
        }
        run.bossesDefeated++;
        run.bossNames.push(ENEMY_DEFS[enemies[0]]?.name ?? 'Gardien');
        run.bossIds.push(...enemies);
        if (run.mode === 'nuit') return endRun(run, true); // Éthernatos est vaincu : la Nuit Noire se dissipe
        if (run.act > LAST_ACT) return endRun(run, true); // Arceus est vaincu : la vraie fin
        const cLink = coopLink();
        if (run.act === LAST_ACT && run.coop && cLink && !cLink.dead && run.cogsUnlocked) {
          // Multijoueur : si l'un des deux porte les Rouages, l'escalier s'ouvre pour les deux
          waitScreen(screen, `En attente de ${partnerName(cLink)}…`, () => coopQuit());
          void cogsCheck(cLink, run).then((ok) => { if (activeRun !== run) return; clear(); if (!ok) return endRun(run, true); secretStairs(); });
          return;
        }
        if (run.act === LAST_ACT && !run.hasCogs) return endRun(run, true); // Dialga Primal est apaisé
        if (run.act === LAST_ACT) return secretStairs();
        function secretStairs(): void {
          // Les deux Rouages résonnent : un escalier de lumière s'ouvre vers la Salle Originelle
          return renderReward(screen, run, {
            money: run.moneyReward('boss', r.shinies), cards: run.cardChoices('boss'), shinyUp: r.shinies > 0, label: labels.boss,
            title: run.relics.includes('chaines-rouges') ? 'Les Chaînes Rouges se tendent… le monde se renverse !' : 'Les Rouages résonnent… un escalier de lumière apparaît !', berry: run.rollBerry(),
          }, () => { run.nextAct(); clear(); renderActIntro(screen, run, () => showMap(run)); });
        }
        const last = false;
        return renderReward(
          screen, run,
          {
            money: run.moneyReward('boss', r.shinies), cards: run.cardChoices('boss'), shinyUp: r.shinies > 0, label: labels.boss,
            title: `Gardien de ${run.zone.name} vaincu !`, relicChoices: run.bossRelicChoices(), berry: run.rollBerry(),
          },
          () => {
            if (last) return endRun(run, true);
            // Carte de Région : on choisit la prochaine zone parmi 3
            const choices = run.zoneChoices();
            const go = (zoneId?: string) => { run.nextAct(zoneId); clear(); renderActIntro(screen, run, () => showMap(run)); };
            if (choices.length) { clear(); return renderZoneChoice(screen, run, choices, go); }
            go();
          },
        );
      }
      renderReward(
        screen, run,
        {
          money: run.moneyReward(type, r.shinies), cards: run.cardChoices(type), shinyUp: r.shinies > 0, label: labels[type],
          title: type === 'elite' ? (run.zone.eliteLabel ? 'Tanière Dynamax vaincue !' : 'Pokémon dominant vaincu !') : 'Victoire !',
          // Premier Pokémon dominant vaincu : le Rouage de l'Espace (si Dialga a été apaisé avec 3 Pokémon)
          // Rouage de l'Espace : au choix avec un objet au hasard (s'il n'est pas pris, il revient au prochain Pokémon dominant)
          ...(type === 'elite' ? (run.cogsUnlocked && !run.relics.includes('rouage-espace') ? { relicChoices: ['rouage-espace', run.rollRelics(1)[0]] } : { relic: run.rollRelics(1)[0] }) : {}),
          berry: run.rng.next() < (type === 'elite' ? 0.6 : 0.35) ? run.rollBerry() : undefined,
        },
        () => showMap(run),
      );
    },
  );
}

/** Coffre mystère piégé : Mordudor (vole une carte rare et s'enfuit) ou Gromago (vole des Pokédollars). */
function thiefFight(run: Run, who: string, onWin: () => void, coopFight = false, co?: { enemies: string[]; partners: Record<number, Record<string, unknown>>; key: string }): void {
  clear();
  // Multijoueur : tout le monde affronte le voleur ensemble (chacun arrive quand il a ouvert son coffre)
  const link = coopLink();
  if (run.coop && coopFight && !co && link && !link.dead) {
    waitScreen(screen, `En attente de ${partnerName(link)}…`, () => coopQuit());
    void fightSync(link, run, 'coffre', () => [who]).then((r) => { if (activeRun === run) thiefFight(run, who, onWin, !!r, r ?? undefined); });
    return;
  }
  const power = [1, 1, 1.5, 2.1, 2.4][run.act] ?? 2.4;
  run.lastEnemies = [who];
  view = new CombatView(
    screen, run,
    { seed: `${run.seed}-${run.floor}-coffre`, enemies: co ? co.enemies : [who], label: 'Pokémon dominant', elite: true, enemyPower: power, coop: co && link ? new CoopCombat(link, co.partners, co.key) : undefined },
    (r) => {
      clear();
      run.hp = r.hp;
      if (r.consumed?.length) run.relics = run.relics.filter((id) => !r.consumed!.includes(id));
      if (!r.victory) return endRun(run, false);
      if (r.stolenUid !== undefined) run.removeCard(r.stolenUid); // Mordudor s'est enfui avec ta carte
      if (r.fled) return showMap(run);
      run.elitesDefeated++;
      run.shiniesMet += r.shinies;
      onWin();
    },
  );
}

/** Attaquer Kecleon pour piller son marché : combat difficile ; ensuite, plus aucun marché ne t'accueille. */
function kecleonFight(run: Run, onWin: () => void, coopFight = false, co?: { enemies: string[]; partners: Record<number, Record<string, unknown>>; key: string }): void {
  clear();
  // Multijoueur : vous attaquez Kecleon ensemble (le vote est passé)
  const link = coopLink();
  if (run.coop && coopFight && !co && link && !link.dead) {
    waitScreen(screen, `En attente de ${partnerName(link)}…`, () => coopQuit());
    void fightSync(link, run, 'kecleon', () => ['kecleon']).then((r) => { if (activeRun === run) kecleonFight(run, onWin, !!r, r ?? undefined); });
    return;
  }
  run.kecleonHostile = true;
  const power = [1, 1, 1.6, 2.2, 2.5][run.act] ?? 2.5;
  view = new CombatView(
    screen, run,
    { seed: `${run.seed}-${run.floor}-kecleon`, enemies: co ? co.enemies : ['kecleon'], label: 'Kecleon furieux', enemyPower: power, coop: co && link ? new CoopCombat(link, co.partners, co.key) : undefined },
    (r) => {
      clear();
      run.hp = r.hp;
      if (r.consumed?.length) run.relics = run.relics.filter((id) => !r.consumed!.includes(id));
      if (!r.victory) return endRun(run, false);
      if (r.fled) return showMap(run);
      onWin();
    },
  );
}

/** Duel lancé par un arcane (« Défier ») : le Pokémon de la carte, plus fort à chaque acte. */
function duel(run: Run, f: EventFight, coopFight = false, co?: { enemies: string[]; partners: Record<number, Record<string, unknown>>; key: string }): void {
  clear();
  // Multijoueur : le combat d'un événement se joue à deux si vous combattez tous les deux
  const link = coopLink();
  if (run.coop && coopFight && !co && link && !link.dead) {
    waitScreen(screen, `En attente de ${partnerName(link)}…`, () => coopQuit());
    void fightSync(link, run, 'duel', () => f.enemies ?? [f.fight]).then((r) => { if (activeRun === run) duel(run, f, !!r, r ?? undefined); });
    return;
  }
  const scale = (a: number) => [1, 1, 1.7, 2.3, 2.6][a] ?? 2.6;
  // Écho d'un gardien : puissance relative à son acte d'origine (un gardien de l'acte 1 croisé à l'acte 2 = ×1,7)
  const power = (f.echo ? scale(run.act) / scale(f.echo.bossAct) : scale(run.act)) * (f.power ?? 1);
  const foes = co ? co.enemies : f.enemies ?? [f.fight];
  run.lastEnemies = foes;
  view = new CombatView(
    screen, run,
    { seed: `${run.seed}-${run.floor}-duel`, enemies: foes, label: f.echo ? 'Fantôme du gardien' : 'Duel', enemyPower: power, echo: !!f.echo, coop: co && link ? new CoopCombat(link, co.partners, co.key) : undefined },
    (r) => {
      clear();
      run.hp = r.hp;
      if (r.consumed?.length) run.relics = run.relics.filter((id) => !r.consumed!.includes(id));
      if (!r.victory) return endRun(run, false);
      if (r.fled) return showMap(run);
      run.duelsWon++;
      run.shiniesMet += r.shinies;
      // Récompense précise (carte signature du gardien) : ajoutée directement au deck
      if (f.reward) {
        run.addCard(f.reward.card, !!f.reward.upgraded, !!f.reward.title);
        return renderReward(screen, run, { money: run.moneyReward('elite', r.shinies), cards: [], label: f.echo ? 'Fantôme du gardien' : 'Duel', title: f.reward.title ?? `L’écho s’apaise et te lègue ${cardDef(f.reward.card, !!f.reward.upgraded).name} !` }, () => showMap(run));
      }
      renderReward(
        screen, run,
        { money: run.moneyReward('elite', r.shinies), cards: run.cardChoices('boss'), shinyUp: r.shinies > 0, label: 'Duel', title: 'Duel remporté !', relic: f.relic ? run.rollRelics(1)[0] : undefined },
        () => showMap(run),
      );
    },
  );
}

/** Le sommet : une étape après l'autre jusqu'à Dialga Primal. */
function showSummit(run: Run): void {
  clear();
  persist(run, false);
  renderSummit(screen, run, () => summitStep(run));
}

/** Étape suivante du sommet (sauvegardée avant d'y entrer, pour la reprendre). */
/** Champion qui remplace Dialga Primal (Run du jour) : niveau du Champion en titre, avec plus de PV. */
function finalChampionSetup(run: Run) {
  const me = run.form ?? { dex: CHARACTERS[run.character].dex[0], name: CHARACTERS[run.character].name };
  const setup = championSetup(`${run.seed}-sommet`, TOURNOI_ROUNDS.length - 1, { character: run.finalChampion! }, run.deck, { name: me.name, sprite: skinSprite(me.dex, run.skin) });
  return { ...setup, hp: Math.round(setup.hp * 1.8) };
}

function summitStep(run: Run): void {
  const step = SUMMIT_STEPS[run.summitStep];
  persist(run, true);
  run.summitStep++;
  const back = () => showMap(run);
  clear();
  if (step === 'centre') return renderCentre(screen, run, back);
  if (step === 'boutique') return renderShop(screen, run, back);
  return fight(run, step, true);
}

/** Fin de run : EXP pour le Pokémon, niveaux et cartes débloquées. */
function endRun(run: Run, victory: boolean): void {
  if (!run.coop) clearRun();
  if (run.coop) coopEnd(run, victory);
  activeRun = null;
  const charsBefore = new Set<string>(save.characters ?? []);
  // Dialga Primal apaisé : la run compte comme terminée (succès, complétion, déblocages) même si on tombe dans l'acte secret
  const cleared = run.mode === 'rush' || run.mode === 'tournoi' || run.mode === 'nuit' || run.mode === 'perso' || run.mode === 'jour' ? false : victory || run.bossIds.includes('dialga-primal');
  let { lines, total: exp } = expBreakdown(run, victory);
  // Ascension : +5 % d'EXP par niveau
  if (run.ascension > 0 && exp > 0 && run.mode === 'ascension') { const b = Math.floor(exp * 0.05 * run.ascension); if (b) { lines.push({ label: `Ascension ${run.ascension} (+${5 * run.ascension} %)`, amount: b }); exp += b; } }
  // Tournoi des Champions : 40 EXP par champion, 250 pour la victoire
  if (run.mode === 'tournoi') {
    const beaten = run.tournoiRound;
    lines = [{ label: 'Champions vaincus', count: beaten, each: 40, amount: beaten * 40 }];
    if (victory) lines.push({ label: 'Tournoi des Champions gagné !', amount: 250 });
    exp = lines.reduce((s, l) => s + l.amount, 0);
    if (run.relics.includes('oeuf-chance') && exp > 0) { const b = Math.floor(exp * 0.5); lines.push({ label: 'Œuf Chance (+50 %)', amount: b }); exp += b; }
  }
  // Boss Rush : moins d'EXP que l'Ascension
  if (run.mode === 'rush') {
    lines = lines.map((l) => (l.label === 'Tour du Temps conquise !' ? { ...l, label: 'Boss Rush terminé : Palkia vaincu !' } : l));
    const cut = Math.round(exp * 0.4);
    if (cut > 0) { lines.push({ label: 'Boss Rush (−40 % d’EXP)', amount: -cut }); exp -= cut; }
  }
  if (run.mode === 'nuit') lines = lines.map((l) => (l.label === 'Tour du Temps conquise !' ? { ...l, label: 'La Nuit Noire est dissipée !' } : l));
  // Partie personnalisée : ni EXP ni niveaux
  if (run.mode === 'perso') { lines = [{ label: 'Partie personnalisée : pas d’EXP', amount: 0 }]; exp = 0; }
  // Évoli : se débloque avec 8 types de cartes différents dans le même deck (vérifié à la fin de la run)
  if (run.mode !== 'perso' && !(save.characters ?? []).includes('evoli') && new Set(run.deck.map((k) => cardDef(k.defId, k.upgraded).pokeType)).size >= 8) {
    save.characters = [...(save.characters ?? []), 'evoli'];
    showAchievement({ name: 'Nouveau Pokémon : Évoli', icon: '🌈', text: '8 types de cartes dans un même deck : Évoli, qui s’adapte à tout, rejoint l’équipe !', hard: true }, 300);
  }
  // Boss Rush : score et chrono (records par Pokémon dans l'onglet Boss Rush de l'Historique)
  const rs = run.mode === 'rush' ? rushScore(run, victory) : null;
  const prevBest = save.rushBest?.[run.character];
  const record: Parameters<typeof addHistory>[1] = {
    date: Date.now(), character: run.character, form: run.form?.name ?? CHARACTERS[run.character].name, skin: run.skin, victory, cleared,
    floor: run.floor, act: run.act, zone: run.zone.name,
    killedBy: run.lastEnemies.map((id) => ({ name: ENEMY_DEFS[id]?.name ?? id, dex: ENEMY_DEFS[id]?.dex ?? 0 })),
    deck: run.deck.map((c) => ({ id: c.defId, up: c.upgraded })), relics: [...run.relics], berries: [...run.berries],
    exp, seed: run.seed, maxHp: run.maxHp, mode: run.mode, ...(run.coop ? { coopWith: run.coopWith } : {}),
    ...(rs ? { rushScore: rs.total, rushTime: Math.round(run.rushTime), rushStep: run.rushStep } : {}),
  };
  addHistory(save, record);
  recordPlayStats(save, record, run.played ?? {}, run.bossIds, run.combatsWon + run.elitesDefeated + run.bossesDefeated);
  // Boss Rush remporté : compteur (succès) et case de complétion du Pokémon, quel que soit le skin
  // Tournoi gagné : case de complétion, 4 cartes et le Ruban de Champion débloqués pour tous les modes
  if (run.mode === 'tournoi' && victory) {
    save.tournoiWins = (save.tournoiWins ?? 0) + 1;
    save.tournoiChampion = { character: run.character, skin: run.skin, deck: run.deck.map((k) => ({ defId: k.defId, upgraded: k.upgraded })) };
    (save.completions ??= {})[`${run.character}:tournoi`] ??= Date.now();
    writeSave(save);
  }
  // Nuit Noire remportée : 4 cartes du Pokémon débloquées, et le Champignon Dynamax pour tous
  if (run.mode === 'nuit' && victory) {
    if (!save.nuitWins) showAchievement({ name: 'Nouvel objet : Champignon Dynamax', icon: '🍄', text: 'Il peut maintenant apparaître dans tous les modes : contre un gardien, tu peux te Dynamaxer pendant 3 tours.', hard: true }, 300);
    save.nuitWins = (save.nuitWins ?? 0) + 1;
    (save.completions ??= {})[`${run.character}:nuit`] ??= Date.now();
    writeSave(save);
  }
  // Partie personnalisée terminée : son succès ; Run du jour : le résultat du jour
  if (run.mode === 'perso' && victory) { save.persoWins = (save.persoWins ?? 0) + 1; writeSave(save); }
  if (run.mode === 'jour' && run.dailyDate) {
    const d = ((save.daily ??= {})[run.dailyDate] ??= { victory: false, floor: 0, tries: 0 });
    d.tries++; d.victory ||= victory; d.floor = Math.max(d.floor, run.floor);
    writeSave(save);
  }
  if (run.coop && cleared) { save.coopWins = (save.coopWins ?? 0) + 1; writeSave(save); }
  // Ascension : apaiser Dialga Primal au plus haut niveau atteint débloque le suivant
  if (cleared && run.mode === 'ascension' && !run.coop) {
    const top = (save.ascension ??= {})[run.character] ?? 0;
    if (run.ascension >= top && top < MAX_ASC) { save.ascension[run.character] = run.ascension + 1; writeSave(save); setTimeout(() => toast(`Ascension ${run.ascension + 1} débloquée pour ${CHARACTERS[run.character].name} !`), 1500); }
  }
  if (run.mode === 'rush' && victory) {
    save.rushWins = (save.rushWins ?? 0) + 1;
    (save.completions ??= {})[`${run.character}:boss-rush`] ??= Date.now();
    writeSave(save);
  }
  const result = grantExp(save, run.character, exp);
  const newSkins = run.mode === 'perso' ? [] : recordRunStats(save, run.character, {
    shinies: run.shiniesMet, elites: run.elitesDefeated, bosses: run.bossesDefeated, combats: run.combatsWon, wins: cleared ? 1 : 0,
    ...Object.fromEntries(Object.entries(run.typeKills ?? {}).map(([t, n]) => [`ko-${t}`, n])),
    maxMoney: Math.max(run.maxMoney ?? 0, run.money),
    // Crèmy : parties où il est devenu Charmilly Crème Matcha (débloque le skin Wagashi)
    ...(run.character === 'cremy' && run.cremyCreme === 'matcha' ? { 'ko-matcha': 1 } : {}),
  }, run.bossIds);
  // Mew Onirique : les Pokémon endormis comptent quel que soit le personnage joué
  if (run.mode !== 'perso' && run.character !== 'mew' && (run.typeKills.sommeil || run.typeKills.glitch)) {
    const mewSkins = recordRunStats(save, 'mew', { 'ko-sommeil': run.typeKills.sommeil ?? 0, 'ko-glitch': run.typeKills.glitch ?? 0 });
    if (mewSkins.length) toast(`Nouveau skin débloqué pour Mew : ${mewSkins.map((k) => k.name).join(', ')} !`);
  }
  const fresh = run.mode === 'perso' ? [] : unlockCharacters(save, run.bossesDefeated, cleared, run.bossIds.includes('arceus'));
  // Porygon : une partie personnalisée gagnée avec lui le débloque dans tous les modes
  if (run.mode === 'perso' && victory && run.character === 'porygon' && !(save.characters ?? []).includes('porygon')) { save.characters = [...(save.characters ?? []), 'porygon']; writeSave(save); fresh.push('porygon'); }
  // Album photo : la victoire, et les Pokémon débloqués à la fin de la run
  if (victory) {
    const who = CHARACTERS[run.character].name, sk = run.skin ? skinDef(run.character, run.skin)?.name : undefined;
    const title = run.mode === 'tournoi' ? 'Champion du Tournoi !' : run.mode === 'rush' ? 'Boss Rush terminé !' : run.mode === 'nuit' ? 'La Nuit Noire est dissipée !' : run.bossIds.includes('arceus') ? 'Arceus vaincu !' : 'La Tour du Temps conquise !';
    addAlbum(save, { kind: 'victoire', title, text: `Avec ${who}${sk ? ` (${sk})` : ''}${run.mode === 'jour' ? ' · Run du jour' : run.mode === 'perso' ? ' · Partie personnalisée' : run.coop ? ` · 🤝 avec ${run.coopWith}` : ''}`, img: heroSprite(run), char: run.character, ...(run.coop ? { scene: 'coop' } : {}) });
  }
  albumAfter(run, charsBefore);
  writeSave(save);
  announce(checkAchievements({ save, run, runEnd: { victory: cleared } }));
  if (fresh.length) toast(`Nouveau Pokémon jouable : ${fresh.map((c) => CHARACTERS[c].name).join(', ')} !`);
  renderRunEnd(screen, run, victory, { exp, lines, ...result, total: save.exp[run.character] ?? 0 }, title, () => (run.mode === 'jour' ? startRun(run.character, 'jour', dailySetup(run.dailyDate ?? undefined)) : run.mode === 'perso' ? customConfig(run.character, lastCustom ?? undefined) : run.coop ? (clear(), renderCoopLobby(screen, save, { onStart: startCoopRun, onBack: title, cogs: coopCogs() })) : startRun(run.character, run.mode)),
    rs ? { score: rs.total, time: run.rushTime, newScore: rs.total > 0 && rs.total > (prevBest?.score ?? 0), newTime: victory && (!prevBest?.time || run.rushTime < prevBest.time) } : undefined);
  // Skin débloqué : un grand cadre avec le visuel du skin, par-dessus l'écran de fin
  for (const k of newSkins) addAlbum(save, { kind: 'skin', title: 'Nouveau skin !', text: `${CHARACTERS[run.character].name} · ${k.name}`, img: skinSprite(k.dex?.[0] ?? CHARACTERS[run.character].dex[0], k.id), char: run.character });
  if (newSkins.length) writeSave(save);
  showSkinUnlocks(run.character, newSkins);
}

function showSkinUnlocks(character: CharacterId, skins: { id: string; name: string; dex?: number[]; goalText: string }[]): void {
  const k = skins[0];
  if (!k) return;
  const dex = k.dex?.[0] ?? CHARACTERS[character].dex[0];
  const box = document.createElement('div');
  box.className = 'skin-unlock';
  box.innerHTML = `<div class="skin-unlock-card">
      <div class="su-ribbon">Skin débloqué !</div>
      <div class="su-sprite"><img src="${asset(skinSprite(dex, k.id))}" alt=""></div>
      <div class="su-name">${CHARACTERS[character].name} · ${k.name}</div>
      <p>${k.goalText.split(/(?<=\.)\s+(?=[A-ZÀÂÉÈÊÎÔÙÇŒ])/).slice(1).join(' ') || 'Choisis-le sur l’écran de sélection.'}</p>
      <button class="btn primary su-ok">${skins.length > 1 ? 'Suivant' : 'Génial !'}</button>
    </div>`;
  screen.appendChild(box);
  setTimeout(() => sfx('shiny'), 300);
  box.querySelector('.su-ok')!.addEventListener('click', () => { box.remove(); showSkinUnlocks(character, skins.slice(1)); });
}

// Les paramètres de test (?tous, ?seed, ?acte, ?evenement, ?boutique) mènent directement au choix du Pokémon
const dev = new URLSearchParams(location.search);
// Changement de langue : on revient toujours sur l'écran titre
let langSwitch = false;
try { langSwitch = sessionStorage.getItem('slaypokespyre-lang-switch') === '1'; sessionStorage.removeItem('slaypokespyre-lang-switch'); } catch { /* stockage indisponible */ }
if (langSwitch) title();
else if (dev.has('jour')) { const d = dailySetup(dev.get('jour') || undefined); startRun(d.character, 'jour', d); } // test : ?jour ou ?jour=2026-12-31
else if (dev.has('perso')) customHub();
else if (['tous', 'seed', 'acte', 'evenement', 'boutique', 'combat', 'bossrush', 'tournoi', 'nuit'].some((k) => dev.has(k))) menu();
else title();

// ——— Multijoueur (coop) ———

let coopMapOff: (() => void) | null = null;

/** Nouvelle run à deux : comme une Ascension, avec la graine de l'hôte. */
function startCoopRun(link: CoopLink, character: CharacterId, seed: string, skin?: string, mode: CoopMode = 'ascension'): void {
  setCoopLink(link);
  (window as unknown as { __coopLink?: CoopLink }).__coopLink = link; // tests automatisés
  if (new URLSearchParams(location.search).has('coop-test')) (window as unknown as { __coopEvent?: (id: string) => void }).__coopEvent = (id) => { const r = activeRun; if (r?.pos) coopNodeGo(r, r.pos.row, r.pos.col, { what: 'evenement', ev: id }); }; (window as unknown as { __coopGo?: (w: string) => void }).__coopGo = (w) => { const r = activeRun; if (r?.pos) { const nd = r.nodeAt(r.pos.row, r.pos.col); if (nd) nd.type = w as typeof nd.type; coopNodeGo(r, r.pos.row, r.pos.col, { what: w }); } }; (window as unknown as { __run?: () => Run | null }).__run = () => activeRun;
  const run = new Run(seed, character, characterUnlocks(save, character), characterRelics(save, character));
  if (skin) run.applySkin(skin, skinDef(character, skin));
  run.coop = true;
  run.coopWith = partnerName(link);
  run.coopN = link.n;
  // Mode choisi par l'hôte : même graine, donc même Boss Rush, même tournoi, même Nuit Noire pour tout le monde
  { // un tirage propre au mode, identique pour tout le monde (les adversaires du tournoi sont tirés comme pour l'hôte)
    const mr = new Rng(`${seed}:coop-${mode}`);
    if (mode === 'rush') run.setupRush(mr);
    if (mode === 'tournoi') run.setupTournoi(undefined, mr, link.players[0]?.character ?? character);
    if (mode === 'nuit') run.setupNuit(mr);
  }
  // Objets de coopération débloqués par les succès multi
  run.coopRelics = Object.entries(COOP_RELIC_UNLOCKS).filter(([, ach]) => !!save.achievements?.[ach]).map(([id]) => id);
  run.cogsUnlocked = coopCogs() && link.players.every((p, i) => i === link.me || !!p?.cogs); // acte secret : tout le monde doit avoir débloqué les Rouages
  activeRun = run;
  syncSkinLabels(run);
  run.sharedRelics = sharedRelics();
  if (skinDef(character, run.skin)?.typeCardsUnlocked) run.extraUnlocked = (['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy'] as CharacterId[]).flatMap((c) => characterUnlocks(save, c));
  run.universalCards = playableCharacters(save).flatMap((c) => characterUnlocks(save, c));
  run.unlockedSkins = (Object.keys(SKINS) as CharacterId[]).flatMap((c) => SKINS[c].filter((k) => skinUnlocked(save, c, k)).map((k) => `${c}:${k.id}`));
  link.onDead((why) => { if (activeRun === run && why) toast(`${why} Tu continues seul.`); });
  link.onLeft((who) => { if (activeRun === run && !link.dead) toast(`${link.players[who]?.name ?? 'Un joueur'} a quitté la partie : vous continuez sans lui.`); });
  // Coupure de connexion : un bandeau pendant la reconnexion (la partie continue, rien n'est perdu)
  link.onState((st) => {
    document.querySelector('.coop-lag')?.remove();
    if (st === 'lost') {
      const ban = document.createElement('div');
      ban.className = 'coop-lag';
      ban.innerHTML = `📡 Connexion perdue ${link.host ? `avec ${esc(partnerName(link))}` : 'avec l’hôte'}… reconnexion en cours`;
      stage.appendChild(ban);
    } else toast(`📡 Connexion rétablie !`);
  });
  link.onDead(() => document.querySelector('.coop-lag')?.remove());
  if (new URLSearchParams(location.search).has('coop-test')) (window as unknown as { __coopDrop?: (ms: number) => void }).__coopDrop = (ms) => link.net.simulateDrop?.(ms);
  // Attaque de Kecleon proposée par un ami (vote)
  link.listen((m) => { if (m.t !== 'kec' || activeRun !== run) return false; onKec(run, link, m); return true; });
  link.onLeft(() => { if (kec && activeRun === run) kecCheck(run, link, kec); });
  // Cadeaux du partenaire (₽, baies, objets tenus) : reçus à tout moment
  link.listen((m) => {
    if (m.t !== 'gift' || activeRun !== run) return false;
    if (m.to !== undefined && Number(m.to) !== link.me) return true; // un cadeau pour quelqu'un d'autre
    const who = link.players[Number(m.from)]?.name ?? partnerName(link);
    if (m.kind === 'money') { run.money += Number(m.n); toast(`🎁 ${who} t'envoie ${m.n} ₽ !`); }
    else if (m.kind === 'berry') {
      const id = String(m.id);
      if (run.addBerry(id)) toast(`🎁 ${who} t'envoie une ${BERRY_DEFS[id]?.name ?? 'baie'} !`);
      else { run.money += 15; toast(`🎁 ${who} t'envoie une ${BERRY_DEFS[id]?.name ?? 'baie'}, mais ton sac est plein : tu la revends 15 ₽.`); }
    } else if (m.kind === 'relic') { run.addRelic(String(m.id)); toast(`🎁 ${who} te donne ${RELIC_DEFS[String(m.id)]?.name ?? 'un objet'} !`); }
    sfx('baie');
    refreshTopbars(run);
    return true;
  });
  showMap(run);
}

/** Rouages débloqués : Dialga Primal apaisé avec au moins 3 Pokémon différents. */
function coopCogs(): boolean {
  return (['riolu', 'vipelierre', 'kangourex', 'caninos', 'mew', 'quelorior', 'duo', 'mime', 'munja', 'zorua', 'evoli', 'zeraora', 'brindibou', 'cremy', 'porygon'] as CharacterId[]).filter((c) => beatenBosses(save, c).includes('dialga-primal')).length >= 3 || new URLSearchParams(location.search).has('rouages') || new URLSearchParams(location.search).has('tous');
}

/** Quitter la partie à deux (retour à l'écran titre). */
function coopQuit(): void {
  coopLink()?.close();
  setCoopLink(null);
  activeRun = null;
  title();
}

/** Fin de la run à deux : le partenaire, s'il joue encore, continue seul. */
function coopEnd(run: Run, victory: boolean): void {
  const link = coopLink();
  setCoopLink(null);
  if (!link) return;
  // Récap à deux : chacun envoie ce qu'il a fait, et l'écran de fin montre les deux
  const mine = buildRecap(run);
  link.ending = true;
  if (!link.dead) link.send({ t: 'fin', recap: mine });
  // Les récaps des autres (déjà reçus, ou à venir dans les 25 s)
  const want = link.others();
  const got = new Promise<CoopRecap[]>((ok) => {
    const t0 = Date.now();
    const tick = () => {
      const have = want.filter((i) => link.fins.has(i));
      if (have.length === want.length || Date.now() - t0 > 25000 || (link.dead && Date.now() - t0 > 4000)) {
        return ok(have.map((i) => link.fins.get(i)!.recap as CoopRecap));
      }
      setTimeout(tick, 300);
    };
    tick();
  });
  void got.then((theirs) => {
    setTimeout(() => link.kill(''), 3000); // le temps que ton récap parte
    const end = screen.querySelector('.run-end');
    if (!theirs.length || !end) return;
    const open = () => showRecap(screen, [mine, ...theirs], victory);
    const btn = document.createElement('button');
    btn.className = 'btn coop-recap-btn';
    btn.textContent = theirs.length > 1 ? '🤝 Récap à trois' : '🤝 Récap à deux';
    btn.addEventListener('click', open);
    end.querySelector('h1')?.after(btn);
    setTimeout(open, 900);
  });
}

/** Carte : ton vote et celui du partenaire. */
/** Multijoueur : la petite tête d'un joueur (comme au Tournoi), pour montrer ses votes. */
function coopHead(link: CoopLink, i: number): string {
  const p = link.players[i];
  if (!p) return '';
  const base = asset(`ui/tetes/${p.character}.png?v=6`);
  const src = p.skin ? asset(`ui/tetes/${p.character}-${p.skin}.png?v=6`) : base;
  return `<img class="coop-vote-head" data-p="${i}" src="${src}" onerror="if(this.src!=='${base}')this.src='${base}'" alt="" data-tip="Vote de ${esc(i === link.me ? 'toi' : p.name)}">`;
}
/** Ajoute la tête du joueur i sur un élément (case de la carte, choix d'événement), une seule fois. */
function addVoteHead(el: Element | null, link: CoopLink, i: number): void {
  if (!el) return;
  for (const old of document.querySelectorAll(`.coop-vote-heads .coop-vote-head[data-p="${i}"]`)) if (!el.contains(old)) old.remove();
  let box = el.querySelector('.coop-vote-heads');
  if (!box) { box = document.createElement('div'); box.className = 'coop-vote-heads'; el.appendChild(box); }
  if (!box.querySelector(`[data-p="${i}"]`)) box.insertAdjacentHTML('beforeend', coopHead(link, i));
}

function coopVoteUi(run: Run, row: number, col: number, link: CoopLink): void {
  const node = screen.querySelector(`.map-node[data-row="${row}"][data-col="${col}"]`);
  node?.classList.add('coop-my-vote');
  addVoteHead(node, link, link.me);
  const ban = screen.querySelector('.coop-map-banner');
  if (ban) ban.textContent = `Ton vote est noté. En attente de ${partnerName(link)}…`;
  void run;
}

function coopMapBanner(link: CoopLink): void {
  const ban = document.createElement('div');
  ban.className = 'coop-map-banner';
  ban.textContent = link.n > 2 ? `🤝 Avec ${partnerName(link)} : votez pour la prochaine case (la plus votée l’emporte ; à égalité, un tirage décide).`
    : `🤝 Avec ${partnerName(link)} : choisissez ensemble la prochaine case (si vous votez différemment, une pièce décide).`;
  screen.querySelector('.map-screen')?.appendChild(ban);
  coopMapOff = link.listen((m) => {
    if (m.t === 'vote') {
      const el = screen.querySelector(`.map-node[data-row="${m.row}"][data-col="${m.col}"]`);
      el?.classList.add('coop-their-vote');
      addVoteHead(el, link, Number(m.from));
      const who = link.players[Number(m.from)]?.name ?? partnerName(link);
      if (!screen.querySelector('.coop-my-vote')) ban.textContent = `${who} a voté pour la case qui clignote en bleu.`;
    }
    return false;
  });
}

/** Multijoueur : ce que cache une case hors combat, décidé par l'hôte (Team Rocket, contenu d'un « ? »). */
function coopEnterNode(link: CoopLink, run: Run, row: number, col: number): void {
  const node = run.nodeAt(row, col)!;
  const key = `${run.act}-${run.floor}-${row}.${col}`;
  if (link.host) {
    const what = rocketSpot(run) === `${row}-${col}` ? 'rocket' : node.type === 'evenement' ? run.rollMystery() : node.type;
    if (what !== 'rocket' && what !== 'evenement') link.send({ t: 'node', k: key, what });
    return coopNodeGo(run, row, col, { what });
  }
  clear();
  waitScreen(screen, `En attente de ${partnerName(link)}…`, () => coopQuit());
  void link.wait((m) => m.t === 'node' && m.k === key).then((m) => {
    if (activeRun !== run) return;
    if (!m) return enterNode(run, row, col, { what: node.type === 'evenement' ? run.rollMystery() : node.type });
    coopNodeGo(run, row, col, { what: String(m.what), ev: m.ev as string | undefined });
  });
}

/** Vote des choix d'un événement et combat à deux s'il y en a un. */
let evcOff: (() => void) | null = null;
function eventCoop(link: CoopLink, key: string): EventCoop {
  // Les votes de chacun sur les choix de l'événement : la tête du joueur sur le choix qu'il a pris
  evcOff?.();
  let shown = 0;
  const votes = new Map<string, Map<number, number>>();
  const paint = () => {
    const vs = votes.get(`${key}#${shown}`);
    if (!vs) return;
    for (const [who, i] of vs) addVoteHead(screen.querySelector(`.event-choices .choice[data-i="${i}"]`), link, who);
  };
  const note = (k: string, who: number, i: number) => {
    if (!votes.has(k)) votes.set(k, new Map());
    votes.get(k)!.set(who, i);
    paint();
  };
  evcOff = link.listen((m) => { if (m.t === 'evc' && String(m.k).startsWith(`${key}#`)) note(String(m.k), Number(m.from), Number(m.i)); return false; });
  // Un vote reçu avant que l'écran de l'événement soit affiché (ou après un nouvel affichage)
  const tick = setInterval(() => { if (!screen.querySelector('.event-choices')) return; paint(); }, 600);
  const offL = evcOff;
  evcOff = () => { offL(); clearInterval(tick); };
  setTimeout(() => { clearInterval(tick); }, 10 * 60 * 1000);
  return {
    partner: partnerName(link),
    onPicked: link.host ? (id, rev) => link.send({ t: 'node', k: key, what: 'evenement', ev: rev ? `${id}-inverse` : id }) : undefined,
    choose: async (n, i) => {
      const k = `${key}#${n}`;
      shown = n;
      link.send({ t: 'evc', k, i });
      note(k, link.me, i);
      const got = await link.waitAll((x) => x.t === 'evc' && x.k === k);
      shown = n + 1;
      const votes = new Map<number, number>([[link.me, i]]);
      for (const [j, m] of got) votes.set(j, Number(m.i));
      return tally(votes, (v) => String(v), k);
    },
    outcome: async (fight) => {
      link.send({ t: 'evo', k: key, fight });
      const got = await link.waitAll((x) => x.t === 'evo' && x.k === key);
      return fight && got.size > 0 && [...got.values()].every((m) => !!m.fight);
    },
  };
}

function coopNodeGo(run: Run, row: number, col: number, w: { what: string; ev?: string }): void {
  const back = () => showMap(run);
  const link = coopLink();
  const key = `${run.act}-${run.floor}-${row}.${col}`;
  const evc = link && !link.dead ? eventCoop(link, key) : undefined;
  clear();
  switch (w.what) {
    case 'rocket':
      run.rocketDone = true;
      playTheme('repaire-rocket');
      return renderEvent(screen, run, back, 'team-rocket', (f, both) => duel(run, f, both), evc);
    case 'combat':
      return mysteryIntro(run, 'Une embuscade !', 'Des Pokémon sauvages surgissent des fourrés !', () => fight(run, 'combat', true));
    case 'tresor':
      return mysteryIntro(run, 'Une trouvaille !', 'Quelque chose brille derrière un rocher…', () => renderTreasure(screen, run, back));
    case 'marche-noir':
      return mysteryIntro(run, 'Une échoppe dans l’ombre…', 'Un Kecleon violet te fait signe depuis une ruelle.', () => renderBlackMarket(screen, run, back));
    case 'evenement':
      run.eventsSeen++;
      if (w.ev === 'team-rocket') { run.rocketDone = true; playTheme('repaire-rocket'); }
      return renderEvent(screen, run, back, w.ev, (f, both) => duel(run, f, both), evc);
  }
  // Les autres cases (Centre, Marché, Coffre…) : chacun de son côté ; au Centre et au Marché, on peut faire un cadeau
  enterNode(run, row, col, { what: '__local' });
  if (link && !link.dead && (w.what === 'centre' || w.what === 'boutique')) coopGiftButton(run, link);
}

/** Multijoueur : l'attaque de Kecleon se vote (majorité), puis tout le monde le combat ensemble. */
interface KecVote { key: string; inShop: boolean; attack: (() => void) | null; onWin: (() => void) | null; started: boolean; mine?: boolean; votes: Map<number, Msg>; go: boolean; over: boolean; asker?: number }
let kec: KecVote | null = null;
const kecLeft = new Set<string>();
const kecPending: Msg[] = [];

function coopShop(run: Run, back: () => void): void {
  const link = coopLink()!;
  const key = `${run.act}-${run.floor}-${run.pos ? `${run.pos.row}.${run.pos.col}` : 's'}`;
  // Marché vide (Kecleon déjà attaqué) : tu ne peux pas suivre une attaque
  const st: KecVote = { key, inShop: !run.kecleonHostile, attack: null, onWin: null, started: false, votes: new Map(), go: false, over: false };
  kec = st;
  renderShop(screen, run, () => { st.inShop = false; kecLeft.add(key); kecOverlay(null); back(); }, (onWin) => {
    st.onWin = onWin;
    if (st.go) return kecleonFight(run, onWin, true);
    if (st.over) { toast('Le vote a déjà eu lieu : Kecleon reste en paix.'); return; }
    kecVote(run, link, st, true);
  }, (attackNow) => { st.attack = attackNow; });
  // Une proposition arrivée avant que tu entres dans le marché
  for (const m of kecPending.splice(0)) if (m.k === key) onKec(run, link, m);
}

/** Ton vote (le premier clic sur « Attaquer » vaut un oui). */
function kecVote(run: Run, link: CoopLink, st: KecVote, yes: boolean, gone = false): void {
  if (st.mine !== undefined || st.over) return;
  st.mine = yes && !gone;
  link.send({ t: 'kec', k: st.key, yes: st.mine, gone });
  if (!st.started) st.started = true;
  if (st.inShop) kecOverlay(`<h3>🦎 Attaquer Kecleon</h3><p>${yes ? 'Tu as voté pour l’attaque.' : 'Tu as voté contre.'} En attente du vote de ${esc(partnerName(link))}… (la majorité décide)</p>`);
  kecCheck(run, link, st);
}

/** Une proposition ou un vote d'un ami. */
function onKec(run: Run, link: CoopLink, m: Msg): void {
  const st = kec;
  if (!st || st.key !== m.k) {
    // Déjà reparti de ce marché : tu ne peux pas suivre ; pas encore arrivé : on garde la proposition
    if (kecLeft.has(String(m.k))) link.send({ t: 'kec', k: m.k, yes: false, gone: true });
    else kecPending.push(m);
    return;
  }
  st.votes.set(Number(m.from), m);
  if (st.mine === undefined && !st.over) {
    if (!st.inShop) kecVote(run, link, st, false, true);
    else if (m.yes) {
      st.started = true;
      st.asker ??= Number(m.from);
      const who = link.players[Number(m.from)]?.name ?? partnerName(link);
      let left = 30;
      kecOverlay(`<h3>🦎 ${esc(who)} veut attaquer Kecleon !</h3><p>Un combat très dur, à ${link.others().length + 1} contre lui, et plus aucun marché ensuite. Tu es d’accord ? <small class="kec-timer">(${left} s)</small></p>
        <div class="kec-vote-btns"><button class="btn danger kec-yes">Attaquer ensemble</button><button class="btn kec-no">Non merci</button></div>`);
      const box = stage.querySelector('.kec-vote');
      box?.querySelector('.kec-yes')?.addEventListener('click', () => { if (st.attack) st.attack(); else kecVote(run, link, st, true); });
      box?.querySelector('.kec-no')?.addEventListener('click', () => kecVote(run, link, st, false));
      const t = setInterval(() => {
        left--;
        const el = stage.querySelector('.kec-timer');
        if (el) el.textContent = `(${left} s)`;
        if (st.mine !== undefined || st.over || kec !== st) return clearInterval(t);
        if (left <= 0) { clearInterval(t); kecVote(run, link, st, false); }
      }, 1000);
    }
  }
  kecCheck(run, link, st);
}

/** Tous les votes sont là : la majorité décide (le même résultat sur tous les écrans). */
function kecCheck(run: Run, link: CoopLink, st: KecVote): void {
  if (st.over || st.mine === undefined) return;
  const others = link.others();
  if (others.some((i) => !st.votes.has(i))) return;
  st.over = true;
  const votes = others.map((i) => st.votes.get(i)!);
  const goneVote = votes.find((v) => v.gone);
  const yes = votes.filter((v) => v.yes).length + (st.mine ? 1 : 0);
  const pass = !goneVote && yes * 2 > others.length + 1;
  kecOverlay(null);
  if (!pass) {
    if (st.inShop) toast(goneVote ? `${link.players[Number(goneVote.from)]?.name ?? 'Un ami'} a déjà quitté le marché : pas d’attaque.` : 'Le vote est contre : Kecleon reste en paix.');
    screen.querySelector('.attack-kecleon')?.remove();
    return;
  }
  st.go = true;
  if (!st.inShop) return;
  toast('🦎 Le vote est pour : vous attaquez Kecleon ensemble !');
  if (st.onWin) kecleonFight(run, st.onWin, true);
  else st.attack?.();
}

function kecOverlay(html: string | null): void {
  stage.querySelector('.kec-vote')?.remove();
  if (!html) return;
  const box = document.createElement('div');
  box.className = 'kec-vote';
  box.innerHTML = `<div class="kec-vote-panel">${html}</div>`;
  stage.appendChild(box);
}

/** Met à jour les ₽, les baies et les objets tenus de la barre du haut (cadeaux reçus ou donnés). */
function refreshTopbars(run: Run): void {
  document.querySelectorAll('.tb-money').forEach((el) => (el.textContent = `${run.money} ₽`));
  document.querySelectorAll('.tb-berries').forEach((el) => (el.innerHTML = berrySlots(run)));
  document.querySelectorAll('.tb-relics').forEach((el) => (el.innerHTML = relicTrayHtml(run)));
}

/** Multijoueur : au Centre et au Marché, un bouton pour donner des ₽, une baie ou un objet tenu à son partenaire. */
function coopGiftButton(run: Run, link: CoopLink): void {
  const host = screen.querySelector('.node-screen') ?? screen;
  const btn = document.createElement('button');
  btn.className = 'btn coop-gift-btn';
  btn.textContent = link.others().length > 1 ? '🎁 Faire un cadeau' : `🎁 Faire un cadeau à ${partnerName(link)}`;
  btn.addEventListener('click', (e) => { e.stopPropagation(); openGift(run, link); });
  host.appendChild(btn);
}

function openGift(run: Run, link: CoopLink): void {
  screen.querySelector('.coop-gift')?.remove();
  const starter = CHARACTERS[run.character].starterRelic;
  const giftable = run.relics.filter((id) => { const d = RELIC_DEFS[id]; return d && d.owner !== run.character && id !== starter && !['togepi', 'oeuf-togepi'].includes(id); });
  const box = document.createElement('div');
  box.className = 'coop-gift';
  let to = link.others()[0] ?? -1;
  const toName = () => link.players[to]?.name ?? partnerName(link);
  const draw = () => {
    const choices = link.others();
    box.innerHTML = `<div class="coop-gift-panel"><h3>🎁 Un cadeau pour ${esc(toName())}</h3>
      ${choices.length > 1 ? `<div class="coop-gift-row gift-to">${choices.map((i) => `<button class="btn gift-who ${i === to ? 'primary' : ''}" data-i="${i}">${esc(link.players[i]?.name ?? '?')}</button>`).join('')}</div>` : ''}
      <h4>Pokédollars <small>(tu as ${run.money} ₽)</small></h4>
      <div class="coop-gift-row">${[10, 25, 50, 100].map((n) => `<button class="btn gift-money" data-n="${n}" ${run.money >= n ? '' : 'disabled'}>${n} ₽</button>`).join('')}</div>
      <h4>Baies</h4>
      <div class="coop-gift-row">${run.berries.length ? run.berries.map((id, i) => `<button class="gift-item gift-berry" data-i="${i}" data-tip="<b>${esc(BERRY_DEFS[id].name)}</b><br>${esc(BERRY_DEFS[id].text)}">${berryIcon(id)}<span>${esc(BERRY_DEFS[id].name)}</span></button>`).join('') : '<i>Ton sac est vide.</i>'}</div>
      <h4>Objets tenus</h4>
      <div class="coop-gift-row">${giftable.length ? giftable.map((id) => `<button class="gift-item gift-relic" data-id="${id}" data-tip="<b>${esc(RELIC_DEFS[id].name)}</b><br>${esc(RELIC_DEFS[id].text)}">${relicIcon(id)}<span>${esc(RELIC_DEFS[id].name)}</span></button>`).join('') : '<i>Aucun objet à donner (les objets de départ et ceux de ton Pokémon restent avec toi).</i>'}</div>
      <button class="btn primary coop-gift-close">Fermer</button></div>`;
  };
  const send = (m: Record<string, unknown>, label: string) => {
    if (link.dead || link.gone.has(to)) { toast(`${toName()} n'est plus là…`); return; }
    link.send({ t: 'gift', to, ...m });
    run.coopStats['coop-cadeaux'] = (run.coopStats['coop-cadeaux'] ?? 0) + 1;
    announce(checkAchievements({ save, run }));
    sfx('baie');
    toast(`🎁 Tu donnes ${label} à ${toName()}.`);
    refreshTopbars(run);
    draw();
  };
  box.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = e.target as HTMLElement;
    const who = t.closest<HTMLElement>('.gift-who');
    if (who) { to = Number(who.dataset.i); return draw(); }
    const money = t.closest<HTMLElement>('.gift-money');
    if (money) { const n = Number(money.dataset.n); if (run.money < n) return; run.money -= n; return send({ kind: 'money', n }, `${n} ₽`); }
    const berry = t.closest<HTMLElement>('.gift-berry');
    if (berry) { const [id] = run.berries.splice(Number(berry.dataset.i), 1); return send({ kind: 'berry', id }, BERRY_DEFS[id].name); }
    const relic = t.closest<HTMLElement>('.gift-relic');
    if (relic) {
      const id = relic.dataset.id!;
      run.relics = run.relics.filter((x) => x !== id);
      giftable.splice(giftable.indexOf(id), 1);
      return send({ kind: 'relic', id }, RELIC_DEFS[id].name);
    }
    if (t.closest('.coop-gift-close') || t === box) box.remove();
  });
  draw();
  screen.appendChild(box);
}

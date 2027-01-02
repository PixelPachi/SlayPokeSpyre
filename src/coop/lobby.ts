// Multijoueur : le salon (créer ou rejoindre une partie, choisir son Pokémon, se mettre prêt). De 2 à 3 joueurs.
import type { CharacterId } from '../core/model';
import { equippedSkin, playableCharacters, skinUnlocked, type SaveData } from '../core/save';
import { randomSeed } from '../core/rng';
import { CHARACTERS } from '../data/characters';
import { SKINS, skinSprite } from '../data/skins';
import { asset, esc } from '../ui/util';
import { CoopLink, setCoopLink, type PartnerInfo } from './link';
import { HostNet, MAX_PLAYERS, Net, newCode, type Msg } from './net';

const BG = `style="background-image:linear-gradient(#0b0f1c99, #0b0f1ce0), url('${asset('backgrounds/coop-salon.webp')}')"`;

/** Pokémon qu'on ne peut pas jouer à plusieurs (le Bébé de Kangourex ne se partage pas l'écran). */
export const COOP_BANNED: CharacterId[] = ['kangourex'];

/** Modes jouables à plusieurs (l'hôte choisit). */
export type CoopMode = 'ascension' | 'nuit' | 'rush' | 'tournoi';
export const COOP_MODES: { id: CoopMode; name: string; text: string }[] = [
  { id: 'ascension', name: 'Aventure', text: 'La Tour du Temps, jusqu’à Dialga Primal' },
  { id: 'nuit', name: 'La Nuit Noire', text: 'Zacian ou Zamazenta, puis Éthernatos' },
  { id: 'rush', name: 'Boss Rush', text: 'Les gardiens à la suite, jusqu’à Palkia' },
  { id: 'tournoi', name: 'Tournoi des Champions', text: 'Les champions du tournoi, ensemble' },
];

export interface LobbyActions {
  onStart(link: CoopLink, character: CharacterId, seed: string, skin: string | undefined, mode: CoopMode): void;
  onBack(): void;
  /** Rouages débloqués (Dialga Primal apaisé avec 3 Pokémon) : l'acte secret est possible si tout le monde les a. */
  cogs: boolean;
}

/** Une place du salon : l'hôte (0) puis les invités dans l'ordre d'arrivée. */
interface Seat { slot: number; character?: CharacterId; skin?: string; dex?: number; cogs?: boolean; ready: boolean }

export function renderCoopLobby(root: HTMLElement, save: SaveData, a: LobbyActions): void {
  let link: CoopLink | null = null;
  let hostNet: HostNet | null = null;
  let mySlot = 0;
  let seats: Seat[] = [];
  let mine: CharacterId | null = null;
  let mySkin: string | undefined;
  let status = '';
  let code = '';
  let started = false;
  let mode: CoopMode = 'ascension';

  const chars = playableCharacters(save).filter((c) => !COOP_BANNED.includes(c));
  const skinDex = (c: CharacterId, sk?: string) => SKINS[c].find((k) => k.id === sk)?.dex?.[0] ?? CHARACTERS[c].dex[0];
  const sprite = (c: CharacterId, sk = equippedSkin(save, c)) => asset(skinSprite(skinDex(c, sk), sk));
  const skinsOf = (c: CharacterId) => SKINS[c].filter((k) => skinUnlocked(save, c, k));
  const me = () => seats.find((s) => s.slot === mySlot);
  const quit = () => { link?.close(); setCoopLink(null); a.onBack(); };
  const onPicker = () => !!root.querySelector('.coop-picker');

  /** Hôte : le salon a changé, tout le monde reçoit la liste des places. */
  const broadcast = () => { if (hostNet) link?.send({ t: 'roster', seats, mode }); if (onPicker()) picker(); };
  /** Ton choix (Pokémon, skin, prêt) : l'hôte le note directement, un invité le lui envoie. */
  const update = (patch: Partial<Seat>) => {
    const s = me();
    if (s) Object.assign(s, patch);
    if (hostNet) broadcast();
    else { link?.send({ t: 'seat', ...patch }); picker(); }
  };

  const home = () => {
    root.innerHTML = `<div class="coop-lobby" ${BG}>
      <h1>Multijoueur</h1>
      <p class="coop-lead">Grimpez la Tour du Temps à deux ou à trois ! Même carte, mêmes combats : chacun joue son Pokémon et son deck, en même temps, contre des ennemis plus coriaces. Les boutiques et récompenses, chacun les fait de son côté. L’EXP, les niveaux, les skins et les succès comptent pour ta sauvegarde.</p>
      <div class="coop-choices">
        <button class="choice coop-host"><b>Créer une partie</b><span>Tu reçois un code à donner à tes amis (2 au plus)</span></button>
        <div class="choice coop-join-box"><b>Rejoindre une partie</b><span>Entre le code de ton ami</span>
          <div class="coop-join-row"><input class="coop-code" maxlength="4" placeholder="CODE" autocomplete="off"><button class="btn primary coop-join">Rejoindre</button></div></div>
      </div>
      ${status ? `<p class="coop-status-line">${esc(status)}</p>` : ''}
      <button class="btn coop-back">← Retour</button>
    </div>`;
    root.querySelector('.coop-back')!.addEventListener('click', () => a.onBack());
    root.querySelector('.coop-host')!.addEventListener('click', () => hostGame(newCode()));
    const join = () => { const c = (root.querySelector<HTMLInputElement>('.coop-code')!.value || '').trim().toUpperCase(); if (c.length === 4) joinGame(c); };
    root.querySelector('.coop-join')!.addEventListener('click', join);
    root.querySelector('.coop-code')!.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') join(); });
  };

  const connecting = (c: string) => {
    root.innerHTML = `<div class="coop-lobby" ${BG}>
      <h1>Multijoueur</h1>
      <p class="coop-lead">Connexion à la partie ${esc(c)}…</p>
      <div class="coop-spinner"></div>
      <button class="btn coop-back">Annuler</button>
    </div>`;
    root.querySelector('.coop-back')!.addEventListener('click', quit);
  };

  const backHome = (why: string) => {
    if (started) return;
    link?.kill(why);
    setCoopLink(null);
    hostNet = null; link = null; mine = null; seats = []; status = why;
    if (root.querySelector('.coop-lobby')) home();
  };

  /** Créer une partie : tu es l'hôte, les invités arrivent dans le salon. */
  const hostGame = (c: string) => {
    code = c;
    const net = new HostNet();
    hostNet = net;
    const l = new CoopLink(net, true);
    link = l;
    setCoopLink(l);
    mySlot = 0;
    seats = [{ slot: 0, ready: false }];
    picker();
    void net.open(c, {
      join: (slot) => { if (started) return; seats.push({ slot, ready: false }); net.sendTo(slot, { t: 'welcome', slot, from: 0 }); broadcast(); },
      msg: (slot, m) => {
        if (!started) {
          if (m.t === 'seat') { const s = seats.find((x) => x.slot === slot); if (s) { const { t: _t, from: _f, ...patch } = m; Object.assign(s, patch); broadcast(); } }
          if (m.t === 'bye') { seats = seats.filter((x) => x.slot !== slot); net.drop(slot); broadcast(); }
          return;
        }
        if (m.t === 'bye') { const i = l.slotToIdx.get(slot); net.drop(slot); if (i !== undefined) l.markGone(i); return; }
        if (m.t === 'fin') { const i = l.slotToIdx.get(slot); if (i !== undefined) l.fins.set(i, { ...m, from: i }); }
        l.fromGuest(slot, m);
      },
      state: (_slot, st) => l.netState(st),
      left: (slot) => {
        if (!started) { seats = seats.filter((x) => x.slot !== slot); broadcast(); return; }
        const i = l.slotToIdx.get(slot);
        if (i !== undefined) l.markGone(i);
      },
      fail: (why) => backHome(why),
    });
  };

  /** Rejoindre une partie avec son code. */
  const joinGame = (c: string) => {
    code = c;
    const net = new Net();
    const l = new CoopLink(net, false);
    link = l;
    mySlot = -1;
    seats = [];
    connecting(c);
    void net.open(c, {
      open: () => { setCoopLink(l); },
      msg: (m: Msg) => {
        if (m.t === 'welcome') { mySlot = Number(m.slot); return; }
        if (m.t === 'roster') { seats = m.seats as Seat[]; if (m.mode) mode = m.mode as CoopMode; picker(); return; }
        if (m.t === 'go' && !started) return go(l, m);
        if (m.t === 'bye') { if (Number(m.from) === 0) return l.kill('L’hôte a quitté la partie.'); return l.markGone(Number(m.from)); }
        if (m.t === 'fin') l.fins.set(Number(m.from), m);
        l.receive(m);
      },
      state: (st) => l.netState(st),
      fail: (why) => { if (started) l.kill(why); else backHome(why); },
    });
  };

  /** La liste des joueurs de la partie, dans l'ordre (hôte d'abord). */
  const infos = (list: Seat[]): PartnerInfo[] => list.map((s) => ({ name: CHARACTERS[s.character!].name, character: s.character!, skin: s.skin, dex: s.dex ?? CHARACTERS[s.character!].dex[0], cogs: !!s.cogs }));

  /** Invité : l'hôte a lancé la partie. */
  const go = (l: CoopLink, m: Msg) => {
    const list = m.seats as Seat[];
    const idx = list.findIndex((s) => s.slot === mySlot);
    if (idx < 0 || !mine) return;
    started = true;
    l.me = idx;
    l.n = list.length;
    l.players = infos(list);
    a.onStart(l, mine, String(m.seed), mySkin, (m.mode as CoopMode) ?? 'ascension');
  };

  /** Hôte : tout le monde est prêt, on lance. */
  const launch = () => {
    if (!hostNet || !link || started) return;
    const list = seats.filter((s) => s.character);
    if (list.length < 2 || list.some((s) => !s.ready) || seats.length !== list.length) return;
    started = true;
    hostNet.locked = true;
    link.n = list.length;
    link.players = infos(list);
    list.forEach((s, i) => link!.slotToIdx.set(s.slot, i));
    const seed = randomSeed();
    link.send({ t: 'go', seed, seats: list, mode });
    a.onStart(link, mine!, seed, mySkin, mode);
  };

  const picker = () => {
    if (started) return;
    const s = me();
    const ready = !!s?.ready;
    const others = seats.filter((x) => x.slot !== mySlot);
    const everyoneCogs = a.cogs && others.length > 0 && others.every((x) => x.cogs);
    const canLaunch = !!hostNet && seats.length >= 2 && seats.every((x) => x.character && x.ready);
    const slotHtml = (x: Seat | undefined, label: string) => `<div class="coop-slot ${x ? '' : 'empty'}"><small>${label}</small>${x?.character ? `<img src="${asset(skinSprite(x.dex ?? CHARACTERS[x.character].dex[0], x.skin))}" alt=""><b>${esc(CHARACTERS[x.character].name)}</b>` : `<i>${x ? '?' : '…'}</i>`}${x?.ready ? '<span class="coop-ok">Prêt !</span>' : ''}</div>`;
    const slots = [slotHtml(s, 'Toi'), ...others.map((x) => slotHtml(x, x.slot === 0 ? 'Hôte' : 'Ami')), ...(others.length < MAX_PLAYERS - 1 && hostNet ? [slotHtml(undefined, 'Place libre')] : [])];
    root.innerHTML = `<div class="coop-lobby coop-picker" ${BG}>
      <h1>Choisis ton Pokémon</h1>
      ${hostNet ? `<p class="coop-codeline">Code de la partie : <b class="coop-bigcode small">${esc(code)}</b> <span>(à donner à 1 ou 2 amis)</span></p>` : ''}
      <div class="coop-modes">${COOP_MODES.map((x) => `<button class="coop-mode ${mode === x.id ? 'on' : ''}" data-m="${x.id}" ${hostNet ? '' : 'disabled'}><b>${esc(x.name)}</b><small>${esc(x.text)}</small></button>`).join('')}</div>
      ${hostNet ? '' : '<p class="coop-note coop-mode-note">L’hôte choisit le mode de jeu.</p>'}
      <div class="coop-pair n${slots.length}">${slots.join('<div class="coop-vs">🤝</div>')}</div>
      <div class="coop-roster">${chars.map((c) => `<button class="coop-mon ${mine === c ? 'on' : ''}" data-c="${c}" ${ready ? 'disabled' : ''}><img src="${sprite(c)}" alt=""><span>${esc(CHARACTERS[c].name)}</span></button>`).join('')}</div>
      ${mine && skinsOf(mine).length ? `<div class="coop-skins"><span>Skin :</span><button class="coop-skin ${!mySkin ? 'on' : ''}" data-s="" ${ready ? 'disabled' : ''}><img src="${sprite(mine, undefined)}" alt="">Normal</button>${skinsOf(mine).map((k) => `<button class="coop-skin ${mySkin === k.id ? 'on' : ''}" data-s="${k.id}" ${ready ? 'disabled' : ''}><img src="${sprite(mine!, k.id)}" alt="">${esc(k.name)}</button>`).join('')}</div>` : ''}
      <p class="coop-note">${others.length ? (everyoneCogs ? '⚙ Vous avez tous les Rouages : l’acte secret est possible !' : '⚙ Acte secret : il faut que tout le monde ait débloqué les Rouages (Dialga Primal apaisé avec 3 Pokémon).') : (hostNet ? 'En attente de tes amis…' : '')}<br>Kangourex ne peut pas être joué en Multijoueur.</p>
      <div class="coop-actions">
        <button class="btn coop-back">Quitter</button>
        <button class="btn ${hostNet ? '' : 'primary'} coop-ready" ${mine ? '' : 'disabled'}>${ready ? 'Pas encore prêt' : 'Prêt !'}</button>
        ${hostNet ? `<button class="btn primary coop-launch" ${canLaunch ? '' : 'disabled'}>Lancer la partie (${seats.length} joueurs)</button>` : `<span class="coop-wait-host">${seats.length > 1 && seats.every((x) => x.ready) ? 'L’hôte va lancer la partie…' : ''}</span>`}
      </div>
    </div>`;
    root.querySelector('.coop-back')!.addEventListener('click', quit);
    root.querySelectorAll<HTMLElement>('.coop-mon').forEach((b) => b.addEventListener('click', () => {
      mine = b.dataset.c as CharacterId;
      mySkin = equippedSkin(save, mine);
      update({ character: mine, skin: mySkin, dex: skinDex(mine, mySkin), cogs: a.cogs, ready: false });
    }));
    root.querySelectorAll<HTMLElement>('.coop-skin').forEach((b) => b.addEventListener('click', () => {
      if (!mine) return;
      mySkin = b.dataset.s || undefined;
      update({ skin: mySkin, dex: skinDex(mine, mySkin) });
    }));
    root.querySelector('.coop-ready')!.addEventListener('click', () => { if (mine) update({ ready: !ready }); });
    root.querySelector('.coop-launch')?.addEventListener('click', launch);
    root.querySelectorAll<HTMLElement>('.coop-mode').forEach((b) => b.addEventListener('click', () => { if (!hostNet) return; mode = b.dataset.m as CoopMode; broadcast(); }));
  };

  home();
}

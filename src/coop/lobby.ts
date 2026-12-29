// Multijoueur : le salon (créer ou rejoindre une partie, choisir son Pokémon, se mettre prêt).
import type { CharacterId } from '../core/model';
import { equippedSkin, playableCharacters, skinUnlocked, type SaveData } from '../core/save';
import { randomSeed } from '../core/rng';
import { CHARACTERS } from '../data/characters';
import { SKINS, skinSprite } from '../data/skins';
import { asset, esc } from '../ui/util';
import { CoopLink, setCoopLink } from './link';
import { Net, newCode, type Msg } from './net';

/** Pokémon qu'on ne peut pas jouer à deux (le Bébé de Kangourex ne se partage pas l'écran). */
const BG = `style="background-image:linear-gradient(#0b0f1c99, #0b0f1ce0), url('${asset('backgrounds/coop-salon.webp')}')"`;

export const COOP_BANNED: CharacterId[] = ['kangourex'];

export interface LobbyActions {
  onStart(link: CoopLink, character: CharacterId, seed: string, skin: string | undefined): void;
  onBack(): void;
  /** Rouages débloqués (Dialga Primal apaisé avec 3 Pokémon) : l'acte secret est possible si les deux les ont. */
  cogs: boolean;
}

export function renderCoopLobby(root: HTMLElement, save: SaveData, a: LobbyActions): void {
  let link: CoopLink | null = null;
  let mine: CharacterId | null = null;
  let mySkin: string | undefined;
  let ready = false, theirReady = false;
  let status = '';

  const chars = playableCharacters(save).filter((c) => !COOP_BANNED.includes(c));
  const skinDex = (c: CharacterId, sk?: string) => SKINS[c].find((k) => k.id === sk)?.dex?.[0] ?? CHARACTERS[c].dex[0];
  const sprite = (c: CharacterId, sk = equippedSkin(save, c)) => asset(skinSprite(skinDex(c, sk), sk));
  const skinsOf = (c: CharacterId) => SKINS[c].filter((k) => skinUnlocked(save, c, k));
  const sendPick = () => { if (mine) link?.send({ t: 'pick', character: mine, skin: mySkin, dex: skinDex(mine, mySkin), cogs: a.cogs }); };
  const quit = () => { link?.close(); setCoopLink(null); a.onBack(); };

  const home = () => {
    root.innerHTML = `<div class="coop-lobby" ${BG}>
      <h1>Multijoueur</h1>
      <p class="coop-lead">Grimpez la Tour du Temps à deux ! Même carte, mêmes combats : chacun joue son Pokémon et son deck, à tour de rôle contre des ennemis plus coriaces. Les boutiques, événements et récompenses, chacun les fait de son côté. L’EXP, les niveaux, les skins et les succès comptent pour ta sauvegarde.</p>
      <div class="coop-choices">
        <button class="choice coop-host"><b>Créer une partie</b><span>Tu reçois un code à donner à ton ami</span></button>
        <div class="choice coop-join-box"><b>Rejoindre une partie</b><span>Entre le code de ton ami</span>
          <div class="coop-join-row"><input class="coop-code" maxlength="4" placeholder="CODE" autocomplete="off"><button class="btn primary coop-join">Rejoindre</button></div></div>
      </div>
      ${status ? `<p class="coop-status-line">${esc(status)}</p>` : ''}
      <button class="btn coop-back">← Retour</button>
    </div>`;
    root.querySelector('.coop-back')!.addEventListener('click', () => a.onBack());
    root.querySelector('.coop-host')!.addEventListener('click', () => connect(newCode(), true));
    const join = () => { const code = (root.querySelector<HTMLInputElement>('.coop-code')!.value || '').trim().toUpperCase(); if (code.length === 4) connect(code, false); };
    root.querySelector('.coop-join')!.addEventListener('click', join);
    root.querySelector('.coop-code')!.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') join(); });
  };

  const connecting = (code: string, host: boolean) => {
    root.innerHTML = `<div class="coop-lobby" ${BG}>
      <h1>Multijoueur</h1>
      ${host ? `<p class="coop-lead">Donne ce code à ton ami :</p><div class="coop-bigcode">${code}</div><p class="coop-lead">En attente de ton ami…</p>` : `<p class="coop-lead">Connexion à la partie ${code}…</p>`}
      <div class="coop-spinner"></div>
      <button class="btn coop-back">Annuler</button>
    </div>`;
    root.querySelector('.coop-back')!.addEventListener('click', quit);
  };

  const connect = (code: string, host: boolean) => {
    const net = new Net();
    const l = new CoopLink(net, host);
    link = l;
    connecting(code, host);
    void net.open(code, host, {
      open: () => { setCoopLink(l); picker(); },
      msg: (m: Msg) => {
        if (m.t === 'bye') return l.kill('Ton partenaire a quitté la partie.');
        // Fin de run du partenaire : on garde son récap ; s'il ne te rejoint pas à la fin, tu continues seul
        if (m.t === 'fin') { l.fin = m; l.receive(m); setTimeout(() => { if (!l.ending) l.kill('Ton partenaire a quitté la partie.'); }, 20000); return; }
        if (m.t === 'pick') { l.partner = { name: CHARACTERS[m.character as CharacterId].name, character: m.character as CharacterId, skin: m.skin as string | undefined, dex: Number(m.dex), cogs: !!m.cogs }; theirReady = false; if (root.querySelector('.coop-picker')) picker(); return; }
        if (m.t === 'ready') { theirReady = !!m.on; if (root.querySelector('.coop-picker')) picker(); maybeGo(); return; }
        if (m.t === 'go' && !l.host && mine) return a.onStart(l, mine, String(m.seed), mySkin);
        l.receive(m);
      },
      state: (st) => l.netState(st),
      fail: (why) => {
        if (l.dead) return;
        l.kill(why);
        setCoopLink(null);
        // Pendant le salon : on revient à l'accueil du Multijoueur avec le message
        if (root.querySelector('.coop-lobby')) { status = why; link = null; mine = null; ready = theirReady = false; home(); }
      },
    });
  };

  const maybeGo = () => {
    if (!link?.host || !ready || !theirReady || !mine || !link.partner) return;
    const seed = randomSeed();
    link.send({ t: 'go', seed });
    a.onStart(link, mine, seed, mySkin);
  };

  const picker = () => {
    const p = link?.partner;
    root.innerHTML = `<div class="coop-lobby coop-picker" ${BG}>
      <h1>Choisis ton Pokémon</h1>
      <div class="coop-pair">
        <div class="coop-slot"><small>Toi</small>${mine ? `<img src="${sprite(mine, mySkin)}" alt=""><b>${esc(CHARACTERS[mine].name)}</b>` : '<i>?</i>'}${ready ? '<span class="coop-ok">Prêt !</span>' : ''}</div>
        <div class="coop-vs">🤝</div>
        <div class="coop-slot"><small>Ton ami</small>${p ? `<img src="${asset(skinSprite(p.dex, p.skin))}" alt=""><b>${esc(p.name)}</b>` : '<i>?</i>'}${theirReady ? '<span class="coop-ok">Prêt !</span>' : ''}</div>
      </div>
      <div class="coop-roster">${chars.map((c) => `<button class="coop-mon ${mine === c ? 'on' : ''}" data-c="${c}" ${ready ? 'disabled' : ''}><img src="${sprite(c)}" alt=""><span>${esc(CHARACTERS[c].name)}</span></button>`).join('')}</div>
      ${mine && skinsOf(mine).length ? `<div class="coop-skins"><span>Skin :</span><button class="coop-skin ${!mySkin ? 'on' : ''}" data-s="" ${ready ? 'disabled' : ''}><img src="${sprite(mine, undefined)}" alt="">Normal</button>${skinsOf(mine).map((k) => `<button class="coop-skin ${mySkin === k.id ? 'on' : ''}" data-s="${k.id}" ${ready ? 'disabled' : ''}><img src="${sprite(mine!, k.id)}" alt="">${esc(k.name)}</button>`).join('')}</div>` : ''}
      <p class="coop-note">${p ? (a.cogs && p.cogs ? '⚙ Vous avez tous les deux les Rouages : l’acte secret est possible !' : '⚙ Acte secret : il faut que vous ayez tous les deux débloqué les Rouages (Dialga Primal apaisé avec 3 Pokémon).') : ''}<br>Kangourex ne peut pas être joué en Multijoueur.</p>
      <div class="coop-actions">
        <button class="btn coop-back">Quitter</button>
        <button class="btn primary coop-ready" ${mine ? '' : 'disabled'}>${ready ? 'Pas encore prêt' : 'Prêt !'}</button>
      </div>
    </div>`;
    root.querySelector('.coop-back')!.addEventListener('click', quit);
    root.querySelectorAll<HTMLElement>('.coop-mon').forEach((b) => b.addEventListener('click', () => {
      mine = b.dataset.c as CharacterId;
      mySkin = equippedSkin(save, mine);
      sendPick();
      picker();
    }));
    root.querySelectorAll<HTMLElement>('.coop-skin').forEach((b) => b.addEventListener('click', () => {
      mySkin = b.dataset.s || undefined;
      sendPick();
      picker();
    }));
    root.querySelector('.coop-ready')!.addEventListener('click', () => {
      if (!mine) return;
      ready = !ready;
      link?.send({ t: 'ready', on: ready });
      picker();
      maybeGo();
    });
  };

  home();
}

// Bot Multijoueur : deux onglets jouent la même run à deux (votes, combats synchronisés, nœuds chacun de son côté).
import { setup, full, sleep, dbg } from './smoke-coop-lib.mjs';
const chars = (process.argv[2]||'riolu,caninos').split(',');
const STEPS = Number(process.argv[3]||300);
const CHEAT = process.argv[4] === 'cheat';
const { b, A, B, errs } = await setup(chars);
if (CHEAT) { await A.evaluate(()=>{ window.__cheat = true; }); await B.evaluate(()=>{ window.__cheat = true; }); }
const cheatBoth = async () => {
  const ok = await Promise.all([A,B].map(p=>p.evaluate(()=>{ const v=window.__test, c=v?.combat, co=v?.opts?.coop; return !!(co && c.phase==='joueur' && !co.anim && !co.queue.length && c.cardsThisTurn === 0 && !co.done[0] && !co.done[1] && document.querySelector('.combat:not(.rewarding) .end-turn')); })));
  if (!ok[0] || !ok[1]) return;
  for (const p of [A,B]) await p.evaluate(()=>{ const v=window.__test, c=v.combat, co=v.opts.coop; for (const e of c.enemies) if (e.hp > 1) e.hp = 1; c.player.hp = c.player.maxHp; const pf = co.partnerFighter(); pf.hp = pf.maxHp; });
};
const saveA0 = await A.evaluate(()=>localStorage.getItem('slaypokespyre-save-v1'));
const step = (p) => p.evaluate(async () => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.width > 2 && r.height > 2 && st.visibility !== 'hidden' && st.display !== 'none' && !e.disabled && !e.closest('[disabled]'); };
  if (document.querySelector('.coop-recap')) return 'RECAP ' + document.querySelector('.coop-recap-card').innerText.replace(/\s+/g,' ').slice(0,500);
  if (document.querySelector('.run-end')) return 'RUNEND';
  if (document.querySelector('.coop-wait-screen')) return 'wait-screen';
  const t = window.__test;
  const pick = document.querySelector('.card-choice [data-pick], .pick-choice [data-pick]');
  if (pick && vis(pick)) { pick.click(); return 'pick'; }
  if (document.querySelector('.combat:not(.rewarding) .end-turn') && t && t.combat && (t.combat.phase === 'joueur' || t.combat.phase === 'ennemi')) {
    const c = t.combat, co = t.opts.coop;
    if (c.phase === 'ennemi') return 'enemy';
    if (co && !co.myTurn()) return 'partner-turn';
    if (!co && window.__cheat) { for (const e of c.enemies) if (e.hp > 1) e.hp = 1; c.player.hp = c.player.maxHp; }
    if (t.busy) return 'busy';
    if (c.pendingPick) { const k = c.hand[0]; if (k) { c.pickCard(k.uid); if (c.pendingPick) c.finishPick(); t.refresh(); return 'pendingPick'; } c.finishPick(); t.refresh(); return 'pendingPick-empty'; }
    if (c.pendingChoice || c.pendingTag || c.pendingTop || c.pendingType) { const el = [...document.querySelectorAll('.choice-box button, .choice-box [data-pick], [data-type], [data-top], [data-tag], .tag-opt')].find(vis); if (el) { el.click(); return 'pending'; } }
    let n = 0;
    for (let k = 0; k < 5; k++) { const card = c.hand.find((x) => c.canPlay(x)); if (!card || c.phase !== 'joueur' || c.pendingChoice || c.pendingPick || c.pendingTag || c.pendingTop || c.pendingType) break; t.tryPlay(card.uid, c.aliveEnemies()[0]?.uid); n++; await new Promise((r) => setTimeout(r, 350)); }
    if (c.phase === 'joueur' && !c.pendingChoice && !c.pendingPick && !t.busy) { void t.endTurn(); return 'turn ' + n; }
    return 'combat-wait';
  }
  const up = document.querySelector('.up-confirm'); if (up && vis(up)) { up.click(); return 'up-confirm'; }
  const ovc = [...document.querySelectorAll('.overlay .card[data-uid]')].find(vis); if (ovc && /à améliorer|améliorer \?/.test(document.querySelector('.overlay h2, .overlay h3, .overlay .overlay-title')?.textContent || '')) { ovc.click(); return 'overlay-card'; }
  const evt = document.querySelector('.event-panel .node-title, .welcome-dialog b'); if (evt && document.querySelector('.event-choices .choice:not([disabled])')) window.__lastEvent = evt.textContent;
  if (document.querySelector('.coop-choice-wait')) return 'event-vote-wait';
  const sels = ['.relic-pick', '.pool-pick', '.relic-choice-row button', '.loot-panel button:not(.taken)', '.loot-list > *:not(.taken)', '.eevee-opt', '.event-choices button.choice', '.map-node.available:not(.coop-my-vote)', '.btn.primary.go', '.btn.go-on', '.btn.skip-cards', '.steal-skip', '.btn.skip', '.leave-p', '.btn.primary.leave', '.btn.leave', '.leave-chest', '.keep-ok', '.cer-ok', '.btn.primary', '.choice', '.btn'];
  if (document.querySelector('.map-node.coop-my-vote')) return 'voted';
  for (const sel of sels) { const el = [...document.querySelectorAll(sel)].find((e) => vis(e) && !/^tb-|danger|attack-kecleon|coop-quit/.test(e.className || '') && !/abandon|retour au titre|écran titre|Quitter la partie|☰|🔊|Sac plein/i.test(e.textContent || '')); if (el) { el.click(); return 'click ' + sel + ' «' + (el.textContent || '').trim().slice(0, 30) + '»'; } }
  const ptr = [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).cursor === 'pointer' && vis(e) && !e.closest('.topbar, header, .tb-relics, .tb-berries, .run-bar') && !/^tb-/.test(typeof e.className === 'string' ? e.className : '') && !/☰|🔊|📜|Deck \d/.test(e.textContent || '') && !e.querySelector('*[style*="cursor"]'));
  const leaf = ptr.filter((e) => !ptr.some((o) => o !== e && e.contains(o)));
  const pick2 = leaf.find((e) => !e.classList.contains('locked') && !e.classList.contains('done') && !e.classList.contains('disabled'));
  if (pick2) { pick2.click(); return 'ptr ' + (typeof pick2.className === 'string' ? pick2.className : pick2.tagName) + ' «' + (pick2.textContent || '').trim().slice(0, 25) + '»'; }
  return 'none';
});
let window_end = 0;
let desync = 0, fights = 0, lastSig = '', same = 0, cwA = 0, cwB = 0;
const log = [];
for (let s = 0; s < STEPS; s++) {
  if (process.env.REL && (s === 2 || s === 6)) for (const p of [A, B]) await p.evaluate(()=>{ const r = window.__run?.(); if (r && !r.relics.includes('copain-ball')) r.relics.push('copain-ball','lettre-coeur','love-ball','bonbon-coeur'); });
  if (CHEAT) await cheatBoth();
  const ra = await step(A).catch(e=>'ERR '+e.message.slice(0,80)); const rb = await step(B).catch(e=>'ERR '+e.message.slice(0,80));
  const evA = await A.evaluate(()=>window.__lastEvent||''), evB = await B.evaluate(()=>window.__lastEvent||'');
  if (evA && evB && (ra+rb).includes('event-choices')) log.push(`EVENTS ${evA === evB ? 'SAME' : 'DIFF'} ${evA} / ${evB}`);
  log.push(`${s} ${ra} | ${rb} ${await A.evaluate(()=>window.__test?.opts?.coop ? 'C' : '-')}${await B.evaluate(()=>window.__test?.opts?.coop ? 'C' : '-')}`);
  cwA = ra === 'combat-wait' ? cwA + 1 : 0; cwB = rb === 'combat-wait' ? cwB + 1 : 0;
  if (cwA >= 8 || cwB >= 8) { log.push('CW-STUCK'); log.push('A ' + await dbg(A)); log.push('B ' + await dbg(B)); await A.screenshot({path:'/tmp/fr/coop/cw-a.jpg',quality:50}); await B.screenshot({path:'/tmp/fr/coop/cw-b.jpg',quality:50}); break; }
  await sleep(/turn|enemy|partner/.test(ra+rb) ? 1300 : 600);
  const [sa, sb] = [await full(A).catch(()=>null), await full(B).catch(()=>null)];
  if (sa && sb && sa.partner !== '-' && sb.partner !== '-' && sa.phase === 'joueur' && sb.phase === 'joueur' && !/turn|enemy/.test(ra+rb)) {
    if (sa.enemies !== sb.enemies || sa.rng !== sb.rng || sa.active !== sb.active || sa.ko !== sb.ko || sa.me !== sb.partner) { desync++; log.push('DESYNC ' + JSON.stringify(sa) + ' VS ' + JSON.stringify(sb)); if (desync<3) { await A.screenshot({path:`/tmp/fr/coop/desync-a${desync}.jpg`,quality:50}); await B.screenshot({path:`/tmp/fr/coop/desync-b${desync}.jpg`,quality:50}); } }
  }
  const sig = (await A.evaluate(()=>document.body.innerText.slice(0,300))) + (await B.evaluate(()=>document.body.innerText.slice(0,300)));
  if (sig === lastSig) same++; else same = 0; lastSig = sig;
  if (same >= 12) { log.push('STUCK'); log.push('A ' + await dbg(A)); log.push('B ' + await dbg(B)); break; }
  const endA = await A.evaluate(()=>/\bEXP\b/.test(document.body.innerText) && /Victoire|Défaite|Fin/.test(document.body.innerText));
  const endB = await B.evaluate(()=>/\bEXP\b/.test(document.body.innerText) && /Victoire|Défaite|Fin/.test(document.body.innerText));
  if (endA && endB) { log.push('END'); break; }
  if (ra.startsWith('RECAP') && rb.startsWith('RECAP')) { log.push('BOTHRECAP'); console.log(ra); console.log(rb); break; }
  if (ra === 'RUNEND' && rb === 'RUNEND' && ++window_end > 20) { log.push('NO-RECAP'); break; }
}
await A.screenshot({path:'/tmp/fr/coop/smoke-a.jpg',quality:50}); await B.screenshot({path:'/tmp/fr/coop/smoke-b.jpg',quality:50});
const where = async (p) => p.evaluate(() => document.querySelector('.topbar')?.textContent?.replace(/\s+/g,' ').slice(0, 90) ?? '');
console.log('A:', await where(A)); console.log('B:', await where(B));
console.log('desync', desync, 'steps', log.length);
console.log(log.filter(l=>l.startsWith('EVENTS')).join('\n'));
const dump = async (p) => p.evaluate(()=>{ const sl = new URLSearchParams(location.search).get('slot'); const s = JSON.parse(localStorage.getItem('slaypokespyre-save-v1-' + sl)); return { exp: s.exp, runs: s.runs, history: (s.history||[]).map(h=>({c:h.character, v:h.victory, cleared:h.cleared, floor:h.floor, act:h.act, mode:h.mode, coopWith:h.coopWith, exp:h.exp})), stats: s.stats, ach: Object.keys(s.achievements||{}), album: (s.album||[]).map(a=>a.kind+(a.scene?':'+a.scene:'')+' '+a.title), playStats: s.playStats && { chars: s.playStats.chars, modes: s.playStats.modes, cards: Object.keys(s.playStats.cards).length, bosses: s.playStats.bosses }, completions: s.completions, characters: s.characters, soloRun: localStorage.getItem('slaypokespyre-run-v1-' + sl) }; });
console.log('SAVE A', JSON.stringify(await dump(A), null, 1));
console.log('SAVE B', JSON.stringify(await dump(B), null, 1)); console.log(log.slice(-15).join('\n'));
console.log('ERR', errs.slice(0,10).join('\n'));
const rc = async (p) => p.evaluate(()=>({ recap: !!document.querySelector('.coop-recap'), btn: !!document.querySelector('.coop-recap-btn'), txt: document.querySelector('.coop-recap-card')?.innerText.replace(/\s+/g,' ').slice(0,400) }));
await sleep(3000); console.log('RECAP A', JSON.stringify(await rc(A))); console.log('RECAP B', JSON.stringify(await rc(B)));
await A.screenshot({path:'/tmp/fr/coop/recap-a.jpg',quality:60}); await B.screenshot({path:'/tmp/fr/coop/recap-b.jpg',quality:60});
await b.close();

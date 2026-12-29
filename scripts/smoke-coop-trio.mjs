// Bot Multijoueur à N joueurs : chaque onglet joue la même run (votes, combats synchronisés, nœuds chacun de son côté).
import { setup, sleep, dbg } from './smoke-coop-lib.mjs';
const chars = (process.argv[2]||'riolu,caninos,vipelierre').split(',');
const STEPS = Number(process.argv[3]||300);
const CHEAT = process.argv[4] === 'cheat';
const { b, pages, errs } = await setup(chars);
const N = pages.length;
if (CHEAT) for (const p of pages) await p.evaluate(()=>{ window.__cheat = true; });
const cheatAll = async () => {
  const ok = await Promise.all(pages.map(p=>p.evaluate(()=>{ const v=window.__test, c=v?.combat, co=v?.opts?.coop; return !!(co && c.phase==='joueur' && !co.anim && !co.queue.length && c.cardsThisTurn === 0 && co.done.every(d=>!d) && document.querySelector('.combat:not(.rewarding) .end-turn')); })));
  if (ok.some(x=>!x)) return;
  for (const p of pages) await p.evaluate(()=>{ const v=window.__test, c=v.combat, co=v.opts.coop; for (const e of c.enemies) if (e.hp > 1) e.hp = 1; for (let j=0;j<co.n;j++) { const pl = co.ctxOf(j).player; if (pl) pl.hp = pl.maxHp; } });
};
const full = (p) => p.evaluate(()=>{ const v=window.__test; const c=v?.combat; if(!c) return null; const co=v.opts.coop; if(!co) return { solo:true, phase:c.phase };
  return { phase:c.phase, enemies:c.enemies.map(e=>`${e.hp}/${e.maxHp}b${e.block}`).join(' '), rng: JSON.stringify(c.rng.snapshot), hp: [...Array(co.n).keys()].map(j=>co.ctxOf(j)?.player?.hp ?? '-').join(','), ko: JSON.stringify(co.ko) }; });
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
let desync = 0, lastSig = '', same = 0;
const cw = pages.map(()=>0);
const log = [];
for (let s = 0; s < STEPS; s++) {
  if (CHEAT) await cheatAll();
  if (process.env.LEAVE && s === Number(process.env.LEAVE)) { await pages[2].close(); pages.pop(); log.push('C LEFT'); }
  if (process.env.DONE2) { const ok = await Promise.all(pages.map(p=>p.evaluate((MINACT)=>{ const co=window.__test?.opts?.coop; return !!(co && (window.__run?.()?.act ?? 1) >= MINACT && window.__test.combat.phase==='joueur' && !co.anim && co.done.every(d=>!d) && document.querySelector('.end-turn:not([disabled])')); }, Number(process.env.MINACT||1))));
    if (ok.every(Boolean)) { await pages[0].click('.end-turn'); await sleep(1200); await pages[1].click('.end-turn'); await sleep(1200); for (let i=0;i<N;i++) await pages[i].screenshot({path:`/tmp/fr/coop/done-${i}.jpg`,quality:70}); console.log('SHOT2'); break; } }
  if (process.env.MAPSHOT && !globalThis.__mapShot) { const v = await pages[0].evaluate(()=>document.querySelectorAll('.map-node .coop-vote-head').length); if (v >= 2) { globalThis.__mapShot = 1; await pages[0].screenshot({path:'/tmp/fr/coop/votes-0.jpg',quality:70}); console.log('MAPSHOT', await pages[0].evaluate(()=>[...document.querySelectorAll('.coop-vote-head')].map(i=>{const r=i.getBoundingClientRect(); return `${i.dataset.p}:${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)} nat=${i.naturalWidth} src=${i.src.slice(-30)}`;}).join(' | '))); } }
  if (process.env.EVSHOT && !globalThis.__evShot) { const v = await pages[0].evaluate(()=>document.querySelectorAll('.event-choices .coop-vote-head').length); if (v >= 2) { globalThis.__evShot = 1; await pages[0].screenshot({path:'/tmp/fr/coop/evvotes-0.jpg',quality:70}); console.log('EVSHOT', await pages[0].evaluate(()=>[...document.querySelectorAll('.coop-vote-head')].map(i=>{const r=i.getBoundingClientRect(); const top=document.elementFromPoint(r.x+r.width/2, r.y+r.height/2); const cs=getComputedStyle(i); return `${i.dataset.p}:${Math.round(r.x)},${Math.round(r.y)} top=${top?.className} op=${cs.opacity} vis=${cs.visibility} disp=${cs.display} anc=${[...Array(6)].reduce((a,_,k)=>{a.e=a.e?.parentElement; a.s.push(a.e?.className+':'+(a.e?getComputedStyle(a.e).opacity:'')); return a;},{e:i,s:[]}).s.join('>')}`;}).join(' | '))); } }
  const rs = [];
  for (const p of pages) rs.push(await step(p).catch(e=>'ERR '+e.message.slice(0,80)));
  const cs = []; for (const p of pages) cs.push(await p.evaluate(()=>window.__test?.opts?.coop ? 'C' : '-'));
  log.push(`${s} ${rs.join(' | ')} ${cs.join('')}`);
  if (process.env.SHOT && rs.some(r=>/^turn/.test(r))) { await sleep(9000); for (let i=0;i<N;i++) await pages[i].screenshot({path:`/tmp/fr/coop/c3-${i}.jpg`,quality:70}); console.log('SHOT'); break; }
  if (process.env.DONE && (await Promise.all(pages.map(p=>p.evaluate(()=>document.querySelectorAll('.coop-done').length)))).some(n=>n>=1)) { for (let i=0;i<N;i++) await pages[i].screenshot({path:`/tmp/fr/coop/done-${i}.jpg`,quality:70}); console.log('SHOT', rs.join(' | ')); break; }
  rs.forEach((r,i)=>{ cw[i] = r === 'combat-wait' ? cw[i]+1 : 0; });
  if (cw.some(x=>x>=8)) { log.push('CW-STUCK'); for (const p of pages) log.push(await dbg(p)); break; }
  await sleep(/turn|enemy|partner/.test(rs.join('')) ? 1300 : 600);
  const fs = []; for (const p of pages) fs.push(await full(p).catch(()=>null));
  if (fs.every(f=>f && !f.solo && f.phase === 'joueur') && !/turn|enemy/.test(rs.join(''))) {
    const k = (f) => f.enemies + '#' + f.rng + '#' + f.hp + '#' + f.ko;
    if (fs.some(f=>k(f) !== k(fs[0]))) { desync++; log.push('DESYNC ' + fs.map(f=>JSON.stringify(f)).join(' VS ')); if (desync<3) for (let i=0;i<pages.length;i++) await pages[i].screenshot({path:`/tmp/fr/coop/desync3-${i}-${desync}.jpg`,quality:50}); }
  }
  let sig = ''; for (const p of pages) sig += await p.evaluate(()=>document.body.innerText.slice(0,300));
  if (sig === lastSig) same++; else same = 0; lastSig = sig;
  if (same >= 12) { log.push('STUCK'); for (const p of pages) log.push(await dbg(p));
    const tr = []; for (const p of pages) tr.push(await p.evaluate(()=> (window.__test?.opts?.coop?.trace ?? []).filter(x=>!x.includes('ENEMIES'))));
    const n = Math.min(...tr.map(t=>t.length)); let first = -1;
    for (let i=0;i<Math.max(...tr.map(t=>t.length));i++) if (tr.some(t=>t[i] !== tr[0][i])) { first = i; break; }
    log.push('TRACE lens ' + tr.map(t=>t.length).join(',') + ' first diff ' + first);
    if (first >= 0) for (let i=Math.max(0,first-3); i<=first+1; i++) tr.forEach((t,j)=>log.push(`T${j}[${i}] ${t[i]}`));
    break; }
  if (rs.every(r=>r.startsWith('RECAP'))) { log.push('ALLRECAP'); rs.forEach(r=>console.log(r)); break; }
  if (rs.every(r=>r === 'RUNEND') && ++window_end > 25) { log.push('NO-RECAP'); break; }
}
for (let i=0;i<pages.length;i++) await pages[i].screenshot({path:`/tmp/fr/coop/trio-${i}.jpg`,quality:55});
console.log('desync', desync, 'steps', log.length);
const dump = async (p) => p.evaluate(()=>{ const sl = new URLSearchParams(location.search).get('slot'); const s = JSON.parse(localStorage.getItem('slaypokespyre-save-v1-' + sl)); return { runs: s.runs, history: (s.history||[]).map(h=>({c:h.character, v:h.victory, cleared:h.cleared, coopWith:h.coopWith})), ach: Object.keys(s.achievements||{}).filter(a=>a.startsWith('coop')) }; });
for (const p of pages) console.log('SAVE', JSON.stringify(await dump(p)));
console.log(log.slice(-40).join('\n'));
console.log('ERR', errs.slice(0,10).join('\n'));
await b.close();

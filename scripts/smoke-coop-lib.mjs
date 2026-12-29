import { chromium } from 'playwright-core';
export async function setup(chars=['riolu','caninos'], extra='') {
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
  const ctx=await b.newContext({viewport:{width:1600,height:900}});
  await ctx.addInitScript(()=>{ const sl = new URLSearchParams(location.search).get('slot'); const K = 'slaypokespyre-save-v1' + (sl ? '-' + sl : ''); if(!localStorage.getItem('slaypokespyre-run-v1-' + sl)) localStorage.setItem('slaypokespyre-run-v1-' + sl, JSON.stringify({ marker: 'RUN-SOLO-TEST' })); if(!localStorage.getItem(K)) localStorage.setItem(K, JSON.stringify({exp:{},runs:0,characters:['riolu','vipelierre','caninos','mew','cremy','zeraora','kangourex','quelorior','duo','mime','munja','zorua','evoli','brindibou','porygon']})); });
  const pages=[]; for (let i=0;i<chars.length;i++) pages.push(await ctx.newPage());
  const [A,B,C]=pages; const names=['A','B','C'];
  const errs=[]; pages.forEach((p,i)=>{ const n=names[i]; p.on('pageerror',e=>errs.push(n+': '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | '))); p.on('console',m=>{ if(m.type()==='error') errs.push(n+' console: '+m.text()); }); });
  const U='http://localhost:4173/?coop-test'+extra;
  for (let i=0;i<pages.length;i++) await pages[i].goto(U + '&slot=' + 'abc'[i]);
  await A.waitForTimeout(1500);
  for (const p of pages) await p.click('.t-coop');
  await A.waitForTimeout(400);
  await A.click('.coop-host'); await A.waitForTimeout(400);
  const code = await A.$eval('.coop-bigcode', e=>e.textContent.trim());
  for (const p of pages.slice(1)) { await p.fill('.coop-code', code); await p.click('.coop-join'); await A.waitForTimeout(900); }
  for (let i=0;i<pages.length;i++) { await pages[i].click(`.coop-mon[data-c=${chars[i]}]`); await A.waitForTimeout(300); }
  for (const p of [...pages.slice(1), A]) { await p.click('.coop-ready'); await A.waitForTimeout(400); }
  await A.click('.coop-launch'); await A.waitForTimeout(5500);
  return { b, A, B, C, pages, errs };
}
export const sleep = (ms) => new Promise(r=>setTimeout(r,ms));
/** Passe l'accueil de la Guilde (choix 1) */
export async function welcome(p) {
  await p.click('.map-node.node-start'); await p.waitForTimeout(900);
  const ch = await p.$('.event-choice, .choice'); if (ch) await ch.click(); await p.waitForTimeout(900);
  for (let k=0;k<4;k++){ const btn = await p.$('.event-continue, .btn.primary, .continue'); if (!btn || await p.$('.map-canvas')) break; await btn.click(); await p.waitForTimeout(700); }
}
export async function state(p) {
  return p.evaluate(()=>{ const v=window.__test; const c=v?.combat; if(!c) return null; return { phase:c.phase, turn:c.turn, enemies:c.enemies.map(e=>`${e.id}:${e.hp}/${e.maxHp}b${e.block}`).join(' '), me:`${c.player.character}:${c.player.hp}/${c.player.maxHp}b${c.player.block}e${c.player.energy}`, hand:c.hand.length, rng: c.rng.snapshot ?? c.rng.state }; });
}
export async function full(p) {
  return p.evaluate(()=>{ const v=window.__test; const c=v?.combat; if(!c) return null; const co=v.opts.coop; const pf=co?.partnerFighter?.();
    return { phase:c.phase, enemies:c.enemies.map(e=>`${e.hp}/${e.maxHp}b${e.block}`).join(' '), me:`${c.player.hp}b${c.player.block}`, partner: pf?`${pf.hp}b${pf.block}`:'-', rng: JSON.stringify(c.rng.snapshot), active: co?.active, ko: JSON.stringify(co?.ko) }; });
}
/** Joue toutes les cartes jouables puis finit le tour (si c'est son tour). */
export async function playTurn(p) {
  return p.evaluate(async()=>{ const v=window.__test; const c=v.combat; const co=v.opts.coop; if(!co.myTurn()) return 'pas mon tour';
    let n=0; for (let k=0;k<12;k++){ const card=c.hand.find(x=>c.canPlay(x)); if(!card) break; const t=c.aliveEnemies()[0]?.uid; v.tryPlay(card.uid,t); n++; await new Promise(r=>setTimeout(r,450)); if(c.phase!=='joueur') break; if (c.pendingPick||c.pendingChoice) break; }
    await v.endTurn(); return 'joué '+n; });
}
export async function dbg(p) {
  return p.evaluate(()=>{ const v=window.__test; const c=v?.combat; if(!c) return 'no combat'; const co=v.opts.coop;
    return JSON.stringify({ phase:c.phase, busy:v.busy, my:co?.myTurn(), active:co?.active, loaded:co?.loaded, anim:co?.anim, pumping: co?.pumping, q: co?.queue?.length, pendingChoice: !!c.pendingChoice, pendingPick: !!c.pendingPick, pendingTag: !!c.pendingTag, pendingTop: !!c.pendingTop, pendingType: !!c.pendingType, capsule: !!c.pendingCapsule, hand: c.hand.map(k=>k.defId).join(','), hasCoop: !!co, linkDead: window.__coopLink?.dead, solo: !co, pendingPickObj: c.pendingPick, pendingChoiceObj: c.pendingChoice && JSON.stringify(c.pendingChoice).slice(0,200), energy: c.player.energy, done: co?.done, ko: co?.ko, endSent: co?.endSent, hps: co ? [...Array(co.n).keys()].map(j=>co.ctxOf(j)?.player?.hp) : null, me: window.__coopLink?.me }); });
}

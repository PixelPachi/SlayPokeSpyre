// Test de fumée dans le navigateur : joue chaque personnage dans chaque mode via l'interface (clics), et relève les erreurs JS et les écrans bloqués.
// Usage : npm run build && npx vite preview --port 4173, puis node scripts/smoke-ui.mjs riolu,cremy ascension,rush,tournoi,nuit 80   (mode+skin : ascension+wagashi)
import { chromium } from 'playwright-core';
const CHARS = (process.argv[2] || 'riolu').split(',');
const MODES = (process.argv[3] || 'ascension').split(',');
const STEPS = Number(process.argv[4] || 60);
const Q = { ascension: '', rush: '&bossrush', tournoi: '&tournoi', nuit: '&nuit' };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const results = [];
async function one(ch, mode) {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200) + ' @ ' + (e.stack || '').split('\n')[1]?.trim()));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 200)); });
  const log = [];
  try {
    const [mbase, mskin] = mode.split('+'); await p.goto(`http://localhost:4173/?tous${Q[mbase]}${mskin ? `&skin=${mskin}` : ''}&seed=SMOKE-${ch}-${mode}`); await p.waitForTimeout(1200);
    for (let k = 0; k < 4 && !(await p.$(`.roster[data-id=${ch}]`)); k++) { await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /▼|⌄|↓/.test(x.textContent)); b?.click(); }); await p.waitForTimeout(500); }
    await p.click(`.roster[data-id=${ch}]`); await p.waitForTimeout(300);
    await p.click('.btn.primary.start'); await p.waitForTimeout(3500);
    let last = '', same = 0, fights = 0;
    for (let s = 0; s < STEPS; s++) {
      const r = await p.evaluate(async () => {
        const vis = (e) => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.width > 2 && r.height > 2 && st.visibility !== 'hidden' && st.display !== 'none' && !e.disabled && !e.closest('[disabled]'); };
        const sig = () => (document.querySelector('#app, body').innerText || '').slice(0, 300) + document.querySelectorAll('button').length;
        const t = window.__test;
        const pick = document.querySelector('.card-choice [data-pick], .pick-choice [data-pick]');
        if (pick && vis(pick)) { pick.click(); return 'pick'; }
        const combat = document.querySelector('.combat:not(.rewarding) .end-turn');
        if (combat && t && t.combat && t.combat.phase === 'joueur') {
          const c = t.combat;
          if (c.pendingPick) { const el = document.querySelector('[data-pick], .pick-card, .pickable'); if (el) { el.click(); return 'pendingPick'; } }
          for (const e of c.enemies) if (e.hp > 8) e.hp = Math.min(e.hp, 8);
          c.player.hp = c.player.maxHp;
          let n = 0;
          for (const k of [...c.hand]) { if (n > 3 || c.phase !== 'joueur' || c.pendingChoice || c.pendingPick || c.pendingTag || c.pendingTop || c.pendingType) break; try { if (c.canPlay(k)) { const tgt = c.aliveEnemies()[0]; c.playCard(k.uid, tgt?.uid); n++; } } catch (e) { return 'ERR play ' + e.message; } }
          try { t.refresh ? t.refresh() : t.render?.(); } catch (e) { return 'ERR render ' + e.message; }
          await new Promise((r) => setTimeout(r, 300));
          const et = document.querySelector('.end-turn'); if (et && !et.disabled && c.phase === 'joueur' && !c.pendingChoice && !c.pendingPick) { et.click(); return 'turn'; }
          return 'combat-wait';
        }
        if (document.querySelector('.combat:not(.rewarding)') && t && t.combat && t.combat.phase === 'ennemi') return 'enemy';
        const sels = ['.relic-pick', '.pool-pick', '.relic-choice-row button', '.loot-panel button:not(.taken)', '.loot-list > *:not(.taken)', '.eevee-opt', '.event-choices button.choice', '.map-node.available', '.tn-go', '.rush-draft-ok', '.btn.primary.go', '.btn.go-on', '.btn.skip-cards', '.steal-skip', '.btn.skip', '.leave-p', '.btn.primary.leave', '.btn.leave', '.leave-chest', '.keep-ok', '.cer-ok', '.btn.primary', '.choice', '.btn'];
        for (const sel of sels) { const el = [...document.querySelectorAll(sel)].find((e) => vis(e) && !/^tb-|danger|attack-kecleon/.test(e.className || '') && !/abandon|retour au titre|écran titre|☰|🔊|Sac plein/i.test(e.textContent || '')); if (el) { el.click(); return 'click ' + sel + ' «' + (el.textContent || '').trim().slice(0, 30) + '»'; } }
        const ptr = [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).cursor === 'pointer' && vis(e) && !e.closest('.topbar, header, .tb-relics, .tb-berries, .run-bar') && !/^tb-/.test(typeof e.className === 'string' ? e.className : '') && !/☰|🔊|📜|Deck \d/.test(e.textContent || '') && !e.querySelector('*[style*="cursor"]'));
        const leaf = ptr.filter((e) => !ptr.some((o) => o !== e && e.contains(o)));
        const pick2 = leaf.find((e) => !e.classList.contains('locked') && !e.classList.contains('done') && !e.classList.contains('disabled'));
        if (pick2) { pick2.click(); return 'ptr ' + (typeof pick2.className === 'string' ? pick2.className : pick2.tagName) + ' «' + (pick2.textContent || '').trim().slice(0, 25) + '»'; }
        return 'none ' + sig().slice(0, 80);
      });
      log.push(r);
      if (r === 'turn') fights++;
      await p.waitForTimeout(r === 'turn' || r === 'enemy' ? 1800 : 700);
      const sig = await p.evaluate(() => (document.body.innerText || '').slice(0, 400));
      if (sig === last && !['turn', 'enemy', 'combat-wait'].includes(r)) same++; else same = 0;
      last = sig;
      if (same >= 6) { log.push('STUCK'); await p.screenshot({ path: `/tmp/smoke/stuck-${ch}-${mode}.jpg`, quality: 60 }); break; }
      if (/Victoire|Défaite|Fin de la run|Résultats/.test(sig) && s > 10 && /\bEXP\b/.test(sig)) { log.push('END'); break; }
    }
    await p.screenshot({ path: `/tmp/smoke/end-${ch}-${mode}.jpg`, quality: 55 });
    const where = await p.evaluate(() => document.querySelector('.tb-floor, .topbar')?.textContent?.slice(0, 80) ?? '');
    results.push({ ch, mode, errs, steps: log.length, turns: log.filter((x) => x === 'turn').length, stuck: log.includes('STUCK'), where, tail: log.slice(-4) });
  } catch (e) { results.push({ ch, mode, errs: [...errs, 'SCRIPT ' + e.message.slice(0, 150)], tail: log.slice(-4) }); await p.screenshot({ path: `/tmp/smoke/err-${ch}-${mode}.jpg`, quality: 60 }).catch(() => {}); }
  await p.close();
}
const jobs = []; for (const m of MODES) for (const c of CHARS) jobs.push([c, m]);
const CONC = Number(process.env.CONC || 3);
await Promise.all(Array.from({ length: CONC }, async () => { while (jobs.length) { const [c, m] = jobs.shift(); await one(c, m); const r = results.at(-1); console.log(`${r.ch}/${r.mode}: ${r.errs.length ? 'ERREURS ' + r.errs.join(' || ') : 'ok'} ${r.stuck ? 'BLOQUÉ' : ''} tours=${r.turns} étapes=${r.steps} | ${r.where} | ${JSON.stringify(r.tail)}`); } }));
await b.close();

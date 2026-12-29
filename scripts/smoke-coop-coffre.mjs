import { setup, sleep } from './smoke-coop-lib.mjs';
const { b, pages, errs } = await setup(['riolu','caninos','zorua']);
await sleep(1500);
const res = [];
for (let row = 1; row <= 8; row++) {
  for (const p of pages) await p.evaluate((row)=>{ const r=window.__run(); let pos=null; for (let col=0; col<8; col++) if (r.nodeAt(row,col)) { pos={row,col}; break; } if (!pos) return; r.pos=pos; window.__coopGo('coffre'); }, row);
  await sleep(1500);
  // le 1er ouvre, le 2e clique « Le laisser », le 3e ouvre
  await pages[0].click('.shop-keeper').catch(()=>{}); await sleep(300);
  await pages[1].click('.leave-chest').catch(()=>{}); await sleep(300);
  await pages[2].click('.shop-keeper').catch(()=>{}); await sleep(7000);
  const st = [];
  for (const p of pages) st.push(await p.evaluate(()=>{ const t=window.__test; const c=t?.combat; if (c && document.querySelector('.combat') && c.phase!=='victoire') return 'COMBAT ' + c.enemies.map(e=>e.id+':'+e.hp+'/'+e.maxHp).join(',') + (t.opts.coop ? ' coop' : ' SOLO'); return (document.querySelector('.node-title, h1')?.textContent ?? '?').slice(0,40); }));
  console.log('row', row, JSON.stringify(st));
  res.push(st);
  if (st.some(x=>x.startsWith('COMBAT'))) {
    await pages[0].screenshot({path:'/tmp/fr/coop/chest-fight.jpg',quality:60});
    // finir le combat : 1 PV aux ennemis puis tout le monde joue une attaque
    for (const p of pages) await p.evaluate(()=>{ const c=window.__test.combat; for (const e of c.enemies) e.hp=1; });
    for (const p of pages) { await p.evaluate(()=>{ const c=window.__test.combat; const k=c.hand.find(x=>c.def(x).category==='attaque' && c.canPlay(x)); if (k) c.play(k.uid, c.aliveEnemies()[0]?.uid); }); await sleep(1500); }
    await sleep(4000);
    for (const p of pages) console.log(' after', await p.evaluate(()=>(document.querySelector('.loot-panel h1, h1, .node-title')?.textContent ?? '?').slice(0,60)));
    break;
  }
}
console.log('ERR', errs.join('\n'));
await b.close();

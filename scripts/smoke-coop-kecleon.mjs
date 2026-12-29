import { setup, sleep } from './smoke-coop-lib.mjs';
const chars = (process.argv[2]||'riolu,caninos,vipelierre').split(',');
const answers = (process.argv[3]||'yes,no').split(',');
const { b, pages, errs } = await setup(chars);
await sleep(1500);
// tous au marché
for (const p of pages) await p.evaluate(()=>{ const r=window.__run(); for (let row=1; row<r.map.length; row++) for (let col=0; col<8; col++) if (r.nodeAt(row,col) && !r.pos) r.pos={row,col}; window.__coopGo('boutique'); });
await sleep(1500);
const A = pages[0];
await A.screenshot({path:'/tmp/fr/coop/shop.jpg',quality:60}); await A.click('.attack-kecleon',{force:true}); await sleep(200); await A.click('.attack-kecleon',{force:true});
await sleep(1200);
for (const p of pages) console.log('STATE', await p.evaluate(()=>[document.querySelector('.kec-vote')?.innerText, document.querySelector('.toast')?.textContent, document.querySelector('.attack-kecleon')?.textContent, !!document.querySelector('.shop-screen')].join(' | ')));
for (let i=1;i<pages.length;i++) {
  const p = pages[i];
  const txt = await p.evaluate(()=>document.querySelector('.kec-vote')?.innerText.replace(/\s+/g,' '));
  console.log('popup', i, txt);
  if (i===1) await p.screenshot({path:'/tmp/fr/coop/kec-popup.jpg',quality:65});
  await p.click(answers[i-1]==='yes' ? '.kec-yes' : '.kec-no');
  await sleep(500);
}
await sleep(6000);
for (const p of pages) console.log(await p.evaluate(()=>{ const t=window.__test; return JSON.stringify({ combat: !!t?.combat && document.querySelector('.combat') ? t.combat.enemies.map(e=>e.id+':'+e.hp+'/'+e.maxHp).join(' ') : null, coop: !!t?.opts?.coop, shop: !!document.querySelector('.shop-screen'), attackBtn: !!document.querySelector('.attack-kecleon'), toast: document.querySelector('.toast')?.textContent }); }));
await A.screenshot({path:'/tmp/fr/coop/kec-a.jpg',quality:60});
console.log('ERR', errs.join('\n'));
await b.close();

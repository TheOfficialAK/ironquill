// temporary: the realm map round Merchants' Rise where it stands now, by day, at the iPhone 16 Pro's size
const port = process.argv[2];
(async () => { const { chromium } = require('playwright'), b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3500);
  for (const [n, z] of [['near', 2.2], ['wide', 1.3]]){ const r = await p.evaluate(async z => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild, M0 = await import('/src/sim/realm.js');
      for (let s = 1; s < 400; s++){ g.realm.seed = s; if (M0.weatherAt(g).k === 'clear') break; }
      g.clock = (Math.floor(g.clock/1800) + 1)*1800 + 11*75; q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(2500); q.setSpeed(0); q.hud.arrived = null; q.hud.banner = null; const m = q.realmMap; m.follow = false; m.glide = null; if (m.clouds) m.clouds.length = 0; m.focus(3150, 1760); q.zoom(z, 'realm'); await wait(9000); return {cam: m.cam, zoom: m.zoom}; }, z);
    console.log('map', n, JSON.stringify(r)); console.log(`IMG ${n} ` + (await p.screenshot({type: 'jpeg', quality: 72})).toString('base64')); }
  console.log('page errors', errs.length, errs.slice(0, 3).join('|')); await b.close(); })().catch(e => console.log('probe', e.stack));

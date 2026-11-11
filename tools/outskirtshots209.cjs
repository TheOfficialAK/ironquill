// The fen's and the Cinder Reach's working country round their towns (iq-m5-209, view/outskirts209.js): each fen and Cinder
// place opened at noon on a clear day, the camera on its outskirts' busiest stretch (worked out from the layout with the
// dressing on, so a before and an after look at the same ground), at phone size. D209=0: the dressing off (the town before).
// Usage: node tools/outskirtshots209.cjs <outdir> [prefix] [port] [places] [zoom]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/outskirts209', PRE = process.argv[3] || 'after', PORT = process.argv[4] || '8803', ONLY = process.argv[5] ? process.argv[5].split(',') : ['reedmarsh', 'fenwick', 'cinderhold', 'ashby'], Z = +(process.argv[6] || 1.4);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(2000);
  const cams = await p.evaluate(async ({ids, off}) => { const q = window.__iq, R = await import('/src/sim/realm.js'), O = await import('/src/view/outskirts209.js'), CM = await import('/src/view/citymap.js'), cams = {};
    q.hud.modal = null; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    for (const id of ids){ O.OUTSKIRTS209.on = true; const L = CM.buildCity(id), P = (L.outskirts || {pieces: []}).pieces; let best = null, bn = -1;
      for (const [, x, y] of P){ const e = Math.min(x, y, L.d.W - x, L.d.H - y), n = P.filter(([, a, b2]) => Math.hypot(a - x, b2 - y) < 9).length + Math.min(e, 10)*.5; if (n > bn){ bn = n; best = [x + 1, y + 1]; } } if (best){ const dx = L.d.W/2 - best[0], dy = L.d.H/2 - best[1], dl = Math.hypot(dx, dy) || 1; best = [best[0] + dx/dl*7, best[1] + dy/dl*7]; } cams[id] = best; }      // (then a few cells in, towards the town)      // (the busiest stretch, a little away from the map's edge)
    O.OUTSKIRTS209.on = !off; q.setSpeed(1); return cams; }, {ids: ONLY, off: process.env.D209 === '0'});
  for (const id of ONLY){ if (!cams[id]) { console.log(id, 'no outskirts laid'); continue; }
    const r = await p.evaluate(async ({id, cam, Z}) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild, D = 1800; g.clock = (Math.floor(g.clock/D) + 1)*D + 11*D/24; q.advance(1);
      q.hud.watchScene = false; q.hud.open({k: 'town', place: id}); for (let i = 0; i < 160 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === id); i++) await wait(250); await wait(1500); q.hud.modal = {k: 'town', place: id};
      q.town.cam = cam; q.zoom(Z, 'town'); await wait(1200); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(600); return 'ok'; }, {id, cam: cams[id], Z});
    await p.screenshot({path: `${OUT}/${PRE}-${id}-outskirts.png`}); console.log(id, r, cams[id]); }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

// Screenshots of the ground (grass, roads, dungeon stone, town streets, the realm map's roads) for before/after checks
// of view/ground.js. Needs the local server (python3 -m http.server 8766) and Playwright.
// Usage: node tools/groundshots.cjs <outdir> [prefix] [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/ground', PRE = process.argv[3] || 'after', PORT = process.argv[4] || '8766';
const SHOTS = [
  ['scene-woods', `await q.testScene('ambush'); q.hud.watchScene = true; q.hud.modal = null; q.zoom(1.6, 'scene'); await wait(1800);`],
  ['scene-crossroads', `await q.testScene('hanged', 0); q.hud.watchScene = true; q.hud.modal = null; q.advance(14); await wait(1800);`],
  ['scene-ford', `await q.testScene('ford'); q.hud.watchScene = true; q.hud.modal = null; q.advance(12); await wait(1800);`],
  ['scene-bridge', `await q.testScene('ferryman'); q.hud.watchScene = true; q.hud.modal = null; q.advance(12); await wait(1800);`],
  ['scene-fen', `await q.testScene('wisps'); q.hud.watchScene = true; q.hud.modal = null; q.advance(8); await wait(1800);`],
  ['scene-farm', `await q.testScene('wedding'); q.hud.watchScene = true; q.hud.modal = null; q.advance(6); q.zoom(1.6, 'scene'); await wait(1800);`],
  ['scene-camp', `await q.testScene('rivalcamp'); q.hud.watchScene = true; q.hud.modal = null; await wait(1800);`],
  ['scene-road-zoom', `await q.testScene('pedlar'); q.hud.watchScene = true; q.hud.modal = null; q.zoom(3, 'scene'); await wait(2200);`],
  ['dungeon', `q.hud.watchScene = false; q.testRun({seed: 4242, site: 'palewatch'}); q.step(260); q.hud.modal = null; q.zoom(1.6, 'run'); await wait(1500);`],
  ['dungeon-zoom', `q.zoom(3, 'run'); await wait(1500);`],
  ['dungeon-2', `q.testRun({seed: 777, site: 'sexton'}); q.step(500); q.hud.modal = null; q.zoom(1.6, 'run'); await wait(1500);`],
  ['town', `q.hud.open({k: 'town'}); await wait(4000); q.zoom(1.6, 'town'); q.hud.modal = {k: 'town'}; await wait(1200);`],
  ['village', `q.hud.open({k: 'town', place: 'millbrook'}); await wait(5000); q.zoom(1.6, 'town'); await wait(1200);`],
  ['capital', `q.hud.open({k: 'town', place: 'highmoor'}); await wait(7000); q.zoom(1, 'town'); await wait(1500);`],
  ['hall', `q.hud.open({k: 'hallmap'}); q.zoom(1.6, 'hall'); await wait(2500);`],
  ['realm', `q.hud.open({k: 'realm'}); q.realm.setZoom(4); await wait(1500);`],
  ['realm-2', `q.realm.setZoom(3); q.realm.cam = [q.realm.cam[0] + 120, q.realm.cam[1] + 60]; q.realm.follow = false; await wait(1200);`],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  // the same clear day for every shot (the weather follows the realm's seed), and GROUND=off for the old tiles
  await p.evaluate(async off => { const q = window.__iq, R = await import('/src/sim/realm.js'), G = await import('/src/view/ground.js'); G.GROUND.on = !off;
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear' && R.weatherAt(g, R.dayNo ? R.dayNo(g) + 1 : undefined).k === 'clear') break; } }, process.env.GROUND === 'off');
  for (const [name, js] of SHOTS){
    try {
      const t = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); const t0 = performance.now();
        await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); return performance.now() - t0; }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok', Math.round(t) + ' ms');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  const stats = await p.evaluate(() => globalThis.__IQ_GROUND || null); if (stats) console.log(JSON.stringify(stats));
  if (errs.length) console.log('page errors:', errs.slice(0, 10));
  await b.close();
})();

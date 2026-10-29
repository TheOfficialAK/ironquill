// The same moment drawn with the painted ground (view/ground.js) and with the old tiles, one page, one game state:
// a dungeon floor and the capital. Anything that differs between the two shots is the ground's doing.
// Needs the local server (python3 -m http.server 8766) and Playwright. Usage: node tools/groundab.cjs <outdir> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/ground', PORT = process.argv[3] || '8766';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  const both = async name => { for (const on of [true, false]){ await p.evaluate(async on => { const G = await import('/src/view/ground.js'); G.GROUND.on = on; }, on); await p.waitForTimeout(800);
    await p.screenshot({path: `${OUT}/ab-${on ? 'after' : 'before'}-${name}.png`}); } await p.evaluate(async () => { const G = await import('/src/view/ground.js'); G.GROUND.on = true; }); };
  await p.evaluate(() => { const q = window.__iq; q.hud.watchScene = false; q.testRun({seed: 4242, site: 'palewatch'}); q.step(260); q.hud.modal = null; q.zoom(1.6, 'run'); }); await p.waitForTimeout(2500);
  console.log('dungeon weather', await p.evaluate(() => JSON.stringify(window.__iq.run && window.__iq.run.ropts && window.__iq.run.ropts.wx || null)));
  await both('dungeon');
  await p.evaluate(() => window.__iq.hud.open({k: 'town', place: 'highmoor'})); await p.waitForTimeout(7000); await p.evaluate(() => window.__iq.zoom(1, 'town')); await p.waitForTimeout(1500);
  await both('capital');
  await b.close();
})();

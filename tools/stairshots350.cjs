// A broad stair (d.stairsW > 1) at the usual zoom and 2x (iq-m5-350). Usage: node tools/stairshots350.cjs <outdir> [port] [prefix]
const { chromium } = require('playwright');
const OUT = process.argv[2], PORT = process.argv[3] || '19350', PRE = process.argv[4] || '';
(async () => { require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const info = await p.evaluate(async () => { const q = window.__iq; let got = null;
    for (const site of ['blackpyre', 'kingsgrave', 'mirefane', 'hollowkings']) for (let seed = 1; seed <= 12 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; q.testRun({seed: seed*101, site}); const d = q.run.d; if (d.stairs && (d.stairsW || 1) > 1) got = {site, seed, w: d.stairsW}; }
    const run = q.run, d = run.d, [sx, sy] = d.stairs; for (let y = 0; y < d.H; y++) for (let x = 0; x < d.W; x++) if (Math.hypot(x - sx, y - sy) < 9) run.explored[y*d.W + x] = 1;
    run.cam = [sx + 1, sy]; q.setSpeed(0); q.hud.modal = null; return got; });
  for (const z of [1, 2]){ await p.evaluate(z => { const q = window.__iq; q.zoom(z, 'run'); q.run.cam = [q.run.d.stairs[0] + 1, q.run.d.stairs[1]]; }, z); await p.waitForTimeout(3000); await p.screenshot({path: `${OUT}/${PRE}stairs-z${z}.png`}); }
  console.log(JSON.stringify(info)); await b.close(); })();

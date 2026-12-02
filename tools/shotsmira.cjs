// Mira from the user's sheet (tools/art/mira355.py) in a real fight: Wren's party in the Pale Watch until Mira's stoop (the
// sim's founder event 'dive'), then three frames of it. Serve the folder first. Usage: node tools/shotsmira.cjs <outdir> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/mira', PORT = process.argv[3] || '8765';
(async () => { require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; q.hud.catchUp = null; });
  let got = null;
  for (const seed of [321, 322, 323, 324, 325, 326]){
    got = await p.evaluate(seed => { const q = window.__iq, r = q.testRun({site: 'palewatch', seed}); q.hud.modal = null;
      for (let k = 0; k < 30000 && !r.result; k++){ q.step(1); if ((r.events || []).some(e => e.type === 'founder' && e.m === 'dive')) return seed; } return null; }, seed);
    if (got) break; }
  if (!got){ console.log('no dive found'); await b.close(); return; }
  await p.evaluate(() => { const q = window.__iq; q.zoom(3, 'run'); q.setSpeed(1); });
  let n = 0;
  for (let k = 0; k < 40 && n < 3; k++){ await p.waitForTimeout(40); const st = await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); const M = await import('/src/view/mira.js'); const w = q.run.heroes.find(h => h.name === 'Wren'); return M.miraPose ? M.miraPose(w) : null; });
    if (st === 'stoop'){ await p.screenshot({path: `${OUT}/dive${++n}.png`}); }
    await p.evaluate(() => window.__iq.setSpeed(1)); }
  console.log('stoop frames', n);
  await p.waitForTimeout(1500); await p.evaluate(() => window.__iq.setSpeed(0)); await p.screenshot({path: `${OUT}/circling.png`});
  console.log('seed', got, errs.length ? 'errors:\n' + errs.slice(0, 6).join('\n') : 'no page errors'); await b.close(); })();

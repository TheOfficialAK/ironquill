// The crypt floors' flat pieces as drawn (iq-m5-321; the user, 18 Nov, in the Kingsroad Catacomb: "are the 2 squares on the
// floor meant to look like steps going down or something? it's a repeated design of something"): a crypt's floor shown whole
// at a fixed zoom with every room seen, the camera on its busiest stretch of flat pieces; each shot twice from the same frame
// when BEFORE=1 is set by the caller with an older tree. node tools/cryptfloor321.cjs <dir> [port] [site] [seeds] [zoom]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/cryptfloor', PORT = process.argv[3] || '19682', SITE = process.argv[4] || 'kingsroad', SEEDS = (process.argv[5] || '707,808,909').split(',').map(Number), Z = +(process.argv[6] || 1.6);
(async () => { require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2})).newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.advance(1); });
  /* a flooded passage (the flood puzzle's deep water, view/puzzleart.js drawDeepWater) in a crypt: the first seed of many
     whose floor has one, the camera on it */
  const r = await p.evaluate(async ([site, Z]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.modal = null; q.guild.realm.trip = null;
    for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = Math.max(h.lv || 1, 30); }
    for (let seed = 1; seed < 400; seed++){ q.testRun({seed, site, weather: {k: 'flood'}, pzAvoid: []}); const run = q.run, d = run.d, P = (d.puzzles || []).find(p => p.look === 'water' || p.kind === 'flood'); if (!P) continue;
      for (let k = 0; k < 200 && run.t < 1; k++) q.step(4); if (run.explored) run.explored.fill(1);
      const cs = P.cells.map(i => [i % d.W, (i/d.W) | 0]), cx = cs.reduce((a, c) => a + c[0], 0)/cs.length, cy = cs.reduce((a, c) => a + c[1], 0)/cs.length;
      { const dry = []; for (let r2 = Math.floor(cy) - 3; r2 <= Math.floor(cy) + 3; r2++) for (let c2 = Math.floor(cx) - 3; c2 <= Math.floor(cx) + 3; c2++){ const i = r2*d.W + c2; if (d.tiles[i] === 1 && !P.cells.includes(i)) dry.push([c2, r2, Math.hypot(c2 - cx, r2 - cy)]); }
        dry.sort((a, b) => a[2] - b[2]); run.heroes.forEach((h, k) => { const q2 = dry[Math.min(dry.length - 1, 2 + k*2)]; if (q2){ h.x = h.px = q2[0] + .5; h.y = h.py = q2[1] + .5; } }); }      /* (the party beside it, for its torchlight) */
      run.cam = [cx + .5, cy + .5]; q.view.cam = null; q.hud.banner = null; q.setSpeed(0); q.zoom(Z, 'run'); await wait(1800); return {seed, cells: cs.length, kind: P.kind, look: P.look, where: run.where && run.where.kind}; }
    return null; }, [SITE, Z]);
  console.log('flood', JSON.stringify(r)); await p.screenshot({path: `${OUT}/${SITE}_flood.png`});
  await b.close(); })();

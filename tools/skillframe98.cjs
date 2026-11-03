// Whole frames of a dungeon fight with sixteen grand casts in flight (four heroes, four rare and rank 5 skills each, at
// set moments), drawn and flushed nine times, the quickest kept (a busy machine's noise falls away), against the same
// frame with none: the casts' own cost a frame, raster included (iq-m5-098). Usage: node tools/skillframe98.cjs <port>
const { chromium } = require('playwright');
const PORT = process.argv[2];
(async () => { const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3}), p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; const run = q.testRun({seed: 31, site: 'palewatch', weather: null}); q.setSpeed(0); q.zoom(.64, 'run');
    const v = q.view, S0 = await import('/src/sim/skills.js'), SF = await import('/src/view/skillfx.js'), H = run.heroes, f0 = run.foes.filter(f => f.alive && f.kind !== 'cage');
    const SETS = [['knight', ['k_titan', 'k_rampart', 'k_quake', 'k_whirl']], ['mage', ['m_sky', 'm_bsun', 'm_meteor', 'm_storm']], ['cleric', ['c_miracle', 'c_choir', 'c_ground', 'c_mend']], ['bard', ['v_finale', 'v_chorus', 'v_mirth', 'v_anthem']]];
    const cx = H[0].x, cy = H[0].y; H.forEach((h, i) => { h.cls = SETS[i][0]; h.x = h.px = cx + (i % 2)*.9 - .4; h.y = h.py = cy + (i >> 1)*.9 - .4; h.alive = true; h.downed = false; });
    f0.slice(0, 4).forEach((f, i) => { f.x = f.px = cx + 2.4 + (i % 2)*.7; f.y = f.py = cy - .8 + i*.6; f.aware = true; }); run.cam = [cx + 1, cy]; run.inFight = true;
    await new Promise(r => setTimeout(r, 500));
    const canv = document.getElementById('screen'), wc = [...document.querySelectorAll('canvas')]; const W = document.createElement('canvas'); W.width = 402*3; W.height = 874*3; const g = W.getContext('2d');
    const casts = []; SETS.forEach(([, ids], i) => ids.forEach((sid, j) => { const h = H[i], T = f0[j % f0.length]; const ev = {type: 'skill', id: h.id, name: 'x', sid, x: h.x, y: h.y, tx: T.x, ty: T.y}; casts.push(ev); }));
    const time = withFx => { let best = 1e9; for (let rep = 0; rep < 9; rep++){ v.fx = []; if (withFx){ run.events = casts.slice(); v.ingest(run); run.events = []; v.fx.forEach((f, i) => { f.t = f.life*((i % 4) + 1)/5; }); }
        const t0 = performance.now(); v.draw(g, run, 1, 3.3); g.getImageData(0, 0, 1, 1); best = Math.min(best, performance.now() - t0); } return best; };
    const out = []; for (let k2 = 0; k2 < 3; k2++) out.push([time(false), time(true)]); return out; });
  for (const [a, b2] of r) console.log(PORT, 'frame (min of 9) no casts', a.toFixed(2), 'ms; sixteen casts', b2.toFixed(2), 'ms; their cost', (b2 - a).toFixed(2), 'ms'); await b.close(); })();

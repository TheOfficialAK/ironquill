// Depth everywhere (30 Oct): screenshots of every surface by day (clear weather) and at night, at phone size (402x874
// at 2x), and what the world view's draw costs in each (ms a frame: mean, 95th percentile, worst over about 2 s).
// Before/after: serve each tree on its own port and run this against both. Needs Playwright and a local server
// (python3 -m http.server 8881). Usage: node tools/depthshots.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/depth', PRE = process.argv[3] || 'depth', PORT = process.argv[4] || process.env.PORT || '8881', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
// the clock to a fresh day at an hour, its weather clear
const clear = hour => `{ const g = q.guild, D = 1800, R = await import('/src/sim/realm.js'); g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour}*D/24; q.advance(1);
  for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } }`;
const hall = (tier, rank, cam, z, hour) => `const g = q.guild; for (const id of ${JSON.stringify(ROOMS)}) g.rooms[id] = ${tier}; g.realm.rank = '${rank}'; g.project = null; ${clear(hour)}
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(600); q.hall.cam = ${JSON.stringify(cam)}; q.zoom(${z}, 'hall'); await wait(2600);`;
const town = (place, hour, z, cam) => `${clear(hour)} q.hud.watchScene = false; q.hud.open({k: 'town'${place ? `, place: '${place}'` : ''}}); await wait(${place ? 7000 : 4500}); q.zoom(${z}, 'town'); q.hud.modal = {k: 'town'${place ? `, place: '${place}'` : ''}};
  ${cam || ''} await wait(2200);`;
const SHOTS = [
  ['hall0', hall(0, 'F', [32, 28], 1.8, 11)],
  ['hall0-wide', hall(0, 'F', [38, 36], .8, 11)],
  ['hall0-night', hall(0, 'F', [32, 28], 1.6, 22)],
  ['hall1', hall(1, 'E', [37, 36], 1.6, 11)],
  ['hall3', hall(3, 'S', [37, 44], 1.6, 11)],
  ['hall3-wide', hall(3, 'S', [38, 40], .8, 11)],
  ['hall3-night', hall(3, 'S', [37, 44], 1.6, 21)],
  ['town', town(null, 11, 1.6)],
  ['town-trees', town(null, 11, 1.4, `const t = q.town, d = t.L.d, tr = d.props.filter(p => /^f_(tree|tree2|oak|birch|pine|poplar|autumn)$/.test(p.type) && d.sky[Math.floor(p.y)*d.W + Math.floor(p.x)]); if (tr.length){ const o = tr[Math.floor(tr.length/3)]; t.cam = [o.x, o.y]; }`)],
  ['town-night', town(null, 21.5, 1.6)],
  ['capital', town('highmoor', 11, 1.2)],
  ['scene', `${clear(11)} await q.testScene('ambush'); q.hud.watchScene = true; q.hud.modal = null; q.zoom(1.6, 'scene'); await wait(2200);`],
  ['dungeon', `q.hud.watchScene = false; q.hud.modal = null; q.testRun({seed: 4242, site: 'palewatch'}); q.step(260); q.hud.modal = null; q.zoom(1.6, 'run'); await wait(1800);`],
  ['realm', `const g = q.guild; for (const id of Object.keys(g.rooms || {})) g.rooms[id] = 0; g.realm.rank = 'F'; q.hud.open({k: 'realm'}); const R = await import('/src/sim/realm.js'); q.realm.setZoom(4); q.realm.focus(R.HALL.x, R.HALL.y); q.realm.follow = false; await wait(2200);`],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    // time the world view's draw (the same module the game uses)
    const M = await import('/src/view/world.js'), P = M.WorldView.prototype, d0 = P.draw; window.__DT = [];
    globalThis.__IQ_WALLSHADE = {n: 0, ms: 0, max: 0};
    P.draw = function(...a){ const t = performance.now(); const r = d0.apply(this, a); window.__DT.push(performance.now() - t); return r; }; });
  const rows = [];
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.evaluate(() => { window.__DT = []; }); await p.waitForTimeout(2000);
      const t = await p.evaluate(() => { const a = window.__DT.slice().sort((x, y) => x - y); if (!a.length) return null; return {n: a.length, mean: a.reduce((s, v) => s + v, 0)/a.length, p95: a[Math.floor(a.length*.95)], max: a[a.length - 1]}; });
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`});
      rows.push([name, t]); console.log(name, t ? `draw ${t.mean.toFixed(2)} ms mean, ${t.p95.toFixed(2)} p95, ${t.max.toFixed(1)} max (${t.n} frames)` : 'ok');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  const ws = await p.evaluate(() => globalThis.__IQ_WALLSHADE); if (ws && ws.n) console.log(`walls' shadows baked into ${ws.n} ground chunks: ${(ws.ms/ws.n).toFixed(2)} ms each, ${ws.max.toFixed(1)} ms at most`);
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

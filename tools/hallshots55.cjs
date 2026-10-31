// Screenshots of the Guild Quarter for iq-m5-055 at phone size (402x874 at 3x): walls down at the usual zoom, whole
// when zoomed out to admire, at an early stage (rank E, the first rooms) and a late one (rank S, every room at its top),
// and the barracks at night with people in bed. Before/after: serve each tree on its own port and run this against both.
// Needs Playwright and a local server (python3 -m http.server 8881). Usage: node tools/hallshots55.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/hall55', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8881', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
// set the guild's rooms and rank and the hour, open the hall, point the camera at a room (or cells) at a zoom
const at = (rooms, rank, cam, z, hour, ms) => `const g = q.guild; for (const id of ${JSON.stringify(ROOMS)}) g.rooms[id] = (${JSON.stringify(rooms)})[id] || 0; g.realm.rank = '${rank}'; g.project = null;
  { const hs = Object.values(g.heroes); for (let i = 0; i < 6; i++) if (!g.heroes['Sleeper' + i]){ const h = JSON.parse(JSON.stringify(hs[i % hs.length])); h.name = 'Sleeper' + i; h.duty = 'rest'; g.heroes['Sleeper' + i] = h; } }
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour || 11}*D/24; q.advance(1);
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(600); const cam = ${JSON.stringify(cam)}, r = typeof cam === 'string' ? q.hall.L.rooms[cam] : null;
  q.hall.cam = r ? [r.x + r.w/2, r.y + r.h/2] : cam; if (${(hour || 11) >= 22}) for (const w of q.hall.walkers.values()){ w.job = null; w.path = null; w.wait = 0; if (r && !w.staff && !w.animal){ w.x = w.px = r.x + r.w/2; w.y = w.py = r.y + r.h/2; } } q.zoom(${z}, 'hall'); await wait(${ms || 3200});`;
const ALL = (t) => Object.fromEntries(ROOMS.map(id => [id, t]));
const EARLY = {barracks: 1, tavern: 1, yard: 1, vault: 1, infirmary: 1};
const SHOTS = [
  ['early-down', at(EARLY, 'E', 'great', .8)],
  ['early-whole', at(EARLY, 'E', 'great', .5)],
  ['early-barracks-night', at(EARLY, 'E', 'barracks', 1.6, 23, 9000)],
  ['late-down', at(ALL(3), 'S', [38, 42], .8)],
  ['late-whole', at(ALL(3), 'S', [38, 42], .5)],
  ['late-whole-east', at(ALL(3), 'S', [52, 38], .55)],
  ['late-barracks-night', at(ALL(3), 'S', 'barracks', 1.6, 23, 9000)],
  ['late-infirmary', at(ALL(3), 'S', 'infirmary', 1.6, 11)],
  ['late-forge', at(ALL(3), 'S', 'forge', 1.6, 11)],
  ['bed-close', at(ALL(3), 'S', 'barracks', 3, 23, 9000)],
  ['early-bed-close', at(EARLY, 'E', 'barracks', 3, 23, 9000)],
  ['late-whole-barracks', at(ALL(3), 'S', 'barracks', .66)],
  ['late-whole-hall', at(ALL(3), 'S', 'great', .66)],
  ['late-whole-night', at(ALL(3), 'S', 'barracks', .6, 22)]
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js');
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

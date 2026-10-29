// Screenshots of the Guild Quarter (iq-m5-036) at phone size, 402x874 at 2x: the old seat in ruins (rank F, nothing
// built), the hall restored (rank E), the grounds (rank C) and the seat of the guild (rank S, every room at its top),
// each as a wide view and close to the great hall, plus the vault level below.
// Needs Playwright and a local server (python3 -m http.server 8765). Usage: node tools/hallshots.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/hall', PRE = process.argv[3] || 'hall', PORT = process.argv[4] || process.env.PORT || '8765', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
// set the guild's rooms and rank, open the hall and point the camera (x, y in cells) at a zoom
const at = (rooms, rank, cam, z, hour) => `const g = q.guild; for (const id of ${JSON.stringify(ROOMS)}) g.rooms[id] = (${JSON.stringify(rooms)})[id] || 0; g.realm.rank = '${rank}'; g.project = null;
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour || 11}*D/24; q.advance(1);
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(600); q.hall.cam = ${JSON.stringify(cam)}; q.zoom(${z}, 'hall'); await wait(2600);`;
const ALL = (t) => Object.fromEntries(ROOMS.map(id => [id, t]));
const SHOTS = [
  ['0-wide', at({}, 'F', [38, 36], .8)],
  ['0-camp', at({}, 'F', [32, 28], 1.8)],
  ['0-night', at({}, 'F', [32, 28], 1.6, 22)],
  ['1-wide', at({barracks: 1, tavern: 1, yard: 1, vault: 1, infirmary: 1}, 'E', [38, 36], .8)],
  ['1-hall', at({barracks: 1, tavern: 1, yard: 1, vault: 1, infirmary: 1}, 'E', [37, 36], 1.6)],
  ['2-wide', at({barracks: 2, tavern: 2, yard: 2, vault: 2, infirmary: 2, forge: 2, chapel: 1, archive: 1, maproom: 1}, 'C', [38, 40], .8)],
  ['2-south', at({barracks: 2, tavern: 2, yard: 2, vault: 2, infirmary: 2, forge: 2, chapel: 1, archive: 1, maproom: 1}, 'C', [28, 58], 1.4)],
  ['3-wide', at(ALL(3), 'S', [38, 40], .8)],
  ['3-square', at(ALL(3), 'S', [37, 44], 1.6)],
  ['3-east', at(ALL(3), 'S', [56, 36], 1.2)],
  ['3-gate', at(ALL(3), 'S', [38, 66], 1.4)],
  ['3-below', `q.hall.toggleBelow(); await wait(1800);`]
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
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

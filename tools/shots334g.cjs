// Screenshots of soldiers' quarters (iq-m5-334g; the user, 24 Nov: "the barracks design is crazy, not realistic", and
// two-tier bunk beds wanted): the Barracks at each tier, the Bunkhouse, the Long Barracks, the Garrison Keep and
// Captains' Row, by day and at night with sleepers, at the usual zoom on the iPhone 16 Pro (402x874 at 2x). Before and
// after: serve origin/main from another checkout on its own port and run this against both with a prefix each.
// Usage: node tools/shots334g.cjs <outdir> [prefix] [port] [only,names]   (Playwright; python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/barracks334g', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19841', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard', 'bunkhouse', 'captains', 'longbarracks', 'keep'];
/* the guild's rooms, rank and hour set, enough heroes at home to fill the beds (copies of a founder, at rest), the
   Quarter opened and the camera on a room at a zoom */
const at = (rooms, rank, room, z, hour, extra, cam) => `const g = q.guild, HA = await import('/src/sim/hall.js');
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = (${JSON.stringify(rooms)})[id] || 0; g.project = null;
  const base = Object.values(g.heroes)[0]; for (const n of Object.keys(g.heroes)) if (/^Shotman /.test(n)) delete g.heroes[n];
  for (let i = 0; i < ${extra || 0}; i++) g.heroes['Shotman ' + String.fromCharCode(65 + i % 26) + (i >= 26 ? 'b' : '')] = Object.assign(JSON.parse(JSON.stringify(base)), {duty: 'rest', mood: .2});
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour}*D/24; q.advance(1); g.realm.rank = '${rank}';
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; }      // (a first look at the Quarter: everyone where their day has them, asleep in bed at night)
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(700); const r = q.hall.L.rooms['${room}'];
  q.hall.cam = ${cam ? JSON.stringify(cam) : '[r.x + r.w/2 + .5, r.y + r.h/2 + .5]'}; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${hour >= 20 || hour < 5 ? 6000 : 3500}); q.setSpeed(0);`;
const ALL = t => Object.fromEntries(ROOMS.map(id => [id, t]));
const WARD = t => ({...ALL(3), bunkhouse: t, captains: t, longbarracks: t, keep: t});
const SHOTS = [
  ...[1, 2, 3, 4, 5].map(t => [`barracks-t${t}`, at({...ALL(3), barracks: t}, 'D', 'barracks', 1.4, 11, 30)]),
  ['barracks-t5-night', at({...ALL(3), barracks: 5}, 'D', 'barracks', 1.4, 2, 30)],
  ...['bunkhouse', 'longbarracks', 'keep', 'captains'].flatMap(id => [1, 2, 3].map(t => [`${id}-t${t}`, at(WARD(t), 'D', id, id === 'captains' ? 1.1 : 1.3, 11, 0)]).concat([[`${id}-t3-night`, at(WARD(3), 'D', id, id === 'captains' ? 1.1 : 1.3, 2, 60)]])),
  ['whole-B', at({...ALL(4), barracks: 4, bunkhouse: 2, captains: 2, longbarracks: 1, keep: 0}, 'B', 'ward', .45, 11, 0, [70, 76])],
  ['whole-S', at({...ALL(5), maproom: 3, bunkhouse: 3, captains: 3, longbarracks: 3, keep: 3}, 'S', 'ward', .45, 11, 0, [70, 76])]
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js');
    try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.hud.modal = null; q.guild.realm.welcomed = true; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    const V = await import('/src/sim/vault.js'), RV = V.fixVault(g); RV.live = null; RV.plan = null; RV.protectUntil = 1e12; if (g.realm.cult) g.realm.cult.threat = 0; });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

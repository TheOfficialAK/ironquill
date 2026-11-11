// Screenshots of the guild growth's G4 (iq-m5-218): tiers IV and V outside and in, one bed per hero, the Garrison Ward.
// Adapted from iq-m5-073's hallshots73 at phone size (402x874 at 3x): every room at its top tier at
// the usual zoom (only the front walls lowered, the back two standing with their wall pieces), the armoury beside the
// forge, the Quarter zoomed out (whole), an early hall, and one room by night. Before/after: serve each tree on its own
// port and run this against both. Needs Playwright and a local server (python3 -m http.server 8881).
// Usage: node tools/hallshots73.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/hall73', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8881', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard', 'bunkhouse', 'captains', 'longbarracks', 'keep'];
// set the guild's rooms and rank and the hour, open the hall, point the camera at a room (or cells) at a zoom
const at = (rooms, rank, cam, z, hour, ms, wings) => `const g = q.guild, HA = await import('/src/sim/hall.js'); for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = (${JSON.stringify(rooms)})[id] || 0;      // (a tree before the armoury has no such room) g.realm.rank = '${rank}'; g.project = null;
  ${wings ? `const TR = await import('/src/sim/treasury.js'), WI = await import('/src/sim/wings.js'); TR.fixTreasury(g).wings = Object.fromEntries(Object.keys(WI.WINGS).map(id => [id, {start: 0, until: 1, done: 1}]));` : ''}
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour || 11}*D/24; q.advance(1); g.realm.rank = '${rank}';      // (a day's reckoning puts a test guild's rank back by its renown: set it again)
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(600); const cam = ${JSON.stringify(cam)}, r = typeof cam === 'string' ? q.hall.L.rooms[cam] : null;
  q.hall.cam = r ? [r.x + r.w/2 + 1, r.y + r.h/2 + 1] : cam; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${ms || 3200}); q.setSpeed(0);`;      // (running, so the walls ease up whole when zoomed out)
const ALL = (t) => Object.fromEntries(ROOMS.map(id => [id, t]));
const EARLY = {barracks: 1, tavern: 1, yard: 1, vault: 1, infirmary: 1};
const TOP = {...ALL(5), maproom: 3, vault: 5, bunkhouse: 3, captains: 3, longbarracks: 3, keep: 3}, MID = {...ALL(3), bunkhouse: 1};
const SHOTS = [
  ...['barracks', 'tavern', 'forge', 'chapel', 'trophy', 'infirmary', 'archive', 'armoury'].flatMap(id => [['t3-' + id, at(ALL(3), 'C', id, 1.6, 11)], ['t5-' + id, at(TOP, 'S', id, 1.6, 11)]]),
  ...['bunkhouse', 'captains', 'longbarracks', 'keep', 'mess', 'muster'].map(id => ['ward-' + id, at(TOP, 'S', id, 1.4, 11)]),
  ['ward-D', at(MID, 'D', 'ward', .8, 11)], ['ward-S', at(TOP, 'S', 'ward', .8, 11)], ['ward-S-whole', at(TOP, 'S', 'ward', .5, 11)],
  ['late-whole-C', at(ALL(3), 'C', [56, 50], .45)], ['late-whole-S', at(TOP, 'S', [56, 50], .45)], ['ward-night', at(TOP, 'S', 'ward', .9, 22, 5000)]
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: +(process.env.DSF || 2), hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); if (process.env.DEBUG && /shot rank/.test(m.text())) console.log(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js');
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; q.guild.realm.welcomed = true;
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

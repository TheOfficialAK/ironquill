// Screenshots of the Guild Quarter's rooms being raised, by stage (iq-m5-206), at phone size (402x874 at 3x): for a few
// rooms each of the four stages at the usual zoom (walls down, the builders at work) and zoomed out (the building
// whole), a new tier going on a standing building, and the finished room. Needs Playwright and a local server
// (python3 -m http.server 8881).
// Usage: node tools/shots206.cjs <outdir> [port] [only,names] [prefix]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/build206', PORT = process.argv[3] || process.env.PORT || '8881', ONLY = process.argv[4] ? process.argv[4].split(',') : null, PRE = process.argv[5] || 'site';
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
const BASE = {barracks: 2, tavern: 2, yard: 1, vault: 1, infirmary: 1};
// the guild with its rooms, a project on `room` at `stage` (0: none, so it stands finished), a tier going on when `re`
const at = (room, stage, re, z, hour) => `const g = q.guild, HA = await import('/src/sim/hall.js'); const base = ${JSON.stringify(BASE)};
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = base[id] || 0; g.realm.rank = 'C'; g.realm.welcomed = true;
  ${re ? `g.rooms['${room}'] = 2;` : stage ? `g.rooms['${room}'] = 0;` : `g.rooms['${room}'] = 2;`}
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour || 11}*D/24; q.advance(1); g.realm.rank = 'C'; const RL = await import('/src/sim/realm.js'); for (let s = 1; s < 400; s++){ g.realm.seed = s; if (RL.weatherAt(g).k === 'clear') break; }
  g.project = ${stage ? `{room: '${room}', tier: ${re ? 3 : 1}, days: 8, done: ${(stage - .5)*2}, craftsmen: true, startDay: 0, objectives: []}` : 'null'};
  const names = Object.keys(g.heroes); names.slice(0, 3).forEach(n => { g.heroes[n].duty = 'build'; });
  if (g.realm.ladder && g.realm.ladder.notes) g.realm.ladder.notes.length = 0;      // (the grade's what's-new note put away)
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(400); const r = q.hall.L.rooms['${room}'];
  q.hall.cam = [r.x + r.w/2, r.y + r.h/2 - (${z} > 1 ? 1.5 : 0)]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(4200); q.setSpeed(0);`;
const SHOTS = [];
for (const room of ['forge', 'chapel', 'maproom', 'archive']){
  for (const st of [1, 2, 3, 4]){ SHOTS.push([`${room}-s${st}-down`, at(room, st, false, 1.5)]); SHOTS.push([`${room}-s${st}-whole`, at(room, st, false, .5)]); }
  SHOTS.push([`${room}-done-whole`, at(room, 0, false, .5)]);
}
for (const room of ['tavern', 'barracks']) for (const st of [1, 3]){ SHOTS.push([`${room}-tier-s${st}-down`, at(room, st, true, 1.5)]); SHOTS.push([`${room}-tier-s${st}-whole`, at(room, st, true, .5)]); }
SHOTS.push(['forge-s2-night', at('forge', 2, false, .5, 22)]);
// the Treasury's library wing and the founders' memorial, raised by the masons by the same stages (the user, 11 Nov)
const treat = (st, z, cam) => `const g = q.guild, HA = await import('/src/sim/hall.js'), TR = await import('/src/sim/treasury.js');
  for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = Math.min(3, HA.maxTier(id)); g.realm.rank = 'B'; g.realm.welcomed = true; g.project = null;
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 11*D/24; q.advance(1); g.realm.rank = 'B'; const RL = await import('/src/sim/realm.js'); for (let s = 1; s < 400; s++){ g.realm.seed = s; if (RL.weatherAt(g).k === 'clear') break; }
  const hr = Math.floor(g.clock/(D/24)), start = hr - Math.round((${st} - .5)/4*100), T = TR.fixTreasury(g); T.wings = {library: {start, until: start + 100, done: null}}; T.memorial = {start, until: start + 100, done: null};
  if (g.realm.ladder && g.realm.ladder.notes) g.realm.ladder.notes.length = 0;
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(400); const r = ${cam === 'memorial' ? "(await import('/src/sim/hallgrid.js')).memorialPlot()" : "q.hall.L.rooms.library"};
  q.hall.cam = [r.x + r.w/2, r.y + r.h/2]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(4200); q.setSpeed(0);`;
for (const st of [1, 2, 3, 4]){ SHOTS.push([`wing-s${st}-whole`, treat(st, .5, 'wing')]); SHOTS.push([`wing-s${st}-down`, treat(st, 1.1, 'wing')]); SHOTS.push([`memorial-s${st}`, treat(st, 1.3, 'memorial')]); }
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
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

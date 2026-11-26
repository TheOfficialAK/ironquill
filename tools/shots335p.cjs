// Screenshots of the bunk lodgings (iq-m5-335p; the user, 26 Nov: "the drawing position is off, and also do heroes
// actually use the beds or it's just for show"): the Barracks, the Bunkhouse, the Long Barracks and the Garrison Keep at
// tier 1 and their top tier, by day close, and at night with the heroes at home asleep in them, on the iPhone 16 Pro
// (402x874 at 2x).
// Usage: node tools/shots335p.cjs <outdir> [prefix] [port] [only,names]   (Playwright; python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/bunks335p', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19841', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard', 'bunkhouse', 'captains', 'longbarracks', 'keep'];
const TOP = {barracks: 5, bunkhouse: 3, longbarracks: 3, keep: 3};
/* the guild's rooms, rank and hour; heroes at home (copies of a founder, at rest) in squads of four; the Quarter opened
   and the camera on a room at a zoom */
const at = (rooms, room, z, hour, extra) => `const g = q.guild, HA = await import('/src/sim/hall.js');
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = (${JSON.stringify(rooms)})[id] || 0; g.project = null;
  const base = Object.values(g.heroes)[0]; for (const n of Object.keys(g.heroes)) if (/^Shotman /.test(n)) delete g.heroes[n];
  const made = []; for (let i = 0; i < ${extra || 0}; i++){ const n = 'Shotman ' + String.fromCharCode(65 + i % 26) + (i >= 26 ? 'b' : ''); g.heroes[n] = Object.assign(JSON.parse(JSON.stringify(base)), {duty: 'rest', mood: .2}); made.push(n); }
  g.squads = g.squads || {list: []}; g.squads.list = []; for (let s = 0; s*4 < made.length && s < 5; s++){ const m = made.slice(s*4, s*4 + 4); g.squads.list.push({id: s + 1, leader: m[0], members: m, record: {won: 0, lost: 0, gold: 0, renown: 0}, purse: 0, trip: null}); }
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour}*D/24; q.advance(1); g.realm.rank = 'D';
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(700); const r = q.hall.L.rooms['${room}'];
  q.hall.cam = [r.x + r.w/2 + .5, r.y + r.h/2 + .5]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${hour >= 20 || hour < 5 ? 6000 : 3500}); q.setSpeed(0);
  const words = [...q.hall.walkers.values()].filter(w => w.job && w.job.act === 'sleep' && /bunk|Barracks|Bunkhouse|Keep/.test(w.job.words || '')).map(w => w.job.words); window.__shotWords = words;`;
const ALL = t => Object.fromEntries(ROOMS.map(id => [id, t]));
const SHOTS = Object.entries(TOP).flatMap(([id, top]) => [
  [`${id}-t1`, at({...ALL(3), [id]: 1}, id, 1.6, 11, 0)],
  [`${id}-t${top}`, at({...ALL(3), [id]: top}, id, 1.4, 11, 0)],
  [`${id}-t${top}-night`, at({...ALL(3), barracks: 3, bunkhouse: 2, longbarracks: 2, keep: 2, captains: 2, [id]: top}, id, 1.4, 2, 44)]]);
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
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`});
      const words = await p.evaluate(() => window.__shotWords || []), tally = {}; for (const w of words) tally[w] = (tally[w] || 0) + 1;
      console.log(name, 'ok', Object.keys(tally).length ? JSON.stringify(tally) : '');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

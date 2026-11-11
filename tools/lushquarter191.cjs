// The lushness pass (iq-m5-195): the Guild Quarter's grounds at the ruin, rank D and rank A (402x874 at 1x, by day), and
// dungeon rooms by kind (tools/lushdungeon191.cjs). Serve the folder first (python3 -m http.server <port>).
// Usage: node tools/lushquarter191.cjs <outdir> [prefix] [port] [quarter,dungeon] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/lush191', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19302', WHAT = (process.argv[5] || 'quarter,dungeon').split(','), ONLY = process.argv[6] ? process.argv[6].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
const hall = (rooms, rank, cam, z) => `const g = q.guild, HA = await import('/src/sim/hall.js'); for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = (${JSON.stringify(rooms)})[id] || 0; g.realm.rank = '${rank}'; g.project = null;
  const D = 1800, R = await import('/src/sim/realm.js'); window.__day0 = window.__day0 || (Math.floor(g.clock / D) + 1)*D; g.clock = window.__day0 + 11*D/24; q.advance(1); g.realm.rank = '${rank}';
  for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } g.realm.welcomed = true; q.hud.catchUp = null;
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(600); q.hall.cam = ${JSON.stringify(cam)}; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(2500); q.setSpeed(0); console.log('dims', JSON.stringify(q.hall.estate));`;
const ALL = t => Object.fromEntries(ROOMS.map(id => [id, t]));
const MID = {barracks: 2, tavern: 2, yard: 2, vault: 1, infirmary: 1, forge: 1, chapel: 1, archive: 1};
const CAMS = (process.env.CAMS && JSON.parse(process.env.CAMS)) || [['nw', [24, 20]], ['e', [80, 40]], ['s', [45, 72]]], Z = +(process.env.Z || .6);
const Q = [];
for (const [st, rooms, rank] of [['ruin', {}, 'F'], ['d', MID, 'D'], ['a', ALL(3), 'A']])
  for (const [cn, cam] of CAMS) Q.push(['quarter-' + st + '-' + cn, hall(rooms, rank, cam, Z)]);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); if (process.env.DIMS && /^dims/.test(m.text())) console.log(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js');
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  if (WHAT.includes('quarter')) for (const [name, js] of Q){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); } catch (e){ console.log(name, 'failed', e.message); } }
  if (WHAT.includes('dungeon')) await require('./lushdungeon191.cjs')(p, OUT, PRE, ONLY);
  if (errs.length) console.log('errors:', errs.slice(0, 5).join(' | '));
  await b.close();
})();

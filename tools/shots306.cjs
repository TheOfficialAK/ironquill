// The Guild Quarter lit at night (BC1, iq-m5-306): the old seat in ruins, rank E, rank D and rank A at dusk, at night
// and by day, at the usual zoom and zoomed out. Serve the folder first (python3 -m http.server <port>).
// Usage: node tools/shots306.cjs <outdir> [prefix] [port] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots306', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19302', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
const ALL = t => Object.fromEntries(ROOMS.map(id => [id, t]));
const hall = (rooms, rank, hour, cam, z) => `const g = q.guild, HA = await import('/src/sim/hall.js'); for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = (${JSON.stringify(rooms)})[id] || 0; g.realm.rank = '${rank}'; g.project = null;
  const D = 1800, R = await import('/src/sim/realm.js'); window.__day0 = window.__day0 || (Math.floor(g.clock / D) + 1)*D; g.clock = window.__day0 + ${hour}*D/24; q.advance(1); g.realm.rank = '${rank}';
  for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } g.realm.welcomed = true; q.hud.catchUp = null;
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(600); q.hall.cam = ${JSON.stringify(cam)}; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(2500); q.setSpeed(0); await wait(400);`;
const Q = [];
for (const [st, rooms, rank] of [['ruin', {}, 'F'], ['e', ALL(1), 'E'], ['d', ALL(2), 'D'], ['a', ALL(4), 'A'], ['s', ALL(5), 'S']])
  for (const [hn, hr] of [['night', 22.5], ['dusk', 19], ['day', 12]])
    for (const [cn, cam, z] of [['hall', [44, 40], 1], ['wide', [44, 52], .55], ['corner', [33, 28], 1], ['gate', [40, 68], 1], ['great', [40, 31], 1], ['far', [42, 40], .45]]) Q.push([`quarter-${st}-${hn}-${cn}`, hall(rooms, rank, hr, cam, z)]);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; });
  for (const [name, js] of Q){ if (ONLY && !ONLY.some(o => name.includes(o))) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); } catch (e){ console.log(name, 'failed', e.message); } }
  if (errs.length) console.log('page errors:', errs.slice(0, 5).join(' | '));
  await b.close(); })();

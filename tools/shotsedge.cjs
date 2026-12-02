// The Guild Quarter's edges and its training yard (the user, 2 Dec, "abysmal": the meadow ending in black void at the
// edge; the yard a mess): the four corners of the grounds and the vault level panned to their edges at zoom .5, 1 and 2,
// and the training yard at tiers I, III and V. Set-up from tools/shotsquarter2.cjs.
// Usage: node tools/shotsedge.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/edge', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8799', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
/* the guild at a rank with its rooms at a tier, the clock at an hour; the camera on a room at a zoom */
const at = (rk, t, room, hour, z, o = {}) => `const g = q.guild, HA = await import('/src/sim/hall.js'), RK = await import('/src/sim/ranks.js');
  for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = Math.min(HA.maxTier(id), HA.LODGINGS.includes(id) ? Math.min(${t}, 2) : ${t}); g.project = null; g.realm.rank = '${rk}'; g.rank = '${rk}';
  { const i = RK.rankIndex('${rk}'), lo = RK.RANKS[i][1], hi = (RK.RANKS[i + 1] || RK.RANKS[i])[1]; g.realm.renown = Math.round(lo + (hi - lo)*${o.share == null ? .5 : o.share}); }
  ${o.gold ? `g.gold = ${o.gold};` : ''} 
  const D = 1800; g.clock = (${o.day || 900})*D + ${hour}*D/24; g.realm.lastHour = null; q.advance(1); if (g.realm.beasts){ g.realm.beasts.ask = null; g.realm.beasts.giant = null; }
  g.livery = {cols: null, since: null, pend: null, decor: {lanes: {ready: 0}, flowers: {ready: 0}, lamps: {ready: 0}}};
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; } if (q.hall) q.hall.key = null;
  { const LD = await import('/src/sim/ladder.js'); for (let k = 0; k < 20 && LD.nextNote(g); k++) LD.dropNote(g); }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); const d0 = q.hall.L.d, r = '${room}' === 'nw' ? {x: -8, y: -8, w: 0, h: 0} : '${room}' === 'ne' ? {x: d0.raid.zoneX + 4, y: -8, w: 0, h: 0} : '${room}' === 'sw' ? {x: -8, y: d0.H + 6, w: 0, h: 0} : '${room}' === 'se' ? {x: d0.raid.zoneX - 4, y: d0.H + 6, w: 0, h: 0} : '${room}' === 'vault' ? {x: d0.W + 4, y: d0.H/2, w: 0, h: 0} : q.hall.L.rooms['${room}'];
  q.hall.cam = [r.x + r.w/2 + ${o.dx || 0}, r.y + r.h/2 + ${o.dy || 0}]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${o.wait || 3500}); q.setSpeed(0); await wait(500);
  window.__shotWords = [];`;
const SHOTS = [];
for (const [rk, t] of [['C', 3], ['B', 4]]) for (const c of ['nw', 'ne', 'sw', 'se', 'vault']) for (const z of [.5, 1, 2]) SHOTS.push([`edge-${rk}-${c}-z${z}`, at(rk, t, c, 11, z, {wait: 2500})]);
for (const t of [1, 3, 5]) SHOTS.push([`yard-t${t}`, at('B', t, 'yard', 11, 1.5, {})]);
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
    const V = await import('/src/sim/vault.js'), RV = V.fixVault(g); RV.live = null; RV.plan = null; RV.protectUntil = 1e12; if (g.realm.cult) g.realm.cult.threat = 0;
    setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300); });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`});
      console.log(name, 'ok', JSON.stringify(await p.evaluate(() => window.__shotWords || [])));
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

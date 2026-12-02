// The Counting House's shots (RAID-HALL, the user's choice of 1 Dec): the house by day and by night zoomed out whole, inside
// with Osric at his desk and the clerks at theirs, and the door guards handing over the watch at six in the evening; on the
// iPhone 16 Pro (402x874 at 2x). Built on tools/shots349.cjs's set-up.
// Usage: node tools/countingshots.cjs <outdir> [prefix] [port] [only,names]   (Playwright; python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/counting', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8799', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
/* the guild at a rank with its rooms at a tier, the clock at an hour; the camera on a room at a zoom */
const at = (rk, t, room, hour, z, o = {}) => `const g = q.guild, HA = await import('/src/sim/hall.js'), RK = await import('/src/sim/ranks.js');
  for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = Math.min(HA.maxTier(id), HA.LODGINGS.includes(id) ? Math.min(${t}, 2) : ${t}); g.project = null; g.realm.rank = '${rk}'; g.rank = '${rk}';
  { const i = RK.rankIndex('${rk}'), lo = RK.RANKS[i][1], hi = (RK.RANKS[i + 1] || RK.RANKS[i])[1]; g.realm.renown = Math.round(lo + (hi - lo)*${o.share == null ? .5 : o.share}); }
  ${o.gold ? `g.gold = ${o.gold};` : ''}
  const D = 1800; g.clock = (${o.day || 900})*D + ${hour}*D/24; g.realm.lastHour = null; q.advance(1); if (g.realm.beasts){ g.realm.beasts.ask = null; g.realm.beasts.giant = null; }
  g.livery = {cols: null, since: null, pend: null, decor: {lanes: {ready: 0}, flowers: {ready: 0}, lamps: {ready: 0}}};
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; } if (q.hall) q.hall.key = null;
  { const LD = await import('/src/sim/ladder.js'); for (let k = 0; k < 20 && LD.nextNote(g); k++) LD.dropNote(g); }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); const r = q.hall.L.rooms['${room}'];
  q.hall.cam = [r.x + r.w/2 + ${o.dx || 0}, r.y + r.h/2 + ${o.dy || 0}]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${o.wait || 3500}); q.setSpeed(0); await wait(500);
  window.__shotWords = [];`;
const SHOTS = [
  ['office-z1', at('C', 3, 'counting', 10, 1, {wait: 9000}) + ` { const w = q.hall.walkers.get('s_steward'); window.__shotWords.push('Osric: ' + (w && w.job && w.job.words) + (w && w.seated ? ' (seated)' : '')); }`],
  ['office-z2', at('C', 3, 'counting', 10, 2, {wait: 300})],
  ['house-day', at('C', 3, 'counting', 11, .6, {})], ['house-night', at('C', 3, 'counting', 22.5, .6, {wait: 6000})],
  ['inside-osric', at('C', 3, 'counting', 10, 2.25, {wait: 9000}) + ` { const w = q.hall.walkers.get('s_steward'); window.__shotWords.push('Osric: ' + (w && w.job && w.job.words)); }`],
  ['handover', at('C', 3, 'counting', 17.6, 2, {wait: 100, dx: 3}) + ` q.setSpeed(1); for (let k = 0; k < 120; k++){ await wait(250); const P = q.hall.countPost(), n = [...q.hall.walkers.values()].filter(w => w.staff && w.staff.act === 'doorguard' && Math.hypot(w.x - P[0], w.y - P[1]) < 2.5).length; if (n >= 2) break; } q.setSpeed(0); await wait(400);
     window.__shotWords.push('guards ' + [...q.hall.walkers.values()].filter(w => w.staff && w.staff.act === 'doorguard').map(w => w.name + ': ' + (w.job && w.job.words)).join(' / '));`]];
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

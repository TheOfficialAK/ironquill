// Screenshots for iq-m5-345 (renown made visible, L1A, and the livery in the Guild Quarter; the user, 28 Nov: "ensure liveries
// are actually visible on the guild grounds"): the Quarter at rank B with its decor up, at the usual zoom and closer: the gate
// (its flag and the painted shields over it, the wardens in tabards), the square and the lanes on a feast day (bunting), the
// great hall (the standard behind the high table, the hangings, the runner), the guards on their rounds, the gate after a
// raid (the marks), and a town where the colours are well known (townsfolk wearing the favour, the guild's banner over its
// work, the Company greeted); on the iPhone 16 Pro (402x874 at 2x). The same tool on an older tree takes the before.
// Usage: node tools/shots345.cjs <outdir> [prefix] [port] [only,names]   (Playwright; python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/livery345', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19845', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
/* the guild at rank B, every room at tier 4, all the decor up, the clock at an hour of a given day of the month; the camera
   on a room (or the gate) at a zoom; raid: the aftermath of a lost raid on */
const at = (room, hour, z, o = {}) => `const g = q.guild, HA = await import('/src/sim/hall.js');
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = Math.min(4, HA.maxTier(id)); g.project = null; g.realm.rank = '${o.rank || 'B'}'; g.rank = '${o.rank || 'B'}';
  const D = 1800, day0 = Math.floor(g.clock / D) + 1, dom = ${o.dom == null ? 3 : o.dom}, d = day0 + ((dom - 1 - (day0 % 28)) + 28) % 28; g.clock = d*D + ${hour}*D/24;
  const H = Math.floor(g.clock/75); g.livery = {cols: ${JSON.stringify(o.cols || null)}, since: ${o.since == null ? 'null' : 'H - ' + o.since*24}, pend: null, decor: {lanes: {ready: 0}, flowers: {ready: 0}, lamps: {ready: 0}, cases: {ready: 0}, standard: {ready: 0}}};
  if (${!!o.raid}){ const R = g.realm.raids || (g.realm.raids = {}); R.after = {at: g.clock - 60, until: g.clock + 2*D, lost: true, door: true, by: 'the Gilded Horn'}; } else if (g.realm.raids) g.realm.raids.after = null;
  q.advance(1); if (g.realm.beasts){ g.realm.beasts.ask = null; g.realm.beasts.giant = null; }
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; } if (q.hall) q.hall.key = null;
  { const LD = await import('/src/sim/ladder.js'); for (let k = 0; k < 20 && LD.nextNote(g); k++) LD.dropNote(g); }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); const r = q.hall.L.rooms['${room}'];
  q.hall.cam = [r.x + r.w/2 + ${o.dx || 0}, r.y + r.h/2 + ${o.dy || 0}]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${o.wait || 3500}); q.setSpeed(0); await wait(500);`;
/* a town where the colours are well known: the Company staying in Saltmere at rank A, the town's Heroes of the town */
const town = (z, o = {}) => `const g = q.guild; g.realm.rank = 'A'; g.rank = 'A'; const P = '${o.place || 'saltmere'}';
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${o.hour || 11}*D/24; g.livery = {cols: null, since: null, pend: null, decor: {lanes: {ready: 0}, flowers: {ready: 0}, lamps: {ready: 0}}};
  const PL = g.life || (g.life = {}); PL.places = PL.places || {}; PL.places[P] = Object.assign(PL.places[P] || {}, {regard: ${o.regard == null ? 90 : o.regard}});
  q.hud.watchScene = false; g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: P, party: (g.company.members || Object.keys(g.heroes)).slice(0, 4), carry: [], arrived: g.clock, readyAt: g.clock + 20*D});
  q.hud.modal = null; q.hud.open({k: 'town', place: P}); for (let i = 0; i < 240 && !(q.town && q.town.ready && q.town.place === P && q.hud.arriving == null); i++) await wait(250);
  q.town.cam = q.town.L.square.slice(); q.town.cam[1] += 3; await wait(1500); q.zoom(${z}, 'town'); q.setSpeed(1); await wait(${o.wait || 4000}); q.setSpeed(0); await wait(500);`;
const SHOTS = [
  ['gate-day', at('gate', 11, 1, {dy: -3})], ['gate-close', at('gate', 11, 1.75, {dy: -2})], ['gate-night', at('gate', 22, 2, {dy: -2})], ['gate-dusk', at('gate', 19.5, 1.5, {dy: -2})],
  ['gate-raid', at('gate', 11, 1.75, {dy: -2, raid: true})], ['square-feast', at('court', 16, 1, {dom: 1})], ['square-feast-close', at('court', 16, 1.75, {dom: 1})],
  ['great-close', at('great', 12.6, 1.75, {dy: -3})], ['great-hall', at('great', 12.6, 1, {dy: -2})], ['lanes', at('court', 11, .8, {})],
  ['whole', at('court', 11, .55, {})], ['town', town(1.5)], ['town-close', town(2.25)]];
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
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`});
      console.log(name, 'ok');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

// The treasure room's door (the user, 2 Dec): the doorway from the great hall at the hall's usual zoom (before: a trophy
// board stood in it; after: nothing in a doorway, the iron-bound door, its guard outside), the guard at night, and a raid
// at the door (straining under a raider's shoulder, then burst). On the iPhone 16 Pro (402x874 at 2x); set-up from
// tools/countingshots.cjs. Usage: node tools/shotsdoor.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/treasuredoor', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8799', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
/* the guild at a rank with its rooms at a tier, the clock at an hour; the camera on a room at a zoom */
const at = (rk, t, room, hour, z, o = {}) => `const g = q.guild, HA = await import('/src/sim/hall.js'), RK = await import('/src/sim/ranks.js');
  for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = Math.min(HA.maxTier(id), HA.LODGINGS.includes(id) ? Math.min(${t}, 2) : ${t}); g.project = null; g.realm.rank = '${rk}'; g.rank = '${rk}';
  { const i = RK.rankIndex('${rk}'), lo = RK.RANKS[i][1], hi = (RK.RANKS[i + 1] || RK.RANKS[i])[1]; g.realm.renown = Math.round(lo + (hi - lo)*${o.share == null ? .5 : o.share}); }
  ${o.gold ? `g.gold = ${o.gold};` : ''} g.rooms.trophy = 0; { const TS = await import('/tools/trophy335lset.mjs'), RL = await import('/src/sim/realm.js'); g.trophies = TS.makeTrophies(60, RL); }
  const D = 1800; g.clock = (${o.day || 900})*D + ${hour}*D/24; g.realm.lastHour = null; q.advance(1); if (g.realm.beasts){ g.realm.beasts.ask = null; g.realm.beasts.giant = null; }
  g.livery = {cols: null, since: null, pend: null, decor: {lanes: {ready: 0}, flowers: {ready: 0}, lamps: {ready: 0}}};
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; } if (q.hall) q.hall.key = null;
  { const LD = await import('/src/sim/ladder.js'); for (let k = 0; k < 20 && LD.nextNote(g); k++) LD.dropNote(g); }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); const GB = q.hall.L.bld.find(b => b.id === 'great'), DD = GB.doors.filter(d => d[3] === -1), r = DD.length ? {x: DD[0][0], y: DD[0][1], w: 2, h: 2} : q.hall.L.rooms['${room}'];
  q.hall.cam = [r.x + r.w/2 + ${o.dx || 0}, r.y + r.h/2 + ${o.dy || 0}]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${o.wait || 3500}); q.setSpeed(0); await wait(500);
  window.__shotWords = [];`;
const SHOTS = [
  ['doorway-day', at('C', 3, 'great', 11, 1.5, {dy: 1})],
  ['guard-night', at('C', 3, 'great', 22.5, 2, {dy: 1, wait: 8000}) + ` { const P = q.hall.vaultPost && q.hall.vaultPost(); window.__shotWords.push([...q.hall.walkers.values()].filter(w => P && Math.hypot(w.x - P[0], w.y - P[1]) < 1.5).map(w => w.name + ': ' + (w.job && w.job.words)).join(' / ')); }`],
  ['raid-door', `const g = q.guild, IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), r = RG.rng(3), kit = (c, lv) => IT.starterKit(r, c, lv); g.realm.rank = 'B';
    const names = ['Brann', 'Wren', 'Odrin', 'Brynja'], cls = ['knight', 'ranger', 'mage', 'berserker'];
    const inputs = {seed: 4243, level: 30, rank: 'B', rooms: {vault: 3, barracks: 3, yard: 3, tavern: 3, archive: 3, trophy: 3, chapel: 3, infirmary: 3, forge: 3, armoury: 3, maproom: 2}, vt: 3, scouted: false, wardens: [],
      defenders: names.map((n, i) => ({name: n, cls: cls[i], lv: 22, acumen: .7, post: 'home', room: 'tavern', gear: kit(cls[i], 22)})),
      raiders: ['knight', 'berserker', 'mage', 'ranger', 'cleric', 'rogue', 'knight', 'paladin'].map(cl => ({cls: cl, lv: 40})), rival: {name: 'The Iron Pact', cols: ['#a02020', '#e0c040']}};
    const RR = g.realm.raids || (g.realm.raids = {}); RR.replays = (RR.replays || []).concat([{at: 777001, day: 1, name: 'The Iron Pact', cols: inputs.rival.cols, won: false, inputs}]);
    q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); q.hud.modal = null; q.hud.onWatchRaid(777001); q.setSpeed(4);
    let F = null; for (let k = 0; k < 1600; k++){ await wait(60); F = q.hall._force; if (F && F.at != null && q.raidRun && q.raidRun.t - F.at > .1) break; }
    q.setSpeed(0); const T = q.hall.tdoor; q.raidCam.follow = null; q.raidCam.free = [T.x + 1, T.y + 2]; q.zoom(2, 'hall'); await wait(1500);
    window.__shotWords.push('door look ' + (T && T.v) + ' at ' + (F && F.at));`],
  ['raid-burst', `q.setSpeed(1); await wait(2500); q.setSpeed(0); const T = q.hall.tdoor; q.raidCam.follow = null; q.raidCam.free = [T.x + 1, T.y + 2]; await wait(1200); window.__shotWords.push('door look ' + (T && T.v));`]];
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

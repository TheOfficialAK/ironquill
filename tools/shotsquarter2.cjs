// The Quarter's desks facing their doors and its plates on every building (the user, 2 Dec: "shouldn't the table face the
// door"; "rooms without tiers or can't be upgraded should still have the room name tag"): the library, the archive and the
// Counting House close up, and the Quarter at the usual zoom over its wings and lodgings, each shot's room plates checked
// for overlaps (one another, the HUD). Set-up from tools/shotsdoor.cjs. Usage: node tools/shotsquarter2.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/quarter2', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8799', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
/* the guild at a rank with its rooms at a tier, the clock at an hour; the camera on a room at a zoom */
const at = (rk, t, room, hour, z, o = {}) => `const g = q.guild, HA = await import('/src/sim/hall.js'), RK = await import('/src/sim/ranks.js');
  for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = Math.min(HA.maxTier(id), HA.LODGINGS.includes(id) ? Math.min(${t}, 2) : ${t}); g.project = null; g.realm.rank = '${rk}'; g.rank = '${rk}';
  { const i = RK.rankIndex('${rk}'), lo = RK.RANKS[i][1], hi = (RK.RANKS[i + 1] || RK.RANKS[i])[1]; g.realm.renown = Math.round(lo + (hi - lo)*${o.share == null ? .5 : o.share}); }
  ${o.gold ? `g.gold = ${o.gold};` : ''} { const WG = (await import('/src/sim/wings.js')).fixWings(g); for (const k of ['library', 'observatory', 'menagerie', 'bathhouse', 'heroes']) WG[k] = {start: 0, done: 1}; }
  const D = 1800; g.clock = (${o.day || 900})*D + ${hour}*D/24; g.realm.lastHour = null; q.advance(1); if (g.realm.beasts){ g.realm.beasts.ask = null; g.realm.beasts.giant = null; }
  g.livery = {cols: null, since: null, pend: null, decor: {lanes: {ready: 0}, flowers: {ready: 0}, lamps: {ready: 0}}};
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; } if (q.hall) q.hall.key = null;
  { const LD = await import('/src/sim/ladder.js'); for (let k = 0; k < 20 && LD.nextNote(g); k++) LD.dropNote(g); }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); const r = q.hall.L.rooms['${room}'] || q.hall.L.bld.find(b => b.id === '${room}');
  q.hall.cam = [r.x + r.w/2 + ${o.dx || 0}, r.y + r.h/2 + ${o.dy || 0}]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${o.wait || 3500}); q.setSpeed(0); await wait(500);
  window.__shotWords = [];`;
const PL = ` { const T = q.hud.tagHits || [], R = q.hud.reserve || [], ov = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, P = T.filter(t => !/:/.test(String(t.id))); let n = 0, h = 0; for (let i = 0; i < P.length; i++){ for (let j = i + 1; j < P.length; j++) if (ov(P[i], P[j])) n++; if (R.some(r => ov(P[i], r))) h++; } window.__shotWords.push(P.length + ' plates (' + P.map(t => t.id).join(' ') + '), ' + n + ' overlapping, ' + h + ' over the HUD'); }`;
const SHOTS = [
  ['library', at('S', 5, 'library', 11, 2.5, {})],
  ['archive', at('S', 5, 'archive', 11, 2, {})],
  ['counting', at('S', 5, 'counting', 11, 2.25, {})],
  ['muniment', at('S', 5, 'archive_muniment', 11, 2.5, {})], ['infirmary', at('S', 5, 'infirmary', 11, 2, {})], ['treasurehouse', at('S', 5, 'vault', 11, 2.5, {})],
  ['captains', at('S', 5, 'captains', 11, 2, {})], ['emeritus', at('S', 5, 'quarters', 11, 2, {})], ['observatory', at('S', 5, 'observatory', 11, 2.5, {})],
  ['plates-wings', at('S', 5, 'heroes', 11, 1, {}) + ` { const T = q.hud.tagHits || [], R = q.hud.reserve || [], ov = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, P = T.filter(t => !/:/.test(String(t.id))); let n = 0, h = 0; for (let i = 0; i < P.length; i++){ for (let j = i + 1; j < P.length; j++) if (ov(P[i], P[j])) n++; if (R.some(r => ov(P[i], r))) h++; } window.__shotWords.push(P.length + ' plates (' + P.map(t => t.id).join(' ') + '), ' + n + ' overlapping, ' + h + ' over the HUD'); }`],
  ['plates-library', at('S', 5, 'library', 11, 1, {}) + ` { const T = q.hud.tagHits || [], R = q.hud.reserve || [], ov = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, P = T.filter(t => !/:/.test(String(t.id))); let n = 0, h = 0; for (let i = 0; i < P.length; i++){ for (let j = i + 1; j < P.length; j++) if (ov(P[i], P[j])) n++; if (R.some(r => ov(P[i], r))) h++; } window.__shotWords.push(P.length + ' plates (' + P.map(t => t.id).join(' ') + '), ' + n + ' overlapping, ' + h + ' over the HUD'); }`],
  ['plates-ward', at('S', 5, 'keep', 11, 1, {}) + ` { const T = q.hud.tagHits || [], R = q.hud.reserve || [], ov = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, P = T.filter(t => !/:/.test(String(t.id))); let n = 0, h = 0; for (let i = 0; i < P.length; i++){ for (let j = i + 1; j < P.length; j++) if (ov(P[i], P[j])) n++; if (R.some(r => ov(P[i], r))) h++; } window.__shotWords.push(P.length + ' plates (' + P.map(t => t.id).join(' ') + '), ' + n + ' overlapping, ' + h + ' over the HUD'); }`],
  ['plates-out', at('S', 5, 'great', 11, .75, {}) + PL],
  ['plates-far', at('S', 5, 'court', 11, .5, {}) + PL],
  ['plates-gate', at('S', 5, 'gatelodge', 11, 1, {}) + ` { const T = q.hud.tagHits || [], R = q.hud.reserve || [], ov = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, P = T.filter(t => !/:/.test(String(t.id))); let n = 0, h = 0; for (let i = 0; i < P.length; i++){ for (let j = i + 1; j < P.length; j++) if (ov(P[i], P[j])) n++; if (R.some(r => ov(P[i], r))) h++; } window.__shotWords.push(P.length + ' plates (' + P.map(t => t.id).join(' ') + '), ' + n + ' overlapping, ' + h + ' over the HUD'); }`]];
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

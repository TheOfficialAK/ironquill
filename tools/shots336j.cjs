// Screenshots for iq-m5-336j (every building inside the Quarter's wall; the user, 26 Nov: "why is the building outside the
// grounds now? weird right"): the Guild Quarter zoomed out at the seat's stages 1 to 3 (rank to match, every Treasury wing
// raised at the top stage), the whole wall in view, and closer looks at the household lodge, the Master Emeritus's house in
// its walled garden and the wings; on the iPhone 16 Pro (402x874 at 2x). The same tool on an older tree takes the before.
// Usage: node tools/shots336j.cjs <outdir> [prefix] [port] [only,names]   (Playwright; python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/inside336j', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19842', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
/* the stage's guild: rooms at a tier and the rank that goes with it (so the seat's stage follows), the wings at the top;
   the Quarter opened and the camera on a room (or a point) at a zoom */
const SET = {1: ['E', 1, false], 2: ['C', 3, false], 3: ['S', 5, true], E: ['E', 1, false, .5], Dearly: ['D', 2, false, .1], Dlate: ['D', 2, false, .85], C: ['C', 2, false, .2]};
const at = (st, room, z, cam) => `const g = q.guild, HA = await import('/src/sim/hall.js'), HS = await import('/src/sim/hallstage.js'), RK = await import('/src/sim/ranks.js'), [rk, t, wings, share] = ${JSON.stringify(SET[st])};
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = Math.min(HA.maxTier(id), t); g.project = null; g.realm.rank = rk; g.rank = rk;
  if (share != null){ const i = RK.rankIndex(rk); g.realm.renown = Math.round(RK.RANKS[i][1] + (RK.RANKS[i + 1][1] - RK.RANKS[i][1])*share); }
  g.realm.tre = g.realm.tre || {}; g.realm.tre.wings = {}; if (wings) for (const id of ['library', 'observatory', 'bathhouse', 'heroes', 'menagerie']) g.realm.tre.wings[id] = {start: 0, done: 0};
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 11*D/24; q.advance(1);
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; }
  { const LD = await import('/src/sim/ladder.js'); for (let k = 0; k < 20 && LD.nextNote(g); k++) LD.dropNote(g); }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); const R = q.hall.L.rooms, r = R['${room}'] || R.great;
  const AL = await import('/src/sim/alastair.js'); window.__shotWords = ['stage ' + HS.hallStage(g), 'house ' + JSON.stringify(AL.houseSite(g))];
  q.hall.cam = ${cam ? JSON.stringify(cam) : '[r.x + r.w/2 + .5, r.y + r.h/2 + .5]'}; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(3000); q.setSpeed(0); await wait(400);`;
const SHOTS = [];
for (const st of [1, 2, 3]){ SHOTS.push([`quarter-s${st}-whole`, at(st, 'great', .3, [62, 62])], [`quarter-s${st}-west`, at(st, 'great', .42, [36, 62])], [`quarter-s${st}-east`, at(st, 'great', .42, [96, 52])],
  [`lodge-s${st}`, at(st, 'lodge', 1, null)]); }
for (const k of ['E', 'Dearly', 'Dlate', 'C']) SHOTS.push([`house-${k}`, at(k, 'quarters', .8, [106, 34])]);
SHOTS.push(['house-s2', at(2, 'quarters', 1, null)], ['house-s3', at(3, 'quarters', 1, null)], ['wings-s3', at(3, 'heroes', .8, null)], ['menagerie-s3', at(3, 'menagerie', .8, null)]);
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
      console.log(name, 'ok', JSON.stringify(await p.evaluate(() => window.__shotWords || [])));
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

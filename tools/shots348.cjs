// Screenshots for iq-m5-348 (the Guild Quarter spread out, the great hall half as big again each way; the user, 29 Nov: "the
// main hall gets full too quickly. are we able to expand the entire grounds proportionally so we can have the hall
// bigger?"): the Quarter at ranks D, B and S at the usual zoom on the great hall and zoomed out whole, and the great hall at
// dinner with the roster full (heroes at home to the guild's beds); on the iPhone 16 Pro (402x874 at 2x). The same tool on
// an older tree takes the before (its cameras read from the rooms, so they frame the same things).
// Usage: node tools/shots348.cjs <outdir> [prefix] [port] [only,names]   (Playwright; python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/quarter348', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19848', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
/* by rank: the rooms' tier, the lodgings' tier, the Treasury's wings */
const SET = {D: ['D', 2, 1, false], B: ['B', 4, 3, true], S: ['S', 5, 3, true]};
const at = (rk, view, z, meal) => `const g = q.guild, HA = await import('/src/sim/hall.js'), [r0, t, lt, wings] = ${JSON.stringify(SET[rk])};
  for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = Math.min(HA.maxTier(id), HA.LODGINGS.includes(id) ? lt : t); g.project = null; g.realm.rank = r0; g.rank = r0;
  g.realm.tre = g.realm.tre || {}; g.realm.tre.wings = {}; if (wings) for (const id of ['library', 'observatory', 'bathhouse', 'heroes', 'menagerie']) g.realm.tre.wings[id] = {start: 0, done: 0};
  const f = Object.values(g.heroes)[0], beds = HA.guildBeds(g), want = ${meal ? 'beds' : 'Math.min(beds, 24)'};
  for (let k = 0; Object.keys(g.heroes).length < want; k++){ const n = 'Extra' + k; if (g.heroes[n]) continue; g.heroes[n] = Object.assign(JSON.parse(JSON.stringify(f)), {name: n, duty: ['train', 'rest', 'guard', 'smith'][k % 4]}); }
  if (g.company) g.company.members = (g.company.members || []).slice(0, 4);
  const D = HA.DAY || 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${meal ? 18.75 : 11}*D/24; q.advance(1);
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; }
  { const LD = await import('/src/sim/ladder.js'); for (let k = 0; k < 20 && LD.nextNote(g); k++) LD.dropNote(g); }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); const L = q.hall.L, r = L.rooms.great, HG = await import('/src/sim/hallgrid.js'), WR = HG.WALL_RING;
  q.hall.cam = ${view === 'whole' ? '[WR.x + WR.w/2, WR.y + WR.h/2 + 4]' : '[r.x + r.w/2 + .5, r.y + r.h/2 + .5]'}; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${meal ? 14000 : 3000}); q.setSpeed(0); await wait(400);
  let seated = 0, inG = 0; for (const w of q.hall.walkers.values()){ const x = Math.floor(w.x), y = Math.floor(w.y); if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h){ inG++; if (w.seated) seated++; } }
  window.__shotWords = ['beds ' + beds, 'heroes ' + Object.keys(g.heroes).length, 'in the great hall ' + inG + ', seated ' + seated, 'hall ' + r.w + 'x' + r.h, 'map ' + L.d.W + 'x' + L.d.H];`;
const SHOTS = [];
for (const rk of ['D', 'B', 'S']) SHOTS.push([`quarter-${rk}-usual`, at(rk, 'great', .8, false)], [`quarter-${rk}-whole`, at(rk, 'whole', .3, false)]);
SHOTS.push(['great-S-dinner', at('S', 'great', 1, true)], ['great-B-dinner', at('B', 'great', 1, true)]);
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

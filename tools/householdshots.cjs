// Screenshots of the household of the Guild Quarter (iq-m5-041) at phone size, 402x874 at 2x: the household at work at
// the hall restored (rank E) and at the seat of the guild (rank S), by day, and asleep in the lodge at night; the Guild
// screen's HOUSEHOLD tab; the ledger with the household's wages; the Company sheet's PACK tab.
// Needs Playwright and a local server. Usage: node tools/householdshots.cjs <outdir> [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/household', PORT = process.argv[3] || process.env.PORT || '8765', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
// the guild's rooms and rank, the household hired to what the seat wants and at home, the hall open, the camera at (x, y)
const at = (rooms, rank, cam, z, hour) => `const g = q.guild, H = await import('/src/sim/household.js'); for (const id of ${JSON.stringify(ROOMS)}) g.rooms[id] = (${JSON.stringify(rooms)})[id] || 0; g.realm.rank = '${rank}'; g.project = null; g.gold = 50000; (await import('/src/sim/ledger.js')).books(g).bal = g.gold;
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour || 11}*D/24; const HH = H.fixHousehold(g); HH.list = []; HH.errands = [];
  for (const r of H.ROLE_ORDER) for (let i = H.countOf(g, r); i < H.wantOf(g, r); i++){ const m = H.hireHelper(g, r, 'you'); if (m){ m.state = 'home'; m.at = 0; } } HH.errands = [];
  q.advance(1); q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(600); q.hall.cam = ${JSON.stringify(cam)}; q.zoom(${z}, 'hall'); await wait(3600);`;
const ALL = t => Object.fromEntries(ROOMS.map(id => [id, t]));
const E = {barracks: 1, tavern: 1, yard: 1, vault: 1, infirmary: 1, forge: 1, maproom: 1};
const SHOTS = [
  ['1-west', at(E, 'D', [22, 40], 1.4)],
  ['1-wide', at(E, 'D', [34, 40], .9)],
  ['3-west', at(ALL(3), 'S', [22, 42], 1.4)],
  ['3-wide', at(ALL(3), 'S', [36, 44], .9)],
  ['3-east', at(ALL(3), 'S', [54, 46], 1.3)],
  ['3-night', at(ALL(3), 'S', [16, 38], 1.6, 23)],
  ['guild-household', `q.hud.open({k: 'guild', tab: 'household'}); await wait(900);`],
  ['ledger', `const g = q.guild; for (let k = 0; k < 6; k++) q.advance(1800); q.hud.open({k: 'ledger', back: 'hallmap', tab: 'week'}); await wait(900);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js');
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/household-${name}.png`}); console.log(name, 'ok');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

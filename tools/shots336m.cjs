// Screenshots for iq-m5-336m (the Master Emeritus's hearth and dining table; the user, 26 Nov: "chairs look wrong, and there
// should be a nice sofa facing the fireplace and a grand round dining table"): the house in its walled garden at the seat's
// top stage, by day and in the evening, at the usual zoom and closer; on the iPhone 16 Pro (402x874 at 2x). The same tool on
// an older tree takes the before.
// Usage: node tools/shots336m.cjs <outdir> [prefix] [port] [only,names]   (Playwright; python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/house336m', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19842', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
/* the guild at rank S, every room at tier 5 (the family at home), the clock at an hour of the day, the camera on the house */
const at = (hour, z) => `const g = q.guild, HA = await import('/src/sim/hall.js');
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = HA.maxTier(id); g.project = null; g.realm.rank = 'S'; g.rank = 'S';
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour}*D/24; q.advance(1);
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; }
  { const LD = await import('/src/sim/ladder.js'); for (let k = 0; k < 20 && LD.nextNote(g); k++) LD.dropNote(g); }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); const r = q.hall.L.rooms.quarters;
  q.hall.cam = [r.x + r.w/2 - 1.5, r.y + r.h/2 + .5]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(3000); q.setSpeed(0); await wait(400);`;
const SHOTS = [['house-day', at(11, 1)], ['house-day-close', at(11, 1.75)], ['house-evening', at(19.5, 1)], ['house-evening-close', at(19.5, 1.75)], ['house-breakfast', at(7.6, 1.75)]];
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

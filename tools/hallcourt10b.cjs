// R10b, option A (the main session, 1 Dec): the great hall's court at each stage of its restoration, at the game's 1x
// (walls down) and zoomed out whole: the hall one buttressed range with its porch, the two flanking towers rising tier by
// tier, the walled forecourt before its south door, the treasure room behind it (RAID-HALL). Phone size, 402x874 at 3x.
//   node tools/hallcourt10b.cjs <outdir> [prefix] [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/hallcourt', PRE = process.argv[3] || 'after', PORT = process.argv[4] || '8873';
const STAGES = [[0, 'F'], [1, 'E'], [2, 'D'], [3, 'C'], [4, 'B'], [5, 'S']].filter(([t]) => !process.env.TIERS || process.env.TIERS.split(',').includes(String(t)));      // (TIERS=3,5: those alone)
(async () => { require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); q.setSpeed(1); q.hud.modal = null; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [t, rank] of STAGES) for (const [v, z] of [['1x', .8], ['whole', .45]]){
    await p.evaluate(async ([t, rank, z]) => { const q = window.__iq, g = q.guild, wait = ms => new Promise(r => setTimeout(r, ms)), H = await import('/src/sim/hall.js');
      for (const id of Object.keys(H.ROOMS)) g.rooms[id] = Math.min(t, H.maxTier(id));      /* (every room at the stage's tier: the hall's condition follows them) */ g.realm.rank = rank; g.realm.welcomed = true; g.project = null;
      const D = 1800; g.clock = (Math.floor(g.clock/D) + 1)*D + 11*D/24; q.advance(1); q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(700);
      const r = q.hall.L.rooms.great; q.hall.cam = [r.x + r.w/2, r.y + r.h + (z < 1 ? -2 : 1)]; q.zoom(z, 'hall'); await wait(3500); }, [t, rank, z]);
    await p.screenshot({path: `${OUT}/${PRE}-tier${t}-${v}.png`}); console.log(`tier${t}-${v} ok`); }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 6));
  await b.close(); })();

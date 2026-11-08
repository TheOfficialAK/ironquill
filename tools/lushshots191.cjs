// The lushness pass on the realm map (iq-m5-191): the realm map drawn on its own (no HUD, no cards), each region by day,
// one at night, one zoomed out, from one fixed realm (seed 1) and one fixed spring day, so a before and an after pair up.
// Usage: node tools/lushshots191.cjs <outdir> <port> [names] [month]
//   names: only views whose name starts with one of these (comma separated); month: 0..11 (the day picked in that month)
//   Each shot is a 400 x 400 canvas (deviceScaleFactor 1), PNG. BEFORE=1: the lushness pass switched off (LUSH_TUNE.on).
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/lush191', PORT = process.argv[3] || '19301', ONLY = process.argv[4] && process.argv[4] !== '-' ? process.argv[4].split(',') : null, MONTH = process.argv[5] != null ? +process.argv[5] : null;
const fs = require('fs');
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1200);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  const day = await p.evaluate(async ({MONTH, BEFORE}) => { const q = window.__iq, R = await import('/src/sim/realm.js'); q.setSpeed(0); const g = q.guild; g.realm.seed = 1;
    let d = 3; if (MONTH != null){ d = MONTH*28 + 3; } for (let k = d; k < d + 30; k++) if (R.weatherAt(g, k).k === 'clear'){ d = k; break; }
    for (const s of R.SITES) if (!g.realm.sites[s.id]) g.realm.sites[s.id] = {state: 'charted', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
    if (BEFORE){ const RM = await import('/src/view/realmmap.js'); if (RM.LUSH_TUNE) RM.LUSH_TUNE.on = false; q.realm.world = null; q.realm.seed = null; }      // (BEFORE=1: the open country as it was)
    q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 800)); return d; }, {MONTH, BEFORE: !!process.env.BEFORE});
  const RG = {vellmarch: [620, 2560], heartland: [2150, 2150], heartfields: [2500, 2250], gloamfen: [1850, 2980], cinder: [2400, 700], frostspine: [800, 900], frosthills: [1100, 1500], coast: [3500, 2600], lakes: [2250, 2450], fenlake: [1720, 3110]};
  const V = [];
  for (const [id, [x, y]] of Object.entries(RG)) V.push([`${id}-day`, x, y, 2, 11]);
  V.push(['heartland-night', 2150, 2150, 2, 23.2], ['out-heartland', 2250, 1950, 1, 11], ['heartland-wide', 2500, 2250, 1.5, 11]);
  let n = 0;
  for (const [name, x, y, Z, hour] of V){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue; n++;
    const url = await p.evaluate(async ({x, y, Z, hour, day}) => { const q = window.__iq, g = q.guild, M = q.realm; g.clock = (day - 1)*1800 + Math.round(hour*75);
      M.clouds.length = 0; M.rain.length = 0; M.zoom = Z; M.cam = [x, y]; M.follow = false;
      const cv = document.createElement('canvas'); cv.width = 400; cv.height = 400; const o = cv.getContext('2d');
      for (let k = 0; k < 600; k++){ M.zoom = Z; M.cam = [x, y]; M.tick(g, .05, hour); M.zoom = Z; M.draw(o, g, cv.width, cv.height, k/20); if (M.warm && k > 30) break; await new Promise(r => setTimeout(r, 0)); }
      for (let k = 0; k < 8; k++){ M.zoom = Z; M.cam = [x, y]; M.tick(g, .05, hour); M.zoom = Z; M.draw(o, g, cv.width, cv.height, 30 + k/20); }
      return cv.toDataURL('image/png'); }, {x, y, Z, hour, day});
    fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(url.split(',')[1], 'base64')); }
  console.log(V.length, 'views,', n, 'taken, day', day); if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();

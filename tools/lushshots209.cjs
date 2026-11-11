// The fen's and the Cinder Reach's working country and the Heartland's lighter hedges on the realm map (iq-m5-209): the map
// drawn on its own (no HUD), from one fixed realm (seed 1) and one fixed clear spring day, so a before and an after pair up.
// Usage: node tools/lushshots209.cjs <outdir> <port> [names] [month] [zoom]
//   names: only views whose name starts with one of these (comma separated); month 0..11; zoom overrides each view's
//   Each shot is a 400 x 400 canvas (deviceScaleFactor 1), PNG. D209=0: view/realmdress209.js switched off (the map before).
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/lush209', PORT = process.argv[3] || '8803', ONLY = process.argv[4] && process.argv[4] !== '-' ? process.argv[4].split(',') : null, MONTH = process.argv[5] != null && process.argv[5] !== '-' ? +process.argv[5] : null, ZOOM = process.argv[6] ? +process.argv[6] : null;
const fs = require('fs');
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1200);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  const day = await p.evaluate(async ({MONTH, OFF}) => { const q = window.__iq, R = await import('/src/sim/realm.js'); q.setSpeed(0); const g = q.guild; g.realm.seed = 1;
    let d = 3; if (MONTH != null){ d = MONTH*28 + 3; } for (let k = d; k < d + 30; k++) if (R.weatherAt(g, k).k === 'clear'){ d = k; break; }
    for (const s of R.SITES) if (!g.realm.sites[s.id]) g.realm.sites[s.id] = {state: 'charted', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
    if (OFF){ const D = await import('/src/view/realmdress209.js'); D.DRESS209.on = false; } q.realm.world = null; q.realm.seed = null;
    q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 800)); return d; }, {MONTH, OFF: process.env.D209 === '0'});
  const V = [
    ['cinder-adit', 2160, 440, 2.5, 11], ['cinder-tips', 1790, 610, 2.5, 11], ['cinder-frame', 2715, 330, 2.5, 11], ['cinder-pit', 2050, 425, 2.5, 11], ['cinder-wide', 2600, 900, 1.5, 11],
    ['fen-withy', 1600, 2470, 2.5, 11], ['fen-peat', 1720, 2560, 2.5, 11], ['fen-eel', 1700, 2550, 2.5, 11], ['fen-wide', 1550, 2600, 1.5, 11],
    ['heartland-wide', 2500, 2250, 1.5, 11], ['heartland-day', 2150, 2150, 2, 11], ['out-heartland', 2250, 1950, 1, 11], ['cinder-night', 2160, 440, 2.5, 23.2]];
  let n = 0;
  for (const [name, x, y, Z0, hour] of V){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue; n++; const Z = ZOOM || Z0;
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

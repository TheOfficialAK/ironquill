// The realm map fills when zoomed right out (iq-m5-292, the user's screenshots of 15 Nov: bare dark squares on the map
// "happens a lot when zoomed out"). At the map's least zoom a phone's screen holds about 76 chunks of land; the cache kept
// a fixed 60, so each new chunk threw away one still in view and the view never filled. This draws the map at the least
// zoom's size on a 17 Pro and a 16 Pro Max, waits until every chunk in view is painted, pans and waits again.
// Usage: node tools/realmholes292.cjs <port>         prints "the realm map fills when zoomed out" when it holds
const { chromium } = require('./police/fixedguild.cjs');
const PORT = process.argv[2] || '8765';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => { const q = window.__iq, g = q.guild, M = q.realmMap; q.setSpeed(0);
    const cv = document.createElement('canvas'), out = [];
    // the least realm zoom (0.5) at a 3x phone's world scale: 17 Pro (1206 x 2622) and 16 Pro Max (1320 x 2868)
    for (const [name, vw, vh] of [['17 Pro', 804, 1748], ['16 Pro Max', 880, 1912]]){ cv.width = vw; cv.height = vh; const o = cv.getContext('2d');
      for (const [x, y] of [[2250, 1950], [2700, 2300], [1200, 2600]]){ M.cam = [x, y]; M.follow = false; M.warm = false;
        let k = 0; for (; k < 400 && !M.warm; k++) M.draw(o, g, vw, vh, k/20);
        out.push({name, at: x + ',' + y, filled: !!M.warm, frames: k, inView: M.world.inView ? M.world.inView.size : 0}); } }
    return out; });
  let bad = 0; for (const x of r){ console.log(`${x.filled ? 'ok  ' : 'FAIL'} ${x.name} at ${x.at}: ${x.filled ? 'every chunk in view painted after ' + x.frames + ' frames' : 'never filled'} (${x.inView} chunks in view)`); if (!x.filled) bad++; }
  if (errs.length){ console.log('FAIL page errors: ' + errs.slice(0, 3).join(' | ')); bad++; }
  if (!bad) console.log('the realm map fills when zoomed out');
  await b.close(); process.exit(bad ? 1 : 0);
})();

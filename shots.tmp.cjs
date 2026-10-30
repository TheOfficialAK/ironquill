// scratch: shots of a town spot. node shots.tmp.cjs port outdir prefix place svc|x,y zoom open(0/1) [hour]
const { chromium } = require('playwright');
const [PORT, OUT, PFX, PLACE, WHAT, Z, OPEN, HOUR] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async ([id, z, open, hour]) => { const q = window.__iq; q.setSpeed(0); q.hud.modal = null; const M = await import('/src/view/citymap.js'); M.CITY.closed = open !== '1';
    if (hour){ const D = (await import('/src/sim/realm.js')).DAY; q.guild.clock = Math.floor((q.guild.clock || 0)/D)*D + D*(+hour)/24; }
    q.hud.open({k: 'town', place: id}); q.zoom(+z, 'town'); }, [PLACE, Z, OPEN, HOUR]);
  await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 120000}).catch(() => {});
  const at = await p.evaluate(what => { const q = window.__iq, t = q.town; let c = null;
    if (/^\d/.test(what)) c = what.split(',').map(Number); else { const b = t.L.bld.find(b => b.svc === what || b.id === what); if (b) c = [b.x + b.w/2, b.y + b.h/2]; }
    if (c){ t.cam = c.slice(); t.stage.follow = false; } return c; }, WHAT);
  await p.waitForTimeout(3500);
  await p.screenshot({path: `${OUT}/${PFX}.png`}); console.log(PFX, at);
  await b.close();
})();

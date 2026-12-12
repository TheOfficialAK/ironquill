// Where a busy town's frame goes, by leaving one layer out at a time (iq-m5-404 study; the user, 12 Dec: "prevent redrawing
// fixed assets"): each town held at its square with the CPU slowed like a phone's, frame times taken with everything drawn,
// then without the buildings, without the ground, without both. Needs the probe's patch of world.js (globalThis.__skip).
// Not a pass or fail check. Usage: node tools/townskip.cjs [port] [places]   (SLOW=4, ZOOM=1.6, SECS=4)
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8765', PLACES = (process.argv[3] || 'town,saltmere,highmoor').split(',');
const SLOW = +(process.env.SLOW || 4), Z = +(process.env.ZOOM || 1.6), SECS = +(process.env.SECS || 4), DPR = +(process.env.DPR || 3), ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: DPR, hasTouch: true, isMobile: true}); const p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(1); q.hud.modal = null; });
  const cdp = await c.newCDPSession(p);
  const frames = secs => p.evaluate(secs => new Promise(res => { const fr = []; let last = performance.now(); const t0 = last;
    const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (t - t0 < secs*1000) requestAnimationFrame(tick); else { fr.shift(); fr.sort((a, b) => a - b); res({n: fr.length, p50: +fr[fr.length >> 1].toFixed(1), p95: +fr[Math.floor(fr.length*.95)].toFixed(1)}); } }; requestAnimationFrame(tick); }), secs);
  for (const id of PLACES){
    await p.evaluate(id => window.__iq.hud.open({k: 'town', place: id}), id);
    await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 180000});
    await p.evaluate(z => { const q = window.__iq; q.zoom(z, 'town'); q.town.stage.follow = false; q.town.followId = null; q.town.cam = q.town.L.square.slice(); }, Z);
    await p.waitForTimeout(3000);
    for (const [name, skip] of [['all', {}], ['no buildings', {b: 1}], ['no ground', {g: 1}], ['no both', {b: 1, g: 1}], ['all again', {}]].filter(v => !ONLY.length || ONLY.includes(v[0]))){
      await p.evaluate(s => { globalThis.__skip = s; }, skip); await p.waitForTimeout(400);
      await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW}); const F = await frames(SECS); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
      console.log(`@@SKIP ${id} x${Z} dpr${DPR} ${name}: p50 ${F.p50}ms p95 ${F.p95}ms (${F.n} frames)`); }
  }
  await b.close();
})();

// The still frame in the towns (iq-m5-403; the user, 12 Dec: "prevent redrawing fixed assets"): each town stood still at
// its square, drawn whole every frame (TOWN_STILL off) and then with the still parts kept (on). Prints, for each, the
// frame times, the town's own drawing time, and the canvas calls a frame (the frame meter's count, view/framemeter.js);
// with the still frame on, how its frames went (view/stillframe.js STILL.n) and its self-check: every patched picture
// laid again whole and compared, pixel for pixel (STILL.verify). Ends "town still checks pass" when every patched
// picture matched and no town drew more with the still frame than without it. Needs the local server and Playwright.
// Usage: node tools/townstill.cjs [port] [places]   (SLOW=4: the CPU slowed like a phone's; ZOOMS=.8,1.6; SECS=3)
const { chromium } = require('playwright');
const PORT = process.argv[2] || process.env.PORT || '8765', PLACES = (process.argv[3] || process.env.PLACES || 'town,saltmere,highmoor,unfoot').split(',');
const ZOOMS = (process.env.ZOOMS || '1.6,.8').split(',').map(Number), SECS = +(process.env.SECS || 3), SLOW = +(process.env.SLOW || 1);
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(1); q.hud.modal = null; const g = q.guild; g.settings = Object.assign(g.settings || {}, {meter: true}); });
  if (SLOW > 1){ const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW}); }
  const measure = secs => p.evaluate(async secs => { const wait = ms => new Promise(r => setTimeout(r, ms)), FM = globalThis.__IQ_FM, ST = globalThis.__IQ_STILLFRAME, fr = [];
    const n0 = Object.assign({}, ST.n), c0 = FM.calls; let last = performance.now(), on = true; const TP = globalThis.__IQ_TOWN = {view: [], draw: [], tick: []};
    const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    await wait(secs*1000); on = false; fr.shift(); const calls = FM.calls - c0; globalThis.__IQ_TOWN = null;
    const pc = (L, q) => { const a = L.slice().sort((x, y) => x - y); return a.length ? +a[Math.min(a.length - 1, Math.floor(a.length*q))].toFixed(1) : 0; };
    const dn = {}; for (const k of Object.keys(ST.n)) dn[k] = +((ST.n[k] || 0) - (n0[k] || 0)).toFixed(2);
    return {frames: fr.length, p50: pc(fr, .5), p95: pc(fr, .95), draw50: pc(TP.draw, .5), draw95: pc(TP.draw, .95), view50: pc(TP.view, .5), calls: Math.round(calls/Math.max(1, TP.draw.length)), still: dn}; }, secs);
  const fails = [], rows = [];
  for (const id of PLACES){
    await p.evaluate(id => { const q = window.__iq; q.hud.open({k: 'town', place: id}); }, id);
    await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 180000}).catch(() => fails.push(`${id}: the town never finished opening`));
    for (const z of ZOOMS){
      await p.evaluate(z => { const q = window.__iq; q.zoom(z, 'town'); q.town.stage.follow = false; q.town.followId = null; q.town.cam = q.town.L.square.slice(); }, z);
      await p.waitForTimeout(2500);      // (the paintings near the camera done, the camera settled)
      await p.evaluate(async () => { (await import('/src/view/citymap.js')).TOWN_STILL.on = false; }); await p.waitForTimeout(600);
      const off = await measure(SECS);
      await p.evaluate(async () => { (await import('/src/view/citymap.js')).TOWN_STILL.on = true; }); await p.waitForTimeout(800);
      const on = await measure(SECS);
      await p.evaluate(() => { globalThis.__IQ_STILLFRAME.verify = true; }); const ver = await measure(Math.min(2, SECS)); await p.evaluate(() => { globalThis.__IQ_STILLFRAME.verify = false; });
      const r = {place: id, zoom: z, off, on, verified: ver.still.checked || 0, offPixels: ver.still.off || 0};
      rows.push(r); console.log(`${(id + ' x' + z).padEnd(16)} off ${JSON.stringify(off)}\n${''.padEnd(16)} on  ${JSON.stringify(on)}\n${''.padEnd(16)} self-check: ${r.verified} patched pictures, ${r.offPixels} pixels differ`);
      if (r.offPixels > 0) fails.push(`${id} x${z}: a patched picture differs from the frame drawn whole (${r.offPixels} pixels over ${r.verified} frames)`);
      if (on.still.part + on.still.rest + on.still.full === 0 && on.still.direct < on.frames*.9) fails.push(`${id} x${z}: the still frame never ran`);
      if (on.calls > off.calls*1.05 + 20) fails.push(`${id} x${z}: more canvas calls a frame with the still frame (${on.calls}) than without (${off.calls})`); } }
  await p.evaluate(async () => { (await import('/src/view/citymap.js')).TOWN_STILL.on = true; });
  if (errs.length) fails.push('page errors: ' + [...new Set(errs)].slice(0, 4).join(' | '));
  console.log('@@TOWNSTILL ' + JSON.stringify(rows));
  if (fails.length){ console.log('FAIL\n  ' + fails.join('\n  ')); process.exitCode = 1; } else console.log('town still checks pass');
  await b.close();
})();

// Frame times in the big towns (the user's point 27, 31 Oct: "lag in major towns, and when panning right the assets on
// the left disappear too early"), on this machine's CPU (SLOW=4 slows it like a phone): Greywater, Saltmere and Highmoor, each stood still at
// the default zoom (the furthest out), panned right, and panned at 1.6x. Prints the 50th and 95th percentile and the
// worst frames, and the town's own time per frame (view: CityMap.view, draw: WorldView.draw, tick: the walkers). Needs the local server and Playwright.
// Usage: node tools/townperf.cjs [port] [places]   (PEEK=0: no peeking in by panning, iq-m5-115; ASH=0, SMOKE=0: Cinderhold's ash and coal smoke left out, iq-m5-085; WATER=0: the water's edges without their faces and lap, iq-m5-195; LAP=0: no lap at soft banks and no bob, iq-m5-209; RIG=0: without the part-based rig, view/rig.js; SEATS=0: nobody sits down, iq-m5-068)
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8793', PLACES = (process.argv[3] || 'town,saltmere,highmoor').split(',');
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); const p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(1); q.hud.modal = null; });
  if (process.env.DAY) await p.evaluate(D => { const g = window.__iq.guild; g.clock = (D - 1)*1800 + Math.round(11*75); g.realm.lastHour = Math.floor(g.clock/75); g.realm.lastDay = Math.floor(g.clock/1800); }, +process.env.DAY);      // a day of the year (DAY=291: Deepwinter, its snow, iq-m5-336k)
  if (process.env.RIG === '0') await p.evaluate(async () => { (await import('/src/view/rig.js')).ANIM.on = false; });      // the old drawing, for comparison (iq-m5-065)
  if (process.env.PUB === '0') await p.evaluate(async () => { (await import('/src/view/citymap.js')).PUB.on = false; });      // the common rooms' people left out (iq-m5-076), to tell their cost from the bigger buildings'
  if (process.env.PEEK === '0') await p.evaluate(async () => { (await import('/src/view/citymap.js')).PEEK.on = false; });      // no peeking in by panning (iq-m5-115), to tell its cost from the bigger buildings'
  if (process.env.SEATS === '0') await p.evaluate(async () => { (await import('/src/view/seating.js')).SIT.on = false; });      // nobody sits down (iq-m5-068), to tell the seating's cost from the furniture's
  if (process.env.ASH === '0') await p.evaluate(async () => { (await import('/src/view/weather.js')).ASH_AIR.on = false; });      // no ash in Cinderhold's air (iq-m5-085), to tell its cost
  if (process.env.WATER === '0') await p.evaluate(async () => { (await import('/src/view/ground.js')).WSIDE.on = false; (await import('/src/view/waterlap.js')).LAP.on = false; });      // the towns' water's edges without their faces and lap (iq-m5-195), to tell their cost
  if (process.env.LAP === '0') await p.evaluate(async () => { const WL = await import('/src/view/waterlap.js'); WL.LAP.bank = false; WL.LAP.bob = 0; });      // no lap at the soft banks and no boats bobbing (iq-m5-209), to tell their cost
  if (process.env.SMOKE === '0') await p.evaluate(async () => { (await import('/src/view/world.js')).WorldView.prototype.coalSmoke = function(){}; });      // no coal smoke (iq-m5-085)
  const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: +(process.env.SLOW || 1)});
  const out = {};
  for (const id of PLACES){
    await p.evaluate(id => { const q = window.__iq; q.hud.open({k: 'town', place: id}); q.zoom(.8, 'town'); }, id);
    await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 120000}).catch(() => {});
    await p.waitForTimeout(2500);
    for (const [name, z, pan] of [['still', .8, false], ['pan right', .8, true], ['pan at 1.6x', 1.6, true]]){
      await p.evaluate(z => { const q = window.__iq; q.zoom(z, 'town'); q.town.cam = q.town.L.square.slice(); }, z);
      await p.waitForTimeout(900);
      const drag = pan ? (async () => { await p.waitForTimeout(100); for (let k = 0; k < 3; k++){ await p.mouse.move(330, 500); await p.mouse.down(); for (let i = 0; i < 24; i++){ await p.mouse.move(330 - i*11, 500); await p.waitForTimeout(25); } await p.mouse.up(); } })() : null;
      const r = await p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), fr = []; let last = performance.now(), on = true; const TP = globalThis.__IQ_TOWN = {view: [], draw: [], tick: []};
        const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
        await wait(3000); on = false; fr.shift(); fr.sort((a, b) => a - b); globalThis.__IQ_TOWN = null;
        const pc = (L, q) => { const a = L.slice().sort((x, y) => x - y); return a.length ? +a[Math.min(a.length - 1, Math.floor(a.length*q))].toFixed(1) : 0; };
        return {frames: fr.length, p50: +fr[Math.floor(fr.length*.5)].toFixed(1), p95: +fr[Math.floor(fr.length*.95)].toFixed(1), worst: fr.slice(-3).reverse().map(x => Math.round(x)),
          js50: +(pc(TP.view, .5) + pc(TP.draw, .5) + pc(TP.tick, .5)).toFixed(1), view: pc(TP.view, .5), draw: pc(TP.draw, .5), drawP95: pc(TP.draw, .95), tick: pc(TP.tick, .5)}; });
      if (drag) await drag;
      out[id + ' ' + name] = r; console.log((id + ' ' + name).padEnd(30), JSON.stringify(r)); } }
  await b.close();
})();

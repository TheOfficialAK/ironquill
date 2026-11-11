// Frame times in a busy dungeon fight (iq-m5-065, the part-based rig): a Grade III contract at the Pale Watch stepped to
// its first fight, then three seconds at speed 1, the 50th and 95th percentile frames and the world's draw time.
// Usage: node tools/fightperf65.cjs [port]   (SLOW=4 slows the CPU like a phone; RIG=0 draws without the rig; GROUPS=0 or 1 the
// dungeon's standing dressing groups off or on, view/dundress.js)
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8865';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  if (process.env.RIG === '0') await p.evaluate(async () => { (await import('/src/view/rig.js')).ANIM.on = false; });
  if (process.env.GROUPS) await p.evaluate(async on => { (await import('/src/view/dundress.js')).DUNDRESS.groups = on; }, process.env.GROUPS === '1');      // (iq-m5-209: GROUPS=0 the dungeon dressing's standing groups off, iq-m5-195's single pieces)
  const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: +(process.env.SLOW || 1)});
  const out = [];
  for (const seed of [31, 44, 57]){
    const r = await p.evaluate(async seed => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.modal = null; q.hud.showResult = null;
      const run = q.testRun({seed, site: 'palewatch', weather: null}); q.setSpeed(0); for (let k = 0; k < 60000 && !run.inFight && !run.result; k++) q.step(1);
      q.setSpeed(1); q.zoom(2, "run"); await wait(2500); const fr = []; let last = performance.now(), on = true;
      const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      await wait(4000); on = false; fr.shift(); fr.sort((a, b) => a - b);
      return {seed, frames: fr.length, p50: +fr[Math.floor(fr.length*.5)].toFixed(1), p95: +fr[Math.floor(fr.length*.95)].toFixed(1), units: run.heroes.length + run.foes.filter(f => f.alive).length}; }, seed);
    out.push(r); console.log(JSON.stringify(r)); }
  await b.close();
})();

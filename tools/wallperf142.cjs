// Frame time with the built dungeon walls (iq-m5-142, the user's point 11) against the old wall sprites, in a big
// dungeon on a phone shape (402x874 at 3x; SLOW=4 slows the CPU like a phone): a grand contract (the Ashgate, Grade
// VIII, and Kingsgrave, Grade VII) played a while, the camera at the resting zoom and at 1.6x, stood still and panned;
// WALLART on and off taken turn about from the same frame, each for a few seconds. Prints the world's draw time (the
// median and the 95th percentile) and the frame times.
// Usage: node tools/wallperf142.cjs [port] [sites]
const { chromium } = require('playwright');
const PORT = process.argv[2] || '19320', SITES = (process.argv[3] || 'ashgate,kingsgrave').split(',');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; for (const h of Object.values(q.guild.heroes)) h.lv = Math.max(h.lv || 1, 60);
    const W = (await import('/src/view/world.js')).WorldView, d0 = W.prototype.draw; globalThis.__WT = []; W.prototype.draw = function(...a){ const t = performance.now(); const r = d0.apply(this, a); if (globalThis.__WT) globalThis.__WT.push(performance.now() - t); return r; }; });
  const cdp = await c.newCDPSession(p);
  for (const site of SITES){
    await p.evaluate(async site => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      q.testRun({seed: 909, site, weather: null, pzAvoid: []}); const run = q.run; for (let k = 0; k < 6000 && !run.result && run.t < 240; k++) q.step(4); q.hud.modal = null; q.hud.banner = null; q.setSpeed(1); }, site);
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: +(process.env.SLOW || 1)});
    for (const [name, z, pan] of [['rest', .64, false], ['rest panned', .64, true], ['1.6x', 1.6, false]]){
      for (const on of [false, true, false, true]){
        await p.evaluate(async ([z, on]) => { (await import('/src/view/wallart.js')).WALLART.on = on; window.__iq.zoom(z, 'run'); }, [z, on]); await p.waitForTimeout(1200);
        const drag = pan ? (async () => { for (let k = 0; k < 2; k++){ await p.mouse.move(300, 500); await p.mouse.down(); for (let i = 0; i < 24; i++){ await p.mouse.move(300 - i*8, 500 - i*4); await p.waitForTimeout(30); } await p.mouse.up(); } })() : null;
        const r = await p.evaluate(async () => { const WS = (await import('/src/view/wallart.js')).wallStats; const wait = ms => new Promise(r => setTimeout(r, ms)), fr = []; let last = performance.now(), go = true; globalThis.__WT = [];
          const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (go) requestAnimationFrame(tick); }; requestAnimationFrame(tick); await wait(2500); go = false;
          const pc = (L, q) => { const a = L.slice().sort((x, y) => x - y); return a.length ? +a[Math.min(a.length - 1, Math.floor(a.length*q))].toFixed(2) : 0; };
          const out = {paints: WS.painted, paintMs: +(WS.ms/Math.max(1, WS.painted)).toFixed(2), frames: fr.length, f50: pc(fr.slice(1), .5), f95: pc(fr.slice(1), .95), d50: pc(globalThis.__WT, .5), d95: pc(globalThis.__WT, .95)}; return out; });
        if (drag) await drag;
        console.log(`${site.padEnd(11)} ${name.padEnd(12)} ${on ? 'built ' : 'old   '} draw p50 ${String(r.d50).padStart(6)} ms  p95 ${String(r.d95).padStart(6)} ms   frame p50 ${r.f50} p95 ${r.f95} (${r.frames} frames; blocks painted so far ${r.paints}, ${r.paintMs} ms each)`); } }
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1}); }
  await b.close();
})();

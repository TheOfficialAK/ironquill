// Frame times while the ground is painted (view/ground.js), on a phone-like CPU (4x slowed): opening a road scene,
// a dungeon, the capital and panning across it. Prints the longest frames and the 95th percentile, ground on and off.
// Needs the local server (python3 -m http.server 8766) and Playwright. Usage: node tools/groundperf.cjs [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8766';
const CASES = [
  ['scene open', `await q.testScene('pedlar'); q.hud.watchScene = true; q.hud.modal = null;`],
  ['dungeon open', `q.hud.watchScene = false; q.testRun({seed: 4242, site: 'palewatch'}); q.hud.modal = null;`],
  ['capital open', `q.hud.open({k: 'town', place: 'highmoor'});`],
  ['capital pan', 'DRAG'],
];
(async () => {
  const b = await chromium.launch();
  for (const off of [false, true]){
    const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
    await p.evaluate(async off => { const q = window.__iq, G = await import('/src/view/ground.js'); G.GROUND.on = !off; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; }, off);
    const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
    for (let [name, js] of CASES){
      let drag = null; if (js === 'DRAG'){ drag = (async () => { await p.waitForTimeout(100); for (let k = 0; k < 3; k++){ await p.mouse.move(200, 600); await p.mouse.down(); for (let i = 0; i < 20; i++){ await p.mouse.move(200 - i*12, 600 - i*14); await p.waitForTimeout(30); } await p.mouse.up(); } })(); js = ''; }
      const r = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), fr = []; let last = performance.now(), on = true;
        const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
        await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); await wait(3000); on = false;
        const G = globalThis.__IQ_GROUND || {}; fr.sort((a, b) => b - a); return {groundMs: Math.round(G.ms || 0), frames: fr.length, worst: fr.slice(0, 4).map(Math.round), p95: Math.round(fr[Math.floor(fr.length*.05)])}; }, js);
      if (drag) await drag;
      console.log(off ? 'ground off' : 'ground on ', name.padEnd(13), JSON.stringify(r));
    }
    console.log(JSON.stringify(await p.evaluate(() => globalThis.__IQ_GROUND)));
    await c.close();
  }
  await b.close();
})();

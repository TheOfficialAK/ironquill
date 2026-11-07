// The stride against the old walk in one session (iq-m5-154, from tools/rigab65.cjs): in a town (or a fight), the world's draw time per frame
// with the stride (feet that never slide) and with the old walk, switching every two seconds so both see the same crowd, CPU and moment.
// Usage: node tools/strideab154.cjs [port] [place|fight] [rounds]   (SLOW=4 slows the CPU like a phone; WARM=ms settles first)
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8865', WHERE = process.argv[3] || 'highmoor', ROUNDS = +(process.argv[4] || 6);
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: +(process.env.SLOW || 1)});
  await p.evaluate(ms => { globalThis.__WARM = ms; }, +(process.env.WARM || 4000));      // WARM: milliseconds to settle first (the crowd's frames painted)
  const r = await p.evaluate(async ([WHERE, ROUNDS]) => { const q = window.__iq, w = ms => new Promise(r => setTimeout(r, ms)), R = await import('/src/view/rig.js'), RD = await import('/src/view/rigdata.js'), { WorldView } = await import('/src/view/world.js');
    q.setSpeed(1); q.hud.modal = null; q.hud.showResult = null;
    if (WHERE === 'fight'){ const run = q.testRun({seed: 31, site: 'palewatch', weather: null}); q.setSpeed(0); for (let k = 0; k < 60000 && !run.inFight && !run.result; k++) q.step(1); q.setSpeed(1); q.zoom(2, 'run'); }
    else { q.hud.open({k: 'town', place: WHERE}); q.zoom(.8, 'town'); for (let i = 0; i < 300 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await w(250); q.town.cam = q.town.L.square.slice(); }
    const T = {on: [], off: []}, orig = WorldView.prototype.draw; WorldView.prototype.draw = function(...a){ const t = performance.now(), v = orig.apply(this, a); (RD.STRIDE.on ? T.on : T.off).push(performance.now() - t); return v; };
    await w(+(globalThis.__WARM || 4000)); T.on.length = 0; T.off.length = 0; const RT = globalThis.__IQ_RIGT = {ms: 0, n: 0, miss: 0};      // (both warm first)
    for (let i = 0; i < ROUNDS; i++){ RD.STRIDE.on = i % 2 === 0; await w(2000); }
    RD.STRIDE.on = true; WorldView.prototype.draw = orig;
    const st = L => { const a = L.slice().sort((x, y) => x - y); return {n: a.length, p50: +a[Math.floor(a.length*.5)].toFixed(2), p95: +a[Math.floor(a.length*.95)].toFixed(2), mean: +(a.reduce((s, x) => s + x, 0)/a.length).toFixed(2)}; };
    const lp = R.ANIM.pairs, lm = R.ANIM.legMs; globalThis.__IQ_RIGT = null; return {pairs: lp, legMs: +(lm || 0).toFixed(1), stride: st(T.on), oldWalk: st(T.off), inRig: {msAFrame: +(RT.ms/Math.max(1, T.on.length)).toFixed(2), figuresAFrame: +(RT.n/Math.max(1, T.on.length)).toFixed(1), missed: RT.miss}}; }, [WHERE, ROUNDS]);
  console.log(WHERE, 'world draw ms:', JSON.stringify(r)); await b.close();
})();

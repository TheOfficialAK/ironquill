// Where a town's frame goes (iq-m5-403; the user, 12 Dec: "prevent redrawing fixed assets"): each town stood still at its
// square with the CPU slowed like a phone's (SLOW, default 4), the page's own CPU profile taken for SECS seconds, and the
// functions that took the most of it listed by their own time (and by their time with what they call), with the frame
// times beside. Used to find what to keep drawn rather than draw again; not a pass or fail check.
// Usage: node tools/townprof.cjs [port] [places]   (SLOW=4, ZOOM=1.6, SECS=4, TOP=40)
const { chromium } = require('playwright');
const PORT = process.argv[2] || process.env.PORT || '8765', PLACES = (process.argv[3] || process.env.PLACES || 'town,saltmere').split(',');
const SLOW = +(process.env.SLOW || 4), Z = +(process.env.ZOOM || 1.6), SECS = +(process.env.SECS || 4), TOP = +(process.env.TOP || 40);
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); const p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(1); q.hud.modal = null; });
  const cdp = await c.newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 200});
  for (const id of PLACES){
    await p.evaluate(id => window.__iq.hud.open({k: 'town', place: id}), id);
    await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 180000});
    await p.evaluate(z => { const q = window.__iq; q.zoom(z, 'town'); q.town.stage.follow = false; q.town.followId = null; q.town.cam = q.town.L.square.slice(); }, Z);
    await p.waitForTimeout(3000);
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW});
    const frames = p.evaluate(secs => new Promise(res => { const fr = []; let last = performance.now(); const t0 = last;
      const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (t - t0 < secs*1000) requestAnimationFrame(tick); else { fr.shift(); fr.sort((a, b) => a - b); res({n: fr.length, p50: +fr[fr.length >> 1].toFixed(1), p95: +fr[Math.floor(fr.length*.95)].toFixed(1)}); } }; requestAnimationFrame(tick); }), SECS);
    await cdp.send('Profiler.start'); const F = await frames; const {profile} = await cdp.send('Profiler.stop');
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
    const byId = new Map(profile.nodes.map(n => [n.id, n])), self = new Map(), dt = profile.timeDeltas; let total = 0;
    profile.samples.forEach((id, i) => { const d = dt[i] || 0; total += d; self.set(id, (self.get(id) || 0) + d); });
    const key = n => { const f = n.callFrame; return `${f.functionName || '(anon)'} ${f.url.replace(/^.*\/src\//, '')}:${f.lineNumber + 1}`; };
    const own = new Map(), inc = new Map(), parent = new Map();
    for (const n of profile.nodes) for (const ch of n.children || []) parent.set(ch, n.id);
    for (const [id, d] of self){ const n = byId.get(id); own.set(key(n), (own.get(key(n)) || 0) + d); const seen = new Set(); for (let q = id; q != null; q = parent.get(q)){ const k = key(byId.get(q)); if (!seen.has(k)){ seen.add(k); inc.set(k, (inc.get(k) || 0) + d); } } }
    const pct = v => (100*v/total).toFixed(1).padStart(5) + '%';
    console.log(`\n=== ${id} x${Z} SLOW ${SLOW}: frames ${F.n}, p50 ${F.p50}ms, p95 ${F.p95}ms`);
    console.log('-- own time'); [...own].sort((a, b) => b[1] - a[1]).slice(0, TOP).forEach(([k, v]) => console.log(pct(v), k));
    console.log('-- with what it calls'); [...inc].sort((a, b) => b[1] - a[1]).slice(0, TOP).forEach(([k, v]) => console.log(pct(v), k));
  }
  await b.close();
})();

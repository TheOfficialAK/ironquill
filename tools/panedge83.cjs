// Panning a great town never shows black at an edge (iq-m5-083, the user, 3 Nov: "when panning across large towns the
// edge from where im panning from seems to disappear a touch too fast and i can see black"). Highmoor, Saltmere and
// Cinderhold by day, at the furthest-out zoom, the usual and close: the camera flicked across the town (as a fast drag
// does, town.pan each frame) left, right, up and down, a shot every few frames; in each shot the world area (below the
// header, above the cards) is counted for black pixels (the empty canvas where ground, a building or a thing was dropped
// or not yet painted: blocks of 10x10 pixels wholly dark and flat). Prints the worst share of black a shot, by place and zoom, and "no black edges" when none is
// over BLACK. Also the frame times while panning (p50, p95). Needs the local server.
// Usage: node tools/panedge83.cjs [port] [places] [outdir]
const { chromium } = require('playwright');
const PORT = process.argv[2] || process.env.PORT || '8765', PLACES = (process.argv[3] || 'highmoor,saltmere,cinderhold').split(','), OUT = process.argv[4] || null, BLACK = .012;      // (a lamp post or a stain is flat and dark too: about half a per cent at most; main at iq-m5-080 showed 4 to 15)
if (OUT) require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  let bad = 0; const rows = []; if (OUT) await p.evaluate(() => { window.__PANSHOT = {}; });
  for (const place of PLACES){
    await p.evaluate(async place => { const q = window.__iq, G = q.guild, DAY = 1800, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(1); q.hud.modal = null;
      const day = Math.floor(G.clock/DAY) + 1; G.clock = day*DAY + 11*DAY/24; q.hud.open({k: 'town', place}); for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); }, place);
    for (const z of [.8, 1.6, 3]){
      const r = await p.evaluate(async z => { const q = window.__iq, t = q.town, wait = ms => new Promise(r => setTimeout(r, ms)); q.zoom(z, 'town'); t.cam = t.L.square.slice(); await wait(2500);
        const W = t.L.d.W, H = t.L.d.H, fr = []; let last = performance.now(), worst = 0, shots = 0, n = 0;
        const blackOf = () => { const cs = document.getElementById('screen'), g = cs.getContext('2d'), h0 = Math.floor(cs.height*.24), h1 = Math.floor(cs.height*.8), w = cs.width, D = g.getImageData(0, h0, w, h1 - h0).data, B = 10; let k = 0, all = 0;
          // blocks of 10x10 pixels wholly dark and flat, the empty canvas (dark stone, a pane or a beam has texture; a missing chunk or house is flat)
          for (let by = 0; by + B <= h1 - h0; by += B) for (let bx = 0; bx + B <= w; bx += B){ all++; let dark = 0, lo = 255, hi = 0; for (let y = by; y < by + B; y += 2) for (let x = bx; x < bx + B; x += 2){ const i = (y*w + x)*4, v = D[i] + D[i + 1] + D[i + 2]; if (D[i] < 26 && D[i + 1] < 24 && D[i + 2] < 34) dark++; if (v < lo) lo = v; if (v > hi) hi = v; } if (dark >= 25 && hi - lo <= 6) k++; }
          return k/all; };
        // flicks: 1.6 s each way, the screen moving about a third of its width a tenth of a second
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]]){ const t0 = performance.now();
          while (performance.now() - t0 < 1600){ await new Promise(r => requestAnimationFrame(r)); const now = performance.now(); fr.push(now - last); last = now; n++;
            const sp = 34/Math.max(.6, z); t.pan(dx*sp, dy*sp*.6); t.cam[0] = Math.max(30, Math.min(W - 30, t.cam[0])); t.cam[1] = Math.max(30, Math.min(H - 30, t.cam[1]));
            if (n % 4 === 0){ shots++; const k = blackOf(); if (k > worst){ worst = k; if (window.__PANSHOT) window.__PANSHOT.url = document.getElementById('screen').toDataURL(); } } } }
        fr.sort((a, b) => a - b); return {z, worst: +worst.toFixed(4), shots, p50: +fr[Math.floor(fr.length*.5)].toFixed(1), p95: +fr[Math.floor(fr.length*.95)].toFixed(1)}; }, z);
      if (OUT){ const url = await p.evaluate(() => window.__PANSHOT && window.__PANSHOT.url); if (url) require('fs').writeFileSync(`${OUT}/${place}_z${z}_worst.png`, Buffer.from(url.split(',')[1], 'base64')); }
      if (r.worst > BLACK) bad++; rows.push(`${place.padEnd(11)} zoom ${String(z).padEnd(4)} worst black ${(r.worst*100).toFixed(2)}% of the view (${r.shots} shots), frames p50 ${r.p50} ms p95 ${r.p95} ms`); console.log(rows[rows.length - 1]); } }
  console.log(bad ? `${bad} pans showed black at an edge (over ${BLACK*100}% of the view)` : 'no black edges');
  await b.close();
})();

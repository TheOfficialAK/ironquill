// The great casts' warps (wishlist 1, the fancy skills: a ring running out from a Mastery, Legendary or Ascended strike, heat
// over a fire or dawn mark), tried in the browser's own WebGL: drawn, nothing moved when there is nothing to move, pixels
// moved only within reach and taken from the scene, capped a frame, no GL error (tools/warp416.html).
//   node tools/warp416.cjs [port]    (the repo served on the port: python3 -m http.server 8765)
const { chromium } = require('./police/fixedguild.cjs');
(async () => { const port = process.argv[2] || 8765, b = await chromium.launch(); let R = null;
  try { const p = await b.newPage(); await p.goto(`http://localhost:${port}/tools/warp416.html`); await p.waitForFunction(() => window.__R && window.__R.ok, null, {timeout: 30000}); R = await p.evaluate(() => window.__R); }
  catch (e){ R = {faults: ['the page did not run: ' + (e.message || e)], info: {}}; }
  await b.close();
  console.log(JSON.stringify(R.info)); for (const f of R.faults) console.log('FAULT: ' + f);
  if (!R.faults.length) console.log('warp checks pass'); })();

const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); p.on('console', m => console.log('console:', m.text()));
  await p.goto(`http://localhost:${process.argv[2]}/tools/warpprobe.html`); await p.waitForFunction(() => window.__R && window.__R.ok, null, {timeout: 30000});
  const R = await p.evaluate(() => window.__R); for (const l of R.log) console.log('PROBE', l); await b.close(); })();

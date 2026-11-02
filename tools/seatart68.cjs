// The seats and a home's things drawn in their four turns (iq-m5-068), through tools/seatart68.html, for a close look.
// Usage: node tools/seatart68.cjs <out.png> [ids] [port]
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 900, height: 120}, deviceScaleFactor: 3})).newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${process.argv[4] || process.env.PORT || '8872'}/tools/seatart68.html?ids=${process.argv[3] || ''}`); await p.waitForFunction(() => window.done, null, {timeout: 20000});
  await p.screenshot({path: process.argv[2]}); await b.close(); })();

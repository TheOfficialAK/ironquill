// The dungeon dressing's 3D pieces (iq-m5-209) in their four turns, through tools/dundress209.html, for a close look.
// Usage: node tools/dundress209.cjs <out.png> [ids] [port] [per row]
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 1400, height: 560}, deviceScaleFactor: 2})).newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${process.argv[4] || process.env.PORT || '8805'}/tools/dundress209.html?ids=${process.argv[3] || ''}&row=${process.argv[5] || 3}`); await p.waitForFunction(() => window.done, null, {timeout: 30000});
  await p.screenshot({path: process.argv[2]}); await b.close(); })();

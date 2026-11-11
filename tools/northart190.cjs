// The new country's models in their four facings (iq-m5-187, E3), each beside a person, through tools/northart190.html.
// Usage: node tools/northart190.cjs <out.png> <ids,comma> [port] [scale] [query extra, e.g. night=1&look=1]
const { chromium } = require('playwright');
(async () => { const [out, ids, port, scale, extra] = process.argv.slice(2), b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 1600, height: 1200}, deviceScaleFactor: Number(scale) || 2})).newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${port || process.env.PORT || '8872'}/tools/northart190.html?ids=${ids}&${extra || ''}`); await p.waitForFunction(() => window.done, null, {timeout: 60000});
  const box = await p.evaluate(() => { const c = document.getElementById('c'); return {w: c.width, h: c.height}; });
  await p.setViewportSize({width: Math.max(200, box.w), height: Math.max(100, box.h)});
  await p.screenshot({path: out, clip: {x: 0, y: 0, width: box.w, height: box.h}}); await b.close(); })();

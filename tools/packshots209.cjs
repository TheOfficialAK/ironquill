// The travel kit's contact sheet (iq-m5-209, view/travelkit.js): every calling walking towards the eye and away, either
// way, with its pack and bedroll. Serve the folder first.
// Usage: node tools/packshots209.cjs <out.png> [port] [query]   query e.g. "off&z=8&grid&cls=knight,ranger&n=1"
const { chromium } = require('playwright');
const out = process.argv[2] || 'packs.png', PORT = process.argv[3] || '8804', Q = process.argv[4] || '';
(async () => { const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1800, height: 1600}});
  p.on('pageerror', e => console.log('page error', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto(`http://localhost:${PORT}/tools/packsheet209.html?${Q}`); await p.waitForFunction(() => document.title === 'done', null, {timeout: 60000});
  const el = await p.$('#out'); await el.screenshot({path: out}); await b.close(); console.log('wrote', out); })();

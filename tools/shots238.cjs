// The mythic masters and a champion's crown, front and back (iq-m5-245): node tools/shots238.cjs <dir> [port]
// (serve the repo first: python3 -m http.server <port>). Writes mythic.png (each master front and back, standing and
// walking) from tools/mythback238.html.
const { chromium } = require('playwright'), path = require('path');
(async () => { const dir = process.argv[2] || '.', port = process.argv[3] || 8765, b = await chromium.launch(), p = await b.newPage({viewport: {width: 1820, height: 700}});
  p.on('pageerror', e => console.log('page error:', e.message));
  await p.goto(`http://localhost:${port}/tools/mythback238.html`); await p.waitForFunction('window.done');
  await p.screenshot({path: path.join(dir, 'mythic.png')}); await b.close(); console.log('shots in', dir); })();

// R10 U8: the ten warden crests, each at its own size in the trophy room, on one sheet (shown four times larger for the eye).
// Usage: node tools/crestsheetR10.cjs <out.png> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/crests.png', PORT = process.argv[3] || process.env.PORT || '19399';
(async () => { const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 380, height: 110}, deviceScaleFactor: 4})).newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const T = await import('/src/view/trophyart.js'); document.body.innerHTML = ''; const c = document.createElement('canvas'); c.width = 380; c.height = 110; c.style.cssText = 'position:fixed;left:0;top:0;image-rendering:pixelated;width:380px;height:110px'; document.body.appendChild(c);
    const g = c.getContext('2d'); g.fillStyle = '#3a3024'; g.fillRect(0, 0, 380, 110); g.imageSmoothingEnabled = false;
    ['oathstair', 'belfries', 'gardens', 'cloisters', 'stormcrown', 'underash', 'roothalls', 'undercroft', 'orchards', 'lightless'].forEach((k, i) => T.drawMount(g, 'warden:' + k, 22 + (i % 5)*36 + (i >= 5 ? 190 : 0) - (i >= 5 ? 180 : 0) + (i >= 5 ? 0 : 0), 30 + (i >= 5 ? 50 : 0))); });
  await p.waitForTimeout(500); await p.screenshot({path: OUT, clip: {x: 0, y: 0, width: 200, height: 110}}); await b.close(); console.log('sheet ok'); })();

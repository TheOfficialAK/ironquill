// The north's buildings one at a time (iq-m5-353, after docs/art/north/12_buildings.png): paints a building of a given
// use in a northern place's style straight from view/buildart.js. Usage: node tools/northbld353.cjs <outdir> <port> [place] [svc,svc,...]
const { chromium } = require('playwright');
const OUT = process.argv[2], PORT = process.argv[3] || '8931', PLACE = process.argv[4] || 'hornhaugh', SVCS = (process.argv[5] || 'longhouse,smithy,stiltloft,home').split(',');
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 900, height: 500}, deviceScaleFactor: 2});
  p.on('pageerror', e => console.log('ERR', String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq, null, {timeout: 120000});
  const url = await p.evaluate(async ([place, svcs]) => { const q = window.__iq, BA = await import('/src/view/buildart.js'), CM = await import('/src/view/citymap.js'), cm = new CM.CityMap(place), P = cm.P;
    const cv = document.createElement('canvas'); cv.width = 900; cv.height = 500; const c = cv.getContext('2d'); c.fillStyle = '#6a6a58'; c.fillRect(0, 0, 900, 500); let x = 10;
    for (const svc of svcs){ const sz = svc === 'home' ? [6, 5] : svc === 'stiltloft' ? [7, 6] : [12, 7]; const bd = {svc, x: 10, y: 10, w: sz[0], h: sz[1], doors: [[10 + 3, 10 + sz[1] - 1, 0, 1]]}; const sp = BA.makeSpec(bd, P), B = BA.painted('t353:' + svc + place, sp); const im = B.cv || B.canvas || B.c || B.img; c.drawImage(im, x, 60); x += im.width + 10; }
    return cv.toDataURL(); }, [PLACE, SVCS]);
  require('fs').writeFileSync(OUT + '/bld_' + PLACE + '.png', Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();

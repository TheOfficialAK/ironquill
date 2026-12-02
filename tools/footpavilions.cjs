// R10 U6: the other guilds' pavilions at the Foot of the Unending, one by each of the guilds' ways (view/propart.js raidtent,
// tradetent, buildtent, pavilion), each in a guild's livery (view/bannerart.js liveryCloth), both variants, twice size.
// Usage: node tools/footpavilions.cjs <out.png> [port]
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 900, height: 900}})).newPage();
  p.on('pageerror', e => console.log('err', e.message)); await p.goto(`http://localhost:${process.argv[3] || '8873'}/index.html?dev=1&fps=free`);
  await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  const url = await p.evaluate(async () => { const P = await import('/src/view/propart.js'), BA = await import('/src/view/bannerart.js');
    const list = [['raidtent', ['#3a6a4a', '#d8c080']], ['tradetent', ['#2a4a8a', '#e0e0e8']], ['buildtent', ['#8a5a2a', '#303038']], ['pavilion', ['#6a2a6a', '#e8c060']]];
    const cv = document.createElement('canvas'); cv.width = 4*240*2; cv.height = 2*220*2; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#5a7040'; g.fillRect(0, 0, cv.width, cv.height);
    list.forEach(([t, cols], i) => { for (const v of [0, 1]){ const B = BA.liveryCloth(P.art(t, v), cols), c = B.cv; g.drawImage(c, (i*240 + 120 - c.width/2)*2, (v*220 + 200 - c.height)*2, c.width*2, c.height*2); } });
    return cv.toDataURL(); });
  fs.writeFileSync(process.argv[2], Buffer.from(url.split(',')[1], 'base64')); await b.close(); })();

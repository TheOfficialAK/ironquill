// More great beasts (2 Dec): a contact sheet of the four new beasts (front and back, at 3x), their prizes' icons, their
// heads on the trophy hall's great mount and their spoor models, drawn by the game's own code in the browser.
// Usage: node tools/sheetBeastsMore.cjs <out.png> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/beastsmore.png', PORT = process.argv[3] || '8873';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1400, height: 1260}});
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000});
  const url = await p.evaluate(async () => {
    const D = await import('/src/gfx/draw.js'), M = (await import('/src/gfx/atlas-meta.js')).META, PA = await import('/src/view/propart.js'), TA = await import('/src/view/trophyart.js');
    await D.ready; const cv = document.createElement('canvas'); cv.width = 1400; cv.height = 1260; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#2e342c'; g.fillRect(0, 0, 1400, 1260); g.font = '14px monospace';
    const spr = (n, x, y, s) => { const m = M[n]; if (!m) return; g.drawImage(D.pageImg(m), m[0], m[1], m[2], m[3], x, y, m[2]*s, m[3]*s); };
    const kinds = [['drake', 'mgq_wb_drake', 'beast:drake'], ['bruin', 'mgq_wb_bruin', 'beast:bear'], ['ironshell', 'mgq_wb_ironshell', 'beast:turtle'], ['loom', 'mgc_wb_loom', 'beast:spider']];
    kinds.forEach(([k, a, look], i) => { const y = 10 + i*240; g.fillStyle = '#e8e0c8'; g.fillText(k, 10, y + 14);
      spr(a, 10, y + 20, 3); spr(a + '_bk', 490, y + 20, 3); spr('ic_wb_' + k, 980, y + 30, 4);
      g.save(); g.scale(3, 3); TA.drawGreatMount(g, look, 1120/3 + 30, (y + 40)/3 + 26, 'lesser'); g.restore(); });
    const sp = ['gibbetroost', 'denmouth', 'clawtrunk', 'eggclutch', 'shellscrape', 'cocoons', 'webframe']; let x = 10;
    for (const t of sp){ const c = PA.art(t, 0); if (c && c.cv){ const cc = c.cv; g.drawImage(cc, x, 1250 - (cc.height || 60)*2, (cc.width || 60)*2, (cc.height || 60)*2); g.fillStyle = '#e8e0c8'; g.fillText(t, x, 1232 - (cc.height || 60)*2 + 0); x += (cc.width || 60)*2 + 16; } }
    return cv.toDataURL(); });
  require('fs').writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', OUT); await b.close();
})();

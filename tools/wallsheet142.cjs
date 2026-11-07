// A sheet of the built dungeon walls (iq-m5-142, the user's point 11): every look as a short L of wall round a patch of
// floor, at 1x and 3x, beside the old sprites, so the walls are judged in the scene's own geometry.
// Usage: node tools/wallsheet142.cjs <out.png> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/wallsheet.png', PORT = process.argv[3] || '19320';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1400, height: 1000}});
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/tools/rigstrip.html`).catch(() => {});
  const url = await p.evaluate(async (base) => {
    const A = await import(base + '/src/view/wallart.js'), D = await import(base + '/src/gfx/draw.js');
    await new Promise(r => { const t = () => D.atlas.complete && D.atlas.width ? r() : setTimeout(t, 50); t(); });
    const styles = Object.keys(A.STYLES), old = {crypt: 'iw_', ashlar: 'hw_', temple: 'dw_temple_', giant: 'dw_giant_', sewer: 'dw_sewer_', mine: 'dw_mine_', fey: 'dw_fey_', cult: 'dw_forge_', frost: 'dw_frost_', fort: 'dw_fort_', quarry: 'dw_quarry_', wreck: 'dw_wreck_'};
    const cv = document.createElement('canvas'), CW = 300, CH = 150; cv.width = CW*4; cv.height = CH*Math.ceil(styles.length/2); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#1a1820'; g.fillRect(0, 0, cv.width, cv.height);
    const S = (c, r, ox, oy) => [ox + (c - r)*16, oy + (c + r)*8];
    // a back wall along r = 0 (c 0..6) and c = 0 (r 0..4), floor in front
    const cells = []; for (let c = 0; c <= 8; c++) cells.push([c, 0]); for (let r = 1; r <= 4; r++) cells.push([0, r]);
    const floor = (c, r) => c >= 1 && r >= 1;
    styles.forEach((st, i) => { for (const mode of ['old', 'new']){ const ox = (i % 2)*CW*2 + (mode === 'new' ? CW : 0) + 150, oy = Math.floor(i/2)*CH + 30;
      for (let c = 1; c <= 6; c++) for (let r = 1; r <= 4; r++){ const [x, y] = S(c, r, ox, oy); g.fillStyle = (c + r) % 2 ? '#4a4652' : '#44404c'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y + 8); g.lineTo(x, y + 16); g.lineTo(x - 16, y + 8); g.closePath(); g.fill(); }
      cells.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])).forEach(([c, r]) => { const [x, y] = S(c, r, ox, oy);
        if (mode === 'old'){ D.spr(g, old[st] + ((c*7 + r*3) % 4), x, y - 44); }
        else { const w = A.wallBlock(st, c + 3, r + 2, true, floor(c, r + 1), floor(c + 1, r), null); if (w) g.drawImage(w, x - 16, y - 44); } });
      g.fillStyle = '#ddd'; g.font = '11px monospace'; g.fillText(st + ' ' + mode, ox - 140, oy - 18); } });
    return cv.toDataURL();
  }, `http://localhost:${PORT}`);
  const buf = Buffer.from(url.split(',')[1], 'base64'); require('fs').writeFileSync(OUT, buf);
  if (errs.length) console.log(errs); await b.close();
})();

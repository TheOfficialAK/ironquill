// R10b roofs (the user, 1 Dec: "can you research how roof can be made nice and less like a freaking warehouse"): a sample
// sheet for approval: an inn, a house and a temple in Greywater (plaster under tile), Saltmere (whitewash under blue) and
// the North (timber under shingles and snow), each at 1x, then the roofs at 3x, painted by the game's own painter.
//   node tools/roofsheet.cjs <out.png> [port]
const { chromium } = require('playwright'), fs = require('fs');
const [OUT, PORT] = [process.argv[2] || '/tmp/roofs.png', process.argv[3] || '8873'];
(async () => { const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  const url = await p.evaluate(async () => { const P = await import('/src/view/propart.js');
    const LANDS = [['Greywater', 'heart', {wall: 'plaster', base: 'stone', roof: 'tile'}], ['Saltmere', 'coast', {wall: 'whitewash', base: 'whitewash', roof: 'bluetile'}], ['the North', 'north', {}]];
    const KINDS = [['an inn', 'inn', 'A', 14, 12], ['a house', 'house', 'B', 6, 5], ['a temple', 'temple', 'A', 8, 14]], doors = (w, d) => [{side: 'A', at: Math.floor(w/2) + .5}];
    const cells = LANDS.map(([nm, land, mats]) => KINDS.map(([lab, kind, o, w, d]) => { const t0 = performance.now(); const B = P.paintModel(P.RANGE_BUILD(kind, land, o, w, d, Object.assign({doors: doors(w, d), v: 3, st: 2}, mats))); return {B, lab: `${lab}, ${nm}`, ms: performance.now() - t0}; }));
    const PAD = 14, LAB = 18, cw = Math.max(...cells.flat().map(c => c.B.cw)), ch = Math.max(...cells.flat().map(c => c.B.ch));
    const Z = 3, zw = 330, zh = 200, W = Math.max(PAD + 3*(cw + PAD), PAD + 3*(zw*Z + PAD)), H = PAD + 3*(ch + LAB + PAD) + 3*(zh*Z + LAB + PAD);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#5f6a4c'; g.fillRect(0, 0, W, H); g.font = '14px monospace'; g.fillStyle = '#f0e8d4';
    cells.forEach((row, r) => row.forEach((c, k) => { const x = PAD + k*(cw + PAD), y = PAD + r*(ch + LAB + PAD); g.fillText(`${c.lab} (${Math.round(c.ms)} ms)`, x, y + 13); g.drawImage(c.B.cv, x + (cw - c.B.cw)/2, y + LAB + (ch - c.B.ch)); }));
    const y0 = PAD + 3*(ch + LAB + PAD);
    cells.forEach((row, r) => { const c = row[0], x = PAD + r*(zw*Z + PAD), y = y0 + 0; const sx = Math.max(0, c.B.cw/2 - zw/2), sy = Math.max(0, c.B.ch*.15);
      g.fillStyle = '#f0e8d4'; g.fillText(`${c.lab}, roofs at 3x`, x, y + 13); g.drawImage(c.B.cv, sx, sy, zw, zh, x, y + LAB, zw*Z, zh*Z); });
    cells.forEach((row, r) => { const c = row[2], x = PAD + r*(zw*Z + PAD), y = y0 + zh*Z + LAB + PAD; const sx = Math.max(0, c.B.cw/2 - zw/2), sy = Math.max(0, c.B.ch*.1);
      g.fillStyle = '#f0e8d4'; g.fillText(`${c.lab}, roofs at 3x`, x, y + 13); g.drawImage(c.B.cv, sx, sy, zw, zh, x, y + LAB, zw*Z, zh*Z); });
    cells.forEach((row, r) => { const c = row[1], x = PAD + r*(zw*Z + PAD), y = y0 + 2*(zh*Z + LAB + PAD); const sx = Math.max(0, c.B.cw/2 - zw/2), sy = 0;
      g.fillStyle = '#f0e8d4'; g.fillText(`${c.lab}, roofs at 3x`, x, y + 13); g.drawImage(c.B.cv, sx, sy, zw, zh, x, y + LAB, zw*Z, zh*Z); });
    return cv.toDataURL(); });
  fs.writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', OUT); await b.close(); })();

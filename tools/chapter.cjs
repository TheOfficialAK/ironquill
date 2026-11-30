// The chapter houses (CQ5): each city's touch (capital, port, mining, hold) at stages I to III and one being raised, on
// one contact sheet. Serve the folder first. Usage: node tools/chapter.cjs <out.png> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/chapter.png', PORT = process.argv[3] || process.env.PORT || '19361';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1400, height: 1200}});
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/tools/blank.html`).catch(() => {});
  await p.setContent('<html><body style="margin:0"><canvas id="c"></canvas></body></html>');
  const data = await p.evaluate(async PORT => {
    await import(`http://localhost:${PORT}/src/view/citymap.js`); const BA = await import(`http://localhost:${PORT}/src/view/buildart.js`);
    const list = [];
    for (const kind of ['capital', 'port', 'mining', 'hold']) for (const [st, rz] of [[1, 0], [2, 0], [3, 0], [3, 2]]){ const P = {id: 'sheet-' + kind, kind, banner: ['#2c3a78', '#f2c55e']};
      const sb = {svc: 'guild', chapter: true, cstage: st, craise: rz, touch: kind, x: 0, y: 0, w: 6, h: 8, doors: [[6, 4, 1, 0]]}; const sp = BA.makeSpec(sb, P);
      list.push({id: kind + ' ' + (rz ? 'raising' : 'stage ' + st), B: BA.painted('chsheet:' + kind + st + rz, sp)}); }
    const cols = 4, cw = Math.max(...list.map(q => q.B.cv.width)) + 8, rows = Math.ceil(list.length/cols), chs = []; for (let r = 0; r < rows; r++) chs.push(Math.max(...list.slice(r*cols, r*cols + cols).map(q => q.B.cv.height)));
    const C = document.getElementById('c'); C.width = cw*cols; C.height = chs.reduce((a, c) => a + c + 16, 0); const g = C.getContext('2d'); g.fillStyle = '#3e5236'; g.fillRect(0, 0, C.width, C.height);
    let y = 0; for (let r = 0; r < rows; r++){ for (let k = 0; k < cols; k++){ const q = list[r*cols + k]; if (!q) continue; g.drawImage(q.B.cv, k*cw + 4, y + 16); g.fillStyle = '#fff'; g.font = '12px monospace'; g.fillText(q.id, k*cw + 4, y + 12); } y += chs[r] + 16; }
    return C.toDataURL('image/png'); }, PORT);
  require('fs').writeFileSync(OUT, Buffer.from(data.split(',')[1], 'base64')); if (errs.length) console.log('errors:', errs.join(' | ')); console.log('wrote', OUT); await b.close(); })();

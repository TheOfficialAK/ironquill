// A contact sheet of the north's own props (M6.7, iq-m5-352, view/northprops.js): every model in its four facings, as
// the props' ray-caster paints it, with its cast shadow, at 3x on a snow-and-turf ground.
// Usage: node tools/northpropsheet352.cjs <out.png> [port] [ids,...]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/northprops.png', PORT = process.argv[3] || '8872', ONLY = process.argv[4] || '';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({deviceScaleFactor: 1});
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq, null, {timeout: 120000});
  const url = await p.evaluate(async (only) => { const P = await import('/src/view/propart.js'), N = await import('/src/view/northprops.js'), C = await import('/src/world/catalogue.js');
    let ids = Object.values(N.NORTH_PROPS).flatMap(L => Object.keys(L)); if (only && only.split(',').some(i => !ids.includes(i))) ids = only.split(','); if (only) ids = ids.filter(i => only.split(',').includes(i));
    const S = 3, cells = ids.map(id => [0, 1, 2, 3].map(r => P.art(id, C.faced(r === 3 ? 1 : 0, r))));
    const cw = Math.max(...cells.flat().map(A => A.cv.width)) + 10, ch = Math.max(...cells.flat().map(A => A.cv.height)) + 18;
    const cols = 2, c = document.createElement('canvas'); c.width = cols*4*cw*S; c.height = Math.ceil(ids.length/cols)*ch*S; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#8c9c78'; g.fillRect(0, 0, c.width, c.height);
    ids.forEach((id, i) => { const X0 = (i % cols)*4*cw*S, Y0 = Math.floor(i/cols)*ch*S; g.fillStyle = (i + Math.floor(i/cols)) % 2 ? '#94a482' : '#c8d0d6'; g.fillRect(X0, Y0, 4*cw*S, ch*S);
      g.fillStyle = '#202020'; g.font = '20px monospace'; g.fillText(id, X0 + 6, Y0 + 20);
      cells[i].forEach((A, r) => { const x = X0 + r*cw*S + 6, y = Y0 + (ch - A.cv.height - 4)*S; if (A.sh){ g.globalAlpha = .45; g.drawImage(A.sh.cv, x + (A.sh.ox - A.ox)*S, y + (A.sh.oy - A.oy)*S, A.sh.cv.width*S, A.sh.cv.height*S); g.globalAlpha = 1; } g.drawImage(A.cv, x, y, A.cv.width*S, A.cv.height*S); }); });
    return c.toDataURL(); }, ONLY);
  require('fs').writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); await b.close(); console.log('wrote', OUT); })();

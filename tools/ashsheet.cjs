// Ashgrave beside a knight of the realm on plain ground, intact and Unbound, at 1x and 2x (the war's own art, view/warart.js),
// with his measured height against the knight's. Run against two servers to pair a before with an after.
//   node tools/ashsheet.cjs <out.png> [port]
const { chromium } = require('playwright'), fs = require('fs');
const [OUT, PORT] = [process.argv[2] || '/tmp/ash.png', process.argv[3] || '8873'];
(async () => { const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1400, height: 900}});
  p.on('pageerror', e => console.log('ERR', String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.evaluate(s => { window.__SPREAD = s; }, !!process.env.SPREAD);
  const r = await p.evaluate(async () => { const W = await import('/src/view/warart.js'); W.loadWarArt(); for (let i = 0; i < 100 && !W.WAR_ART.ready; i++) await new Promise(r => setTimeout(r, 100));
    const SPREAD = !!window.__SPREAD; if (SPREAD){ W.drawAshgraveArt(document.createElement('canvas').getContext('2d'), 0, 0, 1, 1, {spread: true, broken: new Set()}); await new Promise(r => setTimeout(r, 800)); }
    const cv = document.createElement('canvas'); cv.width = 3200; cv.height = 1500; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#6a6a4c'; g.fillRect(0, 0, cv.width, cv.height); const out = [];
    const one = (x, y, k, unb) => { const t0 = performance.now(); W.drawAshgraveArt(g, x, y, k, 1, {t: 1.3, broken: new Set(), unbound: unb, beat: -.15, neck: 3, tail: 2, breath: .5, spread: SPREAD});
      W.drawFigArt(g, 'knight', x + 230*k, y + 10*k, k, -1, null, 0); out.push(performance.now() - t0); };
    // measure his standing height: the topmost non-ground pixel over his feet
    const DX = SPREAD ? 480 : 0; one(380 + DX, 470, 1, false); one(1150 + DX*1.4, 470, 1, true); one(800 + DX*1.2, 1460, 2, false); one(2250 + DX*.6, 1460, 2, true);
    const span = () => { const im = g.getImageData(0, 0, 1500, 470).data; let a = 1e9, b = -1; for (let y = 0; y < 470; y++) for (let x = 0; x < (SPREAD ? 1250 : 760); x++){ const i = (y*1500 + x)*4; if (Math.abs(im[i] - 0x6a) + Math.abs(im[i + 1] - 0x6a) + Math.abs(im[i + 2] - 0x4c) > 30){ if (x < a) a = x; if (x > b) b = x; } } return b - a; };
    const topIn = (x0, x1) => { const im = g.getImageData(x0, 0, x1 - x0, 470).data, w = x1 - x0; for (let y = 0; y < 470; y++) for (let x = 0; x < w; x++){ const i = (y*w + x)*4; if (Math.abs(im[i] - 0x6a) + Math.abs(im[i + 1] - 0x6a) + Math.abs(im[i + 2] - 0x4c) > 30) return y; } return 470; };
    return {url: cv.toDataURL(), height: 470 - topIn(0, 760), head: 470 - topIn(380 + DX + 170, 380 + DX + 300), span: span(), ms: out}; });
  fs.writeFileSync(OUT, Buffer.from(r.url.split(',')[1], 'base64')); console.log('height px', r.height, 'persons', (r.height/30).toFixed(1), 'head px', r.head, 'span px', r.span, 'tiles', (r.span/32).toFixed(1), 'persons', (r.head/30).toFixed(1), 'ms', r.ms.map(v => v.toFixed(1)).join(' ')); await b.close(); })();

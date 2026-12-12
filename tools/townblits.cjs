// What a busy town's frame paints (iq-m5-404 study): one frame of a town at its own zoom, every drawImage, fillRect,
// fill and putImageData counted by where it is called from, with the pixels it covers, the largest first. Shows which
// layers cost the most pixels a frame; not a pass or fail check. Usage: node tools/townblits.cjs [port] [places]   (ZOOM=0.8, TOP=30)
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8765', PLACES = (process.argv[3] || 'town,highmoor').split(','), Z = +(process.env.ZOOM || .8), TOP = +(process.env.TOP || 30);
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); const p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(1); q.hud.modal = null; });
  for (const id of PLACES){
    await p.evaluate(id => window.__iq.hud.open({k: 'town', place: id}), id);
    await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 180000});
    await p.evaluate(z => { const q = window.__iq; q.zoom(z, 'town'); q.town.stage.follow = false; q.town.followId = null; q.town.cam = q.town.L.square.slice(); }, Z);
    await p.waitForTimeout(8000);
    const R = await p.evaluate(() => new Promise(res => { const P = CanvasRenderingContext2D.prototype, keep = {}, rows = new Map(), cv = new Map();
      const where = () => { const L = (new Error().stack || '').split('\n').slice(3, 5).map(l => l.replace(/^.*\/src\//, '').replace(/\)$/, '').trim()); return L.join(' < '); };
      const note = (g, kind, area) => { const k = kind + ' ' + where(), r = rows.get(k) || {n: 0, px: 0}; r.n++; r.px += Math.max(0, area); rows.set(k, r); const t = `${g.canvas.width}x${g.canvas.height}`; cv.set(t, (cv.get(t) || 0) + Math.max(0, area)); };
      for (const k of ['drawImage', 'fillRect', 'putImageData', 'fill', 'clearRect']) keep[k] = P[k];
      P.drawImage = function(...a){ const n = a.length, w = n >= 9 ? a[7] : n >= 5 ? a[3] : a[0].width, h = n >= 9 ? a[8] : n >= 5 ? a[4] : a[0].height; note(this, 'drawImage', Math.abs(w*h)); return keep.drawImage.apply(this, a); };
      P.fillRect = function(x, y, w, h){ note(this, 'fillRect', Math.abs(w*h)); return keep.fillRect.apply(this, arguments); };
      P.clearRect = function(x, y, w, h){ note(this, 'clearRect', Math.abs(w*h)); return keep.clearRect.apply(this, arguments); };
      P.putImageData = function(im){ note(this, 'putImageData', im.width*im.height); return keep.putImageData.apply(this, arguments); };
      P.fill = function(){ note(this, 'fill', 0); return keep.fill.apply(this, arguments); };
      requestAnimationFrame(() => requestAnimationFrame(() => { for (const k in keep) P[k] = keep[k]; res({rows: [...rows].map(([k, r]) => [k, r.n, Math.round(r.px)]), cv: [...cv]}); })); }));
    const tot = R.rows.reduce((a, r) => a + r[2], 0), calls = R.rows.reduce((a, r) => a + r[1], 0);
    console.log(`@@BLIT ${id} x${Z}: ${calls} calls, ${tot} px painted; by target ${R.cv.map(([t, v]) => t + ' ' + v).join(', ')}`);
    R.rows.sort((a, b) => b[2] - a[2]).slice(0, TOP).forEach(r => console.log(`@@B ${String(r[2]).padStart(9)} px ${String(r[1]).padStart(5)} calls  ${r[0].slice(0, 200)}`));
    R.rows.sort((a, b) => b[1] - a[1]).slice(0, 12).forEach(r => console.log(`@@N ${String(r[1]).padStart(5)} calls ${String(r[2]).padStart(9)} px  ${r[0].slice(0, 200)}`));
  }
  await b.close();
})();

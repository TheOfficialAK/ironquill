// A contact sheet of the fen's and the Cinder Reach's working country (iq-m5-209, view/realmdress209.js): the peat stacks,
// eel traps and withy fences (in runs, by the month) on the fen's ground; the slag tips, spoil heaps, adits, fallen
// headframes and tubs on the ash; what is cut into the ground (a peat cutting along each axis, a pit dry and wet, rails)
// painted as the map paints it; at 1x and 4x, each standing piece with the map's own cast shadow (realmmap.js shadowOf).
// Usage: node tools/lushsheet209.cjs <out.png> <port>
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/lushsheet209.png', PORT = process.argv[3] || '8803';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({deviceScaleFactor: 1});
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq, null, {timeout: 120000});
  const url = await p.evaluate(async () => { const D = await import('/src/view/realmdress209.js'), M = await import('/src/view/realmmap.js');
    const FEN = '#4c6a3a', ASH = '#4a4440', rows = [];
    const run = (ax, leaf) => { const c = document.createElement('canvas'); c.width = 64; c.height = 42; const g = c.getContext('2d');
      for (let q = 0; q < 4; q++){ const s = D.withy(ax, q*13 + 1, {len: 8, leaf}), mx = ax ? 0 : q*8, my = ax ? q*8 : 0, sx = 32 + mx - my - (ax ? -14 : 14), sy = 8 + (mx + my)/2; g.drawImage(s.c, Math.round(sx - s.ax), Math.round(sy - s.ay)); }
      return {c, ax: 32, ay: 38, w: 64, h: 42, noShade: true}; };
    // the ground cut: a patch of ground with a cutting, a pit or rails painted into it as the map does (map pixels about its middle)
    const cut = (bg, fn) => { const c = document.createElement('canvas'); c.width = 56; c.height = 34; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 56, 34);
      const K = {gg: g, X0: -1e4, Y0: -1e4, CH: 2e4, minIX: -28, minIY: -17}; fn(D.painter(K)); return {c, ax: 28, ay: 33, w: 56, h: 34, noShade: true, flat: true}; };
    rows.push(['fen: peat stacks, eel traps', FEN, [D.peatStack(0), D.peatStack(1), D.peatStack(2), D.peatStack(3), D.peatStack(0, true), D.eelTraps(0), D.eelTraps(1), D.eelTraps(2)]]);
    rows.push(['fen: withy runs by the month', FEN, [0, 1].flatMap(ax => ['summer', 'fresh', 'autumn', 'bare'].map(l => run(ax, l)))]);
    rows.push(['fen: cuttings', FEN, [cut(FEN, d => D.paintCutting(d, -7, 0, [1, 0], 14, 3)), cut(FEN, d => D.paintCutting(d, 0, -7, [0, 1], 14, 5)), cut(FEN, d => { D.paintCutting(d, -7, -2, [1, 0], 14, 3); D.paintCutting(d, -7, 3.5, [1, 0], 11, 4); })]]);
    rows.push(['ash: slag tips', ASH, [0, 1, 2, 3].map(v => D.slagTip(v))]);
    rows.push(['ash: spoil, adits, frames, tubs', ASH, [D.spoilHeap(0), D.spoilHeap(1), D.spoilHeap(2), D.spoilHeap(3), D.adit(0), D.adit(1), D.adit(2), D.fallenFrame(0), D.fallenFrame(1), D.tub(false), D.tub(true)]]);
    rows.push(['ash: pits and rails', ASH, [cut(ASH, d => D.paintPit(d, 0, 0, 6, false, 3)), cut(ASH, d => D.paintPit(d, 0, 0, 7, true, 4)), cut(ASH, d => D.paintRails(d, -9, 0, [1, 0], 18)), cut(ASH, d => D.paintRails(d, 0, -9, [0, 1], 18))]]);
    const S = 4, pad = 6; let W = 0, H = 0; const lay = rows.map(([name, bg, sp]) => { const w = sp.reduce((s, q) => s + q.w + pad, pad), h = Math.max(...sp.map(q => q.h)) + pad*2; W = Math.max(W, w); H += h; return {name, bg, sp, h}; });
    const c = document.createElement('canvas'); c.width = W*(S + 1) + 20; c.height = H*S + 20; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    let Y = 10; for (const r of lay){ g.fillStyle = r.bg; g.fillRect(0, Y - 4, c.width, r.h*S); let x1 = 10, x4 = W + 20;
      for (const s of r.sp){ const sh = s.noShade ? null : M.shadowOf(s), lit = s.noShade || s.run ? s : M.litOf(s), off = r.h - pad - s.h;
        if (sh){ g.globalAlpha = sh.a; g.drawImage(sh.c, x1 + sh.dx, Y + off + sh.dy); g.drawImage(sh.c, x4 + sh.dx*S, Y + off*S + sh.dy*S, sh.c.width*S, sh.c.height*S); g.globalAlpha = 1; }
        g.drawImage(lit.c, x1, Y + off); g.drawImage(lit.c, x4, Y + off*S, lit.c.width*S, lit.c.height*S); x1 += s.w + pad; x4 += (s.w + pad)*S; } Y += r.h*S; }
    return c.toDataURL('image/png'); });
  require('fs').writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();

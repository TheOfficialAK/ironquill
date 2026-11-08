// A contact sheet of the lushness pass's art (iq-m5-191): every field bound in both runs and its looks and months, the
// tower mills, the ruins in their stones, the wild things in their frames; at 1x and 4x on the map's grass and snow.
// Usage: node tools/lushsheet191.cjs <out.png> <port>
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/lushsheet191.png', PORT = process.argv[3] || '19301';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({deviceScaleFactor: 1});
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq, null, {timeout: 120000});
  const url = await p.evaluate(async () => { const A = await import('/src/view/realmart.js'), M = await import('/src/view/realmmap.js');
    const rows = [];
    const bd = (k, ax, o) => A.bound(k, ax, 3, Object.assign({len: 8}, o));
    rows.push(['hedge', [0, 1].flatMap(ax => ['summer', 'fresh', 'bud', 'autumn', 'fall', 'bare'].map(l => bd('hedge', ax, {leaf: l, bloom: l === 'fresh'})))]);
    rows.push(['hedge snow, walls', [0, 1].flatMap(ax => [bd('hedge', ax, {leaf: 'bare', snow: true}), bd('wall', ax, {look: 'grey'}), bd('wall', ax, {look: 'moss'}), bd('wall', ax, {look: 'dark'}), bd('wall', ax, {look: 'frost', snow: true}), bd('wall', ax, {look: 'grey', tumbled: true}), bd('wattle', ax, {})])]);
    rows.push(['mills', [A.towerMill(1, 'white'), A.towerMill(2, 'stone'), A.towerMill(3, 'tar'), A.towerMill(1, 'white', 2), A.well()]]);
    rows.push(['ruins', ['tower', 'chapel', 'ring', 'wall', 'cairn'].map((k, i) => A.ruin(k, i, ['stone', 'moss', 'stone', 'dark', 'frost'][i]))]);
    // runs: four pieces laid end to end along each axis, as the map lays them (each piece 8 map pixels on from the last)
    const run = (k, ax, o) => { const c = document.createElement('canvas'); c.width = 64; c.height = 40; const g = c.getContext('2d');
      for (let q = 0; q < 4; q++){ const s = A.bound(k, ax, q*13 + 1, Object.assign({len: 8}, o)), mx = ax ? 0 : q*8, my = ax ? q*8 : 0, sx = 32 + mx - my - (ax ? -14 : 14), sy = 6 + (mx + my)/2; g.drawImage(s.c, Math.round(sx - s.ax), Math.round(sy - s.ay)); }
      return {c, ax: 32, ay: 36, w: 64, h: 40}; };
    rows.push(['runs', [0, 1].flatMap(ax => [run('hedge', ax, {}), run('wall', ax, {look: 'grey'}), run('wattle', ax, {})])]);
    rows.push(['game',[A.deer(0, 0), A.deer(0, 1), A.deer(1, 0), A.deer(2, 1), A.hare(0, 0), A.hare(0, 1), A.hare(1, 0), A.heron(0), A.heron(1)]]);
    const S = 4, pad = 6; let W = 0, H = 0; const lay = rows.map(([name, sp]) => { const w = sp.reduce((s, q) => s + q.w + pad, pad), h = Math.max(...sp.map(q => q.h)) + pad*2; W = Math.max(W, w); H += h; return {name, sp, h}; });
    const c = document.createElement('canvas'); c.width = W*(S + 1) + 20; c.height = H*S + 20; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#4f7232'; g.fillRect(0, 0, c.width, c.height);
    let Y = 10; for (const r of lay){ let x1 = 10, x4 = W + 20; for (const s of r.sp){ const sh = M.shadowOf(s), lit = M.litOf(s), off = r.h - pad - s.h;
        if (sh){ g.globalAlpha = sh.a; g.drawImage(sh.c, x1 + sh.dx, Y + off + sh.dy); g.drawImage(sh.c, x4 + sh.dx*S, Y + off*S + sh.dy*S, sh.c.width*S, sh.c.height*S); g.globalAlpha = 1; }
        g.drawImage(lit.c, x1, Y + off); g.drawImage(lit.c, x4, Y + off*S, lit.c.width*S, lit.c.height*S); x1 += s.w + pad; x4 += (s.w + pad)*S; } Y += r.h*S; }
    return c.toDataURL('image/png'); });
  require('fs').writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();

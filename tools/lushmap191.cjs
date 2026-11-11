// A character map of the Guild Quarter as dressed (iq-m5-191): what stands on each cell, to find bare lawns.
// Usage: node tools/lushmap191.cjs [port] [rank]
const { chromium } = require('playwright');
const PORT = process.argv[2] || '19302', RANK = process.argv[3] || 'A';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 402, height: 874}});
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await p.waitForTimeout(2500);
  const s = await p.evaluate(async RANK => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild, HA = await import('/src/sim/hall.js'); for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = RANK === 'F' ? 0 : 3; g.realm.rank = RANK; g.project = null; g.realm.welcomed = true;
    q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 800)); const H = q.hall, d = H.L.d, W = d.W, out = [];
    const ch = new Map(); for (const o of H.objs) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) ch.set(y*W + x, o.type === 'wall_lo' ? '#' : /tree|oak|birch|yew|willow|poplar|fir/.test(o.type) ? 'T' : /hedge/.test(o.type) ? 'h' : 'o');
    for (const pr of d.props) ch.set(Math.floor(pr.y)*W + Math.floor(pr.x), pr.view ? ',' : 'p');
    for (let y = 0; y < d.H; y++){ let r = ''; for (let x = 0; x < W - 50; x++){ const i = y*W + x; r += (H.L.bld || []).some(B => x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h) ? 'B' : ch.get(i) || (d.tiles[i] !== 1 ? (d.tiles[i] === 0 ? ' ' : '=') : d.block[i] ? 'x' : '.'); } out.push(r); }
    return out.join('\n'); }, RANK);
  console.log(s); await b.close();
})();

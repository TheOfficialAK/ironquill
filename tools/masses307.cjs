// The mass grammar (BC2 to BC5, iq-m5-307 on): every Guild Quarter building at each tier, painted whole as the zoomed-out
// Quarter shows it, on one contact sheet (two rows a building: tiers I to V). Serve the folder first.
// Usage: node tools/masses307.cjs <out.png> [port] [svc,svc...]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/masses307.png', PORT = process.argv[3] || process.env.PORT || '19306', ONLY = process.argv[4] || '';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1600, height: 1200}});
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/tools/blank.html`).catch(() => {});
  await p.setContent('<html><body style="margin:0;background:#3a4a34"><canvas id="c"></canvas></body></html>');
  const data = await p.evaluate(async ([PORT, ONLY]) => {
    await import(`http://localhost:${PORT}/src/view/citymap.js`); const BA = await import(`http://localhost:${PORT}/src/view/buildart.js`), HG = await import(`http://localhost:${PORT}/src/sim/hallgrid.js`);
    const P = {id: 'hall', kind: 'guild', banner: ['#2c3a78', '#f2c55e']};
    const foot = Object.assign({}, HG.PLAN, HG.GROUNDS_B || {}); const list = [];
    if (ONLY === 'towns'){ /* the towns' landmarks by country (BC6): each style's courthall, longhouse and customhouse, 9x7 with a door in front */
      for (const style of ['village', 'town', 'capital', 'port', 'mining', 'hold', 'stilt']) for (const svc of ['courthall', 'customhouse', 'longhouse', 'home']){ const P2 = {id: 'sheet-' + style, kind: 'town', style};
        const sb = {svc, x: 0, y: 0, w: svc === 'home' ? 5 : 9, h: svc === 'home' ? 4 : 7, doors: [[3, svc === 'home' ? 4 : 7, 0, 1]]}; const sp = BA.makeSpec(sb, P2); list.push({id: style + ' ' + svc, t: '', B: BA.painted('sheet:' + style + svc, sp)}); } }
    const ids = ONLY ? ONLY.split(',') : Object.keys(foot).concat(['great']);
    for (const id of (ONLY === 'towns' ? [] : ids)){ const f = foot[id] || (HG.PLAN[id]); if (!f) continue; const svc = f.svc || 'g_' + id;
      for (let t = 1; t <= 5; t++){ const door = f.door || 'S', bx = 0, by = 0, doors = door === 'S' ? [[Math.floor(f.w/2) - 1, f.h, 0, 1], [Math.floor(f.w/2), f.h, 0, 1]] : door === 'E' ? [[f.w, Math.floor(f.h/2) - 1, 1, 0], [f.w, Math.floor(f.h/2), 1, 0]] : [];
        const sb = {svc, x: bx, y: by, w: f.w, h: f.h, doors, tier: t}; const sp = BA.makeSpec(sb, P); const B = BA.painted(BA.guildKey(sb, P) + ':sheet', sp); list.push({id, t, B}); } }
    const cols = ONLY === 'towns' ? 4 : 5, cw = Math.max(...list.map(q => q.B.cv.width)), rows = Math.ceil(list.length/cols), chs = []; for (let r = 0; r < rows; r++) chs.push(Math.max(...list.slice(r*cols, r*cols + cols).map(q => q.B.cv.height)));
    const C = document.getElementById('c'); C.width = cw*cols; C.height = chs.reduce((a, c) => a + c + 14, 0); const g = C.getContext('2d'); g.fillStyle = '#3e5236'; g.fillRect(0, 0, C.width, C.height);
    let y = 0; for (let r = 0; r < rows; r++){ for (let k = 0; k < cols; k++){ const q = list[r*cols + k]; if (!q) continue; g.drawImage(q.B.cv, k*cw, y + 14); g.fillStyle = '#fff'; g.font = '11px monospace'; g.fillText(q.id + ' t' + q.t, k*cw + 4, y + 11); } y += chs[r] + 14; }
    return C.toDataURL('image/png'); }, [PORT, ONLY]);
  require('fs').writeFileSync(OUT, Buffer.from(data.split(',')[1], 'base64')); if (errs.length) console.log('errors:', errs.join(' | ')); console.log('wrote', OUT); await b.close(); })();

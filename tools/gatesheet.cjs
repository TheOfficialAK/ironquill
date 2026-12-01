// R1-D, the dungeons' gates (view/gateart.js): every kind in every style at three cells, shut with two stages lit; one
// row of stages for runes, seal and face; one row of opening frames for each kind. Usage: node tools/gatesheet.cjs <out.png> [port] [what]
//   what: styles | stages | opening
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/gates.png', PORT = process.argv[3] || '8873', WHAT = process.argv[4] || 'styles';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({deviceScaleFactor: 1}); p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq, null, {timeout: 120000});
  const url = await p.evaluate(async (WHAT) => { const P = await import('/src/view/propart.js'), A = await import('/src/view/gateart.js'), C = await import('/src/world/catalogue.js');
    const rows = []; const L = A.GATE_LOOKS, ST = A.GATE_STYLES;
    if (WHAT === 'styles') for (const lk of L) rows.push({label: lk, cells: ST.map(s => ({t: s, A: P.art('gate3', C.faced(A.gateLook(lk, s), 0), null, null, 2)}))});
    if (WHAT === 'stages') for (const [lk, st] of [['runes', 'crypt'], ['seal', 'temple'], ['face', 'cult'], ['runes', 'fey'], ['seal', 'frost']]) rows.push({label: lk + ' ' + st, cells: [0, 1, 2, 3, 4].map(k => ({t: 'stage ' + k, A: P.art('gate4', C.faced(A.gateLook(lk, st), 0), null, null, k)}))});
    if (WHAT === 'opening') for (const [lk, st] of L.map((lk, i) => [lk, ST[i % ST.length]])) rows.push({label: lk + ' ' + st, cells: [0, 2, 4, 6].map(f => ({t: 'open ' + f + '/6', A: P.art('gate3', C.faced(A.gateLook(lk, st), 0), null, null, f*8 + 4)}))});
    if (WHAT === 'traps') for (const k of ['trapspikes', 'trapblade', 'trapdarts']) for (const st of ['crypt', 'forge']) rows.push({label: k + ' ' + st, cells: [0, 1, 2, 3, 4, 5, 6].map(f => ({t: f ? 'sprung ' + f : 'armed', A: P.art(k, C.faced(A.GATE_STYLES.indexOf(st), 0), null, null, f)}))});
    if (WHAT === 'pieces'){ const D = await import('/src/view/dunlong.js'); for (const id of D.DUN_LONG) rows.push({label: id, cells: [['crypt', 0], ['temple', 0], ['frost', 0], ['forge', 0], ['crypt', 8]].map(([st, b]) => ({t: st + (b ? ' alt' : ''), A: P.art(id, C.faced(A.GATE_STYLES.indexOf(st) | b, 0), null, null, 0)}))}); }
    if (WHAT === 'widths') rows.push({label: 'runes crypt', cells: [2, 3, 4, 5, 6].map(n => ({t: n + ' cells', A: P.art('gate' + n, C.faced(A.gateLook('runes', 'crypt'), 0), null, null, 2)}))}, {label: 'turned', cells: [0, 1, 2, 3].map(r => ({t: 'rot ' + r, A: P.art('gate3', C.faced(A.gateLook('iron', 'timber'), r), null, null, 0)}))});
    const S = 3, cw = Math.max(...rows.flatMap(r => r.cells.map(c => c.A.cv.width))) + 8, ch = Math.max(...rows.flatMap(r => r.cells.map(c => c.A.cv.height))) + 20, cols = Math.max(...rows.map(r => r.cells.length));
    const c = document.createElement('canvas'); c.width = cols*cw*S; c.height = rows.length*ch*S; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#3a3440'; g.fillRect(0, 0, c.width, c.height);
    rows.forEach((R, i) => R.cells.forEach((q, j) => { const X = j*cw*S, Y = i*ch*S; g.fillStyle = (i + j) % 2 ? '#463f4c' : '#3e3844'; g.fillRect(X, Y, cw*S, ch*S); g.fillStyle = '#d8d0c0'; g.font = '18px monospace'; g.fillText((j ? '' : R.label + ' · ') + q.t, X + 6, Y + 18);
      const x = X + 4*S, y = Y + (ch - q.A.cv.height - 2)*S; if (q.A.sh){ g.globalAlpha = .45; g.drawImage(q.A.sh.cv, x + (q.A.sh.ox - q.A.ox)*S, y + (q.A.sh.oy - q.A.oy)*S, q.A.sh.cv.width*S, q.A.sh.cv.height*S); g.globalAlpha = 1; } g.drawImage(q.A.cv, x, y, q.A.cv.width*S, q.A.cv.height*S); }));
    return c.toDataURL(); }, WHAT);
  require('fs').writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); await b.close(); console.log('wrote', OUT); })();

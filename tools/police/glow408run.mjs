// The scene for tools/police/glow408.mjs, in a process of its own (the canvas's globals): every glowing outline
// (view/gearart.js gearOutlines: a legendary or ancestral weapon, a set piece's weapon, a unique off-hand) laid where
// the rig says its piece is (view/rig.js gearAt) and held against the piece as drawn: the figure drawn with and without
// the piece, their difference the piece; its glow must hug it (no other offset fits it better) in every way of
// facing, walking, striking, guarding and at work. Prints JSON
import './canvaslite.mjs';
const R = new URL('../../', import.meta.url).href;
const D = await import(R + 'src/gfx/draw.js'); await D.ready;
const RIG = await import(R + 'src/view/rig.js'), W = await import(R + 'src/view/world.js'), GA = await import(R + 'src/view/gearart.js'), DP = await import(R + 'src/gfx/depth.js');
globalThis.__IQ_RIG_NOBUDGET = true;
const N = 112, cvs = () => { const C = new globalThis.Canvas(); C.width = N; C.height = N; return C; };
function score(gl, item){ const ring = new Uint8Array(N*N);
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++){ const i = y*N + x; if (!item[i] && (item[i - 1] || item[i + 1] || item[i - N] || item[i + N])) ring[i] = 1; }
  let best = [-1, 0, 0], tot = 0, k0 = 0; for (let i = 0; i < N*N; i++){ tot += gl[i]; if (gl[i] && ring[i]) k0++; }
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++){ let k = 0; for (let y = 4; y < N - 4; y++) for (let x = 4; x < N - 4; x++) if (gl[y*N + x] && ring[(y - dy)*N + x - dx]) k++; if (k > best[0] || (k === best[0] && !dx && !dy)) best = [k, dx, dy]; }
  return {tot, k0, best}; }
const W8 = (kind, rar) => ({slot: 'weapon', kind, rar, ic: kind}), O8 = (kind, rar) => ({slot: 'offhand', kind, rar, unique: 'u', pw: 1, ic: kind});
const WHO = [['paladin', null, W8('mace', 'leg'), O8('shield', 'leg')], ['knight', 'Brann', W8('sword', 'anc'), O8('shield', 'anc')], ['knight', 'Brynja', Object.assign(W8('sword', 'epi'), {set: 's'}), O8('shield', 'leg')],
  ['cleric', 'Wren', W8('mace', 'leg'), O8('shield', 'leg')], ['mage', null, W8('staff', 'anc'), O8('tome', 'leg')], ['berserker', null, W8('axe', 'leg'), O8('axe', 'leg')], ['rogue', null, W8('dagger', 'leg'), O8('dagger', 'anc')]];
let ID = 0; const mk = (w, id) => ({id: id || 'g' + (++ID), cls: w[0], name: w[1] || undefined, gear: {weapon: w[2], offhand: w[3]}, anim: {walk: 0}, team: 0});
/* the same figure with the piece's sprite (and its back) emptied for the draw, so the rig poses it alike (its blows chosen by
   the names it holds) and their difference is the piece as drawn; kept apart by naming the piece twice (a look is kept by its names; the body's own layers untouched) */
const blank = (ns, f) => { const K = Object.keys(D.META).filter(q => ns.some(n => q === n || q === n + '_bk')), keep = K.map(q => D.META[q]); K.forEach(q => { const m = D.META[q]; D.META[q] = [1e6, 1e6, m[2], m[3], m[4], m[5], m[6]]; });
  try { return f(); } finally { K.forEach((q, i) => { D.META[q] = keep[i]; }); } };
const res = []; let fr = 0, outlines = 0;
for (const w of WHO){ const e0 = mk(w), L = W.heroLayers(e0);
  for (const [kind, n, rar] of GA.gearOutlines(e0, L)){ outlines++; const L2 = Object.assign(L.concat(n), {build: L.build, brute: L.brute, asc: L.asc, ascCol: L.ascCol, fit: L.fit, fitCol: L.fitCol});
    const e = mk(w), e2 = mk(w, e.id), name = `${w[1] || w[0]} (${w[0]}) ${kind === 'off' ? 'off-hand' : 'weapon'} ${n}`;
    const run = (what, steps, f) => { for (let i = 0; i < steps; i++){ const now = 10 + fr*.05; globalThis.__IQ_FRAMEN = ++fr; const o = f(i, e), o2 = f(i, e2), C1 = cvs(), C2 = cvs(), C3 = cvs();
        const r = RIG.rigDraw(C1.getContext('2d'), e, L, 56, 84, o.fc, 1, now, o.o), r2 = blank(r && r.gear ? [n, r.gear.off(n)] : [n], () => RIG.rigDraw(C2.getContext('2d'), e2, L2, 56, 84, o.fc, 1, now, o2.o)); if (!r || !r2 || !r.gear) continue;
        const a = C1.getContext('2d').getImageData(0, 0, N, N).data, b = C2.getContext('2d').getImageData(0, 0, N, N).data, item = new Uint8Array(N*N);
        for (let j = 0; j < N*N; j++) if (a[j*4 + 3] > 40 && Math.abs(a[j*4] - b[j*4]) + Math.abs(a[j*4 + 1] - b[j*4 + 1]) + Math.abs(a[j*4 + 2] - b[j*4 + 2]) + Math.abs(a[j*4 + 3] - b[j*4 + 3]) > 30) item[j] = 1;
        const q = C3.getContext('2d'); q.save(); r.gear.at(q, kind); DP.weaponGlow(q, kind === 'off' ? r.gear.off(n) : n, r.x, r.y, o.fc < 0, 1, rar, 1); q.restore(); const hid = kind === 'weap' && r.gear.behind; if (hid) r.gear.cover(q);
        const c = q.getImageData(0, 0, N, N).data, gl = new Uint8Array(N*N); for (let j = 0; j < N*N; j++) if (c[j*4 + 3] > 0) gl[j] = 1;
        { const near = new Uint8Array(N*N); for (let j = 0; j < N*N; j++) if (gl[j]){ const x = j % N, y = (j - x)/N; for (let v = Math.max(0, y - 4); v <= Math.min(N - 1, y + 4); v++) for (let u = Math.max(0, x - 4); u <= Math.min(N - 1, x + 4); u++) near[v*N + u] = 1; }
          for (let j = 0; j < N*N; j++) if (!near[j]) item[j] = 0; }      // (the piece within four pixels of its glow: a stride's legs laid a step apart in the two draws are not the piece)
        const S = score(gl, item); if (S.tot < 4) continue; res.push(Object.assign({name, what, i, view: r.view, hid, turned: kind === 'weap' && r.arm && Math.abs(r.arm.rot) > .05}, S)); } };
    for (const v of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1]]){ const fc = v[0] - v[1] >= 0 ? 1 : -1; run('walking ' + v, 6, (i, E) => { E.anim.walk += .2; return {fc, o: {moving: true, wx: 10 + i*v[0]*.03, wy: 10 + i*v[1]*.03, dx: v[0]*.02, dy: v[1]*.02}}; }); }
    for (const fc of [1, -1]) run('striking ' + (fc > 0 ? 'right' : 'left'), 12, (i, E) => { if (i === 0) E.anim.atk = (E.anim.atk || 0) + 1; return {fc, o: {fight: true}}; });
    run('guarding', 2, (i, E) => { E.anim.guard = 1; return {fc: -1, o: {}}; }); e.anim.guard = e2.anim.guard = 0;
    run('at work (slung)', 3, () => ({fc: 1, o: {work: 'sweep'}}));
    run('standing', 3, () => ({fc: 1, o: {}})); } }
/* off: another offset fits the glow clearly better (three pixels more on the piece's edge, and half the glow on it there:
   a small piece mostly behind the arm fits nowhere well); by a pixel allowed only where the
   weapon is turned in a blow (a sprite turned is sampled a pixel apart along its edge) */
const off = r => { const d = Math.max(Math.abs(r.best[1]), Math.abs(r.best[2])); return d > (r.turned ? 1 : 0) && r.best[0] >= r.k0 + 3 && r.best[0] >= r.tot*.5; };
const bad = res.filter(off);
console.log(JSON.stringify({outlines, frames: res.length, bad: bad.slice(0, 12).map(r => `${r.name}, ${r.what} (${r.view} view, frame ${r.i}): ${r.k0} of ${r.tot} glow pixels on its edge, it would fit ${r.best[0]} at ${r.best[1]},${r.best[2]} pixels over`), badN: bad.length}));

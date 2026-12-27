// The scene for tools/police/onebody423.mjs, in a process of its own (canvaslite.mjs sets the canvas's globals): every
// monster's look drawn by the rig (view/rig.js) through standing, walking four ways, striking, a blow taken and its fall,
// and each frame read for a body come apart: more loose pieces than its own drawing has, or a thin gap through it that
// its drawing has not. Prints JSON. Arguments: the checkout to read (this one), a part of the names, 'cut' for the canary
import './canvaslite.mjs';
const R = process.argv[2] && process.argv[2] !== '.' ? 'file://' + process.argv[2] + '/' : new URL('../../', import.meta.url).href;
globalThis.__IQ_RIG_NOBUDGET = true;
const D = await import(R + 'src/gfx/draw.js'); await D.ready;
const RIG = await import(R + 'src/view/rig.js'), RD = await import(R + 'src/view/rigdata.js'), M = D.META, only = process.argv[3] && new RegExp(process.argv[3]);
const looks = Object.keys(M).filter(n => /^(mg|mb|mc|mq|ms|mx|mt)[a-z]*_/.test(n) && !/_bk$/.test(n)).map(n => [n]);
for (const L of Object.values(RD.OLD_LOOK)) looks.push(L); looks.push(['mb_undead_skel', 'mh_undead_skull', 'mw_sword'].filter(n => M[n]));
let fr = 1000; const tmp = new globalThis.Canvas(); tmp.width = tmp.height = 4;
/* what a drawn frame is: its pieces (patches of touching pixels of 8 or more) and the pixels of thin gaps through it (empty,
   the body on both sides of it within two pixels, in a line of five or more) */
function read(C){ const w = C.width, h = C.height, d = C.data, on = new Uint8Array(w*h); let px = 0; for (let i = 0; i < w*h; i++) if (d[i*4 + 3] > 200){ on[i] = 1; px++; }
  const seen = new Uint8Array(w*h), st = []; let pieces = 0; for (let i = 0; i < w*h; i++){ if (!on[i] || seen[i]) continue; let k = 0; st.push(i); seen[i] = 1; while (st.length){ const j = st.pop(); k++; const x = j % w; for (const q of [j - 1, j + 1, j - w, j + w, j - w - 1, j - w + 1, j + w - 1, j + w + 1]) if (q >= 0 && q < w*h && Math.abs(q % w - x) < 2 && on[q] && !seen[q]){ seen[q] = 1; st.push(q); } } if (k >= 8) pieces++; }
  let gap = 0; for (const [a, b] of [[1, w], [w, 1]]) { const thin = i => !on[i] && ((on[i - a] && (on[i + a] || on[i + 2*a])) || (on[i + a] && on[i - 2*a]));
    const N = a === 1 ? w : h, K = a === 1 ? h : w; for (let u = 2; u < N - 2; u++){ let run = 0; for (let v = 2; v <= K - 2; v++){ if (v < K - 2 && thin(u*a + v*b)) run++; else { if (run >= 5) gap += run; run = 0; } } } }
  return {px, pieces, gap}; }
const bad = [], sum = {looks: 0, frames: 0}, lost = [];
for (const L of looks){ if (only && !only.test(L.join('+'))) continue; const m = M[L[0]], s = Math.max(m[2], m[3]) + 60, cx = s >> 1, cy = s - 30; sum.looks++;
  const nm = L.join('+'), unit = () => ({id: nm + fr, x: 0, y: 0, facing: 1, anim: {walk: 0, atk: 0, hit: 0}, big: 1, team: 1}), W = {pieces: 0, gap: 0, at: ''};
  const draw = (e, now, o, fc, keep) => { globalThis.__IQ_FRAMEN = fr++; const C = keep ? new globalThis.Canvas() : tmp; if (keep){ C.width = s; C.height = s; } const r = RIG.rigDraw(C.getContext('2d'), e, L, cx, cy, fc, 1, now, Object.assign({}, o)); if (process.argv[4] === 'cut') for (const q of [.3, .5, .7]) C.getContext('2d').clearRect(Math.round(cx + (q - .5)*m[2]), 0, 2, s); return r && keep ? read(C) : null; };
  const own = {}; for (const [v, x] of [['f', ''], ['b', '_bk']]){ const C = new globalThis.Canvas(); C.width = C.height = s; for (const n of L){ const q = M[n + x] || M[n]; if (q) C.getContext('2d').drawImage(D.pageImg(q), q[0], q[1], q[2], q[3], cx - q[4], cy - q[5], q[2], q[3]); } own[v] = read(C); }      // (its own drawing, from before and behind)
  const see = (q, v, what) => { if (!q) return; sum.frames++; const p = q.pieces - Math.max(own.f.pieces, own.b.pieces), g = (q.gap - Math.max(own.f.gap, own.b.gap))/Math.sqrt(q.px); if (p > W.pieces || p === W.pieces && g > W.gap){ W.at = what; } W.pieces = Math.max(W.pieces, p); W.gap = Math.max(W.gap, g); };
  /* turning up and down the screen while the frame has no time left to paint, a flash on it: every part of it has its picture (449; first, before its poses are painted) */
  if (M[L[0] + '_bk']){ const e = unit(), g = tmp.getContext('2d'), Q = Object.getPrototypeOf(g), was = Q.drawImage; let x = 5, y = 5, t = 50, n = 0; Q.drawImage = function(im, ...a){ if (im) return was.call(this, im, ...a); n++; };
    try { for (let k = 0; k < 3; k++) for (const [dx, dy] of [[0, .05], [-.02, -.05]]) for (let i = 0; i < 30; i++){ const busy = i < 10; globalThis.__IQ_RIG_NOBUDGET = !busy; globalThis.__IQ_FRAMEN = fr++; if (busy){ RIG.RIG_BUDGET.at = globalThis.__IQ_FRAMEN; RIG.RIG_BUDGET.left = 0; }
      t += 1/30; x += dx; y += dy; e.anim.walk += .05; const r = RIG.rigDraw(g, e, L, cx, cy, 1, 1, t, {moving: true, dx, dy, wx: x, wy: y}); if (r && r.tint) r.tint(g, '#ffffff'); } } finally { Q.drawImage = was; globalThis.__IQ_RIG_NOBUDGET = true; }
    if (n) lost.push(nm); }
  { const e = unit(); for (let i = 0; i < 9; i++) see(draw(e, 10 + i*.31, {moving: false, wx: 0, wy: 0}, 1, true), 'f', 'standing'); }
  for (const [dx, dy, fc, w] of [[.05, .01, 1, 'walking right'], [.0, .05, -1, 'walking down'], [-.02, -.05, 1, 'walking up'], [-.12, 0, -1, 'running left']]){ const e = unit(); let x = 5, y = 5, t = 20; for (let i = 0; i < 46; i++){ t += 1/30; x += dx; y += dy; e.anim.walk += .05; see(draw(e, t, {moving: true, dx, dy, wx: x, wy: y}, fc, i > 16 && i % 3 === 0), dy < 0 ? 'b' : 'f', w); } }
  { const e = unit(); draw(e, 30, {fight: 1}, 1); e.anim.atk = 1; for (let i = 0; i < 12; i++) see(draw(e, 31 + i*.05, {fight: 1}, 1, true), 'f', 'striking'); }
  { const e = unit(); e.anim.hit = .3; draw(e, 40, {}, 1); see(draw(e, 40.1, {}, 1, true), 'f', 'hit'); e.downed = true; for (let i = 0; i < 6; i++) see(draw(e, 41 + i*.12, {}, 1, true), 'f', 'falling'); }
  if (W.pieces > 0 || W.gap > .5) bad.push([nm, W.pieces, +W.gap.toFixed(2), W.at]); }
console.log(JSON.stringify({looks: sum.looks, frames: sum.frames, bad, lost}));

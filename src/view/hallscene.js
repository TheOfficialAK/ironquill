/* THE HALL'S SCENERY KEPT ON THE GRAPHICS CHIP (a trial; off unless switched on: ?scn=1, or ironquill.scn = 1 on the device).
   The guild hall's standing pieces (walls, furniture, buildings, trees) are laid once as corners in the world's own places and
   stay on the chip; each frame only moves them by how far the camera has gone (one number pair), and sends what moves.
   - The frame's order is the one it always had (view/world.js D): a kept piece is matched to its place in the order each frame
     by what it is, where it stands and its depth. One that changed, went faint before a person, or is not kept is drawn as before.
   - Kept pieces and moving ones are laid in turn only where they truly overlap on the screen: a stretch of kept pieces goes
     before the moving ones waiting so long as none of it covers them (GRID squares), so the picture is the same, pixel for
     pixel, soft edges and glows included, and no depth buffer is held.
   - Laid with a margin (MARGIN px) round the screen, and again when the camera passes it or the pieces changed.
   View only. Classic never uses it. */
import { onRest } from './memtrim.js';
export const SCN = globalThis.__IQ_SCN = {on: false, margin: 160, n: {frames: 0, builds: 0, kept: 0, miss: 0, live: 0, close: 0, bad: 0, ms: 0}, why: null};
try { SCN.on = /[?&]scn=1\b/.test(location.search) || localStorage.getItem('ironquill.scn') === '1'; } catch (e) {}
const GRID = 8, FL = 10, MISS = 40;
/* not drawn for a few seconds (a raid, another scene, the app put away): let go, with the pictures it held */
let HELD = null; onRest('hallscene', age => { if (HELD && performance.now() - HELD.at > age*1000){ HELD.drop(); HELD = null; } return 0; });
export class HallScene {
  constructor(){ this.R = null; this.cells = new Map(); this.S = null; this.stamp = 0; this.grid = null; this.missT = 0; this.since = 0; this.wait = 120; this.d = null; }
  /* whether the kept pieces must be laid (again) this frame: asked before the frame's list is made, as the list is then made wider */
  need(ch, d, ox, oy, W, H){ this.since++; const M = SCN.margin; this.ch = ch; this.ox = ox; this.oy = oy; this.W = W; this.H = H; let why = null;
    if (!this.R || this.d !== d || this.S.gl !== ch.gl) why = 'new'; else if (this.W0 !== W || this.H0 !== H) why = 'size'; else if (Math.abs(ox - this.ox0) > M || Math.abs(oy - this.oy0) > M) why = 'moved'; else if (!this.valid(ch)) why = 'pages';
    if (why) this.wait = 120; else if (this.missN > MISS && this.since > 10 || this.missT > 30 && this.since > this.wait){ this.wait = Math.min(7200, this.missN > MISS ? this.wait : this.wait*2); why = 'changed'; }
    if (why === 'pages' && this.since < 10) why = null;      /* (the pages filled again and again: drawn as before meanwhile) */
    if (why) SCN.why = why; this.d = d; return !!why; }
  valid(ch){ if (ch.epoch === this.epoch) return this.okv; this.epoch = ch.epoch; const S = this.S; this.okv = !!S && S.arr === ch.arr && S.pages.every(([P, gen]) => ch.pages[P.layer] === P && P.gen === gen) && S.bigs.every(b => ch.bigT.has(b)); return this.okv; }
  build(g, D, ox, oy){ const t0 = performance.now(), ch = g.chip, gl = ch.gl; g.sync(); g.layGroup(); this.drop(); const ep = ch.epoch, K = ch.capOpen(true), R = [], blank = [], cx = Math.round(this.W/2), cy = Math.round(this.H*.6); K.cells = this.cells;
    for (const it of D){ const s = it[4]; if (!s) continue; const tx = cx - s.x - ox, ty = cy - s.y - oy, q0 = K.on + ch.n; K.bad = false; K.key = typeof s.c === 'string' ? s.c + '|' + s.q : null; K.cn = 0; K.ox = cx; K.oy = cy;      /* (each piece laid about the middle of the screen, so none is cut by its edge, then put in its place) */
      g.save(); g.translate(tx, ty); it[1](); g.layGroup(); g.restore(); if (K.bad){ SCN.n.bad++; blank.push([q0, K.on + ch.n]); continue; }
      R.push({k: it[0], c: s.c, v: s.c.__v, x: s.x, y: s.y, q: s.q, q0, q1: K.on + ch.n, tx, ty, b: null}); }
    ch.capEnd(); this.since = 0; this.missT = 0; this.missN = 0; SCN.n.builds++;
    if (ch.epoch !== ep || K.on > 16000 || !K.on){ SCN.n.ms += performance.now() - t0; return false; }
    const N = K.on*4*FL, u = new Uint32Array(N), f = new Float32Array(u.buffer); let o = 0; for (const p of K.out){ u.set(p, o); o += p.length; }
    for (const [a, b] of blank) f.fill(0, a*4*FL, b*4*FL);
    for (const r of R){ let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = r.q0*4*FL, e = r.q1*4*FL; i < e; i += FL){ const x = f[i] -= r.tx, y = f[i + 1] -= r.ty; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; } r.b = [x0, y0, x1, y1]; }
    const S = this.S = {gl, arr: ch.arr, vao: gl.createVertexArray(), vb: gl.createBuffer(), runs: K.runs, dx: 0, dy: 0, pages: [...K.pages].map(l => [ch.pages[l], ch.pages[l].gen]), bigs: [...K.bigs], im: K.im};      /* (im: the pictures held while they are drawn from, so a big one's own texture stays) */
    gl.bindVertexArray(S.vao); gl.bindBuffer(gl.ARRAY_BUFFER, S.vb); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); const st = FL*4;
    for (const [i, n, ty, nz, at] of [[0, 2, gl.FLOAT, false, 0], [1, 2, gl.FLOAT, false, 8], [2, 4, gl.UNSIGNED_BYTE, true, 16], [3, 1, gl.FLOAT, false, 20], [4, 4, gl.FLOAT, false, 24]]){ gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, nz, st, at); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ch.ib); gl.bindVertexArray(ch.vao); gl.bindBuffer(gl.ARRAY_BUFFER, ch.vb);
    this.R = R; this.ox0 = ox; this.oy0 = oy; this.W0 = this.W; this.H0 = this.H; this.epoch = -1; SCN.n.quads = K.on; SCN.n.recs = R.length; SCN.n.ms += performance.now() - t0; return true; }
  drop(){ const S = this.S; if (S && S.gl === this.ch.gl && !this.ch.lost){ S.gl.deleteVertexArray(S.vao); S.gl.deleteBuffer(S.vb); } this.S = this.R = null; }
  /* a frame's drawing in order, held back on the chip: the kept pieces by take, everything else drawn on g as ever */
  begin(g){ const ch = this.ch; this.g = g; HELD = this; this.at = performance.now(); g.sync(); g.layGroup(); this.p = 0; this.li = -1; this.nm = 0; this.live = !!this.R && this.valid(ch); SCN.n.frames++; if (!this.live) return;
    const S = this.S, now = ch.pages[0] ? globalThis.__IQ_GL.mem.frame | 0 : 0; for (const [P] of S.pages) P.f = Math.max(P.f, now); for (const b of S.bigs) b.f = Math.max(b.f, now);      /* (drawn from this frame: never the ones given back) */
    S.dx = this.dx = this.ox - this.ox0; S.dy = this.dy = this.oy - this.oy0; const K = ch.capOpen(false); K.S = S; K.gen = this.stamp + 1;
    const gw = Math.ceil(this.W/GRID), gh = Math.ceil(this.H/GRID); if (!this.grid || this.gw !== gw || this.gh !== gh){ this.gw = gw; this.gh = gh; this.grid = new Int32Array(gw*gh); } }
  end(){ const ch = this.ch; this.g.layGroup(); if (ch.cap){ this.stamp = ch.capEnd().gen; } this.missN = this.nm; this.missT = this.nm ? this.missT + 1 : 0; SCN.n.miss += this.nm; }
  /* the moving quads sent since last asked, marked on the squares they touch */
  mark(){ const ch = this.ch, K = ch.cap, f = ch.f32, G = this.grid, gw = this.gw, gh = this.gh, s = K.gen;
    for (let q = K.gq; q < ch.n; q++){ const o = q*4*FL, a = f[o], b = f[o + FL], c = f[o + 2*FL], d = f[o + 3*FL], e = f[o + 1], h = f[o + FL + 1], i = f[o + 2*FL + 1], j = f[o + 3*FL + 1];
      const x0 = Math.max(0, Math.floor((Math.min(a, b, c, d) - 1)/GRID)), x1 = Math.min(gw - 1, Math.floor((Math.max(a, b, c, d) + 1)/GRID)), y0 = Math.max(0, Math.floor((Math.min(e, h, i, j) - 1)/GRID)), y1 = Math.min(gh - 1, Math.floor((Math.max(e, h, i, j) + 1)/GRID));
      for (let y = y0; y <= y1; y++) for (let x = x0, z = y*gw + x0; x <= x1; x++, z++) G[z] = s; }
    K.gq = ch.n; }
  seen(b){ return b[0] + this.dx < this.W && b[1] + this.dy < this.H && b[2] + this.dx > 0 && b[3] + this.dy > 0; }
  /* piece s at depth k: true when its kept copy stands in its place this frame; false, to be drawn on g */
  take(k, s){ if (!this.live) return false; const R = this.R, n = R.length, ch = this.ch; if (ch.epoch !== this.epoch && !this.valid(ch)){ this.live = false; return false; }
    let p = this.p; while (p < n && R[p].k < k) p++; this.p = p; let i = -1; for (let j = p; j < n && R[j].k === k; j++){ const r = R[j]; if (r.x === s.x && r.y === s.y && r.c === s.c && r.q === s.q && r.v === s.c.__v){ i = j; break; } }
    if (i < 0){ this.nm++; return false; } const r = R[i], on = this.seen(r.b); this.p = i + 1; SCN.n.kept++;
    if (on){ const g = this.g, b = r.b, K = ch.cap, x0 = b[0] + this.dx, y0 = b[1] + this.dy, x1 = b[2] + this.dx, y1 = b[3] + this.dy; const B = g.grp && g.grp.b; if (B && B[0] < x1 + 1 && B[1] < y1 + 1 && B[2] > x0 - 1 && B[3] > y0 - 1) g.layGroup();
      this.mark(); const G = this.grid, gw = this.gw, sm = K.gen, a = Math.max(0, Math.floor(x0/GRID)), c = Math.min(gw - 1, Math.floor((x1 - .001)/GRID)), t = Math.max(0, Math.floor(y0/GRID)), u = Math.min(this.gh - 1, Math.floor((y1 - .001)/GRID));
      let hit = false; for (let y = t; y <= u && !hit; y++) for (let z = y*gw + a, e = y*gw + c; z <= e; z++) if (G[z] === sm){ hit = true; break; } if (hit){ ch.capClose(); SCN.n.close++; } }
    const A = ch.cap.A, L = A[A.length - 1]; let join = !!L; if (join) for (let j = this.li + 1; j < i; j++) if (this.seen(R[j].b)){ join = false; break; }      /* (kept pieces off the screen between two on it: drawn with them, they show nothing) */
    if (join) L.i1 = r.q1; else A.push({i0: r.q0, i1: r.q1}); this.li = i; return true; }
}

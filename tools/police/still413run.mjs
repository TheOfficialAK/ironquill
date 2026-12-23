// The still frame on the graphics chip (413), run in node in a process of its own (tools/police/still413.mjs reads its last
// line). Node has no WebGL, so the chip is stood in for by a small pixel canvas shaped as gfx/glbatch.js's BatchContext is to
// the views: __gpu, chip, layer() (a GLCanvas-like layer drawn as a picture, its size kept in __v), a box clip as its scissor;
// Classic by a pixel canvas shaped as Canvas 2D. A scene of fixed pictures and moving ones (a figure walking, a flame painted
// again each frame, a piece kept on the chip and painted again once, a shared glow layer painted twice a frame, a clipped
// piece, an added glow, a faint one, the camera moved once) is drawn each frame through the still frame and whole beside it,
// and the two compared pixel for pixel; the calls laid each frame counted both ways. Then a hall-sized scene (3,600 fixed
// pieces, 30 that move) for the calls a frame. Prints one JSON line.
const out = {modes: {}, hall: null, faults: []};
const fault = s => { if (out.faults.length < 40) out.faults.push(s); };
const CALLS = {n: 0, multiClip: 0};

/* a pixel canvas: integer boxes, an axis-aligned transform, source-over / lighter / copy, a clip of boxes (each clip() one
   list of boxes, a pixel inside one box of every list) */
const col = s => { if (typeof s !== 'string') return [0, 0, 0, 255]; const h = s.slice(1); const n = parseInt(h.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255, h.length >= 8 ? parseInt(h.slice(6, 8), 16) : 255]; };
function blend(d, j, r, g, b, a, op, ga){ a = Math.round(a*ga);
  if (op === 'copy'){ d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = a; return; }
  if (op === 'lighter'){ const k = a/255; d[j] += r*k; d[j + 1] += g*k; d[j + 2] += b*k; d[j + 3] = Math.min(255, d[j + 3] + a); return; }
  const sa = a/255, da = d[j + 3]/255, ra = sa + da*(1 - sa); if (ra <= 0) return;
  d[j] = (r*sa + d[j]*da*(1 - sa))/ra; d[j + 1] = (g*sa + d[j + 1]*da*(1 - sa))/ra; d[j + 2] = (b*sa + d[j + 2]*da*(1 - sa))/ra; d[j + 3] = ra*255; }
class PixCanvas { constructor(w, h){ this._w = 0; this._h = 0; this.data = new Uint8ClampedArray(0); if (w) this.width = w; if (h) this.height = h; }
  get width(){ return this._w; } set width(v){ this._w = Math.max(0, v | 0); this.data = new Uint8ClampedArray(this._w*this._h*4); }
  get height(){ return this._h; } set height(v){ this._h = Math.max(0, v | 0); this.data = new Uint8ClampedArray(this._w*this._h*4); }
  getContext(){ return this.ctx || (this.ctx = new PixCtx(this)); } }
const KEYS = ['t', 'globalAlpha', 'globalCompositeOperation', 'fillStyle', 'clips'];
class PixBase {
  constructor(c){ this.canvas = c; this.t = [1, 0, 0, 1, 0, 0]; this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; this.fillStyle = '#000000'; this.clips = []; this.stack = []; this.path = []; this.dash = []; }
  save(){ this.stack.push(KEYS.map(k => this[k])); } restore(){ const s = this.stack.pop(); if (s) KEYS.forEach((k, i) => { this[k] = s[i]; }); }
  setTransform(a, b, c, d, e, f){ this.t = typeof a === 'object' ? [a.a, a.b, a.c, a.d, a.e, a.f] : [a, b, c, d, e, f]; } resetTransform(){ this.t = [1, 0, 0, 1, 0, 0]; }
  getTransform(){ const [a, b, c, d, e, f] = this.t; return {a, b, c, d, e, f}; }
  translate(x, y){ const t = this.t; this.t = [t[0], t[1], t[2], t[3], t[4] + t[0]*x, t[5] + t[3]*y]; } scale(x, y){ const t = this.t; this.t = [t[0]*x, 0, 0, t[3]*y, t[4], t[5]]; }
  setLineDash(a){ this.dash = a; } getLineDash(){ return this.dash.slice(); } measureText(){ return {width: 0}; }
  beginPath(){ this.path = []; } moveTo(){} lineTo(){} closePath(){} fill(){} stroke(){}
  rect(x, y, w, h){ const t = this.t; this.path.push([Math.round(t[0]*x + t[4]), Math.round(t[3]*y + t[5]), Math.round(t[0]*(x + w) + t[4]), Math.round(t[3]*(y + h) + t[5])]); }
  clip(){ this.clips = this.clips.concat([this.path.slice()]); }
  inClip(x, y){ for (const L of this.clips){ let ok = false; for (const b of L) if (x >= b[0] && x < b[2] && y >= b[1] && y < b[3]){ ok = true; break; } if (!ok) return false; } return true; }
  box(x, y, w, h){ const t = this.t; return [Math.round(t[0]*x + t[4]), Math.round(t[3]*y + t[5]), Math.round(t[0]*(x + w) + t[4]), Math.round(t[3]*(y + h) + t[5])]; }
  fillRect(x, y, w, h){ CALLS.n++; const C = this.canvas, [X0, Y0, X1, Y1] = this.box(x, y, w, h), [r, g, b, a] = col(this.fillStyle);
    for (let yy = Math.max(0, Y0); yy < Math.min(C.height, Y1); yy++) for (let xx = Math.max(0, X0); xx < Math.min(C.width, X1); xx++) if (this.inClip(xx, yy)) blend(C.data, (yy*C.width + xx)*4, r, g, b, a, this.globalCompositeOperation, this.globalAlpha); }
  clearRect(x, y, w, h){ CALLS.n++; const C = this.canvas, [X0, Y0, X1, Y1] = this.box(x, y, w, h);
    for (let yy = Math.max(0, Y0); yy < Math.min(C.height, Y1); yy++) for (let xx = Math.max(0, X0); xx < Math.min(C.width, X1); xx++) if (this.inClip(xx, yy)){ const j = (yy*C.width + xx)*4; C.data[j] = C.data[j + 1] = C.data[j + 2] = C.data[j + 3] = 0; } }
  drawImage(img, a, b, c, d, e, f){ CALLS.n++; if (!img.width || !img.height) throw new Error('InvalidStateError: a picture of no size');      // (as a browser does)
    let sx = 0, sy = 0, w = img.width, h = img.height, dx = a, dy = b; if (arguments.length >= 9){ sx = a; sy = b; w = c; h = d; dx = e; dy = f; }
    const C = this.canvas, D = img.data, t = this.t, X0 = Math.round(t[4] + dx), Y0 = Math.round(t[5] + dy), op = this.globalCompositeOperation, ga = this.globalAlpha;
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++){ const X = X0 + u, Y = Y0 + v; if (X < 0 || Y < 0 || X >= C.width || Y >= C.height || !this.inClip(X, Y)) continue;
      const i = ((sy + v)*img.width + sx + u)*4; if (!D[i + 3] && op !== 'copy') continue; blend(C.data, (Y*C.width + X)*4, D[i], D[i + 1], D[i + 2], D[i + 3], op, ga); } }
  getImageData(x, y, w, h){ const C = this.canvas, o = new Uint8ClampedArray(w*h*4); for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++){ const i = ((y + yy)*C.width + x + xx)*4, j = (yy*w + xx)*4; for (let k = 0; k < 4; k++) o[j + k] = C.data[i + k]; } return {data: o, width: w, height: h}; } }
class PixCtx extends PixBase {}
/* the chip stood in for: what the views ask of gfx/glbatch.js BatchContext, and a layer as GLCanvas is (its size in __v) */
const CHIP = {lost: false, mb: 20, live: new Set(), memMB(){ let px = 0; for (const L of this.live) px += L._w*L._h; return this.mb + Math.round(px*4/1048576); }};
class FakeLayer { constructor(chip){ this.chip = chip; this.__glLayer = true; this.__v = 0; this._w = 0; this._h = 0; this.data = new Uint8ClampedArray(0); chip.live.add(this); }
  get width(){ return this._w; } set width(v){ v = Math.max(0, v | 0); if (v !== this._w){ this._w = v; this.__v++; this.data = new Uint8ClampedArray(this._w*this._h*4); if (!v) this.chip.live.delete(this); else this.chip.live.add(this); } }
  get height(){ return this._h; } set height(v){ v = Math.max(0, v | 0); if (v !== this._h){ this._h = v; this.__v++; this.data = new Uint8ClampedArray(this._w*this._h*4); if (!v) this.chip.live.delete(this); else this.chip.live.add(this); } }
  getContext(){ return this.ctx || (this.ctx = new FakeGL(this, this.chip)); } }
class FakeGL extends PixBase {
  constructor(c, chip){ super(c); this.chip = chip; this.T = c.__glLayer ? c : null; }
  get __gpu(){ return true; }
  clip(){ if (this.path.length !== 1) CALLS.multiClip++; super.clip(); }      // (on the chip a clip that is not one box goes by its scratch canvas: the patch must never ask for one)
  layer(w, h){ const L = new FakeLayer(this.chip); if (w) L.width = w; if (h) L.height = h; return L; }
  keepOnChip(src){ const L = this.layer(src.width, src.height); L.data.set(src.data); return L; } }
globalThis.document = {createElement: t => t === 'canvas' ? new PixCanvas() : {style: {}}};
const S = await import('../../src/view/stillframe.js');
const { STILL, stillBegin, stillEnd, instrument, instrumentGL } = S;
instrument(PixCtx.prototype, [PixCanvas.prototype]); instrumentGL(FakeGL.prototype, FakeLayer.prototype);

/* the pictures: blocks of colour, some with see-through holes */
let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
const hex = (r, g, b, a = 255) => '#' + [r, g, b, a].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function sprite(w, h, holes){ const c = new PixCanvas(w, h), q = c.getContext(); q.fillStyle = hex(rnd()*255, rnd()*255, rnd()*255); q.fillRect(0, 0, w, h);
  if (holes){ q.clearRect(1, 1, 2, 2); q.fillStyle = hex(rnd()*255, rnd()*255, rnd()*255, 140); q.fillRect(w - 3, h - 3, 3, 3); } return c; }
function scene(W, H, nFixed, nMove){ const P = []; for (let i = 0; i < nFixed; i++) P.push([sprite(6 + (i % 5), 6 + (i % 4), i % 3 === 0), Math.floor(rnd()*(W - 8)), Math.floor(rnd()*(H - 8))]);
  const M = []; for (let i = 0; i < nMove; i++) M.push([sprite(5, 9, true), Math.floor(rnd()*(W - 40)), Math.floor(rnd()*(H - 10))]);
  return {W, H, P, M, flame: new PixCanvas(6, 8), piece: null, pieceAt: -1, glow: null}; }
/* a frame of the scene on g (the screen, or the still frame's stand-in for it); real: the screen, for what the views ask of it */
function drawScene(g, Z, f){
  g.fillStyle = '#203040ff'; g.fillRect(0, 0, Z.W, Z.H);
  for (const [c, x, y] of Z.P) g.drawImage(c, x, y);
  // a piece kept as its own picture: a layer on the chip when the chip draws (view/world.js pieceCanvas), painted again at frame 6
  if (!Z.piece || !!Z.piece.__glLayer !== !!g.__gpu){ Z.piece = g.__gpu ? g.layer() : new PixCanvas(); Z.pieceAt = -1; }
  const want = f < 6 ? 0 : 1; if (Z.pieceAt !== want){ Z.piece.width = 12; Z.piece.height = 10; const q = Z.piece.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 12, 10); q.fillStyle = want ? '#e0a040ff' : '#40a0e0ff'; q.fillRect(1, 1, 10, 8); Z.pieceAt = want; }
  g.drawImage(Z.piece, 30, 40);
  g.save(); g.beginPath(); g.rect(50, 50, 20, 14); g.clip(); g.drawImage(Z.P[0][0], 46, 48); g.drawImage(Z.P[1][0], 60, 58); g.restore();      // (a piece under a box clip)
  g.drawImage(Z.flame, 80, 70);
  g.save(); g.globalAlpha = .5; g.drawImage(Z.P[2][0], 90, 30); g.restore();
  for (const [c, x, y] of Z.M) g.drawImage(c, x + (f*3) % 30, y);
  // a glow drawn on one shared picture, cleared and painted again for each figure, laid added (view/gearart.js behind)
  if (!Z.glow || !!Z.glow.__glLayer !== !!g.__gpu){ Z.glow = g.__gpu ? g.layer(10, 10) : new PixCanvas(10, 10); }
  for (let j = 0; j < 2; j++){ const q = Z.glow.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 10, 10); q.fillStyle = hex(60 + j*80, 40, 20 + (f % 4)*30); q.fillRect(2, 2, 6, 6);
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(Z.glow, 110 + j*20, 90); g.restore(); } }
const paintFlame = (Z, f) => { const q = Z.flame.getContext('2d'); q.clearRect(0, 0, 6, 8); q.fillStyle = hex(255, 120 + (f % 5)*25, 30); q.fillRect(1, 8 - (2 + f % 6), 4, 2 + f % 6); };
const off = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 8) n++; return n; };

/* each frame through the still frame and whole beside it, on the chip (gpu) or in Classic */
function play(gpu, Z, frames, moveAt){
  const V = {}, mkScreen = () => { const c = gpu ? Object.assign(new PixCanvas(Z.W, Z.H)) : new PixCanvas(Z.W, Z.H); c.ctx = gpu ? new FakeGL(c, CHIP) : new PixCtx(c); return c; };
  const A = mkScreen(), B = mkScreen(), r = {frames: 0, offPx: 0, offFrames: 0, stillCalls: [], directCalls: [], kept: 0, snaps0: STILL.n.snaps, multiClip0: CALLS.multiClip, liveMax: 0};
  for (let f = 0; f < frames; f++){ paintFlame(Z, f); const stamp = [f === moveAt ? 7 : 0, Z.W, Z.H];
    const ga = A.ctx; ga.setTransform(1, 0, 0, 1, 0, 0); ga.fillStyle = '#000000ff'; ga.fillRect(0, 0, Z.W, Z.H); CALLS.n = 0;
    const R = stillBegin(V, ga, stamp, false, true), g = R || ga; drawScene(g, Z, f); if (R){ stillEnd(V, R, ga); r.kept++; } r.stillCalls.push(CALLS.n);
    const gb = B.ctx; gb.setTransform(1, 0, 0, 1, 0, 0); gb.fillStyle = '#000000ff'; gb.fillRect(0, 0, Z.W, Z.H); CALLS.n = 0; drawScene(gb, Z, f); r.directCalls.push(CALLS.n);
    const n = off(A.data, B.data); r.frames++; if (n){ r.offPx += n; r.offFrames++; fault(`${gpu ? 'chip' : 'Classic'} frame ${f}: ${n} pixels differ from the frame drawn whole`); }
    if (gpu) r.liveMax = Math.max(r.liveMax, CHIP.live.size); }
  r.snaps = STILL.n.snaps - r.snaps0; r.multiClip = CALLS.multiClip - r.multiClip0; r.layer = gpu ? !!(V._still && V._still.cv && V._still.cv.__glLayer) : null; r.live = gpu ? CHIP.live.size : null;
  const steady = a => a.slice(-5).reduce((s, v) => s + v, 0)/5; r.steadyStill = steady(r.stillCalls); r.steadyDirect = steady(r.directCalls); return r; }

STILL.n.gpu = 0;
out.modes.gpu = play(true, scene(160, 140, 220, 3), 20, 10);
out.modes.classic = play(false, scene(160, 140, 220, 3), 20, 10);
const G = out.modes.gpu;
if (!G.kept || !STILL.n.gpu) fault('on the chip the still frame never kept a picture (stillBegin stood aside)');
if (!G.layer) fault('on the chip the kept picture is not a layer on the chip');
if (G.multiClip) fault(`the patch on the chip asked for ${G.multiClip} clips that are not one box (each goes by the scratch canvas)`);
if (!G.snaps) fault('the shared glow layer, painted again after it was drawn, was never kept as it was (snap)');
if (G.steadyStill >= G.steadyDirect) fault(`on the chip the still frame laid ${G.steadyStill} calls a frame, no fewer than drawing whole (${G.steadyDirect})`);
// one frame's layers, kept for the entries that drew them, let go a frame later: the chip never piles them up
if (G.live > 6) fault(`${G.live} layers left on the chip after 20 frames (the shared glow's copies not let go)`);

/* without its caller's word, or with the chip short of room, a frame the chip draws is drawn whole, as before 413 */
{ const c = new PixCanvas(40, 40); c.ctx = new FakeGL(c, CHIP); const V = {}; stillBegin(V, c.ctx, [1], false, true); const R0 = stillBegin(V, c.ctx, [1], false, false); if (R0) fault('a frame the chip draws was kept without its caller asking (hud pages)');
  const V2 = {}; CHIP.mb = 1e6; stillBegin(V2, c.ctx, [1], false, true); const R1 = stillBegin(V2, c.ctx, [1], false, true); CHIP.mb = 20; if (R1) fault('the kept picture was made on the chip past its hard ceiling');
  STILL.gpu = false; const V3 = {}; stillBegin(V3, c.ctx, [1], false, true); const R2 = stillBegin(V3, c.ctx, [1], false, true); STILL.gpu = true; if (R2) fault('STILL.gpu false did not draw the chip\'s frame whole'); }

/* a hall-sized scene for the calls a frame (402 x 874 at 1x, 3,600 fixed pieces, 30 that move), on the chip */
{ const r = play(true, scene(402, 874, 3600, 30), 12, -1), c = play(false, scene(402, 874, 3600, 30), 12, -1), b0 = STILL.n.rects, p0 = STILL.n.part, q = play(true, scene(402, 874, 3600, 30), 12, -1);
  out.hall = {fixed: 3600, moving: 30, direct: r.steadyDirect, still: r.steadyStill, classicStill: c.steadyStill, boxes: Math.round((STILL.n.rects - b0)/Math.max(1, STILL.n.part - p0)), offPx: r.offPx + c.offPx + q.offPx}; }
/* 424 (the owner's iPhone in Classic, 23 Dec: the hall a mosaic of squares from other camera places, a shed's roof cut straight): fixed
   pieces kept (piece()) whose pictures a cache empties, or paints over, while they are kept; the camera moved and stopped; one entry that
   cannot be laid at all; the chip lost for Classic half way. Every frame after equals the frame drawn whole */
const { piece, keyOfPiece } = S;
function kept(name, hurt, swapAt = -1){ const W = 160, H = 120, V = {}, B = new PixCanvas(W, H), mk = gpu => { const c = new PixCanvas(W, H); c.ctx = gpu ? new FakeGL(c, CHIP) : new PixCtx(c); return c; };
  let A = mk(swapAt >= 0), pc = null, pcG = null, bad = 0, threw = 0; const art = [], tone = [];
  const get = (i, g) => { let c = art[i]; if (!c || !c.width || !!c.__glLayer !== !!g.__gpu){ c = art[i] = g.__gpu ? g.layer(10, 10) : new PixCanvas(10, 10); const q = c.getContext('2d'); q.fillStyle = hex(40 + i*5, 200 - i*4, (tone[i] || 0)*90); q.fillRect(0, 0, 10, 10); } return c; };
  const draw = (g, cam, f, ask) => { g.fillStyle = hex(20, 30, 40); g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++){ const x = (i % 8)*19 + cam, y = Math.floor(i/8)*22 + 4; ask('p' + i, () => { if (hurt === 'broken' && f >= 12 && !threw && i === 20 && g !== B.getContext('2d')){ g.drawImage(new PixCanvas(0, 4), x, y); return; } g.drawImage(get(i, g), x, y); }); }
    g.fillStyle = hex(250, 250, 0); g.fillRect((f*7) % 150, 60, 6, 12); };
  for (let f = 0; f < 60; f++){ if (f === swapAt) A = mk(false); const cam = Math.floor(f/14)*5, ga = A.ctx, i = f % 40;
    const v0 = art[i] && art[i].__v; if (f > 6 && art[i]){ if (hurt === 'emptied') art[i].width = 0; else if (hurt === 'painted'){ tone[i] = 1; const q = art[i].getContext('2d'); q.fillStyle = hex(40 + i*5, 200 - i*4, 90); q.fillRect(0, 0, 10, 10); } if (process.env.IQ_CANARY) art[i].__v = v0; }      // (the canary: a picture emptied or painted over with nothing said of it, as before 424)
    let ok = true; try { const R = stillBegin(V, ga, [cam, W, H], false, true), g = R || ga; if (pcG !== ga){ pcG = ga; pc = null; } if (!R) pc = null; else if (!pc) pc = new Map(); draw(g, cam, f, R ? (k, q) => piece(R, pc, k, q, null, f) : (k, q) => q()); if (R) stillEnd(V, R, ga); } catch (e){ ok = false; threw++; STILL.rec = null; }
    draw(B.getContext('2d'), cam, f, (k, q) => q()); if (ok){ const n = off(A.data, B.data); if (n){ bad++; if (bad < 3) fault(`Pieces kept, ${name}: frame ${f} is ${n} pixels off the frame drawn whole`); } } }
  if (threw > (hurt === 'broken' ? 1 : 0)) fault(`Pieces kept, ${name}: ${threw} frames broke off`);
  return {bad, threw}; }
out.kept = {plain: kept('as they are', null), emptied: kept('their pictures emptied by a cache', 'emptied'), painted: kept('their pictures painted over', 'painted'), broken: kept('one entry that cannot be laid', 'broken'), lost: kept('the chip lost for Classic', null, 34)};
if (!out.kept.broken.threw) fault('the entry that cannot be laid was never laid (the check\'s own fault)');
{ const st = {ob: [32, 0, 48, 40], sm: {}}, run = {ob: [32, 0, 96, 40], run: true}, box = {many: []}; if (keyOfPiece(7.99, box, st) === keyOfPiece(7.99, box, run)) fault('a run of a building\'s strips and a shorter one at the same depth share a key: the short one kept is laid for the whole, a straight cut'); }
out.ok = !out.faults.length;
console.log(JSON.stringify(out));

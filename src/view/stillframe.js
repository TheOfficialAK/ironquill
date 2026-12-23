/* THE STILL FRAME (iq-m5-401; the user, 11 Dec: "is there also an economical way that the phone just draws it once and then
   doesnt keep redrawing? since i do feel my phone heating up whenever playing the game", and "its rarely not moving, so
   i think more of once it draws it stops redrawing"). The scene below the light (the ground, the walls, the furniture,
   the buildings, and the people among them) is painted once into a kept picture; after that, while the camera stands,
   each frame paints again only where something changed: a person walking, a flame, a door. Everything else is copied
   from the kept picture in one go.

   How: the world view's drawing calls for that part of the frame go to a recorder instead of the screen. Every call that
   puts paint down becomes one entry: what it draws, with every setting in force at that moment, and the box on the
   screen it can touch. The entries are compared with the kept picture's: the same entry (same picture, same place, same
   settings, the same entry before it) is already there; the boxes of the new and the gone are the patch to paint. The
   patch is cleared and every entry that touches it is laid again, in order, clipped to it, so the picture is the same
   pixel for pixel as painting the whole frame. When the camera moves the frame is drawn as before (nothing is kept);
   when it stops, the picture is kept from the next frame. A view-only change: what is shown is unchanged. */
import { BatchContext, GLCanvas, onGpuPressure, GPU_MEM } from '../gfx/glbatch.js';      // the kept picture on the graphics chip (413)
export const STILL =globalThis.__IQ_STILLFRAME = {      /* (its own name: __IQ_STILL is the start page's list of baked layers for tools/startstill.cjs, and the start page pushed onto this, iq-m5-401) */
  on: true, frame: 0, rec: null, maxDirty: .45, tile: 16,
  /* a busy scene (a town's square on a market day, a crowd at a happening): when that many frames in a row changed too much
     to patch (each one recorded, then laid whole, costs more than drawing as before), the view draws as before for so many
     frames, then tries keeping the picture again (iq-m5-403, the towns: draw the still parts once) */
  busy: {after: 3, rest: 45},
  /* on the graphics chip too (413; the user's iPhone 16 Pro, 19 Dec: the guild hall at 16 frames a second, some 3,500 to 4,000
     calls a frame against its budget of 500, because the still frame stood aside whenever the chip drew): the kept picture is a
     layer on the chip (gfx/glbatch.js layer), patched there box by box and laid on the screen as one quad. gpu false: the chip
     draws every frame whole, as before 413. Each view kept so is let go when the chip runs short (onGpuPressure) or the app is
     put away, and never made where it would take the chip past its hard ceiling (gfx/glbatch.js GPU_MEM) */
  gpu: true, gpuIdle: 1500,
  /* a big guild at home (22 Dec, the owner's "Build it", after the hall scenery trial): with so many heroes in the guild, so much
     of the hall and its grounds moves that recording and patching the kept picture costs more than drawing the scene whole, so on
     the graphics chip it is drawn whole, effects and all. The interface's own kept picture (hud.js) and Classic are as before */
  crowd: 40,
  n: {frames: 0, direct: 0, full: 0, part: 0, ops: 0, replayed: 0, dirty: 0, snaps: 0, bad: 0, rest: 0, gpu: 0, rects: 0, noRoom: 0, letGo: 0}};

const IDS = new WeakMap(); let NEXT_ID = 1;
/* a Path2D that tells the still frame what it holds (iq-m5-405): keyedPath() a new one, pathKey(p, ...numbers) the shape's
   numbers mixed into its key, pathBox(p, x0, y0, x1, y1) its bounds grown; one so kept is patched only where it changed */
export const keyedPath = () => { const p = new Path2D(); p.__k = 2166136261; p.__bb = [Infinity, Infinity, -Infinity, -Infinity]; return p; };
export const pathKey = (p, ...v) => { let h = p.__k; for (const x of v) h = Math.imul(h ^ Math.round(x*64), 16777619) >>> 0; p.__k = h; };
export const pathBox = (p, x0, y0, x1, y1) => { const b = p.__bb; if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1; };
const idOf = o => { let v = IDS.get(o); if (!v){ v = NEXT_ID++; IDS.set(o, v); } return v; };
let VER = 0;
/* a canvas's contents' version: every call that paints into it, and every resize, moves it on */
const PAINTS = ['drawImage', 'fillRect', 'fill', 'stroke', 'fillText', 'strokeText', 'putImageData', 'clearRect', 'strokeRect', 'reset'];
/* (413: a layer kept on the chip, gfx/glbatch.js GLCanvas, keeps its own __v for its size, which its context reads to know it
   was resized; what is painted into it moves __pv on instead) */
function touch(c){ if (!c) return; if (c.__rf === STILL.frame && STILL.rec) STILL.rec.snap(c); if (c.__glLayer) c.__pv = ++VER; else c.__v = ++VER; }
/* a canvas call wrapped: what runs first, then the call itself with the same arguments, passed on as they came (no array
   made for them: some thousands of calls a frame in a busy town, each one of them twice wrapped, iq-m5-404) */
export function passOn(f, pre){ return function(a, b, c, d, e, g, h, i, j){ pre.call(this);
  switch (arguments.length){ case 0: return f.call(this); case 1: return f.call(this, a); case 2: return f.call(this, a, b); case 3: return f.call(this, a, b, c);
    case 4: return f.call(this, a, b, c, d); case 5: return f.call(this, a, b, c, d, e); case 9: return f.call(this, a, b, c, d, e, g, h, i, j); default: return f.apply(this, arguments); } }; }
export function instrument(ctxProto, canvasProtos){
  if (!ctxProto || ctxProto.__still) return; ctxProto.__still = true;
  for (const k of PAINTS){ const f = ctxProto[k]; if (typeof f !== 'function') continue; ctxProto[k] = passOn(f, function(){ touch(this.canvas); }); }
  for (const P of canvasProtos || []){ if (!P || P.__still) continue; P.__still = true;
    for (const k of ['width', 'height']){ const D = Object.getOwnPropertyDescriptor(P, k); if (!D || !D.set) continue;
      Object.defineProperty(P, k, {configurable: true, enumerable: D.enumerable, get: D.get, set(v){ touch(this); D.set.call(this, v); }}); } } }
/* the chip's contexts (413, gfx/glbatch.js BatchContext and GLCanvas): a call that paints into a layer kept on the chip moves
   that layer's version on, as a canvas's is, and a layer drawn this frame and about to be painted over, or resized or let go,
   is kept as it was for the entries that drew it; the screen's own context (no layer, T null) is left as it is */
export function instrumentGL(ctxProto, layerProto){
  if (ctxProto && !ctxProto.__stillGL){ ctxProto.__stillGL = true;
    for (const k of PAINTS){ const f = ctxProto[k]; if (typeof f !== 'function') continue; ctxProto[k] = passOn(f, function(){ if (this.T) touch(this.T); }); } }
  if (layerProto && !layerProto.__stillGL){ layerProto.__stillGL = true;
    for (const k of ['width', 'height']){ const D = Object.getOwnPropertyDescriptor(layerProto, k); if (!D || !D.set) continue;
      Object.defineProperty(layerProto, k, {configurable: true, enumerable: D.enumerable, get: D.get, set(v){ if ((Math.max(0, v | 0)) !== D.get.call(this)) touch(this); D.set.call(this, v); }}); } } }
export function instrumentBrowser(){
  if (typeof CanvasRenderingContext2D !== 'undefined') instrument(CanvasRenderingContext2D.prototype, [typeof HTMLCanvasElement !== 'undefined' ? HTMLCanvasElement.prototype : null]);
  if (typeof OffscreenCanvasRenderingContext2D !== 'undefined') instrument(OffscreenCanvasRenderingContext2D.prototype, [typeof OffscreenCanvas !== 'undefined' ? OffscreenCanvas.prototype : null]); }

/* the hashes: two 32-bit mixes over numbers and strings */
const F64 = new Float64Array(1), I32 = new Int32Array(F64.buffer);
let A1 = 0, A2 = 0;
const mixI = v => { A1 = Math.imul(A1 ^ v, 0x01000193); A2 = Math.imul((A2 + v) ^ (A2 >>> 15), 0x2c1b3c6d) ^ v; };
const mixN = n => { if ((n | 0) === n) mixI(n); else { F64[0] = n; mixI(I32[0]); mixI(I32[1]); } };
const mixS = s => { mixI(s.length + 7919); for (let i = 0; i < s.length; i++) mixI(s.charCodeAt(i)); };
const STYLE_KEY = new WeakMap();
function mixV(v){ if (typeof v === 'number') mixN(v); else if (typeof v === 'string') mixS(v); else if (typeof v === 'boolean') mixI(v ? 3 : 5); else if (v == null) mixI(11);
  else if (Array.isArray(v)){ mixI(v.length + 13); for (const q of v) mixV(q); } else { const k = STYLE_KEY.get(v); if (k) mixS(k); else mixI(idOf(v) + 1e6); } }

/* the settings in force: one object per change, never changed in place, so an entry keeps the ones it was drawn with */
const PROPS = {globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', miterLimit: 10,
  lineDashOffset: 0, font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic', direction: 'inherit', imageSmoothingEnabled: true, imageSmoothingQuality: 'low', filter: 'none',
  shadowBlur: 0, shadowColor: 'rgba(0, 0, 0, 0)', shadowOffsetX: 0, shadowOffsetY: 0, letterSpacing: '0px', wordSpacing: '0px', fontKerning: 'auto', textRendering: 'auto', fontStretch: 'normal', fontVariantCaps: 'normal'};
const PK = Object.keys(PROPS);
const ID6 = [1, 0, 0, 1, 0, 0];
const mul = (m, n) => [m[0]*n[0] + m[2]*n[1], m[1]*n[0] + m[3]*n[1], m[0]*n[2] + m[2]*n[3], m[1]*n[2] + m[3]*n[3], m[0]*n[4] + m[2]*n[5] + m[4], m[1]*n[4] + m[3]*n[5] + m[5]];
const GLOBAL_OPS = new Set(['copy', 'source-in', 'source-out', 'destination-in', 'destination-atop']);      // (these touch the whole picture, not only where they paint)
function stHash(st){ if (st._h) return st._h; const a1 = A1, a2 = A2; A1 = 0x811c9dc5; A2 = 0x9e3779b9;
  for (const k of PK) mixV(st[k]); mixV(st.dash); for (const t of st.t) mixN(t); mixI(st.clips ? st.clips.length : 0); if (st.clips) for (const c of st.clips){ mixI(c.h1); mixI(c.h2); }
  st._h = [A1, A2]; A1 = a1; A2 = a2; return st._h; }
/* (iq-m5-405) a picture laid (drawImage, putImageData, clearRect) by only the settings that change how it lands: a fill colour
   left set from before (the Quarter's sky tint, eased a little each frame) made every sprite after it new each frame, and
   the still frame laid the whole view again: some 1,300 calls a frame in the Quarter, 2,500 on the estate */
const IMG_PK = ['globalAlpha', 'globalCompositeOperation', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'filter', 'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY'];
const IMG_K = new Set(['drawImage', 'putImageData', 'clearRect']);
const KIND_ID = {drawImage: 101, fillRect: 102, clearRect: 103, strokeRect: 104, fill: 105, stroke: 106, fill2: 107, stroke2: 108, fillText: 109, strokeText: 110, putImageData: 111};      /* (each kind of entry its own number in its key, iq-m5-419) */
function stHashImg(st){ if (st._hi) return st._hi; const a1 = A1, a2 = A2; A1 = 0x811c9dc5; A2 = 0x9e3779b9;
  for (const k of IMG_PK) mixV(st[k]); for (const t of st.t) mixN(t); mixI(st.clips ? st.clips.length : 0); if (st.clips) for (const c of st.clips){ mixI(c.h1); mixI(c.h2); }
  st._hi = [A1, A2]; A1 = a1; A2 = a2; return st._hi; }
/* (iq-m5-406) a shape or a text by only the settings that change how it lands, as a picture is above: the rain's rings on the
   puddles, a stroke colour eased every frame and left set, made every fill after them new each frame (the tiles, the walls,
   the hoods), and the still frame laid the Quarter and the estate in the rain whole each frame (some 2,570 calls on the estate).
   A fill takes no stroke's settings and a stroke no fill colour; neither takes the font's unless it is a text */
const TEXT_PK = ['font', 'textAlign', 'textBaseline', 'direction', 'letterSpacing', 'wordSpacing', 'fontKerning', 'textRendering', 'fontStretch', 'fontVariantCaps'];
const LINE_PK = ['strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset'];
const FILL_K = [0, PK.filter(k => !LINE_PK.includes(k) && !TEXT_PK.includes(k)), false], FTXT_K = [1, PK.filter(k => !LINE_PK.includes(k)), false];
const STROKE_K = [2, PK.filter(k => k !== 'fillStyle' && !TEXT_PK.includes(k)), true], STXT_K = [3, PK.filter(k => k !== 'fillStyle'), true];
const KIND_K = {fillRect: FILL_K, fill: FILL_K, fill2: FILL_K, fillText: FTXT_K, stroke: STROKE_K, stroke2: STROKE_K, strokeRect: STROKE_K, strokeText: STXT_K};
/* (what each kind of paint takes from the settings in force, for a piece's own reckoning of what it leans on, iq-m5-420) */
const PK_ALL = PK.concat(['t', 'clips', 'dash']);
const USES = {}; for (const k of IMG_K) USES[k] = IMG_PK.concat(['t', 'clips']); for (const k in KIND_K) USES[k] = KIND_K[k][1].concat(['t', 'clips'], KIND_K[k][2] ? ['dash'] : []);
function stHashBy(st, K){ const H = st._hx || (st._hx = []); if (H[K[0]]) return H[K[0]]; const a1 = A1, a2 = A2; A1 = 0x811c9dc5; A2 = 0x9e3779b9;
  for (const k of K[1]) mixV(st[k]); if (K[2]) mixV(st.dash); for (const t of st.t) mixN(t); mixI(st.clips ? st.clips.length : 0); if (st.clips) for (const c of st.clips){ mixI(c.h1); mixI(c.h2); }
  H[K[0]] = [A1, A2]; A1 = a1; A2 = a2; return H[K[0]]; }

/* the recorder: a stand-in for the screen's context, with the same calls and settings */
let SCR = null;      // (the gradients' scratch, shared: a gradient made on it fills on any canvas)
class Recorder {
  constructor(real){ this._init(real); }
  _init(real){ this.real = real; this.canvas = real.canvas; this.ops = []; this.stack = []; this.path = []; this.pb = null; this.ph = [0, 0]; this.refs = new Map(); this.bad = 0; this._ = null; this.snapped = null;
    const st = {t: ID6, dash: [], clips: null}; for (const k of PK){ const v = real[k]; st[k] = v === undefined ? PROPS[k] : v; }
    try { const m = real.getTransform(); st.t = [m.a, m.b, m.c, m.d, m.e, m.f]; } catch (e){}
    try { st.dash = real.getLineDash().slice(); } catch (e){}
    this.st = st; this.st0 = st; this.own = false; return this; }
  /* the settings copied only when the ones in force are already held by an entry or the stack (own false), then changed in place
     until the next paint or save: one copy for a run of settings, not one for each (iq-m5-419: a copy of every setting for each
     setting changed, a fifth of the guild hall's frame) */
  _set(k, v){ const T = this.trk; if (T) T.w.add(k); if (this.st[k] === v) return; let s = this.st; if (!this.own){ s = this.st = Object.assign({}, s); this.own = true; } s._h = null; s._hi = null; s._hx = null; s[k] = v; }
  save(){ this.stack.push(this.st); this.own = false; const T = this.trk; if (T){ T.ws.push(T.w); T.w = new Set(T.w); } }
  restore(){ if (this.stack.length) this.st = this.stack.pop(); this.own = false; const T = this.trk; if (T && T.ws.length) T.w = T.ws.pop(); }
  reset(){ this.stack.length = 0; this.st = Object.assign({}, this.st0, {t: ID6, dash: [], clips: null, _h: null, _hi: null, _hx: null}); for (const k of PK) this.st[k] = PROPS[k]; this.beginPath(); this._paint('clearRect', [0, 0, this.canvas.width, this.canvas.height], null, ID6); }
  // transforms
  setTransform(a, b, c, d, e, f){ this._set('t', a === undefined ? ID6 : typeof a === 'object' ? [a.a ?? a.m11 ?? 1, a.b ?? a.m12 ?? 0, a.c ?? a.m21 ?? 0, a.d ?? a.m22 ?? 1, a.e ?? a.m41 ?? 0, a.f ?? a.m42 ?? 0] : [a, b, c, d, e, f]); }
  resetTransform(){ this._set('t', ID6); }
  _rd(k){ const T = this.trk; if (T && !T.w.has(k)) T.r.add(k); }
  transform(a, b, c, d, e, f){ this._rd('t'); this._set('t', mul(this.st.t, [a, b, c, d, e, f])); }
  translate(x, y){ this._rd('t'); if (x || y) this._set('t', mul(this.st.t, [1, 0, 0, 1, x, y])); }
  scale(x, y){ this._rd('t'); if (x !== 1 || y !== 1) this._set('t', mul(this.st.t, [x, 0, 0, y, 0, 0])); }
  rotate(r){ this._rd('t'); if (r){ const c = Math.cos(r), s = Math.sin(r); this._set('t', mul(this.st.t, [c, s, -s, c, 0, 0])); } }
  getTransform(){ this._rd('t'); const t = this.st.t; return typeof DOMMatrix !== 'undefined' ? new DOMMatrix(t.slice()) : {a: t[0], b: t[1], c: t[2], d: t[3], e: t[4], f: t[5]}; }
  setLineDash(a){ this._set('dash', Array.from(a || [])); }
  getLineDash(){ this._rd('dash'); return this.st.dash.slice(); }
  // the path, each step kept with the transform it was made in
  _pt(x, y, r){ const t = this.st.t, X = t[0]*x + t[2]*y + t[4], Y = t[1]*x + t[3]*y + t[5]; let b = this.pb; if (!b) b = this.pb = [Infinity, Infinity, -Infinity, -Infinity];
    if (r){ const k = r*(Math.abs(t[0]) + Math.abs(t[1]) + Math.abs(t[2]) + Math.abs(t[3])); if (X - k < b[0]) b[0] = X - k; if (Y - k < b[1]) b[1] = Y - k; if (X + k > b[2]) b[2] = X + k; if (Y + k > b[3]) b[3] = Y + k; }
    else { if (X < b[0]) b[0] = X; if (Y < b[1]) b[1] = Y; if (X > b[2]) b[2] = X; if (Y > b[3]) b[3] = Y; } }
  _p(k, a){ this._rd('t'); if (!this.fresh) this.oldPath = true; this.path.push([k, a, this.st.t]); const a1 = A1, a2 = A2; A1 = this.ph[0]; A2 = this.ph[1]; mixS(k); for (const v of a) mixV(v); for (const v of this.st.t) mixN(v); this.ph = [A1, A2]; A1 = a1; A2 = a2; }
  beginPath(){ this.path = []; this.pb = null; this.ph = [0, 0]; this.fresh = true; }      /* (fresh: a piece's own path, PIECES; oldPath: it drew with one begun before it) */
  moveTo(x, y){ this._p('moveTo', [x, y]); this._pt(x, y); }
  lineTo(x, y){ this._p('lineTo', [x, y]); this._pt(x, y); }
  closePath(){ this._p('closePath', []); }
  rect(x, y, w, h){ this._p('rect', [x, y, w, h]); this._pt(x, y); this._pt(x + w, y); this._pt(x, y + h); this._pt(x + w, y + h); }
  roundRect(x, y, w, h, r){ this._p('roundRect', [x, y, w, h, r]); this._pt(x, y); this._pt(x + w, y); this._pt(x, y + h); this._pt(x + w, y + h); }
  arc(x, y, r, a0, a1, ccw){ this._p('arc', [x, y, r, a0, a1, !!ccw]); this._pt(x, y, Math.abs(r)); }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw){ this._p('ellipse', [x, y, rx, ry, rot, a0, a1, !!ccw]); this._pt(x, y, Math.max(Math.abs(rx), Math.abs(ry))); }
  arcTo(x1, y1, x2, y2, r){ this._p('arcTo', [x1, y1, x2, y2, r]); this._pt(x1, y1, Math.abs(r)); this._pt(x2, y2, Math.abs(r)); }
  quadraticCurveTo(cx, cy, x, y){ this._p('quadraticCurveTo', [cx, cy, x, y]); this._pt(cx, cy); this._pt(x, y); }
  bezierCurveTo(a, b, c, d, x, y){ this._p('bezierCurveTo', [a, b, c, d, x, y]); this._pt(a, b); this._pt(c, d); this._pt(x, y); }
  clip(a, b){ if (!(a && typeof a === 'object') && !this.fresh) this.oldPath = true; this._rd('clips'); this._rd('t'); const P = a && typeof a === 'object' ? a : null, rule = P ? b : a, c = {path: P ? null : this.path.slice(), p2: P, rule: rule || 'nonzero', bb: P ? null : this.pb && this.pb.slice()};
    const a1 = A1, a2 = A2; A1 = this.ph[0] ^ 0x51ed; A2 = this.ph[1]; mixS(c.rule); if (P) mixI(idOf(P)); c.h1 = A1; c.h2 = A2; A1 = a1; A2 = a2;
    this._set('clips', (this.st.clips || []).concat([c])); }
  /* on the graphics chip (413): the views see the chip as they do drawing straight on it (a piece's picture made a layer
     there, gfx/glbatch.js layer), so a frame recorded draws the same pictures as one drawn whole */
  get __gpu(){ return !!this.real.__gpu; }
  get chip(){ return this.real.chip; }
  layer(w, h){ return this.real.layer(w, h); }
  keepOnChip(src){ return this.real.keepOnChip(src); }
  isPointInPath(){ this.bad++; return false; }
  isPointInStroke(){ this.bad++; return false; }
  // what is made, not painted: made on a scratch context, each given a key by what it is
  _scr(){ if (!this._s){ if (!SCR){ const c = typeof document !== 'undefined' ? document.createElement('canvas') : null; SCR = c ? c.getContext('2d') : null; } this._s = SCR || this.real; } return this._s; }      // (one scratch for every recorder, iq-m5-405: a recorder is made each frame, and a canvas with it was some thirty a second, view/frameguard.js)
  createLinearGradient(...a){ return grad(this._scr().createLinearGradient(...a), 'lg' + a.join(',')); }
  createRadialGradient(...a){ return grad(this._scr().createRadialGradient(...a), 'rg' + a.join(',')); }
  createConicGradient(...a){ return grad(this._scr().createConicGradient(...a), 'cg' + a.join(',')); }
  createPattern(img, rep){ const p = this._scr().createPattern(img, rep); if (p){ STYLE_KEY.set(p, 'pt' + imgKey(img) + rep); const st = p.setTransform; if (st) p.setTransform = function(m){ STYLE_KEY.set(this, STYLE_KEY.get(this) + '|' + (m ? [m.a, m.b, m.c, m.d, m.e, m.f].join(',') : '')); return st.call(this, m); }; } return p; }
  createImageData(...a){ return this._scr().createImageData(...a); }
  getImageData(...a){ this.bad++; return this.real.getImageData(...a); }
  measureText(s){ const q = this._scr(); q.font = this.st.font; return q.measureText(s); }
  // what paints
  drawImage(img, ...a){ if (!img) return; const t = this.st.t; let x, y, w, h; if (a.length >= 8){ x = a[4]; y = a[5]; w = a[6]; h = a[7]; } else if (a.length >= 4){ x = a[0]; y = a[1]; w = a[2]; h = a[3]; } else { x = a[0]; y = a[1]; w = img.width; h = img.height; }
    this._paint('drawImage', a, quad(t, x, y, w, h), null, img); }
  fillRect(x, y, w, h){ this._paint('fillRect', [x, y, w, h], quad(this.st.t, x, y, w, h)); }
  clearRect(x, y, w, h){ this._paint('clearRect', [x, y, w, h], quad(this.st.t, x, y, w, h)); }
  strokeRect(x, y, w, h){ this._paint('strokeRect', [x, y, w, h], grow(quad(this.st.t, x, y, w, h), this._lw())); }
  /* a Path2D drawn whole: by itself (never by what it holds), and over the whole view; unless whoever built it gave it
     __k, a key of what it holds, and __bb, its bounds [x0, y0, x1, y1] where it was built (iq-m5-405: the puddles' paths,
     made new each frame, laid the Quarter in the rain whole every frame, some 1,300 calls) */
  _p2bb(p, stroke){ const b = p.__bb; if (!b) return null; const q = quad(this.st.t, b[0], b[1], b[2] - b[0], b[3] - b[1]); return stroke ? grow(q, this._lw()) : q; }
  fill(a, b){ if (a && typeof a === 'object'){ this._paint('fill2', [b || 'nonzero'], this._p2bb(a), null, null, a); return; } if (!this.fresh) this.oldPath = true; this._paint('fill', [a || 'nonzero'], this.pb && this.pb.slice(), null, null, null, true); }
  stroke(a){ if (a && typeof a === 'object'){ this._paint('stroke2', [], this._p2bb(a, true), null, null, a); return; } if (!this.fresh) this.oldPath = true; this._paint('stroke', [], this.pb && grow(this.pb.slice(), this._lw()), null, null, null, true); }
  fillText(s, x, y, mw){ this._paint('fillText', mw == null ? [String(s), x, y] : [String(s), x, y, mw], this._tb(String(s), x, y, mw)); }
  strokeText(s, x, y, mw){ this._paint('strokeText', mw == null ? [String(s), x, y] : [String(s), x, y, mw], grow(this._tb(String(s), x, y, mw), this._lw())); }
  putImageData(im, x, y, ...a){ this._paint('putImageData', [x, y, ...a], [x, y, x + im.width, y + im.height], ID6, null, null, false, im); }
  drawFocusIfNeeded(){}
  _lw(){ const t = this.st.t, k = Math.max(Math.hypot(t[0], t[1]), Math.hypot(t[2], t[3])); return this.st.lineWidth*k*Math.max(1, this.st.lineJoin === 'miter' ? this.st.miterLimit : 1)/2 + 1; }
  _tb(s, x, y, mw){ let w = this.measureText(s).width; if (mw != null) w = Math.min(w, mw); const fs = +((this.st.font.match(/([\d.]+)px/) || [])[1] || 16), al = this.st.textAlign, rtl = this.st.direction === 'rtl';
    const x0 = al === 'center' ? x - w/2 : al === 'right' || (al === 'end' && !rtl) || (al === 'start' && rtl) ? x - w : x; return quad(this.st.t, x0 - fs, y - fs*2, w + fs*2, fs*4); }
  _paint(k, a, bb, tOverride, img, p2, usesPath, im){ const st = this.st, T = this.trk; if (T) for (const q of USES[k] || PK_ALL) if (!T.w.has(q)) T.r.add(q);      /* (a piece's paint leans on what it did not set itself: PIECES) */
    if (bb){ let e = 1; if (st.shadowColor && !/^(transparent|rgba\([^)]*,\s*0\)|#0000|#00000000)$/i.test(st.shadowColor.replace(/\s+/g, ' ')) && (st.shadowBlur || st.shadowOffsetX || st.shadowOffsetY)) e += st.shadowBlur*2 + Math.abs(st.shadowOffsetX) + Math.abs(st.shadowOffsetY) + 2;
      if (st.filter && st.filter !== 'none'){ const m = st.filter.match(/^blur\(([\d.]+)px\)$/); if (m) e += 3*+m[1] + 2; else bb = null; }
      if (bb) bb = grow(bb, e); }
    if (GLOBAL_OPS.has(st.globalCompositeOperation) || !bb) bb = [-Infinity, -Infinity, Infinity, Infinity];
    if (st.clips) for (const c of st.clips) if (c.bb){ bb[0] = Math.max(bb[0], c.bb[0] - 2); bb[1] = Math.max(bb[1], c.bb[1] - 2); bb[2] = Math.min(bb[2], c.bb[2] + 2); bb[3] = Math.min(bb[3], c.bb[3] + 2); }
    const op = {k, a, st, img: img || null, p2: p2 || null, im: im || null, path: usesPath ? this.path.slice() : null, bb, h: '', c1: 0, c2: 0};
    // its key: what it is, with every setting in force, its path and its picture (and that picture's version)
    const a1 = A1, a2 = A2, sh = IMG_K.has(k) ? stHashImg(st) : KIND_K[k] ? stHashBy(st, KIND_K[k]) : stHash(st); A1 = sh[0]; A2 = sh[1]; mixI(KIND_ID[k] || 0); for (const v of a) mixV(v); if (usesPath){ mixI(this.ph[0]); mixI(this.ph[1]); }
    if (img){ mixI(idOf(img)); mixI(img.__v || 0); mixI(img.__pv || 0); mixI(img.complete === false ? 0 : img.naturalWidth || img.width || 0); if (img.getContext){      /* (the picture's key as numbers, not a string made each entry: iq-m5-419) */ img.__rf = STILL.frame; let L = this.refs.get(img); if (!L) this.refs.set(img, L = []); L.push(op); } }
    if (p2){ if (p2.__k != null) mixS('P' + p2.__k); else mixI(idOf(p2) + 7e6); } if (im) mixI(idOf(im) + 9e6);      // (a Path2D or a pixel buffer: by itself, never by what it holds)
    if (STILL.debug) op.src = (new Error().stack.split('\n')[3] || '').replace(/^.*\/src\//, '').replace(/\)$/, '');      // (tools only: where it was drawn from)
    op.c1 = A1; op.c2 = A2; A1 = a1; A2 = a2; this.ops.push(op); this.own = false; }
  // a canvas drawn from this frame about to be painted over: what it held is kept for the entries that drew it
  snap(c){ const L = this.refs.get(c); c.__rf = -1; if (!L) return; STILL.n.snaps++;
    { const cp = c.width && c.height ? spare(c) : null;      // (into one kept from an earlier frame's copies where one is its size; a layer on the chip copied there, layer to layer. In Classic each copy was a new canvas, some hundreds a second in a full hall, 424)
      if (cp){ const q = cp.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, cp.width, cp.height); q.drawImage(c, 0, 0); for (const op of L) op.img = cp; (this.snapped || (this.snapped = [])).push(cp); } this.refs.delete(c); } }
}
for (const k of PK) Object.defineProperty(Recorder.prototype, k, {get(){ const T = this.trk; if (T && !T.w.has(k)) T.r.add(k); return this.st[k]; }, set(v){ this._set(k, typeof v === 'number' && k === 'globalAlpha' && !(v >= 0 && v <= 1) ? this.st[k] : v); }});
function grad(g, key){ if (!g) return g; STYLE_KEY.set(g, key); const add = g.addColorStop; g.addColorStop = function(o, c){ STYLE_KEY.set(this, STYLE_KEY.get(this) + '|' + o + ':' + c); return add.call(this, o, c); }; return g; }
function imgKey(img){ return idOf(img) + ':' + (img.__v || 0) + (img.__pv ? '.' + img.__pv : '') + ':' + (img.complete === false ? 0 : img.naturalWidth || img.width || 0); }
function quad(t, x, y, w, h){ const a = t[0], b = t[1], c = t[2], d = t[3], u1 = x + w, v1 = y + h;      /* (the four corners without arrays, iq-m5-419) */
  const X0 = a*x + c*y, X1 = a*u1 + c*y, X2 = a*x + c*v1, X3 = a*u1 + c*v1, Y0 = b*x + d*y, Y1 = b*u1 + d*y, Y2 = b*x + d*v1, Y3 = b*u1 + d*v1;
  return [Math.min(X0, X1, X2, X3) + t[4], Math.min(Y0, Y1, Y2, Y3) + t[5], Math.max(X0, X1, X2, X3) + t[4], Math.max(Y0, Y1, Y2, Y3) + t[5]]; }
function grow(b, e){ b[0] -= e; b[1] -= e; b[2] += e; b[3] += e; return b; }
const mk = (w, h) => { const c = typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined' ? new OffscreenCanvas(w, h) : typeof document !== 'undefined' ? document.createElement('canvas') : null; if (c){ c.width = w; c.height = h; } return c; };

/* PIECES KEPT (iq-m5-419; the owner's iPhone 16 Pro, 21 Dec: the Quarter at 8 to 10 frames a second with 55 heroes, the processor
   at 68 to 99 ms a frame; GitHub's measure at his size: some two thirds of the hall's drawing was the recorder writing down the same
   furniture, walls and buildings again every frame). A piece of the scene (never a person) that drew the very same entries two
   frames running is not asked again: its entries from the last time it drew are laid in its place, with the settings it left,
   and it is asked again every few frames (PIECES.every) to see it is still the same. One that changed is asked every frame for a
   while (dyn, longer each time it changes again), and so is one that painted anywhere but the recorder (a light, a cache), left
   its saves unbalanced or did something the recorder cannot keep. What is drawn is the same entries, so the same pixels; a piece
   that changes after it was trusted is caught at its next asking. View only. PIECES.on false: every piece asked every frame. */
export const PIECES = globalThis.__IQ_PIECES = {on: true, every: 4, trust: 2, dyn: 300, why: null, n: {run: 0, kept: 0, changed: 0}};
/* (what a piece leans on: the settings it read or painted with before setting them itself, iq-m5-420. Only those must be as they
   were for it to draw the same; the rest of the settings in force are the scene's, and a piece set after a changing one (a flame's
   colour left in force) is kept all the same) */
const sameArr = (a, b) => { if (!a || !b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
const sameClips = (a, b) => { if (!a || !b) return !a && !b; if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && (a[i].h1 !== b[i].h1 || a[i].h2 !== b[i].h2)) return false; return true; };
function leans(st, e){ const L = e.lean, V = e.lv; for (let i = 0; i < L.length; i++){ const k = L[i], a = st[k], b = V[i]; if (a === b) continue;
    if (k === 't' || k === 'dash' ? !sameArr(a, b) : k === 'clips' ? !sameClips(a, b) : true) return false; } return true; }
/* a piece's own key: its depth and its box; a building's strips by the columns laid (424: someone crossing between two of its strips parts a
   run in two at the same depth, and the short run kept was laid for the whole one, the rest of a roof missing in a straight line) */
export const keyOfPiece = (k, box, m) => k + '|' + (m && (m.sm || m.run) ? 's' + m.ob[0] + ',' + m.ob[2] : box ? box[0] + ',' + box[1] : '-');
/* (C: the view's map of pieces, key to what it last drew; f: the piece's own drawing on R; L: the view's labels, a piece's own
   taps and names kept with it and laid again when it is kept, iq-m5-420) */
export function piece(R, C, key, f, count, fr, L){
  let e = C.get(key);
  const W = PIECES.why; if (e && e.seen === fr){ if (W) W.dup = (W.dup || 0) + 1; f(); return; }      // (the same key twice in a frame: the second is always asked)
  if (e) e.seen = fr;
  if (e && e.dyn > fr){ if (W) W[e.dyn === Infinity ? 'side' : 'dyn'] = (W[e.dyn === Infinity ? 'side' : 'dyn'] || 0) + 1; f(); PIECES.n.run++; return; }
  const imgs = () => { for (const o of e.ops){ const q = o.img; if (q !== o._i0 || q && (q.__v || 0) + (q.__pv || 0) !== o._v0) return false; } return true; }, paths = () => !e.oldPath || R.ph[0] === e.p0[0] && R.ph[1] === e.p0[1];
  if (W){ const r = !e ? 'new' : e.ok < PIECES.trust ? 'untrusted' : fr >= e.next ? 'due' : R.stack.length !== e.sd ? 'stack' : !paths() ? 'path' : !leans(R.st, e) ? 'start' : !imgs() ? 'img' : 'kept'; W[r] = (W[r] || 0) + 1; }      /* (tools: why a piece was asked, PIECES.why) */
  if (e && e.ok >= PIECES.trust && fr < e.next && R.stack.length === e.sd && paths() && leans(R.st, e) && imgs()){
    for (const o of e.ops){ R.ops.push(o); const img = o.img; if (img && img.getContext){ img.__rf = STILL.frame; let Q = R.refs.get(img); if (!Q) R.refs.set(img, Q = []); Q.push(o); } }      /* (the very entries, not copies, iq-m5-420: the frame's diff then knows them by themselves) */
    if (e.lab && L) for (const q of e.lab) L.push(Object.assign({}, q));
    if (e.wEnd.length){ const st = Object.assign({}, R.st); st._h = null; st._hi = null; st._hx = null; for (const k of e.wEnd) st[k] = e.s1[k]; R.st = st; }
    R.own = false; R.path = e.path.slice(); R.pb = e.pb && e.pb.slice(); R.ph = e.p1; PIECES.n.kept++; return; }
  const n0 = R.ops.length, s0 = R.st, sd = R.stack.length, p0 = R.ph, bad0 = R.bad, c0 = count ? count() : 0, nl = L ? L.length : 0, T0 = R.trk, T = R.trk = {w: new Set(), ws: [], r: new Set()};
  R.own = false; R.fresh = false; R.oldPath = false;
  try { f(); } finally { R.trk = T0; } PIECES.n.run++;
  let lab = L && L.length > nl ? L.slice(nl) : null, lk = ''; if (lab) try { lk = JSON.stringify(lab); } catch (x){ lk = null; }
  if (lk === null || R.bad !== bad0 || R.stack.length !== sd || (count && count() !== c0)){ if (e) e.dyn = Infinity; else C.set(key, {seen: fr, dyn: Infinity}); return; }
  R.own = false; const ops = R.ops.slice(n0); for (const o of ops){ const q = o.img; o._i0 = q; o._v0 = q ? (q.__v || 0) + (q.__pv || 0) : 0; }      /* (its picture as it was: one painted over since, or emptied by the cache that held it, has the piece asked again, 424) */
  let ok = 1; if (e && e.ops){ if (e.ops.length === ops.length && e.lk === lk && ops.every((o, i) => o.c1 === e.ops[i].c1 && o.c2 === e.ops[i].c2)) ok = e.ok + 1;
    else if (e.ok >= PIECES.trust){ e.miss = (e.miss || 0) + 1; e.dyn = fr + PIECES.dyn*e.miss; PIECES.n.changed++; ok = 0; } }
  const E = e || {seen: fr}; E.ops = ops; E.ok = ok; E.s1 = R.st; E.sd = sd; E.p0 = p0; E.p1 = R.ph; E.path = R.path.slice(); E.pb = R.pb && R.pb.slice(); E.oldPath = R.oldPath; E.next = fr + PIECES.every;
  E.lean = [...T.r]; E.lv = E.lean.map(k => s0[k]); E.wEnd = [...T.w]; E.lab = lab; E.lk = lk; if (!e) C.set(key, E); }
/* the pieces kept, let go of what has not been seen for a while (a view calls it now and then) */
export function piecesSweep(C, fr){ for (const [k, e] of C) if (fr - e.seen > 90) C.delete(k); }

/* laying entries on a context: the settings changed only where they differ from what was laid last */
function applySt(X, st, A){ if (A.st === st) return; for (const k of PK){ const v = st[k]; if (A[k] !== v){ X[k] = v; A[k] = v; } } if (A.dash !== st.dash){ X.setLineDash(st.dash); A.dash = st.dash; } A.st = st; }
function setT(X, t, A){ if (A.t !== t){ X.setTransform(t[0], t[1], t[2], t[3], t[4], t[5]); A.t = t; } }
function lay(X, op, A){ const st = op.st;
  if (st.clips){ X.save(); for (const c of st.clips){ if (c.p2) X.clip(c.p2, c.rule); else { X.beginPath(); for (const [k, a, t] of c.path){ X.setTransform(t[0], t[1], t[2], t[3], t[4], t[5]); X[k](...a); } X.clip(c.rule); } } const B = Object.assign({}, A); for (const k in A) A[k] = undefined; A.st = null; A.t = null; A.dash = null; layOne(X, op, A); X.restore(); for (const k in A) A[k] = B[k]; return; }
  layOne(X, op, A); }
function layOne(X, op, A){ const st = op.st; applySt(X, st, A);
  switch (op.k){
    case 'drawImage': setT(X, st.t, A); X.drawImage(op.img, ...op.a); break;
    case 'fillRect': case 'clearRect': case 'strokeRect': case 'fillText': case 'strokeText': setT(X, st.t, A); X[op.k](...op.a); break;
    case 'fill': case 'stroke': X.beginPath(); for (const [k, a, t] of op.path){ setT(X, t, A); X[k](...a); } setT(X, st.t, A); if (op.k === 'fill') X.fill(op.a[0]); else X.stroke(); break;
    case 'fill2': setT(X, st.t, A); X.fill(op.p2, op.a[0]); break;
    case 'stroke2': setT(X, st.t, A); X.stroke(op.p2); break;
    case 'putImageData': X.putImageData(op.im, ...op.a); break; } }

/* tools (tools/townstill.cjs): lay every entry of the frame on a scratch picture and count the pixels that differ from
   the patched one; STILL.n.checked frames compared, STILL.n.off pixels that differed (none, when the patch is right) */
function verify(cv, ops, W, H){ const S = mk(W, H), X = S && S.getContext('2d'); if (!X) return; const A = {}; for (const o of ops) lay(X, o, A);
  const a = X.getImageData(0, 0, W, H).data, b = cv.getContext('2d').getImageData(0, 0, W, H).data; let off = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 8) off++;
  STILL.n.checked = (STILL.n.checked || 0) + 1; STILL.n.off = (STILL.n.off || 0) + off; }
/* the same on the chip (413): every entry laid whole on a layer of its own there and read back beside the patched one (tools only:
   a read back waits on the chip) */
function verifyGL(g, cv, ops, W, H){ const S = g.layer(W, H), X = S.getContext('2d'), A = {}; for (const o of ops) lay(X, o, A);
  const a = X.getImageData(0, 0, W, H).data, b = cv.getContext('2d').getImageData(0, 0, W, H).data; S.width = 0; S.height = 0; let off = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 8) off++;
  STILL.n.checked = (STILL.n.checked || 0) + 1; STILL.n.off = (STILL.n.off || 0) + off; }

/* the kept pictures on the chip (413), each view's: let go when the chip runs short and the view has not drawn for a while, or
   when the app is put away (made again, whole, the next time the view stands still); never made past the chip's hard ceiling,
   counted with the scratch texture its context may make beside it (gfx/glbatch.js scratch) */
const KEPT = new Set(), MB = 1048576;
const msNow = () => typeof performance !== 'undefined' ? performance.now() : Date.now();
/* the copies of layers painted over in a frame (Recorder.snap) are kept, a few, for the next frame's copies: not a new texture
   on the chip for each one each frame */
const SPARE = [];
function spare(c){ const i = SPARE.findIndex(L => L.chip === c.chip && L.width === c.width && L.height === c.height); return i >= 0 ? SPARE.splice(i, 1)[0] : c.__glLayer ? c.getContext('2d').layer(c.width, c.height) : mk(c.width, c.height); }
function unspare(L){ for (const c of L){ if (SPARE.length < 8 && c.width) SPARE.push(c); else { c.width = 0; c.height = 0; } } }
function dropSnaps(K){ if (!K.snapped) return; unspare(K.snapped); K.snapped = null; }
function letGo(K){ const C = K.cv; if (C && C.__glLayer){ C.width = 0; C.height = 0; K.cv = null; STILL.n.letGo++; } K.ops = null; dropSnaps(K); KEPT.delete(K); }
/* a view's kept picture let go for good, with all that was recorded for it (world.js: a big guild's hall drawn whole) */
export function stillDrop(V){ if (V._still){ letGo(V._still); V._still = null; } }
onGpuPressure((need, why) => { const t = msNow(); for (const K of [...KEPT]) if (why === 'hidden' || t - (K.t || 0) > 250) letGo(K); for (const c of SPARE.splice(0)){ c.width = 0; c.height = 0; } });
function gpuRoom(K, g){ const ch = g.chip; if (!ch || ch.lost || typeof g.layer !== 'function' || typeof ch.memMB !== 'function') return false;
  const W = g.canvas.width, H = g.canvas.height, C = K.cv, mine = C && C.__glLayer && C.chip === ch;
  if (mine && C.width === W && C.height === H) return true;
  const need = (W*H - (mine ? C.width*C.height : 0))*8/MB;
  if (ch.memMB() + need <= GPU_MEM.hard) return true; STILL.n.noRoom++; return false; }
/* the patch as a few boxes on the chip (413): a box is the chip's own clip (a scissor), a clip of another shape is drawn on its
   scratch canvas, so the marked tiles are joined into boxes (runs along a row, carried down while the rows below match), on a
   coarser grid the more boxes there would be */
function patchBoxes(mark, tw, th, W, H){ const TS = STILL.tile; let out = null;
  for (const k of [1, 2, 4, 8, 16]){ const cw = Math.ceil(tw/k), ch = Math.ceil(th/k), C = new Uint8Array(cw*ch), used = new Uint8Array(cw*ch); out = [];
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (mark[y*tw + x]) C[((y/k) | 0)*cw + ((x/k) | 0)] = 1;
    for (let y = 0; y < ch; y++){ let x = 0; while (x < cw){ const i = y*cw + x; if (!C[i] || used[i]){ x++; continue; } const s = x; while (x < cw && C[y*cw + x] && !used[y*cw + x]) x++;
      let y1 = y + 1; for (; y1 < ch; y1++){ let ok = true; for (let q = s; q < x; q++) if (!C[y1*cw + q] || used[y1*cw + q]){ ok = false; break; } if (!ok) break; }
      for (let yy = y; yy < y1; yy++) for (let q = s; q < x; q++) used[yy*cw + q] = 1;
      out.push([s*k*TS, y*k*TS, Math.min(W, x*k*TS), Math.min(H, y1*k*TS)]); } }
    if (out.length <= 64) break; }
  return out; }

/* the frame: begin (a recorder, or null to draw as before), end (the kept picture brought up to date and laid on the screen) */
/* same0: the one recorder kept for this view, made new each frame (a page's laid-out blocks are kept by the context they
   were laid out for, collectsheet.js, and their drawing goes to that context: the same stand-in every frame) */
/* gpu: the caller's own word that its frame may be kept on the chip when the chip draws it (view/world.js, 413); without it a
   frame the chip draws is drawn whole, as before */
export function stillBegin(V, g, stamp, same0, gpu){
  STILL.frame++; STILL.n.frames++;
  const K = V._still || (V._still = {stamp: null, cv: null, ops: null, A: null, fulls: 0, rest: 0}); K.t = msNow();
  if (KEPT.size) for (const Q of [...KEPT]) if (Q !== K && K.t - (Q.t || 0) > STILL.gpuIdle) letGo(Q);      // (another view's kept picture on the chip, not drawn for a while, let go)
  const same = K.stamp && stamp.length === K.stamp.length && stamp.every((v, i) => v === K.stamp[i]);
  K.stamp = stamp;
  if (K.rest > 0 && same){ K.rest--; K.ops = null; dropSnaps(K); STILL.n.direct++; STILL.n.rest++; STILL.rec = null; return null; }      // (a busy scene resting: drawn as before)
  const chipOk = !(g && g.__gpu) || (gpu && STILL.gpu && g.canvas && gpuRoom(K, g));      // (on the chip: only where its caller asked, and the chip has room)
  if (!STILL.on || !same || !g || !g.canvas || !chipOk){ K.ops = null; dropSnaps(K); K.fulls = 0; K.rest = 0; STILL.n.direct++; STILL.rec = null; return null; }      // (the camera moved: drawn as before, the picture kept from the next frame)
  if (g.__gpu){ STILL.n.gpu++; KEPT.add(K); }
  const R = same0 && K.rec && K.rec.real === g ? K.rec._init(g) : new Recorder(g); if (same0) K.rec = R; STILL.rec = R; return R; }
export function stillEnd(V, R, g){
  STILL.rec = null; const K = V._still, W = g.canvas.width, H = g.canvas.height, ops = R.ops; STILL.n.ops += ops.length;
  for (const c of R.refs.keys()) c.__rf = -1;
  // each entry's key with the one before it: anything that moved in the order is new
  /* (as numbers, not a string made for each entry, iq-m5-419: a match is then checked whole, so two that only share the number
     are never taken for the same) */
  /* (an entry carried over from the last frame by a piece kept is the same object: it is the same unless what is before it moved,
     so only the rest are matched by their keys, iq-m5-420. __in: the frame's list it was in; __u: this frame has seen it; __mv: 0 the
     same, 1 carried but moved in the order, 2 drawn anew) */
  const GEN = K.gen || 0, FR = STILL.frame;
  for (let i = 0; i < ops.length; i++){ const o = ops[i], pc = i ? ops[i - 1].c1 : 0;
    if (GEN && o.__in === GEN && o.__u !== FR){ o.__mv = o.pc === pc ? 0 : 1; if (o.__mv){ o.pc = pc; o.h = (Math.imul(o.c1 ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(o.c2, 0xc2b2ae35) ^ Math.imul(pc, 0x27d4eb2f)) >>> 0; } }
    else { o.__mv = 2; o.pc = pc; o.h = (Math.imul(o.c1 ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(o.c2, 0xc2b2ae35) ^ Math.imul(pc, 0x27d4eb2f)) >>> 0; }
    o.__u = FR; }
  const gpu = !!g.__gpu; if (K.cv && (!!K.cv.__glLayer !== gpu || (gpu && K.cv.chip !== g.chip))) letGo(K), K.cv = null;      // (drawn on the chip and now not, or on another chip: made again)
  const opsIn = !!K.ops, sized = !K.cv || K.cv.width !== W || K.cv.height !== H;
  if (!K.cv || K.cv.width !== W || K.cv.height !== H){ if (gpu && K.cv){ K.cv.width = W; K.cv.height = H; } else K.cv = gpu ? g.layer(W, H) : mk(W, H); K.ops = null; }
  if (gpu) KEPT.add(K);
  const prevSnaps = K.snapped; K.snapped = R.snapped; R.snapped = null;
  const X = K.cv && K.cv.getContext('2d'); if (!X){ for (const o of ops){ const A = {}; lay(g, o, A); } return; }
  const first = !K.ops; let full = first || R.bad > 0, TS = STILL.tile, tw = Math.ceil(W/TS), th = Math.ceil(H/TS), mark = null, nd = 0;
  if (R.bad) STILL.n.bad++;
  if (!full){ const old = new Map(); for (const o of K.ops){ if (o.__u === FR) continue; const L = old.get(o.h); if (L) L.push(o); else old.set(o.h, [o]); }
    mark = new Uint8Array(tw*th); const dirty = b => { const x0 = Math.max(0, Math.floor(b[0]/TS)), y0 = Math.max(0, Math.floor(b[1]/TS)), x1 = Math.min(tw - 1, Math.floor(b[2]/TS)), y1 = Math.min(th - 1, Math.floor(b[3]/TS));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const i = y*tw + x; if (!mark[i]){ mark[i] = 1; nd++; } } };
    const DBG = STILL.debug ? (STILL.dbg = []) : null;
    for (const o of ops){ if (o.__mv === 0) continue; if (o.__mv === 1){ dirty(o.bb); if (DBG) DBG.push(o); continue; } const L = old.get(o.h), q = L && L.length ? L[L.length - 1] : null;
      if (q && q.c1 === o.c1 && q.c2 === o.c2 && q.pc === o.pc) L.pop(); else { dirty(o.bb); if (DBG) DBG.push(o); } }
    for (const L of old.values()) for (const o of L) dirty(o.bb);
    STILL.nd = nd/(tw*th); if (nd > STILL.maxDirty*tw*th) full = true; if (DBG) (STILL.dbgs || (STILL.dbgs = [])).push({nd: STILL.nd, ops: DBG, prev: K.ops}); }
  if (STILL.debug) (STILL.why || (STILL.why = [])).push(first ? (sized ? 'size' : opsIn ? 'first?' : 'new') : R.bad ? 'bad' : full ? 'busy' : 'ok');      // (tools only: why a frame was laid whole)
  /* an entry that cannot be laid (its picture gone) throws with the patch's clip still in force on the kept picture: every
     patch after it was painted only inside that clip, the rest left as it was, camera after camera (424; the owner's iPhone, 23 Dec: the
     hall a mosaic of squares). So a picture whose painting broke off is let go, and made new the next frame */
  const A = {}; let done = false; try {
  if (full){ X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); X.restore(); for (const o of ops) lay(X, o, A); STILL.n.full++; STILL.n.replayed += ops.length; STILL.n.dirty += 1; }
  else if (nd && gpu){ STILL.n.part++; STILL.n.dirty += nd/(tw*th);
    // (on the chip, 413: box by box, each its own clip, each box cleared whole: every entry that touches a box laid in every box
    // it meets, in order. The boxes cover more than the marked tiles, so an entry is asked of the boxes, not of the marks)
    const boxes = patchBoxes(mark, tw, th, W, H), BM = new Uint8Array(tw*th);
    for (const r of boxes) for (let y = Math.floor(r[1]/TS); y < Math.min(th, Math.ceil(r[3]/TS)); y++) for (let x = Math.floor(r[0]/TS); x < Math.min(tw, Math.ceil(r[2]/TS)); x++) BM[y*tw + x] = 1;
    const SAT = new Int32Array((tw + 1)*(th + 1)); for (let y = 0; y < th; y++){ let rs = 0; for (let x = 0; x < tw; x++){ rs += BM[y*tw + x]; SAT[(y + 1)*(tw + 1) + x + 1] = SAT[y*(tw + 1) + x + 1] + rs; } }
    const hit = b => { const x0 = Math.max(0, Math.floor(b[0]/TS)), y0 = Math.max(0, Math.floor(b[1]/TS)), x1 = Math.min(tw - 1, Math.floor(b[2]/TS)), y1 = Math.min(th - 1, Math.floor(b[3]/TS)); if (x1 < x0 || y1 < y0) return false;
      return SAT[(y1 + 1)*(tw + 1) + x1 + 1] - SAT[y0*(tw + 1) + x1 + 1] - SAT[(y1 + 1)*(tw + 1) + x0] + SAT[y0*(tw + 1) + x0] > 0; };
    const L = ops.filter(o => hit(o.bb)); let n = 0; STILL.n.rects += boxes.length;
    for (const r of boxes){ const B = {}; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.beginPath(); X.rect(r[0], r[1], r[2] - r[0], r[3] - r[1]); X.clip(); X.clearRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
      for (const o of L){ const b = o.bb; if (b[0] <= r[2] && b[2] >= r[0] && b[1] <= r[3] && b[3] >= r[1]){ lay(X, o, B); n++; } } X.restore(); }
    STILL.n.replayed += n; }
  else if (nd){ STILL.n.part++; STILL.n.dirty += nd/(tw*th);
    // the patch as rectangles (runs of marked tiles, a row at a time), and a table to ask quickly whether a box meets it
    const SAT = new Int32Array((tw + 1)*(th + 1)); for (let y = 0; y < th; y++){ let rs = 0; for (let x = 0; x < tw; x++){ rs += mark[y*tw + x]; SAT[(y + 1)*(tw + 1) + x + 1] = SAT[y*(tw + 1) + x + 1] + rs; } }
    const hit = b => { const x0 = Math.max(0, Math.floor(b[0]/TS)), y0 = Math.max(0, Math.floor(b[1]/TS)), x1 = Math.min(tw - 1, Math.floor(b[2]/TS)), y1 = Math.min(th - 1, Math.floor(b[3]/TS)); if (x1 < x0 || y1 < y0) return false;
      return SAT[(y1 + 1)*(tw + 1) + x1 + 1] - SAT[y0*(tw + 1) + x1 + 1] - SAT[(y1 + 1)*(tw + 1) + x0] + SAT[y0*(tw + 1) + x0] > 0; };
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.beginPath();
    for (let y = 0; y < th; y++){ let x = 0; while (x < tw){ if (!mark[y*tw + x]){ x++; continue; } const s = x; while (x < tw && mark[y*tw + x]) x++; X.rect(s*TS, y*TS, (x - s)*TS, TS); } }
    X.clip(); X.clearRect(0, 0, W, H); let n = 0; for (const o of ops) if (hit(o.bb)){ lay(X, o, A); n++; } X.restore(); STILL.n.replayed += n; }
  done = true; } finally { if (!done){ letGo(K); K.cv = null; } }
  if (STILL.verify && !full && nd){ if (gpu) verifyGL(g, K.cv, ops, W, H); else verify(K.cv, ops, W, H); }      // (tools: the patched picture against the frame laid whole)
  if (prevSnaps) unspare(prevSnaps);      // (the layers kept for the last frame's entries: none of this frame's draws them)
  K.ops = ops; K.gen = GEN + 1; for (const o of ops) o.__in = K.gen;
  if (full && !first){ if (++K.fulls >= STILL.busy.after){ K.fulls = 0; K.rest = STILL.busy.rest; } } else K.fulls = 0;      // (too busy to patch: rest)
  // the kept picture on the screen, in plain settings; then the screen given the settings the scene had reached
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.shadowColor = 'rgba(0, 0, 0, 0)'; g.shadowBlur = 0; g.drawImage(K.cv, 0, 0); g.restore();
  settle(g, R); }
/* a page's frame laid straight on the screen instead (view/hud.js, a full-screen page kept as a picture): one that paints
   in another way than over (a glow added, a hole cut) gives another result laid on a picture of its own than on the screen
   under it, so it is laid as before and the picture kept again from the next frame */
export const stillPlain = R => R.ops.every(o => o.st.globalCompositeOperation === 'source-over');
export function stillDirect(V, R, g){ STILL.rec = null; for (const c of R.refs.keys()) c.__rf = -1; if (V._still){ V._still.ops = null; V._still.stamp = null; } STILL.n.direct++;
  const A = {}; g.save(); for (const o of R.ops) lay(g, o, A); g.restore(); settle(g, R); }
/* the screen given the settings the recorded drawing had reached (its saves, its clip, its path) */
function settle(g, R){
  const B = {}; for (const s of R.stack){ applySt(g, s, B); setT(g, s.t, B); if (s.clips) for (const c of s.clips){ if (c.p2) g.clip(c.p2, c.rule); else { g.beginPath(); for (const [k, a, t] of c.path){ g.setTransform(...t); g[k](...a); } g.clip(c.rule); } } g.save(); B.t = null; }
  applySt(g, R.st, B); setT(g, R.st.t, B); if (R.st.clips) for (const c of R.st.clips){ if (c.p2) g.clip(c.p2, c.rule); else { g.beginPath(); for (const [k, a, t] of c.path){ g.setTransform(...t); g[k](...a); } g.clip(c.rule); } } g.setTransform(...R.st.t); g.beginPath(); for (const [k, a, t] of R.path){ g.setTransform(...t); g[k](...a); } g.setTransform(...R.st.t); }
if (typeof document !== 'undefined') instrumentBrowser();
instrumentGL(BatchContext.prototype, GLCanvas.prototype);      // (the chip's own contexts and layers, 413)

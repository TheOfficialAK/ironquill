/* THE GPU DRAWING (WebGL stage 1; the user, 14 Dec: "Yes, do WebGL", and "any chance we can start on webGL in parallel?").
   The world canvas's frame drawn by the phone's graphics chip instead of thousands of separate Canvas 2D calls: what the
   views draw is the same (the same calls, on an object shaped like a Canvas 2D context), only how it is laid changes.
   - Every kept picture (sprites, models, buildings, bars, glows, glyphs: canvases the game paints once and lays each frame)
     is copied once into a texture page on the chip (2048 x 2048, packed in shelves) and copied again only when it is
     painted again (the canvas's version, view/stillframe.js touch). Big ones get a texture of their own.
   - drawImage and fillRect become four corners each in one long list; the chip draws the list in one go, and starts a new
     one only when the page, the blend or the clip changes. The blends the frame uses are the chip's own: 'source-over',
     'lighter' (glows, sparks, motes, casts), 'multiply' (the light), 'destination-over', 'source-atop', 'destination-out',
     'screen'.
   - What the chip is not given in this stage (paths, arcs, lines, gradients, text, filters, shadows, a clip that is not a
     plain box) is drawn by Canvas 2D on a clear scratch canvas the size of the frame, with every setting as it stands, and
     that box of the scratch is laid on the chip in its place in the order: the same pixels. Runs of such calls in the same
     blend are laid together.
   - Nothing is cut or dimmed: every call the views make is drawn.
   Classic (Canvas 2D) stays whole and is the fallback: no WebGL 2, a failed start-up self-test, the chip's context lost,
   or the player's choice. GL (globalThis.__IQ_GL) holds the counts the frame meter and the checks read. */
import { COUNT } from '../view/frameguard.js';
import { LRU_GONE } from './lru.js';

export const GL = globalThis.__IQ_GL = {brk: {tex: 0, blend: 0, smooth: 0, clip: 0}, trace: null, want: false, on: false, ok: null, why: null, lost: 0,
  f: {batches: 0, quads: 0, uploads: 0, upPx: 0, fall: 0, layers: 0, upMs: 0, chMs: 0, warps: 0}, last: null, pages: 0, big: 0, texMB: 0, odd: Object.create(null)};

const PAGE = 2048, PAD = 2, SMALL = 512, MAXQ = 16000, STRIDE = 40, SIDEQ = 2000, FL = STRIDE/4, LAYERS = 4, SHEET = 4e6;      // (the shared pages: LAYERS of one layered texture, so moving from page to page never breaks a batch)
const MB = 1048576, PAGE_MB = PAGE*PAGE*4/MB;
/* THE CHIP'S CEILING (412, the user's iPhone 19 Dec: the game closed twice with 256 and 263 MB of pictures on the graphics
   chip, on the realm map and entering Highmoor, and 193 to 222 MB in normal play). The shared pages were made deeper each
   time they filled again within a few seconds, up to 16 of 16 MB (256 MB, and both the old and the new held at once while
   they were made), and filled again they were, by pictures drawn once and never again; the chip never let anything go but
   what the views let go themselves. Now what the chip holds is kept under soft MB at each frame's end and never let past
   hard:
     - the pages are filled again one at a time, the one drawn from least lately first (its pictures copied up again only
       if they are drawn again), not all at once; made deeper only while the ceiling has room for it, and the old pages
       given back before the new are made;
     - a big picture (a texture of its own) not drawn for a few frames is given back, least lately drawn first, and copied
       up again if it is drawn again; made room for when a new one would pass hard;
     - the views asked to let go what they keep on the chip and are not showing (onGpuPressure: the realm map's chunks
       away from the view, art not drawn for a while), at most twice a second;
     - past hard still, the pages made shallower.
   A layer the views let go without saying so (its canvas dropped, not set to 0 wide) is given back when it is collected,
   as a big picture's texture is; before, it stayed on the chip for the session. Put away (the app switched, gpuSleep) the
   chip gives back what is not on the last frame; what is on it stays, so coming back copies nothing up at once.
   Nothing drawn is cut or dimmed and nothing is drawn smaller: only pictures not on the screen are let go. */
export const GPU_MEM = GL.mem = {soft: 120, hard: 152,      /* (419: 160 and 192 till the source sheets' 62 MB went, two pages of it kept for the sprites now cut to them) */ base: LAYERS, min: 3, grow: 2, peak: 0, recycled: 0, evicted: 0, shrunk: 0, pressed: 0, slept: 0, freed: 0, collected: 0, released: 0, grown: 0, growNo: 0};
const FR = {n: 0}, MAIN = {chip: null}, PRESSURE = [];
/* a view's own let-go under the ceiling: fn(needMB, why) lets go what it keeps on the chip and is not showing ('ceiling'),
   or all it can make again ('hidden': the app put away) */
export const onGpuPressure = fn => { PRESSURE.push(fn); };
const VS = `#version 300 es
in vec2 aP; in vec2 aT; in vec4 aC; in float aL; in vec4 aB; uniform vec2 uS; out highp vec2 vT; out vec4 vC; flat out float vL; flat out highp vec4 vB; flat out float vK; flat out float vS;
void main(){ vT = aT; vC = aC; float l = aL, sc = l > 26000.0 ? 1.0 : 0.0; l -= sc*32768.0; vS = l > 12288.0 ? 1.0 : 0.0; l -= vS*16384.0; vK = l > 4096.0 ? 0.0 : 1.0; vL = l - (1.0 - vK)*8192.0; if (sc > 0.5) vK = -1.0; vB = aB; gl_Position = vec4(aP.x*uS.x - 1.0, 1.0 - aP.y*uS.y, 0.0, 1.0); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray; uniform sampler2D uTex; uniform sampler2DArray uA, uB; in highp vec2 vT; in vec4 vC; flat in float vL; flat in highp vec4 vB; flat in float vK; flat in float vS; out vec4 o;
float over(vec4 c){ return vK < 0.0 ? max(c.r, max(c.g, c.b)) : c.a*vK; }      // (what is there kept under it: all but the picture's alpha, all of it when added, or all but its light, 'screen')
void main(){ if (vL < -2500.0){ float k = clamp(-vL - 3000.0, 0.0, 0.999), t = clamp((length(vT) - k)/(1.0 - k), 0.0, 1.0); vec4 c = mix(vC, vB, t); o = vec4(c.rgb*c.a, c.a); o.a = over(o); return; }      // (a glow's radial gradient of two stops, WebGL stage 4: vC the inner colour, vB the outer, both unpremultiplied as Canvas 2D mixes them; k the inner radius over the outer)
  if (vL < -500.0){ float c = vL < -1500.0 ? clamp((1.0 - length(vT))*vB.x + 0.5, 0.0, 1.0) : clamp(vB.x + 0.5 - abs(vT.y), 0.0, 1.0); o = vC*c; o.a = over(o); return; }      // (a shape drawn by the chip, WebGL stage 4: a line's or a ring's stroke, vT.y its distance across in pixels; or a filled ellipse, vT its place in the unit circle; the edge smoothed over a pixel as Canvas 2D does)
  highp vec2 h = 0.5/vec2(vL < 0.0 ? textureSize(uTex, 0) : textureSize(uA, 0).xy), t = max(vB.xy + h, min(vT, vB.zw - h));      // (kept inside its own picture, half a texel in: a smoothed edge takes the edge's colour, as Canvas 2D, never the gap beside it on the page)
  o = (vL < 0.0 ? texture(uTex, t) : vS > 0.5 ? texture(uB, vec3(t, vL)) : texture(uA, vec3(t, vL)))*vC; o.a = over(o); }`;      // (vK 0: a picture added, 'lighter'; vS 1: a smoothed one: Chip.use)

/* the warp's program (Chip.warp): a box drawn from its four corners, each pixel taken from the copy a little aside */
export const WARP = {max: 12, ripple: {crest: .12, width: .14}, haze: {rise: 7, sway: 5}};
const WVS = `#version 300 es
uniform vec2 uS; uniform vec4 uBox; void main(){ vec2 c = vec2((gl_VertexID & 1) == 0 ? uBox.x : uBox.z, (gl_VertexID & 2) == 0 ? uBox.y : uBox.w); gl_Position = vec4(c.x*uS.x - 1.0, 1.0 - c.y*uS.y, 0.0, 1.0); }`;
const WFS = `#version 300 es
precision highp float; uniform sampler2D uW; uniform vec2 uO, uTS, uBS, uC; uniform vec4 uK; uniform float uTm; out vec4 o;
void main(){ vec2 p = gl_FragCoord.xy, d = p - uC, s = vec2(0.0); float L = length(d), R = uK.x, lift = 0.0; vec2 dir = L > 0.001 ? d/L : vec2(0.0);
  if (uK.y < 0.5){ float rr = R*uK.w, w = max(1.5, R*${WARP.ripple.width}), e = (L - rr)/w, b = exp(-e*e), f = 1.0 - uK.w; s = -dir*sin(e*1.6)*b*uK.z*f; lift = b*f*${WARP.ripple.crest}; }
  else { float m = (1.0 - smoothstep(R*0.35, R, L))*uK.z; s = vec2(sin(p.y*0.55 - uTm*${WARP.haze.rise}.0 + p.x*0.07)*1.1, sin(p.x*0.4 + uTm*${WARP.haze.sway}.0)*0.45 + 0.35)*m; }
  vec2 q = clamp(p + s - uO, vec2(0.5), uBS - vec2(0.5)); vec4 c = texture(uW, q/uTS); o = vec4(min(c.rgb*(1.0 + lift), vec3(c.a)), c.a); }`;

/* the blends: the chip's factors for premultiplied colour, as Canvas 2D composites them */
const BLEND = {'source-over': 0, 'lighter': 1, 'multiply': 2, 'destination-over': 3, 'source-atop': 4, 'destination-out': 5, 'screen': 6, 'destination-in': 7, 'source-in': 8, 'copy': 9};      // ('copy': the box drawn replaces what was there; the light's full-size copy of its smaller buffer, which covers it all)
function setBlend(gl, b){ switch (b){
  case 1: gl.blendFunc(gl.ONE, gl.ONE); break;
  case 2: gl.blendFuncSeparate(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); break;
  case 3: gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); break;
  case 4: gl.blendFunc(gl.DST_ALPHA, gl.ONE_MINUS_SRC_ALPHA); break;
  case 5: gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); break;
  case 6: gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); break;
  case 7: gl.blendFunc(gl.ZERO, gl.SRC_ALPHA); break;
  case 8: gl.blendFunc(gl.DST_ALPHA, gl.ZERO); break;      // ('source-in' over the box drawn: a floor piece's ground laid into its stamped cells, view/world.js; the box covers the layer)      // ('destination-in' over the box drawn: a moving light's pool cut by its coverage, view/lightcast.js)
  case 9: gl.blendFunc(gl.ONE, gl.ZERO); break;      // a replace (clearRect, putImageData)
  default: gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } }

/* colours: a CSS colour to [r, g, b, a] (0-255, a 0-1), read once each (a name or hsl through the scratch context) */
const COL = new Map();
function hex2(s, i){ return parseInt(s.substr(i, 2), 16); }
function colourOf(s, ctx2){ let c = COL.get(s); if (c) return c;
  let t = s.trim().toLowerCase(); if (!/^#|^rgb/.test(t) && ctx2){ ctx2.fillStyle = '#000'; ctx2.fillStyle = t; t = String(ctx2.fillStyle).toLowerCase(); }
  if (t[0] === '#'){ if (t.length === 4 || t.length === 5) c = [parseInt(t[1] + t[1], 16), parseInt(t[2] + t[2], 16), parseInt(t[3] + t[3], 16), t.length === 5 ? parseInt(t[4] + t[4], 16)/255 : 1];
    else c = [hex2(t, 1), hex2(t, 3), hex2(t, 5), t.length >= 9 ? hex2(t, 7)/255 : 1]; }
  else { const m = t.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?/);
    c = m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : /%$/.test(m[4]) ? parseFloat(m[4])/100 : +m[4]] : [0, 0, 0, 1]; }
  for (let i = 0; i < 3; i++) c[i] = Math.max(0, Math.min(255, Math.round(c[i]))); c[3] = Math.max(0, Math.min(1, c[3]));
  if (COL.size > 4000) COL.clear(); COL.set(s, c); return c; }

/* the settings a Canvas 2D context keeps on save() */
const PROPS = {globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter',
  miterLimit: 10, lineDashOffset: 0, font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic', direction: 'inherit', imageSmoothingEnabled: true,
  imageSmoothingQuality: 'low', filter: 'none', shadowBlur: 0, shadowColor: 'rgba(0, 0, 0, 0)', shadowOffsetX: 0, shadowOffsetY: 0, letterSpacing: '0px'};
const PKEYS = Object.keys(PROPS);
/* a dashed outline as the pieces of it that are drawn, each an open line of its own (lengths by the transform's scale), so the chip
   strokes it as any other line; it went by the scratch canvas, copied to the chip each frame (24 Dec: a raid's frames) */
export function dashed(sub, dash, off, sc){ const D = (dash.length % 2 ? dash.concat(dash) : dash).map(v => v*sc), T = D.reduce((a, b) => a + b, 0), out = []; if (!(T > .01)) return sub;
  for (const S of sub){ const P = S.c ? S.p.concat(S.p[0], S.p[1]) : S.p, n = P.length >> 1; if (n < 2) continue;
    let i = 0, left = ((off*sc) % T + T) % T; while (left >= D[i]){ left -= D[i]; i = (i + 1) % D.length; } left = D[i] - left;
    let cur = i % 2 ? null : [P[0], P[1]];
    for (let k = 1; k < n; k++){ let x = P[2*k - 2], y = P[2*k - 1]; const X = P[2*k], Y = P[2*k + 1]; let l = Math.hypot(X - x, Y - y); if (!(l > 1e-6)) continue; const ux = (X - x)/l, uy = (Y - y)/l;
      while (l > left){ x += ux*left; y += uy*left; l -= left; if (cur){ cur.push(x, y); out.push({p: cur, c: false}); cur = null; } else cur = [x, y]; i = (i + 1) % D.length; left = D[i]; if (out.length > 2000) return out; }
      left -= l; if (cur) cur.push(X, Y); }
    if (cur && cur.length >= 4) out.push({p: cur, c: false}); }
  return out; }
/* a simple outline of a few corners that bends inwards (an arrowhead, a leaf, a spark) cut into triangles that never overlap;
   null for one that crosses itself, which keeps the old way */
export function earsOf(Q, n){ const cr = (a, b, c) => (Q[2*b] - Q[2*a])*(Q[2*c + 1] - Q[2*a + 1]) - (Q[2*b + 1] - Q[2*a + 1])*(Q[2*c] - Q[2*a]);
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++){ if (!i && j === n - 1) continue; const a = i, b = i + 1, c = j, d = (j + 1) % n; if (cr(a, b, c)*cr(a, b, d) <= 0 && cr(c, d, a)*cr(c, d, b) <= 0) return null; }
  let A = 0; for (let i = 0; i < n; i++){ const j = (i + 1) % n; A += Q[2*i]*Q[2*j + 1] - Q[2*j]*Q[2*i + 1]; } const sg = A > 0 ? 1 : -1, V = Array.from({length: n}, (_, i) => i), out = [];
  while (V.length > 3){ let hit = false; for (let i = 0; i < V.length; i++){ const a = V[(i + V.length - 1) % V.length], b = V[i], c = V[(i + 1) % V.length]; if (cr(a, b, c)*sg <= 0) continue;
      if (V.some(p => p !== a && p !== b && p !== c && cr(a, b, p)*sg >= 0 && cr(b, c, p)*sg >= 0 && cr(c, a, p)*sg >= 0)) continue; out.push(a, b, c); V.splice(i, 1); hit = true; break; }
    if (!hit) return null; }
  return out.concat(V); }
const freshState = () => Object.assign({m: [1, 0, 0, 1, 0, 0], sc: null, cx: false, dash: []}, PROPS);

/* the chip's side: the program, the list of corners, the texture pages */
const SCRATCH_REST = 60;      // (frames a layer's scratch canvas is kept at its size after its last use)
class Chip {
  constructor(cv, layers){
    const gl = cv.getContext('webgl2', {alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
    if (!gl) throw new Error('no WebGL 2'); this.gl = gl; this.cv = cv;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aT'); gl.bindAttribLocation(p, 2, 'aC'); gl.bindAttribLocation(p, 3, 'aL'); gl.bindAttribLocation(p, 4, 'aB');
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p); this.prog = p; this.uS = gl.getUniformLocation(p, 'uS'); gl.uniform1i(gl.getUniformLocation(p, 'uTex'), 1); gl.uniform1i(gl.getUniformLocation(p, 'uA'), 0); gl.uniform1i(gl.getUniformLocation(p, 'uB'), 3);
    this.buf = new ArrayBuffer(MAXQ*4*STRIDE); this.f32 = new Float32Array(this.buf); this.u32 = new Uint32Array(this.buf); this.n = 0;
    const vao = gl.createVertexArray(); this.vao = vao; gl.bindVertexArray(vao); this.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, STRIDE, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, STRIDE, 8);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, STRIDE, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, STRIDE, 20); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, STRIDE, 24);
    const ix = new Uint16Array(MAXQ*6); for (let q = 0, v = 0; q < MAXQ; q++, v += 4){ const i = q*6; ix[i] = v; ix[i + 1] = v + 1; ix[i + 2] = v + 2; ix[i + 3] = v + 2; ix[i + 4] = v + 1; ix[i + 5] = v + 3; }
    this.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    this.near = gl.createSampler(); this.lin = gl.createSampler();
    for (const [s, f] of [[this.near, gl.NEAREST], [this.lin, gl.LINEAR]]){ gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, f); gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, f); gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    gl.bindSampler(0, this.near); gl.bindSampler(3, this.lin);      // (425: the one set of shared pages read two ways, as they are (unit 0) and smoothed (unit 3): a smoothed glow among plain pictures breaks no list, vS)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    this.slots = new WeakMap(); this.regs = new WeakMap(); this.pages = []; this.bigs = new WeakMap(); this.bigT = new Set(); this.bigGone = new FinalizationRegistry(b => { if (this.bigT.delete(b) && !this.lost){ this.gl.deleteTexture(b.t); GPU_MEM.collected++; } GL.big = this.bigT.size; if (!this.lost) GL.texMB = this.memMB(); });      /* (412: the count kept true when it goes, not only at the next frame's end) */      // (a big picture's texture goes when the picture itself does: held here it kept every canvas it had ever drawn alive)
    this.white = null; this.tex = null; this.blend = -1; this.smooth = -1; this.sc = null; this.W = 0; this.H = 0; this.curP = null; this.lost = false;      // (412: these were inside the comment above, so never set; nothing read them before they were set again)
    this.scratchTex = null; this.sW = 0; this.sH = 0; this.L = -1; this.K = 0; this.side = 0; this.an = 0; this.sideL = null; this.sideF = -1; this.sx = this.sy = this.sh = 0; this.B = new Float32Array([-2, -2, 3, 3]); this.fb = null; this.cvW = 0; this.cvH = 0;      // (fb: the layer drawn into now, null the screen)
    /* the layers on the chip, each by a record of its textures (412): the record, not the layer, is held here, so a layer its view
       dropped is collected and its textures given back (layerGone); held here it stayed on the chip for the session */
    this.awake = new Set(); this.recs = new Set(); this.layerGone = new FinalizationRegistry(r => this.freeRec(r));
    this.LAYERS = layers || LAYERS; this.lastReset = -1e9; if (!this.makePages(this.LAYERS)) throw new Error('the pages could not be made');      // (unit 0 the pages for good, unit 1 whatever single texture is drawn from)
    this.newPage(); if (!layers) MAIN.chip = this; }      // (the screen's chip, the one the ceiling keeps: the self-test's own are made with a depth and lost at once)
  newPage(){ const P = {t: this.arr, layer: this.pages.length, x: 0, y: 0, h: 0, gen: 0, f: FR.n}; this.pages.push(P); this.curP = P; GL.pages = this.pages.length;
    if (!this.white) this.putWhite(P); GL.texMB = this.memMB(); return P; }
  putWhite(P){ const gl = this.gl, w = new Uint8Array(4*4*4).fill(255); this.flush(); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, P.layer, 4, 4, 1, gl.RGBA, gl.UNSIGNED_BYTE, w); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.white = {p: P, u: 2/PAGE, v: 2/PAGE}; P.x = 4 + PAD; P.h = 4; }      // (WebGL refuses premultiplying a list of numbers into a layered texture: the white texel never arrived and every filled shape drew nothing)
  /* what the chip holds (MB): the pages, the big pictures, the layers (each its texture, which its framebuffer draws into), the
     scratch textures (the screen's and each layer's) and the screen's own drawing buffer (412, the outside audit's item 3: it
     is on the chip as much as any picture, and nothing can let it go, so the ceiling counts it) */
  memMB(){ let px = this.LAYERS*PAGE*PAGE + (this.scratchTex ? this.sW*this.sH : 0) + this.cvW*this.cvH; for (const b of this.bigT) px += b.w*b.h; for (const r of this.recs) px += r.px + r.spx; return Math.round(px*4/MB); }
  /* a layer's record (412): its textures, to be given back when the layer is let go or collected */
  recOf(T){ let r = T.rec; if (!r){ r = T.rec = {ref: new WeakRef(T), tex: null, fbo: null, stex: null, px: 0, spx: 0}; this.layerGone.register(T, r); } this.recs.add(r); return r; }
  freeRec(r){ if (!this.recs.delete(r)) return; if (!this.lost){ const gl = this.gl; this.flush(); if (r.tex){ if (this.tex === r.tex) this.tex = null; gl.deleteTexture(r.tex); } if (r.stex){ if (this.tex === r.stex) this.tex = null; gl.deleteTexture(r.stex); } if (r.fbo) gl.deleteFramebuffer(r.fbo); }
    r.tex = r.stex = r.fbo = null; r.px = r.spx = 0; GPU_MEM.freed++; GL.texMB = this.memMB(); }
  /* the layers' scratch canvases put back to a pixel, and their textures given back (419): one drawn on in a single frame (a
     piece of floor painted once) the frame after next, one in steady use SCRATCH_REST frames after its last; all: every one */
  scratchRest(all){ for (const C of this.awake) if ((all || C.at < FR.n - (C.at === C.wokeAt ? 1 : SCRATCH_REST)) && C.scratchDown() && C.T.rec) this.dropScratch(C.T.rec); }
  dropScratch(r){ if (!r.stex) return; this.flush(); const T = r.ref.deref(); if (this.tex === r.stex) this.tex = null; if (!this.lost) this.gl.deleteTexture(r.stex); r.stex = null; r.spx = 0; if (T){ T.scratchTex = null; T.sW = T.sH = 0; } }
  size(W, H){ this.cvW = W; this.cvH = H; if (!this.fb) this.dims(W, H); }
  dims(W, H){ if (W === this.W && H === this.H) return; this.flush(); this.W = W; this.H = H; const gl = this.gl; gl.viewport(0, 0, W, H); gl.uniform2f(this.uS, 2/Math.max(1, W), 2/Math.max(1, H)); this.sc = -1; }
  /* drawing moved to a layer kept on the chip (T, a GLCanvas) or back to the screen (null) */
  target(T){ const gl = this.gl; this.flush(); if (T && (!T.fbo || T.tw !== T.width || T.th !== T.height)) this.alloc(T);
    if (T){ gl.bindTexture(gl.TEXTURE_2D, null); this.tex = null; }      // (nothing bound to sample from may be the layer being drawn into: WebGL refuses every draw while its own texture is bound, a feedback loop. Always, not only when tex says something is bound: another layer let go sets tex null with this one still bound, 419, and two such errors sent the game to Classic)
    gl.bindFramebuffer(gl.FRAMEBUFFER, T ? T.fbo : null); this.fb = T; this.dims(T ? T.tw : this.cvW, T ? T.th : this.cvH); }
  /* a layer's texture, made or made again at its size (at least a pixel: a layer let go is kept a pixel across) */
  alloc(T){ const gl = this.gl; this.flush(); if (T.tex) gl.deleteTexture(T.tex); if (!T.fbo) T.fbo = gl.createFramebuffer();
    const w = Math.max(1, T.width), h = Math.max(1, T.height); this.room(w*h*4/MB - (T.rec && T.rec.tex ? T.rec.px*4/MB : 0)); T.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T.tex); this.tex = null; gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.tex, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb ? this.fb.fbo : null); T.tw = w; T.th = h; T.slot = {t: T.tex, layer: -1, x: 0, y: 0, w, h, iw: 1/w, ih: 1/h, flip: true};
    const r = this.recOf(T); r.tex = T.tex; r.fbo = T.fbo; r.px = w*h; GL.texMB = this.memMB(); }
  /* a layer let go (its width or height set to 0): its texture given back to the chip at once, not kept till it is drawn again */
  drop(T){ const r = T.rec; if (!r || !this.recs.delete(r)) return; r.tex = r.stex = r.fbo = null; r.px = r.spx = 0; if (!this.lost){ const gl = this.gl; this.flush(); if (this.fb === T){ gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.fb = null; this.dims(this.cvW, this.cvH); }
      if (T.tex) gl.deleteTexture(T.tex); if (T.scratchTex) gl.deleteTexture(T.scratchTex); if (T.fbo) gl.deleteFramebuffer(T.fbo); }
    if (this.tex === T.tex || this.tex === T.scratchTex) this.tex = null; T.fbo = T.tex = T.scratchTex = null; T.tw = T.th = -1; T.slot = null; GL.texMB = this.memMB(); }
  /* where a picture lies on the chip, copied there if it is new or was painted again since */
  slotOf(img){ if (img.__glLayer){ if (img.chip !== this) return null; if (!img.fbo || img.tw !== img.width || img.th !== img.height) this.alloc(img); return img.slot; }      // (a layer kept on the chip: drawn straight from its texture, never copied)
    const w = img.width | 0, h = img.height | 0; if (!(w > 0 && h > 0) || img.complete === false) return null; const v = img.__v || 0; let s = this.slots.get(img);
    if (s && s.w === w && s.h === h && (s.P ? s.gen === s.P.gen : !s.b.gone)){ if (s.v !== v){ this.put(s, img, true); s.v = v; } (s.P || s.b).f = FR.n; return s; }      // (412: still where it was: its page not filled again since, its own texture not given back; stamped as drawn this frame)
    if (w > SMALL || h > SMALL){ const gl = this.gl; let b = this.bigs.get(img); if (b && b.gone) b = null;
      if (!b){ this.room(w*h*4/MB); b = {t: gl.createTexture(), w: 0, h: 0, f: FR.n, gone: false}; this.bigs.set(img, b); this.bigT.add(b); this.bigGone.register(img, b); }
      if (b.w !== w || b.h !== h){ b.f = FR.n; if (b.w) this.room((w*h - b.w*b.h)*4/MB);      /* (412: room made for the growth, itself kept) */ this.flush(); gl.bindTexture(gl.TEXTURE_2D, b.t); this.tex = null; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); b.w = w; b.h = h; GL.big = this.bigT.size; GL.texMB = this.memMB(); }
      b.f = FR.n; s = {t: b.t, layer: -1, big: true, b, x: 0, y: 0, w, h, iw: 1/w, ih: 1/h, v}; this.put(s, img); this.slots.set(img, s); return s; }
    const P = this.place(w, h);
    s = {t: P.t, layer: P.layer, P, gen: P.gen, x: P.x, y: P.y, w, h, iw: 1/PAGE, ih: 1/PAGE, v}; P.x += w + PAD; if (h > P.h) P.h = h; P.f = FR.n; this.put(s, img); this.slots.set(img, s); return s; }
  /* a sprite cut from one of the source sheets (419, the memory build; a sheet is some 1024 x 7800 pixels, 30 MB): only the box
     drawn copied to the shared pages, not the sheet whole on the chip, where the two held 62 MB for the few hundred sprites a
     scene shows. Its box in whole pixels, so what is drawn from it is the same texels; x0, y0 its corner on the sheet */
  regionOf(img, sx, sy, sw, sh){ const x0 = Math.floor(sx + 1e-6), y0 = Math.floor(sy + 1e-6), w = Math.ceil(sx + sw - 1e-6) - x0, h = Math.ceil(sy + sh - 1e-6) - y0; if (w > SMALL || h > SMALL || w < 1 || h < 1 || img.complete === false) return null;
    const own = img.__cols || img;      // (423: a figure's sheet is painted a column at a time, each once, so a frame on the chip stays good while its sheet gains others, or is grown)
    let R = this.regs.get(own); if (!R) this.regs.set(own, R = new Map()); const k = (y0*8192 + x0)*262144 + w*512 + h, v = own === img ? img.__v || 0 : 0; let s = R.get(k); if (s && s.gen === s.P.gen && s.v === v){ s.P.f = FR.n; return s; }
    const c = this.cut(img, x0, y0, w, h);
    if (!s || s.gen !== s.P.gen){ const P = this.place(w, h); s = {t: P.t, layer: P.layer, P, gen: P.gen, x: P.x, y: P.y, w, h, iw: 1/PAGE, ih: 1/PAGE, v, x0, y0}; P.x += w + PAD; if (h > P.h) P.h = h;
      if (R.size > 3000) for (const [k2, o] of R) if (o.gen !== o.P.gen) R.delete(k2); R.set(k, s); GL.cuts = (GL.cuts || 0) + 1; }
    if (s.v !== v) this.flush(); s.v = v; s.P.f = FR.n; this.T = null; const gl = this.gl; gl.pixelStorei(gl.UNPACK_ROW_LENGTH, c.width); this.up(s, s.x, s.y, w, h, c); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); GL.f.uploads++; GL.f.upPx += w*h; return s; }
  /* a box of a canvas laid at the corner of a small one, to be copied up from there (422, his iPhone on 421: 48 copies a frame in a
     dungeon at some 3 ms each). WebKit reads the whole of a canvas back for every copy, whatever box of it is asked for
     (HTMLCanvasElement's copyNativeImage, then the picture's every byte): a wall's few pixels cost the whole screen's. Kept by size,
     in the processor's memory, so the copy waits on nothing and reads no more than it needs. The same pixels */
  cut(img, x0, y0, w, h){ const n = w <= 64 && h <= 64 ? 64 : w <= 256 && h <= 256 ? 256 : 1024, K = this.cuts || (this.cuts = {}), W = Math.max(n, w), H = n === 1024 ? Math.min(n, Math.max(256, h)) : n; let k = n === 1024 ? 'big' : n, C = K[k];
    if (!C){ const c = document.createElement('canvas'); c.width = W; c.height = H; C = K[k] = {c, q: c.getContext('2d', {willReadFrequently: true})}; }      // (drawlint: three small canvases, made once and kept)
    if (C.c.width < W || C.c.height < h){ C.c.width = Math.max(C.c.width, W); C.c.height = Math.max(C.c.height, h); }
    C.q.globalCompositeOperation = 'copy'; C.q.drawImage(img, x0, y0, w, h, 0, 0, w, h); return C.c; }
  /* is a box of a canvas so much smaller than the canvas that it is worth cutting out first */
  cuttable(img, w, h){ return w <= 1024 && h <= 1024 && w*h*4 <= img.width*img.height && img.width*img.height > 8192; }
  /* room on the shared pages for a picture w x h */
  place(w, h){ let P = this.curP; if (P.x + w + PAD > PAGE){ P.y += P.h + PAD; P.x = 0; P.h = 0; } if (P.y + h + PAD > PAGE) P = this.nextPage(); return P; }
  put(s, img, again){ const gl = this.gl; if (again || s.layer < 0) this.flush();      /* (425: a new picture goes to a place on the shared pages nothing waiting draws from, a page filled again being laid first (nextPage), so the list goes on; a walker's new leg broke it some 30 times a frame) */ if (GL.trace){ const st = (new Error().stack || '').split('\n').slice(3).find(l => /\/src\/(?!gfx\/glbatch|view\/stillframe)/.test(l)) || '?', m = st.match(/src\/([^?:)]+)[^:]*:(\d+)/), k = (m ? m[1] + ':' + m[2] : '?') + (s.big ? ' big' : ''); const T = GL.trace[k] || (GL.trace[k] = [0, 0, 0]); T[0]++; this.T = T; } else this.T = null; 
    /* only the part painted since it was last sent, where its painter says which (markPainted) and nothing else has painted it
       since: a page of legs gains a leg of some 12 x 40 pixels, not a page of 512 sent again */
    const D = img.__dr; img.__dr = null; img.__upV = img.__v;
    if (again && D && img.__drV === img.__v){ const x0 = Math.max(0, D[0]), y0 = Math.max(0, D[1]), x1 = Math.min(s.w, D[2]), y1 = Math.min(s.h, D[3]), w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
      if (this.cuttable(img, w, h)){ const c = this.cut(img, x0, y0, w, h); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, c.width); this.up(s, s.x + x0, s.y + y0, w, h, c); }
      else { gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, x0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y0); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, s.w); this.up(s, s.x + x0, s.y + y0, w, h, img); }
      gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); GL.f.uploads++; GL.f.upPx += w*h; GL.f.part = (GL.f.part || 0) + 1; if (this.T){ this.T[1] += w*h; this.T[3] = (this.T[3] || 0) + 1; } return; }
    this.up(s, s.x, s.y, s.w, s.h, img); GL.f.uploads++; GL.f.upPx += s.w*s.h; if (this.T){ this.T[1] += s.w*s.h; this.T[2] = Math.max(this.T[2], s.w*s.h); } }
  up(s, x, y, w, h, img){ const gl = this.gl, t0 = performance.now(); if (s.layer >= 0) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, x, y, s.layer, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, img);
    else { gl.bindTexture(gl.TEXTURE_2D, s.t); this.tex = null; gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, img); } this.noteUp(img, performance.now() - t0); }      // (412: the frame's copies up timed, view/framemeter.js TIMES)
  /* a copy up counted (422): its time, the size of the canvas read for it, and the frame's dearest (view/framemeter.js) */
  noteUp(src, ms, what){ const F = GL.f, px = src.width*src.height; F.upMs += ms; F.upSrc = (F.upSrc || 0) + px; if (ms > (F.upTop || 0)){ F.upTop = ms; F.upWhat = (what ? what + ' ' : '') + src.width + 'X' + src.height; } }
  /* the layered texture of the shared pages, n deep (unit 0 for good; unit 1 for whatever single texture is drawn from) */
  /* (412: the old pages given back before the new are made, so the two are never held at once: at 12 deep and growing to 16 that
     was 448 MB for a moment. If the new cannot be made, pages of the old depth are made again) */
  makePages(n){ const gl = this.gl, old = this.arr, was = this.LAYERS; while (gl.getError());
    if (old){ if (this.n) this.flush(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null); gl.deleteTexture(old); this.arr = null; }
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, PAGE, PAGE, n);
    if (gl.getError()){ gl.deleteTexture(t); gl.activeTexture(gl.TEXTURE1); return old && n !== was ? this.makePages(was) && false : false; }
    this.arr = t; this.LAYERS = n; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); GL.layers = n; return true; }
  /* the page filled: the next one while the depth has room; then the page drawn from least lately is filled again (412), its
     pictures copied up again only if they are drawn again. If even that one was drawn from in the last frames the view needs
     more than the pages hold (a great city, a crowded hall): they are made deeper (WebGL stage 3), but only while the ceiling
     has room (GPU_MEM.soft); else the least lately drawn page is filled again all the same */
  nextPage(){ if (this.pages.length < this.LAYERS) return this.newPage();
    let L = null; for (const P of this.pages) if (P !== this.curP && (!L || P.f < L.f)) L = P;
    if ((!L || L.f >= FR.n - 2) && this.grow()) return this.curP;
    return this.recycle(L || this.curP); }
  recycle(P){ this.flush(); P.gen++; P.x = P.y = P.h = 0; P.f = FR.n; this.curP = P; if (this.white && this.white.p === P) this.putWhite(P); GPU_MEM.recycled++; GL.resets = (GL.resets || 0) + 1; return P; }
  grow(){ const M = GPU_MEM, cap = Math.min(16, this.gl.getParameter(this.gl.MAX_ARRAY_TEXTURE_LAYERS) || 6), n = Math.min(cap, this.LAYERS + M.grow);
    if (n <= this.LAYERS) return false; if (this.memMB() + (n - this.LAYERS)*PAGE_MB > M.soft){ M.growNo++; return false; }      // (412: the old pages are given back before the new are made (makePages), so growing holds no two at once: the new depth alone is counted)
    M.grown++; return this.repage(n); }
  /* the pages made again n deep, empty (deeper or shallower): every picture on them copied up again as it is next drawn. True
     when the pages stand new (at n, or at their old depth if n could not be made) */
  repage(n){ this.flush(); this.makePages(n); if (!this.arr) throw new Error('the pages could not be made again');
    this.pages = []; this.white = null; this.curP = null; this.slots = new WeakMap(); this.regs = new WeakMap(); this.tex = null; this.newPage(); GL.texMB = this.memMB(); return true; }
  /* the big pictures drawn from before frame `before` given back, least lately drawn first, until need MB are freed */
  evictBigs(need, before){ if (!(need > 0)) return 0; const L = []; for (const b of this.bigT) if (b.f < before) L.push(b); if (!L.length) return 0; L.sort((a, c) => a.f - c.f); let freed = 0; this.flush();
    for (const b of L){ if (freed >= need) break; if (this.tex === b.t) this.tex = null; if (!this.lost) this.gl.deleteTexture(b.t); this.bigT.delete(b); b.gone = true; freed += b.w*b.h*4/MB; GPU_MEM.evicted++; }
    GL.big = this.bigT.size; GL.texMB = this.memMB(); return freed; }
  /* room made before a new texture of need MB: past hard, the big pictures not drawn this frame given back first, then (once a
     frame) the views asked to let go what they are not showing ('room': the realm map's chunks while a great city opens) */
  room(need){ const M = GPU_MEM; let mb = this.memMB(); if (mb + need <= M.hard) return; this.evictBigs(mb + need - M.soft, FR.n); mb = this.memMB();
    if (mb + need > M.hard && PRESSURE.length && this.roomAt !== FR.n){ this.roomAt = FR.n; M.pressed++;
      for (const fn of PRESSURE){ try { fn(mb + need - M.soft, 'room'); } catch (e){} if ((mb = this.memMB()) + need <= M.hard) break; } } }
  /* at each frame's end: what the chip holds kept under the ceiling (GPU_MEM) */
  govern(){ const M = GPU_MEM; if (this.awake.size) this.scratchRest(); let mb = this.memMB();
    if (mb > M.soft){ this.evictBigs(mb - M.soft, FR.n - 3); mb = this.memMB(); }
    if (mb > M.soft && PRESSURE.length && FR.n - (this.pressAt ?? -1e9) >= 30){ this.pressAt = FR.n; M.pressed++;
      for (const fn of PRESSURE){ try { fn(mb - M.soft, 'ceiling'); } catch (e){} if ((mb = this.memMB()) <= M.soft) break; } }
    if (mb > M.hard && this.LAYERS > M.min){ const n = Math.max(M.min, this.LAYERS - Math.ceil((mb - M.soft)/PAGE_MB)); if (n < this.LAYERS){ this.repage(n); M.shrunk++; mb = this.memMB(); } }
    GL.texMB = mb; if (mb > M.peak) M.peak = mb; }
  /* put away (the app switched): what is not on the last frame given back, and what the views keep and can make again; the pages
     back to their first depth if they had grown. What the last frame drew stays, so coming back copies nothing up at once */
  sleep(){ if (this.lost) return; const M = GPU_MEM; M.slept++; this.flush();
    this.evictBigs(Infinity, FR.n - 1);
    for (const fn of PRESSURE){ try { fn(Infinity, 'hidden'); } catch (e){} }
    if (this.LAYERS > M.base) this.repage(M.base);
    const gl = this.gl; if (this.scratchTex){ if (this.tex === this.scratchTex) this.tex = null; gl.deleteTexture(this.scratchTex); this.scratchTex = null; this.sW = this.sH = 0; }      // (the scratch textures made again at their size when next drawn through)
    this.scratchRest(true); for (const r of this.recs) this.dropScratch(r);
    GL.texMB = this.memMB(); }
  /* added pictures ('lighter') share the list with those laid over ('source-over'), on the screen (425): premultiplied, 'over' is
     what is there times one less the picture's alpha, plus the picture, so a picture sent with its alpha as nothing is simply
     added, the very sum 'lighter' makes. Each corner says which it is (K, in its layer number: vK in the shader). The Guild
     Quarter at night changed between the two some 370 times a frame, for the glows of the heroes' gear, each change a list of its
     own to the chip. In a layer (its alpha is read later) 'lighter' stays a blend of its own, but for one its painter says is covered
     whole (BatchContext.covered: nothing added changes its alpha). A smoothed picture from the shared pages
     is told in the same number (vS), so only a picture with a texture of its own changes how it is read. 'screen' on the screen the
     same way (434, the many effects of a crowded fight, view/fxbudget.js CROWD): sent with its brightest colour for its alpha, so it
     lightens what is there and never past white, one list with the rest */
  use(t, blend, smooth, sc, layer, S){ const gl = this.gl; this.K = 0; if (blend === 1 && (this.side || !this.fb || this.fb.solid) && GL.mix !== false){ blend = 0; this.K = 8192; } else if (blend === 6 && !this.side && !this.fb && GL.mix !== false){ blend = 0; this.K = 32768; } if (layer != null && layer !== -1){ if (smooth) this.K += 16384; smooth = Math.max(0, this.smooth); } this.L = layer == null ? -1 : layer; const B = this.B; if (S){ B[0] = S.x*S.iw; B[2] = (S.x + S.w)*S.iw; if (S.flip){ B[1] = 1 - (S.y + S.h)*S.ih; B[3] = 1 - S.y*S.ih; } else { B[1] = S.y*S.ih; B[3] = (S.y + S.h)*S.ih; } } else { B[0] = B[1] = -2; B[2] = B[3] = 3; } if (t === this.arr) t = this.tex;      // (the pages are always there, on their own unit: drawing from one never changes what else is bound)
    if (this.side){ if (t !== this.tex || layer === -1 || blend && blend !== 5) this.side = 2; return; }      // (drawn aside: from the shared pages only, added or cut out, or the old way, BatchContext.aside)
    if (t !== this.tex || blend !== this.blend || smooth !== this.smooth || sc !== this.sc){ if (this.n){ const W = GL.brk; W[t !== this.tex ? 'tex' : blend !== this.blend ? 'blend' : smooth !== this.smooth ? 'smooth' : 'clip']++;
        if (GL.trace && t !== this.tex){ const st = (new Error().stack || '').split('\n').slice(2).find(l => /\/src\/(?!gfx\/glbatch|view\/stillframe)/.test(l)) || '?', m = st.match(/src\/([^?:)]+)[^:]*:(\d+)/), k = (m ? m[1] + ':' + m[2] : '?') + (S ? ` ${S.w}x${S.h}${S.layer < 0 ? (S.flip ? ' kept' : ' own') : ''}` : ' fill'); const A = GL.texAt || (GL.texAt = {}); A[k] = (A[k] || 0) + 1; } } this.flush();
      if (t !== this.tex){ gl.bindTexture(gl.TEXTURE_2D, t); this.tex = t; }
      if (blend !== this.blend){ setBlend(gl, blend); this.blend = blend; }
      if (smooth !== this.smooth){ gl.bindSampler(1, smooth ? this.lin : this.near); this.smooth = smooth; }
      if (sc !== this.sc){ if (sc){ gl.enable(gl.SCISSOR_TEST); gl.scissor(sc[0], this.H - sc[3], Math.max(0, sc[2] - sc[0]), Math.max(0, sc[3] - sc[1])); } else gl.disable(gl.SCISSOR_TEST); this.sc = sc; } }
    if (this.n >= MAXQ) this.flush(); }
  /* one quad: corners from the box (x0, y0)-(x1, y1) through m, the texture box (u0, v0)-(u1, v1), colour packed */
  quad(m, x0, y0, x1, y1, u0, v0, u1, v1, col){ const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], ff = m[5]; let o = this.n*4*FL;
    this.vtx(o, a*x0 + c*y0 + e, b*x0 + d*y0 + ff, u0, v0, col); o += FL; this.vtx(o, a*x1 + c*y0 + e, b*x1 + d*y0 + ff, u1, v0, col); o += FL;
    this.vtx(o, a*x0 + c*y1 + e, b*x0 + d*y1 + ff, u0, v1, col); o += FL; this.vtx(o, a*x1 + c*y1 + e, b*x1 + d*y1 + ff, u1, v1, col); this.n++; GL.f.quads++; }
  /* one quad from four corners as given (v0 v1 v2 v3: triangles v0 v1 v2 and v2 v1 v3), one texel of colour */
  quad4(x0, y0, x1, y1, x2, y2, x3, y3, u, v, col){ let o = this.n*4*FL; this.vtx(o, x0, y0, u, v, col); o += FL; this.vtx(o, x1, y1, u, v, col); o += FL; this.vtx(o, x2, y2, u, v, col); o += FL; this.vtx(o, x3, y3, u, v, col); this.n++; GL.f.quads++; if (this.n >= MAXQ) this.flush(); }
  vtx(o, x, y, u, v, col){ const f = this.f32, B = this.B; f[o] = x; f[o + 1] = y; f[o + 2] = u; f[o + 3] = v; this.u32[o + 4] = col; f[o + 5] = this.L + this.K; f[o + 6] = B[0]; f[o + 7] = B[1]; f[o + 8] = B[2]; f[o + 9] = B[3]; }
  /* what waits laid on the chip. Its corners are given a small store of their own each time (a power of two, so the engine finds one
     it had before), never written over the last draw's (after 423, the user's iPhone: WAIT the largest part of a frame in the hall
     and on the map): Apple's engine still has that draw to do, so it kept the old store whole, made another of the same size and
     copied the rest across, 2.5 MB a draw, some 400 draws a frame (WebKit's ANGLE, BufferMtl::putDataInNewBufferAndStartUsingNewBuffer) */
  flush(){ if (this.side) return this.sideOff(); if (this.an) this.sideOut(); if (!this.n) return; const gl = this.gl, t = COUNT.tm ? performance.now() : 0; let z = 1024; while (z < this.n*4*FL) z *= 2; gl.bufferData(gl.ARRAY_BUFFER, this.f32, gl.STREAM_DRAW, 0, Math.min(z, this.f32.length)); gl.drawElements(gl.TRIANGLES, this.n*6, gl.UNSIGNED_SHORT, 0); this.n = 0; GL.f.batches++; if (t) GL.f.chMs += performance.now() - t; }      /* (chMs: timed only while the frame meter is on) */
  /* THE PICTURES MADE ASIDE (425): what glows off a weapon slung behind the body is hidden where the body covers it, so it is made on
     a small picture of its own, the body cut out of it, then added to the screen (view/gearart.js behind). Each had the chip turn
     from the screen to that picture and back, some 27 times a frame in the Guild Quarter at night, and a phone's chip puts the whole
     screen away and fetches it again at each turn. Now they stand side by side on one small layer, their corners kept in a list of
     their own (sideB, an quads) and drawn there together just before the screen's list that adds them. One list serves: a picture is
     cleared by a box of nothing laid over it, a glow added (vK), the body cut out as its shape in black laid over (black premultiplied:
     what is there times one less its alpha), and only the colour is read after */
  sideOn(){ if (!this.sideB){ const b = new ArrayBuffer(SIDEQ*4*STRIDE); this.sideB = {f: new Float32Array(b), u: new Uint32Array(b)}; }
    let A = this.sideL; if (!A){ A = this.sideL = new GLCanvas(this); A.width = 512; A.height = 256; } if (!A.fbo) this.alloc(A);
    if (this.sideF !== FR.n || this.an > SIDEQ - 200){ this.flush(); this.sideF = FR.n; this.sx = this.sy = this.sh = 0; }
    this.keep = [this.f32, this.u32, this.n]; this.f32 = this.sideB.f; this.u32 = this.sideB.u; this.n = this.an; this.side = 1; return this.n++; }      // (the first quad: the box cleared, set once its size is known)
  sideDone(){ [this.f32, this.u32, this.n] = this.keep; this.keep = null; this.side = 0; }
  /* the one being made (quads i on, those from cut on its cover) given its place on the layer, moved there by whole pixels, its box cleared
     first; null where it is given up */
  sideEnd(i, cut){ const F = this.f32, U = this.u32, n = this.n, ok = this.side === 1 && n <= SIDEQ, at = (i + 1)*4*FL, A = this.sideL; let R = null, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    if (ok && cut === i + 1) R = {w: 0};
    else if (ok){ for (let o = at; o < n*4*FL; o += FL){ const x = F[o], y = F[o + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (o >= cut*4*FL) U[o + 4] &= 0xff000000; }
      x0 = Math.floor(x0); y0 = Math.floor(y0); const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1; if (this.sx + w > A.tw){ this.sx = 0; this.sy += this.sh; this.sh = 0; }
      if (w > A.tw || this.sy + h > A.th) this.sideF = -1;      // (no room left: this one the old way, the next begins the layer again)
      else { const sx = this.sx, sy = this.sy, W = this.white, B = this.B; this.L = W.p.layer; this.K = 0; B[0] = B[1] = -2; B[2] = B[3] = 3; this.n = i; this.quad4(sx, sy, sx + w, sy, sx, sy + h, sx + w, sy + h, W.u, W.v, 0xff000000);
        for (let o = at; o < n*4*FL; o += FL){ F[o] += sx - x0; F[o + 1] += sy - y0; }
        this.an = n; this.sx += w; if (h > this.sh) this.sh = h; R = {sx, sy, w, h, x: x0, y: y0}; } }
    this.sideDone(); return R; }
  /* something is to be laid now (a page filled again, a picture painted again) while one is being made aside: what waited is laid, and
     the one being made given up, to be made the old way */
  sideOff(){ const f = this.f32, u = this.u32, n = this.n; this.sideDone(); this.flush(); this.keep = [this.f32, this.u32, 0]; this.f32 = f; this.u32 = u; this.n = n; this.side = 2; }
  sideOut(){ const gl = this.gl, A = this.sideL, n = this.an, cut = this.sc && this.sc !== -1; this.an = 0;
    gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, A.fbo); gl.viewport(0, 0, A.tw, A.th); gl.uniform2f(this.uS, 2/A.tw, 2/A.th); gl.disable(gl.SCISSOR_TEST); setBlend(gl, 0);
    let z = 1024; while (z < n*4*FL) z *= 2; gl.bufferData(gl.ARRAY_BUFFER, this.sideB.f, gl.STREAM_DRAW, 0, Math.min(z, this.sideB.f.length)); gl.drawElements(gl.TRIANGLES, n*6, gl.UNSIGNED_SHORT, 0); GL.f.batches++; GL.f.sides = (GL.f.sides || 0) + 1;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb ? this.fb.fbo : null); gl.viewport(0, 0, this.W, this.H); gl.uniform2f(this.uS, 2/Math.max(1, this.W), 2/Math.max(1, this.H)); if (cut) gl.enable(gl.SCISSOR_TEST);
    if (this.blend > 0) setBlend(gl, this.blend); if (this.tex) gl.bindTexture(gl.TEXTURE_2D, this.tex); }
  /* the scratch canvas's box laid as one quad (its texture the frame's size) */
  scratch(src, x0, y0, x1, y1, blend){ const gl = this.gl, w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return; const Z = this.fb || this;      // (a scratch texture for each place drawn into: the screen's and each layer's, each its own size)
    if (!Z.scratchTex || Z.sW !== this.W || Z.sH !== this.H){ this.flush(); if (Z.scratchTex){ if (this.tex === Z.scratchTex) this.tex = null; gl.deleteTexture(Z.scratchTex); Z.scratchTex = null; Z.sW = Z.sH = 0; if (Z !== this && Z.rec){ Z.rec.stex = null; Z.rec.spx = 0; } }
      { const need = Math.max(1, this.W)*Math.max(1, this.H)*4/MB, mb = this.memMB(); if (mb + need > GPU_MEM.hard) this.evictBigs(mb + need - GPU_MEM.soft, FR.n); }      /* (412: the old given back and counted out first; past the hard ceiling the big pictures not drawn this frame given back before it is made) */
      Z.scratchTex = gl.createTexture(); Z.sW = this.W; Z.sH = this.H;
      gl.bindTexture(gl.TEXTURE_2D, Z.scratchTex); this.tex = null; gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, Math.max(1, this.W), Math.max(1, this.H));
      if (Z !== this && Z.rec){ Z.rec.stex = Z.scratchTex; Z.rec.spx = Math.max(1, this.W)*Math.max(1, this.H); } GL.texMB = this.memMB(); }      // (412: counted, and given back with its layer)
    this.flush(); gl.bindTexture(gl.TEXTURE_2D, Z.scratchTex); this.tex = Z.scratchTex;
    const t0 = performance.now(); if (this.cuttable(src, w, h)) src = this.cut(src, x0, y0, w, h); else { gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, x0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y0); }
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, src.width); gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, src); this.noteUp(src, performance.now() - t0, 'scratch');
    gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); GL.f.uploads++; GL.f.upPx += w*h; GL.f.layers++;
    this.use(Z.scratchTex, blend, 0, null, -1); const iw = 1/this.W, ih = 1/this.H; this.quad(ID, x0, y0, x1, y1, x0*iw, y0*ih, x1*iw, y1*ih, 0xffffffff); }
  /* a painted canvas copied once into a layer of its own on the chip, its rows bottom up as a layer's are (412, the user 19 Dec:
     the realm map "draw[s] quite slow" and the game "occasionally crashes and reloads"): the painter may then let the canvas go,
     so a chunk of the map is held once, on the chip, not twice. Lost with the chip's context, as every layer is (Classic then
     paints it again) */
  upload(T, src){ const gl = this.gl; this.flush(); if (!T.fbo || T.tw !== T.width || T.th !== T.height) this.alloc(T); if (T.tw < 1 || T.th < 1) return T;
    gl.bindTexture(gl.TEXTURE_2D, T.tex); this.tex = null; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    { const t0 = performance.now(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, Math.min(T.tw, src.width), Math.min(T.th, src.height), gl.RGBA, gl.UNSIGNED_BYTE, src); this.noteUp(src, performance.now() - t0); }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, null); GL.f.uploads++; GL.f.upPx += T.tw*T.th; return T; }
  /* a picture the chip need not keep (412): its own texture (a big picture's) given back now, not when the picture is collected,
     which on a phone may be long after; what was drawn from it is laid first */
  forget(img){ if (!img || img.__glLayer) return; this.slots.delete(img); const b = this.bigs.get(img); if (!b) return; this.flush(); this.bigs.delete(img);
    if (this.bigT.delete(b) && !this.lost){ if (this.tex === b.t) this.tex = null; this.gl.deleteTexture(b.t); } GL.big = this.bigT.size; GL.texMB = this.memMB(); }
  /* a painting a cache let go (412): its own texture, if it has one and it was not drawn in the last few frames, given back now; a picture on the shared pages stays where it is
     until its page is filled again (it costs nothing more there, and is not copied up again if it is still drawn) */
  release(img){ const b = this.bigs.get(img); if (!b || b.gone || b.f >= FR.n - 3) return;      // (drawn in the last few frames: kept, as the frame's end keeps it)
    this.flush(); this.bigs.delete(img); this.slots.delete(img);
    if (this.bigT.delete(b) && !this.lost){ if (this.tex === b.t) this.tex = null; this.gl.deleteTexture(b.t); } b.gone = true; GPU_MEM.released++; GL.big = this.bigT.size; GL.texMB = this.memMB(); }
  /* a warp of what is drawn so far (wishlist 1, the fancy skills; plan.md Stage 6 "ripples and heat haze for big casts"): the box
     round (cx, cy) copied from the place drawn into and laid again bent, kind 0 a ring running out from a great cast's landing
     (ph 0 to 1), kind 1 heat shimmering up over fire. The same pixels moved a few texels, nothing cut or dimmed (a ring's crest
     lifted a touch); the clip honoured. Only the chip draws it: Classic keeps today's look. A few hundred pixels a warp */
  warp(cx, cy, r, kind, amp, ph, tm){ const gl = this.gl, W = this.W, H = this.H, x0 = Math.max(0, Math.floor(cx - r - 2)), y0 = Math.max(0, Math.floor(cy - r - 2)), x1 = Math.min(W, Math.ceil(cx + r + 2)), y1 = Math.min(H, Math.ceil(cy + r + 2)), w = x1 - x0, h = y1 - y0;
    if (w < 3 || h < 3 || this.lost || (GL.f.warps || 0) >= WARP.max) return false; this.flush();
    const P = this.warpP || this.warpProg(); if (!P) return false;
    if (!this.warpT || this.wW < w || this.wH < h){ if (this.warpT) gl.deleteTexture(this.warpT); this.wW = Math.max(64, w, this.wW || 0); this.wH = Math.max(64, h, this.wH || 0);      /* (417: the first copy's size had read the unset wW as NaN, so the copy had no room and the chip reported error 1281, sending the game to Classic) */
      gl.activeTexture(gl.TEXTURE2); this.warpT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.warpT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, this.wW, this.wH); gl.activeTexture(gl.TEXTURE1); }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.warpT); gl.bindSampler(2, this.near); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, x0, H - y1, w, h);
    gl.useProgram(P.p); gl.bindVertexArray(P.vao); gl.uniform2f(P.uS, 2/Math.max(1, W), 2/Math.max(1, H)); gl.uniform4f(P.uBox, x0, y0, x1, y1); gl.uniform2f(P.uO, x0, H - y1); gl.uniform2f(P.uTS, this.wW, this.wH); gl.uniform2f(P.uBS, w, h);
    gl.uniform2f(P.uC, cx, H - cy); gl.uniform4f(P.uK, r, kind, amp, ph); gl.uniform1f(P.uTm, tm || 0); gl.blendFunc(gl.ONE, gl.ZERO); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(this.prog); gl.bindVertexArray(this.vao); gl.activeTexture(gl.TEXTURE1); this.blend = -1; GL.f.warps = (GL.f.warps || 0) + 1; GL.f.batches++; return true; }
  warpProg(){ const gl = this.gl; try { const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, WVS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, WFS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p); const u = k => gl.getUniformLocation(p, k); gl.uniform1i(u('uW'), 2); const vao = gl.createVertexArray();
      this.warpP = {p, vao, uS: u('uS'), uBox: u('uBox'), uO: u('uO'), uTS: u('uTS'), uBS: u('uBS'), uC: u('uC'), uK: u('uK'), uTm: u('uTm')}; gl.useProgram(this.prog); gl.bindVertexArray(this.vao); return this.warpP; }
    catch (e){ GL.odd.warp = String(e && e.message || e).slice(0, 80); gl.useProgram(this.prog); gl.bindVertexArray(this.vao); WARP.max = 0; return null; } }
  lose(){ this.lost = true; for (const r of this.recs){ const T = r.ref.deref(); if (T){ T.fbo = T.tex = T.scratchTex = null; T.tw = T.th = -1; } } this.recs.clear(); this.fb = null; this.slots = new WeakMap(); this.regs = new WeakMap(); this.pages = []; this.bigT.clear(); this.bigs = new WeakMap(); this.white = null; this.scratchTex = null; this.tex = null; this.blend = this.smooth = -1; this.sc = null; this.n = 0; this.warpP = this.warpT = null; this.wW = this.wH = 0; if (this.side) this.sideDone(); this.n = this.an = 0; this.sideL = null; this.sideF = -1; }
}
const ID = [1, 0, 0, 1, 0, 0];
const pack = (r, g, b, a) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
const GRAD = new WeakMap();      // (the glows made here: their centre, radii and stops, WebGL stage 4)

/* a layer's path laid on its scratch canvas and kept as it is laid, each call with the transform it was given under, so the
   canvas can be sized later and the path laid again (BatchContext.scratchTo) */
class PathKeep { constructor(C){ this.C = C; } }
for (const k of ['closePath', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect']) PathKeep.prototype[k] = function(...a){ const C = this.C; C.P.push([k, a, C.sm.m]); C.s[k](...a); };

/* the Canvas-2D-shaped context the views draw on in GPU mode */
export class BatchContext {
  get __gpu(){ return true; }      // (413: the still frame keeps its picture of a frame the chip draws as a layer on the chip, view/stillframe.js)
  constructor(cv, layers, chip){ this.canvas = cv; this.chip = chip || new Chip(cv, layers); this.T = cv.__glLayer ? cv : null;      // (T: a layer on the chip this context draws into, null the screen)
    this.S = document.createElement('canvas'); this.s = this.S.getContext('2d', {willReadFrequently: true});      // (drawlint: the scratch canvas, made once a GPU context and kept; all that is drawn on it is read straight back to be copied up, so it stands in the processor's memory, 422)
    this.up = !this.T; this.J = []; this.P = []; this.R = this.T ? new PathKeep(this) : null; this.vw = this.vh = 0; this.at = 0;      // (a layer's scratch canvas is a pixel across till something draws on it: scratchUp)
    this.st = freshState(); this.stack = []; this.sm = null; this.smStack = []; this.path = null; this.box = null; this.grp = null; this.cv0 = -1; this.sync(); }
  /* the canvas resized (main.js fitWorld): as Canvas 2D, every setting back to its start */
  sync(){ const c = this.canvas, T = this.T, ch = this.chip; if (ch.cur !== this){ const P = ch.cur; ch.cur = this; if (P && P.grp) P.layGroup(); }      // (a layer and the screen take turns on the chip: what the other had waiting laid first, where it was going)
    if (ch.fb !== T || T && (T.tw !== T.width || T.th !== T.height)) ch.target(T);
    if (c.__v === this.cv0 && (T ? this.vw === c.width && this.vh === c.height : this.S.width === c.width && this.S.height === c.height)) return; this.cv0 = c.__v;
    this.layGroup(); if (T){ this.vw = c.width; this.vh = c.height; this.J.length = 0; this.P = []; this.S.width = this.S.height = 1; this.up = false; ch.awake.delete(this); }
    else { ch.size(c.width, c.height); if (this.S.width !== c.width || this.S.height !== c.height){ this.S.width = c.width; this.S.height = c.height; } }
    this.st = freshState(); this.stack.length = 0; this.sm = Object.assign({m: [1, 0, 0, 1, 0, 0]}, PROPS); this.smStack.length = 0; this.chip.sc = -1; this.path = null; }
  /* a layer's scratch canvas brought to the layer's size when something first draws on it, and back to a pixel once nothing has
     for a while (419, the memory build: each layer kept one of its full size for good beside its picture on the chip, about a
     quarter of all the pictures the game held, and most layers never draw on theirs). A canvas resized forgets its saves, clips
     and path, so they are kept here (J the saves and clips still open, P the path being laid, by PathKeep) and put back */
  scratchUp(){ this.at = FR.n; if (this.up) return; this.up = true; this.wokeAt = this.at; this.chip.awake.add(this); this.scratchTo(this.canvas.width, this.canvas.height); GL.wakes = (GL.wakes || 0) + 1; }
  scratchDown(){ if (!this.T || !this.up || this.grp) return false; this.up = false; this.chip.awake.delete(this); this.scratchTo(1, 1); return true; }
  scratchTo(w, h){ const s = this.s, S = this.S, sm = () => Object.assign({m: [1, 0, 0, 1, 0, 0]}, PROPS), lay = P => { s.beginPath(); for (const [k, a, m] of P){ s.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); s[k](...a); } };
    S.width = Math.max(1, w); S.height = Math.max(1, h);
    for (const j of this.J){ if (!j){ s.setTransform(1, 0, 0, 1, 0, 0); s.save(); continue; } lay(j.P); s.setTransform(j.m[0], j.m[1], j.m[2], j.m[3], j.m[4], j.m[5]); if (typeof j.p === 'object' && j.p) s.clip(j.p, j.rule); else s.clip(j.p); }
    lay(this.P); s.setTransform(1, 0, 0, 1, 0, 0); this.sm = sm(); this.smStack = this.smStack.map(sm); }
  // ---- the settings
  get globalAlpha(){ return this.st.globalAlpha; } set globalAlpha(v){ this.sync(); v = +v; if (v >= 0 && v <= 1) this.st.globalAlpha = v; }
  get globalCompositeOperation(){ return this.st.globalCompositeOperation; } set globalCompositeOperation(v){ this.sync(); this.st.globalCompositeOperation = String(v); }
  get fillStyle(){ return this.st.fillStyle; } set fillStyle(v){ this.sync(); this.st.fillStyle = v; }
  get strokeStyle(){ return this.st.strokeStyle; } set strokeStyle(v){ this.sync(); this.st.strokeStyle = v; }
  get lineWidth(){ return this.st.lineWidth; } set lineWidth(v){ this.sync(); v = +v; if (v > 0 && isFinite(v)) this.st.lineWidth = v; }
  get lineCap(){ return this.st.lineCap; } set lineCap(v){ this.sync(); this.st.lineCap = v; }
  get lineJoin(){ return this.st.lineJoin; } set lineJoin(v){ this.sync(); this.st.lineJoin = v; }
  get miterLimit(){ return this.st.miterLimit; } set miterLimit(v){ this.sync(); this.st.miterLimit = v; }
  get lineDashOffset(){ return this.st.lineDashOffset; } set lineDashOffset(v){ this.sync(); this.st.lineDashOffset = v; }
  get font(){ return this.st.font; } set font(v){ this.sync(); this.st.font = v; }
  get textAlign(){ return this.st.textAlign; } set textAlign(v){ this.sync(); this.st.textAlign = v; }
  get textBaseline(){ return this.st.textBaseline; } set textBaseline(v){ this.sync(); this.st.textBaseline = v; }
  get direction(){ return this.st.direction; } set direction(v){ this.sync(); this.st.direction = v; }
  get letterSpacing(){ return this.st.letterSpacing; } set letterSpacing(v){ this.sync(); this.st.letterSpacing = v; }
  get imageSmoothingEnabled(){ return this.st.imageSmoothingEnabled; } set imageSmoothingEnabled(v){ this.sync(); this.st.imageSmoothingEnabled = !!v; }
  get imageSmoothingQuality(){ return this.st.imageSmoothingQuality; } set imageSmoothingQuality(v){ this.sync(); this.st.imageSmoothingQuality = v; }
  get filter(){ return this.st.filter; } set filter(v){ this.sync(); this.st.filter = v; }
  get shadowBlur(){ return this.st.shadowBlur; } set shadowBlur(v){ this.sync(); this.st.shadowBlur = v; }
  get shadowColor(){ return this.st.shadowColor; } set shadowColor(v){ this.sync(); this.st.shadowColor = v; }
  get shadowOffsetX(){ return this.st.shadowOffsetX; } set shadowOffsetX(v){ this.sync(); this.st.shadowOffsetX = v; }
  get shadowOffsetY(){ return this.st.shadowOffsetY; } set shadowOffsetY(v){ this.sync(); this.st.shadowOffsetY = v; }
  setLineDash(a){ this.sync(); this.st.dash = Array.from(a || []); } getLineDash(){ return this.st.dash.slice(); }
  getContextAttributes(){ return {alpha: true}; }
  // ---- the stack
  /* a save kept here only; the scratch canvas saved too only once a clip is laid on it at that level (natSave), and its mirror (sm)
     taken back at the restore only then: everything else on the scratch is brought to ours before it draws (toS), so a save and a
     restore with no clip between cost no native call (iq-m5-419: a save a piece, thousands a frame, each a native save and two
     copies of every setting, was a tenth of the guild hall's frame). m and dash are never changed in place, only replaced.
      A layer's scratch canvas resized (scratchTo) lays every open save natively again from J, so its mirrors are all there after */
  save(){ this.sync(); this.stack.push(Object.assign({}, this.st)); if (this.T) this.J.push(null); this.smStack.push(null); }
  natSave(){ const i = this.smStack.length - 1; if (i >= 0 && this.smStack[i] === null){ this.s.save(); this.smStack[i] = Object.assign({}, this.sm); } }
  restore(){ if (!this.stack.length) return; if (this.st.sc !== this.stack[this.stack.length - 1].sc || this.st.cx) this.layGroup(); this.st = this.stack.pop(); if (this.T) this.J.length = Math.max(0, this.J.lastIndexOf(null)); const N = this.smStack.pop(); if (N){ this.s.restore(); this.sm = N; } }
  /* a warp of what is drawn so far, on the chip only (Chip.warp): x, y, r in this context's own units; false where it was not drawn */
  warp(x, y, r, kind, amp, ph, tm){ this.sync(); this.layGroup(); const m = this.st.m; return this.chip.warp(m[0]*x + m[2]*y + m[4], m[1]*x + m[3]*y + m[5], r*Math.hypot(m[0], m[1]), kind === 'haze' ? 1 : 0, amp*Math.hypot(m[0], m[1]), ph, tm); }
  /* a glow drawn by glow(g), what cover(g) draws cut out of it, added to the screen where it stands: made aside with the frame's others
     (Chip.sideOn). False where it can't be (a scaled or turned screen, a clip that is no box, a layer, a picture of its own, no room):
     nothing is drawn then, and the caller makes it its own way. The same drawing
     either way; on Apple's chip a pixel's middle that falls just on the line between two texels may go to the other one (it rounds such a
     tie by where in its picture a glow is made, as the caller's own way does when its place there changes): a few pixels a frame, inside
     the glows. A nudge off the tie (1/256 px) was tried and changed ten times as many */
  aside(glow, cover){ this.sync(); const m = this.st.m, ch = this.chip; if (this.T || GL.mix === false || !this.plain() || ch.lost || m[0] !== 1 || m[1] || m[2] || m[3] !== 1 || m[4] % 1 || m[5] % 1) return false;
    this.layGroup(); const i = ch.sideOn(); let cut = i, R = null; this.save();
    try { this.globalAlpha = 1; this.imageSmoothingEnabled = false; this.globalCompositeOperation = 'lighter'; glow(this); cut = ch.n; this.globalCompositeOperation = 'source-over'; cover(this); }
    finally { this.restore(); const G = this.grp; if (G){ this.grp = null; ch.side = 2; const s = this.s; s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(G.b[0], G.b[1], G.b[2] - G.b[0], G.b[3] - G.b[1]); s.restore(); }      // (something wanted the scratch canvas: given up)
      R = ch.sideEnd(i, cut); }
    if (!R) return false; if (!R.w) return true;      // (no w: nothing glows this moment)
    this.save(); this.setTransform(1, 0, 0, 1, 0, 0); this.imageSmoothingEnabled = false; this.globalCompositeOperation = 'lighter'; this.drawImage(ch.sideL, R.sx, R.sy, R.w, R.h, R.x, R.y, R.w, R.h); this.restore(); return true; }
  /* a layer's painter says it is covered whole, no pixel seen through, while on (425, the light laid over the scene): what is added to
     it then goes in the one list (Chip.use). The screen always is */
  covered(on){ if (this.T) this.T.solid = !!on; }
  reset(){ this.layGroup(); this.s.reset ? this.s.reset() : null; this.cv0 = -1; this.S.width = 0; this.sync(); }
  // ---- the transform
  setTransform(a, b, c, d, e, f){ this.sync(); if (typeof a === 'object' && a){ const M = a; this.st.m = [M.a ?? M.m11 ?? 1, M.b ?? M.m12 ?? 0, M.c ?? M.m21 ?? 0, M.d ?? M.m22 ?? 1, M.e ?? M.m41 ?? 0, M.f ?? M.m42 ?? 0]; } else if (arguments.length === 0) this.st.m = [1, 0, 0, 1, 0, 0]; else this.st.m = [+a, +b, +c, +d, +e, +f]; }
  resetTransform(){ this.sync(); this.st.m = [1, 0, 0, 1, 0, 0]; }
  getTransform(){ const m = this.st.m; return new DOMMatrix([m[0], m[1], m[2], m[3], m[4], m[5]]); }
  transform(a, b, c, d, e, f){ this.sync(); const m = this.st.m; this.st.m = [m[0]*a + m[2]*b, m[1]*a + m[3]*b, m[0]*c + m[2]*d, m[1]*c + m[3]*d, m[0]*e + m[2]*f + m[4], m[1]*e + m[3]*f + m[5]]; }
  translate(x, y){ this.sync(); const m = this.st.m; this.st.m = [m[0], m[1], m[2], m[3], m[4] + m[0]*x + m[2]*y, m[5] + m[1]*x + m[3]*y]; }
  scale(x, y){ this.sync(); const m = this.st.m; this.st.m = [m[0]*x, m[1]*x, m[2]*y, m[3]*y, m[4], m[5]]; }
  rotate(r){ const c = Math.cos(r), s = Math.sin(r); this.transform(c, s, -s, c, 0, 0); }
  // ---- the scratch canvas's settings brought to ours before it draws
  toS(){ const s = this.s, st = this.st, sm = this.sm;
    const m = st.m, M = sm.m; if (m[0] !== M[0] || m[1] !== M[1] || m[2] !== M[2] || m[3] !== M[3] || m[4] !== M[4] || m[5] !== M[5]){ s.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); sm.m = m.slice(); }
    for (let i = 0; i < PKEYS.length; i++){ const k = PKEYS[i]; if (k === 'globalCompositeOperation') continue; if (sm[k] !== st[k]){ s[k] = st[k]; sm[k] = st[k]; } }
    if (sm.dash !== st.dash){ s.setLineDash(st.dash); sm.dash = st.dash; } }
  /* the device box a call can touch (pad px around it), cut to the frame and to the clip's box */
  devBox(x0, y0, x1, y1, pad){ const m = this.st.m, xs = [m[0]*x0 + m[2]*y0, m[0]*x1 + m[2]*y0, m[0]*x0 + m[2]*y1, m[0]*x1 + m[2]*y1], ys = [m[1]*x0 + m[3]*y0, m[1]*x1 + m[3]*y0, m[1]*x0 + m[3]*y1, m[1]*x1 + m[3]*y1];
    return this.cut(Math.min(...xs) + m[4] - pad, Math.min(...ys) + m[5] - pad, Math.max(...xs) + m[4] + pad, Math.max(...ys) + m[5] + pad); }
  cut(a, b, c, d){ const W = this.canvas.width, H = this.canvas.height, sc = this.st.sc; let x0 = Math.max(0, Math.floor(a)), y0 = Math.max(0, Math.floor(b)), x1 = Math.min(W, Math.ceil(c)), y1 = Math.min(H, Math.ceil(d));
    if (sc){ x0 = Math.max(x0, sc[0]); y0 = Math.max(y0, sc[1]); x1 = Math.min(x1, sc[2]); y1 = Math.min(y1, sc[3]); } return x1 > x0 && y1 > y0 ? [x0, y0, x1, y1] : null; }
  /* a call drawn on the scratch canvas: what it does, the box it can touch; laid on the chip with the next call that is not */
  viaS(fn, box){ if (!box) return; const comp = this.st.globalCompositeOperation, b = BLEND[comp] ?? -1; if (b < 0) GL.odd[comp] = (GL.odd[comp] || 0) + 1;
    const groupable = comp === 'source-over' || comp === 'lighter', G = this.grp;
    if (G && (!groupable || G.comp !== comp)) this.layGroup();
    if (this.T) this.scratchUp(); this.toS(); const s = this.s; if (s.globalCompositeOperation !== (groupable ? comp : 'source-over')) s.globalCompositeOperation = groupable ? comp : 'source-over';
    fn(s); GL.f.fall++;
    if (GL.trace){ const st = (new Error().stack || '').split('\n').slice(2).find(l => /\/src\/(?!gfx\/glbatch|view\/stillframe)/.test(l)) || '?', m = st.match(/src\/([^?:)]+)[^:]*:(\d+)/), k = (m ? m[1] + ':' + m[2] : '?') + ' ' + comp; const A = GL.fallAt || (GL.fallAt = {}); A[k] = (A[k] || 0) + 1; }      // (the checks: who draws on the scratch canvas)
    if (!this.grp) this.grp = {comp, b: [box[0], box[1], box[2], box[3]]}; else { const B = this.grp.b; if (box[0] < B[0]) B[0] = box[0]; if (box[1] < B[1]) B[1] = box[1]; if (box[2] > B[2]) B[2] = box[2]; if (box[3] > B[3]) B[3] = box[3]; }
    if (!groupable) this.layGroup(); }
  layGroup(){ const G = this.grp; if (!G) return; this.grp = null; const [x0, y0, x1, y1] = G.b, b = BLEND[G.comp] ?? 0;
    this.chip.scratch(this.S, x0, y0, x1, y1, b); const s = this.s; s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.clearRect(x0, y0, x1 - x0, y1 - y0); s.restore(); }
  /* can the chip draw it as it stands: no filter or shadow, no clip but a plain box, a blend it has */
  plain(){ const st = this.st; return !st.cx && st.filter === 'none' && !(st.shadowBlur > 0 || st.shadowOffsetX || st.shadowOffsetY) && BLEND[st.globalCompositeOperation] !== undefined; }
  scOf(){ const sc = this.st.sc; return sc && sc !== -1 ? sc : null; }
  // ---- the calls that draw
  fillRect(x, y, w, h){ this.sync(); if (!(w && h) || this.st.globalAlpha <= 0) return; if (w < 0){ x += w; w = -w; } if (h < 0){ y += h; h = -h; }
    const fs = this.st.fillStyle;
    if (typeof fs !== 'string' && this.gradRect(fs, x, y, w, h)) return;
    if (typeof fs !== 'string' || !this.plain()){ return this.viaS(s => s.fillRect(x, y, w, h), this.devBox(x, y, x + w, y + h, 1)); }
    COUNT.n++; const c = colourOf(fs, this.s), a = c[3]*this.st.globalAlpha; if (a <= 0) return; this.layGroup();
    const ch = this.chip, W = ch.white; ch.use(W.p.t, BLEND[this.st.globalCompositeOperation], 0, this.scOf(), W.p.layer);
    const A = Math.round(a*255); ch.quad(this.st.m, x, y, x + w, y + h, W.u, W.v, W.u, W.v, pack(Math.round(c[0]*a), Math.round(c[1]*a), Math.round(c[2]*a), A)); }
  /* many small boxes of plain colour at whole pixels (the falling rain and snow, view/weather.js drawSky), laid one over the other in
     turn as one drawing call: the function to lay each with (x, y, w, h, r, g, b, a), good until anything else is drawn; null where
     the caller must lay them its own way */
  specks(){ this.sync(); const m = this.st.m; if (!this.plain() || this.st.globalAlpha !== 1 || this.st.globalCompositeOperation !== 'source-over' || m[0] !== 1 || m[1] || m[2] || m[3] !== 1 || m[4] % 1 || m[5] % 1) return null;
    this.layGroup(); COUNT.n++; const ch = this.chip, W = ch.white, sc = this.scOf();
    return (x, y, w, h, r, g, b, a) => { const A = Math.round(a*255); if (A <= 0) return; ch.use(W.p.t, 0, 0, sc, W.p.layer); ch.quad(m, x, y, x + w, y + h, W.u, W.v, W.u, W.v, pack(Math.round(r*a), Math.round(g*a), Math.round(b*a), A)); }; }
  clearRect(x, y, w, h){ this.sync(); if (!(w && h)) return; if (w < 0){ x += w; w = -w; } if (h < 0){ y += h; h = -h; }
    if (this.st.cx){ const B = this.devBox(x, y, x + w, y + h, 1); if (!B) return; this.layGroup(); if (this.T) this.scratchUp(); this.toS(); const s = this.s;      // (under a clip that is not a box: its mask laid as 'destination-out')
      s.save(); s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1; s.fillStyle = '#000'; s.fillRect(x, y, w, h); s.restore(); GL.f.fall++;
      this.chip.scratch(this.S, B[0], B[1], B[2], B[3], 5); s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(B[0], B[1], B[2] - B[0], B[3] - B[1]); s.restore(); return; }
    COUNT.n++; this.layGroup(); const ch = this.chip, W = ch.white; ch.use(W.p.t, 9, 0, this.scOf(), W.p.layer); ch.quad(this.st.m, x, y, x + w, y + h, W.u, W.v, W.u, W.v, 0); }
  drawImage(img, a, b, c, d, e, f, g, h){ this.sync(); if (!img) return; const n = arguments.length; let sx = 0, sy = 0, sw, sh, dx, dy, dw, dh;
    const iw = img.videoWidth || img.naturalWidth || img.width || 0, ih = img.videoHeight || img.naturalHeight || img.height || 0;
    if (n <= 3){ sw = iw; sh = ih; dx = a; dy = b; dw = iw; dh = ih; } else if (n <= 5){ sw = iw; sh = ih; dx = a; dy = b; dw = c; dh = d; } else { sx = a; sy = b; sw = c; sh = d; dx = e; dy = f; dw = g; dh = h; }
    if (img === this.canvas){ this.chip.flush(); this.layGroup(); }
    if (!img.__glLayer && (img === this.canvas || !this.plain() || !(iw > 0 && ih > 0) || img instanceof ImageData)){ const args = Array.prototype.slice.call(arguments); return this.viaS(s => s.drawImage(...args), this.devBox(dx, dy, dx + dw, dy + dh, 2)); }
    if (sw < 0){ sx += sw; sw = -sw; } if (sh < 0){ sy += sh; sh = -sh; } if (dw < 0){ dx += dw; dw = -dw; } if (dh < 0){ dy += dh; dh = -dh; }
    // the source box cut to the picture, the destination with it (as Canvas 2D)
    if (sx < 0){ const k = -sx/sw; dx += dw*k; dw -= dw*k; sw += sx; sx = 0; } if (sy < 0){ const k = -sy/sh; dy += dh*k; dh -= dh*k; sh += sy; sy = 0; }
    if (sx + sw > iw){ const k = (sx + sw - iw)/sw; dw -= dw*k; sw = iw - sx; } if (sy + sh > ih){ const k = (sy + sh - ih)/sh; dh -= dh*k; sh = ih - sy; }
    if (!(sw > 0 && sh > 0 && dw > 0 && dh > 0) || this.st.globalAlpha <= 0) return;
    COUNT.n++; this.layGroup(); const ch = this.chip; let S = null; if ((iw*ih > SHEET || img.__cols && sx + sw <= img.__cols.x) && !img.__glLayer && (S = ch.regionOf(img, sx, sy, sw, sh))){ sx -= S.x0; sy -= S.y0; } else S = ch.slotOf(img); if (!S) return;
    ch.use(S.t, BLEND[this.st.globalCompositeOperation], this.st.imageSmoothingEnabled ? 1 : 0, this.scOf(), S.layer, S); const A = Math.round(this.st.globalAlpha*255);
    let v0 = (S.y + sy)*S.ih, v1 = (S.y + sy + sh)*S.ih; if (S.flip){ v0 = 1 - v0; v1 = 1 - v1; }      // (a layer's rows lie bottom up on the chip)
    ch.quad(this.st.m, dx, dy, dx + dw, dy + dh, (S.x + sx)*S.iw, v0, (S.x + sx + sw)*S.iw, v1, pack(A, A, A, A)); }
  // ---- paths: kept on the scratch canvas as Canvas 2D keeps them (each point through the transform as it is given), with their box
  pb(x, y, r){ const m = this.st.m, X = m[0]*x + m[2]*y + m[4], Y = m[1]*x + m[3]*y + m[5], R = (r || 0)*Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3])), B = this.box;
    if (!B){ this.box = [X - R, Y - R, X + R, Y + R]; return; } if (X - R < B[0]) B[0] = X - R; if (Y - R < B[1]) B[1] = Y - R; if (X + R > B[2]) B[2] = X + R; if (Y + R > B[3]) B[3] = Y + R; }
  sp(){ const m = this.st.m, M = this.sm.m; if (m[0] !== M[0] || m[1] !== M[1] || m[2] !== M[2] || m[3] !== M[3] || m[4] !== M[4] || m[5] !== M[5]){ this.s.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); this.sm.m = m.slice(); } return this.R || this.s; }
  beginPath(){ this.s.beginPath(); if (this.T && this.P.length) this.P = []; this.box = null; this.rectOnly = 0; this.poly = []; this.sub = []; this.cur = null; this.ell = null; this.ops = 0; }
  closePath(){ (this.R || this.s).closePath(); const C = this.cur; if (this.sub && C){ C.c = true; this.cur = {p: [C.p[0], C.p[1]], c: false}; this.sub.push(this.cur); } }
  moveTo(x, y){ this.sp().moveTo(x, y); this.pb(x, y); this.rectOnly = -1; const P = this.poly; if (P && !P.length){ const m = this.st.m; P.push(m[0]*x + m[2]*y + m[4], m[1]*x + m[3]*y + m[5]); } else this.poly = null; this.ops++; if (this.sub){ const m = this.st.m; this.cur = {p: [m[0]*x + m[2]*y + m[4], m[1]*x + m[3]*y + m[5]], c: false}; this.sub.push(this.cur); } }
  lineTo(x, y){ this.sp().lineTo(x, y); this.pb(x, y); this.rectOnly = -1; const P = this.poly; if (P && P.length && P.length < 34){ const m = this.st.m; P.push(m[0]*x + m[2]*y + m[4], m[1]*x + m[3]*y + m[5]); } else this.poly = null; this.ops++; if (this.sub){ const m = this.st.m, X = m[0]*x + m[2]*y + m[4], Y = m[1]*x + m[3]*y + m[5]; if (!this.cur){ this.cur = {p: [X, Y], c: false}; this.sub.push(this.cur); } else if (this.cur.p.length < 4000) this.cur.p.push(X, Y); else this.sub = null; } }
  quadraticCurveTo(a, b, x, y){ this.poly = null; this.sub = null; this.sp().quadraticCurveTo(a, b, x, y); this.pb(a, b); this.pb(x, y); this.rectOnly = -1; }
  bezierCurveTo(a, b, c, d, x, y){ this.poly = null; this.sub = null; this.sp().bezierCurveTo(a, b, c, d, x, y); this.pb(a, b); this.pb(c, d); this.pb(x, y); this.rectOnly = -1; }
  arc(x, y, r, a0, a1, ccw){ this.poly = null; this.arcPts(x, y, r, r, 0, a0, a1, ccw); this.sp().arc(x, y, r, a0, a1, ccw); this.pb(x, y, r); this.rectOnly = -1; }
  arcTo(a, b, c, d, r){ this.poly = null; this.sub = null; this.sp().arcTo(a, b, c, d, r); this.pb(a, b, r); this.pb(c, d, r); this.rectOnly = -1; }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw){ this.poly = null; this.arcPts(x, y, rx, ry, rot, a0, a1, ccw); this.sp().ellipse(x, y, rx, ry, rot, a0, a1, ccw); this.pb(x, y, Math.max(rx, ry)); this.rectOnly = -1; }
  rect(x, y, w, h){ this.poly = null; if (this.sub){ this.moveTo0(x, y); this.cur.p.push(...this.dev(x + w, y), ...this.dev(x + w, y + h), ...this.dev(x, y + h)); this.cur.c = true; this.cur = {p: this.dev(x, y), c: false}; this.sub.push(this.cur); } this.ops++; this.sp().rect(x, y, w, h); this.pb(x, y); this.pb(x + w, y + h); this.pb(x + w, y); this.pb(x, y + h); this.rectOnly = this.rectOnly === 0 ? 1 : -1; this.lastRect = [x, y, w, h]; }
  roundRect(x, y, w, h, r){ this.poly = null; this.sub = null; this.sp().roundRect(x, y, w, h, r); this.pb(x, y); this.pb(x + w, y + h); this.pb(x + w, y); this.pb(x, y + h); this.rectOnly = -1; }
  pathBox(p, pad){ if (p && typeof p === 'object' && p.__bb && isFinite(p.__bb[0])){ const b = p.__bb; return this.devBox(b[0], b[1], b[2], b[3], pad); }
    if (p && typeof p === 'object') return this.cut(-1e9, -1e9, 1e9, 1e9);      // (a Path2D without its box: the whole frame)
    const B = this.box; return B ? this.cut(B[0] - pad, B[1] - pad, B[2] + pad, B[3] + pad) : null; }
  dev(x, y){ const m = this.st.m; return [m[0]*x + m[2]*y + m[4], m[1]*x + m[3]*y + m[5]]; }
  moveTo0(x, y){ this.cur = {p: this.dev(x, y), c: false}; this.sub.push(this.cur); }
  /* an arc or ellipse kept as the points of its outline, for the chip's strokes (WebGL stage 4); a whole ellipse begun on its own
     also kept as itself, for a filled one */
  arcPts(x, y, rx, ry, rot, a0, a1, ccw){ this.ops++; if (!this.sub) return; const TAU = Math.PI*2;
    let d = a1 - a0; if (!ccw && d < 0) d = d % TAU + (d % TAU < 0 ? TAU : 0); if (ccw && d > 0) d = d % TAU - (d % TAU > 0 ? TAU : 0); if (Math.abs(a1 - a0) >= TAU - 1e-6) d = ccw ? -TAU : TAU;
    const full = Math.abs(d) >= TAU - 1e-6, m = this.st.m, sc = Math.sqrt(Math.abs(m[0]*m[3] - m[1]*m[2])) || 1, n = Math.max(6, Math.min(96, Math.ceil(Math.abs(d)*Math.max(rx, ry)*sc/2.5))), cr = Math.cos(rot), sr = Math.sin(rot);
    if (full && this.ops === 1) this.ell = {x, y, rx, ry, rot, m: m.slice()};
    const fresh = !this.cur || full; if (fresh){ this.cur = {p: [], c: false}; this.sub.push(this.cur); }
    const P = this.cur.p; for (let i = 0; i <= n; i++){ if (full && i === n) break; const a = a0 + d*i/n, ex = Math.cos(a)*rx, ey = Math.sin(a)*ry, ux = x + ex*cr - ey*sr, uy = y + ex*sr + ey*cr; P.push(m[0]*ux + m[2]*uy + m[4], m[1]*ux + m[3]*uy + m[5]); }
    if (P.length > 4000) this.sub = null; else if (full){ this.cur.c = true; this.cur = null; } }
  shapesOk(){ return GL.shapes !== false && !this.noShapes && this.plain(); }
  /* a plain stroke of lines, arcs and ellipses drawn by the chip as strips of quads, joined without overlap so a glow in 'lighter'
     brightens no corner; its edges smoothed in the shader (WebGL stage 4: the spells' and the gear's streaks, rings and sparks) */
  strokeNative(){ const st = this.st, ss = st.strokeStyle; if (typeof ss !== 'string' || !this.shapesOk()) return false;
    const m = st.m, sc = Math.sqrt(Math.abs(m[0]*m[3] - m[1]*m[2])) || 1, ws = st.lineWidth*sc; if (!(ws > 0)) return true; const cap = st.lineCap === 'round' ? 1 : st.lineCap === 'square' ? 2 : 0;
    const c = colourOf(ss, this.s), a = c[3]*st.globalAlpha*Math.min(1, ws); COUNT.n++; if (a <= 0) return true; this.layGroup();
    const ch = this.chip, we = Math.max(1, ws), hw = we/2 + .5; ch.use(ch.arr, BLEND[st.globalCompositeOperation], 0, this.scOf(), -1000); ch.B[0] = we/2;
    const col = pack(Math.round(c[0]*a), Math.round(c[1]*a), Math.round(c[2]*a), Math.round(a*255));
    const subs = st.dash && st.dash.length ? dashed(this.sub, st.dash, st.lineDashOffset, sc) : this.sub;
    for (const S of subs){ const P = S.p, n = P.length >> 1; if (n < 2 && !(S.c && n >= 2)) continue; const cl = S.c && n > 2, segs = cl ? n : n - 1;
      const N = new Float32Array(n*2);
      for (let i = 0; i < n; i++){ const ip = i > 0 ? i - 1 : (cl ? n - 1 : -1), inx = i < n - 1 ? i + 1 : (cl ? 0 : -1);
        let ax = 0, ay = 0, bx = 0, by = 0; if (ip >= 0){ const dx = P[2*i] - P[2*ip], dy = P[2*i + 1] - P[2*ip + 1], l = Math.hypot(dx, dy) || 1; ax = -dy/l; ay = dx/l; }
        if (inx >= 0){ const dx = P[2*inx] - P[2*i], dy = P[2*inx + 1] - P[2*i + 1], l = Math.hypot(dx, dy) || 1; bx = -dy/l; by = dx/l; }
        if (ip < 0){ ax = bx; ay = by; } if (inx < 0){ bx = ax; by = ay; }
        let nx = ax + bx, ny = ay + by, l = Math.hypot(nx, ny); if (l < 1e-6){ nx = bx; ny = by; l = 1; } nx /= l; ny /= l; const k = Math.min(4, 1/Math.max(.25, nx*bx + ny*by)); N[2*i] = nx*k; N[2*i + 1] = ny*k; }
      for (let s = 0; s < segs; s++){ const i = s, j = (s + 1) % n, xi = P[2*i], yi = P[2*i + 1], xj = P[2*j], yj = P[2*j + 1];
        const L = ch.n*4*FL; ch.vtx(L, xi + N[2*i]*hw, yi + N[2*i + 1]*hw, 0, hw, col); ch.vtx(L + FL, xj + N[2*j]*hw, yj + N[2*j + 1]*hw, 0, hw, col);
        ch.vtx(L + 2*FL, xi - N[2*i]*hw, yi - N[2*i + 1]*hw, 0, -hw, col); ch.vtx(L + 3*FL, xj - N[2*j]*hw, yj - N[2*j + 1]*hw, 0, -hw, col); ch.n++; GL.f.quads++; if (ch.n >= MAXQ) ch.flush(); }
      if (cap && !cl){ for (const [e, o] of [[0, 1], [n - 1, n - 2]]){ const ex = P[2*e], ey = P[2*e + 1], dx = ex - P[2*o], dy = ey - P[2*o + 1], l = Math.hypot(dx, dy); if (!(l > 1e-6)) continue;
          const ux = dx/l, uy = dy/l, vx = -uy, vy = ux, r = we/2, L = ch.n*4*FL;      // (the line's end carried on past its last point: a round cap as half a disc, a square one as the strip run on, neither over the strip)
          if (cap === 1){ ch.L = -2000; ch.B[0] = r; const q = hw/r; ch.vtx(L, ex + vx*hw, ey + vy*hw, 0, q, col); ch.vtx(L + FL, ex + vx*hw + ux*hw, ey + vy*hw + uy*hw, q, q, col);
            ch.vtx(L + 2*FL, ex - vx*hw, ey - vy*hw, 0, -q, col); ch.vtx(L + 3*FL, ex - vx*hw + ux*hw, ey - vy*hw + uy*hw, q, -q, col); ch.L = -1000; ch.B[0] = r; }
          else { ch.vtx(L, ex + vx*hw, ey + vy*hw, 0, hw, col); ch.vtx(L + FL, ex + vx*hw + ux*r, ey + vy*hw + uy*r, 0, hw, col); ch.vtx(L + 2*FL, ex - vx*hw, ey - vy*hw, 0, -hw, col); ch.vtx(L + 3*FL, ex - vx*hw + ux*r, ey - vy*hw + uy*r, 0, -hw, col); }
          ch.n++; GL.f.quads++; if (ch.n >= MAXQ) ch.flush(); } } }
    return true; }
  /* a box filled with a glow (a radial gradient of one centre and two stops, at 0 and 1: the spells', the skills' and the gear's
     glows, dozens a frame) drawn by the chip as one quad, the gradient worked out in the shader (WebGL stage 4) */
  gradRect(fs, x, y, w, h){ const M = GRAD.get(fs); if (!M || M.st.length !== 2 || !this.shapesOk()) return false; const [s0, s1] = M.st[0][0] <= M.st[1][0] ? M.st : [M.st[1], M.st[0]]; if (s0[0] !== 0 || s1[0] !== 1) return false;
    const c0 = colourOf(s0[1], this.s), c1 = colourOf(s1[1], this.s), ga = this.st.globalAlpha; if (!c0 || !c1) return false; COUNT.n++; if (c0[3] <= 0 && c1[3] <= 0) return true; this.layGroup();
    const ch = this.chip, k = M.r0/M.r1; ch.use(ch.arr, BLEND[this.st.globalCompositeOperation], 0, this.scOf(), -3000 - k); const B = ch.B; B[0] = c1[0]/255; B[1] = c1[1]/255; B[2] = c1[2]/255; B[3] = c1[3]*ga;
    const ir = 1/M.r1; ch.quad(this.st.m, x, y, x + w, y + h, (x - M.x)*ir, (y - M.y)*ir, (x + w - M.x)*ir, (y + h - M.y)*ir, pack(c0[0], c0[1], c0[2], Math.round(c0[3]*ga*255))); return true; }
  /* a filled ellipse (a spell's spark, a puff of smoke) drawn by the chip as one quad, its edge smoothed in the shader */
  ellFill(){ const E = this.ell, fs = this.st.fillStyle; if (!E || this.ops !== 1 || typeof fs !== 'string' || !this.shapesOk()) return false;
    const m = E.m, sc = Math.sqrt(Math.abs(m[0]*m[3] - m[1]*m[2])) || 1, rx = Math.max(.01, E.rx), ry = Math.max(.01, E.ry), r = Math.min(rx, ry)*sc, e = .75/sc;
    const c = colourOf(fs, this.s), a = c[3]*this.st.globalAlpha*Math.min(1, r*r*Math.PI > 1 ? 1 : r*r*Math.PI); COUNT.n++; if (a <= 0) return true; this.layGroup();
    const ch = this.chip; ch.use(ch.arr, BLEND[this.st.globalCompositeOperation], 0, this.scOf(), -2000); ch.B[0] = Math.max(.5, r);
    const cr = Math.cos(E.rot), sr = Math.sin(E.rot), M = [m[0]*cr + m[2]*sr, m[1]*cr + m[3]*sr, -m[0]*sr + m[2]*cr, -m[1]*sr + m[3]*cr, m[0]*E.x + m[2]*E.y + m[4], m[1]*E.x + m[3]*E.y + m[5]];
    const kx = (rx + e)/rx, ky = (ry + e)/ry; ch.quad(M, -(rx + e), -(ry + e), rx + e, ry + e, -kx, -ky, kx, ky, pack(Math.round(c[0]*a), Math.round(c[1]*a), Math.round(c[2]*a), Math.round(a*255))); return true; }
  /* a plain fill of one convex polygon of a few corners (a dungeon's floor tiles shaded, a flood's water: hundreds a frame) laid
     on the chip as triangles, not on the scratch canvas (WebGL stage 4); its edges the chip's, crisp as the pixel art's own */
  polyFill(){ const Q = this.poly, n = Q ? Q.length >> 1 : 0, fs = this.st.fillStyle; if (n < 3 || n > 16 || typeof fs !== 'string' || !this.shapesOk()) return false;
    let sg = 0, ears = null; for (let i = 0; i < n; i++){ const j = (i + 1) % n, k = (i + 2) % n, cr = (Q[2*j] - Q[2*i])*(Q[2*k + 1] - Q[2*j + 1]) - (Q[2*j + 1] - Q[2*i + 1])*(Q[2*k] - Q[2*j]); if (Math.abs(cr) < 1e-9) continue; const s = cr > 0 ? 1 : -1; if (sg && s !== sg){ ears = earsOf(Q, n); if (!ears) return false; break; } sg = s; }
    if (!sg) return true;      // (nothing to fill: a flat shape)
    COUNT.n++; const c = colourOf(fs, this.s), a = c[3]*this.st.globalAlpha; if (a <= 0) return true; this.layGroup();
    const ch = this.chip, W = ch.white; ch.use(W.p.t, BLEND[this.st.globalCompositeOperation], 0, this.scOf(), W.p.layer);
    const col = pack(Math.round(c[0]*a), Math.round(c[1]*a), Math.round(c[2]*a), Math.round(a*255));
    if (ears) for (let i = 0; i < ears.length; i += 3){ const a = ears[i], b = ears[i + 1], c = ears[i + 2]; ch.quad4(Q[2*a], Q[2*a + 1], Q[2*b], Q[2*b + 1], Q[2*c], Q[2*c + 1], Q[2*c], Q[2*c + 1], W.u, W.v, col); }
    else if (n === 4) ch.quad4(Q[0], Q[1], Q[2], Q[3], Q[6], Q[7], Q[4], Q[5], W.u, W.v, col);
    else for (let i = 1; i < n - 1; i++) ch.quad4(Q[0], Q[1], Q[2*i], Q[2*i + 1], Q[2*i + 2], Q[2*i + 3], Q[2*i + 2], Q[2*i + 3], W.u, W.v, col);
    return true; }
  fill(p, rule){ this.sync(); const P = typeof p === 'object' ? p : null; if (!P && ((this.poly && this.polyFill()) || this.ellFill())) return; this.viaS(s => { if (P) s.fill(P, rule); else s.fill(p); }, this.pathBox(P, 2)); }
  stroke(p){ this.sync(); if (typeof p !== 'object' && this.sub && this.strokeNative()) return; const m = this.st.m, lw = this.st.lineWidth*Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3])) + 3, P = typeof p === 'object' ? p : null;
    this.viaS(s => { if (P) s.stroke(P); else s.stroke(); }, P ? (P.__bb && isFinite(P.__bb[0]) ? this.devBox(P.__bb[0], P.__bb[1], P.__bb[2], P.__bb[3], lw) : this.cut(-1e9, -1e9, 1e9, 1e9)) : this.pathBox(null, lw)); }
  strokeRect(x, y, w, h){ this.sync(); const m = this.st.m, lw = this.st.lineWidth*Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3])) + 3; this.viaS(s => s.strokeRect(x, y, w, h), this.devBox(x, y, x + w, y + h, lw)); }
  clip(p, rule){ this.layGroup(); this.natSave(); this.sp(); const s = this.s; if (this.T) this.J.push({P: typeof p === 'object' && p ? [] : this.P.slice(), m: this.sm.m, p, rule}); if (typeof p === 'object' && p) s.clip(p, rule); else s.clip(p);
    const m = this.st.m; if (!p || typeof p === 'string'){ if (this.rectOnly === 1 && !m[1] && !m[2] && !this.st.cx){ const [x, y, w, h] = this.lastRect, X0 = m[0]*x + m[4], X1 = m[0]*(x + w) + m[4], Y0 = m[3]*y + m[5], Y1 = m[3]*(y + h) + m[5];
        const old = this.scOf() || [0, 0, this.canvas.width, this.canvas.height]; this.st.sc = [Math.max(old[0], Math.round(Math.min(X0, X1))), Math.max(old[1], Math.round(Math.min(Y0, Y1))), Math.min(old[2], Math.round(Math.max(X0, X1))), Math.min(old[3], Math.round(Math.max(Y0, Y1)))]; return; } }
    this.st.cx = true; }
  isPointInPath(...a){ this.sp(); return this.s.isPointInPath(...a); } isPointInStroke(...a){ this.sp(); return this.s.isPointInStroke(...a); }
  // ---- text (drawn on the scratch canvas: the game's own letters are kept pictures, gfx/font.js)
  measureText(t){ this.toS(); return this.s.measureText(t); }
  textBox(t, x, y){ this.toS(); const M = this.s.measureText(t), w = M.width, up = M.actualBoundingBoxAscent || 40, dn = M.actualBoundingBoxDescent || 12, l = M.actualBoundingBoxLeft || 0, r = M.actualBoundingBoxRight || w;
    return this.devBox(x - l - 4, y - up - 4, x + Math.max(r, w) + 4, y + dn + 4, 2 + (this.st.lineWidth || 0)); }
  fillText(t, x, y, mw){ this.sync(); const B = this.textBox(t, x, y); this.viaS(s => mw == null ? s.fillText(t, x, y) : s.fillText(t, x, y, mw), B); }
  strokeText(t, x, y, mw){ this.sync(); const B = this.textBox(t, x, y); this.viaS(s => mw == null ? s.strokeText(t, x, y) : s.strokeText(t, x, y, mw), B); }
  // ---- styles made by the scratch canvas (they serve any context)
  createLinearGradient(...a){ return this.s.createLinearGradient(...a); } createRadialGradient(...a){ const G = this.s.createRadialGradient(...a); if (a.length === 6 && a[0] === a[3] && a[1] === a[4] && a[5] > a[2] && a[2] >= 0){ const M = {x: a[0], y: a[1], r0: a[2], r1: a[5], st: []}; GRAD.set(G, M);      // (a glow: one centre, two circles. Its stops noted as they are added, so the chip can draw it, WebGL stage 4)
      const add0 = G.addColorStop; G.addColorStop = function(o, c){ add0.call(this, o, c); M.st.push([+o, String(c)]); }; } return G; }
  createConicGradient(...a){ return this.s.createConicGradient(...a); } createPattern(...a){ return this.s.createPattern(...a); }
  createImageData(...a){ return this.s.createImageData(...a); }
  // ---- reading and putting pixels
  getImageData(x, y, w, h){ this.sync(); this.finish(); const gl = this.chip.gl, out = new ImageData(Math.max(1, w), Math.max(1, h)), raw = new Uint8Array(w*h*4); GL.f.reads = (GL.f.reads || 0) + 1;      // (422: a read that waits for all the chip has still to draw, counted)
    gl.readPixels(x, this.canvas.height - y - h, w, h, gl.RGBA, gl.UNSIGNED_BYTE, raw); const d = out.data;
    for (let r = 0; r < h; r++){ const src = (h - 1 - r)*w*4, dst = r*w*4; for (let i = 0; i < w*4; i += 4){ const a = raw[src + i + 3]; d[dst + i + 3] = a;
      if (a === 255 || a === 0){ d[dst + i] = raw[src + i]; d[dst + i + 1] = raw[src + i + 1]; d[dst + i + 2] = raw[src + i + 2]; } else { const k = 255/a; d[dst + i] = Math.min(255, Math.round(raw[src + i]*k)); d[dst + i + 1] = Math.min(255, Math.round(raw[src + i + 1]*k)); d[dst + i + 2] = Math.min(255, Math.round(raw[src + i + 2]*k)); } } }
    return out; }
  /* boxes of this picture read back without waiting on the chip (unit light's feet, GPU mode): copied into a buffer the chip
     fills when it gets there, taken a frame or two later by readDone; a getImageData would stop the phone each frame till
     the chip caught up */
  readLater(rects){ this.sync(); this.finish(); const gl = this.chip.gl; let n = 0; for (const r of rects) n += r[2]*r[3]*4; if (!n) return null;
    const buf = gl.createBuffer(), at = []; gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf); gl.bufferData(gl.PIXEL_PACK_BUFFER, n, gl.STREAM_READ); let off = 0;
    for (const [x, y, w, h] of rects){ gl.readPixels(x, this.canvas.height - y - h, w, h, gl.RGBA, gl.UNSIGNED_BYTE, off); at.push(off); off += w*h*4; }
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); return {gl, buf, sync, n, at, rects}; }
  /* the boxes' pixels once the chip has them (premultiplied, rows bottom up), null while it has not, false when it never will */
  static readDone(R){ const gl = R.gl, st = gl.clientWaitSync(R.sync, 0, 0); if (st === gl.TIMEOUT_EXPIRED) return null;
    gl.deleteSync(R.sync); if (st === gl.WAIT_FAILED){ gl.deleteBuffer(R.buf); return false; }
    const out = new Uint8Array(R.n); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, R.buf); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, out); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(R.buf); return out; }
  static readDrop(R){ if (!R) return; try { R.gl.deleteSync(R.sync); R.gl.deleteBuffer(R.buf); } catch (e) {} }
  putImageData(img, dx, dy, x = 0, y = 0, w = img.width, h = img.height){ this.sync(); COUNT.n++; this.layGroup(); const ch = this.chip, gl = ch.gl;
    const x0 = Math.max(0, Math.round(dx + x)), y0 = Math.max(0, Math.round(dy + y)), x1 = Math.min(this.canvas.width, Math.round(dx + x + w)), y1 = Math.min(this.canvas.height, Math.round(dy + y + h)); if (x1 <= x0 || y1 <= y0) return;
    ch.flush(); if (this.T) this.scratchUp(); const s = this.s; s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.putImageData(img, dx, dy, x, y, w, h); s.restore();
    ch.scratch(this.S, x0, y0, x1, y1, 9); ch.flush(); s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(x0, y0, x1 - x0, y1 - y0); s.restore(); }
  /* the frame's end: everything waiting laid on the chip (main.js, before the browser shows the frame) */
  finish(){ this.sync(); this.layGroup(); this.chip.flush(); }
  /* a picture kept on the chip and drawn into there (the light, WebGL stage 2): a canvas to the views, its own context */
  layer(w, h){ const c = new GLCanvas(this.chip); if (w) c.width = w; if (h) c.height = h; return c; }
  /* a painted canvas as a layer on the chip (Chip.upload, 412): the canvas itself is the caller's to let go */
  keepOnChip(src){ const L = this.layer(src.width, src.height); this.chip.upload(L, src); return L; }
}
export class GLCanvas {
  constructor(chip){ this.chip = chip; this.__glLayer = true; this._w = 0; this._h = 0; this.__v = 0; this.fbo = this.tex = this.scratchTex = null; this.tw = this.th = -1; this.slot = null; this.ctx = null; }
  get width(){ return this._w; } set width(v){ v = Math.max(0, v | 0); if (v !== this._w){ this._w = v; this.__v++; if (!v){ if (this.ctx) this.ctx.scratchDown(); if (this.tex) this.chip.drop(this); } } }
  get height(){ return this._h; } set height(v){ v = Math.max(0, v | 0); if (v !== this._h){ this._h = v; this.__v++; if (!v){ if (this.ctx) this.ctx.scratchDown(); if (this.tex) this.chip.drop(this); } } }
  getContext(){ return this.ctx || (this.ctx = new BatchContext(this, 0, this.chip)); }
}

/* the frame's counts, read once a frame by the frame meter (and reset) */
/* a painter's word on what it painted into a canvas (x, y, w, h), called after its paint: the chip then sends that part alone */
/* the 2D context of a canvas whose paint is copied up to the chip again and again (422): in GPU mode kept in the processor's memory,
   where a copy reads it at once; on iOS a canvas held by the graphics side is waited for and read back first. Asked for once, when
   the canvas is made (its first getContext decides) */
export const upCtx = c => c.getContext('2d', GL.on ? {willReadFrequently: true} : undefined);
/* a painter's word on what it painted into a canvas (x, y, w, h): v0 the canvas's version (__v) read before its paint. The chip then
   sends that part alone; if anything else painted it since the chip last had it, the whole of it */
export function markPainted(c, v0, x, y, w, h){ if (!GL.on) return; const D = c.__dr, base = D ? c.__drV : c.__upV;
  if (base !== v0) c.__dr = [0, 0, 1e9, 1e9];
  else if (D){ if (x < D[0]) D[0] = x; if (y < D[1]) D[1] = y; if (x + w > D[2]) D[2] = x + w; if (y + h > D[3]) D[3] = y + h; }
  else c.__dr = [x, y, x + w, y + h];
  c.__drV = c.__v; }
/* GPU or Classic at the game's start (main.js): the graphics chip by default wherever it draws as Canvas 2D does; Classic when the
   player chose it in Settings (or ?gl=0), when this device's chip failed twice before (ironquill.glfail), or when the chip is one
   the processor draws for (soft, read after the self-test): there Classic is the quicker. GPU picked in Settings (or ?gl=1) is tried
   whatever came before. want: try the chip; forced: the player's own pick, tried even on a soft chip */
export function glChoice({q = '', pref = null, fails = 0} = {}){
  if (/[?&]gl=0\b/.test(q) || pref === 'classic') return {want: false, forced: true, why: 'Classic chosen in Settings'};
  if (/[?&]gl=1\b/.test(q) || pref === 'gpu') return {want: true, forced: true};
  if (fails >= 2) return {want: false, forced: false, why: 'the graphics chip failed on this device twice before'};
  return {want: true, forced: false}; }
/* a chip drawn by the processor (a software renderer): its name read where the browser gives it */
export function softChip(gl){ try { const e = gl.getExtension('WEBGL_debug_renderer_info'), r = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''); GL.renderer = r.slice(0, 80);
  return /swiftshader|llvmpipe|softpipe|lavapipe|software|basic render/i.test(r); } catch (e){ return false; } }
export function glFrameEnd(){ const f = GL.f; GL.last = Object.assign({}, f); f.batches = f.quads = f.uploads = f.upPx = f.fall = f.layers = f.part = f.upMs = f.chMs = f.warps = f.upSrc = f.upTop = f.reads = 0; f.upWhat = null;
  const C = MAIN.chip; if (C && !C.lost) C.govern(); FR.n++; GPU_MEM.frame = FR.n; }      // (412: the ceiling kept at each frame's end, GPU_MEM)
/* what a cache let go (gfx/lru.js LRU_GONE): a canvas, or the canvases an entry holds one level down (a look's sheets), told to
   the screen's chip (Chip.release) */
const isPic = v => v && typeof v === 'object' && typeof v.getContext === 'function';
LRU_GONE.fn = v => { const C = MAIN.chip; if (!C || C.lost) return; if (isPic(v)) return C.release(v);
  if (!Array.isArray(v) && Object.getPrototypeOf(v) !== Object.prototype) return; const K = Object.keys(v); for (let i = 0; i < K.length && i < 32; i++){ const x = v[K[i]]; if (isPic(x)) C.release(x); } };      // (plain records and lists only: never a DOM object's getters)
/* the app put away (main.js, visibilitychange): the screen's chip gives back what is not on the last frame (Chip.sleep) */
export function gpuSleep(){ const C = MAIN.chip; if (C && !C.lost) C.sleep(); }

/* the shapes the chip draws itself (WebGL stage 4: lines, rings, discs, small convex fills) drawn both ways at start-up; their
   smoothed edges are the chip's own, so a pixel may differ a little, never by much. If they do, the shapes go back to the scratch
   canvas (GL.shapes false) and GPU drawing stays on */
function shapesTest(B, mk, W, H){ try {
    const draw = g => { g.fillStyle = '#102030'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.moveTo(4, 4); g.lineTo(40, 30); g.stroke();
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(240,192,96,.8)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(24, 20, 12, 8, 0, 0, Math.PI*2); g.stroke(); g.restore();
      g.fillStyle = '#80e0ff'; g.beginPath(); g.arc(12, 30, 5, 0, Math.PI*2); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createRadialGradient(36, 10, 0, 36, 10, 9); G.addColorStop(0, 'rgba(255,236,190,.8)'); G.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = G; g.fillRect(27, 1, 18, 18);
      g.lineCap = 'round'; g.strokeStyle = 'rgba(160,220,255,.7)'; g.lineWidth = 4; g.beginPath(); g.ellipse(20, 12, 10, 7, 0, .3, 2.2); g.stroke(); g.restore();
      g.fillStyle = 'rgba(7,6,10,.5)'; g.beginPath(); g.moveTo(34, 24); g.lineTo(42, 28); g.lineTo(34, 32); g.lineTo(26, 28); g.closePath(); g.fill(); };
    const a = mk(), A = a.getContext('2d'); draw(A); const da = A.getImageData(0, 0, W, H).data;
    const b = mk(), C = new BatchContext(b, 1); draw(C); const db = C.getImageData(0, 0, W, H).data; C.chip.gl.getExtension('WEBGL_lose_context')?.loseContext();
    let far = 0, sum = 0; for (let i = 0; i < da.length; i += 4){ const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])); sum += d; if (d > 72) far++; }
    GL.shapesDiff = [far, Math.round(sum/(W*H)*10)/10]; return far <= W*H*.01 && sum/(W*H) < 4; }
  catch (e){ GL.shapesDiff = String(e && e.message || e).slice(0, 120); return false; } }
/* the start-up self-test: a small scene drawn both ways (a fill, a kept picture, a glow in 'lighter', a light in
   'multiply', a path and a line on the scratch canvas, a box clip) and compared; GPU mode only when they agree */
export function selfTest(){
  try { const W = 48, H = 40, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };      // (drawlint: made once at start-up, for the self-test)
    const spr = document.createElement('canvas'); spr.width = 8; spr.height = 8; { const q = spr.getContext('2d'); q.fillStyle = '#c83'; q.fillRect(0, 0, 8, 8); q.fillStyle = 'rgba(40,200,90,.5)'; q.fillRect(2, 2, 4, 4); }      // (drawlint: made once at start-up, for the self-test)
    const scene = (g, mkL) => { g.imageSmoothingEnabled = false; g.fillStyle = '#203040'; g.fillRect(0, 0, W, H); g.drawImage(spr, 4, 4); g.drawImage(spr, 0, 0, 8, 8, 20, 4, 16, 16);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.drawImage(spr, 10, 10); g.restore();
      g.save(); g.beginPath(); g.rect(2, 22, 30, 14); g.clip(); g.fillStyle = '#e0d090'; g.beginPath(); g.arc(16, 30, 9, 0, Math.PI*2); g.fill(); g.restore();
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(36, 22); g.lineTo(46, 38); g.stroke();
      g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#8090c0'; g.fillRect(24, 0, 24, 40); g.restore();
      const l = mkL(), q = l.getContext('2d'); q.fillStyle = '#707888'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'lighter'; q.drawImage(spr, 12, 14, 16, 16);      // (a light kept apart, stage 2: drawn into, then laid in 'multiply', whole and a part of it)
      g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(l, 0, 0, W, 20, 0, 0, W, 20); g.drawImage(l, 8, 20, 30, 20, 8, 20, 30, 20); g.restore(); return q.getImageData(14, 16, 2, 2).data; };
    const a = mk(), A = a.getContext('2d', {willReadFrequently: true}), la = scene(A, mk);      // (422: in the processor's memory as the scratch canvas is: WebKit smooths an edge otherwise on each, and the two are to differ by the chip's doing alone)
    const da = A.getImageData(0, 0, W, H).data;
    const b = mk(), B = new BatchContext(b, 1); B.noShapes = true; GL.soft = softChip(B.chip.gl); const lb = scene(B, () => B.layer(W, H)); const db = B.getImageData(0, 0, W, H).data; let bad = 0;
    for (let i = 0; i < 16; i++) if (Math.abs(la[i] - lb[i]) > 3) { const gl = B.chip.gl; return `the self-test's kept light read back as ${[...lb.slice(0, 4)]}, not ${[...la.slice(0, 4)]} (GL error ${gl.getError()}, layer ${gl.checkFramebufferStatus(gl.FRAMEBUFFER)})`; }
    let at = -1; for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) > 3 || Math.abs(da[i + 1] - db[i + 1]) > 3 || Math.abs(da[i + 2] - db[i + 2]) > 3){ bad++; if (at < 0) at = i; }
    const ge = B.chip.gl.getError(), how = at < 0 ? '' : ` (first at ${at/4 % W},${Math.floor(at/4/W)}: ${[...da.slice(at, at + 4)]} drawn as ${[...db.slice(at, at + 4)]}; GL error ${ge})`;
    if (bad <= W*H*.01) GL.shapes = shapesTest(B, mk, W, H);
    B.chip.gl.getExtension('WEBGL_lose_context')?.loseContext(); return bad <= W*H*.01 ? null : `the self-test differed in ${bad} of ${W*H} pixels${how}`; }
  catch (e){ return String(e && e.message || e).slice(0, 300); } }

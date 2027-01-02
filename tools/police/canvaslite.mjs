// A small 2D canvas for running the rig (src/view/rig.js) in node, for tools/police/legs414.mjs (iq-m5-407): nearest
// sampling, affine transforms, the composite modes the rig uses; the atlas pages read from their PNGs (8-bit RGBA, not
// interlaced, as tools/art writes them). Sets globals (document, Image, ImageData): run it in a process of its own
import fs from 'fs';
import zlib from 'zlib';
import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
function png(file){ const b = fs.readFileSync(file); let p = 8, w = 0, h = 0; const idat = [];
  while (p < b.length){ const n = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); p += 12 + n;
    if (t === 'IHDR'){ w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[9] !== 6 || d[12]) throw new Error(file + ': not 8-bit RGBA'); } else if (t === 'IDAT') idat.push(d); else if (t === 'IEND') break; }
  const raw = zlib.inflateSync(Buffer.concat(idat)), out = new Uint8ClampedArray(w*h*4), st = w*4; let prev = new Uint8Array(st);
  for (let y = 0; y < h; y++){ const f = raw[y*(st + 1)], row = raw.subarray(y*(st + 1) + 1, (y + 1)*(st + 1)), cur = new Uint8Array(st);
    for (let i = 0; i < st; i++){ const a = i >= 4 ? cur[i - 4] : 0, up = prev[i], c = i >= 4 ? prev[i - 4] : 0; let v = row[i];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1; else if (f === 4){ const q = a + up - c, pa = Math.abs(q - a), pb = Math.abs(q - up), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      cur[i] = v & 255; }
    out.set(cur, y*st); prev = cur; }
  return {w, h, data: out}; }
class ImageData { constructor(a, b, c){ if (a instanceof Uint8ClampedArray){ this.data = a; this.width = b; this.height = c; } else { this.width = a; this.height = b; this.data = new Uint8ClampedArray(a*b*4); } } }
globalThis.ImageData = ImageData;
function col(s){ if (typeof s !== 'string') return [0, 0, 0, 255]; s = s.trim();
  if (s[0] === '#'){ let h = s.slice(1); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255, h.length === 8 ? parseInt(h.slice(6), 16) : 255]; }
  const m = s.match(/rgba?\(([^)]*)\)/); if (m){ const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], Math.round((p[3] == null ? 1 : p[3])*255)]; }
  return [0, 0, 0, 255]; }
const mul = (A, B) => [A[0]*B[0] + A[2]*B[1], A[1]*B[0] + A[3]*B[1], A[0]*B[2] + A[2]*B[3], A[1]*B[2] + A[3]*B[3], A[0]*B[4] + A[2]*B[5] + A[4], A[1]*B[4] + A[3]*B[5] + A[5]];
function blend(d, j, r, g, b, a, op, ga){
  a = a*ga; if (op === 'copy'){ d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = a; return; }
  if (op === 'source-in'){ const da = d[j + 3]/255; d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = a*da; return; }
  if (op === 'source-atop'){ const sa = a/255; if (!d[j + 3]) return; d[j] = r*sa + d[j]*(1 - sa); d[j + 1] = g*sa + d[j + 1]*(1 - sa); d[j + 2] = b*sa + d[j + 2]*(1 - sa); return; }
  if (op === 'destination-out'){ d[j + 3] = d[j + 3]*(1 - a/255); return; }
  if (op === 'destination-in'){ d[j + 3] = d[j + 3]*(a/255); return; }
  if (op === 'multiply'){ const sa = a/255; d[j] *= 1 - sa + sa*r/255; d[j + 1] *= 1 - sa + sa*g/255; d[j + 2] *= 1 - sa + sa*b/255; return; }
  if (op === 'lighter'){ const sa = a/255; d[j] += r*sa; d[j + 1] += g*sa; d[j + 2] += b*sa; d[j + 3] = Math.max(d[j + 3], a); return; }
  const sa = a/255, da = d[j + 3]/255, ra = sa + da*(1 - sa); if (ra <= 0) return;
  d[j] = (r*sa + d[j]*da*(1 - sa))/ra; d[j + 1] = (g*sa + d[j + 1]*da*(1 - sa))/ra; d[j + 2] = (b*sa + d[j + 2]*da*(1 - sa))/ra; d[j + 3] = ra*255; }
class Ctx {
  constructor(c){ this.canvas = c; this.T = [1, 0, 0, 1, 0, 0]; this.st = []; this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; this.fillStyle = '#000'; this.strokeStyle = '#000'; this.imageSmoothingEnabled = false; this.lineWidth = 1; this.font = ''; this.textAlign = 'left'; this.calls = 0; }
  save(){ this.st.push([this.T.slice(), this.globalAlpha, this.globalCompositeOperation, this.fillStyle]); }
  restore(){ const s = this.st.pop(); if (s) [this.T, this.globalAlpha, this.globalCompositeOperation, this.fillStyle] = s; }
  setTransform(a, b, c, d, e, f){ this.T = [a, b, c, d, e, f]; } resetTransform(){ this.T = [1, 0, 0, 1, 0, 0]; }
  getTransform(){ const [a, b, c, d, e, f] = this.T; return {a, b, c, d, e, f}; }
  translate(x, y){ this.T = mul(this.T, [1, 0, 0, 1, x, y]); } scale(x, y){ this.T = mul(this.T, [x, 0, 0, y, 0, 0]); }
  rotate(r){ const c = Math.cos(r), s = Math.sin(r); this.T = mul(this.T, [c, s, -s, c, 0, 0]); }
  createImageData(w, h){ return new ImageData(w, h); }
  getImageData(x, y, w, h){ const o = new ImageData(w, h), C = this.canvas; for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++){ const sx = x + xx, sy = y + yy; if (sx < 0 || sy < 0 || sx >= C.width || sy >= C.height) continue; const i = (sy*C.width + sx)*4, j = (yy*w + xx)*4; for (let k = 0; k < 4; k++) o.data[j + k] = C.data[i + k]; } return o; }
  putImageData(D, dx, dy, x0 = 0, y0 = 0, w = D.width, h = D.height){ const C = this.canvas; for (let yy = y0; yy < y0 + h; yy++) for (let xx = x0; xx < x0 + w; xx++){ const tx = dx + xx, ty = dy + yy; if (tx < 0 || ty < 0 || tx >= C.width || ty >= C.height || xx < 0 || yy < 0 || xx >= D.width || yy >= D.height) continue; const i = (yy*D.width + xx)*4, j = (ty*C.width + tx)*4; for (let k = 0; k < 4; k++) C.data[j + k] = D.data[i + k]; } }
  clearRect(x, y, w, h){ const C = this.canvas, [a, , , d, e, f] = this.T; const X0 = Math.round(a*x + e), Y0 = Math.round(d*y + f); for (let yy = Math.max(0, Y0); yy < Math.min(C.height, Y0 + h*d); yy++) for (let xx = Math.max(0, X0); xx < Math.min(C.width, X0 + w*a); xx++){ const j = (yy*C.width + xx)*4; C.data[j] = C.data[j + 1] = C.data[j + 2] = C.data[j + 3] = 0; } }
  fillRect(x, y, w, h){ const C = this.canvas, [a, b, c, d, e, f] = this.T, [r, g, bb, al] = col(this.fillStyle);
    const xs = [a*x + c*y + e, a*(x + w) + c*y + e, a*x + c*(y + h) + e, a*(x + w) + c*(y + h) + e], ys = [b*x + d*y + f, b*(x + w) + d*y + f, b*x + d*(y + h) + f, b*(x + w) + d*(y + h) + f];
    const X0 = Math.max(0, Math.round(Math.min(...xs))), X1 = Math.min(C.width, Math.round(Math.max(...xs))), Y0 = Math.max(0, Math.round(Math.min(...ys))), Y1 = Math.min(C.height, Math.round(Math.max(...ys)));
    for (let yy = Y0; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++) blend(C.data, (yy*C.width + xx)*4, r, g, bb, al, this.globalCompositeOperation, this.globalAlpha); }
  drawImage(img, ...A){ this.calls++; let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw, dh;
    if (A.length === 2){ [dx, dy] = A; dw = sw; dh = sh; } else if (A.length === 4){ [dx, dy, dw, dh] = A; } else { [sx, sy, sw, sh, dx, dy, dw, dh] = A; }
    if (!img.data || dw === 0 || dh === 0) return; const C = this.canvas, T = this.T, det = T[0]*T[3] - T[1]*T[2]; if (!det) return;
    const cs = [[dx, dy], [dx + dw, dy], [dx, dy + dh], [dx + dw, dy + dh]].map(([x, y]) => [T[0]*x + T[2]*y + T[4], T[1]*x + T[3]*y + T[5]]);
    const X0 = Math.max(0, Math.floor(Math.min(...cs.map(p => p[0])))), X1 = Math.min(C.width, Math.ceil(Math.max(...cs.map(p => p[0])))), Y0 = Math.max(0, Math.floor(Math.min(...cs.map(p => p[1])))), Y1 = Math.min(C.height, Math.ceil(Math.max(...cs.map(p => p[1]))));
    const I = [T[3]/det, -T[1]/det, -T[2]/det, T[0]/det, (T[2]*T[5] - T[3]*T[4])/det, (T[1]*T[4] - T[0]*T[5])/det], D = img.data, W = img.width, op = this.globalCompositeOperation, ga = this.globalAlpha;
    for (let yy = Y0; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++){ const px = xx + .5, py = yy + .5, ux = I[0]*px + I[2]*py + I[4], uy = I[1]*px + I[3]*py + I[5];
      const u = (ux - dx)/dw, v = (uy - dy)/dh; if (u < 0 || v < 0 || u >= 1 || v >= 1) continue; const tx = Math.floor(sx + u*sw), ty = Math.floor(sy + v*sh); if (tx < 0 || ty < 0 || tx >= W || ty >= img.height) continue;
      const i = (ty*W + tx)*4; if (!D[i + 3] && op === 'source-over') continue; blend(C.data, (yy*C.width + xx)*4, D[i], D[i + 1], D[i + 2], D[i + 3], op, ga); } }
  beginPath(){} moveTo(){} lineTo(){} stroke(){} fill(){} arc(){} ellipse(){} closePath(){} rect(){} clip(){} fillText(){} strokeText(){} measureText(){ return {width: 0}; }
  createLinearGradient(){ return {addColorStop(){}}; } createRadialGradient(){ return {addColorStop(){}}; }
}
class Canvas { constructor(){ this._w = 1; this._h = 1; this.data = new Uint8ClampedArray(4); this.style = {}; }
  get width(){ return this._w; } set width(v){ this._w = v; this.data = new Uint8ClampedArray(this._w*this._h*4); }
  get height(){ return this._h; } set height(v){ this._h = v; this.data = new Uint8ClampedArray(this._w*this._h*4); }
  getContext(){ return this.ctx || (this.ctx = new Ctx(this)); } }
globalThis.Canvas = Canvas;
globalThis.Image = class { constructor(){ this.width = 0; this.height = 0; this.data = null; }
  set src(v){ const f = path.join(ROOT, String(v).split('?')[0]); if (/^assets\/(atlas2?|legend)\.png/.test(String(v)) && fs.existsSync(f)){ const P = png(f); this.width = P.w; this.height = P.h; this.data = P.data; setTimeout(() => this.onload && this.onload(), 0); } else setTimeout(() => this.onerror && this.onerror(), 0); }
  get src(){ return ''; } get complete(){ return !!this.data; } };      // (complete once loaded, as a browser's own)
globalThis.document = {createElement: t => t === 'canvas' ? new Canvas() : {style: {}, getContext(){ return new Ctx(new Canvas()); }, appendChild(){}, addEventListener(){}}, addEventListener(){}, querySelector(){ return null; }, querySelectorAll(){ return []; }, getElementById(){ return null; }, body: {appendChild(){}, classList: {add(){}, remove(){}}}, documentElement: {style: {}, classList: {add(){}, remove(){}}}};
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.localStorage = {getItem(){ return null; }, setItem(){}, removeItem(){}};
globalThis.requestAnimationFrame = () => 0; globalThis.matchMedia = () => ({matches: false, addEventListener(){}}); globalThis.OffscreenCanvas = undefined;
export { Canvas, ImageData };

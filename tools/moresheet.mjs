// A contact sheet of 3D props without a browser (twice the art, 15 Dec: the cloud machines can't fetch one): every id
// in its four facings, painted by view/propart.js art() onto a stand-in canvas, at 3x, beside a 25 px hero's height bar.
// Usage: node tools/moresheet.mjs <out.png> id[@look],id2,...   (ids: a zone's table, e.g. "zone:hall", or "more" for all)
import fs from 'fs';
import zlib from 'zlib';
class Ctx { constructor(c){ this.c = c; } createImageData(w, h){ return {width: w, height: h, data: new Uint8ClampedArray(w*h*4)}; }
  putImageData(im, x, y){ const c = this.c; for (let j = 0; j < im.height; j++) for (let i = 0; i < im.width; i++){ const X = i + x, Y = j + y; if (X < 0 || Y < 0 || X >= c.width || Y >= c.height) continue; const s = (j*im.width + i)*4, d = (Y*c.width + X)*4; for (let k = 0; k < 4; k++) c.data[d + k] = im.data[s + k]; } }
  getImageData(x, y, w, h){ const im = this.createImageData(w, h), c = this.c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ const s = ((j + y)*c.width + i + x)*4, d = (j*w + i)*4; for (let k = 0; k < 4; k++) im.data[d + k] = c.data[s + k] || 0; } return im; }
  drawImage(){} fillRect(){} clearRect(){} save(){} restore(){} translate(){} scale(){} beginPath(){} fill(){} stroke(){} }
class Canvas { constructor(){ this._w = 0; this._h = 0; this.data = new Uint8ClampedArray(0); }
  get width(){ return this._w; } set width(v){ this._w = v; this.data = new Uint8ClampedArray(this._w*this._h*4); }
  get height(){ return this._h; } set height(v){ this._h = v; this.data = new Uint8ClampedArray(this._w*this._h*4); }
  getContext(){ return this.ctx || (this.ctx = new Ctx(this)); } }
globalThis.document = {createElement: () => new Canvas(), querySelector: () => null, addEventListener(){}, body: {}};
globalThis.window = globalThis.window || {addEventListener(){}, devicePixelRatio: 1};
globalThis.localStorage = globalThis.localStorage || {getItem: () => null, setItem(){}};
const [OUT = '/tmp/more.png', LIST = 'more'] = process.argv.slice(2);
const P = await import('../src/view/propart.js'), C = await import('../src/world/catalogue.js'), M = await import('../src/world/more/index.js');
let ids = LIST === 'more' ? M.MORE_IDS : LIST.startsWith('zone:') ? M.MORE_IDS.filter(id => (M.MORE[id].zones || []).includes(LIST.slice(5))) : LIST.split(',');
const S = 3, cells = ids.map(id => [0, 1, 2, 3].map(r => { const [t, lk] = id.split('@'); return P.art(t, C.faced(+(lk || 0), r)); }));
const cw = Math.max(40, ...cells.flat().map(A => A.cv.width)) + 8, ch = Math.max(40, ...cells.flat().map(A => A.cv.height)) + 14;
const cols = 2, W = cols*(4*cw + 10)*S, H = Math.ceil(ids.length/cols)*ch*S, px = new Uint8Array(W*H*4);
const put = (x, y, r, g, b) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const d = (y*W + x)*4; px[d] = r; px[d + 1] = g; px[d + 2] = b; px[d + 3] = 255; };
const blend = (x, y, r, g, b, a) => { if (x < 0 || y < 0 || x >= W || y >= H || !a) return; const d = (y*W + x)*4, f = a/255; px[d] = px[d]*(1 - f) + r*f; px[d + 1] = px[d + 1]*(1 - f) + g*f; px[d + 2] = px[d + 2]*(1 - f) + b*f; };
ids.forEach((id, i) => { const X0 = (i % cols)*(4*cw + 10)*S, Y0 = Math.floor(i/cols)*ch*S, bg = i % 2 ? [148, 164, 130] : [200, 208, 214];
  for (let y = 0; y < ch*S; y++) for (let x = 0; x < (4*cw + 10)*S; x++) put(X0 + x, Y0 + y, ...bg);
  for (let y = 0; y < 25*S; y++) for (let x = 0; x < 2*S; x++) put(X0 + 2*S + x, Y0 + (ch - 4 - 25)*S + y, 200, 40, 40);      // a hero's height
  cells[i].forEach((A, r) => { const x0 = X0 + (6 + r*cw)*S, y0 = Y0 + (ch - A.cv.height - 4)*S;
    if (A.sh){ const s = A.sh.cv; for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++){ const a = s.data[(y*s.width + x)*4 + 3]; if (a) for (let u = 0; u < S; u++) for (let w = 0; w < S; w++) blend(x0 + (x + (A.sh.ox - A.ox))*S + w, y0 + (y + (A.sh.oy - A.oy))*S + u, 20, 16, 34, a*.45); } }
    const c = A.cv; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++){ const d = (y*c.width + x)*4; if (c.data[d + 3]) for (let u = 0; u < S; u++) for (let w = 0; w < S; w++) blend(x0 + x*S + w, y0 + y*S + u, c.data[d], c.data[d + 1], c.data[d + 2], c.data[d + 3]); } }); });
const crc = (b) => { let c, t = crc.t || (crc.t = Array.from({length: 256}, (_, n) => { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; })); c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const raw = Buffer.alloc((W*4 + 1)*H); for (let y = 0; y < H; y++){ raw[y*(W*4 + 1)] = 0; Buffer.from(px.buffer, y*W*4, W*4).copy(raw, y*(W*4 + 1) + 1); }
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
fs.writeFileSync(OUT, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('wrote', OUT, ids.length, 'pieces (a red bar is a hero, 175 cm)');

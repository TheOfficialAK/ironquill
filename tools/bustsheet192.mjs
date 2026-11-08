// A contact sheet of the portrait rig (iq-m5-185): busts across looks and garbs, every expression, a blink, a breath,
// speaking, and both facings, at 1x and enlarged. node tools/bustsheet192.mjs <out.png> [scale]
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { paintBust, specOf, EXPRS, BUST_W, BUST_H } from '../src/view/bustrig.js';
import { lookOf } from '../src/view/herolook.js';
export function png(w, h, rgba){ const crc = b => { let c = ~0; for (const x of b){ c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const raw = Buffer.alloc((w*4 + 1)*h); for (let y = 0; y < h; y++){ raw[y*(w*4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y*w*4, w*4).copy(raw, y*(w*4 + 1) + 1); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]); }
export const SAMPLE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Hesta Marl', 'cleric'], ['Tobin Ashe', 'rogue'], ['Kestrel Vane', 'warlock'], ['Garrick Hode', 'knight'], ['Linnet Fay', 'bard'],
  ['Osric Dale', 'tf_merchant'], ['Maren Holt', 'tf_wench'], ['Ulf Brask', 'tf_smith'], ['Agnes Wold', 'tf_nun'], ['Piet Crane', 'tf_guard_b'], ['Edda Rusk', 'tf_fishwife'], ['Old Fenn', 'tf_elder'], ['Hal Dunn', 'tf_farmer'], ['Ida Pell', 'tf_noble_f']];
const CLS = new Set(['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'rogue', 'warlock', 'knight', 'bard']);
export function sampleSpec(name, garb){ return specOf(lookOf(name, CLS.has(garb) ? garb : null), garb, garb === 'tf_elder' ? {} : {}); }
if (process.argv[1] && process.argv[1].endsWith('bustsheet192.mjs')){
  const out = process.argv[2] || 'busts.png', S = +process.argv[3] || 3, cols = EXPRS.length + 4, pad = 2, cw = BUST_W + pad, ch = BUST_H + pad;
  const W = cols*cw*S, H = SAMPLE.length*ch*S, img = new Uint8ClampedArray(W*H*4);
  for (let i = 0; i < W*H; i++){ img[i*4] = 40; img[i*4 + 1] = 36; img[i*4 + 2] = 54; img[i*4 + 3] = 255; }
  SAMPLE.forEach(([nm, gb], r) => { const s = sampleSpec(nm, gb), frames = EXPRS.map(e => ({expr: e})).concat([{blink: 1}, {breath: 1}, {open: 1, expr: 'smile'}, {dir: -1}]);
    frames.forEach((f, c) => { const B = paintBust(s, f); for (let y = 0; y < BUST_H; y++) for (let x = 0; x < BUST_W; x++){ const j = (y*BUST_W + x)*4; if (!B.d[j + 3]) continue;
      for (let a = 0; a < S; a++) for (let b = 0; b < S; b++){ const X = (c*cw + x)*S + b, Y = (r*ch + y)*S + a, i = (Y*W + X)*4; img[i] = B.d[j]; img[i + 1] = B.d[j + 1]; img[i + 2] = B.d[j + 2]; } } }); });
  writeFileSync(out, png(W, H, img)); console.log('wrote', out, W + 'x' + H); }

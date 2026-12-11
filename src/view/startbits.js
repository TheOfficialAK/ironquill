/* The start page's shared painting helpers for the scenes drawn from the real game (iq-m5-399s; the user, 11 Dec: "it
   should be relation to whats happening in-game for real" and "the paved path to the castle thingy is not realy how our
   guild hall looks"): ramps, dressed masonry in courses, flagstones, a banded sky, stars, and a canvas stamped into a Buf.
   View only. */
import * as K from './startkit.js';
import { lightAt, stepOf, rampFor, pick, halo } from './startpix.js';
export { K };
export const { Buf, Mask, hex, mix, hash, vnoise, fbm, bayer, dot, box, flame, softLight } = K;
export { lightAt, stepOf, rampFor, pick, halo };
export const SW = 144, SH = 320;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const DARK = [14, 11, 22];
export const LR = {
  warm: ['#e6b98c', '#bf8a68', '#93644f', '#674646', '#45313d', '#2a202e', '#17121e'],
  mid: ['#a49aa6', '#80778a', '#5f586e', '#443f55', '#2f2b40', '#1f1c2d', '#13111d'],
  cold: ['#b0e6dc', '#78b2b2', '#4f8290', '#385c70', '#28405a', '#1b2a42', '#11182a']};
export const MOON = {warm: LR.warm, mid: LR.mid, cold: ['#c8d6f0', '#98a8d0', '#7080ac', '#505c88', '#384268', '#252c4a', '#151a30']};
export const IRON = ['#c8ccd8', '#9498ac', '#6c6f86', '#4c4e66', '#34354a', '#232436', '#161724'];
export const WOOD = ['#d8a874', '#b07e54', '#8a5e40', '#664432', '#463028', '#2c1e1e', '#181014'];
export const SLATE = ['#a8b4d0', '#7e8cb0', '#5e6a90', '#465070', '#323a56', '#22283e', '#141828'];
export const MOSS = ['#8aa868', '#647e4c', '#47603c', '#33452e', '#232f22', '#171e18', '#0f1410'];
export const GRASS_D = ['#d8d070', '#a8b454', '#7c9444', '#587238', '#3e542e', '#283a24', '#16221a'];
/* paint the pixels of a region (inside(x,y)) as dressed blocks: blockOf(x,y) names the block; light(x,y) -> [w, c] */
export function masonry(B, x0, y0, x1, y1, inside, blockOf, light, R, o = {}){
  const blk = new Map(), gain = o.gain || 1.05, wear = o.wear ?? .3;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++){ if (!inside(x, y)) continue; const id = blockOf(x, y); let b = blk.get(id);
    if (!b){ let sx = 0, sy = 0, n = 0; for (let yy = y; yy < Math.min(y1, y + 14); yy++) for (let xx = x - 10; xx < x + 10; xx++) if (inside(xx, yy) && blockOf(xx, yy) === id){ sx += xx; sy += yy; n++; }
      const [w, c] = light(sx/n, sy/n, id); const hh = hash(String(id).length*7 + (String(id).charCodeAt(0) || 0), String(id).charCodeAt(String(id).length - 1) || 0, 5);
      b = {i: clamp(stepOf((w + c)*gain) - (o.bias || 1) + (hh < wear ? 1 : 0), 0, 5), w, c}; blk.set(id, b); }
    let i = b.i; const same = (xx, yy) => inside(xx, yy) && blockOf(xx, yy) === id;
    if (!same(x + 1, y) || !same(x, y + 1)) i += 2; else if (!same(x - 1, y) || !same(x, y - 1)) i--; else if (hash(x, y, 13) < .05) i++;
    if (o.tone) i += o.tone(x, y, i);
    B.set(x, y, pick(o.ramp ? o.ramp(x, y, b) : rampFor(R, b.w, b.c, x, y), clamp(i, 0, 6))); } }
/* courses of blocks: rows h high, blocks w wide, every other row shifted; id string */
export const courses = (h, w, ox = 0, oy = 0, salt = 0) => (x, y) => { const r = Math.floor((y - oy)/h), sh = (r % 2) ? Math.floor(w/2) : 0, jit = Math.floor(hash(r, salt, 77)*3); return r + ':' + Math.floor((x - ox + sh + jit)/w); };
/* flagstones in rows growing towards the viewer */
export function flags(G, seed = 41){ const rows = []; let y = G, h = 5; while (y < SH){ rows.push({y0: y, h}); y += h; h += 1; }
  const cells = rows.map((R, ri) => { const L = []; let x = -Math.round(hash(ri, 0, seed)*14); while (x < SW){ const w = Math.max(6, Math.round((12 + ri*2.6)*(.7 + .6*hash(ri, x, seed + 2)))); L.push({x0: x, x1: x + w, y0: R.y0, cx: x + w/2, cy: R.y0 + R.h/2, v: hash(ri, x, seed + 4) < .3 ? 1 : 0, crack: hash(ri, x, seed + 6) < .15 ? (hash(ri, x, seed + 7) - .5) : 0}); x += w; } return L; });
  return {at(x, y){ let ri = rows.length - 1; for (let k = 0; k < rows.length; k++) if (y < rows[k].y0 + rows[k].h){ ri = k; break; } const L = cells[ri]; for (const f of L) if (x < f.x1) return f; return L[L.length - 1]; }}; }
export function paintFlags(B, G, y1, light, R, gain = 1.2, seed = 41){ const FL = flags(G, seed);
  for (let y = G; y < y1; y++) for (let x = 0; x < SW; x++){ const f = FL.at(x, y), [w, c] = light(f.cx, f.cy);
    let i = stepOf((w + c)*gain) + f.v; if (y === f.y0 || x === f.x0) i += 2; else if (y === f.y0 + 1) i--; else if (hash(x, y, 31) < .05) i++;
    if (f.crack && Math.abs(x - f.x0 - (f.x1 - f.x0)*.5 - f.crack*(y - f.y0)) < .6 && y > f.y0 + 1) i += 2;
    const moss = (y === f.y0 || x === f.x0) && fbm(x*.1, y*.1, 33, 2) > .62;
    B.set(x, y, pick(moss ? MOSS : rampFor(R, w, c, x, y), clamp(i, 0, 6))); } }
/* a banded sky, dithered between its bands */
export function sky(B, y0, y1, cols){ K.skyBands(B, y0, y1, cols); }
/* stars: deterministic, a few bright with a cross */
export function stars(B, y1, n, seed, t = 0){ for (let k = 0; k < n; k++){ const x = Math.floor(hash(k, 1, seed)*SW), y = Math.floor(Math.pow(hash(k, 2, seed), 1.4)*y1), b = hash(k, 3, seed), tw = .6 + .4*Math.sin(t*2 + k);
  const c = b > .92 ? [255, 250, 230] : b > .6 ? [200, 210, 240] : [140, 150, 196]; B.set(x, y, c, b > .6 ? tw : .7*tw);
  if (b > .97){ for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) B.set(x + dx, y + dy, [170, 180, 230], .5*tw); } } }
/* draw a canvas into a Buf (alpha over) */
export function stamp(B, c, x0, y0, a = 1){ const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height);
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++){ const i = (y*c.width + x)*4; if (im.data[i + 3]) B.set(x0 + x, y0 + y, [im.data[i], im.data[i + 1], im.data[i + 2]], im.data[i + 3]/255*a); } }
/* draw on a Buf through a canvas-like g: the live bits drawn once for a still */

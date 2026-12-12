/* The fen's and the Cinder Reach's working country past a road scene's edge (iq-m5-209; the user's answer (9) of 11 Nov:
   "dress the fen (Gloamfen) and the Cinder Reach, still the barest ground ... in road scenes in those countries").
   A road scene is a piece of the road cut out to be played on; the country runs on past its edge (view/margin.js). Out on
   that margin, never on a cell the scene is played on: in the fen, a peat bank with its turves footed to dry and its
   stacks, a withy fence along a patch of dry ground; in the Cinder Reach, the old workings (a spoil heap, an old slag tip,
   an adit in its hump of rock, a fallen headframe over its shaft). Kept off the way the road and a stream run on out of
   the scene, and apart from each other; margin trees keep clear of them (view/margin.js). Seeded by the scene's own shape
   (as the margin is), no random numbers; drawn with the scene's own 3D things (d.vobjs, main.js), so nothing in the sim
   reads them: no cell is blocked and nobody walks there. */
import { hashSeed } from '../sim/rng.js';
import { footOf } from './catalogue.js';

export const SCENEDRESS209 = {on: true, max: 7, ring: [2, 8]};
const SKIP = new Set(['gallery', 'lists', 'oval', 'gullrock', 'hunt', 'bivouac']);
export const countryKind = d => d.under || d.sea || SKIP.has(d.map) ? null : d.rock === 'ash' ? 'ash' : d.region === 'gloamfen' || d.map === 'fen' ? 'fen' : null;

export function countryDress(d){
  const kind = SCENEDRESS209.on && d && d.kind === 'scene' ? countryKind(d) : null; if (!kind) return [];
  const W = d.W, H = d.H, sd = (W*31 + H*7 + (d.map || '').length) | 0, out = [], taken = new Set(), [R0, R1] = SCENEDRESS209.ring;
  const inMap = (c, r) => c >= 0 && r >= 0 && c < W && r < H;
  // the way the road runs on out at the scene's two ends (along x, about the middle row), and a stream at its top and foot
  const onWay = (c, r) => (c < 0 || c >= W) && Math.abs(r - H/2) < 6 || (r < 0 || r >= H) && Math.abs(c - W/2) < 7;
  const fits = (type, c, r, v, m) => { const [w, h] = footOf(type, v); for (let y = r - m; y < r + h + m; y++) for (let x = c - m; x < c + w + m; x++){ if (inMap(x, y) || taken.has(x*4096 + y) || onWay(x, y)) return false;
      const away = Math.max(-x, -y, x - W + 1, y - H + 1); if (away < R0 || away > R1) return false; } return true; };
  const put = (type, c, r, v, m = 1) => { if (!fits(type, c, r, v, m)) return false;      // (m: the clear cells kept round it; a group's own pieces stand close, m 0)
 const [w, h] = footOf(type, v); for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) taken.add(x*4096 + y);
    out.push({type, x: c, y: r, w, h, v, low: false, view: true, margin: true}); return true; };
  const G = 6, h = (...a) => hashSeed('sd209', sd, ...a);
  for (let r = -R1; r < H + R1 && out.length < SCENEDRESS209.max; r += G) for (let c = -R1; c < W + R1 && out.length < SCENEDRESS209.max; c += G){
    const q = h(c, r) % 100, x = c + h(c, r, 1) % 3, y = r + h(c, r, 2) % 3; if (q > (kind === 'fen' ? 60 : 46)) continue;
    if (kind === 'fen'){
      if (q < 32){ if (put('peatbank', x, y + 1, h(c, r, 3) % 2)){ put('peatstack', x, y - 1, h(c, r, 4) % 4, 0); put('peatstack', x + 1, y - 1, h(c, r, 5) % 4, 0); } }
      else { const ax = h(c, r, 3) % 2; let n = 0; for (let k = 0; k < 4; k++) if (put('withyfence', x + (ax ? 0 : k), y + (ax ? k : 0), ax ? 4 : 0, k ? 0 : 1)) n++; } }
    else { const t = q % 4, v = h(c, r, 3) % 4;
      if (t === 0){ if (put('spoilheap', x, y, v)) put('spoilheap', x + 2, y + 1, (v + 1) % 4, 0); }
      else if (t === 1) put('slagheap', x, y, v); else if (t === 2){ if (put('oldadit', x, y, 0)) put('spoilheap', x, y + 2, v, 0); } else { if (put('fallenframe', x, y, 0)) put('spoilheap', x + 2, y, v, 0); } } }
  return out;
}

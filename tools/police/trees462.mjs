/* Trees that grow where they stand (gfx/firart.js, gfx/leafart.js, view/treesway.js; the owner, 29 Dec: "these trees look
   sticker"). Every painted fir and leaf tree: lit from the left and darker on its right, broken at its edge (never the
   straight side of a triangle), no pale rim round a tree with no snow on it, white on it where snow lies, its foot in the
   ground; no two looks of a kind alike and no two neighbours the same; still with no wind. The canary: the old flat
   triangle on a post must be caught. */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
globalThis.Image = globalThis.Image || class { set src(v){} addEventListener(){} };
const FILE = 'src/gfx/firart.js', lum = (p, i) => p[i]*.3 + p[i + 1]*.59 + p[i + 2]*.11;
/* what is wrong with one picture ({w, h, ax, px}) */
export function faults(P, {snow, leafy}){ const {w, h, ax, px} = P, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[(y*w + x)*4 + 3] > 0, out = []; let l = 0, ln = 0, r = 0, rn = 0, rim = 0, rimN = 0, white = 0, n = 0, steps = 0, rows = 0, was = null;
  for (let y = 0; y < h; y++){ let x0 = -1; for (let x = 0; x < w; x++) if (on(x, y)){ const v = lum(px, (y*w + x)*4); n++; if (x0 < 0) x0 = x; if (v > 205) white++; if (y < h*.8){ if (x < ax - 1){ l += v; ln++; } else if (x > ax + 1){ r += v; rn++; } }
      if (y < h*.85 && (!on(x - 1, y) || !on(x + 1, y))){ rimN++; const i = (y*w + x)*4; if (v > 165 && Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]) < 60) rim++; } }
    if (x0 >= 0 && y < h*.85){ if (was != null){ rows++; if (Math.abs(x0 - was) > 1) steps++; } was = x0; } }
  if (leafy && l/ln < r/rn*1.04) out.push('as light on its shaded side as on its lit one'); if (leafy && steps < rows*.12) out.push('smooth sided, like a cut-out');
  if (snow === false && rim > rimN*.12) out.push('a pale rim round it'); if (snow && white < n*.03) out.push('no snow on it'); return out; }
export async function world(){ const out = [], bad = (m, f = FILE) => out.push(F('error', 'world', m, f)), A = await imp(FILE), L = await imp('src/gfx/leafart.js'), T = await imp('src/view/treesway.js'), seen = new Map();
  const one = (name, P, o) => { for (const m of faults(P, o)) bad(`${name}: ${m}.`); const k = P.w + ':' + Buffer.from(P.px.buffer, P.px.byteOffset, P.px.length).toString('base64'); if (seen.has(k)) bad(`${name} and ${seen.get(k)} are the same picture.`); seen.set(k, name); };
  for (let q = 0; q < A.FIRS.length; q++) for (const s of [false, true]) one(A.firName(q, s), L.cropped(...(P => [P.px || P, A.FIR_W, A.FIR_H, A.FIR_AX, A.FIR_AY])(A.paintFir(q, s))), {snow: s, leafy: !A.FIRS[q].with});
  const bare = /birchbare|dead|charred/; for (const [n, kind, k, s] of L.LEAF_SHEET) for (let q = 0; q < k; q++) one(L.leafName(n, q, !!s), L.paintLeaf(kind, q, !!s), {snow: !!s || /birch/.test(kind) ? null : false, leafy: !s && !bare.test(kind) && kind !== 'birch'});
  const d = {W: 40, H: 40}; let same = 0, all = 0; const {META} = await imp('src/gfx/draw.js'); const own = A.FIRS.map((f, q) => A.firName(q)).filter(k => !META[k]); for (const k of own) META[k] = [0, 0, 1, 1];
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++){ const a = T.treeName('f_pine', d, x, y); if (META[a]) for (const [i, j] of [[1, 0], [0, 1]]){ all++; if (T.treeName('f_pine', d, x + i, y + j) === a) same++; } } for (const k of own) delete META[k];
  if (!all || same > all*.02) bad(`${same} of ${all} neighbouring firs are the same tree.`, 'src/view/treesway.js');
  { const look = 'f_autumn', n = L.LEAF_LOOKS[look][0], mine = Array.from({length: n}, (_, q) => L.leafName(look, q)).filter(k => !META[k]); for (const k of mine) META[k] = [0, 0, 1, 1]; let twin = 0, of = 0;
    for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) for (const [i, j] of [[1, 1], [1, 0], [0, 1]]){ of++; if (T.treeName(look, d, x, y) === T.treeName(look, d, x + i, y + j)) twin++; } for (const k of mine) delete META[k];
    if (twin > of*.06) bad(`${twin} of ${of} autumn trees stand beside or behind their own twin.`, 'src/view/treesway.js'); }
  { const {setGroundSnow} = await imp('src/view/ground.js'), w = {W: 40, H: 40}; setGroundSnow(w, {lv: 1}); for (const k of ['f_rock_moss', 'f_bracken', 'f_shrooms']) if (T.treeName(k, w, 4, 7) === k) bad(`${k} stands green in the snow.`, 'src/view/treesway.js'); }
  let still = 0; for (let k = 0; k < 400; k++) if (T.gustAt(k % 20, k/20, k*.37, 0)) still++; if (still) bad('A tree leans with no wind.', 'src/view/treesway.js'); let lean = 0; for (let k = 0; k < 4000; k++) if (T.gustAt(k % 20, k/20, k*.37, .8)) lean++; if (!lean) bad('No tree ever leans in a wind.', 'src/view/treesway.js');
  return out; }
export async function canary(){ const w = 30, h = 50, px = new Uint8ClampedArray(w*h*4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const t = Math.abs(x - 15), r = y < 40 ? y*.35 : 2; if (t <= r){ const e = t > r - 1; px.set(e ? [190, 200, 180, 255] : [40, 90, 60, 255], (y*w + x)*4); } } return faults({w, h, ax: 15, px}, {snow: false, leafy: true}).length >= 3; }

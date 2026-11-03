// The realism and World Builder audit's leftovers (iq-m5-116): checks for what was fixed, so it cannot come back.
//   flames()  every fire's flame sits on its source: a sprite with a fire's light has its flame's foot on the sprite's own
//             pixels (the atlas read here), the wall torch's cup and the walls-down cresset's bowl under their flames,
//             the realm map's torch posts lit at their bracket (the user, 3 Nov: "fire still floats above its torch or
//             brazier in places")
import fs from 'fs';
import zlib from 'zlib';
import { F, ROOT, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

/* the atlas as RGBA (a plain 8-bit RGBA PNG, as tools/art writes it) */
let ATLAS = null;
export function atlas(){
  if (ATLAS) return ATLAS;
  const b = fs.readFileSync(ROOT + '/assets/atlas.png'); let p = 8, W = 0, H = 0, ct = 0; const idat = [];
  while (p < b.length){ const n = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n);
    if (t === 'IHDR'){ W = d.readUInt32BE(0); H = d.readUInt32BE(4); ct = d[9]; } else if (t === 'IDAT') idat.push(d); else if (t === 'IEND') break; p += 12 + n; }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), out = Buffer.alloc(W*H*4), row = W*bpp; let prev = Buffer.alloc(row);
  for (let y = 0; y < H; y++){ const f = raw[y*(row + 1)], line = Buffer.from(raw.subarray(y*(row + 1) + 1, (y + 1)*(row + 1)));
    for (let i = 0; i < row; i++){ const a = i >= bpp ? line[i - bpp] : 0, up = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      line[i] = (line[i] + (f === 1 ? a : f === 2 ? up : f === 3 ? (a + up) >> 1 : f === 4 ? ((pa, pb, pc) => pa <= pb && pa <= pc ? a : pb <= pc ? up : c)(Math.abs(up - c), Math.abs(a - c), Math.abs(a + up - 2*c)) : 0)) & 255; }
    for (let x = 0; x < W; x++){ const o = (y*W + x)*4; line.copy(out, o, x*bpp, x*bpp + bpp); if (bpp === 3) out[o + 3] = 255; } prev = line; }
  return (ATLAS = {W, H, px: out, alpha: (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : out[(y*W + x)*4 + 3]});
}

export async function flames(){
  const out = [], at = 'src/world/catalogue.js', CAT = await imp('src/world/catalogue.js'), { META } = await imp('src/gfx/atlas-meta.js'), A = atlas();
  // the sprites with a fire's light: each has its flame's place, and the flame's foot is on the sprite (an opaque pixel
  // within two columns of the anchor, at the foot's row or the one under it)
  const fires = Object.keys(CAT.CATALOGUE || {}).length ? Object.keys(CAT.CATALOGUE) : Object.keys(CAT.FLAME).concat(['brazier', 'f_brazier_stone', 'f_cookfire', 'campfire']);
  let n = 0;
  for (const id of [...new Set(fires)]){ const L = CAT.lightSpec(id); if (!L || L.k !== 'fire' || !META[id]) continue; n++;
    const FL = CAT.flameOf(id); if (!FL){ out.push(F('error', 'fire on its source', `${id} gives a fire's light but has no flame place (FLAME in catalogue.js): its flame would be drawn 12 pixels up whatever it is.`, at)); continue; }
    const [sx, sy, w, h, ax, ay] = META[id], fy = ay - FL.lift, px = (x, y) => { const o = ((sy + y)*A.W + sx + x)*4; return [A.px[o], A.px[o + 1], A.px[o + 2], A.px[o + 3]]; };
    // the fuel: glowing coals (orange) within two rows of the flame's foot, or a fire on the ground (a cook's fire under its pot)
    let coal = false; for (let dy = -2; dy <= 2; dy++) for (let dx = -4; dx <= 4; dx++){ const x = ax + dx, y = fy + dy; if (x < 0 || y < 0 || x >= w || y >= h) continue; const [r, g, b, a] = px(x, y); if (a > 200 && r > 180 && g > 60 && g < 200 && b < 90) coal = true; }
    if (!coal && FL.lift > 3) out.push(F('error', 'fire on its source', `${id}'s flame stands ${FL.lift} pixels above its foot, away from any coals on the sprite: it floats.`, at)); }
  // the wall torch: its flame's foot (view/world.js torchCup: 4 across, 3 down from the sprite's top-left) on the torch's cup
  { const t = META.itorch; if (t){ const [sx, sy] = t; let on = false; for (let dy = 0; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (A.alpha(sx + 4 + dx, sy + 3 + dy) > 128) on = true;
      if (!on) out.push(F('error', 'fire on its source', 'The wall torch\'s flame (view/world.js torchCup) is not on the torch\'s cup.', 'src/view/world.js')); } }
  // the walls-down cresset: the flame's foot on the bowl's rim (the cresset's bowl is drawn from y - CUT - 1 to y - CUT)
  { const src = read('src/view/world.js'), m = src.match(/function torchCup\(dc, x, y\)\{ if \(dc\.cut\) return \[[^\]]*?y \+ 8 - CUT - (\d+)\]/), c = src.match(/function cresset\(g, x, y\)\{[^}]*?Y = Math\.round\(y - CUT\)/);
    if (!m || !c || +m[1] > 1) out.push(F('error', 'fire on its source', `On a wall cut down, the torch's flame stands ${m ? m[1] : '?'} pixels above the cresset's bowl (y + 8 - CUT): it floats over it.`, 'src/view/world.js')); }
  // the realm map's torch posts: lit at the bracket's height (the post is 11 pixels, its bracket 8 up; the flame 9 up)
  { const src = read('src/view/realmart.js'), bad = [...src.matchAll(/put\(torchPost\(\), ([^;]*?)\); light\(([^)]*?)'torch'\)/g)].filter(m => +m[2].split(',')[2] !== 9);
    if (bad.length) out.push(F('error', 'fire on its source', `${bad.length} torch post${bad.length > 1 ? 's' : ''} on the realm map lit away from the bracket (the flame must stand at height 9).`, 'src/view/realmart.js')); }
  // the held torch: the flame's foot on the pitch-wrapped head (view/heldlight.js: the head's top row -8, the flame from -9)
  { const src = read('src/view/heldlight.js'), head = src.match(/P\(1, (-\d+), '#4a3424'\)/), fl = src.match(/P\(0, (-\d+), '#d84020'/);
    if (!head || !fl || +fl[1] !== +head[1] - 1) out.push(F('error', 'fire on its source', 'The held torch\'s flame does not start on its head (view/heldlight.js drawTorch).', 'src/view/heldlight.js')); }
  out.push(F('info', 'fire on its source', `Flames on their sources: ${n} sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.`, at));
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){ const r = await flames(); for (const f of r) console.log(f.sev, f.text); }

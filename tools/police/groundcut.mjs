/* GROUND-NOCUT (the art pass of 11 Dec; the user: "there should never be any environmental asset that is straight cut like
   the snow on the floor in this sample photo"): every overlay of the ground that is nature's (snow, slush, earth, moss,
   weeds, leaves, straw, ash, blood, puddles, mud, wet) is read as it is drawn, its own organic patch (view/softpatch.js,
   all six of a kind's shapes) or its atlas sprite, and held to two measures against its cell:
     - its cell's rim: how much of the cell's diamond edge it covers less how much of the band just outside it (a patch cut
       to its cell covers the whole of its edge and nothing past it; a patch that spills over its edge in lobes does not);
     - its box: how much of its own bounding box it fills (a patch drawn as a rectangle fills all of it).
   Built things on the floor (rugs, runners, a rune circle, rails, a bath's tiles, papers, coins, bones, rubble, cracks) are
   made straight and are not held to it. The canary: a cell's plain diamond and a plain square must both fail. */
import { F, ROOT } from './lib.mjs';
import { atlas } from './audit116.mjs';
export const NOCUT = {rim: .4, box: .86, minPx: 12};      // (the old snow sprites read .45 to .54; the patches .3 at most)
export const NATURE = ['d_snow0', 'd_snow1', 'd_snow2', 'd_dirt', 'd_moss', 'd_weeds', 'd_leaves', 'd_straw', 'd_ash', 'd_stain', 'd_puddle', 'd_mud', 'd_spawet'];
const imp = p => import(new URL('../../' + p, import.meta.url));

/* the measures of an RGBA image of w x h whose cell's top corner is at (tx, ty) */
export function cutMeasure(px, w, h, tx, ty){ const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[(y*w + x)*4 + 3] > 40;
  let ring = 0, on = 0, ring2 = 0, on2 = 0, n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ if (op(x, y)){ n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const u = (x - tx)/16, v = (y - ty - 8)/8, dd = Math.abs(u) + Math.abs(v);      // the cell's diamond: |u| + |v| = 1 at its edge
    if (dd > .86 && dd <= 1){ ring++; if (op(x, y)) on++; } else if (dd > 1 && dd <= 1.16){ ring2++; if (op(x, y)) on2++; } }
  const box = n ? n/((x1 - x0 + 1)*(y1 - y0 + 1)) : 0;
  return {rim: (ring ? on/ring : 0) - (ring2 ? on2/ring2 : 0), box, n}; }
const fails = m => m.n >= NOCUT.minPx && (m.rim > NOCUT.rim || m.box > NOCUT.box);

export async function world(){ const out = [], SP = await imp('src/view/softpatch.js'), { META } = await imp('src/gfx/atlas-meta.js'), A = atlas();
  for (const name of NATURE){
    if (SP.SOFT_PATCH.includes(name)){ for (let v = 0; v < 6; v++){ const m = cutMeasure(SP.patchPixels(name, v), 44, 24, 22, 4);
      if (fails(m)) out.push(F('error', 'world', `The ground's ${name} (shape ${v}) is cut to its cell: its cell's edge shows in ${Math.round(m.rim*100)}% of it and fills ${Math.round(m.box*100)}% of its box (at most ${NOCUT.rim*100}% and ${NOCUT.box*100}%).`, 'src/view/softpatch.js')); } continue; }
    const s = META[name]; if (!s){ out.push(F('error', 'world', `The ground's ${name} has no sprite and no patch.`, 'src/view/softpatch.js')); continue; }
    const [sx, sy, w, h, ax, ay] = s, px = new Uint8Array(w*h*4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const o = ((sy + y)*A.W + sx + x)*4; px.set(A.px.subarray(o, o + 4), (y*w + x)*4); }
    const m = cutMeasure(px, w, h, ax, ay);
    if (fails(m)) out.push(F('error', 'world', `The ground's ${name} is cut to its cell: its cell's edge shows in ${Math.round(m.rim*100)}% of it and fills ${Math.round(m.box*100)}% of its box (at most ${NOCUT.rim*100}% and ${NOCUT.box*100}%): draw it as a patch (view/softpatch.js).`, 'src/view/softpatch.js')); }
  // every painter of the ground's overlays draws the patch, never the sprite of a kind that has one
  const fs = await import('fs'), W = fs.readFileSync(ROOT + '/src/view/world.js', 'utf8');
  if (!/softPatch\(g, dc\.type/.test(W)) out.push(F('error', 'world', 'view/world.js no longer paints the ground\'s overlays through view/softpatch.js.', 'src/view/world.js'));
  return out; }
export function canary(){ const w = 34, h = 18, dia = new Uint8Array(w*h*4), sq = new Uint8Array(w*h*4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const u = (x - 17)/16, v = (y - 1 - 8)/8; if (Math.abs(u) + Math.abs(v) <= 1) dia[(y*w + x)*4 + 3] = 255; if (x >= 11 && x < 23 && y >= 6 && y < 12) sq[(y*w + x)*4 + 3] = 255; }
  return fails(cutMeasure(dia, w, h, 17, 1)) && fails(cutMeasure(sq, w, h, 17, 1)); }

// Tables and desks at a person's belt (iq-m5-191, agreed 1 Nov): every table- and desk-like piece has its top at .37 to
// .45 of a person (src/world/rules.js TABLE_TOP), never the chest; and the hands of whoever works or sits at it meet it.
//   sprites: the atlas's table sprites read here as the game draws them (src/gfx/tabletop.js lowers their legs when the
//            atlas loads; tableTop measures the front leg's foot to the board's underside and the board on it)
//   models:  the 3D tables' dims.top for every variant (view/propart.js MODELS), and the longtable's benches at the hip
//   users:   each table's use (src/world/uses.js USES) puts the hands within its pose's reach and near the top; a chair's
//            seat sits under a table's top by a sitter's lap (the seat at the hip, the top at the belt)
import { F, ROOT } from './lib.mjs';
import { atlas } from './audit116.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/gfx/tabletop.js';

export async function tables(){
  const out = [], R = await imp('src/world/rules.js'), TT = await imp('src/gfx/tabletop.js'), { META } = await imp('src/gfx/atlas-meta.js'),
    PA = await imp('src/view/propart.js'), U = await imp('src/world/uses.js');
  const [lo, hi] = R.TABLE_TOP || [], P = R.PERSON, eps = 1e-6, tops = {};
  if (!(lo > 0 && hi > lo)) { out.push(F('error', 'world', 'src/world/rules.js has no TABLE_TOP band.', 'src/world/rules.js')); return out; }
  // the sprites, as drawn
  const A = atlas();
  for (const id of R.TABLE_SPRITES || []){ const m = META[id]; if (!m){ out.push(F('error', 'world', `The table sprite "${id}" has no art.`, 'src/gfx/atlas-meta.js')); continue; }
    const [sx, sy, w, h] = m, px = new Uint8ClampedArray(w*h*4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const o = ((sy + y)*A.W + sx + x)*4; px.set(A.px.subarray(o, o + 4), (y*w + x)*4); }
    const was = TT.tableTop(px, w, h), L = TT.lowerRows(px, w, h, (TT.TABLE_LOWER || {})[id] || 0), T = TT.tableTop(L, w, h);
    if (!T){ out.push(F('error', 'world', `The table sprite "${id}" could not be measured.`, AT)); continue; }
    const p = T.top/P; tops[id] = p;
    if (p < lo - eps || p > hi + eps) out.push(F('error', 'world', `The table sprite "${id}" has its top at ${p.toFixed(2)} of a person (${T.top} px; as painted ${(was.top/P).toFixed(2)}); the rule is ${lo} to ${hi}, a person's belt.`, AT, 'Set its rows in TABLE_LOWER, or redraw it.'));
    if (T.foot !== was.foot) out.push(F('error', 'world', `Lowering "${id}" moved its feet off the ground it stands on.`, AT)); }
  for (const id of Object.keys(TT.TABLE_LOWER || {})) if (!(R.TABLE_SPRITES || []).includes(id)) out.push(F('warn', 'world', `"${id}" is lowered but not held to TABLE_TOP.`, 'src/world/rules.js'));
  // the 3D tables
  for (const id of R.TABLE_MODELS || []){ const mk = PA.MODELS[id]; if (!mk){ out.push(F('error', 'world', `The table model "${id}" does not exist.`, 'src/view/propart.js')); continue; }
    let worst = null;
    for (let v = 0; v < 8; v++){ const md = mk(v, 1), t = md.dims && md.dims.top; if (t == null){ out.push(F('error', 'world', `The table model "${id}" does not report its top (dims.top).`, 'src/view/propart.js')); break; }
      const p = t/P; if (worst == null || Math.abs(p - (lo + hi)/2) > Math.abs(worst - (lo + hi)/2)) worst = p;
      if (p < lo - eps || p > hi + eps){ out.push(F('error', 'world', `"${id}" (variant ${v}) has its top at ${p.toFixed(2)} of a person; the rule is ${lo} to ${hi}.`, 'src/view/propart.js')); break; }
      let hz = 0; for (const s of md.solids) if (s.bb && s.bb[5] <= t + 1e-6) hz = Math.max(hz, s.bb[5]);
      if (Math.abs(hz - t) > .01) out.push(F('warn', 'world', `"${id}" (variant ${v}) reports its top at ${t} px but its board stops at ${hz.toFixed(1)}.`, 'src/view/propart.js'));
      const st = md.dims.seat; if (st != null && (st/P < .2 || st/P > .3)) out.push(F('error', 'world', `"${id}" has its benches' seat at ${(st/P).toFixed(2)} of a person, not at the hip.`, 'src/view/propart.js')); }
    tops[id] = worst; }
  // whoever works or sits at it: the hands meet the top
  for (const id of Object.keys(tops)){ const u = U.USES[id]; if (!u){ out.push(F('warn', 'world', `"${id}" has no use: nobody works or sits at it.`, 'src/world/uses.js')); continue; }
    const RR = U.REACH[u.pose]; if (RR && (u.h < RR[0] || u.h > RR[1])) out.push(F('error', 'world', `"${id}" is worked at ${u.h}, out of the "${u.pose}" pose's reach.`, 'src/world/uses.js'));
    if (Math.abs(u.h - tops[id]) > .08) out.push(F('error', 'world', `"${id}"'s user puts their hands at ${u.h} of a person, but its top is at ${tops[id].toFixed(2)}: they would not meet it.`, 'src/world/uses.js', 'Set its USES h to its top.')); }
  { const ch = PA.MODELS.chair && PA.MODELS.chair(0, 1), seat = ch && ch.dims && ch.dims.seat;
    if (seat != null) for (const id of Object.keys(tops)){ const lap = tops[id] - seat/P; if (lap < .08 || lap > .26) out.push(F('error', 'world', `A chair's seat (${(seat/P).toFixed(2)}) sits ${lap.toFixed(2)} of a person under "${id}"'s top: a sitter's hands would not rest on it at the belt.`, 'src/view/propart.js')); } }
  out.push(F('info', 'world', 'Tables and desks at the belt: ' + Object.entries(tops).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', ') + ` (band ${lo} to ${hi}).`, AT));
  return out;
}

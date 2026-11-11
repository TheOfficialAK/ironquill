// Tables and desks at a person's belt (iq-m5-195, agreed 1 Nov): every table- and desk-like piece has its top at .37 to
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

// A dungeon's view-only dressing (iq-m5-195, view/dundress.js): floors of every kind and several grades dressed twice,
// the same both times; never on a doorway, stairs, a gate or seal, a trap, a puzzle, a chasm or bridge, a dais, a key or
// a chest; the floor itself left untouched. iq-m5-209: the standing pieces (sprites and 3D models) a cell from every
// doorway, never on a prop of the sim's nor beside a key or chest; tools/police/dundress209.mjs holds the rest of the
// standing groups' rules.
export async function dressing(){
  const out = [], DG = await imp('src/sim/dungeon.js'), DD = await imp('src/view/dundress.js'), AT2 = 'src/view/dundress.js';
  const wheres = [{kind: 'crypt', terrain: 'farm', set: 'crypt'}, {kind: 'mine', terrain: 'hills', set: 'mine'}, {kind: 'crypt', terrain: 'fen', set: 'sewer'}, {kind: 'cave', terrain: 'hills'}, {kind: 'den', terrain: 'wood'},
    {kind: 'crypt', terrain: 'wood', set: 'feyhall'}, {kind: 'crypt', terrain: 'ash', set: 'forge'}, {kind: 'crypt', terrain: 'snow', set: 'frost'}, {kind: 'tower', terrain: 'farm', set: 'fort'}, {kind: 'abbey', terrain: 'farm', set: 'temple'}];
  let floors = 0, decals = 0, stands = 0;
  for (const where of wheres) for (const grade of [1, 4, 7]){ let d;
    try { d = DG.generateFloor(9100 + grade*13 + floors, 0, {floors: 3, grade, where, sprawl: true}); } catch (e){ continue; }
    floors++; const before = JSON.stringify([d.decals.length, d.props.length]), A = DD.dungeonDress(d, where), B = JSON.stringify(A.decals) + JSON.stringify(A.props) + JSON.stringify(A.models || []);
    if (JSON.stringify([d.decals.length, d.props.length]) !== before) out.push(F('error', 'world', 'The dungeon\'s dressing changed the floor the sim plays on.', AT2));
    const standing = A.props.concat((A.models || []).flatMap(m => Array.from({length: (m.w || 1)*(m.h || 1)}, (_, j) => ({type: m.type, x: m.x + (m.w > 1 ? j : 0) + .5, y: m.y + (m.h > 1 ? j : 0) + .5}))));
    decals += A.decals.length; stands += A.props.length + (A.models || []).length;
    const W = d.W, bad = [], door = new Set();
    for (const rm of d.rooms) for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ if (d.roomOf[y*W + x] !== rm.id) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy, j = ny*W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < d.H && d.tiles[j] !== 0 && d.roomOf[j] !== rm.id){ door.add(y*W + x); break; } } }
    const forbid = i => d.tiles[i] !== 1 || (d.chasm && d.chasm[i]) || (d.bridge && d.bridge[i]) || (d.elev && d.elev[i]) || (d.block && d.block[i]) || door.has(i);
    const traps = new Set((d.traps || []).map(t => Math.floor(t.y)*W + Math.floor(t.x))), keys = new Set(d.props.filter(p => p.key || p.chest).map(p => Math.floor(p.y)*W + Math.floor(p.x)));
    for (const dc of A.decals){ const i = dc.r*W + dc.c; if (forbid(i) || traps.has(i) || keys.has(i)) bad.push(`${dc.type} at ${dc.c},${dc.r}`); }
    for (const p of standing){ const x = Math.floor(p.x), y = Math.floor(p.y), i = y*W + x; if (forbid(i)) bad.push(`${p.type} at ${x},${y}`);
      for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (door.has(yy*W + xx)){ bad.push(`${p.type} at ${x},${y} by a doorway`); yy = 1e9; break; }
      if (d.props.some(q => Math.floor(q.x) === x && Math.floor(q.y) === y)) bad.push(`${p.type} at ${x},${y} on a prop`);
      if (d.props.some(q => (q.key || q.chest) && Math.abs(Math.floor(q.x) - x) <= 1 && Math.abs(Math.floor(q.y) - y) <= 1)) bad.push(`${p.type} at ${x},${y} beside a key or chest`); }
    if (bad.length) out.push(F('error', 'world', `A ${DD.dressKind(where)} floor (Grade ${grade}) has dressing where it must not lie: ${bad.slice(0, 4).join('; ')}.`, AT2));
    // the same floor dressed again gives the same dressing (seeded by the floor and the cell)
    const d2 = DG.generateFloor(9100 + grade*13 + floors - 1, 0, {floors: 3, grade, where, sprawl: true}), A2 = DD.dungeonDress(d2, where);
    if (JSON.stringify(A2.decals) + JSON.stringify(A2.props) + JSON.stringify(A2.models || []) !== B) out.push(F('error', 'world', `A ${DD.dressKind(where)} floor is dressed differently the second time.`, AT2)); }
  if (!floors) out.push(F('error', 'world', 'No dungeon floor could be built to dress.', AT2));
  else if (decals/floors < 20) out.push(F('warn', 'world', `The dungeons' dressing is thin: ${(decals/floors).toFixed(0)} pieces a floor.`, AT2));
  out.push(F('info', 'world', `Dungeon dressing (view only): ${floors} floors, ${(decals/floors).toFixed(0)} flat pieces and ${(stands/floors).toFixed(1)} standing a floor.`, AT2));
  return out;
}

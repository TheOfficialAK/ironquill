/* The Guild Quarter's grounds made full (iq-m5-195, the lushness and realism pass; World design 27 Oct, depth everywhere,
   the Guild Quarter layout chosen: growth reads as restoration). Called from HallMap.dress after the rooms and the old
   grounds are dressed, through the same placer (src/world/place.js, every put checked for the lanes, the doorways, what
   stands, where people work and the raiders' way in) or, for soft ground cover a foot walks through, as view props on
   free cells. Cosmetic only: nothing here is read by the sim, and every choice is seeded by the cell (no random numbers).
   The ruin: brambles, nettles and ferns in the roofless foundations, saplings in their corners, fallen stones and old
   logs about the lawns. Restored and kept, by rank: hedges down the lanes with gaps, the low wall's mended stretches
   and their gateposts, a well on the green, a woodpile and rain butts by the work buildings, log piles, the kitchen
   garden's rows, flower borders in their season, wildflowers in the lawns, a dovecote with its birds, a seat under a
   tree, rocks at the meadow's edge. */
import { LANES, qmx } from '../sim/hallgrid.js';
import { SEASON } from '../world/rules.js';
import { isSolid, faced } from '../world/catalogue.js';

export const ESTATE = {
  ruinWeeds: [.2, .14, .08, .05, .04, .03, .03],      // the share of a roofless foundation's free floor overgrown, by rank (F to S)
  wildflowers: [.008, .02, .03, .04, .045, .05, .05],      // the lawns' wildflowers by rank (none in winter)
  hedgeRun: [3, 7], hedgeGap: [2, 4],      // hedges down a lane: runs of three to seven, gaps of two to four (the ways across), each its own by the lane (12 Dec)
  meadowRocks: 34};

/* x: the HallMap; o: {d, W, R, L, c, rk, put, held, inB, keep, used, hv, zx, objs} */
export const ESTATE_HX = 2;
export function dressEstate(x, o){
  const {d, W, R, L, c, rk, put, held, inB, keep, used, hv, zx} = o, H = d.H, stats = {};
  const n = k => { stats[k] = (stats[k] || 0) + 1; };
  const free = (cx, cy) => { const i = cy*W + cx; return cx >= 1 && cy >= 1 && cx < zx - 6 && cy < H - 1 && d.tiles[i] === 1 && !d.block[i] && !keep.has(i) && !held.has(i) && !used[i]; };
  const soft = (type, cx, cy) => { if (isSolid(type)){ tryPut(type, cx, cy, 0); return; } const i = cy*W + cx; used[i] = 1; viewAt.add(i); d.props.push({type, x: cx + .5 + (hv(cx, cy, 91) - .5)*.3, y: cy + .5 + (hv(cx, cy, 92) - .5)*.3, view: true}); held.add(i); n(type); };
  const viewAt = new Set(); for (const p of d.props) if (p.view) viewAt.add(Math.floor(p.y)*W + Math.floor(p.x));      // the soft things already laid (the kept lawns' shrubs, iq-m5-116)
  const tryPut = (type, cx, cy, v, oo) => { const g = put(type, cx, cy, v, oo); if (!g) return null;
    if (g.w){ for (let yy = g.y; yy < g.y + g.h; yy++) for (let xx = g.x; xx < g.x + g.w; xx++) if (viewAt.has(yy*W + xx)){ x.PL.undo(g); for (let y2 = g.y; y2 < g.y + g.h; y2++) for (let x2 = g.x; x2 < g.x + g.w; x2++){ held.delete(y2*W + x2); used[y2*W + x2] = 0; } return null; } }      // never over a shrub laid before
    n(type); return g; };
  const month = ((SEASON.month | 0) % 12 + 12) % 12, winter = month >= 9 && month <= 11, bloom = month >= 1 && month <= 7;
  // ---- the ruin's foundations: overgrown floors, brambles at their walls' feet, saplings in their corners
  const dens = ESTATE.ruinWeeds[rk] ?? .03;
  for (const B of L.bld || []){ if (B.state !== 'ruin') continue;
    for (let yy = B.y; yy < B.y + B.h; yy++) for (let xx = B.x; xx < B.x + B.w; xx++){ const i = yy*W + xx;
      if (!(d.tiles[i] === 1 || d.tiles[i] === 3) || d.block[i] || keep.has(i) || held.has(i) || used[i]) continue;
      const edge = xx === B.x || yy === B.y || xx === B.x + B.w - 1 || yy === B.y + B.h - 1, r = hv(xx, yy, 71);
      if (r >= (edge ? dens*1.8 : dens)) continue;
      const k = hv(xx, yy, 72); soft(edge ? (k < .55 ? 'f_bush_berry' : k < .8 ? 'f_weeds2' : 'f_bracken') : (k < .35 ? 'f_weeds' : k < .6 ? 'f_weeds2' : k < .8 ? 'f_fern' : 'f_tallgrass'), xx, yy); }
    if (rk <= 2) for (const [xx, yy] of [[B.x + 1, B.y + 1], [B.x + B.w - 2, B.y + 1]]) if (hv(xx, yy, 73) < .5 && free(xx, yy)) tryPut('f_sapling', xx, yy, 0); }
  // ---- the lawns of the ruin: fallen stones and old logs, a stump where a tree came down
  if (rk <= 1) for (let k = 0; k < 26; k++){ const xx = 2 + Math.floor(hv(k, 1, 74)*(zx - 10)), yy = 2 + Math.floor(hv(k, 2, 74)*(H - 4)); if (!free(xx, yy) || inB(xx, yy)) continue;
    const t = hv(k, 3, 74); tryPut(t < .4 ? 'stonepile' : t < .7 ? 'f_log' : 'f_stump', xx, yy, k % 4); }
  // ---- kept grounds: hedges down the lanes (runs with gaps to cross by), once the lanes are cleared
  if (rk >= 2 && c >= 2) for (const [x0, y0, w, h] of LANES.map(qmx(d).r)){ const horiz = w >= h, len = horiz ? w : h; if (len < 14) continue;
    for (const side of [0, 1]){ const runs = [];      /* (each run its own length and each gap its own, by the lane and side: the rows of four with gaps of three read as one piece copied down the lane, 12 Dec) */
      for (let k = 2 + Math.floor(hv(x0 + side, y0, 80)*3), j = 0; k < len - 2; j++){ const rl = ESTATE.hedgeRun[0] + Math.floor(hv(x0 + j, y0 + side*7, 81)*(ESTATE.hedgeRun[1] - ESTATE.hedgeRun[0] + 1)); runs.push([k, Math.min(len - 3, k + rl - 1)]);
        k += rl + ESTATE.hedgeGap[0] + Math.floor(hv(x0 + side*5, y0 + j, 82)*(ESTATE.hedgeGap[1] - ESTATE.hedgeGap[0] + 1)); }
      for (const [a, b] of runs) for (let k = a; k <= b; k++){
        const xx = horiz ? x0 + k : side ? x0 + w : x0 - 1, yy = horiz ? (side ? y0 + h : y0 - 1) : y0 + k;
        if (inB(xx, yy) || inB(xx + (horiz ? 0 : side ? 1 : -1), yy + (horiz ? (side ? 1 : -1) : 0))) continue;      // never against a wall (its door)
        /* a run's two ends a rounded bush, never the hedge's clipped face (the user, 11 Dec: nothing straight cut), on runs of three or more */
        if ((k === a || k === b) && b - a >= 2){ if (free(xx, yy)) soft(hv(xx, yy, 83) < .3 && !winter ? 'f_bush_flower' : 'f_bush', xx, yy); continue; }
        tryPut(rk >= 5 ? 'hedgetall' : 'hedge', xx, yy, (horiz ? 0 : 4) | Math.floor(hv(xx, yy, 79)*4)); } } }      // (a look of its own by the cell, never the same clump twice running, 12 Dec)
  // ---- the great hall's forecourt (R10b, option A, view only): from the restored hall (condition II), a low wall either side
  // of the open ground before its south door, a lamp on each wall's end; the court open to the square, nothing in the way
  { const GB = (L.bld || []).find(B => B.id === 'great' && B.state === 'built'), dr = GB && (GB.doors || []).find(q => q[3] === 1);
    /* (the square's lane runs two cells off the door, so the court's walls are its wings along the hall's front either side
       of the steps, on the free ground there; a lamp at each wing's outer end; the steps and the lane never walled) */
    if (GB && dr && c >= 2) for (const sg of [-1, 1]){ let last = null; for (let k = 4; k <= 9; k++){ const xx = dr[0] + (sg < 0 ? -k : k + 1), yy = GB.y + GB.h; if (!free(xx, yy)) { if (last) break; continue; }
      if (tryPut('wall_lo', xx, yy, faced(xx % 4, 0))) last = xx; }
      if (last != null && free(last + sg, GB.y + GB.h)) tryPut('f_lamp', last + sg, GB.y + GB.h, 0); } }
  // ---- the work buildings' yards: a woodpile against the forge and the tavern (the kitchen), rain butts at corners
  const outside = (B, salt, type, v) => { if (!B) return null; const cand = [];
    for (let xx = B.x; xx < B.x + B.w; xx++) cand.push([xx, B.y - 1], [xx, B.y + B.h]); for (let yy = B.y; yy < B.y + B.h; yy++) cand.push([B.x - 1, yy], [B.x + B.w, yy]);
    const k0 = Math.floor(hv(B.x, B.y, salt)*cand.length); for (let k = 0; k < cand.length; k++){ const [xx, yy] = cand[(k0 + k) % cand.length]; if (!free(xx, yy)) continue; const got = tryPut(type, xx, yy, v); if (got) return got; } return null; };
  const bOf = id => (L.bld || []).find(b => b.id === id && b.state !== 'ruin' && b.state !== 'plot');
  if (rk >= 1){ outside(bOf('forge'), 81, 'woodstack', 0); outside(bOf('tavern'), 82, 'woodstack', 1); outside(bOf('great'), 83, 'firewood', 0); }
  if (c >= 2) for (const [id, s] of [['great', 84], ['lodge', 85], ['barracks', 86], ['stables', 87], ['infirmary', 88]]) outside(bOf(id), s, 'rainbarrel', 0);
  // ---- twice the art (15 Dec, src/world/more/hall.js): a woodshed by the lodge, a mounting block and a pump trough at the
  // stables, bee skeps by the garden, a garden seat, a well house and (rank A) a cold plunge pool on the green, then the second wave's below; ESTATE_HX the knob (0: none, 1: the yards', 2: and the green's)
  if (ESTATE_HX >= 1 && rk >= 1){ outside(bOf('lodge'), 91, 'hx_woodshed', 0) || outside(bOf('forge'), 95, 'hx_woodshed', 0) || outside(bOf('tavern'), 96, 'hx_woodshed', 0); outside(bOf('stables'), 92, 'hx_mountblock', 0); outside(bOf('stables'), 93, 'hx_pumptrough', 0); if (R.garden && c >= 2) outside(R.garden, 94, 'hx_skeps', 0); }
  // the second wave (15 Dec): a dung heap by the stables, a cold frame by the garden, a saw pit by the lodge or the forge,
  // a pigsty (rank D), the menagerie's beast pen; by the training yard as it is built the quintain and the pells, the
  // lifting stones (its tier II) and the climbing wall (III)
  if (ESTATE_HX >= 1 && rk >= 1){ outside(bOf('stables'), 97, 'hx_dungheap', 0); if (R.garden && c >= 2) outside(R.garden, 98, 'hx_coldframe', 0); outside(bOf('lodge'), 99, 'hx_sawpit', 0) || outside(bOf('forge'), 100, 'hx_sawpit', 0);
    if (rk >= 2) outside(R.garden || bOf('tavern'), 101, 'hx_pigsty', 0); outside(bOf('menagerie'), 102, 'hx_beastpen', 0);
    const Y = R.yard; if (Y && Y.tier > 0){ const own = L.ways && L.ways.yard && L.ways.yard.k; if (!own){ outside(Y, 103, 'hx_quintain', 0); outside(Y, 104, 'hx_pellrow', 0); }      /* (on a path of its own the yard has its own inside, view/roomways.js) */ if (Y.tier >= 2 && !own) outside(Y, 105, 'hx_liftstones', 0); if (Y.tier >= 3) outside(Y, 106, 'hx_climbwall', 0); } }
  // ---- the green: a well once the hall is kept; a seat under a tree; a dovecote with its birds by the garden at rank C
  const lawn = (k0, test) => { for (let k = 0; k < 60; k++){ const xx = 3 + Math.floor(hv(k0, k, 75)*(zx - 12)), yy = 3 + Math.floor(hv(k0 + 1, k, 75)*(H - 8));
    if (inB(xx, yy) || Object.values(R).some(q => q.grounds && xx >= q.x - 1 && xx < q.x + q.w + 1 && yy >= q.y - 1 && yy < q.y + q.h + 1)) continue; const got = test(xx, yy); if (got) return got; } return null; };
  if (c >= 1) lawn(1, (xx, yy) => tryPut('well', xx, yy, 0));
  if (rk >= 3){ const gd = R.garden; let dv = null; if (gd) for (const [xx, yy] of [[gd.x + gd.w + 1, gd.y], [gd.x - 3, gd.y], [gd.x + gd.w + 1, gd.y + 3]]){ dv = tryPut('dovecote', xx, yy, rk % 2, {birds: 3}); if (dv) break; }
    if (!dv) lawn(5, (xx, yy) => tryPut('dovecote', xx, yy, rk % 2, {birds: 3})); }
  if (rk >= 2) for (let j = 0; j < 2 + (rk >> 1); j++) lawn(9 + j*3, (xx, yy) => tryPut('logseat', xx, yy, (j & 1) ? 4 : 0));
  if (ESTATE_HX >= 2 && rk >= 2){ lawn(31, (xx, yy) => tryPut('hx_gardenseat', xx, yy, 0)); if (c >= 3) lawn(33, (xx, yy) => tryPut('hx_wellhouse', xx, yy, 0)); if (rk >= 4) lawn(35, (xx, yy) => tryPut('hx_plungepool', xx, yy, 0));
    lawn(37, (xx, yy) => tryPut('hx_sundial', xx, yy, 0)); if (c >= 2) lawn(39, (xx, yy) => tryPut('hx_arbour', xx, yy, 0)); if (rk >= 3) lawn(41, (xx, yy) => tryPut('hx_skittles', xx, yy, 0)); }      // (and the second wave's: a sundial, the rose arbour, a skittle alley at rank C)
  // ---- log piles at the meadow's edge and rocks along the low wall outside, the estate's own stone
  let wx0 = 1e9, wx1 = -1, wy0 = 1e9, wy1 = -1; for (const ob of o.objs) if (ob.type === 'wall_lo'){ wx0 = Math.min(wx0, ob.x); wx1 = Math.max(wx1, ob.x); wy0 = Math.min(wy0, ob.y); wy1 = Math.max(wy1, ob.y); }
  if (wx1 > 0) for (let k = 0; k < ESTATE.meadowRocks; k++){ const t = hv(k, 7, 76), side = Math.floor(hv(k, 8, 76)*4), off = 1 + Math.floor(hv(k, 9, 76)*3);
    const xx = side === 0 ? wx0 - off : side === 1 ? wx1 + off : Math.floor(wx0 + t*(wx1 - wx0)), yy = side === 2 ? wy0 - off : side === 3 ? wy1 + off : Math.floor(wy0 + t*(wy1 - wy0)), i = yy*W + xx;
    if (xx < 1 || yy < 1 || xx >= zx - 6 || yy >= H - 1 || d.tiles[i] !== 1 || d.block[i] || keep.has(i) || held.has(i) || used[i]) continue;
    const q = hv(k, 10, 76); if (q < .45) soft(q < .25 ? 'f_rock_moss' : 'f_rocks', xx, yy); else if (q < .7) soft(winter ? 'f_bracken' : 'f_tallgrass', xx, yy); else if (q < .85) tryPut('f_log', xx, yy, 0); else soft('f_bush', xx, yy); }
  // ---- the kitchen garden's rows (the ground's own vegetable beds) once it is tended
  if (R.garden && c >= 2){ const gd = R.garden; for (let yy = gd.y + 1; yy < gd.y + gd.h - 1; yy += 2) for (let xx = gd.x + 1; xx < gd.x + gd.w - 1; xx++){ const i = yy*W + xx; if (d.tiles[i] !== 1 || d.block[i] || keep.has(i) || used[i]) continue; d.decals.push({c: xx, r: yy, type: 'g_veg'}); n('g_veg'); } }
  // ---- flower borders in their season before the kept buildings' fronts; wildflowers in the lawns
  if (c >= 2 && !winter) for (const B of L.bld || []){ if (B.state === 'ruin' || !B.doors) continue;
    const dr = B.doors[0]; if (!dr || B.doors.length < 2) continue; const [ex, ey, ox, oy] = dr, px = oy ? 1 : 0, py = ox ? 1 : 0, wide = B.doors.length - 1;      // either side of the doorway, a step out from the wall
    for (const s of [-2, wide + 2]){ const ax = ex + ox + px*s, ay = ey + oy + py*s; if (free(ax, ay) && !inB(ax, ay)) tryPut('flowerbed', ax, ay, (ax + ay) % 4); } }
  if (!winter){ const wf = ESTATE.wildflowers[rk] ?? .02;
    for (let yy = 1; yy < H - 1; yy++) for (let xx = 1; xx < zx - 6; xx++){ if (hv(xx, yy, 78) >= wf*(bloom ? 1.4 : .7) || !free(xx, yy) || inB(xx, yy)) continue; soft(hv(xx, yy, 79) < .6 ? 'f_bush_flower' : 'f_tallgrass', xx, yy); } }
  // ---- what is still bare: every open patch of lawn inside the wall (a block of 6 by 6 cells with next to nothing on
  // it) is given one thing an estate has there: in the ruin a bramble thicket round a self-sown sapling or a tumble of
  // stones; kept, a clump of trees with shrubs at their feet, a seat under a tree, a log pile, or a bed of flowers
  if (wx1 > 0){ const S = 5;
    for (let by = wy0 + 1; by + S < wy1; by += S) for (let bx = wx0 + 1; bx + S < wx1; bx += S){ let busy = 0, cells = 0;
      for (let yy = by; yy < by + S; yy++) for (let xx = bx; xx < bx + S; xx++){ const i = yy*W + xx; if (inB(xx, yy)) busy += 4; else if (d.tiles[i] !== 1 || d.block[i] || used[i]) busy++; else if (!held.has(i) && !keep.has(i)) cells++; }
      if (busy > 4 || cells < 14 || Object.values(R).some(q => q.grounds && bx + S > q.x - 1 && bx < q.x + q.w + 1 && by + S > q.y - 1 && by < q.y + q.h + 1)) continue;
      const cx = bx + 1 + Math.floor(hv(bx, by, 80)*(S - 3)), cy = by + 1 + Math.floor(hv(bx, by, 81)*(S - 3)), pick = hv(bx, by, 82); n('bare');
      const ring = [[1, 0], [0, 1], [-1, 1], [1, 1], [2, 0], [0, 2]], around = (types) => { let k = 0; for (const [dx, dy] of ring){ if (k >= types.length) break; const ax = cx + dx, ay = cy + dy; if (free(ax, ay)){ soft(types[k], ax, ay); k++; } } };
      if (rk <= 1){ if (pick < .5){ if (tryPut('f_sapling', cx, cy, 0)) around(['f_bush_berry', 'f_bush_berry', 'f_bracken', 'f_weeds2']); }
        else if (pick < .8){ if (tryPut('stonepile', cx, cy, 2)) around(['f_rocks', 'f_tallgrass', 'f_weeds']); }
        else if (tryPut('f_log', cx, cy, 0)) around(['f_fern', 'f_tallgrass']); continue; }
      const tree = [['oak', 0], ['birch', 0], ['blossomtree', 0], ['yew', 0], ['willow', 0]][Math.floor(hv(bx, by, 83)*5)];
      if (pick < .45){ if (tryPut(tree[0], cx, cy, tree[1])){ tryPut(tree[0] === 'yew' ? 'birch' : tree[0], cx + 2, cy + 1, 0); around(['f_bush_flower', 'f_bush', 'f_tallgrass']); } }
      else if (pick < .65){ if (tryPut(tree[0], cx, cy, tree[1])) tryPut('logseat', cx - 2 >= bx ? cx - 2 : cx + 2, cy + 2, 0); }
      else if (pick < .8){ if (tryPut('woodstack', cx, cy, 0)) around(['f_tallgrass']); }
      else if (!winter){ for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) tryPut('flowerbed', cx + dx, cy + dy, (cx + dy) % 4); around(['f_bush_flower']); }
      else if (tryPut('stonepile', cx, cy, 1)) around(['f_rock_moss']); } }
  // ---- the meadow outside the low wall: trees standing along it in ones and twos, drifts of tall grass and wildflowers
  // where the ground lies low and damp (a smooth field, never cell by cell), bracken and brambles in the ruin's years
  if (wx1 > 0){ const out = (xx, yy) => xx < wx0 || xx > wx1 || yy < wy0 || yy > wy1;
    const smooth = (xx, yy, sc, k) => { const X = Math.floor(xx/sc), Y = Math.floor(yy/sc), fx = xx/sc - X, fy = yy/sc - Y, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy), a = hv(X, Y, k), b = hv(X + 1, Y, k), cc = hv(X, Y + 1, k), e = hv(X + 1, Y + 1, k); return a + (b - a)*u + (cc - a)*v + (a - b - cc + e)*u*v; };
    const trees = rk <= 1 ? [['birch', 1], ['autumntree', 1], ['fir', 0], ['birch', 0]] : [['oak', 0], ['birch', 0], ['fir', 0], ['willow', 0], ['oak', 0]];
    for (let k = 0; k < 40; k++){ const t = hv(k, 11, 84), side = k % 4, off = 2 + Math.floor(hv(k, 12, 84)*3);
      const xx = side === 0 ? wx0 - off : side === 1 ? wx1 + off : Math.floor(wx0 + t*(wx1 - wx0)), yy = side === 2 ? wy0 - off : side === 3 ? wy1 + off : Math.floor(wy0 + t*(wy1 - wy0));
      if (!free(xx, yy)) continue; const [tk, tv] = trees[Math.floor(hv(k, 13, 84)*trees.length)]; if (tryPut(tk, xx, yy, tv) && hv(k, 14, 84) < .5) tryPut(tk, xx + 1, yy + 2, tv); }
    for (let yy = 1; yy < H - 1; yy++) for (let xx = 1; xx < zx - 6; xx++){ if (!out(xx, yy) || !free(xx, yy) || inB(xx, yy)) continue;      // (never under a roof: the spread Quarter's great hall stands past the old wall's line, and grass grew by its hearth, 414)
      const f = smooth(xx, yy, 5, 85), r = hv(xx, yy, 86); if (f < .55 || r > (f - .55)*(rk <= 1 ? .9 : .6)) continue;
      const q = hv(xx, yy, 87); soft(winter ? (q < .6 ? 'f_tallgrass' : 'f_bracken') : rk <= 1 ? (q < .4 ? 'f_tallgrass' : q < .65 ? 'f_bracken' : q < .85 ? 'f_bush_berry' : 'f_fern') : (q < .55 ? 'f_tallgrass' : q < .8 ? 'f_bush_flower' : 'f_fern'), xx, yy); } }
  x.estate = stats; return stats;
}

/* The Guild Quarter's long tables and carpets (iq-m5-320; the user, 18 Nov: "the carpets are only 1 direction and if we
   use them the other way it becomes separated, like the tables, can we have grand big long tables or something").
   View only, in the hall view's own copy of the grid: the sim's tables and benches (sim/hallgrid.js, the grid the raids
   are fought on and replayed from) stay as they are and are drawn as the long pieces standing on them (p.r3, as the
   great hall's columns are, view/hallrooms.js greatHall).

   The great hall: rows of long tables down either side of the nave instead of the many small ones, each one board with
   a bench of its length down both sides, broken once by a cross aisle between the two hearths; the high table across
   the head of the hall below the high seat, chairs behind it facing down the hall; the runner up the nave from the doors
   to the high table, the cross runner from hearth to hearth with a rug before each, and the carpet under the high
   table, all one carpet in the guild's livery (view/carpet.js). The mess hall: its tables as long boards with their
   benches. */
import { faced } from '../world/catalogue.js';
import { familyHome, FAMILY } from '../sim/alastair.js';      // the Master Emeritus's family at the high table (iq-m5-321)
import { guildPal } from './carpet.js';

export const FEAST_HALL = {on: true, max: 8, min: 2};
const SOLID_OK = /^(f_table|f_bench)$/;

/* the long runs of a room's tables (columns of f_table cells, a gap of one bridged), split at the aisle row (null: none)
   and by the longest board; each run [x, y0, y1] with which sides have their benches */
function runsOf(d, R, o){ const W = d.W, inR = (x, y) => x >= R.x && x < R.x + R.w && y >= R.y && y < R.y + R.h;
  const cols = new Map(); for (const p of d.props){ if (p.type !== 'f_table' || p.r3) continue; const x = Math.floor(p.x), y = Math.floor(p.y); if (!inR(x, y)) continue; let L = cols.get(x); if (!L) cols.set(x, L = []); L.push(y); }
  const benchAt = (x, y) => d.props.some(p => p.type === 'f_bench' && !p.r3 && Math.floor(p.x) === x && Math.floor(p.y) === y);
  const propAt = (x, y) => d.props.find(p => !p.r3 && Math.floor(p.x) === x && Math.floor(p.y) === y);
  const ok = (x, y) => { if (!inR(x, y) || d.tiles[y*W + x] !== 1) return false; const p = propAt(x, y); return !p || SOLID_OK.test(p.type); };
  const out = [];
  for (const [x, ys0] of cols){ if (ys0.length < 2) continue; const ys = ys0.sort((a, b) => a - b), sides = [-1, 1].filter(s => ys.some(y => benchAt(x + s, y)));
    let y0 = ys[0], y1 = ys[ys.length - 1]; if (o.from != null) y0 = Math.max(o.from, y0 - (o.grow || 0)); y1 = Math.min(R.y + R.h - 1 - (o.foot || 0), y1 + (o.growEnd || 0));
    const cellOk = y => ok(x, y) && sides.every(s => ok(x + s, y)) && !(o.keep && sides.concat([0]).some(s => o.keep.has(y*W + x + s)) && !ys.includes(y));
    while (y0 < ys[0] && !cellOk(y0)) y0++; while (y1 > ys[ys.length - 1] && !cellOk(y1)) y1--;
    // split at the aisle and by the longest board
    let segs = o.aisle != null && o.aisle > y0 && o.aisle < y1 ? [[y0, o.aisle - 1], [o.aisle + 1, y1]] : [[y0, y1]];
    segs = segs.map(([a, b]) => b - a + 1 < FEAST_HALL.min && b < R.y + R.h - 2 && cellOk(b + 1) ? [a, b + 1] : [a, b]).filter(([a, b]) => b - a + 1 >= FEAST_HALL.min);
    const S2 = []; for (const [a, b] of segs){ const n = b - a + 1, k = Math.ceil(n/FEAST_HALL.max), each = Math.ceil(n/k); for (let s = a; s <= b; s += each) S2.push([s, Math.min(b, s + each - 1)]); }
    for (const [a, b] of S2) if (b - a + 1 >= FEAST_HALL.min && [...Array(b - a + 1).keys()].every(k => cellOk(a + k))) out.push({x, y0: a, y1: b, sides, all: [ys[0], ys[ys.length - 1]]}); }
  return out; }

/* how many cells can be walked to from the estate's way in, on the grid block (the dress's own reckoning, view/hallmap.js) */
function reachN(d, block){ const W = d.W, zx = d.raid.zoneX, st = d.raid.entry[1]*W + d.raid.entry[0], seen = new Uint8Array(W*d.H), q = [st]; seen[st] = 1; let n = 0;
  while (q.length){ const i = q.pop(); n++; const x = i % W; for (const j of [i + 1, i - 1, i + W, i - W]){ if (j < 0 || j >= W*d.H || seen[j] || Math.abs(j % W - x) > 1 || j % W >= zx || !((d.tiles[j] === 1 || d.tiles[j] === 3) && !block[j])) continue; seen[j] = 1; q.push(j); } }
  return n; }
/* the runs laid on a copy of the grid first: none may shut off a cell anyone could walk to before (else the plan without
   its added cells is tried) */
function cutsOff(d, R, runs){ const W = d.W, B = d.block.slice(); let added = 0;
  const xs = new Set(); for (const q of runs){ xs.add(q.x); for (const s of q.sides) xs.add(q.x + s); }
  for (const p of d.props){ if (p.r3 || !/^(f_table|f_bench)$/.test(p.type)) continue; const x = Math.floor(p.x), y = Math.floor(p.y); if (xs.has(x) && y >= R.y && y < R.y + R.h) B[y*W + x] = 0; }
  const n1 = reachN(d, B); for (const q of runs) for (const x of [q.x]) for (let y = q.y0; y <= q.y1; y++){ const i = y*W + x; if (!B[i]){ B[i] = 1; added++; } }
  return reachN(d, B) < n1 - added; }
/* lay a room's long tables: the sim's sprites in those columns hidden (drawn as the long pieces), their cells and the
   bridged gaps blocked in the view's grid, the aisle's opened. Returns the pieces */
function layRuns(d, R, runs, v, ctx){ const W = d.W, out = [], xs = new Set(runs.map(q => q.x));
  for (const p of d.props){ if (p.r3 || !/^(f_table|f_bench)$/.test(p.type)) continue; const x = Math.floor(p.x), y = Math.floor(p.y);
    if (y < R.y || y >= R.y + R.h || x < R.x || x >= R.x + R.w || !(xs.has(x) || xs.has(x - 1) || xs.has(x + 1))) continue;      /* (only the room's own: a room beside it keeps its tables, R8) */
    if (p.type === 'f_bench' && !runs.some(q => (x === q.x - 1 || x === q.x + 1) && y >= q.all[0] - 1 && y <= q.all[1] + 1)) continue;
    p.r3 = true; d.block[y*W + x] = 0; }
  for (const q of runs){ const n = q.y1 - q.y0 + 1, mark = (x) => { for (let y = q.y0; y <= q.y1; y++){ const i = y*W + x; d.block[i] = 1; if (ctx.held) ctx.held.add(i); if (ctx.used) ctx.used[i] = 1; } };
    out.push({type: 'feasttable' + n, v: 4 | v, x: q.x, y: q.y0, w: 1, h: n, from: true, feast: true}); mark(q.x);
    for (const s of q.sides) out.push({type: 'feastbench' + n, v: 4, x: q.x + s, y: q.y0, w: 1, h: n, from: true, feast: true}); }      /* (a bench is walked over as the sim's own benches are: never blocked, so no corner of the room is shut off) */
  return out; }

/* the great hall and the mess hall; ctx {c (the hall's condition), g, held, used}. Returns the 3D pieces to draw */
export function feastHall(L, ctx){ const out = []; if (!FEAST_HALL.on) return out; const d = L.d, W = d.W, c = ctx.c || 0, keep = L.keep || new Set();
  const G = L.rooms && L.rooms.great;
  if (G && G.state === 'built' && c >= 1){
    const inG = (x, y) => x >= G.x && x < G.x + G.w && y >= G.y && y < G.y + G.h, hearths = d.props.filter(p => p.type === 'f_hearth' && inG(Math.floor(p.x), Math.floor(p.y)));
    const runner = d.decals.filter(q => q.type === 'd_runner' && inG(q.c, q.r)), mid = runner.length ? Math.min(...runner.map(q => q.c)) : G.x + Math.floor(G.w/2) - 1;
    const side = hearths, hy = side.length ? Math.floor(side[0].y) : null, SY = G.y + 2, HB = G.y + G.h;      /* (one hearth since 28 Nov: the second taken out of the view, view/hallrooms.js wallHearths) */
    // the long tables down either side of the nave, broken at the cross aisle between the hearths
    let runs = runsOf(d, G, {aisle: hy, from: SY + (d.look ? 2 : 3), grow: 1, keep});      /* (ours: the walk below the high table kept clear, the user 29 Nov) */ if (cutsOff(d, G, runs)) runs = runsOf(d, G, {aisle: hy, keep});
    out.push(...layRuns(d, G, runs, c >= 3 ? 1 : 0, ctx));
    // the chandeliers hung over the boards' middles (iq-m5-320, the user: hung over the nave they read as standing on a
    // board's end): each moved from the nave to the middle of a long table, the south boards first so that, hung high,
    // they show over the cross aisle and never over the high table
    if (ctx.objs){ const boards = out.filter(o => /^feasttable/.test(o.type) && inG(o.x, o.y)).sort((a, b) => b.y - a.y || a.x - b.x), ch = ctx.objs.filter(o => o.type === 'chandelier' && inG(o.x, o.y)).sort((a, b) => a.y - b.y);
      ch.forEach((o, k) => { const B = boards[k]; if (!B) return; const mid = B.y + (B.h - 1)/2, ys = [...Array(B.h).keys()].map(k => B.y + k).filter(y => !d.props.some(p => Math.floor(p.x) === B.x && Math.floor(p.y) === y)).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);
        if (!ys.length) return; d.block[o.y*W + o.x] = 0; if (ctx.used) ctx.used[o.y*W + o.x] = 0; o.x = B.x; o.y = ys[0]; }); }      /* (on a cell of the board the sim's own tables leave free: a gap it bridges) */
    // the high table across the head of the hall below the high seat (or its old table), chairs behind it facing down the hall
    if (c >= 2){ const n = c >= 3 ? 8 : 6, x0 = mid + 1 - n/2, y = SY, cy = G.y + 1;
      const free = x => { const i = y*W + x, p = d.props.find(q => !q.r3 && Math.floor(q.x) === x && Math.floor(q.y) === y); return d.tiles[i] === 1 && !p; };
      if ([...Array(n).keys()].every(k => free(x0 + k))){
        const head = d.props.find(p => !p.r3 && p.type === 'f_table' && Math.floor(p.y) === cy && Math.floor(p.x) >= x0 && Math.floor(p.x) < x0 + n); if (head){ head.r3 = true; d.block[cy*W + Math.floor(head.x)] = 0; }
        const band = ['crimson', 'navy', 'green', 'purple'], col = (ctx.g && ctx.g.livery && ctx.g.livery.id) || 'blue', bi = col === 'green' ? 2 : col === 'purple' ? 3 : col === 'crimson' || col === 'white' ? 0 : 1;
        out.push({type: 'hightable' + n, v: bi, x: x0, y, w: n, h: 1, from: true, feast: true});
        for (let k = 0; k < n; k++){ const i = y*W + x0 + k; d.block[i] = 1; if (ctx.held) ctx.held.add(i); if (ctx.used) ctx.used[i] = 1; }
        // the high seat at the middle (the throne from condition III, else the chair there) is the Master Emeritus's alone, and
        // stands empty when he is not at table; the Guild Master's plainer high-backed chair beside it (iq-m5-321, the user)
        const throne = d.look ? null : d.props.find(p => !p.r3 && p.type === 'f_throne' && Math.floor(p.x) === (d.mirror ? mid + 1 : mid) && Math.floor(p.y) === cy);      /* (a mirrored seat's throne the runner's other cell, sim/hallgrid.js qmx) */ if (throne){ throne.own = FAMILY.alastair.id; throne.dk = -1.1; }      /* (dk, as the chairs': its sitter behind the whole board) */
        /* the walk behind the chairs kept open (the user, 18 Nov: "make sure the high table and its chairs all look proper when
           people are seated on them"): a standard or brazier against the wall behind a chair moved out to flank the board's
           ends, so every chair is reached from behind and sat in squarely; kept behind the chairs in the draw (their dk) */
        { const by = cy - 1, behind = d.props.filter(p => !p.r3 && Math.floor(p.y) === by && Math.floor(p.x) >= x0 && Math.floor(p.x) < x0 + n);
          const open = x => { const i = by*W + x;      /* (never a kept cell: the treasure room's door comes through the back wall there, RAID-HALL) */ return x > 0 && x < W - 1 && d.tiles[i] === 1 && !d.block[i] && !keep.has(i) && !d.props.some(q => !q.r3 && Math.floor(q.x) === x && Math.floor(q.y) === by); };
          const ends = [x0 + n + 1, x0 - 4, x0 + n + 2, x0 - 5, x0 + n + 3].filter(open);      /* (clear of the ways in behind the chairs at either end of the board and past the family's side table) */
          for (const p of behind){ const i = by*W + Math.floor(p.x); d.block[i] = 0; if (ctx.used) ctx.used[i] = 0; const x = ends.shift();
            if (x == null){ p.r3 = true; p.off = true; continue; }      /* (no room left at the ends: it stands down, its fire out with it) */
            p.x = x + .5; const j = by*W + x; if (p.solid !== false) d.block[j] = 1; if (ctx.used) ctx.used[j] = 1; }
          for (const p of d.props) if (!p.r3 && Math.floor(p.y) === by && Math.floor(p.x) >= x0 - 5 && Math.floor(p.x) <= x0 + n + 3) p.dk = (p.dk || 0) - 1.2; }
        for (let k = 0; k < n; k++){ const x = x0 + k, i = cy*W + x; if (d.tiles[i] !== 1 || d.props.some(p => !p.r3 && Math.floor(p.x) === x && Math.floor(p.y) === cy)) continue;
          const hx = d.mirror ? mid + 1 : mid, bx = d.mirror ? mid : mid + 1, T = x === bx && !d.look ? {type: 'masterchair', v: faced(bi, 2), own: 'h_Brann'} : {type: 'chair', v: faced(k % 2 ? 1 : 0, 2), own: x === hx && !d.look ? FAMILY.alastair.id : null};
          out.push(Object.assign({x, y: cy, w: 1, h: 1, from: true, feast: true, dk: -1.1, high: true}, T));      /* (dk: the chair a hair before its sitter, the sitter before every strip of the long board, which is drawn in strips by the columns of the screen: whoever sits there is seen behind the high table) */ if (ctx.held) ctx.held.add(i); if (ctx.used) ctx.used[i] = 1; }      /* (the chairs, like the benches, never blocked: the head of the hall behind them is still walked to) */
        // the family's side table (iq-m5-321): a short table butting onto the high table's end, running down the hall, with
        // a chair for Jasmine and a child's raised chair for Jovane facing it; the west end (the hall's pillars beside them, not in front, from the eye), else the east; only while they live here
        if (ctx.g && !d.look && familyHome(ctx.g)) for (const [xs, xc, rc] of [[x0 - 1, x0 - 2, 3], [x0 + n, x0 + n + 1, 1]]){
          const cells = [[xs, y], [xs, y + 1], [xc, y], [xc, y + 1]]; if (!cells.every(([cx, cy2]) => { const i = cy2*W + cx; return cx > 0 && cx < W - 1 && d.tiles[i] === 1 && !d.block[i] && !d.props.some(p => !p.r3 && Math.floor(p.x) === cx && Math.floor(p.y) === cy2); })) continue;
          out.push({type: 'hightable2', v: faced(bi, 1), x: xs, y, w: 1, h: 2, from: true, feast: true, side: true}); for (const k of [0, 1]){ const i = (y + k)*W + xs; d.block[i] = 1; if (ctx.held) ctx.held.add(i); if (ctx.used) ctx.used[i] = 1; }
          out.push({type: 'chair', v: faced(1, rc), x: xc, y, w: 1, h: 1, from: true, feast: true, own: FAMILY.jasmine.id, dk: rc === 1 ? 0 : -.06}, {type: 'highchair', v: faced(0, rc), x: xc, y: y + 1, w: 1, h: 1, from: true, feast: true, own: FAMILY.jovane.id, dk: rc === 1 ? 0 : -.06});      /* (west of the table they sit behind it from the eye) */
          for (const k of [0, 1]){ const i = (y + k)*W + xc; if (ctx.held) ctx.held.add(i); if (ctx.used) ctx.used[i] = 1; } break; } } }
    // the carpets: the nave's runner up to the high table, the cross runner from hearth to hearth with a rug before each,
    // the carpet under the high table: one carpet, joined where they meet, in the guild's livery
    if (c >= 2 && runner.length){ d.decals = d.decals.filter(q => !(q.type === 'd_runner' && inG(q.c, q.r)));
      const rects = [[mid + .1, SY + .9, 1.8, HB - SY - 1.02]], hx = side.map(p => Math.floor(p.x)).sort((a, b) => a - b);
      const hw = c >= 3 ? 4 : 3; rects.push([mid + 1 - hw - .45, G.y + 1.1, 2*hw + .9, SY + .98 - G.y - 1.1]);      // the dais carpet under the high table and its chairs
      const HL = d.look && d.look.hall, cross = !HL || HL.cross;      /* (a rival's runner in its country's colours and pattern, a cross runner only where its country lays one, R8) */
      if (!cross);
      else if (hy != null && hx.length >= 2){ rects.push([hx[0] + 1.5, hy + .12, hx[hx.length - 1] - hx[0] - 2, .76]);
        rects.push([hx[0] + 1.1, hy - .85, 1.8, 2.7], [hx[hx.length - 1] - 1.9, hy - .85, 1.8, 2.7]); }
      else if (cross && hy != null && hx.length === 1){ const ex = G.x + G.w - 3; rects.push([hx[0] + 1.5, hy + .12, ex - hx[0] - 1.5, .76], [hx[0] + 1.1, hy - .85, 1.8, 2.7]); }      /* (one hearth: the cross runner from its rug over the nave to the east arcade) */
      (d.carpets || (d.carpets = [])).push({rects, kind: 'runner', pal: ctx.g ? guildPal(ctx.g) : HL && HL.rug || 'royal', pat: HL && HL.pat || 'runner', worn: c <= 2 ? .55 : 0, id: 3201, hall: 'great'}); } }
  // the mess hall's long boards, bare and scrubbed, as long as its tables run (a cell more would crowd the small room past
  // half full: tools/police/hallrooms.mjs)
  const M = L.rooms && L.rooms.mess; if (M && M.state === 'built'){ const runs = runsOf(d, M, {keep}); out.push(...layRuns(d, M, runs, 2, ctx)); }
  return out; }

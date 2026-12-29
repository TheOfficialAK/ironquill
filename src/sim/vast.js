/* one truly vast floor (the first piece of the legendary dungeons; the user, 26 Dec: "larger also mean each floor room/hallways
   etc are larger. not just more floors", "the mines of moria type of vibe"). Not grown from rooms scattered on a map: laid out
   by hand and turned one of eight ways by the visit's seed, so the way through never runs the same direction twice running.
   The way: in at a cold landing, a broad way to the foot of a long stair, up it into a great hall of columns where a host
   stands in the dark at the far end, out over a chasm by a narrow bridge, and on to the stairs down. Rooms open off it on
   both sides, each held by a company of its own.
   What a vast floor changes, and only there (d.vast): the hall is seen as the party's light reaches it, never whole at a
   step inside (run.js reveal); nobody walks into its every corner (handTask); its host stands in longer ranks (harder.js). */
/* foes on a vast floor wake a troop at a time, the nearest first, and more come up only as those before them fall; one a
   hero walks right up to always answers. A hall's host keeps its own count (sim/harder.js) */
export function troopWaits(run, f, near){
  if (!run.d.vast || f.hostW != null || near === 99 && f.boss) return false;
  if (run.vastT !== run.tick){ run.vastT = run.tick; run.vastUp = 0; for (const o of run.foes) if (o.alive && o.aware) run.vastUp++;
    /* a fight once full stays the one fight till it thins, and those left standing get a moment before the next */
    if (run.vastUp >= VAST.up) run.vastFull = true; else if (run.vastFull && run.vastUp <= VAST.line){ run.vastFull = false; run.vastCalm = run.t + VAST.calm; } }
  if (near < VAST.reach ? run.vastUp >= VAST.up + VAST.press : run.vastFull || run.vastUp >= VAST.up || run.t < (run.vastCalm || 0)){ f.still = 'at its post, the troop before it still fighting'; f.stillT = run.t; return true; }
  run.vastUp++; return false; }
/* how many are up who are not of the host: its first rank lets the party finish with them before it comes on */
export const strays = run => { let n = 0; for (const o of run.foes) if (o.alive && o.aware && o.hostW == null) n++; return n; };
export const VAST = {up: 12, reach: 4.4, press: 12, line: 3, calm: 10, gap: 7, most: 20, gen: 8, see: 14, file: 14, host: 56, rows: 7, margin: 4, tread: 3,
  hall: {step: 8, col: 3, aisle: [7, 30]},      // (see: cells of the hall known round a hero) the columns: how far apart down the hall, how thick, and how far in from each long side
  stairW: 10, bridge: 3};
/* which floor of a contract is laid vast: the middle one, once, of a dungeon marked for it */
export const vastOn = (opts, floor) => !!(opts && (opts.gen || 1) >= VAST.gen && opts.sprawl && !opts.deepOff && opts.where && opts.where.vast && floor === (opts.floors || 3) >> 1);

/* the plan, in cells of its own (u along the hall, v across): [id, u, v, w, h, what it is, how many it holds beside the usual] */
const ROOMS = [
  ['in',    31, 92, 16, 16, 'entrance'],
  ['foot',   3, 90, 16, 18, 'hall', 1.1],
  ['hall',   3, 20, 64, 40, 'guard', 1],
  ['near',  73, 26,  6, 28, 'hall', 1.1],
  ['far',   97, 26, 10, 28, 'hall', 1.1],
  ['out',   91, 62, 22, 22, 'end', 1],
  ['a',      5,  0, 16, 14, 'crypt', 3.4],
  ['b',     27,  0, 16, 14, 'armoury', 3.8],
  ['c',     49,  0, 16, 14, 'library', 3.4],
  ['d',     33, 66, 16, 14, 'crypt', 3.4],
  ['e',     53, 66, 16, 14, 'guard', 2.6],
  ['f',     53, 92, 16, 16, 'armoury', 2.6],
  ['g',     94,  4, 16, 14, 'crypt', 3.4],
  ['h',     94, 92, 16, 14, 'library', 3.4]];
/* the ways between them: [from, to, u, v, w, h, kind] */
const WAYS = [
  ['in', 'foot', 19, 94, 12, 10, 'way'],
  ['foot', 'hall', 6, 60, 10, 30, 'stair'],
  ['hall', 'near', 67, 35, 6, 10, 'way'],
  ['far', 'out', 97, 54, 10, 8, 'way'],
  ['hall', 'a', 10, 14, 6, 6, 'side'], ['hall', 'b', 32, 14, 6, 6, 'side'], ['hall', 'c', 54, 14, 6, 6, 'side'],
  ['hall', 'd', 38, 60, 6, 6, 'side'], ['hall', 'e', 58, 60, 6, 6, 'side'],
  ['in', 'f', 47, 97, 6, 6, 'side'], ['far', 'g', 99, 18, 6, 8, 'side'], ['out', 'h', 99, 84, 6, 8, 'side']];
const GORGE = [79, 26, 18, 28], SPAN = [79, 39, 18, 3], U = 113, V = 108;

/* the plan turned: turn 0 to 7 (4 ways round, each as it is or mirrored) */
export function vastPlan(turn){
  const M = VAST.margin, sw = !!(turn & 4), fu = !!(turn & 1), fv = !!(turn & 2);
  const rect = ([u, v, w, h]) => { const a = fu ? U - u - w : u, b = fv ? V - v - h : v; return sw ? {x: b + M, y: a + M, w: h, h: w} : {x: a + M, y: b + M, w, h}; };
  const dir = (du, dv) => { const a = fu ? -du : du, b = fv ? -dv : dv; return sw ? [b, a] : [a, b]; };
  const at = id => ROOMS.findIndex(q => q[0] === id);
  const rooms = ROOMS.map(([id, u, v, w, h, use, mass], i) => Object.assign({id: i, vid: id, use, mass}, rect([u, v, w, h])));
  const ways = WAYS.map(([a, b, u, v, w, h, kind]) => Object.assign({a: at(a), b: at(b), kind}, rect([u, v, w, h])));
  /* the columns' first cells: two lines down the hall, clear of the ways in and of the middle */
  const H = ROOMS[at('hall')], cols = [], C = VAST.hall;
  for (const off of C.aisle) for (let k = 0; k < 7; k++) cols.push(rect([H[1] + 7 + k*C.step, H[2] + off, C.col, C.col]));
  return {W: (sw ? V : U) + 2*M, H: (sw ? U : V) + 2*M, rooms, ways, cols, gorge: rect(GORGE), span: rect(SPAN), entrance: at('in'), exit: at('out'), hall: at('hall'), from: at('foot'), near: at('near'), far: at('far'), ahead: dir(1, 0), up: dir(0, -1)};
}
/* the plan carved onto the floor's cells; the rooms pushed as every other floor's are */
export function layVast(P, W, T, tiles, roomOf, rooms){
  const fill = (R, id) => { for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++){ tiles[y*W + x] = T.FLOOR; roomOf[y*W + x] = id; } };
  for (const R of P.rooms){ rooms.push({id: R.id, x: R.x, y: R.y, w: R.w, h: R.h, cx: R.x + R.w/2, cy: R.y + R.h/2, type: 'hall', links: [], shape: 'vast', vast: R.vid, vuse: R.use}); fill(R, R.id); }
  for (const w of P.ways){ fill(w, -1); rooms[w.a].links.push(w.b); rooms[w.b].links.push(w.a); }
  fill(P.span, -1); rooms[P.near].links.push(P.far); rooms[P.far].links.push(P.near);
  Object.assign(rooms[P.hall], {court: true, hostFrom: P.from, hostDir: P.ahead});
}
/* the chasm and its bridge, and the long stair's treads, told to the finished floor in the shapes sprawl.js uses */
export function vastMarks(d, P){
  const n = d.W*d.H, chasm = new Uint8Array(n), bridge = new Uint8Array(n), thin = new Uint8Array(n), tread = new Uint8Array(n), band = [], br = [], G = P.gorge, S = P.span;
  const inS = (x, y) => x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h;
  for (let y = G.y; y < G.y + G.h; y++) for (let x = G.x; x < G.x + G.w; x++){ const i = y*d.W + x; if (inS(x, y)){ bridge[i] = 1; thin[i] = 1; br.push(i); } else { chasm[i] = 1; band.push(i); } }
  const long = S.w > S.h, a = long ? [S.x, S.y + (S.h >> 1)] : [S.x + (S.w >> 1), S.y], b = long ? [S.x + S.w - 1, a[1]] : [a[0], S.y + S.h - 1];
  /* the stair climbs towards the hall: flights of steps with a landing between; 1 a step's edge, 2 its tread, 3 a landing */
  const st = P.ways.find(w => w.kind === 'stair'), [ux, uy] = P.up, len = ux ? st.w : st.h;
  for (let y = st.y; y < st.y + st.h; y++) for (let x = st.x; x < st.x + st.w; x++){ const k = ux ? (ux > 0 ? x - st.x : st.x + st.w - 1 - x) : (uy > 0 ? y - st.y : st.y + st.h - 1 - y), f = k % 11; tread[y*d.W + x] = f >= 8 || k >= len - 1 ? 3 : 1 + (f & 1); }
  Object.assign(d, {vast: {hall: P.hall, from: P.from, up: P.up, ahead: P.ahead, stair: [st.x, st.y, st.w, st.h], cols: P.cols.map(c => [c.x, c.y])}, tread, chasm, bridge, thin, chasms: [{room: P.near, band, bridge: br, ends: [a, b], across: Math.max(S.w, S.h)}]});
  return d;
}

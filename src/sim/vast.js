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
  if (near < VAST.reach ? run.vastUp >= VAST.up + VAST.press + (near < VAST.touch ? VAST.more : 0) : run.vastFull || run.vastUp >= VAST.up || run.t < (run.vastCalm || 0)){ f.still = 'at its post, the troop before it still fighting'; f.stillT = run.t; return true; }
  run.vastUp++; return false; }
/* how many are up who are not of the host: its first rank lets the party finish with them before it comes on */
export const strays = run => { let n = 0; for (const o of run.foes) if (o.alive && o.aware && o.hostW == null) n++; return n; };
export const VAST = {up: 12, reach: 4.4, press: 12, touch: 3.3, more: 6, line: 3, calm: 10, gap: 7, most: 20, gen: 8, see: 14, file: 14, host: 56, rows: 7, margin: 4, tread: 3,
  hall: {step: 8, col: 3, aisle: [7, 30]},      // (see: cells of the hall known round a hero) the columns: how far apart down the hall, how thick, and how far in from each long side
  stairW: 10, bridge: 3};
/* which floor of a contract is laid vast: the middle one, once, of a dungeon marked for it */
export const vastOn = (opts, floor) => !!(opts && (opts.gen || 1) >= VAST.gen && opts.sprawl && !opts.deepOff && opts.where && opts.where.vast && floor === (opts.floors || 3) >> 1);
export const vastKind = opts => ['row', 'split'].includes(opts.where.vast) ? opts.where.vast : 'hall';

/* the plan, in cells of its own (u along the hall, v across): [id, u, v, w, h, what it is, how many it holds beside the usual] */
const ROOMS = [
  ['in',    31, 100, 16, 16, 'entrance'],
  ['foot',   3, 98, 16, 18, 'hall', 1.1],
  ['hall',   3, 20, 64, 40, 'guard', 1],
  ['near',  73, 26,  6, 28, 'hall', 1.1],
  ['far',   97, 26, 10, 28, 'hall', 1.1],
  ['out',   91, 62, 22, 22, 'end', 1],
  ['a',      5,  0, 16, 14, 'crypt', 3.4],
  ['b',     27,  0, 16, 14, 'armoury', 3.8],
  ['c',     49,  0, 16, 14, 'library', 3.4],
  ['d',     33, 66, 16, 14, 'crypt', 3.4],
  ['e',     53, 66, 16, 14, 'guard', 2.6],
  ['f',     53, 100, 16, 16, 'armoury', 2.6],
  ['g',     94,  4, 16, 14, 'crypt', 3.4],
  ['h',     94, 92, 16, 14, 'library', 3.4]];
/* the ways between them: [from, to, u, v, w, h, kind] */
const WAYS = [
  ['in', 'foot', 19, 102, 12, 10, 'way'],
  ['foot', 'hall', 6, 60, 18, 38, 'stair'],
  ['hall', 'near', 67, 35, 6, 10, 'way'],
  ['far', 'out', 97, 54, 10, 8, 'way'],
  ['hall', 'a', 10, 14, 6, 6, 'side'], ['hall', 'b', 32, 14, 6, 6, 'side'], ['hall', 'c', 54, 14, 6, 6, 'side'],
  ['hall', 'd', 38, 60, 6, 6, 'side'], ['hall', 'e', 58, 60, 6, 6, 'side'],
  ['in', 'f', 47, 105, 6, 6, 'side'], ['far', 'g', 99, 18, 6, 8, 'side'], ['out', 'h', 99, 84, 6, 8, 'side']];
/* The Long Row (the first legendary dungeon's fourth floor): the same bones, the hall a covered street 64 long and 24 wide,
   its back wall one unbroken terrace of front doors (view/karnstreet.js), the homes opening off its near side */
const ROW_ROOMS = [
  ['in',    31, 100, 16, 16, 'entrance'],
  ['foot',   3, 98, 16, 18, 'home', 1.1],
  ['hall',   3, 36, 64, 24, 'guard', 1],
  ['near',  73, 26,  6, 28, 'home', 1.1],
  ['far',   97, 26, 10, 28, 'home', 1.1],
  ['out',   91, 62, 22, 22, 'end', 1],
  ['a',     27, 66, 12, 12, 'home', 2.6],
  ['b',     43, 66, 12, 12, 'home', 2.6],
  ['c',     59, 66, 12, 12, 'home', 2.6],
  ['d',     27, 82, 12, 10, 'home', 1.6],
  ['e',     43, 82, 12, 10, 'home', 1.6],
  ['f',     53, 100, 14, 14, 'home', 2.6],
  ['g',     94,  8, 16, 12, 'home', 2.8],
  ['h',     94, 92, 14, 12, 'home', 2.8],
  ['i',     73, 101, 12, 12, 'home', 2]];
const ROW_WAYS = [
  ['in', 'foot', 19, 102, 12, 10, 'way'],
  ['foot', 'hall', 6, 60, 18, 38, 'stair'],
  ['hall', 'near', 67, 38, 6, 10, 'way'],
  ['far', 'out', 97, 54, 10, 8, 'way'],
  ['hall', 'a', 31, 60, 4, 6, 'side'], ['hall', 'b', 47, 60, 4, 6, 'side'], ['hall', 'c', 62, 60, 4, 6, 'side'],
  ['a', 'd', 31, 78, 4, 4, 'side'], ['b', 'e', 47, 78, 4, 4, 'side'],
  ['in', 'f', 47, 105, 6, 4, 'side'], ['far', 'g', 99, 20, 6, 6, 'side'], ['out', 'h', 98, 84, 5, 8, 'side'], ['f', 'i', 67, 105, 6, 4, 'side']];
/* what each home is, dealt by the visit: no kind twice on a floor */
export const HOMES = ['kitchen', 'bunks', 'washhouse', 'school', 'cobbler', 'pawn', 'sickroom', 'shrine', 'coal', 'pigeons', 'rent', 'wake', 'garden', 'barber', 'toys', 'letters'];
/* and what each room of the works under them is (set 'works'), dealt the same way */
export const SHOPS = ['toolstore', 'chainlocker', 'sandfloor', 'coreroom', 'weighhouse', 'mess', 'patternroom', 'scrapyard', 'quenchroom', 'smithy', 'castings', 'wheelpit'];
/* Two Landings: from the landing two ways climb the two faces of a gulf sixteen wide, each a gallery along its edge in
   three lengths with homes off it, each in sight of the other's lamps. At their ends a door apiece onto the landing above,
   and both want both bars (sim/split.js). The two sides are never the same: other homes, other depths */
const SPLIT_ROOMS = [
  ['in',    40, 95, 24, 15, 'entrance'],
  ['a1',    36, 68, 8, 20, 'home', 2],   ['a2', 36, 46, 8, 22, 'home', 2], ['a3', 36, 24, 8, 22, 'home', 2],
  ['ha',    18, 72, 14, 12, 'home', 1.6], ['hb', 16, 49, 16, 12, 'home', 1.8], ['hc', 20, 26, 12, 13, 'home', 1.6],
  ['b1',    60, 68, 8, 20, 'home', 2],   ['b2', 60, 46, 8, 22, 'home', 2], ['b3', 60, 24, 8, 22, 'home', 2],
  ['hd',    72, 69, 12, 14, 'home', 1.6], ['he', 72, 47, 16, 13, 'home', 1.8], ['hf', 72, 28, 13, 12, 'home', 1.6],
  ['meet',  40, 4, 24, 14, 'home', .1],
  ['out',   74, 3, 22, 18, 'end', 1]];
const SPLIT_WAYS = [
  ['in', 'a1', 40, 88, 4, 7, 'way'], ['a1', 'a2', 36, 68, 0, 0, 'way'], ['a2', 'a3', 36, 46, 0, 0, 'way'], ['a3', 'meet', 40, 18, 4, 6, 'way'],
  ['in', 'b1', 60, 88, 4, 7, 'way'], ['b1', 'b2', 60, 68, 0, 0, 'way'], ['b2', 'b3', 60, 46, 0, 0, 'way'], ['b3', 'meet', 60, 18, 4, 6, 'way'],
  ['a1', 'ha', 32, 75, 4, 4, 'side'], ['a2', 'hb', 32, 53, 4, 4, 'side'], ['a3', 'hc', 32, 31, 4, 4, 'side'],
  ['b1', 'hd', 68, 73, 4, 4, 'side'], ['b2', 'he', 68, 50, 4, 4, 'side'], ['b3', 'hf', 68, 32, 4, 4, 'side'],
  ['meet', 'out', 64, 8, 10, 5, 'way']];
const TWO = {gorge: [44, 24, 16, 69], a: ['a1', 'ha', 'a2', 'hb', 'a3', 'hc'], b: ['b1', 'hd', 'b2', 'he', 'b3', 'hf'], doors: [[40, 20, 4, 1], [60, 20, 4, 1]], bars: [[37, 25, 1, 1], [66, 25, 1, 1]], part: [52, 99, 1, 1], meet: [52, 9, 1, 1]};
const PLAN = {hall: () => [ROOMS, WAYS], row: () => [ROW_ROOMS, ROW_WAYS], split: () => [SPLIT_ROOMS, SPLIT_WAYS]};
const GORGE = [79, 26, 18, 28], SPAN = [79, 39, 18, 3], U = 113, V = 116;

/* The long stair truly climbs. The sim's floor is flat, so the flight is laid as it is seen: a pace of true height is
   sixteen of a cell's pixels up the screen, the same as a cell nearer the top on both axes. So each step is a riser (a
   third of a cell) and its tread (one cell), and the whole flight drifts a cell sideways for every cell it has climbed.
   Three flights of eight steps with a landing after each of the first two: 128 pixels up, about five people. It is only
   ever laid climbing away from the eye, so its risers face us. */
export const FLIGHT = {w: 10, steps: 8, rise: 16/3, land: 3, run: 38, up: 128};
const FL = FLIGHT.steps*4/3 + FLIGHT.land;
/* at s cells from the foot along the flat floor: z the height of what is seen there, top the tread it belongs to (the
   one above, on a riser), riser how far up a riser's face (0 to 1, -1 on a tread), n the step, land on a landing */
export function flightAt(s){ if (s <= 0) return {z: 0, top: 0, riser: -1, n: -1, land: true}; if (s >= FLIGHT.run) return {z: FLIGHT.up, top: FLIGHT.up, riser: -1, n: 24, land: true};
  const f = Math.min(2, Math.floor(s/FL)), q = s - f*FL, j = Math.min(FLIGHT.steps - 1, Math.floor(q*3/4)), a = q - j*4/3, n = f*FLIGHT.steps + j, z0 = n*FLIGHT.rise, r = a*3;
  return r < 1 ? {z: z0 + r*FLIGHT.rise, top: z0 + FLIGHT.rise, riser: r, n, land: false} : {z: z0 + FLIGHT.rise, top: z0 + FLIGHT.rise, riser: -1, n, land: a > 4/3}; }
/* a point of the floor told along the flight (s) and across it (l, 0 to its width; true, its drift taken out) */
export const alongFlight = (F, x, y) => { const s = F.base - (F.sw ? x : y), l = (F.sw ? y : x) - F.edge; return [s, l + flightAt(s).z/16]; };

/* the plan turned: four ways round, each as it is or mirrored, the stair always climbing up the screen */
export function vastPlan(turn, kind, seed, works){
  const M = VAST.margin, sw = !!(turn & 4), fu = !!(turn & 1), fv = false; let [ROOMS, WAYS] = PLAN[kind || 'hall']();
  /* (the gallery across the gulf from us has its homes cut in the rock behind it, where its own tiers would hide them: one stands open, the rest of its people are out on the gallery) */
  if (kind === 'split'){ const far = fu ? 'b' : 'a', shut = fu ? ['hd', 'hf'] : ['ha', 'hc']; ROOMS = ROOMS.filter(q => !shut.includes(q[0])).map(q => q[0][0] === far && /\d/.test(q[0]) ? [...q.slice(0, 6), 2.7] : q); WAYS = WAYS.filter(q => !shut.includes(q[1])); }
  /* (the flight drifts one way on the screen whichever way round the plan lies, so what stands at its foot stands clear of it) */
  const TW = kind === 'split' ? TWO : null, low = q => !TW && !fu && ['foot', 'in', 'f'].includes(q) ? 8 : 0;
  const rect = ([u, v, w, h]) => { const a = fu ? U - u - w : u, b = fv ? V - v - h : v; return sw ? {x: b + M, y: a + M, w: h, h: w} : {x: a + M, y: b + M, w, h}; };
  const dir = (du, dv) => { const a = fu ? -du : du, b = fv ? -dv : dv; return sw ? [b, a] : [a, b]; };
  const at = id => ROOMS.findIndex(q => q[0] === id);
  const rooms = ROOMS.map(([id, u, v, w, h, use, mass], i) => Object.assign({id: i, vid: id, use, mass}, rect([u + low(id), v, w, h])));
  const ways = WAYS.map(([a, b, u, v, w, h, kind]) => Object.assign({a: at(a), b: at(b), kind}, rect([u + (kind === 'stair' ? 0 : low(a)), v, w, h])));
  const sr = ways.find(w => w.kind === 'stair'); if (sr) sr.flight = {sw, base: sw ? sr.x + sr.w : sr.y + sr.h, edge: (sw ? sr.y : sr.x) + 8};      // (from its foot's edge up; the far side of its foot)
  /* the columns' first cells: two lines down the hall, clear of the ways in and of the middle */
  const H = ROOMS[at('hall')], cols = [], C = VAST.hall;
  if (kind !== 'row' && !TW) for (const off of C.aisle) for (let k = 0; k < 7; k++) cols.push(rect([H[1] + 7 + k*C.step, H[2] + off, C.col, C.col]));
  const deck = (works ? SHOPS : HOMES).map((h, i) => [Math.imul((seed | 0) ^ (i + 1)*2654435761, 1597334677) >>> 0, h]).sort((a, b) => a[0] - b[0]).map(q => q[1]); let dealt = 0;
  if (kind === 'row' || TW){ for (const q of rooms) if (q.use === 'home') q.home = ['foot', 'near', 'far', 'a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'meet'].includes(q.vid) ? 'landing' : deck[dealt++ % deck.length];
  } else if (works) for (const q of rooms) if (!['in', 'out', 'hall'].includes(q.vid)) q.home = ['foot', 'near', 'far'].includes(q.vid) ? 'landing' : deck[dealt++ % deck.length];      // (the works' great hall: each room off it a shop of theirs)
  return {kind: kind || 'hall', W: (sw ? V : U) + 2*M, H: (sw ? U : V) + 2*M, rooms, ways, cols, gorge: rect(TW ? TW.gorge : GORGE), span: TW ? null : rect(SPAN), two: TW && {rooms: [null, TW.a.map(at).filter(i => i >= 0), TW.b.map(at).filter(i => i >= 0)], doors: TW.doors.map(rect), bars: TW.bars.map(rect), part: rect(TW.part), meet: rect(TW.meet)}, entrance: at('in'), exit: at('out'), hall: at('hall'), from: at('foot'), near: at('near'), far: at('far'), ahead: dir(1, 0), up: dir(0, -1)};
}
/* the plan carved onto the floor's cells; the rooms pushed as every other floor's are */
export function layVast(P, W, T, tiles, roomOf, rooms){
  const fill = (R, id) => { for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++){ tiles[y*W + x] = T.FLOOR; roomOf[y*W + x] = id; } };
  for (const R of P.rooms){ rooms.push({id: R.id, x: R.x, y: R.y, w: R.w, h: R.h, cx: R.x + R.w/2, cy: R.y + R.h/2, type: 'hall', links: [], shape: 'vast', vast: R.vid, vuse: R.use, ...(R.home ? {home: R.home} : {})}); fill(R, R.id); }
  for (const w of P.ways){ if (!w.flight) fill(w, -1); else for (let k = 0; k < FLIGHT.run; k++){ const l = Math.round(w.flight.edge - flightAt(k + .5).z/16), q = w.flight.base - 1 - k; fill(w.flight.sw ? {x: q, y: l, w: 1, h: FLIGHT.w} : {x: l, y: q, w: FLIGHT.w, h: 1}, -1); } rooms[w.a].links.push(w.b); rooms[w.b].links.push(w.a); }
  if (P.two) return void 0;
  fill(P.span, -1); rooms[P.near].links.push(P.far); rooms[P.far].links.push(P.near);
  Object.assign(rooms[P.hall], {court: true, hostFrom: P.from, hostDir: P.ahead});
}
/* the chasm and its bridge, and the long stair's treads, told to the finished floor in the shapes sprawl.js uses */
export function vastMarks(d, P){ return P.two ? twoMarks(d, P) : hallMarks(d, P); }
/* a split floor told to the run: whose each cell is, the doors (shut when two parties come in: sim/split.js), the bars, and where in each room a party walks to */
function twoMarks(d, P){ const X = P.two, W = d.W, n = W*d.H, chasm = new Uint8Array(n), of = new Uint8Array(n), G = P.gorge, free = i => d.tiles[i] === 1 && !(d.block && d.block[i]) && !(d.solid && d.solid[i]);
  for (let y = G.y; y < G.y + G.h; y++) for (let x = G.x; x < G.x + G.w; x++)chasm[y*W + x] = 1;
  for (const s of [1, 2]) for (const r of X.rooms[s]){ const R = d.rooms[r]; for (let y = R.y - 7; y < R.y + R.h + 7; y++) for (let x = R.x - 7; x < R.x + R.w + 7; x++){ const i = y*W + x; if (x < 0 || y < 0 || x >= W || y >= d.H || of[i] && d.roomOf[i] !== r) continue; if (d.roomOf[i] === r || d.roomOf[i] < 0 && d.tiles[i]) of[i] = s; }
    let best = null, bd = 1e9; for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++) if (free(y*W + x)){ const q = Math.hypot(x + .5 - R.cx, y + .5 - R.cy); if (q < bd){ bd = q; best = [x + .5, y + .5]; } } [R.gx, R.gy] = best || [R.cx, R.cy]; }
  const doors = []; for (const D of X.doors) for (let y = D.y; y < D.y + D.h; y++) for (let x = D.x; x < D.x + D.w; x++)doors.push(y*W + x); const gates = X.doors.map((D, i) => ({look: 'iron', gate: i, cells: Array.from({length: Math.max(D.w, D.h)}, (_, k) => (D.y + (D.h > 1 ? k : 0))*W + D.x + (D.w > 1 ? k : 0)), at: [P.rooms[P.entrance].cx, P.rooms[P.entrance].cy]}));
  const mid = q => [q.x + .5, q.y + .5], ga = P.rooms.filter(q => /^a\d/.test(q.vid)), gb = P.rooms.filter(q => /^b\d/.test(q.vid)), box = L => { const x = Math.min(...L.map(q => q.x)), y = Math.min(...L.map(q => q.y)); return {x, y, w: Math.max(...L.map(q => q.x + q.w)) - x, h: Math.max(...L.map(q => q.y + q.h)) - y}; }, gal = [box(ga), box(gb)].sort((p, q) => p.x + p.y - q.x - q.y);
  /* each winch in its cell, and the free cell it is worked from, towards its gallery's middle */
  const stand = [null], face = [0]; X.bars.forEach((q, s) => { const i = q.y*W + q.x, R = d.rooms[d.roomOf[i]] || {cx: q.x, cy: q.y}; d.props = d.props.filter(p => (p.y | 0)*W + (p.x | 0) !== i); if (d.solid) d.solid[i] = 1; if (d.block) d.block[i] = 1;
    const D = [[1, 0], [0, -1], [-1, 0], [0, 1]].map(([a, b], k) => [Math.hypot(q.x + a - R.cx, q.y + b - R.cy), a, b, k]).filter(z => free(i + z[1] + z[2]*W)).sort((a, b) => a[0] - b[0])[0] || [0, 0, 1, 3]; stand.push([q.x + D[1] + .5, q.y + D[2] + .5]); face.push(D[3]); });
  return Object.assign(d, {vast: {kind: 'split', hall: -9, from: -9, up: P.up, ahead: P.ahead, cols: [], galleries: gal}, tread: new Uint8Array(n), chasm, bridge: new Uint8Array(n), chasms: [], split: {rooms: X.rooms, of, doors, gates, stand, face, bars: [null, mid(X.bars[0]), mid(X.bars[1])], part: mid(X.part), meet: mid(X.meet), up: [0, 0, 0]}}); }
function hallMarks(d, P){
  const n = d.W*d.H, chasm = new Uint8Array(n), bridge = new Uint8Array(n), thin = new Uint8Array(n), tread = new Uint8Array(n), band = [], br = [], G = P.gorge, S = P.span;
  const inS = (x, y) => x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h;
  for (let y = G.y; y < G.y + G.h; y++) for (let x = G.x; x < G.x + G.w; x++){ const i = y*d.W + x; if (inS(x, y)){ bridge[i] = 1; thin[i] = 1; br.push(i); } else { chasm[i] = 1; band.push(i); } }
  const long = S.w > S.h, a = long ? [S.x, S.y + (S.h >> 1)] : [S.x + (S.w >> 1), S.y], b = long ? [S.x + S.w - 1, a[1]] : [a[0], S.y + S.h - 1];
  /* the stair climbs towards the hall: flights of steps with a landing between; 2 a step, 3 a landing */
  const st = P.ways.find(w => w.kind === 'stair'), F = st.flight;
  for (let y = st.y; y < st.y + st.h; y++) for (let x = st.x; x < st.x + st.w; x++){ const i = y*d.W + x; if (d.tiles[i] && d.roomOf[i] < 0) tread[i] = flightAt(alongFlight(F, x + .5, y + .5)[0]).land ? 3 : 2; }
  /* its fires: a pair at the foot, on each landing and at the top, by the edges */
  for (const s of [1.5, 12.2, 25.9, 36.4]) for (const l of [.5, FLIGHT.w - .5]){ const c = Math.floor(l - flightAt(s).z/16 + F.edge), q = Math.floor(F.base - s), [x, y] = F.sw ? [q, c] : [c, q], i = y*d.W + x; if (tread[i] && !d.props.some(p => (p.x | 0) === x && (p.y | 0) === y)){ d.props.push({type: 'f_brazier_stone', x: x + .5, y: y + .5, light: 1, solid: true}); if (d.solid) d.solid[i] = 1; } }
  /* the rock beside the flight is not walled up: it stands free in the dark (drawn so by view/vaststair.js) */
  const bare = new Uint8Array(d.W*d.H); for (let i = d.W + 1; i < bare.length - d.W - 1; i++) if (!d.tiles[i]){ let on = 0, off = 0; for (const k of [1, -1, d.W, -d.W, d.W + 1, d.W - 1, 1 - d.W, -d.W - 1]) if (d.tiles[i + k]) tread[i + k] ? on++ : off++; bare[i] = on && !off ? 1 : 0; }
  Object.assign(d, {bare, vast: {kind: P.kind, hall: P.hall, from: P.from, up: P.up, ahead: P.ahead, stair: [st.x, st.y, st.w, st.h], flight: F, cols: P.cols.map(c => [c.x, c.y])}, tread, chasm, bridge, thin, chasms: [{room: P.near, band, bridge: br, ends: [a, b], across: Math.max(S.w, S.h)}]});
  return d;
}

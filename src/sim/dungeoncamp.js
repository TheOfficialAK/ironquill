/* Camping inside a long dungeon (iq-m5-130; the user, 4 Nov: "in very long extended dungeons that days pass in-game,
   they should stop midway and camp to rest as they would").

   A day of the game is 1,800 of the run's seconds, so a long contract lives through days below ground. After about a
   day's waking hours inside (DCAMP.wake), or sooner once the party is worn (hurt, short of draughts and bandages, low in
   spirit: DCAMP.worn at the earliest), the party makes camp for the night. Never in a fight, at the lair door, in the
   Deathmark arena, while a puzzle, a quest's work or the ladder's rush is under way, nor while others met inside are in
   sight; on the last floor, a party that has seen the lair and is not worn presses on to finish rather than sleep.

   The spot (campSpot): a room they have seen and cleared, near (a path's length), a dead end or a small room before a
   great hall, never on a trap, a puzzle's cells, a chasm, deep water or the stairs, with room round a middle for a fire
   or a lantern and a bed for each. By the dungeon's kind (CAMP_STYLE): built halls are barricaded at their doorway with
   what lies about and lit by a shuttered lantern (no smoke under a low roof); mines, caves, dens and digs keep a small
   fire of what wood is found and set a watch at the mouth; wet places take the lantern. Always someone on watch, turn
   and turn about (DCAMP.watch hours a turn).

   The night (busy 'night', phases go, pitch, sleep, strike): they walk to their beds, a supper and the beds laid out
   (bread and a torch's oil used, wounds dressed), then sleep while the dungeon's clock runs DCAMP.pace times faster (as
   the camp clock above ground, main.js campPace); mending through the night (DCAMP.mend of what is missing, a quiet
   night's bonus on what is left, a disturbed night never mends less), a small capped mood (DCAMP.mood), then they break
   camp and go on. What happens in the night comes from the place (DISTURB, weighted by the kind, the country, the
   weather felt below, the grade): sounds and stirrings the watch hears, water or cold, vermin at the bread, and now and
   then something that wanders in, fought for real on the combat engine (the watch's dice say whether it is heard in
   time). The happenings are kept private, as the camp's above ground: only counted outside the game (run.nights).

   Seeded on its own stream (run.cr), so a contract that never camps is drawn exactly as before; deterministic. The
   summary model reads the same nights (sim/away.js NIGHT_AWAY), so time away and a watched contract agree. */
import { GUARD_CALL } from './followtalk.js';      /* the guards' call in a grand dungeon's camp (the user, 1 Dec) */
import { noteUse } from './itemuse.js';      // each loaf and bandage kept in the contract's record (iq-m5-333)
import { stressCamp } from './stress.js';
import { rng, hashSeed } from './rng.js';
import { HOUR } from './realm.js';
import { passable } from './path.js';

export const DCAMP = {
  wake: 15,            // hours awake before they make camp for the night (a day's waking hours, dawn to nightfall; without the realm's clock, counted from going in)
  worn: 10,            // the earliest a worn party makes camp
  night: [7, 8.5],     // hours of rest
  pace: 48,            // the clock while they sleep a quiet night (the user, 28 Nov: faster still, a quiet night is only grass growing; about eight seconds at 1x); anything that happens, back to the game's own pace
  calm: 8,             // seconds (at the dungeon's pace) the clock stays at the game's own pace after something happens in the night
  watch: 2,            // hours a turn on watch
  reach: 48,           // the longest walk (cells) they will take to a better spot
  pitch: 14, strike: 12,      // seconds (at the dungeon's own pace) to make camp and to break it
  mend: .6, quiet: .1, // a night mends this share of what is missing; a quiet night this much more of what is left
  mood: {quiet: .02, rough: -.01, hungry: -.01, cap: .06},
  bread: .5,           // loaves a hero a night (rounded up)
  disturb: .42,        // the chance something happens in a night, before the place and the grade lean it
  second: .25,         // the chance of a second, later in the night
  regroup: 1,          // hours of night left worth going back to bed for after a fight
  /* by the realm's clock (iq-m5-324b, the user, 21 Nov: the realm said 18:10 while the dungeon said morning): the hours
     counted from when the party last woke (06:00 of the day on the road, or the end of its last night inside), turning
     in around the realm's nightfall (earlier only when worn), waking at the realm's dawn */
  dawn: 6, dusk: 21,   // the realm's dawn and nightfall, in hours
  least: 8,            // hours awake at the least before they turn in at nightfall
  most: 22,            // hours awake at the most, whatever the hour
  short: 4, long: 11   // a night by the realm's clock: from turning in to the realm's dawn, within these hours
};
/* the realm's clock now, by the contract's own (the realm and the dungeon run together, both DCAMP.pace faster while
   they sleep: main.js campPace); null for a run that was not given the realm's clock (an old save's, a test run) */
export const realmNow = run => typeof run.clock0 === 'number' ? run.clock0 + run.t : null;
export const realmHour = run => { const c = realmNow(run); return c == null ? null : (c % (24*HOUR))/HOUR; };
/* the hours since the party last woke as a contract begins: from 06:00 of the day on the road */
export const awakeAtStart = clock0 => { if (typeof clock0 !== 'number') return 0; const h = (clock0 % (24*HOUR))/HOUR; return ((h - DCAMP.dawn + 24) % 24)*HOUR; };
/* hours from now to the realm's next dawn */
const toDawn = hr => (DCAMP.dawn - hr + 24) % 24;
/* how each kind of place is camped in: a barricade at the doorway of a built hall, a lantern or a fire */
export const CAMP_STYLE = {
  crypt: 'hall', abbey: 'hall', temple: 'hall', fort: 'hall', vault: 'hall', gate: 'hall', tower: 'hall', barrow: 'hall', sewer: 'wet', feyhall: 'hall', forge: 'hall',
  mine: 'wild', quarry: 'wild', dig: 'wild', cave: 'wild', den: 'wild', giant: 'wild', wreck: 'wet', chalk: 'wild', banks: 'wild', staithe: 'wet', saltern: 'wild', undermere: 'wet', logworks: 'wild'
};
/* the night's happenings (private: never named outside the game; counted only). k: its kind (foe: something wanders in
   and is fought; the rest are heard, felt or found, with a small effect); w: weight; when: the places that know it
   (style, kind, country, weather felt below, the family below); fx: restless (the night counts as disturbed), food (a
   loaf lost), mood; lines: what the chronicle says, a few ways (one picked by the camp's stream) */
export const DISTURB = [
  {k: 'foe', w: 1, fx: {restless: 1}, lines: ['Something comes out of the dark towards the camp.', 'Footfalls in the passage: something has found the camp.', 'The watch sees a shape at the edge of the light.']},
  {k: 'sound', w: 1.4, fx: {restless: 1, mood: -.005}, lines: ['A long scrape somewhere below. Then nothing.', 'Far off, stone grinds on stone. The watch listens a long while.', 'A sound like breathing in the walls. It stops.']},
  {k: 'sound', w: 1, fx: {}, lines: ['A drip, steady as a clock. The watch counts it to stay awake.', 'A loose stone settles somewhere. The watch looks round and lets it be.']},
  {k: 'dead', w: 1.2, when: {fam: ['undead'], kind: ['crypt', 'barrow', 'abbey', 'temple']}, fx: {restless: 1, mood: -.01}, lines: ['Cold air moves through the camp though nothing opens.', 'Whispering beyond the barricade, in no tongue the watch knows.', 'The lantern gutters and bends towards the dark, then steadies.']},
  {k: 'water', w: 1.3, when: {wx: ['flood', 'drip'], terrain: ['marsh', 'fen'], style: ['wet']}, fx: {restless: 1, mood: -.01}, lines: ['Water creeps across the floor. They drag the bedrolls to higher stone.', 'The drip becomes a trickle, then a stream past the beds. Nobody sleeps well after.']},
  {k: 'cold', w: 1.1, when: {wx: ['frost', 'draft'], terrain: ['peaks']}, fx: {restless: 1, mood: -.01}, lines: ['A draught finds every gap in the blankets.', 'Rime creeps over the packs. They sleep huddled close.']},
  {k: 'ash', w: 1, when: {wx: ['ash'], terrain: ['ash']}, fx: {restless: 1, mood: -.005}, lines: ['Warm ash sifts down from the roof onto the sleepers.', 'The air turns thick and hot for an hour, then clears.']},
  {k: 'vermin', w: 1, fx: {food: -1}, lines: ['Rats get into the packs before the watch drives them off. A loaf is spoiled.', 'Something small and quick runs off with part of the bread.']},
  {k: 'calm', w: 1.2, fx: {mood: .01}, lines: ['A quiet watch. The sleepers breathe slow and even.', 'Nothing stirs. The watch mends a strap by the light.']},
  {k: 'others', w: 2, when: {others: true}, fx: {restless: 1}, lines: ['Lantern light passes in a far passage: the others down here are still at work.']}
];
/* who may camp: a real contract (not a test run, a scene or a raid) */
export const campsHere = run => !!(run.sprawl && !run.scene && !run.raid);
const awakeH = run => (run.awake || 0)/HOUR;
/* is the party worn: hurt, short of draughts and bandages, low in spirit, or someone down */
export function worn(run, A){ const st = A.standing(); if (!st.length) return false;
  const hp = st.reduce((a, h) => a + h.hp/h.maxHp, 0)/st.length, mood = st.reduce((a, h) => a + (h.mood || 0), 0)/st.length, S = run.supplies;
  return hp < .5 || S.pot_hp + S.bandage <= 2 || mood < -.35 || run.heroes.some(h => h.downed && !h.dead && !h.grave); }
/* does the party want to make camp now (and can it) */
export function nightWant(run, A){
  if (!campsHere(run) || run.busy || run.door || run.arena || run.fade > 0 || run.state !== 'run' || run.inFight || run.fetch) return false;      // (nor while they go back for their fallen)
  const h = awakeH(run), w = h >= DCAMP.worn && worn(run, A), hr = realmHour(run);
  if (hr == null){ if (h < DCAMP.wake && !w) return false; }
  else if (!w && h < DCAMP.most && !((hr >= DCAMP.dusk || hr < DCAMP.dawn - 1) && h >= DCAMP.least)) return false;      // (by the realm's clock: at nightfall, or worn, or up far too long)
  if (run.lad && run.lad.rush) return false;
  if (run.goal && (run.goal.why === 'hand' || run.goal.why === 'hsearch')) return false;      /* (the room at hand finished first, never left half gathered for bed; at most HAND.most seconds, 28 Nov) */
  if (A.handLeft && A.handLeft()) return false;      /* (nor between two of its finds, a chest searched and the gold beside it not yet: the bigger dungeons left a vault's gold for bed; iq-m5-402) */
  if (run.meet && (run.meet.mode || run.meet.seenNow)) return false;
  if (run.foes.some(f => f.alive && f.aware)) return false;
  if (run.qnpc && run.qnpc.st === 'work') return false;
  // the end is in sight: a party that is not worn presses on to the master rather than sleep within sight of it
  if (run.d.lastFloor && !w){ const lair = run.d.rooms.findIndex(r => r.type === 'boss'); if (lair >= 0 && run.roomSeen && run.roomSeen[lair]) return false; }
  if (run.nightNo && run.t - (run.nightEnd || 0) < 120) return false;      // (a camp a moment ago that could not be made)
  /* the party together first: never camp while one of them is still on a span, a chasm's bridge or a puzzle's ground the
     leader has crossed, or still behind it (they would walk it to reach the beds) */
  { const L = A.leader && A.leader(); if (L){ const S = sideFrom(run, L.x, L.y), W = run.d.W;
    for (const h of run.heroes) if (h.alive && !h.downed && !h.carried && S[Math.floor(h.y)*W + Math.floor(h.x)] < 0) return false; } }
  return true;
}
/* the cells round a room's doorways (the corridor mouths just outside it) */
export function mouthsOf(d, ri){ const r = d.rooms[ri], out = [];
  for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++){
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) continue; if (x < 0 || y < 0 || x >= d.W || y >= d.H) continue;
    const i = y*d.W + x; if (d.tiles[i] !== 1 && d.tiles[i] !== 2 || d.roomOf[i] === ri) continue;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => d.roomOf[(y + dy)*d.W + x + dx] === ri)) continue;
    out.push(i); }
  return out; }
/* a camp's ground: floor, not the stairs, no solid thing, no trap, no puzzle's cells, no chasm or bridge, no deep water */
function groundOK(run, x, y, bad){ const d = run.d; if (x < 1 || y < 1 || x >= d.W - 1 || y >= d.H - 1) return false; const i = y*d.W + x;
  if (d.tiles[i] !== 1 || d.block[i] || (d.chasm && d.chasm[i]) || (d.bridge && d.bridge[i]) || bad.has(i)) return false;
  return true; }
function badCells(run){ const d = run.d, bad = new Set();
  for (const t of d.traps || []) if (!t.disarmed) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) bad.add((Math.floor(t.y) + dy)*d.W + Math.floor(t.x) + dx);
  for (const p of d.puzzles || []) for (const c of p.cells || []) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) bad.add(c + dy*d.W + dx);
  for (const p of d.props) if (p.solid || p.search || p.chest || p.key || p.light) bad.add(Math.floor(p.y)*d.W + Math.floor(p.x));
  if (d.stairs) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) bad.add((d.stairs[1] + dy)*d.W + d.stairs[0] + dx);
  return bad; }
const BED_RING = [[-2, -1], [2, -1], [-2, 1], [2, 1], [-1, 2], [1, -2], [-3, 0], [3, 0], [0, 3], [0, -3]];
/* the beds round a middle: a bedroll two cells long, each with its head towards the fire; null when there is no room for
   n of them */
function bedsAt(run, cx, cy, n, bad, room){ const d = run.d, used = new Set([cy*d.W + cx]), beds = [];
  const ok = (x, y) => groundOK(run, x, y, bad) && d.roomOf[y*d.W + x] === room && !used.has(y*d.W + x);
  for (const [ox, oy] of BED_RING){ if (beds.length >= n) break; const x = cx + ox, y = cy + oy; if (!ok(x, y)) continue;
    // the foot points away from the fire (the head at the cell nearer it)
    const dirs = Math.abs(ox) >= Math.abs(oy) ? [[Math.sign(ox), 0], [0, Math.sign(oy) || 1], [0, -(Math.sign(oy) || 1)]] : [[0, Math.sign(oy)], [Math.sign(ox) || 1, 0], [-(Math.sign(ox) || 1), 0]];
    const dir = dirs.find(([dx, dy]) => ok(x + dx, y + dy)); if (!dir) continue; const [dx, dy] = dir;
    used.add(y*d.W + x); used.add((y + dy)*d.W + x + dx);
    beds.push({cell: [x, y], cx: (x + x + dx)/2 + .5, cy: (y + y + dy)/2 + .5, dx, dy, look: beds.length % 4, type: 'bedroll'}); }
  return beds.length >= n ? beds : null; }
/* the spot for the night: a seen, cleared room near the party (a dead end or a small room first) with ground round a
   middle for the fire and a bed for each */
/* how far each cell is to walk from (x, y), in cells (-1: no way there); the camp's reach is a walk, not a line on the map */
function walkFrom(run, x, y){ const d = run.d, W = d.W, out = new Int32Array(W*d.H).fill(-1), s = Math.floor(y)*W + Math.floor(x), q = [s]; out[s] = 0;
  for (let qi = 0; qi < q.length; qi++){ const i = q[qi], cx = i % W, cy = (i / W) | 0, v = out[i]; if (v >= DCAMP.reach*2) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = cx + dx, ny = cy + dy, j = ny*W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < d.H && out[j] < 0 && passable(d, nx, ny, run.gateOpen)){ out[j] = v + 1; q.push(j); } } }
  return out; }
/* the cells a party crosses only by a puzzle or a span (a bridge over a chasm, a fallen trunk, a puzzle's barrier or
   ford): the night's camp is never on the far side of one from where the party stands (iq-m5-330c, the user: they crossed
   a mossy trunk over a chasm, then came straight back over it to sleep) */
export function crossCells(run){ const d = run.d, N = d.W*d.H, c = new Uint8Array(N);
  for (let i = 0; i < N; i++) if ((d.bridge && d.bridge[i]) || (d.thin && d.thin[i]) || (d.chasm && d.chasm[i])) c[i] = 1;
  for (const p of d.puzzles || []) for (const i of p.cells || []) if (typeof i === 'number') c[i] = 1;
  return c; }
/* where the party can walk without crossing one of them again (its own side) */
export function sideFrom(run, x, y){ const d = run.d, W = d.W, X = crossCells(run), out = new Int32Array(W*d.H).fill(-1), s = Math.floor(y)*W + Math.floor(x), q = [s]; out[s] = 0;
  for (let qi = 0; qi < q.length; qi++){ const i = q[qi], cx = i % W, cy = (i / W) | 0, v = out[i];
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = cx + dx, ny = cy + dy, j = ny*W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < d.H && out[j] < 0 && !X[j] && passable(d, nx, ny, run.gateOpen)){ out[j] = v + 1; q.push(j); } } }
  return out; }
export function campSpot(run, A, n){
  const d = run.d, L = A.leader(); if (!L) return null; const bad = badCells(run), lx = Math.floor(L.x), ly = Math.floor(L.y);
  const foesIn = new Set(run.foes.filter(f => f.alive && !f.hidden && f.kind !== 'cage').map(f => d.roomOf[Math.floor(f.y)*d.W + Math.floor(f.x)]));
  const wet = A.flooded ? A.flooded() : null, cand = [];
  d.rooms.forEach((r, i) => { if (!run.roomSeen || !run.roomSeen[i] || foesIn.has(i) || ['boss', 'vault', 'stairs', 'key'].includes(r.type) || (wet && wet.has(i)) || i === d.exit) return;
    const far = Math.hypot(r.cx - L.x, r.cy - L.y); if (far > DCAMP.reach) return;
    const links = (r.links || []).length, small = r.w*r.h <= 64; cand.push({i, r, s: far*.9 - (links <= 1 ? 14 : links === 2 ? 4 : 0) - (small ? 3 : 0)}); });
  cand.sort((a, b) => a.s - b.s); let walk = null, side = null;
  for (const c of cand.slice(0, 6)){ const r = c.r, mouths = mouthsOf(d, c.i);
    // the middle: the floor cell with room round it, furthest from the doorways (a back wall to sleep against)
    let best = null;
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) for (let x = r.x + 1; x < r.x + r.w - 1; x++){ if (!groundOK(run, x, y, bad) || d.roomOf[y*d.W + x] !== c.i) continue;
      let room = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (groundOK(run, x + dx, y + dy, bad) && d.roomOf[(y + dy)*d.W + x + dx] === c.i) room++;
      if (room < 16) continue; const away = mouths.length ? Math.min(...mouths.map(m => Math.hypot((m % d.W) - x, ((m / d.W) | 0) - y))) : 4;
      const sc = room + Math.min(away, 7)*2; if (!best || sc > best.sc) best = {x, y, sc}; }
    if (!best) continue; const bad2 = new Set(bad); for (const m of mouths) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) bad2.add(m + dy*d.W + dx);      // (a doorway and the cells by it kept clear: the barricade and the way out)
    const beds = bedsAt(run, best.x, best.y, n, bad2, c.i); if (!beds) continue;
    if (!A.reach([L.x, L.y], [best.x + .5, best.y + .5])) continue;
    { const SD = side || (side = sideFrom(run, L.x, L.y)); if (SD[best.y*d.W + best.x] < 0) continue; }      /* (on the party's own side: never back over a span or a puzzle it just crossed) */
    { const WD = walk || (walk = walkFrom(run, L.x, L.y)), w = WD[best.y*d.W + best.x]; if (w < 0 || w > DCAMP.reach*1.5) continue; }      /* (near on the map but a long way round: one that walks faster lay down while the rest were still on the way, and ran back when the camp was given up; iq-m5-270) */
    return {room: c.i, x: best.x, y: best.y, beds, mouths}; }
  return null;
}
/* where the night's light sits and how the doorway is kept */
function styleOf(run){ const k = (run.where && run.where.kind) || 'crypt', wx = run.weather && run.weather.k; let s = CAMP_STYLE[k] || 'hall';
  if (s === 'wild' && (wx === 'flood' || wx === 'drip')) s = 'wet'; return s; }
/* the watch's spot: just inside the main doorway, facing out */
function watchSpot(run, S){ const d = run.d; if (!S.mouths.length) return {at: [S.x + .5, S.y - 1.5], face: [S.x + .5, S.y - 4]};
  let best = null; for (const m of S.mouths){ const mx = (m % d.W) + .5, my = ((m / d.W) | 0) + .5, dd = Math.hypot(mx - S.x, my - S.y); if (!best || dd < best.dd) best = {mx, my, dd}; }
  const ux = (best.mx - S.x - .5)/best.dd, uy = (best.my - S.y - .5)/best.dd; let at = [best.mx - ux*1.6, best.my - uy*1.6];
  if (!groundOK(run, Math.floor(at[0]), Math.floor(at[1]), new Set())) at = [best.mx - ux*.9, best.my - uy*.9];
  return {at, face: [best.mx + ux*2, best.my + uy*2]}; }
/* the barricade: across the doorways of a built hall with two ways in at most (what lies about: crates, sacks, a
   bench on its side); the cells drawn (view/dungeoncamp.js), never blocking what the sim walks */
function barricade(run, S, style){ const d = run.d; if (style !== 'hall' || !S.mouths.length || S.mouths.length > 10) return [];
  const groups = []; for (const m of S.mouths){ const g = groups.find(q => q.some(c => Math.abs((c % d.W) - (m % d.W)) + Math.abs(((c / d.W) | 0) - ((m / d.W) | 0)) <= 1)); if (g) g.push(m); else groups.push([m]); }
  if (groups.length > 2) return []; return groups.flat().map((m, i) => ({c: m % d.W, r: (m / d.W) | 0, look: i % 3})); }
/* the night's plan: its length, the watch's order, what comes in the dark (from the place) */
function planNight(run, A, S, style){
  const r = run.cr, n = run.nightNo, st = A.standing(), dur = (DCAMP.night[0] + r()*(DCAMP.night[1] - DCAMP.night[0]))*HOUR;
  const order = st.slice().sort((a, b) => (A.isScout(b) ? 1 : 0) - (A.isScout(a) ? 1 : 0) || (b.acumen || 0) - (a.acumen || 0)).map(h => h.id);
  const kind = (run.where && run.where.kind) || 'crypt', terr = (run.where && run.where.terrain) || '', wx = run.weather && run.weather.k, fam = run.roster && run.roster.list[0] ? run.roster.list.map(m => m.fam) : ['undead'];
  const fits = D => { const w = D.when; if (!w) return true; if (w.others) return !!run.meet && !run.meet.done && run.meet.O && !['gone', 'road'].includes(run.meet.O.phase);
    return (w.fam && w.fam.some(f => fam.includes(f))) || (w.kind && w.kind.includes(kind)) || (w.wx && w.wx.includes(wx)) || (w.terrain && w.terrain.includes(terr)) || (w.style && w.style.includes(style)); };
  const pool = DISTURB.map((D, i) => ({D, i})).filter(q => fits(q.D) && (q.D.k !== 'foe' || run.roster || run.level)), recent = run.nightSeen || [];
  const chance = Math.min(.8, DCAMP.disturb + .02*(run.grade || 1) + (style === 'wild' ? .06 : style === 'hall' ? -.04 : 0));
  const pick = () => { const L = pool.map(q => ({q, w: q.D.w*(recent.includes(q.i) ? .25 : 1)*(q.D.k === 'foe' ? (style === 'hall' ? .7 : 1.1) : 1)})), tot = L.reduce((a, q) => a + q.w, 0); let x = r()*tot; for (const q of L){ x -= q.w; if (x <= 0) return q.q; } return L[L.length - 1].q; };
  const evs = []; if (pool.length && r() < chance){ evs.push({at: dur*(.2 + r()*.5), ...pick()}); if (r() < DCAMP.second){ const q = pick(); if (q.i !== evs[0].i) evs.push({at: dur*(.72 + r()*.18), ...q}); } }
  for (const e of evs){ e.line = e.D.lines[Math.floor(r()*e.D.lines.length)]; recent.push(e.i); } run.nightSeen = recent.slice(-6);
  return {dur, order, evs, jit: realmHour(run) == null ? 0 : (r() - .5)*.6}; }
/* make camp: the spot, the plan, the walk there */
export function nightBegin(run, A){
  run.cr = run.cr || rng(hashSeed(run.seed >>> 0, 'nightcamp')); run.nightNo = (run.nightNo || 0) + 1;
  const st = A.standing(), C = run.qnpc && run.qnpc.alive !== false && run.qnpc.st !== 'caged' ? run.qnpc : null, n = st.length + (C ? 1 : 0) + run.heroes.filter(h => h.downed && !h.dead).length;
  const S = campSpot(run, A, Math.min(10, n)); if (!S){ run.nightEnd = run.t; return false; }
  const style = styleOf(run), P = planNight(run, A, S, style), W = watchSpot(run, S);
  const N = {kind: 'night', phase: 'go', n: run.nightNo, x: S.x + .5, y: S.y + .5, room: S.room, beds: S.beds, mouths: S.mouths, style, bar: barricade(run, S, style), watch: W.at, face: W.face,
    dur: P.dur, jit: P.jit, order: P.order, evs: P.evs, t: 0, pt: 0, go: 0, turn: 0, rate: {}, rough: false, fought: false, happen: 0, lit: false, barred: false, start: run.t};
  bedsides(run, N);
  // each sleeper a bed: the standing first, the carried and the escort after (sim/questrun.js), by the order they stand in
  const who = [...st, ...run.heroes.filter(h => h.downed && !h.dead), ...(C ? [C] : [])]; N.bedOf = {};
  who.forEach((h, i) => { N.bedOf[h.id] = Math.min(i, N.beds.length - 1); });
  N.goMax = 40 + 3*Math.max(0, ...st.map(h => Math.hypot(h.x - N.x, h.y - N.y)));      // (a camp far down a long corridor: they walk to it, never lie down where the time ran out; iq-m5-141, a contract the paladin's rework played differently found it)
  run.busy = N; run.goal = null;
  for (const h of run.heroes){ h.path = null; h.pathT = 0; if (h.act){ h.act.prop.claim = 0; h.act = null; h.anim.work = 0; } }
  A.log(run.nightNo > 1 && P.dur ? 'Worn out again, the Company makes camp for the night.' : 'The Company makes camp for the night.');
  run.events.push({type: 'nightcamp', x: N.x, y: N.y}); A.ctx('camp', 3, 12);
  return true;
}
const bedOf = (N, e) => N.beds[N.bedOf[e.id] != null ? N.bedOf[e.id] : 0];
/* beside the bed (its head cell, a little towards the fire): where they stand to lay it out and to roll it up */
const besideBed = (N, b) => { if (b.at) return b.at; const hx = b.cx - b.dx*.5, hy = b.cy - b.dy*.5; return [hx + (N.x - hx)*.25, hy + (N.y - hy)*.25]; };
/* where each sleeper stands to lie down: beside the bed's head, a step towards the fire, on open ground. Worked out once
   as the camp is made; a quarter of the way to the fire can land in a wall's cell beside a bed laid along it, and the one
   whose bed it was could never reach it, so the party stood waiting a minute and a half each night with nothing to do
   (the watchdog's grand contract, iq-m5-204). Then the bed's head itself, then its middle */
function bedsides(run, N){ const ok = (x, y) => groundOK(run, Math.floor(x), Math.floor(y), new Set()), R = .3, free = (x, y) => ok(x, y) && ok(x - R, y) && ok(x + R, y) && ok(x, y - R) && ok(x, y + R);      // (a body's width of open ground round it: one by the water's edge stood short of it for good)
  for (const b of N.beds){ b.at = null; const hx = b.cx - b.dx*.5, hy = b.cy - b.dy*.5;
    for (const k of [.25, .15, .05]){ const x = hx + (N.x - hx)*k, y = hy + (N.y - hy)*k; if (free(x, y)){ b.at = [x, y]; break; } }
    if (!b.at) for (const [x, y] of [[hx, hy], [b.cx, b.cy], [b.cx + b.dx*.5, b.cy + b.dy*.5]]) if (free(x, y)){ b.at = [x, y]; break; }
    if (!b.at) b.at = [b.cx, b.cy]; } }
/* a grand dungeon's camp (the user, 1 Dec): the guild's two guards who came down with the Company keep the watch, walking
   slow rounds of the camp (view/grandcamp.js), so no hero sits a turn and every one sleeps the night through; a night's
   visitor is spotted by a guard, who shouts the camp awake, and the guards step back from the fight */
export const guardsWatch = run => !!(run && run.grand && run.sprawl && !run.epic);
export const GUARD_HEAR = .85;
function sentry(run, N){ if (guardsWatch(run)) return null; const id = N.order[N.turn % Math.max(1, N.order.length)]; return run.heroes.find(h => h.id === id && !h.downed) || run.heroes.find(h => !h.downed && N.order.includes(h.id)) || null; }
function lieDown(run, N, h){ const b = bedOf(N, h); h.asleep = true; h.bed = b; h.anim.work = 0; }
function getUp(h){ h.asleep = false; h.bed = null; h.wakeAt = null; h.toBed = false; }
/* the night, a tick at a time (sim/run.js step, outside a fight) */
export function nightStep(run, heroes, A){
  const N = run.busy, C = run.qnpc && run.busy.bedOf[run.qnpc.id] != null ? run.qnpc : null;
  if (N.phase === 'go' || N.phase === 'settle'){ N.go += A.DT; let all = true;
    for (const h of heroes){ if (N.phase === 'settle' && h.asleep) continue; const b = bedOf(N, h), at = besideBed(N, b); h.thruT = run.t + .2; h.thruAll = false; if (!A.move(h, at[0], at[1], .35, N.phase === 'settle' ? .8 : 1)) all = false; }      // (stepping round each other to their beds, as friends do in a small camp: one boxed in by the others stood a minute and a half, iq-m5-204)
    if (C && N.phase === 'settle' && !C.downed && C.st !== 'work'){ const b = bedOf(N, C), at = besideBed(N, b); if (Math.hypot(at[0] - C.x, at[1] - C.y) > .4){ A.moveE(C, at[0], at[1], A.speed*.9, .35); all = false; } }
    if (N.phase === 'settle'){ if (all || N.go > 30){ N.phase = 'sleep'; settle(run, N, A); } return; }
    // (some of them could not get there in time, held up far off: the camp is not made here, and they go on and camp a
    // little later rather than lie down where they stand, far from the fire; iq-m5-144)
    if (!all && N.go > Math.max(40, N.goMax || 0) && heroes.some(h => { const at = besideBed(N, bedOf(N, h)); return Math.hypot(at[0] - h.x, at[1] - h.y) > 6; })){ N.cancelled = true; run.busy = null; run.nightEnd = run.t; for (const h of run.heroes) h.anim.work = 0; A.log('They cannot all reach the spot, and press on to camp further in.'); run.events.push({type: 'camp_end'}); return; }
    if (all || N.go > Math.max(40, N.goMax || 0)){ N.phase = 'pitch'; N.pt = 0; for (const h of heroes){ const b = bedOf(N, h); h.facing = ((b.cx - h.x) - (b.cy - h.y)) > 0 ? 1 : -1; } } return; }
  if (N.phase === 'pitch'){ N.pt += A.DT;
    if (C && !C.downed && C.st !== 'work'){ const at = besideBed(N, bedOf(N, C)); if (Math.hypot(at[0] - C.x, at[1] - C.y) > .4) A.moveE(C, at[0], at[1], A.speed*.9, .35); }      // (the escort to its bed: questTick follows the party only while they walk)
    heroes.forEach((h, i) => { const b = bedOf(N, h), at = besideBed(N, b); if (Math.hypot(at[0] - h.x, at[1] - h.y) > .4){ A.move(h, at[0], at[1], .35, 1); return; } h.anim.work = i % 2 ? 'bandage' : 'light'; });
    if (N.pt > DCAMP.pitch*.35 && !N.lit){ N.lit = true; N.barred = N.bar.length > 0; supper(run, N, A, heroes); }
    if (N.pt >= DCAMP.pitch){ N.phase = 'sleep'; N.t = 0; toTheDawn(run, N); settle(run, N, A);
      A.log(guardsWatch(run) ? 'The guards take the watch, and the Company sleeps the night through.' : N.bar.length ? 'They pile what they can find across the doorway and lie down to sleep, one of them always on watch.' : 'They bank the light and lie down to sleep, one of them always on watch.');
      run.events.push({type: 'nightsleep'}); }
    return; }
  if (N.phase === 'sleep'){ nightTick(run, A, heroes); return; }
  if (N.phase === 'strike'){ N.pt += A.DT;
    heroes.forEach((h, i) => { if (h.asleep) getUp(h); const b = bedOf(N, h), at = besideBed(N, b); if (Math.hypot(at[0] - h.x, at[1] - h.y) > .45) A.move(h, at[0], at[1], .4, 1); else h.anim.work = N.pt < DCAMP.strike*.8 ? (i % 2 ? 'light' : 'bandage') : 0; });
    if (C){ if (C.asleep) getUp(C); }
    if (N.pt > DCAMP.strike*.5) N.barred = false;
    if (N.pt >= DCAMP.strike) breakCamp(run, N, A, heroes); }
}
/* a supper, the beds laid out, the wounds dressed (what the packs hold: bread, a torch's oil, bandages) */
function supper(run, N, A, heroes){ const S = A.supplies, want = Math.ceil(heroes.length*DCAMP.bread);
  { const L0 = heroes[0]; if (S.bread >= want){ S.bread -= want; if (want){ noteUse(run, 'bread', L0); run.ilog.bread.n += want - 1; } } else { N.hungry = true; const had = S.bread; S.bread = 0; const e = had ? noteUse(run, 'bread', L0) : ((run.ilog || (run.ilog = {})).bread || (run.ilog.bread = {n: 0})); e.n += Math.max(0, had - 1); e.hungry = (e.hungry || 0) + 1; } }      /* (each loaf kept in the contract's record, iq-m5-333) */
  if (N.style !== 'wild' && S.torch > 1){ S.torch--; N.oil = true; }
  let used = 0; for (const h of heroes.slice().sort((a, b) => a.hp/a.maxHp - b.hp/b.maxHp)){ if (used >= 2 || S.bandage <= 0 || h.hp >= h.maxHp*.5) break; S.bandage--; used++; h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp*.1)); run.events.push({type: 'heal', x: h.x, y: h.y, n: Math.round(h.maxHp*.1), id: h.id}); noteUse(run, 'bandage', h, {healed: Math.round(h.maxHp*.1)}); } }
/* by the realm's clock, the night lasts from lying down to the realm's dawn (DCAMP.short to DCAMP.long hours), what comes
   in the dark kept at the same share of it */
function toTheDawn(run, N){ const hr = realmHour(run); if (hr == null) return;
  const dur = Math.max(DCAMP.short, Math.min(DCAMP.long, toDawn(hr) + (N.jit || 0)))*HOUR, k = dur/N.dur;
  for (const e of N.evs) e.at *= k; N.dur = dur; N.dawn = true; }
/* everyone to bed but the watch; the night's mending rate from what is missing now */
function settle(run, N, A){ const rem = Math.max(1, N.dur - N.t), w = sentry(run, N);
  for (const h of run.heroes){ if (h.dead) continue; N.rate[h.id] = (h.maxHp - h.hp)*DCAMP.mend*(rem/N.dur)/rem; if (h === w && !h.downed) continue; if (h.downed && !h.carried){ const at = besideBed(N, bedOf(N, h)); if (Math.hypot(at[0] - h.x, at[1] - h.y) > 1.5) continue; } lieDown(run, N, h); }      /* (a fallen friend no one carried lies where he fell, mending, never laid in a bed across the room: Brann slept 11 cells off, iq-m5-353) */
  const C = run.qnpc; if (C && N.bedOf[C.id] != null){ C.asleep = true; C.bed = bedOf(N, C); N.rate.q = (1 - C.hp)*.4/N.dur; }
  if (w){ getUp(w); N.sentry = w.id; } }
/* the hours of sleep: the watch turn and turn about, the mending, what comes in the dark, then morning */
function nightTick(run, A, heroes){ const N = run.busy, dt = A.DT; N.t += dt;
  for (const h of run.heroes){ if (h.dead || !(N.rate[h.id] > 0)) continue; h.hp = Math.min(h.maxHp, h.hp + N.rate[h.id]*dt); }
  const C = run.qnpc; if (C && C.asleep && N.rate.q > 0) C.hp = Math.min(1, C.hp + N.rate.q*dt);
  // the watch: at their post, facing out; the turn changes every DCAMP.watch hours
  // (the one off watch walks back to their bed awake and lies down there: nobody walks in their sleep, iq-m5-144)
  const turn = Math.floor(N.t/(DCAMP.watch*HOUR)); if (turn !== N.turn){ N.turn = turn; const old = run.heroes.find(h => h.id === N.sentry); const w = sentry(run, N); if (w){ getUp(w); w.toBed = false; N.sentry = w.id; } if (old && !old.downed && old !== w) old.toBed = true; }
  for (const h of heroes) if (h.toBed && h.id !== N.sentry){ const b = bedOf(N, h), at = besideBed(N, b); if (Math.hypot(at[0] - h.x, at[1] - h.y) > .4) A.move(h, at[0], at[1], .35, .8); else { h.toBed = false; lieDown(run, N, h); } }
  const w = run.heroes.find(h => h.id === N.sentry && !h.asleep && !h.downed);
  if (w){ if (Math.hypot(N.watch[0] - w.x, N.watch[1] - w.y) > .35){ w.thruT = run.t + .2; w.thruAll = false; A.move(w, N.watch[0], N.watch[1], .3, .8); } else w.facing = ((N.face[0] - w.x) - (N.face[1] - w.y)) > 0 ? 1 : -1; }      // (stepping between the sleepers to the doorway: a friend lying in the way never holds the watch back, iq-m5-200)
  for (const h of heroes) if (h.asleep && h.bed){ const b = h.bed; if (Math.hypot(b.cx - h.x, b.cy - h.y) > .3) A.move(h, b.cx, b.cy, .15, .6); }      // (into the bed: the sleeper lies along it, view/world.js)
  // what comes in the dark
  for (const e of N.evs) if (!e.done && N.t >= e.at){ e.done = true; happen(run, N, A, e, w); }
  if (N.t >= N.dur){ N.phase = 'strike'; N.pt = 0; for (const h of run.heroes){ if (h.asleep) getUp(h); h.toBed = false; } if (C) getUp(C); A.log(wakeWords(run)); run.events.push({type: 'nightwake'}); }
}
/* the words as they wake: morning only between the realm's dawn and noon */
export function wakeWords(run){ const hr = realmHour(run);
  if (hr != null && hr >= DCAMP.dawn - .5 && hr < 12) return 'Morning. They eat, roll up the beds and go on.';
  if (hr != null && (hr >= DCAMP.dusk || hr < DCAMP.dawn - .5)) return 'They wake before dawn, eat, roll up the beds and go on.';
  return 'They wake, eat, roll up the beds and go on.'; }
function happen(run, N, A, e, w){ N.happen++; N.calmT = N.t + DCAMP.calm;      /* (the clock back to the game's pace a moment, so it is seen: nightPace) */ const D = e.D, fx = D.fx || {}; if (fx.restless) N.rough = true;
  if (fx.food) run.supplies.bread = Math.max(0, run.supplies.bread + fx.food);
  if (fx.mood) for (const h of run.heroes) if (!h.dead) h.mood = Math.max(-1, Math.min(1, (h.mood || 0) + fx.mood));
  if (D.k === 'foe'){ wanderer(run, N, A, e, w); return; }
  A.log(e.line, D.k === 'calm' ? '' : 'warn');
  if (w && D.k !== 'calm') A.say(w, e.D.k === 'vermin' ? run.cr.pick(['Get out of it!', 'Off, you!']) : run.cr.pick(['What was that...', 'Hm.', 'Easy. Just the dark.'])); }
/* something wanders in: one or two of the floor's own kind come down the passage; the watch's dice say whether it is
   heard in time (the camp roused at once) or the sleepers wake to it on top of them */
function wanderer(run, N, A, e, w){
  const d = run.d, mouth = N.mouths.length ? N.mouths[Math.floor(run.cr()*N.mouths.length)] : null; let at = null;
  if (mouth != null){ // out along the passage from the doorway, out of the camp's light
    const seen = new Uint8Array(d.W*d.H), q = [[mouth, 0]]; seen[mouth] = 1;
    while (q.length){ const [i, k] = q.shift(); if (k >= 7 && d.roomOf[i] !== N.room){ at = [(i % d.W) + .5, ((i / d.W) | 0) + .5]; break; } if (k > 14) break;
      for (const o of [1, -1, d.W, -d.W]){ const j = i + o; if (j < 0 || j >= d.W*d.H || seen[j] || (d.tiles[j] !== 1 && d.tiles[j] !== 2) || d.block[j] || d.roomOf[j] === N.room) continue; seen[j] = 1; q.push([j, k + 1]); } } }
  if (!at){ A.log('Something scrabbles beyond the light, then goes away.', 'warn'); return; }
  const n = run.grade >= 5 && run.cr() < .4 ? 2 : 1;
  for (let k = 0; k < n; k++){ const f = A.spawnFront(at[0] + k*.4, at[1] + k*.3, d.roomOf[Math.floor(at[1])*d.W + Math.floor(at[0])]); f.aware = true; f.wander = true; }
  N.fought = true; N.rough = true; A.log(e.line, 'bad');
  const G = guardsWatch(run), heard = G ? run.cr() < GUARD_HEAR : w ? A.spot(w, 12 + Math.floor((run.grade || 1)/2), N.style === 'hall' && N.barred ? 3 : 0, ['HEARD IT', 'DOZED OFF']) : false; N.heard = heard;
  if (G) A.log(heard ? run.cr.pick(GUARD_CALL.heard) : run.cr.pick(GUARD_CALL.late), 'warn');      // the guard on rounds sees it first and shouts
  N.alarmAt = run.t; for (const h of run.heroes) if (h.asleep) h.wakeAt = run.t + (heard ? .3 : 1.6 + run.cr()*1.2);
  if (w) A.say(w, heard ? run.cr.pick(['Up! Up! Something comes!', 'To arms!', 'Something in the passage! Up!']) : run.cr.pick(['What the...', 'Where did that come from...']));
}
/* a fight in the night (sim/run.js step): the sleepers wake as the alarm reaches them (heard in time, at once; else a
   moment late); the beds stay where they lie */
export function nightRouse(run){ const N = run.busy; if (!N || N.kind !== 'night') return; if (!N.inFight) N.fightAt = run.t; N.inFight = true; if (N.phase === 'sleep' && !N.alarmAt){ N.alarmAt = run.t; for (const h of run.heroes) if (h.asleep && h.wakeAt == null) h.wakeAt = run.t + .3; }
  for (const h of run.heroes) if (h.asleep && h.wakeAt != null && run.t >= h.wakeAt){ getUp(h); }
  const C = run.qnpc; if (C && C.asleep && run.t >= N.alarmAt + 1) getUp(C); }
/* the fight is over: back to bed if enough of the night is left, else break camp */
export function nightAfterFight(run, A){ const N = run.busy; if (!N || N.kind !== 'night' || !N.inFight) return; N.inFight = false; N.alarmAt = null;
  /* the night goes on while they fight (423: a visitor chased into the Gravecaller's hall, six hours of fighting, then the
     whole rest of the night slept on top of them, 15.1 hours in all): its hours count, and what would have come in them is past */
  if (N.phase === 'sleep' && N.fightAt != null){ N.t += run.t - N.fightAt; for (const e of N.evs) if (e.at <= N.t) e.done = true; } N.fightAt = null;
  for (const h of run.heroes){ if (h.asleep) getUp(h); h.wakeAt = null; }
  if (N.phase === 'sleep' && N.dur - N.t > DCAMP.regroup*HOUR){ N.phase = 'settle'; N.go = 0; A.log('They see to their hurts and lie down again.'); }
  else if (N.phase === 'sleep'){ N.phase = 'strike'; N.pt = 0; A.log('Too little of the night is left to sleep again. They pack up and go on.'); }
  else if (N.phase === 'go' || N.phase === 'pitch'){ N.phase = 'go'; N.go = 0; } }
/* the beds rolled up, the light put out: what the night did, and on they go */
function breakCamp(run, N, A, heroes){
  for (const h of run.heroes){ if (h.asleep) getUp(h); h.anim.work = 0; if (h.dead) continue;
    if (!N.rough) h.hp = Math.min(h.maxHp, h.hp + Math.round((h.maxHp - h.hp)*DCAMP.quiet));
    if (h.downed && !h.grave){ h.downed = false; h.hp = Math.max(h.hp, Math.round(h.maxHp*.25)); A.log(`${h.name} is up again after the night, stiff but on their feet.`); }
    const m = Math.max(-DCAMP.mood.cap, Math.min(DCAMP.mood.cap, (N.rough ? DCAMP.mood.rough : DCAMP.mood.quiet) + (N.hungry ? DCAMP.mood.hungry : 0)));
    h.mood = Math.max(-1, Math.min(1, (h.mood || 0) + m)); }
  stressCamp(run, N.rough ? 'nightRough' : 'night');      // a night's rest lets stress out, and the shaken steady (sim/stress.js, iq-m5-190)
  const C = run.qnpc; if (C && C.asleep) getUp(C);
  const L = run.nights || (run.nights = {n: 0, quiet: 0, rough: 0, happen: 0, fights: 0, hours: 0});
  L.n++; if (N.rough) L.rough++; else L.quiet++; L.happen += N.happen; if (N.fought) L.fights++; L.hours += (run.t - N.start)/HOUR;
  run.busy = null; run.awake = 0; run.nightEnd = run.t; run.events.push({type: 'camp_end'}); run.events.push({type: 'nightend'});
}
/* the dungeon's clock while they sleep (main.js): DCAMP.pace on a quiet stretch of the night, else 1 (a fight, a sentry rousing
   them, a moment after anything happens); the clock only, never what happens */
export const nightPace = run => { const N = run && run.busy; return N && N.kind === 'night' && N.phase === 'sleep' && !N.inFight && !run.inFight && !N.alarmAt && !(N.t < (N.calmT || 0)) ? DCAMP.pace : 1; };
/* the summary model's nights (sim/away.js): how many a contract of this many waking seconds holds, and how long they are */
export const nightsIn = (secs, k) => Math.max(0, Math.floor((secs - (k ? k.grace : 0)*HOUR)/(DCAMP.wake*HOUR*(k ? k.span : 1))));
export const nightLen = () => (DCAMP.night[0] + DCAMP.night[1])/2*HOUR + (DCAMP.pitch + DCAMP.strike + 20);
/* the tip (view/tips.js) and its handbook page, the Company's camp (view/handbook.js) */
export const DCAMP_TIPS = {
  dungeonCamp: {title: 'CAMPED IN THE DUNGEON', what: 'Days pass below ground too. After a long day inside, or sooner when worn, the Company sleeps in a room it has cleared, behind a barricade or with a watch at the mouth, their beds round whatever warmth the place allows: a brazier in a tomb, coals up on bricks in the wet, a fire of pit props in a mine.',
    forWhat: 'A night\'s sleep mends the hurt and lifts their spirits; a quiet night mends a little more.', how: 'Nothing to do: the Company picks its spot and keeps its own watch. Time runs much faster through a quiet night, at the game\'s pace when something stirs. A fresh party that has seen the lair presses on. Time away counts the nights too.'}};

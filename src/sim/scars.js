/* Fights that wreck the room, and who puts it right (the user, 29 Dec: "if 2 can be done realistically otherwise it'd
   always just be slowly destroyed till nothingness would also be weird"). Only a blow that would do it breaks something:
   a master's or a giant's slam or rush, the earth thrown up, fire on wood. An ordinary blow breaks nothing.
   Nothing here is read by a fight, a path or a reward: a broken column still stands as a stump in its own cell. It only
   reads the step's events, keeps what broke (run.scar, the floor's list in laid) and adds one event for the view and the
   sound ('scar'). No dice and no random stream: a column gives way once it has taken the weight.
   Why it never adds up: every scar has its last day the moment it is made (SCAR.last), a room, a visit and a place each
   have a ceiling, and nothing broken breaks again. The site's record keeps them short: st.scars, a row each
   [kind, floor (-1 the last), room type, which of that type, u, v (0 to 9 across the room), day]. The floors are laid
   afresh each visit, so a scar is found its place again in the room of its kind (laid).
   The one great scar, where the master first fell, stays: read from the Bestiary's record, so an older save has it too. */
import { hashSeed } from './rng.js';
import { T } from './dungeon.js';

export const SCAR = {on: true, room: 3, raw: 2, floor: 1, visit: 3, place: 6, open: 4, stand: 2, weight: 2, heat: 3, wall: 2, shake: 5, reach: 3.2, near: 1.9, far: 2.6, crash: 2.2, fall: 3, drag: 4, mend: 8, last: {col: 84, wall: 84, crack: 70, burn: 56, smash: 9}, quiet: .5, worn: 5};
/* the days, by how the Company really returns to a place (half its returns within five days): it lies as
   it fell for four, is dragged aside by the eighth, and then stands mended till the season has turned (84 days). room,
   place: all the marks a room or a place may carry, the mended with them; raw, open: how many of those may still lie broken */
export const KINDS = ['col', 'wall', 'crack', 'burn', 'smash'];
/* the skills that shake the ground: sim/skills.js ids; what burns is read from the blow's own element or a ball of fire landing */
export const QUAKE = new Set(['k_quake', 'k_titan', 'b_quake', 'b_skyfall', 'em_sky', 'cr_skyrend']);
const WOOD = /^(f_rack|f_rack_rust|f_kegs|f_barrels|icrate|f_desk|f_lectern|f_bookcase_l|f_bookcase_r|f_table|f_stool|istand|f_dummy)$/, SMASH = /^(f_rack|f_rack_rust|f_kegs|f_desk|f_lectern|f_bookcase_l|f_bookcase_r|f_table|f_dummy|f_cage)$/;

/* ------------------------------------------------------------------ the record: what a contract is told, and what it leaves */
/* the days somebody has had to put a scar right: a place just cleared stands half empty until it fills (sim/refill.js) */
export function livedDays(st, day, today){ const age = Math.max(0, today - day); if (st.cleared == null || st.cleared < day) return age;
  const f = st.fill, til = Math.min(today, f ? (f.at != null ? f.at : f.day) : today); return age - Math.max(0, til - day)*SCAR.quiet; }
export const stageOf = lived => lived < SCAR.drag ? 0 : lived < SCAR.mend ? 1 : 2;      // as it fell; dragged aside; mended in the holders' own way
const alive = (st, q, today) => livedDays(st, q[6], today) < SCAR.last[KINDS[q[0]]];
/* a contract's own copy (sim/trip.js contractOpts): each scar with its stage, who holds the place, and the great one */
export function scarsFor(st, today, fam, first){ if (!SCAR.on) return undefined; const l = ((st && st.scars) || []).filter(q => alive(st, q, today)).map(q => q.slice(0, 6).concat(stageOf(livedDays(st, q[6], today))));
  if (!l.length && first == null) return undefined; const o = {l, fam: fam || null}; if (first != null) o.g = today - first < SCAR.worn ? 1 : 2; return o; }
/* what it leaves on the site's record (sim/guild.js settleSite): the old still unmended, the new, never past the ceiling */
export function mergeScars(st, run, today){ const old = (st.scars || []).filter(q => alive(st, q, today)), N = run.scar ? run.scar.filter(q => q.rec).map(q => q.rec.concat(today)) : [], L = old.concat(N).slice(-SCAR.place);      /* (the oldest gives way first: long mended by then) */
  if (L.length) st.scars = L; else delete st.scars; }

/* ------------------------------------------------------------------ on the floor */
const LAID = new WeakMap();
const wild = run => !run.d || !run.d.rooms || run.scene || run.raid || run.home;
export const scarRun = run => SCAR.on && !wild(run);
const roomAt = (d, x, y) => { const i = d.roomOf[Math.floor(y)*d.W + Math.floor(x)]; return i == null || i < 0 ? null : d.rooms.find(r => r.id === i) || null; };
const isCol = p => p.type === 'ipillar' && !p.part;
const at = p => [Math.floor(p.x), Math.floor(p.y)];
const colsOf = (d, r) => d.props.filter(p => { if (!isCol(p)) return false; const [x, y] = at(p); return d.roomOf[y*d.W + x] === r.id; });
const floorAt = (d, x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === T.FLOOR;
const uv = (r, x, y) => [Math.max(0, Math.min(9, Math.floor((x - r.x)/r.w*10))), Math.max(0, Math.min(9, Math.floor((y - r.y)/r.h*10)))];
const best = (L, f) => { let b = null, m = 1e9; for (const q of L){ const k = f(q); if (k < m){ m = k; b = q; } } return b; };
/* a stretch of plain wall beside a room, four blocks long (a bite takes the two in the middle, with no light on them and nothing stood before them; a banner there comes down with the stone; a crack runs either side): [wall cell x, y, face 0 lit (the floor south of it, the bite running on east) | 1 (east, running on north)], clear of doors and of what hangs there */
const LIT = /torch|sconce|lamp|lantern|candle/;
function wallsBy(d, r){ const four = [-1, 0, 1, 2], out = [], hung = new Set((d.deco || []).filter(q => LIT.test(q.type)).map(q => q.r*d.W + q.c)), stood = new Set(d.props.map(p => Math.floor(p.y)*d.W + Math.floor(p.x))), wall = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === T.VOID;
  for (let x = r.x + 1; x < r.x + r.w - 1; x++) if (four.every(k => wall(x + k, r.y - 1) && (k < 0 || k > 1 || !hung.has((r.y - 1)*d.W + x + k) && !stood.has(r.y*d.W + x + k)) && floorAt(d, x + k, r.y))) out.push([x, r.y - 1, 0]);
  for (let y = r.y + 1; y < r.y + r.h - 1; y++) if (four.every(k => wall(r.x - 1, y - k) && (k < 0 || k > 1 || !hung.has((y - k)*d.W + r.x - 1) && !stood.has((y - k)*d.W + r.x)) && floorAt(d, r.x, y - k))) out.push([r.x - 1, y, 1]);
  return out; }
/* the way a column falls: along the floor's lines, the nearest to the blow's own that has open floor for it, clear of doorways,
   traps and whatever stands or waits there: {dx, dy, n: how many cells its drums reach over}. Only looked at: nobody's way changes */
const DIRS = [[1, 0], [0, -1], [-1, 0], [0, 1]];
export function fallOf(d, x, y, rm, dx, dy){ const id = d.roomOf[y*d.W + x], hold = new Set(); for (const L of [d.props, d.traps, d.chests, d.puzzles && d.puzzles.flatMap(z => [z.at, z.front, z.far].filter(c => c && c.x != null))]) for (const p of L || []) hold.add(Math.floor(p.y)*d.W + Math.floor(p.x));
  let best = null; for (const [a, b] of DIRS){ let n = 0; for (let k = 1; k <= SCAR.fall; k++){ const X = x + a*k, Y = y + b*k, i = Y*d.W + X; if (!floorAt(d, X, Y) || d.roomOf[i] !== id || hold.has(i) || d.elev && d.elev[i] !== d.elev[y*d.W + x] || d.stairs && Math.abs(d.stairs[0] - X) < 2 && Math.abs(d.stairs[1] - Y) < 2 || DIRS.some(([p, q]) => floorAt(d, X + p, Y + q) && d.roomOf[(Y + q)*d.W + X + p] !== id)) break; n = k; }
    const v = (n > 1 ? 2 : n) + (a*dx + b*dy); if (!best || v > best.v) best = {dx: a, dy: b, n, v}; } return {dx: best.dx, dy: best.dy, n: best.n}; }
/* ground a crater or a scorch may lie on: floor all round, off the stairs */
const openAt = (d, x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!floorAt(d, x + a, y + b) || d.elev && d.elev[(y + b)*d.W + x + a]) return false; return !(d.stairs && Math.abs(d.stairs[0] - x) < 3 && Math.abs(d.stairs[1] - y) < 3); };
const groundsOf = (d, r) => { const L = []; for (let y = r.y + 1; y < r.y + r.h - 1; y++) for (let x = r.x + 1; x < r.x + r.w - 1; x++) if (openAt(d, x, y)) L.push([x, y]); return L; };
const loose = (p, re) => re.test(p.type) && !p.part && !p.big && !p.opened && !p.key && !p.qd;      /* (a thing nobody needs: still unsearched ones are left out where a search is due, see breaks) */
/* the floor's scars, those it came with found their places: {list: [{k, x, y, rm, st, f}]}, worked out once a floor, pure */
export function laid(run){ const d = run.d; let L = LAID.get(d); if (L) return L; L = {list: [], n: 0, load: new Map(), heat: new Map()}; LAID.set(d, L);
  const S = run.scars; if (!S || !scarRun(run)) return L; const f = d.lastFloor ? -1 : run.floorIdx;
  for (const q of S.l.slice().sort((a, b) => a[6] - b[6])) if (q[1] === f){ const k = KINDS[q[0]], of = d.rooms.filter(r => r.type === q[2]), first = of.length ? of[q[3] % of.length] : null, tries = (first ? [first] : []).concat(d.rooms.filter(r => r !== first && r.type !== 'vault' && !(r.type === 'boss' && q[2] !== 'boss')));
    for (const r of tries){ const H = L.list.filter(s => s.rm === r.id); if (H.length >= SCAR.room) continue; const px = r.x + (q[4] + .5)/10*r.w, py = r.y + (q[5] + .5)/10*r.h, near = c => (c[0] + .5 - px)**2 + (c[1] + .5 - py)**2, free = c => !L.list.some(s => s.x === c[0] && s.y === c[1]); let c = null;
      if (k === 'col'){ const C = colsOf(d, r).map(at).filter(free); if (C.length > SCAR.stand && H.filter(s => s.k === 'col').length < 2) c = best(C, near); }
      else if (k === 'wall') c = H.some(s => s.k === 'wall') ? null : best(wallsBy(d, r), near);
      else if (k === 'crack') c = best(groundsOf(d, r), near);
      else c = best(d.props.filter(p => loose(p, k === 'burn' ? WOOD : SMASH) && d.roomOf[at(p)[1]*d.W + at(p)[0]] === r.id).map(at).filter(free), near);
      if (c){ const v = hashSeed(d.seed || 0, c[0], c[1]) & 7, w = v*.7854 + .4; L.list.push(Object.assign({k, x: c[0], y: c[1], f: c[2] || 0, rm: r.id, st: q[6], v}, k === 'col' && !q[6] ? fallOf(d, c[0], c[1], r, Math.cos(w), Math.sin(w)) : null)); break; } } }
  if (S.g && d.lastFloor){ const r = d.rooms.find(r => r.type === 'boss'), c = r && best(groundsOf(d, r), c => (c[0] + .5 - r.cx)**2 + (c[1] + .5 - r.cy)**2); if (c) L.list.push({k: 'great', x: c[0], y: c[1], f: 0, rm: r.id, st: S.g, v: 0}); }
  L.n = L.list.length; return L; }

/* ------------------------------------------------------------------ what a step's blows break */
const strong = f => !!(f && (f.boss || f.lt || f.giant || f.champion));
/* the step's blows with weight or fire: [x, y, reach, weight, fire?] */
function blows(run){ let out = null; const add = (...b) => (out || (out = [])).push(b), foe = e => run.foes.find(f => f.id === e.id);
  for (const e of run.events){ const t = e.type;
    if (t === 'slam'){ const big = run.foes.some(f => strong(f) && Math.hypot(f.x - e.x, f.y - e.y) < 3); add(e.x, e.y, SCAR.reach, big ? 2 : 1, 0); }
    else if (t === 'zone_hit'){ const fx = String(e.fx || ''), f = foe(e); if (/^(stomp|slam)$/.test(e.kind) || /gslam|rockfall/.test(fx)) add(e.x, e.y, SCAR.reach, strong(f) || e.kind === 'stomp' ? 2 : 1, 0); else if (/breath|fire|flame|ember|pyre/.test(fx)) add(e.x, e.y, 2, 1, 1); }
    else if (t === 'dash' && e.sk === 'rush' && strong(foe(e))) add(e.x1, e.y1, SCAR.near, 2, 0);
    else if (t === 'land' && QUAKE.has(e.sid)) add(e.x, e.y, e.r || 2, 2, 0);
    else if (t === 'skill' && QUAKE.has(e.sid) && e.x != null) add(e.x, e.y, SCAR.reach, 2, 0);
    else if (t === 'impact') add(e.x, e.y, e.r || 2, 1, 1);
    else if (t === 'burst') add(e.x, e.y, SCAR.near, 1, 1);
    else if (t === 'die'){ const f = foe(e); if (strong(f) && f.x != null) add(f.x, f.y, SCAR.crash, 2, 0); } }      /* (a great body coming down) */
  return out; }
function room4(run, L, r){ const N = run.scar || [], lair = r.type === 'boss', had = (run.scars ? run.scars.l.filter(q => q[6] < 2).length : 0) + N.length, H = L.list.filter(s => s.rm === r.id && s.k !== 'great');      /* (one kept back for the master's own fight) */
  if (!lair && L.list.filter(s => s.t != null && s.k !== 'great' && s.k !== 'smash').length >= SCAR.floor) return false;      /* (one new thing a floor outside the lair, a smashed rack beside it once a visit) */
  return H.length < SCAR.room && H.filter(s => s.st < 2).length < SCAR.raw && N.length < SCAR.visit - (lair ? 0 : 1) && had < SCAR.open - (lair ? 0 : 1); }
function mark(run, L, k, x, y, r, o){ const d = run.d, s = Object.assign({k, x, y, f: 0, rm: r.id, st: 0, v: hashSeed(d.seed || 0, x, y) & 7, t: run.t}, o); L.list.push(s); L.n++;
  const e = {type: 'scar', k, x: x + .5, y: y + .5, dx: s.dx || 0, dy: s.dy || 0, n: s.n || 0, f: s.f}; run.events.push(e);
  if (k !== 'great'){ const of = d.rooms.filter(q => q.type === r.type), [u, v] = uv(r, x + .5, y + .5); s.rec = [KINDS.indexOf(k), d.lastFloor ? -1 : run.floorIdx, r.type, of.indexOf(r), u, v]; } (run.scar || (run.scar = [])).push(s); return s; }
export function scarStep(run){ if (!scarRun(run)) return; laid(run);      /* (found their places the step the floor is entered, before anything on it is searched) */
  if (!run.events.length) return; const d = run.d, B = blows(run); if (B) for (const [x, y, reach, w, fire] of B){ const r = roomAt(d, x, y); if (!r || r.type === 'vault') continue; const L = laid(run); if (!room4(run, L, r)) continue;
    const far = c => Math.hypot(c[0] + .5 - x, c[1] + .5 - y), taken = c => L.list.some(s => s.x === c[0] && s.y === c[1]), away = c => { const a = c[0] + .5 - x, b = c[1] + .5 - y, l = Math.hypot(a, b) || 1; return {dx: a/l, dy: b/l}; };
    const fit = (re, reach) => best(d.props.filter(p => loose(p, re) && (p.searched || !p.search)).map(at).filter(c => far(c) <= reach && !taken(c) && d.roomOf[c[1]*d.W + c[0]] === r.id), far);
    if (fire){ const c = fit(WOOD, SCAR.near); if (c){ const i = c[1]*d.W + c[0], h = (L.heat.get(i) || 0) + w; L.heat.set(i, h); if (h >= SCAR.heat){ mark(run, L, 'burn', c[0], c[1], r); continue; } } if (w < 2) continue; }
    // the weight goes to the nearest column that still has others to hold the roof with it
    const G4 = L.list.filter(s => s.k === 'col' && s.rm === r.id), C = G4.length > 1 || G4.some(s => s.st < 2) ? [] : colsOf(d, r).map(at).filter(c => !taken(c)), c = C.length > SCAR.stand ? best(C.filter(c => far(c) <= reach), far) : null;
    if (c){ const i = c[1]*d.W + c[0], n = (L.load.get(i) || 0) + w; L.load.set(i, n); if (n > SCAR.weight){ { const a = away(c); mark(run, L, 'col', c[0], c[1], r, fallOf(d, c[0], c[1], r, a.dx, a.dy)); } continue; } }
    if (w < 2) continue;
    const W = best(wallsBy(d, r).filter(c => far(c) <= SCAR.crash && !L.list.some(s => s.k === 'wall' && s.rm === r.id)), far); if (W){ const k = 'w' + r.id, n = (L.load.get(k) || 0) + 1; L.load.set(k, n); if (n >= SCAR.wall){ mark(run, L, 'wall', W[0], W[1], r, {f: W[2]}); continue; } }
    const q = (run.scar || []).some(s => s.k === 'smash') ? null : fit(SMASH, SCAR.far); if (q){ mark(run, L, 'smash', q[0], q[1], r, away(q)); continue; }
    const hits = (L.load.get(r) || 0) + 1; L.load.set(r, hits); if (hits >= SCAR.shake && !(run.scar || []).some(s => s.k === 'crack') && !L.list.some(s => s.k === 'crack' && s.rm === r.id)){ const G = [Math.floor(x), Math.floor(y)]; if (openAt(d, G[0], G[1])) mark(run, L, 'crack', G[0], G[1], r); } }
  // the master's first fall leaves the one mark that stays
  if (d.lastFloor && !run.metMaster) for (const e of run.events) if (e.type === 'die'){ const f = run.foes.find(q => q.id === e.id); if (!f || !f.boss) continue; const L = laid(run), r = roomAt(d, f.x, f.y); if (!r || L.list.some(s => s.k === 'great')) continue;
    const c = best(groundsOf(d, r), c => Math.hypot(c[0] + .5 - f.x, c[1] + .5 - f.y)); if (c) mark(run, L, 'great', c[0], c[1], r); } }

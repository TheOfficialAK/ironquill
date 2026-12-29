/* Fights that wreck the room, and who puts it right (the user, 29 Dec: "if 2 can be done realistically otherwise it'd
   always just be slowly destroyed till nothingness would also be weird"). Only a blow that would do it breaks something:
   a master's or a giant's slam or rush, his great body coming down, his fire on wood; and only in a fight that is going hard
   (someone of the Company down or close to it, or all of them well worn down), so most contracts leave a place as they found it and a mark
   means something (the same day: "these are some only right, NOT ALL, otherwise its gonna feel repetitive and rehearsed").
   What gives way is by the blow and the room, never the same order twice (turnOf). An ordinary blow breaks nothing.
   Nothing here is read by a fight, a path or a reward: a broken column still stands as a stump in its own cell. It only
   reads the step's events, keeps what broke (run.scar, the floor's list in laid) and adds one event for the view and the
   sound ('scar'). No dice and no random stream: a column gives way once it has taken the weight.
   Why it never adds up: every scar has its last day the moment it is made (SCAR.last), a room, a visit and a place each
   have a ceiling, and nothing broken breaks again. The site's record keeps them short: st.scars, a row each
   [kind, floor (-1 the last), room type, which of that type, u, v (0 to 9 across the room), day, and what kind of blow it
   was if not a plain weight (sim/scarkinds.js: ice, lightning, holy light ... each fades its own way)]. The floors are laid
   afresh each visit, so a scar is found its place again in the room of its kind (laid).
   The one great scar stays: where a master first fell, when that fight was a hard one (a row of its own, kind 5). */
import { hashSeed } from './rng.js';
import { T } from './dungeon.js';
import { SKILL_MARK, FADE, SPLIT, HOW, foeMark, kindOf, faded, howOf, readHow, shapeOf } from './scarkinds.js';

export const SCAR = {on: true, room: 3, raw: 2, floor: 1, visit: 2, place: 6, open: 4, stand: 2, weight: 4, again: 9, reach: 3.2, near: 1.9, far: 2.6, crash: 2.2, fall: 3, drag: 4, mend: 8, last: {col: 84, wall: 84, crack: 70, burn: 56, smash: 9, great: Infinity}, hurt: .77, close: .4, hard: 45, quiet: .5, worn: 5};
/* the days, by how the Company really returns to a place (half its returns within five days): it lies as
   it fell for four, is dragged aside by the eighth, and then stands mended till the season has turned (84 days). room,
   place: all the marks a room or a place may carry, the mended with them; raw, open: how many of those may still lie broken */
export const KINDS = ['col', 'wall', 'crack', 'burn', 'smash', 'great'], GREAT = 5, CRACK = 2;
/* the skills that shake the ground: sim/skills.js ids; what burns is read from the blow's own element or a ball of fire landing */
export const QUAKE = new Set(['k_quake', 'k_titan', 'b_quake', 'b_skyfall', 'em_sky', 'cr_skyrend']);
const WOOD = /^(f_rack|f_rack_rust|f_kegs|f_barrels|icrate|f_desk|f_lectern|f_bookcase_l|f_bookcase_r|f_table|f_stool|istand|f_dummy)$/, SMASH = /^(f_rack|f_rack_rust|f_kegs|f_desk|f_lectern|f_bookcase_l|f_bookcase_r|f_table|f_dummy|f_cage)$/;

/* ------------------------------------------------------------------ the record: what a contract is told, and what it leaves */
/* the days somebody has had to put a scar right: a place just cleared stands half empty until it fills (sim/refill.js) */
export function livedDays(st, day, today){ const age = Math.max(0, today - day); if (st.cleared == null || st.cleared < day) return age;
  const f = st.fill, til = Math.min(today, f ? (f.at != null ? f.at : f.day) : today); return age - Math.max(0, til - day)*SCAR.quiet; }
export const stageOf = lived => lived < SCAR.drag ? 0 : lived < SCAR.mend ? 1 : 2;      // as it fell; dragged aside; mended in the holders' own way
const alive = (st, q, today) => livedDays(st, q[6], today) < SCAR.last[KINDS[q[0]]] && !(q[0] === CRACK && today - q[6] >= (q[7] % HOW >= SPLIT ? Infinity : FADE[(q[7] || 0) % HOW]));      /* (rime on a bare floor melts, nobody mends it) */
/* a contract's own copy (sim/trip.js contractOpts): each scar with its stage, who holds the place, and the great one */
export function scarsFor(st, today, fam){ if (!SCAR.on) return undefined; const L = (st && st.scars) || [], G = L.find(q => q[0] === GREAT), l = L.filter(q => q !== G && alive(st, q, today)).map(q => q.slice(0, 6).concat(stageOf(livedDays(st, q[6], today)), faded(q[7], today - q[6]), today - q[6]));
  if (!l.length && !G) return undefined; const o = {l, fam: fam || null}; if (G) o.g = [today - G[6] < SCAR.worn ? 1 : 2, G[4], G[5]]; return o; }
/* what it leaves on the site's record (sim/guild.js settleSite): the old still unmended, the new, never past the ceiling */
export function mergeScars(st, run, today){ const old = (st.scars || []).filter(q => alive(st, q, today)), N = run.scar ? run.scar.map(q => q.rec.concat(today, q.m + HOW*q.w || [])) : [], all = old.concat(N), G = all.find(q => q[0] === GREAT), L = (G ? [G] : []).concat(all.filter(q => q[0] !== GREAT).slice(-SCAR.place));      /* (the oldest gives way first: long mended by then) */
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
export function laid(run){ const d = run.d; let L = LAID.get(d); if (L) return L; L = {list: [], n: 0, load: new Map(), hard: -1e9}; LAID.set(d, L);
  const S = run.scars; if (!S || !scarRun(run)) return L; const f = d.lastFloor ? -1 : run.floorIdx;
  for (const q of S.l.slice().sort((a, b) => a[6] - b[6])) if (q[1] === f){ const k = KINDS[q[0]], of = d.rooms.filter(r => r.type === q[2]), first = of.length ? of[q[3] % of.length] : null, tries = (first ? [first] : []).concat(d.rooms.filter(r => r !== first && r.type !== 'vault' && !(r.type === 'boss' && q[2] !== 'boss')));
    for (const r of tries){ const H = L.list.filter(s => s.rm === r.id); if (H.length >= SCAR.room) continue; const px = r.x + (q[4] + .5)/10*r.w, py = r.y + (q[5] + .5)/10*r.h, near = c => (c[0] + .5 - px)**2 + (c[1] + .5 - py)**2, free = c => !L.list.some(s => s.x === c[0] && s.y === c[1]); let c = null;
      if (k === 'col'){ const C = colsOf(d, r).map(at).filter(free); if (C.length > SCAR.stand && H.filter(s => s.k === 'col').length < 2) c = best(C, near); }
      else if (k === 'wall') c = H.some(s => s.k === 'wall') ? null : best(wallsBy(d, r), near);
      else if (k === 'crack') c = best(groundsOf(d, r), near);
      else c = best(d.props.filter(p => loose(p, k === 'burn' ? WOOD : SMASH) && d.roomOf[at(p)[1]*d.W + at(p)[0]] === r.id).map(at).filter(free), near);
      if (c){ const v = hashSeed(d.seed || 0, c[0], c[1]) & 7, w = v*.7854 + .4; L.list.push(Object.assign({k, x: c[0], y: c[1], f: c[2] || 0, rm: r.id, st: q[6], v, m: (q[7] || 0) % HOW || (k === 'burn' ? 1 : 0), w: Math.floor((q[7] || 0)/HOW), how: readHow(Math.floor((q[7] || 0)/HOW), hashSeed(d.seed || 0, c[0], c[1])), age: ageOf(k, (q[7] || 0) % HOW, q[8] || 0)}, k === 'col' && !q[6] ? fallOf(d, c[0], c[1], r, Math.cos(w), Math.sin(w)) : null)); break; } } }
  if (S.g && d.lastFloor){ const r = d.rooms.find(r => r.type === 'boss'), c = r && best(groundsOf(d, r), c => (c[0] + .5 - r.x - (S.g[1] + .5)/10*r.w)**2 + (c[1] + .5 - r.y - (S.g[2] + .5)/10*r.h)**2); if (c) L.list.push({k: 'great', x: c[0], y: c[1], f: 0, rm: r.id, st: S.g[0], v: 0}); }
  L.n = L.list.length; return L; }

/* ------------------------------------------------------------------ what a step's blows break */
const strong = f => !!(f && (f.boss || f.lt || f.giant || f.champion));
/* the step's blows with weight or fire: [x, y, reach, weight, fire?, does it count in a room (a master's or a giant's own, or a
   hero's strong skill in the fight with one)?, a rush?, its mark (sim/scarkinds.js), the way it went [dx, dy], a hero's?] (sim/treescars.js reads them too) */
export function blows(run){ let out = null; const add = (...b) => (out || (out = [])).push(b), foe = e => run.foes.find(f => f.id === e.id), great = f => !!(f && (f.boss || f.giant)), who = (e, m) => run.foes.find(f => great(f) && f.alive && Math.hypot(f.x - e.x, f.y - e.y) < m), way = (f, e) => f ? [e.x - f.x, e.y - f.y] : null;
  for (const e of run.events){ const t = e.type;
    if (t === 'slam'){ const big = run.foes.some(f => strong(f) && Math.hypot(f.x - e.x, f.y - e.y) < 3), f = who(e, 3); add(e.x, e.y, SCAR.reach, big ? 2 : 1, 0, !!f, false, SPLIT + foeMark(f), way(f, e)); }
    else if (t === 'zone_hit'){ const fx = String(e.fx || ''), f = who(e, 9), m = foeMark(f, fx || e.kind), w = way(f, e); if (/^(stomp|slam)$/.test(e.kind) || /gslam|rockfall/.test(fx)) add(e.x, e.y, SCAR.reach, 2, 0, !!f, false, SPLIT + foeMark(f), w); else if (/^breath$/.test(fx) || f && m > 1) add(e.x, e.y, 2, /^breath$/.test(fx) ? 1 : 0, 0, !!f, false, m, w); else if (/breath|fire|flame|ember|pyre/.test(fx)) add(e.x, e.y, 2, 1, 1, !!f, false, 1, w); }
    else if (t === 'dash' && e.sk === 'rush' && strong(foe(e))) add(e.x1, e.y1, SCAR.near, 2, 0, great(foe(e)), true, 0, way(foe(e), {x: e.x1, y: e.y1}), false, 1);
    else if (t === 'land' && QUAKE.has(e.sid)) add(e.x, e.y, e.r || 2, 2, 0, !!who(e, 9), false, SKILL_MARK.get(e.sid) || SPLIT, null, true, 0);
    else if (t === 'skill' && e.x != null && SKILL_MARK.has(e.sid) && !FALLS.has(e.sid)){ const Q = QUAKE.has(e.sid), at = Q || ROUND.has(e.sid) || e.tx == null ? e : {x: e.tx, y: e.ty}, m = SKILL_MARK.get(e.sid); add(at.x, at.y, SCAR.reach, Q ? 2 : 1, Q || kindOf(m) !== 1 ? 0 : 1, !!who(at, 9), false, m, e.tx == null || at === e && !Q ? null : [e.tx - e.x, e.ty - e.y], true, shapeOf(e.sid, m, e.tx != null && (at !== e || Q))); }
    else if (t === 'impact') add(e.x, e.y, e.r || 2, 1, kindOf(SKILL_MARK.get(e.sid)) > 1 ? 0 : 1, !!who(e, 9), false, SKILL_MARK.get(e.sid) || 1, null, true, 0);
    else if (t === 'burst') add(e.x, e.y, SCAR.near, 1, 1, false, false, 1);
    else if (t === 'die'){ const f = foe(e); if (strong(f) && f.x != null) add(f.x, f.y, SCAR.crash, 2, 0, great(f), false, 0); } }      /* (a great body coming down) */
  return out; }
const ROUND = new Set(['m_nova', 'p_storm', 'k_whirl', 'b_whirl', 's_drum', 's_storm', 'm_shatterfall']);      /* (these go off round whoever casts them) */
const FALLS = new Set(['m_sky', 'p_hammers', 'w_rain']);      /* (these mark where each falls: 'impact') */
/* how a blow came, as its mark keeps it: how hard from what it truly took out of whoever stood where it landed (one that caught nobody leaves less) */
export function blowHow(run, b){ const d = run.d, x = b[0], y = b[1], go = b[8]; let far = 0; for (const e of run.events) if (e.type === 'dmg' && e.n > 0 && Math.hypot(e.x - x, e.y - y) < 2.4){ const u = run.foes.find(f => f.x === e.x && f.y === e.y) || run.heroes.find(h => h.x === e.x && h.y === e.y); if (u && u.maxHp) far = Math.max(far, e.n/u.maxHp); }
  return howOf(go, Math.max(b[3] > 1 ? .5 : .15, Math.min(1, .3 + far*2.2)), b[10] == null ? go ? kindOf(b[7]) === 3 ? 3 : kindOf(b[7]) === 7 ? 2 : 1 : 0 : b[10], hashSeed(d.seed || 0, Math.round(x*8), Math.round(y*8), Math.round(run.t*20))); }
/* how far a mark has worn, 0 to 1, by the days it lasts: the floor's own go with their kind, the rest as they are mended */
const ageOf = (k, m, days) => Math.min(.92, days/(k === 'great' ? 90 : m === SPLIT || !m ? SCAR.last[k] || 60 : FADE[kindOf(m)] === Infinity ? SCAR.last[k] || 30 : FADE[kindOf(m)]));
function room4(run, L, r){ const N = (run.scar || []).filter(s => s.k !== 'great'), lair = r.type === 'boss', had = (run.scars ? run.scars.l.filter(q => q[6] < 2).length : 0) + N.length, H = L.list.filter(s => s.rm === r.id && s.k !== 'great');      /* (one kept back for the master's own fight) */
  if (!lair && L.list.filter(s => s.t != null && s.k !== 'great' && s.k !== 'smash').length >= SCAR.floor) return false;      /* (one new thing a floor outside the lair, a smashed rack beside it once a visit) */
  return H.length < SCAR.room && H.filter(s => s.st < 2).length < SCAR.raw && N.length < SCAR.visit - (lair ? 0 : 1) && had < SCAR.open - (lair ? 0 : 1); }
function mark(run, L, k, x, y, r, o){ const d = run.d, s = Object.assign({k, x, y, f: 0, rm: r.id, st: 0, v: hashSeed(d.seed || 0, x, y) & 7, t: run.t}, L.by, o); s.how = readHow(s.w, s.v); L.list.push(s); L.n++;
  const e = {type: 'scar', k, x: x + .5, y: y + .5, dx: s.dx || 0, dy: s.dy || 0, n: s.n || 0, f: s.f, m: s.m || 0, how: s.how, h: s.h || 0}; run.events.push(e);
  { const of = d.rooms.filter(q => q.type === r.type), [u, v] = uv(r, x + .5, y + .5); s.rec = [KINDS.indexOf(k), d.lastFloor ? -1 : run.floorIdx, r.type, of.indexOf(r), u, v]; } (run.scar || (run.scar = [])).push(s); return s; }
/* the fight is going hard: one of the Company down or not far from it, or all of them well worn down, now or a little while ago */
export const trouble = (run, lim = SCAR.hurt) => { let n = 0, hp = 0; for (const h of run.heroes){ if (h.ally != null) continue; if (h.downed || !h.alive || h.hp < SCAR.close*h.maxHp) return true; n++; hp += h.hp/h.maxHp; } return n > 0 && hp < lim*n; };
/* what a great blow could break where it landed, a kind each: () => made its mark, or null */
const BREAK = {
  // the nearest column that still has others to hold the roof with it
  col: (run, L, r, B) => { const d = run.d, H = L.list.filter(s => s.k === 'col' && s.rm === r.id), C = H.length > 1 || H.some(s => s.st < 2) ? [] : colsOf(d, r).map(at).filter(B.free), c = C.length > SCAR.stand ? best(C.filter(c => B.far(c) <= SCAR.reach), B.far) : null; if (!c) return null; const a = B.away(c); return mark(run, L, 'col', c[0], c[1], r, fallOf(d, c[0], c[1], r, a.dx, a.dy)); },
  wall: (run, L, r, B) => { const W = L.list.some(s => s.k === 'wall' && s.rm === r.id) ? null : best(wallsBy(run.d, r).filter(c => B.far(c) <= SCAR.crash), B.far); return W && mark(run, L, 'wall', W[0], W[1], r, {f: W[2]}); },
  smash: (run, L, r, B) => { const q = B.fit(SMASH, SCAR.far); return q && mark(run, L, 'smash', q[0], q[1], r, B.away(q)); },
  burn: (run, L, r, B) => { const q = B.fit(WOOD, SCAR.far); return q && mark(run, L, 'burn', q[0], q[1], r); },
  // open floor gives last, under twice the weight: most great blows out in the middle leave nothing
  crack: (run, L, r, B) => B.n < SCAR.weight*(kindOf(L.by.m) ? 1.5 : 2) || L.list.some(s => s.k === 'crack' && s.rm === r.id) || !openAt(run.d, Math.floor(B.x), Math.floor(B.y)) ? null : mark(run, L, 'crack', Math.floor(B.x), Math.floor(B.y), r)};
/* the order they are tried in: fire takes only wood, a rush goes on into the wall, any other blow by the room and the visit */
const TURNS = [['col', 'wall', 'smash', 'crack'], ['smash', 'crack', 'wall', 'col'], ['wall', 'crack', 'col', 'smash'], ['crack', 'col', 'smash', 'wall']];
/* and what each kind of blow takes first: ice, poison and steel what stands loose, light and shadow the floor itself */
const TAKES = [null, null, ['smash', 'crack', 'col', 'wall'], ['burn', 'crack', 'wall'], ['crack', 'smash', 'wall'], ['crack', 'wall', 'col'], ['smash', 'crack', 'wall'], ['smash', 'wall', 'crack'], ['smash', 'wall', 'col', 'crack'], ['crack', 'col', 'smash']];
const turnOf = (run, r, fire, rush, m) => { if (fire) return ['burn', 'crack']; if (rush) return ['wall', 'smash', 'col', 'crack']; const h = hashSeed(run.d.seed || 0, r.id, 'scar') & 3, W = TAKES[kindOf(m)]; return !W ? TURNS[h] : h & 1 ? [W[1], W[0], ...W.slice(2)] : W; };
export function scarStep(run){ if (!scarRun(run)) return; const L = laid(run);      /* (found their places the step the floor is entered, before anything on it is searched) */
  if (trouble(run)) L.hard = run.t; if (!run.events.length) return; const d = run.d, all = blows(run), hard = run.t - L.hard <= SCAR.hard;      /* (what a room has taken all fight counts; it gives only when the fight goes hard) */
  if (all) for (const b of all){ const [x, y, , w, fire, great, rush, m, go, hero] = b; const r = great && roomAt(d, x, y); if (!r || r.type === 'vault' || !room4(run, L, r)) continue;
    const was = L.load.get(r.id) || 0, last = hero || !w, h = was + (last ? 2 : w), n = hard ? h : Math.min(h, SCAR.weight); if (last && n < SCAR.weight) continue; L.load.set(r.id, last ? was : n);      /* (a hero's skill, or a foe's lighter move, may be the last straw but never adds to it) */
    if (!hard || n < SCAR.weight) continue;
    const far = c => Math.hypot(c[0] + .5 - x, c[1] + .5 - y), free = c => !L.list.some(s => s.x === c[0] && s.y === c[1]), B = {x, y, n, far, free, away: c => { const a = c[0] + .5 - x, b = c[1] + .5 - y, l = Math.hypot(a, b) || 1; return {dx: a/l, dy: b/l}; },
      fit: (re, reach) => best(d.props.filter(p => loose(p, re) && (p.searched || !p.search)).map(at).filter(c => far(c) <= reach && free(c) && d.roomOf[c[1]*d.W + c[0]] === r.id), far)};
    L.by = {m: m || 0, w: blowHow(run, b), h: hero ? 1 : 0}; for (const k of turnOf(run, r, fire, rush, m)) if (BREAK[k](run, L, r, B)){ L.load.set(r.id, -SCAR.again); break; } }
  // the one mark that stays, where a master first fell in a fight they had to dig deep for
  if (hard && d.lastFloor && !run.metMaster) for (const e of run.events) if (e.type === 'die'){ const f = run.foes.find(q => q.id === e.id); if (!f || !f.boss) continue; const r = roomAt(d, f.x, f.y); if (!r || L.list.some(s => s.k === 'great')) continue;
    const c = best(groundsOf(d, r), c => Math.hypot(c[0] + .5 - f.x, c[1] + .5 - f.y)); L.by = {m: 0, w: howOf(null, 1, 0, hashSeed(d.seed || 0, c && c[0], c && c[1], Math.round(run.t*20))), h: 0}; if (c) mark(run, L, 'great', c[0], c[1], r); } }

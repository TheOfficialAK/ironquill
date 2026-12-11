/* A trophy hall that shows its trophies (iq-m5-335l; signed off 25 Nov, T1 A, T2 A, T3 A; the user: a tier I trophy hall
   hung about six heads while a chest marked "35 MORE" held the rest and its walls stood bare). Pure, view only: nothing here
   writes to the save or reaches the sim.
   Where trophies go (T1 A): every wall of the trophy hall first. Mounted heads on carved shield boards in even rows along
   both back walls, small plaques in the columns between them for lesser trophies, a great beast's or a giant's head on the
   far wall as the room's grand piece, and a low rail of plaques along the front walls. Down the middle, glass display cases
   for small finds and tiered stands in two lines, the aisle from the door to the grand piece kept clear. When the room is
   full, the next finest go to the great hall's back walls, then the hall of heroes (if built), then the Quarter itself (a
   beast's skull over the gate, a giant's jaw by the well). The order (T2 A): finest first, by grade and fame, each to the
   free spot nearest the room's door that suits it. The chest (T3 A): only what is left when every wall, case, stand and
   overflow spot that could hold it is full.
   Two halves: spotsOf (the places a trophy can go, from the Quarter as laid out) and placeTrophies (who goes where, given
   the trophies and the spots). The second takes plain data, so the policing can try it at any size (tools/police/trophy335l.mjs) */
import { trophyFame, trophyKey } from './trophyread.js';
import { isGreat } from '../sim/vault.js';

/* a trophy's class: the size of its mount. grand: a great beast's or a giant's head; large: a master's head (Grade III and
   up, an epic's master); medium: a lesser master's, a hunted beast's, a legend's; plaque: a named monster put down for good;
   small: the finds a case keeps (laurels, the Games' prizes, a Rift's shard) */
export function trophyClass(t){ const s = String((t && t.site) || ''), look = String((t && t.look) || '');
  if (look.startsWith('warden:')) return 'crest';      // a warden's crest from the Unending: the crests' own wall (R10 U8 2A)
  if (isGreat(t)) return 'grand';
  if (look === 'rift:shard') return 'shard';      // (iq-m5-336b: every Hollow Rift's shard in the one case kept for them)
  if (/^(laurel|games):/.test(s) || look === 'laurel' || /^rift:/.test(look)) return 'small';
  if (/^named:/.test(s) || (t.named && !/^legend:/.test(s))) return 'plaque';
  if (/^(hunt|legend):/.test(s) || (t.grade || 1) <= 2) return 'medium';
  return 'large'; }
/* where each class would rather hang, best first (a class takes any spot in the end before the chest, but the gate's
   arch and the well, which only a grand head suits) */
export const PREF = {
  grand: ['grand', 'board', 'stand', 'plaque', 'rail', 'case', 'gate', 'well'],
  large: ['board', 'stand', 'plaque', 'rail', 'case', 'grand'],
  medium: ['board', 'stand', 'plaque', 'rail', 'case', 'grand'],
  plaque: ['plaque', 'rail', 'stand', 'case', 'board', 'grand'],
  small: ['case', 'plaque', 'rail', 'stand', 'board', 'grand'],
  crest: ['plaque', 'board', 'rail', 'case', 'stand', 'grand'],
  shard: ['shards', 'case', 'plaque', 'stand', 'board', 'grand']};
/* a stolen trophy leaves an empty hook: only on a board or a plaque of the trophy hall */
const TAKEN_KINDS = new Set(['board', 'plaque', 'rail']);
/* the rooms in the order they fill, and their names in the TROPHIES list */
export const PLACES = ['hall', 'great', 'heroes', 'gate', 'well'];
export const PLACE_NAME = {hall: 'TROPHY HALL', great: 'THE GREAT HALL', heroes: 'HALL OF HEROES', gate: 'THE GATE', well: 'BY THE WELL', chest: 'IN THE CHEST', taken: 'TAKEN'};
/* the pieces down the middle of the trophy hall by its tier (two lines either side of the aisle), and what each holds */
export const MIDDLE = [0, 6, 10, 14, 18, 22];      /* (a bigger hall, 11 Dec, the user: "it should be pretty bigger ... display more": an outer line either side from tier I) */
export const HOLDS = {case: [0, 4, 4, 4, 4, 6], stand: [0, 3, 3, 3, 3, 3]};
/* the shard case (iq-m5-336b; the user asked what the shards are): one glass case for every Hollow Rift's shard the guild
   has, however many, in the trophy hall's middle line (SHARDS.show drawn in it in rows, the rest heaped in its tray) */
export const SHARDS = {show: 12};
/* the lifts (pixels above the floor at the wall) of a back wall's rows: boards two high, plaques three high */
export const LIFT = {board: [16, 32], plaque: [10, 22, 34], great: 30, heroes: [20, 34], rail: 16, grand: 28};
/* wall pieces of the great hall and the hall of heroes a trophy never takes the place of */
const KEEP = /^(itorch|wd_window|wd_honours|wd_taken|wd_gallery|wd_portrait)$/;

/* ---------------------------------------------------------------- the spots */
/* a run of free wall cells laid out as bays (two cells: a board in each of the rows) with a column of plaques between the
   bays; cells: in order from where the finest should hang; pt(c): the wall point of a cell; low(c): something stands before
   it (no low row there); tall(c): a tall thing stands before it (only the top row there) */
function wallRun(out, cells, pt, o){ let i = 0;
  const plaques = c => { const p = pt(c), pl = o.plaqueLifts || LIFT.plaque;
    pl.forEach((lift, row) => { if (row === 0 && pl.length > 1 && o.low(c)) return; if (row < pl.length - 1 && o.tall(c)) return; out.push({where: o.where, kind: 'plaque', x: p[0], y: p[1], lift, wall: o.wall, cells: [c]}); }); };
  while (i < cells.length){
    if (i + 1 < cells.length && Math.abs(cells[i + 1] - cells[i]) === 1){ const a = pt(cells[i]), b = pt(cells[i + 1]), x = (a[0] + b[0])/2, y = (a[1] + b[1])/2, lifts = o.boards || LIFT.board;
      lifts.forEach((lift, row) => { if (row === 0 && lifts.length > 1 && (o.low(cells[i]) || o.low(cells[i + 1]))) return; if (row < lifts.length - 1 && (o.tall(cells[i]) || o.tall(cells[i + 1]))) return;
        out.push({where: o.where, kind: 'board', x, y, lift, wall: o.wall, cells: [cells[i], cells[i + 1]]}); });
      i += 2; }
    if (i < cells.length){ plaques(cells[i]); i++; } } }
/* every doorway of the Quarter (any building's door, a wing's joined door) and, with near, the cells either side of it: a
   wall trophy never hangs in a doorway nor anything stands in one or before it (the user, 2 Dec: a board on its stand in
   the way from the great hall to the treasure room) */
export function doorCells(L, near){ const k = near ? '_doorNear' : '_doorAt'; if (L[k]) return L[k]; const W = L.d.W, out = new Set();
  for (const B of L.bld || []) for (const [x, y] of B.doors || []){ out.add(y*W + x); if (near) for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) out.add((y + oy)*W + x + ox); }
  return (L[k] = out); }
/* every spot in the Quarter as laid out (L: sim/hallgrid.js buildHall's layout as the hall view holds it; objs: the view's 3D
   pieces; tier: the trophy hall's tier; o.wings, o.cond). Each spot {id, where, kind, x, y, lift, hold, near, wall, cells} */
export function spotsOf(L, objs, tier, o){ o = o || {}; const out = [], d = L.d, R = L.rooms, W = d.W, cond = o.cond != null ? o.cond : (L.cond || 0);
  const solidAt = new Map(); for (const p of d.props || []) if (p.solid) solidAt.set(Math.floor(p.y)*W + Math.floor(p.x), /statue|standard|tower|armourstand|istand/.test(p.type) ? 'tall' : 'low');
  for (const q of objs || []) for (let y = q.y; y < q.y + (q.h || 1); y++) for (let x = q.x; x < q.x + (q.w || 1); x++) solidAt.set(y*W + x, /statue|armourstand|weaponrack|shieldrack|dresser|bookcase|standard/.test(q.type) ? 'tall' : 'low');
  const doorOf = id => { const B = (L.bld || []).find(b => b.id === id), ds = (B && B.doors) || []; if (!ds.length){ const r = R[id]; return r ? [r.x + r.w/2, r.y + r.h] : [0, 0]; }
    return [ds.reduce((a, q) => a + q[0] + .5, 0)/ds.length, ds.reduce((a, q) => a + q[1] + .5, 0)/ds.length]; };
  const decoAt = new Map(); for (const q of d.deco || []) for (let k = 0; k < (q.span || 1); k++) decoAt.set((q.face === 'R' ? q.c : q.c + k) + ',' + (q.face === 'R' ? q.r + k : q.r), q);
  const T = R.trophy, inDoor = doorCells(L), wallOk = (c, r) => !inDoor.has(r*W + c), nearDoor = doorCells(L, true);
  if (tier > 0 && T){ const door = doorOf('trophy'), dc = ((L.bld || []).find(b => b.id === 'trophy') || {}).doors || [], mid = dc.length ? Math.max(...dc.map(q => q[0])) : T.x + Math.floor(T.w/2);
    const before = (c, r) => solidAt.get(r*W + c), Gl = (T.quarters && T.quarters.gallery) || null, gh = Gl ? Gl.h : 0, lz = o.loftZ || 34;
    /* nothing on the two front walls (iq-m5-336b, the user, 26 Nov: the south and east walls are cut down, out of the line of
       sight): every trophy hangs on the two back walls, stands on the floor or, from tier IV, on the gallery */
    // the top (far) wall: the grand piece over the aisle, boards either side (the far corner keeps its torch). From tier IV
    // the gallery stands before it, and the grand piece and the boards hang on the gallery's front instead, over the
    // room, as heads are hung on a minstrels' gallery (the wall behind it in its shadow)
    const torchT = T.x + T.w - 1, torchL = T.y + T.h - 1, gy = Gl ? Gl.y + Gl.h - .04 : T.y + .04, gl = Gl ? lz - 3 : 0, gx = c => c !== (Gl && Gl.ladder ? Gl.ladder.x : -1);
    out.push({where: 'hall', kind: 'grand', x: mid, y: gy, lift: Gl ? lz - 2 : LIFT.grand, wall: Gl ? 'G' : 'T', cells: [mid - 2, mid - 1, mid, mid + 1]});
    { const topOk = c => c !== torchT && !(c >= mid - 2 && c <= mid + 1) && gx(c) && wallOk(c, T.y - 1), left = [], right = []; for (let c = mid - 3; c >= T.x; c--) if (topOk(c)) left.push(c); for (let c = mid + 2; c < T.x + T.w; c++) if (topOk(c)) right.push(c);
      const topO = Gl ? {where: 'hall', wall: 'G', boards: [gl], plaqueLifts: [gl + 2], low: () => false, tall: () => false} : {where: 'hall', wall: 'T', low: c => !!before(c, T.y), tall: c => before(c, T.y) === 'tall'};
      for (const run of [left, right]) wallRun(out, run, c => [c + .5, gy], topO); }
    // the west wall from the back to the front (its front cell keeps its torch; below the gallery from tier IV)
    const west = []; for (let r = T.y + gh; r < T.y + T.h; r++) if (r !== torchL && wallOk(T.x - 1, r)) west.push(r);
    { const n0 = out.length; wallRun(out, west, r => [T.x + .04, r + .5], {where: 'hall', wall: 'L', low: r => !!before(T.x, r), tall: r => before(T.x, r) === 'tall'});
      if (o.crests) for (const s of out.slice(n0)) s.crest = true; }      // (once a warden has fallen this wall is kept for the crests alone, R10 U8 2A)
    // the gallery's own: a tiered stand on its boards between its posts, back from its rail
    if (Gl) for (let c = Gl.x + 2; c < Gl.x + Gl.w - 1; c += 3) if (!dc.some(q => q[0] === c)) out.push({where: 'hall', kind: 'stand', x: c + .5, y: Gl.y + .5, lift: lz, hold: HOLDS.stand[Math.min(5, tier)], cells: [c, Gl.y], gallery: true});
    // down the middle: two lines either side of the aisle, cases on alternate rows with tiered stands, the shard case the
    // first on the east line once the guild has a shard
    const lc = [Math.min(...dc.map(q => q[0]).concat([mid])) - 2, mid + 2], lo = [lc[0] - 4, lc[1] + 4], order = [2, 3, 4, 1, 5, 6, 7, 8, 9], kindOf = k => k % 2 ? 'stand' : 'case', n = MIDDLE[Math.min(5, tier)], free = o.free || (() => true); let m = 0, sh = !!o.shards;
    for (const L2 of [lc, lo]) for (const k of order) for (const c of L2){ if (m >= n) break; const r = T.y + gh + k; if (r >= T.y + T.h - 1 || c <= T.x || c >= T.x + T.w - 1 || solidAt.has(r*W + c) || nearDoor.has(r*W + c) || !free(r*W + c)) continue;
      const kind = sh && c === lc[1] && kindOf(k) === 'case' ? 'shards' : kindOf(k); if (kind === 'shards') sh = false;
      out.push({where: 'hall', kind, x: c + .5, y: r + .5, lift: 0, hold: kind === 'shards' ? 1e6 : HOLDS[kind][Math.min(5, tier)], cells: [c, r], floor: true}); m++; }
    for (const s of out) if (s.where === 'hall') s.near = Math.hypot(s.x - door[0], s.y - (s.gallery ? door[1] + 3 : door[1])); }
  else if (o.rack) out.push(Object.assign({where: 'great', kind: 'rack', hold: 3, near: 0, floor: true}, o.rack));
  // the great hall's back walls (once it is no ruin), the hall of heroes' (once built), one board row high over the tables
  for (const [id, where, boards, pl] of [['great', 'great', [LIFT.great], [LIFT.great]], ['heroes', 'heroes', LIFT.heroes, [14, 26, 38]]]){ const G = R[id]; if (!G || G.state !== 'built' || (id === 'great' && cond < 1)) continue;
    const door = doorOf(id), ok = (c, r) => { const q = decoAt.get(c + ',' + r); return wallOk(c, r) && !(q && KEEP.test(q.type)); }, row = G.y - 1, col = G.x - 1, o2 = {where, boards, plaqueLifts: pl, low: () => false, tall: () => false};
    const top = [], west = []; for (let c = G.x + 1; c < G.x + G.w - 1; c++) if (ok(c, row)) top.push(c); for (let r = G.y; r < G.y + G.h - 1; r++) if (ok(col, r)) west.push(r);
    const split = cs => { const runs = []; let cur = []; for (const c of cs){ if (cur.length && c !== cur[cur.length - 1] + 1){ runs.push(cur); cur = []; } cur.push(c); } if (cur.length) runs.push(cur); return runs; };
    const n0 = out.length; for (const run of split(top)) wallRun(out, run, c => [c + .5, G.y + .04], Object.assign({wall: 'T'}, o2)); for (const run of split(west)) wallRun(out, run, r => [G.x + .04, r + .5], Object.assign({wall: 'L'}, o2));
    for (const s of out.slice(n0)){ s.near = Math.hypot(s.x - door[0], s.y - door[1]); s.deco = s.cells.map(c => s.wall === 'T' ? c + ',' + row : col + ',' + c); } }
  // the Quarter itself: a skull over the gate's arch, a giant's jaw by the well
  if (o.gate && R.gate) out.push({where: 'gate', kind: 'gate', x: R.gate.x + R.gate.w/2, y: R.gate.y + 1.5, lift: 50, near: 0, cells: []});
  if (o.well) out.push(Object.assign({where: 'well', kind: 'well', lift: 0, near: 0, floor: true, cells: []}, o.well));
  out.forEach((s, i) => { s.id = `${s.where}:${s.kind}:${i}`; if (!s.hold) s.hold = 1; if (s.near == null) s.near = 0; });
  return out; }

/* ---------------------------------------------------------------- who goes where */
/* fame, finest first: the grade, a great head above any master, the deathmark grades, a named monster (view/trophyread.js);
   ties by the oldest first, then by its key, so the same trophies always hang in the same places */
export const fameOf = t => trophyFame(t);
export const finestFirst = (a, b) => fameOf(b) - fameOf(a) || (a.day || 0) - (b.day || 0) || (trophyKey(a) < trophyKey(b) ? -1 : trophyKey(a) > trophyKey(b) ? 1 : 0);
/* the trophies (each {site, name, grade, day, look...}, a stolen one with taken) placed on the spots. Returns
   {at: Map(key -> {spot, slot}), items: Map(spotId -> [trophy]), chest: [trophy], unshown: [stolen trophies with no hook]}.
   Once the trophy hall, the great hall and the hall of heroes are full (something would wait in the chest), the overflow
   reaches the Quarter: the great heads after the finest take the gate's arch and the well first, their places in the halls
   going to the next finest (quarter: true) */
export function placeTrophies(list, spots, o){ const q = o && o.quarter;
  if (q == null){ const P = placeTrophies(list, spots, {quarter: false}); return P.chest.length && spots.some(s => s.kind === 'gate' || s.kind === 'well') ? placeTrophies(list, spots, {quarter: true}) : P; }
  const items = new Map(spots.map(s => [s.id, []])), at = new Map(), chest = [], unshown = [], order = list.slice().sort(finestFirst);
  const place = new Map(PLACES.map((p, i) => [p, i])), QUARTER = ['grand', 'gate', 'well'];
  for (const t of order){ const cls = trophyClass(t), pref = PREF[cls], early = q && cls === 'grand'; let best = null, bk = null;
    for (const s of spots){ const kind = s.kind === 'rack' ? 'board' : s.kind, pi = pref.indexOf(kind); if (pi < 0) continue; if (items.get(s.id).length >= s.hold) continue;
      if (t.taken && !(TAKEN_KINDS.has(s.kind) && s.where === 'hall')) continue;
      if (s.crest && cls !== 'crest') continue;      // the crests' wall holds nothing else
      const k = [cls === 'crest' && !s.crest ? 1 : 0, early ? (QUARTER.includes(kind) ? QUARTER.indexOf(kind) : 3) : 0, place.get(s.where) ?? 9, pi, s.near, s.id];
      let better = !bk; for (let i = 0; !better && i < k.length; i++){ if (i === 4 ? Math.abs(k[i] - bk[i]) <= 1e-9 : k[i] === bk[i]) continue; better = k[i] < bk[i]; break; }
      if (better){ best = s; bk = k; } }
    if (!best){ (t.taken ? unshown : chest).push(t); continue; }
    const arr = items.get(best.id); at.set(trophyKey(t), {spot: best, slot: arr.length}); arr.push(t); }
  return {at, items, chest, unshown, quarter: !!q}; }
/* where a trophy is, in the TROPHIES list's words */
export function placeName(P, t){ if (t.taken) return P.at.has(trophyKey(t)) ? 'TAKEN (AN EMPTY HOOK IN THE TROPHY HALL)' : PLACE_NAME.taken; const a = P.at.get(trophyKey(t)); return a ? PLACE_NAME[a.spot.where] : PLACE_NAME.chest; }
/* how many each place holds now, for the list's head line */
export function placeCounts(P){ const n = {}; for (const [, a] of P.at) n[a.spot.where] = (n[a.spot.where] || 0) + 1; n.chest = P.chest.length; return n; }
export const TROPHY_PLACE_TIPS = {
  shardCase: {title: 'The shard case', what: 'A shard kept from each Hollow Rift the guild cleared, all in one glass case in the trophy hall.',
    forWhat: 'A record of every Rift the guild has closed: a Rift\'s heart-shard, from the hardest kind, hangs on a board of its own.',
    how: 'Clear a Hollow Rift to add its shard. Raise the trophy hall to have the case at all; tap a shard in it for its story.'},
  trophyChest: {title: 'The chest of trophies', what: 'A chest by the trophy hall\'s door, heaped with the trophies no wall, case or stand has room for yet.',
    forWhat: 'Nothing is lost: each waits here until a place frees up, and TROPHIES lists every one of them with where it is.',
    how: 'Tap the chest to open TROPHIES. Raise the trophy hall for more cases and stands, or build the hall of heroes, and the chest empties onto them.'},
  trophyList: {title: 'Every trophy', what: 'Every trophy the guild holds and where it hangs: the trophy hall, the great hall, the hall of heroes, the gate or the chest.',
    forWhat: 'The finest go nearest the trophy hall\'s door; a great beast\'s or a giant\'s head is its grand piece on the far wall. Only what no wall, case or stand can hold waits in the chest.',
    how: 'Open it from TROPHIES on the HALL card. Tap a trophy for its story. Raise the trophy hall for more cases and stands down its middle; the great hall and the hall of heroes take the overflow.'}};
/* the chest's tip with how many it holds (iq-m5-337b: the floating "N MORE" over the room replaced by the chest itself) */
export const trophyChestTip = n => Object.assign({}, TROPHY_PLACE_TIPS.trophyChest, {what: `A chest by the trophy hall's door, heaped with ${n} ${n === 1 ? 'trophy' : 'trophies'} no wall, case or stand has room for yet.`});

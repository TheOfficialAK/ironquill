/* A room being raised in the Guild Quarter, by stages (iq-m5-206, the user, 11 Nov: "building in the guild hall should
   have interim stages of construction so it looks WIP"). View only: everything here is read from the guild's project
   (g.project: the room, the tier, days of work and the work done) and never written back.

   The stages of a new room, by how far the work is:
     1 the broken foundation cleared, the footings and the first courses set out, stone and timber stacked on the plot
     2 the walls rising course by course to about half height, scaffolding going up, a gin pole hoisting stone, mortar
     3 the walls at full height, the roof's timber frame going on, the scaffolding full
     4 the roof being slated, the windows and doors going in, the scaffolding coming down
   then finished. A new tier on a standing building is not raised from the ground: it keeps its walls and roof, with
   scaffolding up one face and the materials by its door (`retier`, the same four steps for its dressing).

   The whole view (zoomed out) is painted by view/buildart.js (b.stage, b.retier); the usual zoom, walls down, by
   view/hallmap.js from siteWalls (the walls' heights, cell by cell) and siteDress (the 3D things on and round the
   plot); the builders' work by siteWork (poses in view/rigdata.js: mallet, haul, hoist, saw). */

/* a game day in clock seconds (sim/hall.js DAY; written here so this view module never pulls the sim in ahead of the
   game's own load order; the policing checks the two agree) */
export const DAY = 1800;

export const STAGES = 4;
/* what each stage is called on the room's card and in a builder's line (plain words, never a count of what is left) */
export const MEMORIAL_WORDS = {1: 'Setting out the plinth', 2: 'The plinth going up', 3: 'The Company set up in stone', 4: 'The last of the scaffolding coming down'};
export const STAGE_WORDS = {1: 'Setting out the footings', 2: 'The walls going up', 3: 'The roof timbers going on', 4: 'Slating the roof and glazing'};
export const RETIER_WORDS = {1: 'Scaffolding going up', 2: 'Masons at work on the new tier', 3: 'Timber and slate going up', 4: 'Finishing the new tier'};
/* the wall cells' heights at the usual zoom (px; view/world.js WALL is 44, CUT 14): the footings two courses, the walls
   rising course by course to about half (their tops ragged, a course or two ahead here and there), then whole (the back
   walls standing, the front cut as every room of the Quarter is) */
export const SITE_WALL = {1: [5, 9], 2: [16, 28], course: 5};

/* the stage of a project: 1 to 4 by the work done against the days it takes (a project just begun is at 1) */
export function stageOf(p){ if (!p || !(p.days > 0)) return 0; const f = Math.max(0, Math.min(.999, (p.done || 0)/p.days)); return 1 + Math.floor(f*STAGES); }
/* the site in the Quarter now: the room being worked on, its stage, and whether it is a new tier on a standing building
   (the hall grid's L.rooms) */
export function siteOf(g, rooms){ const p = g && g.project; if (!p || !p.room) return null; const st = stageOf(p), R = rooms && rooms[p.room];
  const standing = !!(R && R.tier > 0); return {room: p.room, stage: st, retier: standing, tier: p.tier || 1, crafts: !!p.craftsmen}; }
/* every site in the Quarter now (iq-m5-206; the user, 11 Nov: the masons also build the Treasury's wings and the founders'
   memorial, by the same stages): the room project (siteOf), a wing being raised (g.realm.tre.wings: its start and until,
   in game hours) and the memorial on the square (g.realm.tre.memorial), each with its stage by the time it has had */
const hourOf = g => Math.floor((g.clock || 0) / (DAY/24));
export const stageAt = f => 1 + Math.floor(Math.max(0, Math.min(.999, f))*STAGES);
const timeStage = (r, H) => stageAt(r.until > r.start ? (H - r.start)/(r.until - r.start) : 0);
export function sitesOf(g, rooms){ const out = [], s = siteOf(g, rooms); if (s) out.push(s); if (!g || !g.realm) return out;
  const T = g.realm.tre || {}, H = hourOf(g);
  for (const [id, w] of Object.entries(T.wings || {})) if (w && w.done == null && w.start <= H) out.push({room: id, stage: timeStage(w, H), retier: false, tier: 1, crafts: true, wing: true});
  const M = T.memorial; if (M && M.done == null && M.start <= H) out.push({room: 'memorial', stage: timeStage(M, H), retier: false, crafts: true, memorial: true});
  return out; }
/* what the site's card says it is at */
export function siteLine(s){ if (!s) return ''; return (s.memorial ? MEMORIAL_WORDS : s.retier ? RETIER_WORDS : STAGE_WORDS)[s.stage] || ''; }

const hs = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul((c | 0) + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* the walls' heights at the usual zoom for a building being raised (stages 1 and 2; from 3 its walls stand as built):
   a Map of cell index to px. b: the building {x, y, w, h}; d: the grid; wall(i): is cell i a wall cell of it */
export function siteWalls(b, stage, d){ const out = new Map(); if (!(stage === 1 || stage === 2)) return out; const [lo, hi] = SITE_WALL[stage], C = SITE_WALL.course;
  for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ const i = y*d.W + x; if (d.tiles[i] !== 0) continue;
    const edge = x === b.x || y === b.y || x === b.x + b.w - 1 || y === b.y + b.h - 1; if (!edge) continue;
    // the masons work round from the back corner: the courses a little higher there, ragged by a course along the run
    const run = (x - b.x) + (y - b.y), far = 1 - run/Math.max(1, b.w + b.h - 2), k = hs(x, y, 206);
    const hgt = lo + (hi - lo)*(.55 + .45*far) - (k < .3 ? C : 0) + (k > .85 ? C : 0);
    out.set(i, Math.max(lo, Math.round(hgt/C)*C - (stage === 1 ? 1 : 0))); }
  return out; }

/* the things on and round a plot at the usual zoom, by stage: [{type (a 3D model, view/propart.js), x, y, v, out}]
   (rot: turned towards the wall it stands by, for the gin pole's jib; out: outside the walls, else inside along them). b: the building {x, y, w, h, doors}; free(x, y): a cell that can
   take it (open floor, nothing on it, not a doorway's way in) */
export const SITE_KIT = {
  1: {in: ['blockpile', 'timberstack', 'blockpile', 'setline'], out: ['blockpile', 'timberstack']},
  2: {in: ['scaffold', 'mortarboard', 'blockpile', 'scaffold', 'ginpole'], out: ['blockpile', 'limetub']},
  3: {in: ['scaffold', 'scaffold', 'timberstack', 'scaffold', 'ginpole', 'sawhorse'], out: ['timberstack', 'blockpile']},
  4: {in: ['scaffold', 'slatestack', 'sawhorse', 'slatestack'], out: ['slatestack', 'framestack']},
  re: {in: [], out: ['scaffold', 'scaffold', 'blockpile', 'ginpole', 'slatestack', 'timberstack']}};
export function siteDress(b, stage, retier, free){ const kit = retier ? SITE_KIT.re : SITE_KIT[stage]; if (!kit) return [];
  const out = [], taken = new Set(), ok = (x, y) => !taken.has(x + ',' + y) && free(x, y);
  // inside, along the walls (never the doorway's cells): the ring a cell in from the walls, from a seeded start
  const ring = []; for (let x = b.x + 1; x < b.x + b.w - 1; x++) ring.push([x, b.y + 1], [x, b.y + b.h - 2]); for (let y = b.y + 2; y < b.y + b.h - 2; y++) ring.push([b.x + 1, y], [b.x + b.w - 2, y]);
  const k0 = Math.floor(hs(b.x, b.y, stage)*ring.length);
  let k = 0; for (const type of kit.in){ for (let n = 0; n < ring.length; n++){ const [x, y] = ring[(k0 + k + n*3) % ring.length]; if (!ok(x, y)) continue; taken.add(x + ',' + y); out.push({type, x, y, v: (x*7 + y*3) % 4, rot: y === b.y + 1 ? 1 : y === b.y + b.h - 2 ? 3 : x === b.x + 1 ? 2 : 0}); break; } k += 5; }
  // outside, by the door first (on its sides, never in front of it), then along the front walls
  const doors = (b.doors || []).map(([x, y, sx, sy]) => [x + sx, y + sy, sx, sy]), near = [];
  for (const [dx, dy, sx, sy] of doors) for (const s of [1, -1, 2, -2, 3, -3]) near.push(sx ? [dx, dy + s] : [dx + s, dy]);
  for (let x = b.x; x < b.x + b.w; x++) near.push([x, b.y + b.h]); for (let y = b.y; y < b.y + b.h; y++) near.push([b.x + b.w, y]);
  const isDoorWay = (x, y) => doors.some(([dx, dy, sx, sy]) => (sx ? y === dy && (x - dx)*sx >= 0 && (x - dx)*sx <= 2 : x === dx && (y - dy)*sy >= 0 && (y - dy)*sy <= 2));
  for (const type of kit.out){ for (const [x, y] of near){ if (isDoorWay(x, y) || !ok(x, y)) continue; taken.add(x + ',' + y); out.push({type, x, y, v: (x*5 + y) % 4, rot: y >= b.y + b.h ? 1 : x >= b.x + b.w ? 2 : y < b.y ? 3 : 0, out: true}); break; } }
  return out; }

/* the work at a site by stage: which poses the builders work in (the masons' mallet at a course, a block hauled from the
   stack to the wall, the gin pole's rope hauled, a timber sawn on its trestle) and their weights */
export const SITE_WORK = {1: [['mallet', 3], ['haul', 3], ['kneel', 1]], 2: [['mallet', 3], ['haul', 3], ['hoist', 2]], 3: [['saw', 3], ['hoist', 2], ['mallet', 2], ['haul', 1]], 4: [['mallet', 2], ['haul', 2], ['saw', 2]],
  re: [['mallet', 3], ['haul', 2], ['hoist', 1], ['saw', 1]]};
/* the model a pose is worked at (the builder goes to a free cell beside one): a stack to take from, the gin pole, the
   sawhorse; the mallet at the wall itself */
export const WORK_AT = {haul: ['blockpile', 'slatestack', 'timberstack'], hoist: ['ginpole'], saw: ['sawhorse', 'timberstack'], mallet: null, kneel: ['setline', 'blockpile']};
export function siteWork(s, r){ const W = SITE_WORK[s.retier ? 're' : s.stage] || SITE_WORK[2], tot = W.reduce((a, q) => a + q[1], 0); let u = r*tot;
  for (const [p, w] of W){ u -= w; if (u < 0) return p; } return W[0][0]; }
/* what a builder is seen doing, for the follow card */
export const WORK_WORDS = {mallet: 'Dressing and setting stone', haul: 'Carrying stone to the walls', hoist: 'Hauling on the gin pole\'s rope', saw: 'Sawing timber for the roof', kneel: 'Setting out the footings by the line'};
export function workWords(pose, s, roomName){ const w = WORK_WORDS[pose] || 'At work on the building';
  return (s && s.stage === 4 && pose === 'haul' ? 'Carrying slates up' : s && s.stage === 4 && pose === 'saw' ? 'Cutting battens for the roof' : w) + (roomName ? ' at ' + roomName : '') + '.'; }
/* the sounds of the work, said now and then by a builder (the hall's chatter, view/hallmap.js) */
export const SITE_SAY = {1: ['Line\'s true. Peg it there.', 'Mind the trench.', 'Good stone, this.'],
  2: ['More mortar up here!', 'Another course before dinner.', 'Hold that rope steady.', 'Plumb line, someone.'],
  3: ['Rafters next. Mind your heads.', 'Pass up that beam.', 'Steady on the hoist!'],
  4: ['Slates up!', 'Glazier\'s in at noon.', 'Down comes the scaffold soon.', 'Nearly there now.'],
  re: ['New stone on old walls.', 'Mind the slates coming off.', 'Keep it neat round the door.']};
export function siteSay(s, r){ const L = SITE_SAY[s && s.retier ? 're' : s ? s.stage : 2] || SITE_SAY[2]; return L[Math.floor(r*L.length) % L.length]; }

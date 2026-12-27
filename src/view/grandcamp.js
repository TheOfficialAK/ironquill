/* The camp followers in a grand dungeon (the user, 1 Dec: "for massive dungeons, when the heroes camp inside they bring
   along a squire and guards and their camp site should be slightly more elaborate considering the space is much bigger.
   the other NPCs do not follow and pack up and hide at the entrance while the heroes push forward"). In a grand dungeon
   (run.grand, a real contract's sprawling floors) the Company's squires (Treasury II's C5, h.squire) and two of the
   guild's guards come down with it as camp followers: never in a fight, never targeted, never anywhere the party has not
   seen and cleared. By day they keep to the floor's way in (the stair the party came down), packed up and out of sight
   behind their bundles; when the party makes camp for the night (sim/dungeoncamp.js nightBegin) they walk up through the
   cleared rooms to it, the guards to the doorways on watch and the squire to the gear; when the camp is struck they
   pack up and walk back. On a new floor they come down once the stair's room is clear. The grand camp a little more
   elaborate (campPieces): a tent or a lean-to by the dungeon's kind, a spit over the cook fire, a weapon rack, a mending
   bench and the followers' bedrolls in a row, laid through the World Builder's placer clear of the party's beds, the
   fire, the doorways and anything a night's camp keeps clear of.
   View only: it reads the run and moves its own figures; nothing here touches the sim (the camp's mending, the clock
   and fights are the sim's, unchanged), so a contract plays the same with it or without. */
import { placer } from '../world/place.js';
import { faced } from '../world/catalogue.js';
import { stands } from '../world/placerules.js';
import { hashSeed } from '../sim/rng.js';
import { SQUIRE_SPRITES, SQUIRE_LOOK } from './squireview.js';
import { FOLLOW_SAY } from '../sim/followtalk.js';
import { guardsWatch, nightPace, DCAMP } from '../sim/dungeoncamp.js';
import { campLay, campOf } from './campset.js';
import { CAMP_DRESS, CAMP_POOL } from './more/camp.js';      // twice the art (15 Dec): the camps' new pieces

export const GCAMP = {more: CAMP_DRESS.grand, on: true, rules: true, guards: 2, speed: 2.4, reach: 7, pass: 4, repath: .8, look: 'tf_guard_b', near: 1.2, slow: .9, say: 3.6, nightSay: 110, hail: 3, gone: 7, beat: 7, swap: 45, postMax: 9, slip: 1.6, up: 110, upMax: 4.2};
/* (412, the user, 16-18 Dec: the chronicle said "the guards take the watch" at a grand camp, and no guard was there to see:
   they set out from the way in only when the camp was pitched, and once the Company slept they walked at the slow pace
   of their rounds, scaled down for the night's quick time, so they crept the length of the floor all night and were
   never seen at the fire. Now they come up at a walk, quickened with the night's time like everyone else, and the slow
   pace is for the camp alone, once they have reached it (f.atCamp). At the camp the two keep the watch between them, one
   on rounds and one standing at its doorway, changing over every GCAMP.swap seconds of the night as it is watched (their
   own offsets, so never together); the one standing is never a statue: it shifts its weight, looks down the passage and
   back over the sleepers, leans on its spear, warms its hands, each on a beat of its own, by the night as it is watched
   (by the run's clock the night's quick time would have them twitch). GCAMP.postMax: a doorway further than this from
   the fire is watched from the edge of the light instead.) */
/* a follower says a line of its own (FOLLOW_SAY by what is going on and who it is), picked by a hash: no random stream */
/* somebody awake by f to hear it: another of the camp, or one of the Company up (iq-m5-431); a call or a welcome carries */
const near = (run, S, f) => !!f && [...S.list, ...run.heroes].some(q => q !== f && !q.asleep && !q.downed && !(q.anim && q.anim.sleep) && Math.hypot(q.x - f.x, q.y - f.y) < 6);
function say(S, f, kind, salt){ if (!f) return; const L = FOLLOW_SAY[kind][f.role]; S.say.push({f, text: L[hashSeed('gcsay', f.id, kind, salt) % L.length], t: GCAMP.say}); }
export const grandHere = run => !!(GCAMP.on && run && run.d && guardsWatch(run) && !run.scene && !run.raid && !run.home);
const nightOf = run => run && run.busy && run.busy.kind === 'night' && !run.busy.cancelled ? run.busy : null;
/* the Company asleep and nothing awake on the floor: the sim holds every foe still till morning (sim/run.js, the night alone),
   so one that never stirred, on its rounds by the way in, stands there all night; the guards slip past it, giving it the
   widest berth the ground allows, rather than wait at the way in all night while the chronicle says they keep the watch
   (Kingsgrave seed 9117, 412: a frost troll whelp on its rounds stood four paces from the way in) */
const quietNight = (run, N) => !!(N && N.phase === 'sleep' && !N.inFight && N.alarmAt == null && !run.foes.some(f => f.alive && f.aware && !f.hidden && f.kind !== 'cage'));
/* cells within r of a foe not yet slain that never stirred, on seen ground (kept off where another way serves) */
function unawareRing(run, r){ const d = run.d, W = d.W, ex = run.explored, out = new Set(), k = Math.ceil(r);
  for (const f of run.foes){ if (!f.alive || f.hidden || f.kind === 'cage' || f.aware || (ex && !ex[Math.floor(f.y)*W + Math.floor(f.x)])) continue;
    for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++){ const cx = Math.floor(f.x) + dx, cy = Math.floor(f.y) + dy; if (cx < 0 || cy < 0 || cx >= W || cy >= d.H) continue; if (Math.hypot(cx + .5 - f.x, cy + .5 - f.y) < r) out.add(cy*W + cx); } }
  return out; }
const ST = new WeakMap();
/* the nearest awake foe within r of (x, y), or null */
const awakeNear = (run, x, y, r) => { let best = null, bd = r; for (const f of run.foes){ if (!f.alive || f.hidden || f.kind === 'cage' || !f.aware) continue; const d = Math.hypot(f.x - x, f.y - y); if (d < bd){ bd = d; best = f; } } return best; };
/* a foe that could reach a follower standing at (x, y): any not yet slain, awake or on ground the party has seen (a
   sleeping one there counts: they never walk past what the party has not dealt with) */
const foeNear = (run, x, y, r, pass = GCAMP.pass) => { const d = run.d, ex = run.explored; return run.foes.some(f => f.alive && !f.hidden && f.kind !== 'cage' && Math.hypot(f.x - x, f.y - y) < (f.aware ? r : Math.min(r, pass)) && (f.aware || !ex || ex[Math.floor(f.y)*d.W + Math.floor(f.x)])); };      /* (one that has not woken is passed as the Company passed it, a few tiles off: the guards once waited all night at the way in for a sleeping chitterer 7 tiles from their path, Hollowmere seed 9100) */      /* (one asleep behind a wall in a room nobody has seen is not a fight) */
/* a cell they may stand on: open ground the party has seen, off a trap, a puzzle's cells, a chasm and the stairs */
function okCell(run, i){ const d = run.d; return d.tiles[i] === 1 && !d.block[i] && !!(run.explored && run.explored[i]) && !(d.chasm && d.chasm[i]) && !(d.bridge && d.bridge[i]); }
/* a cell they may walk over on the way: those, and a bridge the party has crossed (never stopped on: the night's camp across a
   bridge left them at the way in all night, Kingsgrave seed 9117, 15 Dec) */
const passCell = (run, i) => okCell(run, i) || !!(run.d.bridge && run.d.bridge[i] && run.d.tiles[i] === 1 && !run.d.block[i] && run.explored && run.explored[i] && !(run.d.chasm && run.d.chasm[i]));
/* the next point on the way to the seen ground a follower reaches furthest ahead of an awake foe (breadth first from both,
   within a short reach); null when where they stand is already the best of it */
function fleeStep(run, f, foe){ const d = run.d, W = d.W, R = 16, at = (x, y) => Math.floor(y)*W + Math.floor(x);
  const bfs = (s, prev) => { const D = new Map([[s, 0]]), q = [s]; for (let h = 0; h < q.length; h++){ const i = q[h], k = D.get(i); if (k >= R) continue;
    for (const o of [1, -1, W, -W]){ const j = i + o; if (D.has(j) || !(okCell(run, j) || j === s)) continue; D.set(j, k + 1); if (prev) prev.set(j, i); q.push(j); } } return D; };
  const s = at(f.x, f.y), prev = new Map(), me = bfs(s, prev), them = bfs(at(foe.x, foe.y));
  const gain = i => (them.has(i) ? them.get(i) : R + 4) - me.get(i);
  let best = s, bg = gain(s), bf = Math.hypot(foe.x - f.x, foe.y - f.y);
  for (const [i] of me){ const g = gain(i), fd = Math.hypot(foe.x - (i % W + .5), foe.y - ((i / W | 0) + .5)); if (g > bg || g === bg && fd > bf){ best = i; bg = g; bf = fd; } }
  if (best === s) return null; let i = best; while (prev.get(i) !== s) i = prev.get(i);
  return [i % W + .5, (i / W | 0) + .5]; }
/* the shortest way through seen, open ground (breadth first on the floor's cells); null when there is none */
function wayTo(run, sx, sy, tx, ty, avoid){ const d = run.d, W = d.W, s = Math.floor(sy)*W + Math.floor(sx), t = Math.floor(ty)*W + Math.floor(tx); if (s === t) return [[tx, ty]];
  const prev = new Int32Array(W*d.H).fill(-1), q = [s]; prev[s] = s; let best = -1, bd = 3;      /* (the target itself, else the reachable cell nearest it within three paces) */
  for (let k = 0; k < q.length; k++){ const c = q[k], cx = c % W, cy = (c / W) | 0, dd = Math.hypot(cx + .5 - tx, cy + .5 - ty); const ok = c === s || okCell(run, c); if (c === t && ok){ best = c; break; } if (ok && dd < bd){ bd = dd; best = c; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const n = (cy + dy)*W + cx + dx; if (cx + dx < 0 || cx + dx >= W || prev[n] >= 0 || !passCell(run, n) || (avoid && avoid.has(n) && n !== t)) continue; prev[n] = c; q.push(n); } }
  if (best < 0) return null; if (best === s) return []; const out = []; for (let c = best; c !== s; c = prev[c]) out.push([(c % W) + .5, ((c / W) | 0) + .5]); out.reverse(); if (best === t) out[out.length - 1] = [tx, ty]; return out; }
/* the floor's way in: the stair the party came down by, a step in from it, and the spots round it where they wait */
function wayIn(run){ const d = run.d, [x, y] = d.start || [run.heroes[0].x, run.heroes[0].y], out = [], W = d.W;
  for (let r = 1; r <= 3 && out.length < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const cx = Math.floor(x) + dx, cy = Math.floor(y) + dy; if (cx < 1 || cy < 1 || cx >= W - 1 || cy >= d.H - 1) continue; const i = cy*W + cx; if (d.tiles[i] === 1 && !d.block[i] && !(d.chasm && d.chasm[i])) out.push([cx + .5, cy + .5]); }
  return {at: [x, y], spots: out.length ? out : [[x, y]]}; }
/* who follows: each squire of the Company (run.squireOf, main.js) and the guild's two guards */
/* what a follower is doing now when nobody needs them (the user, 14 Dec: 'they shouldn't stand still like ghosts or statue
   either'): each keeps a beat of its own, its length and its start offset from its name, so no two change together; which
   chore fills each beat is picked by a hash of the follower and the beat (no random stream, the same on any replay) */
function beatOf(run, f, acts, at){ const P = GCAMP.beat + hashSeed('gcbp', f.id) % 5, t = (at != null ? at : run.t) + hashSeed('gcbo', f.id) % 17, seg = Math.floor(t/P);
  return {seg, act: acts[hashSeed('gcba', f.id, seg) % acts.length], half: (t % P)/P >= .5, q: (t % P)/P}; }
function dayBeat(run, S, f){ const D = S.door, home = f.home, near = D.spots.filter(p => Math.hypot(p[0] - home[0], p[1] - home[1]) <= 2.3 && Math.hypot(p[0] - home[0], p[1] - home[1]) > .8 && run.explored && run.explored[Math.floor(p[1])*run.d.W + Math.floor(p[0])]);
  const others = S.list.filter(q => q !== f), pal = others.length ? others[hashSeed('gcpal', f.id) % others.length] : null, out = [D.at[0] + (f.x >= D.at[0] ? 3 : -3), D.at[1] + (f.y >= D.at[1] ? 3 : -3)];
  if (f.role === 'guard'){ const A = beatOf(run, f, ['shift', 'look', 'beat', 'beat', 'leanon', 'talk', 'shift']);
    if (A.act === 'beat' && near.length){ const far = near[(A.seg + hashSeed('gcbt', f.id)) % near.length]; return {tgt: A.q < .45 ? far : home, work: A.q < .45 ? 'look' : 'shift', face: A.q < .45 ? out : null, why: 'walking a short beat at the way in'}; }
    if (A.act === 'talk' && pal){ if (f.chatSeg !== A.seg){ f.chatSeg = A.seg; if (hashSeed('gcch', f.id, A.seg) % 3 === 0) say(S, f, 'chat', A.seg); } return {tgt: home, work: 'talk', face: [pal.x, pal.y], why: 'a word with ' + pal.name + ' at the way in'}; }
    if (A.act === 'leanon') return {tgt: home, work: 'leanon', face: out, why: 'leaning on his spear at the way in'};
    const turn = Math.floor(A.q*3) % 2; return {tgt: home, work: A.act, face: turn ? [2*D.at[0] - out[0], 2*D.at[1] - out[1]] : out, why: 'on watch at the way in'}; }
  const A = beatOf(run, f, ['sit', 'sit', 'sort', 'fetch', 'stand', 'mend']), bundle = D.spots[3] || home;
  if (A.act === 'fetch' && near.length){ const far = near[(A.seg + 1) % near.length]; return {tgt: A.q < .5 ? far : home, work: A.q < .5 ? 'rummage' : 'sort', face: null, why: 'fetching from the bundles at the way in'}; }
  if (A.act === 'sort') return {tgt: Math.hypot(bundle[0] - home[0], bundle[1] - home[1]) <= 2.3 ? bundle : home, work: 'sort', face: null, why: 'sorting the bundles at the way in'};
  if (A.act === 'stand' && pal) return {tgt: home, work: 'talk', face: [pal.x, pal.y], why: 'a word with ' + pal.name + ' at the way in'};
  if (A.act === 'mend') return {tgt: home, work: 'mend', face: null, why: 'mending a strap at the way in'};
  return {tgt: home, work: 'sit', face: [D.at[0], D.at[1] + 2], why: 'packed up and waiting at the way in'}; }
function followersOf(run){ const out = [], sq = run.squireOf;
  if (sq) for (const h of run.heroes){ const s = sq(h.name); if (s && s.name) out.push({id: 'gc_sq_' + h.name, name: s.name, role: 'squire', of: h.name, layers: [SQUIRE_SPRITES[hashSeed('squire', s.name) % SQUIRE_SPRITES.length]], big: SQUIRE_LOOK.scale}); }
  for (let k = 0; k < GCAMP.guards; k++) out.push({id: 'gc_guard_' + k, name: k ? 'Corporal Wyn' : 'Sergeant Hollis', role: 'guard', layers: [GCAMP.look]});
  return out.map(f => Object.assign(f, {extra: true, follower: true, alive: true, downed: false, hp: 1, maxHp: 1, anim: {walk: 0, work: null, atk: 0, hit: 0, cast: 0}, facing: -1, x: 0, y: 0, px: 0, py: 0})); }
/* (place10) who stands where before the grand camp is laid: the floor's own pieces (as src/world/place.js floorPlacer reads
   them) and the night camp's (view/dungeoncamp.js campBuildings: the hearth, its wood and pot, the sacks, the party's
   bedrolls and kit, the place's mark, the barricade); a bedroll's foot as the camp lays it */
export function campOwn(run, N){ const d = run.d, W = d.W, H = d.H, own = new Map(), ownFace = new Map(), set = (x, y, id) => { if (x >= 0 && y >= 0 && x < W && y < H) own.set(y*W + x, id); };
  for (const p of d.props || []){ if (p.type === 'gone' || p.noUse || p.hidden) continue; set(Math.floor(p.x), Math.floor(p.y), p.type); }
  const fx = Math.floor(N.x), fy = Math.floor(N.y);
  const L = campLay(run, N), C = L.C; set(fx, fy, 'firepit'); for (const q of L.side) set(q.x, q.y, q.type);      /* (whatever the hearth is made of, the atlas's cook fire to what is laid near it) */
  for (const q of L.kits) set(q.x, q.y, 'cx_campkit'); if (L.mark) set(L.mark.x, L.mark.y, 'cx_campmark');
  for (const b of N.beds || []){ const [x, y] = b.cell; set(x, y, 'bedroll'); set(x + b.dx, y + b.dy, 'bedroll'); }
  for (const q of N.bar || []) set(q.c, q.r, q.look === 1 ? 'sacks' : 'crate');
  return {own, ownFace}; }
/* the grand camp's own pieces and the followers' places in it, laid once a night through the placer (clear of the
   party's beds, the fire, the doorways and what a night's camp keeps clear of; the placer writes only its own copies) */
export function campPlan(run, N){ const d = run.d, W = d.W, H = d.H, key = N.n + ':' + N.x + ',' + N.y; let S = ST.get(run); if (!S){ S = {floor: -1, list: followersOf(run), plan: null}; ST.set(run, S); } if (S.plan && S.plan.key === key) return S.plan;
  const clear = new Set(), ring = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) clear.add((y + dy)*W + x + dx); };
  const fx = Math.floor(N.x), fy = Math.floor(N.y); ring(fx, fy, 1);
  for (const b of N.beds || []){ const [x, y] = b.cell; ring(x, y, 0); ring(x + b.dx, y + b.dy, 0); if (b.at) ring(Math.floor(b.at[0]), Math.floor(b.at[1]), 0); }
  for (const m of N.mouths || []) ring(m % W, (m / W) | 0, 1);
  for (const q of campLay(run, N).kits) ring(q.x, q.y, 0); { const q = campLay(run, N).mark; if (q) ring(q.x, q.y, 0); }
  for (const q of N.bar || []) ring(q.c, q.r, 0); if (N.watch) ring(Math.floor(N.watch[0]), Math.floor(N.watch[1]), 0);
  for (const t of d.traps || []) ring(Math.floor(t.x), Math.floor(t.y), 1);
  for (const p of d.puzzles || []) for (const c of p.cells || []) ring(c % W, (c / W) | 0, 1);
  for (const p of d.props) if (p.solid || p.search || p.chest || p.key || p.light) clear.add(Math.floor(p.y)*W + Math.floor(p.x));
  /* (the party's walks: from each doorway straight to the fire, kept open) */
  for (const m of N.mouths || []){ const mx = (m % W) + .5, my = ((m / W) | 0) + .5, L = Math.ceil(Math.hypot(N.x - mx, N.y - my)); for (let k = 0; k <= L; k++) clear.add(Math.floor(my + (N.y - my)*k/L)*W + Math.floor(mx + (N.x - mx)*k/L)); }
  const inRoom = i => d.roomOf[i] === N.room, block = new Uint8Array(W*H), used = new Uint8Array(W*H), objs = [];
  /* (place10) the open-world atlas's camp rows (zone 'world': a cook fire clear of tents, bedrolls clear of embers, a medicine
     chest's lid free), the floor's own rooms for the doorway and the room kept whole, and who already stands where: the
     floor's pieces and the night camp's own (its fire, kit, beds and barricade, as view/dungeoncamp.js lays them). The rules
     read the room's whole floor (G.ruleOpen); the ways kept clear above stay out of reach of the pieces */
  const { own, ownFace } = campOwn(run, N);
  for (const [i, id] of own) if (stands(id)) used[i] = 1;      /* (what lies flat, a crack or a stain, takes no cell from a piece set on it) */
  const floorOpen = i => d.tiles[i] === 1 && !d.block[i] && !(d.chasm && d.chasm[i]) && !(d.bridge && d.bridge[i]) && !(d.stairs && d.stairs[i]);
  const P = placer({W, H, tiles: d.tiles, block, used, objs, view: 'hall', zone: GCAMP.rules ? 'world' : null, roomOf: d.roomOf, roomBox: id => d.rooms.find(q => q.id === id), own, ownFace, ruleOpen: floorOpen,
    open: i => floorOpen(i) && inRoom(i) && !clear.has(i)});
  /* the nearest free spots to (x, y) for a piece, rings outwards (no random numbers: the same camp every time) */
  const nearPut = (type, x, y, o, max, v = 0) => { for (let r = 1; r <= (max || 5); r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const it = P.put(type, x + dx, y + dy, v, o); if (it) return it; } return null; };
  const camp = campOf(run, N), style = N.style || 'hall', far = (() => { let best = null; for (const b of N.beds || []){ const dd = Math.hypot(b.cx - N.x, b.cy - N.y); if (!best || dd > best.dd) best = {b, dd}; } return best ? best.b : null; })();
  const pieces = [], add = it => { if (it) pieces.push(it); return it; };
  /* the spit: over the cook fire where the camp has one (a wild camp's fire pit), straddling it on its forked posts as the camp
     above ground sets it (src/sim/scene.js, the reason 'over'): the atlas's cookfire row is the fire itself, its clearance the
     night camp's own (place10); beside a lantern, laid by the placer by its row */
  if (style === 'wild' && GCAMP.rules) add({type: 'spit', v: faced(0, 0), x: fx, y: fy, w: 1, h: 1, over: true});
  else add(nearPut('cx_crateopen', fx + 1, fy, {face: [N.x, N.y]}, 3) || nearPut('cx_waterbutt', fx + 1, fy, {face: [N.x, N.y]}, 3));      /* (place10b: no spit over coals, so the stores stand in its place, opened to the camp; else the water butt) */
  const back = far ? [Math.round(far.cx + (far.cx - N.x)*.6), Math.round(far.cy + (far.cy - N.y)*.6)] : [fx - 3, fy - 3];
  add(nearPut(camp.tent[0], back[0], back[1], {face: [N.x, N.y]}, 4, camp.tent[1]));      // the shelter behind the beds, its open side to the fire
  const rack = add(nearPut('weaponrack', fx + 2, fy - 2, {face: 'wall'}, 4));
  const bench = add(nearPut('trestlebench', fx - 2, fy + 2, {face: [N.x, N.y]}, GCAMP.rules ? 6 : 4));      /* (place10: a little further out where its row keeps it off the near spots) */      // the mending bench
  const rolls = []; { const b0 = bench || rack || {x: fx + 2, y: fy + 2}; for (let k = 0; k < 3; k++){ const it = nearPut('bedroll', b0.x + 1 + k, b0.y + 2, {face: 0}, GCAMP.rules ? 5 : 3); if (!it) break; it.v = faced((k*3 + 1) % 4 + (camp.mat << 2), it.w > it.h ? (it.x + 1 < N.x ? 0 : 2) : it.y + 1 < N.y ? 3 : 1); rolls.push(add(it)); } }      // the followers' bedrolls in a row
  /* twice the art (15 Dec): a few more of the camp's things (GCAMP.more, the density knob), one cell each, picked by the camp
     so two nights differ, near the bench and the rack; each with open floor all round it, so it never closes a way */
  { const free8 = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ if (!dx && !dy) continue; const i = (y + dy)*W + x + dx; if (x + dx < 0 || y + dy < 0 || x + dx >= W || y + dy >= H || d.tiles[i] !== 1 || d.block[i] || block[i] || clear.has(i)) return false; } return true; };
    const pool = CAMP_POOL.grand.slice().sort((a, b) => (hashSeed('gcmore', key, run.floorIdx | 0, a) >>> 0) - (hashSeed('gcmore', key, run.floorIdx | 0, b) >>> 0)), at0 = [bench || rack || {x: fx - 2, y: fy + 2}, rack || {x: fx + 2, y: fy - 2}];
    let n = 0; for (const type of pool){ if (n >= GCAMP.more) break; const b0 = at0[n % 2]; let it = null;
      for (let r = 1; r <= 4 && !it; r++) for (let dy = -r; dy <= r && !it; dy++) for (let dx = -r; dx <= r && !it; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !free8(b0.x + dx, b0.y + dy)) continue; it = P.put(type, b0.x + dx, b0.y + dy, hashSeed('gclook', key, type) % 4, {face: [N.x, N.y]}); }
      if (it){ add(it); n++; } } }
  /* where each stands: the guards just inside a doorway each, facing out; the squire at the bench */
  const mouths = (N.mouths || []).map(m => [(m % W) + .5, ((m / W) | 0) + .5]).sort((a, b) => Math.hypot(a[0] - N.x, a[1] - N.y) - Math.hypot(b[0] - N.x, b[1] - N.y));
  const doors = []; for (const m of mouths) if (!doors.some(q => Math.hypot(q[0] - m[0], q[1] - m[1]) < 2.5)) doors.push(m);
  const post = k => { const m = doors[k % Math.max(1, doors.length)] || [N.x, N.y - 3], L = Math.hypot(m[0] - N.x, m[1] - N.y) || 1, ux = (m[0] - N.x)/L, uy = (m[1] - N.y)/L;
    let at = [m[0] - ux*1.4 + (doors.length < 2 && k ? uy*1.1 : 0), m[1] - uy*1.4 - (doors.length < 2 && k ? ux*1.1 : 0)];
    if (!okCell(run, Math.floor(at[1])*W + Math.floor(at[0]))) at = [m[0] - ux*.8, m[1] - uy*.8]; return {at, face: [m[0] + ux*3, m[1] + uy*3]}; };
  const work = bench ? [bench.x + .5, bench.y + 1.5] : [N.x + 1.5, N.y + 1.5];
  /* the guards' rounds while the Company sleeps: a doorway, the fire's side, the edge of the light all round, the other doorway */
  const edge = []; for (let k = 0; k < 8; k++){ const a = k*Math.PI/4, x = N.x + Math.cos(a)*3.6, y = N.y + Math.sin(a)*3.6, i = Math.floor(y)*W + Math.floor(x); if (inRoom(i) && okCell(run, i) && !clear.has(i)) edge.push([x, y]); }
  const P0 = post(0), P1 = post(1), round = [P0.at, ...edge.slice(0, 4), P1.at, ...edge.slice(4), [N.x + .9, N.y + .9]].filter(q => Math.hypot(q[0] - N.x, q[1] - N.y) <= GCAMP.postMax);      /* (a doorway across a great hall is no part of it: a guard paused there was out of the camp's sight, Hollowmere seed 9100) */
  const plan = {key, pieces, posts: [P0, P1], work, rolls, round, refused: P.refused}; S.plan = plan; return plan; }
/* the point at the edge of the camp's light nearest a doorway too far from the fire to stand watch at (GCAMP.postMax) */
function nearEdge(plan, at, N){ let best = null, bd = Infinity; for (const q of plan.round){ if (Math.hypot(q[0] - N.x, q[1] - N.y) > GCAMP.postMax) continue; const dd = Math.hypot(q[0] - at[0], q[1] - at[1]); if (dd < bd){ bd = dd; best = q; } } return best || [N.x + .9, N.y + .9]; }
/* a quiet night's way: kept a full GCAMP.pass off any foe that never stirred where the ground allows, else as far as it
   can, else the plain way */
function wideWay(run, f, tgt){ const P0 = wayTo(run, f.x, f.y, tgt[0], tgt[1]), end = p => !p ? Infinity : !p.length ? Math.hypot(f.x - tgt[0], f.y - tgt[1]) : Math.hypot(p[p.length - 1][0] - tgt[0], p[p.length - 1][1] - tgt[1]);
  for (const r of [GCAMP.pass, GCAMP.slip + .6, GCAMP.slip]){ const p = wayTo(run, f.x, f.y, tgt[0], tgt[1], unawareRing(run, r)); if (p && end(p) <= end(P0) + .5) return p; }      /* (as near the spot as the plain way comes: a squire's place at the bench is beside it, not on it) */
  return P0; }
/* this frame's followers, moved by the run's time since the last frame; [] when not a grand dungeon */
export function campFollowers(run){ if (!grandHere(run)) return [];
  let S = ST.get(run); if (!S){ S = {floor: -1, list: followersOf(run), plan: null}; ST.set(run, S); }
  S.say = S.say || []; const dt = Math.max(0, Math.min(1, run.t - (S.t == null ? run.t : S.t))); S.t = run.t;      /* (by the run's own clock: the same at any speed, and still while paused) */
  if (S.floor !== run.floorIdx){ S.floor = run.floorIdx; S.door = wayIn(run); S.down = false; S.list.forEach((f, k) => { const p = S.door.at; f.x = f.px = p[0]; f.y = f.py = p[1]; f.path = null; f.tgt = null; f.home = S.door.spots[k % S.door.spots.length]; }); }
  /* down from the stair once its room is clear of anything that could reach them */
  if (!S.down){ const [x, y] = S.door.at; if (run.explored && run.explored[Math.floor(y)*run.d.W + Math.floor(x)] && !foeNear(run, x, y, GCAMP.reach + 2)){ S.down = true; say(S, S.list[S.list.length - 1], 'wait', run.floorIdx); } else return []; }
  for (const b of S.say) b.t -= dt; S.say = S.say.filter(b => b.t > 0);
  const N = nightOf(run), plan = N ? campPlan(run, N) : null, struck = N && N.phase === 'strike' && N.pt > 6;
  if (!N){ const [x, y] = S.door.at, d = Math.min(...(run.heroes || []).filter(h => !h.dead && !h.downed).map(h => Math.hypot(h.x - x, h.y - y)), 99);      // the Company passing the way in by day: a guard calls to them once a pass, so it is plain who they are
    if (d > GCAMP.gone) S.away = true; else if (d < GCAMP.hail && S.away){ S.away = false; S.hails = (S.hails || 0) + 1; say(S, S.list.find(q => q.role === 'guard'), 'wait', run.floorIdx*31 + S.hails); } }
  const nk = N ? N.n : 0; if (N && S.nightSaid !== nk && S.list.some(f => f.anim.work)){ S.nightSaid = nk; say(S, S.list.find(f => f.anim.work), 'catch', nk); }      // the first there greets the Company
  if (!N && S.dawnSaid !== S.nightSaid && S.nightSaid){ S.dawnSaid = S.nightSaid; if (near(run, S, S.list[0])) say(S, S.list[0], 'dawn', S.nightSaid); }      // packing up as the Company pushes on
  if (N && N.phase === 'sleep' && !N.inFight && Math.floor(run.t/GCAMP.nightSay) !== S.nightT){ S.nightT = Math.floor(run.t/GCAMP.nightSay); const f = S.list[hashSeed('gcn', S.nightT) % S.list.length]; if (f.anim.work && near(run, S, f)) say(S, f, 'night', S.nightT); }
  if (N && N.alarmAt != null && S.alarm !== N.alarmAt){ S.alarm = N.alarmAt; say(S, S.list.find(f => f.role === 'guard'), 'call', Math.floor(N.alarmAt)); }      // the guard on rounds shouts the camp awake
  const qn = quietNight(run, N);
  let g = 0; for (const f of S.list){ f.px = f.x; f.py = f.y;
    let tgt, face = null, work = null, why;
    const k = f.role === 'guard' ? g++ : -1, quick = nightPace(run) ? DCAMP.pace : 1, tw = run.t/quick;      // (tw: the night as it is watched)
    if (plan && f.campKey !== plan.key){ f.campKey = plan.key; f.atCamp = false; f.up = 0; }
    const sleepWatch = plan && !struck && f.role === 'guard' && N.phase === 'sleep' && !N.inFight && guardsWatch(run);
    const P = plan && k >= 0 ? plan.posts[k % 2] : null, post = P ? (Math.hypot(P.at[0] - N.x, P.at[1] - N.y) <= GCAMP.postMax ? P.at : nearEdge(plan, P.at, N)) : null;
    if (P && !f.atCamp && Math.hypot(post[0] - f.x, post[1] - f.y) < GCAMP.near + .3 || P && plan.round.some(q => Math.hypot(q[0] - f.x, q[1] - f.y) < GCAMP.near)) f.atCamp = true;
    const duty = sleepWatch && f.atCamp ? ((k + Math.floor((tw + hashSeed('gcsw', plan.key) % 13)/GCAMP.swap)) % 2 === 0 ? 'rounds' : 'stand') : null;
    const rounds = duty === 'rounds';
    if (rounds){ const R = plan.round, at = R[((f.ri || 0) + k*Math.floor(R.length/2)) % R.length]; if (Math.hypot(at[0] - f.x, at[1] - f.y) < .4) f.ri = (f.ri || 0) + 1;      /* (slow rounds of the camp) */
      tgt = R[((f.ri || 0) + k*Math.floor(R.length/2)) % R.length]; work = null; why = 'on rounds of the camp'; }
    else if (duty === 'stand'){ const A = beatOf(run, f, ['shift', 'look', 'look', 'leanon', 'warm', 'shift'], tw), back = [2*post[0] - P.face[0], 2*post[1] - P.face[1]];
      tgt = post; work = A.act; face = A.act === 'look' ? (A.half ? back : P.face) : A.act === 'warm' ? [N.x, N.y] : (A.seg % 3 ? P.face : back); why = A.act === 'look' ? 'on watch at the camp\'s doorway, looking down the passage' : 'on watch at the camp\'s doorway'; }
    else if (plan && !struck){ if (f.role === 'guard'){ const A = beatOf(run, f, ['shift', 'look', 'leanon', 'warm', 'shift'], tw); tgt = post; face = A.act === 'look' && A.half ? [2*post[0] - P.face[0], 2*post[1] - P.face[1]] : P.face; work = A.act; why = f.atCamp ? 'on watch at the camp\'s doorway' : 'coming up to the camp'; }
      else { const q = S.list.filter(o => o.role === 'squire').indexOf(f); tgt = [plan.work[0] + q*.9, plan.work[1]]; work = N.phase === 'sleep' && !N.inFight ? ['sit', 'sit', 'mend', 'warm', 'talksit'][hashSeed('gcns', f.id, beatOf(run, f, [0], tw).seg) % 5] : 'mend'; why = work === 'sit' ? 'sat by the fire with the gear' : 'tending the gear'; } }
    else { const B = dayBeat(run, S, f); tgt = B.tgt; work = B.work; face = B.face; why = B.why; }
    if (!f.tgt || Math.hypot(f.tgt[0] - tgt[0], f.tgt[1] - tgt[1]) > .3 || (!f.path && (f.repT = (f.repT || 0) - dt) <= 0) || (qn && f.wide !== N)){ f.tgt = tgt; f.path = qn ? wideWay(run, f, tgt) : wayTo(run, f.x, f.y, tgt[0], tgt[1]); f.repT = GCAMP.repath; f.wide = qn ? N : null; if (plan && !f.atCamp && f.path) f.up = Math.max(f.up || 0, Math.min(GCAMP.upMax, f.path.length/GCAMP.up)); }      /* (a quiet night's way laid afresh once it falls quiet: the way laid before ran through the foe that stood still on it) */
    let moved = false, held = false; const step = (plan && !f.atCamp && !struck ? Math.max(GCAMP.speed, f.up || 0) : GCAMP.speed)*dt*(plan && f.atCamp && N.phase === 'sleep' ? GCAMP.slow/quick : 1)      /* (447: a camp made right across a large floor is hurried up to, so the guards are at it as the Company beds down: at a walk they came up well into the night they were said to be watching, Hollowmere seed 9100) */, F0 = awakeNear(run, f.x, f.y, GCAMP.reach + (run.inFight ? 6 : 0));      /* (wider while a fight is on: a foe's rush or leap covers several paces at once, the Kingsgrave gatewarden seed 9117) */
    if (F0 && step > 0){ const best = fleeStep(run, f, F0);      /* an awake foe coming close (a night's visitor at the camp): they make for ground they reach well before it, across seen ground, at a run (never the slow pace of their rounds: a visitor at the camp's doorway cornered a guard there, Hollowmere seed 9100) */
      if (best){ const L = Math.hypot(best[0] - f.x, best[1] - f.y), r = GCAMP.speed*dt*1.2; f.x += (best[0] - f.x)/L*Math.min(L, r); f.y += (best[1] - f.y)/L*Math.min(L, r); moved = true; f.path = null; f.tgt = null; } else held = true; }
    else if (f.path && f.path.length && step > 0){ while (f.path.length > 1 && Math.hypot(f.path[0][0] - f.x, f.path[0][1] - f.y) < 1e-4) f.path.shift();      /* (a way laid from where they stand opens on that spot: no standing a tick on it, Hollowmere seed 9100) */
      const [nx, ny] = f.path[0], L = Math.hypot(nx - f.x, ny - f.y);
      if (foeNear(run, nx, ny, GCAMP.reach, qn ? GCAMP.slip : GCAMP.pass) || run.inFight && foeNear(run, f.x, f.y, GCAMP.reach + 3)){ held = true; }      // never into a fight's reach: they wait where they are until it is done
      else if (L <= step){ f.x = nx; f.y = ny; f.path.shift(); moved = true; } else { f.x += (nx - f.x)/L*step; f.y += (ny - f.y)/L*step; moved = true; } }
    if (moved && Math.hypot(f.x - f.px, f.y - f.py) < 1e-4) moved = false;      /* (a step onto where it already stood is no step) */
    if (moved){ f.anim.work = null; f.still = null; const dx = f.x - f.px, dy = f.y - f.py; f.anim.walk += Math.hypot(dx, dy)*1.6; f.facing = dx - dy >= 0 ? 1 : -1; }
    else { const there = f.path && !f.path.length; f.still = held ? 'held back: a fight ahead' : f.path === null ? 'waiting for the way to be cleared' : why;
      if (held || f.path === null) f.anim.work = beatOf(run, f, f.role === 'guard' ? ['shift', 'look', 'leanon'] : ['sit', 'mend', 'sit']).act;      // waiting on the way or a fight: still alive while they wait, never frozen
      if (there || Math.hypot(tgt[0] - f.x, tgt[1] - f.y) <= GCAMP.near){ f.anim.work = work; if (face) f.facing = (face[0] - f.x) - (face[1] - f.y) >= 0 ? 1 : -1; } } }
  return S.list; }
/* the grand camp's own pieces for this frame (run.buildings entries, view/dungeoncamp.js campBuildings) */
export function grandPieces(run){ if (!grandHere(run)) return null; const N = nightOf(run), S = ST.get(run);
  if (!N || N.phase === 'go') return S && S.down && S.door ? S.door.spots.slice(3, 5).map((p, k) => ({type: k ? 'crate' : 'sacks', v: k, x: Math.floor(p[0]), y: Math.floor(p[1])})) : null;      // by day: their bundles stacked at the way in, packed up
  if (!(N.phase === 'sleep' || N.phase === 'settle' || (N.phase === 'pitch' && N.pt > 3) || (N.phase === 'strike' && N.pt < 9))) return null;
  return campPlan(run, N).pieces; }
/* the followers' lines on screen now: [{f, text, t}] (view/world.js draws them as bubbles) */
export const followerSays = run => { const S = ST.get(run); return S && S.say && grandHere(run) ? S.say : []; };
/* for the checks: where the followers are and why */
export const followerState = run => ST.get(run) || null;

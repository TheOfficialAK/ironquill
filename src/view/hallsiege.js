/* A raid fought in the living hall (the user, 24 Dec: "do raids HAVE to be an instance? so its more seamless"; "Yes, make
   it seamless"). The raid itself is settled and stepped as every raid is (sim/run.js newRaid, raidStep), on its own copy of
   the hall's plan, which is the living hall's cell for cell; here its fighters are drawn among the hall's own rooms,
   furniture and light instead of a second hall opened over them. View only: nothing here is read by the sim.
   - siegeStart: the alarm. Whoever fights leaves what they were at and runs to their post, then is drawn as the raid has
     them; everyone else runs for the shelter and is barred in, out of sight. The wounded keep to their beds.
   - siegeWalk: one walker's step while it is on (from HallMap.tick).
   - siegeView: the hall's view with the fight laid on it (run.siege, read by view/world.js fightOf).
   - siegeEnd: the fighters carry on from where they stand, and the shelter empties a few at a time. */
import { shelterOf } from '../sim/household.js';
import { cancelLeave } from './leave.js';
import { breakRoom } from './wreckart.js';
import { Road, inPicture } from './raidroad.js';

export const SIEGE = {run: 5.2, flee: 4.2, near: .7, late: 14, out: 9, cold: 3};      // tiles a second to a post and to the shelter; how near is there; the longest anyone takes to join (s); how long the shelter takes to empty (s)
const roomFor = (map, g, w) => { const R = map.L.rooms, sh = shelterOf(g); if (w.staff && w.staff.room === 'ward' && R.mess && R.mess.tier > 0) return 'mess';      // (the ward's own guards hold their mess hall's door: the shelter is the far side of the grounds)
  return R[sh] && R[sh].tier > 0 ? sh : R.lodge && R.lodge.tier > 0 ? 'lodge' : 'great'; };
/* still (view/rivallife.js, a hall that does not know yet that it is raided): whoever it says true of goes on with their day */
export function siegeStart(map, run, still){
  map.sg = {run, of: new Map(run.heroes.map(h => [h.name, h])), in: new Set(), t: 0, still, cold: !still && run.t > SIEGE.cold};      /* (cold: the hall opened with the fight well under way, everyone found where they already are, nobody seen running past raiders to it) */
  map.sgOut = null; map.bubbles = [];
  if (!still) for (const w of map.walkers.values()) if (w.leave && (w.staff || map.sg.of.has(w.name))) cancelLeave(map, w);      /* (whoever was still on the drive turns back in: to the line, or the shelter) */
  if (!still) for (const w of map.walkers.values()) if (!w.animal && !w.leave && map.sg.of.has(w.name) && !w.upstairs) map.leavePrep(w); }
export function siegeEnd(map){ const S = map.sg; map.sg = null; if (!S) return; map.riderAt = new Map(S.run.heroes.filter(h => h.rider).map(h => [h.name, [h.x, h.y]])); map.lateAt = new Map(S.run.heroes.filter(h => h.late && !h.gone).map(h => [h.name, [h.x, h.y]]));      /* (those who rode in carry on from where they stand, view/riderhall.js) */
  for (const w of map.walkers.values()){ if (w.siegeGo){ w.siegeGo = null; w.path = null; } if (S.in.has(w.name)){ w.job = null; w.t = 0; w.path = null; }
    if (w.barred) w.barred = map.clock + .5 + Math.random()*SIEGE.out; }
  map.sgOut = map.clock + SIEGE.out + 1; }
/* a step along a path at sp tiles a second; true once there */
function run1(map, w, sp, dt){ let left = sp*dt; const P = w.path; if (!P || !P.length) return true;
  while (left > 0 && P.length){ const [tx, ty] = P[0]; if (tx === 'stairs'){ const R = map.L.d.raid, at = ty ? R.stairsUp : R.landing; w.x = w.px = at[0] + (ty ? .5 : 1.5); w.y = w.py = at[1] + 1.5; P.shift(); continue; }
    const dx = tx - w.x, dy = ty - w.y, l = Math.hypot(dx, dy); if (l <= left){ w.x = tx; w.y = ty; P.shift(); left -= l; } else { w.x += dx/l*left; w.y += dy/l*left; left = 0; }
    if (l > .02) w.facing = (dx - dy) >= 0 ? 1 : -1; }
  w.anim.walk += dt*1.6; w.anim.work = null; return !P.length; }
/* true when the walker's step is taken here (HallMap.tick goes on to the next) */
export function siegeWalk(map, w, g, dt){ const S = map.sg;
  if (!S){ if (w.barred == null) return false; if (map.clock < w.barred) return true;      // let out of the shelter one after another
    w.barred = null; w.upstairs = false; w.job = null; w.t = 0; return false; }
  if (w.leave || w.animal && w.animal.kind === 'horse') return false; if (!w.animal && (S.of.get(w.name) || {}).gone){ S.of.delete(w.name); S.in.delete(w.name); map.abed = true; w.job = null; w.path = null; w.t = 0; }      /* (Alastair, badly hurt, at his own door: to bed from here, hallmap.js famJob) */
  const u = w.animal ? null : S.of.get(w.name);      // (the horses stay in their paddock, off the way in)
  if (S.still && !S.in.has(w.name)){ if (S.still(w, u)) return false; if (u && !w.siegeGo && !w.upstairs) map.leavePrep(w); }
  if (u){ if (!S.in.has(w.name)){ if (w.upstairs || S.cold || S.t > SIEGE.late || Math.hypot(u.x - w.x, u.y - w.y) < SIEGE.near) S.in.add(w.name);      // on their feet and at it
      else { if (!w.siegeGo || Math.hypot(w.siegeGo[0] - u.x, w.siegeGo[1] - u.y) > 2 && (S.t - w.siegeAt > 2 || !(w.path || []).length)){ w.siegeGo = [u.x, u.y]; w.siegeAt = S.t; w.path = map.route(w, u.x, u.y); }      /* (their post on the move, the way sought again every two seconds at most, not each frame) */
        if (run1(map, w, SIEGE.run, dt)) S.in.add(w.name); return true; } }
    w.upstairs = false; w.barred = null; w.x = w.px = u.x; w.y = w.py = u.y; w.path = null; return true; }
  if (w.staff && w.staff.fam) return false;      // the family keep to their own house (hallmap.js famJob)
  if (w.barred != null || w.upstairs) return true; if (!w.staff && !w.animal && !S.still) return false;      // the wounded in their beds
  if (!w.siegeGo){ if (!w.animal) map.leavePrep(w); const hen = w.animal && w.animal.kind === 'chicken', to = roomFor(map, g, w), at = hen && map.coopAt ? [map.coopAt[0] + .5, map.coopAt[1] + 1.5] : map.spot(to);      // the hens to their coop, the dog in with the household
    w.siegeGo = at; if (S.cold){ w.x = w.px = at[0]; w.y = w.py = at[1]; } w.path = S.cold ? [] : map.route(w, at[0], at[1]); w.job = {room: to, act: 'shelter', dur: 1e9, words: to === 'mess' ? 'Holding the mess hall\'s door until the fighting is over.' : 'Barred in until the fighting is over.'}; }
  if (S.t > SIEGE.late) w._thru = .2;      // (still held up behind someone: they squeeze by, view/crowd.js)
  if (run1(map, w, SIEGE.flee, dt)){ w.siegeGo = null; w.barred = Infinity; w.upstairs = true; w.upAt = [w.x, w.y]; }
  return true; }
/* the hall's view with the fight on it: the hall's own people, the fighters as the raid has them, its foes and shots */
export function roadOf(map){ const d = map.L.d; if (!map.road) map.road = new Road(d); map.road.d = d; return map.road; }      // the raiders on the road (view/raidroad.js)
export const roadFoes = (map, R, cam) => roadOf(map).during(R, map.roadT != null && map.roadT < 0 ? map.roadT : R.t, map.vw ? inPicture(cam, map.vw, map.vh) : null, map.raidIn, map.raidLive);
export function siegeView(map, hv, dt){ const S = map.sg, R = S.run; S.t += dt; for (const [id, w] of Object.entries((R.raid || {}).wreck || {})) if (w.done && !(map.broke && map.broke.has(id))) breakRoom(map, id, 1);      // a room wrecked falls to pieces there and then
  const here = new Set([...map.walkers.values()].map(w => w.name));
  const fight = R.heroes.filter(h => !h.gone && (S.in.has(h.name) || !here.has(h.name)));      // (an ally's hero has nobody of the hall to run in as)
  if (!S.fv) S.fv = Object.create(R); S.fv.heroes = fight;      // the fight as its lasting marks read it (view/world.js drawLasting): its spells, holy ground and pets, and only those in it
  return Object.assign(hv, {siege: R, fight: S.fv, heroes: hv.heroes.filter(w => !S.in.has(w.name)).concat(fight), foes: roadFoes(map, R, R.cam), zones: R.zones, shots: hv.shots.concat(R.shots), bubbles: hv.bubbles.concat(R.bubbles), drops: R.drops, relics: R.raid.relicMode ? (hv.relics || []).map(q => R.raid.pods[q.id] && !(R.relics || []).some(z => z.id === q.id) ? Object.assign({}, q, {taken: true}) : q) : hv.relics, inFight: R.inFight, tac: R.tac, t: R.t, tick: R.tick, cam: R.cam, raidTalk: true}); }

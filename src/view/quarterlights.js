/* The Guild Quarter lit at night, from its first stage (BC1, iq-m5-306; the buildings design D4A, signed off 17 Nov; the
   user, 15 Nov: "lanterns by every building's door and at the gate, lamp posts along the lanes and round the square and
   greens, braziers where the guard stands"). View only: everything here is placed by the World Builder's placer in the
   view's own copy of the grid (view/hallmap.js dress), never in the sim's (sim/hallgrid.js, which the raids build), so
   no result changes.
   - From the first night: the founders' campfire (the sim's), two lanterns at their corner of the great hall, a brazier
     at the gate.
   - As each room is raised: a lantern by its door (two from tier IV), lit by the household at dusk.
   - As the lanes are cleared (rank E): lamp posts along them; round the square once it is paved (rank D); along the
     avenue and round the greens once the grounds are restored (rank C).
   - Where a guard stands (the gate, the treasure house): braziers, lit while someone is on watch.
   - Windows lit from inside only while someone in the room is awake, going dark room by room through the night.
   Every lantern, lamp and brazier is a real light (view/world.js: olights and lit props), cast with the game's soft light;
   nothing is lit by day (lightsTick). */
import { LANES, qmx } from '../sim/hallgrid.js';
import { faced } from '../world/catalogue.js';

export const QLIGHTS = {
  dusk: 17.5, dawn: 6.5,          // lamps and lanterns lit from dusk to dawn (the towns' hours, view/citymap.js)
  gateShut: 22.5,                 // the gate's braziers burn until the last watch ends, the guard posts' while a guard is on post
  laneStep: 10, laneOff: 5,       // lamp posts every ten cells down a lane, from five in
  doorTwo: 4,                     // two lanterns at a room's door from this tier
  across: 7,                      /* the post across a kept walk as far as this from the door (the lanes six wide since the Quarter spread out, iq-m5-348) */
  tickS: .5                       // how often (real seconds) the lights and windows are looked at again
};

/* where a lantern stands beside a door: the cells just outside the wall at either end of the doorway, with the turn that
   hangs the lantern towards the door (the model's arm points +x at rot 0, -y at 1, -x at 2, +y at 3; view/propart.js),
   then, where the doorway opens straight onto a kept walk, a post across the walk with its lantern hung towards the door */
export function doorSpots(B){ const D = B.doors || []; if (!D.length) return [];
  const [x0, y0, dx, dy] = D[0], [x1, y1] = D[D.length - 1], out = [];
  // beside the doorway first; where the door opens straight onto a kept walk, a post across the walk facing the door
  const back = dy > 0 ? 1 : dy < 0 ? 3 : dx > 0 ? 2 : 0;
  if (dy){ const y = y0 + dy; out.push([Math.min(x0, x1) - 1, y, 0], [Math.max(x0, x1) + 1, y, 2], [Math.min(x0, x1) - 2, y, 0], [Math.max(x0, x1) + 2, y, 2]);
    for (let k = 2; k <= QLIGHTS.across; k++) for (const x of [Math.min(x0, x1) - 1, Math.max(x0, x1) + 1, Math.min(x0, x1), Math.max(x0, x1)]) out.push([x, y0 + dy*k, back]); }
  else { const x = x0 + dx; out.push([x, Math.min(y0, y1) - 1, 3], [x, Math.max(y0, y1) + 1, 1], [x, Math.min(y0, y1) - 2, 3], [x, Math.max(y0, y1) + 2, 1]);
    for (let k = 2; k <= QLIGHTS.across; k++) for (const y of [Math.min(y0, y1) - 1, Math.max(y0, y1) + 1, Math.min(y0, y1), Math.max(y0, y1)]) out.push([x0 + dx*k, y, back]); }
  return out; }

/* dress the Quarter with its lights (from view/hallmap.js dress, after the rooms are furnished and before the lights are
   listed): put is the hall's own put through the placer (it keeps the way open and refuses kept walks and doorways) */
export function lightQuarter(map, {L, R, c, rk, put, decorLamps}){
  const placed = {door: 0, lane: 0, square: 0, greens: 0, brazier: 0, founders: 0};
  const lantern = (x, y, rot) => put('doorlantern', x, y, faced(0, rot));
  // the founders' corner (the great hall in ruins, or just roofed): two lanterns hung by their camp
  const G = R.great; if (G && c <= 1){ const tries = [[G.x + 1, G.y + 7, 0], [G.x + 6, G.y + 1, 3], [G.x + 7, G.y + 6, 2], [G.x + 1, G.y + 8, 0], [G.x + 8, G.y + 1, 3], [G.x + 6, G.y + 7, 1]];
    for (const [x, y, r] of tries){ if (placed.founders >= 2) break; if (lantern(x, y, r)) placed.founders++; } }
  // a lantern at each raised room's door, two from tier IV (the household lights them at dusk)
  for (const B of L.bld || []){ if (B.state !== 'built' || B.id === 'great' && c < 1) continue; const want = (B.tier || 1) >= QLIGHTS.doorTwo ? 2 : 1; let n = 0;
    const post = B.id === 'counting' && B.doors.length ? (([x, y, sx]) => [x + sx, y + 1])(B.doors[B.doors.length - 1]) : null;      /* (the Counting House's guard stands on that cell, view/hallmap.js countPost) */
    for (const [x, y, r] of doorSpots(B)){ if (n >= want) break; if (post && x === post[0] && y === post[1]) continue; if (lantern(x, y, r)){ n++; placed.door++; } } }
  // the gate's brazier from the first night (the sim's pair stands there from rank E, sim/hallgrid.js)
  const Gt = R.gate; if (Gt && rk < 1){ for (const [x, y] of [[Gt.x - 1, Gt.y - 1], [Gt.x + Gt.w, Gt.y - 1], [Gt.x - 1, Gt.y - 2]]) if (put('brazier', x, y, 0)){ placed.brazier++; break; } }
  // braziers at the treasure house's door, where its guard stands
  /* (two at most, and never across the walk in front of the doorway: every spot of doorSpots once took one, the walk out
     of the door was walled with braziers and whoever stood guard inside could never come out, iq-m5-336g) */
  const V = (L.bld || []).find(b => b.id === 'vault' && b.state === 'built');
  if (V && V.doors && V.doors.length){ const D = V.doors, [, , dx, dy] = D[0], xs = D.map(q => q[0]), ys = D.map(q => q[1]), lo = dy ? Math.min(...xs) : Math.min(...ys), hi = dy ? Math.max(...xs) : Math.max(...ys);
    let nb = 0; for (const [x, y] of doorSpots(V).slice(2)){ if (nb >= 2) break; const along = dy ? x : y; if (along >= lo && along <= hi) continue; if (put('brazier', x, y, 0)){ nb++; placed.brazier++; } } }
  // lamp posts down the lanes once they are cleared (rank E), but not where the Treasury's own lamps stand
  const byDoor = (x, y) => (L.bld || []).some(B => (B.doors || []).some(([dx, dy]) => Math.abs(dx - x) <= 1 && Math.abs(dy - y) <= 1));      /* (never in a doorway or before one: a lane's lamp landed on the chapel's door once the north lane was split, RAID-HALL) */
  const along = (lane, step, off, side) => { const [x0, y0, w, h] = lane, horiz = w >= h, len = horiz ? w : h; let n = 0;
    for (let k = off; k < len; k += step){ const x = horiz ? x0 + k : side ? x0 + w : x0 - 1, y = horiz ? (side ? y0 + h : y0 - 1) : y0 + k; if (!byDoor(x, y) && put('lamppost', x, y, 1)) n++; } return n; };
  if (rk >= 1 && !decorLamps) LANES.filter(([, , w, h]) => Math.max(w, h) >= 20).map(qmx(map.L && map.L.d).r).forEach((ln, k) => { placed.lane += along(ln, QLIGHTS.laneStep, QLIGHTS.laneOff + (k % 3), k % 2); });
  // round the square once it is paved (rank D): at its four corners
  const Q = R.court; if (Q && rk >= 2) for (const [x, y] of [[Q.x, Q.y], [Q.x + Q.w - 1, Q.y], [Q.x, Q.y + Q.h - 1], [Q.x + Q.w - 1, Q.y + Q.h - 1], [Q.x, Q.y + 4], [Q.x + Q.w - 1, Q.y + 4]]){ if (placed.square >= 4) break; if (put('lamppost', x, y, 1)) placed.square++; }
  // along the avenue and round the greens once the grounds are restored (rank C): the kitchen garden, the orchard, the pond
  if (rk >= 3){ for (const id of ['garden', 'orchard', 'pond']){ const q = R[id]; if (!q) continue; for (const [x, y] of [[q.x - 1, q.y - 1], [q.x + q.w, q.y + q.h]]) if (put('lamppost', x, y, 1)) placed.greens++; }
    if (Gt && c < 3) for (let y = Gt.y - 4; y > Gt.y - 30 && y > 2; y -= 8){ if (put('lamppost', Gt.x - 1, y, 1)) placed.greens++; if (put('lamppost', Gt.x + Gt.w, y, 1)) placed.greens++; } }
  map.qlights = placed; return placed;
}

/* the lights by the hour, the braziers by the watch and the windows by who is inside (from view/hallmap.js tick): a lamp
   or lantern lit from dusk to dawn, a brazier while its guard keeps watch in the dark, a room's windows only while someone
   awake is in it */
export function lightsTick(map, dt){ if (!map.L || (map._qlT = (map._qlT || 0) - dt) > 0) return; map._qlT = QLIGHTS.tickS;
  const d = map.L.d, h = map.hourF != null ? map.hourF : 12, dark = h >= QLIGHTS.dusk || h < QLIGHTS.dawn;
  const R = map.L.rooms, near = (q, B, m) => B && q.x >= B.x - m && q.x < B.x + B.w + m && q.y >= B.y - m && q.y < B.y + B.h + m;
  const wardens = [...map.walkers.values()].filter(w => w.staff && /^s_ward/.test(w.staff.id)), onWatch = wardens.length ? wardens.some(w => w.job && w.job.phase === 'work') : true;      // (before the wardens come, the founders keep the gate's fire all night)
  const vaultB = (map.L.bld || []).find(b => b.id === 'vault' && b.state === 'built'), guarded = !!(map.shift && map.shift.post && map.shift.post.length);
  const fire = q => { if (near(q, R.gate, 3)) return dark && onWatch; if (vaultB && near(q, vaultB, 3)) return dark && guarded; return null; };
  for (const q of d.olights || []){ if (q.sched === 'dusk'){ q.off = !dark; if (q.o) q.o.unlit = !dark; } }
  for (const p of d.props || []){ if (p.light === 'lamp') p.off = !dark; else if ((p.light === 1 || p.light === 'fire') && /brazier/.test(p.type)){ const f = fire(p); if (f != null) p.off = !f; } }
  // the windows: lit only while someone awake is in the room (view/world.js reads b.dark)
  const awake = new Set(); for (const w of map.walkers.values()){ if (w.animal || w.upstairs) continue; if (w.job && w.job.act === 'sleep' && !(w.path && w.path.length)) continue;
    const i = map.owner ? map.owner[Math.floor(w.y)*d.W + Math.floor(w.x)] : -1; if (i >= 0) awake.add(i); }
  (map.closed || []).forEach((b, i) => { b.dark = !awake.has(i); });
}

/* the policing's reading of a dressed Quarter: every light placed, its kind and whether it is a real light */
export function lightsOf(map){ const d = map.L.d, out = [];
  for (const q of d.olights || []) out.push({kind: q.type, x: q.x, y: q.y, real: true, off: !!q.off});
  for (const p of d.props || []) if (p.light && /brazier|f_lamp/.test(p.type)) out.push({kind: p.type, x: p.x, y: p.y, real: true, off: !!p.off});
  return out; }

// The realm map's route line laid on its road (iq-m5-333, the user: the line looped into a town's waypoint and back, and
// cut across country from a road's bank to the next landing). Over every kind of journey the planner makes (on foot, by
// coach, by riverboat, by ship and mixed), from the hall, every lasting place and every lasting dungeon to a sample of the
// rest, the line the map draws (sim/roadline.js laidOnRoad over the plan's line, sim/travel.js planTrip) must:
//   loops     never come back within ROUTE_LAY.near of where it was after more than ROUTE_LAY.span along it
//   on road   every stretch but the first and last short walks lie on a road, a coach line, a river or a sea lane
//             (sim/travel.js travelLines), a hop of under 40 at a waypoint allowed (a road's bank to its landing)
//   kinds     every kind of journey met in the sample
// The canary: a line with a town's spur in it must be caught, and the same line laid must pass.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/sim/roadline.js laidOnRoad';
const sd = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx*dx + dy*dy; let t = L ? ((p[0] - a[0])*dx + (p[1] - a[1])*dy)/L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t*dx, p[1] - a[1] - t*dy); };
export async function data(o = {}){
  const out = [], G = await imp('src/sim/guild.js'), C = await imp('src/sim/company.js'), W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), RL = await imp('src/sim/roadline.js'), TR = await imp('src/sim/travel.js');
  const g = G.newGuild(); g.gold = 1e6; g.charter = Object.assign({}, g.charter || {}, {purse: 'Arm'});
  const north = new Set((W.NORTH_PLACES || []).map(p => p.id)), ids = ['hall', ...W.PLACES.filter(p => !p.dyn && !north.has(p.id)).map(p => p.id), ...R.SITES.filter(s => !s.dyn && !s.north).map(s => s.id)];      /* (the north shut to a new guild, so never planned for it: M6.8) */
  const segs = []; for (const l of TR.travelLines()) for (let i = 1; i < l.pts.length; i++) segs.push([l.pts[i - 1], l.pts[i]]);
  const near = p => { let b = Infinity; for (const [a, c] of segs){ if (p[0] < Math.min(a[0], c[0]) - b || p[0] > Math.max(a[0], c[0]) + b || p[1] < Math.min(a[1], c[1]) - b || p[1] > Math.max(a[1], c[1]) + b) continue; b = Math.min(b, sd(p, a, c)); } return b; };
  const NV = Object.values(R.NODES), atNode = p => NV.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1);
  const si = o.si || 3, sj = o.sj || 7; let n = 0, loops = 0, off = 0; const kinds = {}, said = new Set();
  for (let i = 0; i < ids.length; i += si) for (let j = 1; j < ids.length; j += sj){ if (i === j) continue; let P; try { P = C.pathBetween(ids[i], ids[j], g); } catch (e) { continue; } if (!P || P.length < 3) continue; n++;
    const ms = [...new Set((P.legs || [{mode: 'foot'}]).map(l => l.mode))].sort().join('+'); kinds[ms] = (kinds[ms] || 0) + 1;
    const L = RL.laidOnRoad(P.line && P.line.length > 1 ? P.line : P), lp = RL.routeLoops(L);
    if (lp.length){ loops++; if (!said.has('l' + ms) && said.size < 12){ said.add('l' + ms); out.push(F('error', 'realm map', `The route from ${ids[i]} to ${ids[j]} (${ms}) loops back at ${lp[0].at.map(Math.round).join(',')}: the map draws a spur out and back.`, AT)); } }
    for (let k = 2; k < L.length - 1; k++){ const m = [(L[k][0] + L[k - 1][0])/2, (L[k][1] + L[k - 1][1])/2], d = near(m), hop = Math.hypot(L[k][0] - L[k - 1][0], L[k][1] - L[k - 1][1]);
      if (d > 1.5 && !((atNode(L[k]) || atNode(L[k - 1])) && hop < 40)){ off++; if (!said.has('o' + ms) && said.size < 12){ said.add('o' + ms); out.push(F('error', 'realm map', `The route from ${ids[i]} to ${ids[j]} (${ms}) runs ${d.toFixed(1)} off any road, river or sea lane between ${L[k - 1].map(Math.round).join(',')} and ${L[k].map(Math.round).join(',')}: a shortcut across country.`, AT)); } break; } } }
  for (const m of ['foot', 'coach', 'boat', 'ship']) if (!Object.keys(kinds).some(k => k.split('+').includes(m))) out.push(F('error', 'realm map', `No journey ${m === 'foot' ? 'on foot' : 'by ' + (m === 'boat' ? 'riverboat' : m)} in the sample: the route check never saw one.`, 'tools/police/route333.mjs'));
  if (!n) out.push(F('error', 'realm map', 'No journey could be planned: the route check has nothing to read.', 'tools/police/route333.mjs'));
  if (!out.length) out.push(F('info', 'realm map', `The route line on its road: ${n} journeys (${Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join(', ')}), no loop, nothing off the roads, rivers and sea lanes.`, AT));
  return out; }
/* a town's spur (in and back out the same way) must be caught; laid, it must pass */
export async function canary(){ await imp('src/sim/realm.js'); const RL = await imp('src/sim/roadline.js');
  const spur = [[0, 0], [10, 0], [20, 0], [24, 3], [28, 6], [24, 3], [20, 0], [30, 0], [40, 0]];
  return RL.routeLoops(spur).length > 0 && RL.routeLoops(RL.laidOnRoad(spur)).length === 0; }

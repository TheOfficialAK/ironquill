/* The World Builder engine: places grow (30 Oct, the user: "expand where needed of the cities or towns if more space is
   required for the changes or future changes"; and: "if it's a service that heroes interact with then it can be closer
   to where most of the things are, but not built right at the outskirts").

   The rule, in order:
   1. a building heroes use (a district's, a chapter house, a market or craft hall, a chapel, any new service: a work
      kind with `use`, src/world/works.js) stands in the place's CORE: near one of its squares, inside the old town;
   2. on a free plot there if the core has one;
   3. else on old houses' plots in the core, bought by the guild, as few as will do; their households are REHOUSED: the
      place grows a new quarter at a sensible edge (view/citymap.js growTown) with at least as many homes, so nobody is
      simply pulled down;
   4. only when the core has no plot at all (free or bought) does the building go out to the grown quarter (reason
      'outskirts'); only when no edge can take a quarter are homes pulled down without rehousing (reason 'nogrow').
   Which edge: one the town can grow on (land at its edge, a street to join, outside the gate where it is walled) and the
   realm map can too (dry ground, off the rivers and the sea, clear of every other place), toward the roads in first.
   Everything here is decided from the place id and its works in order, so a grown town replays the same.

   No DOM. The realm map draws a grown quarter from the summary a built town leaves here (noteGrowth / grownOf), and the
   policing checks it by the same quarterOnMap. */
import { realmRivers, coastLine, riverHalf, townR, townOnMap, REALM_SCALE } from './rules.js';
import { RIVERS, COAST, LAKES, PLACES } from '../sim/world.js';
import { NODES, ROADS, MAP_H } from '../sim/realm.js';
import { TOWNS } from './towns.js';

export const GROW = {
  // the core's reach from the nearest square, in cells, by kind (a great city's several squares each have their own; a port and
  // a mining town reach further since the round-6 district buildings took yards of their own: iq-m5-055)
  core: {capital: 70, port: 70, mining: 60, hold: 42, town: 34, stilt: 24, village: 26, camp: 14, fair: 14},
  extra: 2,            // a grown quarter has a couple of homes more than it rehouses: new families come with the work
  house: [6, 7],       // a new house's front, cells (its depth is GROW.depth, or deeper to take a building heroes use)
  depth: 6,
  yard: 2,             // the gardens between two rows of houses back to back
  outer: 6,            // fields left beyond the quarter's last row, to the map's edge
  maxPer: 6,           // houses on each side of the main street along one lane
  minMapHouses: 3      // the realm map must find room for at least this many of the quarter's houses
};
/* the core of a place as built: within GROW.core of a square's middle and inside the old town's box */
export const coreOf = (kind, squares, box) => ({R: GROW.core[kind] || 30, sq: squares, box});
export const SIDES = {s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0]};

/* ------------------------------------------------------------------ the realm map round a place */
let MAPD = null;
const mapData = () => MAPD || (MAPD = (() => {
  const coastAt = coastLine(COAST), rivers = realmRivers(RIVERS, coastAt, MAP_H);
  const segs = rivers.flatMap(rv => rv.pts.slice(0, -1).map((p, i) => [p[0], p[1], rv.pts[i + 1][0], rv.pts[i + 1][1], riverHalf(rv.name, i, rv.pts.length, rv.head)]));
  const roads = ROADS.flatMap(rd => rd.slice(0, -1).map((k, i) => NODES[k] && NODES[rd[i + 1]] ? [...NODES[k], ...NODES[rd[i + 1]]] : null).filter(Boolean));
  return {coastAt, segs, roads}; })());
const segD = (x, y, q) => { const dx = q[2] - q[0], dy = q[3] - q[1], l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - q[0])*dx + (y - q[1])*dy)/l2)); return Math.hypot(x - q[0] - t*dx, y - q[1] - t*dy); };
export const mapWet = (x, y, m = 3) => { const D = mapData(); if (x > D.coastAt(y) - m) return 'sea';
  if (D.segs.some(q => segD(x, y, q) < q[4] + m)) return 'river'; if (LAKES.some(([lx, ly, rx, ry]) => ((x - lx)/(rx + m))**2 + ((y - ly)/(ry + m))**2 < 1)) return 'lake'; return null; };
export const mapRoad = (x, y, m) => mapData().roads.some(q => segD(x, y, q) < REALM_SCALE.road.half + m);
/* a place's middle on the realm map, as the map lays it */
export const mapCentre = P => { const node = NODES[P.node]; return node ? (townOnMap(P, TOWNS[P.id], node) || node) : null; };

/* the grown quarter on the realm map: grow = {side, q: [u0, v0, u1, v1] (the quarter in cells, u along the edge from the
   old town's middle, v out from its edge, both as a share of the old town's half width)}. Returns its middle, radius, the
   houses the map can draw (each [x, y, w, d], dry, off the roads and clear of other places), its street, and why not */
export function quarterOnMap(P, grow){
  const c = mapCentre(P); if (!c || !grow) return null; const R = townR(P, TOWNS[P.id]), [nx, ny] = SIDES[grow.side], tx = -ny, ty = nx;
  const [u0, v0, u1, v1] = grow.q, M = (u, v) => [c[0] + (tx*u + nx*(1 + v))*R, c[1] + (ty*u + ny*(1 + v))*R];
  const mid = M((u0 + u1)/2, (v0 + v1)/2), r = Math.max((u1 - u0), (v1 - v0))*R/2;
  const others = PLACES.filter(q => !q.dyn && q.id !== P.id && NODES[q.node]).map(q => [mapCentre(q), townR(q, TOWNS[q.id])]);
  const clashes = others.filter(([q, rr]) => q && Math.hypot(q[0] - mid[0], q[1] - mid[1]) < rr + r).length;
  const wet = mapWet(mid[0], mid[1], 2);
  // its street: from the town's edge out through the quarter; its houses either side, in rows
  const st = [M((u0 + u1)/2, Math.min(0, v0)), M((u0 + u1)/2, v1)], houses = [], HF = REALM_SCALE.house.foot;
  const rows = Math.max(1, Math.round((v1 - v0)*R/18)), cols = Math.max(1, Math.round((u1 - u0)*R/16));
  for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++){ const u = u0 + (b + .5)/cols*(u1 - u0), v = v0 + (a + .5)/rows*(v1 - v0), [x, y] = M(u, v), w = HF[0] + ((a*3 + b*5 + P.id.length) % 4), d = HF[0] + ((a*7 + b*3) % 3);
    if (segD(x, y, [...st[0], ...st[1]]) < 7) continue;      // off its own street
    if ([[x, y], [x + w, y], [x, y + d], [x + w, y + d]].some(([qx, qy]) => mapWet(qx, qy, 1))) continue;
    if (mapRoad(x + w/2, y + d/2, Math.max(w, d)*.6)) continue;
    if (others.some(([q, rr]) => q && Math.hypot(q[0] - x, q[1] - y) < rr)) continue;
    if (Math.hypot(x - c[0], y - c[1]) < R*.9) continue;      // (not over the old town's own houses)
    houses.push([Math.round(x), Math.round(y), w, d]); }
  const why = wet ? `its ground on the map is ${wet}` : clashes ? 'it would run into another place on the map' : houses.length < GROW.minMapHouses ? 'the map has no room for its houses' : null;
  return {x: mid[0], y: mid[1], r, houses, street: [...st[0], ...st[1]], ok: !why, why}; }

/* the edges in the order the World Builder tries them: toward the roads in first, then the gate's side; an edge whose
   quarter the realm map cannot take is left out (with why). q: the quarter's shape as in quarterOnMap, for an edge */
export function growSides(P, shapeFor, gateSide){
  const c = mapCentre(P), out = [], skip = [];
  const roadsOut = c ? ROADS.flatMap(rd => { const i = rd.indexOf(P.node); return i < 0 ? [] : [rd[i - 1], rd[i + 1]].filter(Boolean); }).map(k => NODES[k]).filter(Boolean).map(n => { const L = Math.hypot(n[0] - c[0], n[1] - c[1]) || 1; return [(n[0] - c[0])/L, (n[1] - c[1])/L]; }) : [];
  for (const [s, [dx, dy]] of Object.entries(SIDES)){ const Q = quarterOnMap(P, {side: s, q: shapeFor(s)});
    if (Q && !Q.ok){ skip.push({side: s, why: Q.why}); continue; }
    const roads = roadsOut.filter(([rx, ry]) => rx*dx + ry*dy > .7).length;
    out.push({side: s, score: roads*2 + (s === gateSide ? 1.5 : 0) + (s === 's' ? .2 : s === 'e' ? .1 : 0)}); }
  out.sort((a, b) => b.score - a.score); return {sides: out.map(q => q.side), skip}; }

/* ------------------------------------------------------------------ what a built town leaves for the realm map */
const GROWN = new Map();
export const noteGrowth = (placeId, key, g) => { GROWN.set(placeId, {key, g}); };
export const grownOf = (placeId, key) => { const e = GROWN.get(placeId); return e && e.key === key ? e.g : undefined; };

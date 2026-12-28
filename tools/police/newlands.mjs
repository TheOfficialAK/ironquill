// The new lands' groundwork (28 Dec 2026, the owner: "all six, one by one"; "account for when the hall shifts up"):
//   data    nothing opens while it is unbuilt; each opens at its rank, one a rank from E to S, and stays open when the
//           hall moves; its waypoints keep clear of the older roads and dungeons; from today's hall and from the seat in
//           the middle every land is reached in LIMIT hours at most; no journey between older places goes by a new way
//   ground  (the map's own World in Node) no border runs straight: the cloud's rim, the new shore and the older land's
//           edge; no older place or dungeon stands under the cloud or in the new sea
// Run through tools/police.mjs. Canaries: a ruled border, a land open before its rank, a waypoint on an older road.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const RANKS = ['E', 'D', 'C', 'B', 'A', 'S'], LIMIT = 27, CLEAR = 60, RUN = {len: 130, off: 3};
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0])*dx + (y - a[1])*dy)/(dx*dx + dy*dy || 1))); return Math.hypot(x - a[0] - dx*t, y - a[1] - dy*t); };

/* the longest stretch of a border (its points in order) lying within RUN.off of one straight line */
export function straightest(P){ let best = 0;
  for (let i = 0; i < P.length; i++) for (let j = i + 2, last = i; j < P.length; j++){ if (Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]) > 40) break;
    let ok = true; for (let k = i + 1; k < j && ok; k++) ok = seg(P[k][0], P[k][1], P[i], P[j]) <= RUN.off; if (ok){ last = j; best = Math.max(best, Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1])); } else if (j - last > 6) break; }
  return best; }
/* where a yes or no changes along each row (or column) of a block, joined from row to row */
export function borders(is, x0, x1, y0, y1, down, step = 8){ const out = [], [a0, a1, b0, b1] = down ? [y0, y1, x0, x1] : [x0, x1, y0, y1], at = (a, b) => down ? is(b, a) : is(a, b);
  let open = []; for (let b = b0; b <= b1; b += step){ const hit = []; let was = at(a0, b); for (let a = a0 + step; a <= a1; a += step){ const v = at(a, b); if (v !== was){ let lo = a - step, hi = a; for (let k = 0; k < 4; k++){ const m = (lo + hi)/2; if (at(m, b) === was) lo = m; else hi = m; } hit.push((lo + hi)/2); was = v; } }
    const next = []; for (const h of hit){ const p = down ? [b, h] : [h, b], c = open.filter(l => !l.used).sort((p1, q) => Math.abs(p1.h - h) - Math.abs(q.h - h))[0]; if (c && Math.abs(c.h - h) < 34){ c.used = true; c.P.push(p); next.push({h, P: c.P}); } else { const P = [p]; out.push(P); next.push({h, P}); } } open = next; }
  return out.filter(P => P.length > 8); }

export function gateFaults(L, G, open = L.landOpen){ const out = [], bad = t => out.push(F('error', 'data', t, 'src/sim/newlands.js')), ids = Object.keys(L.LANDS), was = ids.map(id => L.LANDS[id].built);
  if (ids.map(id => L.LANDS[id].rank).join() !== RANKS.join()) bad(`The new lands open at ${ids.map(id => L.LANDS[id].rank).join(', ')}: one a rank from E to S is what he chose.`);
  try { for (let k = 0; k < 2; k++){ ids.forEach((id, i) => L.LANDS[id].built = k ? true : false); for (const r of ['F', ...RANKS]){ const g = G.newGuild(3); g.realm.rank = r;
    for (const id of ids){ const want = !!k && RANKS.indexOf(r) >= RANKS.indexOf(L.LANDS[id].rank); if (!!open(g, id) !== want) bad(`${L.LANDS[id].name} is ${want ? 'shut' : 'open'} at rank ${r}${k ? '' : ' though it isn\'t built'}.`); } } } }
  finally { ids.forEach((id, i) => L.LANDS[id].built = was[i]); }
  return out; }
export function clearFaults(L, R, W, nodes = L.LAND_NODES){ const out = [];
  for (const id in nodes){ const [x, y] = nodes[id]; let m = 1e9, who = '';
    for (const w of R.ROADS) for (let i = 0; i + 1 < w.length; i++){ if (L.isNewNode(w[i]) || L.isNewNode(w[i + 1])) continue; const a = R.NODES[w[i]], b = R.NODES[w[i + 1]]; if (!a || !b) continue; const d = seg(x, y, a, b); if (d < m){ m = d; who = `the road ${w[i]} to ${w[i + 1]}`; } }
    for (const s of R.SITES) if (!s.dyn && !s.land){ const d = Math.hypot(s.x - x, s.y - y); if (d < m){ m = d; who = `the dungeon ${s.id}`; } }
    if (m < CLEAR) out.push(F('error', 'data', `The waypoint ${id} lies ${Math.round(m)} px from ${who} (at least ${CLEAR}).`, 'src/sim/newlands.js LAND_NODES')); }
  return out; }

export async function data(){ const L = await imp('src/sim/newlands.js'), G = await imp('src/sim/guild.js'), R = await imp('src/sim/realm.js'), W = await imp('src/sim/world.js'), T = await imp('src/sim/travel.js'), N = await imp('src/sim/newseat.js');
  const out = [...gateFaults(L, G), ...clearFaults(L, R, W)], ids = Object.keys(L.LANDS), was = ids.map(id => L.LANDS[id].built);
  for (const p of W.PLACES){ const q = R.NODES[p.node]; if (q && !p.dyn && !p.land && L.isNewLand(q[0], q[1])) out.push(F('error', 'data', `${p.id} stands on the new land but belongs to none of it.`, 'src/sim/newlands.js isNewLand')); }
  const heart = {downs: 'x_downs', sound: 'x_port', meres: 'x_mere', gorges: 'x_red', isles: 'x_isle', steps: 'x_step'}, old = W.PLACES.filter(p => !p.dyn && !p.land && p.node !== 'town').map(p => p.node), far = [];
  const guild = (rank, moved) => { const g = G.newGuild(4100); g.realm.rank = rank; g.gold = 9000; g.realm.seed = 4100; while (R.weatherAt(g).k !== 'clear') g.clock += 24; if (moved) g.realm.seat = {north: true, site: N.NEW_SEAT, start: 1, cost: 1, paid: 1, work: 99, raised: {}, convoy: null, done: 1, lastPay: 1}; N.applySeat(g); return g; };
  try { for (const moved of [false, true]){ ids.forEach(id => L.LANDS[id].built = false); let g = guild('S', moved); const before = old.map(p => { const q = T.planTrip(g, 'town', p, true, 1); return q && q.hours; });
    ids.forEach(id => L.LANDS[id].built = true); g = guild('S', moved);
    old.forEach((p, i) => { const q = T.planTrip(g, 'town', p, true, 1), h = q && q.hours; if (h !== before[i]) out.push(F('error', 'data', `Greywater to ${p} takes ${h} h with the new lands open, ${before[i]} h before.`, 'src/sim/travel.js plan0')); });
    if (L.landsKey(g).split(',').length !== 6) out.push(F('error', 'data', `With the hall ${moved ? 'moved' : 'at home'} a guild of rank S has only ${L.landsKey(g)} open.`, 'src/sim/newlands.js landOpen'));
    for (const id of ids){ const q = T.planTrip(g, 'hall', heart[id], true, 1); if (!q) out.push(F('error', 'data', `No way to ${L.LANDS[id].name} from ${moved ? 'the new seat' : 'today\'s hall'}.`, 'src/sim/newlands.js LAND_ROADS')); else { far.push(`${id} ${Math.round(q.hours)}`); if (q.hours > LIMIT) out.push(F('error', 'data', `${L.LANDS[id].name} is ${Math.round(q.hours)} hours from ${moved ? 'the new seat' : 'today\'s hall'} (at most ${LIMIT}).`, 'src/sim/newlands.js', 'A coach or a boat of its own.')); } } } }
  finally { ids.forEach((id, i) => L.LANDS[id].built = was[i]); N.applySeat(G.newGuild(4100)); }
  if (!out.length) out.push(F('info', 'data', `The new lands' ways hold from both seats (hours, today's hall then the middle: ${far.join(', ')}).`, 'src/sim/newlands.js'));
  return out; }

export async function ground(rule = null){ const { stubCanvas } = await import('./lush191stub.mjs'), undo = stubCanvas(), out = [], bad = (t, w) => out.push(F('error', 'world', t, w)); let worst = 0;
  try { const M = await imp('src/view/realmmap.js'), L = await imp('src/sim/newlands.js'), W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), B = L.MAP_BOUNDS;
    for (const seed of rule ? [1] : [1, 4100]){ const Wd = new M.World(seed, 5), kind = (x, y) => Wd.kindAt(x, y);
      for (const p of W.PLACES){ const q = R.NODES[p.node]; if (!q || p.dyn || p.land) continue; if (kind(q[0], q[1]) === 'cloud') bad(`${p.id} stands under the cloud (seed ${seed}).`, 'src/view/newland.js cover'); }
      for (const s of R.SITES) if (!s.gone && !s.dyn && !s.land && Wd.NL.cover(s.x, s.y) > .1) bad(`The dungeon ${s.id} stands under the cloud (seed ${seed}).`, 'src/view/newland.js cover');
      const look = [['the cloud\'s rim', (x, y) => kind(x, y) === 'cloud', [-900, 420, 200, 3300], [-200, 3300, 3300, 4100]], ['the new shore', (x, y) => kind(x, y) === 'sea', [B.x0, -1500, 200, 3600], [-1800, 3200, 3500, 4300]]];
      for (const [what, is0, side, foot] of look){ const is = rule || is0; for (const [[x0, x1, y0, y1], down] of [[side, false], [foot, true]]) for (const P of borders(is, x0, x1, y0, y1, down)){ const s = straightest(P); worst = Math.max(worst, s); if (s > RUN.len) bad(`${what[0].toUpperCase() + what.slice(1)} runs straight for ${Math.round(s)} px near ${P[P.length >> 1].map(Math.round)} (seed ${seed}; at most ${RUN.len}).`, 'src/view/newland.js'); } } }
  } finally { undo(); }
  if (!out.length) out.push(F('info', 'world', `No border of the new land runs straight (the straightest stretch ${Math.round(worst)} px).`, 'src/view/newland.js'));
  return out; }

export async function canary(){ const L = await imp('src/sim/newlands.js'), G = await imp('src/sim/guild.js'), R = await imp('src/sim/realm.js'), a = R.NODES[R.ROADS[0][0]], b = R.NODES[R.ROADS[0][1]];
  return gateFaults(L, G, (g, id) => L.LANDS[id].built).length > 0 && clearFaults(L, R, null, {x_on: [(a[0] + b[0])/2, (a[1] + b[1])/2]}).length > 0; }
export const canaryGround = async () => (await ground((x, y) => x < -200 + y*.1 && y < 3500)).some(f => f.sev === 'error' && /straight/.test(f.text));

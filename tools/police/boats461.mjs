// Boats lie and move as boats do (29 Dec, the user: "relook into how vessels behave and its shading fits"; view/fleet.js,
// view/boats.js):
//   live    every place with water: nobody's hull through a jetty, a quay, a bank or another boat, lying or under way; a boat
//           goes the way she points (bow or stern first, hauled in to her berth no faster than a man pulls), somebody is
//           aboard whenever she moves, she is tied or anchored when she does not, and ports, coves and fens have boats
//           at all; the boats of the towns' own days (the regatta, the lifeboat and the rest) held to the same
// Run through tools/police.mjs. Canary: a boat set on a pier, one shoved sideways, one put out with nobody in her.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../src/' + p, import.meta.url)), DAYS = [['town', 'regatta'], ['gullhaven', 'lifeboat'], ['hawsermouth', 'luggerday'], ['hawsermouth', 'pilotwatch'], ['saltmere', 'freetrade'], ['reedmarsh', 'lowwater'], ['alderstand', 'postsound'], ['alderstand', 'postpunt'], ['alderstand', 'longrow']];
const turn = (a, b) => { let d = (b - a) % (2*Math.PI); if (d > Math.PI) d -= 2*Math.PI; if (d < -Math.PI) d += 2*Math.PI; return d; };
/* what is not open water, read from the town itself and not from the fleet's own chart */
const landOf = L => { const {W, H, tiles, bridge} = L.d, M = new Uint8Array(W*H); for (let i = 0; i < W*H; i++) M[i] = tiles[i] === 2 && !(bridge && bridge[i]) ? 0 : 1; return (x, y) => { x = Math.floor(x); y = Math.floor(y); return x >= 0 && y >= 0 && x < W && y < H && !!M[y*W + x]; }; };
/* one look at the boats: what is wrong with them now, `was` where each lay `dt` before (pure: the check and its canary share it) */
export function look(boats, BOATS, beamAt, land, was, dt){ const out = [];
  const rim = q => { const L = BOATS[q.kind].L, c = Math.cos(q.th), s = Math.sin(q.th), P = []; for (let u = -.46; u <= .47; u += .115) for (const v of [-.85, .85]){ const a = u*L, b = v*beamAt(q.kind, a); P.push([q.x + a*c - b*s, q.y + a*s + b*c]); } return P; };
  const inside = (q, x, y) => { const c = Math.cos(q.th), s = Math.sin(q.th), dx = x - q.x, dy = y - q.y, u = dx*c + dy*s; return Math.abs(u) < BOATS[q.kind].L*.47 && Math.abs(dy*c - dx*s) < beamAt(q.kind, u)*.85; };
  for (const q of boats){ const R = rim(q), who = `the ${q.kind} (${q.st}) at ${q.x.toFixed(1)}, ${q.y.toFixed(1)}`; if (R.some(([x, y]) => land(x, y))) out.push(`${who} goes through a jetty or over land`);
    for (const o of boats) if (o !== q && Math.hypot(o.x - q.x, o.y - q.y) < 14 && R.some(([x, y]) => inside(o, x, y))) out.push(`${who} goes through the ${o.kind} (${o.st})`);
    const w = was && was.get(q.id); if (!w) continue; const dx = q.x - w[0], dy = q.y - w[1], v = Math.hypot(dx, dy)/dt; if (v < .06) continue; const off = Math.abs(turn(q.th, Math.atan2(dy, dx))), home = q.b && Math.hypot(q.x - q.b.x, q.y - q.b.y) < BOATS[q.kind].L;
    if (off > .27 && !(Math.PI - off < .27 && v < .45) && !(home && v < .26)) out.push(`${who} slides sideways (${Math.round(off*57)} degrees off her head at ${v.toFixed(2)})`);
    if (!q.men || !q.men.length) out.push(`${who} goes by herself, nobody aboard`); }
  return out; }
async function town(id, g){ const CM = await imp('view/citymap.js'), M = new CM.CityMap(id); M.ready = true; M.cam = [M.L.d.W/2, M.L.d.H/2]; M.zoom = 1; return M; }
async function realm(){ const g = (await imp('sim/guild.js')).newGuild(4100); g.realm.rank = 'A'; (await imp('sim/changes.js')).syncDyn(g); return g; }
export async function boats(){ const { stubCanvas } = await import('./lush191stub.mjs'), undo = stubCanvas(), out = [], notes = [];
  try { const { PLACES } = await imp('sim/world.js'), { Fleet } = await imp('view/fleet.js'), { BOATS, beamAt } = await imp('view/boats.js'), { PIECES } = await imp('sim/happen.js'), { HOUR } = await imp('sim/realm.js'), g = await realm(); let n = 0, went = 0;
      const say = (where, L) => { for (const t of L.slice(0, 3)) out.push(F('error', 'the boats', `${where}: ${t}.`)); };
      for (const P of PLACES){ const M = await town(P.id, g); if (!M.L.d.tiles.includes(2)) continue; const f = new Fleet(M), land = landOf(M.L); g.clock = (48 + 11)*HOUR; const bad = new Set(), kinds = new Set(); let was = null;
        if ((P.kind === 'port' || f.lanes.length || M.L.d.waterside && M.L.d.waterside.stilt) && f.berths.length < 3) out.push(F('error', 'the boats', `${P.id} lives by the water and has room for ${f.berths.length} boats.`));
        for (let i = 0; i < 2400; i++){ f.tick(g, .1, 11); if (i % 5) continue; for (const t of look(f.boats, BOATS, beamAt, land, was, .5)){ const k = t.replace(/ at -?[\d.]+, -?[\d.]+/, '').replace(/\d+ deg.*/, ''); if (!kinds.has(k)){ kinds.add(k); bad.add(t); } } was = new Map(f.boats.map(q => [q.id, [q.x, q.y]])); }
        n += f.berths.length; went += f.n; say(P.id, [...bad]); }
      for (const [id, ev] of DAYS){ const M = await town(id, g), P0 = PIECES['sig:' + ev]; if (!P0){ out.push(F('error', 'the boats', `No such day as ${ev} at ${id}.`)); continue; } g.clock = (48 + 11)*HOUR; M.sync(g, new Set()); for (let i = 0; i < 20; i++) M.tick(g, .1); const land = landOf(M.L), bad = new Set(), kinds = new Set(), svc = (P0.svc || []).find(q => (M.bySvc[q] || []).length) || null; let was = null, own = 0;
        M.stage.tests.push({ev, at: 'sig', place: id, h0: g.clock/HOUR - .02, dur: P0.dur || 2, svc, dk: null, text: '', v: 3, luck: 1, hero: null});
        for (let i = 0; i < 700; i++){ g.clock += .15; if (i % 20 === 0) M.sync(g, new Set()); M.tick(g, .1); if (i % 5 || !M.fleet) continue; own = Math.max(own, M.fleet.boats.filter(q => q.st === 'ev').length); for (const t of look(M.fleet.boats, BOATS, beamAt, land, was, .5)){ const k = t.replace(/ at -?[\d.]+, -?[\d.]+/, '').replace(/\d+ deg.*/, ''); if (!kinds.has(k)){ kinds.add(k); bad.add(t); } } was = new Map(M.fleet.boats.map(q => [q.id, [q.x, q.y]])); }
        if (!own) bad.add('its boats never put out'); say(`${id}, ${ev}`, [...bad]); }
      notes.push(F('info', 'the boats', `${n} berths and moorings, ${went} boats watched.`)); }
  finally { undo(); } return out.concat(notes); }
/* a boat on a pier, one shoved sideways, one with nobody in her: each must be caught, and a sound fleet not */
export async function canary(){ const { stubCanvas } = await import('./lush191stub.mjs'), undo = stubCanvas();
  try { const { Fleet } = await imp('view/fleet.js'), { BOATS, beamAt } = await imp('view/boats.js'), g = await realm(), M = await town('gullhaven', g), f = new Fleet(M), land = landOf(M.L), at = m => new Map(f.boats.map(q => [q.id, [q.x - Math.cos(q.th + m)*.4, q.y - Math.sin(q.th + m)*.4]])), q = f.boats[0]; f.boats.forEach(b => f.crew(b));
    const see = was => look(f.boats, BOATS, beamAt, land, was, .5).join(' '); if (/jetty|the .* goes through/.test(see(null))) return 'a sound fleet was failed'; if (!/slides sideways/.test((q.b = null, see(at(1.5))))) return 'a boat going sideways was not caught'; q.men = null; if (!/nobody aboard/.test(see(at(0)))) return 'an empty boat under way was not caught';
    const [x, y] = [q.x, q.y]; for (let r = 1; r < 40 && !land(q.x, q.y); r++){ q.x = x - r; } if (!/jetty or over land/.test(see(null))) return 'a boat over land was not caught'; q.x = x; q.y = y; f.boats[1].x = x + .3; f.boats[1].y = y; return /goes through the/.test(see(null)) ? null : 'a boat through another was not caught'; }
  finally { undo(); } }

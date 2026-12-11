// Guards never walk through anything (iq-m5-397; the user, 11 Dec: "look through to ensure the guards pathing does not
// clip"), view only (view/hallmap.js): every guard of the Quarter (the patrols, the gate's, the Counting House's, the
// Garrison Ward's, the trophy hall's and the family's own) played a whole day and night at three stages of the seat, each
// step between two frames sampled a quarter cell apart against the ground (sim/path.js passable: open floor, never a wall,
// water or a thing that blocks).
//   clip      a step from open floor into anything that blocks (more than a body's edge past its side)
//   stuck     standing on something that blocks for more than a moment (the loft's ladder, iq-m5-397)
// Allowed: lying in a bed or sitting on a seat (a sleep or sit job at its own spot), and the step up out of one (a short
// grace after such a job ends: iq-m5-395's rise from a solid bed). Shift changes, doors and rounds get no grace.
// canary(): a guard walked through a wall must be caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'guards never walk through anything (iq-m5-397)', AT = 'src/view/hallmap.js';
const REST = /^(sleep|sit|eat|meal|bath|loft|ownroom)$/, GRACE = 3, STUCK = 3;
export const isGuard = w => !!(w.staff && (w.staff.act === 'patrol' || w.staff.act === 'doorguard' || /^s_ward/.test(w.staff.id) || w.staff.fam === 'door' || w.staff.fam === 'ward'));

export async function play(rank, tier, hours, o){ o = o || {};
  const { quarterGuild } = await imp('tools/police/quarter168.mjs'), HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js'), P = await imp('src/sim/path.js');
  const g = await quarterGuild(rank, tier, {heroes: 6}), hm = new HM.HallMap(), perH = H.DAY/24, dt = .1; g.clock = 30*H.DAY + (o.from == null ? 5 : o.from)*perH; hm.sync(g, new Set());
  const T = {guards: new Set(), samples: 0, clips: new Map(), stuck: new Map()}, S = new Map();
  for (let t = 0; t < hours*perH/(dt*1.5); t++){ g.clock += dt*1.5; if (t % 5 === 0) hm.sync(g, new Set()); hm.tick(g, dt);
    const d = hm.L.d, open = (x, y) => P.passable(d, Math.floor(x), Math.floor(y)), E = .15, deep = (x, y) => !open(x, y) && !open(x - E, y) && !open(x + E, y) && !open(x, y - E) && !open(x, y + E);      /* (inside it, not grazing its edge on the way past: a walk's line is a body's middle, iq-m5-397) */
    for (const w of hm.walkers.values()){ if (!isGuard(w) || w.away) continue;
      if (w.upstairs || w.onLoft || w.loftMove){ S.delete(w.id); continue; }      /* (above the floor: the loft's boards and its ladder, iq-m5-336a) */
      if (o.wall && o.wall(w, t, d)) {}      // (the canary's guard, walked into a wall)
      T.guards.add(w.id); const J = w.job || {}, sp = J.spot && J.spot.at;
      const s = S.get(w.id) || {x: w.x, y: w.y, act: J.act, grace: 0, on: 0}; S.set(w.id, s);
      if (s.act !== J.act){ if (REST.test(s.act || '')) s.grace = GRACE; s.act = J.act; }      /* (up out of a bed or off a seat) */
      s.grace = Math.max(0, s.grace - dt*1.5);
      const atRest = REST.test(J.act || '') && sp && Math.abs(Math.floor(sp[0]) - Math.floor(w.x)) <= 1 && Math.abs(Math.floor(sp[1]) - Math.floor(w.y)) <= 1;
      const far = Math.hypot(w.x - s.x, w.y - s.y) > 3;      /* (set down, not walked: a door's far side, a loft's foot) */
      if (!far){ const n = Math.max(1, Math.ceil(Math.hypot(w.x - s.x, w.y - s.y)*4));
        for (let k = 1; k <= n; k++){ const ax = s.x + (w.x - s.x)*(k - 1)/n, ay = s.y + (w.y - s.y)*(k - 1)/n, bx = s.x + (w.x - s.x)*k/n, by = s.y + (w.y - s.y)*k/n; T.samples++;
          if (open(ax, ay) && deep(bx, by) && !atRest && !s.grace){ const key = `${w.name || w.id} at (${Math.floor(bx)}, ${Math.floor(by)})`, c = T.clips.get(key) || {n: 0, doing: hm.doingOf ? hm.doingOf(w) : J.act, hour: hm.hourF}; c.n++; T.clips.set(key, c); } } }
      if (deep(w.x, w.y) && !atRest && !s.grace){ s.on += dt*1.5; if (s.on > STUCK){ const key = `${w.name || w.id} at (${Math.floor(w.x)}, ${Math.floor(w.y)})`, c = T.stuck.get(key) || {secs: 0, doing: hm.doingOf ? hm.doingOf(w) : J.act, hour: hm.hourF}; c.secs = Math.max(c.secs, s.on); T.stuck.set(key, c); } }
      else s.on = 0;
      s.x = w.x; s.y = w.y; } }
  return T; }

const list = (M, f) => [...M].slice(0, 4).map(([k, c]) => `${k} (${f(c)}, ${c.doing}, ${c.hour.toFixed(1)} h)`).join('; ');
export async function check(o){ o = o || {}; const out = [], err = t => out.push(F('error', NAME, t, AT));
  for (const [rank, tier] of o.cases || [['D', 3], ['B', 4], ['S', 5]]){ const T = await play(rank, tier, o.hours || 26);
    if (T.guards.size < 2) err(`At rank ${rank} only ${T.guards.size} guards were seen: nothing to check.`);
    if (T.clips.size) err(`At rank ${rank} a guard walks through something that blocks: ${list(T.clips, c => `${c.n} steps`)}${T.clips.size > 4 ? ` and ${T.clips.size - 4} more` : ''}.`);
    if (T.stuck.size) err(`At rank ${rank} a guard stands on something that blocks: ${list(T.stuck, c => `${Math.round(c.secs)} s`)}${T.stuck.size > 4 ? ` and ${T.stuck.size - 4} more` : ''}.`);
    out.push(F('info', NAME, `Rank ${rank}: ${T.guards.size} guards over a day and night, ${T.samples} steps sampled, ${T.clips.size} clips, ${T.stuck.size} stuck.`, AT)); }
  return out; }

/* a guard walked straight through the nearest wall must be caught */
export async function canary(){ let moved = false;
  const T = await play('B', 4, 2, {from: 10, wall: (w, t, d) => { if (moved || t < 30 || !(w.staff.act === 'patrol')) return false;
    for (let r = 1; r < 6 && !moved; r++) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]){ const x = Math.floor(w.x) + dx, y = Math.floor(w.y) + dy, i = y*d.W + x;
      if (d.block[i] || d.tiles[i] !== 1){ w.x = x + .5; w.y = y + .5; w.path = null; w.job = {act: 'stand', dur: 60}; w.t = 0; moved = true; break; } }
    return moved; }});
  return moved && (T.clips.size > 0 || T.stuck.size > 0); }

if (import.meta.url === `file://${process.argv[1]}`){ const a = process.argv[2];
  if (a === 'canary') canary().then(ok => console.log(ok ? 'the canary was caught' : 'FAIL: the canary went uncaught'));
  else check().then(r => { for (const f of r) console.log(f.sev, f.text); console.log(r.some(f => f.sev === 'error') ? 'FAIL' : 'guards never walk through anything'); }); }

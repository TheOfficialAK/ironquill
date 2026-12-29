// Fire in a room (the user, 29 Dec, "Yes, build it"): a flame that lands by old webs, straw, torn hangings or fallen
// timber sets them alight, and the fire goes from one to the next; whoever stands in it burns, friend and foe, till it
// has eaten what fed it. A web holding a friend burns off them. On water or ice a great flame makes steam instead: for a
// few seconds nobody sees through it but at arm's length, neither side's bows nor staves. Nothing burns in the wet, and
// wading puts out whoever is alight. Barrels of lamp oil split in a great
// flame and it runs out over the floor, burning. No dice. sim/elements.js calls it; sim/path.js los reads d.steam.
import { passable } from './path.js';
export const FIRE = {
  secs: {f_web: 2.2, d_straw: 5, d_papers: 3, f_hay: 8, f_beam: 9, f_banner_torn: 4, f_bedroll: 6, f_brokentable: 8, f_woodpile: 9, f_deadbush: 5, f_tallgrass: 4, d_leaves: 4, f_barrels: 9, f_kegs: 9, oil: 6},      // what burns, and for how long
  catch: 1.3, great: 1.9, near: 1.6, after: .7,      // how close a flame must land, a great one's reach; how far fire jumps, and how soon
  r: .85, pct: .03, most: 9,      // where it burns, what a second in it costs (of a hero's health), and how many at once
  steam: 4.5, steamR: 1.6, rest: 12, blind: 2.6};      // the cloud's seconds and size, how long till another, and how near one still sees in it

const OIL = {f_barrels: 1, f_kegs: 1};      // stores with lamp oil in them: only a great flame gets through the staves, and the oil runs out burning
const BURN = new WeakMap();      // each floor's: cell -> {type, p}
function burnables(run){ const d = run.d; let M = BURN.get(d); if (M) return M; M = new Map(); BURN.set(d, M);
  for (const q of d.decals || []) if (FIRE.secs[q.type]) M.set(q.r*d.W + q.c, {type: q.type, x: q.c + .5, y: q.r + .5});
  for (const p of d.props || []) if (FIRE.secs[p.type] && (!p.solid || OIL[p.type]) && !p.search && !p.key && p.pzKey == null) M.set(Math.floor(p.y)*d.W + Math.floor(p.x), {type: p.type, x: p.x, y: p.y, p});
  return M; }

function light(run, i, q, by, oil){ const E = run.elm, secs = FIRE.secs[q.type]; burnables(run).delete(i);
  const f = {i, x: q.x, y: q.y, type: q.type, p: q.p || null, by, t0: run.t, until: run.t + secs, spread: run.t + FIRE.after}; (E.fires = E.fires || []).push(f);
  run.zones.push({id: run.nextZone++, shape: 'circle', x: q.x, y: q.y, r: FIRE.r, t: 0, dur: 1, pct: 0, ash: true, ashT: secs, ashPct: FIRE.pct, blaze: true, kind: 'blaze'});
  run.events.push({type: 'burn', x: q.x, y: q.y, what: q.type});
  if (OIL[q.type]){ const d = run.d, d8 = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]], k = i % 8; let n = 0; for (let j = 0; j < 8 && n < 3; j++){ const [a, b] = d8[(j + k) % 8], x = q.x + a, y = q.y + b; if (passable(d, Math.floor(x), Math.floor(y)) && !(oil && oil(x, y))) (f.runs = f.runs || []).push({x, y, at: run.t + .35*++n}); } } }
/* everything that burns within r of a spot catches; true if something did */
function catchNear(run, x, y, r, by, dry, all){ const E = run.elm, M = burnables(run); if (!M.size || E.rain || (E.fires || []).length >= FIRE.most) return false;
  const L = []; for (const [i, q] of M){ if (OIL[q.type] && !all) continue; const D = Math.hypot(q.x - x, q.y - y); if (D <= r && dry(q.x, q.y)) L.push([D, i, q]); }
  L.sort((a, b) => a[0] - b[0] || a[1] - b[1]); for (const [, i, q] of all ? L : L.slice(0, 1)) light(run, i, q, by, (a, b) => !dry(a, b)); return !!L.length; }

/* what a flame landing at (x, y) would set alight */
export function tinder(run, x, y, wet){ const L = []; if (!run.elm.rain) for (const q of burnables(run).values()) if (Math.hypot(q.x - x, q.y - y) <= FIRE.great && !wet(q.x, q.y)) L.push(q); return L; }

/* a flame has landed at (x, y): great for a skill or a marked blast. wet(x, y): water or ice there */
export function fireAt(run, by, x, y, great, wet){ const E = run.elm, d = run.d;
  if (wet(x, y)){ if (!great) return null;
    for (const s of E.sheets || []) if (Math.hypot(s.x - x, s.y - y) < s.r + 1) s.until = Math.min(s.until, run.t + 1);      // (and the ice there goes)
    if (run.t - (E.steamT ?? -99) < FIRE.rest) return null; E.steamT = run.t; (d.steam = d.steam || []).push({x, y, r: FIRE.steamR, t0: run.t, until: run.t + FIRE.steam, seed: run.tick});
    run.events.push({type: 'steam', x, y}); return 'steam'; }
  return catchNear(run, x, y, great ? FIRE.great : FIRE.catch, by, (a, b) => !wet(a, b), great) ? 'fire' : null; }

/* the fires, every tick: who stands in them, what they jump to, and burning out */
export function fireTick(run, bodies, wet, hurt){ const E = run.elm, d = run.d;
  if (d.steam && d.steam.length && d.steam.some(s => run.t >= s.until)) d.steam = d.steam.filter(s => run.t < s.until);
  if (!E.fires || !E.fires.length) return; if (E.fireD !== d){ if (E.fireD) E.fires = []; E.fireD = d; if (!E.fires.length) return; }
  for (const f of [...E.fires]) if (run.t >= f.spread && f.spread){ f.spread = 0; catchNear(run, f.x, f.y, FIRE.near, f.by, (a, b) => !wet(a, b), true); }
  for (const f of [...E.fires]) if (f.runs) while (f.runs.length && run.t >= f.runs[0].at){ const o = f.runs.shift(); if (E.fires.length < FIRE.most) light(run, Math.floor(o.y)*d.W + Math.floor(o.x), {x: o.x, y: o.y, type: 'oil'}, f.by); }
  if (run.tick % 10 === 0){ const mean = run.heroes.reduce((a, h) => a + h.maxHp, 0)/Math.max(1, run.heroes.length);
    for (const e of bodies) if (e.team !== 0 && !(e.k && e.k.el === 'fire') && E.fires.some(f => Math.hypot(e.x - f.x, e.y - f.y) < FIRE.r)) hurt(run, null, e, mean*FIRE.pct*.5, 'mech'); }      // (heroes by the burning ground's own rule, sim/run.js zones)
  const out = E.fires.filter(f => run.t >= f.until); if (out.length){ E.fires = E.fires.filter(f => run.t < f.until); for (const f of out) if (f.p) f.p.type = OIL[f.type] ? 'f_crate_broken' : 'gone'; } }

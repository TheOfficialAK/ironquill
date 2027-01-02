/* The river in flood (the user's pick 22, 28 Dec: disasters, with people helping each other). A flood is made by the
   weather the realm has truly had: five days of rain and storms on top of the season's own water (the thaw brings most,
   the frost locks it up). When the Grey or the Sallow is full enough it leaves its banks at its head, and the crest goes
   down the river place by place, with a rider ahead of it, so the lower towns have a day or two to get ready.
   At each place on its banks: the water rises over most of a day, stands about a day, drains away in a day and a half,
   and leaves mud that takes the best part of a week to clear.

   What it can do: put the low streets under water; slow the roads that cross that stretch of river while it is up, so
   every journey planned then goes round when round is quicker; and give heroes staying there something worth doing (the
   bailing of sim/attend.js, a town's regard and nothing else).
   What it never does: kill or cripple anyone, touch the guild's hall, take gold, gear or stores, hold the Company
   anywhere, change a price, or give renown, experience or coin.

   Pure readings of the seed, the weather and the clock: nothing in the save, no stream, no dice. From rank E, as the
   turning year's other weather (sim/year.js). Drawn by view/floodtown.js and view/realmmap.js. */
import { weatherAt, NODES } from './realm.js';
import { RIVERS, PLACES } from './world.js';
import { dateOf } from './calendar.js';
import { yearOn } from './year.js';
import { stretches } from './roads.js';

const DAY = 1800, HOUR = 75;
export const FLOOD = {full: 8, rest: 30, pace: 700, rise: .8, stand: .9, fall: 1.5, mud: 6.5, road: 1.6, over: .35,
  melt: [3, 2.2, 1, 0, 0, 0, 1, 1, 1, -3, -3, -3],      /* the season's own water, Thawmoot first */
  fade: [1, 1, .8, .6, .4],      /* what rain of today, yesterday and before still counts for */
  stilts: .55};      /* a town on stilts was built for it */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (a, b, c) => { let h = (a*374761393 + b*668265263 + c*2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };

/* ---------------------------------------------------------------- how full the rivers are */
let WET = null;
/* the water in the rivers on a day, from the weather alone (kept a day at a time; the realm's seed changes: begun again) */
function water(g, day){ const seed = g.realm.seed || 0; if (!WET || WET.seed !== seed || WET.m.size > 4000) WET = {seed, m: new Map()}; const K = WET.m.get(day); if (K != null) return K;
  let s = FLOOD.melt[dateOf(Math.max(1, day)).month]; for (let i = 0; i < 5; i++) if (day - i > 0){ const w = weatherAt(g, day - i); s += (w.k === 'rain' ? w.sev : w.k === 'storm' ? 4 : 0)*FLOOD.fade[i]; }
  WET.m.set(day, s); return s; }
/* does a river leave its banks on this day: full, and not full in the month before (one wet spell is one flood) */
function breaks(g, day){ if (day < 6 || water(g, day) < FLOOD.full) return false; for (let i = 1; i <= FLOOD.rest; i++) if (day - i > 0 && water(g, day - i) >= FLOOD.full) return false; return true; }

/* ---------------------------------------------------------------- the two rivers and who lives on them */
const NAMES = ['the Grey', 'the Sallow']; let REACH = null;
/* how far down a river a map point lies: {s, d} (px from its head, px from its course) */
export function along(V, x, y){ let c = 0, best = {s: 0, d: 1e9}; const P = V.pts;
  for (let i = 1; i < P.length; i++){ const a = P[i - 1], ux = P[i][0] - a[0], uy = P[i][1] - a[1], L = Math.hypot(ux, uy) || 1, t = clamp(((x - a[0])*ux + (y - a[1])*uy)/(L*L), 0, 1), d = Math.hypot(x - a[0] - t*ux, y - a[1] - t*uy);
    if (d < best.d) best = {s: c + t*L, d}; c += L; }
  return best; }
/* each river: its lasting places from its head down, and the roads that cross it */
function reaches(){ if (REACH) return REACH; const out = [];
  for (const n of NAMES){ const V = RIVERS.find(r => r.name === n), places = [], roads = [];
    for (const p of PLACES){ const q = !p.dyn && NODES[p.node]; if (!q) continue; const A = along(V, q[0], q[1]); if (A.d < 80) places.push({id: p.id, name: p.name, s: A.s, stilts: p.kind === 'stilt'}); }
    for (const S of stretches().values()) if (S.river && S.river.name === n) roads.push({id: S.id, s: along(V, S.river.x, S.river.y).s});
    places.sort((a, b) => a.s - b.s); out.push({name: n, V, places, roads}); }
  return REACH = out; }

/* ---------------------------------------------------------------- the flood now */
const LAST = Math.ceil(4400/FLOOD.pace + FLOOD.rise + FLOOD.stand + FLOOD.fall + FLOOD.mud) + 1;
let NOW = null;
/* the flood on the rivers on a day, or null: {river, day, big (0 to 1)} (the last one that still shows anywhere) */
export function floodOn(g, day){ if (!yearOn(g)) return null; const key = `${g.realm.seed}:${day}`; if (NOW && NOW.key === key) return NOW.f; let f = null;
  for (let d = day; d > day - LAST && d > 5 && !f; d--) if (breaks(g, d)){ let top = 0; for (let i = 0; i < 3; i++) top = Math.max(top, water(g, d + i)); f = {day: d, big: clamp((top - FLOOD.full)/4, 0, 1), river: hsh(g.realm.seed | 0, d, 7) < .5 ? 0 : 1}; }
  NOW = {key, f}; return f; }
const dayOf = clock => Math.floor((clock || 0)/DAY) + 1;
const ease = t => t*t*(3 - 2*t);
/* the height of the water s px down the river at a moment: {lvl 0 to 1, stage, mud 0 to 1, t days since it came} */
function crest(f, s, clock){ const t = (clock || 0)/DAY - (f.day - 1) - .25 - s/FLOOD.pace, top = .62 + .38*f.big, F = FLOOD; if (t < 0) return null;
  const a = F.rise, b = a + F.stand, c = b + F.fall, d = c + F.mud; if (t >= d) return null;
  if (t < a) return {lvl: top*ease(t/a), stage: 'rising', mud: 0, top, t}; if (t < b) return {lvl: top*(1 - .06*Math.sin((t - a)/F.stand*Math.PI)), stage: 'high', mud: 0, top, t};
  if (t < c){ const k = ease((t - b)/F.fall); return {lvl: top*(1 - k), stage: 'falling', mud: k, top, t}; } return {lvl: 0, stage: 'mud', mud: 1 - ease((t - c)/F.mud)*.999, top, t}; }
/* the flood at a place now, or null: crest() with its river and the day the flood began; `coming` the hours till it is there */
export function floodAt(g, place, clock){ const f = floodOn(g, dayOf(clock)); if (!f) return null; const R = reaches()[f.river], P = R.places.find(p => p.id === place); if (!P) return null;
  const C = crest(f, P.s, clock); if (!C){ const h = ((f.day - 1) + .25 + P.s/FLOOD.pace)*DAY - clock; return h > 0 ? {lvl: 0, mud: 0, stage: 'coming', coming: h/HOUR, river: R.name, day: f.day, top: 0, t: 0} : null; }
  const k = P.stilts ? FLOOD.stilts : 1; C.lvl *= k; C.top *= k; C.river = R.name; C.day = f.day; return C; }
/* the flood along its river now, for the realm map: {V, name, lvl(s), mud(s), key} or null */
export function floodRiver(g, clock){ const f = floodOn(g, dayOf(clock)); if (!f) return null; const R = reaches()[f.river], at = s => crest(f, s, clock);
  return {V: R.V, name: R.name, day: f.day, places: R.places, lvl: s => { const c = at(s); return c ? c.lvl : 0; }, mud: s => { const c = at(s); return c ? c.mud : 0; }}; }

/* ---------------------------------------------------------------- what the roads do (sim/roads.js roadK, roadsKey) */
let UNDER = null;
/* the stretches of road under water this hour */
function under(g){ const h = Math.floor((g.clock || 0)/HOUR), key = `${g.realm.seed}:${h}:${g.realm.rank}`; if (UNDER && UNDER.key === key) return UNDER; const ids = [], f = floodOn(g, dayOf(g.clock));
  if (f) for (const r of reaches()[f.river].roads){ const c = crest(f, r.s, h*HOUR); if (c && c.lvl > FLOOD.over) ids.push(r.id); }
  return UNDER = {key, ids: new Set(ids), k: ids.length ? ':f' + ids.join(',') : ''}; }
export const floodKey = g => g && g.realm && yearOn(g) ? under(g).k : '';
export function floodRoadK(g, a, b, mode){ if ((mode !== 'foot' && mode !== 'coach') || !g || !g.realm || !yearOn(g)) return 1; const U = under(g); return U.ids.size && (U.ids.has(a + '|' + b) || U.ids.has(b + '|' + a)) ? FLOOD.road : 1; }

/* ---------------------------------------------------------------- told once a day (sim/changes.js worldDay) */
const list = a => a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
/* what today's flood brings that yesterday's did not: the lines for the feed, in plain words */
export function floodNews(g, day){ const f = floodOn(g, day); if (!f) return []; const R = reaches()[f.river], out = [], was = (day - 1)*DAY - 1, now = day*DAY - 1, up = R.name[0].toUpperCase() + R.name.slice(1);
  R.places.forEach((p, i) => { const a = crest(f, p.s, was), b = crest(f, p.s, now), next = R.places.slice(i + 1).map(q => q.name);
    if (!a && b && b.stage !== 'mud') out.push(i ? `${up} will be over its banks at ${p.name} today. They had warning, and the low streets are being cleared.` : `After days of rain ${R.name} will be over its banks at ${p.name} today. Riders are taking the warning down the river${next.length ? ` to ${list(next)}` : ''}.`);
    else if (a && b && a.stage !== 'mud' && b.stage === 'mud') out.push(`The water will be gone from ${p.name} by tonight. Nobody was lost, and the whole town is turning out with shovels.`); });
  if (day === f.day + 1 && R.roads.length) out.push(`Osric has marked the crossings of ${R.name} that are under water, and sends nobody that way while another road is quicker.`);
  return out; }
export function floodDay(g, day){ const R = g.realm; for (const text of floodNews(g, day)) R.feed.push({day, text}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }

export const FLOOD_TIPS = {
  flood: {title: 'The river in flood', what: 'After days of rain the Grey or the Sallow can leave its banks. The water goes down the river town by town, stands about a day in each, and leaves mud that takes a week to clear.', forWhat: 'While it is up, roads that cross that part of the river are slower. Nobody is lost, and your hall, gold and gear are never touched.', how: 'Watch it on the map or in a town on the river. Heroes staying there go and help, which the town remembers. Osric plans journeys round the flooded crossings when that is quicker.'}};

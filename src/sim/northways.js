/* The north's ways and its moving towns (M6.7, iq-m5-352; the design docs/designs/north-design.html, N3 A and N5 A).
   - northOpen: the north opens at rank C. Before it its places are not listed (sim/changes.js syncDyn) and its new ways
     are never walked (sim/travel.js), so the first 500 days are exactly as they were;
   - the high passes (the Kingsneck on the North Road, the Whitecrown Saddle) shut from Frostmoot to Candlemark; a week
     before, the feed says so and names the ways round (the ship from Ambermouth or Whalesend, the Glass Road down to
     Starfall and the Cinder Notch, the Underway once walked, or wintering where they are); nobody is ever stranded:
     every northern place keeps a way south by an open road, the Glass Road, or the sea (passWays, held by the north's
     police check);
   - sleds: on the sled trails (the Rimefields and the Hoarfast, all year) and on every northern road and trail over snow
     in winter, the going about twice walking pace (SLED.k);
   - the ice road over the frozen sound to Skerryholm, in Deepwinter only (sooner once the guild has helped mark it,
     g.realm.north.iceMarked: that year from Frostmoot);
   - the Slowwater frozen from Frostmoot to Candlemark: no riverboats, Driftholm broken up;
   - the moving towns: Hearthwain on its round of four grounds across the plateau (a quarter of the year at each), Driftholm
     down the Slowwater's moorings from Thawmoot to Leaffall, then broken up and sold at Ambermouth until the next thaw.
     A town moves only when none of the guild's people are in it or on their way to it (it waits for them), so nobody is
     moved without travelling.
   Pure readings of the day and the save; no stream. State: g.realm.north {at: {id: node}, told: key, iceMarked: year}. */
import { northRivals } from './northrivals.js';      // the north's own guilds, founded the day it opens (R8 N-RIV)
import { dateOf, MONTHS } from './calendar.js';
import { rankIndex } from './ranks.js';
import { NORTH7_ROADS, NORTH7_TRAILS, ICE_ROADS, NORTH_PLACES, NORTH7_NODES, larkspireReached } from './world.js';

export const NORTH = {rank: 'C', passMonths: [9, 10, 11], iceMonth: 10, frozenMonths: [9, 10, 11], warn: 7};
export const SLED = {k: .52, team: .85};
const day = g => Math.floor(((g && g.clock) || 0)/1800) + 1;
export const northOpen = g => !!(g && g.realm && rankIndex(g.realm.rank || 'F') >= rankIndex(NORTH.rank));
export const fixNorth = g => { const R = g.realm; return R.north || (R.north = {at: {}, told: null, iceMarked: -1}); };
const monthOf = g => dateOf(day(g)).month;
/* every edge (a pair of nodes, either way) of the north's new ways, with what it is */
const EDGE = new Map();
const key = (a, b) => a < b ? a + '|' + b : b + '|' + a;
for (const R of NORTH7_ROADS){ for (let i = 0; i + 1 < R.ways.length; i++){ const a = R.ways[i], b = R.ways[i + 1]; EDGE.set(key(a, b), {road: R.id, name: R.name, pass: !!(R.pass && R.pass.includes(a) && R.pass.includes(b))}); } }
for (const T of NORTH7_TRAILS){ for (let i = 0; i + 1 < T.ways.length; i++){ const a = T.ways[i], b = T.ways[i + 1]; EDGE.set(key(a, b), {trail: T.id, name: T.name, sled: !!T.sled, moving: T.moving || null}); } }
for (const I of ICE_ROADS){ for (let i = 0; i + 1 < I.ways.length; i++) EDGE.set(key(I.ways[i], I.ways[i + 1]), {ice: I.id, name: I.name}); }
export const northEdge = (a, b) => a == null || b == null ? null : EDGE.get(key(a, b)) || null;
export const isNorthEdge = (a, b) => !!northEdge(a, b);
/* a node of the north's new country (its places, grounds and the bends of its new ways) */
export const isNorthNode = n => !!n && Object.prototype.hasOwnProperty.call(NORTH7_NODES, n);
/* a sight by one of the north's roads (sim/sights.js): on the map and asked of only once the north is open, and out of reach while its road is shut */
export const sightOpen = (g, S) => !S.road.some(isNorthNode) || northOpen(g);
export const sightShut = (g, S) => !northWalk(g, S.road[0], S.road[1]);
export const passShut = g => NORTH.passMonths.includes(monthOf(g));
export const riverFrozen = g => NORTH.frozenMonths.includes(monthOf(g));
export const iceOpen = g => { const m = monthOf(g), N = (g && g.realm && g.realm.north) || {}; return m === NORTH.iceMonth || (N.iceMarked === dateOf(day(g)).year && NORTH.passMonths.includes(m)); };
/* whether the edge a to b may be walked today (a north edge: open, not a shut pass, the ice road only when frozen) */
export function northWalk(g, a, b){ const E = northEdge(a, b); if (!E) return true; if (!northOpen(g)) return false;
  if (E.pass && passShut(g)) return false; if (E.ice) return iceOpen(g); if (key(a, b) === GORGE && gorgeDown(g)) return false; return true; }
/* Slatebridge's rope bridges (sim/northplaces.js): down from the winter's end into the thaw, up ten days into Thawmoot, or
   at once once the Company has helped string them that year (N.bridges) */
const GORGE = key('v_slatebridge', 'r_hoar1');
export const gorgeDown = g => { const D = dateOf(day(g)), N = (g.realm && g.realm.north) || {}; return D.month === 0 && D.day <= 10 && N.bridges !== D.year; };
/* the going's factor on a north edge today: sleds on the sled trails all year, on every other north way in winter */
export function northK(g, a, b, mode){ if (mode !== 'foot') return 1; const E = northEdge(a, b); if (!E) return 1;
  const N = (g.realm && g.realm.north) || {}, d = day(g), sled = E.ice || E.sled || passShut(g);
  let k = E.ice || E.sled ? SLED.k : passShut(g) ? SLED.k*1.35 : 1;
  if (sled && N.team > d) k *= SLED.team;      // a Houndsgarth dog team hired (sim/northplaces.js)
  if (passShut(g) && !(N.furs > d)) k *= COLD.noFurs;      // the cold without furs from Wolfskin Post or a trailhead
  if ((N.horns || 0) >= 3 && (a === 'v_hornhaugh' || b === 'v_hornhaugh')) k *= .9;      // Hornhaugh's horn calls learned
  if (E.road === 'wealdroad' && N.wealdClear > d) k *= .9;      // the Weald Road cleared after a storm
  return k; }
export const COLD = {noFurs: 1.08};
/* whether a leg's edge goes by sled today (the map and the card's words) */
export const bySled = (g, a, b) => { const E = northEdge(a, b); return !!E && (E.sled || E.ice || (passShut(g) && !E.pass && (E.road || E.trail))); };
/* the north's journeys' cache key part (sim/travel.js planTrip) */
export const northKey = g => { if (!northOpen(g)) return 'n0'; const N = (g.realm && g.realm.north) || {}, d = day(g);
  return `n1${passShut(g) ? 'w' : ''}${iceOpen(g) ? 'i' : ''}${gorgeDown(g) ? 'g' : ''}${N.team > d ? 't' : ''}${N.furs > d ? 'f' : ''}${(N.horns || 0) >= 3 ? 'h' : ''}${N.wealdClear > d ? 'c' : ''}`; };

/* ------------------------------------------------------------------ the moving towns */
export const HEARTH_ROUND = ['g_hw0', 'g_hw0', 'g_hw0', 'g_hw1', 'g_hw1', 'g_hw1', 'g_hw2', 'g_hw2', 'g_hw2', 'g_hw3', 'g_hw3', 'g_hw3'];
export const DRIFT_ROUND = ['g_dh0', 'g_dh0', 'g_dh1', 'g_dh1', 'g_dh2', 'g_dh2', 'g_dh3', null, null, null, null, null];
export const ROUND_WORDS = {hearthwain: ['the spring grounds by the mere', 'the summer grounds on the high snow', 'the autumn grounds under the Lights', 'the winter grounds in the lee of the Fells'],
  driftholm: ['moored at the head of the river', 'moored at the honey woods\' bend', 'moored below Leafhame', 'moored above Ambermouth, being broken up for sale']};
const ROUND = {hearthwain: HEARTH_ROUND, driftholm: DRIFT_ROUND};
export const wantGround = (g, id) => ROUND[id] ? ROUND[id][monthOf(g)] : null;
/* where the guild's own people are bound or staying (a moving town waits for them) */
function busyAt(g, id){ const T = (g.realm && g.realm.trip) || {}; if (T.place === id || T.dest === id || T.to === id || (T.next && T.next.place === id) || ((g.realm.next || {}).place === id)) return true;
  for (const q of ((g.squads || {}).list) || []){ const t = q.trip || {}; if (t.place === id || t.dest === id) return true; } return false; }
/* the moving towns' grounds for today, kept in the save; a town waits while the guild is in it or on its way */
export function moveTowns(g){ if (!g || !g.realm) return; const N = fixNorth(g);
  for (const P of NORTH_PLACES){ if (!P.moving) continue; const want = wantGround(g, P.id), at = N.at[P.id] === undefined ? want : N.at[P.id];
    if (want !== at && !busyAt(g, P.id)) N.at[P.id] = want; else if (N.at[P.id] === undefined) N.at[P.id] = at; } }
/* a moving town's ground now (null: not standing, Driftholm in the ice months) */
export const groundOf = (g, id) => { const N = (g && g.realm && g.realm.north) || {}; const at = (N.at || {})[id]; return at === undefined ? wantGround(g, id) : at; };
/* the north's places listed for this guild today (sim/changes.js syncDyn): from rank C, Leafhame after Larkspire,
   a moving town only while it stands, at its ground (its node set to it) */
export function northListed(g){ if (!northOpen(g)) return []; moveTowns(g); const out = [];
  for (const P of NORTH_PLACES){ if (P.after === 'larkspire' && !larkspireReached(g)) continue;
    if (P.moving){ const at = groundOf(g, P.id); if (!at) continue; P.node = at; }
    out.push(P); }
  return out; }
/* a week before the passes shut, and as they open again: the feed's word and the ways round */
export const PASS_WORDS = {
  warn: 'Word from the Kingsneck Refuge: the high passes shut at the start of Frostmoot, the Kingsneck on the North Road and the Whitecrown Saddle onto the Rimefields, and stay shut till Candlemark ends. The ways round: the Glass Road down to Starfall and the Cinder Notch, a ship from Ambermouth or Whalesend, the Underway once walked, or wintering in the north.',
  shut: 'The Kingsneck and the Whitecrown Saddle are shut for the winter. In the north the sleds are out, and the Slowwater is frozen.',
  open: 'Thawmoot: the Kingsneck and the Whitecrown Saddle are open again, the Slowwater runs, and Driftholm is being built at the river\'s head.',
  ice: 'The sound has frozen hard: the ice road to Skerryholm is open.'};
export function northDay(g){ if (!northOpen(g)) return; northRivals(g); const R = g.realm, N = fixNorth(g), D = dateOf(day(g)), m = D.month, k = `${D.year}:${m}`;
  const say = (text, id) => { if (N.told === id) return; N.told = id; (R.feed || (R.feed = [])).push({day: day(g), text}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
  if (m === 8 && D.day >= 28 - NORTH.warn) say(PASS_WORDS.warn, `${D.year}:warn`);
  else if (m === 9 && D.day === 1) say(PASS_WORDS.shut, `${D.year}:shut`);
  else if (m === NORTH.iceMonth && D.day === 1) say(PASS_WORDS.ice, `${D.year}:ice`);
  else if (m === 0 && D.day === 1) say(PASS_WORDS.open, `${D.year}:open`);
  void k; }
/* how a place's day goes by its latitude (the look and the towns' hours only; N5 A): hours of light added to a summer
   day and taken from a winter one, by how far north the place stands (0 at the band's edge, to about 2.5 at the ice) */
export const LIGHT = {perPx: 2.5/1750, max: 2.5};
export const latShift = y => y >= 0 ? 0 : Math.min(LIGHT.max, -y*LIGHT.perPx);
/* daylight's change in hours at a point this month: + in summer, - in winter, 0 at the equinoxes */
export function dayLonger(y, month){ const s = latShift(y); if (!s) return 0; const t = Math.cos(((month - 4)/12)*Math.PI*2); return s*t; }
/* the Long Night: Deepwinter in the Hoarfast, the sun hardly up */
export const longNight = (y, month) => month === 10 && y < -1250;
export const NORTH_MONTHS = MONTHS;

/* the hour as the light has it at a place (the look and the towns' lamps only; the sim keeps the realm's hours): the
   day stretched or shrunk about noon by its latitude and month (dayLonger), so a far-northern summer's dusk comes late and
   a winter's early; in the Long Night (Deepwinter in the Hoarfast) the sun hardly clears the ice, a dim twilight at noon */
export function lightHour(h, y, month){ if (!(y < 0)) return h; const hh = ((h % 24) + 24) % 24;
  if (longNight(y, month)) return hh >= 11 && hh < 13 ? 19 : 22;
  const L = dayLonger(y, month); if (!L) return hh;
  if (hh < 12) return Math.max(0, 12 - (12 - hh)*(5.5/(5.5 + L/2))); return Math.min(23.99, 12 + (hh - 12)*(6/(6 + L/2))); }

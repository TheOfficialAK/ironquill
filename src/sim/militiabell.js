/* The bell when raiders pass (iq-m5-216, the history audit's "built but partial", signed off 11 Nov "all as per your
   recommendations"; iq-m5-189 had left it unbuilt: "the militia's bell when raiders pass towards the hall is not built").
   A raid on the hall rides a real road from the raiding guild's home (sim/vault.js raidRoad, raidersAt, iq-m5-197). When
   the raiders pass a town or a village on that road, or close beside it, its watch rings the bell (Greywater's militia
   from its drill hall, a village from its church): a line in the feed, the town's news for a few days, a set piece in the
   town (sim/happen.js 'sig:militiabell', staged by view/townstage3.js: the watch at the bell, folk at their doors looking
   up the road), and the word sent on to the hall: where they were seen and when they should be at the gate.
   What it does NOT do, on purpose: the raid's fight and its hour stay exactly as the scouting planned them (the raid's
   pass bands are tuned, tools/raidtest.mjs, and the Steward's call already reads the defence from the scouting,
   sim/raidcall.js). The guild already knows a raid is coming from the scouts (sim/vault.js scout, and the Beggar King's
   children, sim/puhooks.js beggarWarn): the bell is a second source of a different kind, a sighting on the road, so it never
   adds to the warning or counts as a second scouting. It confirms the raid is real and says where the raiders are.
   A steady Greywater militia (sim/puhooks.js militiaLv) turns out at the bridge as they pass and sends a rider, so its
   word is fuller (their numbers); that is words only too.
   Deterministic: no dice. Which places ring and when come from the raid's own road and the clock; called from
   sim/vault.js raidHour every in-game hour, so time away rings the same bells as watched play.
   State: plan.bells [{place, at}] (one ring a place a raid) and g.realm.bells [{place, at, day, by, name, col}] (the last
   few, for the towns' news, the keepers and the talk). */
import { route, NODES, DAY, HOUR, dayNo } from './realm.js';
import { PLACES, placeById } from './world.js';
import { noteHappen } from './happen.js';
import { militiaLv, PU_TUNE } from './puhooks.js';

/* near: how far (map pixels) beside the road a place still hears the riders pass; lately: how long (hours) the bell is
   talked of in that place; keep: how many rings the realm remembers; kinds: what rings (a fair or a camp has no bell) */
export const BELL = {near: 26, lately: 48, keep: 6, news: 3, kinds: new Set(['capital', 'port', 'mining', 'hold', 'stilt', 'town', 'village'])};

const plen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
/* the places along a raid's road, with the share of the road covered when the raiders pass each ([{place, f}], by f) */
export function bellPlaces(from){
  const pts = route(from || 'town', 'hall'); if (pts.length < 2) return [];
  const L = plen(pts) || 1, out = [];
  for (const P of PLACES){ if (!BELL.kinds.has(P.kind) || P.gone) continue; const at = NODES[P.node]; if (!at) continue;
    let best = null, acc = 0;
    for (let i = 1; i < pts.length; i++){ const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], s = Math.hypot(dx, dy) || 1;
      const k = Math.max(0, Math.min(1, ((at[0] - a[0])*dx + (at[1] - a[1])*dy)/(s*s))), d = Math.hypot(a[0] + dx*k - at[0], a[1] + dy*k - at[1]);
      if (d <= BELL.near && (!best || d < best.d)) best = {d, f: (acc + s*k)/L}; acc += s; }
    if (best) out.push({place: P.id, f: Math.min(.999, best.f), on: best.d < 2}); }
  return out.sort((a, b) => a.f - b.f || (a.place < b.place ? -1 : 1));
}
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const hoursWord = h => h < 1 ? 'within the hour' : `in about ${Math.round(h)} hour${Math.round(h) === 1 ? '' : 's'}`;
/* each in-game hour (sim/vault.js raidHour, before the raid begins): any place the raiders have passed since rings its
   bell once. at: raidersAt(g) (sim/vault.js), q: the raiding guild */
export function bellHour(g, P, at, q){
  if (!P || !P.road || P.cult || !at || at.phase === 'home') return null;
  const t = g.clock || 0;      // (the hour the raid begins too: a place passed in its last hour still rings, just before)
  const rung = P.bells || (P.bells = []), done = new Set(rung.map(b => b.place)), out = [];
  for (const B of bellPlaces(P.road.from)){ if (done.has(B.place) || at.f < B.f) continue;
    const Pl = placeById(B.place); if (!Pl) continue; rung.push({place: B.place, at: t}); out.push(ring(g, P, Pl, B, q)); }
  return out.length ? out : null;
}
function ring(g, P, Pl, B, q){
  const R = g.realm, name = P.name || (q && q.name) || 'raiders', col = (P.cols || [])[0], eta = Math.max(0, (P.at - (g.clock || 0))/HOUR);
  const home = P.road.from === Pl.node, steady = Pl.id === 'town' && militiaLv(g) >= PU_TUNE.militia.steady, village = Pl.kind === 'village';
  const n = q && q.heroes ? Math.max(3, Math.min(6, q.heroes.length)) : 0;
  const who = Pl.id === 'town' ? 'Greywater\'s militia rings the watch bell on its drill hall' : village ? `The church bell rings out at ${Pl.name}` : `The watch bell rings in ${Pl.name}`;
  const saw = home ? `riders in ${name} colours rode out of ${Pl.name} towards the hall` : `riders in ${name} colours ${B.on ? 'went through' : 'passed close by'} on the road to the hall`;
  const more = steady && n ? ` The militia turned out at the bridge and counted ${n} of them.` : '';
  const word = `Word reaches the hall: they should be at the gate ${hoursWord(eta)}.`;
  feed(g, `${who}: ${saw}.${more} ${word}`, {bad: true, col, rival: q && q.id, bell: Pl.id});
  const rec = {place: Pl.id, at: g.clock || 0, day: dayNo(g), by: q ? q.id : null, name, col, n: steady ? n : 0, eta: Math.round(eta)};
  const list = R.bells || (R.bells = []); list.push(rec); if (list.length > BELL.keep) list.splice(0, list.length - BELL.keep);
  // the town's news, and the set piece in the town (the watch at the bell): only where the life engine keeps the towns
  const L = g.life; if (L && Array.isArray(L.news)){ L.news.push({day: Math.floor((g.clock || 0)/DAY), place: Pl.id, text: newsOf(rec, Pl), kind: 'bell'}); if (L.news.length > 40) L.news.shift(); }
  if (L) noteHappen(g, L, {at: 'sig', ev: 'militiabell', place: Pl.id, P: Pl, H: Math.floor((g.clock || 0)/HOUR), text: `${who}: ${saw}.`});
  return rec;
}
/* the towns' news of it, in a gossip's words */
export const newsOf = (rec, Pl) => `The bell rang ${Pl.kind === 'village' ? 'from the church' : 'from the watch'} when riders in ${rec.name} colours went by towards the hall${rec.n ? `, ${rec.n} of them` : ''}.`;
/* the bell rung in a place lately ({place, at, name, ...} or null): the talk, the keepers and the folk read it */
export function bellNow(g, place){ const L = (g && g.realm && g.realm.bells) || [], t = (g && g.clock) || 0;
  for (let i = L.length - 1; i >= 0; i--){ const b = L[i]; if ((!place || b.place === place) && t - b.at <= BELL.lately*HOUR && t >= b.at) return b; } return null; }
/* the raiders' card's and the treasure room's line on the bells rung for this raid (null when none yet) */
export function bellLine(g){ const R = g.realm && g.realm.raids, P = R && (R.plan || R.live), B = P && P.bells; if (!B || !B.length) return null;
  const names = B.map(b => (placeById(b.place) || {name: b.place}).name); return `The bell rang as they passed ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]}.`; }
export const BELL_TIPS = {
  militiaBell: {title: 'The bell when raiders pass', what: 'When raiders ride to the hall, every town and village they pass on the road rings its bell: Greywater\'s militia from its drill hall, a village from its church.',
    forWhat: 'Word of where the raiders are and when they should be at the gate. It confirms the raid the scouts saw; the raid itself and its hour do not change.',
    how: 'Nothing to do: it happens by itself, in the feed, the town\'s news and the town itself if the Company is there. A Greywater militia kept steady by drill also counts the riders for you.'}};

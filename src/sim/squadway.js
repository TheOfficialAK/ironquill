/* Squads join a hunt from wherever they are (iq-m5-332; the user: not only squads at home). A squad's way to a beast's
   village (or a giant's lair), worked out from where it is now, so nobody appears anywhere without travelling:
     - at home: the hall, by the roads, as before;
     - on the road to a contract: it turns from the road where it is, back to the hall or on to the dungeon's mouth,
       whichever makes the hunt sooner, and on from there (the contract left untaken; a squad on its way to a quest of a
       town's board keeps to it);
     - in a dungeon or at a quest's work: it finishes it first (the contract settled as ever), then rides from there;
     - on the road home: from where it is, on to the hall or back to the dungeon it came from, whichever is sooner;
     - near the Company (within WAY.near hours of where the Company is at rest or sets out from): it rides to the Company,
       waits for it there if it is early, and travels with it to the hunt.
   A squad recalled for a raid, with the warband, holding a town, on an urgent notice or already on a hunt never comes.
   Each way is a path of map points starting where the squad stands, with its legs (moving, camped, waiting) as the
   realm map's squads read them (sim/squads.js squadAt, squadPt), and its arrival. Deterministic: nothing here draws a
   die. */
import { markOwn } from './sentby.js';      // whose send: the player's own tap, or the Steward's (the owner, 15 Dec)
import { HOUR, along, pathLen } from './realm.js';
import { pathBetween, legHours, placeName, placePt } from './company.js';
import { withNights, reversePath, hourOfClock, legAt } from './travel.js';
import { fixSquads, squadAt } from './squads.js';
import { injured } from './hall.js';
import { heldByGear } from './wear.js';
import { gateShut } from './gateshut.js';

export const WAY = {near: 4};      /* hours: a squad this near the Company travels with it */

/* the stretch of a path from share f0 to f1 of its length, as points */
export function cut(p, f0, f1){
  if (!p || p.length < 2) return p ? p.map(q => q.slice(0, 2)) : [];
  if (f0 > f1) return cut(p, f1, f0).reverse();
  const L = pathLen(p), a = Math.max(0, Math.min(1, f0))*L, b = Math.max(0, Math.min(1, f1))*L, out = [along(p, f0).slice(0, 2)]; let acc = 0;
  for (let i = 1; i < p.length; i++){ acc += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc > a + 1e-6 && acc < b - 1e-6) out.push(p[i].slice(0, 2)); }
  out.push(along(p, f1).slice(0, 2)); return out; }
const same = (a, b) => a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5;
const fitOf = (g, names) => (names || []).filter(n => g.heroes[n] && !injured(g, g.heroes[n]) && !heldByGear(g, n));      // gear worn past fit stays home, as squads.js does

/* where a squad can start a way from: {pts (from where it stands to a node), hours (to walk them), node, at (when it
   starts walking), word, kind}; null when it cannot come */
export function startOf(g, q){
  const t = g.clock || 0, T = q.trip;
  if (!T){ if (gateShut(g) || q.resting || t < (q.readyAt || 0)) return null; return {pts: [placePt('hall')], hours: 0, node: 'hall', at: t, word: 'from the hall', kind: 'hall'}; }
  if (T.hunt || T.raid != null || T.recalled || T.callHome || T.hold || T.urgent || T.warband || T.call != null) return null;      /* (answering an ally's call: never turned off it, sim/callsquads.js) */
  const A = squadAt(g, q); if (!A) return null;
  if (A.phase === 'delve'){ const node = T.dest || T.site; if (!node) return null;
    return {pts: [placePt(node)], hours: 0, node, at: T.done, word: `from ${placeName(node)}, once ${T.sq && T.sq.kind !== 'lair' ? 'its work there' : 'its contract'} is done`, kind: 'after'}; }
  if (A.phase === 'out'){ if (T.sq || T.stir != null) return null;      /* (nor one he sent to a stirring dungeon: CALL IT BACK first, 438) */
    const P = T.path, f = A.f; if (!P || P.length < 2) return null;
    const end = T.site, opts = [];
    if (end && same(P[P.length - 1], placePt(end))) opts.push({pts: cut(P, f, 1), hours: Math.max(0, (T.arrive - t)/HOUR), node: end});
    if (same(P[0], placePt('hall'))) opts.push({pts: cut(P, f, 0), hours: Math.max(0, (t - T.start)/HOUR), node: 'hall'});
    return opts.length ? {opts, at: t, word: `from the road ${end ? `to ${placeName(end)}` : ''}`.trim(), kind: 'road'} : null; }
  const P = T.pathB || reversePath(T.path), f = A.f, from = T.dest || T.site, opts = []; if (!P || P.length < 2) return null;
  if (same(P[P.length - 1], placePt('hall'))) opts.push({pts: cut(P, f, 1), hours: Math.max(0, (T.end - t)/HOUR), node: 'hall'});
  if (from && same(P[0], placePt(from))) opts.push({pts: cut(P, f, 0), hours: Math.max(0, (t - T.done)/HOUR), node: from});
  return opts.length ? {opts, at: t, word: `from the road home${from ? ` from ${placeName(from)}` : ''}`, kind: 'road'} : null; }

/* a leg by the roads from a node, set off at a clock: its points, hours and legs (camped at night, sim/travel.js) */
function roadLeg(g, a, b, at){ if (a === b) return {pts: [placePt(a)], hours: 0, legs: null}; const raw = pathBetween(a, b, g); if (!raw) return null;
  const path = withNights(raw, hourOfClock(at)); return {pts: path.map(z => z.slice(0, 2)), hours: legHours(g, path), legs: path.legs || null}; }
/* segments laid end to end into one path and its legs: [{pts, hours, legs?, wait?}] */
export function compose(segs){
  const pts = [], legs = [], total = segs.reduce((a, s) => a + s.hours, 0), lens = segs.map(s => s.wait ? 0 : pathLen(s.pts)), len = lens.reduce((a, b) => a + b, 0) || 1;
  let tt = 0, ll = 0;
  segs.forEach((s, i) => { if (!s.wait) for (const p of s.pts){ if (!pts.length || !same(pts[pts.length - 1], p)) pts.push(p.slice(0, 2)); }
    const t0 = total ? tt/total : 0, t1 = total ? (tt + s.hours)/total : 1, l0 = ll/len, l1 = (ll + lens[i])/len;
    if (s.wait) legs.push({t0, t1, l0, l1: l0, mode: 'camp'});
    else if (s.legs && s.legs.length) for (const L of s.legs) legs.push(Object.assign({}, L, {t0: t0 + L.t0*(t1 - t0), t1: t0 + L.t1*(t1 - t0), l0: l0 + L.l0*(l1 - l0), l1: l0 + L.l1*(l1 - l0)}));
    else if (s.hours > 0) legs.push({t0, t1, l0, l1, mode: 'foot'});
    tt += s.hours; ll += lens[i]; });
  if (pts.length === 1) pts.push(pts[0].slice());
  return {path: pts, legs: legs.length ? legs : null, hours: total}; }

/* every squad's way to dest now: [{q, fit, kind, word, start, arrive, path, legs, withCo}], soonest first.
   o.co: {place, at} where the Company is at rest or sets out from and when it leaves (a squad near it travels with it);
   o.by: arrive by this clock at the latest */
export function waysTo(g, dest, o){
  o = o || {}; const out = [], t = g.clock || 0;
  for (const q of fixSquads(g).list){ const S = startOf(g, q); if (!S) continue;
    const fit = fitOf(g, S.kind === 'hall' ? q.members : (q.trip.party || q.members).filter(n => q.members.includes(n))); if (fit.length < 3) continue;
    const W = way(g, S, dest, o.co); if (!W) continue; if (o.by != null && W.arrive > o.by) continue;
    out.push(Object.assign({q, fit, kind: S.kind}, W)); }
  return out.sort((a, b) => a.arrive - b.arrive || a.q.id - b.q.id); }
/* one squad's way from its start: the shortest of its turns, and with the Company where it is near */
function way(g, S, dest, co){
  const cands = (S.opts || [{pts: S.pts, hours: S.hours, node: S.node}]).map(z => { const at = S.at + z.hours*HOUR, L = roadLeg(g, z.node, dest, at); return L ? {z, L, arrive: at + L.hours*HOUR} : null; }).filter(Boolean);
  if (!cands.length) return null; cands.sort((a, b) => a.arrive - b.arrive); const best = cands[0];
  if (co && co.place && co.place !== dest){
    const nears = (S.opts || [{pts: S.pts, hours: S.hours, node: S.node}]).map(z => { const at = S.at + z.hours*HOUR, A = roadLeg(g, z.node, co.place, at); return A ? {z, A, at: at + A.hours*HOUR} : null; }).filter(Boolean).sort((a, b) => a.at - b.at)[0];
    if (nears && (nears.at - (g.clock || 0))/HOUR <= WAY.near){ const leave = Math.max(nears.at, co.at || 0), B = roadLeg(g, co.place, dest, leave);
      if (B){ const segs = [{pts: nears.z.pts, hours: nears.z.hours}, nears.A, ...(leave > nears.at ? [{wait: true, pts: [], hours: (leave - nears.at)/HOUR}] : []), B];
        const C = compose(segs); return {start: S.at, arrive: S.at + C.hours*HOUR, path: C.path, legs: C.legs, withCo: true, via: co.place, word: `with the Company from ${placeName(co.place)}`}; } } }
  const C = compose([{pts: best.z.pts, hours: best.z.hours}, best.L]);
  return {start: S.at, arrive: S.at + C.hours*HOUR, path: C.path, legs: C.legs, withCo: false, word: S.word}; }

/* a squad called home on its outward road (iq-m5-426). homeBefore: for a squad turned from the road or a dungeon onto new
   work, the way to the hall from where that way begins ({pts, hours}, kept on the trip as back0; null from the hall).
   wayBack: its way to the hall from where it is now, back along its road and on to the hall: {path (from the hall), f0 (how
   far along it the squad stands), hours}; null when its road never began at the hall and nothing says how it goes home */
export function homeBefore(g, q){ const S = q.trip ? startOf(g, q) : null; if (!S) return null;
  if (S.opts){ const o = S.opts.find(z => z.node === 'hall'); return o ? {pts: o.pts, hours: o.hours} : null; }
  const L = roadLeg(g, S.node, 'hall', S.at); return L ? {pts: L.pts, hours: L.hours} : null; }
export function wayBack(g, q){ const T = q.trip, t = g.clock || 0, f = legAt(T.legs, (t - T.start)/Math.max(1, T.arrive - T.start)).l, gone = Math.max(0, (t - T.start)/HOUR);
  if (T.back0) return {path: T.back0.pts.slice().reverse().concat(cut(T.path, 0, f)), f0: 1, hours: gone + T.back0.hours};
  return !T.path || same(T.path[0], placePt('hall')) ? {path: T.path, f0: f, hours: gone} : null; }

/* a squad set on its way to a hunt: its trip (or, while it finishes a dungeon, the trip after it, q.huntNext), home again
   by the roads from dest after done; returns the trip */
export function setWay(g, W, dest, party, seed, done, extra){
  const q = W.q, riders = W.kind !== 'hall' && q.trip ? (q.trip.party || q.members).filter(n => q.members.includes(n) && !party.includes(n)) : [];      /* (the hurt ride along rather than vanish home, 28 Nov; and from a dungeon too, with those the hunt has no room for, 441) */
  party = party.concat(riders); const back0 = homeBefore(g, q), home = pathBetween('hall', dest, g), back = home ? withNights(reversePath(home), hourOfClock(done)) : null;
  const trip = Object.assign({hunt: true, dest, party, seed, start: W.start, arrive: W.arrive, done: Math.max(done, W.arrive), end: 0, path: W.path, legs: W.legs, pathB: home ? reversePath(home).map(z => z.slice(0, 2)) : null, legsB: back ? back.legs || null : null, settled: true, way: W.word, wayKind: W.withCo ? 'co' : W.kind}, riders.length ? {riders} : {}, back0 ? {back0} : {}, extra || {});      // (riders ride along and never fight: sim/wear.js wearFaults)
  trip.end = trip.done + (back ? legHours(g, back) : 0)*HOUR; markOwn(trip);      /* (a squad the player sent himself: own: 1, sim/sentby.js) */
  if (W.kind === 'after' && q.trip){ q.huntNext = trip; } else { q.trip = trip; q.huntNext = null; }
  return trip; }
/* the hunt trip of a squad: its trip, or the one waiting for it to finish a dungeon */
export const huntTripOf = q => q && (q.trip && q.trip.hunt ? q.trip : q.huntNext && q.huntNext.hunt ? q.huntNext : null);
/* a hunt's squad sent home now or at a clock: done and the road home again */
export function homeFrom(g, q, until){ const T = huntTripOf(q); if (!T) return; T.done = Math.max(T.arrive, until);
  const home = pathBetween('hall', T.dest, g); if (!home) return; const back = withNights(reversePath(home), hourOfClock(T.done)); T.legsB = back.legs || null; T.pathB = reversePath(home).map(z => z.slice(0, 2)); T.end = T.done + legHours(g, back)*HOUR; }
/* the way in words, with when it arrives (the hunt's card, the waiting room) */
export function wayWords(T){ return T ? `${T.way ? T.way.charAt(0).toUpperCase() + T.way.slice(1) : 'From the hall'}` : ''; }


/* why a squad cannot reach a place in time, in plain words (no dead ends, the owner, 14 Dec): its rest, its other work,
   or the road; when, the words for the deadline ("before it sets out") */
export function notFreeWhy(g, q, at, when){ const t = g.clock || 0, T = q.trip, hrs = x => Math.max(1, Math.round((x - t)/HOUR));
  const fit = q.members.map(m => g.heroes[m]).filter(h => h && !injured(g, h)).length;
  if (fit < 3) return `Only ${fit} fit to go; a squad needs three. The rest are mending.`;
  if (!T && (q.resting || t < (q.readyAt || 0))) return `Resting at the hall, ready in about ${hrs(q.readyAt || t)} h; ADD it then if there is still time.`;
  if (T && T.hunt) return T.bring ? 'Riding with the Company to a dungeon.' : 'Already riding to another hunt.';
  if (T && T.stir != null && t < T.arrive) return 'Sent to clear a stirring dungeon; call it back first.';
  if (T && (T.raid != null || T.warband)) return 'Out with the warband.';
  if (T && (T.recalled || T.callHome)) return 'Called home to the hall.';
  if (T && T.hold) return 'Held to guard the hall.';
  if (T && (T.urgent || T.sq)) return 'On work from a notice board; it can join once that is done.';
  return `${T ? 'Out on a contract; it' : 'It'} can't reach ${at} ${when}.`; }
/* the suggested lineup (the owner, 14 Dec: suggested, but he always chooses): of the squads that can go, a healer first,
   then the strongest, then the soonest there, as many as the room holds; their ids */
export function suggestSquads(opts, room){ const out = []; let left = room;
  for (const o of opts.filter(z => z.ok).sort((a, b) => (b.heal - a.heal) || (b.lv*b.n - a.lv*a.n) || (a.hours - b.hours) || a.id - b.id)){ if (left < 3) break; out.push(o.id); left -= Math.min(o.n, left); }
  return out; }

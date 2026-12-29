/* The Company keeps together (the user, 30 Oct): "they are a family, and come and go together". At the hall the
   Company waits until every member is fit and home (sim/trip.js fieldable). Out in the field the lightly wounded stay
   with it and mend at camp as before; a hero gravely wounded (a Deathmark fall, about a week to mend) goes to the
   nearest healers instead (a temple town, the guild's forward camp or the hall), by the quickest way the roads, coaches
   and boats allow, mends there, and then travels to wherever the Company is, following it if it has moved on; a
   stand-in mends the same way and goes home to the hall. Nobody appears anywhere without travelling there: each leg is
   a real journey with its own hours (sim/travel.js via pathBetween). Deterministic: no random numbers.
   State g.realm.rejoin: [{name, phase: 'healers' (on the way to the healers) | 'mend' | 'road' | 'wait', from, to,
   start, end, path, home (go to the hall, not the Company)}]. Called hourly from basesHour (sim/camps.js). */
import { noteBack } from './backs.js';      // who came back, for the talk (iq-m5-202)
/* who has just come to the Company by a journey of their own, read by the continuity engine (sim/continuity.js): a
   short walk (the hall to Greywater) can begin and end between two of its looks; kept in memory only, never in the save,
   so it changes nothing the sim decides (iq-m5-316) */
const ARRIVED = new WeakMap();
export const arrivedLately = (g, n) => { const M = ARRIVED.get(g), a = M && M[n]; return !!(a && (g.clock || 0) - a <= HOUR); };
const noteArrived = (g, n) => { let M = ARRIVED.get(g); if (!M){ M = {}; ARRIVED.set(g, M); } M[n] = g.clock || 0; };
const backFrom = (g, q, h) => { noteArrived(g, q.name); return noteBack(g, {names: [q.name], from: q.mend ? 'mend' : 'company', since: q.start, hurt: injured(g, h), where: q.to}); };
import { hasTemple, templePlaces } from './works.js';
import { chapterOpen, chaptersOpen, CHAPTER_TUNE, chapterMend } from './chapter.js';
import { DAY, HOUR, dayNo, siteById } from './realm.js';
import { placeById, PLACES } from './world.js';
import { injured } from './hall.js';
import { fixCompany, pathBetween, legHours, placeName, placePt, keptWith, isStop } from './company.js';
import { withNights, hourOfClock, legAt } from './travel.js';
import { FINDER_HOOKS } from './finder.js';
import { gateShut } from './gateshut.js';
/* a journey of their own, from a to b: by the roads, coaches and boats, with nights camped by the road like everyone else
   on the road (sim/travel.js withNights; the user, 3 Nov). {path (with .legs, the night halts in them), h: hours} */
export function trek(g, a, b){ const raw = pathBetween(a, b, g, {roads: true}); return nightsOf(g, raw); }      /* (to the Company where it rests, never down a city's own way into the dungeon: iq-m5-316) */
function nightsOf(g, raw){ if (!raw || !raw.legs) return {path: raw, h: legHours(g, raw)}; const w = withNights(raw, hourOfClock(g.clock)); return {path: w, h: Math.max(.5, w.hours || legHours(g, raw))}; }

export const fixRejoin = g => { const R = g.realm; if (!R) return []; if (!Array.isArray(R.rejoin)) R.rejoin = []; R.rejoin = R.rejoin.filter(q => g.heroes && g.heroes[q.name]); return R.rejoin; };
export const rejoinOf = (g, n) => ((g.realm && g.realm.rejoin) || []).find(q => q.name === n) || null;
const feed = (g, text, good) => g.realm.feed.push({day: dayNo(g), text, good: !!good});
const where0 = p => (siteById(p) || {name: placeName(p)}).name;
const where = p => p === 'hall' ? 'the hall' : siteById(p) ? `the camp at ${siteById(p).name}` : placeName(p);

/* where the Company is, or where it is going: the place it rests at, the site it is in, or its journey's end */
export function companyGoal(g){ const T = g.realm && g.realm.trip; if (!T) return 'hall';
  if (T.phase === 'home') return T.place || 'hall'; if (T.phase === 'delve') return T.door || T.site; if (T.phase === 'back') return 'hall';
  return T.kind === 'move' ? T.dest : T.site; }
/* is the Company resting at p now (so a hero arriving there joins it)? */
const restsAt = (g, p) => { const T = g.realm.trip; return !T ? p === 'hall' : T.phase === 'home' && (T.place || 'hall') === p; };

/* the nearest healers from place `from`: a temple town, the guild's forward camp, or the hall */
function healers(g, from){
  const C = g.realm.camp && !g.realm.camp.packed ? g.realm.camp : null;
  const list = templePlaces(g).concat(chaptersOpen(g).filter(id => !hasTemple(g, id)), ['hall'], C && C.place ? ['camp:' + C.place] : []);      // (a village chapel the guild built, a chapter house: the Treasury)
  let best = null;
  for (const p of list){ if (p === from) return {place: p, path: null, h: 0};
    const path = pathBetween(from, p, g), h = legHours(g, path); if (!best || h < best.h) best = {place: p, path, h}; }
  return best; }
/* a hero leaves the Company to mend: off to the healers (home: a stand-in, who goes back to the hall after) */
export function sendToMend(g, n, from, home){
  const L = fixRejoin(g); if (L.some(q => q.name === n)) return null;
  const H = healers(g, from) || {place: 'hall', path: pathBetween(from, 'hall', g), h: legHours(g, pathBetween(from, 'hall', g))};
  if (H.path){ const J = nightsOf(g, H.path); H.path = J.path; H.h = J.h; }      // (nights by the road on the way)
  const q = {name: n, phase: H.h ? 'healers' : 'mend', from, to: H.place, start: g.clock, end: g.clock + H.h*HOUR, path: H.path, home: !!home, mend: true};
  L.push(q);
  feed(g, H.h ? `${n} is too badly hurt to go on and sets out for the healers at ${where(H.place)} (${Math.max(1, Math.round(H.h))} hours away)${home ? '' : '; the Company will see them again when they are mended'}.`
    : `${n} stays with the healers at ${where(H.place)} to mend.`);
  return q;
}
/* a member who is not with the Company while it is out (an old save, or a member left behind): they go to find it */
export function sendToCompany(g, n, from){
  const L = fixRejoin(g); if (L.some(q => q.name === n) || from === 'hall' && gateShut(g)) return null;      /* (raiders at the gate: asked again next hour) */
  const to = companyGoal(g), {path, h} = trek(g, from, to);
  const q = {name: n, phase: 'road', from, to, start: g.clock, end: g.clock + h*HOUR, path}; L.push(q);
  feed(g, `${n} sets out from ${where(from)} to rejoin the Company at ${where(to)} (${Math.max(1, Math.round(h))} hours).`);
  return q;
}

/* a hero who is no longer of the Company leaves it where it rests and goes home by the roads (iq-m5-093) */
export function sendHome(g, n, from, line){
  const L = fixRejoin(g); if (L.some(q => q.name === n)) return null;
  const {path, h} = trek(g, from, 'hall');
  const q = {name: n, phase: 'road', from, to: 'hall', start: g.clock, end: g.clock + h*HOUR, path, home: true}; L.push(q);
  feed(g, `${line} and sets out from ${where(from)} for the hall (${Math.max(1, Math.round(h))} hours).`);
  return q;
}
/* the Company resting away from the hall: anyone with it who is not of it and not keeping a seat for a member still on
   the way (a swap, iq-m5-093; a stand-in whose member is back) hands over and goes home; the wounded among them stay
   with it until mended (they never go home alone). Called hourly and before the Company sets out (sim/trip.js) */
export function releaseLeavers(g){
  const T = g.realm && g.realm.trip, C = fixCompany(g);
  if (!T || (T.phase === 'home' && (T.place || 'hall') === 'hall')){ C.hand = {}; C.left = {}; return; }      // (home: everyone is where they belong)
  if (T.phase !== 'home' || !T.party) return;
  const keep = keptWith(g), hand = C.hand || {};
  for (const k of Object.keys(hand)) if (!C.members.includes(k) || (T.party || []).includes(k) || (T.carry || []).includes(k) || !keep.has(hand[k])) delete hand[k];      // (the newcomer is here, or the keeper is gone)
  for (const n of [...T.party, ...(T.carry || [])]){ const h = g.heroes[n]; if (!h || C.members.includes(n) || keep.has(n) || injured(g, h)) continue;
    const by = Object.entries(T.stand || {}).find(([, s]) => s === n), was = by ? by[0] : null;
    T.party = T.party.filter(x => x !== n); T.carry = (T.carry || []).filter(x => x !== n);
    for (const k of Object.keys(T.stand || {})) if (T.stand[k] === n) delete T.stand[k];
    if (g.life && g.life.acts) delete g.life.acts[n];
    const newer = C.left && C.members.includes(C.left[n]) ? C.left[n] : null; if (C.left) delete C.left[n];
    sendHome(g, n, T.place, was && C.members.includes(was) ? `${was} is back with the Company; ${n} goes back to the squads` : newer ? `${n} hands their place in the Company to ${newer}` : (g.realm.taught || {}).name === n ? `${n} is mended and takes leave of the Company` : `${n}, no longer of the Company, takes leave of it`); }
}

/* the hour: each journey and each mending moves on */
export function rejoinHour(g){
  sendOut(g); rejoinRest(g); }
/* the Company is out of the hall (on a trip with its party, anywhere but resting at home) */
const companyOut = g => { const T = g.realm.trip; return !!(T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')); };
/* a member who is neither with the Company nor on the way while it is out, and is fit: they go to find it */
export function sendOut(g){
  const T = g.realm.trip, C = fixCompany(g);
  // a member who is neither with the Company nor on the way while it is out, and is fit: they go to find it
  const out = companyOut(g);
  if (out) for (const n of C.members){ const h = g.heroes[n]; if (!h || (T.party || []).includes(n) || (T.carry || []).includes(n) || rejoinOf(g, n)) continue;
    if (((g.realm && g.realm.loans) || []).some(L => L.name === n)) continue;      // out on a run with another guild: they come back to the Company when it is done (sim/finder.js)
    if (((g.squads && g.squads.list) || []).some(s => s.trip && (s.trip.party || s.members).includes(n))) continue;
    if (injured(g, h)) sendToMend(g, n, 'hall');      /* (a newcomer home hurt from a squad's contract: known to be mending there, so the Company waits, then they set out) */
    else sendToCompany(g, n, 'hall'); } }
/* a place still on the map (a fair, a caravan or a war camp moves on and is gone from it: sim/changes.js) */
const standing = p => isStop(p) || !!siteById(p);
/* the nearest place still standing to a point, for a hero left where a moving place packed up */
function nearestStop(pt){ let best = null, bd = Infinity; for (const P of PLACES){ if (P.hid) continue; const at = placePt(P.id); const d = Math.hypot(at[0] - pt[0], at[1] - pt[1]); if (d < bd){ bd = d; best = P.id; } } return best || 'hall'; }
function rejoinRest(g){
  const L = fixRejoin(g), T = g.realm.trip, C = fixCompany(g), out = companyOut(g);      /* (the Company away from the hall: as sendOut reads it, iq-m5-327) */
  for (const q of L.slice()){
    const h = g.heroes[q.name]; if (!h){ L.splice(L.indexOf(q), 1); continue; }
    // where they stand while they wait or mend, kept (iq-m5-350): a war camp, a fair or a caravan they waited at can pack
    // up and go from the map, and the hero was drawn at the hall in that hour (the continuity engine's teleport). Left
    // where it stood, they walk to the nearest place still standing (to its healers while still hurt) and go on from there
    if (q.phase !== 'road' && q.phase !== 'healers'){
      if (standing(q.to)) q.at = placePt(q.to);
      else if (q.at && !(T && T.phase === 'delve' && (T.site === q.to || T.door === q.to))){ const to = nearestStop(q.at), path = [q.at.slice(), placePt(to)], hrs = legHours(g, path);
        Object.assign(q, {phase: injured(g, h) ? 'healers' : 'road', from: q.to, to, start: g.clock, end: g.clock + hrs*HOUR, path}); q.at = null;
        feed(g, `${q.name} finds ${where(q.from)} gone from where it stood and makes for ${where(to)} (${Math.max(1, Math.round(hrs))} hours).`); continue; } }
    if (q.phase === 'healers' && g.clock >= q.end){ q.phase = 'mend'; q.from = q.to; q.at = q.path && q.path.length ? q.path[q.path.length - 1].slice(0, 2) : placePt(q.to); q.path = null;
      const P = placeById(q.to); if (P && hasTemple(g, q.to) && injured(g, h)) h.injuredUntil = g.clock + (h.injuredUntil - g.clock)/2;      // the temple's healers halve what is left
      else if (P && chapterOpen(g, q.to) && injured(g, h)) h.injuredUntil = g.clock + (h.injuredUntil - g.clock)*chapterMend(g, q.to);      // the chapter house tends them as an infirmary would
      feed(g, `${q.name} reaches the healers at ${where(q.to)}.`); }
    if (q.phase === 'mend'){
      // the Company came to them: they join it where it rests, still mending (they travel together from here)
      if (!q.home && restsAt(g, q.to) && q.to !== 'hall'){ if (!T.carry) T.carry = []; if (!T.carry.includes(q.name) && !(T.party || []).includes(q.name)) (injured(g, h) ? T.carry : T.party).push(q.name); L.splice(L.indexOf(q), 1); backFrom(g, q, h); continue; }
      if (q.to === 'hall' && (q.home || restsAt(g, 'hall') || !out)){ L.splice(L.indexOf(q), 1); backFrom(g, q, h); continue; }          // at the hall: home
      if (injured(g, h)) continue;
      const to = q.home ? 'hall' : companyGoal(g); if (to === q.to){ q.phase = 'wait'; continue; }
      const {path, h: hrs} = trek(g, q.to, to);
      Object.assign(q, {phase: 'road', from: q.to, to, start: g.clock, end: g.clock + hrs*HOUR, path});
      feed(g, q.home ? `${q.name} is mended and sets out from ${where(q.from)} for the hall.` : `${q.name} is mended and sets out from ${where(q.from)} to rejoin the Company at ${where(to)} (${Math.max(1, Math.round(hrs))} hours).`, true);
      continue; }
    if (q.phase === 'road' && g.clock >= q.end){ q.phase = 'wait'; q.from = q.to; q.at = q.path && q.path.length ? q.path[q.path.length - 1].slice(0, 2) : placePt(q.to); q.path = null; }
    if (q.phase === 'wait'){ if (q.learn) continue;      /* (with the Company to learn, or at the mouth for it: sim/learner.js sends them home) */
      if (q.home && q.to !== 'hall'){ const {path, h: hrs} = trek(g, q.to, 'hall');      // (no longer of the Company: home, iq-m5-093)
        Object.assign(q, {phase: 'road', from: q.to, to: 'hall', start: g.clock, end: g.clock + hrs*HOUR, path}); continue; }
      if (q.to === 'hall' && (q.home || restsAt(g, 'hall') || !out)){ L.splice(L.indexOf(q), 1); if (!q.home) feed(g, `${q.name} is home at the hall.`); backFrom(g, q, h); continue; }
      if (restsAt(g, q.to)){ if (!T.carry) T.carry = []; (injured(g, h) ? T.carry : T.party).push(q.name); L.splice(L.indexOf(q), 1); backFrom(g, q, h);
        feed(g, `${q.name} rejoins the Company at ${where(q.to)}.`, true); continue; }
      // the Company has moved on (or is in the dungeon here): follow it, or wait at its camp until it comes out
      const T2 = g.realm.trip; if (T2 && T2.phase === 'delve' && (T2.site === q.to || (T2.door && T2.door === q.to))){      // (or down by a city's own way, SF1)
        if (q.run && FINDER_HOOKS.join && FINDER_HOOKS.join(g, q.name)){ L.splice(L.indexOf(q), 1); feed(g, `${q.name} goes in after the Company and catches up with it.`, true); }      // back from a Party Finder run: in after them (iq-m5-211)
        continue; }
      const to = companyGoal(g); if (to === q.to) continue;
      const {path, h: hrs} = trek(g, q.to, to);
      Object.assign(q, {phase: 'road', from: q.to, to, start: g.clock, end: g.clock + hrs*HOUR, path}); }
  }
  releaseLeavers(g);
}
/* where a hero on such a journey is on the map: [x, y], and a short line for the hero lists */
export function rejoinPt(g, q){
  if ((q.phase === 'road' || q.phase === 'healers') && q.path && q.path.length > 1){ const f0 = Math.max(0, Math.min(1, (g.clock - q.start)/Math.max(1, q.end - q.start))), f = q.path.legs ? legAt(q.path.legs, f0).l : f0;      // (the share of the road walked; still while camped)
    let tot = 0; const seg = []; for (let i = 1; i < q.path.length; i++){ const d = Math.hypot(q.path[i][0] - q.path[i - 1][0], q.path[i][1] - q.path[i - 1][1]); seg.push(d); tot += d; }
    let want = f*tot; for (let i = 0; i < seg.length; i++){ if (want <= seg[i] || i === seg.length - 1){ const t = seg[i] ? Math.min(1, want/seg[i]) : 1, a = q.path[i], b = q.path[i + 1]; return [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t]; } want -= seg[i]; } }
  const p = q.phase === 'road' || q.phase === 'healers' ? q.from : q.to;
  return !standing(p) && q.at ? q.at.slice() : placePt(p);      /* (a place gone from the map: where they stood, iq-m5-350) */
}
/* camped by the road for the night on a journey of their own */
export const rejoinCamped = (g, q) => !!((q.phase === 'road' || q.phase === 'healers') && q.path && q.path.legs && legAt(q.path.legs, Math.max(0, Math.min(1, (g.clock - q.start)/Math.max(1, q.end - q.start)))).mode === 'camp');
export function rejoinLine(g, q){
  if (q.learn){ const L = g.realm.learn || {}, T = g.realm.trip || {}; return L.in && T.phase === 'delve' ? `In ${where0(q.to)} with the Company, learning` : q.phase === 'road' ? `On the way to ${where0(q.to)} to learn beside the Company (${Math.max(1, Math.round((q.end - g.clock)/HOUR))} h)` : `At the mouth of ${where0(q.to)}, waiting for the Company`; }
  const hrs = Math.max(1, Math.round((q.end - g.clock)/HOUR));
  if (q.phase === 'healers') return `On the way to the healers at ${where(q.to)} (${hrs} h)`;
  if (q.phase === 'mend'){ const h = g.heroes[q.name], left = h && injured(g, h) ? Math.max(1, Math.round((h.injuredUntil - g.clock)/HOUR)) : 0; return `Mending with the healers at ${where(q.to)}${left ? ` (${left} h to go)` : ''}`; }
  if (q.phase === 'road') return (rejoinCamped(g, q) ? 'Camped by the road; ' : '') + (q.home ? `on the way home to the hall (${hrs} h)` : `on the way to rejoin the Company at ${where(q.to)} (${hrs} h)`).replace(/^./, c => rejoinCamped(g, q) ? c : c.toUpperCase());
  return q.home ? 'On the way home to the hall' : `Waiting for the Company at ${where(q.to)}`;
}

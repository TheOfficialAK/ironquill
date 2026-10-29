/* The Company keeps together (the user, 30 Oct): "they are a family, and come and go together". At the hall the
   Company waits until every member is fit and home (sim/trip.js fieldable). Out in the field the lightly wounded stay
   with it and mend at camp as before; a hero gravely wounded (a Deathmark fall, about a week to mend) goes to the
   nearest healers instead (a temple town, the guild's forward camp or the hall), by the quickest way the roads, coaches
   and boats allow, mends there, and then travels to wherever the Company is, following it if it has moved on; a
   stand-in mends the same way and goes home to the hall. Nobody appears anywhere without travelling there: each leg is
   a real journey with its own hours (sim/travel.js via pathBetween). Deterministic: no random numbers.
   State g.realm.rejoin: [{name, phase: 'healers' (on the way to the healers) | 'mend' | 'road' | 'wait', from, to,
   start, end, path, home (go to the hall, not the Company)}]. Called hourly from basesHour (sim/camps.js). */
import { hasTemple, templePlaces } from './works.js';
import { chapterOpen, chaptersOpen, CHAPTER_TUNE } from './chapter.js';
import { DAY, HOUR, dayNo, siteById } from './realm.js';
import { placeById, PLACES } from './world.js';
import { injured } from './hall.js';
import { fixCompany, pathBetween, legHours, placeName, placePt } from './company.js';

export const fixRejoin = g => { const R = g.realm; if (!R) return []; if (!Array.isArray(R.rejoin)) R.rejoin = []; R.rejoin = R.rejoin.filter(q => g.heroes && g.heroes[q.name]); return R.rejoin; };
export const rejoinOf = (g, n) => ((g.realm && g.realm.rejoin) || []).find(q => q.name === n) || null;
const feed = (g, text, good) => g.realm.feed.push({day: dayNo(g), text, good: !!good});
const where = p => p === 'hall' ? 'the hall' : siteById(p) ? `the camp at ${siteById(p).name}` : placeName(p);

/* where the Company is, or where it is going: the place it rests at, the site it is in, or its journey's end */
export function companyGoal(g){ const T = g.realm && g.realm.trip; if (!T) return 'hall';
  if (T.phase === 'home') return T.place || 'hall'; if (T.phase === 'delve') return T.site; if (T.phase === 'back') return 'hall';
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
  const q = {name: n, phase: H.h ? 'healers' : 'mend', from, to: H.place, start: g.clock, end: g.clock + H.h*HOUR, path: H.path, home: !!home};
  L.push(q);
  feed(g, H.h ? `${n} is too badly hurt to go on and sets out for the healers at ${where(H.place)} (${Math.max(1, Math.round(H.h))} hours away)${home ? '' : '; the Company will see them again when they are mended'}.`
    : `${n} stays with the healers at ${where(H.place)} to mend.`);
  return q;
}
/* a member who is not with the Company while it is out (an old save, or a member left behind): they go to find it */
export function sendToCompany(g, n, from){
  const L = fixRejoin(g); if (L.some(q => q.name === n)) return null;
  const to = companyGoal(g), path = pathBetween(from, to, g), h = legHours(g, path);
  const q = {name: n, phase: 'road', from, to, start: g.clock, end: g.clock + h*HOUR, path}; L.push(q);
  feed(g, `${n} sets out from ${where(from)} to rejoin the Company at ${where(to)} (${Math.max(1, Math.round(h))} hours).`);
  return q;
}

/* the hour: each journey and each mending moves on */
export function rejoinHour(g){
  const L = fixRejoin(g), T = g.realm.trip, C = fixCompany(g);
  // a member who is neither with the Company nor on the way while it is out, and is fit: they go to find it
  const out = T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall');
  if (out) for (const n of C.members){ const h = g.heroes[n]; if (!h || injured(g, h) || (T.party || []).includes(n) || (T.carry || []).includes(n) || rejoinOf(g, n)) continue;
    if (((g.squads && g.squads.list) || []).some(s => s.trip && (s.trip.party || s.members).includes(n))) continue;
    sendToCompany(g, n, 'hall'); }
  for (const q of L.slice()){
    const h = g.heroes[q.name]; if (!h){ L.splice(L.indexOf(q), 1); continue; }
    if (q.phase === 'healers' && g.clock >= q.end){ q.phase = 'mend'; q.from = q.to; q.path = null;
      const P = placeById(q.to); if (P && hasTemple(g, q.to) && injured(g, h)) h.injuredUntil = g.clock + (h.injuredUntil - g.clock)/2;      // the temple's healers halve what is left
      else if (P && chapterOpen(g, q.to) && injured(g, h)) h.injuredUntil = g.clock + (h.injuredUntil - g.clock)*CHAPTER_TUNE.mend;      // the chapter house tends them as an infirmary would
      feed(g, `${q.name} reaches the healers at ${where(q.to)}.`); }
    if (q.phase === 'mend'){
      // the Company came to them: they join it where it rests, still mending (they travel together from here)
      if (!q.home && restsAt(g, q.to) && q.to !== 'hall'){ if (!T.carry) T.carry = []; if (!T.carry.includes(q.name) && !(T.party || []).includes(q.name)) (injured(g, h) ? T.carry : T.party).push(q.name); L.splice(L.indexOf(q), 1); continue; }
      if (q.to === 'hall' && (q.home || restsAt(g, 'hall') || !out)){ L.splice(L.indexOf(q), 1); continue; }          // at the hall: home
      if (injured(g, h)) continue;
      const to = q.home ? 'hall' : companyGoal(g); if (to === q.to){ q.phase = 'wait'; continue; }
      const path = pathBetween(q.to, to, g), hrs = legHours(g, path);
      Object.assign(q, {phase: 'road', from: q.to, to, start: g.clock, end: g.clock + hrs*HOUR, path});
      feed(g, q.home ? `${q.name} is mended and sets out from ${where(q.from)} for the hall.` : `${q.name} is mended and sets out from ${where(q.from)} to rejoin the Company at ${where(to)} (${Math.max(1, Math.round(hrs))} hours).`, true);
      continue; }
    if (q.phase === 'road' && g.clock >= q.end){ q.phase = 'wait'; q.from = q.to; q.path = null; }
    if (q.phase === 'wait'){
      if (q.to === 'hall' && (q.home || restsAt(g, 'hall') || !out)){ L.splice(L.indexOf(q), 1); if (!q.home) feed(g, `${q.name} is home at the hall.`); continue; }
      if (restsAt(g, q.to)){ if (!T.carry) T.carry = []; (injured(g, h) ? T.carry : T.party).push(q.name); L.splice(L.indexOf(q), 1);
        feed(g, `${q.name} rejoins the Company at ${where(q.to)}.`, true); continue; }
      // the Company has moved on (or is in the dungeon here): follow it, or wait at its camp until it comes out
      const T2 = g.realm.trip; if (T2 && T2.phase === 'delve' && T2.site === q.to) continue;
      const to = companyGoal(g); if (to === q.to) continue;
      const path = pathBetween(q.to, to, g), hrs = legHours(g, path);
      Object.assign(q, {phase: 'road', from: q.to, to, start: g.clock, end: g.clock + hrs*HOUR, path}); }
  }
}
/* where a hero on such a journey is on the map: [x, y], and a short line for the hero lists */
export function rejoinPt(g, q){
  if ((q.phase === 'road' || q.phase === 'healers') && q.path && q.path.length > 1){ const f = Math.max(0, Math.min(1, (g.clock - q.start)/Math.max(1, q.end - q.start)));
    let tot = 0; const seg = []; for (let i = 1; i < q.path.length; i++){ const d = Math.hypot(q.path[i][0] - q.path[i - 1][0], q.path[i][1] - q.path[i - 1][1]); seg.push(d); tot += d; }
    let want = f*tot; for (let i = 0; i < seg.length; i++){ if (want <= seg[i] || i === seg.length - 1){ const t = seg[i] ? Math.min(1, want/seg[i]) : 1, a = q.path[i], b = q.path[i + 1]; return [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t]; } want -= seg[i]; } }
  return placePt(q.phase === 'road' || q.phase === 'healers' ? q.from : q.to);
}
export function rejoinLine(g, q){
  const hrs = Math.max(1, Math.round((q.end - g.clock)/HOUR));
  if (q.phase === 'healers') return `On the way to the healers at ${where(q.to)} (${hrs} h)`;
  if (q.phase === 'mend'){ const h = g.heroes[q.name], left = h && injured(g, h) ? Math.max(1, Math.round((h.injuredUntil - g.clock)/HOUR)) : 0; return `Mending with the healers at ${where(q.to)}${left ? ` (${left} h to go)` : ''}`; }
  if (q.phase === 'road') return q.home ? `On the way home to the hall (${hrs} h)` : `On the way to rejoin the Company at ${where(q.to)} (${hrs} h)`;
  return q.home ? 'On the way home to the hall' : `Waiting for the Company at ${where(q.to)}`;
}

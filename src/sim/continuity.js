/* The logic and continuity engine (iq-m5-019, the user's ask, 28 Oct): "everything flows and makes sense".
   One place that knows where every hero physically is (whereAll), and a checker (continuity) that compares one moment
   with the one before and lists anything that would break the story:
   - teleport: a hero moved further than the fastest ship could carry them in the time (a wounded hero "appearing" at
     the hall while the Company camps far away, a stand-in joining the Company out of nowhere);
   - double: a hero in two groups at once (the Company and a squad, fighting and being carried);
   - wounded-fight: a wounded hero set out to fight;
   - long-wound: a wound that lasts more than a day (the user's rule);
   - ghost: a party, squad, town scene or quest that names a hero who does not exist;
   - gone-site: the Company bound for a dungeon that no longer exists;
   - company: more than four in the Company, or a member who does not exist;
   - dup-item: the same item in two places;
   - numbers: gold, levels or XP that are not numbers or out of range.
   It changes nothing (it only reads), so it can run in the game (window.__iq.continuity()) and in tools/continuity.mjs,
   which plays guilds for weeks and must report no breaks before a release. */
import { HALL, SITES, siteById, along, DAY, HOUR, dayNo } from './realm.js';
import { placePt, fixCompany } from './company.js';
import { partyAt } from './trip.js';
import { squadAt } from './squads.js';
import { injured } from './hall.js';
import { SLOTS } from './items.js';

const SPEED = 320;                 // map px an hour: a little over the fastest ship (95 px/h x 3.2)

/* where each hero is: {name: {k, at, pt, with}} k: hall | road | dungeon | camp | place | squad-road | squad-dungeon */
export function whereAll(g){
  const out = {}, T = g.realm && g.realm.trip;
  for (const n of Object.keys(g.heroes || {})) out[n] = {k: 'hall', at: 'hall', pt: [HALL.x, HALL.y], with: null};
  const put = (n, v) => { if (!out[n]) out['?' + n] = Object.assign({ghost: true}, v); else if (out[n].with) out[n].dup = (out[n].dup || []).concat(v.with); else out[n] = v; };
  if (T && T.party){
    let k, at, pt;
    if (T.phase === 'out' || T.phase === 'back'){ const p = partyAt(g); k = 'road'; at = T.dest || T.site || 'hall'; pt = p ? along(p.p, p.f).slice(0, 2) : placePt(T.from || 'hall'); }
    else if (T.phase === 'delve'){ const s = siteById(T.site); k = 'dungeon'; at = T.site; pt = s ? [s.x, s.y] : [HALL.x, HALL.y]; }
    else { at = T.place || 'hall'; k = at === 'hall' ? 'hall' : siteById(at) ? 'camp' : 'place'; pt = placePt(at); }
    if (!(k === 'hall')){ for (const n of T.party) put(n, {k, at, pt, with: 'company'}); for (const n of T.carry || []) put(n, {k: k === 'dungeon' ? 'camp' : k, at, pt, with: 'company', hurt: true}); }
  }
  for (const q of (g.squads && g.squads.list) || []){ if (!q.trip) continue; const a = squadAt(g, q); if (!a) continue; const s = siteById(q.trip.site);
    let pt; if (a.phase === 'delve') pt = s ? [s.x, s.y] : [HALL.x, HALL.y];
    else { const p = q.trip.path || (s ? [[HALL.x, HALL.y], [s.x, s.y]] : [[HALL.x, HALL.y]]); pt = q.trip.recalled ? along(p, (a.f0 || 0)*(1 - a.f)).slice(0, 2) : along(a.back ? p.slice().reverse() : p, Math.max(0, Math.min(1, a.f))).slice(0, 2); }
    for (const n of q.trip.party || q.members) put(n, {k: a.phase === 'delve' ? 'squad-dungeon' : 'squad-road', at: q.trip.site, pt, with: 'squad ' + q.name}); }
  return out;
}

/* a snapshot to compare against next time */
const awayCo = g => { const T = g.realm && g.realm.trip; return !!(T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')); };
const withCo = W => new Set(Object.entries(W).filter(([, w]) => w.with === 'company').map(([n]) => n));
export const snapshot = g => { const where = whereAll(g); return {clock: g.clock || 0, where, away: awayCo(g), co: withCo(where)}; };

/* the breaks in the story between the snapshot before (or null) and now: [{k, who, text}] */
export function continuity(g, prev){
  const out = [], add = (k, who, text) => out.push({k, who, text, day: dayNo(g), hour: Math.floor(((g.clock || 0) % DAY)/HOUR)});
  const W = whereAll(g), T = g.realm && g.realm.trip;
  for (const [n, w] of Object.entries(W)){
    if (w.ghost) add('ghost', n.slice(1), `${n.slice(1)} is with ${w.with} but is not a hero of the guild`);
    if (w.dup) add('double', n, `${n} is with ${w.with} and with ${w.dup.join(', ')} at once`);
  }
  if (prev){ const hrs = Math.max(0, ((g.clock || 0) - prev.clock)/HOUR);
    for (const [n, w] of Object.entries(W)){ const p = prev.where[n]; if (!p || w.ghost) continue;
      const d = Math.hypot(w.pt[0] - p.pt[0], w.pt[1] - p.pt[1]); if (d > SPEED*hrs + 40) add('teleport', n, `${n} went from ${p.k} (${p.at}) to ${w.k} (${w.at}), ${Math.round(d)} map px in ${hrs.toFixed(1)} h`); }
    // while the Company is away from the hall, nobody leaves it or joins it: they would have to cross the map alone
    if (prev.away && awayCo(g)){ const now = withCo(W);
      for (const n of prev.co) if (!now.has(n) && g.heroes[n]) add('teleport', n, `${n} left the Company at ${prev.where[n].at} and is now at ${W[n].k} (${W[n].at})`);
      for (const n of now) if (!prev.co.has(n)) add('teleport', n, `${n} joined the Company at ${W[n].at}, coming from ${(prev.where[n] || {}).k || 'nowhere'}`); } }
  for (const [n, h] of Object.entries(g.heroes || {})){
    if (injured(g, h) && h.injuredUntil - (g.clock || 0) > DAY*1.02 && !(h.graveUntil && h.graveUntil >= h.injuredUntil)) add('long-wound', n, `${n}'s wound lasts ${((h.injuredUntil - g.clock)/HOUR).toFixed(1)} h`);
    if (!(h.lv >= 1 && h.lv <= 100) || !Number.isFinite(h.xp || 0)) add('numbers', n, `${n} has level ${h.lv}, XP ${h.xp}`); }
  if (!Number.isFinite(g.gold) || g.gold < 0) add('numbers', null, `the guild's gold is ${g.gold}`);
  const C = fixCompany(g);
  if (C.members.length > 4) add('company', null, `the Company has ${C.members.length} members`);
  for (const n of C.members) if (!g.heroes[n]) add('company', n, `${n} is in the Company but is not a hero of the guild`);
  if (T && T.phase === 'out' && T.kind === 'contract'){ const s = siteById(T.site); if (!s || s.gone) add('gone-site', null, `the Company is bound for ${T.site}, which is gone`); }
  if (g.life && g.life.place && T && T.phase === 'home' && T.place === g.life.place) for (const n of Object.keys(g.life.acts || {})) if (!(T.party || []).includes(n)) add('ghost', n, `${n} is doing things in ${g.life.place} without being there with the Company`);
  // items: each uid once, in the stash or worn
  const seen = new Map(), mark = (it, where) => { if (!it || !it.uid) return; if (seen.has(it.uid)) add('dup-item', null, `${it.name} (${it.uid}) is both ${seen.get(it.uid)} and ${where}`); else seen.set(it.uid, where); };
  for (const it of g.stash || []) mark(it, 'in the stash');
  for (const [n, h] of Object.entries(g.heroes || {})) for (const s of SLOTS) mark((h.gear || {})[s], `worn by ${n}`);
  return out;
}
/* a party about to go into a dungeon: nobody wounded among the fighters */
export function checkDelve(g, names){
  return (names || []).filter(n => g.heroes[n] && injured(g, g.heroes[n])).map(n => ({k: 'wounded-fight', who: n, text: `${n} goes into a dungeon wounded`, day: dayNo(g)}));
}

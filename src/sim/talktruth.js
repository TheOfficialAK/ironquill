/* A line must be true when it shows (24 Dec, the owner, from a photo of his great hall: "one of the heroes are saying the
   company is back which isn't true, their in some dungeon"). A feast's news stayed fresh two days and the household told
   it as a homecoming wherever the Company was. CLAIMS are the things a line can say about the guild as it stands (who is
   home and who is out, the wounded, the squads, the sky, the hour, a room, a raid, the masons), each with the test that
   settles it; a view asks falseClaim before a line is chosen and again while its bubble waits and shows (keepTrue).
   Read only: the save is never written, no random number is drawn. A new bank's lines are covered as they are written;
   one that states something new adds its row here (tools/police/talktruth.mjs reads the whole library against these) */
import { GATE, isTrue } from './talkgate.js';
import { awayNames } from './company.js';
import { squadState } from './squads.js';
import { weatherAt } from './realm.js';
import { seasonAt } from './calendar.js';
const DAY = 1800, HOUR = 75;
const hourOf = g => ((g.clock || 0) % DAY)/HOUR;
/* the Company at the hall: its trip at rest there, and somebody of it not away */
export function companyHome(g){ const T = g && g.realm && g.realm.trip; return !T || (T.phase === 'home' && (T.place || 'hall') === 'hall'); }
const squadList = g => ((g && g.squads && g.squads.list) || []);
const out = (g, q) => !['hall', 'mending'].includes(squadState(g, q));
export const squadsHome = g => squadList(g).some(q => !out(g, q)), squadsOut = g => squadList(g).some(q => out(g, q));
const isAway = (g, n) => awayNames(g).includes(n), isHurt = (g, n) => ((g.heroes[n] || {}).injuredUntil || 0) > (g.clock || 0);
const rooms = (g, id) => ((g.rooms || {})[id] || 0) > 0, raids = g => (g.realm && g.realm.raids) || {};
/* the moments whose 'they' are the Company, and a squad's own */
const CO_KIND = /^(road|water|town|street|feast|graid|rift|pursuit|sig|floor|meet|co|epic|hunt|beast|afloat|epic_journey|reunion)\b/, SQ_KIND = /^(squad|order|muster)\b/;
const HOMECOMING = /\b(they|they've|they're|everyone)('re| are|'ve| have)?( all)?( come| came)?( safely)? (back|home)\b|\bcame home\b|\bbrought (it |them )?back\b|baths drawn|hot water|fires up|\bsupper\b.*\bback\b/i;
/* 'who' home: the moment's own people if it names them, else the Company or a squad by its kind */
const whoHome = (g, o) => (o.who && o.who.length) ? o.who.some(n => g.heroes[n] && !isAway(g, n)) : SQ_KIND.test(o.kind || '') ? squadsHome(g) : companyHome(g);
const wx = (g, o) => (o.wx || (weatherAt(g) || {}).k || 'clear'), wet = (g, o) => ['rain', 'storm'].includes(wx(g, o));
const R = (id, re, holds, only) => ({id, re, holds, only});
const HALL = o => (o.where || 'hall') === 'hall';
const ROOM_WORD = {forge: /\b(the|our) forge\b(?! at| in| on)/i, chapel: /\b(the|our) chapel\b(?! at| in| on)/i, infirmary: /\bthe infirmary\b/i, archive: /\bthe archive\b/i, armoury: /\bthe armoury\b/i, trophy: /\bthe trophy hall\b/i, maproom: /\bthe map room\b/i};
export const CLAIMS = [
  R('company home', /\b(the |our )?Company('s| is| are|'ve| has| have)?( all)?( come| came)?( safely)? (back|home)\b(?! soon| by| before| when)|\bCompany (walked|rode) in\b|\bback from (the|a) (feast|raid|hard road|long road)\b/i, (g, o) => o.kind && SQ_KIND.test(o.kind) ? whoHome(g, o) : companyHome(g), HALL),
  R('company away', /quiet without the Company|\bCompany('s| is| are| has| have) (away|out|gone|on the road|still out)\b|if the Company needs anything sent|word from the Company|the Company where they are/i, g => !companyHome(g), HALL),
  R('they are home', HOMECOMING, whoHome, o => HALL(o) && (CO_KIND.test(o.kind || '') || SQ_KIND.test(o.kind || ''))),
  R('they are out', /\bthey'll (come|be) (home|back)\b|\bwhen they('re| are|'ve) (come )?(home|back)\b|\buntil they are home\b/i, (g, o) => !whoHome(g, o), o => HALL(o) && (CO_KIND.test(o.kind || '') || SQ_KIND.test(o.kind || ''))),
  R('a squad home', /\b(a|the|another|that) (captain's )?squad('s| is| has)?( come| came)? (back|home|in)\b|(^|\|)squad's (home|in|back)\b|\byour squad's back\b|\bhave a squad at home\b/i, whoHomeSquad, HALL),
  R('two squads home', /\btwo squads (home|in)\b/i, g => squadList(g).filter(q => !out(g, q)).length > 1, HALL),
  R('a squad out', /\bsquads?( are|'s| is)? (coming in|out (on|again|hunting|keeping)|on the roads?)\b|most of the squads are out|\bwith the squads out\b/i, g => squadsOut(g), HALL),
  R('rain', /\b(it's|it is|still) (raining|pouring|bucketing)\b|\blisten to (that|the) rain\b|\bthis rain\b/i, wet),
  R('snow', /\b(it's|it is|still) snowing\b|\bthis snow\b/i, (g, o) => wx(g, o) === 'snow' || (seasonAt(Math.floor((g.clock || 0)/DAY) + 1) || {}).season === 'winter'),
  R('morning', /^(good )?morning[,.!]|\bgood morning[,.!]/i, g => hourOf(g) >= 4 && hourOf(g) < 12.5),
  R('evening', /^(good )?evening[,.!]|\bgood evening[,.!]/i, g => hourOf(g) >= 16.5 && hourOf(g) < 23),
  R('good night', /^(good ?night|night)[,.!]|\bgood ?night, /i, g => hourOf(g) >= 18 || hourOf(g) < 5),
  R('all roofed', /every building with a roof|the new roof keeps/i, g => ((g.rooms || {}).barracks || 0) > 0 && Object.values(g.rooms || {}).filter(t => t > 0).length >= 8, HALL),
  R('the masons', /\bthe masons are\b|\bthat scaffold(ing)?\b|\bmind the scaffold/i, (g, o) => o.kind === 'site' || !!g.project, HALL),
  R('raiders coming', /\braiders (are )?(coming|on the road)\b|before the raid(ers)?\b|they will be at the gate soon/i, g => !!(raids(g).plan || raids(g).live), HALL),
  ...Object.entries(ROOM_WORD).map(([id, re]) => R('room ' + id, re, g => rooms(g, id) || (g.project || {}).room === id, HALL))];
function whoHomeSquad(g, o){ return o.who && o.who.length ? whoHome(g, o) : squadsHome(g); }
/* what a line says of someone by name: here, gone, hurt */
const NAMED = /\b([A-Z][a-zA-Z'-]*[a-z])(?:'s| is| has| was)( just| finally| still| all)?( come)? (back|home|away|out|gone|mending|laid up|hurt|asleep|in the infirmary)(?=[.!?,]| from| again| at last| on the| in the| tonight| today|$)/g;
/* the id of the first thing a line gets wrong as the guild stands, or null. o: {where, kind (the moment it speaks of), who
   (its people), wx, asleep: names} */
export function falseClaim(text, g, o){ o = o || {}; if (!g || !text) return null; const s = String(text);
  for (const c of CLAIMS) if ((!c.only || c.only(o)) && c.re.test(s) && !c.holds(g, o)) return c.id;
  if (g.heroes) for (const m of s.matchAll(NAMED)){ const n = m[1], w = m[4]; if (!g.heroes[n]) continue;
    if ((w === 'back' || w === 'home') && HALL(o) && isAway(g, n)) return 'named home'; if ((w === 'away' || w === 'gone' || w === 'out') && HALL(o) && !isAway(g, n)) return 'named away';
    if (/mending|laid|hurt|infirmary/.test(w) && !isHurt(g, n)) return 'named hurt'; if (w === 'asleep' && o.asleep && !o.asleep.includes(n)) return 'named asleep'; }
  return null; }
/* what a line claims, true or not (the check's eyes) */
export const claimsOf = (text, o) => CLAIMS.filter(c => (!c.only || c.only(o || {})) && c.re.test(String(text))).map(c => c.id);
GATE.falseClaim = falseClaim;
export { isTrue };
/* a view's bubbles, tested again as they wait and show: the plain ones once, those that claim something every half second;
   one no longer true goes, with the rest of its conversation (b.c) that has not been said */
export function keepTrue(list, g, o){ if (!g || !list.length) return list; let bad = null; const at = (g.clock || 0);
  for (const b of list){ if (b.cl === false) continue; const S = Object.assign({}, o, {kind: b.kind, who: b.whoWas});
    if (b.cl == null){ b.cl = claimsOf(b.text, S).length > 0 || NAMED.test(b.text); NAMED.lastIndex = 0; b.clAt = null; }
    if (b.cl && (b.clAt == null || Math.abs(at - b.clAt) >= .5)){ b.clAt = at; if (falseClaim(b.text, g, S)) (bad || (bad = new Set())).add(b); } }
  if (!bad) return list; const cs = new Set([...bad].map(b => b.c).filter(c => c != null)); return list.filter(b => !bad.has(b) && !(cs.has(b.c) && b.t < 0)); }

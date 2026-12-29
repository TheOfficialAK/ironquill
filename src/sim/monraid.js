/* Monsters at the hall (the user, 24 Dec: "can we sneak in monster raids on the hall?" ... "let's build 1 and 2", "only for
   2 should the company be asked", "and yes wreck rooms and then handicap is given for days or renown is lost if everyone
   is wiped"). 1, the spill-over: a dungeon near the hall that the guild has fought in
   and then left alone for weeks stirs, its monsters gather, then they
   march down the road to the hall with their master last. Clearing it before they set out ends it. The guild's squads,
   guards and whoever is at home hold the hall; the Company is never called. The vault is left alone.
   It shares the guild raids' one plan (sim/vault.js raids.plan, live, protectUntil), so raids never pile up, and the fight
   is sim/run.js MONRAID. State: g.realm.raids.mon {stir, next (the day the longest wait is over), hold (a great beast was here), wreck, n} (absent in an older save: nothing stirring).
   Every die here is on a stream of its own, so the guild raids roll as they did */
import { DAY, HOUR, SITES, siteById, dayNo, blocked, route, powerAt, renownFor, lossFrom, gradeOfLevel, GRADES, floorsOf } from './realm.js';
import { rng, hashSeed } from './rng.js';
import { guildLevel, injured, ROOMS } from './hall.js';
import { bossSpec, siteBosses, epicRoster, settleMonsters } from './monsters.js';
import { famsOf } from './settings.js';
import { rankIndex } from './ranks.js';
import { fixVault, raidRoad, addTrophy, RAID_RENOWN_WINS } from './vault.js';
import { emComes } from './emeritus.js';
import { weigh } from './defence.js';
import { newRaid, raidStep, resolveRaid } from './run.js';
import { wrecksOf } from './wreck.js';
import { gateDay, companyHours } from './gatebeast.js';
import { orderByYou } from './muster.js';
import { callCompanyHome } from './trip.js';
import { takeLoss, winBack, masonsHour, lootHour, stillMending, LOST } from './lostraid.js';
import { the, The } from './words.js';
import { seatDone } from './newseat.js';

export const SPILL = {rank: 'E', from: 30,      // from rank E and this many days into the realm
  quiet: 21, hours: 14,                         // days a dungeon the guild has fought in is left alone before it may stir, how far by road
  gather: 4, march: 2.2,                        // days it gathers (time to go and clear it), days from the first of them out to the gate
  gap: [40, 75], many: 4, sooner: 'C',                       /* (low dungeons, 27 Dec; Alastair, of the fixed 75 days: "is that 75 too long? just wondering for realism") days after one is over before the next stirs: the longest while one dungeon near the hall at most stands neglected, the shortest while `many` or more do, and always the longest before rank `sooner` (gapNow) */
  home: [.5, .36],                              // the horde is a match for this share of the guild's heroes outside the Company, from a young guild to a full one: made for the line that will meet it (sim/defence.js), never for everyone at home (437: half of them, and up to more than all)
  least: 5,                                     // fit heroes outside the Company before anything stirs
  /* (25 Dec, the user: "Yes, stronger hordes") a dungeon's horde grows with every day it is left alone: from the day it may
     first stir to `full`, up to a match for `share` of those heroes, all half the guild can hold, `lv` levels and `lts` lieutenants more and a few more
     heads; little of it for a guild of `young[0]` heroes, the whole from `young[1]`: a lost hall sets a young guild back most. No lieutenant more for a horde under `few` heroes' match: a third leader is too much for a line of nine or ten, whatever it is worth. Before, every horde was made for half the guild however
     long it had been left, and the squads called home were always too many for it */
  old: {full: 56, share: .65, lv: 3, lts: 2, few: 10, heads: 3, young: [10, 45]},
  wait: 12};                                    // days a horde ready to march waits for another raid to be over; then it goes back down
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
export function fixMon(g){ const R = fixVault(g); if (!R) return null; const M = R.mon || (R.mon = {}); if (!M.wreck) M.wreck = {}; if (M.next == null) M.next = 0; if (M.stir === undefined) M.stir = null; return M; }
const roadOf = s => { const p = route(s.node, 'hall'); let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l/95; };
/* the guild's heroes outside the Company fit to stand at the hall: with fewer than this nothing stirs at all, so a new guild is never flattened */
export const spare = g => { const C = new Set(((g.company || {}).members || [])); return Object.entries(g.heroes || {}).filter(([n, h]) => !C.has(n) && !injured(g, h)).length; };
/* only a dungeon the guild has fought in marches on it (the user, 28 Dec: "dungeons should only mark for the hall if left
   alone, BUT we have attacked it before"): a contract inside by the Company, alone or beside a friendly guild, or by a squad,
   won or lost. guild.js settleSite counts every one in st.visits, and always has, so an old save knows too. Another guild's
   visit, a chart or a rumour leaves nothing there, nor does a horde beaten at the gate, which sets st.cleared alone */
export const foughtIn = (g, s) => { const st = ((g.realm || {}).sites || {})[s.id]; return !!st && ((st.visits || 0) > 0 || (st.clears || 0) > 0); };
/* the day it was last disturbed: the guild's last contract there, or its last clear (a horde beaten); no day kept: today */
const lastIn = (g, st) => st.last == null && st.cleared == null ? dayNo(g) : Math.max(st.last || 0, st.cleared || 0);
/* the dungeons that could stir today: fought in by the guild and left alone for weeks since, lasting, on the map and open to the guild (it can always be stopped), near the hall by
   road, about the guild's own level (the north's too, once the seat has moved up there); the one left alone longest first, no dice (26 Dec, the user:
   "Yes, all three"), two alike in their order on the map; the one the last horde came from only when no other may, so
   it is never the same dungeon over and over */
export function mayStir(g){ const day = dayNo(g), gl = guildLevel(g), out = s => ((g.realm.sites || {})[s.id] || {}).out || 0, last = Math.max(1, ...SITES.map(out));
  return SITES.filter(s => { if (s.dyn || s.gone || s.north && !seatDone(g) || !s.node || !foughtIn(g, s)) return false; const st = (g.realm.sites || {})[s.id]; if (st.state !== 'charted' || day - lastIn(g, st) < SPILL.quiet) return false;
    if (s.level < gl*.7 - 4 || s.level > gl + 6 || blocked(g, s)) return false; const h = roadOf(s); return h > 0 && h <= SPILL.hours && !!bossSpec(s); }).sort((a, b) => (out(a) === last) - (out(b) === last) || leftFor(g, b, day) - leftFor(g, a, day)); }
/* how long a dungeon has been left alone: since the guild was last inside, since it was last cleared, or since its last horde
   walked out of it. While it stirs, a squad beaten in there does not start the count again (S.last: the day as it began) */
export const leftFor = (g, s, day) => { const st = (g.realm.sites || {})[s.id] || {}, d = day == null ? dayNo(g) : day, S = ((g.realm.raids || {}).mon || {}).stir; return Math.max(0, d - Math.max(S && S.site === s.id && S.last != null ? S.last : lastIn(g, st), st.out || 0)); };
/* the days between two hordes as the country stands today, no dice: every dungeon near the hall that stands neglected beyond
   the first brings the next one sooner, and clearing them puts it off again, up to the very day. A young guild, before
   rank C, is given the longest whatever it leaves, and a small one the longer: it cannot be everywhere */
export function gapNow(g, n = mayStir(g).length){ const [lo, hi] = SPILL.gap; if (rankIndex(g.realm.rank || 'F') < rankIndex(SPILL.sooner)) return hi; return Math.round(hi - (hi - lo)*Math.max(0, Math.min(1, (n - 1)/(SPILL.many - 1)))*grown(Object.keys(g.heroes || {}).length)); }
/* the horde that would walk out of it on that day (no dice: only the days, and the size and level of the guild) */
const grown = n => Math.max(0, Math.min(1, (n - SPILL.old.young[0])/(SPILL.old.young[1] - SPILL.old.young[0])));
export function hordeOf(g, s, day){ const gl = guildLevel(g), n = Object.keys(g.heroes || {}).length, out = n - Math.min(n, ((g.company || {}).members || []).length), O = SPILL.old, c = v => Math.max(0, Math.min(1, v)), days = leftFor(g, s, day);
  const big = grown(n), a = c((days - SPILL.quiet)/(O.full - SPILL.quiet))*big, home = SPILL.home[0] + (SPILL.home[1] - SPILL.home[0])*big, E = Math.max(2.5, out*(home + a*(O.share - home))), lv = Math.max(s.level, gl) + Math.round(a*O.lv), more = E < O.few ? 0 : Math.round(a*O.lts), base = 15 + 2*s.grade + a*O.heads, heads = base + Math.max(2.5, out*home)/2, w = (.6 + .1*c((E - 2.5)/5.5))*Math.sqrt((base + E/2)/heads);      /* (w: its rank and file make room for leaders who come with their whole dungeon strength, more so against a young guild, which meets its master alone, then with one lieutenant. A horde grown by neglect is tougher for its strength, not more of them. match: what the Steward reckons with; a whole master weighs more on a few heroes than on many, by fights played out both ways) */
  return {grade: s.grade, lv, heads: Math.round(heads), lts: (s.grade >= 6 ? 3 : E < 4 ? 0 : E < 8 ? 1 : 2) + more, more, days, k: (.86 + .08*E)*w, hit: (1.24 + .073*E)*w, match: E*(1 + .5*c((8 - E)/4.5))*powerAt(lv)/powerAt(gl), master: bossSpec(s).name}; }
/* the Steward's reckoning days ahead: everyone he could bring home (the Company too, once you have called it) against the
   horde as it will be the day it sets out, in a hundred (null: nothing is stirring) */
export function stirRead(g){ const S = ((g.realm.raids || {}).mon || {}).stir, s = S && siteById(S.site); if (!s) return null; const H = hordeOf(g, s, Math.floor(S.at/DAY)), C = new Set(S.co ? [] : ((g.company || {}).members || []));
  const held = new Set((g.charter || {}).callSquads === false ? ((g.squads || {}).list || []).filter(orderByYou).flatMap(q => q.members) : []);
  return {H, now: Math.round(100*weigh(g, Object.keys(g.heroes).filter(n => !C.has(n) && !held.has(n)))/monNeed(g, {horde: H}))}; }
const clearedSince = (g, S) => { const st = (g.realm.sites || {})[S.site]; return !!st && st.cleared != null && st.cleared >= S.day; };
/* the dungeon's own sheet while it stirs or its monsters are out (null otherwise) */
export function stirLine(g, s){ const R = (g.realm || {}).raids || {}, S = (R.mon || {}).stir; if (!S || S.site !== s.id) return null; const h = Math.ceil((S.at - (g.clock || 0))/HOUR);
  return `${h > 0 ? `Its monsters are gathering at the mouth and will march on «G»'s hall in about ${h >= 36 ? Math.round(h/24) + ' days' : h + ' hours'}. Clear it first and nothing comes. Lose the hall to them and it costs rooms, renown and pieces from the stash.` : 'Its monsters are ready to march on «G»\'s hall. Clear it now and nothing comes.'}`; }
/* the Steward's plain word on it, days ahead: enough at home, or not, and what can still be done */
/* fights played out both ways (25 Dec): a hundred in a hundred is a comfortable win, about sixty the toss of a coin */
export const SHORT = 65, SLIM = 50;      // under these many in a hundred the hall may not hold, and would very likely fall
export function reckon(g){ const Q = stirRead(g); if (!Q) return ''; const S = g.realm.raids.mon.stir, H = Q.H, old = H.days < SPILL.quiet ? 'Its horde is no bigger than most.' : `It has been left alone for ${H.days} days since «G» last fought in it${H.more ? `, so they are more and tougher than most, with ${H.lts > 1 ? H.lts + ' lieutenants' : 'a lieutenant'} beside ${H.master}` : ''}.`;
  return `${old} ${Q.now >= SHORT ? S.co ? 'With the Company home the Steward can hold the hall.' : 'The Steward can gather enough heroes to hold the hall without the Company.' : `The Steward warns that ${S.co ? 'even with the Company home' : 'everyone he can gather'} ${Q.now < SLIM ? 'will not' : 'may not'} be enough. Clear it in time${S.co ? '' : ', or call the Company home'}.`}`; }
/* the Company called home for a horde: only by your own hand, while it can still be there in time (null: nothing to
   offer). Offered when the Steward finds the hall short; never a card, never answered for you */
export function hordeAsk(g){ const R = (g.realm || {}).raids || {}, P = R.plan && R.plan.mon && !R.plan.beast ? R.plan : null, S = P ? null : (R.mon || {}).stir; if (!P && !S || (P || S).co || P && P.horde.days == null) return null;
  const now = P ? P.read && P.read.now : (stirRead(g) || {}).now, by = P ? P.at : S.at + SPILL.march*DAY, h = companyHours(g); if (now == null || now >= SHORT || (g.clock || 0) + (h || 0)*HOUR > by) return null;
  return {on: P || S, P, by, h, away: h != null, now}; }
export function callForHorde(g){ const Q = hordeAsk(g); if (!Q) return false; Q.on.co = true; callCompanyHome(g, Q.by); if (Q.P){ const A = Q.P.read, C = ((g.company || {}).members || []); A.coAdd = Math.round(100*weigh(g, C, true)/monNeed(g, Q.P)); A.now += A.coAdd; }
  feed(g, `${Q.away ? 'You call the Company home' : 'The Company stays at the hall'} to meet the horde ${Q.P ? 'on the road' : `gathering at ${the(siteById(Q.on.site).name)}`}.`, {good: true}); return true; }
/* every hour (from sim/vault.js raidHour, before the guild raids' own dice): the masons, a stirring dungeon, the next one */
export function monHour(g, hr){
  const R = fixVault(g), M = fixMon(g), t = g.clock || 0;
  masonsHour(g); lootHour(g);      /* (a lost raid's bills, sim/lostraid.js) */
  for (const [id, w] of Object.entries(M.wreck)) if (t >= w.until){ delete M.wreck[id]; feed(g, `The masons have finished: the ${ROOMS[id].name} is whole again.`, {good: true}); }
  const S = M.stir;
  if (S){ const s = siteById(S.site);
    if (!s || s.gone){ M.stir = null; return; }
    if (!foughtIn(g, s)){ if (S.co) delete g.realm.coCall; for (const q of ((g.squads || {}).list || [])) if (q.trip && q.trip.stir != null && q.trip.site === s.id) delete q.trip.stir;      /* (an older save's: it gathered before a dungeon had to be fought in. A squad on its way there goes on to an ordinary contract) */
      M.stir = null; M.next = t + SPILL.gap[1]*DAY; feed(g, `${The(s.name)} has gone quiet again. «G» has never fought in there, so its monsters have no score to settle and will not march on the hall.`, {good: true, site: s.id}); return; }
    if (clearedSince(g, S)){ if (S.co) delete g.realm.coCall; M.stir = null; M.next = t + SPILL.gap[1]*DAY; feed(g, `${The(s.name)} is cleared, and what was gathering there is scattered. Nothing will march on the hall from it.`, {good: true, site: s.id}); return; }
    if (t < S.at) return;
    if (R.plan || R.live || t < (R.protectUntil || 0)){ if (t > S.at + SPILL.wait*DAY){ M.stir = null; M.next = t + SPILL.gap[1]*DAY; feed(g, `${The(s.name)} has gone quiet again: what was gathering there went back down into the dark.`, {site: s.id}); } return; }
    monMarch(g, s); return; }
  if (stillMending(g)) return;      /* (nothing new comes while the masons are at a lost raid's rooms) */
  if (hr % 24 === 9 && !R.plan && !R.live && t >= (R.protectUntil || 0) && gateDay(g)) return;      // a great beast turning on the hall (sim/gatebeast.js)
  if (hr % 24 !== 7 || t < (M.hold || 0) || t < M.next - (SPILL.gap[1] - gapNow(g))*DAY || rankIndex(g.realm.rank || 'F') < rankIndex(SPILL.rank) || dayNo(g) < SPILL.from || R.plan || R.live || spare(g) < SPILL.least) return;
  const s = mayStir(g)[0]; if (!s) return; const r = rng(hashSeed('spill', dayNo(g), g.realm.seed));
  M.stir = {site: s.id, name: the(s.name), day: dayNo(g), last: lastIn(g, g.realm.sites[s.id]), from: t, at: t + SPILL.gather*DAY + r.int(0, 12)*HOUR};
  feed(g, `${The(s.name)} is stirring. «G» has fought in there before and left it alone for weeks since, and its monsters are gathering at the mouth. Clear it in the next ${SPILL.gather} days or they will march on «G»'s hall. ${reckon(g)}`, {bad: true, site: s.id}); }
/* they set out: the raid's plan, down the real road from the dungeon to the gate */
export function monMarch(g, s){
  const R = fixVault(g), M = fixMon(g), t = g.clock || 0, H = hordeOf(g, s), co = M.stir && M.stir.co, st = g.realm.sites[s.id];
  M.stir = null; M.n = (M.n || 0) + 1; if (st) st.out = dayNo(g);      /* (its days alone are counted afresh from here) */
  const P = R.plan = {mon: true, harsh: true, by: 'mon', site: s.id, name: `The horde from ${the(s.name)}`, cols: ['#8fae5a', '#3c4a2a'], at: t + SPILL.march*DAY, seen: t, tries: 0, horde: H};
  if (co){ P.co = true; callCompanyHome(g, P.at); }
  raidRoad(g, {home: s.node}, P);
  emComes(g, 'raid', P.name.replace(/^The/, 'the'), feed, 'monster', P.at);
  feed(g, `They are out! A horde from ${the(s.name)} marches on «G»'s hall, and ${H.master} walks behind it${H.more ? ` with ${H.lts} lieutenants, grown bold in ${H.days} days left alone` : ''}. ${co ? 'The Company is coming home to meet it, as you asked' : 'The hall must be held by those who can be home, and the Company comes only if you call it'}. Lose it, and rooms are wrecked, pieces from the stash dragged off and renown lost.`, {bad: true, col: P.cols[0], site: s.id});
  return P; }
/* the fight's own part of the inputs (sim/run.js monSetup) */
export function monInputs(P, seed){ const s = siteById(P.site), H = P.horde, sp = bossSpec(s), ro = epicRoster(famsOf(s), s.grade, seed);
  return {name: P.name, site: s.id, grade: H.grade, lv: H.lv, heads: H.heads, lts: H.lts, more: H.more, k: H.k, hit: H.hit, list: ro.list, master: sp, ...leadsOf(s, H.lts)}; }
/* its lieutenants, as its own floors have them (sim/trip.js contractOpts), the deepest first; past the floors it has, more of their kind */
function leadsOf(s, n){ const NF = floorsOf(s), k = rng(hashSeed(s.id, 'lts', 0))() < .5 ? ['gravecaller', 'sentinel'] : ['sentinel', 'gravecaller'], m = Math.max(n, NF - 1);
  const L = siteBosses(s, Array.from({length: m}, (_, i) => k[i % 2])).lts.map((q, i) => Object.assign(q, {at: Math.min(i, NF - 2)})); return {floors: NF, leads: L.slice(0, Math.max(1, NF - 1)).reverse().concat(L.slice(Math.max(1, NF - 1))).slice(0, n)}; }
/* ---------------------------------------------------------------- the Steward's reading: strength against strength, no fight
   played (a horde is made to match a number of heroes of the guild's own level, so it is weighed, not guessed, against what
   the defenders are worth, sim/defence.js weigh) */
export function monNeed(g, P){ return P.horde.match*powerAt(guildLevel(g)); }
/* ---------------------------------------------------------------- the result worked out ahead, a slice a frame
   A raid's end is fixed by its inputs, but playing one through at once holds a phone still for seconds. A raid on the hall,
   monsters, a guild or the Cult (sim/vault.js startRaid; the last two since 27 Dec), begins without its result (R.live.pend) and it is worked out in slices while the raid plays (main.js, ms a frame);
   whoever needs it sooner (the app closed, time away) has the rest at once. The same steps either way. A save holds
   no half-played raid: loaded in the middle of one it is behind the clock (monBehind), and main.js brings it up to now a
   slice a frame (any: a slice may end behind the raid) before the clock moves on */
let JOB = null;
const jobOf = L => JOB && JOB.L === L.start && JOB.seed === L.inputs.seed ? JOB : null;
export function monBehind(g){ const L = ((g.realm || {}).raids || {}).live, J = L && L.pend && jobOf(L); return !!(L && L.pend) && !(J && J.run.t > (g.clock || 0) - L.start); }
/* each wave as it comes, for the view to see it up the road beforehand (view/raidroad.js): when, who, and where they start; read only */
export function noteWave(run, came){ const n = run.raid.waveNo || 0; if (n > came.length) came.push({no: n, t: run.t, foes: run.foes.filter(f => f.no === n).map(f => ({f, x: f.x, y: f.y}))}); }
export const wavesAhead = L => { const J = L && jobOf(L); return J ? {came: J.came, t: J.run.t} : null; };
export function monPrep(g, ms, any){
  const L = ((g.realm || {}).raids || {}).live; if (!L || !L.pend){ JOB = null; return true; }
  if (!jobOf(L)) JOB = {L: L.start, seed: L.inputs.seed, run: newRaid(L.inputs), n: 0, came: []};
  const end = ms === Infinity ? Infinity : performance.now() + ms, now = (g.clock || 0) - L.start; while (!JOB.run.result && JOB.n++ < 30000){ raidStep(JOB.run); noteWave(JOB.run, JOB.came); if (end !== Infinity && (any || JOB.run.t > now) && performance.now() > end) break; }      // (never behind the raid itself: over when it is over, on any machine)
  if (!JOB.run.result && JOB.n < 30000) return false;
  L.result = JOB.run.result || resolveRaid(L.inputs).result;      /* (a raid out of steps is closed there) */ L.end = L.start + L.result.time + 2; delete L.pend; JOB = null; return true; }
/* ---------------------------------------------------------------- what is left after */
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
/* rooms wrecked: the masons take them one after another, the costliest the longest (k: a lost raid's take them longer, all of them together LOST.most days at the most) */
export function wreckRooms(g, ids, k){ const M = fixMon(g), t = g.clock || 0; let at = t; if (k){ const all = ids.reduce((a, id) => a + (ROOMS[id] ? (1 + .35*((g.rooms || {})[id] || 1))*k : 0), 0); if (k > 1 && all > LOST.most) k *= LOST.most/all; } for (const id of ids){ if (!ROOMS[id]) continue; at = Math.max(at, t) + (1 + .35*((g.rooms || {})[id] || 1))*(k || 1)*DAY; M.wreck[id] = {at: t, until: at}; } return at; }
/* the raid over: out is the raid's record (sim/vault.js settleRaid), its heroes already seen to there */
export function settleMon(g, L, out){
  const res = L.result, RL = g.realm, M = fixMon(g), s = siteById(L.site), gr = gradeOfLevel(guildLevel(g)), t = g.clock || 0, r = rng(hashSeed('monend', L.start | 0, RL.seed)), where = s ? the(s.name) : 'the dark';
  settleMonsters(g, {seed: L.start | 0, result: {monsters: {slain: res.slain || [], seen: [...new Set((res.slain || []).map(q => q.key))]}}}, (text, good) => feed(g, text, {good: !!good}), () => {});      // the dead count for the Bestiary as any contract's do
  M.next = t + SPILL.gap[1]*DAY; out.mon = true; out.site = L.site; out.wrecked = res.wrecked || []; out.wiped = !!res.wiped;
  const lost = !res.won && L.harsh, until = out.wrecked.length ? wreckRooms(g, out.wrecked, lost ? LOST.days : 1) : 0, rooms = list(out.wrecked.map(id => `the ${ROOMS[id].name}`)), days = Math.max(1, Math.round((until - t)/DAY));
  if (res.won){
    out.renown = gr*gr; RL.renown += out.renown;      // a little: it was their own doorstep
    const hung = s && !(g.trophies || []).some(q => q.site === s.id); if (s){ addTrophy(g, s); const st = RL.sites[s.id]; if (st){ st.cleared = dayNo(g); st.fill = null; } winBack(g, s.id, 'The guild\'s scouts'); }      // (its dungeon stands empty now, and fills again in its own time)
    const k = 1 + gr*.5, got = {scrap: Math.round(r.range(8, 14)*k), dust: Math.round(r.range(4, 8)*k), essence: Math.round(r.range(0, 1.4)*gr), ember: gr >= 5 && r() < .35 ? 1 : 0};
    for (const [m, n] of Object.entries(got)) if (n) g.materials[m] = (g.materials[m] || 0) + n; out.mats = got;
    feed(g, `The hall held! The horde from ${where} is broken at our own gate and its master is dead: ${hung ? 'its head for the trophy hall, ' : ''}${list(Object.entries(got).filter(([, n]) => n).map(([m, n]) => `${n} ${m}`))} from the dead, +${out.renown} renown.${rooms ? ` They wrecked ${rooms} first: the masons need ${days} day${days === 1 ? '' : 's'}.` : ''}`, {good: true, col: L.cols[0], replay: L.start, site: L.site});
  } else {
    let after = ' The treasure room was never touched.'; if (!lost && out.wiped){ out.renown = lossFrom(RL.renown, RL.rank, Math.round(Math.min(RL.renown*.03, RAID_RENOWN_WINS*renownFor({grade: gr, floors: 1}, {won: true, floors: 1})) + 2*gr*gr)); RL.renown -= out.renown; }      /* (never below what the present rank needs, as a lost dungeon: realm.js lossFrom) */
    if (!lost && out.renown) after = ` -${out.renown} renown.${after}`; let more = ''; if (lost) [after, more] = takeLoss(g, out, gr, s);
    feed(g, `${out.wiped ? `Everyone who stood for the hall went down. The horde from ${where} did as it pleased and left` : `The horde from ${where} could not be broken, and left when it had had enough`}.${rooms ? ` ${The(rooms)} ${out.wrecked.length > 1 ? 'are' : 'is'} wrecked and no use until the masons have done, about ${days} day${days === 1 ? '' : 's'}.` : ''}${after}`, {bad: true, col: L.cols[0], replay: L.start, site: L.site}); if (more) feed(g, more, {bad: true, site: L.site});
  }
  return out; }
export const MON_TIPS = {
  hordeCall: {title: 'Calling the Company home', what: 'The Steward finds that the heroes he can gather may not hold the hall against this horde.', forWhat: 'With the Company beside them the defence is far stronger. It drops what it was bound for and stays until the raid is over.',
    how: 'Press it while the Company can still be home in time. Nobody presses it for you: leave it, and the Company carries on. Clearing the dungeon before they set out ends it too.', page: 'monsterraids'},
  monStir: {title: 'A dungeon stirring', what: 'A dungeon near the hall that your guild has fought in and then left alone for weeks: its monsters are gathering to march on the hall.', forWhat: 'A warning, days ahead. Clear it before they set out and nothing comes. The longer it was left alone, the more they are, the tougher, and the more lieutenants walk with their master.',
    how: 'Only a dungeon your Company or a squad has fought in, won or lost, ever stirs; one you have never entered leaves the hall alone. From rank E, one within a day\'s road that nobody of yours has been back to for three weeks may stir, the one left longest first. At eight weeks its horde is as big as it gets. The warning stays on every screen until it is seen to: tap it to send a squad, or send the Company, or keep the near ones cleared: one horde comes at a time, with ten or eleven weeks between them while you keep up with them, and under six when a big guild leaves several to themselves. Its sheet says whether the Steward can gather enough to hold the hall.', page: 'monsterraids'},
  horde: {title: 'A horde on the march', what: 'The monsters of a dungeon you fought in and left alone, on the road to the hall, their master and lieutenants among them, with every move they have in their own dungeon.', forWhat: 'They come to wreck rooms, never for the gold. Beat them for trophies, materials and a little renown; the dungeon then stands cleared. Lose, and they drag loose pieces from the stash home with them.',
    how: 'Tap them on the realm map to see where they are. The Steward calls home just enough squads; heroes at home and the guards turn out by themselves. When that may not be enough he says so, and the horde\'s card lets you call the Company home. Nobody calls it for you.', page: 'monsterraids'},
  wrecked: {title: 'A wrecked room', what: 'A room of the hall torn up by monsters. It gives nothing until the masons have it whole again.', forWhat: 'Its tier, its work and its people are safe. Work under way there waits and then goes on.',
    how: 'The masons mend wrecked rooms one after another by themselves, a higher tier taking longer. After a raid the hall lost they take twice as long and ask to be paid. The room\'s sheet says how many days are left.', page: 'monsterraids'}};

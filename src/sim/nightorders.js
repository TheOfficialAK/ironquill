/* Orders for the night (the user, 28 Dec: "i just login watch them fights dungeon or 2, build some stuff hire some folks
   then switch off"; of the ideas put to him he took this one first). Before he puts the phone away he may tell the guild what
   to go after while he is gone, one thing for three days of the realm, which is about a day away (sim/awaytime.js):
     deep    every squad takes the hardest dungeon it knows its way round, Deathmark dungeons too: better gold and finds, and
             the weaker or worse equipped are turned back, some of them gravely hurt
     one     one dungeon he names: the strongest squad goes, and if it is beaten the next strongest, until it is cleared
     build   three squads stay home and lend their hands to the room being raised; they earn nothing meanwhile
     rest    every squad stays home: the hurt mend sooner, the strained calm down, the fit drill; nothing comes in
   Never asked for: with no order the guild goes on as it always did, and the Steward never gives one himself; he only
   marks the one he would give and says why (nightPick). It covers only
   the squads left to the Steward: one with an order of its own keeps it (sim/muster.js orderOf), the Company, its next stop,
   the build queue and the hall's defence are never touched, and a squad called home for a raid comes home. One at a time, given
   and taken back with a tap; squads already out finish what they set out for.
   What comes of it is decided by who went, never drawn: a squad on a night's order is weighed floor by floor by its levels,
   gear, skills, seats and what it knows of the masters (away.js gs.sure), so the read on the sheet beforehand is the same
   reckoning. It is the same hour by hour whether he watches or is away (squads.js squadsHour).
   The climb is kept: a night's dungeon pays the renown and teaches the XP of the squad's ordinary contract (payK); gold and
   finds are the dungeon's own. State g.realm.night = {n, on, last}; none in an older save. `last` is what came of the last
   one, with its own copy of each run's figures (run cards are thinned out): the sheet, Since you left and the reel read it. */
import { HOUR, DAY, SITES, siteById, siteLevel, blocked, GRADES, dayNo, renownFor, provingSite, xpUnit, xpShare } from './realm.js';
import { hashSeed } from './rng.js';
import { fixSquads, squadLv, healedParty, withCompany, squadNearest } from './squads.js';
import { strength as power } from './callsquads.js';
import { injured, ROOMS, buildSpeed } from './hall.js';
import { startOf } from './guild.js';
import { contractOpts } from './trip.js';
import { resolveContract } from './away.js';
import { captainK, NIGHT_HANDS, nightHands } from './muster.js';
import { seats } from './classes.js';
import { gearFor } from './items.js';
import { powerAt } from './realm.js';
import { isRift } from './rifts.js';
import { nextStop } from './company.js';
import { arcSites } from './arcs.js';
import { questSites } from './life.js';
import { lootOf } from './wreck.js';
import { runById } from './runcards.js';
import { the, The } from './words.js';

/* bar: how much of a plain win must be left at the end to come through; plain: enough to call it safe; reach: levels above its own */
export const NIGHT = {days: 3, bar: .7, plain: .8, reach: 3, targets: 4, mend: .25, calm: .01, gear: .8, wait: 12};
export const NIGHTS = {
  deep: {word: 'GO DEEP', say: 'go deep', line: 'Every squad takes the hardest dungeon it knows, Deathmark ones too.', gain: 'Better gold and finds.', cost: 'The weak are turned back, and some come home badly hurt.'},
  one: {word: 'CLEAR ONE DUNGEON', say: 'clear one dungeon', line: 'The strongest squad goes. If it is beaten, the next strongest does.', gain: 'The one thing you want done.', cost: 'Your best squads are tied up with it.'},
  build: {word: 'ALL HANDS TO THE BUILDING', say: 'help with the building', line: 'Three squads stay home and work on the room being raised.', gain: 'It stands days sooner.', cost: 'Those three bring nothing in.'},
  rest: {word: 'REST AND DRILL', say: 'rest and drill', line: 'Every squad stays home.', gain: 'The hurt mend sooner, the strained calm down, the fit train.', cost: 'No squad brings anything in.'}};
export const NIGHT_KEYS = Object.keys(NIGHTS);
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const now = g => g.clock || 0;

export function fixNight(g){ const R = g && g.realm; if (!R) return null; const N = R.night && typeof R.night === 'object' ? R.night : (R.night = {n: 0, on: null, last: null}); if (N.on && !NIGHTS[N.on.k]) N.on = null; return N; }
/* the order as it stands, or null; one whose time is up waits only for its squads to come out */
export const nightOn = g => { const N = g && g.realm && g.realm.night; return N && N.on && !N.on.over ? N.on : null; };
export const nightLast = g => (g && g.realm && g.realm.night && g.realm.night.last) || null;
/* the squads it covers, and those that keep an order of their own */
export const covered = g => fixSquads(g).list.filter(q => !q.order);
export const keepers = g => fixSquads(g).list.filter(q => q.order);

/* ------------------------------------------------------------------ where they may be sent */
const companyAt = g => { const T = g.realm.trip, N = nextStop(g); return new Set([T && T.site, N && N.place].filter(Boolean)); };
const seen = (g, s) => ((g.realm.sites[s.id] || {}).clears || 0) > 0;
/* never a story's or a quest's dungeon, nor one that proves the guild for its next rank: those are the Company's to win */
const keptBack = g => { const P = new Set(); for (let i = 1; i < GRADES.length; i++){ const p = provingSite(i); if (p && !seen(g, p)) P.add(p.id); } for (const s of [...arcSites(g), ...questSites(g)]) P.add(s && s.id || s); return P; };
const open = (g, s) => !s.gone && !s.quest && !isRift(s) && !blocked(g, s);
const taken = (g, but) => new Set(fixSquads(g).list.filter(q => q !== but && q.trip && q.trip.site && !q.trip.settled).map(q => q.trip.site));
/* the hardest dungeon this squad knows: one the guild has cleared before, a little above its own level at most, not one that has
   already turned it back tonight */
export function deepSite(g, q, also){ const lv = squadLv(g, q), T = also || taken(g, q), C = companyAt(g), K = keptBack(g), on = (g.realm.night || {}).on, no = new Set(((on && on.runs) || []).filter(r => r.squad === q.id && !r.won).map(r => r.site));
  return SITES.filter(s => open(g, s) && seen(g, s) && siteLevel(g, s) <= lv + NIGHT.reach && !T.has(s.id) && !C.has(s.id) && !K.has(s.id) && !no.has(s.id)).sort((a, b) => siteLevel(g, b) - siteLevel(g, a) || (a.id < b.id ? -1 : 1))[0] || null; }
/* the few dungeons put to him: one about to march on the hall, one that holds what was dragged off, the hardest the guild has
   never cleared, then the hardest it has */
export function targets(g){ const L = covered(g); if (!L.length) return []; const best = Math.max(...L.map(q => squadLv(g, q))), C = companyAt(g), K = keptBack(g), out = [], add = (s, why, tip) => { if (s && open(g, s) && !C.has(s.id) && !out.some(o => o.site.id === s.id) && out.length < NIGHT.targets) out.push({site: s, why, tip}); };
  const S = (((g.realm.raids || {}).mon) || {}).stir; if (S) add(siteById(S.site), 'gathering a horde against the hall', 'monStir');
  for (const x of lootOf(g)) add(siteById(x.site), 'holds what a horde took from the stash', 'hordeLoot');
  const fit = SITES.filter(s => open(g, s) && !K.has(s.id) && !C.has(s.id) && siteLevel(g, s) <= best + 2).sort((a, b) => siteLevel(g, b) - siteLevel(g, a) || (a.id < b.id ? -1 : 1));
  add(fit.find(s => !seen(g, s)), 'never cleared by the guild', 'firstClear'); for (const s of fit) if (seen(g, s) && !out.some(o => o.site.grade === s.grade && seen(g, o.site))) add(s, 'cleared before', 'clears');
  return out; }

/* ------------------------------------------------------------------ how a squad would fare: the settling's own reckoning */
let KNOW = {};      /* (what the heroes know of the masters, as the hour last had it: main.js know) */
const READS = new Map();
export function nightRead(g, q, s){ const key = `${q.id}|${s.id}|${Math.floor(now(g)/HOUR)}|${q.members.join()}|${q.members.map(n => { const h = g.heroes[n]; return h ? h.lv + ':' + (injured(g, h) ? 1 : 0) : ''; }).join()}|${(g.charter || {}).temperament}`;
  const R0 = READS.get(key); if (R0 && R0.g === g) return R0.r; if (READS.size > 200) READS.clear();
  const wc = withCompany(g), names = healedParty(g, q, q.members.filter(n => g.heroes[n] && !wc.has(n))); let r = null;
  if (names.length >= 2){ const opts = contractOpts(g, s, 0, true), gs = startOf(g, s, names); gs.mods = null; gs.squad = 1; gs.captK = captainK(g, q); gs.sideK = .01; gs.sure = NIGHT.bar; opts.monsters = opts.monsters && Object.assign({}, opts.monsters, {champ: null});
    const res = resolveContract(gs, opts, hashSeed('nightread', q.id, s.id), JSON.parse(JSON.stringify(KNOW))).result, H = names.map(n => g.heroes[n]), st = seats(H.map(h => h.cls)), L = siteLevel(g, s), lv = squadLv(g, q), lacks = [];
    const kit = H.reduce((a, h) => a + (gearFor(h, 'dmg') + gearFor(h, 'tough'))/2, 0)/H.length/(powerAt(L)*.82);
    if (!st.healer) lacks.push('nobody who heals'); if (!st.front) lacks.push('nobody to stand in front'); if (lv < L - 1) lacks.push(`below the dungeon's level`); if (kit < NIGHT.gear) lacks.push('gear too poor for it');
    r = {won: !!res.won, k: res.won ? res.sure >= NIGHT.plain ? 'good' : 'close' : 'back', lacks}; }
  READS.set(key, {g, r}); return r; }
export const READ_WORD = {good: 'up to it', close: 'a close thing', back: 'likely turned back'};

/* ------------------------------------------------------------------ given and taken back */
/* why an order cannot be given now, or null */
export function nightWhy(g, k){ const L = covered(g), all = fixSquads(g).list.length;
  if (!all) return 'The guild has no squads yet: heroes on party duty form one by themselves.'; if (!L.length) return 'Every squad keeps an order of yours. Leave one to the Steward on the Muster board.';
  if (k === 'build' && !g.project) return 'No room is being raised.'; if (k === 'one' && !targets(g).length) return 'No dungeon within reach needs clearing.'; return null; }
/* the three that lend their hands: the least of them, so the best still earn */
const handsOf = g => covered(g).slice().sort((a, b) => squadLv(g, a) - squadLv(g, b) || a.id - b.id).slice(0, NIGHT_HANDS.squads).map(q => q.id);
const base = g => ({hurt: covered(g).flatMap(q => q.members).filter(n => g.heroes[n] && injured(g, g.heroes[n])), lv: Object.fromEntries(covered(g).flatMap(q => q.members).filter(n => g.heroes[n]).map(n => [n, g.heroes[n].lv || 1])),
  proj: g.project ? {room: g.project.room, tier: g.project.tier, done: g.project.done, days: g.project.days} : null});
export function giveNight(g, k, site){ const N = fixNight(g), why = NIGHTS[k] ? nightWhy(g, k) : 'There is no such order.'; if (why) return why; const O = N.on, s = k === 'one' ? siteById(site) : null;
  if (k === 'one' && (!s || !open(g, s))) return 'That dungeon cannot be entered now.';
  if (O && O.over && O.k === k && (O.site || null) === (s ? s.id : null) && now(g) < O.until && !O.met){ delete O.over; delete O.back; spread(g); return null; }      /* (the same one again before its time was up: it goes on as it was) */
  if (O && O.runs.length) close(g, N, O);
  N.on = {id: ++N.n, k, at: now(g), until: now(g) + NIGHT.days*DAY, runs: [], b: base(g)}; if (s){ N.on.site = s.id; N.on.c0 = (g.realm.sites[s.id] || {}).clears || 0; } if (k === 'build') N.on.sq = handsOf(g); spread(g);
  feed(g, `Orders for the night: ${k === 'one' ? `clear ${the(s.name)}` : NIGHTS[k].say}.`, {good: true, night: N.on.id}); return null; }
/* taken back: nobody new sets out for it; those out finish and come home, and what they did still counts */
export function nightBack(g){ const O = nightOn(g); if (!O) return null; const out = outFor(g, O).length;
  return {why: null, say: out ? `${out === 1 ? 'The squad already out finishes and comes' : 'The squads already out finish and come'} home as usual. Nobody new sets out for it.` : 'The guild goes on as it did before.', go: () => { const N = fixNight(g), Q = N.on; if (!Q || Q.over) return 'That order is over.'; Q.over = 1; Q.back = 1; spread(g);
    if (!Q.runs.length && !outFor(g, Q).length){ N.on = null; g.realm.feed = g.realm.feed.filter(f => f.night !== Q.id); } return null; }}; }
const outFor = (g, O) => fixSquads(g).list.filter(q => q.trip && q.trip.night === O.id && !q.trip.settled);

/* who goes for the one dungeon: the strongest it has not yet turned back, waiting half a day for a better one on its way home */
function chosen(g, O){ if (outFor(g, O).length) return null; const no = new Set(O.runs.filter(r => !r.won).map(r => r.squad)), t = now(g), at = q => q.trip ? q.trip.end : q.readyAt || 0;
  const L = covered(g).filter(q => !no.has(q.id) && !q.raidCall && !q.resting).map(q => ({q, at: at(q), p: power(g, q.members.filter(n => g.heroes[n]))})); if (!L.length) return null;
  const first = Math.min(...L.map(z => z.at)), near = L.filter(z => z.at <= Math.max(t, first) + NIGHT.wait*HOUR); return near.sort((a, b) => b.p - a.p || a.q.id - b.q.id)[0].q; }
/* each covered squad's part in it (q.night, read by muster.js orderOf) */
function spread(g){ const O = nightOn(g), L = fixSquads(g).list, one = O && O.k === 'one' ? chosen(g, O) : null;
  for (const q of L){ const k = !O || q.order ? null : O.k === 'one' ? (q === one ? 'one' : null) : O.k === 'build' ? (g.project && O.sq.includes(q.id) ? 'build' : null) : O.k; if (k) q.night = k; else delete q.night; } }
/* where a squad on the night's order goes, with what it is paid by; null: it takes its ordinary work */
export function nightTrip(g, q){ const O = nightOn(g); if (!O || q.night !== 'deep' && q.night !== 'one') return null; const s = q.night === 'one' ? siteById(O.site) : deepSite(g, q); if (!s || !open(g, s) || companyAt(g).has(s.id) || taken(g, q).has(s.id)) return null; return {site: s, night: O.id}; }
/* a night's dungeon pays the renown and the XP of the squad's ordinary contract, never more (the pace of the climb is his:
   "drop the ex/renown if needed, but leave the equipments drop rates etc untouched") */
export function payK(g, q, s){ const o = squadNearest(g, q), lv = squadLv(g, q), first = !seen(g, s); if (!o || o === s) return {rn: first ? renownFor(s, {won: true}, false)/renownFor(s, {won: true}, true) : 1, xp: 1};
  const x = z => xpUnit(siteLevel(g, z))*xpShare(lv, siteLevel(g, z)); return {rn: Math.min(1, renownFor(o, {won: true}, false)/Math.max(1e-6, renownFor(s, {won: true}, first))), xp: Math.min(1, x(o)/Math.max(1e-6, x(s)))}; }

/* a run of the night's settled (squads.js settleSquad): its own copy of the figures */
export function noteNight(g, q, T, won, card){ const N = fixNight(g), O = N.on; if (!O || T.night !== O.id) return; const r = runById(g, card) || {}, best = (r.haul || []).map(z => z.it).filter(Boolean).sort((a, b) => (b.power || 0) - (a.power || 0))[0] || null, s = siteById(T.site) || {};
  O.runs.push({card, squad: q.id, name: q.name, site: T.site, siteName: s.name, grade: s.grade, won: !!won, gold: r.gold | 0, purse: r.purse | 0, renown: r.renown || 0, hurt: (r.wounds || []).filter(w => !w.grave).length, grave: (r.wounds || []).filter(w => w.grave).length, finds: r.hauln | 0, best: best ? {name: best.name, rar: best.rar} : null}); }

/* each hour before the squads move (squads.js squadsHour) */
export function nightHour(g, know){ if (know) KNOW = know; const N = g.realm && g.realm.night, O = N && N.on; if (!O){ return; }
  if (!O.over){ const s = O.site && siteById(O.site), won = O.k === 'one' && ((g.realm.sites[O.site] || {}).clears || 0) > O.c0;
    if (won){ O.met = 1; O.over = 1; } else if (O.k === 'one' && (!s || !open(g, s)) && !outFor(g, O).length || now(g) >= O.until) O.over = 1; }
  spread(g); if (O.over && !outFor(g, O).length) close(g, N, O); }
/* over: what came of it kept, and said once in the feed */
function close(g, N, O){ const b = O.b || {}, P = g.project, w = O.runs.filter(r => r.won), p = b.proj;
  const L = {id: O.id, k: O.k, site: O.site || null, siteName: O.site ? (siteById(O.site) || {}).name || null : null, at: O.at, end: now(g), back: O.back || 0, runs: O.runs, met: O.k === 'one' ? !!O.met : O.k === 'deep' ? !!w.length : null,
    mended: O.k === 'rest' ? (b.hurt || []).filter(n => g.heroes[n] && !injured(g, g.heroes[n])).length : 0, levels: O.k === 'rest' ? Object.entries(b.lv || {}).filter(([n, v]) => g.heroes[n] && g.heroes[n].lv > v).length : 0,
    room: O.k === 'build' && p ? {room: p.room, tier: p.tier, up: ((g.rooms || {})[p.room] || 0) >= p.tier, from: Math.min(1, p.done/p.days), to: P && P.room === p.room && P.tier === p.tier ? Math.min(1, P.done/P.days) : 1} : null};
  N.last = L; N.on = null; spread(g); if (!(O.back && !O.runs.length)) feed(g, `Orders for the night are done. ${nightSum(L)}`, {good: L.met !== false, night: L.id}); }

/* what came of it in a sentence or two, from the record alone */
const n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export function nightSum(L){ const w = L.runs.filter(r => r.won), l = L.runs.filter(r => !r.won), hurt = L.runs.reduce((a, r) => a + r.hurt + r.grave, 0);
  if (L.k === 'one') return L.met ? `${The(L.siteName)} is cleared${w.length ? `, by ${w[0].name}` : ''}.` : `${The(L.siteName)} is not cleared${l.length ? `: ${n1(l.length, 'squad')} turned back` : ': nobody reached it in time'}.`;
  if (L.k === 'deep') return L.runs.length ? `${n1(w.length, 'hard dungeon')} cleared, ${l.length ? `turned back from ${l.length}` : 'none turned back'}${hurt ? `, ${n1(hurt, 'hero').replace('heros', 'heroes')} hurt` : ''}.` : 'No squad was free to set out in time.';
  if (L.k === 'build'){ const R = L.room; return !R ? 'The hands went home.' : R.up ? `${The((ROOMS[R.room] || {}).name || 'room')} is finished.` : `${The((ROOMS[R.room] || {}).name || 'room')} is ${Math.round(R.to*100)}% raised, from ${Math.round(R.from*100)}%.`; }
  return `${L.mended ? `${n1(L.mended, 'hero').replace('heros', 'heroes')} mended` : 'Nobody was left hurt'}${L.levels ? `, ${L.levels} went up a level` : ''}.`; }
export const nightTotals = L => L.runs.reduce((a, r) => { a.gold += r.gold; a.purse += r.purse; a.renown += r.renown; a.hurt += r.hurt; a.grave += r.grave; a.finds += r.finds; return a; }, {gold: 0, purse: 0, renown: 0, hurt: 0, grave: 0, finds: 0});
/* under way: a line for wherever the order is shown */
export function nightLine(g){ const O = nightOn(g); if (!O) return null; const out = outFor(g, O).length, d = (O.until - now(g))/DAY, left = d >= 1.5 ? `${Math.round(d)} days left` : d >= .9 ? 'a day left' : `${Math.max(1, Math.round(d*24))} hours left`;
  return `${O.k === 'one' ? `Clear ${the((siteById(O.site) || {}).name || 'the dungeon')}` : NIGHTS[O.k].word[0] + NIGHTS[O.k].word.slice(1).toLowerCase()}: ${left}${O.runs.length || out ? `, ${[O.runs.length ? n1(O.runs.length, 'run') + ' done' : null, out ? n1(out, 'squad') + ' out' : null].filter(Boolean).join(', ')}` : ''}.`; }

/* ------------------------------------------------------------------ what each would mean now, for the page */
/* the night's work of a squad at the hall, seen in the Quarter (view/hallmap.js): a hand on the building, or the yard */
export const nightDuty = q => !q || q.trip || q.raidCall || q.order ? null : q.night === 'build' ? 'build' : q.night === 'rest' ? 'train' : null;
/* who would go where on GO DEEP, each squad its own dungeon: [{q, site, out}], out: still away on earlier work */
export function deepPlan(g){ const no = new Set(companyAt(g)); return covered(g).filter(q => !q.raidCall).map(q => { const on = q.trip && nightOn(g) && q.trip.night === nightOn(g).id ? siteById(q.trip.site) : null, s = on || deepSite(g, q, no); if (s) no.add(s.id); return {q, site: s, out: !!q.trip, on: !!on}; }); }
/* the strongest squad left to the Steward, the first that would be sent at one dungeon */
export const strongest = g => covered(g).filter(q => !q.raidCall).map(q => ({q, p: power(g, q.members.filter(n => g.heroes[n]))})).sort((a, b) => b.p - a.p || a.q.id - b.q.id).map(z => z.q)[0] || null;
/* the room under way: {name, pct, days as it goes, with: days with the hands of three squads} */
export function handsRead(g){ const P = g.project; if (!P) return null; const nm = (ROOMS[P.room] || {}).name || 'the room', on = nightHands(g, h => !injured(g, h) && h.duty !== 'build'), v0 = buildSpeed(g) - NIGHT_HANDS.each*on, ids = new Set(handsOf(g)),
  n = Math.min(NIGHT_HANDS.most, fixSquads(g).list.filter(q => ids.has(q.id)).flatMap(q => q.members).filter(n => g.heroes[n] && !injured(g, g.heroes[n]) && g.heroes[n].duty !== 'build').length), left = Math.max(0, P.days - (P.done || 0));
  return {name: nm, pct: Math.floor(100*Math.min(1, (P.done || 0)/P.days)), days: left/Math.max(.1, v0), with: left/Math.max(.1, v0 + NIGHT_HANDS.each*n), hands: n}; }
/* the hurt and the strained among them */
export function restRead(g){ const N = covered(g).flatMap(q => q.members).filter(n => g.heroes[n]); return {hurt: N.filter(n => injured(g, g.heroes[n])).length, worn: N.filter(n => (g.heroes[n].stress || 0) >= .25).length, n: N.length}; }
/* the order the Steward would give now and why, or null when he would leave things as they are (29 Dec, the user: "please dont
   forget to update the steward"); only said, never given. What presses first: a dungeon about to march that a squad can clear,
   then many hurt or strained, then a room that would stand a day sooner, then hard dungeons every squad is up to. read: the
   page's own, weighed a little a frame (undefined: still being weighed, so nothing is said yet) */
export const PICK = {rest: 1/3, days: 1};
export function nightPick(g, read = (q, s) => nightRead(g, q, s)){ if (nightOn(g) || !covered(g).length) return null;
  const q = strongest(g); if (q) for (const t of targets(g).filter(z => z.tip !== 'firstClear' && z.tip !== 'clears')){ const r = read(q, t.site); if (r === undefined) return null;
    if (r && r.k === 'good') return {k: 'one', site: t.site.id, why: `${The(t.site.name)} ${t.tip === 'monStir' ? 'is gathering a horde against the hall' : t.why}, and ${q.name} can clear it.`}; }
  const R = restRead(g); if (R.n && Math.max(R.hurt, R.worn) >= R.n*PICK.rest) return {k: 'rest', why: `${R.hurt >= R.worn ? `${R.hurt} of ${R.n} are hurt` : `${R.worn} of ${R.n} are strained`}, and they mend sooner at home.`};
  const H = nightWhy(g, 'build') ? null : handsRead(g); if (H && H.days - H.with >= PICK.days) return {k: 'build', why: `${The(H.name)} would stand ${Math.floor(H.days - H.with)} day${Math.floor(H.days - H.with) === 1 ? '' : 's'} sooner.`};
  const P = deepPlan(g), V = P.filter(z => z.site).map(z => read(z.q, z.site)); if (V.some(r => r === undefined)) return null;
  return V.length && V.length === P.length && V.every(r => r && r.k === 'good') ? {k: 'deep', why: 'Every squad is up to the hardest dungeon it knows.'} : null; }

export const NIGHT_TIPS = {
  nightOrders: {title: 'Orders for the night', what: 'One thing for the guild to go after while you are away, for three days of the realm.', forWhat: 'So a visit ends with something set going, and the next one opens on what came of it.',
    how: 'GUILD, then ORDERS FOR THE NIGHT, and tap one. It starts at once, watched or away. Tap it again to take it back. Give none and the guild goes on as it always does. The Steward marks the one he would give and why, but never gives it. It covers the squads you left to the Steward: one with an order of yours keeps it. The Company, your build queue and the hall\'s defence are never touched.', page: 'nightorders'},
  'night:deep': {title: 'Go deep', what: 'Each squad takes the hardest dungeon the guild has cleared before, up to three levels above its own, Deathmark dungeons too.', forWhat: 'Better gold and finds, from squads that would rather play it safe.',
    how: 'Levels, gear, skills and a line-up with someone in front and someone who heals decide who comes through. The page says beforehand how each squad would fare. A squad turned back pays for it: wounds, and in a Deathmark dungeon about a week of mending.', page: 'nightorders'},
  'night:one': {title: 'Clear one dungeon', what: 'One dungeon you name, and the guild\'s squads sent at it, the strongest first, until it falls.', forWhat: 'A dungeon stirring against the hall, one that holds what a horde took, or one you have never beaten.',
    how: 'Tap it, then a dungeon. If the strongest squad is turned back, the next strongest goes. Dungeons that a quest, the story or the guild\'s next rank needs stay the Company\'s.', page: 'nightorders'},
  'night:build': {title: 'All hands to the building', what: 'Three squads stay home and work on the room being raised.', forWhat: 'The room stands sooner.',
    how: 'Needs a room under way: raise one on BUILD first. The three least experienced squads lend their hands, twelve heroes at most, and earn nothing while they do. Heroes on the Build job still do more each.', page: 'nightorders'},
  'night:rest': {title: 'Rest and drill', what: 'Every squad left to the Steward stays home.', forWhat: 'After a hard stretch: the hurt mend a quarter sooner, the strained calm down, and the fit drill in the yard.',
    how: 'Nothing comes in while they rest. A grave wound still takes its time. A better training yard and infirmary do more for them.', page: 'nightorders'},
  nightLast: {title: 'What came of it', what: 'The last order you gave for the night and how it went, squad by squad.', forWhat: 'To see which squads are up to more, and what the ones turned back lacked.', how: 'Tap a squad\'s line for that run\'s card. It stays until the next order is done.', page: 'nightorders'}};

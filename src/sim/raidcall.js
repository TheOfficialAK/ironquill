/* The Steward calls squads home for a raid (iq-m5-197, the user's point 7, 11 Nov: "steward should automatically control
   and change any nearby squads within the travel time of the incoming raid of the hall to return to guard. not ALL the
   heroes but just enough so the hall isn't definitely lost").
   - When a raid is scouted (sim/vault.js scout, or the Cult's assault planned, sim/cult.js), the Steward reads the defence
     with the raid's own fight (sim/run.js resolveRaid on the inputs the raid will have: raidDefenders at its hour, the
     raiders' party, homeAdvantage), on READ.seeds readings: the raiders as many as they may bring, and one fewer.
   - It is never a count of heads (27 Dec, the user: "57 heroes seems like an overkill? was it really necessary", "it's not
     really a numbers game right?"): what the defenders can really do is weighed (sim/defence.js), and only when those at
     home cannot make it a fair fight does he call squads, one at a time, the best fitted of those who can be home before
     the raid first; he stops at a fair fight, or at about half the guild unless the hall would fall without more. The
     others keep to their work.
   - A squad he calls takes the order GUARD THE HALL for the raid (q.raidCall; sim/muster.js orderOf), turns back if it is
     on its outward road (sim/squads.js recall), and goes back to its own order after the raid and the two days of
     protection. A squad on an order of yours is called only while the Charter's SQUADS IN A RAID lets him (the default:
     he may, the hall coming first and the order coming back after; switched off, yours are left as you set them).
   - The Company is never called (24 Dec, the user: "any threat calls back the company? that's dumb"): it fights only when
     it is at the hall anyway; sim/trip.js callCompanyHome is for your own yes.
   Hooks for G5: READ (its bar), readDefence (any defence party), and plan.read (what was read, for the boards).
   Deterministic: no dice, only the raid's own seeded fight on seeds of the plan. */
import { says, does, its, itOf, mid } from './squadnames.js';
import { DAY, HOUR, dayNo, xpNeed } from './realm.js';
import { hashSeed } from './rng.js';
import { homeHands } from './rivals.js';
import { resolveRaid, newRaid, raidStep, raidKnown } from './run.js';
import { monNeed, SHORT, SLIM } from './monraid.js';      // a horde weighed, not played (24 Dec)
import { LINE, worth, pickLine, most, raidNeed } from './defence.js';      // what the defenders can really do (27 Dec)
import { raidDefenders, homeAdvantage, hallTre, vaultTier, wardensAt, warbandSize, RAID_TUNE, jointRaiders, stretched, raidRetinue } from './vault.js';
import { emJoins, emParty } from './emeritus.js';
import { guestDefenders } from './allyasks.js';
import { guildLevel, injured } from './hall.js';
import { cultParty } from './cult.js';
import { ORDERS, orderOf, orderByYou } from './muster.js';
import { awayNames, fixCompany } from './company.js';
import { withCompany } from './pack.js';
import { wayBack } from './squadway.js';

/* the reading: how many readings, how many of them must hold for a fair fight; at most `most` squads called */
export const READ = {seeds: 3, fair: 2, most: 6};
const clone = o => JSON.parse(JSON.stringify(o));
const hourOf = at => Math.floor(((at || 0) % DAY) / HOUR);
/* the raiding party as the raid will find it: the rival's (or the Cult's) */
export const raidParty = (g, P) => P.mon ? null : P.cult ? cultParty(g) : ((g.realm.rivals || {}).list || []).find(z => z.id === P.by) || null;
/* when a squad can be at the hall: now (at home), the hour it comes home anyway, the hour it would be back if turned now
   on its outward road; null when it cannot be back before `at` */
export function homeBy(g, q, at){
  const T = q.trip, t = g.clock || 0; if (!T) return {at: t, turn: false};
  if (T.recalled) return T.end <= at ? {at: T.end, turn: false} : null;
  if (T.end <= at) return {at: T.end, turn: false};
  if (t < T.arrive){ const B = wayBack(g, q); if (!B) return null; const back = t + B.hours*HOUR; return back <= at ? {at: back, turn: true} : null; }
  return null;      // in its dungeon, or on its way home too late
}
/* the defence read against the plan: the share of READ.seeds readings the hall holds, and who would fight. `home`: the
   squads' names counted at the hall by then; `guard`: squads set to guard the hall for the reading */
/* one call's readings remembered (iq-m5-407): a raid played from the same inputs and seed always ends the same way, so a
   reading the Steward has already played this call (a squad that would change nothing at the gate) is not played again.
   The same answers, sooner: the long checks ran past their time once rival guilds grew stronger and their raids bigger */
let READ_MEMO = null, READ_DRY = false;
/* a reading's inputs as they are remembered: everything but the defenders' moods and experience, which move a hair with every
   second of the clock and are kept beside it. ok: how far each could have stood from what was played and changed nothing */
const readKey = input => ({key: JSON.stringify({...input, defenders: input.defenders.map(d => ({...d, mood: 0, xp: 0}))}), own: input.defenders.map(d => [d.mood, d.xp])});
const near = (a, b, d) => a === b || a != null && b != null && Math.abs(a - b) < d;
const known = (memo, k) => (memo.get(k.key) || []).find(e => k.own.every(([m, x], i) => near(m, e.own[i][0], e.ok ? e.ok[i][0] : 0) && near(x, e.own[i][1], e.ok ? e.ok[i][1] : 0)));
const keep = (memo, k, won, ok) => { const L = memo.get(k.key) || []; L.push({own: k.own, won, ok}); memo.set(k.key, L); return won; };
function reading(input){
  if (!READ_MEMO) return !!resolveRaid(input, {wonOnly: true}).result.won;
  const k = readKey(input), e = known(READ_MEMO, k); if (e) return e.won;
  if (READ_DRY) throw {want: input, k};      /* (not played yet: readAhead plays it) */
  return keep(READ_MEMO, k, !!resolveRaid(input, {wonOnly: true}).result.won);
}
/* cur: the reading so far; the same defenders again are not played out, they would change nothing (raidCallRead passes them over) */
export function readDefence(g, P, home, guard, cur){
  const q = raidParty(g, P); if (!q || !q.heroes || q.heroes.length < 3) return {p: 1, n: 0, defenders: []};
  const L = (g.squads && g.squads.list) || [], hr = hourOf(P.at), away = [...new Set(awayNames(g).concat(L.flatMap(z => z.members || []), coMembers(g)))].filter(n => !home.has(n));      /* (a squad not counted may be out on a job by then, iq-m5-407) */
  const was = L.map(z => z.raidCall); for (const z of L) if (guard.has(z.id)) z.raidCall = z.raidCall || {read: true};
  const J = P.joint ? jointRaiders(g, P, {int: () => 0}) : null;      // a joint raid: every warband as many as they may bring, and one fewer (iq-m5-337a)
  const most = J ? J.length : P.last ? q.heroes.length : warbandSize(g, q, {int: () => 0});      /* (the Cult's last raid: all it has, iq-m5-395) */      // (iq-m5-218, G5: the warband as many as they may bring, and one fewer; in force, iq-m5-344)
  const em = emJoins(g, 'raid'), top = homeHands(q, P.at || g.clock || 0).slice().sort((a, b) => b.lv - a.lv).map(h => ({cls: h.cls, lv: h.lv, name: h.name, rank: q.rank})), band = n => J ? J.slice(0, n) : (R => R.concat(q.cult ? [] : raidRetinue(q, R, em).map(x => Object.assign({rank: q.rank}, x))))(top.slice(0, n));
  let defenders; try { defenders = raidDefenders(g, hr, away, raidNeed(band(most)), guestDefenders(g), P.hands).concat(guestDefenders(g)); } finally { L.forEach((z, i) => { if (was[i] === undefined) delete z.raidCall; else z.raidCall = was[i]; }); }
  if (!defenders.length) return {p: 0, n: READ.fair, defenders};
  if (em) defenders = defenders.concat(emParty(g));      /* the raid as it will come: Alastair at the gate, the raiders' retinue (job 3, as vault.js startRaid) */
  if (cur && sig(defenders) === sig(cur.defenders)) return {p: cur.p, held: cur.held, n: cur.n, defenders, most};
  const base = {level: guildLevel(g), rank: g.realm.rank, rooms: {...(g.rooms || {})}, hall: hallTre(g), vt: vaultTier(g), defenders, wardens: wardensAt(g, hr), scouted: true, wits: 2,
    rival: {id: q.id, name: q.name, cols: q.banner.cols, cult: !!q.cult}, potions: 4, charter: clone(g.charter || {}), home: stretched(homeAdvantage(g, q, hr), defenders.length + wardensAt(g, hr).length, most, J ? 1 + (P.joint || []).length : 1)};
  let held = 0, played = 0;
  /* (two that went the same way settle it, held or lost: the third could not change what he does, so he plays it only when they differ) */
  for (let k = 0; k < READ.seeds && held < READ.fair && k - held <= READ.seeds - READ.fair; k++){ played++; const n = J ? Math.max(RAID_TUNE.min, most - (k % 2)) : Math.max(Math.min(q.heroes.length, RAID_TUNE.min), most - (k % 2));
    const input = clone(Object.assign({}, base, {seed: hashSeed('raidread', q.id, P.at | 0, k) >>> 0, raiders: band(n)}));
    if (reading(input)) held++; }
  return {p: held / played, held, n: played, defenders, most};
}
/* the squads he could call, in the order he would: the best fitted first (what its heroes are worth), one that comes home anyway before one he must turn back when they are near alike */
const fit = (g, z) => z.q.members.reduce((a, n) => a + (g.heroes[n] && !injured(g, g.heroes[n]) ? worth(g, n) : 0), 0)*(z.hb.turn ? 1 : 1.15);
const byFit = g => (a, b) => fit(g, b) - fit(g, a) || a.q.id - b.q.id;
const sig = D => D.map(d => d.name + (d.res ? '~' : '')).sort().join('|');
const coMembers = g => (fixCompany(g).members || []).filter(n => g.heroes[n]);
const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
function feed(g, text, o){ const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
/* the Steward's call, once a plan is made (from sim/squads.js squadsHour, the hour after the scouting); recall: the
   squads' own turn-back. Writes plan.read {held, n, before, called, late, yours} and sets q.raidCall */
export function raidCall(g, P, recall){ READ_MEMO = AHEAD && AHEAD.P === P ? AHEAD.memo : new Map(); AHEAD = null; try { return raidCallRead(g, P, recall); } finally { READ_MEMO = null; } }
/* The readings played before he needs them (27 Dec, the user, of the pause when he weighs a raid: "ok"): each is most of a
   raid, and he may play a dozen in the one hour, which held the game for up to a minute. main.js plays them a slice a frame
   through the hour between the scouting and the reading, in the order he asks for them: on `eve`, a copy of the guild as his
   hour will find it, he reads until he wants one not played yet, that one is played, and so on until he wants none. The clock
   eases down short of his hour while any are left (readEdge), and at the hour itself (due) he reads once more on a copy of
   the guild as it stands then: whatever that still wants is played before the hour goes on, so his own reading, on the
   guild itself, finds every answer there and decides as ever.
   Between the two, what moves with every second is the defenders' moods and experience. A fight reads a mood against two
   marks (sim/run.js acu, and the blow of a hero in high spirits) and experience against the next level, and moves both by
   steps that never carry two starts further apart: so a fight played ahead notes how near each came to a mark, and its
   answer stands for a defender who starts closer than that to the one who was played, else it is played again. Nothing of
   it is kept in the save: a load begins them again */
let AHEAD = null;      /* {P, memo, job, done}: in memory only, for the plan it was made for */
const unread = g => { const P = ((g.realm || {}).raids || {}).plan; return P && !P.read && !P.mon && (g.clock || 0) < P.at && ((g.squads || {}).list || []).length ? P : null; };
const MARKS = {mood: (h, v) => Math.min(Math.abs(v - .55), Math.abs(v + .55)), xp: (h, v) => Math.min(Math.abs(v - xpNeed(h.lv)), Math.abs(v - xpNeed(h.lv + 1)))};
function watched(h, k){ let v = h[k], d = MARKS[k](h, v); Object.defineProperty(h, k, {get: () => v, set: z => { v = z; d = Math.min(d, MARKS[k](h, z)); }, enumerable: true, configurable: true}); return () => d*.999; }
/* a raid just begun, its defenders watched as it is played; what is given back says how far each could have stood */
export function watchOwn(run, D){ const W = D.map((d, i) => { const h = run.heroes[i]; return h && h.name === d.name && d.mood != null && d.xp != null ? [watched(h, 'mood'), watched(h, 'xp')] : null; }); return () => W.map(o => o ? o.map(f => f()) : [0, 0]); }
export function readAhead(g, ms, eve, due){
  const P = unread(g); if (!P){ AHEAD = null; return true; }
  if (!AHEAD || AHEAD.P !== P) AHEAD = {P, memo: new Map(), job: null, done: false};
  const A = AHEAD, until = performance.now() + ms; if (A.done && !due) return true;
  for (;;){
    if (!A.job){ const G = eve(); READ_MEMO = A.memo; READ_DRY = true;
      try { raidCallRead(G, G.realm.raids.plan, () => {}); A.done = true; return true; } catch (e){ if (!e || !e.want) throw e; A.job = e; } finally { READ_MEMO = null; READ_DRY = false; }
      const J = A.job; J.n = 0; J.run = newRaid(J.want); J.ok = watchOwn(J.run, J.want.defenders); }
    const J = A.job; let won = null;
    while (won === null && J.n++ < 30000){ raidStep(J.run); won = raidKnown(J.run); if (won === null && performance.now() >= until) return false; }
    keep(A.memo, J.k, won === null ? !!resolveRaid(J.want, {wonOnly: true}).result.won : won, J.ok()); A.job = null;      /* (out of steps: closed there) */
    if (performance.now() >= until) return false;
  }
}
/* the hour he reads it, while any reading is left to play: the clock eases down short of it (main.js hallTime) */
export const readEdge = g => { const P = unread(g); return P && !(AHEAD && AHEAD.P === P && AHEAD.done) ? ((g.realm.lastHour ?? Math.floor((g.clock || 0)/HOUR)) + 1)*HOUR : Infinity; };
/* a horde (sim/monraid.js): weighed, not played out; the Company is never called. Squads come home, best fitted first, until
   the line that will hold the gate (sim/defence.js pickLine) makes it a fair fight, and no more */
function monCallRead(g, P, recall){
  const L = ((g.squads && g.squads.list) || []).slice().sort((a, b) => a.id - b.id), mayYours = (g.charter || {}).callSquads !== false, wc = new Set(withCompany(g)), t = g.clock || 0, need = monNeed(g, P);
  const inSquad = new Set(L.flatMap(q => q.members)), away = new Set(awayNames(g)), co = !!(P.co || P.ask && P.ask.ans === 'come'), home = new Set(Object.keys(g.heroes).filter(n => !inSquad.has(n) && !away.has(n) && (!wc.has(n) || co)));
  if (co) for (const n of wc) home.add(n);      /* (you called the Company home) */
  const foe = P.beast ? P.horde.master : 'the horde';
  for (const q of L) if (!ORDERS[orderOf(q)].out && !q.trip) for (const n of q.members) home.add(n);
  const guard = new Set(L.filter(q => orderOf(q) === 'guard').flatMap(q => q.members).filter(n => home.has(n))), line = () => pickLine(g, home, need, guard), enough = p => p.now >= LINE.fair || p.line.length >= most(g) && p.now >= LINE.slim;
  let p = line(); const out = {mon: true, held: 0, n: 0, before: p.now, called: [], late: [], yours: [], at: t}, reach = []; P.read = out; if (co) out.co = true;
  for (const c of P.again || []){ out.called.push(c); for (const n of (L.find(q => q.id === c.id) || {members: []}).members){ home.add(n); guard.add(n); } } if (P.again){ p = line(); delete P.again; }      /* (weighed again once the Company's call was taken back, sim/takeback.js: the squads already called still come) */
  for (const q of L){ if (q.raidCall || q.members.every(n => home.has(n)) || q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n]) && !wc.has(n)).length < 2) continue;
    if (orderByYou(q) && !mayYours){ out.yours.push(q.name); continue; }
    const hb = homeBy(g, q, P.at); if (hb) reach.push({q, hb}); else if (q.trip) out.late.push(q.name); }
  reach.sort(byFit(g));
  for (const {q, hb} of reach){ if (enough(p)) break; for (const n of q.members){ home.add(n); guard.add(n); } p = line();
    out.called.push({id: q.id, name: q.name, turn: hb.turn, by: hb.at, own: orderByYou(q) ? q.order : null, n: q.members.length});
    q.raidCall = {by: P.name, at: P.at, seen: P.seen, was: orderOf(q)}; if (hb.turn) recall(g, q, 'the Steward calls it home to hold the hall'); }
  out.now = p.now; out.line = p.line.length;
  const callIt = P.beast || P.co ? '' : ' Tap the horde on the realm map to call the Company home for it.';
  const names = and(out.called.map(c => c.name)), late = out.late.length ? ` ${and(out.late)} cannot be home in time and ${out.late.length === 1 ? 'carries' : 'carry'} on.` : '';
  feed(g, out.called.length ? `The Steward weighs ${foe} and calls ${names} home: ${out.now >= SHORT ? 'with them it will be a hard fight, but one the hall should win, and he calls no more.' : `even so the hall ${out.now < SLIM ? 'would fall' : 'may not hold'}.${callIt}`}${late}` : out.before >= SHORT ? `The Steward weighs ${foe} against those at home and calls no squad back: the best fitted of them will hold the gate, and the others keep to their work.` : `The Steward weighs ${foe} against those at home, with no squad near enough to call: the hall ${out.now < SLIM ? 'would fall' : 'may not hold'}.${callIt}${late}`, {bad: out.now < SHORT, col: (P.cols || [])[0]});
  return out; }
function raidCallRead(g, P, recall){
  if (P.mon) return monCallRead(g, P, recall);
  const L = ((g.squads && g.squads.list) || []).slice().sort((a, b) => a.id - b.id), mayYours = (g.charter || {}).callSquads !== false, wc = new Set(withCompany(g));
  if (!L.length){ P.read = {held: 0, n: 0, before: 0, called: [], late: [], yours: [], at: g.clock || 0, none: true}; return P.read; }      // no squads: nothing to call, nothing to read
  const fitOf = q => q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n]) && !wc.has(n));
  // at the hall by then for sure: only squads whose order keeps them at home (guarding or training). Every other squad goes
  // on with its jobs while scouts watch, so the Steward counts it only if he calls it (iq-m5-407, the user, 14 Dec: "we
  // shouldnt even call back more than half the guild unless its needed ... the steward will decide the right number to
  // call back so its not a wipe. but also to keep it interesting to watch")
  const home = new Set(), reach = [];
  for (const q of L){ if (!ORDERS[orderOf(q)].out && !q.trip) for (const n of q.members) home.add(n); }
  /* those at home already who can fight (2 Jan, the user: "also too many heroes called back"): a squad called used to stand in
     their place while they went to the shelter, so another had to be called; now they stand first, a party more at a time
     until it is a fair fight, and only then is anyone sent for */
  delete P.hands; let read0 = readDefence(g, P, home, new Set());
  for (let R; (read0.held || 0) < READ.fair && (R = read0.defenders.filter(d => d.res)).length && read0.defenders.length - R.length < most(g);){
    P.hands = read0.defenders.filter(d => !d.res || d.res <= LINE.least).map(d => d.name); read0 = readDefence(g, P, home, new Set(), read0); }
  if ((read0.held || 0) < READ.fair) P.hands = read0.defenders.filter(d => !d.res).map(d => d.name);
  const out = {held: read0.held || 0, n: read0.n, n0: read0.n, before: read0.held || 0, called: [], late: [], yours: [], at: g.clock || 0};
  P.read = out;
  if ((read0.held || 0) >= READ.fair){ feed(g, `The Steward reads ${P.cult ? 'the Ashen Cult\'s assault' : `${P.name}'s raid`} against those at home and calls no squad back: the best fitted of them should hold the hall, and the others keep to their work.`, {col: (P.cols || [])[0]}); return out; }      // a fair fight already: nobody called
  for (const q of L){ if (q.raidCall || fitOf(q).length < 2 || q.members.every(n => home.has(n))) continue;
    if (orderByYou(q) && !mayYours){ out.yours.push(q.name); continue; }
    const hb = homeBy(g, q, P.at); if (!hb){ if (q.trip) out.late.push(q.name); continue; }
    reach.push({q, hb}); }
  reach.sort(byFit(g));
  const guard = new Set(); let cur = read0;
  for (const {q, hb} of reach){ if (out.called.length >= READ.most || cur.held >= READ.fair || cur.held && cur.defenders.filter(d => !d.res).length >= most(g)) break;
    const h2 = new Set(home); for (const n of q.members) h2.add(n); const g2 = new Set(guard); g2.add(q.id);
    const next = readDefence(g, P, h2, g2, cur);
    if (sig(next.defenders) === sig(cur.defenders)) continue;      // it would change nothing
    guard.add(q.id); for (const n of q.members) home.add(n); cur = next;
    out.called.push({id: q.id, name: q.name, turn: hb.turn, by: hb.at, own: orderByYou(q) ? q.order : null, n: q.members.length}); }
  out.held = cur.held; out.n = cur.n;
  for (const c of out.called){ const q = L.find(z => z.id === c.id); q.raidCall = {by: P.name, at: P.at, seen: P.seen, was: orderOf(q)};
    if (c.turn) recall(g, q, 'the Steward calls it home to guard the hall'); }
  const who = P.cult ? 'the Ashen Cult\'s assault' : `${P.name}'s raid`, col = (P.cols || [])[0];
  if (out.called.length) feed(g, `The Steward calls ${and(out.called.map(c => c.name))} home to guard the hall against ${who}: without ${out.called.length === 1 ? 'it' : 'them'} the hall is too weakly held.${out.held >= READ.fair ? ' Now it should be a fair fight.' : ' Even so it will be hard.'}${out.late.length ? ` ${and(out.late)} cannot be home before the raiders arrive and ${out.late.length === 1 ? 'carries' : 'carry'} on with ${out.late.length === 1 ? 'its' : 'their'} orders.` : ''}`, {bad: out.held < READ.fair, col});
  else if (out.late.length || out.yours.length) feed(g, `The Steward reads the hall's defence against ${who} as weak${out.late.length ? `, and ${and(out.late)} cannot be home before the raiders arrive, so ${out.late.length === 1 ? 'it carries' : 'they carry'} on with ${out.late.length === 1 ? 'its' : 'their'} orders` : ''}${out.yours.length ? `${out.late.length ? '; ' : ', and '}the Charter leaves ${and(out.yours)} on your orders` : ''}.`, {bad: true, col});
  return out;
}
/* the call ends after the raid and the two days of protection (or when the scouts go with no raid): each squad back to
   its own order; hourly from sim/squads.js */
export function raidCallHour(g){
  const R = g.realm.raids || {}, t = g.clock || 0;
  /* (a squad is held only for the raid it was called for: under way, its plan still coming, or its two days of protection;
     a later raid scouted is the Steward's to call afresh, never a reason to keep the old call, iq-m5-407) */
  const holds = c => !!R.live || (R.plan && (c.seen != null ? c.seen === R.plan.seen : Math.abs((R.plan.at || 0) - (c.at || 0)) < 1e-6)) || (c.at <= t && t < (R.protectUntil || 0) && !(R.last && R.last.mon));      /* (once monsters have been fought there is nobody left to guard against: straight back to their orders) */
  for (const q of (g.squads && g.squads.list) || []) if (q.raidCall && !holds(q.raidCall)){ delete q.raidCall;
    { const o = ORDERS[orderOf(q)].say, L = [`${says(q.name, 'goes back')} to ${its(q.name)} own orders: ${o}.`, `${says(q.name, 'stands down')} from guarding the hall and ${does(q.name, 'goes back')} to ${its(q.name)} orders: ${o}.`, `The raid behind ${itOf(q.name)}, ${mid(says(q.name, 'returns'))} to ${its(q.name)} own orders: ${o}.`];      // (a few ways of saying it, iq-m5-202)
      feed(g, L[(String(q.id).length + dayNo(g)) % L.length]); } }
}
const matchWord = p => p >= 130 ? 'more than a match for it' : p >= 95 ? 'a match for it' : p >= SHORT ? 'in for a hard fight they should win' : p >= SLIM ? 'in for a fight they may well lose' : p >= 40 ? 'outmatched' : 'badly outmatched';
/* the Muster board's and the treasure room's line on the call (null with no plan) */
export function callLine(g){ const R = g.realm.raids || {}, P = R.plan || R.live, I = P && P.read; if (!I || I.none) return null;
  const n = I.called.length;
  const co = I.co || I.coAdd ? ' carries on, and the Company comes home too, as you asked.' : P.beast ? ' carries on.' : ' and the Company carry on.';
  if (I.mon) return n ? `The Steward called ${and(I.called.map(c => mid(c.name)))} home against ${P.beast ? P.horde.master : 'the horde'}. Those at home were ${matchWord(I.before)}; with ${n > 1 ? 'them' : itOf(I.called[0].name)} they are ${matchWord(I.now) === matchWord(I.before) ? 'still ' : ''}${matchWord(I.now)}. Every other squad${co}` : `No squad was called home against ${P.beast ? P.horde.master : 'the horde'}: those at the hall are ${matchWord(I.co || I.coAdd ? I.now : I.before)}. Every squad${co}`;
  const n0 = I.n0 || I.n, look = (k, m) => k >= m ? 'looks strong enough to hold the hall' : k >= READ.fair ? 'should hold the hall, though it looks close' : k > 0 ? 'looks a little too weak to hold the hall' : 'looks far too weak to hold the hall';      /* (how it looks, in words: never how many readings held; the user's yes, 27 Dec) */
  const heads = c => c.n || (((g.squads && g.squads.list) || []).find(z => z.id === c.id) || {members: []}).members.length, all = Object.keys(g.heroes || {}).length;      /* (iq-m5-407: whom he called and why, the rest carrying on with their jobs) */
  if (n){ const k = I.called.reduce((a, c) => a + heads(c), 0);
    return `The Steward called ${and(I.called.map(c => mid(c.name)))} home to guard the hall, ${k} of the guild's ${all} heroes. Without ${n > 1 ? 'them' : itOf(I.called[0].name)} the defence ${look(I.before, n0)}; with ${n > 1 ? 'them' : itOf(I.called[0].name)} it ${look(I.held, I.n)}${I.held >= READ.fair ? ', so he called no more' : ''}. Every other squad carries on with its jobs.`; }
  if (I.before >= READ.fair) return `No squad was called home: the Steward reads the raid, and the defence at home ${look(I.before, n0)}. Every squad carries on with its jobs.`;
  return `The defence at home ${look(I.before, n0)}, and no squad could be called home in time.`; }
export const CALL_TIPS = {
  raidCall: {title: 'Squads called home for a raid', what: 'When scouts are seen, the Steward reads how the hall would fare. If it is too weakly held, he calls home the fewest squads that make it a fair fight, the best fitted of those that can be home in time. He judges what heroes can do: levels, gear, skills, someone who heals and someone to stand in front.', forWhat: 'So the hall holds while the others keep to their work. About half the guild at the most stands at the gate, unless the hall would fall without more; the rest at home keep the shelter\'s door and come out if the line grows thin.',
    how: 'It happens by itself; the feed and the Muster board say whom he called. The Charter\'s SQUADS IN A RAID says if he may call squads on your orders. He calls only squads that can be home before the raiders arrive; the rest carry on.'},
  'raidCall:on': {title: 'Any squad', what: 'The Steward may call home squads you gave an order to, for the raid only, if it can be home before the raiders arrive.', forWhat: 'The hall comes first; your order comes back after the raid.', how: 'Choose it on the Charter (GUILD, then CHARTER), under SQUADS IN A RAID.'},
  'raidCall:off': {title: 'Only his own', what: 'The Steward calls home only squads whose orders he set; yours stay as you set them, even if the hall may fall.', forWhat: 'For when you want your squads\' orders kept whatever comes.', how: 'Choose it on the Charter (GUILD, then CHARTER), under SQUADS IN A RAID.'},
  raidOnMap: {title: 'Show on map', what: 'Glides the realm map to the raiders where they are now.', forWhat: 'To see how close they are to the hall, and what still lies between.',
    how: 'Tap SHOW ON MAP on the raiders\' card or in the treasure room. A guild musters outside its home until it rides, and camps at night. Guilds raiding together each have a button on the card. The Cult gathers on the ridge above the hall.'},
  raiders: {title: 'Raiders on the road', what: 'The raiding party, riding from its own guild\'s home to the hall along the roads: by day, camped by the road at night. It strikes when it arrives.', forWhat: 'So you can see where the attackers are and how long the hall has.',
    how: 'Tap them on the realm map for who they are, how many and when they arrive. Guards on post and squads at home help the defence; the Steward calls squads home if the hall is too weakly held.'}};

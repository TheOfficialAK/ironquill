/* The Steward calls squads home for a raid (iq-m5-197, the user's point 7, 11 Nov: "steward should automatically control
   and change any nearby squads within the travel time of the incoming raid of the hall to return to guard. not ALL the
   heroes but just enough so the hall isn't definitely lost").
   - When a raid is scouted (sim/vault.js scout, or the Cult's assault planned, sim/cult.js), the Steward reads the defence
     with the raid's own fight (sim/run.js resolveRaid on the inputs the raid will have: raidDefenders at its hour, the
     raiders' party, homeAdvantage), on READ.seeds readings: the raiders as many as they may bring, and one fewer.
   - If the hall would very likely be lost (fewer than READ.fair of the readings held), he calls squads home one at a time,
     those that can be at the hall before the raid first by how soon, then the strongest, and reads again; he stops once
     the defence reads as a fair fight (READ.fair held), never a sure win, so not every hero comes home.
   - A squad he calls takes the order GUARD THE HALL for the raid (q.raidCall; sim/muster.js orderOf), turns back if it is
     on its outward road (sim/squads.js recall), and goes back to its own order after the raid and the two days of
     protection. A squad on an order of yours is called only while the Charter's SQUADS IN A RAID lets him (the default:
     he may, the hall coming first and the order coming back after; switched off, yours are left as you set them).
   - The defence's cap holds (sim/vault.js raidDefenders: as many as the old barracks held, until the guild growth's G5):
     a squad that would change nothing under it is not called, and the reading says the cap stopped him.
   - The Company is never called (24 Dec, the user: "any threat calls back the company? that's dumb"): it fights only when
     it is at the hall anyway; sim/trip.js callCompanyHome is for your own yes.
   Hooks for G5: READ (its bar), readDefence (any defence party), and plan.read (what was read, for the boards).
   Deterministic: no dice, only the raid's own seeded fight on seeds of the plan. */
import { says, does, its, itOf, mid } from './squadnames.js';
import { DAY, HOUR, dayNo } from './realm.js';
import { hashSeed } from './rng.js';
import { homeHands } from './rivals.js';
import { resolveRaid } from './run.js';
import { monNeed, monHave, SHORT, SLIM } from './monraid.js';      // a horde weighed, not played (24 Dec)
import { raidDefenders, homeAdvantage, hallTre, vaultTier, wardensAt, warbandSize, RAID_TUNE, jointRaiders, bellFor, stretched, raidRetinue } from './vault.js';
import { emJoins, emParty } from './emeritus.js';
import { guestDefenders } from './allyasks.js';
import { guildLevel, injured, oldBeds } from './hall.js';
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
let READ_MEMO = null;
/* cur: the reading so far; the same defenders again are not played out, they would change nothing (raidCallRead passes them over) */
export function readDefence(g, P, home, guard, cur){
  const q = raidParty(g, P); if (!q || !q.heroes || q.heroes.length < 3) return {p: 1, n: 0, defenders: []};
  const L = (g.squads && g.squads.list) || [], hr = hourOf(P.at), away = [...new Set(awayNames(g).concat(L.flatMap(z => z.members || []), coMembers(g)))].filter(n => !home.has(n));      /* (a squad not counted may be out on a job by then, iq-m5-407) */
  const was = L.map(z => z.raidCall); for (const z of L) if (guard.has(z.id)) z.raidCall = z.raidCall || {read: true};
  const J = P.joint ? jointRaiders(g, P, {int: () => 0}) : null;      // a joint raid: every warband as many as they may bring, and one fewer (iq-m5-337a)
  const most = J ? J.length : P.last ? q.heroes.length : warbandSize(g, q, {int: () => 0});      /* (the Cult's last raid: all it has, iq-m5-395) */      // (iq-m5-218, G5: the warband as many as they may bring, and one fewer; in force, iq-m5-344)
  let defenders; try { defenders = raidDefenders(g, hr, away, most).concat(guestDefenders(g)); } finally { L.forEach((z, i) => { if (was[i] === undefined) delete z.raidCall; else z.raidCall = was[i]; }); }
  if (!defenders.length) return {p: 0, n: READ.fair, defenders};
  const em = emJoins(g, 'raid'); if (em) defenders = defenders.concat(emParty(g));      /* the raid as it will come: Alastair at the gate, the raiders' retinue (job 3, as vault.js startRaid) */
  if (cur && sig(defenders) === sig(cur.defenders)) return {p: cur.p, held: cur.held, n: cur.n, defenders, most};
  const base = {level: guildLevel(g), rank: g.realm.rank, rooms: {...(g.rooms || {})}, hall: hallTre(g), vt: vaultTier(g), defenders, wardens: wardensAt(g, hr), scouted: true,
    rival: {id: q.id, name: q.name, cols: q.banner.cols, cult: !!q.cult}, potions: 4, charter: clone(g.charter || {}), bonds: clone(g.bonds || {}), home: stretched(homeAdvantage(g, q, hr), defenders.length + wardensAt(g, hr).length, most, J ? 1 + (P.joint || []).length : 1)};
  const top = homeHands(q, P.at || g.clock || 0).slice().sort((a, b) => b.lv - a.lv).map(h => ({cls: h.cls, lv: h.lv, name: h.name, rank: q.rank}));
  let held = 0, played = 0;
  /* (two that went the same way settle it, held or lost: the third could not change what he does, so he plays it only when they differ) */
  for (let k = 0; k < READ.seeds && held < READ.fair && k - held <= READ.seeds - READ.fair; k++){ played++; const n = J ? Math.max(RAID_TUNE.min, most - (k % 2)) : Math.max(Math.min(q.heroes.length, RAID_TUNE.min), most - (k % 2));
    const input = clone(Object.assign({}, base, {seed: hashSeed('raidread', q.id, P.at | 0, k) >>> 0, raiders: J ? J.slice(0, n) : (R => R.concat(q.cult ? [] : raidRetinue(q, R, em).map(x => Object.assign({rank: q.rank}, x))))(top.slice(0, n))}));
    const key = READ_MEMO && JSON.stringify(input); let won = key != null && READ_MEMO.has(key) ? READ_MEMO.get(key) : undefined;
    if (won === undefined){ won = !!resolveRaid(input, {wonOnly: true}).result.won; if (key != null) READ_MEMO.set(key, won); }
    if (won) held++; }
  return {p: held / played, held, n: played, defenders, most};
}
const strength = (g, q) => q.members.reduce((a, n) => a + ((g.heroes[n] && !injured(g, g.heroes[n])) ? (g.heroes[n].lv || 1) : 0), 0);
const sig = D => D.map(d => d.name).sort().join('|');
const coMembers = g => (fixCompany(g).members || []).filter(n => g.heroes[n]);
const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
function feed(g, text, o){ const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
/* the Steward's call, once a plan is made (from sim/squads.js squadsHour, the hour after the scouting); recall: the
   squads' own turn-back. Writes plan.read {held, n, before, called, capped, late, yours} and sets q.raidCall */
export function raidCall(g, P, recall){ READ_MEMO = new Map(); try { return raidCallRead(g, P, recall); } finally { READ_MEMO = null; } }
/* a horde (sim/monraid.js): weighed, not played out; the Company is never called. Squads come home, nearest first, until
   the guild's side is a match for it, and no more */
function monCallRead(g, P, recall){
  const L = ((g.squads && g.squads.list) || []).slice().sort((a, b) => a.id - b.id), mayYours = (g.charter || {}).callSquads !== false, wc = new Set(withCompany(g)), t = g.clock || 0, need = monNeed(g, P);
  const inSquad = new Set(L.flatMap(q => q.members)), away = new Set(awayNames(g)), co = !!(P.co || P.ask && P.ask.ans === 'come'), home = new Set(Object.keys(g.heroes).filter(n => !inSquad.has(n) && !away.has(n) && (!wc.has(n) || co)));
  if (co) for (const n of wc) home.add(n);      /* (you called the Company home) */
  const foe = P.beast ? P.horde.master : 'the horde';
  for (const q of L) if (!ORDERS[orderOf(q)].out && !q.trip) for (const n of q.members) home.add(n);
  const out = {mon: true, held: 0, n: 0, before: Math.round(100*monHave(g, home)/need), called: [], capped: false, late: [], yours: [], at: t}, reach = []; P.read = out; if (P.co) out.co = true;
  for (const q of L){ if (q.raidCall || q.members.every(n => home.has(n)) || q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n]) && !wc.has(n)).length < 2) continue;
    if (orderByYou(q) && !mayYours){ out.yours.push(q.name); continue; }
    const hb = homeBy(g, q, P.at); if (hb) reach.push({q, hb}); else if (q.trip) out.late.push(q.name); }
  reach.sort((a, b) => Math.floor((a.hb.at - t) / (6*HOUR)) - Math.floor((b.hb.at - t) / (6*HOUR)) || strength(g, b.q) - strength(g, a.q) || a.q.id - b.q.id);
  for (const {q, hb} of reach){ if (monHave(g, home) >= need*.95) break; for (const n of q.members) home.add(n);
    out.called.push({id: q.id, name: q.name, turn: hb.turn, by: hb.at, own: orderByYou(q) ? q.order : null, n: q.members.length});
    q.raidCall = {by: P.name, at: P.at, seen: P.seen, was: orderOf(q)}; if (hb.turn) recall(g, q, 'the Steward calls it home to hold the hall'); }
  out.now = Math.round(100*monHave(g, home)/need);
  const callIt = P.beast || P.co ? '' : ' Tap the horde on the realm map to call the Company home for it.';
  const names = and(out.called.map(c => c.name)), late = out.late.length ? ` ${and(out.late)} cannot be home in time and ${out.late.length === 1 ? 'carries' : 'carry'} on.` : '';
  feed(g, out.called.length ? `The Steward weighs ${foe} and calls ${names} home: ${out.now >= 95 ? 'with them the hall is a match for it, and he calls no more.' : !P.beast && out.now >= SHORT ? 'with them it will be a hard fight, but one the hall should win.' : `even so the hall ${P.beast ? 'will be outmatched' : out.now < SLIM ? 'would very likely fall' : 'may not hold'}.${callIt}`}${late}` : out.before >= 95 ? `The Steward weighs ${foe} against those at home and calls no squad back: they are a match for it.` : !P.beast ? `The Steward weighs ${foe} against those at home, with no squad near enough to call: ${out.now >= SHORT ? 'it will be a hard fight, but one the hall should win.' : `the hall ${out.now < SLIM ? 'would very likely fall' : 'may not hold'}.${callIt}`}${late}` : `The Steward weighs ${foe} against those at home and finds them outmatched, with no squad near enough to call.${late}`, {bad: out.now < 95, col: (P.cols || [])[0]});
  return out; }
function raidCallRead(g, P, recall){
  if (P.mon) return monCallRead(g, P, recall);
  const L = ((g.squads && g.squads.list) || []).slice().sort((a, b) => a.id - b.id), mayYours = (g.charter || {}).callSquads !== false, wc = new Set(withCompany(g));
  if (!L.length){ P.read = {held: 0, n: 0, before: 0, called: [], capped: false, late: [], yours: [], at: g.clock || 0, none: true}; return P.read; }      // no squads: nothing to call, nothing to read
  const fitOf = q => q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n]) && !wc.has(n));
  // at the hall by then for sure: only squads whose order keeps them at home (guarding or training). Every other squad goes
  // on with its jobs while scouts watch, so the Steward counts it only if he calls it (iq-m5-407, the user, 14 Dec: "we
  // shouldnt even call back more than half the guild unless its needed ... the steward will decide the right number to
  // call back so its not a wipe. but also to keep it interesting to watch")
  const home = new Set(), reach = [];
  for (const q of L){ if (!ORDERS[orderOf(q)].out && !q.trip) for (const n of q.members) home.add(n); }
  const read0 = readDefence(g, P, home, new Set()), out = {held: read0.held || 0, n: read0.n, n0: read0.n, before: read0.held || 0, called: [], capped: false, late: [], yours: [], at: g.clock || 0};
  P.read = out;
  if ((read0.held || 0) >= READ.fair){ feed(g, `The Steward reads ${P.cult ? 'the Ashen Cult\'s assault' : `${P.name}'s raid`} against those at home and calls no squad back: the hall should hold.`, {col: (P.cols || [])[0]}); return out; }      // a fair fight already: nobody called
  for (const q of L){ if (q.raidCall || fitOf(q).length < 2 || q.members.every(n => home.has(n))) continue;
    if (orderByYou(q) && !mayYours){ out.yours.push(q.name); continue; }
    const hb = homeBy(g, q, P.at); if (!hb){ if (q.trip) out.late.push(q.name); continue; }
    reach.push({q, hb}); }
  // nearest first (by the six hours), then the best fit
  reach.sort((a, b) => Math.floor((a.hb.at - (g.clock || 0)) / (6*HOUR)) - Math.floor((b.hb.at - (g.clock || 0)) / (6*HOUR)) || strength(g, b.q) - strength(g, a.q) || a.q.id - b.q.id);
  const guard = new Set(); let cur = read0;
  for (const {q, hb} of reach){ if (out.called.length >= READ.most || cur.held >= READ.fair) break;
    const h2 = new Set(home); for (const n of q.members) h2.add(n); const g2 = new Set(guard); g2.add(q.id);
    const next = readDefence(g, P, h2, g2, cur);
    if (sig(next.defenders) === sig(cur.defenders)){ out.capped = out.capped || next.defenders.length >= bellFor(next.most) + next.defenders.filter(d => d.post === 'guard').length; continue; }      // under the defence's cap it would change nothing
    guard.add(q.id); for (const n of q.members) home.add(n); cur = next;
    out.called.push({id: q.id, name: q.name, turn: hb.turn, by: hb.at, own: orderByYou(q) ? q.order : null, n: q.members.length}); }
  out.held = cur.held; out.n = cur.n;
  for (const c of out.called){ const q = L.find(z => z.id === c.id); q.raidCall = {by: P.name, at: P.at, seen: P.seen, was: orderOf(q)};
    if (c.turn) recall(g, q, 'the Steward calls it home to guard the hall'); }
  const who = P.cult ? 'the Ashen Cult\'s assault' : `${P.name}'s raid`, col = (P.cols || [])[0];
  if (out.called.length) feed(g, `The Steward calls ${and(out.called.map(c => c.name))} home to guard the hall against ${who}: without ${out.called.length === 1 ? 'it' : 'them'} the hall would very likely fall.${out.held >= READ.fair ? ' Now it should be a fair fight.' : ' Even so it will be hard.'}${out.late.length ? ` ${and(out.late)} cannot be home before the raiders arrive and ${out.late.length === 1 ? 'carries' : 'carry'} on with ${out.late.length === 1 ? 'its' : 'their'} orders.` : ''}`, {bad: out.held < READ.fair, col});
  else if (out.capped) feed(g, `The Steward reads the hall's defence against ${who} as weak, but no squad would help: a raid is fought by the watch on post and as many who answer the bell as ride at the gate (${RAID_TUNE.bell} at least), and they are home.`, {bad: true, col});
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
const matchWord = (p, beast) => p >= 130 ? 'more than a match for it' : p >= 95 ? 'a match for it' : !beast && p >= SHORT ? 'in for a hard fight they should win' : !beast && p >= SLIM ? 'in for a fight they may well lose' : p >= 65 ? 'outmatched' : 'badly outmatched';
/* the Muster board's and the treasure room's line on the call (null with no plan) */
export function callLine(g){ const R = g.realm.raids || {}, P = R.plan || R.live, I = P && P.read; if (!I || I.none) return null;
  const n = I.called.length;
  const co = I.co ? ' carries on, and the Company comes home too, as you asked.' : P.beast ? ' carries on.' : ' and the Company carry on.';
  if (I.mon) return n ? `The Steward called ${and(I.called.map(c => mid(c.name)))} home against ${P.beast ? P.horde.master : 'the horde'}. Those at home were ${matchWord(I.before, P.beast)}; with ${n > 1 ? 'them' : itOf(I.called[0].name)} they are ${matchWord(I.now, P.beast) === matchWord(I.before, P.beast) ? 'still ' : ''}${matchWord(I.now, P.beast)}. Every other squad${co}` : `No squad was called home against ${P.beast ? P.horde.master : 'the horde'}: those at the hall are ${matchWord(I.co ? I.now : I.before, P.beast)}. Every squad${co}`;
  const W = ['none', 'one', 'two', 'three', 'four', 'five', 'six'], num = k => W[k] || String(k), n0 = I.n0 || I.n, played = n ? 'played the coming raid out both ways' : `played the coming raid out ${n0 === 2 ? 'twice' : num(n0) + ' times'}`,      /* (plain words, the user, 14 Nov: "what does 3 held of 3") */
    held = (k, m) => k >= m ? 'every time' : k <= 0 ? 'not once' : `${num(k)} time${k > 1 ? 's' : ''} in ${num(m)}`, only = (k, m) => k > 0 && k < m ? 'only ' + held(k, m) : held(k, m);
  const heads = c => c.n || (((g.squads && g.squads.list) || []).find(z => z.id === c.id) || {members: []}).members.length, all = Object.keys(g.heroes || {}).length;      /* (iq-m5-407: whom he called and why, the rest carrying on with their jobs) */
  if (n){ const k = I.called.reduce((a, c) => a + heads(c), 0);
    return `The Steward called ${and(I.called.map(c => mid(c.name)))} home to guard the hall, ${k} of the guild's ${all} heroes. He ${played}: without ${n > 1 ? 'them' : itOf(I.called[0].name)} the hall held ${held(I.before, n0)}, with ${n > 1 ? 'them' : itOf(I.called[0].name)} ${held(I.held, I.n)}${I.held >= READ.fair ? '. That is enough for a fair fight, so he called no more' : '. Even so it will be hard'}. Every other squad carries on with its jobs.`; }
  if (I.before >= READ.fair) return `No squad was called home: the Steward ${played} and those who stay at the hall held it ${held(I.before, n0)}. Every squad carries on with its jobs.`;
  if (I.capped) return `The Steward ${played} and the hall held ${only(I.before, n0)}, but a raid is fought by the watch on post and as many who answer the bell as ride at the gate (${RAID_TUNE.bell} at least), so no squad would help.`;
  return `The Steward ${played} and the hall held ${only(I.before, n0)}, and no squad could be called home in time.`; }
export const CALL_TIPS = {
  raidCall: {title: 'Squads called home for a raid', what: 'When scouts are seen, the Steward reads how the hall would fare. If it would very likely fall, he calls home just enough squads to make it a fair fight, only those that can be home before the raiders arrive, nearest first.', forWhat: 'So the hall holds without calling everyone home. Called squads guard it, then go back to their orders after the protection.',
    how: 'It happens by itself; the feed and the Muster board say whom he called. The Charter\'s SQUADS IN A RAID says if he may call squads on your orders. He calls only squads that can be home before the raiders arrive; the rest carry on.'},
  'raidCall:on': {title: 'Any squad', what: 'The Steward may call home squads you gave an order to, for the raid only, if it can be home before the raiders arrive.', forWhat: 'The hall comes first; your order comes back after the raid.', how: 'Choose it on the Charter (GUILD, then CHARTER), under SQUADS IN A RAID.'},
  'raidCall:off': {title: 'Only his own', what: 'The Steward calls home only squads whose orders he set; yours stay as you set them, even if the hall may fall.', forWhat: 'For when you want your squads\' orders kept whatever comes.', how: 'Choose it on the Charter (GUILD, then CHARTER), under SQUADS IN A RAID.'},
  raidOnMap: {title: 'Show on map', what: 'Glides the realm map to the raiders where they are now.', forWhat: 'To see how close they are to the hall, and what still lies between.',
    how: 'Tap SHOW ON MAP on the raiders\' card or in the treasure room. A guild musters outside its home until it rides, and camps at night. Guilds raiding together each have a button on the card. The Cult gathers on the ridge above the hall.'},
  raiders: {title: 'Raiders on the road', what: 'The raiding party, riding from its own guild\'s home to the hall along the roads: by day, camped by the road at night. It strikes when it arrives.', forWhat: 'So you can see where the attackers are and how long the hall has.',
    how: 'Tap them on the realm map for who they are, how many and when they arrive. Guards on post and squads at home help the defence; the Steward calls squads home if the hall would very likely fall.'}};

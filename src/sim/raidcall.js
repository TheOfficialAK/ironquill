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
   - The Company is not called here (sim/company.js stewardNext already brings it home when the hall is threatened).
   Hooks for G5: READ (its bar), readDefence (any defence party), and plan.read (what was read, for the boards).
   Deterministic: no dice, only the raid's own seeded fight on seeds of the plan. */
import { DAY, HOUR, dayNo } from './realm.js';
import { hashSeed } from './rng.js';
import { resolveRaid } from './run.js';
import { raidDefenders, homeAdvantage, hallTre, vaultTier, wardensAt, warbandSize, RAID_TUNE } from './vault.js';
import { guildLevel, injured, oldBeds } from './hall.js';
import { cultParty } from './cult.js';
import { ORDERS, orderOf, orderByYou } from './muster.js';
import { awayNames } from './company.js';
import { withCompany } from './pack.js';
import { familyHome, EM, EM_WORDS } from './alastair.js';      // Alastair, Master Emeritus (iq-m5-321)

/* the reading: how many readings, how many of them must hold for a fair fight; at most `most` squads called */
export const READ = {seeds: 3, fair: 2, most: 6};
const clone = o => JSON.parse(JSON.stringify(o));
const hourOf = at => Math.floor(((at || 0) % DAY) / HOUR);
/* the raiding party as the raid will find it: the rival's (or the Cult's) */
export const raidParty = (g, P) => P.cult ? cultParty(g) : ((g.realm.rivals || {}).list || []).find(z => z.id === P.by) || null;
/* when a squad can be at the hall: now (at home), the hour it comes home anyway, the hour it would be back if turned now
   on its outward road; null when it cannot be back before `at` */
export function homeBy(g, q, at){
  const T = q.trip, t = g.clock || 0; if (!T) return {at: t, turn: false};
  if (T.recalled) return T.end <= at ? {at: T.end, turn: false} : null;
  if (T.end <= at) return {at: T.end, turn: false};
  if (t < T.arrive){ const back = t + (t - T.start); return back <= at ? {at: back, turn: true} : null; }
  return null;      // in its dungeon, or on its way home too late
}
/* the defence read against the plan: the share of READ.seeds readings the hall holds, and who would fight. `home`: the
   squads' names counted at the hall by then; `guard`: squads set to guard the hall for the reading */
export function readDefence(g, P, home, guard){
  const q = raidParty(g, P); if (!q || !q.heroes || q.heroes.length < 3) return {p: 1, n: 0, defenders: []};
  const hr = hourOf(P.at), away = awayNames(g).filter(n => !home.has(n)), L = (g.squads && g.squads.list) || [];
  const was = L.map(z => z.raidCall); for (const z of L) if (guard.has(z.id)) z.raidCall = z.raidCall || {read: true};
  let defenders; try { defenders = raidDefenders(g, hr, away); } finally { L.forEach((z, i) => { if (was[i] === undefined) delete z.raidCall; else z.raidCall = was[i]; }); }
  if (!defenders.length) return {p: 0, n: READ.seeds, defenders};
  const base = {level: guildLevel(g), rank: g.realm.rank, rooms: {...(g.rooms || {})}, hall: hallTre(g), vt: vaultTier(g), defenders, wardens: wardensAt(g, hr), scouted: true,
    rival: {id: q.id, name: q.name, cols: q.banner.cols, cult: !!q.cult}, potions: 4, charter: clone(g.charter || {}), bonds: clone(g.bonds || {}), home: homeAdvantage(g, q, hr)};
  const top = q.heroes.slice().sort((a, b) => b.lv - a.lv).map(h => ({cls: h.cls, lv: h.lv, name: h.name}));
  let held = 0;
  const most = warbandSize(g, q, {int: () => 0});      // (iq-m5-218, G5: the warband as many as they may bring, and one fewer)
  for (let k = 0; k < READ.seeds; k++){ const n = Math.max(Math.min(q.heroes.length, RAID_TUNE.min), most - (k % 2));
    const run = resolveRaid(clone(Object.assign({}, base, {seed: hashSeed('raidread', q.id, P.at | 0, k) >>> 0, raiders: top.slice(0, n)})));
    if (run.result.won) held++; }
  return {p: held / READ.seeds, held, n: READ.seeds, defenders};
}
const strength = (g, q) => q.members.reduce((a, n) => a + ((g.heroes[n] && !injured(g, g.heroes[n])) ? (g.heroes[n].lv || 1) : 0), 0);
const sig = D => D.map(d => d.name).sort().join('|');
const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
function feed(g, text, o){ const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
/* the Steward's call, once a plan is made (from sim/squads.js squadsHour, the hour after the scouting); recall: the
   squads' own turn-back. Writes plan.read {held, n, before, called, capped, late, yours} and sets q.raidCall */
export function raidCall(g, P, recall){
  const L = ((g.squads && g.squads.list) || []).slice().sort((a, b) => a.id - b.id), mayYours = (g.charter || {}).callSquads !== false, wc = new Set(withCompany(g));
  if (!L.length){ P.read = {held: 0, n: 0, before: 0, called: [], capped: false, late: [], yours: [], at: g.clock || 0, none: true}; return P.read; }      // no squads: nothing to call, nothing to read
  const fitOf = q => q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n]) && !wc.has(n));
  // at the hall by then anyway: squads at home (no squad sets out while a raid threatens) and those home before it
  const home = new Set(), reach = [];
  for (const q of L){ const hb = homeBy(g, q, P.at); if (hb && !hb.turn) for (const n of q.members) home.add(n); }
  const read0 = readDefence(g, P, home, new Set()), out = {held: read0.held || 0, n: read0.n, before: read0.held || 0, called: [], capped: false, late: [], yours: [], at: g.clock || 0};
  P.read = out;
  if ((read0.held || 0) >= READ.fair) return out;      // a fair fight already: nobody called
  for (const q of L){ if (q.raidCall || fitOf(q).length < 2) continue;
    if (orderByYou(q) && !mayYours){ out.yours.push(q.name); continue; }
    const hb = homeBy(g, q, P.at); if (!hb){ if (q.trip) out.late.push(q.name); continue; }
    reach.push({q, hb}); }
  // nearest first (by the six hours), then the best fit
  reach.sort((a, b) => Math.floor((a.hb.at - (g.clock || 0)) / (6*HOUR)) - Math.floor((b.hb.at - (g.clock || 0)) / (6*HOUR)) || strength(g, b.q) - strength(g, a.q) || a.q.id - b.q.id);
  const guard = new Set(); let cur = read0;
  for (const {q, hb} of reach){ if (out.called.length >= READ.most || cur.held >= READ.fair) break;
    const h2 = new Set(home); if (hb.turn) for (const n of q.members) h2.add(n); const g2 = new Set(guard); g2.add(q.id);
    const next = readDefence(g, P, h2, g2);
    if (sig(next.defenders) === sig(cur.defenders)){ out.capped = out.capped || next.defenders.length >= RAID_TUNE.bell + next.defenders.filter(d => d.post === 'guard').length; continue; }      // under the defence's cap it would change nothing
    guard.add(q.id); if (hb.turn) for (const n of q.members) home.add(n); cur = next;
    out.called.push({id: q.id, name: q.name, turn: hb.turn, by: hb.at, own: orderByYou(q) ? q.order : null}); }
  out.held = cur.held;
  for (const c of out.called){ const q = L.find(z => z.id === c.id); q.raidCall = {by: P.name, at: P.at, was: orderOf(q)};
    if (c.turn) recall(g, q, 'the Steward calls it home to guard the hall'); }
  const who = P.cult ? 'the Ashen Cult\'s assault' : `${P.name}'s raid`, col = (P.cols || [])[0];
  if (out.called.length) feed(g, `The Steward calls ${and(out.called.map(c => c.name))} home to guard the hall against ${who}: without ${out.called.length === 1 ? 'it' : 'them'} the hall would very likely fall.${out.held >= READ.fair ? ' Now it should be a fair fight.' : ' Even so it will be hard.'}${out.late.length ? ` ${and(out.late)} cannot be home before the raiders arrive and ${out.late.length === 1 ? 'carries' : 'carry'} on with ${out.late.length === 1 ? 'its' : 'their'} orders.` : ''}`, {bad: out.held < READ.fair, col});
  else if (out.capped) feed(g, `The Steward reads the hall's defence against ${who} as weak, but no squad would help: a raid is fought by the watch on post and up to ${RAID_TUNE.bell} who answer the bell, and they are home.`, {bad: true, col});
  else if (out.late.length || out.yours.length) feed(g, `The Steward reads the hall's defence against ${who} as weak${out.late.length ? `, and ${and(out.late)} cannot be home before the raiders arrive, so ${out.late.length === 1 ? 'it carries' : 'they carry'} on with ${out.late.length === 1 ? 'its' : 'their'} orders` : ''}${out.yours.length ? `${out.late.length ? '; ' : ', and '}the Charter leaves ${and(out.yours)} on your orders` : ''}.`, {bad: true, col});
  return out;
}
/* the Master Emeritus called to the gate (iq-m5-321, the user, 18 Nov: he fights "in a full raid against the hall when the
   hall is not sufficiently defended"): once the squads' call is made, and at the latest EM.raid.before hours before the
   raiders come, the Steward reads the defence again with the squads he called (readDefence, the same reading): if it is no
   fair fight (fewer than READ.fair of READ.seeds held) and the family is home, Alastair goes down to the gate. Kept on the
   plan (P.em) so the raid's start (sim/vault.js) and the Quarter (view/hallmap.js) read the same answer. Hourly from
   sim/squads.js; deterministic (the readings' own seeds) */
export function emeritusCall(g){
  const R = g.realm.raids || {}, P = R.plan; if (!P || P.em || !familyHome(g) || !P.read || (g.clock || 0) >= P.at) return null;
  if (P.at - (g.clock || 0) > EM.raid.before*HOUR && !(P.read.called || []).length && !P.read.none) return null;      // (with no squads to call the reading comes nearer the hour)
  return emeritusRead(g, P); }
export function emeritusRead(g, P){
  const L = (g.squads && g.squads.list) || [], home = new Set(), guard = new Set();
  for (const q of L){ const hb = homeBy(g, q, P.at); if (q.raidCall){ guard.add(q.id); if (hb) for (const n of q.members) home.add(n); } else if (hb && !hb.turn) for (const n of q.members) home.add(n); }
  const rd = readDefence(g, P, home, guard), join = familyHome(g) && !!rd.n && (rd.held || 0) < READ.fair;      /* (no raiders to read, nothing to answer) */
  P.em = {held: rd.held || 0, n: rd.n || READ.seeds, join, at: g.clock || 0};
  if (join) feed(g, EM_WORDS.raidCall(P.cult ? 'the Ashen Cult\'s assault' : `${P.name}'s raid`), {bad: true, col: (P.cols || [])[0], emeritus: true});
  return P.em; }
/* the call ends after the raid and the two days of protection (or when the scouts go with no raid): each squad back to
   its own order; hourly from sim/squads.js */
export function raidCallHour(g){
  const R = g.realm.raids || {}, on = !!(R.plan || R.live) || (g.clock || 0) < (R.protectUntil || 0);
  if (on) return;
  for (const q of (g.squads && g.squads.list) || []) if (q.raidCall){ delete q.raidCall;
    { const o = ORDERS[orderOf(q)].say, L = [`${q.name} goes back to its own orders: ${o}.`, `${q.name} stands down from guarding the hall and goes back to its orders: ${o}.`, `The raid behind it, ${q.name} returns to its own orders: ${o}.`];      // (a few ways of saying it, iq-m5-202)
      feed(g, L[(String(q.id).length + dayNo(g)) % L.length]); } }
}
/* the Muster board's and the treasure room's line on the call (null with no plan) */
export function callLine(g){ const R = g.realm.raids || {}, P = R.plan || R.live, I = P && P.read; if (!I || I.none) return null;
  const n = I.called.length;
  const W = ['none', 'one', 'two', 'three', 'four', 'five', 'six'], num = k => W[k] || String(k), played = `played the coming raid out ${num(I.n)} times`,      /* (plain words, the user, 14 Nov: "what does 3 held of 3") */
    held = k => k >= I.n ? 'every time' : k <= 0 ? 'not once' : `in ${num(k)} of ${num(I.n)}`, only = k => k > 0 && k < I.n ? 'only ' + held(k) : held(k);
  if (n) return `The Steward called ${and(I.called.map(c => c.name))} home to guard the hall. He ${played}: without them the hall held ${held(I.before)}, with them ${held(I.held)}.`;
  if (I.before >= READ.fair) return `The Steward ${played} and the hall held ${held(I.before)}: no squad called home.`;
  if (I.capped) return `The Steward ${played} and the hall held ${only(I.before)}, but a raid is fought by the watch on post and up to ${RAID_TUNE.bell} who answer the bell, so no squad would help.`;
  return `The Steward ${played} and the hall held ${only(I.before)}, and no squad could be called home in time.`; }
export const CALL_TIPS = {
  raidCall: {title: 'Squads called home for a raid', what: 'When scouts are seen, the Steward reads how the hall would fare. If it would very likely fall, he calls home just enough squads to make it a fair fight, only those that can be home before the raiders arrive, nearest first.', forWhat: 'So the hall holds without calling everyone home. Called squads guard it, then go back to their orders after the protection.',
    how: 'It happens by itself; the feed and the Muster board say whom he called. The Charter\'s SQUADS IN A RAID says if he may call squads on your orders. He calls only squads that can be home before the raiders arrive; the rest carry on.'},
  'raidCall:on': {title: 'Any squad', what: 'The Steward may call home squads you gave an order to, for the raid only, if it can be home before the raiders arrive.', forWhat: 'The hall comes first; your order comes back after the raid.', how: 'Choose it on the Charter (GUILD, then CHARTER), under SQUADS IN A RAID.'},
  'raidCall:off': {title: 'Only his own', what: 'The Steward calls home only squads whose orders he set; yours stay as you set them, even if the hall may fall.', forWhat: 'For when you want your squads\' orders kept whatever comes.', how: 'Choose it on the Charter (GUILD, then CHARTER), under SQUADS IN A RAID.'},
  raiders: {title: 'Raiders on the road', what: 'The raiding party, riding from its own guild\'s home to the hall along the roads: by day, camped by the road at night. It strikes when it arrives.', forWhat: 'So you can see where the attackers are and how long the hall has.',
    how: 'Tap them on the realm map for who they are, how many and when they arrive. Guards on post and squads at home help the defence; the Steward calls squads home if the hall would very likely fall.'}};

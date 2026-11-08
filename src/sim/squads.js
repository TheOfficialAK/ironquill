/* The guild's squads (iq-m5-012): every hero outside the Company who is on party duty belongs to a squad of three or
   four under a squad leader (the strongest and sharpest of them). Squads are autonomous: when rested and fit, they pick
   their own contracts (cautiously, a touch under their level, never a Deathmark battle, never where the Company or
   another squad is headed), walk out, delve and walk home. Their contracts are settled by the time-away summary model
   on the hall clock, and pay the guild like any other: gold, loot, renown, XP, the Bestiary, and the odd wound.
   When raiders or the Cult are seen coming, squads stay home and those still on the outward road turn back; the player
   can also call any squad home. Squad heroes can be promoted into the Company (sim/company.js).
   Seeded from the hall clock: the same hours give the same squads and the same contracts. */
import { fills } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { SITES, GRADES, HOUR, DAY, siteById, siteLevel, blocked, entrances, dayNo, roman } from './realm.js';
import { injured, postBound, pastOldBeds } from './hall.js';
import { startOf, settle } from './guild.js';
import { contractOpts } from './trip.js';
import { resolveContract } from './away.js';
import { relicPower } from './relics.js';
import { noteBeyond, snapParty } from './beyond.js';      // a squad's fight, to watch (iq-m5-067)
import { fixCompany, pathBetween, legHours } from './company.js';
import { earn } from './ledger.js';
import { gearHold } from './wear.js';
import { withNights, legAt, reversePath, hourOfClock } from './travel.js';
import { findQuest, joinPath, timeAtLen, taskHours, settleQuest, takeLine, endLine, questWhere } from './squadquests.js';      // their own quests (iq-m5-071)
import { along } from './realm.js';
import { placePt, placeName } from './company.js';

const KIND = ['Lance', 'Band', 'Blades', 'Watch', 'Spears', 'Lanterns', 'Wardens', 'Hounds', 'Shields', 'Ravens'];
const PENNANT = [['#2a4a7a', '#e8d070'], ['#6a2a2a', '#f0e0c0'], ['#2a5a3a', '#e8e0b0'], ['#4a2a6a', '#e0c8f0'], ['#5a4a1a', '#f0d890'], ['#1a4a4a', '#c8f0e8']];
/* (iq-m5-163: the barracks now rises to tier 5; until the guild growth's G2 the squads keep today's cap, one and one for
   each of its first three tiers, at most four) */
export const squadCap = g => Math.min(4, 1 + Math.min(3, (g.rooms || {}).barracks || 0));
const REST = {Push: 1.5, Balanced: 3, Protect: 5};
/* the share of a squad's gold that goes to the guild (tuned so the guild's gold per day matches iq-m5-011's) */
export const SQ_TUNE = {share: .1, renown: .25};      // and a quarter of the renown, so the squads never outpace the Company (28 Oct)

export function fixSquads(g){
  const S = g.squads || (g.squads = {});
  if (!Array.isArray(S.list)) S.list = [];
  if (S.nextId == null) S.nextId = 1;
  for (const q of S.list){ if (!q.record) q.record = {won: 0, lost: 0, gold: 0, renown: 0}; q.members = q.members.filter(n => g.heroes[n]); }
  return S;
}
export const squadOf = (g, n) => fixSquads(g).list.find(q => q.members.includes(n)) || null;
const lead = h => (h.lv || 1) + 10*(h.acumen || .6) + (h.mood || 0);
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };

/* who may serve in a squad: party-duty heroes outside the Company and not standing in with it */
function eligible(g){
  const C = fixCompany(g);
  const lent = new Set(((g.realm && g.realm.loans) || []).map(L => L.name));      // (away, lent to another guild: sim/loans.js)
  const past = pastOldBeds(g);      // (iq-m5-163: until G2, the heroes past the old barracks' beds rest at home on the retainer, sim/hall.js)
  return Object.entries(g.heroes).filter(([n, h]) => !C.members.includes(n) && h.duty === 'party' && !postBound(h) && !lent.has(n) && !past.has(n)).map(([n]) => n);
}
/* heroes out with the Company as stand-ins: still in their squad, but not free to go with it */
const withCompany = g => new Set([...((g.realm.trip && g.realm.trip.party) || []), ...((g.realm.trip && g.realm.trip.carry) || []),
  ...((g.realm.rejoin || []).filter(q => !(q.to === 'hall' && (q.phase === 'mend' || q.phase === 'wait'))).map(q => q.name))]);      // (and the Company's wounded, and anyone on a journey of their own: not free until home, iq-m5-093)
/* keep the squads in step with the roster: members who left party duty or joined the Company drop out (when the squad
   is home), squads under three disband, and new squads form from the heroes left over */
function form(g, r){
  const S = fixSquads(g), ok = new Set(eligible(g));
  for (const q of S.list) if (!q.trip) q.members = q.members.filter(n => ok.has(n));
  for (const q of S.list.filter(q => !q.trip && q.members.length < 3)){ S.list.splice(S.list.indexOf(q), 1); if (q.members.length || q.record.won) feed(g, `${q.name} disbands; its heroes wait for a new squad.`); }
  for (const q of S.list) if (!q.trip && !q.members.includes(q.leader)) q.leader = q.members.slice().sort((a, b) => lead(g.heroes[b]) - lead(g.heroes[a]))[0];
  const taken = new Set(S.list.flatMap(q => q.members)), wc = withCompany(g);
  // a squad prefers someone who heals (iq-m5-127, the user, 4 Nov: "squads prefer a healer seat", the way the Company does;
  // prefer, never require): a home squad with room takes in a free healer first when it has none, else whoever leads
  // best, keeping the healers free for a squad without one; a full home squad with nobody who heals trades its weakest
  // hand for a free healer; and two squads at home swap, one with two healers giving one for a hand of the other's
  const heals = n => fills(g.heroes[n].cls, 'healer'), hasHeal = q => q.members.some(heals), byLead = (a, b) => lead(g.heroes[b]) - lead(g.heroes[a]) || (a < b ? -1 : 1);
  const freeNow = () => [...ok].filter(n => !taken.has(n) && !wc.has(n)).sort(byLead);
  for (const q of S.list) if (!q.trip && q.members.length < 4){ const F0 = freeNow(), h0 = hasHeal(q), n = (!h0 && F0.find(heals)) || F0.find(n => !(h0 && heals(n))) || F0[0]; if (n){ q.members.push(n); taken.add(n); } }
  for (const q of S.list) if (!q.trip && !hasHeal(q)){ const hn = freeNow().find(heals); if (!hn) continue; const out = q.members.filter(n => n !== q.leader).sort(byLead).pop(); if (!out) continue;
    q.members[q.members.indexOf(out)] = hn; taken.add(hn); taken.delete(out); }
  for (const q of S.list) if (!q.trip && !hasHeal(q)){ const o = S.list.find(o => o !== q && !o.trip && o.members.filter(heals).length >= 2); if (!o) continue;
    const hn = o.members.filter(n => heals(n) && n !== o.leader).sort(byLead)[0], out = q.members.filter(n => n !== q.leader && !heals(n)).sort(byLead).pop(); if (!hn || !out) continue;
    o.members[o.members.indexOf(hn)] = out; q.members[q.members.indexOf(out)] = hn; }
  let free = [...ok].filter(n => !taken.has(n) && !wc.has(n)).sort((a, b) => lead(g.heroes[b]) - lead(g.heroes[a]) || (a < b ? -1 : 1));
  while (free.length >= 3 && S.list.length < squadCap(g)){
    const leader = free[0], L = g.heroes[leader], rest = free.slice(1), pick = [leader];
    for (const seat of ['front', 'healer']) if (!pick.some(n => fills(g.heroes[n].cls, seat))){ const n = rest.find(n => fills(g.heroes[n].cls, seat) && !pick.includes(n)); if (n) pick.push(n); }      // someone at the front, someone who heals (iq-m5-066)
    const spare = free.length - 4 >= 3;      // (another squad may form from those left: a second healer stays for it, iq-m5-127)
    for (const n of rest.slice().sort((a, b) => (spare ? (heals(a) && pick.some(heals)) - (heals(b) && pick.some(heals)) : 0) || Math.abs((g.heroes[a].lv || 1) - (L.lv || 1)) - Math.abs((g.heroes[b].lv || 1) - (L.lv || 1)))) if (pick.length < 4 && !pick.includes(n)) pick.push(n);
    const id = S.nextId++, fam = leader.split(' ')[1] || leader;
    const q = {id, name: `${fam}'s ${KIND[hashSeed(leader, id) % KIND.length]}`, leader, members: pick, cols: PENNANT[id % PENNANT.length], trip: null, readyAt: g.clock || 0, record: {won: 0, lost: 0, gold: 0, renown: 0}};
    S.list.push(q); feed(g, `${leader} forms a squad, ${q.name}, with ${and(pick.slice(1))}.`, {good: true});
    free = free.filter(n => !pick.includes(n));
  }
}
/* where a squad is on its contract: 'out' and 'back' with the fraction of the road walked, or 'delve' */
export function squadAt(g, q){
  const T = q.trip; if (!T) return null; const t = g.clock || 0;
  if (T.recalled) return {phase: 'back', f: Math.max(0, Math.min(1, (t - T.turn) / Math.max(1, T.end - T.turn))), back: true, f0: T.f0, mode: 'foot'};
  // f: the share of the road's length covered; mode: on foot, by coach..., or 'camp' (halted for the night)
  if (t < T.arrive){ const a = legAt(T.legs, (t - T.start) / Math.max(1, T.arrive - T.start)); return {phase: 'out', f: a.l, mode: a.mode}; }
  if (t < T.done) return {phase: 'delve', f: 1};
  const b = legAt(T.legsB, (t - T.done) / Math.max(1, T.end - T.done)); return {phase: 'back', f: b.l, back: true, mode: b.mode};
}
/* a squad picks its contract: close to a touch under its level, no Deathmark, nowhere another of the guild's parties is */
const squadLv = (g, q) => q.members.reduce((a, n) => a + (g.heroes[n].lv || 1), 0) / q.members.length;
/* the sites a squad may take: no Deathmark, nowhere another of the guild's parties is, never one of the Company's quest
   dungeons (iq-m5-071) */
function candidates(g, q){
  const lv = squadLv(g, q), T = g.realm.trip;
  const busy = new Set(fixSquads(g).list.filter(z => z.trip && z.trip.site).map(z => z.trip.site)); if (T && T.site) busy.add(T.site);
  return SITES.filter(s => !blocked(g, s) && !GRADES[s.grade].deathmark && !busy.has(s.id) && !s.quest && siteLevel(g, s) <= lv + 2);
}
function pickFor(g, q, r){
  const lv = squadLv(g, q), c = candidates(g, q);
  if (!c.length) return null;
  return c.map(s => [s, Math.abs(siteLevel(g, s) - (lv - 1)) + r()*2.5 - ((g.realm.sites[s.id] || {}).grown || 0)]).sort((a, b) => a[1] - b[1])[0][0];
}
/* recall: a squad still on the outward road turns back; one in a dungeon comes home when it is done */
export function recall(g, q, why){
  const T = q.trip; if (!T || T.recalled) return false; const t = g.clock || 0;
  if (t >= T.arrive){ T.callHome = true; return false; }
  const f = legAt(T.legs, (t - T.start) / Math.max(1, T.arrive - T.start)).l;      // how far along the road it had got
  Object.assign(T, {recalled: true, turn: t, end: t + (t - T.start), f0: f});
  feed(g, `${q.name} turns back for the hall${why ? `: ${why}` : ''}.`);
  return true;
}
/* one in-game hour of the squads; returns true when a contract was settled (the caller saves the boss knowledge) */
export function squadsHour(g, know){
  const R = g.realm, S = fixSquads(g), hr = Math.floor((g.clock || 0) / HOUR), r = rng(hashSeed('squads', hr, R.seed));
  let settled = false; const threat = !!(R.raids && (R.raids.plan || R.raids.live));
  form(g, r);
  for (const q of S.list){
    const T = q.trip;
    if (T){
      if (threat && !T.recalled && (g.clock || 0) < T.arrive) recall(g, q, 'the hall is threatened');
      if (!T.recalled && !T.settled && (g.clock || 0) >= T.done){ if (T.sq){ if (finishQuest(g, q, know)) settled = true; } else { settleSquad(g, q, know); settled = true; } }
      if ((g.clock || 0) >= T.end){ q.trip = null; q.readyAt = (g.clock || 0) + REST[(g.charter || {}).care || 'Balanced']*HOUR*(1 - relicPower(g, 'rest')); }
      continue;
    }
    if (threat || (g.clock || 0) < (q.readyAt || 0)) continue;
    const wc = withCompany(g), fit = q.members.filter(n => !injured(g, g.heroes[n]) && !wc.has(n));
    if (fit.length < 3 || r() > .6) continue; if (gearHold(g, fit)){ if (globalThis.__IQ_GEARSKIP) globalThis.__IQ_GEARSKIP.n++; continue; }      // worn gear mended before the next contract (sim/wear.js; the dice drawn first, so a squad's stream is as it was)
    const site = pickFor(g, q, r); if (!site) continue;
    // or work of their own from a town's notice board (iq-m5-071): on its own stream, so the contracts' dice are as they were
    { const qr = rng(hashSeed('squadq', q.id, hr, R.seed));
      const Q = findQuest(g, q, squadLv(g, q), candidates(g, q), (a, b) => legHours(g, pathBetween(a, b, g)), qr);
      if (Q){ r.int(0, entrances(site).length - 1); startQuest(g, q, fit, Q, qr); continue; } }      // (the entrance's die drawn as for a contract)
    // squads keep the road's hours like everyone travelling (the user, 31 Oct): by day, camped by the road at night,
    // pressing on when the dungeon or the hall is near (sim/travel.js withNights)
    const ents = entrances(site), e = ents[r.int(0, ents.length - 1)], t0 = g.clock || 0, raw = pathBetween('hall', site.id, g), path = withNights(raw, hourOfClock(t0)), hours = legHours(g, path), G = GRADES[site.grade];
    const arrive = t0 + hours*HOUR, done = arrive + G.floors*.8*HOUR, back = withNights(reversePath(raw), hourOfClock(done)), bh = legHours(g, back);
    q.trip = {site: site.id, ent: e.k, party: fit, seed: hashSeed('squad', q.id, t0 | 0, R.seed) >>> 0, start: t0, arrive, done, end: done + bh*HOUR, path, legs: path.legs || null, legsB: back.legs || null};
  }
  return settled;
}
/* a squad sets out on a quest of its own: hall, the town (and on to the second town or the lair), the work, home */
function startQuest(g, q, fit, Q, r){
  const R = g.realm, t0 = g.clock || 0, hall = pathBetween('hall', Q.from, g);
  const raw = Q.kind === 'escort' ? joinPath(hall, pathBetween(Q.from, Q.to, g)) : Q.kind === 'lair' ? joinPath(hall, pathBetween(Q.from, Q.site, g)) : hall;
  const path = withNights(raw, hourOfClock(t0)), hours = legHours(g, path), arrive = t0 + hours*HOUR;
  const viaAt = raw.cut != null ? t0 + timeAtLen(path.legs, raw.cut)*hours*HOUR : arrive;
  const done = arrive + taskHours(Q, r)*HOUR, back = withNights(pathBetween(Q.dest, 'hall', g), hourOfClock(done)), bh = legHours(g, back);
  const site = Q.kind === 'lair' ? siteById(Q.site) : null, ents = site ? entrances(site) : null;
  q.trip = {site: site ? site.id : null, ent: ents ? ents[r.int(0, ents.length - 1)].k : null, sq: Q, dest: Q.dest, party: fit, seed: hashSeed('squadq', q.id, t0 | 0, R.seed) >>> 0, start: t0, arrive, viaAt, done, end: done + bh*HOUR, path, legs: path.legs || null, legsB: back.legs || null, pathB: back};
  feed(g, takeLine(q, Q), {squad: q.id});
}
/* a quest's work done: a lair is settled as the squad's contract first; the town pays by the outcome (sim/squadquests.js) */
function finishQuest(g, q, know){
  const T = q.trip; T.settled = true; const won = T.sq.kind === 'lair' ? settleSquad(g, q, know, true) : null;
  const o = settleQuest(g, q, T, won); feed(g, endLine(q, T.sq, o), {good: o.ok, bad: !o.ok && !!o.hurt, squad: q.id});
  return T.sq.kind === 'lair';
}
/* a squad's contract, settled by the summary model; the feed says who it was; returns whether it was won */
function settleSquad(g, q, know, forQuest){
  const T = q.trip, site = siteById(T.site), names = T.party.filter(n => g.heroes[n]); T.settled = true; if (names.length < 2) return false;
  const opts = contractOpts(g, site, T.ent, true), gs = startOf(g, site, names); gs.mods = null;      // (a squad never carries the Company's Heat, iq-m5-199)
  const res = resolveContract(gs, opts, T.seed, know); res.ropts = opts; res.squad = q.id; res.squadName = q.name; res.renownShare = SQ_TUNE.renown;
  // a squad's kills count half towards the Bestiary: the chapters are the Company's to earn
  const M = res.result.monsters; if (M && M.kills) for (const k in M.kills) M.kills[k] = Math.round(M.kills[k] / 2);
  const R = g.realm, before = new Set(R.feed), applied = g.applied, gold0 = g.gold, rn0 = R.renown;
  settle(g, res); g.applied = applied;            // the Company's own settled contract keeps its guard
  for (const e of R.feed.filter(e => !before.has(e))) e.text = /^The (party|Company) /.test(e.text) ? e.text.replace(/^The (party|Company) /, `${q.name} `) : /^(First clear of|Cleared) /.test(e.text) ? `${q.name}: ${e.text[0].toLowerCase()}${e.text.slice(1)}` : e.text;
  // a squad keeps most of its takings as its own pay and upkeep and hands the guild its share (so the guild's gold grows
  // at the pace it did before the squads: iq-m5-013, the user's ask); the Banner of the First Company raises the share
  { const earned = g.gold - gold0, keep = Math.round(earned * (1 - Math.min(1, SQ_TUNE.share * (1 + relicPower(g, 'squad'))))); if (keep > 0){ const ks = Math.min(keep, Math.round(keep * Math.max(0, res.result.gold || 0) / Math.max(1, earned))); earn(g, -ks, 'squads'); if (keep > ks) earn(g, -(keep - ks), 'sales'); } }      // the books: the squad's pay, from its contract's gold and its sales alike
  const won = res.result.won; q.record[won ? 'won' : 'lost']++; q.record.gold += g.gold - gold0; q.record.renown += R.renown - rn0;
  q.last = {day: dayNo(g), site: site.id, won, gold: g.gold - gold0};
  noteBeyond(g, {kind: 'squad', seed: T.seed >>> 0, party: snapParty(g, names), lv: opts.level, grade: site.grade, fam: ((opts.monsters || {}).list || [{}])[0].fam || 'undead', won, land: {terrain: site.terrain}, where: site.name, sub: `${q.name} at ${site.name}`, line: `${q.name} ${won ? 'cleared' : 'fell back from'} ${site.name}.`});
  for (const n of res.result.fallen || []) q.members = q.members.filter(m => m !== n);
  void forQuest; return won;
}
/* the squad roster as the HUD shows it */
export function squadLine(g, q){
  const A = squadAt(g, q), s = q.trip && siteById(q.trip.site);
  if (!A) return injuredCount(g, q) ? `Resting at the hall (${injuredCount(g, q)} wounded)` : (g.clock || 0) < (q.readyAt || 0) ? 'Resting at the hall' : 'At the hall, ready';
  if (q.trip.recalled) return 'Turning back for the hall';
  if (q.trip.sq){ const w = questWhere(g, q.trip, A.phase); if (w) return A.mode === 'camp' ? `${w}; camped by the road for the night` : w; return `Walking home from ${placeName(q.trip.dest)}`; }
  if (A.mode === 'camp') return A.phase === 'out' ? `Camped by the road to ${s.name}` : `Camped by the road home from ${s.name}`;
  if (A.phase === 'out') return `On the road to ${s.name}`;
  if (A.phase === 'delve') return `In ${s.name} (Grade ${roman(s.grade)})`;
  return `Walking home from ${s.name}`;
}
/* where on the map a squad is now (the realm map's pennant, following it, the continuity engine): the hall, the road, or
   where its contract or quest's work is (iq-m5-071) */
export function squadPt(g, q){
  const A = squadAt(g, q); if (!A) return placePt('hall');
  const T = q.trip;
  if (A.phase === 'delve') return placePt(T.dest || T.site);
  if (T.recalled) return along(T.path, (A.f0 || 0)*(1 - A.f)).slice(0, 2);
  if (A.back){ const p = T.pathB || reversePath(T.path); return along(p, Math.max(0, Math.min(1, A.f))).slice(0, 2); }
  return along(T.path, Math.max(0, Math.min(1, A.f))).slice(0, 2);
}
/* what a squad is doing, a word for the card's chip: at the hall, on the road, camped, in a dungeon, on a quest's work */
export function squadState(g, q){ const A = squadAt(g, q); if (!A) return injuredCount(g, q) ? 'mending' : 'hall'; if (A.mode === 'camp') return 'camp'; if (A.phase === 'delve') return q.trip.sq && q.trip.sq.kind !== 'lair' ? 'work' : 'dungeon'; return 'road'; }
const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
const injuredCount = (g, q) => q.members.filter(n => injured(g, g.heroes[n])).length;
export { DAY };

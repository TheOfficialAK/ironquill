/* A hero lent out, for real (iq-m5-144, the user's point 21: "a loaned hero should not resolve instantly; watch them
   work when it is interesting"). Before, saying yes to another guild's request for a hero paid at once, marked the hero
   hurt for a day at the hall and offered the fight to watch straight away. Now the hero really goes:
     out   from the hall to the other guild's dungeon by the roads, coaches and boats, camping by the road at night like
           everyone travelling (sim/rejoin.js trek, sim/travel.js withNights);
     job   a day's work there beside the other guild: the fight is settled as it begins (its own seeded stream, nothing
           else's dice) and noted to be watched (sim/beyond.js noteBeyond: the WATCH chip on the realm card while it is on,
           the scene played to end as it ended);
     back  home again by the roads;
     home  only now the pay, the favour (the other guild's standing), what they learned and any knock they took.
   The hero is away from the hall the whole time (sim/company.js awayNames and heroWhere, the continuity engine's
   whereAll), never on a squad, a guard post or a stand-in's seat meanwhile, and seen on the realm map (view/realmmap.js
   with loanAt). Kinds: 'rival' (sim/rivals.js answerRequest); written so another lender (a noble house) can use it.
   State g.realm.loans: [{id, name, kind, from, guild, col, site, gold, phase, start, end, path, jobEnd, res, seed}];
   g.realm.loanLog keeps the last few. Called hourly from basesHour (sim/camps.js). Deterministic: no Math.random. */
import { tourneyLoanHour, tourneyLoanLine, tourneyLoanWhere } from './tourney.js';      // the Guild Tourney's four (iq-m5-344)
import { whole } from './numfmt.js';
import { noteBack } from './backs.js';
import { DAY, HOUR, dayNo, siteById, xpNeed, gainXp } from './realm.js';
import { hashSeed, rng } from './rng.js';
import { earn } from './ledger.js';
import { trek, rejoinPt, rejoinCamped } from './rejoin.js';
import { noteBeyond, snapParty } from './beyond.js';
import { touchRival } from './rivals.js';
import { injured } from './hall.js';
import { noteLoanRun, heroBefore, tagFeed } from './runcards.js';      // the day's summary card (iq-m5-290)
import { runHour, runLine } from './finder.js';      // the Party Finder's runs ride on the loans' journey (iq-m5-211, D1)
import { roomLoanHour, roomLoanLine } from './waitroom.js';      // heroes sent to another guild's hunt from the waiting room (iq-m5-291, 8c)
import { placePt } from './company.js';      // the Party Finder's runs ride on the loans' journey (iq-m5-211, D1)
import { markOwn } from './sentby.js';      // whose send: the player's own tap, or the Steward's (the owner, 15 Dec)
import { gateShut } from './gateshut.js';

export const LOAN_TUNE = {job: [8, 13], win: .84, pay: {won: 1, lost: .6}, favour: {won: 8, lost: 4, asked: 2}, xp: {won: .08, lost: .04}, hurt: {lost: [6, 14], won: [2, 6], wonOdds: .25}, keep: 6};
export const fixLoans = g => { const R = g && g.realm; if (!R) return []; if (!Array.isArray(R.loans)) R.loans = []; R.loans = R.loans.filter(L => g.heroes && g.heroes[L.name]); return R.loans; };
export const loanOf = (g, n) => ((g && g.realm && g.realm.loans) || []).find(L => L.name === n) || null;
export const lentNames = g => ((g && g.realm && g.realm.loans) || []).map(L => L.name);
const feed = (g, text, o) => g.realm.feed.push(Object.assign({day: dayNo(g), text}, o || {}));
const siteName = id => (siteById(id) || {name: 'a dungeon'}).name;

/* who can be lent: a hero at the hall, fit, not of the Company (it comes and goes together), not on a guard post, a
   squad or a journey; the best of them by level (the asking guild wants a good one), a name breaking ties */
export function lendable(g, yours){
  const C = new Set((g.company && g.company.members) || []), away = new Set(awayOf(g));
  return Object.entries(g.heroes || {}).filter(([n, h]) => !C.has(n) && !away.has(n) && !injured(g, h) && h.duty !== 'guard' && !h.graveUntil && (yours || !h.saveFor))      /* (a hero saved for the Company is never the Steward's to lend, CQ4c) */
    .sort((a, b) => (b[1].lv || 1) - (a[1].lv || 1) || (a[0] < b[0] ? -1 : 1)).map(([n]) => n); }
/* everyone out of the hall (sim/company.js awayNames, read here without importing it) */
function awayOf(g){ const out = new Set(), T = g.realm && g.realm.trip;
  for (const q of (g.realm && g.realm.rejoin) || []) out.add(q.name);
  if (T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')) for (const n of [...T.party, ...(T.carry || [])]) out.add(n);
  for (const s of (g.squads && g.squads.list) || []) if (s.trip) for (const n of s.trip.party || s.members) out.add(n);
  for (const L of (g.realm && g.realm.loans) || []) out.add(L.name);
  return [...out]; }

/* a hero sets out to another guild: {from (rival id), guild (its name), col, site, gold, kind}. Returns the loan or null */
export function startLoan(g, o){
  const L = fixLoans(g), n = lendable(g)[0]; if (!n || gateShut(g)) return null;
  const site = siteById(o.site) ? o.site : null; if (!site) return null;
  const {path, h} = trek(g, 'hall', site), id = (g.realm.loanN = (g.realm.loanN || 0) + 1);
  const q = markOwn({id, name: n, kind: o.kind || 'rival', from: o.from, guild: o.guild, col: o.col, site, gold: o.gold | 0, phase: 'out', start: g.clock, end: g.clock + h*HOUR, path, seed: hashSeed('loan', id, o.from | 0, g.realm.seed | 0) >>> 0});      /* (own: 1 when the player said yes himself, sim/sentby.js) */
  L.push(q);
  feed(g, `${n} sets out for ${siteName(site)} to fight beside ${o.guild} (${Math.max(1, Math.round(h))} hours by the roads). The pay and the favour come when they are home.`, {col: o.col});
  return q; }

/* the day's work, settled as it begins: won or not, a knock taken, what they learn */
function settleJob(g, q){ const r = rng(q.seed), h = g.heroes[q.name], T = LOAN_TUNE;
  const won = r() < T.win, hurt = won ? (r() < T.hurt.wonOdds ? T.hurt.won[0] + r()*(T.hurt.won[1] - T.hurt.won[0]) : 0) : T.hurt.lost[0] + r()*(T.hurt.lost[1] - T.hurt.lost[0]);
  const jobH = T.job[0] + r()*(T.job[1] - T.job[0]);
  return {won, hurt: Math.round(hurt*10)/10, jobH: Math.round(jobH*10)/10, xp: Math.round(xpNeed(h.lv || 1)*(won ? T.xp.won : T.xp.lost))}; }

/* the hour: each loan moves on */
export function loansHour(g){
  const L = fixLoans(g); if (!L.length) return;
  for (const q of L.slice()){ const h = g.heroes[q.name]; if (!h){ L.splice(L.indexOf(q), 1); continue; }
    if (q.kind === 'finder'){ runHour(g, q); continue; }      // a whole run with another guild (sim/finder.js)
    if (q.kind === 'together'){ roomLoanHour(g, q); continue; }      // a hunt of several guilds (sim/waitroom.js)
    if (q.kind === 'tourney'){ tourneyLoanHour(g, q); continue; }      // the ride to the Guild Tourney (sim/tourney.js, iq-m5-344)
    if (q.phase === 'out' && g.clock >= q.end){
      q.phase = 'job'; q.path = null; q.res = settleJob(g, q); q.start = g.clock; q.jobEnd = g.clock + q.res.jobH*HOUR;
      const R = g.realm, riv = ((R.rivals && R.rivals.list) || []).find(z => z.id === q.from);
      // the fight, to watch while they are at it (the WATCH chip on the realm card): it ends as the day will
      q.beyond = (noteBeyond(g, Object.assign({kind: 'lend', seed: q.seed, party: snapParty(g, [q.name]).concat(riv ? (riv.heroes || []).filter(z => z.name).slice(0, 3).map(z => ({name: z.name, cls: z.cls || 'knight', lv: z.lv || (h.lv || 1)})) : []),
        lv: h.lv || 1, grade: 2, won: q.res.won, rival: q.guild, sub: `${q.name} with ${q.guild}`, line: q.res.won ? `${q.name} fights beside ${q.guild} at ${siteName(q.site)}.` : `${q.name} fights beside ${q.guild} at ${siteName(q.site)}, and it goes hard.`, site: q.site}, q.own ? {own: 1} : {})) || {}).id || null;      /* (the lend's own mark carried to its note, sim/sentby.js) */
      feed(g, `${q.name} reaches ${siteName(q.site)} and goes in with ${q.guild}.`, {col: q.col, beyond: q.beyond});      // (WATCH on its line, the owner 15 Dec)
      continue; }
    if (q.phase === 'job' && g.clock >= q.jobEnd){
      const {path, h: hrs} = trek(g, q.site, 'hall'); Object.assign(q, {phase: 'back', start: g.clock, end: g.clock + hrs*HOUR, path});
      if (q.res.hurt > 0) h.injuredUntil = Math.max(h.injuredUntil || 0, g.clock + Math.min(DAY*.98, q.res.hurt*HOUR));      // a knock, never more than a day (it mends on the road home)
      feed(g, q.res.won ? `${q.name} comes out of ${siteName(q.site)} with ${q.guild}, the day won, and turns for home.` : `${q.name} and ${q.guild} are beaten back at ${siteName(q.site)}; ${q.name} turns for home${q.res.hurt ? ', bruised' : ''}.`, {col: q.col, bad: !q.res.won});
      continue; }
    if (q.phase === 'back' && g.clock >= q.end){
      L.splice(L.indexOf(q), 1); if (q.off){ feed(g, `${q.name} is home again.`, {col: q.col}); continue; }      /* (called back on the way: 439) */
      const T = LOAN_TUNE, pay = Math.round(q.gold*(q.res.won ? T.pay.won : T.pay.lost)), R = g.realm, riv = ((R.rivals && R.rivals.list) || []).find(z => z.id === q.from);
      const was = heroBefore(g, [q.name]), st0 = riv ? riv.stand || 0 : null;      /* (as they were, for the day's card: iq-m5-290) */
      if (pay > 0) earn(g, pay, 'other'); if (q.res.xp) gainXp(h, q.name, q.res.xp, g);
      if (riv) touchRival(g, riv, q.res.won ? T.favour.won : T.favour.lost, 'request', `${q.name} of the «G» spent a day with them${q.res.won ? '' : ', and it went badly'}.`);
      feed(g, `${q.name} is home from the day with ${q.guild}: +${whole(pay)} gold, and a favour owed.`, {col: q.col, good: true});
      { const s0 = siteById(q.site); tagFeed([R.feed[R.feed.length - 1]], noteLoanRun(g, q, {before: was, pay, siteName: siteName(q.site), grade: s0 ? s0.grade : null, stand: riv ? {from: st0, to: riv.stand || 0} : null})); }
      noteBack(g, {names: [q.name], from: 'loan', since: q.t0 || q.start, won: !!q.res.won, hurt: q.res.hurt > 0, guild: q.guild});      // (for the talk, iq-m5-202)
      const log = R.loanLog || (R.loanLog = []); log.push({id: q.id, name: q.name, guild: q.guild, site: q.site, won: q.res.won, pay, at: g.clock}); if (log.length > LOAN_TUNE.keep) log.splice(0, log.length - LOAN_TUNE.keep); }
  } }

/* where a lent hero is on the realm map: {pt, mode: 'road' | 'camp' | 'site', q} (on the road along their path, camped
   by it at night, or at the dungeon's mouth while they work) */
export function loanAt(g, q){
  if (q.phase === 'job' || q.phase === 'wait'){ const s = siteById(q.site); return {pt: s ? [s.x, s.y] : placePt(q.site), mode: 'site', q}; }      /* (a hunt's village: a place, iq-m5-291) */
  const f = {phase: 'road', path: q.path, start: q.start, end: q.end, from: q.phase === 'out' ? (q.home || 'hall') : q.site, to: q.phase === 'out' ? q.site : (q.to || 'hall')};
  return {pt: rejoinPt(g, f), mode: rejoinCamped(g, f) ? 'camp' : 'road', q}; }
/* a line for the hero lists and the map's card */
export function loanLine(g, q){ if (q.kind === 'finder') return runLine(g, q); if (q.kind === 'tourney') return tourneyLoanLine(g, q); if (q.kind === 'together') return roomLoanLine(g, q); const hrs = Math.max(1, Math.round(((q.phase === 'job' ? q.jobEnd : q.end) - g.clock)/HOUR)), A = loanAt(g, q);
  if (q.phase === 'out') return `${A.mode === 'camp' ? 'Camped by the road on the way' : 'On the way'} to ${siteName(q.site)} to fight beside ${q.guild} (${hrs} h)`;
  if (q.phase === 'job') return `At ${siteName(q.site)} with ${q.guild}, a day's work (about ${hrs} h left)`;
  if (q.off) return `${A.mode === 'camp' ? 'Camped by the road on the way' : 'On the way'} home: you called them back (${hrs} h)`;
  return `${A.mode === 'camp' ? 'Camped by the road on the way' : 'On the way'} home from ${q.guild}'s day at ${siteName(q.site)} (${hrs} h)`; }
/* the word for the Heroes list's place column */
export const loanWhere = (g, q) => q.kind === 'tourney' ? tourneyLoanWhere(g, q) : q.kind === 'together' ? (q.phase === 'wait' ? 'AT A HUNT' : loanAt(g, q).mode === 'camp' ? 'TO A HUNT: CAMPED BY THE ROAD' : q.phase === 'back' ? 'HOME FROM A HUNT' : 'TO A HUNT: ON THE ROAD') : q.kind === 'finder' ? (q.phase === 'job' ? 'ON A RUN: IN ' + siteName(q.site).toUpperCase() : q.phase === 'wait' ? 'ON A RUN: AT ' + siteName(q.site).toUpperCase() : loanAt(g, q).mode === 'camp' ? 'ON A RUN: CAMPED BY THE ROAD' : 'ON A RUN: ON THE ROAD') : q.phase === 'job' ? 'LENT: AT ' + siteName(q.site).toUpperCase() : loanAt(g, q).mode === 'camp' ? 'LENT: CAMPED BY THE ROAD' : 'LENT: ON THE ROAD';

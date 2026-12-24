/* Bonds for every member of the guild (iq-m5-332; the user: bonds should form and change between all the guild's heroes
   by what they share, not only the Company's in its contracts). Every writer here is the sim's own, deterministic and
   seeded: what a pair shares moves its bond, and time apart lets it drift back towards Neutral.
     - A contract settled (sim/guild.js settle, mergeRun): only the pairs the run could touch (two of its own heroes) take
       the run's value, so a squad's settle never drops a bond grown anywhere else meanwhile (until iq-m5-332 the whole
       guild's bonds were replaced by the run's copy, and every settle eased every bond 3%: with a dozen squads at work the
       guild's bonds wore away for nothing). The Company's own contract still eases its party's pairs 3% ("bonds settle a
       little", as before); a squad's does not.
     - Squadmates (squadBonds, from sim/squads.js settleSquad): a contract fought together warms every pair in the squad,
       a win more than a loss, the captain's pairs half again; loyal heroes faster, a grumpy one slower, and a grumpy
       pair may come home cooler from a loss.
     - The Guild Quarter (quarterDay, from bondsDay): heroes at home together meet once a day on their own seeded
       stream, a little warmer each time up to Friendly's middle (home alone never makes them Close); a grumpy hero now
       and then quarrels.
     - Party Finder runs (finderBonds, from sim/finder.js payOut): heroes of the guild who went in with the same guild's
       party warm to each other.
     - A beast hunted by squads alone (huntBonds, from sim/hunts.js): the names who rode together.
     - Drift (bondsDay, daily from sim/changes.js worldDay): a pair together today (both in the Company, both at home,
       both out with the same squad or on the same run) keeps its bond; a pair apart past BONDS.grace days eases slowly
       towards Neutral, never past a floor set by its history (a share of the warmest it has been; bad blood fades
       further). g.bondLog keeps [the day last together, the warmest or coldest it has been] a pair.
     - The squads' odds (squadBondK, read by sim/away.js resolveContract through gs.bondK): a squad's mean bond moves its
       chance a little, never past BONDS.odds either way.
   Talk: g.realm.bondNote, the last pair to cross into Friendly or Cool by these, read by the talk bank (bonds_grown). */
import { pairKey, hasTrait } from './people.js';
import { rng, hashSeed } from './rng.js';
import { jokesTogether } from './jokes.js';      /* what they laugh about passes round with them (24 Dec) */

export const BONDS = {
  squad: {won: .008, lost: .004, capt: 1.5, sour: .25, souring: -.02},      /* a squad's contract: each pair's gain by the result, less the closer they are already; the captain's pairs half again; a grumpy pair's chance to sour on a loss */
  quarter: {meet: .012, upTo: .45, quarrel: .12, quarrelBy: -.02, most: 40},  /* home together: a day's meeting, never past upTo on its own; a grumpy hero's quarrel; heroes who meet a day at most */
  finder: {won: .04, lost: .02},                                            /* a Party Finder run shared */
  hunt: {won: .03, lost: .015},                                              /* a beast hunted by squads alone */
  loyal: 1.4, grumpy: .7,                                                    /* the traits' lean on a gain */
  grace: 14, rate: .01, floor: .4, badFloor: .2,                             /* drift: days apart before it starts, a day's share of the way, the floor as a share of the warmest, of the coldest */
  odds: .015, oddsK: .03,                                                    /* the squads' odds, a floor at a time: at most a point and a half either way; a mean bond of .5 gives that */
  company: .97,                                                              /* the Company's own contract eases its party's pairs (as before iq-m5-332) */
  friendly: .25, cool: -.25
};

const clamp = v => Math.max(-1, Math.min(1, v));
const r3 = v => Math.round(v*1000)/1000;
const dayOf = g => Math.floor((g.clock || 0)/1800) + 1;      /* (sim/realm.js dayNo, DAY 1800; kept here so this module imports nothing of the realm's) */
const fixBonds = g => g.bonds || (g.bonds = {});
export const fixLog = g => g.bondLog || (g.bondLog = {});
const traitK = (g, a, b) => { const A = g.heroes[a], B = g.heroes[b]; return (A && hasTrait(A, 'loyal') || B && hasTrait(B, 'loyal') ? BONDS.loyal : 1)*(A && hasTrait(A, 'grumpy') || B && hasTrait(B, 'grumpy') ? BONDS.grumpy : 1); };

/* a pair moved by d: clamped, logged as together today, its warmest or coldest kept; a crossing into Friendly or Cool
   noted for the talk (kind: 'squad', 'home', 'finder', 'hunt') */
export function nudge(g, a, b, d, kind){
  if (!a || !b || a === b || !g.heroes[a] || !g.heroes[b] || !d) return 0;
  const B = fixBonds(g), k = pairKey(a, b), was = B[k] || 0, v = r3(clamp(was + d)); B[k] = v; mark(g, k, v);
  if (g.realm && kind){ if (was <= BONDS.friendly && v > BONDS.friendly) g.realm.bondNote = {k: kind, a, b, day: dayOf(g)};
    else if (was > BONDS.cool && v <= BONDS.cool) g.realm.bondNote = {k: 'cold', a, b, day: dayOf(g), from: kind}; }
  return v - was; }
/* the log: the day a pair was last together, and the warmest (or coldest) it has been */
function mark(g, k, v){ const L = fixLog(g), e = L[k] || (L[k] = [dayOf(g), 0]); e[0] = dayOf(g);
  if (!e[1] || Math.sign(v) === Math.sign(e[1]) && Math.abs(v) > Math.abs(e[1]) || Math.sign(v) !== Math.sign(e[1]) && Math.abs(v) > .25) e[1] = r3(v); }

/* ------------------------------------------------------------------ a contract settled */
/* the run's bonds merged: only the pairs of two of the run's own heroes take the run's value (the run could move no other) */
export function mergeRun(g, run, R){
  if (!R || !R.bonds) return; const B = fixBonds(g), names = [...new Set((run.heroes || []).filter(h => h && h.ally == null && g.heroes[h.name]).map(h => h.name))].sort(), own = !run.squadName;
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++){ const k = pairKey(names[i], names[j]);
    let v = R.bonds[k]; if (typeof v !== 'number' || !isFinite(v)) v = B[k]; if (typeof v !== 'number' || !isFinite(v)) continue;
    if (own) v = v*BONDS.company; B[k] = r3(clamp(v)); mark(g, k, B[k]); } }
/* squadmates home from a contract: every pair of those who went, warmer by the result, the captain's pairs more */
export function squadBonds(g, q, names, won){
  const N = (names || []).filter(n => g.heroes[n]).slice().sort(), r = rng(hashSeed('squadbonds', q.id, (g.clock || 0) | 0, ((g.realm || {}).seed || 0) | 0)); let moved = 0;
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++){ const a = N[i], b = N[j], tk = traitK(g, a, b);
    const grumpy = hasTrait(g.heroes[a], 'grumpy') || hasTrait(g.heroes[b], 'grumpy'), sour = !won && grumpy && r() < BONDS.squad.sour;
    const d = sour ? BONDS.squad.souring : (won ? BONDS.squad.won : BONDS.squad.lost)*tk*(q.leader && (a === q.leader || b === q.leader) ? BONDS.squad.capt : 1)*(1 - Math.max(0, (g.bonds || {})[pairKey(a, b)] || 0));
    if (nudge(g, a, b, d, 'squad')) moved++; }
  return moved; }
/* a squad's bond, for the summary model's odds: the mean of its pairs, a small shift never past BONDS.odds */
export function squadBondK(g, names){
  const N = (names || []).filter(n => g.heroes[n]), B = g.bonds || {}; let s = 0, c = 0;
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++){ s += B[pairKey(N[i], N[j])] || 0; c++; }
  if (!c) return 0; const k = (s/c)*BONDS.oddsK; return Math.round(Math.max(-BONDS.odds, Math.min(BONDS.odds, k))*10000)/10000; }
/* heroes who ran with the same guild's party (sim/finder.js payOut) */
export function finderBonds(g, name, mates, won){ let n = 0; for (const m of mates || []) if (nudge(g, name, m, (won ? BONDS.finder.won : BONDS.finder.lost)*traitK(g, name, m), 'finder')) n++; return n; }
/* the names who rode after a beast together (sim/hunts.js) */
export function huntBonds(g, names, won){ const N = (names || []).filter(n => g.heroes[n]).slice().sort(); let n = 0;
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) if (nudge(g, N[i], N[j], (won ? BONDS.hunt.won : BONDS.hunt.lost)*traitK(g, N[i], N[j]), 'hunt')) n++; jokesTogether(g, [N], 'hunt'); return n; }

/* ------------------------------------------------------------------ where each hero is, for who is together */
/* a key a hero: 'co' (with the Company in the field), 'hall' (at home), 'sq:<id>' (out with a squad), 'f:<guild>:<site>'
   (on a Party Finder run with others of ours), or null (alone: mending away, on the road alone, lent alone) */
export function whereKeys(g){
  const out = {}, T = g.realm && g.realm.trip, coOut = T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall');
  for (const n of Object.keys(g.heroes || {})) out[n] = 'hall';
  if (coOut) for (const n of [...T.party, ...(T.carry || [])]) if (out[n]) out[n] = 'co';
  for (const q of (g.squads && g.squads.list) || []) if (q.trip) for (const n of q.trip.party || q.members) if (out[n]) out[n] = 'sq:' + q.id;
  for (const L of (g.realm && g.realm.loans) || []) if (out[L.name]) out[L.name] = L.kind === 'finder' || L.kind === 'together' ? `f:${L.from}:${L.site}` : null;
  for (const q of (g.realm && g.realm.rejoin) || []) if (out[q.name] && !(q.to === 'hall' && (q.phase === 'mend' || q.phase === 'wait'))) out[q.name] = null;
  return out; }

/* ------------------------------------------------------------------ once a day */
/* heroes at home together meet: each, in name order, meets one other at home on the day's own stream */
export function quarterDay(g, W){
  const home = Object.keys(W).filter(n => W[n] === 'hall').sort(); if (home.length < 2) return 0;
  const r = rng(hashSeed('quarterbonds', ((g.realm || {}).seed || 0) | 0, dayOf(g))), B = fixBonds(g); let n = 0;
  const who = home.length > BONDS.quarter.most ? r.shuffle(home.slice()).slice(0, BONDS.quarter.most).sort() : home;
  for (const a of who){ let b = home[Math.floor(r()*home.length)]; if (b === a) b = home[(home.indexOf(a) + 1) % home.length];
    const grumpy = hasTrait(g.heroes[a], 'grumpy') || hasTrait(g.heroes[b], 'grumpy'), roll = r();
    if (grumpy && roll < BONDS.quarter.quarrel){ nudge(g, a, b, BONDS.quarter.quarrelBy, 'home'); n++; continue; }
    if ((B[pairKey(a, b)] || 0) >= BONDS.quarter.upTo){ mark(g, pairKey(a, b), B[pairKey(a, b)]); continue; }
    if (nudge(g, a, b, BONDS.quarter.meet*traitK(g, a, b), 'home')) n++; }
  return n; }
/* the drift: a pair together today is marked; a pair apart past the grace eases towards its floor */
export function driftDay(g, W){
  const B = fixBonds(g), L = fixLog(g), day = dayOf(g); let moved = 0;
  for (const k of Object.keys(B)){ const P = k.split('|'), v = B[k];
    if (P.length !== 2 || !g.heroes[P[0]] || !g.heroes[P[1]] || typeof v !== 'number' || !isFinite(v)){ delete B[k]; delete L[k]; continue; }
    const e = L[k] || (L[k] = [day, r3(v)]); if (!e[1] || Math.abs(v) > Math.abs(e[1]) && Math.sign(v) === Math.sign(e[1])) e[1] = r3(v);
    const wa = W[P[0]], wb = W[P[1]]; if (wa && wa === wb){ e[0] = day; continue; }
    if (day - e[0] <= BONDS.grace || !v) continue;
    const floor = Math.sign(v) !== Math.sign(e[1]) ? 0 : e[1] > 0 ? e[1]*BONDS.floor : e[1]*BONDS.badFloor;
    if (Math.abs(v) <= Math.abs(floor)) continue;
    const nv = r3(floor + (v - floor)*(1 - BONDS.rate)); if (nv !== v){ B[k] = Math.abs(nv) < .001 ? 0 : nv; moved++; } }
  for (const k of Object.keys(L)) if (!(k in B)) delete L[k];
  return moved; }
/* the day's bonds (sim/changes.js worldDay): who met at home, then the drift */
export function bondsDay(g){
  if (!g || !g.heroes || !g.realm) return; const R = g.realm, day = dayOf(g); if (R.bondsDay === day) return; R.bondsDay = day;
  const W = whereKeys(g); quarterDay(g, W); driftDay(g, W);
  const by = {}; for (const n of Object.keys(W)) if (W[n] && W[n] !== 'co') (by[W[n]] || (by[W[n]] = [])).push(n);      /* (jokes pass between those together, sim/jokes.js, 24 Dec) */
  jokesTogether(g, Object.keys(by).sort().map(k => by[k]), 'day', true); }

/* ------------------------------------------------------------------ the policing's reads */
export function bondFaults(g){ const out = [];
  for (const [k, v] of Object.entries(g.bonds || {})){ if (typeof v !== 'number' || !isFinite(v) || v < -1 || v > 1) out.push(`bond ${k} reads ${v}`); }
  for (const k of Object.keys(g.bondLog || {})) if (!(k in (g.bonds || {}))) out.push(`a bond log with no bond: ${k}`);
  return out; }

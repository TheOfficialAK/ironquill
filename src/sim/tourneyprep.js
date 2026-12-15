/* The Guild Tourney's day fought ahead (the owner, 15 Dec: the settle hour froze the game for a second and more once a
   season, "keep it stable without cutting effects or shortening fights, the same results"; frame rate is fixed by smarter
   scheduling, never by cutting). The day is still settled whole at its hour (sim/tourney.js bracket, on the same clock,
   in the same order, every fight on the combat engine), but the fights it will ask for are fought ahead, a few
   milliseconds of each live frame (main.js frameBody), in the hours before, and kept by their options:
   - Ahead: from PREP.lead before the hour, the day's own steps (sim/tourney.js bracketSteps) run on a copy of the day (the
     tourney's record, its log and bouts, the feed and the riders' journeys: never the save's), as if the four still on
     the road had reached Highmoor; each fight they ask for is played a slice at a time (sim/run.js sceneSteps: the very
     steps resolveScene takes) and kept by its options, whole (keyOf). A fight already kept is answered at once, so a
     pass made again (every PREP.every, and once more within PREP.hurry of the hour) only fights what has changed since.
   - At the hour: each fight the day asks for is answered from what was kept when its options are the same to the last
     field (the scene is deterministic from its options: sim/run.js newScene), else fought there and then as before. So
     nothing is ever settled on a guess: a hero who changed gear, a pick who came late, the joust signed up at the last
     minute are fought again at the hour, and every result is what fighting it at the hour gives.
   - Never saved and never read by the views: a save, a load, time away or a check that runs the hours headless simply
     finds nothing kept and fights the day at its hour, as it always did. A save taken while the day is fought ahead
     holds nothing of it; the day is settled at its hour all the same.
   PREP: lead, how long before the hour the day may be fought ahead; every, how long a pass's work is trusted before it is
   made again; hurry, the last stretch before the hour (one more pass whatever, and the bigger share): in the realm's
   hours. share and fast, the share of the real time between frames it may take, the usual and within hurry, at least ms
   and at most max a frame (so a slow frame rate, the screensaver's, still gets it done in time, and no frame waits long) */
import { sceneSteps, resolveScene } from './run.js';
import { bracketSteps } from './tourney.js';
import { HOUR } from './realm.js';

export const PREP = {lead: 24, every: 6, hurry: 2, share: .25, fast: .5, ms: 4, max: 40};      // (the hours read when used: realm.js may still be loading when this is)
/* what is kept, in memory only: the day it is for (tag), the fights kept by their options (res), the pass under way (it,
   its next ask, the scene being sliced), and how the last settle went (last: {hits, fought}) */
const P = {g: null, tag: null, res: new Map(), it: null, next: null, cur: null, used: null, passAt: null, passes: 0, dead: null, last: null};
const tagOf = (g, C) => `${(g.realm || {}).seed}:${C.season}:${C.day}`;
/* a fight's options whole, as the key it is kept by: every field the scene reads (a set or a map by its entries; the
   scene's own functions come with its id) */
export const keyOf = o => JSON.stringify(o, (k, v) => v instanceof Set ? {set: [...v]} : v instanceof Map ? {map: [...v]} : typeof v === 'function' ? undefined : v);
function reset(g, tag){ Object.assign(P, {g, tag, res: new Map(), it: null, next: null, cur: null, used: null, passAt: null, passes: 0}); }
function due(C, now){ return P.passAt == null || now >= P.passAt + PREP.every*HOUR || (now >= C.at - PREP.hurry*HOUR && P.passAt < C.at - PREP.hurry*HOUR); }
/* a pass begins: the day's steps on a copy of the day (the save's record, log, bouts, feed and journeys untouched), the
   riders still on the road to Highmoor taken as there (what they will fight is fought ahead; were it otherwise at the
   hour, the hour fights it) */
function begin(g, T, C, now){ const C2 = JSON.parse(JSON.stringify(C)), T2 = Object.assign({}, T, {cur: C2, log: (T.log || []).slice(), banners: (T.banners || []).slice(), bouts: (T.bouts || []).slice()});
  const loans = (g.realm.loans || []).map(q => q.kind === 'tourney' && q.season === C.season && q.phase === 'out' ? Object.assign({}, q, {phase: 'wait'}) : q);
  const g2 = Object.assign({}, g, {realm: Object.assign({}, g.realm, {feed: [], tourney: T2, loans})});
  P.it = bracketSteps(g2, T2, C2); P.next = P.it.next(); P.used = new Set(); P.passAt = now; P.cur = null; }
/* one piece of the pass: a fight's slice, or the day's steps up to its next fight; false once the pass is done */
function piece(left){
  if (P.cur){ if (!P.cur.S.step(left)) return true; const R = P.cur.S.run.result; P.res.set(P.cur.k, R); P.cur = null; P.next = P.it.next(R); return true; }
  if (P.next.done){ for (const k of [...P.res.keys()]) if (!P.used.has(k)) P.res.delete(k);      /* (what this pass no longer asked for is let go) */
    P.it = null; P.next = null; P.used = null; P.passes++; return false; }
  const o = P.next.value, k = keyOf(o); P.used.add(k); const R = P.res.get(k);
  if (R) P.next = P.it.next(R); else P.cur = {k, S: sceneSteps(o)};
  return true; }
/* the live frame's share (main.js frameBody, never while time away is settled): dt, the real seconds since the last
   frame; the day fought ahead for its share of them (PREP). True while there is work under way */
export function tourneyPrep(g, dt){ const T = g && g.realm && g.realm.tourney, C = T && T.cur, now = (g && g.clock) || 0;
  if (!C || C.done || now >= C.at || now < C.at - PREP.lead*HOUR) return false;
  const tag = tagOf(g, C); if (P.g !== g || P.tag !== tag) reset(g, tag); if (P.dead === tag) return false;
  if (!P.it){ if (!due(C, now)) return false; begin(g, T, C, now); }
  const budget = Math.min(PREP.max, Math.max(PREP.ms, (dt || 0)*1000*(now >= C.at - PREP.hurry*HOUR ? PREP.fast : PREP.share))), t0 = performance.now();
  try { for (;;){ const left = budget - (performance.now() - t0); if (left <= 0 || !piece(left)) break; } }
  catch (e){ P.dead = tag; P.it = null; P.next = null; P.cur = null; try { console.error('tourney prep', e); } catch (_) {} }      /* (it only ever saves time: on a fault the day is fought at its hour, as before) */
  return !!P.it; }
/* the settle's fights (sim/tourney.js bracket): fight(o) gives the scene's result, kept when the options are the same to
   the last field, else fought now; done() lets the kept go once the day is settled. fight.hits and fight.fought count */
export function dayFight(g, C){ const mine = P.g === g && P.tag === tagOf(g, C) && P.res.size ? P.res : null;
  const f = o => { const R = mine && mine.get(keyOf(o)); if (R){ f.hits++; return R; } f.fought++; return resolveScene(o).result; };
  f.hits = 0; f.fought = 0; f.done = () => { P.last = {hits: f.hits, fought: f.fought}; if (mine) reset(null, null); };
  return f; }
/* for the policing and the timing tools: how the last settle went ({hits, fought}), the pass under way, what is kept */
export const prepState = () => ({last: P.last, busy: !!P.it, passes: P.passes, kept: P.res.size, tag: P.tag});
export const prepKept = () => P.res;

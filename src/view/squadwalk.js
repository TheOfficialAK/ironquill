/* Walk with a squad (29 Dec, the owner: "i want the game to feel ALIVE. instead of just the heroes marching place to
   place"): the road and the night's camp of any squad, seen as the Company's are, by the same views (view/roadwalk.js,
   view/campwatch.js). They read a guild whose journey is the squad's own leg, out or home (squadGuild): the squad's trip put
   in the Company's words, everything else the guild itself. View only: nothing is ever written to the save, and the squad's
   work ends as it was settled. What they are at is seen: a merchant's wagons they guard, goods they bring, their hurt
   carried home; and what they say of it (sim/talklines/squadroad.js, private). */
import { squadAt, squadPt, squadLine } from '../sim/squads.js';
import { reversePath } from '../sim/travel.js';
import { campNow, campKit, campLand } from '../sim/campnight.js';
import { runsOfSquad } from '../sim/runcards.js';
import { siteById } from '../sim/realm.js';
import { placeName } from '../sim/company.js';
import { SQUAD_TALK } from '../sim/talklines/squadroad.js';

const MODES = new Set(['foot', 'coach', 'camp']);
/* the squad's leg can be watched now: walking, by coach or camped by the road */
export function onSquadRoad(g, q){ const A = q && squadAt(g, q); return !!A && A.phase !== 'delve' && MODES.has(A.mode) && !!(q.trip.path || q.trip.pathB); }
export const squadById = (g, id) => ((g && g.squads && g.squads.list) || []).find(q => q.id === id) || null;

/* the first f of a road, walked back again */
function backAlong(path, f){ const P = [path[0]]; let tot = 0; const L = []; for (let i = 1; i < path.length; i++){ L.push(Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); tot += L[i - 1]; }
  let want = Math.max(.001, f)*tot; for (let i = 1; i < path.length && want > 0; i++){ const k = Math.min(1, want/(L[i - 1] || 1)), a = path[i - 1], b = path[i]; P.push(k === 1 ? b : [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k]); want -= L[i - 1]; }
  return P.length < 2 ? [path[1], path[0]] : P.reverse(); }
/* the run this trip made, once it is over: how it went and who was hurt */
export const runOf = (g, q) => { const T = q.trip; return T ? runsOfSquad(g, q.id).find(r => (r.at || 0) >= T.start) || null : null; };
/* everybody on this road together: a warband's squads ride as one, eight at most seen */
function partyOf(g, q){ const T = q.trip, out = T.party.slice(); if (T.raid != null) for (const z of g.squads.list) if (z !== q && z.trip && z.trip.raid === T.raid && z.trip.start === T.start && z.trip.arrive === T.arrive) out.push(...z.trip.party); return out.filter(n => g.heroes[n]).slice(0, 8); }
/* the squad's leg as a journey of the Company's, or null */
function legTrip(g, q){ const T = q.trip, A = squadAt(g, q); if (!onSquadRoad(g, q)) return null; const site = T.site || null, all = partyOf(g, q), base = {phase: 'out', events: [], squad: q.id};
  if (A.phase === 'out') return {...base, start: T.start, end: T.arrive, path: T.path, legs: T.legs || null, party: all, carry: [], site, dest: T.dest || site, kind: site ? 'contract' : 'move', from: 'hall'};
  const R = runOf(g, q), bad = R ? (R.wounds || []).filter(w => w.grave && (w.until || 0) > g.clock && all.includes(w.n)).map(w => w.n) : [], up = all.filter(n => !bad.includes(n)), carry = up.length ? bad.slice(0, Math.max(1, Math.floor(up.length/2))) : [], home = {...base, party: all.filter(n => !carry.includes(n)), carry, site: null, dest: 'hall', kind: 'move', from: site || T.dest || null};
  if (T.recalled) return {...home, start: T.turn, end: T.end, path: backAlong(T.path, A.f0 || 0), legs: null};
  return {...home, start: T.done, end: T.end, path: T.pathB || reversePath(T.path), legs: T.legsB || null}; }

let SG = null;      /* the one being watched: the same objects while its leg lasts, so the road is laid once */
export function squadGuild(g, id){ const q = squadById(g, id), T = q && q.trip, A = T && squadAt(g, q), key = T ? `${id}:${T.start | 0}:${T.recalled ? 'b' + (T.turn | 0) : A.phase + (T.settled ? 's' : '')}` : `${id}:-`;
  if (!SG || SG.real !== g || SG.realm0 !== g.realm || SG.key !== key){ const r = Object.create(g.realm), F = Object.create(g); r.trip = q && T ? legTrip(g, q) : null; r.stable = 0; r.rejoin = []; r.onway = null; r.cn = null; F.realm = r; F.real = g; F.squad = id; SG = {real: g, realm0: g.realm, key, g: F}; }
  const F = SG.g, r = F.realm; if (q && T && A.mode === 'camp'){ const C = campNow(F); if (C && (!r.cn || r.cn.key !== C.key)) r.cn = campOf(F, C); } else r.cn = null;
  return F; }
/* their camp by the road: a quiet one, nothing decided in it */
function campOf(g, C){ const party = g.realm.trip.party.slice(), carry = g.realm.trip.carry.slice(), rec = {key: C.key, kind: C.kind, at: C.at, until: C.until, pt: C.pt, site: null, from: null, party, carry, kit: {...campKit(g, party), cart: goodsOf(g.real, squadById(g.real, g.squad)).carts.length ? 'cart' : null, mules: 0, stable: 0, banner: false}, beds: party.length, slots: [], fx: {mood: {}, food: 0, regard: 0, stand: 0, gold: 0}, restless: false, done: [], destName: ''};
  rec.land = campLand(g, rec); rec.land.camp.kit = rec.kit; rec.ctx = {danger: 0, lastSite: null, quest: null, rivalId: null, loc: rec.land.camp.loc}; return rec; }

/* what goes along with them: carts behind the file (their load: view/propart.js cartgo's kinds), or a sack on a shoulder */
const LOADS = {'salt and lamp oil': 1, "a smith's iron": 5, 'bolts of wool': 2, "a cask of the hall's ale": 1, 'medicines for the temple': 5, 'a crate of books': 5, 'nails and hinges': 4};
export function goodsOf(g, q){ const T = q && q.trip, Q = T && T.sq, out = {carts: [], sack: false}; if (!Q || T.recalled && Q.kind === 'escort') return out; const A = squadAt(g, q);
  if (Q.kind === 'escort' && A.phase === 'out' && g.clock >= (T.viaAt || 0)) out.carts = [2, 5]; else if (Q.kind === 'deliver' && !(T.legs || []).some(l => l.mode === 'coach') && (A.phase === 'out' || T.recalled)){ if (Q.goods === 'seed corn') out.sack = true; else out.carts = [LOADS[Q.goods] ?? 5]; }
  return out; }

/* what they are out for, as the bank has it */
export function squadMoment(g, q){ const T = q && q.trip, A = T && squadAt(g, q); if (!A) return null; if (T.recalled) return 'back'; if (A.mode === 'camp') return 'camp';
  if (A.phase === 'out') return T.raid != null ? 'raid' : T.call != null ? 'call' : T.hunt && !T.bring && !T.climb ? 'hunt' : T.sq ? T.sq.kind === 'escort' && g.clock < (T.viaAt || 0) ? null : SQUAD_TALK[T.sq.kind] ? T.sq.kind : null : T.site ? 'contract' : null;
  const R = runOf(g, q); return !R || T.raid != null || T.call != null || T.hunt ? null : R.wounds && R.wounds.some(w => w.grave && w.until > g.clock) ? 'hurt' : R.won ? 'won' : 'lost'; }
const SAID = new Set();
/* one of their own conversations for whoever walks side by side: [[name, words], ...], or null. Never twice while the game is open */
export function squadTalk(g, q, names){ const k = squadMoment(g, q), L = SQUAD_TALK[k]; if (!L) return null; const T = q.trip, Q = T.sq || {}, dest = Q.kind === 'deliver' || Q.kind === 'bounty' ? Q.from : T.site || T.dest, s = siteById(dest), to = s ? s.name : dest ? placeName(dest) : '', at = Math.floor(Math.random()*L.length);
  for (let i = 0; i < L.length; i++){ const j = (at + i) % L.length, id = k + j, X = L[j]; if (SAID.has(id) || X.includes('{lead}') && (names.slice(0, 3).includes(q.leader) || !T.party.includes(q.leader)) || /(^| \/ )c: /.test(X) && !names[2] || X.includes('{to}') && !to || X.includes('{beast}') && !Q.beast) continue;
    SAID.add(id); return X.split(' / ').map(t => { const w = t[0], n = names['abc'.indexOf(w)]; return [n, fillSquad(t.slice(3), {to, goods: Q.goods, beast: Q.beast, lead: q.leader, a: names[0], b: names[1], c: names[2]})]; }); }
  return null; }
export const fillSquad = (t, o) => { const s = t.replace(/\{(\w+)\}/g, (m, k) => o[k] || ''); return s.replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase()); };
/* the header's words, and where the sky is read from */
export const squadHead = (g, id) => { const q = squadById(g, id); return q ? {name: q.name, line: squadLine(g, q) + '.', q} : null; };
export const squadSpot = (g, id) => { const q = squadById(g, id); return q ? squadPt(g, q) : null; };
/* how far along this leg, 0 to 1 */
export function squadShare(g, id){ const T = squadGuild(g, id).realm.trip; return T ? Math.max(0, Math.min(1, (g.clock - T.start)/Math.max(1, T.end - T.start))) : null; }

/* Captains and their squads in a raid (the user, 29 Dec: "raids need to have smart battle AI so it not just spamming of
   attacks"). A side of a raid is any number of squads of four to six, each with its captain: the shields in front, the
   blades, the ranged and a healer. Each squad keeps a fight plan of its own (sim/tactics.js heroPlan), its people share out
   the foes in reach in place of a whole band on one of them, a blast waits for a knot of foes, and a big skill for a reason.
   Both sides by the same rules, nobody stronger or weaker for it, and no dice: a captain sees what stands before them, the
   sharp ones sooner. Only a raid whose inputs say so (o.wits) is fought this way, so one begun before plays out as it began. */
import { classOf, isFront, isBack, isHealer, isTank } from './classes.js';
import { TAC, foeRole } from './tactics.js';
import { drawUp, fronts, answers } from './fronts.js';

export const CAP = {
  size: 5,                    // people to a squad, a sixth where the numbers ask for it
  on: {blade: 2, shot: 3, great: 5},      // how many of a side go for one foe: blades round it, shooters at it, and on a master or lieutenant
  close: 2,                   // a foe this near and on them is always theirs to answer
  knot: 3, knotR: 3,          // foes together that are worth a blast, within so many paces
  patience: [2.5, 9],         // seconds a big skill is held without a reason, by a green hand and by a seasoned one
  open: 2.6,                  // seconds after a squad meets the enemy before any big skill: shields first
  gap: 2, turn: 3.8,        // seconds between two big ones at one place, whoever's; after ours the others have theirs first, for so long
  all: .9,                    // and between two of a side's, wherever
  small: 1.6,                 // seconds between two of a squad's lesser skills
  same: 1.6,                  // seconds before a second big one goes at the same foe
  see: 14,                    // how far from its captain a squad goes for the enemy; past it, it goes on with what it came for
  lag: 3, lead: 2.2, slow: .6, hurry: 1.12,      // a squad moves as one: who has fallen this far behind steps out, who is this far ahead waits for the rest
  back: {hp: .42, secs: 6, gap: 22, off: 5},      // a squad this badly hurt is drawn back behind its friends for so long, not again for so long
  flank: {wait: 8, side: 8, deep: 8},      // a squad sent round goes in once the line is busy, wide of it and past it
  run: 6,                     // how long the others are at it before the one after the vault slips by
  press: 2.2,                 // raiders at the line for each one holding it; a squad past that is to spare
  broken: .35,                // the defence down to this share of its people: the rest go for the vault
  stuck: 16,                  // seconds stopped at the gate before a squad is sent round
  line: {over: 1.8, off: 3, near: 3.5, reach: 6},      // outweighed by so much, the defence goes back to the treasure room's door; how near its place each holds, and how far off they meet the enemy from it
  own: 8, ring: 3.2,          // how near a blade turns back for its own priest; how wide a pack circles
  cover: 7,                   // seconds a rear guard stands when the band turns back
  sally: {over: 4, back: 1.6, far: 17, flee: 9, wait: 3},      // the last few hang about outside the gate: the captain sends squads out at them once the line outweighs them by so much (sideWeight, health by harm: wounds count), home again once those sent no longer do by the second, or nobody is this near the gate; how long they are watched first
  hand: {reach: 2.2, elbow: 1.7, next: 1, few: 8},      // an enemy this near is taken before one further off, and one at the elbow whoever he faces, once no more than so many raiders are left (more than that fight in two or three places, each with its own, sim/fronts.js); how much further than the nearest a fighter sent out may pick from
  finish: .22,                // a foe under this share of its health needs no big skill
};
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), byId = (a, b) => a.id - b.id, up = u => u.alive && !u.downed && !u.safe;
const AREA = new Set(['shockwave', 'splash', 'chain', 'whirl', 'multi', 'line', 'meteors', 'zone', 'vortex', 'roomshot', 'spirits', 'tauntall', 'timestop', 'blast']);
const shoots = u => u.cls ? isBack(u) && !isFront(u) : !!(u.k && u.k.proj);
const wit = u => Math.max(0, Math.min(1, ((u.acumen || .5) - .35)/.5));      // 0 a green hand, 1 a seasoned one

/* a side's people dealt into squads: those who came as a band stay one (u.band: an ally's riders, each guild of a joint raid), the rest by what each squad still
   lacks, a shield first, then someone who heals, then the ranged and the blades turn about. In a fixed order, no dice */
function deal(units){
  const n = Math.max(1, Math.round(units.length/CAP.size)), S = Array.from({length: n}, () => []);
  const L = units.slice().sort((a, b) => b.lv - a.lv || a.id - b.id), take = (f, room) => { for (const u of L.filter(f)){ const s = S.slice().sort((a, b) => room(a) - room(b) || a.length - b.length)[0]; s.push(u); L.splice(L.indexOf(u), 1); } };
  const of = f => s => s.filter(f).length;
  take(isFront, of(isFront)); take(isHealer, of(isHealer)); take(isBack, of(isBack)); take(() => true, s => s.length);
  return S.filter(s => s.length); }
/* who leads a squad: the one the others look to, by level and a cool head; when they fall, the next */
const leads = L => L.slice().sort((a, b) => (b.lv + 8*wit(b) + (isTank(b) ? 3 : 0)) - (a.lv + 8*wit(a) + (isTank(a) ? 3 : 0)) || byId(a, b))[0] || null;

/* squads and captains for both sides as the raid is laid out (sim/run.js newRaid) */
export function capRaid(run, o){
  // who came as a band: a squad of the guild's, each guild of a raid in force, an ally's riders, hired blades; fewer than three fight in the mixed squads
  const bands = (L, U) => { const b = L.map(p => p.band || p.guild || p.ally || (p.sell ? 'sell' : undefined)); L.forEach((p, i) => { if (b[i] != null && U[i] && b.filter(x => x === b[i]).length > 2) U[i].band = b[i]; }); };
  bands(o.defenders || [], run.heroes); bands(o.raiders || [], run.foes);
  const band = u => u.res ? 'later' : u.band;      /* (those kept back come out as squads of their own) */
  const side = (team, units) => { const s = {team, squads: [...new Set(units.map(band))].flatMap(b => deal(units.filter(u => band(u) === b))).map((L, i) => ({i, ids: L.map(u => u.id), lead: leads(L).id, tac: null, bigT: -9})), big: {}, on: new Map(), t: -1}; s.squads.forEach(q => q.ids.forEach(id => { const u = units.find(z => z.id === id); u.sq = q.i; })); return s; };
  run.raid.cap = [side(0, run.heroes.filter(h => !h.tguard && !h.tdef && h.post !== 'guard')), side(1, run.foes)]; run.raid.cap.hand = o.wits > 1; if (run.raid.scouted && !o.mon) drawUp(run, run.raid.cap[0]); }
/* help that comes in while it is being fought (riders at dawn, run.js dawnIn): a squad of its own under whoever leads it, in
   its own colours; one who comes alone goes in with the squad that has the fewest left. In the saddle they are nobody's to
   place (u.own); on their feet they take a place like any squad. Nobody new: nothing about them is made stronger */
export function capJoin(run, units, cols){ const s = run.raid.cap && run.raid.cap[0]; if (!s || !units.length) return; let q = null;
  if (units.length < 2) q = s.squads.filter(z => z.n).sort((a, b) => (b.help ? 1 : 0) - (a.help ? 1 : 0) || a.n - b.n || a.i - b.i)[0];
  if (q) q.ids.push(units[0].id); else { q = {i: s.squads.length, ids: units.map(u => u.id), lead: units[0].id, tac: null, bigT: -9, job: 'press', help: true, cols}; s.squads.push(q); }
  for (const u of units){ u.sq = q.i; if (u.saddle) u.own = true; } }
/* a horn on the raiders' road: whole squads of theirs turn to hold it, their captains calling it, those not already sent for
   the vault first, the soundest first (run.js faceHorn), and it is that they are there for until it is done (R.face, faceDone gives each its errand back). L: who may go; n: how many are wanted */
export function capHorn(run, L, n){ const s = run.raid.cap[1], out = []; for (const q of s.squads.slice().sort((a, b) => (a.job === 'vault' ? 1 : 0) - (b.job === 'vault' ? 1 : 0) || (b.hp || 0) - (a.hp || 0) || a.i - b.i)){ if (out.length >= n) break; const Q = L.filter(f => f.sq === q.i); if (!Q.length) continue; out.push(...Q); q.at = null; q.was = q.job; q.job = 'press'; order(run, 1, q, 'line'); } return out; }
/* who a unit answers of those in its reach (sim/fronts.js) */
export const capNear = (run, u, L) => { const s = sideOf(run, u); return s ? atHand(run, u, answers(run, u, L, squadOf(run, u), run.raid.cap[1 - s.team]), L) : L; };
/* nobody who fights hand to hand runs by an enemy to get at another (the user, 29 Dec: "the melee group went out but rushed
   past the raiders.. lol"): whoever is within reach comes first, running away or not, and those sent out of the gate take
   the nearest as they come; in the line too, in a raid this small or once it has come down to the last few, when those
   they answer have moved off. Both sides alike, the ranged as before */
const fewLeft = run => run.foes.filter(f => up(f) && f.phase !== 'out').length <= CAP.hand.few;
function atHand(run, u, L, all){ if (!run.raid.cap.hand || isBack(u) || all.length < 2) return L; const out = capOut(run, u); if (!out && !fewLeft(run)) return L; const m = out ? L.reduce((a, f) => Math.min(a, D(f, u)), 99) + CAP.hand.next : CAP.hand.reach, H = L.filter(f => D(f, u) < m); return H.length ? H : all.some(f => D(f, u) < CAP.hand.elbow) ? all.filter(f => D(f, u) < CAP.hand.elbow) : L; }
export const capHolds = (run, u) => { const q = squadOf(run, u); return !!(q && q.at && !u.own); };
const sideOf = (run, u) => run.raid && run.raid.cap && run.raid.cap[u.team === 1 ? 1 : 0];
export const squadOf = (run, u) => { const s = sideOf(run, u); return s && u.sq != null ? s.squads[u.sq] : null; };

/* the count of who goes for whom, once a tick */
export function capTick(run, all){
  for (const s of run.raid.cap){ s.on.clear(); for (const u of all) if ((u.team === 1 ? 1 : 0) === s.team && up(u) && u.target && u.target.alive !== false) bump(s, u, u.target, 1); } }
function bump(s, u, f, n){ const k = f.id*2 + (isBack(u) || (u.k && u.k.proj && !u.cls) ? 1 : 0); s.on.set(k, Math.max(0, (s.on.get(k) || 0) + n)); }
/* the squads' own fight plans, one after another, and the leading squad's to the front for the mark on the screen:
   step(members) is sim/run.js tacStep over what those members see */
export function eachSquad(run, team, units, step){
  const s = run.raid.cap[team], base = run.tac; let lead = null;
  for (const q of s.squads){ const L = units.filter(u => u.sq === q.i); if (!L.length) continue; if (!L.some(u => u.id === q.lead)) q.lead = leads(L).id;
    run.tac = q.tac; if (run.tac && s.callT != null) run.tac.callT = s.callT; step(L); q.tac = run.tac; if (q.tac && q.tac.callT != null) s.callT = q.tac.callT;
    if (q.tac && q.tac.plan && (!lead || lead.tac.plan.n < q.tac.plan.n)) lead = q; }
  run.tac = base; return lead; }
/* a unit acts by its own squad's plan; who it turned on is counted as it turns */
export function asSquad(run, u, fn){
  const s = sideOf(run, u), q = squadOf(run, u) || (s && u.team === 1 ? {} : null); if (!q) return fn(); const base = run.tac, was = u.target; if (q.tac) run.tac = q.tac;
  try { return fn(); } finally { run.tac = base; if (u.target !== was){ if (was) bump(s, u, was, -1); if (u.target) bump(s, u, u.target, 1); } } }

/* the foes in reach shared out: one that already has its fill of this side is left to those on it, unless it has turned on
   this one close by; when every one has, the least crowded */
export function shareOut(run, u, pool){
  const s = sideOf(run, u); if (!s || pool.length < 2) return pool; const shot = isBack(u) || (u.k && u.k.proj && !u.cls), k = shot ? 1 : 0;
  const n = f => (s.on.get(f.id*2 + k) || 0) - (u.target === f ? 1 : 0), room = f => f.great ? 99 : f.kit || f.boss || f.lt || f.master || f.emeritus ? CAP.on.great : shot ? CAP.on.shot : CAP.on.blade;
  const L = pool.filter(f => n(f) < room(f) || (f.target === u && D(f, u) < CAP.close)); if (L.length) return L;
  const least = Math.min(...pool.map(n)); return pool.filter(f => n(f) === least); }

/* the Cult's ranks and a horde's have no hero's sense of it: the two blades nearest a priest, caster or shooter of theirs
   who is being cut at turn back for whoever does it */
export function guardOwn(run, u, foes){
  const s = sideOf(run, u); if (!s || shoots(u) || u.taunt > 0) return null;
  const own = f => f !== u && f.alive && shoots(f) && f.sq === u.sq && D(f, u) < CAP.own, b = foes.filter(h => up(h) && h.target && own(h.target) && D(h, h.target) < 1.8).sort((x, y) => D(x, u) - D(y, u) || x.id - y.id)[0]; if (!b) return null;
  return run.foes.filter(f => f.alive && f.sq === u.sq && !shoots(f)).sort((x, y) => D(x, b.target) - D(y, b.target) || x.id - y.id).slice(0, 2).includes(u) ? b : null; }
/* a pack hunts round its prey: those with no room at it prowl in a ring just out of reach and come in as one falls out */
export function prowl(run, u, prey, near){
  const s = sideOf(run, u); if (!s || !prey || u.taunt > 0 || prey.target === u || D(u, prey) < 1.5 && u.target === prey) return null; const n = f => (s.on.get(f.id*2) || 0) - (u.target === f ? 1 : 0);
  if (near.some(f => n(f) < CAP.on.blade || f.target === u)) return null;
  const a = Math.atan2(u.y - prey.y, u.x - prey.x) + (u.id % 2 ? .55 : -.55), p = [prey.x + Math.cos(a)*CAP.ring, prey.y + Math.sin(a)*CAP.ring]; return open(run, p) ? p : null; }

/* a big skill waits for its reason: a master or lieutenant, a foe laid open or held, one of theirs at the back about to
   act, a knot of foes for a blast, friends enough about for a rallying cry, a ward for two who are hurt, or patience at
   its end; what saves a life never waits. True: kept for now */
const LIFE = new Set(['revive', 'raise', 'miracle', 'beacon', 'last', 'heal', 'hot', 'ward', 'rescue', 'mercy', 'martyr', 'intercept', 'deathless', 'evade', 'vanish', 'cleanse', 'stun', 'charm', 'tomb', 'passive']);
const RALLY = new Set(['buff', 'weaken', 'frenzy', 'form', 'rampart', 'fiendfury', 'reflect', 'avenge', 'brand']);
const bigOne = q => q.cd >= TAC.bigCd && !LIFE.has(q.kind) && !q.holy;
export function keepBig(run, u, q, X){
  const s = sideOf(run, u), sq = squadOf(run, u), t = run.t; if (!sq || LIFE.has(q.kind) || q.holy) return false; if (q.cd < TAC.bigCd) return t - (sq.smT || -9) < CAP.small;
  const T = X.tgt, H = u.bigHold || (u.bigHold = {}), near = X.near || [], hurt = X.hurtAllies || [], great = f => f && (f.kit || f.boss || f.lt || f.great || f.emeritus);
  if (H[q.id] == null) H[q.id] = t; const waited = t - H[q.id], sure = waited > CAP.patience[0] + (CAP.patience[1] - CAP.patience[0])*wit(u), spent = waited > CAP.patience[1];
  if (q.kind === 'wardall' || q.kind === 'choir') return !(X.ahead || hurt.length >= 2 && hurt[1].hp < hurt[1].maxHp*.7 || hurt[0] && hurt[0].hp < hurt[0].maxHp*.45);
  if (u.hp < u.maxHp*.35) return false;
  /* the opening is shields and arrows; after it one big skill at a time at a place, theirs to answer ours */
  if (!near.some(great) && (sq.metT == null || t - sq.metT < CAP.open)) return true;
  { const o = run.raid.cap[1 - s.team], E = o.squads[sq.foe], last = E ? E.bigT : -9; if (t - Math.max(sq.bigT, last) < CAP.gap || t - (s.bigT || -9) < CAP.all || sq.bigT > last && t - sq.bigT < CAP.turn && E && E.n && !run.raid.mon) return true; }
  const mates = (run.heroes || []).filter(h => h.sq === u.sq && up(h) && D(h, u) < 8);
  if (q.kind === 'tempo') return !(sure || mates.some(h => h !== u && (h.skills || []).some(z => z.kind !== 'passive' && z.cdT > 9) && near.length));
  if (RALLY.has(q.kind)) return !(near.some(great) || (near.length >= 3 && mates.filter(h => near.some(f => D(f, h) < 3 || f.target === h)).length >= Math.min(2, mates.length)) || sure && near.length >= 2 || spent);
  if (T && s.big[T.id] != null && t - s.big[T.id] < CAP.same && !AREA.has(q.kind) && !great(T)) return true;
  if (AREA.has(q.kind)){ const c = T && T.alive !== false ? T : u, knot = near.filter(f => D(f, c) < CAP.knotR || D(f, u) < CAP.knotR).length; return !(near.some(great) || knot >= CAP.knot || sure && knot >= 2 || spent); }
  if (!T || T.kind === 'cage') return !sure;
  if (great(T)) return false;
  if (T.hp < T.maxHp*CAP.finish) return !spent;
  if (sure || (T.vuln && T.vuln.until > t) || T.stunT > t || T.cast) return false;
  const role = T.cls ? (isHealer(T) ? 'healer' : isBack(T) ? 'caster' : '') : foeRole(run, T); if ((role === 'healer' || role === 'caster' || role === 'summoner') && waited > 1) return false;
  return !(mates.length >= 2 && mates.filter(h => h.hp < h.maxHp*.4).length >= 2); }
/* it went */
export function bigGone(run, u, q, X){ const s = sideOf(run, u), sq = squadOf(run, u); if (u.bigHold) delete u.bigHold[q.id]; if (!sq || LIFE.has(q.kind) || q.holy) return; if (!bigOne(q)){ sq.smT = run.t; return; } sq.bigT = s.bigT = run.t; const T = X && (X.at || X.tgt); if (T && T.id) s.big[T.id] = run.t; }

/* ------------------------------------------------------------------ the captains' orders
   Twice a second each squad's captain looks again: where the squad stands, how it fares, which of the enemy's squads it
   should meet. The defenders divide the raiders among them, those nearest the vault first; the raiders press the line,
   send one squad round its side or past it, by who they are and how many (sq.job). A squad cut to pieces is drawn back
   behind its friends to get its breath and its wounds seen to, then comes again; both sides alike. */
const zone = (run, u) => u.x >= run.d.raid.zoneX ? 1 : 0;
export function capOrders(run, side, mine, theirs, weigh){
  const s = run.raid.cap[side], o = run.raid.cap[1 - side], P = run.d.raid, R = run.raid, t = run.t;
  for (const [S, U] of [[s, mine], [o, theirs]]) for (const q of S.squads){ const L = U.filter(u => u.sq === q.i); q.n = L.length; if (!L.length) continue; const a = [0, 0]; for (const u of L){ a[0] += u.x; a[1] += u.y; } q.x = a[0]/L.length; q.y = a[1]/L.length;
    q.hp = L.reduce((n, u) => n + Math.max(0, u.hp), 0)/Math.max(1, q.ids.length)/(L.reduce((n, u) => n + u.maxHp, 0)/L.length); q.z = zone(run, L[0]); }
  if (!s.job){ s.job = true; jobs(run, side); }
  /* help is among the raiders: whoever was holding the last door comes out to meet it */
  if (side === 0 && s.line && s.line.length === 2 && mine.some(u => u.rider && !u.saddle && theirs.some(f => D(u, f) < 6))){ s.line = [0]; const q = s.squads.filter(q => q.n && !q.help).sort((a, b) => b.n - a.n || a.i - b.i)[0]; if (q) order(run, side, q, 'on'); }
  if (s.met == null && mine.some(u => theirs.some(f => D(u, f) < 5))) s.met = t;
  const load = {}, live = s.squads.filter(q => q.n), foes = o.squads.filter(q => q.n), left = foes.reduce((n, q) => n + q.n, 0)/Math.max(1, o.squads.reduce((n, q) => n + q.ids.length, 0));
  for (const q of live){
    // drawn back: badly hurt, with friends to stand behind
    const pal = live.filter(p => p !== q && p.hp > .5 && !(p.backT > t) && p.z === q.z).sort((a, b) => D(a, q) - D(b, q) || a.i - b.i)[0];
    if (!s.fearless && !s.cover && !q.wait && q.hp < CAP.back.hp && q.n >= 2 && pal && !(t - (q.backAt || -99) < CAP.back.gap) && !R.retreat && foes.some(e => D(e, q) < 8)){ q.backAt = t; q.backT = t + CAP.back.secs; order(run, side, q, 'back'); }
    if (q.backT > t && pal){ const e = foes.slice().sort((a, b) => D(a, pal) - D(b, pal) || a.i - b.i)[0], l = e ? Math.max(.5, D(e, pal)) : 1; q.to = e ? [pal.x + (pal.x - e.x)/l*CAP.back.off, pal.y + (pal.y - e.y)/l*CAP.back.off] : null; if (q.to && !open(run, q.to)) q.to = [pal.x, pal.y]; } else { if (q.backT && q.backT <= t) order(run, side, q, 'again'); q.backT = 0; q.to = null; }
    // the enemy squad it goes for
    const cost = e => D(e, q) + 5*(load[e.i] || 0)/Math.max(1, e.n) - (q.foe === e.i ? 3 : 0) - (side === 0 && o.squads[e.i].job === 'vault' ? 4 : 0);
    const near = foes.filter(e => e.z === q.z && (side === 0 || D(e, q) < CAP.see)), e = near.sort((a, b) => cost(a) - cost(b) || a.i - b.i)[0]; q.foe = e ? e.i : null; if (e) load[e.i] = (load[e.i] || 0) + q.n; }
  // more hands than the line needs: a squad to spare goes past it for what they came for, one at a time
  if (side === 1 && !run.raid.face && s.met != null && t - s.met > CAP.run && t - (s.sentT || 0) > CAP.run && foes.length){ const need = Math.ceil(foes.reduce((n, q) => n + q.n, 0)*CAP.press/CAP.size), at = live.filter(q => q.job !== 'vault'), q = at.length > need ? at.filter(q => q.hp > .5 && !(q.backT > t)).sort((a, b) => Math.min(...foes.map(e => D(e, b))) - Math.min(...foes.map(e => D(e, a))) || b.i - a.i)[0] : null; if (q){ q.job = 'vault'; s.sentT = t; order(run, side, q, 'vault'); } }
  // stopped at the gate: a fresh squad is sent round the side of whoever holds it
  if (side === 1 && !s.stuck && s.met != null && !R.pushed && t - s.met > CAP.stuck && live.length > 1 && !live.some(q => q.job === 'flank')){ s.stuck = true; const q = live.filter(q => q.job === 'press').sort((a, b) => b.hp - a.hp || a.i - b.i)[0]; if (q){ send(q, 'flank', q.i % 2 ? 1 : -1); order(run, side, q, 'flank'); } }
  // the defence outweighed in the open: back together to the last narrow place, the treasure room's door, and hold it there
  if (side === 0 && !R.mon && !s.line && R.pushed && !R.retreat && P.vaultRoom && live.length && weigh && weigh(mine)*CAP.line.over < weigh(theirs)){ const V = P.vaultRoom, p = [V.x + V.w/2, V.y + V.h + CAP.line.off]; s.line = open(run, p) ? p : null; s.lineT = t; if (s.line) order(run, side, live.slice().sort((a, b) => b.n - a.n || a.i - b.i)[0], 'line'); else s.line = [0]; }
  // the band turns back: its freshest squad with shields in it stays a few seconds between the rest and the enemy
  if (side === 1 && s.cover && t > s.cover){ s.cover = 0; for (const f of mine) if (f.phase === 'in') f.phase = 'out'; }
  if (side === 0 && !R.mon) sally(run, s, live, mine, theirs, weigh);
  if (!R.mon && !(s.line && s.line.length === 2)) fronts(run, side, s, o, live.filter(q => !q.sally), foes, mine, theirs, order); else for (const q of live){ q.at = null; if (q.metT == null && mine.some(u => u.sq === q.i && theirs.some(f => D(u, f) < 2.5))) q.metT = t; }
  if (side === 1 && !run.raid.face && left < CAP.broken && !s.through && s.met != null){ s.through = true; const L = live.slice().sort((a, b) => b.hp - a.hp || a.i - b.i); L.forEach((q, i) => { if (i || L.length === 1) q.job = 'vault'; }); if (L[0]) order(run, side, L[0], 'vault'); }
}
/* the last few raiders outside the gate, few, hurt or only shooting in (the user, 29 Dec: "heroes (melee) purposely standing
   behind the gates?"): holding it is for a band that matches them; once these are clearly outweighed the captain gives the
   word and the nearest squads go out at them, enough to be sure of it and no more, the rest keeping the gate; not far, and
   home to their places after. Whoever holds a gate, ours or a rival's, by this same rule */
const outside = (run, f, far) => { const G = run.d.raid.gate; return f.y > G.y - 1.5 && f.x < run.d.raid.zoneX && Math.hypot(f.x - G.x - G.w/2, f.y - G.y) < (f.phase === 'out' ? CAP.sally.flee : far); };      /* (those running are let run, but not to stand about under the arch) */
function sally(run, s, live, mine, theirs, weigh){
  const C = CAP.sally, t = run.t, F = theirs.filter(f => outside(run, f, C.far)), sent = live.filter(q => q.sally), of = q => mine.filter(u => u.sq === q.i && !u.own), in_ = theirs.filter(f => f.phase !== 'out' && !F.includes(f)), w = weigh([...F, ...in_]);
  if (sent.length){ if (!F.length || weigh(sent.flatMap(of)) < w*C.back){ for (const q of sent){ q.sally = false; if (q.post) face0(q); } if (F.length) order(run, 0, sent[0], 'back'); s.sallyT = null; } return; }
  if (!F.length || in_.length || weigh(mine.filter(u => !u.own)) < w*C.over){ s.sallyT = null; return; }
  if (s.sallyT == null) s.sallyT = t; if (t - s.sallyT < C.wait) return; const G = run.d.raid.gate, out = [], g = {x: G.x + G.w/2, y: G.y};
  for (const q of live.filter(q => !q.help && q.z === 0 && !(q.backT > t) && of(q).some(isFront)).sort((a, b) => D(a, g) - D(b, g) || a.i - b.i)){ out.push(q); if (weigh(out.flatMap(of)) >= w*C.over) break; }
  if (!out.length) return; for (const q of out){ q.sally = true; q.at = null; q.wait = false; } order(run, 0, out[0], 'sally'); }
const face0 = q => { q.at = q.post; q.dir = [0, 1]; };
/* is this one going out at them: their squad, or the blades who keep the gate itself */
export const capOut = (run, u) => { const s = sideOf(run, u), q = squadOf(run, u); return !!(s && s.team === 0 && (q && q.sally && !u.own || u.warden && u.stand === 'gate' && isFront(u) && s.squads.some(z => z.sally))); };
const open = (run, p) => { const d = run.d, i = Math.floor(p[1])*d.W + Math.floor(p[0]); return d.tiles[i] === 1 && !d.block[i]; };
/* who does what, by whose band it is and how many squads it has (o.rival.style; ours by the Charter's temperament): how
   many squads go round the side, how many slip past for the vault, and whether they ever give ground. A new kind of
   enemy is a row here */
const WAYS = {raider: n => ({flank: n >= 6 ? 2 : n >= 3 ? 1 : 0, vault: n >= 4 ? 1 : 0}), trader: n => ({vault: n >= 5 ? 2 : 1}), glory: n => ({flank: n >= 4 ? 2 : 0}), builder: () => ({}), cult: () => ({fearless: true})};
const OURS = {Bold: 'raider', Steady: 'glory', Careful: 'builder'};
function jobs(run, side){
  const s = run.raid.cap[side], S = s.squads, n = S.length, V = run.raid.rival || {}; for (const q of S) q.job = 'press'; if (side === 0) return;
  const W = (WAYS[run.raid.ours ? OURS[run.raid.temper] : V.cult ? 'cult' : V.style] || WAYS.raider)(n), sharp = q => { const L = run.foes.filter(f => f.sq === q.i); return wit(L.find(f => f.id === q.lead) || L[0] || {}); };
  s.fearless = !!W.fearless; if (n < 2) return; const by = S.slice().sort((a, b) => sharp(b) - sharp(a) || b.i - a.i);
  for (const job of ['flank', 'vault']) for (let i = 0; i < (W[job] || 0); i++){ const q = by.shift(); if (q) send(q, job, i % 2 ? 1 : -1); } }
const send = (q, job, side = 1) => { q.job = job; q.side = side; q.leg = 0; q.goT = null; };

/* an order given is seen: the captain's arm goes up, and someone's horn when the whole band turns (view: type 'order') */
export function order(run, side, q, what){ const L = [...run.heroes, ...run.foes].find(u => u.id === q.lead && up(u)); q.order = what; q.orderT = run.t; if (L){ L.anim.order = 1.1; run.events.push({type: 'order', id: L.id, what, side}); run.raid.cap[side].word = {id: L.id, what}; } const s = run.raid.cap[side]; s.orders = (s.orders || 0) + 1; (s.did || (s.did = {}))[what] = 1; }

/* a blade whose foes in reach all have their fill, with one that has room not far off, goes on to that one */
function spare(run, u, near, foes){ const s = sideOf(run, u); if (!s || !near.length) return false; const shot = isBack(u), n = f => (s.on.get(f.id*2 + (shot ? 1 : 0)) || 0) - (u.target === f ? 1 : 0), cap = f => f.great ? 99 : f.kit || f.lt || f.master || f.emeritus ? CAP.on.great : shot ? CAP.on.shot : CAP.on.blade;
  if (near.some(f => n(f) < cap(f) || (f.target === u && D(f, u) < CAP.close))) return false; const z = zone(run, u);
  return foes.some(f => up(f) && zone(run, f) === z && !near.includes(f) && D(f, u) < CAP.see*.8 && n(f) < cap(f)); }

/* called away with foes in reach: drawn back (not from one at their throat, `held`), or on to one that has room; the
   costly look round only when there may be a reason */
export function capLeave(run, u, near, foes, reach, held){ const q = squadOf(run, u), s = sideOf(run, u); if (!q) return null; if (q.at && !u.own && !(q.backT > run.t)) return null; if (run.raid.cap.hand && !(q.backT > run.t) && !isBack(u) && (capOut(run, u) || near.some(f => D(f, u) < CAP.hand.reach) && fewLeft(run))) return null; const may = q.backT > run.t || s.line || q.job === 'flank', sp = may ? null : spare(run, u, near, foes); if (sp === false) return null;
  const go = capGo(run, u, foes, reach); return go && (sp || go.back && !held() || spare(run, u, near, foes)) ? go : null; }

/* where a unit goes when nobody is in reach: {x, y, near, k (pace)}, or null (on with what it came for) */
export function capCover(run, bands){      /* who stays: the ids; the rest go */
  const s = run.raid.cap[1], L = s.squads.map(q => bands.filter(f => f.sq === q.i && f.phase === 'in')).filter(L => L.length >= 2 && L.some(isFront)); if (s.fearless || L.length < 2) return null;
  const hp = L => L.reduce((n, f) => n + f.hp/f.maxHp, 0), M = L.sort((a, b) => hp(b) - hp(a) || a[0].sq - b[0].sq)[0]; s.cover = run.t + CAP.cover; const q = s.squads[M[0].sq]; q.job = 'press'; q.backT = 0; order(run, 1, q, 'cover'); return new Set(M.map(f => f.id)); }
export function capGo(run, u, foes, reach){
  const q = squadOf(run, u), s = sideOf(run, u); if (!q || q.x == null) return null; const t = run.t, z = zone(run, u), P = run.d.raid, G = P.gate;
  const pace = (gx, gy) => { if (q.n < 2 || q.z !== z) return 1; const me = Math.hypot(gx - u.x, gy - u.y), all = Math.hypot(gx - q.x, gy - q.y), a = all - me - (isFront(u) ? 1 : isBack(u) ? -1.2 : 0); return a > CAP.lead ? CAP.slow : a < -CAP.lag ? CAP.hurry : 1; };
  const at = (x, y, near) => ({x, y, near, k: pace(x, y)});
  if (q.backT > t && q.to) return Object.assign(at(q.to[0] + ((u.id % 3) - 1)*.9, q.to[1] + ((u.id >> 2) % 3 - 1)*.9, .5), {back: true});
  if (s.line && s.line.length === 2 && u.team !== 1 && z === 0 && !u.warden && !u.emeritus && !u.rider){ const L = s.line, i = q.ids.indexOf(u.id), a = Math.hypot(u.x - L[0], u.y - L[1]), far = isBack(u) ? .5 : 2.5, x = L[0] + (((u.id*7) % 9) - 4)*.8, y = L[1] + far + (i % 2)*.8;
    if (a > CAP.line.near + 2) return Object.assign(at(open(run, [x, y]) ? x : L[0], open(run, [x, y]) ? y : L[1], .6), {back: true, k: 1.05}); const e = foes.filter(f => up(f) && zone(run, f) === 0 && Math.hypot(f.x - L[0], f.y - L[1]) < CAP.line.reach).sort((a, b) => D(a, u) - D(b, u) || a.id - b.id)[0]; return e ? at(e.x, e.y, reach) : at(open(run, [x, y]) ? x : L[0], open(run, [x, y]) ? y : L[1], .6); }
  if (q.at && u.slot && !u.own && !(q.job === 'flank' && q.leg < 2)){ const g = at(u.slot[0], u.slot[1], .25); g.stand = Math.hypot(u.slot[0] - u.x, u.slot[1] - u.y) < .5; g.face = {x: q.at[0] + q.dir[0]*6, y: q.at[1] + q.dir[1]*6}; return g; }
  if (q.job === 'flank' && q.leg < 2 && G && z === 0){ const gx = G.x + G.w/2;
    if (s.met == null || (!s.stuck && t - s.met < CAP.flank.wait)){ if (u.y > G.y + 1.5 && Math.hypot(u.x - gx, u.y - G.y) < 11) return at(gx + q.side*6.5 + (u.id % 3 - 1)*1.1, G.y + 4 + (u.id >> 2) % 3*1.1, .4); }
    else { const W = [[gx + q.side*CAP.flank.side, G.y - 3], [gx + q.side*CAP.flank.side*.7, G.y - CAP.flank.deep]]; while (q.leg < 2 && (!open(run, W[q.leg]) || Math.hypot(W[q.leg][0] - q.x, W[q.leg][1] - q.y) < 3 || t - (q.goT == null ? q.goT = t : q.goT) > 9*(q.leg + 1))) q.leg++; if (q.leg < 2) return at(W[q.leg][0], W[q.leg][1], 1); } }
  if (q.sally || u.team !== 1 && capOut(run, u)){ const F = foes.filter(f => up(f) && outside(run, f, CAP.sally.far)).sort((a, b) => D(a, u) - D(b, u) || a.id - b.id)[0]; return F ? Object.assign(at(F.x, F.y, reach), isFront(u) ? {} : {k: .8}) : null; }      /* (the blades first, the ranged and the healer behind them) */
  if (q.job === 'vault' && (s.met == null || t - s.met > CAP.run || s.through)) return null;
  const E = q.foe != null ? s === run.raid.cap[0] ? run.raid.cap[1].squads[q.foe] : run.raid.cap[0].squads[q.foe] : null; if (!E) return null;
  const kn = isBack(u) ? 1 : 0, n = f => Math.max(0, (s.on.get(f.id*2 + kn) || 0) - (u.target === f ? 1 : 0) - CAP.on.blade + 1);
  let b = null, bs = 1e9; for (const f of foes){ if (!up(f) || f.phase === 'out' || zone(run, f) !== z || f.sq == null) continue; const d0 = D(f, u); if (d0 - 4 > bs) continue; const c = d0 + 4*n(f) + (f.sq === E.i ? 0 : 6) - (q.job === 'flank' && isBack(f) ? 4 : 0); if (c < bs || (c === bs && f.id < b.id)){ bs = c; b = f; } }
  return b ? at(b.x, b.y, reach) : null; }

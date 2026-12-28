/* A raid seen on the road (Alastair, 27 Dec: "i want anyone coming or going from the guild hall / or rival's, to walk all
   the way from the end. not just appear near the gates"). The raid itself begins with its raiders eight tiles outside the
   gate and is done with them there again (sim/run.js newRaid, monWave, raiderAct), and that stays: here they are drawn
   coming all the way up the road beforehand, so that each stands where the raid has them the moment it begins, a horde's
   later waves behind them, and whoever gets away goes on down it till they are out of the picture.
   View only: figures standing in for the raid's own; nothing here is read by the sim. Time is the raid's (0: it begins). */
import { newRaid, raidStep } from '../sim/run.js';
import { raidAhead } from '../sim/vault.js';
import { monPrep, noteWave, wavesAhead } from '../sim/monraid.js';
import { HOUR } from '../sim/realm.js';
import { findPath } from '../sim/path.js';
import { laneMid } from './ground.js';

export const RAIDROAD = {on: true, walk: 1.9, off: 2.3, far: 220, close: 5, form: 18, rank: 1.9, lane: 1.15, run: 4.4, prelude: 15, ms: 1, soon: 5, lead: 45};      // tiles a second up the road and away down it; the row the road is walked from and to (past any picture of the hall); how far from their places they spread out, and their ranks begin to close up; the room between ranks, and between those abreast; the fastest anyone comes up it, behind their time; how long before the first blow a raid watched again opens (s); ms a frame, and that while little is known, and how far ahead (s) a horde's next wave is looked for
/* a figure standing in for one of the raid's: everything theirs but where they are */
const stand = (f, id) => { const s = Object.create(f); Object.assign(s, {id: id ?? f.id, anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: null}, aware: true, alive: true, dormant: false, path: null, target: null, cast: null, px: f.x, py: f.y}); s.x = f.x; s.y = f.y; return s; };
function put(s, x, y){ const dx = x - s.x, dy = y - s.y, l = Math.hypot(dx, dy); s.px = s.x; s.py = s.y; s.x = x; s.y = y; s.anim.walk += Math.min(1, l)*.85; if (l > .004) s.facing = dx - dy >= 0 ? 1 : -1; }
/* a frame's picture: is this point in it, with room for a figure */
export const inPicture = (cam, vw, vh) => (x, y) => { const px = ((x - y) - (cam[0] - cam[1]))*16, py = ((x + y) - (cam[0] + cam[1]))*8; return Math.abs(px) <= vw/2 + 40 && py >= -vh/2 - 24 && py <= vh/2 + 72; };

/* a horde's next wave looked for ahead of time while its raid is watched, the raid's own steps only sooner (sim/monraid.js monPrep) */
export function lookAhead(g, L, run){ if (!RAIDROAD.on || !L || !L.pend || !run.raid.mon || !run.raid.waves.length) return; const A = wavesAhead(L), l = (A ? A.t : 0) - run.t; if (l < RAIDROAD.lead) monPrep(g, l < 12 ? RAIDROAD.soon : RAIDROAD.ms, true); }

export class Road {
  constructor(d){ this.d = d; this.key = null; this.come = []; this.lag = new Map(); this.out = []; this.gone = null; this.no = 0; this.t = null; }
  /* where somebody bound for (q.x, q.y) is with D tiles of road still to go: three abreast, rank behind rank, the ranks closing up as the gate nears and everyone going to their own place in the last steps */
  at(q, D){ if (D <= 0) return [q.x, q.y]; const d = this.d, s = Math.min(1, D/RAIDROAD.form), y = D + q.y + (q.front + q.rank*RAIDROAD.rank - q.y)*s, m = laneMid(d, y), m0 = laneMid(d, q.y), k = Math.max(0, 1 - D/RAIDROAD.close), w = Math.min(1, D/3), t = q.sway + D*.21;
    return [m + q.file*RAIDROAD.lane*(1 - k) + (q.x - m0)*k + Math.sin(t)*.14*w, Math.min(y + Math.sin(t*.7 + 1)*.3*w, RAIDROAD.far + 9)]; }
  /* these will be where they are at T: seen from now on. see: what is in the picture, when it is being looked at: nobody is first seen in the middle of it, they hurry in from its edge instead */
  due(list, T, now, see, no){ const line = list.slice().sort((a, b) => a.y - b.y || a.x - b.x), front = line.length ? line[0].y : 0; list.forEach((q, i) => { let D = Math.max(0, (T - now)*RAIDROAD.walk); const C = {f: q.f, x: q.x, y: q.y, T, v: RAIDROAD.walk, no: no || 0, i, front, rank: line.indexOf(q)/3 | 0, file: line.indexOf(q) % 3 - 1, sway: ((q.id || q.f.id)*2.39) % 6.28};
      if (see){ let e = D; while (e < RAIDROAD.far - C.y && see(...this.at(C, e))) e += 1; if (e > D){ D = e; C.v = Math.min(RAIDROAD.run, D/Math.max(.1, T - now)); C.D = D; C.from = now; } }
      C.s = stand(q.f, q.id); [C.s.x, C.s.y] = this.at(C, D); C.s.px = C.s.x; C.s.py = C.s.y; this.come.push(C); }); }
  leave(f, x, y, id){ const s = stand(f, id); s.phase = 'out'; s.x = s.px = x; s.y = s.py = y; const G = this.d.raid.gate;
    this.out.push({s, path: G && y < G.y + 1 || x >= this.d.raid.zoneX ? 0 : null, w: null, v: RAIDROAD.off*(.92 + (s.id*7 % 5)*.04)}); }
  /* the way out to the gate for somebody still inside, up the stairs first from the vault */
  way(q){ const R = this.d.raid, G = R.gate, to = (a, b) => findPath(this.d, a[0], a[1], b[0], b[1], {}) || [], out = [G.x + G.w/2, G.y + G.h - .5], s = q.s, c = p => [p[0] + .5, p[1] + .5];
    return s.x >= R.zoneX ? to([s.x, s.y], c(R.landing)).concat([['stairs', c(R.stairsUp)]], to(c(R.stairsUp), out)) : to([s.x, s.y], out); }
  /* everyone on the way goes back down the road (the raid put off or called off) */
  turn(){ for (const C of this.come) this.leave(C.f, C.s.x, C.s.y, C.s.id); this.come = []; }
  step(dt){ let asked = false; for (const q of this.out){ if (q.path === 0){ if (asked) continue; asked = true; q.path = this.way(q); }      /* (one way sought a frame: they turn for the gate one after another) */
      let left = q.v*dt; const s = q.s; let x = s.x, y = s.y;
      while (left > 0 && q.path && q.path.length){ const [tx, ty] = q.path[0]; if (tx === 'stairs'){ [x, y] = ty; s.x = x; s.y = y; q.path.shift(); continue; } const l = Math.hypot(tx - x, ty - y); if (l <= left){ x = tx; y = ty; q.path.shift(); left -= l; } else { x += (tx - x)/l*left; y += (ty - y)/l*left; left = 0; } }
      if (left > 0){ if (q.w == null) q.w = Math.max(-1.5, Math.min(1.5, x - laneMid(this.d, y))); y += left*.985; const to = laneMid(this.d, y) + q.w; x += Math.max(-left*.5, Math.min(left*.5, to - x)); }
      put(s, x, y); }
    this.out = this.out.filter(q => q.s.y < RAIDROAD.far); }
  /* the time moved on to now: how long that was, and nobody left over from another raid or a long look away */
  tick(now, key){ if (this.plan){ this.key = key; this.plan = null; } const dt = this.t == null || this.key !== key ? 0 : now - this.t; if (this.key !== key || dt < 0){ this.come = []; this.lag.clear(); this.gone = null; this.no = 0; } this.key = key; this.t = now; if (dt > 0) this.step(dt); return Math.max(0, dt); }
  walk(now){ for (const C of this.come) put(C.s, ...this.at(C, Math.max(0, C.D != null ? C.D - (now - C.from)*C.v : (C.T - now)*C.v))); }
  /* our own hall with a raid on its way: whoever is on the road, or null. clock: the realm's */
  before(g, see){ const clock = g.clock || 0, R = g.realm.raids, P = R && !R.live && R.plan, T0 = P ? Math.ceil(P.at/HOUR)*HOUR : 0, lead = (RAIDROAD.far - this.d.raid.entry[1])/RAIDROAD.walk, was = this.clock; this.clock = clock;
    if (was != null && clock - was > 5) this.out = [];
    if (this.plan && !(P && P.at === this.plan.at && P.by === this.plan.by)){ if (was != null && clock - was < 5) this.turn(); this.come = []; this.plan = null; }
    if (P && RAIDROAD.on && T0 - clock < lead && !(this.plan && P.at === this.plan.at && P.by === this.plan.by)){ this.plan = {at: P.at, by: P.by}; const I = clock < T0 ? raidAhead(g, T0) : null;
      if (I){ const run = newRaid(Object.assign({}, I, {defenders: [], wardens: []})), ids = (I.defenders || []).length + (I.wardens || []).length; if (I.mon) raidStep(run); this.key = 'r' + (I.seed >>> 0); this.gone = null; this.no = 0; this.lag.clear(); this.come = []; this.due(run.foes.map(f => ({f, id: f.id + ids, x: f.x, y: f.y})), 0, clock - T0, was != null && clock - was < 2 ? see : null, I.mon ? 1 : 0); } }
    const dt = was == null ? 0 : Math.max(0, clock - was); if (dt > 0) this.step(dt); this.t = clock - T0; if (this.plan) this.walk(this.t); else this.come = [];
    const on = this.come.map(C => C.s).concat(this.out.map(q => q.s)).filter(s => !see || see(s.x, s.y)); return on.length ? on : null; }      // (those out of the picture cost it nothing)
  /* a raid on the screen: the foes to draw, the raid's own list untouched when nobody is on the road. R its run, now its
     time (under 0: watched again, before it begins), I its inputs, L our live raid if it is that */
  during(R, now, see, I, L){ const W = R.raid, key = 'r' + (R.seed >>> 0), fresh = this.key !== key, first = this.gone === null || fresh; const dt = this.tick(now, key); this.clock = L ? L.start + now : null; if (!RAIDROAD.on) return R.foes;
    if (first){ this.gone = new Set(W.escaped); if (now < 0 && !W.mon) this.due(R.foes.map(f => ({f, x: f.x, y: f.y})), 0, now, null, 0); else if (now < 3 && see && !this.come.length) this.due(R.foes.map(f => ({f, x: f.x, y: f.y})), now, now, see, W.mon ? 1 : 0); }      // (opened as it begins: they come in from the picture's edge)
    // a horde's next wave, looked for ahead of time
    if (W.mon && I && (W.waves.length || now < 0)){ let A = L && wavesAhead(L); if (!A){ if (!this.sc || this.sc.seed !== R.seed) this.sc = {seed: R.seed, came: [], run: newRaid(I)}; const S = this.sc, end = performance.now() + RAIDROAD.ms; while (S.run.raid.waves.length && !S.run.result && S.run.t < now + 90){ raidStep(S.run); noteWave(S.run, S.came); if (performance.now() > end) break; } A = S; }
      for (const w of A.came) if (w.t > now && w.no > (W.waveNo || 0) && w.no > this.no){ this.no = w.no; this.due(w.foes, w.t, now, now < 0 || first ? null : see, w.no); } } else this.sc = null;
    this.walk(now);
    // the raid has them now: each figure hands over to its own, closing what little is between them
    const here = this.come.filter(C => C.no ? C.no <= (W.waveNo || 0) : now >= 0 && R.tick > 0); if (here.length){ const by = new Map(); for (const f of R.foes) { const n = W.mon ? f.no || -1 : 0; if (!by.has(n)) by.set(n, []); by.get(n).push(f); }
      for (const C of here){ const f = (by.get(C.no) || [])[C.i]; if (f && f.alive && !this.gone.has(f)) this.lag.set(f.id, {way: [[f.x, f.y]], s: Object.assign(stand(f), {anim: f.anim, x: C.s.x, y: C.s.y})}); } this.come = this.come.filter(C => !here.includes(C)); }
    for (const f of W.escaped) if (!this.gone.has(f)){ this.gone.add(f); const q = this.lag.get(f.id); this.lag.delete(f.id); this.leave(f, q ? q.s.x : f.x, q ? q.s.y : f.y); }
    if (R.result && now >= 0) for (const f of R.foes) if (f.alive && !f.sealed && !this.gone.has(f)){ this.gone.add(f); this.lag.delete(f.id); this.leave(f, f.x, f.y); }      // the hall theirs, or the fight called: they walk off with what they have
    if (!this.come.length && !this.out.length && !this.lag.size && !R.foes.some(f => this.gone.has(f))) return R.foes;
    const own = new Set(this.come.filter(C => R.foes.includes(C.f)).map(C => C.f)), list = [];
    for (const f of R.foes){ if (own.has(f) || this.gone.has(f)) continue; const q = this.lag.get(f.id); if (!q){ list.push(f); continue; }
      // the raid's own ground walked after it, the very way it went, till they are where it has them
      const s = q.s, W1 = q.way, e = W1[W1.length - 1] || [s.x, s.y]; if (Math.hypot(f.x - e[0], f.y - e[1]) > .25) W1.push([f.x, f.y]); else if (W1.length > 1 || dt) W1[Math.max(0, W1.length - 1)] = [f.x, f.y];      /* (456: one felled the moment they had caught up has no way left, and the hall's frame failed on it until the raid was over) */
      let left = RAIDROAD.run*dt, x = s.x, y = s.y; while (W1.length){ const [a, b] = W1[0], l = Math.hypot(a - x, b - y); if (l <= left){ x = a; y = b; left -= l; W1.shift(); } else { x += (a - x)/l*left; y += (b - y)/l*left; break; } }
      if (!f.alive){ s.px = s.x; s.py = s.y; s.alive = false; list.push(s); continue; }      // (felled before they had caught up: they fall where they are seen)
      if (!W1.length){ this.lag.delete(f.id); list.push(f); continue; }
      s.px = s.x; s.py = s.y; s.x = x; s.y = y; s.facing = f.facing; s.alive = f.alive; s.target = f.target; s.path = f.path; s.cast = f.cast; list.push(s); }
    return list.concat(this.come.map(C => C.s), this.out.map(q => q.s)); }
}

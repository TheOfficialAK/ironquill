/* Each hero their own ground (the user, 30 Dec, of a dungeon room: "heroes tend to bunch up a lot like they don't know
   where to stand"). While the party stands (the leader waiting, looking about or at work on something, a breather, a door),
   the sim keeps everyone in the order they walked in, a pace apart, which on the screen is one knot with their names and
   bars in a heap. Now whoever stands takes a few steps to a place of their own: a figure's width clear of the others as
   the eye sees it, on open floor they can walk straight to, never past the third pace, and turns to somebody near or to
   the room. They walk back into the file as the party moves on, and are where the fight has them the moment one starts.
   Drawn only: the sim never knows of it (every note kept here, none on the run or the hero). */
import { lineClear, passable } from '../sim/path.js';
import { hashSeed } from '../sim/rng.js';

export const OWN = {on: true, settle: .35, apart: 34, reach: 2.6, walk: 1.5, back: 2.4, rush: 4, hold: 1.9, name: 38, file: 27, aside: .95, drift: .8};
/* how far apart two people look on the screen (px at zoom 1): across it counts in full; up it a figure is taller than the
   ground between them, so less */
export const seenApart = (dx, dy) => Math.hypot((dx - dy)*16, (dx + dy)*8*1.25);
const RUNS = new WeakMap(), ZERO = [0, 0];
const WATCH = {camp: 1, puzzle: 1, quest: 1};      /* (what the party gathers round: whoever works at it keeps their place, the rest only look on) */
const clampLen = (v, l) => { const k = Math.hypot(v[0], v[1]); return k > l ? [v[0]/k*l, v[1]/k*l] : v; };
const openAt = (run, x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen);

/* standing back in a fight for the one who came to learn (sim/run.js learnHold), with no foe upon them */
const holding = (run, h) => run.inFight && h.still === 'letting them learn' && run.t - h.stillT < .3 && !run.foes.some(f => f.alive && (f.target === h || Math.hypot(f.x - h.x, f.y - h.y) < 1.6));
/* whether somebody may leave their mark: a hero on their feet with nothing in hand, in no fight, at no work set for them */
export function atEase(run, h){
  return (!run.inFight || holding(run, h)) && (!run.busy || WATCH[run.busy.kind] && run.busy.cur !== h.id) && !(run.fade > 0) &&
    h.alive && !h.downed && !h.caged && !h.act && !h.bed && !h.asleep && !h.rooted && !h.rush && !h.litter && !(h.anim && (h.anim.atk > 0 || h.anim.work)); }

/* a place for h by where the others are (drawn): the nearest that clears them all, else the clearest within reach (o[2]: how much more room somebody wants, one in a fight) */
export function pickSpot(run, h, others, reach = OWN.reach){
  const d = run.d, trap = (x, y) => (d.traps || []).some(t => !t.sprung && Math.abs(t.x - x) < .9 && Math.abs(t.y - y) < .9), r0 = (hashSeed(run.seed || 0, 'own', h.name || h.id, Math.round(h.x), Math.round(h.y)) >>> 0)/4294967296;
  const gap = (x, y) => { let m = 99; for (const o of others){ const a = seenApart(o[0] - x, o[1] - y) - (o[2] || 0), side = Math.abs((o[0] - x) - (o[1] - y))*16, up = Math.abs((o[0] - x) + (o[1] - y))*8;
      m = Math.min(m, side < OWN.name && up < 9 ? Math.min(a, side) : a); } return m; };      /* (two side by side want a name's width between them) */
  const here = gap(h.x, h.y); if (here >= OWN.apart) return ZERO;
  let best = ZERO, bs = here;
  for (let r = .5; r <= reach + .01; r += .35) for (let i = 0; i < 14; i++){ const a = (i + r0 + r)*Math.PI/7, ox = Math.cos(a)*r, oy = Math.sin(a)*r, x = h.x + ox, y = h.y + oy;
    if (!openAt(run, x, y) || trap(x, y) || run.explored && !run.explored[Math.floor(y)*d.W + Math.floor(x)] || !clearWay(run, h.x, h.y, x, y)) continue;
    const s = Math.min(gap(x, y), OWN.apart) - r*3.2; if (s > bs + .5){ bs = s; best = [ox, oy]; } }
  return best; }
/* a straight way over open floor: no wall, and nothing standing in it */
function clearWay(run, x0, y0, x1, y1){ if (!lineClear(run.d, x0, y0, x1, y1, run.gateOpen)) return false;
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)/.3); for (let i = 1; i <= n; i++) if (!openAt(run, x0 + (x1 - x0)*i/n, y0 + (y1 - y0)*i/n)) return false; return true; }

/* walking in file: a step aside from whoever is drawn over them, out of the line they would hide in */
function aside(run, h, H){ let px = 0, py = 0;
  for (const o of H){ if (o === h || o.alive === false) continue; const dx = h.x - o.x, dy = h.y - o.y, a = seenApart(dx, dy); if (a >= OWN.file) continue;
    const across = (dx - dy)*16 || (hashSeed(0, h.id, o.id) & 1 ? 1 : -1)*(String(h.id) < String(o.id) ? 1 : -1), k = (OWN.file - a)/OWN.file*1.3; px += Math.sign(across)*k; py -= Math.sign(across)*k; }      /* (sideways on the screen, where there is most to be seen) */
  let v = clampLen([px/2, py/2], OWN.aside); for (let n = 0; n < 4 && (v[0] || v[1]); n++){ if (clearWay(run, h.x, h.y, h.x + v[0]*1.25, h.y + v[1]*1.25)) return v; v = [v[0]*.6, v[1]*.6]; } return ZERO; }

/* once a frame: every hero's own ground a little further on. t: the run's time as drawn (so it stands still on a pause) */
export function ownGround(run, t, lead){
  if (!OWN.on || run.home || run.scene || run.raid || run.war || !run.d) return null;
  let R = RUNS.get(run); if (!R) RUNS.set(run, R = {t, by: new WeakMap(), d: run.d}); if (R.d !== run.d){ R.d = run.d; R.by = new WeakMap(); }
  const dt = Math.max(0, Math.min(.25, t - R.t)); R.t = t; if (!dt) return R;
  const H = run.heroes || [], put = h => { const q = R.by.get(h); return q ? [h.x + q.to[0], h.y + q.to[1]] : [h.x, h.y]; };
  for (const h of H){ let q = R.by.get(h); if (!q) R.by.set(h, q = {o: [0, 0], to: ZERO, x: h.x, y: h.y, still: 0, face: 0, mv: 0, v: [0, 0]});
    if (Math.hypot(h.x - q.x, h.y - q.y) > 1.5) q.o = [0, 0];      /* (set down somewhere else: the stairs, a pull) */
    if (Math.hypot(h.x - q.x, h.y - q.y) > (q.hold ? .8 : .12)){ q.x = h.x; q.y = h.y; q.still = 0; q.face = 0; } else q.still += dt;
    const ease = atEase(run, h); q.hold = ease && run.inFight; if (!ease){ q.to = ZERO; q.face = 0; q.still = 0; }
    if (q.face && t >= (q.again || 0)){ q.again = t + 1; const at = put(h); if (H.some(o => o !== h && o.alive !== false && seenApart(...(z => [z[0] - at[0], z[1] - at[1]])(put(o))) < (q.hold ? 26 : 20))){ q.face = 0; q.still = 1; } }      /* (somebody has come to stand over them: a step on) */
    if (!ease);
    else if ((h !== lead || q.hold) && q.still < .3 && !q.face){ if (t >= (q.next || 0)){ q.next = t + .5; const v = aside(run, h, H); if (Math.hypot(v[0] - q.to[0], v[1] - q.to[1]) > .2) q.to = v; } }      /* (thought about now and then, not every step) */
    else if (h === lead && !q.hold) q.to = ZERO;
    else if (!q.face && q.still > OWN.settle){      /* (the one who leads keeps their mark: the rest place themselves about them) */
      const ot = H.filter(o => o !== h && !(o.alive === false)).map(o => o.learner && q.hold ? put(o).concat(12) : put(o)).concat(q.hold ? run.foes.filter(f => f.alive && f.aware).map(f => [f.x, f.y]) : []); q.to = pickSpot(run, h, ot, q.hold ? OWN.hold : OWN.reach); const at = put(h);
      let near = null, nd = 3.2; for (const o of ot){ const l = Math.hypot(o[0] - at[0], o[1] - at[1]); if (l < nd){ nd = l; near = o; } }
      const u = hashSeed(run.seed || 0, 'look', h.name || h.id, Math.round(h.x*2)) % 5, sd = near ? (near[0] - near[1]) - (at[0] - at[1]) : 0; const pz = q.hold ? null : run.busy && run.busy.p && run.busy.p.front; q.face = q.hold ? h.facing || 1 : pz ? ((pz[0] - at[0]) - (pz[1] - at[1]) > 0 ? 1 : -1) : (sd >= 0 ? 1 : -1)*(near && u < 3 ? 1 : -1); }      /* (at what they have gathered round, or to whoever is nearest, or away over the room) */
    const sp = (run.inFight && !q.hold ? OWN.rush : q.face ? OWN.walk : q.to !== ZERO ? OWN.drift : OWN.back)*dt, v = [q.to[0] - q.o[0], q.to[1] - q.o[1]], hk = (run.inFight && !q.hold ? 12 : 4)*dt, w = clampLen([v[0]*hk, v[1]*hk], sp), e = run.inFight && !q.hold ? 1 : Math.min(1, dt*6); q.v = [q.v[0] + (w[0]/dt - q.v[0])*e, q.v[1] + (w[1]/dt - q.v[1])*e]; const s = [q.v[0]*dt, q.v[1]*dt]; q.mv = Math.hypot(s[0], s[1])/dt; if (q.mv > .15){ const k = s[0] - s[1]; if (Math.abs(k) > .004) q.way = k > 0 ? 1 : -1; }
    q.o = [q.o[0] + s[0], q.o[1] + s[1]];
    while ((q.o[0] || q.o[1]) && !openAt(run, h.x + q.o[0], h.y + q.o[1])){ q.o = [q.o[0]*.7, q.o[1]*.7]; if (Math.hypot(q.o[0], q.o[1]) < .1) q.o = [0, 0]; } }      /* (round a corner with the file: never drawn in a wall) */
  return R; }
/* where h stands off their mark now: {o: [x, y] tiles, mv: how fast they walk there, face: where they look once there, way: the way they walk} or null */
export const ownOf = (R, h) => (R && R.by.get(h)) || null;

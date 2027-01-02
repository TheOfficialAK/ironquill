/* Film moments (the user, 29 Dec: "a (short) scene plays out ... so it feels like a movie"): now and then, in a quest or a
   dungeon, a few seconds are filmed on the very floor the party stands on, with its own light, people and creatures.
   View only, and time stands still meanwhile, as it does for a decision card: neither the contract nor the realm takes a
   step, so a contract ends the same watched, skipped, switched off or away.
     FILM     the knobs
     addFilm  one film: {id, keep, share, when(run, g), make(F, run, g)}. view/filmset.js holds the first ones; a new land or a
              legendary dungeon adds its own from its own file, imported there
     Film     what a film is made with: cues laid on a clock (at, during), a camera (cut, pan, hold on), people who walk, turn
              and do things, light, dark, sound. No template: each film says its own shots, and its own length
   A film plays on R, a copy that reads the run and never writes to it: its people are copies, so nobody is moved.
   What a film holds is kept from the player: nothing here, in the tips or in SETTINGS says it. */
import { findPath, passable } from '../sim/path.js';
import { hashSeed } from '../sim/rng.js';
import { DAY } from '../sim/hall.js';
import { doubled, doubledWidth } from '../gfx/bigtext.js';
import { wrap } from '../gfx/font.js';
import { soundUi, soundHush } from '../audio/sound.js';

export const FILM = {look: .25, visit: .5, rest: 3, bars: .07, barT: .7, soft: 3, at: .54, chest: 14, out: .45, half: .4, step: 1/15};
      /* look: how often a moment is looked for, in seconds; visit: the share of contracts that could hold one at all; rest: days of the realm between two of them, whatever they are
         (a film a quest turns on waits for nobody); bars: the thin dark above and below, a share of the screen;
         at, chest: where a subject's middle sits down the screen, and how far over its feet that middle is;
         half: skipped before this share of it, it was not seen, and may come another day; step: the longest a frame counts */
export const FM = globalThis.__IQ_FILM = globalThis.__IQ_FILM || {on: false};
const FILMS = new Map();
export const addFilm = def => { FILMS.set(def.id, def); return def; };
export const filmsOf = () => [...FILMS.values()];
export const seenOf = g => ((g.films || {}).seen) || [];
const dayOf = g => Math.floor((g.clock || 0)/DAY);

/* whether this contract's own draw allows a film: from its seed and nothing else, so looking twice changes nothing */
/* most visits hold none, however many films there come to be: first whether this visit could hold one at all, then which */
export const drawn = (def, run) => def.keep || hashSeed(run.seed, 'film') % 1000 < FILM.visit*1000 && hashSeed(run.seed, 'film', def.id) % 1000 < def.share*1000;
/* the films this contract could hold at all, worked out once: most have none. run.noFilm: a visit with a shape of its own
   (sim that plays a dungeon as a story sets it), which wants no second one; run.turning: a dungeon that turns as they go */
const COULD = new WeakMap();
function could(run, g){ let C = COULD.get(run); const n = seenOf(g).length;
  if (!C || C.n !== n) COULD.set(run, C = {n, at: C ? C.at : -9, L: !run.d || run.noFilm || run.epic || run.scene || run.raid || run.home || (g.films || {}).last === run.seed ? [] : filmsOf().filter(f => !seenOf(g).includes(f.id) && drawn(f, run))});
  return C; }
/* a film whose moment is now, or null. Read only */
export function filmDue(run, g, now){ if (!run || !run.d || run.result || run.inFight || run.turning) return null; const C = could(run, g); if (!C.L.length || (g.films || {}).last === run.seed) return null;
  if (now - C.at < FILM.look && !run.door) return null; C.at = now;
  const rested = !(dayOf(g) - ((g.films || {}).day ?? -99) < FILM.rest);
  for (const f of C.L) if ((f.keep || rested) && f.when(run, g)) return f; return null; }

const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u*u*(3 - 2*u);
export const EASE = {line: u => Math.max(0, Math.min(1, u)), soft: smooth, away: u => Math.max(0, Math.min(1, u))**2.4, home: u => 1 - (1 - Math.max(0, Math.min(1, u)))**2.4};
const clone = u => Object.assign({}, u, {anim: Object.assign({}, u.anim, {work: 0, atk: 0, hit: 0}), px: u.x, py: u.y, leap: null, rush: null});

export class Film {
  constructor(def, run, g, view){ this.def = def; this.run = run; this.g = g; this.view = view; this.t = 0; this.len = 12; this.cues = []; this.spans = []; this.moves = new Map(); this.amb = 1; this.blk = 0; this.barK = 0; this.z = 1; this.follow = null; this.cam = null; this.fr = [.5, FILM.at, FILM.chest]; this.keys = []; this.eased = []; this.leave = 'dark';      /* how it ends: 'dark' and up again on the party, 'cut', or 'flow' (its last shot is the party's own) */
    const R = this.R = Object.create(run);
    R.heroes = run.heroes.filter(h => h.alive !== false).map(clone); if (run.qnpc) R.qnpc = clone(run.qnpc); R.strangers = (run.strangers || []).map(clone);
    R.foes = run.foes; R.bubbles = []; R.tags = []; R.stage = []; R.stageLights = []; R.bars = false; R.film = true; R.squireOf = null; R.zones = []; R.partyLight = 1;
    this.crew = R.heroes.filter(h => !h.downed); this.lead = this.crew[0] || R.heroes[0]; this.cam = [this.lead.x, this.lead.y]; }
  /* the clock: once at t, or all through a..b with u from 0 to 1 */
  at(t, fn){ this.cues.push({t, fn}); return this; }
  during(a, b, fn){ this.spans.push({a, b, fn}); return this; }
  end(t){ this.len = t; return this; }
  /* the camera: a cut is at once, a pan takes its time. z: how many times the usual picture (1 the whole phone 402 across, 4
     somebody seen from the knees up); at: where in the picture the subject's middle sits, [across, down, over its feet], so
     there is room to look into. push: closer or away slowly, all in one shot */
  cut(p, z, at){ this.pan0 = null; this.follow = null; this.zoom = null; this.cam = this.pt(p); if (z) this.z = z; if (at) this.fr = [at[0] ?? .5, at[1] ?? FILM.at, at[2] ?? FILM.chest]; return this; }
  push(z, secs, ease = 'soft'){ this.zoom = {a: this.z || 1, b: z, t: 0, T: Math.max(.01, secs), e: EASE[ease] || smooth}; return this; }
  pan(to, secs, ease = 'soft'){ this.follow = null; this.pan0 = {a: this.cam.slice(), b: this.pt(to), t: 0, T: Math.max(.01, secs), e: EASE[ease] || smooth}; return this; }
  hold(on, lag = 2.5){ this.pan0 = null; this.follow = {on, lag}; return this; }
  pt(p){ return Array.isArray(p) ? p.slice() : [p.x, p.y]; }
  /* a mark for an actor: from p, so many pixels across and down the picture, on the nearest floor with nothing on it, a
     pace from every mark given before and not behind a wall if it can be helped */
  mark(p, px = 0, py = 0, room){ const [x, y] = this.pt(p), X = x + px/32 + py/16, Y = y - px/32 + py/16, d = this.run.d, M = this.marks = this.marks || []; let best = null, b = 1e9;
    for (let l = 0; l < 3.6; l += .3) for (let i = 0; i < (l ? 12 : 1); i++){ const a = i*.5236 + l, u = X + Math.cos(a)*l, v = Y + Math.sin(a)*l; if (!this.free(u, v) || (room != null && d.roomOf[Math.floor(v)*d.W + Math.floor(u)] !== room) || M.some(q => Math.hypot(q[0] - u, q[1] - v) < .95) || (d.props || []).some(q => q.solid && Math.hypot(q.x - u, q.y - v) < .8)) continue;
      const k = l + (this.free(u + 1, v) ? 0 : 1.1) + (this.free(u, v + 1) ? 0 : 1.1); if (k < b){ b = k; best = [u, v]; } }
    M.push(best = best || [x, y]); return best; }
  /* open floor near somebody to play a scene on: the room round it clear, no wall between them and the camera */
  stand(p, reach = 6){ const [x, y] = this.pt(p), d = this.run.d, X0 = Math.floor(x), Y0 = Math.floor(y), room = d.roomOf[Y0*d.W + X0]; let best = [x, y], b = -1e9;
    for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++){ const X = X0 + i, Y = Y0 + j; if (!this.free(X + .5, Y + .5) || d.roomOf[Y*d.W + X] !== room) continue; let n = -Math.hypot(i, j)*.5;
      for (let v = -2; v <= 3; v++) for (let u = -2; u <= 3; u++) if (this.free(X + u + .5, Y + v + .5)) n += u > 0 || v > 0 ? 1.3 : 1; for (const q of d.props || []) if (q.solid && Math.hypot(q.x - X - .5, q.y - Y - .5) < 1.8) n -= 4; if (n > b){ b = n; best = [X + .5, Y + .5]; } } return best; }
  /* set there at once, for a shot that starts with them so */
  place(u, p, look, pose){ this.moves.delete(u); [u.x, u.y] = this.pt(p); u.px = u.x; u.py = u.y; if (look) this.face(u, look); u.anim.work = pose || 0; return this; }
  /* people: anyone in R. walk goes by the floor's own ways */
  walk(u, to, speed = 1.7, then){ const [x, y] = this.pt(to), P = Array.isArray(to) && Array.isArray(to[0]) ? to : findPath(this.run.d, Math.floor(u.x), Math.floor(u.y), Math.floor(x), Math.floor(y), {gateOpen: this.run.gateOpen}) || []; u.anim.work = 0; const own = !Array.isArray(to) || !Array.isArray(to[0]); this.moves.set(u, {P: own ? (P.length ? P.slice(1, -1).map(q => q.slice()).concat([[x, y]]) : []) : P.map(q => q.slice()), i: 0, v: speed, then}); return this; }
  stop(u){ this.moves.delete(u); return this; }
  face(u, p){ const [x, y] = this.pt(p); u.facing = (x - u.x) - (y - u.y) >= 0 ? 1 : -1; return this; }
  do(u, pose){ u.anim.work = pose || 0; return this; }
  /* somebody speaks: a line at the foot of the picture in letters twice the game's, up long enough to read without hurry */
  say(u, text, secs){ this.line = {text, t: 0, T: Math.max(secs || 0, 1.6 + text.length*.07)}; return this; }
  free(x, y){ return passable(this.run.d, Math.floor(x), Math.floor(y), this.run.gateOpen); }
  /* what is set on the floor for the film alone: a light {x, y, z, r, c, a, flick}, a piece {x, y, dk, draw} */
  light(o){ this.R.stageLights.push(o); return o; }
  /* a light that keeps with somebody, by their feet and low, for a body is lit as a whole by the light where it stands
     (view/unitlight.js): they are bright and the floor a little way off is dark */
  key(u, o = {}){ const L = this.light(Object.assign({x: u.x, y: u.y, dx: -.1, dy: .1, z: 5, r: 58, c: '255,214,160', a: .8}, o)); this.keys.push([u, L]); L.x = u.x + L.dx; L.y = u.y + L.dy; return L; }
  /* anything with a number in it eased to another: a light up or down, F.amb, F.R.partyLight */
  ease(o, k, to, secs){ this.eased = this.eased.filter(e => e.o !== o || e.k !== k); this.eased.push({o, k, a: o[k], b: to, t: 0, T: Math.max(.01, secs)}); return this; }
  piece(o){ this.R.stage.push(o); return o; }
  drop(o){ this.R.stageLights = this.R.stageLights.filter(q => q !== o); this.R.stage = this.R.stage.filter(q => q !== o); return this; }
  sound(k, v, o){ soundUi(k, v, o); return this; }
  /* the music and the place's own sounds let down to a share of themselves, till the film ends */
  hush(k){ soundHush(k); return this; }

  tick(dt){ dt = Math.min(FILM.step, dt); if (this.line) this.line.t += dt; this.t += dt; const t = this.t, R = this.R;
    for (const u of [...R.heroes, ...R.strangers, ...(R.qnpc ? [R.qnpc] : []), ...(this.extra || [])]){ u.px = u.x; u.py = u.y; }
    for (const c of this.cues) if (!c.did && t >= c.t){ c.did = true; c.fn(this); }
    for (const s of this.spans) if (t >= s.a && !(s.did && t > s.b)){ s.fn(Math.min(1, (t - s.a)/Math.max(.001, s.b - s.a)), dt); if (t >= s.b) s.did = true; }
    for (const [u, m] of this.moves){ let left = m.v*dt;
      while (left > 0 && m.i < m.P.length){ const [x, y] = m.P[m.i], dx = x - u.x, dy = y - u.y, l = Math.hypot(dx, dy); if (l <= left){ u.x = x; u.y = y; left -= l; m.i++; } else { u.x += dx/l*left; u.y += dy/l*left; left = 0; } if (l > .01) u.facing = dx - dy >= 0 ? 1 : -1; }
      u.anim.walk = (u.anim.walk || 0) + Math.hypot(u.x - u.px, u.y - u.py); if (m.i >= m.P.length){ this.moves.delete(u); if (m.then) m.then(this); } }
    for (const e of this.eased){ e.t += dt; e.o[e.k] = e.a + (e.b - e.a)*smooth(e.t/e.T); } if (this.eased.length) this.eased = this.eased.filter(e => e.t < e.T);
    for (const [u, L] of this.keys){ L.x = u.x + L.dx; L.y = u.y + L.dy; }
    if (this.zoom){ const Z = this.zoom; Z.t += dt; this.z = Z.a + (Z.b - Z.a)*Z.e(Z.t/Z.T); if (Z.t >= Z.T) this.zoom = null; }
    if (this.pan0){ const P = this.pan0; P.t += dt; const k = P.e(P.t/P.T); this.cam = [P.a[0] + (P.b[0] - P.a[0])*k, P.a[1] + (P.b[1] - P.a[1])*k]; if (P.t >= P.T) this.pan0 = null; }
    else if (this.follow){ const [x, y] = this.pt(typeof this.follow.on === 'function' ? this.follow.on() : this.follow.on), k = 1 - Math.exp(-dt*this.follow.lag); this.cam[0] += (x - this.cam[0])*k; this.cam[1] += (y - this.cam[1])*k; }
    for (const b of R.bubbles) b.t -= dt; R.bubbles = R.bubbles.filter(b => b.t > 0);
    if (this.leave === 'dark') this.blk = Math.max(this.blk, 1 - (this.len - t)/FILM.out); this.barK = smooth(Math.min(t/FILM.barT, (this.len - t)/FILM.barT));
    return t < this.len; }
}

/* begun and ended (main.js). A film that breaks ends itself and is not begun again in this contract; the game goes on */
export function filmStart(def, run, g, view){ g.films = Object.assign({seen: []}, g.films, {last: run.seed});
  const F = new Film(def, run, g, view); if (view.forget) view.forget(); def.make(F, run, g); FM.on = true; FM.F = F; FM.back = view.cam ? view.cam.slice() : null; FM.gone = null; F.tick(0); return F; }
export function filmTick(dt){ const F = FM.F; if (!FM.on) return;
  if (FM.gone != null){ FM.gone += dt; if (FM.gone >= FILM.out) return filmEnd(); return; }      /* (skipped: a short dark, then the party as it stands) */
  if (!F.tick(dt)) filmEnd(); }
export function filmSkip(){ if (FM.on && FM.gone == null) FM.gone = 0; }
export function filmEnd(){ const F = FM.F; soundHush(1); FM.on = false; FM.F = null; FM.after = F && FM.gone == null && F.leave !== 'dark' ? 0 : FILM.out; FM.gone = null; if (!F) return;
  const G = F.g.films; if (F.t >= F.len*FILM.half && !G.seen.includes(F.def.id)){ G.seen = [...G.seen, F.def.id]; G.day = dayOf(F.g); if (FILM.note) FILM.note(F.def.id, F.run, F.g); }      /* (its note, to watch it again: view/filmagain.js) */
  if (F.view){ F.view.cam = FM.back; F.view.forget && F.view.forget(); } }
/* the run as the film shows it, for the dungeon's own drawing: the camera set where the film has it, the floor's light as
   the film wants it */
export function filmRun(view){ const F = FM.F, R = F.R; R.cam = F.cam; view.cam = view.iso(F.cam[0], F.cam[1]); view.cam[0] += (.5 - F.fr[0])*view.w; view.cam[1] += (.47 - F.fr[1])*view.h - F.fr[2]; view.lean = null;
  const m = /(\d+)\D+(\d+)\D+(\d+)/.exec(F.run.ambient || 'rgb(74,68,88)'); R.ambient = F.air ? `rgb(${F.air})` : `rgb(${[1, 2, 3].map(i => Math.round(m[i]*F.amb)).join()})`; R.sightR = R.heroes.length ? F.run.sightR : 0;      /* (a picture with none of them in it has no floor they cannot see) */ return R; }

/* over the picture, in the interface's own units: the dark above and below with a soft edge, and any fade */
export function filmOver(g, w, h, after){ const F = FM.F, k = F ? F.barK : 0;
  if (k > .002){ const b = Math.round(h*FILM.bars*k), s = FILM.soft; g.fillStyle = '#050408'; g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b);
    for (let i = 0; i < s; i++){ g.globalAlpha = (1 - (i + .5)/s)**1.6*k; g.fillRect(0, b + i, w, 1); g.fillRect(0, h - b - 1 - i, w, 1); } g.globalAlpha = 1; }
  const L = F && F.line; if (L && L.t < L.T){ const R = wrap(L.text, w - 40, doubledWidth), y0 = Math.round(h*(1 - FILM.bars)) - 18 - R.length*20; g.globalAlpha = Math.min(1, L.t*5, (L.T - L.t)*4); R.forEach((r, i) => doubled(g, r, w >> 1, y0 + i*20, '#f4ecd8', 'center')); g.globalAlpha = 1; }
  const dark = Math.max(F ? F.blk : 0, FM.again && FM.again.wait > 0 ? 1 : 0, F && FM.gone != null ? Math.min(1, FM.gone/FILM.out*1.15) : 0, after || 0); if (dark > .004){ g.fillStyle = `rgba(5,4,8,${Math.min(1, dark).toFixed(3)})`; g.fillRect(0, 0, w, h); } }
export const FILM_TIPS = {filmMoments: {title: 'FILM MOMENTS', what: 'Once in a while, on a quest or deep in a dungeon, a few seconds play out like a film.', forWhat: 'So the road has moments of its own. Nothing in the contract changes, watched or not.', how: 'They come by themselves, seldom, and never the same one twice. A tap skips one. Turn them OFF or ON on SETTINGS. One you have seen is kept under COLLECTIONS on the Guild screen, to watch again.', page: 'watching'},
  filmsAgain: {title: 'WATCH AGAIN', what: 'The film moments the guild has seen, newest first, by place and day.', forWhat: 'So a good one can be seen twice. The Company looks as it does today, and nothing else changes.', how: 'Tap one to watch it again; a tap skips it. The game waits meanwhile, and comes back to this page.', page: 'watching'}};

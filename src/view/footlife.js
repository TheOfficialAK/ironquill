/* The Foot of the Unending, living (world-growth/endgame-plan.md, the Foot): what its people do there beyond a camp's own
   day (view/citymap.js, view/perform.js). View only: it reads the climbs the sim keeps, tells of none that is not there,
   and keeps nothing.

     the stair   two Keepers of the Stair with loads up and down it, one at its door; a guild's party whose climb sets
                 off gathers before it and goes up in file, and comes down again when its climb is over (sim/rivals.js
                 trips held for the tower); the Company the same way
     the lift    a platform on ropes at the tower's east side with its counterweight: a Keeper loads it, another winds
                 it; the Company's own hurt come down on it, off a climb, and go to the hospital
     the stone   a few read it; on the day of a new record its guild's people and whoever has time stand round it while
                 the mason cuts the line, and on the day the season turns while it is wiped for the next one
     the hours   things to do about the guilds' plots by day; of an evening the pot at the cook tent, in line, and the
                 fires; by night each in their own tent but one

   Everyone named here is there: a guild's heroes away on a trip are not (whoIsHere). */
import { DAY, HOUR } from '../sim/realm.js';
import { tripsOf, tripIn, tripOut, partyOf } from '../sim/rivals.js';
import { T } from '../sim/dungeon.js';
import { art } from './propart.js';
import { holdLantern } from './townstage.js';
import { turnTo } from './steady.js';

export const FOOTLIFE = {on: true, readers: 3, ring: 12, line: 5, stay: 2,      /* (stay: game hours a party that came down is about before the road home) */
  climbers: [40, 90], lift: {speed: 6, wait: [12, 22], top: [6, 10], H: 92}, steps: 2.6, rise: 14};
const pick = a => a[Math.floor(Math.random()*a.length)], span = a => a[0] + Math.random()*(a[1] - a[0]);

/* the guilds' heroes by where a trip has them now: up (climbing), down (come out of it within the last hours), wait
   (at the Foot for a climb about to set off), out (anywhere else). 'guild:name' to one of those; none is at home. Read
   again every few minutes of the game */
const WHO = new WeakMap();
export function whoIsHere(g){ const t = (g && g.clock) || 0, L = (((g || {}).realm || {}).rivals || {}).list || [], key = Math.floor(t/(HOUR/12)), m = WHO.get(g); if (m && m.key === key) return m.v; const v = new Map(); if (FOOTLIFE.blind) return v;      /* (blind: the policing's canary) */
  for (const q of L) if (q.alive) for (const Tr of tripsOf(q)){ const a = Tr.start + (Tr.oh || 0)*HOUR, i = tripIn(Tr), o = tripOut(Tr), s = !Tr.climb || t < a ? 'out' : t < i ? 'wait' : t < o ? 'up' : t < o + FOOTLIFE.stay*HOUR ? 'down' : 'out';
    if (t < Tr.end) for (const h of partyOf(q, Tr) || []) v.set(q.id + ':' + h.name, s); }
  WHO.set(g, {key, v}); return v; }

/* what the stone has to tell today: the newest line cut into it today, else the turn of the season, else nothing */
export function stoneNews(g){ const U = g && g.realm && g.realm.unending; if (!U) return null; const d = Math.floor((g.clock || 0)/DAY), S = (U.stone || []).filter(e => e.day === d);
  return S.length ? {k: 'record', name: S[S.length - 1].name, key: S[S.length - 1].key} : U.sn && U.snDay === d && d > 0 ? {k: 'season'} : null; }

/* is the Company up the tower (sim/climb.js: a climb is an epic of its own) */
export const companyUp = g => { const E = ((g && g.realm) || {}).epics; return !!(E && E.on && String(E.on.id).startsWith('climb:')); };

const HANDS = [['door', 'tf_scholar'], ['climb', 'tf_docker'], ['climb', 'tf_man_b'], ['load', 'tf_docker'], ['winch', 'tf_man_c'], ['mason', 'tf_smith']];
export class FootLife {
  constructor(city){ this.c = city; const d = city.L.d, L = city.L, o = L.objs ? L.objs.find(q => q.type === 'unendbase') : null, ox = o ? o.x : 2, oy = o ? o.y : 2;
    const free = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), i = Y*d.W + X; return X > 0 && Y > 0 && X < d.W && Y < d.H && d.tiles[i] === T.FLOOR && !(d.block && d.block[i]); }; this.free = free;
    this.stair = [ox + 5, oy + 10.6]; this.door = [ox + 5, oy + 9.35];
    this.land = [ox + 10.9, oy + 5.4];      /* (where the platform comes to the ground, clear of the wall) */
    this.crank = [this.land[0] + .1, this.land[1] + 2.6];
    if (d.block) for (const p of [this.land, this.crank]) d.block[Math.floor(p[1])*d.W + Math.floor(p[0])] = 1;      /* (nobody walks under the load; the winch is a solid thing) */
    const S = L.rooms && L.rooms.recordstone; this.stone = S ? [S.x + .5, S.y + .5] : L.square.slice();
    this.fires = (d.props || []).filter(q => q.n === 'campfire' || q.type === 'campfire').map(q => [Math.floor(q.x) + .5, Math.floor(q.y) + .5]);
    this.cook = (city.bySvc.cook || [])[0] || null; this.z = 0; this.v = 0; this.st = 'load'; this.t = 6; this.cargo = 1; this.rider = null; this.steps = []; this.was = new Set(); this.down = [];
    HANDS.forEach(([foot, look], k) => { const at = foot === 'mason' ? this.stone : foot === 'winch' || foot === 'load' ? this.land : this.stair;
      city.walkers.set('ft' + k, city.walker('ft' + k, '', [look], at[0] + (k % 3) - .5, at[1] + 1.4, {foot, role: 'keeper of the stair', leg: k % 2, wait: k*1.7})); }); }
  /* the way out by the stair, for a party that climbs (view/leave.js's adapter, the gate's own but for where it leads) */
  way(){ const A = this.c.leaveA(); if (!this._a || this._a.d !== A.d) this._a = Object.assign({}, A, {own: true, gate: this.stair, key: 'stair', from: [2, 6], remove: w => { if (this.c.walkers.get(w.id) !== w) return; if (Math.hypot(w.x - this.stair[0], w.y - this.stair[1]) < 2.5) this.climb(w, 1); else this.c.walkers.delete(w.id); }}); return this._a; }
  /* up the steps and in at the door (dir 1), or out and down them (-1) */
  climb(w, dir, k){ w.path = null; w.cast = 'stair'; w.away = w.bgone = false; w.stepT = dir > 0 ? 0 : -(k || 0)*.9; w.stepDir = dir; if (dir < 0){ w.fadeK = 0; w.x = w.px = this.door[0]; w.y = w.py = this.door[1]; } this.steps.push(w); }
  /* a guild's hero whose climb is over, new on the map: out of the door after the one before; the Company's hurt by the lift */
  comeDown(w, k){ if (w.hero && w.hurt && !this.rider && !this.next){ this.next = w; w.cast = 'lift'; w.away = true; if (this.st === 'load') this.t = 0; } else this.climb(w, -1, k); }
  busyAt(p, w, r){ for (const q of this.c.walkers.values()) if (q !== w && !q.away && !q.animal && (Math.hypot(q.x - p[0], q.y - p[1]) < r || q.fnext && Math.hypot(q.fnext.at[0] - p[0], q.fnext.at[1] - p[1]) < r)) return true; return false; }
  to(w, at, face, act, wait){ w.fnext = {at: at.slice(), face: {x: face[0], y: face[1]}, act, wait}; return at.slice(); }
  /* a place round (cx, cy) between r0 and r1 away that nobody has */
  round(w, c, r0, r1, act, wait){ const a0 = Math.random()*6.28; for (let k = 0; k < 9; k++){ const a = a0 + k*2.4, r = r0 + Math.random()*(r1 - r0), p = [c[0] + Math.cos(a)*r, c[1] + Math.sin(a)*r]; if (this.free(p[0], p[1]) && !this.busyAt(p, w, .7)) return this.to(w, p, c, act, wait); } return null; }
  at(k){ let n = 0; for (const q of this.c.walkers.values()) if (q.fk === k && (q.fnext || q.task)) n++; return n; }
  plot(w){ return w.plot == null ? null : (this.c.L.footPlots || []).find(q => q.k === w.plot) || null; }
  fireOf(Q){ return this.fires.find(f => f[0] >= Q.x && f[0] < Q.x + Q.w && f[1] >= Q.y && f[1] < Q.y + Q.h) || null; }

  /* what one of the camp's people or of a guild's fancies next: null, and they do as anywhere (CityMap.goal) */
  wish(w, o){ w.fk = null; w.fnext = null; w.fbed = false; if (!FOOTLIFE.on || w.leave || w.hurt) return null; const Q = this.plot(w), late = o.night && !o.evening;
    if (w.rival && (late || o.shelter)) return this.abed(w, Q, o); if (w.bgone && w.rival){ w.bgone = false; } if (o.shelter || late) return null;
    const N = stoneNews(this.c.g), own = N && w.rival && w.rival === N.name, r = Math.random(), say = (k, p) => { if (p) w.fk = k; return p; };
    if (!o.evening && N && r < (own ? .85 : .5) && this.at('ring') < FOOTLIFE.ring) return say('ring', this.round(w, this.stone, 1.9, 3.3, own ? pick(['cheer', 'point', 'talk']) : pick(['look', 'look', 'point', 'talk']), [14, 30]));
    if (!o.evening && r < .14 && this.at('read') < FOOTLIFE.readers) return say('read', this.round(w, this.stone, 1.2, 1.7, 'look', [8, 16]));
    if (o.evening && this.cook && r < .34 && this.at('line') < FOOTLIFE.line) return say('line', this.queue(w));
    const F = Q ? this.fireOf(Q) : null;
    if (o.evening && r < .85){ const f = F || (this.fires.length ? this.fires.reduce((a, b) => Math.hypot(a[0] - w.x, a[1] - w.y) <= Math.hypot(b[0] - w.x, b[1] - w.y) ? a : b) : null); if (f) return say('fire', this.round(w, f, 1.3, 2.1, pick(['warm', 'sip', 'talk']), [20, 45])); }
    if (Q && !o.evening && r < .7){ const c = [Q.x + Q.w/2, Q.y + Q.h/2]; for (let k = 0; k < 6; k++){ const p = Q.cells.length ? pick(Q.cells) : null; if (p && !this.busyAt(p, w, .8)) return say('plot', this.to(w, p, c, pick(['mend', 'wipe', 'sort', 'talk', 'look']), [10, 24])); } }
    return null; }
  /* a guild's own by night: into their tent; the first of each of the three great plots sits up at its fire till midnight */
  abed(w, Q, o){ if (!Q) return null; const F = this.fireOf(Q), h = this.c.hour, up = !o.shelter && F && Q.k < 3 && h > 12 && [...this.c.walkers.values()].find(q => q.plot === Q.k) === w; if (up){ w.bgone = false; const p = this.round(w, F, 1.3, 1.9, 'warm', [20, 40]); if (p) return p; }
    const d = [Q.x + Math.min(2.5, Q.w/2), Q.y + (Q.w > 3 ? 5.5 : 2.5)], c = Q.cells.length ? Q.cells.reduce((a, b) => Math.hypot(a[0] - d[0], a[1] - d[1]) <= Math.hypot(b[0] - d[0], b[1] - d[1]) ? a : b) : d;
    if (w.bgone || Math.hypot(w.x - c[0], w.y - c[1]) < .8){ w.bgone = true; return null; } w.fbed = true; return c.slice(); }      /* (fbed: straight in on reaching it, never stood about at the door) */
  /* the line at the cook tent's door: the first place nobody stands on or is bound for */
  queue(w){ const B = this.cook, D = (B.doors || [])[0]; if (!D) return null; const face = [D[0] + .5, D[1] + .5]; for (let k = 0; k < FOOTLIFE.line; k++){ const p = [D[0] + .5 + D[2]*(1 + k*.85), D[1] + .5 + D[3]*(1 + k*.85)]; if (this.free(p[0], p[1]) && !this.busyAt(p, w, .5)){ w.fq = k; return this.to(w, p, face, k ? 'stand' : 'hold', [9, 14]); } } return null; }

  /* the Keepers' and the mason's own rounds */
  goal(w, o){ w.fnext = null; w.task = null; w.hold = null; const f = w.foot, off = o.shelter || o.night && f !== 'door', K = (this.c.bySvc.keepers || [])[0], c = this.c;
    if (off){ const at = K && K.out && K.out.length ? K.out[0] : this.stair; w.anim.work = null; if (w.bgone || Math.hypot(w.x - at[0], w.y - at[1]) < .9){ w.bgone = true; return null; } return at.slice(); }
    if (w.bgone) w.bgone = false;
    if (f === 'door'){ if (o.night || o.dusk) w.hold = holdLantern; const s = Math.random() < .5 ? -1.6 : 1.6; return this.to(w, [this.stair[0] + s, this.stair[1] + .5], [this.stair[0] + s*.5, this.stair[1] + 6], pick(['look', 'look', 'stand', 'talk']), [18, 40]); }
    if (f === 'mason'){ const N = stoneNews(c.g); return this.round(w, this.stone, .95, 1.15, N ? N.k === 'record' ? 'strike' : 'wipe' : pick(['wipe', 'look', 'sweep']), N ? [16, 30] : [10, 24]); }
    if (f === 'winch') return this.to(w, [this.crank[0] + .2, this.crank[1] + 1], this.crank, this.v ? 'crank' : pick(['wipe', 'look', 'stand']), [3, 5]);
    const G = c.goods && c.goods.length ? c.goods : null, st = G ? c.doorstep(G[0]) : c.L.square, laden = w.leg === 1; w.anim.work = laden ? 'sack' : null;      /* a load from the stores, up the stair or onto the lift, and back for the next */
    if (!laden){ const s0 = (+w.id.slice(2) - 2)*.8, at = [s0, 0, .8, -.8, 1.6, -1.6].map(d => [st[0] + d, st[1]]).find(p => this.free(p[0], p[1]) && !this.busyAt(p, w, .4)) || st; return this.to(w, at, [at[0], at[1] - 1], 'rummage', [3, 6]); }
    return f === 'climb' ? this.stair.slice() : this.to(w, [this.land[0] + 1, this.land[1] + .4], this.land, 'rummage', [2, 4]); }
  arrive(w){ const J = w.fnext; w.fnext = null; if (w.foot === 'climb' && w.leg === 1 && !J){ if (Math.hypot(w.x - this.stair[0], w.y - this.stair[1]) < 1.2) this.climb(w, 1); return; }
    if (!J) return; if (Math.hypot(w.x - J.at[0], w.y - J.at[1]) > 1.2) return; w.task = J; w.wait = span(J.wait); if (w.foot === 'climb' || w.foot === 'load'){ if (w.foot === 'load' && w.leg === 1 && this.st === 'load') this.cargo = Math.min(3, this.cargo + 1); w.leg = 1 - (w.leg || 0); } }

  tick(g, dt){ if (companyUp(g)) this.coUp = true; const C = FOOTLIFE.lift, c = this.c, off = c.hour >= 21 || c.hour < 6;
    /* the lift: loaded, wound up, emptied, let down */
    const go = to => { const d = to - this.z, s = C.speed*dt; this.v = Math.sign(d); this.z = Math.abs(d) <= s ? to : this.z + this.v*s; if (this.z === to) this.v = 0; return !this.v; };
    this.t -= dt;
    if (this.st === 'load'){ if (this.t <= 0 && (this.next || !off && this.cargo)) this.st = 'up'; }
    else if (this.st === 'up'){ if (go(C.H)){ this.st = 'top'; this.t = span(C.top); this.cargo = 0; } }
    else if (this.st === 'top'){ if (this.t <= 0){ this.st = 'down'; if (this.next){ this.rider = this.next; this.next = null; this.rider.away = false; } } }
    else if (go(0)){ this.st = 'load'; this.t = span(C.wait); const w = this.rider; this.rider = null; if (w){ w.cast = null; w.lift = 0; w.dk = null; w.x = w.px = this.land[0] + 1; w.y = w.py = this.land[1] + .5; w.wait = 0; } }
    if (this.rider){ const w = this.rider; w.x = w.px = this.land[0]; w.y = w.py = this.land[1]; w.lift = this.z + 3; w.dk = 3; }
    const wn = this.winch || (this.winch = [...c.walkers.values()].find(w => w.foot === 'winch')); if (wn && wn.task) wn.task.act = this.v ? 'crank' : wn.task.act === 'crank' ? 'look' : wn.task.act;
    /* the steps */
    for (const w of this.steps.slice()){ if (c.walkers.get(w.id) !== w){ this.steps.splice(this.steps.indexOf(w), 1); continue; } w.stepT += dt; const k = Math.max(0, Math.min(1, w.stepT/FOOTLIFE.steps)), u = w.stepDir > 0 ? k : 1 - k, y = this.stair[1] + (this.door[1] - this.stair[1])*u;
      w.px = w.x; w.py = w.y; if (w.stepDir > 0) w.x += (this.stair[0] - w.x)*Math.min(1, dt*6); w.y = y; w.lift = Math.round(FOOTLIFE.rise*Math.min(1, u*1.6)); w.dk = 4; w.fadeK = u > .72 ? Math.max(0, 1 - (u - .72)/.28) : null; if (w.stepT > 0){ turnTo(w, 0, w.stepDir > 0 ? -1 : 1); w.anim.walk += dt; }
      if (k < 1) continue; this.steps.splice(this.steps.indexOf(w), 1); w.lift = 0; w.dk = null; w.fadeK = null;
      if (w.stepDir > 0){ if (!w.foot){ c.walkers.delete(w.id); continue; } w.away = w.bgone = true; w.upT = span(FOOTLIFE.climbers); }
      else { w.cast = null; w.wait = 0; } }
    for (const w of c.walkers.values()) if (w.upT > 0 && (w.upT -= dt) <= 0){ w.leg = 0; w.anim.work = null; this.climb(w, -1); }
    /* the line at the pot moves up as the first is served */
    if ((this.qt = (this.qt || 0) - dt) <= 0){ this.qt = 1; const L = [...c.walkers.values()].filter(w => w.fk === 'line' && w.task && !w.path).sort((a, b) => a.fq - b.fq); L.forEach((w, k) => { if (w.fq > k && !this.busyAt(this.spotIn(k), w, .5)){ const keep = w.wait; w.fq = k; w.task = null; w.anim.work = null; const p = this.spotIn(k); w.path = [p]; this.to(w, p, this.spotIn(-1), k ? 'stand' : 'hold', [Math.max(4, keep), Math.max(6, keep)]); } }); } }
  spotIn(k){ const D = this.cook.doors[0]; return [D[0] + .5 + D[2]*(1 + k*.85), D[1] + .5 + D[3]*(1 + k*.85)]; }

  /* the winch, and the beam, ropes, platform and counterweight, drawn over the tower's east side */
  view(buildings){ const [x, y] = this.land; buildings.push({x: Math.floor(this.crank[0]), y: Math.floor(this.crank[1]), B: art('chainwinch', 1), a: 1, birds: 0, nofade: true});
    return [{x, y, dk: 2, draw: (g, X, Y, now) => drawLift(g, X, Y, this, now)}]; }
}
/* px from the platform's middle on the ground: the wall is up and to the left. Lit as the tower is, from the upper left.
   Its three parts are painted once (what is fixed to the wall, a length of rope, the platform by its load) and laid each
   frame in a handful of draws: ropes and beams a pixel at a time cost as much as a third of the whole camp */
/* (drawlint: once a part, kept in PARTS) */
const PARTS = {}, OX = 32; export const part = (k, w, h, paint) => { let c = PARTS[k]; if (!c){ c = PARTS[k] = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, a, b) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), a, b); }); } return c; };
function drawLift(g, X, Y, F, now){ const L = FOOTLIFE.lift.H, H = L + 40, z = Math.round(F.z); X = Math.round(X); Y = Math.round(Y);
  const sway = F.v ? Math.sin(now*2.1)*1.2 : Math.sin(now*.7)*.5, wx = -13, wz = Math.round((L - z)*.92) + 6, px = Math.round(sway), py = -z;
  // the opening the loads go in at, its sill, the two beams out of the wall with their brace, the wheels
  g.drawImage(part('wall', 48, 64, R => { const x0 = OX, y0 = H + 14; R('#17131a', x0 - 27, y0 - L - 26, 9, 20); R('#6d6a78', x0 - 28, y0 - L - 28, 11, 2); R('#8a8794', x0 - 28, y0 - L - 6, 12, 2);
    for (let i = 0; i < 30; i++){ R('#8a6238', x0 - 26 + i, y0 - H - 13 + (i >> 1), 1, 2); R('#4c321d', x0 - 26 + i, y0 - H - 11 + (i >> 1), 1, 2); } for (let i = 0; i < 15; i++) R('#5a3e24', x0 - 24 + i, y0 - H + 8 - i + (i >> 1), 2, 1);
    R('#2c2a31', x0 + 1, y0 - H + 2, 3, 4); R('#7c7986', x0 + 1, y0 - H + 2, 1, 2); R('#2c2a31', x0 + wx, y0 - H - 5, 3, 4); }), X - OX, Y - H - 14);
  // the ropes and the counterweight, down as the platform is up
  const rope = part('rope', 1, H + 8, R => { for (let y = 0; y < H + 8; y++) R((y & 3) ? '#a68d5f' : '#7d6843', 0, y, 1, 1); }), r1 = H - z - 28, r2 = H - wz - 11;
  for (let k = 0, n = 3; k < n; k++){ const a = Math.round(r1*k/n), b = Math.round(r1*(k + 1)/n); if (b > a) g.drawImage(rope, 0, a, 1, b - a, X + 2 + Math.round(sway*(a + b)/2/H), Y - H + 6 + a, 1, b - a); }
  if (r2 > 0) g.drawImage(rope, 0, 0, 1, r2, X + wx + 1, Y - H - 1, 1, r2);
  g.drawImage(part('weight', 7, 11, R => { R('#3a3843', 0, 0, 7, 11); R('#6d6a78', 0, 0, 7, 2); R('#55525f', 0, 2, 2, 9); }), X + wx - 2, Y - wz - 12);
  // the platform: four lines to its corners, planks, a rail behind, what is on it
  if (z < 40){ g.globalAlpha = .3*(1 - z/40); g.fillStyle = '#0c0a12'; g.beginPath(); g.ellipse(X, Y + 1, 13, 6, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  g.strokeStyle = '#a68d5f'; g.lineWidth = 1; g.beginPath(); for (const [cx, cy] of [[-11, 0], [11, 0], [0, -5], [0, 5]]){ g.moveTo(X + 2 + px + .5, Y + py - 21.5); g.lineTo(X + px + cx + .5, Y + py + cy + .5); } g.stroke();
  const n = F.st === 'down' ? 0 : F.cargo;
  g.drawImage(liftDeck(n), X + px - 14, Y + py - 16); }
/* the platform itself, its middle at 14, 16, with nothing to three things on it (a landing's lift too, view/landing.js) */
export const liftDeck = n => part('deck' + n, 28, 28, R => { const x = 14, y = 16; for (let i = -6; i <= 6; i++){ const w = 24 - Math.abs(i)*4; if (w > 0) R(i & 1 ? '#8a6238' : '#7a542f', x - w/2, y + i, w, 1); } for (let i = 0; i < 12; i++){ R('#4c321d', x - 12 + i, y + 1 + (i >> 1), 1, 3); R('#5f4025', x + i, y + 6 - (i >> 1), 1, 3); }
    if (n > 0){ R('#6b4a2a', x - 7, y - 9, 8, 9); R('#a0733f', x - 7, y - 9, 8, 2); R('#4c321d', x - 4, y - 7, 1, 7); } if (n > 1){ R('#b9a27a', x + 2, y - 5, 6, 7); R('#d8c49a', x + 2, y - 5, 4, 2); } if (n > 2){ R('#b9a27a', x - 5, y - 14, 6, 5); R('#d8c49a', x - 5, y - 14, 4, 2); } });

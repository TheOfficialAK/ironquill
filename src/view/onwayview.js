/* What the Company carries for somebody, and who walks along (sim/onway.js), seen on the road walked with them
   (view/roadwalk.js): who hands it over waits by the way, comes up and goes a few steps beside them; the thing is in a
   hero's hands from there on, or somebody keeps the file company in a way of their own; whoever is waiting at the other end
   comes to meet them. All read from the clock and the journey: view only, nothing here writes to the guild. */
import { cellAt } from './roadstrip.js';
import { onWay, onWayAsk, onWayFill, walkedBy } from '../sim/onway.js';
import { ONWAY_TALK } from '../sim/talklines/onway.js';
import { lineTime } from './chatter.js';
import { hashSeed } from '../sim/rng.js';
import { paintHorse, paintCradle } from './loads.js';
import { isTree, isBush } from '../world/catalogue.js';

const HOUR = 75, RIDE = 24;
/* what stands where it ends: [piece, wide, deep] */
/* where each load goes, how whoever has it holds themselves, and how far it makes them fall back at times */
const LOAD = {letter: ['belt', null, 0], seed: ['shoulder', 'shoulder', .45], flour: ['shoulder', 'shoulder', .45], bees: ['back', 'laden', .4], hens: ['back', 'laden', .4], cradle: ['pole', 'shoulder', 0]};
/* a hand-over, in seconds from when the two stand face to face: held out, across, taken in the arms, up where it goes */
const DEAL = {across: .9, taken: 1.7, up: 2.6, end: 3.2};
const PIECE = {bees: ['ox_skeps', 1, 1], hens: ['ox_poultryark', 2, 1], scholar: ['ox_milestone', 1, 1], dog: ['ox_hurdles', 1, 1], letter: ['ox_stile', 2, 1], answer: ['ox_stile', 2, 1]};
/* how each kind keeps the file company: [behind the head of the file, off the road's middle], s seconds in; quick: how much
   over the file's pace they may go; w: what they do with their hands */
const WAYS = {
  elder: (t, o) => ({b: o.b + .9, y: o.y - .95, w: Math.sin(t*.13 + 1) > .94 ? 'point' : null}),
  lad: (t, o) => { const L = o.men, i = Math.floor(t/13) % L.length, m = L[i]; return {b: m.b - .3, y: m.y > 0 ? m.y + .95 : m.y - .95, q: 1.8, w: Math.sin(t*.31) > .97 ? 'look' : null}; },
  horse: (t, o) => t % 23 > 19.6 ? {b: null, balk: true} : ({b: o.at + 3.1, y: o.y - .3, q: 1.7}),
  midwife: t => ({b: Math.sin(t*.17) > .8 ? -2 : -3.6, y: -.2 + Math.sin(t*.2)*.3, q: 1.9, w: Math.sin(t*.17) > .9 ? 'wave' : null, back: Math.sin(t*.17) > .86}),
  scholar: t => { const k = t % 21; return k < 4.5 ? {b: null, w: k < 1.6 ? 'kneel' : 'read'} : {b: 1.2, y: -1.5, q: 2.1}; },
  child: (t, o) => ({b: o.at - .8, y: o.y - .5, q: 2.4}),
  cradle: (t, o) => ({b: o.c + 2 + Math.sin(t*.23)*.25, y: -.8, w: Math.sin(t*.29) > .9 ? 'look' : null}),
  cook: (t, o) => { const L = o.men, m = L[Math.floor(t/9) % L.length]; return {b: m.b - .2, y: m.y > 0 ? m.y + .95 : m.y - .95, q: 1.8, w: 'serve'}; },
  dog: (t, o) => { const k = Math.floor(t/3.4), h = hashSeed('dog', k), z = h % 7; return z === 0 ? {b: null} : {b: z < 4 ? o.b + .8 : (h >>> 4) % 14 - 5, y: z < 4 ? o.y + .8 : ((h >>> 9) % 60)/10 - 3, q: z < 4 ? 1.9 : 3}; }};

export class OnWay {
  constructor(W, unit){ this.W = W; this.unit = unit; this.clear(); }
  clear(){ this.drop(); this.hold = false; this.dealT = 0; this.c = null; this.id = null; this.C = null; this.U = []; this.g = this.r = null; this.p = []; this.h = null; this.given = this.home = this.ran = false; this.said = 0; this.met = {}; this.at = {}; this.back = 0; this.t = 0; }
  /* nothing in anybody's hands, everybody back in their own place */
  drop(){ for (const m of this.W.men || []){ m.load = m.place = null; m.toward = false; m.lag = m.gap = 0; if (m.holds !== 'snack') m.holds = null; } if (this.c) this.c.pair = null; }
  /* what is carried put where it goes on whoever carries it */
  take(){ const k = onWayAsk(this.C).hold, L = LOAD[k], h = this.h; if (!L || !h || this.ride) return; for (const m of k === 'cradle' ? this.pair() : [h]){ m.load = {k, on: L[0]}; m.holds = L[1]; m.lag = L[2]; } }
  /* the two with the cradle between them, at the tail of the file where there is room for the pole; the wagon has it when there are not two */
  pair(){ const W = this.W, F = W.F, L = W.men.filter(m => !m.hurt && m.bearing == null && !(F.tier === 2 && F.ride.includes(m.name))).sort((a, b) => this.behind(a) - this.behind(b)).slice(-2); return L.length < 2 ? [] : L; }
  /* whose turn it is to carry it: fit to, and on their own feet */
  carrier(){ const W = this.W, F = W.F, L = W.men.filter(h => !h.hurt && h.bearing == null && !(F.tier === 2 && F.ride.includes(h.name))); if (this.C.k === 'child'){ const b = L.find(h => h.name === 'Brynja'); if (b) return b; } return L.find(h => h.name === this.C.hero) || L[L.length - 1] || null; }
  behind(h){ const W = this.W, i = W.men.indexOf(h); return W.F.tier === 2 ? i ? 1.6 + (i - 3)*1.1 : -1.4 : h.slot ? h.slot[0] : 0; }
  sideOf(h){ const W = this.W, i = W.men.indexOf(h); return W.F.tier === 2 && i ? (i % 2 ? 1.1 : -1.1) : h.slot ? h.slot[1] : 0; }
  cell(t){ const G = this.W.G, q = walkedBy(this.W.T, t); return q.moved < G.t0 - 1 || q.moved > G.t1 + 1 ? null : cellAt(G, q.moved, q.met); }
  /* the road has been laid (roadwalk.js lay, before it is painted): the two spots found on it, ground cleared, people set there */
  lay(g, again){ const W = this.W, C = onWay(g), id = C ? `${C.start}:${C.n}` : null; if (id !== this.id){ this.clear(); this.id = id; } this.C = C; if (!C || !W.men) return;
    const h = this.carrier(); this.drop(); this.h = h; this.ride = W.F.tier === 3 || W.G.mode === 'coach'; this.back = h && !this.ride ? C.k === 'cradle' && this.pair().length ? this.behind(this.pair().at(-1)) + .5 : this.behind(h) : 0; if (this.given && !this.home) this.take();
    const Q = onWayAsk(C), now = g.clock || 0, mk = (id, look, x) => { const u = this.unit('ow_' + id, look, x); this.U.push(u); return u; };
    if (!this.U.length){ if (!Q.alone) this.g = mk('g', C.g.look); if (!Q.none) this.r = mk('r', C.r.look); if (C.p) for (let i = 0; i < (Q.p.n || 1); i++){ const u = mk('p' + i, C.p.look, Q.p.beast ? {animal: true, person: false} : Q.p.small ? {small: true} : null); u.n = i; this.p.push(u); if (C.k === 'horse') paintHorse(u); } if (C.k === 'cradle'){ this.c = mk('c', C.p.look, {animal: true, person: false}); paintCradle(this.c); }
      this.given = C.got && now > C.t1 + 20; this.gone = this.given; this.home = C.done && now > C.t2 + 20; if (this.given && !this.home) this.take(); }
    for (const [k, t] of [['g', C.t1], ['r', C.t2]]){ const c = this.cell(t); this.at[k] = null; if (c == null) continue; const X = c - this.back - (k === 'g' && C.k === 'letter' ? 5 : 0) - W.R.n0*46; if (X < 3 || X > W.R.d.W - 4) { this.at[k] = {X: X + W.R.n0*46, y: null}; continue; } this.at[k] = this.clearing(X, k === 'r' && !again ? PIECE[C.k] : null); } this.t2 = C.t2;
    for (const u of this.U) if (u.ax != null){ u.x = u.px = u.ax - W.shift; } }
  /* a spot on the far side of the road with nothing in front of whoever stands there, and room beside it for a piece */
  clearing(X, piece){ const W = this.W, d = W.R.d, free = (x, y) => { const i = Math.floor(y)*d.W + Math.floor(x); return x > 1 && x < d.W - 2 && y > 1.5 && d.tiles[i] === 1 && !d.road[i] && !d.objs.some(o => x > o.x - .8 && x < o.x + (o.w || 1) + .8 && y > o.y - .8 && y < o.y + (o.h || 1) + .8); };
    let at = null; for (let k = 0; k < 14 && !at; k++) for (const up of [2.6, 3.2, 2.1]){ const x = X + (k % 2 ? -1 : 1)*Math.ceil(k/2)*.8, y = W.road(x) - up; if (free(x, y) && free(x + 1, y)){ at = [x, y]; break; } } if (!at) at = [X, W.road(X) - 1.7]; const [sx, sy] = at;
    for (let i = d.props.length - 1; i >= 0; i--){ const p = d.props[i], a = p.x - sx, b = p.y - sy, tree = isTree(p.type), s = a + b, z = Math.abs(a - b); if (a > -2.3 && a < 1.5 && Math.abs(b) < 1.2 || (tree || isBush(p.type)) && s > -.6 && s < (tree ? 6 : 1.8) && z < (tree ? 2.6 : 1.4)){ d.block[Math.floor(p.y)*d.W + Math.floor(p.x)] = 0; d.props.splice(i, 1); } }
    /* a hedge or a fence that would stand among them has a way through it here */
    const keep = o => { const a = o.x + .5, b = o.y + .5; if (!/^(hedge|fence|wall_post)$/.test(o.type) || !(Math.abs(a - sx) < 2.6 && b > sy - 2.2 && b < sy + 1.6 || Math.abs(a - X) < 3 && Math.abs(b - W.road(X) + 2.2) < 1.9)) return true; d.block[Math.floor(o.y)*d.W + Math.floor(o.x)] = 0; return false; }; d.objs = d.objs.filter(keep); if (d.low) d.low = d.low.filter(keep);
    if (piece){ const [type, w, h] = piece, x = Math.floor(sx + 2.1), y = Math.floor(sy - 1.2); let ok = true; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (!free(xx + .5, yy + .5)) ok = false; if (ok){ for (let i = d.props.length - 1; i >= 0; i--){ const p = d.props[i]; if (p.x > x - .6 && p.x < x + w + .6 && p.y > y - .6 && p.y < y + h + .6) d.props.splice(i, 1); } for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) d.block[yy*d.W + xx] = 1; d.objs.push({type, x, y, w, h, v: hashSeed(type, this.C.n) % 256, front: 's'}); } }
    return {X: sx + W.R.n0*46, X0: X + W.R.n0*46, y: sy}; }
  /* somebody at their own work who would be standing in the middle of a meeting (roadwalk.js fields) */
  among(u){ return ['g', 'r'].some(k => { const a = this.at[k]; return a && a.y != null && [a.X, a.X0].some(X => Math.abs(u.x + this.W.shift - X) < 2.6) && Math.abs(u.y - a.y) < 2.6; }); }
  /* one of them a step nearer to a spot (cells along the leg, the road's y), feet by the ground they cover; true when there */
  go(u, ax, y, st, rest){ if (u.ax == null){ u.ax = ax; u.y = y; u.x = ax - this.W.shift; } const dx = ax - u.ax, dy = y - u.y, L = Math.hypot(dx, dy); u.px = u.x; u.py = u.y; if (L < .06){ u.x = u.ax - this.W.shift; u.anim.work = rest === undefined ? null : rest; return true; } const k = Math.min(L, st)/L; u.ax += dx*k; u.y += dy*k; u.x = u.ax - this.W.shift; u.anim.walk += L*k*1.6; u.anim.work = u.keep || null; if (L*k > .004 && Math.abs(dx - dy) > .02) u.facing = dx - dy >= 0 ? 1 : -1; return L < .3; }
  face(u, q){ const d = (q.x - u.x) - (q.y - u.y); if (Math.abs(d) > .1) u.facing = d >= 0 ? 1 : -1; }
  /* where a meeting is about to be, so that whoever comes the other way keeps back (roadwalk.js travellers) */
  busy(){ const C = this.C, X = this.W.x; if (!C) return null; for (const [k, over] of [['g', this.gone], ['r', this.home]]){ const a = this.at[k]; if (a && !over && a.X > X - 9 && a.X - X < 20) return a.X - this.W.shift; } return null; }
  step(g, s, v){ const W = this.W, C = onWay(g); if (!C || this.id !== `${C.start}:${C.n}`){ if (this.id || C) this.lay(g, true); if (!C) return; } else if (C.t2 !== this.t2) this.lay(g, true); this.C = C; if (W.playing) return; this.t += s; this.hold = false; this.room(!this.home && this.h && C.k === 'horse' && !this.ride && (this.given || this.dealT) ? [1.3, -2.9] : !this.home && this.h && (this.h.load || this.h.holds === 'shoulders') && C.k !== 'letter' && C.k !== 'cradle' ? [1.3, -.9] : [0, 0]); const got = C.got || g.clock >= C.t1, done = C.done || g.clock >= C.t2, Q = onWayAsk(C), X = W.x, sh = W.shift, h = this.h, run = v*1.5;
    const near = a => a && a.y != null && Math.abs(a.X - X) < 40, G = this.at.g, R = this.at.r, hx = h && !this.ride ? h.x + sh : X - 1, hy = h && !this.ride ? h.y : W.road(X - 1 - sh);
    const beside = u => this.go(u, hx + .55, hy - 1, s*(u === this.g && C.k === 'letter' ? 2.6 : 2.1)*v), idle = (u, a, from) => { const d = a.X - X, T = this.t + u.id.length*3; this.go(u, a.X, a.y, s*v, d > 1.5 && d < 11 && Math.sin(T*.9) > .1 ? 'wave' : Math.sin(T*.23) > .7 ? 'look' : from); if (u.px === u.x) u.facing = d > 0 ? -1 : 1; };
    /* the one who hands it over */
    const u = this.g; if (u && near(G)){ const hold = Q.hold || null;
      if (!got) { u.load = hold && {k: hold, on: 'arms'}; idle(u, G, hold ? 'laden' : null); if (hold === 'letter') u.load = Math.sin(this.t*.7) > .2 ? u.load : null; } else if (!this.gone){ this.met.g = (this.met.g || 0) + s; const out = !this.given && !this.ride && h && this.met.g < 14, there = out ? this.deal(s, u, h, hold, true) : beside(u); if (!out) u.load = null; u.keep = u.load ? 'laden' : null; if ((there || out && this.dealT > 0) && !this.said1){ this.said1 = true; this.say('start'); }
        if (out && there || !out && !this.given){ this.given = true; this.take(); } if (this.met.g > 20 || !out && there && this.met.g > 5 && !W.tq.length || this.ride && this.met.g > 2.5){ if (!this.given){ this.given = true; this.take(); } this.gone = true; } }
      else { u.keep = u.load = null; const d = X - u.ax; if (d < 13) { this.go(u, u.ax, Math.min(u.y, W.road(u.ax - sh) - 1.9), s*v, Math.sin(this.t*.8) > -.2 ? 'wave' : null); if (h) this.face(u, h); } else this.go(u, G.X, G.y, s*v*.8, 'look'); } }
    else if (u) u.ax = null;
    if (!this.g && got && !this.given && !(C.k === 'child' && h && !this.ride && (this.met.g = (this.met.g || 0) + s) < 14 && !this.deal(s, this.p[0], h, null, true)) && !(C.k === 'cradle' && this.lift(s, G, true))){ this.given = this.gone = true; this.take(); if (!this.said1){ this.said1 = true; this.wantStart = true; } }
    /* whoever goes along */
    const men = W.men.filter(m => !m.hurt).map(m => ({b: this.behind(m), y: this.sideOf(m), m})), o = {c: C.k === 'cradle' ? this.tail() : 0, b: this.back, at: h ? X - h.x - sh : 0, y: h ? this.sideOf(h) : 0, men: men.length ? men : [{b: 0, y: 0}]};
    for (const p of this.p){ const i = p.n || 0; p.hidden = false; if (C.k === 'horse'){ p.by = this.ride ? null : !this.given ? this.g : this.home ? this.r : h; p.mood = p.px === p.x && !this.hold && !done && !(got && !this.given) ? 'graze' : null; }
      if (!got){ if (near(G)){ const a = {X: G.X + (this.g ? -1.1 : 0) - i*.5, y: G.y + (i % 2)*.6 + .3}; if (C.k === 'horse') a.X = G.X - 2.9, a.y = G.y - .7; if (C.k === 'horse' && this.met.g && !this.given && !this.ride){ this.go(p, this.g.ax - 2.9, this.g.y - .7, s*v*1.4); p.mood = null; p.facing = 1; } else if (Q.p.beast){ this.go(p, a.X, a.y, s*v); if (p.px === p.x || C.k === 'horse') p.facing = C.k !== 'horse' && G.X > X ? -1 : 1; } else idle(p, a, C.k === 'child' ? 'kneel' : null); } else p.ax = null; continue; }
      if (C.k === 'cradle' && this.c && this.c.ax != null && !this.home && this.hold){ this.go(p, this.c.ax - .9, this.c.y - 1.35, s*v*1.5, 'look'); if (p.px === p.x) p.facing = 1; continue; }
      if (C.k === 'child' && this.child(p, s, o, done, R)) continue;
      if (done && !(C.k === 'horse' && !this.home && !this.ride)){ const a = C.k === 'child' && !this.home && this.dealT > 0 && h ? this.dealT < DEAL.across ? {X: h.x + sh + .62, y: h.y - .22} : {X: this.r.ax + .5, y: this.r.y + .45} : R && R.y != null ? {X: R.X + (this.r ? -1.1 : 0) - i*.55, y: R.y + (i % 2)*.6} : null; if (!a || Math.abs(a.X - X) > 45){ p.ax = null; continue; } if (p.ax == null){ p.ax = this.home ? a.X : X - 1; p.y = this.home ? a.y : W.road(p.ax - sh); } this.go(p, a.X, a.y, s*v*1.5, Q.p.beast ? null : X - a.X < 13 && Math.sin(this.t*.8) > -.1 ? 'wave' : 'look'); if (p.px === p.x && !Q.p.beast) p.facing = 1; continue; }
      if (this.ride && !['dog', 'horse'].includes(C.k)){ if (p.ax != null && Math.abs(p.ax - X) < 9 && !p.aboard){ if (this.go(p, X - .6, W.road(X - .6 - sh) - .9, s*v*2.4)) p.aboard = true; } else p.aboard = true; p.hidden = p.aboard; if (p.hidden) p.ax = null; continue; }
      const T = this.t + i*.01, q = WAYS[C.k](T, o, i); if (W.F.tier === 2 && q.b != null && q.b > -1.2 && q.b < 4 && Math.abs(q.y || 0) < 1.6){ q.y = 1.7 + i*.3; q.b += .9; }      /* (beside the wagon, never inside it) */
      let b = q.b; if (p.ax == null || Math.abs(X - (b == null ? 2 : b) - p.ax) > 16){ p.ax = X - (b == null ? 3 : b); p.y = W.road(p.ax - sh) + (q.y || 0); p.x = p.ax - sh; }
      if (b == null){ if (X - p.ax > 7) b = 2; else { this.go(p, p.ax, p.y, 0, q.w || null); continue; } }
      p.keep = q.w === 'serve' ? 'serve' : null; const tx = X - b, there = this.go(p, tx, W.road(tx - sh) + (q.y || 0), s*v*(q.q || 1.5), q.w || null); if (C.k === 'horse') p.facing = 1; else if (q.back && there && p.px === p.x) p.facing = -1;      /* (a led horse backs a step, never about) */
      if (q.w && q.w !== 'serve') p.anim.work = q.w === 'wave' ? 'wave' : p.anim.work;
      if (q.balk && !this.ride && h && got && !done){ this.hold = true; p.mood = 'balk'; p.facing = 1; if (this.balked !== Math.floor(T/23)){ this.balked = Math.floor(T/23); h.act = {work: 'haul', t: 2.6, face: -1}; } } }
    if (this.c) this.cradle(s, G, R, got, done);
    /* the cook's bread goes round; nobody walks close to the bees */
    if (C.k === 'cook' && got && !done){ const t = this.t % 9; for (const q of men) q.m.holds = q === men[Math.floor(this.t/9) % men.length] && t > 2.5 ? 'snack' : q.m.holds === 'snack' && t < 5 ? 'snack' : null; }
    for (const q of W.men) q.shy = C.k === 'bees' && got && !this.home && h && q !== h && Math.abs(this.behind(q) - this.back) < 4 ? Math.sign(this.sideOf(q) - this.sideOf(h) || 1)*.75 : 0;
    /* whoever has been waiting for it */
    const r = this.r; if (r && near(R)){ const d = R.X - (X - this.back);
      const hold = Q.hold && Q.hold !== 'cradle' ? Q.hold : null, out = !this.ride && h && (this.met.x || 0) < 14; if (!done && d > 6.5) idle(r, R, null); else if (!this.home){ this.met.r = (this.met.r || 0) + s; if (done) this.met.x = (this.met.x || 0) + s; if (done && !this.dealt){ this.dealt = true; this.dealT = 0; } const there = !(done && out) ? this.go(r, R.X, R.y, s*v, 'wave') : C.k === 'cradle' ? !this.lift(s, R, false) : this.deal(s, r, h, hold, false); if ((there && done || this.dealT > 0 && done) && !this.said2){ this.said2 = true; this.say('end'); } if (done && (there || !out)){ this.home = true; this.drop(); if (hold && out && hold !== 'letter') r.load = {k: hold, on: 'arms'}; } }
      else { r.keep = r.load ? 'laden' : null; const back = this.go(r, R.X, R.y, s*v*1.1, r.load ? 'laden' : C.k === 'cradle' ? 'kneel' : hold === 'letter' && X - R.X > 5 ? 'read' : X - R.X < 13 && Math.sin(this.t*.7) > 0 ? 'wave' : null); if (back) r.facing = C.k === 'cradle' ? -1 : 1; } }
    else if (r){ r.ax = null; if (done && !this.home){ this.home = true; this.drop(); } }
    if (!r && done && !this.home){ this.home = true; this.drop(); for (const m of W.men) m.holds = null; } if (done && C.k === 'cook') for (const m of W.men) m.holds = null;
    if (!r && !this.said2 && R && R.X - X < 6 && got){ this.said2 = true; this.say('end'); } if (this.wantStart && !W.tq.length && X - (G ? G.X : 0) < 14){ this.wantStart = false; this.say('start'); }
    if (got && !done && this.given && (this.g ? this.gone : true) && !W.tq.length && !W.playing){ const f = (g.clock - C.t1)/(C.t2 - C.t1); if (f > .3 && f < .8 && this.said < (f > .6 && C.t2 - C.t1 > 1.8*HOUR ? 2 : 1)){ this.said++; this.say('way'); } } }
  /* the Company stops, the two stand face to face at the edge of the road, and what is carried goes from one to the other
     (give: from u to the hero; else from the hero to u); a beast's rope the same way. True when it is done */
  deal(s, u, h, k, give){ const W = this.W, sh = W.shift, t = this.dealT; this.hold = true; this.room([2, this.C.k === 'horse' ? -3 : -1.3], [h]); h.act = null; h.place = {b: this.back, y: -2}; const hx = W.x - this.back, hy = W.road(hx - sh) - 2, set = Math.hypot(h.x + sh - hx, h.y - hy) < .25, there = this.go(u, hx + .8, hy - .8, s*2.6, null);
    if (there && set || t > 0) this.dealT += s; u.toward = there; h.toward = set; if (there) this.face(u, h); if (set) h.facing = 1; const a = give ? u : h, b = give ? h : u, L = LOAD[k], D = DEAL, out = Math.max(0, Math.min(1, (t - D.across)/(D.taken - D.across)))*7;
    if (t >= D.end){ h.place = null; h.toward = u.toward = false; if (give) u.load = null; return true; }
    if (k){ if (t < D.taken){ if (give || t > .35) a.load = {k, on: 'arms', slide: out}; b.load = null; } else { a.load = null; b.load = {k, on: b === h && t > D.up ? L[0] : 'arms'}; } }
    if (set){ const w = !k ? t > 0 && t < D.taken ? 'give' : null : h.load ? h.load.on === 'arms' ? 'laden' : L[1] : t > D.across*.6 ? 'give' : null; h.holds = w; h.anim.work = w; }
    if (there) u.anim.work = u.load ? 'laden' : t > D.across*.6 && t < D.up ? 'give' : t >= D.up ? 'wave' : null;
    return false; }
  /* the others leave whoever carries something room: those in front on by this much, those behind back by that much */
  room([on, off], but = [this.h]){ for (const m of this.W.men) m.gap = but.includes(m) ? 0 : this.behind(m) <= this.back ? on : off; }
  /* the cradle taken up between two, or set down: true while they are at it */
  lift(s, A, up){ const W = this.W, sh = W.shift, P = this.pair(), c = this.c; if (this.ride || P.length < 2 || !A || A.y == null || this.dealT > DEAL.end + 6) return false; this.hold = true; this.room([1.6, -1.6], P); this.dealT += s; const X = W.x - this.back; let set = 0;
    P.forEach((m, i) => { m.act = null; const b = this.back + (i ? 1.05 : -.85), y = -1.5; m.place = {b, y}; const q = W.x - b - sh; if (Math.hypot(m.x - q, m.y - W.road(q) - y) < .3) set++; }); const spot = {X: X - .1, y: W.road(X - sh) - 1.5};
    if (up && c.ax == null || up && !c.pair){ c.ax = spot.X; c.y = spot.y; } if (set === 2) this.liftT = (this.liftT || 0) + s; const t = this.liftT || 0; for (const m of P) if (set === 2){ m.holds = m.anim.work = up ? t < .5 ? 'kneel' : t < 1.1 ? 'lift' : 'shoulder' : t < .5 ? 'shoulder' : t < 1.3 ? 'kneel' : null; m.facing = 1; }
    c.pair = up ? t > .9 ? P : null : t < .8 ? P : null; if (t > 1.9){ this.liftT = 0; for (const m of P) m.place = null; return false; } return true; }
  /* where the cradle is: by the road till it is taken up, between the two who have it, then by whoever waited */
  cradle(s, G, R, got, done){ const c = this.c, W = this.W, sh = W.shift, h = this.h; c.px = c.x; c.py = c.y; c.hidden = this.ride && got && !this.home;
    if (!got || !this.given && !this.dealT){ if (!G || G.y == null){ c.ax = null; return; } c.pair = null; c.ax = G.X + .6; c.y = Math.min(G.y + .9, W.road(G.X - sh) - 1.5); }
    else if (c.pair){ const [a, b] = c.pair; if (this.given && !this.home && !this.dealt){ a.place = {b: this.tail(), y: .25}; b.place = {b: this.tail() + 1.9, y: .25}; } c.ax = (a.x + b.x)/2 + sh; c.y = (a.y + b.y)/2; }
    else if (this.given && !this.home && !this.dealt){ const P = this.pair(); if (P.length === 2) c.pair = P; else c.hidden = true; }
    else if (this.home && c.ax == null && R && R.y != null){ c.ax = R.X - .9; c.y = R.y + .3; }
    if (c.ax != null){ c.x = c.ax - sh; if (c.px == null || Math.abs(c.px - c.x) > 3) c.px = c.x, c.py = c.y; } }
  tail(){ const P = this.pair(); return Math.max(0, ...this.W.men.filter(m => !P.includes(m)).map(m => this.behind(m))) + 1.7; }
  /* a small child: up on somebody's shoulders for most of the way, down now and then to walk by the hand, slower */
  child(p, s, o, done, R){ const h = this.h, W = this.W; if (!h || this.ride){ p.lift = 0; p.rides = null; return false; } if (!this.given) return true; const k = this.t % 38, up = this.given && !this.home && !(done && this.dealT > 0) && (k < 25 || done), L = p.lift || 0;
    if (up && !p.rides && Math.hypot(h.x - p.x, h.y - p.y) > .9) return false; p.lift = Math.max(0, Math.min(RIDE, L + (up ? 1 : -1)*s*30)); p.rides = p.lift > 0 ? h : null; h.lag = up ? 0 : done ? 0 : 1.3; if (!p.rides){ if (h.holds === 'shoulders') h.holds = null; p.dk = 0; const by = this.given && !done && Math.hypot(h.x - p.x, h.y - p.y) < 1.3; h.load = by ? {k: 'letter', on: 'hand', who: p} : null; return false; }
    if (!h.load || h.load.on !== 'legs') h.load = {k: 'letter', on: 'legs'}; const legs = h.load; legs.at = p.lift/RIDE;
    h.holds = 'shoulders'; const off = 1 - p.lift/RIDE; p.px = p.x = h.x + off*.6; p.py = p.y = h.y - off*.22; p.ax = p.x + W.shift;      /* (lifted from beside them, and set down there) */ p.facing = h.facing; p.dk = -.3; p.anim.work = 'sit'; return true; }
  /* somebody says something of it: who is there to say it, the one it has been longest for */
  say(part){ const W = this.W, C = this.C, L = (ONWAY_TALK[C.k] || {})[part]; if (!L || W.playing || this.ride || W.tq.length && part === 'way') return false; const up = W.men.filter(m => !m.hurt), near = this.h || up[0]; if (!near) return false; this.used = this.used || {}; const off = C.v*2 + (this.used[part] || 0); this.used[part] = (this.used[part] || 0) + 1;
    for (let k = 0; k < L.length; k++){ const conv = L[(off + k) % L.length], T = conv.split(' / ').map(q => { const i = q.indexOf(': '); return [q.slice(0, i), q.slice(i + 2)]; }), named = new Set(T.map(q => q[0]).filter(q => q.length > 1)); if ([...named].some(n => !up.some(m => m.name === n))) continue;
      const rest = up.filter(m => !named.has(m.name)), cast = {g: this.g, r: this.r, p: this.p[0]}; cast.a = named.has(near.name) ? rest.shift() : (rest.splice(rest.indexOf(near), 1), near); for (const x of 'bcd') cast[x] = rest.shift(); if (T.some(([w]) => w.length === 1 && !cast[w])) continue;
      let at = 0; W.tq = T.map(([w, text]) => { text = onWayFill(C, text).replace(/\{a\}/g, cast.a ? cast.a.name : near.name); const u = w.length === 1 ? cast[w] : up.find(m => m.name === w), q = {name: u.name, u, text, at}; at += lineTime(text); return q; }); W.talkT = Math.max(W.talkT || 0, at + 12); return true; } return false; }
  /* those of them to draw */
  people(X){ return this.C ? this.U.filter(u => u.ax != null && !u.hidden && Math.abs(u.x - X) < 34) : []; }
}

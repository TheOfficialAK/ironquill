/* What the Company carries for somebody, and who walks along (sim/onway.js), seen on the road walked with them
   (view/roadwalk.js): who hands it over waits by the way, comes up and goes a few steps beside them; the thing is in a
   hero's hands from there on, or somebody keeps the file company in a way of their own; whoever is waiting at the other end
   comes to meet them. All read from the clock and the journey: view only, nothing here writes to the guild. */
import { cellAt } from './roadstrip.js';
import { onWay, onWayAsk, onWayFill, walkedBy } from '../sim/onway.js';
import { ONWAY_TALK } from '../sim/talklines/onway.js';
import { lineTime } from './chatter.js';
import { hashSeed } from '../sim/rng.js';
import { isTree, isBush } from '../world/catalogue.js';

const HOUR = 75;
/* what stands where it ends: [piece, wide, deep] */
const PIECE = {bees: ['ox_skeps', 1, 1], hens: ['ox_poultryark', 2, 1], scholar: ['ox_milestone', 1, 1], dog: ['ox_hurdles', 1, 1], letter: ['ox_stile', 2, 1], answer: ['ox_stile', 2, 1]};
/* how each kind keeps the file company: [behind the head of the file, off the road's middle], s seconds in; quick: how much
   over the file's pace they may go; w: what they do with their hands */
const WAYS = {
  elder: (t, o) => ({b: o.b + .9, y: o.y - .95, w: Math.sin(t*.13 + 1) > .94 ? 'point' : null}),
  lad: (t, o) => { const L = o.men, i = Math.floor(t/13) % L.length, m = L[i]; return {b: m.b - .3, y: m.y > 0 ? m.y + .95 : m.y - .95, q: 1.8, w: Math.sin(t*.31) > .97 ? 'look' : null}; },
  horse: (t, o) => ({b: o.b + 1.1, y: o.y + (o.y > 0 ? 1.25 : -1.25)}),
  midwife: t => ({b: Math.sin(t*.17) > .8 ? -2 : -3.6, y: -.2 + Math.sin(t*.2)*.3, q: 1.9, w: Math.sin(t*.17) > .9 ? 'wave' : null, back: Math.sin(t*.17) > .86}),
  scholar: t => { const k = t % 21; return k < 4.5 ? {b: null, w: k < 1.6 ? 'kneel' : 'read'} : {b: 1.2, y: -1.5, q: 2.1}; },
  child: (t, o) => { const k = t % 17; return k < 2 ? {b: null, w: 'kneel'} : k < 8 ? {b: -1.6, y: 1, q: 2.3} : {b: o.b - .1, y: o.y + (o.y > 0 ? .8 : -.8), q: 1.9}; },
  cook: (t, o) => { const L = o.men, m = L[Math.floor(t/9) % L.length]; return {b: m.b - .2, y: m.y > 0 ? m.y + .95 : m.y - .95, q: 1.8, w: 'serve'}; },
  dog: (t, o) => { const k = Math.floor(t/3.4), h = hashSeed('dog', k), z = h % 7; return z === 0 ? {b: null} : {b: z < 4 ? o.b + .8 : (h >>> 4) % 14 - 5, y: z < 4 ? o.y + .8 : ((h >>> 9) % 60)/10 - 3, q: z < 4 ? 1.9 : 3}; },
  hens: (t, o, i) => { const k = t % 19, off = Math.floor(t/19) % 4 === i && k < 4; return {b: o.b - .9 + (i % 2)*.75 + Math.sin(t*1.1 + i*2)*.25, y: off ? 3.1 : o.y + .75 + (i >> 1)*.6 + Math.sin(t*.8 + i)*.2, q: off || k < 7 ? 2.4 : 1.5, off}; }};

export class OnWay {
  constructor(W, unit){ this.W = W; this.unit = unit; this.clear(); }
  clear(){ this.id = null; this.C = null; this.U = []; this.g = this.r = null; this.p = []; this.h = null; this.given = this.home = this.ran = false; this.said = 0; this.met = {}; this.at = {}; this.back = 0; this.t = 0; }
  /* whose turn it is to carry it: fit to, and on their own feet */
  carrier(){ const W = this.W, F = W.F, L = W.men.filter(h => !h.hurt && h.bearing == null && !(F.tier === 2 && F.ride.includes(h.name))); return L.find(h => h.name === this.C.hero) || L[L.length - 1] || null; }
  behind(h){ const W = this.W, i = W.men.indexOf(h); return W.F.tier === 2 ? i ? 1.6 + (i - 3)*1.1 : -1.4 : h.slot ? h.slot[0] : 0; }
  sideOf(h){ const W = this.W, i = W.men.indexOf(h); return W.F.tier === 2 && i ? (i % 2 ? 1.1 : -1.1) : h.slot ? h.slot[1] : 0; }
  cell(t){ const G = this.W.G, q = walkedBy(this.W.T, t); return q.moved < G.t0 - 1 || q.moved > G.t1 + 1 ? null : cellAt(G, q.moved, q.met); }
  /* the road has been laid (roadwalk.js lay, before it is painted): the two spots found on it, ground cleared, people set there */
  lay(g, again){ const W = this.W, C = onWay(g), id = C ? `${C.start}:${C.n}` : null; if (id !== this.id){ this.clear(); this.id = id; } this.C = C; if (!C || !W.men) return;
    const h = this.carrier(); if (this.h !== h){ if (this.h) this.h.holds = null; this.h = h; } this.ride = W.F.tier === 3 || W.G.mode === 'coach'; this.back = h && !this.ride ? this.behind(h) : 0; if (h && this.given && !this.home) h.holds = onWayAsk(C).hold || null;
    const Q = onWayAsk(C), now = g.clock || 0, mk = (id, look, x) => { const u = this.unit('ow_' + id, look, x); this.U.push(u); return u; };
    if (!this.U.length){ if (!Q.alone) this.g = mk('g', C.g.look); if (!Q.none) this.r = mk('r', C.r.look); if (C.p) for (let i = 0; i < (Q.p.n || 1); i++){ const u = mk('p' + i, C.p.look, Q.p.beast ? {animal: true, person: false} : Q.p.small ? {small: true} : null); u.n = i; this.p.push(u); }
      this.given = C.got && now > C.t1 + 20; this.gone = this.given; this.home = C.done && now > C.t2 + 20; if (this.given && !this.home && h && Q.hold) h.holds = Q.hold; }
    for (const [k, t] of [['g', C.t1], ['r', C.t2]]){ const c = this.cell(t); this.at[k] = null; if (c == null) continue; const X = c - this.back - (k === 'g' && C.k === 'letter' ? 5 : 0) - W.R.n0*46; if (X < 3 || X > W.R.d.W - 4) { this.at[k] = {X: X + W.R.n0*46, y: null}; continue; } this.at[k] = this.clearing(X, k === 'r' && !again ? PIECE[C.k] : null); } this.t2 = C.t2;
    for (const u of this.U) if (u.ax != null){ u.x = u.px = u.ax - W.shift; } }
  /* a spot on the far side of the road with nothing in front of whoever stands there, and room beside it for a piece */
  clearing(X, piece){ const W = this.W, d = W.R.d, free = (x, y) => { const i = Math.floor(y)*d.W + Math.floor(x); return x > 1 && x < d.W - 2 && y > 1.5 && d.tiles[i] === 1 && !d.road[i] && !d.objs.some(o => x > o.x - .8 && x < o.x + (o.w || 1) + .8 && y > o.y - .8 && y < o.y + (o.h || 1) + .8); };
    let at = null; for (let k = 0; k < 14 && !at; k++) for (const up of [2.6, 3.2, 2.1]){ const x = X + (k % 2 ? -1 : 1)*Math.ceil(k/2)*.8, y = W.road(x) - up; if (free(x, y) && free(x + 1, y)){ at = [x, y]; break; } } if (!at) at = [X, W.road(X) - 1.7]; const [sx, sy] = at;
    for (let i = d.props.length - 1; i >= 0; i--){ const p = d.props[i], a = p.x - sx, b = p.y - sy, tree = isTree(p.type), s = a + b, z = Math.abs(a - b); if (Math.hypot(a, b) < 1.1 || (tree || isBush(p.type)) && s > -.6 && s < (tree ? 6 : 1.8) && z < (tree ? 2.6 : 1.4)){ d.block[Math.floor(p.y)*d.W + Math.floor(p.x)] = 0; d.props.splice(i, 1); } }
    if (piece){ const [type, w, h] = piece, x = Math.floor(sx + 1.6), y = Math.floor(sy - 1); let ok = true; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (!free(xx + .5, yy + .5)) ok = false; if (ok){ for (let i = d.props.length - 1; i >= 0; i--){ const p = d.props[i]; if (p.x > x - .6 && p.x < x + w + .6 && p.y > y - .6 && p.y < y + h + .6) d.props.splice(i, 1); } for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) d.block[yy*d.W + xx] = 1; d.objs.push({type, x, y, w, h, v: hashSeed(type, this.C.n) % 256, front: 's'}); } }
    return {X: sx + W.R.n0*46, y: sy}; }
  /* one of them a step nearer to a spot (cells along the leg, the road's y), feet by the ground they cover; true when there */
  go(u, ax, y, st, rest){ if (u.ax == null){ u.ax = ax; u.y = y; u.x = ax - this.W.shift; } const dx = ax - u.ax, dy = y - u.y, L = Math.hypot(dx, dy); u.px = u.x; u.py = u.y; if (L < .06){ u.x = u.ax - this.W.shift; u.anim.work = rest === undefined ? null : rest; return true; } const k = Math.min(L, st)/L; u.ax += dx*k; u.y += dy*k; u.x = u.ax - this.W.shift; u.anim.walk += L*k*1.6; u.anim.work = u.keep || null; if (L*k > .004 && Math.abs(dx - dy) > .02) u.facing = dx - dy >= 0 ? 1 : -1; return L < .3; }
  face(u, q){ const d = (q.x - u.x) - (q.y - u.y); if (Math.abs(d) > .1) u.facing = d >= 0 ? 1 : -1; }
  /* where a meeting is about to be, so that whoever comes the other way keeps back (roadwalk.js travellers) */
  busy(){ const C = this.C, X = this.W.x; if (!C) return null; for (const [k, over] of [['g', this.gone], ['r', this.home]]){ const a = this.at[k]; if (a && !over && a.X > X - 9 && a.X - X < 20) return a.X - this.W.shift; } return null; }
  step(g, s, v){ const W = this.W, C = onWay(g); if (!C || this.id !== `${C.start}:${C.n}`){ if (this.id || C) this.lay(g, true); if (!C) return; } else if (C.t2 !== this.t2) this.lay(g, true); this.C = C; if (W.playing) return; this.t += s; const got = C.got || g.clock >= C.t1, done = C.done || g.clock >= C.t2, Q = onWayAsk(C), X = W.x, sh = W.shift, h = this.h, run = v*1.5;
    const near = a => a && a.y != null && Math.abs(a.X - X) < 40, G = this.at.g, R = this.at.r, hx = h && !this.ride ? h.x + sh : X - 1, hy = h && !this.ride ? h.y : W.road(X - 1 - sh);
    const beside = u => this.go(u, hx + .55, hy - 1, s*(u === this.g && C.k === 'letter' ? 2.6 : 2.1)*v), idle = (u, a, from) => { const d = a.X - X, T = this.t + u.id.length*3; this.go(u, a.X, a.y, s*v, d > 1.5 && d < 11 && Math.sin(T*.9) > .1 ? 'wave' : Math.sin(T*.23) > .7 ? 'look' : from); if (u.px === u.x) u.facing = d > 0 ? -1 : 1; };
    /* the one who hands it over */
    const u = this.g; if (u && near(G)){ const hold = Q.hold || null;
      if (!got) idle(u, G, hold); else if (!this.gone){ this.met.g = (this.met.g || 0) + s; u.keep = this.given ? null : hold; const there = beside(u); if (there && !this.said1){ this.said1 = true; this.say('start'); }
        if (there && !this.given && this.met.g > 1.2){ this.given = true; if (h && hold && !this.ride) h.holds = hold; } if (this.met.g > 16 || there && this.met.g > 4 && !W.tq.length || this.ride && this.met.g > 2.5){ this.given = true; if (h && hold && !this.ride) h.holds = hold; this.gone = true; } }
      else { u.keep = null; const d = X - u.ax; if (d < 13) { this.go(u, u.ax, Math.min(u.y, W.road(u.ax - sh) - 1.9), s*v, Math.sin(this.t*.8) > -.2 ? 'wave' : null); if (h) this.face(u, h); } else this.go(u, G.X, G.y, s*v*.8, 'look'); } }
    else if (u) u.ax = null;
    if (!this.g && got && !this.given){ this.given = this.gone = true; if (!this.said1){ this.said1 = true; this.wantStart = true; } }
    /* whoever goes along */
    const men = W.men.filter(m => !m.hurt).map(m => ({b: this.behind(m), y: this.sideOf(m), m})), o = {b: this.back, y: h ? this.sideOf(h) : 0, men: men.length ? men : [{b: 0, y: 0}]}; let all = 0;
    for (const p of this.p){ const i = p.n || 0; p.hidden = false;
      if (!got){ if (near(G)){ const a = {X: G.X + (this.g ? -1.1 : 0) - i*.5, y: G.y + (i % 2)*.6 + .3}; if (Q.p.beast){ this.go(p, a.X, a.y, s*v); if (p.px === p.x) p.facing = G.X > X ? -1 : 1; } else idle(p, a, C.k === 'child' ? 'kneel' : null); } else p.ax = null; continue; }
      if (done){ const a = R && R.y != null ? {X: R.X + (this.r ? -1.1 : 0) - i*.55, y: R.y + (i % 2)*.6} : null; if (!a || Math.abs(a.X - X) > 45){ p.ax = null; continue; } if (p.ax == null){ p.ax = this.home ? a.X : X - 1; p.y = this.home ? a.y : W.road(p.ax - sh); } this.go(p, a.X, a.y, s*v*1.5, Q.p.beast ? null : X - a.X < 13 && Math.sin(this.t*.8) > -.1 ? 'wave' : 'look'); if (p.px === p.x && !Q.p.beast) p.facing = 1; continue; }
      if (this.ride && !['dog', 'horse'].includes(C.k)){ if (p.ax != null && Math.abs(p.ax - X) < 9 && !p.aboard){ if (this.go(p, X - .6, W.road(X - .6 - sh) - .9, s*v*2.4)) p.aboard = true; } else p.aboard = true; p.hidden = p.aboard; if (p.hidden) p.ax = null; continue; }
      const T = this.t + i*.01, q = WAYS[C.k](T, o, i); if (W.F.tier === 2 && q.b != null && q.b > -1.2 && q.b < 4 && Math.abs(q.y || 0) < 1.6){ q.y = 1.7 + i*.3; q.b += .9; }      /* (beside the wagon, never inside it) */
      let b = q.b; if (p.ax == null || Math.abs(X - (b == null ? 2 : b) - p.ax) > 16){ p.ax = X - (b == null ? 3 : b); p.y = W.road(p.ax - sh) + (q.y || 0); p.x = p.ax - sh; }
      if (b == null){ if (X - p.ax > 7) b = 2; else { this.go(p, p.ax, p.y, 0, q.w || null); continue; } }
      p.keep = q.w === 'serve' ? 'serve' : null; const tx = X - b, there = this.go(p, tx, W.road(tx - sh) + (q.y || 0), s*v*(q.q || 1.5), q.w || null); if (q.back && there && p.px === p.x) p.facing = -1; if (q.w && q.w !== 'serve') p.anim.work = q.w === 'wave' ? 'wave' : p.anim.work;
      if (q.off) all = p; }
    /* a hen has gone off: the nearest one with a hand free sees to it */
    if (all && !this.shooed){ this.shooed = true; const m = men.map(q => q.m).filter(q => !q.act && q !== h).sort((a, b) => Math.hypot(a.x - all.x, a.y - all.y) - Math.hypot(b.x - all.x, b.y - all.y))[0]; if (m && Math.abs(m.x - (X - sh)) < 5) m.act = {work: 'wave', t: 1.9, face: (all.x - m.x) - (all.y - m.y) >= 0 ? 1 : -1}; } else if (!all) this.shooed = false;
    /* the cook's bread goes round; nobody walks close to the bees */
    if (C.k === 'cook' && got && !done){ const t = this.t % 9; for (const q of men) q.m.holds = q === men[Math.floor(this.t/9) % men.length] && t > 2.5 ? 'snack' : q.m.holds === 'snack' && t < 5 ? 'snack' : null; }
    for (const q of W.men) q.shy = C.k === 'bees' && got && !this.home && h && q !== h && Math.abs(this.behind(q) - this.back) < 4 ? Math.sign(this.sideOf(q) - this.sideOf(h) || 1)*.75 : 0;
    /* whoever has been waiting for it */
    const r = this.r; if (r && near(R)){ const d = R.X - (X - this.back);
      if (!done && d > 6.5) idle(r, R, null); else if (!this.home && !(done && !Q.hold && this.met.r > 2)){ this.met.r = (this.met.r || 0) + s; const there = beside(r); if (there && !this.said2){ this.said2 = true; this.say('end'); } if (done && (there && this.met.r > 1.5 || this.ride || this.met.r > 14)){ this.home = true; if (h) h.holds = null; if (h && !this.ride && Q.hold && h.act == null && X - this.back - h.x - sh < 3) h.act = {work: 'hold', t: 1.3, face: 1}; } }
      else { this.home = true; if (h) h.holds = null; r.keep = Q.hold || null; const back = this.go(r, R.X, R.y, s*v*1.1, X - R.X < 13 && !Q.hold ? Math.sin(this.t*.7) > 0 ? 'wave' : null : Q.hold || null); if (back) r.facing = 1; } }
    else if (r){ r.ax = null; if (done){ this.home = true; if (h) h.holds = null; } }
    if (!r && done && !this.home){ this.home = true; if (h) h.holds = null; for (const m of W.men) if (m.holds === 'snack') m.holds = null; } if (done && C.k === 'cook') for (const m of W.men) m.holds = null;
    if (!r && !this.said2 && R && R.X - X < 6 && got){ this.said2 = true; this.say('end'); } if (this.wantStart && !W.tq.length && X - (G ? G.X : 0) < 14){ this.wantStart = false; this.say('start'); }
    if (got && !done && this.given && (this.g ? this.gone : true) && !W.tq.length && !W.playing){ const f = (g.clock - C.t1)/(C.t2 - C.t1); if (f > .3 && f < .8 && this.said < (f > .6 && C.t2 - C.t1 > 1.8*HOUR ? 2 : 1)){ this.said++; this.say('way'); } } }
  /* somebody says something of it: who is there to say it, the one it has been longest for */
  say(part){ const W = this.W, C = this.C, L = (ONWAY_TALK[C.k] || {})[part]; if (!L || W.playing || this.ride || W.tq.length && part === 'way') return false; const up = W.men.filter(m => !m.hurt), near = this.h || up[0]; if (!near) return false; this.used = this.used || {}; const off = C.v*2 + (this.used[part] || 0); this.used[part] = (this.used[part] || 0) + 1;
    for (let k = 0; k < L.length; k++){ const conv = L[(off + k) % L.length], T = conv.split(' / ').map(q => { const i = q.indexOf(': '); return [q.slice(0, i), q.slice(i + 2)]; }), named = new Set(T.map(q => q[0]).filter(q => q.length > 1)); if ([...named].some(n => !up.some(m => m.name === n))) continue;
      const rest = up.filter(m => !named.has(m.name)), cast = {g: this.g, r: this.r, p: this.p[0]}; cast.a = named.has(near.name) ? rest.shift() : (rest.splice(rest.indexOf(near), 1), near); for (const x of 'bcd') cast[x] = rest.shift(); if (T.some(([w]) => w.length === 1 && !cast[w])) continue;
      let at = 0; W.tq = T.map(([w, text]) => { text = onWayFill(C, text).replace(/\{a\}/g, cast.a ? cast.a.name : near.name); const u = w.length === 1 ? cast[w] : up.find(m => m.name === w), q = {name: u.name, u, text, at}; at += lineTime(text); return q; }); W.talkT = Math.max(W.talkT || 0, at + 12); return true; } return false; }
  /* those of them to draw */
  people(X){ return this.C ? this.U.filter(u => u.ax != null && !u.hidden && Math.abs(u.x - X) < 34) : []; }
}

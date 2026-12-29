/* A recruit's bout watched in the living hall (sim/tryout.js). No instance and no cover: the two of them are the hall's own
   people, the fight is played on the training yard's own ground, and the hall goes on with its day round it. View only.
   A small script plays each side of it, and none begins with everybody walking in from one side: the recruit may be
   stretching in the ring, leaning on the rail, sat on the grass or coming over beside whoever they meet; ours comes from what
   they were at, or is there already; they greet each other one of four ways, and part one of four by how it went. A few
   who have nothing pressing come to the rail to watch.
   - YardBout.start(map, g, p, pick): null when the yard has no room for it. - tick(g, dt, fdt, onStep): dt the hall's time,
     fdt the fight's. - lay(hv): the hall's view with the bout on it. - skip(): straight to what it showed. - end(hired). */
import { sceneStep } from '../sim/run.js';
import { boutOf, boutOver, boutSay, boutSeed, newBout, noteBout, recruitIn, recruitKit, sides, whatWasSeen, yardGrid } from '../sim/tryout.js';
import { findPath } from '../sim/path.js';
import { inPicture } from './raidroad.js';

export const YB = {walk: 2.1, jog: 3.4, far: 13, crowd: 6, reach: 34, late: 26, part: 7, slice: 9, off: 60};
const PI = Math.PI;
export class YardBout {
  static start(map, g, p, pick){ const L = map.L, room = L && L.rooms.yard, S = room && sides(g, p, pick); if (!S) return null;
    const G = yardGrid(L.d, room); if (!G) return null; return new YardBout(map, g, p, S, G, room); }
  constructor(map, g, p, S, G, room){ Object.assign(this, {map, p, S, G, room, phase: 'gather', t: 0, ft: 0, seen: null, skipping: false});
    this.seed = boutSeed(g, p, S); this.run = newBout(boutOf(g, p, S, G)); this.run.yard = true;
    const R = this.run, f = recruitIn(R), k = n => (this.seed >>> n) & 3; this.how = {rec: k(3), ours: k(5), greet: k(7), part: k(9)};
    map.cam = G.mid.slice(); p.wait = true;
    this.acts = [...R.heroes, ...R.foes].map(u => { const rec = u === f, w = rec ? map.walker('try_' + p.name, p.name, p.cls, recruitKit(g, p), u.x, u.y) : map.walkers.get(u.name) || map.walker('h_' + u.name, u.name, u.cls, u.gear, u.x, u.y);
      if (rec) w.recruit = true; else map.leavePrep(w); w.yb = true; w.path = null; return {w, u, rec, q: [], home: [u.x, u.y]}; });
    this.rec = this.acts.find(a => a.rec); this.foe = this.acts.find(a => a.u === R.heroes[0]);
    for (const a of this.acts) this.enter(a); this.gatherCrowd(g); }
  /* where somebody starts: from where they are, or, when that is far off and out of the picture, already well on their way */
  from(a, at){ const {w} = a, see = inPicture(this.G.mid, this.map.vw || 400, this.map.vh || 800); if (at){ w.x = w.px = at[0]; w.y = w.py = at[1]; }
    let P = this.map.route(w, a.home[0], a.home[1]); P = (P || []).filter(q => q[0] !== 'stairs'); if (!see(w.x, w.y)) while (P.length > YB.far && !see(P[0][0], P[0][1])){ [w.x, w.y] = P.shift(); } w.px = w.x; w.py = w.y;
    return P.length ? P : [a.home]; }
  /* an open spot of the yard this far from the ring, on this side */
  edge(k, r = 4){ const {G} = this; let b = null, bd = 1e9; const x = G.mid[0] + Math.cos(k)*r, y = G.mid[1] + Math.sin(k)*r;
    for (const i of G.cells){ const cx = i % G.W + .5, cy = Math.floor(i/G.W) + .5, d = Math.hypot(cx - x, cy - y) + (this.acts || []).filter(a => Math.hypot(a.w.x - cx, a.w.y - cy) < 1.2).length*3; if (d < bd){ bd = d; b = [cx, cy]; } } return b; }
  enter(a){ const H = this.how, w = a.w, at = (p, x) => { w.x = w.px = p[0]; w.y = w.py = p[1]; return x; }, side = (this.seed % 360)*PI/180 + (a.rec ? 0 : 2.2 + this.run.heroes.indexOf(a.u)*1.1);
    const pose = a.rec ? [['stretch', 3.2], ['leanon', 3], ['sit', 3.4], null][H.rec] : [null, ['leanon', 2.6], null, ['stretch', 2.8]][H.ours];
    if (a.rec && !pose){ const T = this.map.L.rooms.tavern; a.q.push(['way', this.from(a, T && T.tier > 0 ? this.map.spot('tavern') : null), YB.walk]); return; }
    if (!pose){ a.q.push(['way', this.from(a), H.ours === 2 ? YB.jog : YB.walk]); return; }
    /* there already only where nobody saw them come: the picture has only now turned to the yard */
    at(this.edge(side, a.rec && H.rec === 0 ? 1.6 : 4.4)); a.q.push(['do', pose[0], pose[1]], ['go', a.home, YB.walk]); }
  greet(){ const A = this.rec, B = this.foe, all = this.acts, face = (a, o) => ['face', o];
    for (const a of all) a.q.push(face(a, a.u.team === A.u.team ? B : A));
    const k = this.how.greet; if (k === 0) for (const a of all) a.q.push(['do', 'bow', 1.5]);
    else if (k === 1) for (const a of all){ const [mx, my] = this.G.mid, t0 = Math.atan2(a.home[1] - my, a.home[0] - mx), r = Math.max(1.6, Math.hypot(a.home[0] - mx, a.home[1] - my)); for (const t of [.45, .9, .45]) a.q.push(['go', this.open([mx + Math.cos(t0 + t)*r, my + Math.sin(t0 + t)*r], a.home), 1.3]); a.q.push(['go', a.home, 1.3]); }
    else if (k === 2) for (const a of all) a.q.push(['do', 'salute', 1.4]);
    else { const m = this.G.mid; for (const a of all) if (a === A || a === B){ const s = Math.hypot(a.home[0] - m[0], a.home[1] - m[1]) || 1; a.q.push(['go', this.open([m[0] + (a.home[0] - m[0])/s*.55, m[1] + (a.home[1] - m[1])/s*.55], a.home), YB.walk], ['do', 'give', 1.2], ['go', a.home, YB.walk]); } }
    for (const a of all) a.q.push(face(a, a.u.team === A.u.team ? B : A)); }
  open(p, or){ const i = Math.floor(p[1])*this.G.W + Math.floor(p[0]); return this.G.block[i] ? or : p; }
  /* how they part: a hand up, a bow, sat down together, or thanks to the rail; whoever is on a knee gets up first */
  leave2(){ const S = this.seen, A = this.rec, B = this.foe, lost = this.acts.filter(a => a.u.downed || a.u.yielded || !a.u.alive), k = this.how.part;
    for (const a of this.acts){ const u = a.u; if (!Number.isFinite(u.x)) continue; a.w.x = a.w.px = u.x; a.w.y = a.w.py = u.y; a.w.facing = u.facing || 1; a.q = lost.includes(a) ? [['do', 'kneel', k === 0 ? 2.4 : 1.4]] : [['do', 'hold', .7]]; }
    const low = lost.includes(A) ? A : lost.includes(B) ? B : null, up = low === A ? B : A;
    const by = (a, o) => this.open([o.w.x + (a.w.x - o.w.x)/(Math.hypot(a.w.x - o.w.x, a.w.y - o.w.y) || 1)*.85, o.w.y + (a.w.y - o.w.y)/(Math.hypot(a.w.x - o.w.x, a.w.y - o.w.y) || 1)*.85], [a.w.x, a.w.y]);
    /* a pace apart and side by side to the eye, so neither stands behind the other nor their names over each other */
    const mx = (A.w.x + B.w.x)/2, my = (A.w.y + B.w.y)/2, si = A.w.x - A.w.y >= B.w.x - B.w.y ? 1.05 : -1.05;
    if (k === 1 || k === 3 || !low) for (const [a, d] of [[A, si], [B, -si]]) a.q.push(['go', this.open([mx + d, my - d], [a.w.x, a.w.y]), YB.walk]);
    if (k === 0 && low){ up.q.push(['go', by(up, low), YB.walk], ['face', low], ['do', 'lift', 1.3], ['do', 'talk', 40]); low.q.push(['face', up], ['do', 'talk', 40]); }
    else if (k === 2){ const at = this.edge(this.seed % 6, 3), nx = this.open([at[0] + 1.5, at[1] - .4], [at[0], at[1]]); A.q.push(['go', at, YB.walk], ['face', B], ['do', 'sit', 40]); B.q.push(['go', nx, YB.walk], ['face', A], ['do', 'sit', 40]); }
    else if (k === 3){ const w = this.crowd[0]; for (const a of [A, B]) a.q.push(['face', w ? {w: w.w} : a === A ? B : A], ['do', a === (S.stood === 'won' ? A : S.stood === 'lost' ? B : A) ? 'cheer' : 'wave', 2], ['face', a === A ? B : A], ['do', 'talk', 40]); }
    else for (const a of [A, B]) a.q.push(['face', a === A ? B : A], ['do', 'bow', 1.5], ['do', 'talk', 40]);
    for (const a of this.acts) if (a !== A && a !== B) a.q.push(['face', A], ['do', 'look', 40]); }
  /* whoever has nothing pressing and is near comes to the rail, each to a place of their own outside it */
  gatherCrowd(g){ const {map, room: Y, G} = this, d = map.L.d, mine = new Set(this.acts.map(a => a.w)), spots = [], free = (x, y) => x > 0 && y > 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1 && !d.block[y*d.W + x];
    for (let x = Y.x; x < Y.x + Y.w; x += 2) for (const y of [Y.y - 1, Y.y + Y.h]) if (free(x, y)) spots.push([x + .5, y + .5]);
    for (let y = Y.y + 1; y < Y.y + Y.h; y += 2) for (const x of [Y.x - 1, Y.x + Y.w]) if (free(x, y)) spots.push([x + .5, y + .5]);
    this.crowd = []; const idle = w => !mine.has(w) && !w.animal && !w.leave && !w.glide && !w.upstairs && !w.bed && !w.lying && !w.seated && !w.loftMove && !w.onLoft && w.barred == null && !(w.staff && (w.staff.fam || w.staff.act === 'doorguard' || w.staff.act === 'patrol')) && !(w.staff ? false : ((g.heroes[w.name] || {}).injuredUntil || 0) > (g.clock || 0));
    const near = [...map.walkers.values()].filter(idle).map(w => [Math.hypot(w.x - G.mid[0], w.y - G.mid[1]), w]).filter(q => q[0] < YB.reach).sort((a, b) => a[0] - b[0]).slice(0, YB.crowd);
    for (const [, w] of near){ if (!spots.length) break; spots.sort((a, b) => Math.hypot(a[0] - w.x, a[1] - w.y) - Math.hypot(b[0] - w.x, b[1] - w.y)); const at = spots.shift(), P = map.route(w, at[0], at[1]); if (!P || !P.length || P.some(q => q[0] === 'stairs')) continue;
      map.leavePrep(w); w.yb = true; w.path = null; this.crowd.push({w, q: [['way', P, YB.walk], ['face', {w: {x: G.mid[0], y: G.mid[1]}}], ['do', 'look', 1e9]], cheer: 0}); } }
  /* a word between the two of them, over their heads as any talk in the hall is */
  words(kind, wait){ const L = boutSay(kind, this.seed >>> 9), B = this.map.bubbles, a = this.rec.w.id, b = this.foe.w.id; this.map.bubbles = B.filter(q => q.id !== a && q.id !== b).concat([{id: a, text: L[0], t: -wait}, {id: b, text: L[1], t: -wait - 1.3 - L[0].length*.035}]); }
  /* one step of somebody's script; true when they have nothing left to do */
  act(a, dt){ const w = a.w; w.px = w.x; w.py = w.y; const s = a.q[0]; if (!s){ if (w.anim.work !== 'talk' && w.anim.work !== 'sit') w.anim.work = null; return true; }
    if (s[0] === 'way' || s[0] === 'go'){ w.anim.work = null; const P = s[0] === 'way' ? s[1] : (s.P || (s.P = findPath({W: this.G.W, H: this.G.H, tiles: this.G.tiles, block: this.G.block}, w.x, w.y, s[1][0], s[1][1], {}) || [s[1]]));
      /* held up by somebody who does not give way: through them after a second, as any walker of the hall's crowd is (view/crowd.js) */
      if (P.length){ const l = Math.hypot(P[0][0] - w.x, P[0][1] - w.y); if (s.n !== P.length || l < s.l - .1){ s.n = P.length; s.l = l; s.w = 0; } else if ((s.w = (s.w || 0) + dt) > 1){ w._thru = 1; s.w = 0; } }
      let left = s[2]*dt; while (left > 0 && P.length){ const dx = P[0][0] - w.x, dy = P[0][1] - w.y, l = Math.hypot(dx, dy); if (l <= left){ w.x = P[0][0]; w.y = P[0][1]; P.shift(); left -= l; } else { w.x += dx/l*left; w.y += dy/l*left; left = 0; } if (l > .02) w.facing = dx - dy >= 0 ? 1 : -1; }
      w.anim.walk += dt; if (!P.length) a.q.shift(); }
    else if (s[0] === 'face'){ const o = s[1].w; w.facing = (o.x - w.x) - (o.y - w.y) >= 0 ? 1 : -1; a.q.shift(); }
    else { w.anim.work = s[1]; s[2] -= dt; if (s[2] <= 0){ a.q.shift(); w.anim.work = null; } }
    return !a.q.length; }
  tick(g, dt, fdt, onStep){ const R = this.run; this.t += dt; this.look(dt);
    for (const a of this.crowd) this.act(a, dt);
    if (this.phase === 'gather' || this.phase === 'greet'){ if (this.skipping){ this.phase = 'fight'; for (const a of this.acts) a.q = []; }
      else { const L = this.acts.map(a => this.act(a, dt)); if (L.every(Boolean)){ if (this.phase === 'gather'){ this.phase = 'greet'; this.greet(); if (this.how.greet !== 0) this.words('open', 0); } else { this.phase = 'fight'; this.t = 0; } }
        else if (this.phase === 'gather' && this.t > YB.late) for (const a of this.acts) if (a.q.length > 1 || a.q[0] && a.q[0][0] === 'way') a.q = [['go', a.home, YB.jog*1.6]]; } }
    if (this.phase === 'fight'){ if (this.skipping){ const t0 = performance.now(); while (!boutOver(R) && performance.now() - t0 < YB.slice) sceneStep(R); }
      else { this.ft += fdt; for (let n = 0; R.t < this.ft && !boutOver(R) && n < 40; n++){ sceneStep(R); if (onStep) onStep(R); } }
      for (const c of this.crowd) if (c.q.length === 1){ const hit = !this.skipping && R.events.some(e => e.type === 'dmg' && e.crit); c.q[0][1] = hit ? 'cheer' : c.cheer > 0 ? c.q[0][1] : 'look'; c.cheer = hit ? 1.2 : c.cheer - dt; }
      if (boutOver(R)){ this.seen = whatWasSeen(R); this.p.seen = true; this.phase = 'part'; this.t = 0; this.leave2(); noteBout(g, this.p, this.S, this.seen); this.words(this.seen.stood, 3.2); for (const c of this.crowd) if (c.q.length === 1) c.q[0][1] = 'cheer'; } }
    else if (this.phase === 'part'){ for (const a of this.acts) this.act(a, dt); if (this.t > 2.4) for (const c of this.crowd) if (c.q.length === 1 && c.q[0][1] === 'cheer') c.q[0][1] = 'look'; } }
  /* the picture eases after the middle of them, until he drags it somewhere himself */
  look(dt){ const {map, acts} = this, C = map.cam; if (this.own || this.at && Math.hypot(C[0] - this.at[0], C[1] - this.at[1]) > .01){ this.own = true; return; }
    if (this.phase !== 'gather'){ const k = Math.min(1, dt*1.2), P = acts.map(a => this.phase === 'fight' && Number.isFinite(a.u.x) ? a.u : a.w), m = [0, 1].map(i => P.reduce((n, q) => n + (i ? q.y : q.x), 0)/P.length); map.cam = [C[0] + (m[0] - C[0])*k, C[1] + (m[1] - C[1])*k]; }
    this.at = map.cam.slice(); }
  skip(){ this.skipping = true; }
  /* whoever of ours is in it stays till it is over (main.js: not called out of the gate in the middle of a bout) */
  holds(n){ return this.acts.some(a => !a.rec && a.u.name === n); }
  /* the hall's view with the bout on it: while they fight, the two of them as the fight has them */
  lay(hv){ const R = this.run, W = new Set(this.acts.map(a => a.w)), others = hv.heroes.filter(w => !W.has(w));
    if (this.phase !== 'fight'){ for (const a of this.acts){ a.w.nameTag = true; } return Object.assign(hv, {heroes: others.concat(this.acts.map(a => a.w))}); }
    for (const {u, w} of this.acts){ u.nameTag = true; if (Number.isFinite(u.x)){ w.x = w.px = u.x; w.y = w.py = u.y; } }
    return Object.assign(hv, {siege: R, fight: R, heroes: others.concat(R.heroes), foes: R.foes, zones: R.zones, shots: hv.shots.concat(R.shots), bubbles: hv.bubbles.concat(R.bubbles), drops: R.drops, inFight: R.inFight, tac: R.tac, t: R.t, tick: R.tick}); }
  /* over: everyone back to their day from where they stand. The recruit you hired is one of the hall's at once (sim/hall.js
     hire puts them on the roster; this is the walker they are already), else they walk back to the tavern */
  end(hired){ const {map} = this; for (const a of [...this.acts, ...this.crowd]){ const w = a.w; w.yb = false; w.job = null; w.t = 0; w.path = null; w.anim.work = null; w.wait = Math.random(); }
    const w = this.rec.w; w.recruit = false; if (hired){ w.id = 'h_' + this.p.name; map.walkers.set(this.p.name, w); return; }
    const T = map.L.rooms.tavern, at = T && T.tier > 0 ? map.spot('tavern') : null, P = at && map.route(w, at[0], at[1]); if (P && P.length) map.goer = {w, q: [['way', P, YB.walk], ['do', 'sipsit', 1e9]], t: 0}; }
}
/* the recruit nobody took on walks back; gone once out of the picture (or sat in the tavern when it is next looked away from) */
export function goerTick(map, dt){ const a = map.goer; if (!a) return; a.t += dt; YardBout.prototype.act.call({G: {W: map.L.d.W, H: map.L.d.H, tiles: map.L.d.tiles, block: map.L.d.block}}, a, dt); if (a.t > 1.5 && !inPicture(map.cam, map.vw || 400, map.vh || 800)(a.w.x, a.w.y) || a.t > YB.off) map.goer = null; }

/* The lifting bridge (Sallowbar's king's bar, the new places on today's map; world-growth/new-places.md): a river bridge
   whose deck is wound up on its balance beams to let an ore barge by, then let down again. View only: nothing in the sim
   knows of it, nothing is kept, and it moves only while the town is looked at. At rest it is the town's ordinary bridge
   (view/citymap.js buildBridges: its deck in the ground, its parapets) with the frame over it.

     down    the way is open; the next barge is a minute or two off, sooner while a hero winds the bar
     clear   the barge is near: nobody more steps on, whoever is on the bridge walks off
     up      the leaf rises (LIFT_N drawings), the barge goes under, then it comes down

   Nobody is ever on it while it moves, a barge never touches it (it lies to above the bridge until the leaf is up), and
   whoever comes to it meanwhile waits on the bank. Its pictures are painted a slice at a time before they are wanted. */
import { art, artSteps, artReady } from './propart.js';
import { LIFT_N } from './more/places.js';
import { groundChunk, chunkBox } from './ground.js';
import { faced } from '../world/catalogue.js';
import { T } from '../sim/dungeon.js';

export const LIFT = {first: 25, every: [70, 130], sooner: 12, speed: 1.6, rise: 4.2, call: 13, stop: 7, past: 5};
const boatV = k => faced(k % 3, 2);      // (bows on to the way it goes, down the river)
const BL = 6, BW = 3, CUDDY = 11;      // the barge's length and breadth in cells, its deck's height

/* the forward hand's long pole, feeling for the bar */
const pole = (g, x, y, e) => { g.fillStyle = '#5a3e24'; for (let i = 0; i < 15; i++) g.fillRect(x + e.facing*4 + Math.round(e.facing*(i - 5)*.45), y - 24 + i*2, 1, 2); };

export class LiftBridge {
  constructor(city, br){ this.c = city; this.b = br; this.k = 0; this.v = 0; this.st = 'down'; this.t = LIFT.first; this.barge = null; this.n = 0;
    const d = city.L.d, mid = br.x + br.w/2; let y0 = br.y - 2, y1 = br.y + br.h + 1; const wet = y => y >= 0 && y < d.H && d.tiles[y*d.W + Math.floor(mid)] === T.WATER;
    while (wet(y0 - 1)) y0--; while (wet(y1 + 1)) y1++;
    this.run = [y0 - BL, y1 + BL]; this.bx = br.x + br.w - BW - .35;      // (it keeps to the side the leaf's lip rises from)
    this.need = [['px_liftlintel', 0]]; for (let v = 0; v <= LIFT_N; v++) this.need.push(['px_liftbeam', v]); for (let v = 1; v < LIFT_N; v++) this.need.push(['px_liftleaf', v]); this.need.push(['px_liftleafup', LIFT_N], ['px_barge', boatV(0)], ['px_barge', boatV(1)], ['px_barge', boatV(2)]); }
  /* the bridge's own cells, parapets and all */
  on(x, y){ const b = this.b; return x > b.x - .1 && x < b.x + b.w + .1 && y > b.y - 1 && y < b.y + b.h + 1; }
  /* every picture it moves through, painted a little at a time; true once they are all there */
  warm(ms){ const t0 = performance.now(); while (performance.now() - t0 < ms){ if (!this._gen){ while (this.need.length && artReady(...this.need[0])) this.need.shift(); if (!this.need.length) return true; this._gen = artSteps(...this.need[0]); }
      if (this._gen.next().done){ this._gen = null; this.need.shift(); } } return !this.need.length && !this._gen; }
  /* the pictures are let go of with the rest when memory is short: ask for them again before the next barge */
  recheck(){ this.need = []; if (!artReady('px_liftleafup', LIFT_N) || !artReady('px_barge', boatV(this.n))) this.need.push(['px_liftleafup', LIFT_N], ['px_barge', boatV(this.n)]);
    for (let v = 0; v <= LIFT_N; v++){ if (!artReady('px_liftbeam', v)) this.need.push(['px_liftbeam', v]); if (v && v < LIFT_N && !artReady('px_liftleaf', v)) this.need.push(['px_liftleaf', v]); } if (!artReady('px_liftlintel', 0)) this.need.push(['px_liftlintel', 0]); }
  tick(dt){ const b = this.b, B = this.barge; if (!(dt > 0)) return; dt = Math.min(dt, .25);
    const wound = this.c.stage && [...this.c.stage.acts.values()].some(A => !A.over && !A.dead && /^barw/.test(A.q.kind || A.q.id || ''));
    if (!B){ this.t -= dt; if (wound && this.t > LIFT.sooner) this.t = LIFT.sooner; if (this.t <= 8 && this.t + dt > 8) this.recheck();
      if (this.t <= 0 && !this.need.length && !this._gen) this.barge = {y: this.run[0], k: this.n++ % 3, sp: LIFT.speed}; return this.hold(); }
    const front = B.y + BL, gap = b.y - 1 - front, aft = B.y - (b.y + b.h + 1);
    if (this.st === 'down' && gap < LIFT.call && gap > 0 && ![...this.c.walkers.values()].some(w => w.leave)) this.st = 'clear';
    this.hold();      // (first, or whoever tries a step from the bank reads as on it and the leaf never lifts)
    if (this.st === 'clear' && ![...this.c.walkers.values()].some(w => !w.away && this.on(w.x, w.y))) this.st = 'up';
    if (this.st === 'up') this.k = Math.min(1, this.k + dt/LIFT.rise);
    if (this.st === 'up' && aft > LIFT.past) this.st = 'fall';
    if (this.st === 'fall'){ this.k = Math.max(0, this.k - dt/LIFT.rise); if (!this.k) this.st = 'down'; }
    const stop = this.k < 1 && gap < LIFT.stop && gap > -.5, want = stop ? Math.max(0, Math.min(1, (gap - 1.2)/4))*LIFT.speed : LIFT.speed;      // (it eases to a stand well short of a leaf not yet up)
    B.sp += (want - B.sp)*Math.min(1, dt*1.2); if (stop && gap < 1.6) B.sp = Math.min(B.sp, .02); B.y += B.sp*dt;
    if (B.y > this.run[1]){ this.barge = null; this.t = LIFT.every[0] + Math.random()*(LIFT.every[1] - LIFT.every[0]); }
    const s = this.k*this.k*(3 - 2*this.k); this.v = Math.round(s*LIFT_N); }
  /* nobody steps on while it is called or moving: they stand on the bank until it is down */
  hold(){ if (this.st === 'down') return;
    for (const w of this.c.walkers.values()){ if (w.away || w.temp === 'barge' || !this.on(w.x, w.y) || this.on(w.px, w.py)) continue; w.x = w.px; w.y = w.py; w._stk = 0; if (!w.leave) w.wait = Math.max(w.wait || 0, .3); } }
  /* the river under the lifted leaf: the same ground with the deck's cells water, painted once */
  water(){ if (this._wet) return this._wet; const d = this.c.L.d, b = this.b, d2 = Object.assign(Object.create(Object.getPrototypeOf(d)), d, {tiles: d.tiles.slice(), fk: d.fk.slice()});
    for (let y = b.y - 1; y <= b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) d2.tiles[y*d.W + x] = T.WATER;
    const n = Math.max(b.w, b.h + 2) + 1, [u0, v0, u1, v1] = chunkBox(b.x, b.y - 1, n), src = groundChunk(d2, b.x, b.y - 1, n, u0, v0, u1 - u0, v1 - v0, 'lift'); if (!src) return null;
    const cv = this._cv || (this._cv = document.createElement('canvas')); cv.width = u1 - u0; cv.height = v1 - v0; const g = cv.getContext('2d'), P = (x, y) => [(x - y)*16 - u0, (x + y)*8 - v0];
    g.drawImage(src, 0, 0); g.globalCompositeOperation = 'destination-in'; g.beginPath(); [[b.x, b.y - 1], [b.x + b.w, b.y - 1], [b.x + b.w, b.y + b.h + 1], [b.x, b.y + b.h + 1]].forEach((q, i) => { const [x, y] = P(...q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill();
    return this._wet = {cv, u0, v0}; }
  /* what the town draws of it: its pieces and the barge into buildings, the river and the wake onto the ground, the crew
     among the people; hides(o): a parapet piece over the water, not drawn while the leaf is off its bearings */
  hides(o){ return this.v > 0 && o.type === 'bridgewall' && o.x >= this.b.x && o.x < this.b.x + this.b.w; }
  view(buildings, ground, heroes){ const c = this.c, b = this.b, v = this.v; if (!c.inWinRect(b.x - 3, b.y - 2, b.w + 4, b.h + 4, 6)){ if (this.barge) this.boat(buildings, ground, heroes); return; }
    if (this.need.length || this._gen) this.warm(2);
    const put = (type, lk, x, y) => { if (artReady(type, lk)) buildings.push({x, y, B: art(type, lk), a: 1, birds: 0, nofade: true}); };
    put('px_liftlintel', 0, b.x - 1, b.y - 1); put('px_liftbeam', v, b.x - 3, b.y - 1); put('px_liftbeam', v, b.x - 3, b.y + b.h);
    if (v){ const W = this.water(); if (W) ground.push((g, now, H) => { const [x, y] = H.S(0, 0); g.drawImage(W.cv, Math.round(x + W.u0), Math.round(y + W.v0)); });
      put(v < LIFT_N ? 'px_liftleaf' : 'px_liftleafup', v, b.x, b.y); }
    if (this.barge) this.boat(buildings, ground, heroes); }
  boat(buildings, ground, heroes){ const B = this.barge, c = this.c, x = this.bx; if (!c.inWinRect(x, B.y, BW, BL, 4) || !artReady('px_barge', boatV(B.k))) return;
    const A = art('px_barge', boatV(B.k)); buildings.push({x, y: B.y, B: A, a: 1, birds: 0, nofade: true});
    // the wake: a bow wave folding back either side and the wash astern, a few short pale strokes on the water
    ground.push((g, now, H) => { const k = Math.min(1, B.sp/LIFT.speed), S = H.S; if (k < .1) return; g.save(); g.fillStyle = '#cfe0e4';
      for (let i = 0; i < 7; i++){ const t = (now*.55 + i/7) % 1, y = B.y + BL - .5 - t*BL*1.15, w = .25 + t*.55; for (const s of [-1, 1]){ const [px, py] = S(x + BW/2 + s*(BW*.42 + w), y); g.globalAlpha = .5*k*(1 - t); g.fillRect(Math.round(px) - 3, Math.round(py), 6 - Math.round(t*3), 1); } }
      for (let i = 0; i < 8; i++){ const t = (now*.4 + i*.37) % 1, [px, py] = S(x + BW/2 + ((i*29 % 13)/13 - .5)*1.7, B.y - .2 - t*2.6); g.globalAlpha = .45*k*(1 - t); g.fillRect(Math.round(px) - 4, Math.round(py), 8 - Math.round(t*4), 1); } g.restore(); });
    // the crew: one at the tiller, one forward with the pole
    if (!this.crew){ const mk = (id, look, hold) => Object.assign(c.walker(id, '', [look], 0, 0, {temp: 'barge', extra: true, person: true}), {wait: 1e9, hold}); this.crew = [mk('barge_a', 'tf_man_c', null), mk('barge_b', 'tf_farmer', pole)]; }
    [[x + 1.5, B.y + .55], [x + 1.95, B.y + 5.05]].forEach(([wx, wy], i) => { const w = this.crew[i]; w.px = w.x = wx; w.py = w.y = wy; w.lift = CUDDY; w.facing = -1; w.dk = i ? .9 : -.2; heroes.push(w); }); }
}

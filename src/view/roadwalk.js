/* Walk with them (28 Dec, the owner: "i want the game to feel ALIVE. instead of just the heroes marching place to place"):
   the Company on the road between two places, seen as it goes. The road is laid by view/roadstrip.js from the journey the
   sim keeps (g.realm.trip); where they are on it is read from the clock, so watching changes nothing and leaving loses
   nothing. They walk in their file (view/companyfile.js: the mule, the wagon, the coach), each at a pace of their own,
   stop to look at something and catch up, talk when somebody is beside them; carters, farm folk, pilgrims and the watch
   come the other way by the hour. What happens on the way and is no fight is met where it stands: its own scene
   (sim/events.js stageScenes, settled as the Company set out) played on this road by the scene engine, in step with the
   clock. Fights still take over as they always have (main.js roadFight). View only: nothing here writes to the guild. */
import { legOf, cellAt, layRoad, stretchOf, areaOf, nowOf, ROADSTRIP } from './roadstrip.js';
import { MORE, often, saySet, fieldWork } from './roadchange.js';
import { guildPole, heraldryOf, heraldryKey } from './bannerart.js';
import { guildCols } from '../sim/livery.js';
import { recallSay } from '../sim/roadword.js';
import { newScene, sceneStep, DT } from '../sim/run.js';
import { openGap, gapView } from '../sim/narrows.js';
import { partyAt } from '../sim/trip.js';
import { goodsOf, squadById, squadTalk } from './squadwalk.js';
import { movedFrac } from '../sim/company.js';
import { partyOf, charterOf } from '../sim/placescenes.js';
import { roadY, STREAMS } from '../world/streams.js';
import { as3d, inside3d } from '../world/catalogue.js';
import { art, cartArt, coachArt } from './propart.js';
import { SEASON } from '../world/rules.js';
import { fileOf } from './companyfile.js';
import { gearLayers } from './gearart.js';
import { rideFrame } from './sceneride.js';
import { crossStage } from './crossart.js';
import { markTravel } from './travelkit.js';
import { squiresFor } from './squireview.js';
import { heroExchange } from '../sim/chitchat.js';
import { lifeTalk } from './lifetalk.js';
import { lineTime, spell } from './chatter.js';
import { isTrue } from '../sim/talktruth.js';
import { hashSeed, rng } from '../sim/rng.js';
import { folkLook, northLook } from './folklook.js';
import { meetWay, wait, meetStep, meetAfter } from './roadmeet.js';
import { OnWay } from './onwayview.js';
import { paintHorse } from './loads.js';

/* a walker's most over the pace of the file, how far ahead the camera looks, a drag's hold (s), the mean seconds between
   two talks and between two travellers met, and the most of them about at once */
export const ROADWALK = {catch: 1.75, ahead: 2.4, hand: 9, talk: 26, meet: 17, met: 7, act: 11, wait: 9};
const PACE = 1.5, HOUR = 75, DAY = 1800, SEC = ROADSTRIP.sec;
/* each one's place in the file: cells behind the one in front of all, and off the middle of the road */
const FILE = [[0, 0], [2.3, -.6], [2.9, .6], [5.6, -.4], [6.3, .7], [9.2, -.5], [9.8, .6], [12.2, -.1]];      /* (a name's width apart across the screen, so nobody walks behind another's name) */
/* who is met on the road, by what the country is and the hour: how many, what they bring */
const FOLK = {
  carter: {role: 'carter', cart: true, from: 6, to: 19, w: 3}, farm: {role: 'farmer', n: [1, 2], hold: 'sack', from: 5, to: 19, w: 3, on: 'farm|wood|hills'}, pedlar: {role: 'trader', hold: 'sack', from: 7, to: 19, w: 2},
  pilgrims: {role: 'priest', n: [2, 3], from: 6, to: 19, w: 1.4}, watch: {role: 'guard', n: [2, 2], from: 0, to: 24, w: 1.4}, groom: {role: 'ostler', horse: true, from: 6, to: 20, w: 1.8}, family: {role: 'farmer', n: [1, 1], child: true, from: 8, to: 18, w: 1.6, on: 'farm|wood'},
  miner: {role: 'miner', n: [1, 3], from: 5, to: 20, w: 3, on: 'ash|peaks|hills'}, fen: {role: 'fisher', n: [1, 2], hold: 'haul', from: 4, to: 20, w: 3, on: 'marsh'}, player: {role: 'player', from: 9, to: 21, w: .8}, scholar: {role: 'scholar', from: 9, to: 18, w: .7}};
/* at work beside the road by day, by the stretch */
const FIELD = {farm: [['farmer', 'scatter'], ['farmer', 'chop']], woods: [['porter', 'chop']], fen: [['fisher', 'fish']]};
const smooth = (a, b, k) => a + (b - a)*Math.min(1, k);
const unit = (id, look, extra) => Object.assign({id, name: '', extra: true, person: true, layers: [look], cls: 'knight', gear: {}, x: 0, y: 0, px: 0, py: 0, alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0, cast: 0}}, extra);
/* a scene's people as they are drawn: nobody still to come, and a cart as the carts of the road are */
const shown = sr => sr.npcs.filter(w => !w.hidden).map(w => { if (w.cartV == null) return w; const c = w.cv || (w.cv = {id: w.id + '_c', name: '', cart: true, alive: true, extra: true, odo: 0, anim: {walk: 0}, _dir: 0, art: (dr, fr) => cartArt(w.cartV, dr, fr)});
  const dx = w.x - w.px; if (c.at) c.odo += Math.hypot(w.x - c.at[0], w.y - c.at[1]); c.at = [w.x, w.y]; if (Math.abs(dx) > .002) c._dir = dx < 0 ? 2 : 0; c.x = w.x; c.y = w.y; c.px = w.px; c.py = w.py; return c; });
/* where the Company stands at a meeting: side by side as the screen has it (x - y across, x + y down), one a little nearer
   than the next, a body and a name's width apart, so nobody hides another and no name lies on a face or another name */
export const SPREAD = [[16, 5], [-16, -6], [48, -6], [-48, 5], [0, 42], [-32, 42]].map(([sx, sy]) => [(sx/16 + sy/8)/2, (sy/8 - sx/16)/2]);
const HANDS = ['tf_man_a', 'tf_woman_a', 'tf_man_b', 'tf_woman_c', 'tf_man_c', 'tf_woman_b'];
const lookFor = (id, role, north) => { const p = {id, role, name: ''}, L = folkLook(p); return north ? northLook(p, L) : L; };
const dirOf = (dx, dy) => Math.abs(dx) >= Math.abs(dy) ? dx >= 0 ? 0 : 2 : dy >= 0 ? 1 : 3;

export class RoadWalk {
  constructor(){ this.clear(); }
  clear(){ this.key = null; this.R = null; this.G = null; this.run = null; this.scenes = new Map(); this.folk = []; this.left = []; this.bubbles = []; this.tq = []; this.cam = null; this.lean = null; this.hand = 0; this.x = null; this.playing = null; this._squires = null; this.told = new Set(); this.hauled = null; this.ow = new OnWay(this, unit); }
  /* the Company's journey as it stands: the frame's base run, or null when there is no road to walk (a boat, a camp, a stay) */
  sync(g){ const T = g && g.realm && g.realm.trip, A = T && (T.phase === 'out' || T.phase === 'back') ? partyAt(g) : null; if (!A || A.mode !== 'foot' && A.mode !== 'coach'){ if (this.run) this.clear(); return null; }
    const M0 = movedFrac(T, g.clock), G0 = this.G, span = Math.max(1, T.end - T.start), halts = (T.events || []).reduce((s, e) => s + (e.halt || 0), 0), moved = M0*Math.max(1, span - halts), G = legOf(T, moved); if (!G){ if (this.run) this.clear(); return null; }
    if (G.key !== this.key){ this.clear(); this.key = G.key; }
    if (g.squad != null && this.T && this.T !== T) this.men = null;      /* (their run is told of a little after they set out for home: the hurt are laid on the litter then) */
    this.G = G; this.T = T; this.cols = guildCols(g); this.hdry = heraldryOf(g); this.flag = heraldryKey(g) + this.cols.join(''); const met = new Set((T.events || []).filter(e => e.done)); this.target = cellAt(G, moved, met); if (G0 !== G && this.x == null || Math.abs(this.target - (this.x == null ? this.target : this.x)) > 70){ this.x = this.target; this.folk = []; this.men = null; }
    this.lay(g, T, G); for (const [e, q] of this.scenes) if (e.scene.o !== q.o && !e.done){ try { const V = q.sr.d.vobjs; q.sr = newScene(Object.assign({}, e.scene.o, {area: areaOf(this.R, q.S), knot: SPREAD})); q.sr.d.vobjs = V; markTravel(q.sr, true); } catch (err){ /* as it was laid */ } q.o = e.scene.o; }      /* (his word on what is ahead, sim/roadword.js: the same ground, other business) */
    return this.run; }
  /* the road under them, laid again from where they are before they come to its end: the same country, so nothing moves */
  lay(g, T, G){ const n = Math.floor(this.x/SEC), R = this.R, end = R && (R.n0 + R.n)*SEC; if (R && this.men && this.x < end - (R.n >= ROADSTRIP.n ? 60 : 0) && this.x >= R.n0*SEC) return;
    let a = n - 1; { const p = stretchOf(g, T, G, a), c = stretchOf(g, T, G, n); if (STREAMS[p.map] && (STREAMS[c.map] || STREAMS[stretchOf(g, T, G, n + 1).map])) a = n; }
    let N = layRoad(g, T, G, a); if ((N.n0 + N.n)*SEC <= this.x) N = layRoad(g, T, G, n); this.R = N; this.dip = R ? 1 : 0; this.laid = (this.laid || 0) + 1;
    const d = N.d, names = (T.party || []).concat((T.carry || []).filter(x => !(T.party || []).includes(x))); this.scenes = new Map();
    for (const S of N.secs) if (S.e){ let sr = null; try { sr = newScene(Object.assign({}, S.e.scene.o, {area: areaOf(N, S), knot: SPREAD})); } catch (err){ sr = null; } if (!sr) continue; if (S.e.done && !S.e.turnBack) openGap(sr.d); d.props.push(...sr.d.props); d.vobjs.push(...(sr.d.vobjs || [])); markTravel(sr, true); meetWay(S.e, sr, S, d, x => this.road(x)); this.scenes.set(S.e, {sr, S, o: S.e.scene.o}); }
    const F = this.F = fileOf(g), was = this.run, C = this.run = newScene({id: 'road', spec: {beats: {any: []}}, seed: hashSeed('roadwalk', G.key), area: Object.assign(Object.create(d), {vobjs: [], props: d.props}), party: partyOf(g, names), level: 1, land: {}, charter: charterOf(g)});
    C.d = d; markTravel(C, true); C.bubbles = this.bubbles; const x0 = this.x - N.n0*SEC, order = [...F.fighters, ...F.bed]; this.men = order.map(nm => C.heroes.find(h => h.name === nm)).filter(Boolean); if (!this.men.length) this.men = C.heroes.slice();
    this.men.forEach((h, i) => { const q = FILE[i % FILE.length], o = was && was.heroes.find(z => z.name === h.name); h.slot = q; h.k = hashSeed(h.name, 'pace') % 100/100; h.nameTag = true; h.hurt = (T.carry || []).includes(h.name) && F.bed.includes(h.name); if (h.hurt && h.gear) { const A = gearLayers(h); h.layers = Object.assign(A.filter(n => !/^h[cow]_/.test(n)), {build: A.build, brute: A.brute}); }      /* (lying hurt: their arms are packed) */
      if (o && o.x != null && this.shift != null){ h.x = o.x + this.shift - N.n0*SEC; h.y = o.y; } else { h.x = x0 - q[0]; h.y = this.road(h.x) + q[1]; } h.px = h.x; h.py = h.y; h.act = null; });
    if (F.tier < 2) this.litters(x0);
    for (const u of this.folk) for (const m of u.men){ m.x += (this.shift || 0) - N.n0*SEC; m.px = m.x; } for (const q of this.left){ const dx = (this.shift || 0) - N.n0*SEC; q.w.x += dx; q.w.px = q.w.x; q.home[0] += dx; } this.shift = N.n0*SEC; if (this.cam) this.cam = null; this.ow.lay(g); this.build(d); this.fields(g, N);
    this.cartAt = null; }
  road(x){ return roadY(this.R.d.line, x); }
  /* the 3D things along it, painted as a scene's are */
  build(d){ d._r3 = as3d(d.props, () => true).concat(inside3d(d.props, (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1)); this.things = d.objs.filter(o => !o.low && !o.live).concat(d._r3, d.vobjs, d.dress); this.built = new Map(); }
  /* what is within sight, painted only as they come to it */
  near(x){ const out = []; for (const o of this.things){ if (Math.abs(o.x - x) > 30) continue; let b = this.built.get(o); if (!b || b.se !== SEASON.now || b.v !== o.v || o.guild && b.flag !== this.flag){ b = {type: o.type, v: o.v, x: o.x, y: o.y, B: art(o.type, o.v, null, SEASON.now), a: 1, birds: 0, baked: !o.from, se: SEASON.now, flag: this.flag}; if (o.guild) b.B = guildPole(b.B, this.hdry, this.cols); this.built.set(o, b); } b.a = 1; out.push(b); }
    if (this.built.size > 400) for (const [o] of this.built) if (Math.abs(o.x - x) > 70) this.built.delete(o); return out; }
  /* who is about at a set beside the road: what came of something settled here before (roadstrip.js MARKS), or what the
     season, the times and the guild's works have brought (roadchange.js SETS) */
  marked(g, S, north){ const M = S.set, q = S.seen; if (!q) return; const had = []; M.who.forEach(([role, work, kid, at], k) => { const id = `${M.id}_${k}`; let L = M.k === 'mend' ? ['tf_man_d', 'tf_man_a'][k] : lookFor(id + role + M.seed, kid || role, north); if (role !== 'guard') for (let t = 0; t < HANDS.length && had.includes(String(L)); t++){ L = HANDS[(M.seed + k + t) % HANDS.length]; if (north) L = northLook({id, role, name: ''}, L); } had.push(String(L));      /* (no two alike side by side, but in a uniform) */
    const u = unit(id, L, kid ? {small: true} : null); u.x = u.px = S.x0 + q.x - q.w/2 + (at != null ? at*q.w : (k + .7)*q.w/(M.who.length + .4)); u.y = u.py = q.y; u.facing = k ? -1 : 1; u.anim.work = work; u.work0 = work; u.ph = k*7; this.still.push(u); }); }
  /* somebody has something to say of it as they come up to it: once a pass */
  recall(g){ const X = this.x, S = this.R.secs.find(q => q.set && q.seen && q.x0 != null && Math.abs(this.R.n0*SEC + q.x0 + q.seen.x - X - 3) < 1.5); if (!S || this.said === S.set.id || this.playing || this.tq.length) return; this.said = S.set.id; const C = S.set.change; if (C && (this.told.has(S.set.k) || S.set.seed % 5 > 2 || S.set.who.length && !this.showStill)) return; const L = this.men.filter(h => !h.hurt); if (L.length < 2 || this.G.mode === 'coach') return;
    const P = C ? saySet(S.set.k, S.set.seed) : recallSay(S.mark), i = C ? S.set.seed >>> 3 : S.mark.day; if (!P) return; if (C) this.told.add(S.set.k); let at = 0; this.tq = P.map((text, k) => { const q = {name: L[(i + k % 2) % L.length].name, text, at}; at += lineTime(text); return q; }); }
  /* people at their work in the fields and the woods beside the road, the same for a stretch as long as it is day */
  fields(g, N){ this.still = []; const north = N.d.region === 'frostspine'; for (const S of N.secs){ if (S.e) continue; if (S.set && S.seen){ this.marked(g, S, north); continue; } const L = fieldWork(S.map, nowOf(g, this.T).month) || FIELD[S.map]; if (!L || !L.length) continue; const r = rng(hashSeed('field', S.seed)); if (r() > .75) continue; const [role, work] = L[Math.floor(r()*L.length)], n = 1 + Math.floor(r()*2);
      for (let k = 0; k < n; k++) for (let t = 0; t < 14; t++){ const x = S.x0 + 5 + r()*36, y = this.road(x) + (r() < .6 ? -1 : 1)*(3.4 + r()*4), i = Math.floor(y)*N.d.W + Math.floor(x); if (y < 2 || y > 29 || N.d.tiles[i] !== 1 || N.d.block[i] || N.d.road[i] || N.d.props.some(p => Math.hypot(p.x - x, p.y - y) < .8)) continue;
        const id = `rf${S.n}_${k}`, u = unit(id, lookFor(id + S.seed, role, north)); u.x = u.px = x; u.y = u.py = y; u.facing = r() < .5 ? 1 : -1; u.anim.work = work; u.work0 = work; u.ph = r()*20; this.still.push(u); break; } } }

  tick(g, dt){ const run = this.run; if (!run || !this.R) return; const now = g.clock || 0, dc = this.last == null ? 0 : Math.max(0, Math.min(6, now - this.last)); this.last = now; const s = dc/PACE; this.t = (this.t || 0) + s; this.dip = Math.max(0, (this.dip || 0) - dt*1.6);
    const X0 = this.shift, v = this.G.v*PACE; this.play(g, now); const P = this.playing;
    if (P && !P.over) this.x = this.target;      // (what happens holds them: its own scene walks them through its stretch)
    else if (!(this.ow.hold && this.target - this.x < ROADWALK.wait)){ const gap = this.target - this.x; this.x += Math.max(0, Math.min(gap, Math.max(dc*this.G.v*(gap > 6 ? 1.5 : gap > 1.5 ? 1.18 : 1), gap > 25 ? gap*s : 0))); }
    this.haul(g, s); if (s > 0){ this.ow.step(g, s, v); this.move(s, v); this.travellers(g, s, v); this.others(s); this.talk(g, s); this.look(s); }
    this.frameCam(dt); }
  /* what happens on the way, played where it stands in step with the clock (main.js sceneView does the same for a fight) */
  play(g, now){ let P = null; const done = q => { const at = [...q.sr.heroes, ...q.sr.npcs].map(u => [u, u.x, u.y]); for (let n = 0; !q.sr.result && n < 400; n++) sceneStep(q.sr); for (const [u, x, y] of at){ u.x = u.px = x; u.y = u.py = y; } q.over = true; const M = meetAfter(q.sr); this.folk.push(...M.folk); this.left.push(...M.stay);      /* (whatever is left of the walk off is not skipped: they go on from where they are) */
      for (const h of this.men){ const z = q.sr.heroes.find(u => u.name === h.name); if (z){ h.x = h.px = z.x; h.y = h.py = z.y; } } };
    for (const [e, q] of this.scenes) if (e.firedAt != null && now >= e.firedAt && !q.over && !e.scene.fought){ if (now < e.firedAt + e.scene.time + .5){ P = q; q.e = e; } else if (q.e){ done(q); } } this.playing = P; if (!P) return;
    const want = Math.floor((now - P.e.firedAt)/DT); for (let n = 0; P.sr.tick < want && !P.sr.result && n < 4000; n++){ meetStep(P.sr); sceneStep(P.sr); }
    if (P.sr.result && (P.sr.ride !== 'coach' || !P.ride || P.ride.aboard)){ done(P); this.playing = null; } }
  /* each of them in their file: their own drift, a stop to look at something, a few quicker steps to catch up */
  move(s, v){ const F = this.F, X = this.x - this.shift, ride = this.G.mode === 'coach' || F.tier === 3;
    { const cx = X - (F.tier === 2 && !ride ? 2.2 : F.tier === 1 && !ride ? 2 + this.men.reduce((s, h) => Math.max(s, h.slot ? h.slot[0] : 0), 0) : 0), c = this.cart || (this.cart = {id: 'mount', name: '', cart: true, alive: true, odo: 0, anim: {walk: 0}, _dir: 0, x: cx, y: this.road(cx)}); c.px = c.x; c.py = c.y; const y1 = this.road(cx) + (F.tier === 1 && !ride ? .5 : 0); c.odo += Math.max(0, cx - c.x); c.x = cx; c.y = y1; }
    if (ride || this.playing) return;
    if (this.men.some(h => Math.abs(X - h.x) > 18)) this.men.forEach((h, i) => { h.act = null; h.anim.work = h.holds || null; const b = F.tier === 2 ? 1 + i*.9 : h.slot[0]; h.x = h.px = X - b; h.y = h.py = this.road(h.x) + (F.tier === 2 ? (i % 2 ? 1.1 : -1.1) : h.slot[1]); });      /* (time that passed with nobody looking: they are where the road has them) */
    const cart0 = this.hauled && this.hauled.U[0];      /* (whoever stops to look goes on before a wagon behind them comes up) */
    for (const h of this.men){ h.px = h.x; h.py = h.y; const i = this.men.indexOf(h); if (F.tier === 2 && (F.ride.includes(h.name) || h.hurt) || h.borneBy != null) continue;
      if (h.act){ h.act.t -= s; if (h.act.t <= 0 || X - h.x > (cart0 && h.slot[0] < cart0.off ? Math.min(7, cart0.off - 3.2) : 7)){ h.act = null; h.anim.work = h.holds || null; } else { h.anim.work = h.act.work; h.facing = h.act.face; continue; } }
      const w = .5 + h.k*.4, back = h.place ? h.place.b : (F.tier === 2 ? i ? 1.6 + (i - 3)*1.1 : -1.4 : h.slot[0]) + (h.lag || 0)*(.5 + .5*Math.sin(this.t*.37)) - (h.place ? 0 : h.gap || 0), tx = X - back + (h.place ? 0 : Math.sin(this.t*w*.31 + i*2.1)*.32), side = h.place ? h.place.y : F.tier === 2 && i ? (i % 2 ? 1.1 : -1.1) : h.slot[1] + (h.by != null ? h.by : 0) + (h.shy || 0), ty = this.road(tx) + side + (h.place ? 0 : Math.sin(this.t*w*.23 + i*1.7)*.16);
      const dx = tx - h.x, dy = ty - h.y, L = Math.hypot(dx, dy); if (L < .02) continue; const st = Math.min(L, v*s*(L > 1.2 ? ROADWALK.catch : L > .4 ? 1.25 : 1.05)); h.x += dx/L*st; h.y += dy/L*st; h.anim.walk += st*1.6; h.anim.work = h.holds || null; if (st > .004) h.facing = dx - dy >= -.05 ? 1 : -1; }
    for (const h of this.men) if (h.borneBy != null){ const [a, b] = h.hands; h.x = (a.x + b.x)/2; h.y = (a.y + b.y)/2; if (h.litter){ h.x += .2; h.y -= .2; } } }
  /* the hurt with no wagon to lie in: on a litter between the last two of the file, or over a friend's shoulders */
  litters(x0){ for (const h of this.men) h.tagless = false; const up = this.men.filter(h => !h.hurt); for (const h of this.men.filter(q => q.hurt)){ const b = up.pop(), a = up.pop() || b; if (!b){ h.hurt = false; continue; } h.downed = true; h.hands = [a, b]; h.borneBy = a.id; a.bearing = b.bearing = h.id;
      if (a !== b){ h.litter = {front: a.id, back: b.id, hx: 2.1, hy: 0, home: true}; a.litterOf = b.litterOf = h.id; a.tagless = true; b.slot = [a.slot[0] + 3.3, a.slot[1]]; b.x = b.px = a.x - 3.3; b.y = b.py = this.R ? this.road(b.x) + a.slot[1] : a.y; } h.x = h.px = (a.x + b.x)/2; h.y = h.py = (a.y + b.y)/2; } }
  /* somebody stops at a thing by the road, or for a boot, or points something out */
  look(s){ if (this.playing || this.G.mode === 'coach' || this.F.tier === 3 || (this.actT = (this.actT == null ? 5 : this.actT) - s) > 0) return; this.actT = spell(ROADWALK.act); const free = this.men.filter(h => !h.act && !h.holds && !h.hurt && h.bearing == null && !(this.F.tier === 2 && this.F.ride.includes(h.name)) && Math.abs(h.x - (this.x - this.shift)) < 6); if (free.length < 2) return;
    const h = free[Math.floor(Math.random()*free.length)], o = this.things.find(q => Math.abs(q.x - h.x) < 3.5 && Math.abs(q.y - h.y) < 5), work = o && Math.random() < .7 ? Math.random() < .3 ? 'point' : 'look' : Math.random() < .5 ? 'kneel' : 'look'; h.act = {work, t: work === 'point' ? 1.4 : 1.8 + Math.random()*1.6, face: o ? (o.x - h.x) - (o.y - h.y) >= 0 ? 1 : -1 : Math.random() < .5 ? 1 : -1}; }
  /* who comes the other way, or is passed: a few at a time, by the hour and the country */
  travellers(g, s, v){ const X = this.x - this.shift, d = this.R.d, hr = (g.clock % DAY)/HOUR, north = d.region === 'frostspine', C = {snow: 'peaks', ash: 'ash'}[d.rock] || d.terrain || 'farm', ground = /marsh/.test(C) ? 'marsh' : /forest|wood/.test(C) ? 'wood' : /peak/.test(C) ? 'peaks' : /ash/.test(C) ? 'ash' : /hill/.test(C) ? 'hills' : 'farm';
    const P = this.playing, soon = !P && [...this.scenes].find(([e, q]) => !q.over && !e.done && e.firedAt == null && !e.scene.fought && q.S.spots.mid && q.S.spots.mid[0] > X && q.S.spots.mid[0] - X < 24);
    const M = P ? P.sr.scene.phase !== 'leave' && P.S.spots.mid ? P.S.spots.mid[0] : null : soon ? soon[1].S.spots.mid[0] : this.ow.busy();      /* (where the meeting is, or is about to be: those who come the other way stop well short of it) */
    if ((this.meetT = (this.meetT == null ? 3 : this.meetT) - s) <= 0){ this.meetT = 5 + spell(ROADWALK.meet)*(hr > 20 || hr < 6 ? 3 : 1); const about = this.folk.reduce((a, u) => a + u.men.length, 0);
      if (about < ROADWALK.met && !P && !soon && X + 26 < this.R.W && X > 24){ const N = nowOf(g, this.T), wt = (k, f) => f.w*often(k, N), L = Object.entries(FOLK).concat(Object.entries(MORE).filter(([, f]) => f.when(N))).filter(([k, f]) => hr >= f.from && hr < f.to && (!f.on || f.on.split('|').includes(ground)) && k !== this.lastMet); let z = Math.random()*L.reduce((a, [q, f]) => a + wt(q, f), 0), k = null, f = null; for ([k, f] of L) if ((z -= wt(k, f)) <= 0) break;
        if (f){ this.lastMet = k; const dir = Math.random() < .78 ? -1 : 1, id = 'rd' + (this.idN = (this.idN || 0) + 1), n = f.n ? f.n[0] + Math.floor(Math.random()*(f.n[1] - f.n[0] + 1)) : 1, x = X + 22, men = [], sp = (dir < 0 ? .95 : .55)*(1 + (hashSeed(id) % 20 - 10)/100);
          for (let i = 0; i < n; i++){ const m = unit(`${id}_${i}`, lookFor(id + i + Math.random(), f.role, north)); m.off = i*.9; m.side = i % 2 ? .35 : -.1; if (f.hold) m.anim.work = m.work0 = f.hold; men.push(m); }
          if (f.child){ const m = unit(id + '_c', lookFor(id + 'c', 'child', north), {small: true}); m.off = .7; m.side = .5; men.push(m); }
          if (f.cart){ const cv0 = hashSeed(id, Math.floor(Math.random()*99)) % 24, cv = f.load == null ? cv0 : cv0 - cv0 % 6 + f.load; men.push({id: id + '_w', name: '', cart: true, alive: true, extra: true, art: (dr, fr) => cartArt(cv, dr, fr), odo: 0, anim: {walk: 0}, _dir: dir < 0 ? 2 : 0, off: 1.7, side: .35, x: 0, y: 0}); }
          if (f.horse){ const m = unit(id + '_h', ['a_horse', 'a_horse_b', 'a_horse_c'][Math.floor(Math.random()*3)], {animal: true, person: false}); m.off = 1.6; m.side = .1; m.by = men[0]; m.coat = ['bay', 'dapple', 'black'][hashSeed(id) % 3]; paintHorse(m); men.push(m); }
          for (const m of men){ m.x = m.px = x - dir*m.off; m.y = m.py = this.road(m.x) + (dir < 0 ? 1.15 : -.9) + m.side; m.facing = dir; } this.folk.push({men, dir, sp, k, x}); } } }
    const HX = this.playing ? this.playing.sr.heroes : this.men;
    this.folk = this.folk.filter(u => { const by = M != null && Math.abs(u.x - M) < 5.5, off = M == null ? 0 : (M - u.x)*u.dir, hold = off > 6 && off < 9; if (!hold) u.x += u.dir*u.sp*PACE*.95*s;      /* (they wait while something is going on in the road ahead of them; whoever is on the very spot already goes on round it by the verge; and nobody walks through the Company's file: they give each other the road) */
      for (const m of u.men){ m.px = m.x; m.py = m.y; const tx = u.x - u.dir*m.off, ty = this.road(tx) + (u.dir < 0 ? 1.15 : -.9)*(by ? 4 : Math.abs(tx - X) < 9 ? 2.2 : 1) + m.side, dx = tx - m.x, L = Math.abs(dx); m.x = tx; m.y = smooth(m.y, ty, s*(u.k === 'met' ? 1.2 : 3)); if (m.cart) m.odo += L; else m.anim.walk += L*1.6; if (L > .002) m.facing = dx >= 0 ? 1 : -1;
        if (!m.cart && !m.animal && !m.greeted && !hold){ const h = HX.find(q => q.x != null && Math.hypot(q.x - m.x, q.y - m.y) < 2.6); if (h){ m.greeted = true; if (hashSeed(m.id, h.name) % 5 < 2 && !h.act){ m.waveT = 1.1; } } }
        if (m.waveT > 0){ m.waveT -= s; m.anim.work = m.waveT > 0 ? 'wave' : m.work0 || null; } }
      return u.x > X - 26 && u.x < X + 30 && u.x > -4 && u.x < this.R.W + 4; });
    const day = hr >= 6 && hr < 18.5; for (const u of this.still) u.anim.work = u.work0 && (Math.sin(this.t*.19 + u.ph) > .82 ? Math.sin(this.t*.19 + u.ph) > .93 ? 'look' : null : u.work0); this.showStill = day; }
  /* the people of a meeting before it begins, and those left by it after: back to where they came from and at it again */
  others(s){ const X = this.x - this.shift; for (const [e, q] of this.scenes) if (q !== this.playing && !q.over && e.firedAt == null && q.sr.meet && q.S.x0 - X < 60) wait(q.sr, Math.max(0, q.S.spots.start[0] - X), s);
    this.left = this.left.filter(({w}) => w.x > X - 34 && w.x > 0); for (const q of this.left){ const w = q.w, to = q.heel ? [X - 3.1, this.road(X - 3.1) + 1] : q.home, dx = to[0] - w.x, dy = to[1] - w.y, L = Math.hypot(dx, dy), st = L < (q.heel ? .5 : .06) ? 0 : Math.min(L, s*(q.heel ? L > 3 ? 2.6 : 1.7 : 1.1)); w.px = w.x; w.py = w.y;
      if (st){ w.x += dx/L*st; w.y += dy/L*st; w.anim.work = 0; w.anim.walk += st*1.6; w.facing = dx - dy >= 0 ? 1 : -1; } else if (!q.heel) w.anim.work = q.pose || 0; } }
  /* a word on the way: two or three who walk beside each other, now and then, as at the camp (view/campwatch.js) */
  talk(g, s){ if (g.squad == null) this.recall(g); for (const q of this.tq) q.at -= s; while (this.tq.length && this.tq[0].at <= 0){ const q = this.tq.shift(), h = q.u || this.men.find(z => z.name === q.name); if (!h || this.playing){ this.tq.length = 0; break; } this.bubbles = this.bubbles.filter(b => b.id !== h.id); this.bubbles.push({id: h.id, text: q.text, t: lineTime(q.text) + .8}); }
    for (const b of this.bubbles) b.t -= s; this.bubbles = this.bubbles.filter(b => b.t > 0); this.run.bubbles = this.bubbles; if (!this.tq.length && this.pair){ for (const h of this.pair) h.by = 0; this.pair = null; }
    if (this.playing || this.tq.length || (this.talkT = (this.talkT == null ? 4 : this.talkT) - s) > 0) return; this.talkT = spell(ROADWALK.talk); if (this.G.mode === 'coach' || this.F.tier === 3) return;
    const aw = this.men.filter(h => !h.hurt && !h.act); if (aw.length < 2) return; const a = aw[Math.floor(Math.random()*aw.length)], by = aw.filter(h => h !== a && Math.hypot(h.x - a.x, h.y - a.y) < 3.2); if (!by.length) return; const P = [a, ...by.sort(() => Math.random() - .5)].slice(0, 3).filter(h => g.heroes[h.name]); if (P.length < 2) return;
    const T = P.map(h => ({name: h.name, cls: g.heroes[h.name].cls, h: g.heroes[h.name]})), soft = this.men.some(h => h.hurt), RG = g.real || g, ok = isTrue(RG, {where: 'road'}); let L = null;      /* (a squad's own road, view/squadwalk.js: true of the guild itself, whose Company is elsewhere) */
    if (g.squad != null){ if (Math.random() < .5) L = squadTalk(RG, squadById(RG, g.squad), P.map(h => h.name)); }
    else if (Math.random() < .5){ const x = heroExchange(g, a.name, 'road', {road: true, mates: P.slice(1).map(h => h.name)}); if (x && x.by === a.name) L = [[a.name, x.text], x.reply && [x.reply.name, x.reply.text], ...(x.more || []).map(m => [m.name, m.text])].filter(Boolean); }
    if (!L){ const x = lifeTalk(RG, T[0], T[1], null, {where: 'road', soft}); if (x) L = x.turns.map(([p, t]) => [p.name, t]); }
    if (!L || L.length < 2 || !L.every(([, t]) => t && ok(t))) return; let at = 0; this.tq = L.map(([name, text]) => { const q = {name, text, at}; at += lineTime(text); return q; }); this.talkT += at;
    const b = this.men.find(h => h.name === L[1][0]); if (b){ this.pair = [a, b]; b.by = Math.sign(b.slot[1] - a.slot[1] || 1)*-.12; } }
  pan(sx, sy){ if (!this.cam || !(sx || sy)) return; const dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2; this.cam[0] -= dX; this.cam[1] = Math.max(3, Math.min(29, this.cam[1] - dY)); this.hand = ROADWALK.hand; }
  hold(){ this.hand = ROADWALK.hand; }
  /* the people of a meeting near enough to look towards: the picture leans their way as they come, and lets them go */
  closeBy(P, at){ for (const [e, q] of this.scenes) if (q.sr.meet && !q.over && (q === P || !P && e.firedAt == null)){ const L = q.sr.npcs.filter(w => !w.hidden && Math.hypot(w.x - at[0], w.y - at[1]) < 13 && w.x > at[0] - 9); if (L.length) return L; } return []; }
  frameCam(dt){ const P = this.playing, X = this.x - this.shift; let at; if (P){ const H = P.sr.heroes.filter(h => !h.downed), m = P.S.spots.mid, gap = P.S.gap; let x = H.reduce((a, h) => a + h.x, 0)/(H.length || 1), y = H.reduce((a, h) => a + h.y, 0)/(H.length || 1); if (P.sr.ride === 'coach' && P.ride && P.ride.aboard){ x = P.ride.coach.x; y = P.ride.coach.y; } if (gap && Math.abs(gap.x - x) < 9) [x, y] = gapView(gap, x, y); else if (m && !P.sr.meet && Math.abs(m[0] - x) < 9){ x = (x*2.2 + m[0])/3.2; y = (y*2.2 + m[1])/3.2; } at = [x, y]; } else { const x = X - (this.G.mode === 'coach' || this.F.tier === 3 ? 0  : this.F.tier === 1 ? 3.8 : this.hauled && this.hauled.k ? this.hauled.U.length > 1 ? 6.2 : 4.6 : 2.8); at = [x, this.road(x)]; }
    { const L = this.lean || (this.lean = [0, 0]), N = this.closeBy(P, at), n = N.length || 1, dx = N.length ? (N.reduce((a, w) => a + w.x, 0)/n - at[0])*.42 : 0, dy = N.length ? (N.reduce((a, w) => a + w.y, 0)/n - at[1])*.42 : 0, c = Math.min(1, 4.2/Math.max(.1, Math.hypot(dx, dy))), k = 1 - Math.exp(-dt*.9); L[0] += (dx*c - L[0])*k; L[1] += (dy*c - L[1])*k; at = [at[0] + L[0], at[1] + L[1]]; }
    if (!this.cam){ this.cam = at.slice(); return; } if ((this.hand -= dt) > 0) return; const far = Math.hypot(at[0] - this.cam[0], at[1] - this.cam[1]), k = 1 - Math.exp(-dt*((P ? 1.1 : 5) + Math.max(0, far - 4)*.5)); this.cam[0] += (at[0] - this.cam[0])*k; this.cam[1] += (at[1] - this.cam[1])*k; }
  /* what the renderer draws; o: {sky, ambient, vclock, real, coach: the guild's coach's body, lap} */
  view(g, o){ const run = this.run; if (!run || !this.R) return null; const d = this.R.d, X = this.x - this.shift, F = this.F, P = this.playing, near = q => Math.abs(q.x - X) < 34, buildings = this.near(this.cam ? this.cam[0] : X); let heroes, base = run, foes = [];
    const waiting = []; let ferry = null; for (const [e, q] of this.scenes){ if (STREAMS[q.S.map] === undefined || q.S.map !== 'ferry') { /* no boat */ } else ferry = q.sr; if (q === P || q.over || e.firedAt != null && g.clock > e.firedAt + e.scene.time) continue; if (Math.abs(q.S.x0 + 23 - X) < 60) waiting.push(...shown(q.sr).filter(near), ...q.sr.foes.filter(f => f.alive && !f.hidden && near(f))); }
    const ride = this.G.mode === 'coach' || F.tier === 3, body = this.G.mode === 'coach' ? 5 : o.coach;
    if (P){ base = P.sr; const RD = P.ride = rideFrame(P.sr, o.real); foes = P.sr.foes.filter(f => !f.hidden); for (const h of P.sr.heroes) h.nameTag = true; heroes = RD ? [...RD.heroes, RD.coach, ...shown(P.sr)] : [...P.sr.heroes, ...shown(P.sr)]; if (!RD && F.tier) heroes.push(this.mount(o, true)); if (!RD) heroes.push(...this.laidDown(P)); }
    else if (ride){ const c = this.cart || (this.cart = {id: 'mount', name: '', cart: true, alive: true, odo: 0, anim: {walk: 0}, _dir: 0, x: X, y: this.road(X), px: X, py: this.road(X)}); heroes = [Object.assign(c, {coach: true, art: (dr, fr) => coachArt(body, dr, fr), _dir: 0}), ...(this.hauled ? this.hauled.U : [])]; }
    else { heroes = this.men.filter(h => !(F.tier === 2 && (F.ride.includes(h.name) || h.hurt))); heroes = [...heroes, ...squiresFor(this, heroes, g, null, true)]; if (this.hauled) heroes.push(...this.hauled.U); if (F.tier) heroes.push(this.mount(o)); if (F.tier === 2) heroes.push(...this.riders()); }
    heroes = [...heroes, ...waiting, ...shown({npcs: this.left.map(q => q.w)}).filter(near), ...this.folk.flatMap(u => u.men), ...this.ow.people(X), ...(this.showStill ? this.still.filter(u => near(u) && !(u.off = u.off || this.ow.among(u))) : [])];
    const XS = crossStage(P && P.sr === ferry ? P.sr : ferry || base, o.sky, o.vclock) || {};
    return Object.assign(Object.create(base), {d, heroes, foes, bubbles: P ? P.sr.bubbles : this.bubbles, home: true, bars: false, cam: this.cam || [X, this.road(X)], buildings, sky: o.sky, ambient: o.ambient, stage: XS.stage || null, stageGround: o.lap ? o.lap(d, XS.stageGround) : XS.stageGround}); }
  /* what a squad brings along behind its file (view/squadwalk.js goodsOf): goods on a carter's cart, a merchant's wagons with the merchant walking by them, who come up from behind as they join; or a sack on a shoulder */
  haul(g, s){ if (g.squad == null){ this.hauled = null; return; } const RG = g.real, W = goodsOf(RG, squadById(RG, g.squad)), X = this.x - this.shift, H = this.hauled, k = W.carts.join('.');
    if (!H || H.k !== k){ const far = H ? 24 : 0, two = W.carts.length > 1, by = this.men.slice().sort((a, b) => a.slot[0] - b.slot[0]); if (H && H.rear) for (const h of H.rear) h.slot = h.slot.was || h.slot;
      const rear = two ? by.slice(Math.ceil(by.length/2)) : [], back = Math.max(two ? 1.6 : 4, ...by.slice(0, by.length - rear.length).map(h => h.slot[0])); for (const h of rear) h.slot = Object.assign([h.slot[0] + 8.4, h.slot[1]], {was: h.slot});      /* (a merchant's wagons go between them: some ahead, some behind) */
      const id = 'haul' + g.squad, seed = hashSeed(id, k) % 4;      /* (joined on the way, or there from the start) */
      this.hauled = {k, rear, U: W.carts.flatMap((v, i) => [{id: id + i, name: '', cart: true, alive: true, extra: true, art: (dr, fr) => cartArt(v + 6*((seed + i) % 4), dr, fr), odo: 0, anim: {walk: 0}, _dir: 0, off: back + 3.6 + i*4.4, side: 0, far, x: 0, y: 0}, ...(W.carts.length > 1 && !i ? [Object.assign(unit(id + 'm', lookFor(id, 'trader', this.R.d.region === 'frostspine')), {off: back + 5.4, side: 1.2, far, x: 0, y: 0})] : [])])}; }
    const w = this.men.filter(h => !h.hurt)[1]; if (w){ if (W.sack && !w.load){ w.load = {k: 'seed', on: 'shoulder'}; w.holds = 'shoulder'; w.lag = .45; } else if (!W.sack && w.load){ w.load = null; w.holds = null; w.lag = 0; } }
    for (const m of this.hauled.U){ m.far = Math.max(0, m.far - s*1.1); m.px = m.x; m.py = m.y; const x = X - m.off - m.far + (m.cart ? 0 : Math.sin(this.t*.27)*.3), L = Math.abs(x - m.x); m.x = x; m.y = this.road(x) + m.side; if (L > 5){ m.px = m.x; m.py = m.y; } else if (m.cart) m.odo += L; else { m.anim.walk += L*1.6; m.facing = 1; } } }
  /* the mule or the wagon on the road with them */
  mount(o, still){ const X = this.x - this.shift, c = this.cart || (this.cart = {id: 'mount', name: '', cart: true, alive: true, odo: 0, anim: {walk: 0}, _dir: 0, x: X, y: this.road(X), px: X, py: this.road(X)}); if (still && this.playing){ const a = this.playing.S.spots.start; if (c.x == null || Math.abs(c.x - a[0]) > 20){ c.x = a[0] - 2.4; c.y = this.road(c.x); } c.px = c.x; c.py = c.y; } if (this.F.tier === 1){ const m = this.mule || (this.mule = unit('mule', 'a_horse_b', {animal: true, person: false})); m.px = m.x || c.x; m.py = m.y || c.y; const L = Math.abs(c.x - m.px); m.x = c.x; m.y = c.y; if (L > 5){ m.px = m.x; m.py = m.y; } else if (L) m.anim.walk += L*1.6; return m; }
    c.coach = false; c.art = (dr, fr) => cartArt(o.wagon, dr, fr); c._dir = 0; return c; }
  /* the hurt while something happens: in the wagon's bed, or laid down by the road behind them */
  laidDown(P){ const a = P.S.spots.start, c = this.cart; return this.men.filter(h => h.hurt).map((h, j) => { const W = this.F.tier === 2 && c, x = W ? c.x - .95 : a[0] - 1.6 - j*1.3, y = W ? c.y : this.road(x) - 1.5; return Object.assign(Object.create(h), {borneBy: null, litter: null, x, y, px: x, py: y}, W ? {lift: 15, dk: c.x + c.y + .9} : null); }); }
  /* two on the wagon's bench, the hurt lying in its bed */
  riders(){ const c = this.cart, F = this.F, out = []; if (!c) return out; this.men.forEach(h => { const i = F.ride.indexOf(h.name); if (i < 0 && !h.hurt) return; h.px = h.x; h.py = h.y; h.x = h.px = c.x + (i >= 0 ? -.1 : -.95); h.y = h.py = c.y + (i >= 0 ? (i ? .28 : -.18) : 0); h.lift = i >= 0 ? 12 : 15; h.facing = 1; if (h.anim) h.anim.work = 'sit'; h.dk = c.x + c.y + .9 + (i > 0 ? .02 : 0); out.push(h); }); return out; }
}

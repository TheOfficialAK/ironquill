/* The harder dungeons (the endgame plan's part B; the user, 25 Dec: "some even harder dungeons", "ensure there's ample
   monsters worth fighting"): one in each late country, a class above the high dungeons (site.wits 3, never a strength
   bonus). What makes them harder is who stands there and what they do together:
     the ranks    a floor's extra foes stand beside one another by role (the front, those who reach, those who mend);
     the host     one great hall a floor's length holds a host drawn up in ranks. The first ranks meet the party, the next
                  come up out of the dark as those thin out, so never more than HARD.awake are awake in it at once;
     the runner   one of a patrol that meets the party breaks away to fetch the next room. Stop it, or fight both;
     the pair     two lieutenants of different kinds hold each stair down (sim/dungeon.js);
     the floor    the master twice changes the ground it is fought on (sim/bossmech.js 'remake').
   Deterministic: its own streams, nothing saved. */
import {VAST, strays} from './vast.js';
import { rng, hashSeed } from './rng.js';
import { passable, los } from './path.js';

export const HARD = {wits: 3, host: 40, file: 10, awake: 24, most: 30, reach: 4.4, gap: 1.6, runs: 14, wake: 9, press: 3, ring: 3.1,
  wing: {out: 6.5, far: 8, min: 3.6, secs: 11, near: 2.4, row: 1.5, ahead: 3.5}};      // (a rank that comes round: how far out from the party its blades and its bows go, the least worth going, how long it may take, how near a hero turns it in, the room between two of them, how far before the party, so nobody starts behind its healers)
export const isHard = w => !!(w && w.wits >= HARD.wits);

/* the foe that stands beside this one: what its slot lacks */
const BESIDE = ['archer', 'healer', 'caster', 'skirmisher'];
export const beside = (f, n) => Object.assign({}, f.m, {role: f.role === 'archer' || f.role === 'caster' || f.role === 'healer' || f.role === 'summoner' ? 'brute' : BESIDE[n % BESIDE.length], affixes: []});

/* the host drawn up at the far end of the floor's great hall, its files facing the way in. spawn(slot, x, y, room) */
export function layHost(run, d, idx, spawn){
  run.host = null;
  const rm = d.rooms.find(q => q.court); if (!rm || !run.roster) return 0;
  /* a vast hall (sim/vast.js): the host is larger and stands in longer ranks, facing the head of the stair; its middle comes first, then its wings */
  const V = !!d.vast, HOST = V ? VAST.host : HARD.host, FILE = V ? VAST.file : HARD.file, ways = V ? [rm.hostFrom] : rm.links || [];
  const door = ways.map(i => d.rooms[i]).filter(Boolean).sort((a, b) => Math.hypot(a.cx - d.start[0], a.cy - d.start[1]) - Math.hypot(b.cx - d.start[0], b.cy - d.start[1]))[0] || {cx: d.start[0], cy: d.start[1]};
  /* they face the doorway the party comes in by, across the hall from it, with open floor between (never drawn up on its step) */
  const inn = (x, y) => passable(d, x, y) && d.roomOf[y*d.W + x] === rm.id, M = {n: Infinity, x: door.cx, y: door.cy};
  for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (inn(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => d.roomOf[(y + b)*d.W + x + a] < 0 && passable(d, x + a, y + b))){
    const q = Math.hypot(x - door.cx, y - door.cy); if (q < M.n){ M.n = q; M.x = x; M.y = y; } }
  const side0 = V ? [0, rm.hostDir[0] !== 0, rm.hostDir[0] || rm.hostDir[1]] : [[M.x - rm.x, true, 1], [rm.x + rm.w - 1 - M.x, true, -1], [M.y - rm.y, false, 1], [rm.y + rm.h - 1 - M.y, false, -1]].sort((p, q) => p[0] - q[0])[0], wide = side0[1], far = side0[2];
  const len = wide ? rm.w : rm.h, across = wide ? rm.h : rm.w, from = Math.max(len*.45, HARD.wake + 1.5), gap = Math.max(1.1, Math.min(HARD.gap, (len - 1.6 - from)/6)), r = rng(hashSeed(run.seed >>> 0, 'host', idx));
  const mine = run.foes.filter(f => f.alive && f.room === rm.id && f.m && !f.boss && !f.lt && !f.kit && f.rank !== 'champion' && !f.keeps), taken = [];
  const free = (x, y) => passable(d, Math.floor(x), Math.floor(y)) && d.roomOf[Math.floor(y)*d.W + Math.floor(x)] === rm.id && !taken.some(q => Math.hypot(q[0] - x, q[1] - y) < 1) && !run.foes.some(q => !mine.includes(q) && q.alive && Math.hypot(q.x - x, q.y - y) < 1);
  const reaches = f => ['archer', 'caster', 'healer', 'summoner'].includes(f.role);
  mine.sort((a, b) => reaches(a) - reaches(b) || a.id - b.id);
  let n = 0;
  for (let row = 0; row < 7 && n < HOST; row++){
    const back = row % 2 === 1, at = from + row*gap; if (at > len - 1.5) break;      // (a rank of blades, then a rank that reaches over it)
    for (let k = 0; k < FILE && n < HOST; k++){
      const side = ((k + .5)/FILE - .5)*(across - 3) + (r() - .5)*.5, along = (far > 0 ? at : len - at) + (r() - .5)*.4;
      const x = rm.x + (wide ? along : across/2 + side), y = rm.y + (wide ? across/2 + side : along); if (!free(x, y)) continue;
      const j = mine.findIndex(f => reaches(f) === back), f = j >= 0 ? mine.splice(j, 1)[0] : spawn(k === (FILE >> 1) - 1 ? 'elite' : back ? 'ranged' : 'front', x, y, rm.id);
      taken.push([x, y]); f.x = f.px = x; f.y = f.py = y; if (f.home) f.home = [x, y];
      f.hostW = V ? (row >> 1)*2 + (Math.abs(k + .5 - FILE/2) > FILE/4 ? 1 : 0) : row < 2 ? 0 : row - 1; f.crowd = true; n++; } }
  for (const f of mine) f.hostW = 9;      // (whoever found no place comes last)
  const w0 = Math.min(...run.foes.filter(f => f.hostW != null).map(f => f.hostW)); if (n && w0) for (const f of run.foes) if (f.hostW != null) f.hostW -= w0;      // (a hall whose near half is broken ground: its first standing rank is the first)
  if (n) run.host = {room: rm.id, mouth: [M.x + .5, M.y + .5], called: 0, on: false, tick: -1};
  return n; }

/* once met, a host never loses a party that stands in its hall, columns or no */
export const hostKeeps = (run, heroes) => !!(run.host && run.host.on && heroes.some(h => run.d.roomOf[Math.floor(h.y)*run.d.W + Math.floor(h.x)] === run.host.room));

/* the first ranks hold their line until the party has come out to them over the open floor, or one of them is struck */
export function lineHolds(run, f, heroes){
  const H = run.host; if (!H || H.on || f.hp < f.maxHp || heroes.some(h => Math.hypot(h.x - f.x, h.y - f.y) < HARD.wake) && !(run.d.vast && strays(run) > VAST.line && !heroes.some(h => Math.hypot(h.x - f.x, h.y - f.y) < HARD.reach))) return false;
  f.still = 'drawn up in line, letting them come'; f.stillT = run.t; return true; }

/* the hall as full as it may be: the one farthest from the fight falls back into line, so whoever a hero walks up to can answer */
function standDown(run, H, past = HARD.reach + 1){ let far = null, best = past; const up = run.heroes.filter(h => !h.downed && !h.dead);
  for (const o of run.foes) if (o.alive && o.aware && o.hostW != null && !o.cast && !o.rush && !(o.taunt > 0)){ const q = Math.min(...up.map(h => Math.hypot(h.x - o.x, h.y - o.y))); if (q > best){ best = q; far = o; } }
  if (!far) return false; far.aware = false; far.target = null; far.lost = 0; far.hostW = H.called + 1; H.up--; return true; }

/* a rank still held back: it stands and waits, and is called as those before it thin out. say(kind) tells it */
export function hostHeld(run, f, say){
  const H = run.host; if (!H || f.hostW == null || f.hostW <= H.called) return false;
  if (H.tick !== run.tick){ H.tick = run.tick;
    let up = 0, all = 0, next = 9, size = 0; for (const o of run.foes) if (o.alive && o.aware) all++;
    for (const o of run.foes) if (o.alive && o.hostW != null){ if (o.aware) up++; else if (o.hostW > H.called) next = Math.min(next, o.hostW); }
    for (const o of run.foes) if (o.alive && !o.aware && o.hostW === next) size++;
    const most = run.d.vast ? VAST.most : HARD.most; H.up = up; H.all = all; if (up > most) standDown(run, H);      /* (one a blow woke on top of the rest: the farthest goes back to its rank) */
    if (!H.on && (up || run.foes.some(o => o.hostW === 0 && !o.alive))){ H.on = true; H.t = run.t; comeRound(run, run.foes.filter(o => o.alive && o.hostW === 0), 0); }
    if (run.d.vast && all > VAST.line) H.t = run.t;      // (across a vast hall a rank comes on once the one before it is all but down, and a moment after: it has a way to walk)
    if (H.on && size && run.t - H.t > (run.d.vast ? VAST.gap : 4) && all + size <= HARD.awake){ H.called = next; H.t = run.t; const who = run.foes.filter(o => o.alive && !o.aware && o.hostW === next); comeRound(run, who, next); say(next, who); return false; } }
  const near = Math.min(...run.heroes.map(h => { const q = h.downed || h.dead ? Infinity : Math.hypot(h.x - f.x, h.y - f.y); return q < HARD.reach && los(run.d, f.x, f.y, h.x, h.y) ? q : Infinity; }));
  if (near < HARD.reach && !H.on){ H.on = true; H.t = run.t; }      // (the party come in behind it, by another way: whoever it passes turns on it, and the host with them)
  if (near < HARD.reach && (H.up < (run.d.vast ? VAST.most : HARD.most) || standDown(run, H, near + .6) || run.d.vast && H.all < HARD.awake)){ H.up++; H.all++; f.hostW = H.called; return false; }      // (a hero this near is met by whoever stands there, called or not; with the hall full it changes places with one who stands farther off, and in a vast hall, where everyone up may be as near as it is, it comes in beside them)
  f.still = 'held in the host\'s back ranks'; f.stillT = run.t; return true; }

/* the host comes on by both sides (459; the user, 28 Dec: yes to ranks from two sides, as many fighting at once as before):
   the ends of the first rank spread out round the party, and each rank called after it goes round by the side the last
   one did not. `who` are those just woken. Each gets a place of its own to come in from; a hall too narrow gives none */
export function comeRound(run, who, rank){
  const up = run.heroes.filter(h => !h.downed && !h.dead), H = run.host; if (!H || !up.length || !who.length) return;
  const mid = (L, k) => L.reduce((q, o) => q + o[k], 0)/L.length, cx = mid(up, 'x'), cy = mid(up, 'y'), G = HARD.wing, d = run.d;
  let ax = mid(who, 'x') - cx, ay = mid(who, 'y') - cy; const l = Math.hypot(ax, ay); if (l < 1) return; ax /= l; ay /= l;
  const lat = f => (f.x - cx)*-ay + (f.y - cy)*ax, bows = f => ['archer', 'caster', 'healer', 'summoner'].includes(f.role);
  const floor = (x, y) => passable(d, Math.floor(x), Math.floor(y), run.gateOpen) && d.roomOf[Math.floor(y)*d.W + Math.floor(x)] === H.room;
  const L = who.slice().sort((a, b) => lat(a) - lat(b) || a.id - b.id), n = {}, wing = (f, side) => {
    const out = bows(f) ? G.far : G.out, k = n[side + out] = (n[side + out] || 0) + 1, along = (k >> 1)*(k % 2 ? 1 : -1)*G.row + G.ahead;
    for (let r = out; r >= G.min; r -= .7){ const x = cx - ay*side*r + ax*along, y = cy + ax*side*r + ay*along;
      if (floor(x, y) && los(d, x, y, cx - ay*side, cy + ax*side)){ f.wing = {x, y, side, until: run.t + G.secs}; return; } } };
  if (!rank){ const e = Math.floor(L.length/3); for (let i = 0; i < e; i++){ wing(L[i], -1); wing(L[L.length - 1 - i], 1); } }
  else for (const f of L) wing(f, (rank + (run.seed & 1)) % 2 ? 1 : -1); }
/* its way round: true while it walks. A hero near, a taunt, a blow or its time turns it in */
export function wingStep(run, f, heroes, move){
  const W = f.wing; if (!W) return false; if (W.hp == null) W.hp = f.hp;
  if (f.taunt > 0 || run.t > W.until || f.hp < W.hp || heroes.some(h => Math.hypot(h.x - f.x, h.y - f.y) < HARD.wing.near) || Math.hypot(W.x - f.x, W.y - f.y) < .9){ f.wing = null; return false; }
  move(W.x, W.y); return true; }

/* room at the front: with HARD.press of a host already on one hero, the next stands off in a loose ring round them, a
   place apart from its neighbours, and steps in as one falls. The place it holds, or null when it may close in */
export function ringPlace(run, f, tgt){
  const H = run.host; if (!H || !H.on || f.hostW == null || f.taunt > 0) return null;
  const G = HARD.ring, dx = f.x - tgt.x, dy = f.y - tgt.y, me = Math.hypot(dx, dy); if (me > G + 2 || me < .1) return null;
  let front = 0, px = 0, py = 0;
  for (const o of run.foes){ if (o === f || !o.alive || !o.aware || o.hostW == null) continue; const l = Math.hypot(o.x - f.x, o.y - f.y);
    if (o.target === tgt && !['archer', 'caster', 'healer', 'summoner'].includes(o.role)){ const q = Math.hypot(o.x - tgt.x, o.y - tgt.y); if (q < me - (f.ring ? 0 : .2) || (q < 1.5 && f.ring)) front++; }
    if (l < 1.7 && l > .01){ px += (f.x - o.x)/l*(1.7 - l); py += (f.y - o.y)/l*(1.7 - l); } }
  if (front < HARD.press){ f.ring = null; return null; }
  const vx = dx/me*G + px*1.4, vy = dy/me*G + py*1.4, v = Math.hypot(vx, vy) || 1, x = tgt.x + vx/v*G, y = tgt.y + vy/v*G;
  if (!passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen)){ f.ring = null; return null; }
  f.ring = {x, y}; return f.ring; }

/* one of a patrol breaks away for help, while its fellows hold */
export function sendRunner(run, f){
  const P = f.patrol; if (!P || P.sent) return null;
  const pack = run.foes.filter(o => o.alive && o.patrol && o.patrol.g === P.g); if (pack.length < 2) return null;
  for (const o of pack) o.patrol.sent = true;
  const up = run.foes.filter(o => o.alive && o.aware).length, rooms = [...new Set([P.from, P.to])].filter(i => { const q = run.d.rooms[i]; return q && q.type !== 'boss' && !(run.host && run.host.room === i); })
    .map(i => ({i, who: run.foes.filter(o => o.alive && !o.aware && !o.dormant && !o.boss && !o.lt && !o.patrol && o.room === i)})).filter(q => q.who.length && up + q.who.length <= HARD.awake);
  if (!rooms.length) return null;
  const R = rooms.sort((a, b) => b.who.length - a.who.length || a.i - b.i)[0], heroes = run.heroes.filter(h => !h.downed);
  const o = pack.sort((a, b) => Math.min(...heroes.map(h => Math.hypot(h.x - b.x, h.y - b.y))) - Math.min(...heroes.map(h => Math.hypot(h.x - a.x, h.y - a.y))) || a.id - b.id)[0], to = R.who.sort((a, b) => a.id - b.id)[0];
  o.fetch = {room: R.i, x: to.x, y: to.y, until: run.t + HARD.runs}; return o; }
/* the runner's step: true while it runs. A taunt, a blow that roots it or its time turns it back to the fight */
export function runnerStep(run, f, move, woke){
  const F = f.fetch; if (!F) return false;
  if (f.taunt > 0 || run.t > F.until){ f.fetch = null; return false; }
  if (!move(F.x, F.y) && Math.hypot(F.x - f.x, F.y - f.y) > 2.2) return true;
  f.fetch = null; const up = run.foes.filter(o => o.alive && !o.aware && !o.dormant && !o.boss && !o.lt && o.hostW == null && o.room === F.room && Math.hypot(o.x - f.x, o.y - f.y) < HARD.wake);
  if (up.length) woke(up); return false; }

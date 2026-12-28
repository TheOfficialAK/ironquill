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
import { rng, hashSeed } from './rng.js';
import { passable, los } from './path.js';

export const HARD = {wits: 3, host: 40, file: 10, awake: 24, most: 30, reach: 4.4, gap: 1.6, runs: 14, wake: 9};
export const isHard = w => !!(w && w.wits >= HARD.wits);

/* the foe that stands beside this one: what its slot lacks */
const BESIDE = ['archer', 'healer', 'caster', 'skirmisher'];
export const beside = (f, n) => Object.assign({}, f.m, {role: f.role === 'archer' || f.role === 'caster' || f.role === 'healer' || f.role === 'summoner' ? 'brute' : BESIDE[n % BESIDE.length], affixes: []});

/* the host drawn up at the far end of the floor's great hall, its files facing the way in. spawn(slot, x, y, room) */
export function layHost(run, d, idx, spawn){
  run.host = null;
  const rm = d.rooms.find(q => q.court); if (!rm || !run.roster) return 0;
  const door = (rm.links || []).map(i => d.rooms[i]).filter(Boolean).sort((a, b) => Math.hypot(a.cx - d.start[0], a.cy - d.start[1]) - Math.hypot(b.cx - d.start[0], b.cy - d.start[1]))[0] || {cx: d.start[0], cy: d.start[1]};
  /* they face the doorway the party comes in by, across the hall from it, with open floor between (never drawn up on its step) */
  const inn = (x, y) => passable(d, x, y) && d.roomOf[y*d.W + x] === rm.id, M = {n: Infinity, x: door.cx, y: door.cy};
  for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (inn(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => d.roomOf[(y + b)*d.W + x + a] < 0 && passable(d, x + a, y + b))){
    const q = Math.hypot(x - door.cx, y - door.cy); if (q < M.n){ M.n = q; M.x = x; M.y = y; } }
  const side0 = [[M.x - rm.x, true, 1], [rm.x + rm.w - 1 - M.x, true, -1], [M.y - rm.y, false, 1], [rm.y + rm.h - 1 - M.y, false, -1]].sort((p, q) => p[0] - q[0])[0], wide = side0[1], far = side0[2];
  const len = wide ? rm.w : rm.h, across = wide ? rm.h : rm.w, from = Math.max(len*.45, HARD.wake + 1.5), gap = Math.max(1.1, Math.min(HARD.gap, (len - 1.6 - from)/6)), r = rng(hashSeed(run.seed >>> 0, 'host', idx));
  const mine = run.foes.filter(f => f.alive && f.room === rm.id && f.m && !f.boss && !f.lt && !f.kit && f.rank !== 'champion' && !f.keeps), taken = [];
  const free = (x, y) => passable(d, Math.floor(x), Math.floor(y)) && d.roomOf[Math.floor(y)*d.W + Math.floor(x)] === rm.id && !taken.some(q => Math.hypot(q[0] - x, q[1] - y) < 1) && !run.foes.some(q => !mine.includes(q) && q.alive && Math.hypot(q.x - x, q.y - y) < 1);
  const reaches = f => ['archer', 'caster', 'healer', 'summoner'].includes(f.role);
  mine.sort((a, b) => reaches(a) - reaches(b) || a.id - b.id);
  let n = 0;
  for (let row = 0; row < 7 && n < HARD.host; row++){
    const back = row % 2 === 1, at = from + row*gap; if (at > len - 1.5) break;      // (a rank of blades, then a rank that reaches over it)
    for (let k = 0; k < HARD.file && n < HARD.host; k++){
      const side = ((k + .5)/HARD.file - .5)*(across - 3) + (r() - .5)*.5, along = (far > 0 ? at : len - at) + (r() - .5)*.4;
      const x = rm.x + (wide ? along : across/2 + side), y = rm.y + (wide ? across/2 + side : along); if (!free(x, y)) continue;
      const j = mine.findIndex(f => reaches(f) === back), f = j >= 0 ? mine.splice(j, 1)[0] : spawn(k === (HARD.file >> 1) - 1 ? 'elite' : back ? 'ranged' : 'front', x, y, rm.id);
      taken.push([x, y]); f.x = f.px = x; f.y = f.py = y; if (f.home) f.home = [x, y];
      f.hostW = row < 2 ? 0 : row - 1; f.crowd = true; n++; } }
  for (const f of mine) f.hostW = 9;      // (whoever found no place comes last)
  const w0 = Math.min(...run.foes.filter(f => f.hostW != null).map(f => f.hostW)); if (n && w0) for (const f of run.foes) if (f.hostW != null) f.hostW -= w0;      // (a hall whose near half is broken ground: its first standing rank is the first)
  if (n) run.host = {room: rm.id, mouth: [M.x + .5, M.y + .5], called: 0, on: false, tick: -1};
  return n; }

/* once met, a host never loses a party that stands in its hall, columns or no */
export const hostKeeps = (run, heroes) => !!(run.host && run.host.on && heroes.some(h => run.d.roomOf[Math.floor(h.y)*run.d.W + Math.floor(h.x)] === run.host.room));

/* the first ranks hold their line until the party has come out to them over the open floor, or one of them is struck */
export function lineHolds(run, f, heroes){
  const H = run.host; if (!H || H.on || f.hp < f.maxHp || heroes.some(h => Math.hypot(h.x - f.x, h.y - f.y) < HARD.wake)) return false;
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
    H.up = up;
    if (!H.on && (up || run.foes.some(o => o.hostW === 0 && !o.alive))){ H.on = true; H.t = run.t; }
    if (H.on && size && run.t - H.t > 4 && all + size <= HARD.awake){ H.called = next; H.t = run.t; say(next, run.foes.filter(o => o.alive && !o.aware && o.hostW === next)); return false; } }
  const near = Math.min(...run.heroes.map(h => { const q = h.downed || h.dead ? Infinity : Math.hypot(h.x - f.x, h.y - f.y); return q < HARD.reach && los(run.d, f.x, f.y, h.x, h.y) ? q : Infinity; }));
  if (near < HARD.reach && !H.on){ H.on = true; H.t = run.t; }      // (the party come in behind it, by another way: whoever it passes turns on it, and the host with them)
  if (near < HARD.reach && (H.up < HARD.most || standDown(run, H, near + .6))){ H.up++; f.hostW = H.called; return false; }      // (a hero this near is met by whoever stands there, called or not; with the hall full it changes places with one who stands farther off)
  f.still = 'held in the host\'s back ranks'; f.stillT = run.t; return true; }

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

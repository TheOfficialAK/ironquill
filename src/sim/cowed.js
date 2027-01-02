/* They know who you are (the user, 27 Dec: "if company decides to go farm a low level dungeon how to make it
   'interesting'", then "Yes, build all of it"). In a dungeon more than four levels under the Company (company.js easyRun;
   a contract carries opts.cow from trip.js) its ordinary monsters know whom they are looking at, and many will not fight:
     - Each group makes up its mind as it notices the party, once, by the levels between them: more give way the further
       the Company stands above the place, fewer with a leader of their own beside them, far fewer when a green hero walks
       with the Company (sim/learner.js): they fancy their chances. Of a group that stood, the last break when half are down.
     - What each does is its family's way (MANNER): run for the dark, throw down their arms, lie down among the bones, or
       curl up small. Masters, lieutenants, champions, elites, a vault key's keeper, a quest's last floor and a lair's own
       hall always stand and fight.
     - One who runs with hands to do it warns the next room, which heaps what it has across its doorways. The front fighter
       breaks it down (sim/run.js busy 'bar'); those inside then give up or fight cornered, with nowhere to run.
   One who gives way is out of the fight there and then, and leaves what it carried and what it was worth to learn from, as
   if beaten: the finds and the experience are what they were. It is no kill: not in the count of the slain nor the Bestiary.
   It stays on the floor as it is (f.cowed), walks or lies there on its own account, and slinks off once the party has gone
   by. Its own dice (run.cow.r), so everything else falls as it would. Never in a raid, a Rift, a guild raid, the tower, an
   epic or a squad's settled contract. */
import { rng, hashSeed } from './rng.js';
import { findPath, los } from './path.js';
import { mouthsOf } from './dungeoncamp.js';

export const COWED = {over: 4, share: .35, per: .05, most: .8, led: .6, learner: .4, half: .5, brk: .7, run: 1.75, slink: 10, off: 7, gone: 10, bars: 2, near: 1.9, blow: .75, blows: [4, 7]};
/* a family's way: what the timid of it do, one word a share. Beasts and crawling things only run or curl up */
export const MANNER = {undead: 'sham sham run', barrow: 'sham sham hide', construct: 'sham', bound: 'sham hide', watchstone: 'sham', clockwrought: 'sham', shard: 'sham hide', cultist: 'yield yield run run', demon: 'run yield', fey: 'run run yield', crone: 'yield run',
  troll: 'run yield', giant: 'yield run', moon: 'run yield', hallowed: 'yield', aurora: 'yield run', gaunt: 'run yield', finfolk: 'run yield', drowned: 'hide run', gloom: 'hide run', lightless: 'hide run', wraith: 'hide run', moonlost: 'hide run', rootbound: 'hide', sylvan: 'hide run', fungal: 'hide',
  hollowborn: 'run hide', beast: 'run run hide', crag: 'run run hide', beetle: 'run hide', brood: 'run hide', lurker: 'run hide', storm: 'run', blight: 'run hide', rimeborn: 'run yield', stoked: 'yield run', petitioner: 'yield hide run', folded: 'run run hide', wicker: 'hide run', donor: 'yield run', hauler: 'yield run', wrecker: 'run hide yield', kept: 'hide run yield', poured: 'yield', chalkborn: 'sham hide sham', heronkin: 'sham run hide', nixen: 'yield sham run'};
const HANDS = new Set(['undead', 'cultist', 'demon', 'fey', 'crone', 'troll', 'giant', 'moon', 'gaunt', 'finfolk', 'rimeborn', 'hollowborn', 'stoked', 'petitioner', 'wicker', 'donor', 'hauler', 'wrecker', 'kept', 'poured', 'chalkborn', 'heronkin', 'nixen']);      /* those who would heap a doorway */
const LIES = new Set(['undead', 'barrow', 'bound']);      /* bones that lie down among the bones; what else plays dead goes still on its knees */
const famOf = f => (f.k && f.k.fam) || (f.m && f.m.fam) || 'undead', up = run => run.heroes.filter(h => h.alive && !h.downed);
const far = (f, L) => L.reduce((a, h) => Math.min(a, Math.hypot(h.x - f.x, h.y - f.y)), 99);

export function cowInit(run){ const H = run.heroes.filter(h => !h.learner && h.ally == null), gap = H.reduce((a, h) => a + (h.lv || 1), 0)/Math.max(1, H.length) - run.level; if (!(gap > COWED.over)) return;
  run.cow = {r: rng(hashSeed(run.seed, 'cowed')), p: Math.min(COWED.most, COWED.share + COWED.per*(gap - COWED.over))*(run.learnOn ? COWED.learner : 1), stood: [], bars: [], n: 0, said: {}}; }
/* who may give way at all */
const timid = (run, f) => f.alive && !f.boss && !f.kit && !f.lt && !f.elite && f.rank !== 'champion' && !f.keeper && !f.scoutGuard && !f.misfit && !f.minion && !f.summoned && !f.ember && !f.dormant && f.kind !== 'cage' && f.vsO == null
  && !(run.quest && run.d.lastFloor) && !(f.room >= 0 && run.d.rooms[f.room].type === 'boss');
const leads = f => f.elite || f.lt || f.rank === 'champion' || f.kit || f.boss;
const barOf = (run, room) => run.cow.bars.find(b => b.room === room) || null;
/* shut in behind what they heaped up: they hear and see nothing of the party until it comes down */
export const barredIn = (run, f) => run.cow.bars.length > 0 && f.room >= 0 && run.cow.bars.some(b => b.room === f.room && b.state !== 'open');

/* a group has just noticed the party: who of it gives way. True when `f` itself did */
export function cowMeet(run, f, group, A){ const C = run.cow, led = group.some(leads) ? COWED.led : 1, bar = barOf(run, f.room), G = group.filter(q => timid(run, q)); let n = 0, how = null;
  for (const q of G) if (C.r() < C.p*led){ how = giveWay(run, q, A, !!bar) || how; n++; }
  const left = group.filter(q => q.alive); if (left.length > 1 && !run.learnOn) C.stood.push({ids: left.map(q => q.id), n: group.length});
  if (n) tell(run, A, how, n, left.length); return !!f.cowed; }
/* one of them gives way, by its family's way */
function giveWay(run, f, A, cornered){ const C = run.cow, fam = famOf(f), W = (MANNER[fam] || 'run hide').split(' '); let mode = W[Math.floor(C.r()*W.length)], to = null;
  if (mode === 'run' && !(to = cornered ? null : bolt(run, f))) mode = W.find(m => m !== 'run') || 'hide';
  f.alive = false; f.target = null; f.cast = null; f.rush = null; f.openT = 0; f.anim.atk = 0; f.downed = mode === 'sham' && LIES.has(fam); f.cowed = {mode, t: run.t, path: to && to.path, room: to ? to.room : null, warn: !!(to && to.warn)}; C.n++;
  run.events.push({type: 'cowed', id: f.id, mode, x: f.x, y: f.y}); A.paid(f); return mode; }
/* where one would run: the nearest other room by a way that does not lead past the party, one of its own kind still in the
   dark before any other (it warns them), or null: nowhere to go */
function bolt(run, f){ const d = run.d, H = up(run), me = far(f, H), L = [];
  for (const rm of d.rooms){ if (rm.id === f.room || rm.type === 'boss' || rm.type === 'secret' || rm.type === 'vault') continue; const x = Math.floor(rm.cx), y = Math.floor(rm.cy), h = Math.min(...H.map(q => Math.hypot(q.x - rm.cx, q.y - rm.cy))); if (h < me + 3) continue;
    L.push({rm, x, y, kin: !run.roomSeen[rm.id] && HANDS.has(famOf(f)) && canBar(run, rm.id), w: Math.hypot(rm.cx - f.x, rm.cy - f.y)}); }
  L.sort((a, b) => (b.kin - a.kin) || a.w - b.w || a.rm.id - b.rm.id);
  for (const q of L.slice(0, 5)){ const p = findPath(d, f.x, f.y, q.x + .5, q.y + .5, {gateOpen: run.gateOpen}); if (!p || !p.length) continue; let x = f.x, y = f.y, ok = true, n = 0;
    for (const c of p){ const s = Math.max(1, Math.ceil(Math.hypot(c[0] - x, c[1] - y))); for (let i = 1; i <= s && n < 12; i++, n++){ const cx = x + (c[0] - x)*i/s, cy = y + (c[1] - y)*i/s; if (H.some(h => Math.hypot(h.x - cx, h.y - cy) < Math.min(1.3, me - .1))){ ok = false; break; } } if (!ok || n >= 12) break; x = c[0]; y = c[1]; }
    if (ok) return {path: p, room: q.rm.id, warn: q.kin}; }
  return null; }
/* may a room's own bar themselves in: two doorways at most, clear of anything set there, somebody ordinary inside */
function canBar(run, room){ const C = run.cow, d = run.d; if (C.bars.length >= COWED.bars*(run.floorIdx + 1) || C.bars.some(b => b.floor === run.floorIdx && (b.room === room || b.state !== 'open')) || run.roomSeen[room] || (run.quest && d.lastFloor)) return false;
  if (!run.foes.some(f => f.room === room && f.alive && !f.aware && !f.dormant && HANDS.has(famOf(f)))) return false; const M = mouthsOf(d, room); if (!M.length || M.length > 6) return false;
  const set = new Set(M); for (const t of d.traps || []) if (set.has(Math.floor(t.y)*d.W + Math.floor(t.x))) return false; for (const p of d.puzzles || []) if ((p.cells || []).some(c => set.has(c))) return false;
  return !(d.gates || []).some(([x, y]) => set.has(y*d.W + x)) && !['chasm', 'bridge', 'hidden', 'block'].some(k => d[k] && M.some(i => d[k][i])); }

const LINES = {run: ['They take one look at the Company and run.', 'Word of the Company has come this far down: they scatter.', 'Nobody here means to be the one who tried. They bolt.'], yield: ['Weapons clatter on the stones. They will not fight the Company.', 'They go down on their knees before a blow is struck.'],
  sham: ['They drop where they stand and lie very still.', 'All at once there is nobody here but bones.'], hide: ['They shrink into the corners and hope to be overlooked.', 'They fold up small and do not stir.']};
function tell(run, A, how, n, left){ const C = run.cow, k = left ? how + '+' : how; if (C.said[k] === run.floorIdx) return; C.said[k] = run.floorIdx; const L = LINES[how]; A.log(L[Math.floor(C.r()*L.length)] + (left ? ' The rest stand.' : ''), ''); }

/* one tick: those who gave way on their own account, the groups whose nerve is going, the doorways heaped up */
export function cowTick(run, dt, A){ const C = run.cow, H = up(run); if (!H.length) return;
  for (const f of run.foes){ const q = f.cowed; if (!q || q.gone) continue; const dd = far(f, H);
    if (q.mode === 'run'){ if (run.t - q.t < .35) continue;
      let left = ((f.k && f.k.speed) || 1.4)*(q.slow ? .8 : COWED.run)*dt; f.anim.walk = (f.anim.walk || 0) + left;
      while (left > 0 && q.path && q.path.length){ const [x, y] = q.path[0], l = Math.hypot(x - f.x, y - f.y); if (l > 1e-6) f.facing = (x - f.x) - (y - f.y) >= 0 ? 1 : -1; if (l <= left){ f.x = x; f.y = y; q.path.shift(); left -= l; } else { f.x += (x - f.x)/l*left; f.y += (y - f.y)/l*left; left = 0; } }
      if (q.path && q.path.length && !(dd > COWED.gone && !H.some(h => los(run.d, h.x, h.y, f.x, f.y)))) continue;
      q.gone = true; if (q.warn && canBar(run, q.room)) C.bars.push({room: q.room, floor: run.floorIdx, cells: mouthsOf(run.d, q.room), state: 'shut', hit: 0, at: run.t}); }
    else if (run.tick % 20 === 0 && !run.inFight && run.t - q.t > COWED.slink && dd > COWED.off){ const to = bolt(run, f); if (to){ f.downed = false; Object.assign(q, {was: q.mode, mode: 'run', slow: true, t: run.t, path: to.path, warn: false}); } else if (dd > COWED.gone) q.gone = true; } }
  if (run.tick % 5 === 0 && C.stood.length){ const by = new Map(run.foes.map(f => [f.id, f]));
    C.stood = C.stood.filter(S => { const L = S.ids.map(i => by.get(i)).filter(f => f && f.alive); if (!L.length) return false; if (L.length > S.n*COWED.half || L.some(leads)) return true;
      let how = null, n = 0; for (const f of L) if (timid(run, f) && C.r() < COWED.brk){ how = giveWay(run, f, A, !!barOf(run, f.room)) || how; n++; } if (n) tell(run, A, how, n, L.length - n); return false; }); }
  for (const b of C.bars) if (b.floor === run.floorIdx && b.state === 'break' && !(run.busy && run.busy.b === b)) b.state = 'shut';      /* (broken off: begun again when they are back at it) */
  for (const b of C.bars) if (b.floor === run.floorIdx && b.state === 'shut'){
    if (run.foes.some(f => f.alive && f.aware && f.room === b.room)){ burst(run, b); continue; }      // (roused some other way: they push out through it themselves)
    if (run.busy || run.inFight || run.descending || run.door) continue; const W = run.d.W, L = A.leader(); if (!L) continue;
    const c = b.cells.find(i => Math.hypot((i % W) + .5 - L.x, ((i/W) | 0) + .5 - L.y) < COWED.near); if (c == null) continue;
    b.state = 'break'; run.busy = {kind: 'bar', b, c, t: 0, n: 0, need: COWED.blows[0] + Math.floor(C.r()*(COWED.blows[1] - COWED.blows[0] + 1))}; run.goal = null; A.log('The doorway is heaped with whatever they could drag to it. Something breathes hard on the other side.', 'warn'); } }
/* the front fighter breaks it down, the rest stand ready behind (run.busy kind 'bar') */
export function barStep(run, heroes, dt, A){ const B = run.busy, b = B.b, W = run.d.W, x = (B.c % W) + .5, y = ((B.c/W) | 0) + .5; B.t += dt;
  const pool = heroes.filter(h => !h.learner), h = heroes.find(q => q.id === B.who) || (pool.length ? pool : heroes).slice().sort((p, q) => (A.isTank(q) - A.isTank(p)) || (A.isFront(q) - A.isFront(p)) || p.id - q.id)[0]; B.who = h.id;
  for (const q of heroes) if (q !== h) q.anim.work = 0;
  if (!B.there){ if (A.move(h, x, y, 1.05, 1.1) || Math.hypot(h.x - x, h.y - y) < 1.3 || B.t > 5) { B.there = true; B.next = B.t + .3; } return; }
  h.facing = (x - h.x) - (y - h.y) >= 0 ? 1 : -1; if (B.t < B.next) return;
  B.next = B.t + COWED.blow; B.n++; b.hit = B.n/B.need; h.anim.atk = .3; run.events.push({type: 'barhit', id: h.id, x, y, room: b.room, last: B.n >= B.need});
  if (B.n >= B.need){ run.busy = null; burst(run, b); A.log(`${h.name} brings it down, and the room behind it is a room full of cornered things.`, ''); } }
function burst(run, b){ b.state = 'open'; b.openT = run.t; if (run.busy && run.busy.b === b) run.busy = null; const W = run.d.W; for (const i of b.cells) run.events.push({type: 'dust', x: (i % W) + .5, y: ((i/W) | 0) + .5}); }
/* how many would not fight this contract, for the card, the result and the talk */
export const gaveWay = run => run.cow ? run.cow.n : 0;
/* a new floor: nobody and nothing of the one above */
export function cowFloor(run){ run.cow.stood = []; run.cow.bars = run.cow.bars.map(b => ({floor: b.floor, room: -1, cells: [], state: 'open'})); }

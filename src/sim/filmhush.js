/* A dungeon that turns, kind 'hush' (sim/films.js; the user, 29 Dec: "one's a place to cross without waking anything").
   One great hall stands across the only way to the lair, and it is full of sleepers. The Company stops at its door, puts
   a hand round every light, and goes over in single file, a step at a time.
   - The sleepers are not the contract's monsters: nobody fights one, nothing is paid for one, and the hall's own foes wait
     in the rooms either side of it, so a visit is worth what it always was.
   - No dice. Every step past a sleeper makes as much noise as whoever takes it: what they wear (NOISE), how deft they are
     (herostats Dexterity), and how near they must pass. A noise makes the nearest turn over, and everybody stands like
     stone till it settles; too much of it and the hall wakes, from the noise outwards, and they run for the far door and
     put their shoulders to it. The price is a share of health for whoever is last through, never a fall.
   - Once the master falls the hall is not as it was, and they come back through it (HUSH_ENDS).
   view/filmhush.js draws it. */
import { findPath, passable } from './path.js';
import { statsOf, statMod } from './herostats.js';
import { hashSeed, rng } from './rng.js';
import { isOpenAir } from './settings.js';
import { T, hallsBetween } from './dungeon.js';
import { isTank, isScout } from './classes.js';

export const HUSH = {gather: 15, hood: 3.4, pace: .4, gap: 2, clear: 1.05, most: 34, reach: 2, turn: .8, wake: [2.7, 3.35, 4], still: [2.4, 3.6], pause: 4.2, ring: 8, run: 1.5, claw: .1, bar: 3.2, off: 1.3};
const NOISE = {knight: 1, paladin: .95, berserker: .7, cleric: .6, bard: .55, warlock: .4, mage: .4, ranger: .24, rogue: .14};
const HOST = new Set(['crypt', 'barrow', 'vault', 'tower', 'gate', 'abbey', 'temple']);
export const HUSH_ENDS = {host: ['dawn', 'rise', 'gone']};
export function hushWhy(where, o){ if (where.special || where.unique || where.wits || where.rift || where.north || isOpenAir(where)) return null;
  if (o.wx === 'flood' || o.wx === 'drip') return null; return HOST.has(where.kind) ? 'host' : null; }
export function hushTurns(where, why, last, r){ const L = HUSH_ENDS[why].filter(x => !last || x !== last.end); return {end: L[Math.floor(r()*L.length)], n: Math.floor(r()*3)}; }

/* ------------------------------------------------------------------ the hall laid out as the floor is built */
const cellOf = (d, x, y) => Math.floor(y)*d.W + Math.floor(x);
export function hushFloor(run, A){ const d = run.d, W = d.W; run.flm = null;
  if (!d.lastFloor){ if (run.floorIdx === run.floors - 2) A.log('It is very quiet on the stair down. Not empty. Quiet.', 'warn'); return; }
  const E = d.rooms[d.exit], s = cellOf(d, d.start[0], d.start[1]), G = {gateOpen: true};
  const open = Object.assign({}, d, {tiles: d.tiles.map((t, i) => t === T.SEAL || d.bridge && d.bridge[i] ? T.FLOOR : t)});      /* every barrier open, to find the way over */
  const before = m => { let n = 0, all = 0; const q = [s], S = new Uint8Array(W*d.H); S[s] = 1; while (q.length){ const i = q.pop(); if (d.roomOf[i] >= 0) n++; for (const j of [i + 1, i - 1, i + W, i - W]) if (j >= 0 && j < S.length && !S[j] && d.tiles[j] !== T.VOID && d.roomOf[j] !== m.id){ S[j] = 1; q.push(j); } } for (let i = 0; i < d.roomOf.length; i++) if (d.roomOf[i] >= 0) all++; return n/all; };
  for (const m of hallsBetween(d).map(m => Object.assign(m, {far: m.area*(.35 + Math.min(.65, before(m)*1.8))})).sort((a, b) => b.far - a.far || a.id - b.id)){ const R = d.rooms[m.id], inR = (x, y) => d.roomOf[cellOf(d, x, y)] === m.id;
    const P = findPath(open, d.start[0], d.start[1], E.cx, E.cy, G); if (!P) return; let a = P.findIndex(p => inR(p[0], p[1])), b = a; while (b + 1 < P.length && inR(P[b + 1][0], P[b + 1][1])) b++; if (a < 1 || b - a < 3) continue;
    /* the way over bends round the middle of the hall, so they are never in a straight run for the door */
    const [ax, ay] = P[a], [bx, by] = P[b], l = Math.hypot(bx - ax, by - ay) || 1, mid = [[R.x + R.w/2, R.y + R.h/2], [(ax + bx)/2 - (by - ay)/l*2.4, (ay + by)/2 + (bx - ax)/l*2.4], [(ax + bx)/2 + (by - ay)/l*2.4, (ay + by)/2 - (bx - ax)/l*2.4]].map(([x, y]) => [Math.floor(x) + .5, Math.floor(y) + .5]).filter(([x, y]) => A.free(x, y) && inR(x, y));
    const via = mid[(run.turning.n || 0) % Math.max(1, mid.length)], p1 = via && findPath(d, ax, ay, via[0], via[1], G), p2 = via && findPath(d, via[0], via[1], bx, by, G), over = p1 && p2 && [...p1, ...p2].every(p => inR(p[0], p[1])) ? [[ax, ay], ...p1, ...p2] : P.slice(a, b + 1);
    const way = [...P.slice(Math.max(0, a - 9), a), ...over, ...P.slice(b + 1, b + 8)].map(p => [p[0], p[1]]).filter((p, i, L) => !i || p[0] !== L[i - 1][0] || p[1] !== L[i - 1][1]);
    const len = [0]; for (let i = 1; i < way.length; i++) len.push(len[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
    const i0 = way.findIndex(p => inR(p[0], p[1])); let i1 = way.length - 1; while (i1 > i0 && !inR(way[i1][0], way[i1][1])) i1--;
    const F = {k: 'hush', floor: run.floorIdx, room: m.id, src: [R.x + R.w/2, R.y + R.h/2], way, len, a: len[i0], b: len[i1], ph: 'wait', t0: null, end: run.turning.end, stir: 0, woke: null, turned: 0, sl: [], hits: 0, hood: 0};
    F.rest = restOf(run, F, way, i1); if (F.rest.length < run.heroes.length) continue;
    const bare = d.props.filter(p => inR(p.x, p.y) && PLAIN(p)); for (const p of bare) if (p.solid) d.block[cellOf(d, p.x, p.y)] = 0;      /* (nothing stands in the hall but them) */
    F.sl = lay(run, F, R, inR); if (F.sl.length < 9){ for (const p of bare) if (p.solid) d.block[cellOf(d, p.x, p.y)] = 1; continue; } F.loud = 3.1/Math.max(4, F.sl.filter(z => z.near <= HUSH.reach).length); run.flm = F;
    F.zone = new Uint8Array(W*d.H); for (let i = 0; i < F.zone.length; i++) if (d.roomOf[i] === m.id) F.zone[i] = 1;
    { const S = F.side = new Uint8Array(W*d.H), q = [s]; S[s] = 1; while (q.length){ const i = q.pop(); for (const j of [i + 1, i - 1, i + W, i - W]) if (j >= 0 && j < S.length && !S[j] && d.tiles[j] >= 1 && d.roomOf[j] !== m.id){ S[j] = 1; q.push(j); } } for (let i = 0; i < S.length; i++) if (d.roomOf[i] === m.id) S[i] = 0; }      /* this side of it */
    for (const z of F.sl) d.block[cellOf(d, z.x, z.y)] = 1;
    d.traps = d.traps.filter(t => !inR(t.x, t.y)); for (const c of d.deco) if (c.type === 'itorch' && c.c >= R.x - 1 && c.c <= R.x + R.w && c.r >= R.y - 1 && c.r <= R.y + R.h) c.off = true;
    /* whoever lived in the hall waits either side of it: the same foes, a room along */
    const beyond = []; for (const f of run.foes) if (inR(f.x, f.y) || f.patrol && f.patrol.way.some(p => inR(p[0], p[1]))){ f.patrol = null; if (!inR(f.x, f.y)) continue; beyond.push(f); }
    const near = d.rooms.filter(q => q.id !== m.id && q.id !== d.exit && q.type !== 'entrance' && q.type !== 'vault').sort((p, q) => Math.hypot(p.cx - R.cx, p.cy - R.cy) - Math.hypot(q.cx - R.cx, q.cy - R.cy)).slice(0, 4), r = rng(hashSeed(run.seed, 'hushfoes'));
    /* and what stood in it: a thing worth searching a room along too, out in the open, so nothing is lost; the rest was never there */
    const open9 = (x, y, id) => [-1, 0, 1].every(v => [-1, 0, 1].every(u => d.roomOf[cellOf(d, x + u, y + v)] === id && A.free(x + u, y + v)));
    for (const p of bare){ let put = false; if (p.search) for (let k = 0; k < 90 && !put && near.length; k++){ const q = near[k % near.length], x = Math.floor(q.x + r()*q.w) + .5, y = Math.floor(q.y + r()*q.h) + .5; if (!open9(x, y, q.id) || d.props.some(o => o !== p && Math.hypot(o.x - x, o.y - y) < 1) || d.traps.some(o => Math.hypot(o.x - x, o.y - y) < 1.5) || run.foes.some(o => Math.hypot(o.x - x, o.y - y) < 1)) continue; p.x = x; p.y = y; if (p.solid) d.block[cellOf(d, x, y)] = 1; put = true; } if (!put && !p.search){ p.type = 'gone'; p.solid = false; p.light = null; } else if (!put && p.solid){ p.type = 'gone'; p.solid = false; } }
    for (const f of beyond){ let put = false; for (let k = 0; k < 60 && !put && near.length; k++){ const q = near[k % near.length], x = Math.floor(q.x + r()*q.w) + .5, y = Math.floor(q.y + r()*q.h) + .5; if (d.roomOf[cellOf(d, x, y)] !== q.id || !A.free(x, y) || run.foes.some(o => o !== f && Math.hypot(o.x - x, o.y - y) < .9)) continue; f.x = f.px = x; f.y = f.py = y; f.room = q.id; if (f.post) f.post = [x, y]; put = true; } }
    return; } }
/* room to stand on the far side, for everyone, spread as people stand who have just stopped holding their breath */
function restOf(run, F, way, i1){ const d = run.d, W = d.W, G = way[i1 + 1]; if (!G) return []; const s = cellOf(d, ...G), q = [s], seen = new Map([[s, 0]]), L = []; for (let n = 0; n < q.length && q.length < 220; n++){ const i = q[n], k = seen.get(i); if (k > 11) continue;
    for (const j of [i + 1, i - 1, i + W, i - W]){ if (seen.has(j) || !passable(d, j % W, Math.floor(j/W), false) || d.roomOf[j] === F.room) continue; seen.set(j, k + 1); q.push(j); } }
  for (const i of q){ const x = i % W + .5, y = Math.floor(i/W) + .5; if (seen.get(i) < 1 || L.some(p => Math.hypot(p[0] - x, p[1] - y) < 1.35)) continue; L.push([x, y]); } return L.slice(0, 12).reverse(); }
/* furniture and litter: not the pillars, nor anything locked, hidden or part of something */
const PLAIN = p => !p.chest && !p.cache && !p.secret && !p.part && !p.key && !p.hidden && !p.cased && !/^(pz_|ipillar|f_pillar|ichest|istand|pedestal|gone)/.test(p.type);
/* the sleepers: in ranks either side of the way over, as they were set down, turned towards it */
function lay(run, F, R, inR){ const d = run.d, L = [], r = rng(hashSeed(run.seed, 'hushlay')), along = R.w >= R.h;
  const dist = (x, y) => { let best = 99, at = 0; for (let s = F.a - 1.5; s <= F.b + 1.5; s += .25){ const p = pointAt(F, s), q = Math.hypot(p[0] - x, p[1] - y); if (q < best){ best = q; at = s; } } return [best, at]; };
  const cells = []; for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++) if (inR(x, y) && !d.block[y*d.W + x] && d.tiles[y*d.W + x] === 1) cells.push([x + .5, y + .5, ...dist(x + .5, y + .5)]);
  cells.sort((p, q) => p[2] - q[2]);      /* (the ranks by the way first, however large the hall) */
  const odd = Math.floor(r()*2); for (const [x, y, near, at] of cells){ const u = along ? Math.floor(x) - R.x : Math.floor(y) - R.y, v = along ? Math.floor(y) - R.y : Math.floor(x) - R.x; if ((u + odd) % 2 || (v + odd) % 2 || L.length >= HUSH.most) continue; if (near < HUSH.clear || at < F.a - .2 || at > F.b + .2) continue; if (r() < .24) continue;      /* (gaps in the ranks, so each can be told from the next) */
    const q = pointAt(F, at); L.push({id: -400 - L.length, n: L.length, x: x + (r() - .5)*.16, y: y + (r() - .5)*.16, near, at, rank: v, look: Math.floor(r()*997), face: (q[0] - x) - (q[1] - y) >= 0 ? 1 : -1, t: null, up: null}); }
  return L; }
export function pointAt(F, s){ const {way, len} = F; if (s <= 0) return way[0]; for (let i = 1; i < len.length; i++) if (len[i] >= s){ const k = (s - len[i - 1])/Math.max(1e-6, len[i] - len[i - 1]); return [way[i - 1][0] + (way[i][0] - way[i - 1][0])*k, way[i - 1][1] + (way[i][1] - way[i - 1][1])*k]; } return way[way.length - 1]; }

/* the hall is left till everything this side of it is seen (run.js endZone) */
export const hushZone = run => { const F = run.flm; return F && F.k === 'hush' && F.floor === run.floorIdx && F.ph === 'wait' ? F.zone : null; };
/* from the door to the far side: lights covered, so nothing beyond the hall sees them coming (run.js foeAct) */
const CROSSING = new Set(['gather', 'hood', 'over', 'woke', 'bar']);
/* how much of a noise someone makes at each step */
export const noiseOf = h => (NOISE[h.cls] == null ? .5 : NOISE[h.cls])*Math.max(.4, 1 - .16*statMod(statsOf(h).dex, h.lv));
export const hushed0 = run => { const F = run.flm; return !!F && F.k === 'hush' && F.floor === run.floorIdx && CROSSING.has(F.ph); };

const say = (run, ph, x, y, n) => run.events.push({type: 'film', k: 'hush', ph, x, y, n});
const d0 = (run, h) => run.d.roomOf[cellOf(run.d, h.x, h.y)];
/* whatever they were making for past the hall, they stop at its door first */
export function hushStop(run, g, L){ const F = run.flm; if (F.k !== 'hush' || F.ph !== 'wait' || !L || !F.side[cellOf(run.d, L.x, L.y)] || F.side[cellOf(run.d, g.x, g.y)]) return g; const p = pointAt(F, F.a - .9); return {x: p[0], y: p[1], why: 'hush', near: 1}; }
export function hushBegin(run, heroes, A){ const F = run.flm; if (!F || F.k !== 'hush' || F.ph !== 'wait') return; F.ph = 'gather'; F.pt = 0; F.t0 = run.t; run.busy = {kind: 'hush'}; run.goal = null;
  /* the lightest foot first, the loudest in the middle where the most hands can steady them, somebody solid last */
  const L = heroes.slice().sort((a, b) => (isScout(b) ? 1 : 0) - (isScout(a) ? 1 : 0) || noiseOf(a) - noiseOf(b)), tail = L.filter(isTank).pop(); if (tail){ L.splice(L.indexOf(tail), 1); L.push(tail); }
  for (const h of heroes){ if (h.act) h.act.prop.claim = 0; h.act = null; h.path = null; h.anim.work = 0; }
  F.file = L.map(h => h.id); F.at = {}; L.forEach((h, i) => { F.at[h.id] = F.a - .9 - i*HUSH.gap; }); F.heard = {}; F.lead = L[0].id;
  A.log(`${L[0].name} stops dead in the doorway and holds up a fist. The hall ahead is full, and none of them are breathing.`, 'warn'); A.told('door'); say(run, 'door', L[0].x, L[0].y); }
function turnOver(run, F, h, z, A){ F.turned++; const [lo, hi] = HUSH.still; F.freeze = run.t + lo + (hi - lo)*((z.look % 100)/100); z.t = run.t; F.by = h.id; say(run, 'turn', z.x, z.y); A.told('turn');
  A.log([`Something catches on ${h.name}'s foot and rings. One of them lifts its head. Nobody moves.`, `A strap creaks on ${h.name}. Close by, a hand of bone closes, and opens again.`, `${h.name} sets a foot down badly. The nearest of them turns its face to the sound, and waits.`][F.turned % 3], 'warn'); }
function wake(run, F, h, A){ F.ph = 'woke'; F.woke = F.wokeT = run.t; F.freeze = 0; F.src = [h.x, h.y]; F.by = h.id; for (const z of F.sl) z.up = run.t + .25 + Math.hypot(z.x - h.x, z.y - h.y)/HUSH.ring; say(run, 'wake', h.x, h.y); A.told('wake');
  A.log(`One sound too many. All down the hall they get to their feet. "Run," says nobody, because everybody already is.`, 'bad'); }

export function hushTick(run, heroes, fighting, A){ const F = run.flm, dt = A.DT;
  if (F.ph === 'wait'){ if (!fighting && !run.busy && run.tick % 4 === 0 && heroes.some(h => F.zone[cellOf(run.d, h.x, h.y)] && d0(run, h) === F.room)) hushBegin(run, heroes, A); return; }
  if (!run.busy && !fighting && CROSSING.has(F.ph)) run.busy = {kind: 'hush'};      /* (broken off: back to it) */
  if (F.ph === 'woke' || F.ph === 'bar') for (const z of F.sl) if (z.up != null && run.t > z.up + .9){ z.px = z.x; z.py = z.y; const e = pointAt(F, F.b - .6 - (z.n % 5)*.8), l = Math.hypot(e[0] - z.x, e[1] - z.y); if (l > 1.5 + (z.n % 5)*.7){ const k = HUSH.off*dt/l, nx = z.x + (e[0] - z.x)*k, ny = z.y + (e[1] - z.y)*k; if (!F.sl.some(q => q !== z && Math.hypot(q.x - nx, q.y - ny) < 1.05 && Math.hypot(q.x - z.x, q.y - z.y) > Math.hypot(q.x - nx, q.y - ny))){ z.x = nx; z.y = ny; z.going = run.t; } } }
  if (F.ph === 'out') hushBack(run, F, A); }

/* the crossing itself: run.js gives it the party while run.busy is its own */
export function hushStep(run, heroes, A){ const F = run.flm, dt = A.DT; if (!F || F.k !== 'hush'){ run.busy = null; return; } F.pt += dt; run.stallT = 0;
  const file = F.file.map(id => heroes.find(h => h.id === id)).filter(h => h && !h.downed); for (const h of heroes) if (!F.file.includes(h.id)){ F.file.push(h.id); F.at[h.id] = F.a - .9 - (F.file.length - 1)*HUSH.gap; }
  if (run.prog) run.prog.t = run.prog.rt = 0;
  const go = (h, s, k, near) => { h.thruT = run.t + .2; const p = pointAt(F, s); return A.move(h, p[0], p[1], near || .22, k); }, off = Math.max(0, F.rest.length - file.length), clear = (h, k) => { const p = F.rest[Math.min(F.rest.length - 1, off + file.indexOf(h))]; h.thruT = run.t + .2; return A.move(h, p[0], p[1], .3, k); };
  if (F.ph === 'gather'){ let all = true; for (const h of file) if (!go(h, F.at[h.id], .8, .4)) all = false; if (all || F.pt > HUSH.gather){ F.ph = 'hood'; F.pt = 0; say(run, 'hood', file[0].x, file[0].y); A.log('They wrap the lamps in their hands, tie down what rattles, and go in one behind the other.'); } return; }
  if (F.ph === 'hood'){ F.hood = Math.min(1, F.pt/HUSH.hood); for (const h of file){ h.anim.work = h.id === F.lead ? 'fist' : 'tiedown'; } if (F.pt > HUSH.hood){ F.ph = 'over'; F.pt = 0; F.next = (F.a + F.b)/2; for (const h of file) h.anim.work = 0; A.told('over'); } return; }
  if (F.ph === 'over'){ const held = run.t < (F.freeze || 0); let done = true;
    for (const h of file){ const s = F.at[h.id], end = F.b + .9, p = pointAt(F, s), far = Math.hypot(h.x - p[0], h.y - p[1]), ahead = file[file.indexOf(h) - 1];
      if (s >= end){ h.anim.work = 0; if (!clear(h, HUSH.pace*1.5)) done = false; else h.anim.work = 'lookback'; continue; } done = false;
      if (held){ h.anim.work = 'still'; continue; } h.anim.work = 'creep'; if (far < .7 && (!ahead || F.at[ahead.id] - s > HUSH.gap*.75 || F.at[ahead.id] > F.b + .5)) F.at[h.id] = s + HUSH.pace*2.6*dt; go(h, F.at[h.id], far > .9 ? .8 : HUSH.pace, .06);
      for (const z of F.sl){ if (z.near > HUSH.reach || F.heard[h.id + ':' + z.n] || s < z.at) continue; F.heard[h.id + ':' + z.n] = 1; const was = Math.floor(F.stir/HUSH.turn); F.stir += noiseOf(h)*(1 - (z.near - .9)/(HUSH.reach - .6))*F.loud; if (F.stir >= HUSH.wake[run.turning.n || 0]){ wake(run, F, h, A); return; } if (Math.floor(F.stir/HUSH.turn) > was){ turnOver(run, F, h, z, A); return; } } }
    /* halfway, one of them breathes out, for no reason at all */
    if (!held && !F.sigh && F.at[F.lead] > F.next){ F.sigh = run.t; F.freeze = run.t + HUSH.pause; say(run, 'sigh', F.src[0], F.src[1]); A.told('sigh'); A.log('Halfway over, the whole hall lets out one long breath.', 'warn'); }
    if (done || F.pt > 150) across(run, F, A, file); return; }
  if (F.ph === 'woke'){ let all = true; for (const h of file){ h.anim.work = 0; const s = Math.max(F.at[h.id], F.a - 2), end = F.b + .9; F.at[h.id] = Math.min(end, s + HUSH.run*2.6*dt); if (F.at[h.id] >= end ? !clear(h, HUSH.run) : (go(h, F.at[h.id], HUSH.run, .5), true)) all = false; }
    /* whoever is last through pays for it: a hand out of the dark as the nearest get up */
    if (run.t - F.wokeT > .5) for (const h of file.slice().reverse()){ if (F.hits >= 2 || F.clawed && F.clawed[h.id] || F.at[h.id] > F.b - .3) continue; const z = F.sl.find(q => q.strike == null && q.up != null && run.t > q.up + .1 && Math.hypot(q.x - h.x, q.y - h.y) < 1.75); if (z){ (F.clawed = F.clawed || {})[h.id] = 1; F.hits++; z.strike = run.t; A.hurtPct(h, HUSH.claw); } }
    if (all || F.pt > 220 || run.t - F.wokeT > 22){ F.ph = 'bar'; F.pt = 0; say(run, 'bar', ...pointAt(F, F.b + .8)); A.log('They go through the far door in a heap, and put it to, and put their backs to it.', 'bad'); A.told('bar'); } return; }
  if (F.ph === 'bar'){ file.forEach((h, i) => { h.anim.work = i >= file.length - 2 ? 'braced' : i % 2 ? 'doubled' : 'lookback'; }); if (F.pt > HUSH.bar) across(run, F, A, file); } }
function across(run, F, A, file){ for (const h of file){ h.anim.work = 0; h.path = null; } run.busy = null; F.ph = 'past'; F.hood = 0; F.pastT = run.t; run.goal = null; const d = run.d; for (let i = 0; i < F.zone.length; i++) if (F.zone[i]) run.explored[i] = 1; if (d.rooms[F.room] && run.roomSeen) run.roomSeen[F.room] = true;
  if (F.woke == null){ A.log('The last of them is through. Somebody remembers to breathe.', 'gold'); A.told('past'); say(run, 'past', ...pointAt(F, F.b + 1)); } }

/* the master is down: the same hall lies between them and the day, and it is not as it was */
export function hushMaster(run, A){ const F = run.flm; if (F.ph !== 'past' && F.ph !== 'out') return false; if (F.ph === 'out') return true; F.ph = 'out'; F.outT = run.t; run.arena = false; run.engaging = false; run.stallT = 0; run.goal = null; if (F.woke != null) F.end = 'gone';
  const d = run.d; for (const z of F.sl){ if (F.end === 'gone'){ z.fell = true; z.up = null; } else if (F.end === 'rise') z.up = run.t; }
  A.told('fell'); say(run, 'fell', ...F.src); return true; }
function hushBack(run, F, A){ if (F.seen != null) return; const L = run.heroes.find(h => h.alive !== false && !h.downed && F.zone[cellOf(run.d, h.x, h.y)]) || run.heroes.find(h => Math.hypot(h.x - pointAt(F, F.b + .6)[0], h.y - pointAt(F, F.b + .6)[1]) < 1.6); if (!L) return; F.seen = run.t; A.told(F.end); say(run, F.end, ...F.src);
  A.log({dawn: 'A piece of the roof has come down with the master, and the daylight stands in the hall like a pillar. None of the sleepers has stirred for it.', rise: 'They are on their feet, every one of them, in two ranks, and they have left a way down the middle. As the Company comes level, they bow their heads.', gone: 'The hall is empty mail and old bones, lying where they stood. Whatever held them up was holding on to the master.'}[F.end], F.end === 'gone' ? undefined : 'gold'); }
export const hushGoal = run => { const F = run.flm; if (!F || F.k !== 'hush' || F.ph !== 'out') return null; const p = pointAt(F, Math.max(0, F.a - 3)); return {x: p[0], y: p[1], why: 'film', near: 1.4}; };
export function hushLines(run){ const F = run.flm; if (!F || F.t0 == null || F.floor !== run.floorIdx) return []; const t = {gather: 'Someone is asleep in there. A great many of them.', hood: 'Lamps covered. Not a word.', over: run.t < (F.freeze || 0) ? 'One of them heard that. Nobody moves.' : 'One behind the other, and softly.', woke: 'They are awake. Run.', bar: 'The door holds, so far.'}[F.ph];
  return t ? [{text: t, tip: 'filmHush', col: F.ph === 'woke' || F.ph === 'bar' ? 'red' : 'dim'}] : []; }

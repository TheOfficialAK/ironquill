// The progress watchdog (iq-m5-232; the history audit's prevention kind 3, signed off 11 Nov). A contract must make
// something new at least every PROG.limit of game time outside camp and fights: a room or a cell seen, a foe down, a find,
// a step down, a puzzle's or a quest's step, the leader nearer its goal than ever before. When nothing new has happened
// for that long, the party takes stock and, as a last resort, forces the way forward, one rung at a time:
//   1 another way: the goal and paths dropped, the passed-by wings and puzzles back on the list, the end decided if known
//   2 forced: the strongest hero walks to the barrier on the way (or a lost key's lock) and breaks it over a few seconds, a
//     light wound and a share of the floor's finds the cost, never a key conjured; a vault they cannot get at left for another day
//   3 the way found: a hero studies the walls for a few seconds, and old marks show the route to the stairs or the lair, no more
//   4 on along that route, walked; with no way at all, or stalled on it again, they turn back on foot to the floor's entrance
//     and the contract ends as a fall back (its usual cost). Nothing is skipped: no fade, no jump, nobody moved but by walking
//     (the user, 11 Nov: "either they find a way or turn back entirely"; iq-m5-227)
// Each rung is logged as a warning (run.prog.warn, the chronicle's line and a word from the leader) so the cause still
// gets fixed: the policing reports every one (tools/police/watch.mjs). It is the sim's own: no dice, nothing from the
// clock, so a replay forces the same way at the same tick and determinism holds.
import { noteForced } from './watchdog.js';

const HOUR = 1800/24;      // (a game hour in run seconds, as sim/realm.js DAY/24: read here as a number, realm.js being part of a cycle with run.js)
export const PROG = {limit: HOUR/4, every: 20, gain: 1, stints: 3, pace: 4, walk: 8, waitMax: 30,
  loot: .1, study: 4, near: 1, outMax: HOUR/2, settle: 2};      // (iq-m5-227: the share of the floor's finds a forced way costs, seconds a hero studies the walls, cells either side of the route the marks show, the most a walk out may take before they are counted out)

/* the leader's words at each rung (spoken through the run's own bubble, from the talk stream) */
const SAY = {
  1: ['This is going nowhere. Another way.', 'We have been round this twice. Think.', 'Stop. Let us look at this again.', 'Back up. There has to be another way on.'],
  2: ['Enough. We break it.', 'Stand back. It comes down.', 'No more fiddling. Force it.', 'We go through, one way or another.'],
  3: ['Give me a moment with these walls.', 'Wait. There are marks here.', 'Someone scratched something here. Let me look.'],
  study: ['There. Someone mapped the way on.', 'Old chalk marks. They lead on.', 'Scratched in the stone: this way.'],
  none: ['Nothing. These marks lead nowhere.', 'No way on that I can see.'],
  4: ['Follow the marks. On we go.', 'This way, and no more wandering.', 'We keep to the marks now.'],
  out: ['No way through. We turn back.', 'That is enough. We go back the way we came.', 'We are done here. Out, together.']};
const LOG = {
  1: L => `${L} calls a halt: they have gone nowhere for a while, and try another way.`,
  2: L => `${L} loses patience with the way on: it is to be forced.`,
  3: L => `${L} stops to study the walls for any sign of the way on.`,
  study: L => `${L} finds old marks scratched on the walls: the way on, and nothing more.`,
  none: L => `${L} finds marks on the walls, but they show no way on from here.`,
  4: (L, last) => last ? `${L} follows the marks towards the lair, with no more looking about.` : `${L} follows the marks towards the stairs, with no more looking about.`,
  out: L => `${L} can find no way on. The party turns back, on foot, to the way they came in.`,
  outEnd: L => `The party reaches the way they came in. ${L} leads them out: a fall back.`,
  outLong: L => `${L} gets the party out at last, by a long and weary way: a fall back.`};

const counting = run => !run.result && run.state === 'run' && !run.inFight && !run.door && !(run.fade > 0) && !run.raid && !run.scene
  && !(run.busy && (run.busy.kind === 'night' || run.busy.kind === 'camp')) && !(run.stairWait > 0) && !(run.waitT > 0 && run.waitT < PROG.waitMax)
  && !(run.meet && run.meet.mode) && !(run.epic && run.epicHold);

function sig(run){
  const d = run.d; let ex = 0; for (let i = 0; i < run.explored.length; i++) ex += run.explored[i];
  let props = 0; for (const p of d.props) if (p.opened || p.searched || p.taken || p.pulled || p.found) props++;
  const pz = (d.puzzles || []).map(p => p.state + (p.haveKey ? 'k' : '')).join(','), b = run.busy;
  return [run.floorIdx, run.stats.rooms, Math.floor(run.stats.xp || 0), ex, run.foes.filter(f => f.alive).length, run.drops.length, props, pz,
    b ? `${b.kind}:${b.ph || ''}:${b.i || 0}:${b.cur || ''}` : '', run.keyHeld, run.gateOpen, run.descending, run.engaging, run.pushOn, run.stairsSeen, run.arenaSeen,
    run.qo ? `${run.qo.done || ''}${run.qo.state || ''}` : '', run.qd ? JSON.stringify(run.qd.state || '') : ''].join('|');
}

/* each tick (sim/run.js step): count the time without anything new, and climb a rung when it runs out */
export function progressTick(run, A){
  const P = run.prog || (run.prog = {t: 0, rung: 0, sig: null, best: new Map(), warn: [], floor: run.floorIdx, g0: run.gold});
  if (run.walkOut && !run.result && run.state === 'run' && run.t - run.walkOut.t > PROG.outMax){ endOut(run, A, true); return; }      // (a walk out that takes far too long is still counted out where they stand: never moved)
  if (P.floor !== run.floorIdx){ P.floor = run.floorIdx; P.t = 0; P.rt = 0; P.ax = null; P.rung = 0; P.best.clear(); P.sig = null; P.gk = null; P.g0 = run.gold; P.noWay = false; P.r4 = 0; P.rungT = null; }
  if (!counting(run)) return;
  P.t += .05;
  if (run.tick % PROG.every) return;
  const s = sig(run); let moved = s !== P.sig; P.sig = s;
  const L = A.leader(), g = run.goal;
  // the leader nearer its goal than at any time since it set out for it: a stint of walking to one goal; a goal set out for
  // again and again (a party shuttling between two) stops counting after PROG.stints
  if (L && g){ const k = `${g.why}:${Math.round(g.x)},${Math.round(g.y)}`, n = A.walkLen(L, g);
    if (k !== P.gk){ P.gk = k; P.gb = n; P.best.set(k, (P.best.get(k) || 0) + 1); }
    else if (n != null && P.gb != null && n < P.gb - PROG.gain && P.best.get(k) <= PROG.stints){ P.gb = n; moved = true; } }
  if (moved){ P.t = 0; P.rt = 0; if (run.t - (P.rungT || -1e9) > PROG.limit*PROG.settle) P.rung = 0; if (L) P.ax = [L.x, L.y]; return; }      // (a rung's own doing, the study and the walk it sets off, is not progress enough to start the climb again: only progress lasting PROG.settle times the limit since the last rung, iq-m5-227)
  // the leader walking on, a few paces from where it last got anywhere, is progress too, but only for a while: walking with
  // nothing new for PROG.walk quarters (pacing a hall, going round and round) still climbs a rung
  P.rt = (P.rt || 0) + PROG.every*.05;
  if (L && P.ax && Math.hypot(L.x - P.ax[0], L.y - P.ax[1]) > PROG.pace && P.rt < PROG.limit*PROG.walk){ P.t = 0; P.ax = [L.x, L.y]; return; }
  if (L && !P.ax) P.ax = [L.x, L.y];
  if (P.t < PROG.limit && P.rt < PROG.limit*PROG.walk) return;
  P.t = 0; P.rt = 0; P.rungT = run.t; P.rung = Math.min(4, P.rung + 1); if (L) P.ax = [L.x, L.y]; force(run, A, P.rung, L);
}

function force(run, A, rung, L){
  const d = run.d, name = L ? L.name : 'The party', last = !!d.lastFloor;
  const rec = {rung, floor: run.floorIdx + 1, t: Math.round(run.t), goal: run.goal ? run.goal.why : null, busy: run.busy ? run.busy.kind : null};
  run.prog.warn.push(rec); noteForced(run, rec);
  if (rung !== 4) A.log(LOG[rung](name, last), 'warn');
  if (L && rung !== 4) A.say(L, A.pick(SAY[rung]));
  if (rung === 1){
    run.goal = null; run.badFront = null; run.stuck = null; if (run.skipWing) run.skipWing.clear();
    for (const h of run.heroes){ h.path = null; h.pathT = 0; if (h.fol){ h.fol.stuck = 0; h.fol.ghost = null; } }
    for (const p of d.puzzles || []) if (p.state === 'shut'){ p.seen = true; p.pass = false; if (p.kind === 'key' && !p.haveKey){ p.forceNow = true; p.needKey = true; } }
    if (last ? run.arenaSeen : run.stairsSeen) A.decide(true);
    return; }
  if (rung === 2){
    // the barriers on the way are handed to the puzzles' own force (sim/puzzles.js next: the strongest walks to it and breaks
    // it, a light wound): nothing opens from afar, no key appears; the lost key's lock is broken, not unlocked
    const shut = (d.puzzles || []).filter(p => p.state === 'shut'), way = shut.filter(p => p.role === 'way' || p.role === 'bridge');
    for (const p of way.length ? way : shut){ p.seen = true; p.pass = false; p.forceIt = true; if (p.kind === 'key' && !p.haveKey){ p.forceNow = true; p.needKey = true; } }
    if (run.goal && (run.goal.why === 'key' || run.goal.why === 'gate' || run.goal.why === 'chest') || (run.keyHeld && !run.gateOpen)){ run.vaultLeft = true; A.log('The vault can wait for another day.'); }
    if (run.busy && run.busy.kind !== 'night' && !(run.busy.kind === 'puzzle' && run.busy.ph === 'force')) A.unbusy();
    const loss = Math.round(Math.max(0, run.gold - (P0(run).g0 || 0))*PROG.loot);
    if (loss > 0){ run.gold -= loss; A.log(`In the haste some of this floor's finds are left behind (${loss} gold).`, 'warn'); }
    run.goal = null; for (const h of run.heroes){ h.path = null; h.pathT = 0; if (h.act) h.act.prop.claim = 0; h.act = null; }
    return; }
  if (rung === 3){
    // a short search: the sharpest hero studies the walls (busy 'study', studyStep), then only the route is shown
    const up = A.standing(); if (!up.length) return;
    const h = up.slice().sort((a, b) => (b.acumen || .65) - (a.acumen || .65))[0];
    if (run.busy && run.busy.kind !== 'night') A.unbusy();
    run.goal = null; run.pushOn = false; for (const q of run.heroes){ q.path = null; q.pathT = 0; }
    run.busy = {kind: 'study', h: h.id, t: 0, dur: PROG.study};
    return; }
  // rung 4: on along the found route, walked; else back to the way in on foot
  P0(run).r4 = (P0(run).r4 || 0) + 1;
  if (P0(run).r4 > 1 || P0(run).noWay || !routeTo(run, A, L)){ walkOut(run, A, L); return; }
  A.log(LOG[4](name, last), 'warn'); if (L) A.say(L, A.pick(SAY[4]));
  if (!last){ run.descending = true; run.engaging = false; run.pushOn = false; run.goal = null; return; }
  run.arenaSeen = true; run.goal = null; A.decide(true);
}
const P0 = run => run.prog || {};
/* where the floor's end is: the stairs down, or the lair's room on the last floor */
function endOf(run){ const d = run.d; if (!d.lastFloor && d.stairs) return [d.stairs[0] + .5, d.stairs[1]];
  const rm = d.rooms.find(q => q.type === 'boss'); return rm ? [rm.cx, rm.cy] : null; }
/* the walkable route from the leader to the floor's end (null: none) */
function routeTo(run, A, L){ const e = endOf(run); if (!L || !e) return null; return A.route(L, e[0], e[1]); }
/* one tick of the study (run.busy.kind 'study', from sim/run.js): the hero stands at the wall a few seconds, the rest wait */
export function studyStep(run, heroes, A){
  const b = run.busy, h = heroes.find(q => q.id === b.h) || heroes[0]; if (!h){ run.busy = null; return; }
  b.t += .05; h.anim.work = 'study';
  if (b.t < b.dur) return;
  h.anim.work = 0; run.busy = null; run.events.push({type: 'camp_end'});
  const d = run.d, last = !!d.lastFloor, L = A.leader() || h, path = routeTo(run, A, L);
  if (!path){ P0(run).noWay = true; A.log(LOG.none(h.name), 'warn'); A.say(h, A.pick(SAY.none)); return; }
  // only the route is shown: the cells along it and a cell either side, the end itself; never the rest of the floor
  const W = d.W, N = PROG.near;
  for (const [x, y] of [[L.x, L.y], ...path]){ const cx = Math.floor(x), cy = Math.floor(y);
    for (let dy = -N; dy <= N; dy++) for (let dx = -N; dx <= N; dx++){ const i = (cy + dy)*W + cx + dx; if (i >= 0 && i < run.explored.length && d.tiles[i] && !(d.hidden && d.hidden[i])) run.explored[i] = 1; } }
  if (!last && d.stairs) run.stairsSeen = true; if (last) run.arenaSeen = true;
  A.log(LOG.study(h.name), 'warn'); A.say(h, A.pick(SAY.study));
  A.decide(true);
}
/* turned back on foot: the party walks to where it came in on this floor (sim/run.js pickGoal 'out'), and the contract ends
   there as a fall back (onArrive) */
function walkOut(run, A, L){
  if (run.walkOut) return;
  if (run.busy && run.busy.kind !== 'night') A.unbusy();
  run.walkOut = {t: run.t}; run.descending = false; run.engaging = false; run.pushOn = false; run.goal = null;
  for (const h of run.heroes){ h.path = null; h.pathT = 0; }
  A.log(LOG.out(L ? L.name : 'The party'), 'warn'); if (L) A.say(L, A.pick(SAY.out));
}
export function endOut(run, A, long){
  if (run.result || run.state !== 'run') return; const L = A.leader();
  run.fellBack = true; run.backedOut = true; run.state = 'lost'; run.endT = 3; run.walkOut.done = true;
  A.log((long ? LOG.outLong : LOG.outEnd)(L ? L.name : 'The party'), 'warn'); run.events.push({type: 'fallback', ok: true, out: true});
}

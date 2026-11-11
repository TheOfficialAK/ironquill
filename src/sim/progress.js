// The progress watchdog (iq-m5-232; the history audit's prevention kind 3, signed off 11 Nov). A contract must make
// something new at least every PROG.limit of game time outside camp and fights: a room or a cell seen, a foe down, a find,
// a step down, a puzzle's or a quest's step, the leader nearer its goal than ever before. When nothing new has happened
// for that long, the party takes stock and, as a last resort, forces the way forward, one rung at a time:
//   1 another way: the goal and paths dropped, the passed-by wings and puzzles back on the list, the end decided if known
//   2 forced: the barrier on the way broken, a lost key's lock forced, a stalled piece of work left
//   3 the way found: the floor's plan read from marks on the walls (the floor explored, its end known)
//   4 on: down the stairs, or on the last floor, turned back from a lair they cannot reach
// Each rung is logged as a warning (run.prog.warn, the chronicle's line and a word from the leader) so the cause still
// gets fixed: the policing reports every one (tools/police/watch.mjs). It is the sim's own: no dice, nothing from the
// clock, so a replay forces the same way at the same tick and determinism holds.
import { noteForced } from './watchdog.js';

const HOUR = 1800/24;      // (a game hour in run seconds, as sim/realm.js DAY/24: read here as a number, realm.js being part of a cycle with run.js)
export const PROG = {limit: HOUR/4, every: 20, gain: 1, stints: 3, pace: 4, walk: 8, waitMax: 30};

/* the leader's words at each rung (spoken through the run's own bubble, from the talk stream) */
const SAY = {
  1: ['This is going nowhere. Another way.', 'We have been round this twice. Think.', 'Stop. Let us look at this again.', 'Back up. There has to be another way on.'],
  2: ['Enough. We break it.', 'Stand back. It comes down.', 'No more fiddling. Force it.', 'We go through, one way or another.'],
  3: ['Marks on the wall. Someone mapped this.', 'Look, scratched in the stone: the way on.', 'Old chalk marks. Follow them.'],
  4: ['We are wasting the day. On.', 'Leave it. We go on from here.', 'No way through. We turn back.']};
const LOG = {
  1: L => `${L} calls a halt: they have gone nowhere for a while, and try another way.`,
  2: L => `${L} loses patience with the way on and has it forced.`,
  3: L => `${L} finds old marks scratched on the walls: a plan of the floor and the way on.`,
  4: (L, last) => last ? `${L} can find no way to the lair. The party turns back.` : `${L} leads them on down without looking further.`};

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
  const P = run.prog || (run.prog = {t: 0, rung: 0, sig: null, best: new Map(), warn: [], floor: run.floorIdx});
  if (P.floor !== run.floorIdx){ P.floor = run.floorIdx; P.t = 0; P.rt = 0; P.ax = null; P.rung = 0; P.best.clear(); P.sig = null; P.gk = null; }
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
  if (moved){ P.t = 0; P.rt = 0; P.rung = 0; if (L) P.ax = [L.x, L.y]; return; }
  // the leader walking on, a few paces from where it last got anywhere, is progress too, but only for a while: walking with
  // nothing new for PROG.walk quarters (pacing a hall, going round and round) still climbs a rung
  P.rt = (P.rt || 0) + PROG.every*.05;
  if (L && P.ax && Math.hypot(L.x - P.ax[0], L.y - P.ax[1]) > PROG.pace && P.rt < PROG.limit*PROG.walk){ P.t = 0; P.ax = [L.x, L.y]; return; }
  if (L && !P.ax) P.ax = [L.x, L.y];
  if (P.t < PROG.limit && P.rt < PROG.limit*PROG.walk) return;
  P.t = 0; P.rt = 0; P.rung = Math.min(4, P.rung + 1); if (L) P.ax = [L.x, L.y]; force(run, A, P.rung, L);
}

function force(run, A, rung, L){
  const d = run.d, name = L ? L.name : 'The party', last = !!d.lastFloor;
  const rec = {rung, floor: run.floorIdx + 1, t: Math.round(run.t), goal: run.goal ? run.goal.why : null, busy: run.busy ? run.busy.kind : null};
  run.prog.warn.push(rec); noteForced(run, rec);
  A.log(LOG[rung](name, last), 'warn');
  if (L) A.say(L, A.pick(SAY[rung].filter(l => rung !== 4 || last === l.includes('turn'))));
  if (rung === 1){
    run.goal = null; run.badFront = null; run.stuck = null; if (run.skipWing) run.skipWing.clear();
    for (const h of run.heroes){ h.path = null; h.pathT = 0; if (h.fol){ h.fol.stuck = 0; h.fol.ghost = null; } }
    for (const p of d.puzzles || []) if (p.state === 'shut'){ p.seen = true; p.pass = false; if (p.kind === 'key' && !p.haveKey){ p.forceNow = true; p.needKey = true; } }
    if (last ? run.arenaSeen : run.stairsSeen) A.decide(true);
    return; }
  if (rung === 2){
    const shut = (d.puzzles || []).filter(p => p.state === 'shut' || p.state === 'crossing'), way = shut.filter(p => p.role === 'way' || p.role === 'bridge');
    for (const p of way.length ? way : shut){ if (p.kind === 'key') p.haveKey = true; A.open(p); }
    if (run.busy && run.busy.kind !== 'night') A.unbusy();
    const key = d.props.find(p => p.key && !p.taken); if (key && run.goal && (run.goal.why === 'key' || run.goal.why === 'gate')){ key.taken = true; run.keyHeld = true; run.gateOpen = true; }
    run.goal = null; for (const h of run.heroes){ h.path = null; h.pathT = 0; h.act = null; }
    return; }
  if (rung === 3){
    for (let i = 0; i < run.explored.length; i++) if (d.tiles[i] && !(d.hidden && d.hidden[i])) run.explored[i] = 1;
    if (d.stairs) run.stairsSeen = true; if (last) run.arenaSeen = true;
    run.goal = null; run.pushOn = false; A.decide(true); return; }
  // rung 4: on, whatever stands in the way
  if (!last && d.stairs){ run.stairWait = 0; run.fade = 1.2; A.down(); return; }
  if (last){ run.state = 'lost'; run.endT = 3; run.doorBack = true; return; }
}

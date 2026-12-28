// The stillness watchdog (iq-m5-232; the history audit's prevention kinds 1 and 2, signed off 11 Nov "all as per your
// recommendations"). One guard for the whole kind of bug "someone stands still, or is left behind, or races to catch up",
// read by every live check instead of a narrow check for each case.
//
// Every unit on a run's map (a hero, a foe, another party's member, the quest's person, a scene's people) is asked, each
// tick, the reason it may be standing still: swinging, casting, a puzzle, a search, sat, asleep, a talk, holding a line,
// waiting at a door, and so on (stillWhy). A unit still for longer than WD.fight seconds in a fight, or WD.calm outside
// one, with no reason at any tick of that time, is a fault, kept with a snapshot (who, where, its state, the last goal).
// So is a unit moving faster than a run for more than WD.sprint seconds (the catch-up sprint), a foe a standing hero
// passes in its sight for WD.unseen seconds without it ever noticing, and another party standing by doing nothing.
//
// It only reads: nothing here touches the run, so a watched run plays exactly as an unwatched one (determinism holds).
// The sim calls watchTick after each step only while WD.on (sim/run.js step, sceneStep); a check turns it on with
// watchOn(), reads watchOf(run) after a run, and adds the faults to its own findings (tools/police/watch.mjs).
import { CLASSES } from './classes.js';
import { findPath, los } from './path.js';

export const WD = {on: false, endIdle: 8, endDown: 45, fight: 6, calm: 20, sprint: 3, runK: 1.35, fastMin: 2.6, unseen: 4, stall: 20, budget: 40, moved: .35};

const STATE = new WeakMap();
const ALL = {runs: 0, units: 0, ticks: 0, still: 0, sprint: 0, unseen: 0, idleParty: 0, stalled: 0, forced: 0, faults: [], forcedList: []};
const KEEP = 3000;
export const watchTotals = () => ALL;
export function watchOn(on = true){ WD.on = on; return WD; }
export function watchOf(run){ return STATE.get(run) || {faults: [], units: new Map(), ticks: 0}; }

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const standing = run => run.heroes.filter(h => h.alive && !h.downed && !h.dead && !h.caged);
const lineFree = (d, x0, y0, x1, y1) => { if (!d || !d.tiles) return true; const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)*3);
  for (let i = 1; i < n; i++){ const x = Math.floor(x0 + (x1 - x0)*i/n), y = Math.floor(y0 + (y1 - y0)*i/n), t = d.tiles[y*d.W + x]; if (t == null || t === 0) return false; } return true; };

/* in the fight itself: an opponent awake and within reach (a hero at the stairs while a friend fights a straggler down
   the hall is not in it) */
function engaged(run, u, kind){
  const reach = o => dist(o, u) < 9 && (lineFree(run.d, u.x, u.y, o.x, o.y) || (run.d && run.d.tiles && (() => { const p = findPath(run.d, u.x, u.y, o.x, o.y, {gateOpen: run.gateOpen}); return p && p.length <= 12; })()));
  if (kind === 'foe') return standing(run).some(reach);
  if (kind === 'hero') return run.foes.some(f => f.alive && f.aware && f.kind !== 'cage' && reach(f));
  return false; }
/* no way to any opponent at all (across a chasm, behind a shut barrier): standing is all it can do; asked only when a
   fault is near, the path being dear */
function noWay(run, u, kind){
  if (!run.d || !run.d.tiles || run.scene) return false;
  const them = kind === 'foe' ? standing(run) : kind === 'hero' ? run.foes.filter(f => f.alive && f.aware && f.kind !== 'cage') : [];
  if (!them.length) return false;
  return !them.some(o => dist(o, u) < 1.6 || findPath(run.d, u.x, u.y, o.x, o.y, {gateOpen: run.gateOpen})); }
/* the whole run's reason everyone may stand: the run is paused for something every unit waits on */
function runWhy(run){
  if (run.result) return 'over';
  if (run.state === 'won' || run.state === 'lost') return 'over';
  if (run.fade > 0) return 'stairs';
  if (run.door) return 'door';
  const S = run.scene;
  if (S){ if (S.endT > 0) return 'over';
    if (S.phase === 'beats'){ const b = S.beats[S.bi]; if (!b || b[0] !== 'walk') return 'beat'; }
    if (S.phase === 'leave') return null; }
  if (run.busy) return 'busy:' + run.busy.kind;
  if (run.stairWait > 0) return 'stairs';
  if (run.meet && run.meet.mode) return 'meeting';
  return null;
}
/* a hero's own reason */
function heroWhy(run, h, L){
  if (!h.alive || h.dead || h.grave) return 'gone';
  if (h.downed) return 'down'; if (h.caged) return 'caged'; if (h.carried || h.carrying) return 'carrying';
  if (h.asleep) return 'asleep'; if (h.leap) return 'leap'; if (h.stunT > run.t) return 'stunned';
  if (h.act) return 'search'; if (h.seat || h.sat) return 'sat';
  if (h.anim && (h.anim.atk > 0 || h.anim.cast > 0 || h.anim.work)) return 'swinging';
  if (h.cast || (h.anim && (h.anim.wind > 0 || h.anim.guard > 0 || h.anim.dodge > 0))) return 'winding up';      // (drawn back for a blow or a heavy move, a shield up, a step aside: sim/blows.js, 11 Dec 2026)
  if (h.rooted) return 'holding a line';
  if (run.inFight){ const P = run.tac && run.tac.plan; if (P && P.jobs && (P.jobs[h.id] === 'hold' || P.jobs[h.id] === 'guard') ) return 'holding a line';
    if (P && P.regroup) return 'regrouping';
    if (h.cd > 0 && h.cd < 3) return 'between blows';
    return null; }
  if (run.bubbles && run.bubbles.some(b => b.id === h.id)) return 'talk';
  if (h.fol && h.fol.look > 0) return 'looking round';
  if (h === L){ if (run.waitT > 0) return 'waiting for the others'; return null; }
  if (L && run.waitT > 0 && dist(h, L) < 9) return 'waiting with the others';      // (the leader waits for one far behind: the rest stand in the line with it, a long line in a joint run reaching past 4.5)
  if (L && dist(h, L) < 4.5) return 'with the party';
  return null;
}
function foeWhy(run, f){
  if (!f.alive) return 'gone'; if (f.kind === 'cage') return 'cage';
  if (f.dormant) return 'dormant'; if (!f.aware) return 'unaware';
  if (f.yielded) return 'yielded'; if (f.stunT > run.t) return 'stunned';
  if (f.anim && (f.anim.atk > 0 || f.anim.cast > 0 || f.anim.work)) return 'swinging';
  if (f.cast || (f.anim && (f.anim.wind > 0 || f.anim.guard > 0 || f.anim.dodge > 0))) return 'winding up';      // (drawn back for a blow or a heavy move, a shield up, a step aside: sim/blows.js, 11 Dec 2026)
  if (f.cd > 0 && f.cd < 3) return 'between blows';
  if (run.d && f.room >= 0 && run.d.rooms && run.d.rooms[f.room] && run.d.rooms[f.room].type === 'boss' && !run.arena) return 'waits in its lair';
  const up = standing(run); if (!up.length) return 'nobody to fight';
  const near = up.reduce((m, h) => Math.min(m, dist(f, h)), 99);
  if (near > 9) return 'lost them';
  if (f.hold || f.guard || f.hang > run.t || f.back > run.t) return 'holding';
  return null;
}
function otherWhy(run, s){
  const M = run.meet, O = M && M.O;
  if (!s.alive || s.downed) return 'down';
  if (!O || O.phase !== 'here') return 'off the floor';
  if (M.mode) return 'meeting';
  if (['fight', 'work', 'talk', 'wait', 'down'].includes(s.doing)) return s.doing;
  return null;
}
function npcWhy(run, e){
  if (run.scene) return 'staged';      // (a scene's people stand where its beats put them)
  if (!e.alive && e.alive !== undefined) return 'gone';
  if (run.inFight) return 'keeps clear of the fight';
  if (e.caged || e.st === 'caged') return 'caged'; if (e.downed) return 'down'; if (e.carried || e.st === 'carried') return 'carried'; if (e.st === 'work') return 'at its work';
  if (run.busy && run.busy.kind === 'quest') return 'busy:quest';
  if (e.anim && e.anim.work) return 'working';
  const up = standing(run); if (up.some(h => dist(h, e) < 6)) return 'with the party';
  return null;
}
/* the reason a unit may be standing still now, or null (exported for the checks' own words) */
export function stillWhy(run, u, kind, L){
  const all = runWhy(run); if (all) return all;
  if (u.still && u.stillT != null && run.t - u.stillT < .3) return u.still;      // (a reason the sim gave it this moment)
  return kind === 'hero' ? heroWhy(run, u, L) : kind === 'foe' ? foeWhy(run, u) : kind === 'other' ? otherWhy(run, u) : npcWhy(run, u);
}
const topSpeed = (u, kind) => kind === 'hero' && CLASSES[u.cls] ? CLASSES[u.cls].speed*(1 + ((u.st && u.st.move) || 0) + (u.uq && u.uq.has && u.uq.has('treads') ? .15 : 0)) : (u.k && u.k.speed) || u.speed || 2.2;      /* (a hero's own pace with what speeds it, as sim/run.js moveToward: gear's move and the treads; a ranger at +37% walked 2.75 a second and read as a sprint, iq-m5-331) */      // (a foe at its own pace: a wolf runs faster than a man)

/* one tick watched (from the sim's step when WD.on) */
export function watchTick(run){
  let W = STATE.get(run); if (!W){ W = {faults: [], units: new Map(), ticks: 0, floor: run.floorIdx}; STATE.set(run, W); ALL.runs++; }
  W.ticks++; ALL.ticks++;
  if (W.floor !== run.floorIdx){ W.floor = run.floorIdx; W.units.clear(); }      // (a new floor: everyone starts again at its foot)
  const dt = .05, fight = !!run.inFight, L = run.heroes.find(h => h.alive && !h.downed && run.leaderRef === h) || standing(run)[0];
  // a fight that has stalled: nobody's health changes for WD.stall seconds while it is on
  if (fight && !run.scene){ let hp = 0; for (const h of run.heroes) hp += h.hp || 0; for (const f of run.foes) if (f.alive) hp += f.hp || 0; hp = Math.round(hp);
    if (hp !== W.hp){ W.hp = hp; W.calmT = 0; W.stallSaid = false; } else if ((W.calmT = (W.calmT || 0) + dt) > WD.stall && !W.stallSaid){ W.stallSaid = true; const L0 = standing(run)[0];
      if (L0) fault(run, W, 'stalled fight', L0, 'hero', {why: null}, `was in a fight in which nobody was hurt or healed for over ${WD.stall} s`); } }
  else W.calmT = 0;
  if (run.scene && run.scene.fightEnd != null) endWatch(run, W);
  const list = [];
  for (const h of run.heroes) list.push([h, 'hero']);
  for (const f of run.foes) if (f.alive && f.kind !== 'cage') list.push([f, 'foe']);
  if (run.qnpc) list.push([run.qnpc, 'npc']);
  for (const s of run.strangers || []) list.push([s, 'other']);
  for (const e of run.npcs || []) list.push([e, 'npc']);
  for (const [u, kind] of list){
    const key = kind + ':' + (u.id != null ? u.id : u.name);
    let S = W.units.get(key); if (!S){ S = {ax: u.x, ay: u.y, still: 0, fast: 0, unseen: 0, why: null, x: u.x, y: u.y}; W.units.set(key, S); ALL.units++; }
    // how fast it moved this tick (a leap, a knock, a carry, a ferry or a charge run along its walked way, capped by run.js RUSH.secs, is not a sprint)
    const v = Math.hypot(u.x - S.x, u.y - S.y)/dt; S.x = u.x; S.y = u.y;
    const lim = Math.max(WD.fastMin, topSpeed(u, kind)*WD.runK), excused = u.leap || u.carried || u.knockT > run.t || u.charge || u.rush || u.lift || run.fade > 0 || (run.scene && run.scene.phase === 'beats' && run.scene.beats[run.scene.bi] && run.scene.beats[run.scene.bi][0] === 'ferry');
    if (v > lim && v < 40 && !excused) S.fast += dt; else S.fast = 0;
    if (S.fast > WD.sprint && !S.fastSaid){ S.fastSaid = true; fault(run, W, 'sprint', u, kind, S, `moved faster than a run (${v.toFixed(1)} tiles a second) for over ${WD.sprint} s`); }
    if (S.fast === 0) S.fastSaid = false;
    // still: within a few tenths of a tile of where it stood
    if (Math.hypot(u.x - S.ax, u.y - S.ay) > WD.moved){ S.ax = u.x; S.ay = u.y; S.still = 0; S.said = false; }
    else { const why = stillWhy(run, u, kind, L);
      if (why){ S.still = 0; S.why = why; S.said = false; }
      else { S.still += dt; if (fight && S.still > WD.fight && !(S.engT > run.t - 1)){ S.engT = run.t; S.eng = engaged(run, u, kind); } const inIt = fight && S.still > WD.fight && S.eng, lim2 = inIt ? WD.fight : WD.calm;
        if (S.still > lim2 && !S.said && noWay(run, u, kind)){ S.still = 0; S.why = 'no way to them'; }
        if (S.still > lim2 && !S.said){ S.said = true; fault(run, W, kind === 'other' ? 'idle party' : 'still', u, kind, S, `stood still ${inIt ? 'in a fight' : 'outside a fight'} for over ${lim2} s with no reason`); } } }
    // a foe a standing hero passes in sight of, for a while, without it ever noticing
    if (kind === 'foe' && !u.aware && !u.dormant && !(u.misfit && run.den && run.den.state !== 'in') /* (it lets them look: the word is not given yet, sim/misfit.js) */ && !runWhy(run) && !(u.stunT > run.t) && !(run.d && u.room >= 0 && run.d.rooms && run.d.rooms[u.room] && run.d.rooms[u.room].type === 'boss' && !run.arena) && !run.scene){
      const seen = standing(run).some(h => !(h.hidden > run.t) && dist(h, u) < (u.boss ? 7 : 5.2)*((run.wx && run.wx.sight) || 1)*.85 && (!run.d || !run.d.tiles || los(run.d, u.x, u.y, h.x, h.y)));      // (the sim's own line of sight, barriers and chasms blocking it; well inside the sim's own reach of notice, sim/run.js foeAct, the weather's sight with it)
      S.unseen = seen ? S.unseen + dt : 0;
      if (S.unseen > WD.unseen && !S.unseenSaid){ S.unseenSaid = true; fault(run, W, 'unnoticed', u, kind, S, `never noticed a hero passing in its sight for over ${WD.unseen} s`); } }
  }
}
/* a fight's ending (iq-m5-330c, the user: "the boss just stood at a corner while everyone revived then stood around"): once a
   scene's fight is over, whatever the beat, a foe that is leaving (or a great foe or master still on the field) must get
   on with it, and nobody lies where they fell for long; the beats' blanket reason does not cover them */
function endWatch(run, W){
  const E = W.end || (W.end = new Map()), S = run.scene, dt = .05;
  for (const f of run.foes){ if (!f.alive || f.kind === 'cage' || f.yielded || f.bound || !(f.fleeing || f.great || f.boss)) continue;
    let e = E.get(f.id); if (!e){ e = {x: f.x, y: f.y, t: 0}; E.set(f.id, e); }
    const why = f.still && f.stillT != null && run.t - f.stillT < .3 ? f.still : null;
    if (Math.hypot(f.x - e.x, f.y - e.y) > WD.moved || why){ e.x = f.x; e.y = f.y; e.t = 0; continue; }
    e.t += dt; if (e.t > WD.endIdle && !e.said){ e.said = true; ALL.endIdle = (ALL.endIdle || 0) + 1; fault(run, W, 'idle at the end', f, 'foe', {why: null}, `stood idle in place for over ${WD.endIdle} s after the fight was over, never leaving the field`); } }
  for (const h of run.heroes){ if (!h.downed || h.dead || h.carried) continue; const k = 'down:' + h.id;
    if (run.t - S.fightEnd > WD.endDown && !E.get(k)){ E.set(k, 1); fault(run, W, 'left lying', h, 'hero', {why: 'down'}, `still lay where they fell ${WD.endDown} s after the fight was over`); } } }
function fault(run, W, what, u, kind, S, words){
  ALL[what === 'sprint' ? 'sprint' : what === 'unnoticed' ? 'unseen' : what === 'idle party' ? 'idleParty' : what === 'stalled fight' ? 'stalled' : 'still']++;
  if (W.faults.length >= WD.budget) return;
  const g = run.goal, snap = {seed: run.seed, site: run.site || (run.scene && 'scene ' + run.scene.id) || null, grade: run.grade, what, kind, who: u.name || (u.m && u.m.name) || u.kind || String(u.id), cls: u.cls || u.kind || null, id: u.id, x: +(+u.x).toFixed(1), y: +(+u.y).toFixed(1),
    floor: (run.floorIdx || 0) + 1, t: Math.round(run.t), words, fight: !!run.inFight, last: S.why || null,
    state: {busy: run.busy ? run.busy.kind : null, descending: !!run.descending, engaging: !!run.engaging, pushOn: !!run.pushOn, aware: kind === 'foe' ? !!u.aware : undefined, doing: u.doing || null, scene: run.scene ? run.scene.phase : null},
    goal: g ? {why: g.why, x: +(+g.x).toFixed(1), y: +(+g.y).toFixed(1)} : null};
  W.faults.push(snap); if (ALL.faults.length < KEEP) ALL.faults.push(snap);
}
/* one line for a fault, in the report's words */
export const faultLine = f => `${f.who}${f.cls && f.cls !== f.who ? ` (${f.cls})` : ''}, a ${f.kind}, ${f.words} on floor ${f.floor} at ${f.t} s, at ${f.x},${f.y}`;
export const snapLine = f => `state ${JSON.stringify(f.state)}; last reason ${f.last || 'none'}; goal ${f.goal ? `${f.goal.why} at ${f.goal.x},${f.goal.y}` : 'none'}`;
export function noteForced(run, rec){ ALL.forced++; if (ALL.forcedList.length < KEEP) ALL.forcedList.push(Object.assign({seed: run.seed, site: run.site || null, grade: run.grade}, rec)); }
/* where the policing is: what it has collected so far, and what came since (tools/police.mjs, check by check) */
export const watchMark = () => [ALL.faults.length, ALL.forcedList.length];
export const watchSince = m => ({faults: ALL.faults.slice(m[0]), forced: ALL.forcedList.slice(m[1])});

/* ---------------------------------------------------------------- the views' people (a town, the Guild Quarter, a camp):
   the same watch over a map's walkers, read by the town life and the Quarter's checks (tools/police/townlife.mjs,
   quarter168.mjs). A walker's reasons are what the view shows it doing: indoors, sat, lying, a pose of work, a performance
   under way, a task, waiting its turn, watching a happening, dancing, closing up, serving */
export function walkerWhy(m, w){
  if (w.animal || w.cart || w.art || w.gone) return 'not a person';
  if (w.away || w.upstairs || w.pub || (m.inside && m.inside(w))) return 'indoors';
  if (w.seated || w.glide || w.sitFor > 0) return 'sat'; if (w.downed || w.asleep) return 'lying';
  if (w.anim && w.anim.work) return 'at work';
  if (w.cast || w.crowd || w.onSq) return 'watching';
  if (w.pf && w.pf.state && w.pf.state !== 'go') return 'doing it';
  if (w.task || w.attendTask || w.attend) return 'at a task';
  if (w.wait > 0 || w.closing || w.dance > 0 || w.leave || w.leaving) return 'waiting';
  if (w.job && (w.job.act === 'sleep' || w.job.act === 'loft' || w.job.meal || w.job.pose)) return 'at its job';
  if (w.talkT > (m.now || 0) || w.say) return 'talk';
  return null;
}
export function watchMap(m, dt, where){
  let W = STATE.get(m); if (!W){ W = {faults: [], units: new Map(), ticks: 0, where}; STATE.set(m, W); ALL.runs++; }
  W.ticks++; W.t = (W.t || 0) + dt; ALL.ticks++;
  for (const w of m.walkers.values()){ if (w.animal || w.cart || w.art) continue;
    let S = W.units.get(w.id); if (!S){ S = {ax: w.x, ay: w.y, still: 0, fast: 0, x: w.x, y: w.y}; W.units.set(w.id, S); ALL.units++; }
    const v = Math.hypot(w.x - S.x, w.y - S.y)/dt; S.x = w.x; S.y = w.y;
    if (v > WD.fastMin*1.2 && v < 40 && !w.glide && !w.upstairs && !w.away) S.fast += dt; else S.fast = 0;
    const fake = {name: w.name, id: w.id, cls: w.role || w.cls, x: w.x, y: w.y};
    if (S.fast > WD.sprint && !S.fastSaid){ S.fastSaid = true; faultMap(W, 'sprint', fake, `moved faster than a run (${v.toFixed(1)} cells a second) for over ${WD.sprint} s`, where); }
    if (S.fast === 0) S.fastSaid = false;
    if (Math.hypot(w.x - S.ax, w.y - S.ay) > WD.moved){ S.ax = w.x; S.ay = w.y; S.still = 0; S.said = false; continue; }
    const why = walkerWhy(m, w); if (why){ S.still = 0; S.why = why; S.said = false; continue; }
    S.still += dt;
    if (S.still > WD.calm && !S.said){ S.said = true; fake.state = {path: !!(w.path && w.path.length), pf: w.pf ? w.pf.state || null : null, job: w.job ? w.job.act || null : null, role: w.role || null}; fake.last = S.why || null;
      faultMap(W, 'still', fake, `stood still for over ${WD.calm} s with nothing shown`, where); } }
}
function faultMap(W, what, u, words, where){ ALL[what === 'sprint' ? 'sprint' : 'still']++; if (W.faults.length >= WD.budget) return;
  const f = {what, kind: 'person', who: u.name || String(u.id), cls: u.cls || null, x: +(+u.x).toFixed(1), y: +(+u.y).toFixed(1), t: Math.round(W.t), floor: 0, words, where, state: u.state || {}, last: u.last || null, goal: null};
  W.faults.push(f); if (ALL.faults.length < KEEP) ALL.faults.push(f); }

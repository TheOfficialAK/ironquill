// Monsters never stand about ignored, from either side (iq-m5-289; the user, 13 and 14 Nov: at Miller's Barrow "large,
// pale, semi-transparent" barrow dead stood inside the party and nobody fought them; in the Greywater Catacombs a clump
// of pale shadow ghouls stood by a chest with no bars, and in Ashzul's lair four or five more stood among the party:
// "monsters are still appearing but not attacking"; the rule, 14 Nov: "monsters never stand around ignored from both
// sides"). A foe the party can see and that is alive is fighting, coming to fight or walking back to its post, never
// standing beside or inside the party unfought; the party never ignores a live foe in its midst; and a foe that has fallen
// is drawn only while it fades.
// Two causes were found and mended at their roots:
//   - the fallen drawn standing (view, src/view/world.js WorldView fadeOf, deadShown): the view faded a fallen foe out from
//     the moment it read the foe's 'die' event; a contract replayed at launch (main.js replaySlices) or played out unseen
//     while away (stepLive) hands the view no events, and a room another party worked off the screen (sim/others.js
//     workedOff) has none, so every foe that fell there stood for ever at full strength, pale under its last hit's white
//     tint, with no bar, the see-through fading it where it stood in front of a hero. Now a fallen foe the view never saw
//     fall counts as long faded.
//   - an archer backed into a corner (sim/run.js foeAct): with a blade within 2.4 paces an archer steps back to shoot, and
//     in a dead end it shuffled to and fro against the wall for ever with its bow down while the party's blades fought
//     the foe their plan called and its bows had no line: neither side fought it. Now one that has made no way back in
//     .8 s shoots where it stands.
// The policing's pass, live layer:
//   sweep      contracts as the game builds them (tools/realopts.mjs) at every grade, two sites of different settings
//              each, a quest dungeon and a grand floor: a living foe within NEAR paces of a standing hero for more than
//              SECS seconds with neither attacking the other (no blow, shot or cast from it, no hurt to it) is a fault,
//              said with the stillness watchdog's reason (sim/watchdog.js stillWhy); not a cage, a foe stunned, shelled,
//              braced in its bulwark, yielded, fighting another party, at a parley, nor the party asleep in its camp
//   replayed   a view that never read the contract's events (as after a launch's replay or a catch-up) draws no fallen
//              foe; a view that reads every event draws one only while it fades (DEAD_FADE seconds); a fresh view taken up
//              halfway (the player coming back to the app) draws none of those that fell before
// Run on its own: node tools/police/ghostfoes289.mjs [secs a contract]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
export const NEAR = 1.6, SECS = 8;
const at = 'src/sim/run.js', atV = 'src/view/world.js';
function stubs(){ if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  if (typeof globalThis.document === 'undefined') globalThis.document = {createElement: () => ({getContext: () => null, width: 0, height: 0})}; }
const OTHERS = {temper: 'neutral', who: 'hunter', id: null, name: 'Corvin Ash', cols: null, n: 2, cls: ['ranger', 'rogue']};
/* the contracts: {site, seed, wx, others, quest, grand} */
export async function cases(o = {}){
  const RO = await imp('tools/realopts.mjs'), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js'), out = [];
  const site = id => RL.SITES.find(s => s.id === id);
  out.push({site: site('millers'), seed: 2891, wx: {k: 'fog', strength: 1}, others: true}, {site: site('catacombs'), seed: 2895, wx: null, others: true});
  for (const gr of o.grades || [1, 2, 3, 4, 5, 6, 7, 8]){ const pool = RO.gradeSites(gr), seen = new Set(); let n = 0;
    for (let k = 0; k < pool.length && n < (o.per || 2); k++){ const s = pool[(k*7 + gr) % pool.length], key = (s.set || s.terrain) + ':' + s.terrain; if (seen.has(key) && k < pool.length - 1) continue; seen.add(key); n++;
      out.push({site: s, seed: 2890 + gr*97 + k*13}); }
    const great = pool.find(TR.isGreat); if (great && (o.grand !== false) && gr >= 4 && gr % 2 === 0) out.push({site: great, seed: 2990 + gr, grand: true}); }
  if (o.quest !== false) out.push({site: RO.gradeSites(2)[1], seed: 2911, quest: 'escort'}, {site: RO.gradeSites(4)[1], seed: 2913, quest: 'lair'});
  return out.slice(0, o.max || 99);
}
/* the watch on one contract: returns {bad: [texts], fell, shown, near, done} */
export async function oneRun(C, o = {}){
  stubs(); const RN = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), W = await imp('src/view/world.js'), WD = await imp('src/sim/watchdog.js');
  const site = C.site; if (!site) return {setup: 'no site to play'};
  let run;
  if (C.quest){ const QT = await imp('tools/questtest.mjs'); run = QT.questRun(site, C.quest, C.seed); }
  else { const opts = Object.assign({seed: C.seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, C.seed, 3));
    if (C.wx !== undefined) opts.weather = C.wx; if (C.others){ const MT = await imp('src/sim/meet.js'); opts.meet = MT.planMeet({realm: {}}, site, C.seed, site.floors, site.level) || Object.assign({lv: site.level, siteLv: site.level}, OTHERS); }
    run = RN.newRun(opts); }
  if (o.prep) o.prep(run);
  const seen = new W.WorldView(), never = new W.WorldView(), PACE = 1.5, DT = .05, bad = [], fellAt = new Map(), calm = new Map(), prev = new Map();
  if (o.broken){ seen.fadeOf = never.fadeOf = o.broken; }
  let fresh = null, fell = 0, shown = 0, near = 0; const half = o.half || 300, secs = o.secs || 1500;
  const name = `${site.name}${C.quest ? ' (a ' + C.quest + ' quest)' : C.grand ? ' (grand)' : ''} (seed ${C.seed}${C.wx ? ', ' + C.wx.k : ''}${C.others ? ', others at work' : ''})`;
  const say = (t, v) => { if (bad.length < 6) bad.push({t: `${name}: ${t}`, view: !!v}); };
  while (!run.result && run.t < secs){
    RN.step(run); if (o.each) o.each(run);
    seen.ingest(run); seen.tick(DT*PACE);
    if (fresh){ fresh.ingest(run); fresh.tick(DT*PACE); } else if (run.t >= half){ fresh = new W.WorldView(); if (o.broken) fresh.fadeOf = o.broken; }
    const H = run.heroes.filter(h => h.alive && !h.downed && !h.leap && !h.asleep && !h.safe);
    const exempt = !!(run.scene || (run.busy && run.busy.kind === 'night' && run.busy.phase === 'sleep') || (run.meet && run.meet.mode === 'talk') || run.fade > 0 || run.state !== 'run');
    for (const f of run.foes){ if (f.kind === 'cage'){ calm.delete(f); continue; }
      if (!f.alive){ calm.delete(f); if (!fellAt.has(f)){ fellAt.set(f, run.t); fell++; }
        const since = (run.t - fellAt.get(f))*PACE;
        if (never.deadShown(f)) say(`${f.name}, fallen on floor ${run.floorIdx + 1}, is drawn standing by a view that never saw it fall (a replay or a catch-up).`, 1);
        if (seen.deadShown(f)){ shown++; if (since > W.DEAD_FADE + .2) say(`${f.name} is still drawn ${since.toFixed(1)} s after it fell.`, 1); }
        if (fresh && fellAt.get(f) < half && fresh.deadShown(f)) say(`${f.name}, fallen before the player came back, is drawn standing again.`, 1);
        continue; }
      const p = prev.get(f) || {}, A = f.anim || {};
      const acted = (A.atk || 0) > (p.atk || 0) || (A.cast || 0) > (p.cast || 0) || f.cd > (p.cd == null ? f.cd : p.cd) + .05 || f.hp < (p.hp == null ? f.hp : p.hp) || (f.shield || 0) < (p.sh || 0) || (f.cast && f.cast !== p.cast0) || (f.lastHit || 0) > (p.hit || 0);
      prev.set(f, {atk: A.atk || 0, cast: A.cast || 0, cd: f.cd, hp: f.hp, sh: f.shield || 0, cast0: f.cast, hit: f.lastHit || 0});
      const close = H.some(h => Math.hypot(h.x - f.x, h.y - f.y) < NEAR);
      const excused = exempt || f.stunT > run.t || f.immune || f.mode === 'bulwark' || f.yielded || f.vsO != null || f.hidden || f.fleeing;
      if (!close || acted || excused){ calm.delete(f); continue; }
      const t = (calm.get(f) || 0) + DT; calm.set(f, t); near++;
      if (t > SECS && t - DT <= SECS){ const why = WD.stillWhy(run, f, 'foe'), d = Math.min(...H.map(h => Math.hypot(h.x - f.x, h.y - f.y)));
        say(`${f.name} (${f.dormant ? 'asleep' : f.aware ? 'aware' : 'not stirred'}${why ? ', ' + why : ''}) has stood ${d.toFixed(1)} paces from the party for ${SECS} s on floor ${run.floorIdx + 1} (${Math.round(run.t)} s in), and neither side has fought the other.`); } }
    if (bad.length >= 6) break; }
  return {bad, fell, shown, near, done: !!run.result};
}
/* an archer backed into a dead end with a blade at the open side shoots where it stands (sim/run.js foeAct f.backing):
   six contracts at Sexton's Cellar, each with an archer set in a pocket of the floor and the paladin before it; on the
   old walk it shuffled there with its bow down, 0 shots in ten seconds */
export async function cornered(o = {}){
  const RN = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), RL = await imp('src/sim/realm.js'), PA = await imp('src/sim/path.js');
  const site = RL.SITES.find(s => s.id === 'sexton'), out = []; let tried = 0, quiet = 0;
  for (const seed of o.seeds || [9001, 9002, 9003, 9004, 9005, 9006]){
    const run = RN.newRun(Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 3)));
    for (let i = 0; i < 40; i++) RN.step(run);
    const d = run.d, A = run.foes.find(f => f.alive && f.k && f.k.proj); if (!A) continue;
    let spot = null; for (let y = 1; y < d.H - 1 && !spot; y++) for (let x = 1; x < d.W - 1 && !spot; x++){ if (!PA.passable(d, x, y)) continue;
      const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => PA.passable(d, x + a, y + b)); if (open.length === 1 && PA.passable(d, x + open[0][0]*2, y + open[0][1]*2)) spot = [x, y, open[0]]; }
    if (!spot) continue; tried++;
    for (const f of run.foes) if (f !== A) f.alive = false;
    A.x = A.px = spot[0] + .5; A.y = A.py = spot[1] + .5; A.aware = true; A.dormant = false; A.path = null; A.hp = A.maxHp = 1e6;
    const H = run.heroes.find(h => h.name === 'Brann'); H.x = H.px = spot[0] + .5 + spot[2][0]*1.2; H.y = H.py = spot[1] + .5 + spot[2][1]*1.2;
    for (const h of run.heroes) if (h !== H){ h.x = h.px = H.x + spot[2][0]*3; h.y = h.py = H.y + spot[2][1]*3; }
    let shots = 0; for (let i = 0; i < 200; i++){ const c = A.cd; RN.step(run); if (A.cd > c + .05) shots++; }
    if (!shots){ quiet++; out.push(F('error', 'logic', `Sexton's Cellar (seed ${seed}): an archer in a dead end with the paladin at its open side loosed no shot in ten seconds.`, at)); } }
  if (!tried){ const { setupFail } = await import('./honest.mjs'); return [setupFail('live', 'no archer and no dead end to set it in.', at)]; }
  out.push(F('info', 'logic', `A cornered archer shoots: ${tried - quiet} of ${tried} archers set in a dead end with a blade before them loosed their bows.`, at));
  return out;
}
/* a master that keeps its distance (the Gravecaller's kit) backed into a dead end by a hero (423): its own stepping away and
   the archers' ran one after the other, shuffling half a pace to and fro with its staff down, over 6 s at a time (Kraune at the
   Gloamfen Necropolis, seed 1342 on 416). Cornered it fights where it stands: never CALM seconds without a shot */
export async function corneredMaster(){
  const RN = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), RL = await imp('src/sim/realm.js'), PA = await imp('src/sim/path.js'), CALM = 5, seed = 9003;
  const site = RL.SITES.find(s => s.id === 'gloamfen'), run = RN.newRun(Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 3)));
  for (let i = 0; i < 40; i++) RN.step(run);
  const d = run.d, A = run.foes.find(f => f.alive && f.kit === 'gravecaller'); let spot = null;
  for (let y = 2; y < d.H - 2 && !spot; y++) for (let x = 2; x < d.W - 2 && !spot; x++){ if (!PA.passable(d, x, y)) continue;
    const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => PA.passable(d, x + a, y + b)); if (open.length === 1 && PA.passable(d, x + open[0][0]*2, y + open[0][1]*2)) spot = [x, y, open[0]]; }
  if (!A || !spot){ const { setupFail } = await import('./honest.mjs'); return [setupFail('live', 'no master that keeps its distance, or no dead end to set it in.', at)]; }
  for (const f of run.foes) if (f !== A) f.alive = false;
  A.x = A.px = spot[0] + .5; A.y = A.py = spot[1] + .5; A.aware = true; A.dormant = false; A.path = null; A.hp = A.maxHp = 1e7; A.scaled = true; A.ltMove = null;
  const H = run.heroes[0]; let last = run.t, gap = 0;
  for (let i = 0; i < 600; i++){ for (const k of ['summon', 'bolt', 'hands', 'feast']) A.tm[k] = 99;      /* (its great moves held back: only its staff is watched) */
    H.x = H.px = spot[0] + .5 + spot[2][0]*1.7; H.y = H.py = spot[1] + .5 + spot[2][1]*1.7;
    for (const h of run.heroes){ h.hp = h.maxHp; h.downed = false; if (h !== H){ h.x = h.px = H.x + spot[2][0]*2; h.y = h.py = H.y + spot[2][1]*2; } }
    const c = A.cd; RN.step(run); if (A.cd > c + .3) last = run.t; gap = Math.max(gap, run.t - last); }
  return gap > CALM ? [F('error', 'logic', `${A.name}, cornered in a dead end by a hero, went ${gap.toFixed(1)} s without a shot (at most ${CALM}).`, at)] : [F('info', 'logic', `A cornered master fights where it stands: ${gap.toFixed(1)} s at most between its shots.`, at)];
}
export async function live(o = {}){
  const out = [], C = await cases(o); let fell = 0, shown = 0, runs = 0;
  for (const c of C){ const R = await oneRun(c, {secs: o.secs});
    if (R.setup){ const { setupFail } = await import('./honest.mjs'); out.push(setupFail('live', R.setup, at)); continue; }
    runs++; fell += R.fell; shown += R.shown; for (const b of R.bad) out.push(F('error', b.view ? 'view' : 'logic', b.t, b.view ? atV : at)); }
  out.push(...await cornered(), ...await corneredMaster());
  if (!fell){ const { setupFail } = await import('./honest.mjs'); out.push(setupFail('live', 'no foe fell in any contract, so there was nothing to see.', at)); }
  out.push(F('info', 'logic', `Monsters never stand about ignored: ${runs} contracts at every grade (sites of different settings, a quest dungeon, grand floors); no living foe stood within ${NEAR} paces of the party for ${SECS} s with neither side fighting; ${fell} foes fell and a view that never saw them fall drew none, a watching view each only while it faded (${shown} frames of fading).`, at));
  return out;
}
/* the canaries: a foe held beside the paladin that neither side may touch, and the old drawing of the fallen (a foe fallen
   where the view never read its fall counted as just fallen, drawn standing for ever), must each be caught */
export async function canary(){ const RL = await imp('src/sim/realm.js'), C = {site: RL.SITES.find(s => s.id === 'millers'), seed: 2891, wx: {k: 'fog', strength: 1}}, why = [];
  let pinned = null;
  const A = await oneRun(C, {secs: 240, each: run => { const h = run.heroes.find(q => q.alive && !q.downed); if (!h) return;
    if (!pinned || !pinned.alive){ pinned = run.foes.find(f => f.alive && f.kind !== 'cage' && !f.kit && !f.boss) || null; if (!pinned) return; }
    pinned.x = pinned.px = h.x + .5; pinned.y = pinned.py = h.y; pinned.aware = false; pinned.dormant = false; pinned.target = null; pinned.cd = 99; pinned.hp = pinned.maxHp; pinned.lastHit = 0;
    for (const k in pinned.anim) if (typeof pinned.anim[k] === 'number') pinned.anim[k] = 0;      /* (held beside the leader and set back each tick as it was: it never stirs, and nothing it or the party does to it lasts) */
    for (const q of run.heroes) if (q.target === pinned) q.target = null; }});
  if (A.setup) why.push(A.setup); else if (!A.bad.some(b => !b.view)) why.push('a foe held asleep beside the leader for four minutes, never fought, was not caught');
  const B = await oneRun(C, {broken: function(e){ return this.dead.get(e.id) || 0; }, secs: 600, half: 150});
  if (B.setup) why.push(B.setup); else if (!B.bad.some(b => b.view)) why.push('the old drawing (a foe fallen unseen drawn standing for ever) was not caught');
  return why.length ? why.join('; ') : null; }
if (import.meta.url === 'file://' + process.argv[1]){ const r = await live({secs: +(process.argv[2] || 1500)}); for (const f of r) console.log(f.sev.toUpperCase(), f.area, f.text); console.log('canary:', await canary() || 'alive'); }

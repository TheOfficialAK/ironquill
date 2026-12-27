/* Waiting monsters (iq-m5-281; the user, 13 Nov: red-robed cultists stood still in plain sight at Brackley Fort, far
   past where they would have seen the party). View only: nothing here writes to the run, a foe or the guild.
   - Fade by sight: a foe that has not stirred is drawn only within the party's own sight, by the one reach the sim
     notices by (sim/run.js sightReach: further in clear air, nearer in fog, given back by a torch), and only by a hero
     who has it in a line the sim would see along. It fades in over the last stretch of that reach (WAIT.fade tiles) and
     every change of its alpha is eased (WAIT.ease a second at most), so nothing pops in or out: round a corner, when it
     notices, when the party walks away. An aware foe is drawn as before; a dormant one keeps its own drawing.
   - Idle at their posts: a foe waiting unstirred is never a statue. Each has a few things it does, by its family, its
     part in the fight and what stands near it (a brazier, an altar or candelabra, a table, a friend): cultists praying
     or chanting at an altar or warming their hands at a fire, guards shifting their weight and looking about, a pair
     muttering face to face, beasts sniffing the floor or licking a flank, the dead swaying where they stand, archers
     looking over their bows. Each spell of it lasts several seconds, chosen from the foe's own id and the time, so no
     two in a room keep step, and its facing turns only between spells (never a flicker). No words are shown. */
import { sightReach } from '../sim/run.js';
import { los } from '../sim/path.js';
import { leaderOf, seenFrom, lairPose, greatPose, rousing } from './lairlife.js';

export const WAIT = {fade: 1.2, ease: 2.5, min: .01, spell: [5, 11], near: 2.6, pair: 1.7, hold: 1.5};

const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x);
/* who counts as waiting: a foe on its feet that has not stirred, outside a scene, a raid or a town (those draw as they
   always did) */
export const waiting = (run, f) => !!(f && f.alive && !f.aware && !f.dormant && f.kind !== 'cage' && !run.scene && !run.raid && !run.home && run.d);

/* the alpha a foe should be drawn at now, 0 to 1, before easing: an aware or dormant foe in full (as before); a waiting
   one by the nearest standing hero who has it in the sim's own line, full well inside the reach, nothing past it */
export function waitTarget(run, f){
  if (f.cowed && !f.cowed.gone){ const R = sightReach(run, f); let best = 0; for (const h of run.heroes){ if (!h.alive) continue; const a = smooth((R - Math.hypot(f.x - h.x, f.y - h.y))/WAIT.fade); if (a > best && los(run.d, f.x, f.y, h.x, h.y)) best = a; } return best; }      /* (one who gave way, as long as somebody sees it: sim/cowed.js) */
  if (f.cowed) return 0;
  if (!waiting(run, f)) return 1;
  const R = seenFrom(run, f, leaderOf(run, f, waiting), sightReach(run, f)); let best = 0;      /* (a lair's own from further off, 446: view/lairlife.js) */
  for (const h of run.heroes){ if (!h.alive || h.downed) continue; const dd = Math.hypot(f.x - h.x, f.y - h.y); if (dd >= R) continue;
    const a = smooth((R - dd)/WAIT.fade); if (a <= best) continue; if (los(run.d, f.x, f.y, h.x, h.y)) best = a; if (best >= 1) break; }
  return best;
}
/* the alpha as drawn: eased towards the target at WAIT.ease a second at most, kept per foe by the view (a WeakMap, never
   on the foe). A foe first met waiting starts unseen; one first met aware starts in full */
const EASED = new WeakMap();
export function waitStep(run, f, dt){
  const want = waitTarget(run, f); let s = EASED.get(f);
  if (!s){ s = {a: waiting(run, f) ? 0 : want}; EASED.set(f, s); }
  const step = WAIT.ease*Math.max(0, Math.min(.25, dt || 0));
  s.a = want > s.a ? Math.min(want, s.a + step) : Math.max(want, s.a - step); s.want = want; return s.a;
}
export const waitAlpha = f => { const s = EASED.get(f); return s ? s.a : 1; };
/* every foe of a run eased once a frame (the view calls it with its own clock; called twice in one frame, the second
   does nothing) */
const CLOCK = new WeakMap();
export function waitFrame(run, now){
  const last = CLOCK.get(run), dt = last == null ? 0 : Math.max(0, Math.min(.25, now - last)); CLOCK.set(run, now);
  if (dt === 0 && last != null) return; for (const f of run.foes) waitStep(run, f, dt);
}
/* shown on the floor's little map: an aware foe, or a waiting one the party truly has in sight */
export const waitShown = (run, f) => !waiting(run, f) || waitAlpha(f) > .5;

/* ------------------------------------------------------------------ idle at their posts */
const hashOf = (...a) => { let h = 2166136261; for (const v of a){ const s = String(v); for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= 124; h = Math.imul(h, 16777619) >>> 0; } return h; };
const unit = h => (h % 10007)/10007;
const FIRE = new Set(['brazier', 'f_brazier_stone', 'firepit', 'campfire', 'hearth', 'cookfire']);
const HOLY = new Set(['f_altar', 'altar', 'f_candelabra', 'shrine', 'idol']);
const TABLE = new Set(['f_table', 'longtable', 'f_maptable', 'table']);
/* the things on a floor worth standing by: fires, altars and candles, tables (kept per floor and its props' count) */
const SPOTS = new WeakMap();
function spotsOf(d, props){
  const list = props || d.props || [], S = SPOTS.get(d); if (S && S.n === list.length && S.src === list) return S.at;
  const at = []; for (const p of list){ if (!p || p.type === 'gone') continue; const k = FIRE.has(p.type) || p.light === 'hearth' ? 'fire' : HOLY.has(p.type) || p.light === 'candle' ? 'holy' : TABLE.has(p.type) ? 'table' : null; if (k) at.push({x: p.x, y: p.y, k}); }
  SPOTS.set(d, {n: list.length, src: list, at}); return at;
}
const famOf = f => (f.m && f.m.fam) || f.fam || (/skel/.test(f.kind || '') ? 'undead' : null);
const roleOf = f => f.role || (/archer/.test(f.kind || '') ? 'archer' : null);
/* what a waiting foe is doing now: {work, face, why} or null (the rig's own idle). gait: the foe walks on a beast's legs
   (view/rigdata.js GAIT). Pure in its inputs: the same foe, floor and time give the same answer */
export function waitPose(run, f, now, o){
  if (!waiting(run, f)) return run.scene || run.raid ? greatPose(run, f, now, !!(o && o.gait)) : rousing(run, f);      /* (a great beast on its field or at the gate, 446) */
  if (f.downed || f.stunT > run.t) return null;
  if (Math.hypot(f.x - (f.px != null ? f.px : f.x), f.y - (f.py != null ? f.py : f.y)) > .002) return null;      // walking back to its post: a walk, not a pose
  const id = f.id, gait = !!(o && o.gait), fam = famOf(f), role = roleOf(f), lead = leaderOf(run, f, waiting); if (lead) return lairPose(run, f, lead, sightReach(run, f), now, gait);
  // the spell now: its length from the foe's own id, its start from the time (so a room of them never keeps step)
  const off = unit(hashOf(id, 'off'))*40, t = now + off, len = WAIT.spell[0] + (WAIT.spell[1] - WAIT.spell[0])*unit(hashOf(id, 'len')), n = Math.floor(t/len);
  const r = unit(hashOf(id, n)), r2 = unit(hashOf(id, n, 'b'));
  // what stands near: the nearest fire, altar or table within reach, and a friend standing close by
  let spot = null, sd = WAIT.near; for (const q of spotsOf(run.d, o && o.props)){ const dd = Math.hypot(q.x - f.x, q.y - f.y); if (dd < sd){ sd = dd; spot = q; } }
  let mate = null, md = WAIT.pair; for (const q of run.foes){ if (q === f || !waiting(run, q) || q.room !== f.room) continue; const dd = Math.hypot(q.x - f.x, q.y - f.y); if (dd < md){ md = dd; mate = q; } }
  const faceTo = p => p ? ((p.x - f.x) - (p.y - f.y) >= 0 ? 1 : -1) : null;      // (screen left or right: the iso's x is c - r)
  const turn = r2 < .5 ? 1 : -1;      // a guard's look about: this way for one spell, the other for the next
  if (gait){      // beasts and crawlers: nose to the floor, a lick at a flank, or still and watchful
    const w = r < .45 ? 'sniff' : r < .7 ? 'groom' : null; return {work: w, face: turn, why: w || 'watch'}; }
  // a pair muttering face to face: decided by the pair's own clock, so both of them agree
  if (mate && fam !== 'beast'){ const a = Math.min(id, mate.id), b = Math.max(id, mate.id), pn = Math.floor((now + unit(hashOf(a, b, 'po'))*40)/8);
    if (unit(hashOf(a, b, pn)) < .45) return {work: 'mutter', face: faceTo(mate), why: 'pair'}; }
  if (fam === 'cultist' || fam === 'demon'){
    if (spot && spot.k === 'holy' && r < .7) return {work: r < .35 ? 'pray' : 'chant', face: faceTo(spot), why: 'altar'};
    if (spot && spot.k === 'fire' && r < .7) return {work: 'warm', face: faceTo(spot), why: 'fire'};
    if (role === 'caster' || role === 'healer' || role === 'summoner') return {work: r < .5 ? 'chant' : null, face: turn, why: 'chant'}; }
  if (fam === 'undead' || fam === 'barrow' || fam === 'drowned' || fam === 'pale') return {work: r < .6 ? 'sway' : null, face: turn, why: 'sway'};
  if (role === 'archer') return {work: r < .5 ? 'tend' : r < .75 ? 'look' : 'shift', face: turn, why: 'bow'};
  if (spot && spot.k === 'fire' && r < .4) return {work: 'warm', face: faceTo(spot), why: 'fire'};
  if (spot && spot.k === 'table' && r < .3) return {work: 'tend', face: faceTo(spot), why: 'table'};
  return {work: r < .35 ? 'look' : r < .75 ? 'shift' : null, face: turn, why: 'guard'};
}
/* one who gave way (sim/cowed.js), and still alive about it: on its knees with its hands up, or its face to the floor; a
   huddle that peeps out now and then; bones that lie still but for a twitch (drawn lying, by down) */
export function cowPose(run, f, now, gait){
  const q = f.cowed, t = now + unit(hashOf(f.id, 'cow'))*20, n = Math.floor(t/3.4), r = unit(hashOf(f.id, n, 'c')); if (q.mode === 'run') return null;
  let near = null, nd = 99; for (const h of run.heroes){ const dd = h.alive ? Math.hypot(h.x - f.x, h.y - f.y) : 99; if (dd < nd){ nd = dd; near = h; } }
  const face = near ? ((near.x - f.x) - (near.y - f.y) >= 0 ? 1 : -1) : null;
  if (f.downed) return {work: null, face: null};
  if (q.mode === 'sham') return {work: 'huddle', face: null};
  if (gait) return {work: 'huddle', face};
  if (q.mode === 'yield') return {work: r < .55 ? 'beg' : 'abase', face};
  return {work: r < .22 ? 'heed' : 'huddle', face: face && -face}; }
/* the facing as drawn: the pose's wish, turned only once WAIT.hold seconds have passed since the last turn (kept per foe by
   the view, never on the foe), so a pair's word and a spell's end coming close together never flick it back and forth */
const FACED = new WeakMap();
export function waitFacing(f, want, now){
  let H = FACED.get(f); if (!H){ H = {f: want, t: now}; FACED.set(f, H); return want; }
  if (H.f !== want && now - H.t >= WAIT.hold){ H.f = want; H.t = now; } return H.f;
}

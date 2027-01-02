/* A master's lair lives before anyone comes (446; the user, 25 Dec: the world's realism must not forget "any of the
   bosses"). Until now a master or a lieutenant waited as any guard does, and was hardly seen at it: a foe was drawn only
   from where it notices the party. View only: nothing here writes to the run or draws from its dice.
     seen      a leader and those about it are drawn from further off (LAIR.see), in a line of sight and only over floor
               the party has seen; the sim still notices by its own reach (view/waitfoes.js)
     manners   what a leader is at, by its kind: a beast dozes, cleans itself, noses its den; the dead hold court; the
               Cult and their like are at a rite; the great eaters feed; the made things wind and settle
     attended  those in its room look to it: some bow, some offer, some stand guard with their backs to it
     heed      as the party nears, all of them lift their heads and turn, so the pose is already the fight's own stance
               when the sim wakes them (its opening beat is unchanged)
     after     the victors each do something of their own
     air       the lair's own air, stirred as its master looks up, sinking as dust once it is dead */
import { los } from '../sim/path.js';
import { sightReach as reachOf } from '../sim/run.js';
export const LAIR = {see: 2, heed: 1.3, sure: 1.06, look: 4.5, again: 19, spell: [9, 17], motes: 16, field: 9};

const hashOf = (...a) => { let h = 2166136261; for (const v of a){ const s = String(v); for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= 124; h = Math.imul(h, 16777619) >>> 0; } return (h % 10007)/10007; };
const toward = (f, p) => ((p.x - f.x) - (p.y - f.y) >= 0 ? 1 : -1);      // (screen left or right: the iso's x is c - r)
export const isLeader = f => !!(f && (f.boss || f.lt));
/* the leader of a waiting foe's room, itself if it is one: the nearest of them, for a great hall may hold several (438).
   Leaders still waiting listed once a tick */
const LED = new WeakMap();
export function leaderOf(run, f, waits){
  let L = LED.get(run); if (!L || L.t !== run.t || L.d !== run.d) LED.set(run, L = {t: run.t, d: run.d, q: run.foes.filter(q => isLeader(q) && waits(run, q))});
  if (!L.q.length) return null; if (isLeader(f)) return f;
  let best = null, bd = 1e9; for (const q of L.q) if (q.room === f.room && q.room >= 0){ const dd = Math.hypot(q.x - f.x, q.y - f.y); if (dd < bd){ bd = dd; best = q; } } return best; }
/* a lair glimpsed: a hero with a clear line to a waiting leader sees the room it is in, and the way between, before the
   sim counts it as explored. Kept by the view for its floor, walls and furniture alone; the map in the corner, the party's
   choices and what is explored know nothing of it. A leader is drawn further off only where its floor is drawn too */
const GLIMPSE = new WeakMap();
function glimpse(run, f, h){ const d = run.d; let G = GLIMPSE.get(d); if (!G) GLIMPSE.set(d, G = {cells: new Set(), rooms: new Set(), out: null, t: -1, ex: null}); if (G.rooms.has(f.room)) return; G.rooms.add(f.room);
  const add = (x, y) => { const i = y*d.W + x; if (x >= 0 && y >= 0 && x < d.W && y < d.H && !(d.hidden && d.hidden[i])) G.cells.add(i); }, R = d.rooms[f.room];
  if (R) for (let y = R.y - 1; y <= R.y + R.h; y++) for (let x = R.x - 1; x <= R.x + R.w; x++) add(x, y);
  const n = Math.ceil(Math.hypot(h.x - f.x, h.y - f.y)*2); for (let k = 0; k <= n; k++){ const x = Math.floor(h.x + (f.x - h.x)*k/n), y = Math.floor(h.y + (f.y - h.y)*k/n); for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (los(d, h.x, h.y, x + u + .5, y + v + .5)) add(x + u, y + v); }
  G.t = -1; }
/* the cells the view draws: the explored ones, and any lair glimpsed on this floor */
export function seenCells(run){ const G = run.d && !run.scene && !run.raid && GLIMPSE.get(run.d); if (!G) return run.explored;
  if (G.t !== run.t || G.ex !== run.explored){ G.t = run.t; G.ex = run.explored; G.out = G.out || new Uint8Array(run.explored.length); G.out.set(run.explored); for (const i of G.cells) G.out[i] = 1; } return G.out; }
const floorSeen = (run, f) => { const d = run.d, ex = seenCells(run), x = Math.floor(f.x), y = Math.floor(f.y); return [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, b]) => { const i = (y + b)*d.W + x + a; return !d.tiles[i] || ex[i]; }); };
/* how far a foe is drawn from while it waits: the sim's own reach R, further for a lair's own */
export function seenFrom(run, f, L, R){ if (!L) return R; if (f === L){ const h = nearing(run, f, R*LAIR.see); if (h) glimpse(run, f, h); } return floorSeen(run, f) ? R*LAIR.see : R; }
/* the nearest standing hero in its line within r, or null */
function nearing(run, f, r){ let best = null, bd = r; for (const h of run.heroes){ if (!h.alive || h.downed) continue; const dd = Math.hypot(h.x - f.x, h.y - f.y); if (dd < bd && los(run.d, f.x, f.y, h.x, h.y)){ bd = dd; best = h; } } return best; }

/* whether it has its head up now: a look as someone first comes near, then back to what it was at if they only wait by the
   door, a look again now and then; for good once they are about to be noticed. Kept by the view, never on the foe */
const UP = new WeakMap();
function looks(run, f, R, now){ const by = nearing(run, f, R*LAIR.heed); let U = UP.get(f);
  if (!by){ if (U && now - U.on > 3) UP.delete(f); return null; }
  if (!U || now < U.t) UP.set(f, U = {t: now, on: now}); U.on = now; return (now - U.t) % LAIR.again < LAIR.look || !(run.toDoor || run.door) && Math.hypot(by.x - f.x, by.y - f.y) < R*LAIR.sure ? by : null; }

/* what each kind is at, in turn: [upright poses], picked a spell at a time (view/rigdata.js) */
const COURT = ['preside', 'brood', 'preside', 'sway'], RITE = ['invoke', 'chant', 'scry', 'chant'], FEED = ['gnaw', 'gnaw', 'stretch', 'brood'], MADE = ['wind', 'scry', 'wind', 'preside'];
const DEN = ['doze', 'doze', 'groom', 'doze', 'sniff', 'look'];
export const MANNERS = {undead: COURT, barrow: COURT, giant: COURT, drowned: COURT, hallowed: COURT, gaunt: COURT, moonlost: COURT, finfolk: COURT,
  cultist: RITE, demon: RITE, crone: RITE, lightless: RITE, gloom: RITE, bound: RITE, aurora: RITE, wraith: RITE, hollowborn: RITE, storm: RITE, moon: RITE, fey: RITE,
  troll: FEED, beast: FEED, blight: FEED, fungal: FEED, sylvan: FEED, rootbound: FEED, lurker: FEED, brood: FEED, beetle: FEED, crag: FEED,
  construct: MADE, clockwrought: MADE, watchstone: MADE, shard: MADE, rimeborn: MADE, stoked: MADE, petitioner: COURT, folded: COURT, wicker: RITE, donor: RITE, hauler: COURT, wrecker: RITE, kept: COURT, poured: MADE, chalkborn: MADE, heronkin: FEED, nixen: COURT};
const famOf = f => (f.bspec && f.bspec.fam) || (f.m && f.m.fam) || f.fam || 'undead';
function manner(f, now, gait){ const len = LAIR.spell[0] + (LAIR.spell[1] - LAIR.spell[0])*hashOf(f.id, 'len'), n = Math.floor((now + hashOf(f.id, 'off')*60)/len), M = gait ? DEN : MANNERS[famOf(f)] || COURT;
  return {work: M[Math.floor(hashOf(f.id, 'at')*M.length + n) % M.length], r: hashOf(f.id, n)}; }
/* a leader's pose, or that of one who attends it: {work, face, why}. R the sim's own reach for f, L its leader */
const OF_LAIR = new WeakSet();
export function lairPose(run, f, L, R, now, gait){ OF_LAIR.add(f);
  const by = looks(run, f, R, now); if (by) return {work: 'heed', face: toward(f, by), why: 'heed'};
  const near = f !== L && looks(run, L, reachOf(run, L), now); if (near) return {work: 'heed', face: toward(f, near), why: 'heed'};      // (its master has looked up: so do they)
  if (f === L){ const m = manner(f, now, gait), S = run.foes.filter(q => q !== f && q.alive && !q.aware && !q.dormant && q.room === f.room), q = S.length ? S[Math.floor(m.r*S.length)] : null;
    return {work: m.work, face: q && m.work !== 'doze' ? toward(f, q) : m.r < .5 ? 1 : -1, why: 'master'}; }
  if (gait) return {work: hashOf(f.id, Math.floor((now + hashOf(f.id, 'off')*40)/9)) < .6 ? 'doze' : 'groom', face: toward(f, L), why: 'den'};      // (its young, its hounds: lying close, turned to it)
  if (hashOf(f.id, 'part') < .4) return {work: hashOf(f.id, Math.floor((now + hashOf(f.id, 'off')*40)/8)) < .5 ? 'shift' : 'look', face: -toward(f, L), why: 'guard its side'};
  return {work: ['abase', 'offer', 'attend'][Math.floor(hashOf(f.id, Math.floor((now + hashOf(f.id, 'off')*40)/10))*3)], face: toward(f, L), why: 'attend'};
}
/* the beat it takes to ready once the sim has woken it (sim/opening.js): the head comes up in it if it was still down */
export const rousing = (run, f) => f.alive && f.openT > run.t && OF_LAIR.has(f) && !(f.stunT > run.t) ? {work: 'heed', face: f.facing || 1, why: 'heed'} : null;
/* a great beast on its hunting ground before the hunters have met it, or over them once they have fallen; and a horde's
   master or a beast at the gate where it stands with nobody left to fight: never while it walks, winds up or strikes */
export function greatPose(run, f, now, gait){
  if (!f.alive || f.downed || f.cast || f.stunT > run.t || !(f.wb || f.great || f.master || f.boss) || Math.hypot(f.x - f.px, f.y - f.py) > .002) return null;
  const S = run.scene; if (S ? S.phase !== 'beats' && S.phase !== 'after' : !run.raid) return null; if (f.fleeing || f.yielded || f.anim.atk > 0 || f.anim.work) return null;
  if (!S && run.heroes.some(h => h.alive && !h.downed && Math.hypot(h.x - f.x, h.y - f.y) < 16)) return null;      // (at the gate its own fighting stance and wind-up stand while anyone is near)
  const by = nearing(run, f, LAIR.field); if (by) return {work: 'heed', face: toward(f, by), why: 'heed'};
  const m = manner(f, now, gait); return {work: m.work, face: m.r < .5 ? 1 : -1, why: 'master'}; }

/* after the win each does something of their own, for the seconds before the contract closes (the sim has them all cheer):
   one sees to the worst hurt, one searches where the master fell, two stood close hold each other, the hurt go down on a knee, the rest as they are */
const WON = new WeakMap();
export function wonPose(run, h){
  if (run.state !== 'won' || run.scene || run.raid || run.home || h.downed || !h.alive) return null;
  let W = WON.get(run); if (!W){ W = new Map(); WON.set(run, W); const Q = run.heroes.filter(q => q.alive && !q.downed), low = q => q.hp/q.maxHp, dead = run.foes.filter(f => !f.alive && f.boss).pop();
    const hurt = run.heroes.filter(q => q.alive && (q.downed || low(q) < .6)).sort((a, b) => (b.downed ? 1 : 0) - (a.downed ? 1 : 0) || low(a) - low(b))[0], by = (p, r, not) => p && Q.filter(q => q !== p && !W.has(q.id) && q !== not && Math.hypot(q.x - p.x, q.y - p.y) < r).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    const aid = by(hurt, 2.4); if (aid) W.set(aid.id, {work: 'bandage', face: toward(aid, hurt)}); const look = by(dead, 3.2, hurt); if (look) W.set(look.id, {work: 'rummage', face: toward(look, dead)});
    /* two of them stood close: held in each other's arms where the two outlines stay apart, else a hand on a shoulder (28 Dec, view/bodytalk.js) */
    const free = Q.filter(q => !W.has(q.id) && low(q) >= .45); let pr = null, pd = 1.3; for (const a of free) for (const b of free){ const r = Math.hypot(a.x - b.x, a.y - b.y), sx = Math.abs(a.x - b.x - (a.y - b.y)); if (a !== b && r < pd && sx > .35){ pr = [a, b, sx > .9 && sx < 1.35]; pd = r; } }
    if (pr){ const [a, b, near] = pr; W.set(a.id, {work: near ? 'hug' : 'pat', face: toward(a, b)}); if (near) W.set(b.id, {work: 'hug', face: toward(b, a)}); }
    const REST = ['cheer', 'laugh', 'look', 'stretch', 'cheer', 'salute', 'laugh']; let i = Math.floor(hashOf(run.seed, 'won')*REST.length); for (const q of Q) if (!W.has(q.id)) W.set(q.id, {work: low(q) < .45 ? 'kneel' : REST[i++ % REST.length], face: 0}); }
  return W.get(h.id) || null; }

/* the lair's own air: a few soft motes about its master, of a kind with it. Rising while it lives, quick for a moment as it
   looks up; once it is dead they stop where they are and sink */
const AIR = {kept: '150,170,225', poured: '255,150,70', stoked: '255,150,70', petitioner: '205,232,255', folded: '255,220,160', wicker: '205,245,150', donor: '190,205,255', hauler: '170,215,245', wrecker: '255,226,140', chalkborn: '236,232,216', heronkin: '255,226,160', nixen: '170,230,206', demon: '255,150,70', cultist: '255,150,70', storm: '150,200,255', rimeborn: '205,232,255', aurora: '150,240,210', wraith: '170,200,220', gloom: '150,120,200', lightless: '150,120,200', bound: '150,190,255', fungal: '180,220,120', blight: '170,200,90', sylvan: '170,220,130', rootbound: '170,220,130', fey: '190,230,190', brood: '215,215,205', shard: '170,230,255', moon: '200,215,255', moonlost: '200,215,255'}, DUST = '206,190,160';
/* the light a leader sits in: the lair's own, seen from its doorway, so nobody waits as a black shape in the dark. It sinks
   a little as the fight begins and goes out with its master. [foe, colour, strength 0 to 1, waiting] */
export function lairLights(run, now, alphaOf, waits){ if (run.scene || run.raid || run.home || !run.d) return []; const out = [];
  for (const f of run.foes){ if (!isLeader(f)) continue; const w = f.alive && waits(run, f); if (f.alive && !w && !HEEDS.has(f)) HEEDS.set(f, now); if (!f.alive && !FELL.has(f)) FELL.set(f, now);
    const k = w ? alphaOf(f) : f.alive ? 1 - .55*Math.min(1, (now - HEEDS.get(f))/2) : .45*Math.max(0, 1 - (now - FELL.get(f))/3); if (k > .03) out.push([f, AIR[famOf(f)] || '255,196,130', k*(.92 + .08*Math.sin(now*1.7 + hashOf(f.id)*6)), w]); }
  return out; }
const FELL = new WeakMap(), HEEDS = new WeakMap();
export function lairAir(g, run, S, now, alphaOf, waits){
  if (run.scene || run.raid || run.home || !run.d) return 0; const ex = seenCells(run); let n = 0;
  for (const f of run.foes){ if (!isLeader(f)) continue; const w = f.alive && waits(run, f); let a = 0, sink = 0, quick = 0;
    if (f.alive){ if (!w && !HEEDS.has(f)) HEEDS.set(f, now); a = w ? alphaOf(f) : 1; quick = w ? 0 : Math.max(0, 1 - (now - HEEDS.get(f))/1.6); if (!w && !quick) a = .55; }
    else { let t = FELL.get(f); if (t == null) FELL.set(f, t = now); sink = now - t; a = 1 - sink/9; }
    if (a <= .02) continue; const col = AIR[famOf(f)] || DUST, k = Math.max(1, f.big || 1);
    for (let i = 0; i < LAIR.motes; i++){ const u = hashOf(f.id, i, 'a')*6.283, r = .5 + 2.6*Math.sqrt(hashOf(f.id, i, 'r')), sp = .1 + .12*hashOf(f.id, i, 's'), p = (now*sp + hashOf(f.id, i, 'p')) % 1, x0 = f.x + Math.cos(u)*r, y0 = f.y + Math.sin(u)*r;
      const c = Math.floor(x0), rr = Math.floor(y0); if (!ex[rr*run.d.W + c] || !run.d.tiles[rr*run.d.W + c]) continue; const [x, y] = S(x0, y0), fall = Math.min(1, sink*(.25 + .3*hashOf(f.id, i, 'f')));
      const up = (6 + 30*k*(sink ? hashOf(f.id, i, 'p') : p))*(1 - fall), al = a*(sink ? (1 - fall*.7) : Math.sin(p*Math.PI))*(.3 + .35*hashOf(f.id, i, 'b') + .3*quick); if (al < .03) continue;
      g.fillStyle = `rgba(${sink ? DUST : col},${al.toFixed(2)})`; const X = Math.round(x + Math.sin(now*.8 + i*2.1)*3), Y = Math.round(y - up); g.fillRect(X, Y, 1, 1); if (i % 4 === 0) g.fillRect(X + 1, Y, 1, 1); n++; } }
  return n; }

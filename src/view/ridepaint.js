// Another guild's hall painted while our warband rides there (iq-m5-425; Alastair, 23 Dec: "Paint it on the ride"). Its
// raid opened behind a dark cover of some three seconds while its ground and pieces were painted. The raid's inputs are
// settled soon after the warband sets out (sim/warband.js warPrep; B.pend until then), so its hall is known: it is built then, and in the
// last RIDEPAINT.lead seconds of the ride its pieces and the ground its first seconds show are painted a few milliseconds a
// frame, never more than RIDEPAINT.share of the time, and kept till the raid is opened (main.js raidView takes the hall
// built here). A ride skipped, or a raid opened from a dungeon's fight, opens behind the cover as before. Let go when the
// raid is over or off. View only: the raid's run is made from its inputs as raidView makes it, and never stepped here.
import { newRaid } from '../sim/run.js';
import { SEASON, viewSeason } from '../world/rules.js';
import { GROUND, warmGround, releaseGround, setGroundSnow } from './ground.js';
import { snowNow } from './snowlie.js';
import { dressRival } from './rivalhall.js';

export const RIDEPAINT = {on: true, lead: 240, share: .1, min: 1.5, max: 6, hold: 1, again: 6, ahead: 10, room: 1.2e6};      // (room: pixels of ground kept painted over the usual while the hall is held, under 5 MB, so our own hall's never push it out; ahead: how many cells on towards the hall's door, where the camera goes with the raiders, the ground is painted too; hold: seconds between looks that what was painted is still kept; again: how often it is painted once more when it was not)
export const RIDE = {now: null, credit: 0};      /* (now: the ride in hand: its seed, its hall, and how far the painting is) */
const CH = 24;
/* what was painted for a ride let go, unless the raid on screen is played on it */
function letGo(){ const R = RIDE.now; RIDE.now = null; RIDE.credit = GROUND.ride = 0; if (!R || !R.run || R.taken) return;
  const d = R.run.d; for (let r = 0; r < d.H; r += CH) for (let c = 0; c < d.W; c += CH) releaseGround(d, c, r); }
/* the hall built on the ride, for the raid of this seed, once: null when there is none */
export function takeRide(seed){ const R = RIDE.now; if (!R || R.taken || R.seed !== seed) return null; const run = R.run; R.taken = true; R.run = null; return run; }
/* once a frame. o: {dt, pace: the realm's seconds a real second, free: nobody's finger is down and nothing hurries the
   frame, hall: the HallMap, w, h: the hall view's world pixels}. True while it has painting of its own to do */
export function ridePaint(g, o){ const B = g && g.realm && g.realm.war && g.realm.war.band, seed = B && B.inputs && !B.pend ? B.inputs.seed >>> 0 : null, clock = g && g.clock || 0;
  if (RIDE.now && RIDE.now.seed !== seed) letGo();
  if (!RIDEPAINT.on || seed == null || !o.free) return false;
  if (!RIDE.now){ if (clock >= B.at) return false; const t0 = performance.now(), run = newRaid(B.inputs); dressRival(run, g); GROUND.ride = RIDEPAINT.room; RIDE.now = {seed, run, taken: false, done: false, look: 0, again: 0, ms: 0, long: 0, build: performance.now() - t0}; return true; }
  const R = RIDE.now; if (R.taken) return false; const left = B.at - clock;
  if (clock >= B.end || !(o.pace > 0) || left/o.pace > RIDEPAINT.lead) return false;
  RIDE.credit = Math.min(RIDEPAINT.max, RIDE.credit + o.dt*1000*RIDEPAINT.share);
  const t1 = performance.now(); if (R.done && t1 < R.look) return false; if (RIDE.credit < RIDEPAINT.min) return true;
  const until = t1 + RIDE.credit, run = R.run, d = run.d, zx = d.raid.zoneX, F = run.foes.filter(f => f.x < zx), n = F.length || 1, was = SEASON.now, wasR = SEASON.region;
  const x = F.reduce((a, f) => a + f.x, 0)/n, y = F.reduce((a, f) => a + f.y, 0)/n, D = d.raid.hallDoor || [x, y], far = Math.hypot(D[0] - x, D[1] - y) || 1, k = RIDEPAINT.ahead/far;
  SEASON.region = 'vellmarch'; SEASON.now = viewSeason(SEASON.month, SEASON.region);      // (as the hall's view draws it, main.js)
  try { if (run.snowAt === undefined) run.snowAt = snowNow(d, run.sky, !!d.snow); setGroundSnow(d, run.snowAt);      // (as view/world.js sets it for a raid on another guild's hall, and kept for the raid: a northern hall's snow followed the weather over our own, so what was painted was painted again as the raid opened)
    const ok = o.hall.raidWarm(run, until - t1, true) && performance.now() < until && warmGround(d, x, y, until, CH, o.w/2 + 16, o.h*.53 + 16, [(D[0] - x)*k, (D[1] - y)*k]);
    if (ok){ R.done = true; R.look = t1 + RIDEPAINT.hold*1000; }
    else if (R.done){ if (R.again++ >= RIDEPAINT.again) R.look = Infinity; else R.done = false; }      // (let go meanwhile for what is on screen: never fought over for long)
  } finally { SEASON.now = was; SEASON.region = wasR; }
  const took = performance.now() - t1; RIDE.credit -= took; R.ms += took; R.long = Math.max(R.long, took); return true; }

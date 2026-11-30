/* The north's three specials (M6.11b; the user, 30 Nov, through the main session: the Wound in the Shatter, a tidal
   dungeon on the Skerry Coast, the aurora vault in the Hoarfast; docs/m68-north-dungeons-plan.md). Each its own rule,
   read by the trip, the run and the realm from here; nothing here draws a die (the tide and the lights come from the
   realm's clock and seed), so a contract replays from its options as every contract does.
   The Tide Halls (site.special 'tide'):
     - the sea goes in and out twice a day (TIDE.period game hours), by the realm's clock;
     - the Company waits on the shingle for the ebb (tideWait): it goes in only when the water is low;
     - inside, the low rooms flood as the sea comes back and drain as it goes out again: the rooms in water are those whose
       lowness (a fixed rank, the way in never) is under the tide's height now (tideRooms), slow to wade, slower deep;
       the halls' shape changes with the sea, a way under water at high tide open again at low. */
import { hashSeed } from './rng.js';

const HOUR = 75;      /* (a game hour in the realm's seconds: a day of 1800, sim/realm.js) */
export const TIDE = {period: 12.42, low: .32, wade: .62, deep: .42, deepAt: .8, every: 6};
/* the tide's height now, 0 low water to 1 high, by the realm's clock and the site's own offset */
export const tideAt = (clock, siteId) => { const off = (hashSeed('tide', siteId || 'tidehalls') % 1000)/1000*TIDE.period, h = (clock || 0)/HOUR + off;
  return (1 - Math.cos(2*Math.PI*h/TIDE.period))/2; };
export const isTide = s => !!(s && s.special === 'tide');
/* the trip at the mouth: true while the Company waits for the ebb */
export const tideWait = (g, s) => isTide(s) && tideAt(g.clock, s.id) > TIDE.low;
/* the hours to the next low water, for the words */
export function hoursToLow(clock, siteId){ for (let h = 0; h <= TIDE.period; h += .25) if (tideAt(clock + h*HOUR, siteId) <= TIDE.low) return h; return 0; }
/* inside: the rooms in water now, {set, deep}, by the tide's height; cached for TIDE.every seconds of the run */
export function tideRooms(run){
  if (!run || !run.where || run.where.special !== 'tide' || !run.d || typeof run.clock0 !== 'number') return null;
  const q = Math.floor(run.t/TIDE.every); if (run.tideQ === q && run.tideFor === run.floorIdx) return run.tideSet;
  const h = tideAt(run.clock0 + run.t, run.where.id), rooms = run.d.rooms.filter(rm => rm.type !== 'entrance');
  const rank = rm => (hashSeed(run.seed, run.floorIdx, 'tidal', rm.id) % 1000)/1000;      // a room's lowness, fixed for the floor
  const set = new Set(rooms.filter(rm => rank(rm) < h*.85).map(rm => rm.id)), deep = new Set(rooms.filter(rm => rank(rm) < (h - TIDE.deepAt)*.85*3).map(rm => rm.id));
  run.tideQ = q; run.tideFor = run.floorIdx; run.tideSet = {set, deep, h}; return run.tideSet; }
/* a body's pace in the tide: 1 dry */
export function tidePace(run, e){ const T = tideRooms(run); if (!T || !T.set.size) return 1;
  const rm = run.d.roomOf[Math.floor(e.y)*run.d.W + Math.floor(e.x)]; return T.deep.has(rm) ? TIDE.deep : T.set.has(rm) ? TIDE.wade : 1; }
/* The Aurora Vault (site.special 'aurora'): there only on a winter night (Frostmoot to Candlemark, 21:00 to dawn) when the
   lights are up, which they are on about two winter nights in five, drawn from the night itself and the realm's seed.
     - shut at any other time (auroraWhy, read by sim/realm.js blocked); if the Company comes to it after dawn it has
       gone, and the Company turns back (sim/trip.js);
     - inside, the lights keep their own time: the party has AURORA.inside seconds before dawn reaches the vault, and
       then it is put out on the snow with what it carries (a fall back without its loss: run.dawnOut);
     - a won vault gives up a piece of the lights now and then: a relic from the dealers' share (auroraSettle). */
const DAYS = 1800, WINTER = new Set([9, 10, 11]);
export const AURORA = {p: .4, inside: 3600, relic: .4, floors: 3};      /* (three floors: a vault, not a deep) */
export const isAurora = s => !!(s && s.special === 'aurora');
const nightOf = clock => { const t = clock || 0, h = (t % DAYS)/HOUR; return {night: h >= 21 || h < 6, n: Math.floor((t - 6*HOUR)/DAYS)}; };
export function auroraUp(g, clock){ const c = clock != null ? clock : g.clock, N = nightOf(c); if (!N.night) return false;
  const month = Math.floor((((Math.floor(c/DAYS)) % 336) + 336) % 336/28); if (!WINTER.has(month)) return false;
  return (hashSeed('aurora', (g.realm && g.realm.seed) >>> 0, N.n) % 1000)/1000 < AURORA.p; }
export const auroraWhy = (g, s) => isAurora(s) && !auroraUp(g) ? 'There only on a winter night when the lights are up' : null;
/* inside: past dawn, the vault puts the party out (from sim/run.js step) */
export function auroraDawn(run){ if (!run.where || run.where.special !== 'aurora' || run.state !== 'run' || run.dawnOut) return false;
  if (run.t < AURORA.inside) return false; run.dawnOut = true; return true; }
export function auroraSettle(g, run, api){ const s = run.site; if (!isAurora(api.siteById(s)) || !run.result || !run.result.won) return null;
  const free = api.freeRelics(g, 'dealers'); if (!free.length) return null;
  const k = (hashSeed('auroravault', run.seed >>> 0) % 1000)/1000; if (k >= AURORA.relic*api.relicLuck(g)) return null;
  const id = free[hashSeed('auroraone', run.seed >>> 0) % free.length]; api.gainRelic(g, id, 'Found where the lights touched the floor of the Aurora Vault'); return id; }

/* The Wound in the Shatter (site.special 'wound'): the largest dungeon in the game. Its floors go down past its grade's
   by WOUND.floors (a run there takes days, the party camping inside: sim/dungeoncamp.js); three ways in, each its own
   (sim/realm.js entrances); other guilds' parties met inside far more often (sim/meet.js); the guild's deepest floor
   kept, and the bottom reached written in the Hall of Fame (woundSettle). */
export const WOUND = {floors: 4, meet: .9, ways: ['The Rim Stair', 'The Glass Chute', 'The Miners\' Drift']};
export const isWound = s => !!(s && s.special === 'wound');
export function woundSettle(g, run, api){ const s = api.siteById(run.site); if (!isWound(s) || !run.result) return null;
  const W = g.realm.wound || (g.realm.wound = {deepest: 0, bottom: null}), f = run.result.floors || 0;
  if (f > W.deepest) W.deepest = f;
  if (run.result.won && W.bottom == null){ W.bottom = api.dayNo(g); api.fameWound(g); }
  return W; }
/* the northern lights over the far north tonight (any season, about one night in two; the Lightwell Cave reads them,
   sim/northunique.js): never by day */
export function lightsShow(g, clock){ const c = clock != null ? clock : g.clock, N = nightOf(c); return N.night && (hashSeed('northlights', (g.realm && g.realm.seed) >>> 0, N.n) % 1000)/1000 < .5; }

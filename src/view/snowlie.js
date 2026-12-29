/* Real winter snow on the ground (iq-m5-336k; the user, 26 Nov, with the Guild Quarter on 1 Deepwinter in drizzle: "why
   is the ground white"; agreed: real snow "across the towns and cities as well"). View only: nothing here is read by
   the sim.

   Before, a winter month laid one flat translucent white wash over every open cell each frame (view/weather.js
   settleSnow): grey grass through it, lamp pools blotched on it, the lanes, the square and the lawn all one pale grey,
   the same sheet in drizzle as on a dry frosty day. Now the snow is painted into the ground's chunks like the
   Frostspine's own (view/ground.js snowOver): banked against walls, hedges and buildings, thinner on open lawn with
   grass and earth showing in patches, the lanes and the paving trodden, wet and printed with feet.

   How much lies (lv, 0 to 1) is read from the calendar's month and the place's country (the Heartland lightly, the
   Vellmarch more, the north and the Frostspine deep), and from the eased weather (view/wxmix.js): falling snow builds
   it, rain or drizzle turns it to slush and patches as the ground wets (wet thins again over the next hours as it
   dries, view/wxmix.js WX_TUNE.dry), crisp again when it is dry and cold. Both are held in a few steps with a little
   slack (hysteresis), so a chunk is painted again only when the snow has really changed, never flickering between two
   looks; till a chunk is painted again the old one stays on the screen (view/world.js). */
import { REALM_SEASON, SEASON } from '../world/rules.js';
import { asMix } from './wxmix.js';

export const SNOWLIE = {
  on: true,
  // the snow lying in a winter month on the lowland by the region's country (a share of REALM_SEASON's lowSnow)
  region: {heartland: .62, vellmarch: 1, gloamfen: .8, frostspine: 1.3, fells: 1.3, rimefields: 1.4, deepweald: 1.15, cinder: 0, downs: .8, sound: .7, meres: 1.1},
  lowK: 1.35,             // lowSnow .6 (Deepwinter) gives .81 in the Vellmarch, .5 in the Heartland; Candlemark's .3 about half that
  north: {9: .72, 10: 1, 11: .92},      // the Frostspine and the north from Frostmoot
  fresh: .45,             // what a snowfall adds over its hours (its wetness, view/wxmix.js wet)
  slushK: 1.25,           // rain or sleet on snow: how fast it goes to slush by the ground's wetness
  thin: .45,              // the share of the cover rain takes away at the most
  step: 1/8, slushStep: 1/4, slack: .65};      // the steps it is painted in, and how far past a step's middle it must go to move

const NORTH = new Set(['frostspine', 'fells', 'rimefields', 'deepweald']);
/* the snow a winter month leaves lying in a region, before the day's weather (0: none) */
export function snowBase(month, region){ const m = ((month | 0) % 12 + 12) % 12, reg = region || 'vellmarch', K = SNOWLIE.region[reg] ?? 1; if (!K) return 0;
  if (NORTH.has(reg)) return Math.min(1, (SNOWLIE.north[m] || 0)*Math.min(1, K));
  const S = REALM_SEASON[m] || {}; return S.lowSnow ? Math.min(1, S.lowSnow*SNOWLIE.lowK*K) : 0; }
/* the snow lying now, before its steps: {lv, slush}. base: snowBase's (or 1 where a place's own snow lies, d.snow);
   sky: the eased picture of the view (run.sky) */
export function snowRaw(base, sky){ const M = asMix(sky), wet = M.wet || 0;
  if (M.precip === 2){ const lv = Math.min(1, base + SNOWLIE.fresh*wet); return {lv: lv < .05 ? 0 : lv, slush: 0}; }      // snowing (or just snowed): it builds, crisp
  const slush = base > 0 ? Math.min(1, wet*SNOWLIE.slushK) : 0; return {lv: base*(1 - SNOWLIE.thin*slush), slush}; }
/* the steps it is drawn in, each map holding its own with slack (no flicker at a step's edge) */
const HELD = new WeakMap();
const held = (was, v, step) => was != null && Math.abs(v - was) < step*SNOWLIE.slack ? was : Math.round(v/step)*step;
export function snowStep(d, raw){ let h = HELD.get(d); if (!h){ h = {lv: null, slush: null}; HELD.set(d, h); }
  h.lv = held(h.lv, raw.lv, SNOWLIE.step); h.slush = held(h.slush, raw.slush, SNOWLIE.slushStep);
  if (h.lv < .06) return null;
  return {lv: h.lv, slush: h.slush, key: 1 + Math.round(h.lv*8)*5 + Math.round(h.slush*4)}; }
/* the snow a view's ground is painted with now, or null: by the season (SEASON.now winter, SEASON.month, SEASON.region,
   set by main.js), a place's own lying snow (d.snow, the Frostspine's towns), and the weather. Never underground, never
   in a dungeon (above: a town, the Quarter, a camp or a road scene's open sky) */
let LAST_SKY = null;
export function snowNow(d, sky, above){ if (!SNOWLIE.on || !d || !above || d.under) return null; if (sky) LAST_SKY = sky; const S = sky || LAST_SKY;
  const own = !!d.snow, base = own ? 1 : SEASON.now === 'winter' ? snowBase(SEASON.month, d.region || SEASON.region) : 0;
  const raw = S ? snowRaw(base, S) : {lv: base, slush: 0}; return snowStep(d, raw); }

/* where the snow lies on a map that has none of its own (d.snow) nor a lay its builder made (d.snowLay, view/citymap.js):
   from the floor's kinds and the open sky. 0: none (indoors, a wall, water), 1: lying (grass, earth), 2: trodden (a
   road scene's road, the Quarter's earth lanes), 3: paving (dusted, banked at its walls, the setts' joints filled) */
const LAYS = new WeakMap();
export function snowLay(d){ if (d.snow) return d.snow; if (d.snowLay) return d.snowLay; let L = LAYS.get(d); if (L) return L;
  const N = d.W*d.H, fk = d.fk, sky = d.sky; L = new Uint8Array(N);
  for (let i = 0; i < N; i++){ if (d.tiles[i] !== 1 || (sky && !sky[i]) || (d.hide && d.hide[i] && !sky)) continue;      // (TILE.FLOOR only: never water, a wall or a stair)
    const k = fk ? fk[i] : 4; if (!sky && k < 3) continue;      // (no sky mask: the roofed floors are stone, flags and planks)
    L[i] = d.road && d.road[i] ? 2 : k === 4 ? 1 : k === 5 ? (d.kind === 'scene' ? 1 : 2) : k === 2 ? 3 : 3; }
  LAYS.set(d, L); return L; }
/* the policing's eyes (tools/police/snow336k.mjs) */
export const SNOW_LOG = {raw: snowRaw, base: snowBase};

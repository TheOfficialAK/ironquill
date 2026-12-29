/* The sky as it is seen (iq-m5-094, the user, 3 Nov: "for weather, ensure it looks and feels realistic, ensure no
   flickering or visual bugs like what happened with the fog"). The sim keeps one weather a day (sim/realm.js weatherAt);
   every view draws the same picture of it from here, worked out from the clock alone, so the realm map, the towns, the
   Guild Quarter, the camps and the road scenes always agree and nothing in it ever jumps:
   - each weather is a set of levels (cloud cover, rain, storm, fog, wind, how much the day dims), and from midnight
     yesterday's levels give way to today's over the first two hours (WX_TUNE.change), never at once;
   - a wet day's rain comes and goes a little in showers (a slow wave from the clock, WX_TUNE.shower);
   - the ground stays wet after the rain and dries over the next hours (wet, WX_TUNE.dry), so puddles shrink rather than
     vanish;
   - on top, the picture eases over a second or so (skyNow) whenever anything else would jump it;
   - lightning strikes at moments drawn from the clock (flashAt): a soft flash from above, a second flicker after it,
     never closer than four seconds apart, its strength one setting (WX_TUNE.flash; 0 for none, for reduce motion);
   - what falls in a place (rain, sleet or snow) follows the calendar's month and the place's country, as the realm map
     paints its snow (precipAt), and a still morning's mist lies over wet places (mistAt), as on the map.
   View only: nothing here is read by the simulation. Days and their weather are the sim's own (weatherAt), so the
   picture is the same on every replay. */
import { weatherAt, DAY, HOUR, NODES, HALL } from '../sim/realm.js';
import { placeById as southPlace, PLACES, NORTH_PLACES } from '../sim/world.js';
/* a place by its id, the north's towns too (iq-m5-406: the northern towns had no falling snow, rain or mist, because the
   south's list alone was asked and a place it did not know had none) */
const placeById = id => southPlace(id) || NORTH_PLACES.find(q => q.id === id);
import { seasonAt } from '../sim/calendar.js';
import { precipFalls } from '../world/rules.js';
import { skyOf, northK, geeseRate } from './skies.js';

export const WX_TUNE = {
  flash: .14,      // a lightning flash at its brightest, at the top of the view (fading down it); 0: no flashes (reduce motion)
  strike: 16,      // seconds between strikes in a full storm, on average (never under 4)
  change: 2,       // game hours from midnight over which yesterday's weather gives way to today's
  ease: 1.1,       // seconds the picture eases over when it would otherwise jump (a view opened, a level changed)
  dry: 3.5,        // game hours for the ground's wetness to halve after the rain stops
  shower: .3};     // how much a wet day's rain comes and goes
/* each weather's levels: cloud cover, rain (0 to 1), storm, fog, wind (0 to 1) and how much the daylight dims */
const LV = {clear: {cloud: .12, rain: 0, storm: 0, fog: 0, wind: .3, dim: 1}, cloud: {cloud: .75, rain: 0, storm: 0, fog: 0, wind: .45, dim: .93},
  fog: {cloud: .5, rain: 0, storm: 0, fog: 1, wind: .06, dim: .93}, storm: {cloud: 1, rain: 1, storm: 1, fog: 0, wind: 1, dim: .74}};
const RAIN = {1: {cloud: .85, rain: .32, storm: 0, fog: 0, wind: .45, dim: .9}, 2: {cloud: .93, rain: .62, storm: 0, fog: 0, wind: .6, dim: .86}, 3: {cloud: 1, rain: 1, storm: 0, fog: 0, wind: .8, dim: .74}};
export const WX_KEYS = ['cloud', 'rain', 'storm', 'fog', 'wind', 'dim'];
const SKY_KEYS = ['ecl', 'part', 'total', 'stars', 'side', 'geese'];      /* (an eclipse and the stars that fall, view/skies.js) */
export const levelsOf = W => !W ? LV.clear : W.k === 'rain' ? RAIN[W.sev || 2] || RAIN[2] : LV[W.k] || LV.clear;
const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x);
const hsh = (a, b) => { let h = (a*374761393 + b*668265263) | 0; h = (h ^ (h >>> 13))*1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
/* a day's weather, kept (the sim's own; cached by realm and day) */
const DAYS = new Map();
function dayWx(g, day){ const seed = (g.realm && g.realm.seed) || 0, key = seed + ':' + day; let W = DAYS.get(key);
  if (!W){ W = day >= 1 ? weatherAt(g, day) : weatherAt(g, 1); DAYS.set(key, W); if (DAYS.size > 64) DAYS.delete(DAYS.keys().next().value); } return W; }
/* the levels at a moment on the clock: yesterday's giving way to today's from midnight; a wet day's showers */
function levelsAt(g, clock){
  const day = Math.floor(clock/DAY) + 1, h = (clock - (day - 1)*DAY)/HOUR, k = smooth(h/WX_TUNE.change), a = levelsOf(dayWx(g, day - 1)), b = levelsOf(dayWx(g, day)), m = {};
  for (const q of WX_KEYS) m[q] = a[q] + (b[q] - a[q])*k;
  const H = clock/HOUR/2.5, i = Math.floor(H), f = smooth(H - i), seed = (g.realm && g.realm.seed) | 0, wave = hsh(seed + 11, i) + (hsh(seed + 11, i + 1) - hsh(seed + 11, i))*f;
  m.rain *= 1 - WX_TUNE.shower*wave; return m; }
/* the whole picture at a moment: the levels, the ground's wetness from the rain of the hours before, and today's weather
   by name for what reads it (k, sev, shelter) */
export function mixAt(g, clock){
  const m = levelsAt(g, clock); let wet = m.rain;
  for (let j = 1; j <= 14; j++){ const c = clock - j*HOUR; if (c < 0) break; const r = levelsAt(g, c).rain*Math.pow(.5, j/WX_TUNE.dry); if (r > wet) wet = r; }
  m.wet = Math.min(1, wet*1.15); const W = dayWx(g, Math.floor(clock/DAY) + 1); m.k = W.k; m.sev = W.sev; m.shelter = !!W.shelter; m.name = W.name; m.mix = true; const O = skyOf(g, clock); m.ecl = O.dark; m.part = O.part; m.total = O.total; m.stars = O.stars; m.side = O.side; m.geese = geeseRate(seasonAt(Math.floor(clock/DAY) + 1).month, (clock % DAY)/HOUR); return m; }
/* the weather to name at a moment (the header's word, iq-m5-403, the user: the strip read "Clear" at 00:00 with rain still
   falling): while yesterday's weather gives way to today's after midnight, name what the sky shows: yesterday's while
   its rain is still falling on a dry day (or a wet day's rain has not come in yet), today's once it has */
export function wxShown(g, clock = (g && g.clock) || 0){ const day = Math.floor(clock/DAY) + 1, h = (clock - (day - 1)*DAY)/HOUR, T = dayWx(g, day);
  if (day < 2 || h >= WX_TUNE.change) return T;
  const Y = dayWx(g, day - 1), wet = W => W.k === 'rain' || W.k === 'storm', r = levelsAt(g, clock).rain;
  if (wet(Y) && !wet(T)) return r > .08 ? Y : T;
  if (!wet(Y) && wet(T)) return r < .08 ? Y : T;
  return h < WX_TUNE.change/2 ? Y : T; }
/* a weather given as the sim gives it ({k, sev}) as a still picture (the tools, an old caller) */
export function asMix(W){ if (!W) return Object.assign({k: 'clear', sev: 1, wet: 0, mix: true}, LV.clear); if (W.mix) return W; return Object.assign({}, levelsOf(W), {wet: levelsOf(W).rain, k: W.k, sev: W.sev || 1, shelter: !!W.shelter, mix: true}); }
/* the picture this frame, eased: one for the whole game (every view reads the same), snapped when the clock has moved
   on by hours (time away, a test) or the guild changed */
let E = null;
export function skyNow(g, dt){ const c = (g && g.clock) || 0, T = mixAt(g, c);
  if (!E || E.g !== g || Math.abs(c - E.clock) > HOUR*2) E = {g, m: Object.assign({}, T)};
  else { const f = 1 - Math.exp(-Math.max(0, dt || 0)/WX_TUNE.ease); for (const q of WX_KEYS.concat('wet')) E.m[q] += (T[q] - E.m[q])*f; for (const q of ['k', 'sev', 'shelter', 'name', ...SKY_KEYS]) E.m[q] = T[q]; }
  E.clock = c; return E.m; }
/* the same picture eased by the draw call itself (drawSky and the realm map): a weather handed in at once (a tool, a
   view opened mid-change) still eases in. st: the caller's own state object */
export function easeMix(st, M, now){ const t = st.t == null ? now : st.t, dt = Math.max(0, Math.min(.5, now - t)); st.t = now;
  if (!st.m || now - t > 3 || now < t){ st.m = Object.assign({}, M); return st.m; }
  const f = 1 - Math.exp(-dt/WX_TUNE.ease); for (const q of WX_KEYS.concat('wet', 'mist')) st.m[q] = (st.m[q] || 0) + ((M[q] || 0) - (st.m[q] || 0))*f; for (const q of ['k', 'sev', 'shelter', 'precip', 'aur', ...SKY_KEYS]) st.m[q] = M[q]; return st.m; }

/* lightning (a storm's strikes, drawn from the clock: the same moment on every view and never two within four seconds):
   a quick rise, a soft fall and a second, weaker flicker; 0 to 1, times WX_TUNE.flash where it is drawn */
const SLOT = 8;
export function flashAt(t, storm){ if (!(storm > .05) || !(WX_TUNE.flash > 0)) return 0; const P = Math.max(4, WX_TUNE.strike), s0 = Math.floor(t/SLOT); let v = 0;
  for (let s = s0 - 1; s <= s0; s++){ if (hsh(s, 71) >= Math.min(.95, storm*SLOT/P)) continue; const at = s*SLOT + hsh(s, 72)*(SLOT - 4), u = t - at; if (u < 0 || u > 1.6) continue;
    const main = u < .1 ? u/.1 : Math.exp(-(u - .1)/.2), u2 = u - .22, echo = u2 < 0 ? 0 : (u2 < .05 ? u2/.05 : Math.exp(-(u2 - .05)/.14))*.45;
    v = Math.max(v, Math.min(1, main + echo)*(.75 + .25*hsh(s, 73))); }
  return v*Math.min(1, storm*1.2); }
/* a flash drawn: a soft white light from the sky, strongest at the top of the view */
export function drawFlash(g, W, H, v){ if (!(v > .003)) return; const a = v*WX_TUNE.flash, gr = g.createLinearGradient(0, 0, 0, H);
  if (!gr){ g.fillStyle = `rgba(226,232,255,${(a*.6).toFixed(3)})`; g.fillRect(0, 0, W, H); return; }      // (a canvas without gradients: an even flash)
  gr.addColorStop(0, `rgba(226,232,255,${a.toFixed(3)})`); gr.addColorStop(1, `rgba(226,232,255,${(a*.35).toFixed(3)})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

/* what falls at a map point this month (as the realm map paints its snow, view/realmmap.js snowCover and precipCols):
   0 rain, 1 sleet (falling on snow out of the depth of winter), 2 snow; never snow on the Cinder Reach's warm ground */
export const precipAt = (x, y, region, day) => precipFalls(x, y, region, seasonAt(day).month);
/* a place (a town, the hall, a camp at a site) and what falls there today */
export function precipFor(g, place, at){ const day = Math.floor(((g && g.clock) || 0)/DAY) + 1;
  if (at) return precipAt(at[0], at[1], at[2], day);
  if (!place || place === 'hall') return precipAt(HALL.x, HALL.y, 'vellmarch', day);
  const P = placeById(place); if (!P) return 0; const n = NODES[P.node] || [P.x || 0, P.y || 0]; return precipAt(n[0], n[1], P.region, day); }
/* how strongly the northern lights show over a place (view/skies.js northK) */
export function lightsAt(g, place, at, hr, cloud){ const day = Math.floor(((g && g.clock) || 0)/DAY) + 1, P = place && place !== 'hall' ? placeById(place) : null, n = at || (P ? NODES[P.node] || [P.x || 0, P.y || 0] : [HALL.x, HALL.y]); return northK(n[1], seasonAt(day).month, hr, cloud); }
/* a still morning's mist (as the realm map lays it, RealmMap.fogAmount): from four until it burns off by nine, most in
   Mistmoon; thicker over wet places (the fen, the coast, the rivers). place null: the realm map's own amount (its banks lie
   by the ground themselves) */
export function mistAt(g, clock, place){ const day = Math.floor(clock/DAY) + 1, hour = (clock - (day - 1)*DAY)/HOUR; if (hour < 4 || hour > 9) return 0;
  const W = dayWx(g, day); if (W.k === 'storm' || W.k === 'fog' || (W.k === 'rain' && W.sev >= 2)) return 0;
  const m = seasonAt(day).month, still = hsh2(day, ((g.realm && g.realm.seed) | 0) + 5, 41) < [.5, .4, .3, .15, .15, .2, .55, .8, .6, .35, .3, .4][m]; if (!still) return 0;
  const k = hour < 6 ? (hour - 4)/2 : 1 - (hour - 6)/3, P = place && place !== 'hall' ? placeById(place) : null;
  const wetP = place == null ? 1 : !P ? .5 : P.region === 'gloamfen' ? 1 : P.kind === 'port' ? .8 : P.kind === 'stilt' ? 1 : (P.water || P.river) ? .7 : .45;
  return Math.max(0, smooth(k)*(m === 7 ? .95 : .75)*wetP); }
/* the realm map's own hash (view/realmmap.js hsh), so the map's still mornings and the towns' are the same */
function hsh2(a, b, c){ let h = (a | 0)*374761393 + (b | 0)*668265263 + (c | 0)*2147483647; h = (h ^ (h >>> 13))*1274126177; h = h ^ (h >>> 16); return (h >>> 0) / 4294967296; }
export const WX_PLACES = PLACES;      // (the policing walks every place)
/* the weather in words where the player is looking (the header's strip, view/header.js): what falls there, so the
   Frostspine's towns read "Heavy snow" in Deepwinter rather than "Heavy rain" (the language engine's plain words) */
export const WX_HERE = {precip: 0};
const FALLS = {1: ['Light sleet', 'Sleet', 'Heavy sleet', 'Storm and sleet'], 2: ['Light snow', 'Snow', 'Heavy snow', 'Snowstorm']};
export function wxWord(W, precip){ const p = precip == null ? WX_HERE.precip : precip; if (!W) return ''; if (!p || !FALLS[p] || (W.k !== 'rain' && W.k !== 'storm')) return W.name;
  return W.k === 'storm' ? FALLS[p][3] : FALLS[p][Math.max(0, Math.min(2, (W.sev || 2) - 1))]; }
export const wxKey = (W, precip) => { const p = precip == null ? WX_HERE.precip : precip; return (W.k === 'rain' || W.k === 'storm') && p ? (p === 2 ? 'snow' : 'sleet') : W.k; };

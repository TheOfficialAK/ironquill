/* The fen's and the Cinder Reach's working country past a road scene's edge (iq-m5-209; the user's answer (9) of 11 Nov:
   "dress the fen (Gloamfen) and the Cinder Reach, still the barest ground ... in road scenes in those countries").
   A road scene is a piece of the road cut out to be played on; the country runs on past its edge (view/margin.js). Out on
   that margin, never on a cell the scene is played on: in the fen, a peat bank with its turves footed to dry and its
   stacks, a withy fence along a patch of dry ground; in the Cinder Reach, the old workings (a spoil heap, an old slag tip,
   an adit in its hump of rock, a fallen headframe over its shaft). Kept off the way the road and a stream run on out of
   the scene, and apart from each other; margin trees keep clear of them (view/margin.js). Seeded by the scene's own shape
   (as the margin is), no random numbers; drawn with the scene's own 3D things (d.vobjs, main.js), so nothing in the sim
   reads them: no cell is blocked and nobody walks there. */
import { hashSeed } from '../sim/rng.js';
import { footOf, faced } from './catalogue.js';
import { roadY } from './streams.js';
import { FIELD } from './more/field.js';

export const SCENEDRESS209 = {on: true, max: 7, ring: [2, 8]};
const SKIP = new Set(['gallery', 'lists', 'oval', 'gullrock', 'hunt', 'bivouac', 'st_gullhole', 'st_beaconhill', 'st_whitehorse']);
export const countryKind = d => d.under || d.sea || SKIP.has(d.map) ? null : d.rock === 'ash' ? 'ash' : d.region === 'gloamfen' || d.map === 'fen' ? 'fen' : null;

export const countryDress = d => workingCountry(d, new Set());

function workingCountry(d, taken){
  const kind = SCENEDRESS209.on && d && d.kind === 'scene' ? countryKind(d) : null; if (!kind) return [];
  const W = d.W, H = d.H, sd = (W*31 + H*7 + (d.map || '').length) | 0, out = [], [R0, R1] = SCENEDRESS209.ring;
  const inMap = (c, r) => c >= 0 && r >= 0 && c < W && r < H;
  // the way the road runs on out at the scene's two ends (along x, about the middle row), and a stream at its top and foot
  const slant = d.line && d.line.x0 != null, onWay = (c, r) => (c < 0 || c >= W) && Math.abs(r - (slant ? roadY(d.line, c) : H/2)) < 6 || (r < 0 || r >= H) && Math.abs(c - W/2) < 7;
  const fits = (type, c, r, v, m) => { const [w, h] = footOf(type, v); for (let y = r - m; y < r + h + m; y++) for (let x = c - m; x < c + w + m; x++){ if (inMap(x, y) || taken.has(x*4096 + y) || onWay(x, y)) return false;
      const away = Math.max(-x, -y, x - W + 1, y - H + 1); if (away < R0 || away > R1) return false; } return true; };
  const put = (type, c, r, v, m = 1) => { if (!fits(type, c, r, v, m)) return false;      // (m: the clear cells kept round it; a group's own pieces stand close, m 0)
 const [w, h] = footOf(type, v); for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) taken.add(x*4096 + y);
    out.push({type, x: c, y: r, w, h, v, low: false, view: true, margin: true}); return true; };
  const G = 6, h = (...a) => hashSeed('sd209', sd, ...a);
  for (let r = -R1; r < H + R1 && out.length < SCENEDRESS209.max; r += G) for (let c = -R1; c < W + R1 && out.length < SCENEDRESS209.max; c += G){
    const q = h(c, r) % 100, x = c + h(c, r, 1) % 3, y = r + h(c, r, 2) % 3; if (q > (kind === 'fen' ? 60 : 46)) continue;
    if (kind === 'fen'){
      if (q < 32){ if (put('peatbank', x, y + 1, h(c, r, 3) % 2)){ put('peatstack', x, y - 1, h(c, r, 4) % 4, 0); put('peatstack', x + 1, y - 1, h(c, r, 5) % 4, 0); } }
      else { const ax = h(c, r, 3) % 2; let n = 0; for (let k = 0; k < 4; k++) if (put('withyfence', x + (ax ? 0 : k), y + (ax ? k : 0), ax ? 4 : 0, k ? 0 : 1)) n++; } }
    else { const t = q % 4, v = h(c, r, 3) % 4;
      if (t === 0){ if (put('spoilheap', x, y, v)) put('spoilheap', x + 2, y + 1, (v + 1) % 4, 0); }
      else if (t === 1) put('slagheap', x, y, v); else if (t === 2){ if (put('oldadit', x, y, 0)) put('spoilheap', x, y + 2, v, 0); } else { if (put('fallenframe', x, y, 0)) put('spoilheap', x + 2, y, v, 0); } } }
  return out;
}

/* The open fields (twice the art, the user 15 Dec: "open fields (hunts, etc) / not just single cell designs"): the field
   zone's pieces (src/world/more/field.js, drawn by src/view/more/field.js) out on the same margin past a road scene's
   edge and round the hunts' ground (the Long Hunt's valley, a great beast's battlefield), by the scene's country: the
   woods' windfalls, the moors' tors and boulders, the old stones and ruins, the wayside, the desert's grit, the north's
   ice, the coast's wrecks on the Skerry shore, the fen's bog oak, a fight's leavings; on a hunt, the hunters' gear too.
   View only: never a cell the scene is played on, never on the way the road and a stream run on out of the scene, never
   over the working country (laid first, its cells taken); flagged wild (not margin, which names the fen's and the
   Reach's working country). fieldDressOf(d) is drawn with a scene's things (main.js) and the margin's trees keep
   clear of it (view/margin.js). Seeded by the scene's shape and map, no
   random numbers. FIELDDRESS.max is the density knob: a handful a scene for now, raised with the later density step. */
export const FIELDDRESS = {on: true, max: 5, hunt: 3, ring: [2, 12], solo: 1};
const FRONT_CM = 130;      // (past the scene's right and lower edges, drawn over it: nothing taller than this)
const COAST = new Set(['fx_midden', 'fx_wreckribs', 'fx_wreckbow', 'fx_driftwood', 'fx_seastack', 'fx_anchor', 'fx_kelpheap', 'fx_whalebones',
  'fx_rockpool', 'fx_tidestakes', 'fx_creels', 'fx_noost', 'fx_mussels', 'fx_saltpans']);      // (the second wave's shore, 15 Dec)
const HUNTGEAR = new Set(['fx_hide', 'fx_deerstand', 'fx_dryrack', 'fx_hideframe', 'fx_snareline', 'fx_trophypost', 'fx_feeder', 'fx_cache', 'fx_carcass', 'fx_deadfall', 'fx_pitfall', 'fx_butts', 'fx_fowlnet', 'fx_hawkblock']);
const FORDS = new Set(['fx_steppers', 'fx_collapsed', 'fx_bridgeend', 'fx_clapper', 'fx_plankbridge', 'fx_fordposts', 'fx_gravelbar', 'fx_ruinmill', 'fx_otterholt', 'fx_willowfall']), HOT = new Set(['fx_vent', 'fx_lavaflow', 'fx_sulfur', 'fx_cinderhill', 'fx_fissure']);
const NORTH = {fells: 'alpine', deepweald: 'weald', rimefields: 'glacier', hoarfast: 'glacier', shatter: 'ash', skerry: 'snow'};
const FIELD_SKIP = new Set(['gallery', 'lists', 'oval', 'gullrock', 'bivouac', 'st_gullhole', 'st_beaconhill', 'st_whitehorse']);      // (the deep, the tiltyard, the open sea; the Company's own camp is the camp's: view/campwatch.js)
/* the scene's country in the catalogue's biome words (src/world/rules.js countryOf, from what a scene keeps) */
export function sceneCountry(d){ if (!d || d.under || d.sea) return null; const n = NORTH[d.region]; if (n) return n;
  return d.rock === 'snow' ? 'snow' : d.rock === 'ash' ? 'ash' : d.region === 'gloamfen' || d.map === 'fen' ? 'fen' : d.map === 'pass' ? 'hills' : d.region === 'heartland' ? 'field' : 'wood'; }
export const isHunt = d => d.map === 'hunt' || !!d.field;
/* the field's pieces that belong in a country: on a coast the shore's too, on hot ground the vents, by a stream the crossings */
export const fieldPool = (kind, {coast, hot, wet} = {}) => Object.keys(FIELD).filter(id => (FIELD[id].biomes || []).includes(kind) && (!COAST.has(id) || coast) && (!HOT.has(id) || hot) && (!FORDS.has(id) || wet));
export const lowPiece = id => FIELD[id].cm[1] <= FRONT_CM, shorePiece = id => COAST.has(id);
export function fieldDress(d, taken){
  if (!FIELDDRESS.on || !d || d.kind !== 'scene' || FIELD_SKIP.has(d.map)) return [];
  const kind = sceneCountry(d); if (!kind) return [];
  taken = taken || new Set();
  const W = d.W, H = d.H, map = d.map || '', sd = (W*31 + H*7 + map.length*13 + (d.region || '').length) | 0, out = [], [R0, R1] = FIELDDRESS.ring, hunt = isHunt(d);
  const coast = d.region === 'skerry' || map === 'bf_fjord', hot = d.region === 'cinder' || map === 'bf_vents' || map === 'bf_crater', wet = !!d.stream || /^(ford|bridge|bridgemend|newbridge|ferry|bf_ford)$/.test(map);
  const all = fieldPool(kind, {coast, hot, wet}), pool = all.filter(id => !HUNTGEAR.has(id)), gear = all.filter(id => HUNTGEAR.has(id));
  if (!pool.length && !gear.length) return out;
  const inMap = (c, r) => c >= 0 && r >= 0 && c < W && r < H;
  const onWay = (c, r) => (c < 0 || c >= W) && Math.abs(r - H/2) < 6 || (r < 0 || r >= H) && Math.abs(c - W/2) < 7;
  const fits = (c, r, w, h) => { for (let y = r - 1; y < r + h + 1; y++) for (let x = c - 1; x < c + w + 1; x++){ if (inMap(x, y) || taken.has(x*4096 + y) || onWay(x, y)) return false;
      const away = Math.max(-x, -y, x - W + 1, y - H + 1); if (away < R0 || away > R1) return false; } return true; };
  const G = 7, h = (...a) => hashSeed('fx', sd, ...a), max = FIELDDRESS.max + (hunt ? FIELDDRESS.hunt : 0);
  // the grid's spots taken in a seeded order, so the pieces spread round all four sides; in front of the scene (past its
  // right and lower edges, drawn over it) only what stands low, so nothing hides the play
  const spots = []; for (let r = -R1, j = 0; r < H + R1; r += G, j++) for (let c = -R1 - (j % 2)*3; c < W + R1; c += G) spots.push([h(c, r, 9), c, r]);
  spots.sort((a, b) => a[0] - b[0]);
  let solos = 0, nGear = 0; const used = new Set();
  for (const [, c, r] of spots){ if (out.length >= max) break;
    const q = h(c, r) % 100; if (q > 60) continue;
    const front = c >= W || r >= H, low = id => !front || FIELD[id].cm[1] <= FRONT_CM;
    const L0 = hunt && gear.length && nGear < FIELDDRESS.hunt && q < 30 ? gear : pool.length ? pool : gear, L = L0.filter(low); if (!L.length) continue;
    let id = L[h(c, r, 1) % L.length]; if (used.has(id)) id = L[h(c, r, 2) % L.length];
    if (used.has(id) || FIELD[id].solo && solos >= FIELDDRESS.solo) continue;
    const v = faced(h(c, r, 3) % 4, h(c, r, 4) % 4), [w, hh] = footOf(id, v), x = c + h(c, r, 5) % 3, y = r + h(c, r, 6) % 3;
    if (!fits(x, y, w, hh)) continue;
    for (let yy = y; yy < y + hh; yy++) for (let xx = x; xx < x + w; xx++) taken.add(xx*4096 + yy);
    used.add(id); if (FIELD[id].solo) solos++; if (HUNTGEAR.has(id)) nGear++;
    out.push({type: id, x, y, w, h: hh, v, low: false, view: true, wild: true}); }
  return out;
}
/* the open fields' pieces round scene d, laid once and kept with it (for a view that asks every frame) */
const FD = new WeakMap();
export function fieldDressOf(d){ if (!d || typeof d !== 'object') return []; let L = FD.get(d); if (!L){ const t = new Set(); workingCountry(d, t); L = fieldDress(d, t); FD.set(d, L); } return L; }

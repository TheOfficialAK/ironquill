/* How a dungeon's setting looks (iq-m5-067; sim/settings.js): read by view/world.js as it draws a contract's floor, and
   by main.js for the floor's air. View only: nothing here is the sim's.
   - walls: the setting's own wall set (tools/art/world67.py: 'dw_<set>_0..3' tall, 'dws_<set>_0..1' low), else the crypt's;
   - under the open sky (a ruined fort, an open quarry, a temple court, a wreck, a giant's barrow): the country round it in
     place of the rock, its walls broken low (cut like the Guild Quarter's, with their capstones) but for a standing
     stretch here and there, its floors paving and turf, sand or planks (view/ground.js setGroundLook), daylight by the
     clock and the sky's own weather on it;
   - underground: its stone's tone over the floor, and its own air (the ambient light the party's torch works against). */
import { TOWER_BANDS, bandKey } from './towerdress.js';      // the Unending's bands' floor and air (R10)
import { SETTINGS } from '../sim/settings.js';
import { uniqueSet } from '../sim/northunique.js';
import { META } from '../gfx/draw.js';
import { setGroundLook, setGroundSnow } from './ground.js';
import { paveFamily, planPaving } from './paving.js';
import { caveFamily } from './cavefloor.js';      // (the grounds nobody laid, world growth 5)

/* the ambient light of each underground setting (the crypt's own: rgb(74,68,88)) */
export const AIR = {crypt: null, sewer: 'rgb(60,74,66)', mine: 'rgb(78,66,54)', feyhall: 'rgb(66,88,84)', forge: 'rgb(98,58,46)', frost: 'rgb(74,88,112)',
  tenement: 'rgb(76,80,110)', karrow: 'rgb(52,48,56)', rimeice: 'rgb(84,108,138)',
  rootdeep: 'rgb(84,62,40)', icecity: 'rgb(78,100,134)', shiphowe: 'rgb(62,54,48)', seacave: 'rgb(56,74,84)', chalk: 'rgb(92,92,98)', saltern: 'rgb(100,94,100)', undermere: 'rgb(52,84,80)', logworks: 'rgb(96,74,50)'};      // (the north's own underground, M6.8: amber-dark roots, ice light, a howe's peat dark, the sea's green-grey)      // (the epics' own, E4: the Mattock Kings' halls deep dark, the ice caves lit blue through the ice)
/* the epics' snow lying on the floor (E4): the ledges' hollows and the ice caves' drifts (view/ground.js reads look.snow:
   1 lying, 2 trodden, 3 a dusting), more by the walls than in the middle of a way */
const SNOWY = {fells: .55, rimeice: .14, eyrie: .35, lightsring: .3, icecity: .3};      // (the north's: snow on the ledges, deep round the stones, drifted in the frozen streets, M6.8)
function snowOf(d, k){ const W = d.W, N = W*d.H, out = new Uint8Array(N);
  for (let i = 0; i < N; i++){ const c = i % W, r = (i / W) | 0, t = d.tiles[i]; if (t === 0) continue; let walls = 0; for (const j of [i - 1, i + 1, i - W, i + W]) if (j >= 0 && j < N && d.tiles[j] === 0) walls++;
    const h = hash(c >> 1, r >> 1)*.6 + hash(c, r)*.4 + walls*.18; out[i] = h > 1 - k ? 1 : h > .9 - k ? 3 : 0; }
  return out; }
const hash = (c, r) => { let h = Math.imul(c + 7, 374761393) ^ Math.imul(r + 13, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
/* the country round a dungeon under the open sky (447; it stood on one flat colour past its walls): a stand-in map with
   nothing on it, whose ground view/ground.js outTile paints for ever each way as it does past a hunt's or a camp's edge.
   The same open country everywhere, so it tells nothing of a room not yet found. By the setting first, else the site's
   own terrain and region (view/openland.js landOf) */
export const SKYLAND = {on: true};
const SNOWS = {rock: 'snow'}, HILLS = {terrain: 'hills'}, WEALDS = {region: 'deepweald'};
const COUNTRY = {wreck: {coast: true, base: 5}, crater: {rock: 'ash', region: 'shatter'}, canopy: WEALDS, weald: WEALDS, fells: SNOWS, eyrie: SNOWS, lightsring: SNOWS};      // (base: the ground it is made of, view/ground.js; a wreck's strand)
export function skyLand(set, terrain, region){ const turf = ((SETTINGS[set] || {}).fk || [])[1] === 4;      // (its ways are turf: the green country they run through, never snow or ash beside them)
  const C = COUNTRY[set] || (!turf && terrain === 'ash' ? {rock: 'ash', region: 'cinder'} : terrain === 'peaks' || terrain === 'ash' || set === 'quarry' && terrain !== 'marsh' ? HILLS : null);
  const d = {kind: 'scene', map: 'skyland', W: 1, H: 1, tiles: new Uint8Array(1), fk: new Uint8Array([4]), props: [], objs: [], terrain, region, ...C};
  if (d.rock === 'snow') setGroundSnow(d, {lv: .9, slush: 0, key: 1}); return d; }
const LOOK = new WeakMap();
/* the crypt setting's sites by kind (iq-m5-116): walls (tall, low sprites) or natural rock (view/cliffart.js), the floor's
   tint and the air */
export const CRYPT_KIND = {barrow: {rock: 'barrow', floor: [104, 90, 66, .22], air: 'rgb(78,70,62)'}, tower: {tall: 'hw_', low: 'hws_', floor: [110, 106, 98, .16]},
  abbey: {tall: 'dw_temple_', low: 'dws_temple_', floor: [128, 120, 104, .16]}, gate: {tall: 'dw_giant_', low: 'dws_giant_', floor: [96, 98, 108, .14], air: 'rgb(70,72,90)'},
  rift: {tall: 'dw_fey_', low: 'dws_fey_', floor: [92, 70, 128, .3], air: 'rgb(64,44,92)'},
  fencrypt: {tall: 'dw_sewer_', low: 'dws_sewer_', floor: [74, 92, 72, .2], air: 'rgb(62,74,66)'}};
/* the look of a run's floor (cached per map) */
export function floorLook(run, d){
  if (!run || !d || run.home || run.raid || !run.where) return null;
  let L = LOOK.get(d); if (L !== undefined) return L;
  const S = SETTINGS[run.where.set]; if (!S){ LOOK.set(d, null); return null; }
  // the older sites (the crypt's setting) by their kind (iq-m5-116; the audit: "barrow, catacomb, abbey ... in the same
  // brick"): a barrow's dry-stone and earth (natural rock, view/cliffart.js), a tower's dressed ashlar, an abbey's pale
  // stone with its ivy, the great gates' ancient blocks; a crypt keeps its grey brick, a fen crypt's green with damp
  if (run.where.rift){ const K = CRYPT_KIND.rift; L = {set: 'crypt', kind: 'rift', open: false, bg: null, tall: K.tall, low: K.low, rock: null, air: K.air, frost: false, rift: true}; setGroundLook(d, {tint: K.floor}); LOOK.set(d, L); return L; }      // a Hollow Rift (M6.5): the fey halls' pale stone gone violet, a bruise-coloured air
  if (run.where.set === 'crypt'){ const K = CRYPT_KIND[run.where.kind === 'crypt' && run.where.terrain === 'marsh' ? 'fencrypt' : run.where.kind]; const pave = bandKey(run.where) ? null : planPaving(d, paveFamily(run.where) || caveFamily(run.where)); if (!K){ if (pave) setGroundLook(d, {pave}); LOOK.set(d, null); return null; }      /* (its own stone, view/paving.js) */
    L = {set: 'crypt', kind: run.where.kind, open: false, bg: null, tall: K.tall || null, low: K.low || null, rock: K.rock || null, air: K.air || null, frost: false}; if (pave || K.floor) setGroundLook(d, pave ? {pave} : {tint: K.floor}); LOOK.set(d, L); return L; }
  const US = uniqueSet(run), S2 = US ? SETTINGS[US] : S, key = S2.walls, has = META['dw_' + key + '_0'];      /* (the Deepbreak's lower floors the Mattock Kings' own, sim/northunique.js, M6.11c) */
  L = {set: US || run.where.set, open: !!S.open, bg: S.bg || null, tall: has ? 'dw_' + key + '_' : null, low: META['dws_' + key + '_0'] ? 'dws_' + key + '_' : null, air: AIR[US || run.where.set] || null, frost: !!S.frost, channel: run.where.set === 'sewer'};      // (channel: a sewer's water runs down its passages, iq-m5-116)
  if (bandKey(run.where)){ L.open = false; L.bg = null; }      // (the Unending's halls are inside its tower, whatever their country's setting: R10)
  // under the open sky: the walls broken low, but for a standing stretch here and there (a tenth, in runs of two or three)
  if (SNOWY[run.where.set] && d.tiles) L.snow = snowOf(d, SNOWY[run.where.set]);
  if (L.open){ L.land = SKYLAND.on ? skyLand(run.where.set, run.where.terrain, run.region) : null; const cut = new Uint8Array(d.W*d.H); for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++) cut[r*d.W + c] = hash(c >> 1, r >> 1) < .14 && hash(c, r) < .8 ? 0 : 1; L.cut = cut;
    const fk = new Uint8Array(d.W*d.H); for (let i = 0; i < fk.length; i++) fk[i] = d.roomOf && d.roomOf[i] >= 0 ? S.fk[0] : S.fk[1]; const pave = planPaving(d, caveFamily(run.where)); if (pave && L.snow) for (let i = 0; i < fk.length; i++) if (pave.wear[i] && L.snow[i] === 1) L.snow[i] = 2; setGroundLook(d, pave ? {pave, snow: L.snow || null} : {fk, snow: L.snow || null}); }      /* (the crater, the eyrie, the lights ring: their own ground, view/cavefloor.js, the worn way trodden through its snow) */
  else if (S.floor){ const pave = US || bandKey(run.where) ? null : planPaving(d, paveFamily(run.where) || caveFamily(run.where)); setGroundLook(d, pave ? {pave, snow: L.snow || null} : {tint: S.floor, snow: L.snow || null}); }
  { const b = bandKey(run.where), TB = b && TOWER_BANDS[b]; if (TB && !L.open){ if (b === 'heights' && d.tiles) L.snow = snowOf(d, .35);      /* (the Frozen Heights' drifts lying on its floor, painted: never square) */ setGroundLook(d, {tint: TB.floor, snow: L.snow || null}); L.air = TB.amb || TB.air; } }      // a band of the Unending's own floor and air (R10)
  LOOK.set(d, L); return L;
}

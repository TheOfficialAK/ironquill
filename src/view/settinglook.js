/* How a dungeon's setting looks (iq-m5-067; sim/settings.js): read by view/world.js as it draws a contract's floor, and
   by main.js for the floor's air. View only: nothing here is the sim's.
   - walls: the setting's own wall set (tools/art/world67.py: 'dw_<set>_0..3' tall, 'dws_<set>_0..1' low), else the crypt's;
   - under the open sky (a ruined fort, an open quarry, a temple court, a wreck, a giant's barrow): the country round it in
     place of the rock, its walls broken low (cut like the Guild Quarter's, with their capstones) but for a standing
     stretch here and there, its floors paving and turf, sand or planks (view/ground.js setGroundLook), daylight by the
     clock and the sky's own weather on it;
   - underground: its stone's tone over the floor, and its own air (the ambient light the party's torch works against). */
import { SETTINGS } from '../sim/settings.js';
import { META } from '../gfx/draw.js';
import { setGroundLook } from './ground.js';

/* the ambient light of each underground setting (the crypt's own: rgb(74,68,88)) */
export const AIR = {crypt: null, sewer: 'rgb(60,74,66)', mine: 'rgb(78,66,54)', feyhall: 'rgb(66,88,84)', forge: 'rgb(98,58,46)', frost: 'rgb(74,88,112)'};
const hash = (c, r) => { let h = Math.imul(c + 7, 374761393) ^ Math.imul(r + 13, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const LOOK = new WeakMap();
/* the crypt setting's sites by kind (iq-m5-116): walls (tall, low sprites) or natural rock (view/cliffart.js), the floor's
   tint and the air */
export const CRYPT_KIND = {barrow: {rock: 'barrow', floor: [104, 90, 66, .22], air: 'rgb(78,70,62)'}, tower: {tall: 'hw_', low: 'hws_', floor: [110, 106, 98, .16]},
  abbey: {tall: 'dw_temple_', low: 'dws_temple_', floor: [128, 120, 104, .16]}, gate: {tall: 'dw_giant_', low: 'dws_giant_', floor: [96, 98, 108, .14], air: 'rgb(70,72,90)'},
  fencrypt: {tall: 'dw_sewer_', low: 'dws_sewer_', floor: [74, 92, 72, .2], air: 'rgb(62,74,66)'}};
/* the look of a run's floor (cached per map) */
export function floorLook(run, d){
  if (!run || !d || run.home || run.raid || !run.where) return null;
  let L = LOOK.get(d); if (L !== undefined) return L;
  const S = SETTINGS[run.where.set]; if (!S){ LOOK.set(d, null); return null; }
  // the older sites (the crypt's setting) by their kind (iq-m5-116; the audit: "barrow, catacomb, abbey ... in the same
  // brick"): a barrow's dry-stone and earth (natural rock, view/cliffart.js), a tower's dressed ashlar, an abbey's pale
  // stone with its ivy, the great gates' ancient blocks; a crypt keeps its grey brick, a fen crypt's green with damp
  if (run.where.set === 'crypt'){ const K = CRYPT_KIND[run.where.kind === 'crypt' && run.where.terrain === 'marsh' ? 'fencrypt' : run.where.kind]; if (!K){ LOOK.set(d, null); return null; }
    L = {set: 'crypt', kind: run.where.kind, open: false, bg: null, tall: K.tall || null, low: K.low || null, rock: K.rock || null, air: K.air || null, frost: false}; if (K.floor) setGroundLook(d, {tint: K.floor}); LOOK.set(d, L); return L; }
  const key = S.walls, has = META['dw_' + key + '_0'];
  L = {set: run.where.set, open: !!S.open, bg: S.bg || null, tall: has ? 'dw_' + key + '_' : null, low: META['dws_' + key + '_0'] ? 'dws_' + key + '_' : null, air: AIR[run.where.set] || null, frost: !!S.frost, channel: run.where.set === 'sewer'};      // (channel: a sewer's water runs down its passages, iq-m5-116)
  // under the open sky: the walls broken low, but for a standing stretch here and there (a tenth, in runs of two or three)
  if (L.open){ const cut = new Uint8Array(d.W*d.H); for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++) cut[r*d.W + c] = hash(c >> 1, r >> 1) < .14 && hash(c, r) < .8 ? 0 : 1; L.cut = cut;
    const fk = new Uint8Array(d.W*d.H); for (let i = 0; i < fk.length; i++) fk[i] = d.roomOf && d.roomOf[i] >= 0 ? S.fk[0] : S.fk[1]; setGroundLook(d, {fk}); }
  else if (S.floor) setGroundLook(d, {tint: S.floor});
  LOOK.set(d, L); return L;
}

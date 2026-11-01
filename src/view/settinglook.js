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
/* the look of a run's floor (cached per map) */
export function floorLook(run, d){
  if (!run || !d || run.home || run.raid || !run.where) return null;
  let L = LOOK.get(d); if (L !== undefined) return L;
  const S = SETTINGS[run.where.set]; if (!S || run.where.set === 'crypt'){ LOOK.set(d, null); return null; }
  const key = S.walls, has = META['dw_' + key + '_0'];
  L = {set: run.where.set, open: !!S.open, bg: S.bg || null, tall: has ? 'dw_' + key + '_' : null, low: META['dws_' + key + '_0'] ? 'dws_' + key + '_' : null, air: AIR[run.where.set] || null, frost: !!S.frost};
  // under the open sky: the walls broken low, but for a standing stretch here and there (a tenth, in runs of two or three)
  if (L.open){ const cut = new Uint8Array(d.W*d.H); for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++) cut[r*d.W + c] = hash(c >> 1, r >> 1) < .14 && hash(c, r) < .8 ? 0 : 1; L.cut = cut;
    const fk = new Uint8Array(d.W*d.H); for (let i = 0; i < fk.length; i++) fk[i] = d.roomOf && d.roomOf[i] >= 0 ? S.fk[0] : S.fk[1]; setGroundLook(d, {fk}); }
  else if (S.floor) setGroundLook(d, {tint: S.floor});
  LOOK.set(d, L); return L;
}

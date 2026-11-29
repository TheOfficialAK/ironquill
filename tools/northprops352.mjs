// The north's own props (M6.7, iq-m5-352, view/northprops.js): each built in its four facings, its footprint against the
// catalogue's, its height in people against its scale rule. Prints a line a model and "north props fit".
// Usage: node tools/northprops352.mjs
import { buildModel, hasArt } from '../src/view/propart.js';
import { footOf, faced, CATALOGUE } from '../src/world/catalogue.js';
import { scaleFaults, PERSON } from '../src/world/rules.js';
import { NORTH_PROPS } from '../src/view/northprops.js';
export const NORTH_PROP_IDS = Object.values(NORTH_PROPS).flatMap(L => Object.keys(L));
export function propFaults(){ const out = [], rows = [];
  for (const id of NORTH_PROP_IDS){ if (!CATALOGUE[id]) { out.push(`${id}: no catalogue entry`); continue; } if (!hasArt(id)){ out.push(`${id}: no 3D art`); continue; }
    let hz = 0; for (let rot = 0; rot < 4; rot++){ const v = faced(0, rot), md = buildModel(id, v, 1), [fw, fh] = footOf(id, v); if (md.w !== fw || md.h !== fh) out.push(`${id} turned ${rot}: model ${md.w}x${md.h}, catalogue ${fw}x${fh}`);
      for (const s of md.solids){ if (s.bb.some(n => !Number.isFinite(n))) out.push(`${id}: a solid with no bounds`); hz = Math.max(hz, s.bb[5]); } if (rot === 0) for (const f of scaleFaults(id, md)) out.push(`${id}: ${f.what} ${f.got} wants ${JSON.stringify(f.want)}`); }
    rows.push(`${id.padEnd(12)} ${(hz/PERSON).toFixed(2)} people`); }
  return {out, rows}; }
if (import.meta.url === `file://${process.argv[1]}`){ const {out, rows} = propFaults(); console.log(rows.join('\n')); if (out.length){ console.log(out.join('\n')); process.exit(1); } console.log('north props fit'); }

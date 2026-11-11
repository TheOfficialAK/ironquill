// The new country's models (iq-m5-187, E3): each built in its four facings, its footprint against the catalogue's, its
// height in people against its scale rule (src/world/rules.js SCALE). Prints a line a model and "models fit".
// Usage: node tools/northmodels.mjs
import { buildModel, hasArt } from '../src/view/propart.js';
import { footOf, faced, CATALOGUE } from '../src/world/catalogue.js';
import { scaleFaults, PERSON } from '../src/world/rules.js';

export const NORTH_MODELS = ['stormhut', 'shieling', 'ropebridge', 'chainpath', 'bellframe', 'minepillar', 'lampniche', 'oreboat', 'bellows', 'treehall', 'walkway', 'lanternpost', 'cairn', 'gianttree',
  'larch', 'krummholz', 'juniper', 'meadow', 'scree', 'drift', 'windcrust', 'serac', 'crevasse', 'cornice', 'icefall', 'fern', 'foxglove', 'buttress', 'nurselog', 'waterfall'];
export function modelFaults(){ const out = [], rows = [];
  for (const id of NORTH_MODELS){ if (!CATALOGUE[id]) { out.push(`${id}: no catalogue entry`); continue; } if (!hasArt(id)){ out.push(`${id}: no 3D art`); continue; }
    let hz = 0; for (let rot = 0; rot < 4; rot++){ const v = faced(0, rot), md = buildModel(id, v, 1), [fw, fh] = footOf(id, v); if (md.w !== fw || md.h !== fh) out.push(`${id} turned ${rot}: model ${md.w}x${md.h}, catalogue ${fw}x${fh}`);
      for (const s of md.solids) hz = Math.max(hz, s.bb[5]); if (rot === 0) for (const f of scaleFaults(id, md)) out.push(`${id}: ${f.what} ${f.got} wants ${JSON.stringify(f.want)}`); }
    rows.push(`${id.padEnd(12)} ${(hz/PERSON).toFixed(2)} people`); }
  return {out, rows}; }
if (import.meta.url === `file://${process.argv[1]}`){ const {out, rows} = modelFaults(); console.log(rows.join('\n')); if (out.length){ console.log(out.join('\n')); process.exit(1); } console.log('models fit'); }

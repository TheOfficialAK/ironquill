/* the houses painted away from the screen's own thread (iq-m5-405, after Highmoor on the user's iPhone: a house's
   ray-caster run in slices on the main thread kept a busy town's frames waiting, and a jump across it left plain boxes
   standing for a while). A house's model comes in (view/buildart.js paintStep), its pixels go back (view/propart.js
   modelPix, the very painter the main thread runs); the main thread only lays them on a canvas. Nothing here draws */
import { modelPix } from './propart.js';
import { SHADE } from '../gfx/shade.js';

self.onmessage = ev => { const {id, md, shade} = ev.data;
  try { if (shade) Object.assign(SHADE, shade); const g = modelPix(md); let r; do r = g.next(); while (!r.done); const P = r.value, tr = [P.out.buffer];
    if (P.sh) for (const k of ['px', 'sun', 'ao']) if (P.sh[k]) tr.push(P.sh[k].buffer);
    self.postMessage({id, P}, tr); }
  catch (e){ self.postMessage({id, err: String(e && e.message || e)}); } };
self.postMessage({ready: true});

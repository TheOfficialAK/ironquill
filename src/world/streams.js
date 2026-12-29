/* A road scene's river across the road (iq-m5-146, the user, 7 Nov: "check for any map irregularities, like you see the
   bridge is just some plank... the World Builder is not doing its job"). One set of numbers for the water's course, read
   by the scene's layout (sim/scene.js buildArea: which cells are water, where the banks, landings and stubs stand, where
   nothing may grow), by the painted ground (view/ground.js: the water, its cut banks and lips) and by the policing
   (tools/police/crossings146.mjs), so the cells the sim walks and the water you see always agree.
     - ford: a shallow stream the road wades on stepping stones;
     - bridge: a deeper river whose timber bridge the flood took: its stubs stand at both banks, a ford upstream;
     - ferry: a broad river crossed by a ferry boat between two landing stages, on a rope from post to post.
   Near the crossing the road runs straight and square to the water (flat: within r cells of the water's middle its
   wander eases out), so a landing or a ford meets it end on. Pure geometry; no random numbers; no DOM. */
export const STREAMS = {
  ford: {amp: .8, f: .5, hw: 1.5, flat: 7},
  bridge: {amp: .7, f: .4, hw: 2.2, flat: 9},
  ferry: {amp: .35, f: .22, hw: 4.6, flat: 12},
};
/* the washed-out bridge a week on (iq-m5-216): being mended, then new: the same river as the washed-out one */
STREAMS.bridgemend = STREAMS.newbridge = STREAMS.bridge;
/* a ferry played at the realm map's own (iq-m5-216, sim/roadcross.js): the scene's river as broad as the map's there
   allows within the scene (the map's half width w, 7 to 9 at the two ferries: hw 4.3 to 4.9), so the craft, the rope
   and the landings stay the scene's */
export const ferryHw = w => w ? Math.max(4.2, Math.min(5, 4.6 + (w - 8)*.3)) : STREAMS.ferry.hw;
/* the stream of a map, with its middle at x0 and its phase */
export const streamOf = (map, mid, ph, hw) => STREAMS[map] ? Object.assign({x0: mid + .5, ph, map}, STREAMS[map], hw ? {hw} : null) : null;
/* its middle at world row wy */
export const streamX = (St, wy) => St.x0 + Math.sin((wy - .5)*St.f + St.ph)*St.amp;
/* signed distance (cells) across it from its middle, at world point (wx, wy): < 0 west, > 0 east */
export function streamS(St, wx, wy){ const a = (wy - .5)*St.f + St.ph, sl = Math.cos(a)*St.amp*St.f; return (wx - St.x0 - Math.sin(a)*St.amp)/Math.sqrt(1 + sl*sl); }
/* how much of the road's wander is left at world column wx (1 away from a crossing, 0 at it), smooth */
export function flatK(L, wx){ if (!L || !L.flat) return 1; const t = Math.min(1, Math.abs(wx - L.flat.x)/L.flat.r); return t*t*(3 - 2*t); }
/* the road's middle at world column wx (view/ground.js d.line, and the cells sim/scene.js lays) */
export const roadY = (L, wx) => L.y0 + Math.sin((wx - .5)*L.f + L.ph)*L.amp*flatK(L, wx) + (L.m ? L.m*(wx - L.x0) : 0);      // (m, x0: a road that slants across the scene, sim/staging.js)

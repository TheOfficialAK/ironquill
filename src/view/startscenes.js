/* The start page's backdrops, one entry each (iq-m5-088; the user, 3 Nov: "have the background follow the save", and then
   "the other 2 night and lair should get the same treatment"): A, Dawn over the Quarter (view/startdawn.js); B, the
   Founders' Table at night (view/startnight.js, iq-m5-088's modelled hall with the game's own heroes, restored in
   iq-m5-125: view/startray.js, view/startheroes.js) and C, the Lair Door (view/startnight.js, drawn by hand, iq-m5-123:
   view/startpix.js); D, the
   Realm Vista on the road (view/startroad.js). Each is built a step at a time (build, a generator), and each can be made
   again at once from its baked layers and the places of its live bits (from), which the start page keeps in Cache Storage
   (layers: the names of the pictures kept), so a launch paints the scene whole. */
import { buildDawn, fromParts as dawnFrom, DAWN_LAYERS, SW, SH } from './startdawn.js';
import { buildNight, nightFrom, NIGHT_LAYERS, buildLair, lairFrom, LAIR_LAYERS } from './startnight.js';
import { buildRoad, roadFrom, ROAD_LAYERS } from './startroad.js';

export const SCENE_KINDS = {
  dawn: {build: buildDawn, from: dawnFrom, layers: DAWN_LAYERS},
  night: {build: buildNight, from: nightFrom, layers: NIGHT_LAYERS},
  lair: {build: buildLair, from: lairFrom, layers: LAIR_LAYERS},
  road: {build: buildRoad, from: roadFrom, layers: ROAD_LAYERS}};
const done = G => { let r; while (!(r = G.next()).done); return r.value; };
/* a scene built at once (the tools), or made from its cache */
export const MAKERS = Object.fromEntries(Object.entries(SCENE_KINDS).map(([k, S]) => [k, (info, cached) => cached ? S.from(info, cached.L, cached.data) : done(S.build(info))]));
export const BUILDERS = Object.fromEntries(Object.entries(SCENE_KINDS).map(([k, S]) => [k, S.build]));
export { SW, SH };

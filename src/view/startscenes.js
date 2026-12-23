/* The start page's backdrops, one entry each (iq-m5-088; the user, 3 Nov: "have the background follow the save", and then
   "the other 2 night and lair should get the same treatment"): A, Dawn over the Quarter (view/startdawn.js); B, the
   Founders' Table at night (view/startnight.js, iq-m5-088's modelled hall with the game's own heroes, restored in
   iq-m5-125: view/startray.js, view/startheroes.js) and C, the Lair Door (view/startnight.js, drawn by hand, iq-m5-123:
   view/startpix.js); D, the
   Realm Vista on the road (view/startroad.js). Each is built a step at a time (build, a generator), and each can be made
   again at once from its baked layers and the places of its live bits (from), which the start page keeps in Cache Storage
   (layers: the names of the pictures kept), so a launch paints the scene whole. */
import { buildDawn, SW, SH } from './startdawn.js';
import { buildNight, buildLair, lairFrom, LAIR_LAYERS } from './startnight.js';
import { buildHall, hallFrom, HALL_LAYERS } from './starthall.js';
import { buildWatch, watchFrom, WATCH_LAYERS } from './startwatch.js';
import { buildWay, wayFrom, WAY_LAYERS } from './startway.js';
import { buildTown, townFrom, TOWN_LAYERS } from './starttown.js';

/* the start page's backdrops since iq-m5-400 (the user, 11 Dec: the scene to follow what is really happening in the
   game, the hall as it really looks, "id like the wall walk"): at the hall by day (hall) and by night (watch), on the
   road by day (road) and by night (waynight), camped by the road at night (camp), inside a dungeon (lair, unchanged).
   The finale still lays the Quarter (dawn) and the Founders' Table (night), through BUILDERS. */
export const SCENE_KINDS = {
  hall: {build: buildHall, from: hallFrom, layers: HALL_LAYERS},
  watch: {build: buildWatch, from: watchFrom, layers: WATCH_LAYERS},
  lair: {build: buildLair, from: lairFrom, layers: LAIR_LAYERS},
  road: {build: i => buildWay(i, 'day'), from: wayFrom, layers: WAY_LAYERS},
  waynight: {build: i => buildWay(i, 'night'), from: wayFrom, layers: WAY_LAYERS},
  camp: {build: i => buildWay(i, 'camp'), from: wayFrom, layers: WAY_LAYERS},
  town: {build: buildTown, from: townFrom, layers: TOWN_LAYERS}};
/* a summary kept before iq-m5-400 names the old backdrops: each to its new one */
export const SCENE_WAS = {dawn: 'hall', night: 'watch'};
const FINALE_KINDS = {dawn: {build: buildDawn}, night: {build: buildNight}};
const done = G => { let r; while (!(r = G.next()).done); return r.value; };
/* a scene built at once (the tools), or made from its cache */
export const MAKERS = Object.fromEntries(Object.entries(SCENE_KINDS).map(([k, S]) => [k, (info, cached) => cached ? S.from(info, cached.L, cached.data) : done(S.build(info))]));
export const BUILDERS = Object.fromEntries(Object.entries(Object.assign({}, SCENE_KINDS, FINALE_KINDS)).map(([k, S]) => [k, S.build]));
export { SW, SH };

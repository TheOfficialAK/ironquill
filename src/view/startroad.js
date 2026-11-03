/* The start page's D, the Company on the road (iq-m5-088; redrawn in iq-m5-103, the user, 3 Nov: "it looks kinda plain,
   and why does the ground shift"): the guild's own estate as A draws it (view/startdawn.js), by day under a higher sun
   from the left, so it stands at A's bar: the hall by the save's stage (roofs in slate, windows as glass catching the
   sky, the low wall and its gate with their depth and cast shadows), the road from the gate down the slope and over the
   bridge towards us, the fields beyond the river in strips with hedgerows, crisp trees with their shadows, a snowy range
   behind in two depths (each peak a lit face and a shaded one, spurs and gullies, snow along the ridges), the day's sky
   and white clouds. Live: the Company's coach in the guild's colours coming out of the gate and down the road with its
   horses and its shadow, wheels turning by the ground covered; clouds, birds, mist, smoke, the river's shimmer, the
   banners. Nothing solid moves. Built a step a frame and cached like A. View only. */
import { buildDawn, fromParts, DAY_WORLD, DAWN_LAYERS } from './startdawn.js';

export function* buildRoad(info){ return yield* buildDawn(info, DAY_WORLD); }
export const ROAD_LAYERS = DAWN_LAYERS;
export const roadFrom = fromParts;

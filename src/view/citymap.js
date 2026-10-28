/* Cities, towns and villages as scenes (iq-m5-017). Placeholder until the city builder lands: every place shows
   Greywater's square. Interface (used by main.js): new CityMap(placeId); .place; sync(g, away); tick(g, dt); view(g);
   pan(sx, sy); cam; L. */
import { TownMap } from './townmap.js';
export class CityMap extends TownMap {
  constructor(placeId){ super(); this.place = placeId || 'town'; }
}

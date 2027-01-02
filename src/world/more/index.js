/* Twice the art (the user, 15 Dec: "let's also throw in more different assets at least double what is current, for use
   in each zone, guild hall, towns, camps, dungeons (all types even undending), open fields (hunts, etc) / not just single
   cell designs. / and to be used in existing places yes"). Each zone keeps its own table of new pieces here (data only,
   so the sim, the view and the policing all read it), and its 3D models in src/view/more/<zone>.js. The catalogue
   (src/world/catalogue.js), the sizes (src/world/sizes.js), the uses and seats (src/world/uses.js, seats.js) and the
   props' painter (src/view/propart.js) read MORE; nothing here is placed by the sim: every zone places its pieces in its
   view-only dressing, so no save and no replay changes.

   An entry, keyed by the model's id (unique across the game):
     g       the catalogue group (decor, furniture, home, street, set, nature, ...)
     foot    [w, h] cells, as built facing +y            turns  4 if it is turned a quarter by the placer (turn: 4), else 0
     cm      [lo, hi] its overall height in life, in cm against a hero of 175 (src/world/sizes.js)
     front   [0, 'wall' | 'free' | 'lane' | 'centre']   which way it faces as built and what it turns to
     light   a key of the catalogue's LIGHT table, or a light {k, z, sched}
     solo, space, aff, biomes, season   as the catalogue's own
     life    what people will do with it once the world lives (the living-world wish, after WebGL): {use: 'sit' | 'warm'
             | 'sleep' | 'eat' | 'trade' | 'draw' | 'work' | 'pray' | 'read' | 'play' | 'tend' | 'gather', n: how many at once}
     use     a furniture use now: [pose, h, what, {by, hall, camp, folk}] (src/world/uses.js U)   or
     seat    a seat now: src/world/seats.js's own record      or    bed  'who sleeps in it'   or
     exempt  why nobody uses it (only looked at) - every furniture, decor, street, light, home, vehicle and set piece
             needs one of use, seat, bed or exempt (tools/police/furn155.mjs)
     zones   where it is placed: ['hall', 'town', 'camp', 'dun', 'tower', 'field', 'rival', ...] (the inventory reads it) */
import { HALL } from './hall.js';
import { TOWN } from './town.js';
import { CAMP } from './camp.js';
import { DUN } from './dun.js';
import { FIELD } from './field.js';
import { TOWNB } from './townb.js';
import { TOWER } from './tower.js';
import { PLACES_MORE } from './places.js';
import { BOARD } from './board.js';
import { KARN } from './karn.js';
import { DOWNS_MORE } from './downs.js';
import { SOUND_MORE } from './sound.js';
import { MERES_MORE } from './meres.js';

export const MORE = {};
for (const T of [HALL, TOWN, TOWNB, CAMP, DUN, TOWER, FIELD, PLACES_MORE, BOARD, KARN, DOWNS_MORE, SOUND_MORE, MERES_MORE]) for (const [id, e] of Object.entries(T)){ if (MORE[id]) throw new Error('more: ' + id + ' twice'); MORE[id] = e; }
export const MORE_IDS = Object.keys(MORE);

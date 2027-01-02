/* Twice the art: every zone's new 3D pieces registered into the props' tables (called once at the end of view/propart.js,
   like the north's), so nothing here imports propart and no import goes round in a circle. */
import { hallModels } from './hall.js';
import { townModels } from './town.js';
import { campModels } from './camp.js';
import { dunModels } from './dun.js';
import { fieldModels } from './field.js';
import { townbModels } from './townb.js';
import { towerModels } from './tower.js';
import { placesModels } from './places.js';
import { boardModels } from './board.js';
import { karnModels } from './karn.js';
import { downsModels } from './downs.js';
import { soundModels } from './sound.js';
import { meresModels } from './meres.js';
import { downSightModels } from './downsights.js';
export function moreProps(MODELS, MAT, P){ for (const f of [hallModels, townModels, townbModels, campModels, dunModels, towerModels, fieldModels, placesModels, boardModels, karnModels, downsModels, downSightModels, soundModels, meresModels]) f(MODELS, MAT, P); return true; }

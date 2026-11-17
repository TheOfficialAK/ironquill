/* The talk hook's banks (sim/talkhook.js), registered as the game loads: one file a group of families, written a release
   at a time (TK2 the road, the water, the street and the town's day; TK3 the dungeon; TK4 towns; TK5 the Treasury and
   the hall; TK6 the guild's other heroes; TK7 other guilds). Data only; the lines are private (counts in the docs) */
import { registerLines } from './talkhook.js';
import * as roadA from './talklines/roadA.js';
import * as roadB from './talklines/roadB.js';
import * as waterTown from './talklines/waterTown.js';
import * as street from './talklines/street.js';
import * as dungeonA from './talklines/dungeonA.js';
import * as puzzle from './talklines/puzzle.js';
import * as pursuit from './talklines/pursuit.js';
import * as sigA from './talklines/sigA.js';
import * as sigB from './talklines/sigB.js';
import * as feastTre from './talklines/feastTre.js';
import * as meet from './talklines/meet.js';
import * as guildheroes from './talklines/guildheroes.js';
import * as m6 from './talklines/m6.js';
export const BANKS = {roadA, roadB, waterTown, street, dungeonA, puzzle, pursuit, sigA, sigB, feastTre, meet, guildheroes, m6};
for (const B of Object.values(BANKS)) registerLines(B.KINDS, B.FAMS);

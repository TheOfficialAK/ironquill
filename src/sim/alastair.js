/* Alastair, Master Emeritus (iq-m5-321; the user, 18 Nov). The guild's Guild Master before Brann, who taught Brann the
   work and handed him the guild; now he lives at the Guild Quarter with his wife Jasmine and their daughter Jovane, a
   toddler who explores everything near her mother and talks to everyone at work. Not a hero: never on HEROES, never sent
   anywhere, never in the Company or a squad, never paid a wage or given XP; tapped in the Quarter he shows a person's card
   as the Quarter's named people do (view/hallmap.js personInfo). He comes home once the great hall is restored (the
   seat's stage 2, sim/hallstage.js); before that he is away.

   This build is the Quarter's life only (the user, 18 Nov: "focus on having him and family appear at least around the
   hall; the backend and battle stuff can be in future releases"): their day, their house, their looks, their talk and
   their cards; at meals Alastair in the high seat, Brann beside him in a plainer chair, Jasmine and Jovane at a small
   side table joined to the high table; in a raid on the hall the family keeps to their house with their guards inside.
   He never fights in this build. What comes later (his joining raids and great hunts, his skills and presence, his
   strength ten levels above Brann's, retinues for every beast and a bigger one with him, his words to Brann in battle)
   is written in docs/m5-living.md under "Alastair, later" and built on branch work-alastair-battle.

   Pure data and small helpers here; nothing random but from the realm's seed. The Quarter in view/hallmap.js, the
   house in sim/hallgrid.js, the talk in sim/alastairtalk.js (private). */
import { hallStage } from './hallstage.js';
import { hashSeed } from './rng.js';

export const EMERITUS = 'Alastair';
export const FAMILY = {
  alastair: {id: 'f_alastair', name: 'Alastair', full: 'Alastair, Master Emeritus', cls: 'knight', sub: 'warlord'},
  jasmine: {id: 'f_jasmine', name: 'Jasmine', full: 'Jasmine, the Master Emeritus\'s wife'},
  jovane: {id: 'f_jovane', name: 'Jovane', full: 'Jovane, their daughter'},
  door: {id: 'f_door', name: 'Sergeant Aldous', full: 'Sergeant Aldous, of the household guard'},
  ward: {id: 'f_ward', name: 'Hesta', full: 'Hesta, of the household guard'},
  butler: {id: 'f_butler', name: 'Fennimore', full: 'Fennimore, the family\'s man'}};
/* Alastair's own traits (iq-m5-336e, the user's picks), hidden: he is never a hero the player controls. Battle Counsel
   works now (sim/tactics.js COUNSEL, through sim/trip.js); Old Lion and Blademaster wait for his fights (work-alastair-battle) */
export const EM_TRAITS = {
  counsel: ['Battle Counsel', 'A contract the Company sets out on from the hall while he is home is planned a little better.'],
  oldlion: ['Old Lion', 'When he fights, friends near him hit a little harder and foes facing him falter.'],
  blademaster: ['Blademaster', 'When he fights, Truehold\'s sweeping blows strike every foe before him and his parries turn blows from friends beside him.'],
};
export const FAMILY_IDS = new Set(Object.values(FAMILY).map(f => f.id));
/* the house's plot (sim/hallgrid.js): in the east meadow beyond the low wall, across from the great hall, its door to the
   south and its own garden path round to a postern in the wall; final cells (the old plan never built here). POSTERN: the
   wall's cells left open; PATH: the garden path's runs [x, y, w, h]; DOOR_POST: where the sergeant keeps the door */
export const POSTERN = {x: 93, y: 28, h: 2};      // (iq-m5-336a: fourteen east and three south with the widened plots)
export const PATH = [[94, 28, 4, 2], [96, 30, 2, 7], [98, 35, 9, 2]], DOOR_POST = [107.5, 35.5];
export const QUARTERS = {x: 99, y: 23, w: 15, h: 12, door: 'S', svc: 'g_emeritus', name: 'Master Emeritus\'s house'};
export const EM = {
  stage: 2,                 // the seat's stage they come home at (the grounds: the great hall restored)
  lvUp: 6};                 // his kit's level (the look of it only, view/hallmap.js emKit): a few above the guild's, never past 100
export const SWORD = {name: 'Truehold', what: 'a greatsword near as tall as he is, broad as a door\'s plank, its fuller gilded and its blade cut with runes'};

/* is the family home in the Quarter (the great hall restored)? Another guild's hall has no Alastair */
export const familyHome = g => !!g && !(g.look) && hallStage(g) >= EM.stage;
/* his level: a few above the guild's (the old master is still the best blade in the place), never past 100 */
export const emeritusLevel = (g, gl) => Math.max(20, Math.min(100, Math.round((gl || 1) + EM.lvUp)));
/* his kit, for his look in the Quarter (view/hallmap.js emKit): gleaming plate in the ancestral band at his level, made
   from this seed (the same every time); Truehold is drawn by hand (view/emeritusart.js). EM_KIT: the slots and kinds */
export const EM_KIT = [['helm', 'plate'], ['chest', 'plate'], ['gloves', 'plate'], ['boots', 'plate'], ['amulet', 'amulet'], ['ring', 'ring'], ['weapon', 'sword']];
export const kitSeed = (g, lv) => hashSeed('emeritus-kit', (g && g.realm && g.realm.seed) || 1, lv) >>> 0;

/* the words the feed and the cards use */
export const EM_WORDS = {
  home: `${FAMILY.alastair.full} comes home to the Guild Quarter with Jasmine and little Jovane, now the great hall is fit for them.`};

/* the day the family comes home (daily from sim/vault.js vaultDay): said once in the feed */
export function familyDay(g, feed){ const R = g && g.realm; if (!R || !familyHome(g)) return; const E = R.emeritus || (R.emeritus = {});
  if (!E.home){ E.home = true; feed(g, EM_WORDS.home, {good: true}); } }
export const EM_TIPS = {
  emeritus: {title: "ALASTAIR, MASTER EMERITUS", what: 'Alastair, the guild\'s Master Emeritus: Guild Master before Brann, who taught Brann the work. He lives at the Guild Quarter with his wife Jasmine and their daughter Jovane, in a house of their own beyond the east wall.', forWhat: 'The guild\'s old master, part of the Quarter\'s life: at the head of the high table, and about the great hall with Osric by day.',
    how: 'Home once the great hall is restored. No hero: never sent, hired or paid. Tap him, Jasmine or Jovane in the Guild Quarter to see who they are and what they are doing.'},
  emHouse: {title: "THE MASTER EMERITUS'S HOUSE", what: 'The Master Emeritus\'s house: Alastair, Jasmine and Jovane\'s own rooms beyond the east wall, through the postern. Only the family and their man go in; a sergeant of the household guard keeps the door.', forWhat: 'Where the family lives, sleeps and breakfasts, and where Jasmine and Jovane keep safe when raiders come; the Quarter keeps out of it.', how: 'Built when the family comes home with the great hall restored.'},
  truehold: {title: "TRUEHOLD", what: 'Truehold: ' + SWORD.what + '.', forWhat: 'The old master\'s blade: where it rests tells you where he is.', how: 'Alastair\'s own; it rests beside his chair in the great hall by day and on its stand in his house at night.'}};

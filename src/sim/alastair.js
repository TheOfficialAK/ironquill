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
import { hallStage, hallCondition, rankOf } from './hallstage.js';
import { RANKS } from './ranks.js';
import { hashSeed } from './rng.js';
import { moveRect, movePt } from './quarterspread.js';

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
/* the house's plot (sim/hallgrid.js): inside the Quarter's wall (iq-m5-336j; the user: the house "should be inside the
   grounds too", no longer beyond the east wall through a postern), in the east grounds in a walled garden of its own
   (EM_GARDEN, the garden's wall ring), its gate in the garden's east wall onto the east lane (EM_GATE: the wall's cells
   left open), its door to the south; PATH: the flagged path's runs [x, y, w, h] from the door to the gate; DOOR_POST:
   where the sergeant keeps the door. Final cells */
export const EM_GARDEN = moveRect({x: 95, y: 25, w: 25, h: 20}), EM_GATE = moveRect({x: 119, y: 40, h: 2});      // (carried to the spread plan, iq-m5-348: sim/quarterspread.js)
export const PATH = [[105, 39, 2, 3], [107, 40, 12, 2]].map(q => { movePt(q); return q; }), DOOR_POST = movePt([107.5, 39.5]);
export const QUARTERS = moveRect({x: 99, y: 27, w: 15, h: 12, door: 'S', svc: 'g_emeritus', name: 'Master Emeritus\'s house'});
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

/* the house before the family is home (iq-m5-336j; the user's addition: "Alastair's house plot should show something
   before the family arrives"): until rank D its plot marked out (string lines at its corners, the footings' stones, a
   stack of stone and a small board saying whom it is for); from rank D the masons raise it by the building stages
   (view/buildsite.js), stage by stage as the guild comes on towards the grounds (stage 2: rank C and the great hall kept),
   read from the renown between ranks D and C and the great hall's state, so it stands whole the day they come home.
   Read from the save each time, nothing stored: view only, no gold and no effect on the sim. null once they are home
   (or for another guild's hall). {state: 'plot'} or {state: 'raising', f: 0 to 1 (never 1), stage: 1 to 4} */
export const HOUSE_RANK = 2;
export function houseSite(g){ if (!g || g.look || familyHome(g)) return null; const r = rankOf(g);
  if (r < HOUSE_RANK) return {state: 'plot'};
  const lo = RANKS[HOUSE_RANK][1], hi = RANKS[HOUSE_RANK + 1][1], ren = ((g.realm || {}).renown) || 0, cl = v => Math.max(0, Math.min(1, v));
  const f = Math.min(.999, r > HOUSE_RANK ? 1 : cl((ren - lo)/(hi - lo)), cl(hallCondition(g)/2));
  return {state: 'raising', f, stage: 1 + Math.floor(f*4)}; }

/* the words the feed and the cards use */
export const EM_WORDS = {
  home: `${FAMILY.alastair.full} comes home to the Guild Quarter with Jasmine and little Jovane, now the great hall is fit for them.`};

/* the day the family comes home (daily from sim/vault.js vaultDay): said once in the feed */
export function familyDay(g, feed){ const R = g && g.realm; if (!R || !familyHome(g)) return; const E = R.emeritus || (R.emeritus = {});
  if (!E.home){ E.home = true; feed(g, EM_WORDS.home, {good: true}); } }
export const EM_TIPS = {
  emeritus: {title: "ALASTAIR, MASTER EMERITUS", what: 'Alastair, the guild\'s Master Emeritus: Guild Master before Brann, who taught Brann the work. He lives at the Guild Quarter with his wife Jasmine and their daughter Jovane, in a walled garden of their own in the east grounds.', forWhat: 'The guild\'s old master, part of the Quarter\'s life: at the head of the high table, and about the great hall with Osric by day.',
    how: 'Home once the great hall is restored. No hero: never sent, hired or paid. Hurt in a great battle, he keeps to his own bed until he has mended, his family by him. Tap him, Jasmine or Jovane in the Guild Quarter to see who they are and what they are doing.'},
  emHouse: {title: "THE MASTER EMERITUS'S HOUSE", what: 'The Master Emeritus\'s house: Alastair, Jasmine and Jovane\'s own rooms in a walled garden in the Quarter\'s east grounds. Only the family and their man go in; a sergeant of the household guard keeps the door.', forWhat: 'Where the family lives, sleeps and breakfasts, and where Jasmine and Jovane keep safe when raiders come; the Quarter keeps out of it.', how: 'Built when the family comes home with the great hall restored.'},
  emPlot: {title: "THE MASTER EMERITUS'S PLOT", what: 'Ground marked out in the east grounds, being readied for the guild\'s former Guild Master: a house in a walled garden for Alastair, Jasmine and little Jovane.', forWhat: 'Their home once they come to live at the Guild Quarter.', how: 'The masons raise it from rank D, a stage at a time as the guild nears the grounds (rank C, with the great hall kept); it stands whole the day the family comes home. Nothing to pay: it is the old master\'s own.'},
  truehold: {title: "TRUEHOLD", what: 'Truehold: ' + SWORD.what + '.', forWhat: 'The old master\'s blade: where it rests tells you where he is.', how: 'Alastair\'s own; it rests beside his chair in the great hall by day and on its stand in his house at night.'}};

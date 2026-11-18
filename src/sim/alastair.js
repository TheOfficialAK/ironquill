/* Alastair, Master Emeritus (iq-m5-321; the user, 18 Nov). The guild's Guild Master before Brann, who taught Brann the
   work and handed him the guild; now he lives at the Guild Quarter with his wife Jasmine and their daughter Jovane, a
   toddler who runs about the estate talking to everyone at work. Not a hero: never on HEROES, never sent anywhere, never
   in the Company or a squad, never paid a wage or given XP; tapped in the Quarter he shows a person's card as the
   Quarter's named people do (view/hallmap.js personInfo). He comes home once the great hall is restored (the seat's
   stage 2, sim/hallstage.js); before that he is away.

   He fights only in two places, and only when it is needed:
   - a raid on the hall that the Steward reads as one the hall would likely lose (sim/raidcall.js readDefence, the same
     reading that calls the squads home, taken once the call is made): he takes his greatsword Dawnwarden from beside his
     chair, puts on his helm and goes down to the gate. The raiders' scouts have marked him at home, so they come with a
     stronger warband: more blades and lieutenants at its head (EM.raid), never a bigger number on the same men.
   - a great beast's hunt the Company makes with the guild's squads (HUNT WITH SQUADS, sim/beasts.js huntBegin): he rides
     out with the squads. A beast hunted by so many is never alone either: it brings what runs with it, its pack, sounder,
     brood or herd, and a lieutenant-grade beast or two of its kind (RETINUE), so the fight stays hard.

   In a fight (sim/run.js emeritusDress) he is a heavy fighter in gleaming plate with a cape, his helm on, with three
   skills of his own and an aura: SUNDERING WAKE (the blade driven into the ground, a rupture tearing outward in a V),
   DAWN'S RECALL (once a battle, the fallen near him rise in a column of light), SKYFALL (a leap high with the blade
   trailing light, down on the strongest foe, those round the impact staggered, the ground left cracked and glowing);
   and THE OLD MASTER'S PRESENCE: allies near him slowly mend and have a little more health, cannot be shaken at the check
   of nerve, act a little quicker and are less strained.

   Pure data and small helpers here; nothing random but from the realm's seed. The raid's call is in sim/raidcall.js
   (emeritusCall), the raid's start in sim/vault.js, the hunt in sim/beasts.js, the fight in sim/run.js, the Quarter in
   view/hallmap.js, the house in sim/hallgrid.js, the talk in sim/alastairtalk.js (private). */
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
export const FAMILY_IDS = new Set(Object.values(FAMILY).map(f => f.id));
/* the house's plot (sim/hallgrid.js): in the east meadow beyond the low wall, across from the great hall, its door to the
   south and its own garden path round to a postern in the wall; final cells (the old plan never built here). POSTERN: the
   wall's cells left open; PATH: the garden path's runs [x, y, w, h]; DOOR_POST: where the sergeant keeps the door */
export const POSTERN = {x: 79, y: 25, h: 2};
export const PATH = [[80, 25, 4, 2], [82, 27, 2, 7], [84, 32, 9, 2]], DOOR_POST = [93.5, 32.5];
export const QUARTERS = {x: 85, y: 20, w: 15, h: 12, door: 'S', svc: 'g_emeritus', name: 'Master Emeritus\'s house'};
export const EM = {
  stage: 2,                 // the seat's stage they come home at (the grounds: the great hall restored)
  lvUp: 6,                  // levels above the guild's, never past 100
  k: {hp: 1.2, dmg: 1.1},   // the old master's strength besides his level and his kit
  retK: {pack: 1.8, lt: 2.2},      // what runs with a great beast, hunted in strength (RETINUE)
  // the raid: the Steward's reading (READ in sim/raidcall.js) that calls him; what the raiders bring when he is home
  raid: {more: 1, lts: 2, ltK: 1.45, before: 2},      // (before: hours before the raid the call is made at the latest)
  // his skills: [id, name, kind, cooldown s, power, what it does]
  aura: {r: 5, mend: .006, hp: .08, haste: .08, every: .5},     // (mend: of the ally's health a second; hp: more health to every ally at the start)
  wake: {len: 6.5, half: .62, stun: 1.2},                       // the V's reach in paces, its half-angle (radians), the stagger
  rise: {r: 7.5, hp: .45},
  sky: {min: 3, max: 10, r: 2.8, stun: 1.6, k: 2.4, splash: 1.1, dur: .9}};
export const EM_SKILLS = [
  ['em_wake', 'Sundering Wake', 'em_wake', 14, 1.6, 'Drives Dawnwarden into the ground: a rupture tears outward in a V, every foe in it struck for 160% of a blow and staggered.'],
  ['em_rise', 'Dawn\'s Recall', 'em_rise', 999, .45, 'Once a battle: every fallen ally within seven paces rises in a column of light at 45% of their health.'],
  ['em_sky', 'Skyfall', 'em_sky', 22, 2.4, 'Leaps high, the blade trailing light, and crashes down on the strongest foe in reach for 240% of a blow; those round the impact are staggered and the ground is left cracked and glowing.']];
export const AURA_NAME = 'The Old Master\'s Presence', AURA_WHAT = 'Allies within five paces slowly mend and have a little more health, cannot be shaken, act a little quicker and are less strained.';
export const SWORD = {name: 'Dawnwarden', what: 'a greatsword taller than he is, broad as a door\'s plank, its fuller gilded and its blade cut with runes that wake when he fights'};

/* is the family home in the Quarter (the great hall restored)? Another guild's hall has no Alastair */
export const familyHome = g => !!g && !(g.look) && hallStage(g) >= EM.stage;
/* his level: a few above the guild's (the old master is still the best blade in the place), never past 100 */
export const emeritusLevel = (g, gl) => Math.max(20, Math.min(100, Math.round((gl || 1) + EM.lvUp)));
/* his kit: plate and Dawnwarden in the ancestral band at his level, made in the fight from this seed (sim/run.js
   emeritusDress: the same every time); no off hand. EM_KIT: the slots and their kinds */
export const EM_KIT = [['helm', 'plate'], ['chest', 'plate'], ['gloves', 'plate'], ['boots', 'plate'], ['amulet', 'amulet'], ['ring', 'ring'], ['weapon', 'sword']];
export const kitSeed = (g, lv) => hashSeed('emeritus-kit', (g && g.realm && g.realm.seed) || 1, lv) >>> 0;
/* his entry for a fight (a raid's defender or a hunt's party, sim/run.js reads p.emeritus) */
export function emeritusParty(g, gl, o){ const F = FAMILY.alastair, lv = emeritusLevel(g, gl);
  return Object.assign({name: F.name, cls: F.cls, sub: F.sub, lv, xp: 0, perks: [], acumen: .9, traits: ['brave', 'veteran'], mood: .3, gear: {}, kitSeed: kitSeed(g, lv), post: 'home', room: 'great', emeritus: true}, o || {}); }

/* what runs with each great beast when the guild hunts it in strength (sim/beasts.js huntBegin): its own kind of company,
   by what it is. [scene foe kind (sim/run.js SCENE_FOE), how many, a lieutenant-grade beast (stronger, a lieutenant in the
   kill order), its name in the chronicle]. The young of the gryphon and the dragon in their parents' own art, smaller */
export const RETINUE = {
  thornback:  {words: 'its sounder', list: [['boar', 3, false, 'Thornback\'s sounder'], ['greyboar', 1, true, 'The old sow']]},
  greymaw:    {words: 'its pack', list: [['wolf', 4, false, 'Greymaw\'s pack'], ['snowwolf', 1, true, 'Greymaw\'s mate']]},
  mirecoil:   {words: 'its brood', list: [['rt_brood', 3, false, 'Mirecoil brood'], ['rt_elder', 1, true, 'The elder coil']]},
  rimehorn:   {words: 'a frost elk bull of its herd and the wolves that trail them', list: [['wolf', 4, false, 'Herd-wolf'], ['rt_bull', 1, true, 'A frost elk bull']]},
  gryphon:    {words: 'its fledged young', list: [['rt_fledge', 2, true, 'A young gryphon']]},
  wealdfather:{words: 'the harts of the weald', list: [['rt_hart', 3, false, 'Hart of the weald'], ['rt_greathart', 1, true, 'The great hart']]},
  behemoth:   {words: 'the ember beetles of its vents', list: [['emberbeetle', 4, false, 'Vent beetle'], ['emberking', 1, true, 'The ember king']]},
  dragon:     {words: 'its drakes', list: [['rt_drake', 2, true, 'A drake of the Old Flame'], ['emberbeetle', 3, false, 'Ash-mite']]}};
/* how hardy what runs with a great beast is beside its kind met on the road: the beasts of a great beast's country, fed and
   grown on its kills (EM.retK: the pack's or herd's own, the lieutenant-grade one's) */
/* the foe groups a beast's retinue adds to the hunt's scene, placed round the beast ('set') */
export const retinueFoes = kind => (RETINUE[kind] ? RETINUE[kind].list : []).map(([k, n, lt, name]) => ({kind: k, n, at: 'set', lt, name, rk: lt ? EM.retK.lt : EM.retK.pack}));

/* the words the feed and the cards use */
export const EM_WORDS = {
  home: `${FAMILY.alastair.full} comes home to the Guild Quarter with Jasmine and little Jovane, now the great hall is fit for them.`,
  raidCall: who => `The Steward reads the hall's defence against ${who} as too thin to hold. Alastair, Master Emeritus, takes Dawnwarden from beside his chair and goes down to the gate.`,
  raidCome: who => `${who}'s scouts marked the old master at home: they come in greater strength, with lieutenants at their head.`,
  hunt: (beast, words) => `Alastair, Master Emeritus, rides out with the squads to hunt ${beast}, and it does not stand alone: ${words} come with it.`};

/* the day the family comes home (daily from sim/vault.js vaultDay): said once in the feed */
export function familyDay(g, feed){ const R = g && g.realm; if (!R || !familyHome(g)) return; const E = R.emeritus || (R.emeritus = {});
  if (!E.home){ E.home = true; feed(g, EM_WORDS.home, {good: true}); } }
export const EM_TIPS = {
  emeritus: {title: "ALASTAIR, MASTER EMERITUS", what: 'Alastair, the guild\'s Master Emeritus: Guild Master before Brann, who taught Brann the work. He lives at the Guild Quarter with his wife Jasmine and their daughter Jovane, in a house of their own beyond the east wall.', forWhat: 'So the guild\'s old master is part of the Quarter\'s life, and stands with it when the hall or a great hunt needs him most.',
    how: 'Home once the great hall is restored. No hero: never sent or hired. He fights only when the Steward reads a raid as likely lost, or a great beast is hunted with the squads; the other side then comes stronger too.'},
  emWake: {title: "SUNDERING WAKE", what: 'Sundering Wake: Alastair drives Dawnwarden into the ground and a rupture tears outward in a V, striking and staggering every foe in it.', forWhat: 'Breaks a crowd of foes coming on in a line, and buys the defenders a moment while they stagger.', how: 'His own skill; he uses it when several foes stand before him.'},
  emRise: {title: "DAWN'S RECALL", what: 'Dawn\'s Recall: once a battle, every fallen ally near Alastair rises in a column of light.', forWhat: 'Turns a fight that is being lost: those down near him are back on their feet.', how: 'His own skill, used when friends are down near him.'},
  emSky: {title: "SKYFALL", what: 'Skyfall: Alastair leaps high and comes down on the strongest foe he can reach; those round the impact are staggered and the ground is left cracked and glowing.', forWhat: 'Reaches the most dangerous foe at once and staggers what stands round it.', how: 'His own skill, kept for the strongest foe on the field.'},
  emAura: {title: "THE OLD MASTER'S PRESENCE", what: AURA_NAME + ': ' + AURA_WHAT, forWhat: 'Those near him mend, act a little quicker, hold their nerve and feel the strain less.', how: 'Always on while Alastair fights; stand near him to have it.'},
  emHouse: {title: "THE MASTER EMERITUS'S HOUSE", what: 'The Master Emeritus\'s house: Alastair, Jasmine and Jovane\'s own rooms beyond the east wall, through the postern. Only the family and their man go in; a sergeant of the household guard keeps the door.', forWhat: 'Where the family lives, sleeps and breakfasts; the Quarter keeps out of it.', how: 'Built when the family comes home with the great hall restored.'},
  dawnwarden: {title: "DAWNWARDEN", what: 'Dawnwarden: ' + SWORD.what + '.', forWhat: 'The old master\'s blade: where it rests tells you where he is and whether he has gone to fight.', how: 'Alastair\'s own; it rests beside his chair in the great hall, or on its stand in his house at night, and goes with him only to a fight.'}};

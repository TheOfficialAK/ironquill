/* Epic journeys (signed off 3 Nov: the design's choices 1A, 2A, 3A, 4A, 5A, 6A and 7B; built as E1 to E5 in iq-m5-187).
   An epic is a long quest played as one journey: walking stages (treks), havens to rest at, grand dungeon stretches
   (deeps), set pieces and a master at the end. It is the Company's alone, begun only by the player's yes, and played
   while the player watches: it never moves while the player is away (the whole game waits, 1A: main.js beginAway), never
   by the summary model, and never begun by the Steward.

   The engine here is the sim's side. The Company's trip takes a new phase, 'epic' (sim/trip.js tripStep hands it to
   epicStep): a stage is a list of segments played one after another,
     scene  a piece of the journey on a small map (sim/scene.js buildArea), settled from its seed when it begins and
            replayed by the view in step with the clock, like a road scene: a trek's leg, a set piece, a haven, the walk
            out after LEAVE FOR NOW. The director (trekLeg) writes each leg's beats so nothing is dull for long;
     deep   a stretch of grand dungeon played as a real contract (main.js startRun with epicDeepOpts): saved as its seed
            and ticks like any contract, settled by sim/guild.js settle (gear, XP, finds, wounds, wear), then epicAfterDeep;
     rest   the Company rests at a haven until a time (the clock four times faster, as at a camp);
     card   a decision waiting for the player (time stands still): the stage's end (A GOOD PLACE TO STOP · SAVED, with
            CONTINUE, and LEAVE FOR NOW at a haven), and GO IN or FALL BACK at the master; the Charter's call is the
            default when the player is not quick.
   Every stage's end, decision, fight's end and haven is a save point (E.on.saves, read by main.js). A stage left halfway
   resumes exactly where it was: its scenes replay from their seeds, its contract from its seed and ticks.

   Hard but fair: a party that all goes down is carried back to the last haven (by those who would be there: the guide,
   the hermit, the lamp-keeper), loses a share of the stage's finds and a day, and the master heals and remembers them; a
   grave wound mends at the next haven (havens are the epic's healers: nobody walks home alone); when the light, the
   warmth or the food runs low the Company turns back to a haven, or under a Bold Charter presses on at a cost. Nobody is
   lost for good.

   Rewards at a contract's pace (the long road neither shortened nor stretched): the deeps pay as contracts do (and
   renown as a repeat clear would, by their share of a contract's floors); the scenes' time is paid at the rate the
   deeps were (XP, gold and renown a second), the first deep's rate standing in until one is played (EPIC_RATE). The
   policing holds it within a tenth (tools/police/epics.mjs).

   Never a count: nothing says how many stages, legs or deeps are left; THE WAY SO FAR lists only what was walked.
   State: g.realm.epics = {on, done, walked, reached, left, ask, said, go, lit, kit}. Deterministic and seeded. */
import { said } from './meet.js';
import { noteRecent } from './recent.js';      // RECENT (iq-m5-334z)
import { noteBack } from './backs.js';
import { rng, hashSeed } from './rng.js';
import { DUNGEON_GEN } from './dungeon.js';      // (the art pass of 11 Dec)
import { dayNo, GRADES, renownFor, gainXp, NODES, rankIndex, SITES } from './realm.js';
const DAY = 1800, HOUR = DAY/24;      // (sim/realm.js's own, written here: this module is read while realm.js is still loading)
import { resolveScene, SCENE_FOE, CHARTER } from './run.js';
import * as MON from './monsters.js';
import * as PZM from './puzzles.js';
import { SETTINGS } from './settings.js';
import { earn, spend } from './ledger.js';
import { injured } from './hall.js';
import { rareFor } from './skills.js';
import { seasonAt, MONTHS } from './calendar.js';
import * as WORLD from './world.js';      // (Karrowdeep's gates on the map, the new country's E3)
import { gearHold } from './wear.js';
import { greatStarSince } from './northplaces.js';
import { keepOfEpic, keepHeld, makeKeepsake, KEEPSAKES } from './keepsakes.js';      // the epics' keepsakes (R8 G24)
import { itemPower, slotFor } from './items.js';
import { fixNorth } from './northways.js';      // (the Starfall epic follows a great star, N7)
import { OWN, CLIMB, LEGEND } from './ownhook.js';      // the heroes' own quests (sim/ownquest.js, R9)
import { applyHeat } from './heat.js';
import { planLadder } from './ladder.js';
import { crowdOf, headsOf } from './parties.js';      // parties together in a climb (R10 U6)

/* ------------------------------------------------------------------ the tuning */
export const EPIC_TUNE = {
  quiet: 4,            // the clock's pace while a trek walks on with nothing happening (main.js campPace)
  dull: 180,           // the longest stretch of a trek's leg, in seconds at normal speed, with nothing in it (the director keeps under it; the policing checks)
  low: .22,            // a budget this low is "running low": the Company turns back to a haven, or presses on under a Bold Charter
  wipeRest: DAY,       // the time lost when the whole party is carried back to a haven (a day)
  giveUp: 3,           // beaten this many times at one stage, the Company walks back out to the trailhead for now (iq-m5-333: it tried for ever)
  havenRest: 6*HOUR,   // a haven's rest
  lose: 1/3,           // the share of a stage's finds left behind when they are carried out
  card: 25,            // seconds a card waits for the player before the Charter's call is taken (real time, main.js)
  asked: 7*DAY,        // NOT YET: Osric asks again after a week
  lead: {Bold: 0, Steady: 2, Careful: 5},      // how many levels past the band's floor Osric waits before he suggests it, by temperament
  press: {hp: .8, wear: 1}                      // pressing on with a budget low: the party starts the next stretch at this share of health
};
/* what each budget runs down by in an hour of game time, by the country walked (warmth in the high country and the
   snow, light underground, food everywhere); a haven fills them, a relit hall gives back some light */
export const BURN = {
  snow: {warm: .05, light: 0, food: .018}, fells: {warm: .03, light: 0, food: .016}, under: {warm: .006, light: .03, food: .016},
  weald: {warm: .006, light: 0, food: .016}, ash: {warm: 0, light: 0, food: .014}, road: {warm: 0, light: 0, food: .012},
  rime: {warm: .055, light: 0, food: .018}, deepdark: {warm: .006, light: .09, food: .016}, marsh: {warm: .012, light: .012, food: .014}};      // (the snowfields and the fen's fog, iq-m5-219)
export const BUDGETS = ['warm', 'light', 'food'];
export const BUDGET_NAME = {warm: 'WARMTH', light: 'LIGHT', food: 'FOOD'};
export const budgetWord = v => v >= .66 ? 'plenty' : v >= EPIC_TUNE.low + .12 ? 'enough' : v >= EPIC_TUNE.low ? 'getting low' : 'running low';
/* the stand-in rate a second of a scene is paid at until the epic's first deep is played: XP and renown a second of a
   Grade VI to VII contract at level, measured with tools/epicplay.mjs (MEASURE=1) */
export const EPIC_RATE = {xp: 1.2, gold: .05, renown: .02};

/* ------------------------------------------------------------------ the epics
   Each: name; kind 'side' or 'story' (with its act); grade and level where it opens; season (months it can be begun in,
   by the calendar's index, 5A) or null; the giver (a person, their trade and town); from (the trailhead, where the
   Company sets out and comes back to) and to (where it comes out); the families met, its dungeon setting, the master;
   the stages. built: false marks the epics of E6 and E7, written here as hooks: never offered until built.
   A stage: id, k (trek, set, deep, haven, master), name, and what it is made of: land (the scene's country: terrain and
   region), map (the scene map), country (the budgets' burn), legs (a trek's legs), floors (a deep's), the puzzle (a set
   piece's), keeper (a haven's), words (the way so far's line). */
export const EPICS = {
  karrow: {name: 'The Long Dark of Karrowdeep', kind: 'side', built: true, grade: 6, level: 60, season: null,
    giver: {name: 'Gunnhild', role: 'the mine-reeve', place: 'hrimgard', look: 'tf_woman_b'},
    from: 'hrimgard', to: 'cinderhold', fams: ['lightless', 'construct', 'drowned'], set: 'karrow', master: 'gnawer',
    where: {kind: 'karrow', set: 'karrow', terrain: 'peaks', region: 'frostspine'}, rescuers: 'treasure hunters on the stair',
    say: 'The Mattock Kings cut a road under the mountains from here to the Cinder Reach. They sealed it when they dug too deep. I want it open again, and I want to know what they woke. The treasure hunters swear the lamps at the bottom still burn blue.',
    what: 'A long journey under the mountains from Hrimgard to the Cinder Reach: the dead under-kingdom of the Mattock Kings, its lamps, its drowned workings and its forge-city, and the thing that eats stone.',
    kit: ['lantern', 'oil', 'rope', 'food', 'furs'],
    stages: [
      {id: 'weststair', k: 'trek', name: 'The West Stair', map: 'pass', land: {terrain: 'peaks', region: 'frostspine'}, country: 'snow', legs: 8,
        words: 'Up the frozen valley above Hrimgard to the carved stair, the old mattocks half buried in the ice.'},
      {id: 'door', k: 'set', name: 'The Door of Marks', map: 'pass', land: {terrain: 'peaks', region: 'frostspine'}, country: 'snow', puzzle: 'lampscript', piece: 'door',
        words: 'The miners\' lamp-script read at the great door; cold air breathed out as it ground open.'},
      {id: 'lamproad', k: 'deep', name: 'The Lamp Road', floors: 4, country: 'under', weather: 'draft', relight: .35,
        words: 'The road under the mountain, its lamp niches relit hall by hall with oil from the old cisterns.'},
      {id: 'lift', k: 'set', name: 'The Great Lift', map: 'gallery', land: {terrain: 'under', region: 'frostspine', open: false}, country: 'under', puzzle: 'cagelift', piece: 'lift',
        lines: {intro: [['hero', 'A floor of iron the size of a square. On chains.'], ['lead', 'Counterweights. Find the stops, and nobody stands at the edge.']], ok: [['fx', 'rocks'], ['other', 'We\'re going down. All of it is going down.'], ['lead', 'Hold on to something.']], fx: 'rocks'},
        words: 'The kings\' counterweight lift, a floor of iron as wide as a market square, worked down a shaft with no bottom in sight.'},
      {id: 'cisterns', k: 'haven', name: 'The oil cisterns', map: 'gallery', land: {terrain: 'under', region: 'frostspine', open: false}, country: 'under',
        keeper: null, words: 'A night among the great oil cisterns at the lift\'s foot, the lamps filled to the brim.'},
      {id: 'lamproom', k: 'haven', name: 'Old Tobias\'s lamp room', map: 'gallery', land: {terrain: 'under', region: 'frostspine', open: false}, country: 'under',
        keeper: {name: 'Tobias Lamb', look: 'tf_man_d', what: 'keeps a few lamps burning alone, as he has for forty years'},
        words: 'Old Tobias Lamb\'s lamp room, where a few lamps have burned for forty years.'},
      {id: 'pillars', k: 'set', name: 'The Hall of a Thousand Pillars', map: 'gallery', land: {terrain: 'under', region: 'frostspine', open: false}, country: 'under', puzzle: 'lightwell', piece: 'pillars',
        choice: {card: 'pillars', title: 'THE WAY ON', say: 'Two ways leave the Hall of a Thousand Pillars: the Lamp Road runs on high to the Bridge of Chains, and the low galleries crawl beneath it where the miners dug.',
          opts: [['THE LAMP ROAD', 'lamp', 'Over the Bridge of Chains, past the Lightless brood on the pillared floor.'], ['THE LOW GALLERIES', 'low', 'Longer and darker underground, but no bridge to cross.']], def: {Bold: 'lamp', Steady: 'lamp', Careful: 'low'},
          fx: {lamp: {text: 'The Company takes the Lamp Road on toward the Bridge of Chains.'}, low: {text: 'The Company goes down into the low galleries, its lamps trimmed low.'}}},
        words: 'The light-well shutters opened one by one, and daylight fell across a hall too big for any lamp.'},
      {id: 'chains', k: 'set', name: 'The Bridge of Chains', way: ['pillars', 'lamp'], map: 'gallery', land: {terrain: 'under', region: 'frostspine', open: false}, country: 'under', puzzle: 'bridge', piece: 'chains',
        lines: {intro: [['lead', 'One at a time. Hands on the chain, eyes on the next plank.'], ['hero', 'Don\'t look down. There isn\'t a down.']], ok: [['other', 'Over. My hands won\'t stop shaking.'], ['fx', 'dust']], fx: 'dust'},
        words: 'The Bridge of Chains, slung across an abyss nobody has sounded, crossed one at a time with the planks swinging.'},
      {id: 'brood', k: 'deep', name: 'The Pillared Deep', way: ['pillars', 'lamp'], floors: 2, country: 'under', weather: 'draft', relight: .2,
        words: 'Across the pillared floor with the Lightless brood coming on out of the dark.'},
      {id: 'lowgal', k: 'deep', name: 'The low galleries', way: ['pillars', 'low'], floors: 3, country: 'under', weather: 'draft', relight: .15,
        words: 'Down the low galleries on hands and knees where the miners followed the seam, the brood\'s scratching in the rock overhead.'},
      {id: 'matriarch', k: 'master', name: 'The Lightless Matriarch', floors: 1, country: 'under', weather: 'draft', boss: {fam: 'lightless', name: 'The Lightless Matriarch'},
        lair: {say: 'The brood falls back and goes still. Something bigger is unfolding in the dark ahead, and every pale eye turns to it{rem}. Face the brood\'s mother, or fall back to the cisterns and let her keep the deep.', in: 'Face her.', back: 'Back to the cisterns: nobody is left behind, but the brood\'s mother keeps the way.', fled: 'The Company backs away from the brood\'s mother into the dark it came by. Nobody is left behind.', left: 'the brood\'s mother still in the deep'},
        words: 'The mother of the Lightless brood, at her own size in her own dark.'},
      {id: 'moot', k: 'set', name: 'The Kings\' Moot', map: 'gallery', land: {terrain: 'under', region: 'frostspine', open: false}, country: 'under', puzzle: 'riddle', piece: 'moot',
        lines: {intro: [['hero', 'Stone thrones in a ring. Every word comes back to us twice.'], ['lead', 'An echo-door. Say it so the hall answers right.']], ok: [['fx', 'candle'], ['other', 'It answered. In a voice that wasn\'t ours.']], fx: 'rocks'},
        words: 'The Mattock Kings\' moot of stone thrones, where the right words spoken in the echo opened the way on.'},
      {id: 'keepers', k: 'haven', name: 'The lamp-keepers\' colony', map: 'gallery', land: {terrain: 'under', region: 'frostspine', open: false}, country: 'under',
        keeper: {name: 'Mother Hesk', look: 'tf_woman_d', what: 'the eldest of a living colony of lamp-keepers who never went up into the light'},
        words: 'A colony of lamp-keepers who never left the deep, their children pale and quick, their lamps trimmed like gardens.'},
      {id: 'skyiron', k: 'deep', name: 'The Skyiron Galleries', floors: 4, country: 'under', weather: 'draft', relight: .2,
        words: 'The galleries where the star went into the mountain long ago, the walls veined with skyiron that hums under a hand.'},
      {id: 'drowned', k: 'deep', name: 'The Drowned Workings', floors: 4, country: 'under', weather: 'flood', relight: .15,
        words: 'The flooded galleries, crossed in ore boats hauled on chains, the sluices worked by hand.'},
      {id: 'hammer', k: 'haven', name: 'The Hammer Hall', map: 'gallery', land: {terrain: 'ash', region: 'cinder', open: false}, country: 'under', piece: 'bellows',
        keeper: null, words: 'The kings\' forge-city, its great bellows turning again and its forges glowing for the first time in centuries.'},
      {id: 'gnawer', k: 'master', name: 'The Gnawer', floors: 1, country: 'under', weather: 'draft', beast: 'gnawer',
        lair: {say: 'Dust falls; the lamps swing on their chains. Something vast is coming up out of the deep{rem}. Stand at the chasm bridge and fight it, or run for the East Stair while the halls give way.', in: 'Fight it at the bridge.', back: 'Run for the East Stair: nobody is left behind, but the stone-eater lives.', fled: 'At the chasm bridge the Company runs for the East Stair while the halls give way behind it. Nobody is left behind.', left: 'the stone-eater left behind in the dark'},
        words: 'At the chasm bridge, where the stone-eater came up out of the deep.'},
      {id: 'burrow', k: 'master', name: 'The Gnawer\'s burrow', floors: 2, country: 'under', weather: 'draft', beast: 'gnawer', boss: {name: 'The Gnawer, in its burrow'},
        lair: {say: 'It went down wounded, into a hole it chewed itself, and the stone still grinds beneath them{rem}. Follow it into its burrow and end it, or let it heal in the deep.', in: 'Into the burrow.', back: 'Leave it to heal: nobody is left behind, but it will come up again.', fled: 'The Company backs out of the burrow\'s mouth. Nobody is left behind.', left: 'the stone-eater healing in its burrow'},
        words: 'Down into the burrow the stone-eater chewed for itself, where it turned at bay and was finished.'},
      {id: 'greatlamp', k: 'set', name: 'The Great Lamp', map: 'gallery', land: {terrain: 'under', region: 'frostspine', open: false}, country: 'under', puzzle: 'relight', piece: 'greatlamp',
        lines: {intro: [['lead', 'The Great Lamp. Every road down here was laid to its light.'], ['hero', 'The wicks are as thick as my arm.']], ok: [['fx', 'fire'], ['other', 'Look. Look at it all.'], ['lead', 'The whole under-kingdom. Lit.']], fx: 'fire'},
        words: 'The Great Lamp relit, and the whole under-kingdom seen at once by its light: roads, halls and stairs going down for miles.'},
      {id: 'eastgate', k: 'trek', name: 'The East Gate', map: 'pass', land: {terrain: 'ash', region: 'cinder'}, country: 'ash', legs: 6,
        words: 'Out into the glare of day at the East Gate, Cinderhold\'s smoke below.'}],
    rewards: {trophy: 'The Gnawer\'s tooth', curio: 'A Mattock King\'s lamp', mat: 'skyiron', regard: ['hrimgard', 'cinderhold'], route: 'underway'}},
  // E6 (iq-m5-219): the other side epics
  bell: {name: 'The Bell on Whitecrown', kind: 'side', built: true, grade: 5, level: 46, season: [0, 1, 2, 3, 4, 5, 6],
    giver: {name: 'Agnes Thorley', role: 'the headwoman', place: 'cragfoot', look: 'tf_woman_d'}, from: 'cragfoot', to: 'cragfoot', fams: ['crag', 'rimeborn'], set: 'fells', master: 'stormroc',
    where: {kind: 'fells', set: 'fells', terrain: 'peaks', region: 'fells'}, rescuers: 'Maud Ferrers and the mules\' drover', guide: {name: 'Maud Ferrers', look: 'tf_woman_c'},
    say: 'The Brothers ring the great bell on Whitecrown\'s shoulder when the snow on the slopes grows heavy, so the valleys know to keep clear. It has been silent since the thaw. Somebody has to climb up and find out why, and I would sooner it were you.',
    what: 'A climb from Cragfoot up the snowy flank of Whitecrown to the Brothers of the Bell, whose great bell has gone silent: hay meadows, the Shepherd\'s Stair, the Ice Fall, a storm hut, caves of blue ice and the ridge where the bell hangs.',
    kit: ['rope', 'food', 'furs', 'axes', 'goggles'],
    stages: [
      {id: 'cragup', k: 'trek', name: 'Up from Cragfoot', map: 'road', land: {terrain: 'hills', region: 'fells', flora: 'alpine'}, country: 'fells', legs: 6,
        words: 'Up from Cragfoot with Maud Ferrers and the mules: the hay meadows, a meltwater ford on a fixed rope, and Whitecrown above the cloud.'},
      {id: 'horns', k: 'set', name: 'The Hornhaugh horns', map: 'road', land: {terrain: 'hills', region: 'fells', flora: 'alpine'}, country: 'fells', piece: 'horns',
        lines: {intro: [['hero', 'Listen. A horn, down the valley. Then another, higher.'], ['lead', 'Hornhaugh passing word up ahead of us. They know we\'re coming.']], ok: [['other', 'There. The last one answered from the snow line.'], ['fx', 'dust']]},
        words: 'The great horns of Hornhaugh passing word up the valley from farm to farm, each answered higher than the last.'},
      {id: 'shielings', k: 'haven', name: 'The shielings', map: 'road', land: {terrain: 'hills', region: 'fells', flora: 'alpine'}, country: 'fells',
        keeper: {name: 'Maud Ferrers', look: 'tf_woman_c', what: 'the guide, who sends the mules back down from here'},
        choice: {card: 'shielings', title: 'THE WAY UP', say: 'Above the shielings Maud points two ways: the Shepherd\'s Stair and the Ice Fall, the way the Brothers come down, or the long ridge round from the Kettlewick side, higher and exposed but clear of the crevasses.',
          opts: [['THE SHEPHERD\'S STAIR', 'stair', 'The Stair and the Ice Fall: roped teams and snow bridges.'], ['THE LONG RIDGE', 'ridge', 'Along the long ridge and its cornice: wind, and a long way down either side.']], def: {Bold: 'ridge', Steady: 'stair', Careful: 'stair'},
          fx: {stair: {text: 'The Company takes the Shepherd\'s Stair toward the Ice Fall.'}, ridge: {text: 'The Company climbs out onto the long ridge from the Kettlewick side, Maud waving them off.'}}},
        words: 'The last summer huts, where the mules went back down and the kit was shared out onto backs.'},
      {id: 'longridge', k: 'trek', name: 'The long ridge', way: ['shielings', 'ridge'], map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow', legs: 5,
        words: 'Out along the long ridge from the Kettlewick side, the wind at their backs and the valleys falling away on both hands.'},
      {id: 'cornice', k: 'set', name: 'The cornice', way: ['shielings', 'ridge'], map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow', puzzle: 'snowbridge', piece: 'cornice',
        lines: {intro: [['lead', 'That lip of snow is hanging over nothing. Stay on the rock side.'], ['hero', 'Probing every step. Nobody stands where I haven\'t.']], ok: [['fx', 'rocks'], ['other', 'It broke off behind us. A whole field of it, gone.']], fx: 'rocks'},
        words: 'The cornice traverse along the ridge\'s lip, and the slab of it that broke away behind them into the cloud.'},
      {id: 'stair', k: 'trek', name: 'The Shepherd\'s Stair', way: ['shielings', 'stair'], map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow', legs: 5,
        words: 'Switchbacks over scree, a cliff path with its chains, and the cairns read in the cloud.'},
      {id: 'icefall', k: 'set', name: 'The Ice Fall', way: ['shielings', 'stair'], map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow', puzzle: 'snowbridge', piece: 'icefall',
        lines: {intro: [['lead', 'Rope up. Teams of three, and test every step.'], ['hero', 'A snow bridge. I\'ll pole it first.']], ok: [['lead', 'Down! The slope!'], ['fx', 'rocks'], ['other', 'It went right past us.']], fx: 'rocks'},
        words: 'Roped across the crevasses, a snow bridge tested with a pole, and the avalanche that poured past the rib of rock.'},
      {id: 'eyrie', k: 'haven', name: 'The eagle-keepers\' crag', map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow',
        keeper: {name: 'Old Rook', look: 'tf_man_c', what: 'the last of the eagle-keepers, whose birds still hunt the high slopes for him'},
        words: 'A night at the eagle-keepers\' crag, the great birds hooded on their perches and the old keeper\'s stew.'},
      {id: 'slopes', k: 'trek', name: 'The avalanche slopes', map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow', legs: 4,
        words: 'Across the avalanche slopes at first light, one at a time, before the sun could loosen the snow.'},
      {id: 'stormhut', k: 'haven', name: 'The storm hut', map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow',
        keeper: null, fight: {foes: [{kind: 'e_rime', n: 3, at: 'north'}], lines: [['hero', 'Shapes in the snow. At the door!'], ['lead', 'Bar it after. Fight now.']]},
        words: 'A blizzard night in the storm hut, and a fight at its door with shapes of wind and snow.'},
      {id: 'hermitage', k: 'deep', name: 'The hermitage and its ice caves', floors: 4, country: 'snow', weather: 'frost', set: 'rimeice', where: {kind: 'icecave', terrain: 'peaks', region: 'fells'},
        after: [['other', 'Brothers! You\'re alive.'], ['lead', 'Wrap them in the furs. We take them with us.']], rescued: 'the Brothers of the Bell',
        words: 'The empty cell-house cut into the cliff, and the caves of blue ice where the Brothers were found alive.'},
      {id: 'library', k: 'set', name: 'The frozen library', map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow', puzzle: 'runes', piece: 'library',
        lines: {intro: [['hero', 'The Brothers\' books. Frozen to the shelves.'], ['lead', 'Their weather-rolls. If anything says what came to the bell, it\'s in here.']], ok: [['other', 'Here. A great bird, written in the margin forty years ago. And again last spring.'], ['fx', 'dust']], fx: 'dust'},
        words: 'The Brothers\' frozen library, its weather-rolls thawed page by page until one told what had come to the bell.'},
      {id: 'ridge', k: 'master', name: 'The bell ridge', floors: 1, country: 'snow', weather: 'frost', beast: 'stormroc', set: 'fells', where: {kind: 'fells', terrain: 'peaks', region: 'fells'},
        lair: {say: 'Wind tears at the ridge. Something huge has nested in the bell-frame, and it has seen them{rem}. Fight it on the ridge in the gale, or go back down to the storm hut and leave the bell silent.', in: 'Fight it on the ridge.', back: 'Back down to the storm hut: nobody is left behind, but the bell stays silent.', fled: 'The Company goes back down off the ridge in the wind; the roc keeps its nest in the bell-frame.'},
        words: 'The storm roc fought on the ridge in the wind, at the foot of the bell-frame.'},
      {id: 'bell', k: 'set', name: 'The Bell', map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow', puzzle: 'bellwheel', piece: 'bell',
        lines: {intro: [['hero', 'The wheel\'s frozen solid.'], ['lead', 'Free it. Then we ring.']], ok: [['fx', 'candle'], ['other', 'Listen to that. Three valleys will hear it.']], fx: 'candle'},
        words: 'The bell-wheel freed, and the great bell rung so the sound rolled down three valleys.'},
      {id: 'mate', k: 'master', name: 'The roc\'s mate', floors: 1, country: 'snow', weather: 'frost', beast: 'stormroc', boss: {name: 'The storm roc\'s mate'}, set: 'fells', where: {kind: 'fells', terrain: 'peaks', region: 'fells'},
        lair: {say: 'The bell is still ringing when a second shadow falls across the ridge. The roc\'s mate is coming down out of the sky{rem}. Stand under the bell and fight, or run for the hermitage and let it have the ridge.', in: 'Stand under the bell.', back: 'Run for the hermitage: nobody is left behind, but the mate keeps the ridge.', fled: 'The Company runs for the hermitage under the mate\'s shadow. Nobody is left behind.', left: 'the roc\'s mate wheeling over the ridge'},
        words: 'The roc\'s mate, come down out of the sky as the bell rang, fought under the bell-frame.'},
      {id: 'summit', k: 'set', name: 'Whitecrown\'s summit', map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow', piece: 'summit',
        lines: {intro: [['lead', 'The bell isn\'t the top. One more climb.'], ['hero', 'In the dark? Fine. In the dark.']], ok: [['fx', 'candle'], ['other', 'The sun. Coming up under us.'], ['lead', 'A sea of cloud. And us on top of it.']]},
        words: 'The last climb above the bell in the dark, to Whitecrown\'s true summit as the sun came up over a sea of cloud.'},
      {id: 'warming', k: 'haven', name: 'The Brothers\' warming room', map: 'pass', land: {terrain: 'peaks', region: 'fells', flora: 'glacier'}, country: 'snow',
        keeper: {name: 'Brother Aldo', look: 'tf_man_a', what: 'of the Brothers of the Bell, who keeps the stove and the tally of every ringing'},
        words: 'The Brothers\' warming room at the hermitage, the stove lit and the rescued Brothers back at their places.'},
      {id: 'sled', k: 'trek', name: 'Down on the sled-runners', map: 'road', land: {terrain: 'hills', region: 'fells', flora: 'alpine'}, country: 'fells', legs: 3,
        words: 'Down fast on the Brothers\' sled-runners to Cragfoot, and its cheers.'}],
    rewards: {trophy: 'The storm roc\'s feather', curio: 'A cairn stone from Whitecrown', regard: ['cragfoot'], regardK: 12, cairn: 'whitecrown', joins: {name: 'Maud Ferrers', cls: 'ranger', from: 'cragfoot'}}},
  greenway: {name: 'The Greenway to Larkspire', kind: 'side', built: true, grade: 5, level: 52, season: null,
    giver: {name: 'Linnet', role: 'a Wealdkin envoy', place: 'fernhythe', look: 'tf_woman_a'}, from: 'fernhythe', to: 'fernhythe', fams: ['blight', 'fungal', 'cultist'], set: 'weald', master: 'greyheart',
    where: {kind: 'weald', set: 'weald', terrain: 'wood', region: 'deepweald'}, rescuers: 'Larkspire\'s wardens', guide: {name: 'Linnet', look: 'tf_woman_a'},
    say: 'The grey rot has taken Greyrood, our town on the Wend, and it is spreading. Larkspire seldom deals with your realm. It is asking now. Walk the Greenway with me, and the council will hear you.',
    what: 'A long walk from Fernhythe along the old Greenway through the Deepweald to Larkspire, the city of the Wealdkin, and on to Greyrood under its grey rot, where the blighted heart of the forest beats.',
    kit: ['food', 'rope'],
    stages: [
      {id: 'wealdedge', k: 'trek', name: 'To the Weald\'s edge', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', legs: 3,
        words: 'Hedges giving way to wildwood, the charcoal burners\' clearings, and the grey line of the blight among the trunks.'},
      {id: 'raft', k: 'trek', name: 'Down the Slowwater by raft', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', legs: 3,
        words: 'A stretch down the Slowwater on a timber raft with the raftsmen, poling round the snags under the overhanging boughs.'},
      {id: 'greenway', k: 'trek', name: 'The Greenway', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', legs: 5,
        words: 'The old path of the waystones carved with birds: boles as wide as houses, a stag, owls at dusk, and the Wend crossed in the mist.'},
      {id: 'honey', k: 'set', name: 'The honey climb', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', puzzle: 'roots', piece: 'honey',
        lines: {intro: [['hero', 'The honey hunters want us up there. Up there.'], ['lead', 'Their ropes, their smoke, their way. We do as they say.']], ok: [['other', 'The crowns go on for ever from up here.'], ['fx', 'leaves']], fx: 'leaves'},
        words: 'Up the honey hunters\' ropes into the crowns of the great trees, smoke for the bees, and the weald spread out below like a green sea.'},
      {id: 'glade', k: 'haven', name: 'The Quiet Glade', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald',
        keeper: {name: 'Linnet', look: 'tf_woman_a', what: 'the envoy, and the glade\'s lantern-keeper with her'},
        choice: {card: 'glade', title: 'THE WAY THROUGH', say: 'A fallen giant blocks the Greenway beyond the glade. The Wealdkin are watching how the Company treats their wood: cut a way through it, or take the long way round.',
          opts: [['CUT THROUGH', 'cut', 'Quicker. The Wealdkin will not forget it.'], ['GO ROUND', 'round', 'Half a day more on foot. The Wealdkin will see it.']], def: {Bold: 'cut', Steady: 'round', Careful: 'round'},
          fx: {cut: {regard: -6, text: 'The Company cuts a way through the fallen giant. Linnet says nothing for a long while.'}, round: {regard: 8, rest: 6, text: 'The Company takes the long way round the fallen giant. Linnet smiles for the first time.'}}},
        words: 'The lantern-keeper\'s glade with its spring, where the Wealdkin watched how the Company treated their wood.'},
      {id: 'paths', k: 'set', name: 'The Wandering Paths', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', puzzle: 'singing', piece: 'paths',
        lines: {intro: [['hero', 'The path\'s moved. It was there a moment ago.'], ['lead', 'Listen. The stones are singing.']], ok: [['other', 'That way. Follow the song.'], ['fx', 'candle']], fx: 'candle'},
        words: 'At dusk the paths shifted, and the singing stones brought the Company through.'},
      {id: 'maze', k: 'trek', name: 'The Wandering Paths', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', legs: 4,
        words: 'Days among the Wandering Paths, the same carved stone passed twice, and Linnet\'s song keeping them from going in circles.'},
      {id: 'larkspire', k: 'haven', name: 'Larkspire', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', city: 'larkspire', stay: 18,
        keeper: {name: 'Elder Rowan', look: 'tf_elder', what: 'of Larkspire\'s council, who asks for Greyrood'},
        words: 'Larkspire at dusk, its lanterns waking tier by tier across the canopy; the makers opened their counters, and the council asked for Greyrood.'},
      {id: 'lanterns', k: 'set', name: 'Lantern Night', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', piece: 'lanterns',
        lines: {intro: [['other', 'They\'re letting the lanterns go. Hundreds of them.'], ['lead', 'One for each of the lost of Greyrood, Linnet says.']], ok: [['fx', 'candle'], ['hero', 'I\'ll remember this when we\'re in the grey.']]},
        words: 'Larkspire\'s Lantern Night, a lantern let go into the dark for every soul lost in Greyrood.'},
      {id: 'wardens', k: 'haven', name: 'The wardens\' lodge', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald',
        keeper: {name: 'Warden Ashe', look: 'tf_man_b', what: 'of Larkspire\'s wardens, who has held the edge of the grey for a year'},
        words: 'The wardens\' lodge on the edge of the grey, the last clean water and the last clean beds before Greyrood.'},
      {id: 'greyrood', k: 'deep', name: 'Greyrood', floors: 4, country: 'weald', weather: null, set: 'weald', where: {kind: 'weald', terrain: 'wood', region: 'deepweald'},
        words: 'The lost town under grey rot: its ruined tree-halls, and the roots gone under and through.'},
      {id: 'gardens', k: 'deep', name: 'The Grey Court\'s outer gardens', floors: 3, country: 'weald', weather: null, set: 'weald', where: {kind: 'weald', terrain: 'wood', region: 'deepweald'},
        words: 'The Grey Court\'s outer gardens, their hedges grown into walls of ash-grey thorn and their fountains choked with spores.'},
      {id: 'heart', k: 'master', name: 'The Grey Heart', floors: 1, country: 'weald', beast: 'greyheart', set: 'weald', where: {kind: 'weald', terrain: 'wood', region: 'deepweald'},
        lair: {say: 'Ahead a great tree pulses with ash, and the rot runs out from it like veins{rem}. Go in and cut out the heart, or fall back to Larkspire and let the blight keep it a while.', in: 'Go in to the heart.', back: 'Back to Larkspire: nobody is left behind, but the heart beats on.', fled: 'The Company falls back to Larkspire; the Grey Heart beats on in Greyrood.'},
        words: 'The blighted great tree that pulsed with ash, brought down.'},
      {id: 'heartwood', k: 'master', name: 'The heartwood', floors: 2, country: 'weald', beast: 'greyheart', boss: {name: 'The Grey Heart, in the heartwood'}, set: 'weald', where: {kind: 'weald', terrain: 'wood', region: 'deepweald'},
        lair: {say: 'The great tree is down, but its heartwood still beats under the roots, and the grey is drawing back into it{rem}. Go down into the heartwood and cut it out, or let it be and hope the fall was enough.', in: 'Down into the heartwood.', back: 'Back to the wardens\' lodge: nobody is left behind, but the heart beats on under the roots.', fled: 'The Company climbs back out of the roots. Nobody is left behind.', left: 'the heartwood beating under the fallen tree'},
        words: 'The Grey Heart\'s last phase, down in the blight\'s heartwood under the fallen tree.'},
      {id: 'burn', k: 'set', name: 'Clean fire', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', puzzle: 'roots', piece: 'burn',
        lines: {intro: [['lead', 'Burn it. All of it, cleanly.'], ['hero', 'The roots first, in order, or it grows back.']], ok: [['fx', 'fire'], ['other', 'Look. Green, already.']], fx: 'fire'},
        words: 'The heart burned in clean fire with the Wealdkin, the grey line drawing back and green shoots coming.'},
      {id: 'firebreak', k: 'set', name: 'Greyhedge\'s firebreak', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', puzzle: 'roots', piece: 'firebreak',
        lines: {intro: [['lead', 'Greyhedge has cut the line already. We carry the fire along it.'], ['hero', 'Burn it back to the stockade, and not one tree past it.']], ok: [['fx', 'fire'], ['other', 'The grey edge is going back. You can see it go.']], fx: 'fire'},
        words: 'Clean fire carried along Greyhedge\'s firebreak with the villagers, the Blight\'s grey edge driven back from their stockade for good.'},
      {id: 'home', k: 'trek', name: 'Home by the open Greenway', map: 'woods', land: {terrain: 'wood', region: 'deepweald', flora: 'weald'}, country: 'weald', legs: 3,
        words: 'Home by the open Greenway, a Wealdkin runner promised to the guild from now on.'}],
    rewards: {trophy: 'The Grey Heart\'s ash, in a sealed jar', curio: 'A lantern of Larkspire', regard: ['larkspire', 'fernhythe'], regardK: 25, cult: -5, route: 'greenway', blight: true}},
  caravan: {name: 'The Lost Caravan', kind: 'side', built: true, grade: 7, level: 72, season: [8, 9, 10, 11],
    giver: {name: 'Sigrun Pell', role: 'of the furriers\' kin', place: 'hrimgard', look: 'tf_woman_b'}, from: 'hrimgard', to: 'hrimgard', fams: ['rimeborn', 'crag'], set: 'rimeice', master: 'hollowwind',
    where: {kind: 'icecave', set: 'rimeice', terrain: 'peaks', region: 'rimefields'}, rescuers: 'Ulf and his dogs', guide: {name: 'Ulf', look: 'tf_man_b'},
    say: 'Our sledges set out across the Rimefields for the northern shore a week ago. My brother drives the first. Nobody has heard a word since, and the snow has come down twice. Follow them. Please.',
    what: 'A winter journey by dog sledge and snowshoe across the Rimefields after a lost caravan of Hrimgard\'s furriers: the white plains, a whiteout, a frozen mere, the rime wood and the hollow under the ice.',
    kit: ['furs', 'food', 'rope', 'goggles', 'axes'],
    stages: [
      {id: 'onto', k: 'trek', name: 'Onto the Rimefields', map: 'road', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime', legs: 6,
        words: 'By hired dog sledge and snowshoes onto the white plains, the sun low all day.'},
      {id: 'herders', k: 'haven', name: 'Hearthwain\'s herders', map: 'road', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime',
        keeper: {name: 'Kalla Reindrover', look: 'tf_woman_b', what: 'of Hearthwain\'s herders, whose sledge-houses cross the plateau with the rime-deer'},
        words: 'Among Hearthwain\'s sledge-houses, the herders\' felt and smoke, and word that the caravan passed them going north.'},
      {id: 'deerrun', k: 'set', name: 'The deer run', map: 'road', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime', piece: 'deerrun',
        lines: {intro: [['hero', 'The ground\'s shaking. What is that?'], ['lead', 'The herd. Thousands of them. Get the sledges into the lee of the rocks.']], ok: [['other', 'They just kept coming. A river of antlers.'], ['fx', 'dust']], fx: 'dust'},
        words: 'The rime-deer running past in their thousands, the sledges held in the lee of the rocks until the plain was empty again.'},
      {id: 'trail', k: 'set', name: 'Reading the trail', map: 'road', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime', puzzle: 'cairns', piece: 'trail',
        lines: {intro: [['hero', 'Runner marks. Under the new snow.'], ['lead', 'Whiteout coming. Stay close enough to touch.']], ok: [['other', 'Dig in. We sleep in a trench tonight.'], ['fx', 'dust']], fx: 'dust'},
        words: 'The caravan\'s tracks found under new snow, a whiteout, and a night in a dug snow trench.'},
      {id: 'mere', k: 'haven', name: 'The frozen mere', map: 'road', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime',
        keeper: {name: 'Ulf', look: 'tf_man_b', what: 'the sledge driver, with the ice-fishers of the mere'},
        words: 'The ice-fishers\' huts on the frozen mere, and the northern lights overhead.'},
      {id: 'ice', k: 'set', name: 'The ice crossing', map: 'road', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime', puzzle: 'icecross', piece: 'ice',
        lines: {intro: [['lead', 'It\'s cracking. Spread out. One at a time.'], ['hero', 'Slow... slow...']], ok: [['other', 'Across. All of us.'], ['fx', 'rocks']], fx: 'rocks'},
        words: 'The mere\'s ice cracking in the morning, crossed one at a time.'},
      {id: 'farice', k: 'set', name: 'The mere\'s far reach', map: 'road', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime', puzzle: 'cairns', piece: 'farice',
        lines: {intro: [['lead', 'No shore in sight. Follow the fishers\' poles.'], ['hero', 'This one\'s fallen. The next is... there.']], ok: [['other', 'Land. I never thought I\'d be glad of rocks.'], ['fx', 'dust']], fx: 'dust'},
        words: 'The mere\'s far reach, wider than any lake, crossed pole to pole along the ice-fishers\' markers.'},
      {id: 'lightsring', k: 'haven', name: 'The Lights Ring', map: 'road', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime',
        keeper: null, words: 'A night inside the Lights Ring, the old stones standing in the snow and the northern lights hanging right over them.'},
      {id: 'rimewood', k: 'trek', name: 'The rime wood', map: 'woods', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime', legs: 4,
        words: 'Silent pines furred with frost, and wolves shadowing the Company.'},
      {id: 'barrows', k: 'deep', name: 'The Gaunt\'s barrows', floors: 3, country: 'rime', weather: 'frost', set: 'rimeice', where: {kind: 'icecave', terrain: 'peaks', region: 'rimefields'},
        words: 'The old barrows on the caravan\'s trail, where the Gaunt had dragged a sledge and its drivers down out of the light.'},
      {id: 'hollow', k: 'deep', name: 'The hollow under the ice', floors: 4, country: 'rime', weather: 'frost', set: 'rimeice', where: {kind: 'icecave', terrain: 'peaks', region: 'rimefields'},
        after: [['other', 'They\'re breathing. All of them.'], ['lead', 'Quietly. Lead them out without waking the cave.']], rescued: 'the caravan folk',
        words: 'The caves under the ice where the caravan folk were found in an ice-sleep, freed and led out.'},
      {id: 'wind', k: 'master', name: 'The Hollow Wind', floors: 1, country: 'rime', weather: 'frost', beast: 'hollowwind', set: 'rimeice', where: {kind: 'icecave', terrain: 'peaks', region: 'rimefields'},
        lair: {say: 'The gale rises out of the cave mouth, full of ice and voices{rem}. Stand and fight the Rimeborn\'s master, or run for the sledges with the rescued and leave it the snow.', in: 'Fight it in the gale.', back: 'Run for the sledges: nobody is left behind, but the Hollow Wind blows on.', fled: 'The Company runs for the sledges with the rescued; the Hollow Wind howls behind them.'},
        words: 'The Rimeborn\'s master, a whirl of ice and voices, fought in the gale.'},
      {id: 'gale', k: 'master', name: 'The Hollow Wind unbound', floors: 1, country: 'rime', weather: 'frost', beast: 'hollowwind', boss: {name: 'The Hollow Wind, unbound'}, set: 'rimeice', where: {kind: 'icecave', terrain: 'peaks', region: 'rimefields'},
        lair: {say: 'It is not finished. The wind tears loose of the cave and comes down on the open snow after them, bigger than before{rem}. Turn and fight it on the plain, or run for the sledges with the rescued and leave it the snow.', in: 'Turn and fight.', back: 'Run for the sledges: nobody is left behind, but the wind blows on.', fled: 'The Company runs for the sledges with the rescued. Nobody is left behind.', left: 'the Hollow Wind blowing loose over the plain'},
        words: 'The Hollow Wind unbound, broken loose of its cave and fought again on the open snow.'},
      {id: 'blizzard', k: 'trek', name: 'Home through the blizzard', map: 'road', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime', legs: 5,
        words: 'The survivors brought home through a blizzard on a rope line, nobody let go of, nobody lost.'},
      {id: 'run', k: 'trek', name: 'The long run home', map: 'road', land: {terrain: 'peaks', region: 'rimefields', flora: 'glacier'}, country: 'rime', legs: 2,
        words: 'A long sledge run home through the night with the rescued.'}],
    rewards: {trophy: 'A shard of the Hollow Wind', curio: 'A furrier\'s winter cloak', regard: ['hrimgard'], regardK: 12, joins: {name: 'Eir Pell', cls: 'cleric', from: 'hrimgard'}}},
  // N7 (R8): the two new northern epics of the north design, the Starfall and Beyond the Hoarfast
  starfall: {name: 'The Starfall', kind: 'side', built: true, grade: 7, level: 76, season: null, when: g => greatStarSince(g, dayNo(g), 28) != null,
    giver: {name: 'Ottilie Brack', role: 'the claim-reeve', place: 'starfall', look: 'tf_woman_c'}, from: 'starfall', to: 'starfall', fams: ['shard', 'construct', 'aurora'], set: 'crater', master: 'starheart',
    where: {kind: 'crater', set: 'crater', terrain: 'ash', region: 'shatter'}, rescuers: 'the star-readers of the Starwatch', guide: {name: 'Ottilie Brack', look: 'tf_woman_c'},
    say: 'You saw it come down. Everyone did. Every guild in the north will be on the glass plain by morning, and every claim jumper with a shovel. The guild that reaches the heart of it first keeps it. I would rather that were you.',
    what: 'A race across the Shatter\'s glass plains to where a great star came down: the claim jumpers and rival guilds, a crackling storm, the singing plates, the crater\'s walls and the Deep Strike down into the Mattock Kings\' lowest halls, where the star\'s burning heart lies.',
    kit: ['food', 'rope', 'goggles', 'lantern'],
    stages: [
      {id: 'sky', k: 'set', name: 'The star falling', map: 'road', land: {terrain: 'ash', region: 'shatter'}, country: 'ash', piece: 'sky',
        lines: {intro: [['other', 'Look up. Look up!'], ['hero', 'It\'s coming down. It\'s coming down on the Shatter.']], ok: [['fx', 'fire'], ['lead', 'Every soul in the north saw that. Packs on. Now.']]},
        words: 'The great star falling over the boomtown in the dark, the whole sky white for a breath, and the bells of Starfall ringing.'},
      {id: 'rush', k: 'trek', name: 'The rush', map: 'road', land: {terrain: 'ash', region: 'shatter'}, country: 'ash', legs: 4,
        words: 'Out of Starfall with the whole town racing, carts and runners and claim stakes, the glass crunching underfoot.'},
      {id: 'dugout', k: 'haven', name: 'The prospector\'s dugout', map: 'road', land: {terrain: 'ash', region: 'shatter'}, country: 'ash',
        keeper: {name: 'Gammer Flint', look: 'tf_woman_d', what: 'an old prospector who has watched forty stars come down and never reached one first'},
        fight: {foes: [{kind: 'looter', n: 4, at: 'north'}], lines: [['hero', 'Lanterns on the ridge. Coming straight for the dugout.'], ['lead', 'Claim jumpers. Out and meet them.']]},
        words: 'Old Gammer Flint\'s dugout in the glass, and the claim jumpers who came for it in the night.'},
      {id: 'plain', k: 'trek', name: 'The glass plains', map: 'road', land: {terrain: 'ash', region: 'shatter'}, country: 'ash', legs: 4,
        words: 'Across the glass plains, red plates thrust up through the black, a rival guild\'s banners never far behind.'},
      {id: 'storm', k: 'set', name: 'The crackling storm', map: 'road', land: {terrain: 'ash', region: 'shatter'}, country: 'ash', puzzle: 'cairns', piece: 'storm',
        lines: {intro: [['lead', 'Down. Off the high glass. Nothing metal above your heads.'], ['hero', 'The plates are humming. Feel it in your teeth.']], ok: [['fx', 'fire'], ['other', 'It struck where we were standing.']], fx: 'fire'},
        words: 'A storm that crackled blue along the plates, crossed low in the gullies with every blade sheathed.'},
      {id: 'starwatch', k: 'haven', name: 'The Starwatch', map: 'road', land: {terrain: 'ash', region: 'shatter'}, country: 'ash',
        keeper: {name: 'Reader Aurel', look: 'tf_elder', what: 'of the star-readers, who chart where each star will fall and pay for its pieces'},
        words: 'The star-readers\' tower on the plain, their charts of the falling stars, and a bed out of the glass wind.'},
      {id: 'plates', k: 'set', name: 'The singing plates', map: 'road', land: {terrain: 'ash', region: 'shatter'}, country: 'ash', puzzle: 'singing', piece: 'plates',
        lines: {intro: [['hero', 'They\'re singing. Every plate a different note.'], ['lead', 'Readers say the way through is where they sing together.']], ok: [['other', 'There. One note, all the way down.'], ['fx', 'candle']], fx: 'candle'},
        words: 'The field of upthrust plates singing in the wind, followed note by note to the crater\'s rim.'},
      {id: 'rival', k: 'set', name: 'The rival claim', map: 'road', land: {terrain: 'ash', region: 'shatter'}, country: 'ash', piece: 'rival',
        lines: {intro: [['other', 'Banners on the rim. Somebody\'s staked it already.'], ['lead', 'They staked the rim. Nobody\'s staked the heart.']], ok: [['hero', 'They\'re digging the wrong side.'], ['lead', 'Let them. Down.']]},
        words: 'A rival guild\'s banners on the crater\'s rim, their stakes in the wrong side of it, and the Company going on past them.'},
      {id: 'walls', k: 'deep', name: 'The crater\'s walls', floors: 4, country: 'ash', weather: null, set: 'crater', where: {kind: 'crater', terrain: 'ash', region: 'shatter'},
        words: 'Down the crater\'s glassed walls, the shards there already grown into walking things.'},
      {id: 'rimcamp', k: 'haven', name: 'The ledge camp', map: 'road', land: {terrain: 'ash', region: 'shatter'}, country: 'ash',
        keeper: null, words: 'A ledge halfway down the crater, the glow from below lighting their faces all night.'},
      {id: 'strike', k: 'deep', name: 'The Deep Strike', floors: 4, country: 'under', weather: 'draft', set: 'crater', where: {kind: 'crater', terrain: 'ash', region: 'shatter'},
        words: 'The Deep Strike, the shaft the star punched down through the rock, followed into the dark.'},
      {id: 'lowest', k: 'deep', name: 'The Mattock Kings\' lowest halls', floors: 3, country: 'under', weather: 'draft', set: 'karrow', where: {kind: 'karrow', terrain: 'peaks', region: 'shatter'},
        words: 'The lowest halls of the Mattock Kings, broken open by the star, their skyiron veins glowing for the first time in an age.'},
      {id: 'heart', k: 'master', name: 'The Star\'s Heart', floors: 1, country: 'under', weather: 'draft', boss: {fam: 'shard', name: 'The Star\'s Heart'}, set: 'crater', where: {kind: 'crater', terrain: 'ash', region: 'shatter'},
        lair: {say: 'The heat comes up the shaft in waves. Below, the star\'s core is still burning, and the glass around it is getting up{rem}. Go down and take the heart, or climb out and leave it to the next guild.', in: 'Down to the heart.', back: 'Climb out: nobody is left behind, but the heart is somebody else\'s.', fled: 'The Company climbs back up the Deep Strike out of the heat. Nobody is left behind.', left: 'the star\'s heart left burning in the deep'},
        words: 'The burning core that came down, fought where it lay in the Mattock Kings\' lowest hall.'},
      {id: 'lump', k: 'set', name: 'The true lump', map: 'gallery', land: {terrain: 'under', region: 'shatter', open: false}, country: 'under', puzzle: 'levers', piece: 'lump',
        lines: {intro: [['hero', 'Under the ash. Is that... it\'s still warm.'], ['lead', 'One true lump of skyiron. Lever it out whole.']], ok: [['fx', 'fire'], ['other', 'Heavier than it looks. Much heavier.']], fx: 'rocks'},
        words: 'One true lump of skyiron levered whole out of the cooling ash where the heart had lain.'},
      {id: 'back', k: 'trek', name: 'Back to the boomtown', map: 'road', land: {terrain: 'ash', region: 'shatter'}, country: 'ash', legs: 4,
        words: 'Back across the glass to Starfall with the lump on a sledge, the whole town turning out to see it.'}],
    rewards: {trophy: 'The Star\'s Heart, cooled to glass', curio: 'A shard of the great star', mat: 'skyiron', regard: ['starfall', 'starwatch'], regardK: 14}},
  hoarfast: {name: 'Beyond the Hoarfast', kind: 'side', built: true, grade: 9, level: 90, season: [10],
    giver: {name: 'Jarl Hroa', role: 'of Frostwold\'s hold', place: 'frostwold', look: 'tf_man_b'}, from: 'frostwold', to: 'frostwold', fams: ['gaunt', 'aurora', 'rimeborn'], set: 'icecity', master: 'crownedlight',
    where: {kind: 'icecity', set: 'icecity', terrain: 'peaks', region: 'hoarfast'}, rescuers: 'Frostwold\'s dog-drivers', guide: {name: 'Sif Hroasdottir', look: 'tf_woman_b'},
    say: 'Every Deepwinter the lights come lower over the sheet, and every Deepwinter something comes back from the north with them. This year it took the dog-drivers from the far shielings. My daughter will drive you. Go to the World\'s Edge and end it.',
    what: 'The longest road in the north: by dog-sled out over the ice sheet in the Long Night, under lights that come down, to the Rime-sealed City and the Gaunt\'s Hungerhowe, and on to the World\'s Edge where the Crowned Light holds court.',
    kit: ['furs', 'food', 'lantern', 'rope', 'goggles', 'axes'],
    stages: [
      {id: 'vigil', k: 'set', name: 'The hold\'s vigil', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', piece: 'vigil',
        lines: {intro: [['lead', 'The whole hold keeps the vigil with us tonight.'], ['hero', 'Every lamp in Frostwold lit, and nobody saying a word.']], ok: [['fx', 'candle'], ['other', 'They\'ll keep them lit until we come back.']]},
        words: 'Frostwold\'s vigil in the Long Night, every lamp in the hold lit for the Company going out.'},
      {id: 'sheet', k: 'trek', name: 'Onto the ice sheet', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', legs: 7,
        words: 'Out by dog-sled onto the ice sheet in the dark, Sif calling the dogs and the lights overhead.'},
      {id: 'whalebone', k: 'haven', name: 'The whalebone shelter', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime',
        keeper: {name: 'Sif Hroasdottir', look: 'tf_woman_b', what: 'the jarl\'s daughter, who drives the dogs and keeps the shelter\'s stove'},
        words: 'A shelter built of whale ribs and snow blocks, the dogs curled against its walls.'},
      {id: 'lights', k: 'set', name: 'The lights coming down', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', piece: 'lights',
        lines: {intro: [['hero', 'The lights. They\'re lower than the hills.'], ['lead', 'Don\'t look at them. Look at the sled in front.']], ok: [['other', 'They went back up. I swear one of them looked at me.'], ['fx', 'candle']]},
        words: 'The northern lights coming down over the sheet until they hung among the sleds, and going back up again.'},
      {id: 'cracking', k: 'set', name: 'The sheet cracking', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', puzzle: 'icecross', piece: 'cracking',
        lines: {intro: [['lead', 'Hear that? The sheet\'s opening.'], ['hero', 'Sleds apart. Run for the old ice!']], ok: [['fx', 'rocks'], ['other', 'It opened right behind the last sled.']], fx: 'rocks'},
        words: 'The ice sheet cracking open around them, the sleds run apart across the old ice as black water came up.'},
      {id: 'north', k: 'trek', name: 'Further north', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', legs: 7,
        words: 'Further north than any map, the stars wheeling low and nothing on the ice but their own tracks.'},
      {id: 'runestone', k: 'haven', name: 'The rune-carvers\' last stone', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime',
        keeper: null, words: 'The last stone the rune-carvers raised, its letters warning the reader to turn back, and a camp in its lee.'},
      {id: 'cityouter', k: 'deep', name: 'The Rime-sealed City', floors: 5, country: 'rime', weather: 'frost', set: 'icecity', where: {kind: 'icecity', terrain: 'peaks', region: 'hoarfast'},
        words: 'The outer streets of the city under the ice, its people frozen where they stood.'},
      {id: 'citystair', k: 'set', name: 'The city\'s stair', map: 'gallery', land: {terrain: 'under', region: 'hoarfast', open: false}, country: 'rime', puzzle: 'runes', piece: 'citystair',
        lines: {intro: [['hero', 'Writing on every step. The same word, over and over.'], ['lead', 'Read it. Then we go down.']], ok: [['other', 'It means "remember". They wanted somebody to remember them.'], ['fx', 'dust']], fx: 'dust'},
        words: 'The great stair down into the city\'s heart, every step carved with the same old word.'},
      {id: 'cityinner', k: 'deep', name: 'The city\'s heart', floors: 5, country: 'rime', weather: 'frost', set: 'icecity', where: {kind: 'icecity', terrain: 'peaks', region: 'hoarfast'},
        words: 'The heart of the Rime-sealed City, its halls of blue ice and the lights moving inside the walls.'},
      {id: 'citycrown', k: 'deep', name: 'The city\'s crown', floors: 4, country: 'rime', weather: 'frost', set: 'icecity', where: {kind: 'icecity', terrain: 'peaks', region: 'hoarfast'},
        words: 'The crown of the Rime-sealed City, its throne hall lit from inside the ice, and the way out of it to the north.'},
      {id: 'hungerhowe', k: 'deep', name: 'The Hungerhowe', floors: 4, country: 'rime', weather: 'frost', set: 'shiphowe', where: {kind: 'shiphowe', terrain: 'peaks', region: 'hoarfast'},
        words: 'The Gaunt\'s own howe under the tundra, where the starved dead of the Long Night lie waiting to be fed.'},
      {id: 'jarl', k: 'master', name: 'The Hollow Jarl', floors: 1, country: 'rime', weather: 'frost', boss: {fam: 'gaunt', name: 'The Hollow Jarl'}, set: 'shiphowe', where: {kind: 'shiphowe', terrain: 'peaks', region: 'hoarfast'},
        lair: {say: 'In the deepest chamber a long-dead jarl sits his ship, and the warmth is going out of the air toward him{rem}. Face the Hollow Jarl, or climb out and leave him his hunger.', in: 'Face the Hollow Jarl.', back: 'Climb out: nobody is left behind, but the Jarl stays hungry.', fled: 'The Company climbs out of the howe with the cold at its back. Nobody is left behind.', left: 'the Hollow Jarl left on his ship'},
        words: 'The Hollow Jarl, fought in his ship under the howe as the warmth drained out of the air.'},
      {id: 'frozenship', k: 'haven', name: 'The ship in the ice', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime',
        keeper: null, words: 'A ship frozen into the ice sheet a hundred years ago, its hold dry and its stove still able to burn.'},
      {id: 'floes', k: 'trek', name: 'Across the floes', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', legs: 5,
        words: 'Across the broken floes where the sheet meets the open sea, the dogs leaping the gaps.'},
      {id: 'edgeclimb', k: 'set', name: 'The ice cliff', map: 'pass', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', puzzle: 'snowbridge', piece: 'edgeclimb',
        lines: {intro: [['lead', 'The World\'s Edge is at the top of that.'], ['hero', 'Axes. Rope. And nobody looks behind them.']], ok: [['other', 'Up. Over the lip.'], ['fx', 'rocks']], fx: 'rocks'},
        words: 'The ice cliff up to the World\'s Edge, climbed with axes in the dark.'},
      {id: 'edge', k: 'trek', name: 'The World\'s Edge', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', legs: 3,
        words: 'Along the World\'s Edge, the ice ending in a cliff over a sea of black water, and the lights brightest of all ahead.'},
      {id: 'crowned', k: 'master', name: 'The Crowned Light', floors: 2, country: 'rime', weather: 'frost', boss: {fam: 'aurora', name: 'The Crowned Light'}, set: 'lightsring', where: {kind: 'lightsring', terrain: 'peaks', region: 'hoarfast'},
        lair: {say: 'At the World\'s Edge the lights come all the way down and take a shape, crowned and burning cold, and its court with it{rem}. Face the Crowned Light, or turn for home and leave the north its winters.', in: 'Face the Crowned Light.', back: 'Turn for home: nobody is left behind, but the lights will come down again.', fled: 'The Company turns its back on the World\'s Edge and runs for the sleds. Nobody is left behind.', left: 'the Crowned Light still holding court at the World\'s Edge'},
        words: 'The Crowned Light, the lights come down to the ice in a shape, fought at the World\'s Edge.'},
      {id: 'longnight', k: 'trek', name: 'Home through the Long Night', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', legs: 7,
        words: 'Home across the sheet through the Long Night, the lights quiet overhead for the first time.'},
      {id: 'homecoming', k: 'set', name: 'Frostwold\'s lamps', map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', piece: 'homecoming',
        lines: {intro: [['other', 'Lamps. On the horizon. Every one of them still lit.'], ['lead', 'They kept the vigil the whole time.']], ok: [['fx', 'candle'], ['hero', 'Home. Or near enough.']]},
        words: 'The lamps of Frostwold seen across the sheet, kept lit every night of the Long Night until the Company came home.'}],
    rewards: {trophy: 'A shard of the Crowned Light', curio: 'A rune-carver\'s warning stone', regard: ['frostwold'], regardK: 16}},
  // E7 (iq-m5-219): the story's epics, added on top of Acts III to V (7B), each offered when its act reaches it (sim/arcs.js EPS)
  // (pitched to arrival, iq-m5-274, the user: each at the grade and level of its act's last dungeon, the Slag Kings' VI 66, the Ashen Court's VII 72, the Crypt of Ash's VIII 88; they had been set at the act's opening grade, IV 34, V 46, VII 78, and the Company came to them twenty to thirty levels over)
  ninth: {name: 'The Ninth Level', kind: 'story', act: 3, built: true, grade: 6, level: 66, season: null, from: 'cinderhold', to: 'cinderhold', fams: ['lightless', 'demon'], set: 'karrow',
    giver: {name: 'Hask Ember', role: 'an old miner', place: 'cinderhold', look: 'tf_man_d'}, where: {kind: 'karrow', set: 'karrow', terrain: 'ash', region: 'cinder'}, rescuers: 'Hask Ember and the cage-men',
    say: 'Past the ninth level the lads won\'t go. The wind comes up warm, and the rock down there is warm as a body. I\'ll work the cage for you. I want to know what\'s growing.',
    what: 'Down Cinderhold\'s pithead in the cage lift past the levels the miners refuse, into the warm wind\'s galleries where they break into the eastern edge of Karrowdeep, and the Hollow growing in the rock.',
    kit: ['lantern', 'oil', 'food', 'rope'],
    stages: [
      {id: 'cage', k: 'set', name: 'The cage lift', map: 'gallery', land: {terrain: 'ash', region: 'cinder', open: false}, country: 'under', puzzle: 'cagelift', piece: 'cage',
        lines: {intro: [['lead', 'Hask works the cage. Hold on.'], ['hero', 'Ninth level. Tenth. It\'s getting warm.']], ok: [['fx', 'dust'], ['other', 'Feel that wind.']], fx: 'dust'},
        words: 'Down past the levels the miners refuse, in Hask Ember\'s cage lift.'},
      {id: 'galleries', k: 'deep', name: 'The warm wind\'s galleries', floors: 3, country: 'under', weather: 'draft', relight: .25, set: 'karrow', where: {kind: 'karrow', terrain: 'ash', region: 'cinder'},
        words: 'The warm wind\'s galleries, breaking through into the eastern edge of Karrowdeep.'},
      {id: 'oldlevels', k: 'set', name: 'The abandoned levels', map: 'gallery', land: {terrain: 'ash', region: 'cinder', open: false}, country: 'under', puzzle: 'lampscript', piece: 'oldlevels',
        lines: {intro: [['hero', 'Somebody wrote on these walls. In soot.'], ['lead', 'Miners\' marks. Read them, they knew the way.']], ok: [['other', 'This way. They marked the safe drift.'], ['fx', 'dust']], fx: 'dust'},
        words: 'Through the abandoned levels by the miners\' soot marks, along the one safe drift.'},
      {id: 'camp9', k: 'haven', name: 'The miners\' last camp', map: 'gallery', land: {terrain: 'ash', region: 'cinder', open: false}, country: 'under',
        keeper: {name: 'Hask Ember', look: 'tf_man_d', what: 'the old miner, who keeps the last camp below the ninth level'},
        words: 'The miners\' last camp below the ninth level, where Hask kept a fire going.'},
      {id: 'warm', k: 'set', name: 'Where the rock is warm', map: 'gallery', land: {terrain: 'ash', region: 'cinder', open: true}, country: 'under', puzzle: 'relight', piece: 'warm',
        lines: {intro: [['hero', 'The rock\'s warm as skin.'], ['lead', 'Light the old lamps. I want to see it.']], ok: [['fx', 'candle'], ['other', 'It\'s growing. The Hollow. You can see it.']], fx: 'candle'},
        words: 'The old lamps lit where the rock is warm as skin, and the Hollow seen growing in it.'},
      {id: 'roots', k: 'deep', name: 'The Hollow\'s roots', floors: 1, country: 'under', weather: 'draft', relight: .2, set: 'karrow', where: {kind: 'karrow', terrain: 'ash', region: 'cinder'},
        words: 'Down among the Hollow\'s roots, where the warm rock is soft as wax and things move inside it.'},
      {id: 'ledge', k: 'haven', name: 'The cage-men\'s ledge', map: 'gallery', land: {terrain: 'ash', region: 'cinder', open: false}, country: 'under',
        keeper: {name: 'Corran Slate', look: 'tf_man_b', what: 'a cage-man who came down to see the warm rock for himself and stayed to keep a ledge for whoever came after'},
        words: 'A rest on the cage-men\'s ledge, Corran Slate brewing something black and bitter over a lamp.'},
      {id: 'emberstair', k: 'master', name: 'The Ember Stair', floors: 2, country: 'under', weather: 'draft', boss: {fam: 'demon', name: 'The Hollow\'s Warden'}, set: 'karrow', where: {kind: 'karrow', terrain: 'ash', region: 'cinder'},
        lair: {say: 'At the foot of the ember stair something that is not a miner stands guard over the warm dark{rem}. Go down and face it, or go back to the cage while there is still a cage to go back to.', in: 'Down the ember stair.', back: 'Back to the cage: nobody is left behind, but the Hollow keeps its warden.', fled: 'The Company goes back up to the cage; the warden keeps the ember stair.'},
        words: 'Down the ember stair to the warden of the Hollow.'},
      {id: 'up', k: 'trek', name: 'Back up the shaft', map: 'gallery', land: {terrain: 'ash', region: 'cinder', open: false}, country: 'under', legs: 2,
        words: 'Back up the shaft in the cage, into Cinderhold\'s smoke.'}],
    rewards: {trophy: 'A shard of the warm stone', regard: ['cinderhold'], regardK: 8}},
  causeway: {name: 'The White Causeway', kind: 'story', act: 4, built: true, grade: 7, level: 72, season: null, from: 'reedmarsh', to: 'reedmarsh', fams: ['blight', 'drowned'], set: 'weald',
    giver: {name: 'Mother Teal', role: 'the tally-keeper', place: 'reedmarsh', look: 'tf_elder'}, where: {kind: 'weald', set: 'weald', terrain: 'marsh', region: 'gloamfen'}, rescuers: 'the stilt-folk\'s boatmen',
    say: 'The black knot is for Oswin, and the court remembers it. Take a flat-boat into the drowned wood and walk the white causeway west. There is one who lives at the end of it who knows the truth. Ask her.',
    what: 'By flat-boat from Reedmarsh into a drowned wood of alder and black water, then the long walk west along the white causeway in the mist, to a Wealdkin exile who knows what the Ashen Court once was.',
    kit: ['food', 'rope', 'lantern'],
    stages: [
      {id: 'flatboat', k: 'trek', name: 'Into the drowned wood', map: 'fen', land: {terrain: 'marsh', region: 'gloamfen'}, country: 'marsh', legs: 3,
        words: 'By flat-boat from Reedmarsh into the drowned wood of alder and black water.'},
      {id: 'causeway', k: 'trek', name: 'The white causeway', map: 'road', land: {terrain: 'marsh', region: 'gloamfen'}, country: 'marsh', legs: 4,
        words: 'The long walk west along the white causeway in the mist.'},
      {id: 'stilts', k: 'haven', name: 'The last stilt village', map: 'fen', land: {terrain: 'marsh', region: 'gloamfen'}, country: 'marsh',
        keeper: {name: 'Old Wick', look: 'tf_elder', what: 'the headman of the last stilt village on the causeway, who has never once gone further west'},
        words: 'A night in the last stilt village, the reed houses creaking over the black water.'},
      {id: 'shrine', k: 'set', name: 'The drowned shrine', map: 'fen', land: {terrain: 'marsh', region: 'gloamfen'}, country: 'marsh', puzzle: 'lightwell', piece: 'shrine',
        lines: {intro: [['hero', 'A shrine. Half under the water.'], ['lead', 'Turn the old mirrors. Let the light in.']], ok: [['fx', 'candle'], ['other', 'The causeway goes on past it. White as bone.']], fx: 'candle'},
        words: 'The drowned shrine on the causeway, its old mirrors turned until the light came in.'},
      {id: 'hut', k: 'haven', name: 'The exile\'s hut', map: 'fen', land: {terrain: 'marsh', region: 'gloamfen'}, country: 'marsh',
        keeper: {name: 'Sorrel', look: 'tf_woman_a', what: 'a Wealdkin exile in a hermit\'s hut, who knows the truth of the Ashen Court'},
        words: 'The Wealdkin exile\'s hut, where Sorrel told the truth: the Ashen Court was once a Wealdkin court, withered by Oswin\'s pact.'},
      {id: 'gardens', k: 'set', name: 'The court\'s grey gardens', map: 'woods', land: {terrain: 'marsh', region: 'gloamfen'}, country: 'marsh', puzzle: 'roots', piece: 'gardens',
        lines: {intro: [['hero', 'Gardens. Grey, all of them.'], ['lead', 'Cut the dead roots in order. Sorrel said so.']], ok: [['other', 'The way opens.'], ['fx', 'leaves']], fx: 'leaves'},
        words: 'The court\'s grey gardens, their dead roots cut in order.'},
      {id: 'cellars', k: 'deep', name: 'The court\'s root-cellars', floors: 1, country: 'marsh', weather: 'flood', set: 'weald', where: {kind: 'weald', terrain: 'marsh', region: 'gloamfen'},
        words: 'Down through the court\'s flooded root-cellars, where its grey stores still lie in their jars.'},
      {id: 'alder', k: 'deep', name: 'The drowned alder halls', floors: 3, country: 'marsh', weather: 'flood', set: 'weald', where: {kind: 'weald', terrain: 'marsh', region: 'gloamfen'},
        words: 'The drowned halls under the alders, where the old court\'s servants still walk.'},
      {id: 'gardener', k: 'master', name: 'The Withered Gardener', floors: 1, country: 'marsh', boss: {fam: 'blight', name: 'The Withered Gardener'}, set: 'weald', where: {kind: 'weald', terrain: 'marsh', region: 'gloamfen'},
        lair: {say: 'In the heart of the grey gardens the court\'s old gardener still tends what the pact withered, and it turns towards the Company{rem}. Go in and end it, or go back along the causeway.', in: 'End it.', back: 'Back along the causeway: nobody is left behind, but the gardener tends on.', fled: 'The Company goes back along the causeway; the Withered Gardener tends its grey gardens.'},
        words: 'The Withered Gardener, ended among its grey roses.'},
      {id: 'back', k: 'trek', name: 'Back along the causeway', map: 'road', land: {terrain: 'marsh', region: 'gloamfen'}, country: 'marsh', legs: 2,
        words: 'Back along the causeway and by flat-boat to Reedmarsh.'}],
    rewards: {trophy: 'A white stone of the causeway', regard: ['reedmarsh'], regardK: 10}},
  ashgate: {name: 'The Road to Ashgate', kind: 'story', act: 5, built: true, grade: 8, level: 88, season: null, from: 'hrimgard', to: 'hrimgard', fams: ['rimeborn', 'undead'], set: 'rimeice', allies: true,
    giver: {name: 'Jarl Halvard', role: 'the hold\'s lord', place: 'hrimgard', look: 'tf_noble_m'}, where: {kind: 'icecave', set: 'rimeice', terrain: 'peaks', region: 'frostspine'}, rescuers: 'the allied guilds',
    say: 'The guilds that swore to stand with you are here, eating me out of my hall. Good. The high pass by Wolfsgate is deep in snow and the garrison has not answered since the turn of the year. March over it together, and the way to the Ashgate is yours.',
    what: 'A march with the allied guilds from Hrimgard over the high pass by Wolfsgate in deep snow, past the garrison frozen at its posts, and down across the snowfields to the Ashgate, where the allies hold the door.',
    kit: ['furs', 'food', 'rope', 'axes', 'goggles'],
    stages: [
      {id: 'pass', k: 'trek', name: 'Over the high pass', map: 'pass', land: {terrain: 'peaks', region: 'frostspine'}, country: 'snow', legs: 4,
        words: 'Over the high pass by Wolfsgate in deep snow, the allied guilds marching with the Company.'},
      {id: 'garrison', k: 'set', name: 'The frozen garrison', map: 'pass', land: {terrain: 'peaks', region: 'frostspine'}, country: 'snow', puzzle: 'icecross', piece: 'garrison',
        lines: {intro: [['hero', 'They\'re still at their posts. Frozen.'], ['lead', 'Leave them be. The gate first.']], ok: [['fx', 'dust'], ['other', 'Rest easy, all of you.']], fx: 'dust'},
        words: 'Past the Wolfsgate garrison, frozen at its posts.'},
      {id: 'barracks', k: 'deep', name: 'The frozen barracks', floors: 2, country: 'snow', weather: 'frost', set: 'rimeice', where: {kind: 'icecave', terrain: 'peaks', region: 'frostspine'},
        words: 'Through the frozen barracks of the Wolfsgate garrison, where something walks between the rows of cots.'},
      {id: 'watch', k: 'haven', name: 'The garrison\'s watch-house', map: 'pass', land: {terrain: 'peaks', region: 'frostspine'}, country: 'snow', keeper: null,
        words: 'A night in the garrison\'s watch-house with the allied guilds round one fire.'},
      {id: 'avalanche', k: 'set', name: 'The avalanche track', map: 'pass', land: {terrain: 'peaks', region: 'frostspine'}, country: 'snow', puzzle: 'snowbridge', piece: 'avalanche',
        lines: {intro: [['hero', 'The slope above us has gone. The track with it.'], ['lead', 'Rope up. Test every step. The allies follow our line.']], ok: [['fx', 'dust'], ['other', 'Across. Every guild across.']], fx: 'dust'},
        words: 'Across the avalanche track, roped together, the allied guilds following the Company\'s line.'},
      {id: 'allycamp', k: 'haven', name: 'The allies\' camp under the cornice', map: 'pass', land: {terrain: 'peaks', region: 'frostspine'}, country: 'snow', keeper: null,
        words: 'The allied guilds\' camp under the cornice, their banners frozen stiff in the wind.'},
      {id: 'wolfdeep', k: 'deep', name: 'The deeps under Wolfsgate', floors: 4, country: 'snow', weather: 'frost', set: 'rimeice', where: {kind: 'icecave', terrain: 'peaks', region: 'frostspine'},
        words: 'The ice deeps under Wolfsgate, where the garrison\'s dead and the Rimeborn hold the way.'},
      {id: 'warden', k: 'master', name: 'The Frost Warden', floors: 1, country: 'snow', weather: 'frost', boss: {fam: 'undead', name: 'The Frost Warden'}, set: 'rimeice', where: {kind: 'icecave', terrain: 'peaks', region: 'frostspine'},
        lair: {say: 'The garrison\'s captain stands at the last gate of the pass, dead these many months and still on guard{rem}. Go through him, or fall back to the watch-house with the allies.', in: 'Go through.', back: 'Back to the watch-house: nobody is left behind, but the pass stays shut.', fled: 'The Company and its allies fall back to the watch-house; the Frost Warden keeps the gate.'},
        words: 'The Frost Warden, the garrison\'s dead captain, put to rest at the last gate.'},
      {id: 'snowfields', k: 'trek', name: 'Down to the Ashgate', map: 'road', land: {terrain: 'peaks', region: 'frostspine'}, country: 'rime', legs: 3,
        words: 'Down across the snowfields to the Ashgate, the allies with the Company.'},
      {id: 'door', k: 'set', name: 'The allies hold the door', map: 'pass', land: {terrain: 'ash', region: 'frostspine'}, country: 'ash', piece: 'hold',
        lines: {intro: [['lead', 'This is where we part. Hold the door.'], ['hero', 'They will. Look at them.']], ok: [['other', 'The way down is ours.'], ['fx', 'ash']], fx: 'ash'},
        words: 'At the Ashgate the allied guilds took the door, and the way down to the Ash King lay open.'}],
    rewards: {trophy: 'The Frost Warden\'s horn', regard: ['hrimgard'], regardK: 10, allies: 6}}};
export const epicById = id => EPICS[id] || null;
export const EPIC_IDS = Object.keys(EPICS);
const STAGE_WORD = {trek: 'TREK', set: 'SET PIECE', deep: 'THE DEEP', haven: 'HAVEN', master: 'MASTER'};
export const stageWord = k => STAGE_WORD[k] || '';

/* ------------------------------------------------------------------ state */
export function fixEpics(g){ const R = g.realm || (g.realm = {}); const E = R.epics || (R.epics = {}); if (OWN.fill && !OWN.busy){ OWN.busy = true; try { OWN.fill(g); } finally { OWN.busy = false; } } if (CLIMB.fill && !CLIMB.busy && R.epics){ CLIMB.busy = true; try { CLIMB.fill(g); } finally { CLIMB.busy = false; } } if (LEGEND.fill && !LEGEND.busy){ LEGEND.busy = true; try { LEGEND.fill(g); } finally { LEGEND.busy = false; } }      /* (the legendary dungeons, sim/legend.js) */
  for (const [k, v] of Object.entries({on: null, done: {}, walked: {}, reached: {}, left: {}, ask: null, said: {}, go: null, lit: {}, kit: {}})) if (E[k] === undefined) E[k] = v; return E; }
export const epicOn = g => { const E = g && g.realm && g.realm.epics; if (E && E.on && !E.on.grown) regrow(E.on); return E && E.on ? E.on : null; };
/* N6 (R8): the northern epics doubled. A stage on one way only (way: [the stage where it was chosen, the choice]) is
   skipped on the other; an epic begun before they grew keeps its place by its stage's id (STAGES_WAS, the lists before) */
const offWay = (P, O) => { const S = P.stages[O.si]; return !!(S && S.way && (O.chose || {})[S.way[0]] !== S.way[1]); };
const STAGES_WAS = {ninth: ['cage', 'galleries', 'camp9', 'warm', 'emberstair', 'up'], causeway: ['flatboat', 'causeway', 'hut', 'gardens', 'alder', 'gardener', 'back'],
  ashgate: ['pass', 'garrison', 'watch', 'wolfdeep', 'warden', 'snowfields', 'door'],
  karrow: ['weststair', 'door', 'lamproad', 'lamproom', 'pillars', 'brood', 'drowned', 'hammer', 'gnawer', 'eastgate'],
  bell: ['cragup', 'shielings', 'stair', 'icefall', 'stormhut', 'hermitage', 'ridge', 'bell', 'sled'],
  greenway: ['wealdedge', 'greenway', 'glade', 'paths', 'larkspire', 'greyrood', 'heart', 'burn', 'home'],
  caravan: ['onto', 'trail', 'mere', 'ice', 'rimewood', 'hollow', 'wind', 'run']};
function regrow(O){ O.grown = 1; const was = STAGES_WAS[O.id], P = EPICS[O.id]; if (!was || !P) return;
  const at = i => i == null || i < 0 ? i : Math.max(0, P.stages.findIndex(S => S.id === was[Math.min(i, was.length - 1)]));
  O.si = at(O.si); if (O.haven != null) O.haven = at(O.haven); if (O.afterWipe != null) O.afterWipe = at(O.afterWipe);
  if (O.remember){ const R = {}; for (const [k, v] of Object.entries(O.remember)) R[at(+k)] = v; O.remember = R; }
  O.chose = Object.assign({pillars: 'lamp', shielings: 'stair'}, O.chose); }      // (the way they were already on)
/* the whole game waits while the Company is on an epic and the player is away (1A): main.js counts no time away */
/* a climb of the Unending holds only itself while you are away; the realm goes on (finale design U5 A, main.js beginAway) */
/* a climb of the Unending never holds the game: an absence ends its stint (main.js beginAway marks it, epicStep takes the
   lift down at the next point between floors, the user's word of 1 Dec: "heroes go and do other dungeons while away") */
export const isClimb = g => { const O = epicOn(g); return !!O && !!EPICS[O.id] && EPICS[O.id].kind === 'climb'; };
/* the rules a journey of another kind brings (the Unending's climbs, the legendary dungeons), or null for an epic proper */
const hookOf = P => !P ? null : P.kind === 'climb' ? CLIMB : P.kind === 'legend' ? LEGEND : null;
export const isLegend = g => { const O = epicOn(g); return !!O && !!EPICS[O.id] && EPICS[O.id].kind === 'legend'; };
export const epicHolds = g => !!epicOn(g) && !isClimb(g) && !isLegend(g);
export function climbAwayStart(g){ const O = epicOn(g); if (O && isClimb(g)) O.awayLeave = true; if (O && isLegend(g)) O.awayHold = true; }      /* (a legendary dungeon: they wait between two floors while you are away, and the realm goes on) */
export function climbAwayEnd(g){ const O = epicOn(g); if (O){ delete O.awayLeave; delete O.awayHold; } }
const hourOf = g => Math.floor((g.clock || 0) / HOUR);
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
const members = g => ((g.company || {}).members || []).filter(n => g.heroes[n]);
const coLevel = g => { const m = members(g); return m.length ? Math.round(m.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/m.length) : 1; };
const trailheadName = id => ((WORLD.placeById && WORLD.placeById(id)) || (WORLD.HIDDEN_PLACES || []).find(p => p.id === id) || {}).name || id;
/* the story's epics (7B): an act of the main story waiting on one (sim/arcs.js sets st.epic on its step) */
export const storyWaits = (g, id) => Object.values(((g && g.arcs) || {}).on || {}).some(st => st && st.epic === id);

/* ------------------------------------------------------------------ is the guild ready (Osric's read) */
/* opened: the epic's grade within the guild's rank, its season, built and not done (an epic is one of a kind) */
export function epicOpen(g, id){ const P = EPICS[id]; if (!P || !P.built) return false; const E = fixEpics(g); if (E.done[id]) return false; if (P.when && !P.when(g)) return false;
  if (P.kind === 'climb' || P.kind === 'legend') return false;      /* (the Unending's climbs: only by your yes on THE UNENDING page, never offered by Osric, R10) */
  if (P.kind === 'story') return storyWaits(g, id);
  if (P.kind === 'own'){ const h = (g.heroes || {})[P.hero]; return !!(h && h.asc && (P.echo ? h.asc.done : !h.asc.done) && members(g).includes(P.hero)); }      /* a hero's own quest: theirs at 100, walked by the Company with them in it (R9) */      // (the story's epics: while their act waits on them, 7B)
  const rk = rankIndex((g.realm || {}).rank || 'F'); if (rk + 1 < Math.min(8, P.grade)) return false;      // (rank F opens Grade I, ... the same ladder as the dungeons)
  return true; }
export const inSeason = (g, id) => { const P = EPICS[id]; if (!P || !P.season) return true; return P.season.includes(seasonAt(dayNo(g)).month); };
/* heard of: the band's floor less a few levels (a rumour first, then the giver asks) */
export const epicHeard = (g, id) => epicOpen(g, id) && (EPICS[id].kind === 'story' || EPICS[id].kind === 'own' || coLevel(g) >= EPICS[id].level - 6);
/* every reason the Company is not ready yet, in plain words (empty when ready): the level against the band (by the
   temperament: Bold at its floor, Steady a couple of levels on, Careful a few more), gear fit to fight, every member fit
   and together, no threat to the hall, the Cult below an assault, the season */
export function epicReady(g, id){ const P = EPICS[id], why = []; if (!P) return ['no such journey'];
  const low = tooLow(g, id); if (low) why.push(low);
  const m = members(g); if (m.some(n => injured(g, g.heroes[n]))) why.push('someone of the Company is still mending');
  if (((g.realm || {}).rejoin || []).some(q => m.includes(q.name))) why.push('the Company is not all together');
  if (gearHold(g, m)) why.push('the Company\'s gear is still being mended');
  const RD = (g.realm || {}).raids || {}; if (RD.plan || RD.live) why.push('the hall is threatened');
  if (((g.cult || {}).threat || 0) >= 95) why.push('the Ashen Cult is close to an assault');
  if (!inSeason(g, id)) why.push(outOfSeason(id));
  return why; }
/* the two reasons that waiting at the trailhead never settles: the Company's level (a green hero in a seat) and the season */
function tooLow(g, id){ const P = EPICS[id], temp = (g.charter || {}).temperament || 'Steady', need = P.level + (EPIC_TUNE.lead[temp] || 0), lv = coLevel(g);
  return lv < need && !hookOf(P) ? `the Company is level ${lv}; Osric wants ${need} for this one${temp !== 'Bold' ? ` under a ${temp} Charter` : ''}` : null; }
const outOfSeason = id => `it is the wrong season (it can be begun in ${(EPICS[id].season || []).map(i => MONTHS[i] && MONTHS[i].name).filter(Boolean).slice(0, 1).join('')} and the months after)`;
/* the Charter's EPICS switch: ASK ME (Osric suggests one when the Company is ready) or NEVER SUGGEST */
export const epicsMode = g => ((g.charter || {}).epics === 'never' ? 'never' : 'ask');

/* Osric's card (once a day at most, never while away or on another epic): TAKE IT ON or NOT YET */
export function epicHour(g){
  const E = fixEpics(g); if (E.on) return;
  if (E.go){ const T = g.realm.trip, N = g.realm.next; const there = T && T.phase === 'home' && T.place === E.go.from;
    // (another stop picked lets the journey go wherever the Company is: at the trailhead it used to wait there and never heed the pick, 459)
    if (N && N.place !== E.go.from && (N.set == null || N.set >= (E.go.at || 0))){ feed(g, `${EPICS[E.go.id].name} waits: you chose another stop for the Company.`); E.go = null; }
    else if (there){ const why = tooLow(g, E.go.id) || (inSeason(g, E.go.id) ? null : outOfSeason(E.go.id));      /* (it would have stood at the trailhead for good, or for months) */
      if (why){ feed(g, `${EPICS[E.go.id].name} waits: ${why}. The Company goes on with its other work; TAKE IT ON in the quest book when it is ready.`); E.go = null; } }
    else if (!N && !(T && T.phase === 'out' && T.dest === E.go.from)) g.realm.next = {place: E.go.from, epic: E.go.id};
    return; }
  if (epicsMode(g) === 'never' || (E.ask && !E.ask.answer)) return;
  for (const id of EPIC_IDS){ if (!epicHeard(g, id)) continue; const said = E.said[id];
    if (!said){ E.said[id] = {heard: dayNo(g)}; const P = EPICS[id]; feed(g, P.echo ? `${P.hero}'s own tale comes back: an echo waits in the Unending, in the quest book under A HERO'S OWN, for your yes.` : P.kind === 'own' ? `${P.hero}'s own quest waits in the quest book, A HERO'S OWN: north to ${trailheadName(P.to)}, for your yes.` : P.kind === 'story' ? `The story goes on as a journey: ${P.giver.name}, ${P.giver.role} of ${trailheadName(P.giver.place)}, will show the Company the way. "${P.name}" is in the quest book; it waits for your yes.` : `Word reaches the guild: ${P.giver.name}, ${P.giver.role} of ${trailheadName(P.giver.place)}, is looking for a company for a long journey. "${P.name}" is in the quest book.`); }
    if (said && said.no && (g.clock || 0) < said.no + EPIC_TUNE.asked) continue;
    if (!epicReady(g, id).length && !E.ask){ E.ask = {id, at: g.clock || 0}; return; } } }
/* the player's answer on Osric's card, or TAKE IT ON in the quest book (PURSUE NOW) */
export function answerEpic(g, yes, id){ const E = fixEpics(g); id = id || (E.ask && E.ask.id); const said0 = E.said[id] ? Object.assign({}, E.said[id]) : null, said = answerEpic0(g, yes, id), P = EPICS[id];
  if (P){ const took = !!(E.go && E.go.id === id);      /* RECENT (iq-m5-334z): a NOT YET (or a yes that could not begin yet) may be taken up again while it is offered */
    noteRecent(g, {k: 'epic', key: 'epic:' + id, title: P.name, text: `${P.giver.name}, ${P.giver.role}, asked the guild: "${P.say}"`, ans: took ? 'TAKE IT ON' : yes ? 'TAKE IT ON (not yet ready)' : 'NOT YET', by: 'you', no: !took, ref: {id, said: said0}}); }
  return said; }
function answerEpic0(g, yes, id){ const E = fixEpics(g); const P = EPICS[id]; if (!P) return 'That journey is gone.';
  if (E.ask && E.ask.id === id) E.ask.answer = yes ? 'yes' : 'no';
  if (!yes){ E.said[id] = Object.assign({}, E.said[id], {no: g.clock || 0}); E.ask = null; return `Not yet. Osric will ask again when the Company is ready and a little time has passed.`; }
  const why = epicReady(g, id); if (why.length){ E.ask = null; return `Not yet: ${why[0]}.`; }
  if (E.on) return 'The Company is on a journey already.';
  E.go = {id, from: P.from, at: g.clock || 0}; E.ask = null; g.realm.next = {place: P.from, epic: id};
  const cold = ['snow', 'fells', 'rime'].some(c => P.stages.some(S => S.country === c));
  feed(g, `You take on ${P.name}. The Company makes for ${trailheadName(P.from)}, where it will buy its kit and set out.${(g.company && members(g).length < 6) ? (cold ? ' A healer for the long cold would not go amiss, Osric says.' : ' Another healer would not go amiss on a road this long, Osric says.') : ''}`, {good: true});
  return `${P.name}: the Company makes for ${trailheadName(P.from)}.`; }

/* ------------------------------------------------------------------ the kit, bought at the trailhead */
export const KIT = {
  lantern: {name: 'lanterns on poles', what: 'light in the dark: the Lightless shy from it', price: 18, budget: {light: .55}},
  oil: {name: 'lamp oil', what: 'keeps the lanterns lit', price: 10, budget: {light: .45}},
  rope: {name: 'coiled rope', what: 'for roped crossings and the cage lift', price: 8},
  food: {name: 'dried food', what: 'days of it, in every pack', price: 12, budget: {food: 1}},
  furs: {name: 'fur cloaks and hoods', what: 'warmth in the snow and the cold deep', price: 20, budget: {warm: 1}},
  axes: {name: 'ice axes and climbing irons', what: 'for the ice and the cliff paths', price: 16},
  goggles: {name: 'snow goggles of slit bone', what: 'against the glare of the snow', price: 6}};
export const kitPrice = (g, id) => { const P = EPICS[id]; return Math.round((P.kit || []).reduce((a, k) => a + (KIT[k] || {price: 0}).price, 0) * GRADES[P.grade].gold * 6 * members(g).length / 4); };
function buyKit(g, id){ const P = EPICS[id], cost = kitPrice(g, id), have = Math.max(0, g.gold || 0), k = cost > 0 ? Math.min(1, have/cost) : 1;
  if (cost && k > 0) spend(g, Math.round(cost*k), 'purchases');
  const B = {warm: 0, light: 0, food: 0}; for (const it of P.kit || []) for (const [b, v] of Object.entries((KIT[it] || {}).budget || {})) B[b] = Math.min(1, B[b] + v*(.4 + .6*k));
  for (const b of BUDGETS) if (!(P.kit || []).some(it => (KIT[it] || {}).budget && KIT[it].budget[b])) B[b] = 1;      // (what the country never burns starts full)
  return {B, k, cost: Math.round(cost*k)}; }

/* ------------------------------------------------------------------ beginning, the stage machine */
/* the party as the scenes take it (as a road scene does, sim/events.js stageScenes) */
function partyOf(g, names){ return names.map(n => { const h = g.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, xp: h.xp || 0, perks: (h.perks || []).slice(), gear: JSON.parse(JSON.stringify(h.gear || {})), traits: (h.traits || []).slice(),
  acumen: h.acumen, mood: h.mood, loadout: (h.loadout || []).slice(), books: Object.assign({}, h.books || {}), sub: h.sub || null, lessons: Object.assign({}, h.lessons || {}), rare: rareFor(g, h)}; }); }
/* may the epic begin now: the Company rested at the trailhead with the player watching (never while away: main.js sets
   E.watching each frame) */
export function epicStarts(g){ const E = fixEpics(g), T = g.realm.trip; return !!(E.go && !E.on && T && T.phase === 'home' && T.place === E.go.from && E.watching && !epicReady(g, E.go.id).length); }
export function epicBegin(g){
  const E = fixEpics(g), id = E.go.id, P = EPICS[id], T = g.realm.trip, names = members(g).filter(n => !injured(g, g.heroes[n]));
  const kit = buyKit(g, id), left = E.left[id], si = left ? left.stage : 0;
  E.on = {id, si, lv: left ? left.lv || P.level : coLevel(g), grown: 1, seq: 0, try: 0, seed: hashSeed('epic', g.realm.seed || 0, id, (g.clock || 0) | 0) >>> 0, t0: g.clock || 0, party: names, bud: kit.B, kitK: kit.k,
    way: left ? left.way.slice() : [], haven: left ? left.haven : -1, havenAt: left ? left.havenAt : null, remember: left ? Object.assign({}, left.remember) : {}, paid: {deepT: 0, xp: 0, gold: 0, renown: 0, sceneT: 0, owed: 0}, saves: 0, cur: null, queue: [], back: !!left, fresh: true, name: P.name};
  delete E.left[id]; E.go = null; if (P.kind === 'legend') LEGEND.begin(g, E.on);
  g.realm.trip = {phase: 'epic', kind: 'epic', epic: id, from: P.from, dest: P.to, place: null, site: null, party: names, carry: [], start: g.clock || 0, mods: {}, events: []};
  g.realm.next = null;
  feed(g, `${listOf(names)} set out from ${trailheadName(P.from)} ${P.kind === 'legend' ? `for ${P.name.replace(/^The /, 'the ')}` : `on ${P.name}`}${kit.cost ? `, with ${(P.kit || []).map(k => KIT[k].name).slice(0, 3).join(', ')} bought for ${kit.cost} gold` : ''}.${left ? ' They go in by the way they know, to the furthest haven they reached.' : ''}`, {good: true});
  queueStage(g); return true; }
/* the segments of the current stage, from its spec */
function queueStage(g){ const O = epicOn(g), P = EPICS[O.id], S = P.stages[O.si]; O.queue = []; O.seq++; O.city = null; O.sid = S ? S.id : null;      /* (the stage's id, for the talk: sim/talkbank.js epic_grown) */
  if (!S){ O.queue.push({k: 'end'}); return; }
  if (O.back && O.si === O.haven){ O.back = false; O.queue.push({k: 'scene', kind: 'walkin'}); }      // in again by the known way: straight to the haven
  if (S.k === 'trek') for (let i = 0; i < (S.legs || 2); i++) O.queue.push({k: 'scene', kind: 'leg', i, last: i === (S.legs || 2) - 1});
  else if (S.k === 'set'){ O.queue.push({k: 'scene', kind: 'set'}); if (S.choice) O.queue.push({k: 'card', card: 'choice'}); }      /* (a way chosen at a set piece, N6) */
  else if (S.k === 'haven'){ O.queue.push({k: 'scene', kind: 'haven'}); if (S.choice) O.queue.push({k: 'card', card: 'choice'}); O.queue.push({k: 'rest', h: S.stay ? S.stay*HOUR : EPIC_TUNE.havenRest, why: S.city ? 'city' : 'rest'}); }
  else if (S.k === 'deep') O.queue.push({k: 'deep'}, {k: 'scene', kind: 'after'});      // (out of the deep, the party gathers itself: the stage's card is shown over it)
  else if (S.k === 'master') O.queue.push({k: 'scene', kind: 'approach'}, {k: 'card', card: 'lair'}, {k: 'deep', master: true}, {k: 'scene', kind: 'after'});
  O.queue.push({k: 'card', card: 'stop'}); }
/* the epic's hour: the budgets burn by the country walked (only while it plays: held, it waits) */
function burn(g, O, secs){ if (EPICS[O.id].kind === 'legend') return; const P = EPICS[O.id], S = P.stages[O.si] || {}, B = BURN[S.country || 'road'] || BURN.road, h = secs/HOUR;
  const mist = O.party.filter(n => { const H = g.heroes[n]; return H && Object.values(H.gear || {}).some(it => it && it.pw && it.pw.id === 'unseen'); }).length/Math.max(1, O.party.length);      // (the Mistweave Cloak counts as warm kit, iq-m5-219)
  for (const b of BUDGETS) O.bud[b] = Math.max(0, Math.round((O.bud[b] - (B[b] || 0)*h*(b === 'warm' ? 1 - .5*mist : 1))*1000)/1000); }
export const lowBudget = O => BUDGETS.filter(b => O.bud[b] < EPIC_TUNE.low);
/* one step of the epic (sim/trip.js tripStep calls it while the trip's phase is 'epic'): returns 'delve' when a deep
   begins (main.js starts the contract), else null */
export function epicStep(g){
  const O0 = epicOn(g); if (O0 && O0.awayLeave && g.realm.trip.phase === 'epic' && !(O0.cur && O0.cur.k === 'deep')){ if (CLIMB.leave) CLIMB.leave(g, O0); epicLeft(g); return null; }      // (away mid-climb: down by the lift, the climb's floor kept)
  const O = epicOn(g); if (!O || O.held || g.realm.trip.phase !== 'epic' || O.awayHold && !(O.cur && O.cur.k === 'deep')) return null;
  const c = g.clock || 0;
  if (O.cur){ const C = O.cur;
    if (C.k === 'scene'){ if (c < C.at + C.time) return null; sceneDone(g, O, C); }
    else if (C.k === 'rest'){ if (c < C.until) return null; restDone(g, O, C); }
    else if (C.k === 'card'){ if (!C.answer) return null; cardDone(g, O, C); }
    else if (C.k === 'deep') return null;      // (a contract under way: main.js plays it; epicAfterDeep moves on)
    if (!epicOn(g)) return null;
    O.cur = null; }
  if (!O.queue.length){ do O.si++; while (offWay(EPICS[O.id], O)); queueStage(g); }
  const N = O.queue.shift(); if (!N) return null;
  if (N.k === 'end'){ epicEnd(g); return null; }
  if (N.k === 'scene'){ const o = sceneOpts(g, O, N); const R = resolveScene(o).result; O.cur = {k: 'scene', kind: N.kind, i: N.i, last: N.last, o, time: Math.max(4, R.time), at: c, res: {hp: R.hp, downed: R.downed, lost: R.lost, fought: R.fought, slain: R.slain}}; burn(g, O, O.cur.time); return null; }
  if (N.k === 'rest'){ O.cur = {k: 'rest', until: c + N.h, at: c, h: N.h, why: N.why || 'rest'}; return null; }
  if (N.k === 'card'){ O.cur = {k: 'card', card: N.card, at: c, def: cardDefault(g, O, N.card), haven: (EPICS[O.id].stages[O.si] || {}).k === 'haven'}; O.saves++; return null; }
  if (N.k === 'deep'){ const P0 = EPICS[O.id], cs = hookOf(P0) && hookOf(P0).seed ? hookOf(P0).seed(g, P0, P0.stages[O.si], O.try) : null;      /* (a climb's floor by the season and the floor, U9) */
    O.cur = {k: 'deep', at: c, master: !!N.master, seed: cs != null ? cs : hashSeed(O.seed, 'deep', O.si, O.try, O.seq) >>> 0}; const T = g.realm.trip; T.seed = O.cur.seed; T.epicDeep = true; T.mods = {hpOf: O.pressed ? Object.fromEntries(O.party.map(n => [n, EPIC_TUNE.press.hp])) : Object.assign({}, O.hp || {})}; return 'delve'; }
  return null; }
/* a scene that has played out: its hurts carried on (the downed got up and dressed), and its time paid at the rate */
function sceneDone(g, O, C){ const P = EPICS[O.id], S = P.stages[O.si] || {}; O.last = {o: C.o, time: C.time};      // (shown, at its end, under the cards and rests that follow)
  O.hp = Object.assign({}, O.hp || {}); for (const [n, f] of Object.entries(C.res.hp || {})) O.hp[n] = Math.max(.35, Math.min(1, Math.round((1 - (1 - f)*.6)*100)/100));
  payScene(g, O, C.time);
  if (C.kind === 'haven'){ O.haven = O.si; O.havenAt = S.name; O.hp = {}; for (const b of BUDGETS) O.bud[b] = 1;
    mendAll(g, O); O.saves++;      // a haven is the epic's healers: the wounded mend here
    if (S.city){ O.city = S.city; const E = fixEpics(g); if (!E.reached[S.city]){ E.reached[S.city] = dayNo(g); if (WORLD.HOOKS && WORLD.HOOKS.syncDyn) WORLD.HOOKS.syncDyn(g); regardIn(g, S.city, 12); feed(g, `${P.name}: the Company reaches ${trailheadName(S.city)} at dusk, as its lanterns wake tier by tier across the canopy. It stays a day; the makers open their counters to it.`, {good: true}); } } }
  if (C.kind === 'set' && S.piece === 'pillars') O.lit = (O.lit || 0) + 1;
  if ((C.kind === 'leg' && !C.last) || C.kind === 'approach' || C.kind === 'after') return;
  if (C.kind === 'walkout'){ epicLeft(g); return; }
  if (C.kind !== 'walkin') noteWay(g, O, S); }
/* a place's regard, its record made if the life engine has not met it yet (Larkspire, newly reached) */
function regardIn(g, pid, n){ const L = g.life && g.life.places; if (!L) return; const rec = L[pid] || (L[pid] = {regard: 0}); rec.regard = Math.max(-100, Math.min(100, (rec.regard || 0) + n)); }
function noteWay(g, O, S){ if (!S || O.way.some(w => w.id === S.id)) return; O.way.push({id: S.id, name: S.name, k: S.k, day: dayNo(g), words: S.words || ''}); O.saves++; }
/* (a haven's hours are the journey's as much as the walking: paid at the same pace) */
function restDone(g, O, C){ O.saves++; restAfter(g, O);
  if (C.why === 'wipe' && !hookOf(EPICS[O.id])) mendAll(g, O);      /* (the haven's healers after a beating too: they went back in still wounded, at seven tenths of their health, though the feed said back on their feet, 459; a climb ends there, as it did) */
  payScene(g, O, C.h || 0); if (C.why === 'wipe' && EPICS[O.id].kind !== 'legend') feed(g, `The Company is back on its feet at ${O.havenAt || 'the haven'}, and ready to try again.`); }
function cardDefault(g, O, card){ const temp = (g.charter || {}).temperament || 'Steady';
  if (card === 'lair'){ const careful = temp === 'Careful' && (O.remember[O.si] || 0) >= 2; return careful ? 'back' : 'in'; }
  if (card === 'stop') return isLegend(g) && (EPICS[O.id].stages[O.si] || {}).k === 'haven' ? LEGEND.advice(g, O).v : 'on';
  if (card === 'choice'){ const S = EPICS[O.id].stages[O.si] || {}, C = S.choice; return C ? C.def[temp] || C.opts[0][1] : 'on'; }
  if (card === 'low') return temp === 'Bold' ? 'press' : 'turn';
  return 'on'; }
/* the player's answer (or the Charter's, when the card has waited long enough: main.js) */
export function answerCard(g, v){ const O = epicOn(g); if (!O || !O.cur || O.cur.k !== 'card' || O.cur.answer) return false; O.cur.answer = v || O.cur.def; O.saves++; return true; }
function cardDone(g, O, C){ const v = C.answer, P = EPICS[O.id];
  if (C.card === 'stop'){ if (C.haven) O.leg = null;      /* (a new leg begins) */
    if (v === 'leave' && C.haven){ O.queue = [{k: 'scene', kind: 'walkout'}]; return; }
    // the budgets, said at every stage's end: one running low turns the Company back to its haven, or under a Bold Charter
    // it presses on at a cost (the next stretch begun the worse for it)
    const low = lowBudget(O); if (low.length && O.si + 1 < P.stages.length){ O.queue = []; const k = cardDefault(g, O, 'low');
      if (k === 'turn' && O.haven >= 0 && O.haven !== O.si){ feed(g, `The ${low.map(b => BUDGET_NAME[b].toLowerCase()).join(' and the ')} running low, the Company turns back to ${O.havenAt} to fill its packs.`);
        O.queue.push({k: 'scene', kind: 'turnback'}, {k: 'rest', h: EPIC_TUNE.havenRest, why: 'refill'}); O.refill = true; return; }
      feed(g, `The ${low.map(b => BUDGET_NAME[b].toLowerCase()).join(' and the ')} running low, the Company presses on${(g.charter || {}).temperament === 'Bold' ? ', as the Charter would have it' : ''}: the next stretch will cost it.`, {bad: true});
      O.pressed = true; for (const b of low) O.bud[b] = EPIC_TUNE.low; }
    return; }
  if (C.card === 'choice'){ const S = P.stages[O.si] || {}, F = ((S.choice || {}).fx || {})[v]; if (!F) return; if (F.regard) O.regardK = (O.regardK || 0) + F.regard; if (F.rest) O.queue.forEach(q => { if (q.k === 'rest') q.h += F.rest*HOUR; }); feed(g, `${P.name}: ${F.text}`); O.chose = Object.assign({}, O.chose, {[S.id]: v}); return; }
  if (C.card === 'lair' && v === 'back'){ const S = P.stages[O.si] || {}; O.fled = true; O.queue = [{k: 'scene', kind: 'flee'}, {k: 'card', card: 'stop'}]; feed(g, (S.lair && S.lair.fled) || 'The Company falls back. Nobody is left behind.'); return; } }
/* after a refill at the haven, the stage the Company turned back from comes round again */
function restAfter(g, O){ if (O.refill){ O.refill = false; for (const b of BUDGETS) O.bud[b] = 1; } }

/* ------------------------------------------------------------------ the deeps (main.js startRun with these options) */
/* a stretch of grand dungeon in the epic's own setting: its families, the master at the bottom where the stage has one */
export function epicDeepOpts(g){
  const O = epicOn(g); if (!O || !O.cur || O.cur.k !== 'deep') return null;
  const P = EPICS[O.id], S0 = P.stages[O.si], clim = P.kind === 'climb' && !!CLIMB.deep, LG = P.kind === 'legend', HK = hookOf(P), AL = HK && HK.allies ? HK.allies(g, S0, P.way) : null,      /* (other guilds' parties beside the Company, a wing a party on an ordinary floor, R10 U6) */
    XO = clim && CLIMB.odd ? CLIMB.odd(g, P.way, S0, O.cur.seed, AL && AL.graid, CLIMB.bands && CLIMB.bands[P.way]) : null, S = XO ? XO.stage : S0,      /* (a surprise floor, sim/towerodd.js, iq-m5-450) */
    /* (O.lv: the journey keeps the level the Company first took it on at, or its own if higher, so levels gained since, on
       the way or after walking back out, are a way on; its foes used to grow with every level of theirs; a journey under way in an older save keeps today's, 459) */
    CD = HK && HK.deep ? HK.deep(S, O) : null, lv = CD ? CD.level : Math.max(S.level || P.level, O.lv = O.lv || coLevel(g)), seed = O.cur.seed, grade = CD ? CD.grade : S.grade || P.grade;      /* (a stage at its own grade: a hero's own quest's mythic ending, sim/ownquest.js AS7) */      /* (a climb's floor its own grade and level, R10) */
  const Wh = Object.assign({kind: 'mine', terrain: 'peaks', region: 'frostspine'}, P.where || {}, S.where || {});      // (each epic's own country under its deeps, iq-m5-219)
  const set = SETTINGS[S.set || P.set] ? S.set || P.set : 'mine', fams = (S.fams || P.fams || []).filter(f => (MON.FAMILIES || {})[f] || f === 'construct' || f === 'drowned');
  const site = {id: 'epic:' + O.id + ':' + S.id, name: S.name, grade, level: lv, kind: Wh.kind, set, terrain: Wh.terrain, region: Wh.region, fams: fams.length ? fams : ['construct', 'beast', 'gloom'], floors: S.floors || 1};
  let monsters = null; try { monsters = MON.epicRoster ? MON.epicRoster(site.fams, grade, seed) : MON.directorRoster(g, site, seed); } catch (e) { monsters = null; }
  if (monsters && !monsters.champ) monsters.champ = null;
  let final = null; if (S.beast){ try { final = MON.greatBeastSpec ? MON.greatBeastSpec(S.beast, lv) : null; } catch (e) { final = null; } if (final && S.boss && S.boss.name) final = Object.assign({}, final, {name: S.boss.name}); }      /* (a master's second fight under its own name, N6) */
  if (!final && (S.k === 'master' || LG && S.boss)){ try { final = MON.bossSpec(Object.assign({}, site, {id: site.id, form: S.boss && S.boss.form, family: (S.boss && S.boss.fam) || site.fams[0], fams: S.boss && S.boss.fam ? [S.boss.fam].concat(site.fams) : site.fams})); if (final && S.boss && S.boss.name) final = Object.assign({}, final, {name: S.boss.name}); if (final && S.boss && S.boss.form) final = Object.assign({}, final, {karn: S.boss.form, tint: null, ...(S.k === 'master' ? {} : {minor: true, k: final.k*.62})}); if (final && S.boss && S.boss.art) final = Object.assign({}, final, {layers: [S.boss.art], size: S.boss.size}); if (final && S.boss && S.boss.mirror) final = Object.assign({}, final, {mirror: true, size: 1});      /* (a tower warden's own form, R10 U7) */ } catch (e) { final = null; } }
  const NF = AL && AL.graid ? AL.allies.length + 1 : S.floors || 1, lts = Array.from({length: NF}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller');
  const W = {draft: {k: 'draft', sev: .7}, flood: {k: 'flood', sev: .8}, frost: {k: 'frost', sev: .7}}[S.weather] || null;
  return {gen: DUNGEON_GEN, level: lv, grade, floors: NF, big: Math.max(0, Math.min(2, O.party.length - 4)), grand: 2, finalBoss: final ? final.kind : (S.k === 'master' ? GRADES[grade].final : 'gravecaller'),
    deathmark: S.k === 'master', lts: NF > 1 ? lts : null, name: S.name, site: null, ent: 0, entName: LG ? 'the way down' : S.name,
    monsters: monsters || undefined, weather: W, bosses: final ? {final, lts: []} : null, daylight: false,
    temperament: (g.charter || {}).temperament || 'Steady', remember: Math.min(3, O.remember[O.si] || 0), survey: false, meet: XO ? XO.meet : null,
    where: {kind: Wh.kind, set, terrain: Wh.terrain, region: Wh.region, ...(LG ? LEGEND.where(S) : {}), band: S.band || undefined, warden: S.band && S.k === 'master' ? true : undefined, way: S.band ? P.way : undefined, n: S.band ? S.n : undefined},      /* (way and n: the tower's floor for the dungeon card, view only) */ pzAvoid: [], ladder: CD ? Object.assign(CD.heat ? applyHeat(planLadder({grade, floors: NF, seed, site: site.id}), CD.heat, NF, seed) : planLadder({grade, floors: NF, seed, site: site.id}), XO ? {odd: XO.odd} : {}, XO && XO.odd === 'hunted' ? {hunted: {floor: 0}} : {}, {hz: CD.hz, mods: Array.from({length: NF}, () => CD.conds && CD.conds.length ? CD.conds.slice() : null)}) : null, heat: CD ? CD.heat : null, quest: null, lantern: O.bud.light >= EPIC_TUNE.low && (P.kit || []).includes('lantern'),      // (the epic's own setting and puzzles, sim/settings.js; lanterns up, the Lightless pull their blows: sim/epicfoes.js)
    allies: AL ? AL.allies.map(A => said(g, A)) : null, crowd: AL ? Math.min(1, crowdOf(headsOf(O.party.length, AL.allies))) : 0,      /* (a tower floor laid for a modest crowd at most: three wings of the largest crowd's floors wore three parties down by floor 2, R10 U6) */ graid: AL ? AL.graid : null, allyShort: AL ? AL.short : 0, allyLater: AL ? .3 : 1, sprawl: LG || undefined, tower: P.kind === 'climb' ? {way: P.way, felled: ((((g.realm.unending || {}).bands) || {})[P.way] || []).length} : null,      /* (on the tower a third party grows the foes less, so three parties climb at least as far as two: the user's A, R10 U6) */
    epic: {id: O.id, stage: S.id, master: S.k === 'master', light: O.bud.light, kit: kitOf(P, S)}};
}
/* a deep has been played and settled (main.js settleRun then sim/trip.js tripBack hands it here) */
export function epicAfterDeep(g, run){
  const O = epicOn(g); if (!O || !O.cur || O.cur.k !== 'deep') return;
  const P = EPICS[O.id], S = P.stages[O.si], R = run.result || {}, T = g.realm.trip;
  T.phase = 'epic'; delete T.epicDeep; O.pressed = false; O.hp = {};
  const secs = Math.max(1, R.time || run.t || 0), xp = (run.stats && run.stats.xp) || 0, gold = R.gold || 0;
  // the renown a repeat clear of so much of a contract at this grade would bring (settleSite pays none: it has no site)
  const rn = !R.won ? 0 : P.kind === 'legend' ? Math.round(renownFor({grade: P.grade, floors: GRADES[P.grade].floors}, {won: true, floors: GRADES[P.grade].floors, stats: R.stats}, false)/P.stages.filter(q => q.k !== 'haven').length) : /* (a legendary dungeon whole pays one win at its grade, a floor its share) */ Math.round(renownFor({grade: P.grade, floors: GRADES[P.grade].floors}, {won: true, floors: S.floors, stats: R.stats}, false) * Math.min(1, (S.floors || 1)/Math.max(1, GRADES[P.grade].floors)) * (S.k === 'master' ? 2 : 1) * 1.2);      // (a grand place's clear is a fifth more, as sim/guild.js GRAND_RENOWN pays at the grandest)
  if (rn){ g.realm.renown = (g.realm.renown || 0) + rn; R.renown = (R.renown || 0) + rn; }
  O.paid.deepT += secs; O.paid.xp += xp; O.paid.gold += gold; O.paid.renown += rn;
  burn(g, O, secs);
  if (hookOf(P) && hookOf(P).after) hookOf(P).after(g, O, S, !!R.won, run);      /* the climb's record (sim/climb.js) */
  if (R.won){ if (S.relight) O.bud.light = Math.min(1, O.bud.light + S.relight); if (S.relight) O.lit = (O.lit || 0) + 1;
    feed(g, `${P.name}: ${S.name} is behind the Company${rn ? `, +${rn} renown` : ''}.${S.rescued ? ` They bring ${S.rescued} out with them.` : ''}`, {good: true}); if (S.rescued) O.rescued = (O.rescued || []).concat([S.rescued]);
    if (S.k === 'master'){ O.slain = true; O.saves++; const top = (run.heroes || []).filter(h => !h.ally && g.heroes[h.name]).sort((a, b) => (b.kills || 0) - (a.kills || 0) || (b.lv || 0) - (a.lv || 0))[0]; if (top) O.best = top.name;      // (who did most in the last fight: the keepsake's, R8 G24)
      if (S.beast && MON.recordGreat) try { MON.recordGreat(g, S.beast, dayNo(g)); } catch (e) {} }      // (the Bestiary records the great beast)
    noteWay(g, O, S); O.cur = null; payOwed(g, O); return; }
  // beaten: carried back to the last haven by those who would be there; the master heals and remembers them
  O.remember[O.si] = (O.remember[O.si] || 0) + 1; O.try++; O.cur = null;
  // (the master remembers every beating, kept across a walk-out; the Steward's give-up count is this attempt's alone, so each
  //  fresh TAKE IT ON gets its full tries: Alastair, 20 Dec, "1 as you suggest". Not carried in E.left.)
  O.beat = O.beat || {}; O.beat[O.si] = (O.beat[O.si] || 0) + 1;
  if (hookOf(P)){      // the Unending (R10, design: Falling): carried down to the last landing by the Keepers, the climb ends there, a day lost; a legendary dungeon: both parties out together
    feed(g, P.kind === 'legend' ? LEGEND.words.fell(P, S, O) : `${P.name}: the Company goes down on ${S.name}. The Keepers of the Stair carry them ${O.haven >= 0 ? `to ${O.havenAt}` : 'down to the Foot'}; part of what they found is left behind. The climb ends there.`, {bad: true});
    for (const n of O.party){ const h = g.heroes[n]; if (h && h.graveUntil) T.carry = [...new Set([...(T.carry || []), n])]; } T.party = walking(T);
    if (O.haven >= 0) O.si = O.haven; O.queue = [{k: 'scene', kind: 'carried'}, {k: 'rest', h: EPIC_TUNE.wipeRest, why: 'wipe'}, {k: 'scene', kind: 'walkout'}]; O.saves++; return; }
  const who = O.haven >= 0 ? (P.stages[O.haven].keeper ? P.stages[O.haven].keeper.name : P.rescuers || 'the people of the haven') : P.rescuers || 'treasure hunters on the stair';
  const many = /\bpeople\b|^(the )?\S+s\b|^(the )?\S+ \S+s\b|\band\b/i.test(who);
  feed(g, `${P.name}: the Company is beaten in ${S.name}. ${who.replace(/^./, c => c.toUpperCase())} ${O.haven >= 0 ? `carr${many ? 'y' : 'ies'} them back to ${O.havenAt}` : `carr${many ? 'y' : 'ies'} them back out to the way in`}, part of what they found left behind. It costs them a day.`, {bad: true});
  for (const n of O.party){ const h = g.heroes[n]; if (h && h.graveUntil) T.carry = [...new Set([...(T.carry || []), n])]; } T.party = walking(T);
  // beaten again and again at the same place: no use throwing themselves at it; they walk back out for now (TAKE IT ON again later)
  if (O.beat[O.si] >= EPIC_TUNE.giveUp){ for (const b of BUDGETS) O.bud[b] = Math.max(O.bud[b], .5);
    feed(g, `${P.name}: beaten ${O.beat[O.si]} times in ${S.name}, the Company will not throw itself at it again for now. It walks back out to ${trailheadName(P.from)}; the way so far is known, and TAKE IT ON in the quest book goes back in when it is stronger.`, {bad: true});
    O.gaveUp = (O.gaveUp || 0) + 1; epicLeft(g, true); return; }
  if (O.haven >= 0){ O.si = O.haven; O.queue = [{k: 'scene', kind: 'carried'}, {k: 'rest', h: EPIC_TUNE.wipeRest, why: 'wipe'}]; O.afterWipe = O.si; }
  else { O.queue = [{k: 'scene', kind: 'carried'}, {k: 'rest', h: EPIC_TUNE.wipeRest, why: 'wipe'}]; O.si = Math.max(0, O.si - 1); O.afterWipe = O.si; }
  for (const b of BUDGETS) O.bud[b] = Math.max(O.bud[b], .5);
  O.saves++; }
/* the scenes' time paid at the deeps' rate (or the stand-in until a deep is played): XP and gold to the party, renown */
function rates(O){ const P = O.paid; return P.deepT > 600 ? {xp: P.xp/P.deepT, gold: P.gold/P.deepT, renown: P.renown/P.deepT} : null; }
function payScene(g, O, secs){ O.paid.sceneT += secs; O.paid.owed += secs; if (rates(O)) payOwed(g, O); }
function payOwed(g, O, force){ const r = rates(O) || (force ? EPIC_RATE : null); if (!r || !O.paid.owed) return; const s = O.paid.owed; O.paid.owed = 0;
  const per = r.xp*s/Math.max(1, O.party.length); for (const n of O.party){ const h = g.heroes[n]; if (h) gainXp(h, n, Math.round(per), g); }
  const gold = Math.round(r.gold*s); if (gold > 0) earn(g, gold, 'quests');
  const rn = Math.round(r.renown*s); if (rn > 0) g.realm.renown = (g.realm.renown || 0) + rn;
  O.paid.sXp = (O.paid.sXp || 0) + per*O.party.length; O.paid.sGold = (O.paid.sGold || 0) + gold; O.paid.sRenown = (O.paid.sRenown || 0) + rn; }

/* ------------------------------------------------------------------ leaving for now, and the end */
/* the Company on its feet: a hero carried is not also walking (they were counted twice at a journey's end, 459) */
const walking = T => (T.party || []).filter(n => !(T.carry || []).includes(n));
/* up again after a haven's care, or the day's rest that follows a beating: the wounded mend, and nobody is carried */
function mendAll(g, O){ const T = g.realm.trip; for (const n of new Set(O.party.concat(T.carry || []))){ const h = g.heroes[n]; if (h && injured(g, h)){ h.injuredUntil = g.clock || 0; h.graveUntil = null; } }
  T.carry = []; T.party = O.party.filter(n => g.heroes[n]); }
function epicLeft(g, quiet){ const E = fixEpics(g), O = E.on, P = EPICS[O.id]; payOwed(g, O, true);
  E.left[O.id] = {stage: O.haven >= 0 ? O.haven : 0, haven: O.haven, havenAt: O.havenAt, way: O.way.slice(), remember: Object.assign({}, O.remember), lv: O.lv, day: dayNo(g)};
  E.on = null; if (quiet) E.said[O.id] = Object.assign({}, E.said[O.id], {no: g.clock || 0});      /* (beaten back out: Osric waits a week before he asks again, not an hour; the quest book takes it on any time) */ const T = g.realm.trip;
  g.realm.trip = {phase: 'home', place: P.from, party: walking(T), carry: T.carry || [], arrived: g.clock || 0, restUntil: (g.clock || 0) + 2*HOUR, readyAt: (g.clock || 0) + 3*HOUR, why: `rests in ${trailheadName(P.from)}, back from ${P.name} for now`};
  if (!quiet) feed(g, P.kind === 'legend' ? LEGEND.words.left(P, O) : P.kind === 'climb' ? `The Company rides the Keepers' rope lift down from ${O.havenAt || 'the stair'} to the Foot of the Unending. A new climb starts at floor 1, or at a band whose warden has fallen.` : `The Company walks back out of ${P.name} to ${trailheadName(P.from)}. The way to ${O.havenAt || 'the furthest haven'} is known: TAKE IT ON again in the quest book to go back in.`); }
function epicEnd(g){ const E = fixEpics(g), O = E.on, P = EPICS[O.id], Rw = P.rewards || {}; payOwed(g, O, true);
  noteBack(g, {names: (O.party || []).filter(n => g.heroes[n]), from: 'epic', since: O.t0});      // (for the talk, iq-m5-202)
  E.done[O.id] = dayNo(g); E.walked[O.id] = true; if (P.kind === 'own' && OWN.done) OWN.done(g, O.id); if (P.kind === 'legend') LEGEND.done(g, O);      /* the hero Ascended (sim/ownquest.js) */ E.on = null; E.lit[O.id] = (O.lit || 0);
  const lines = [];
  if (O.slain && Rw.trophy){ g.trophies = g.trophies || []; if (!g.trophies.some(t => t.site === 'epic:' + O.id)) g.trophies.push({site: 'epic:' + O.id, name: Rw.trophy, grade: P.grade, day: dayNo(g), fam: (P.fams || [])[0], look: 'fam:' + ((P.fams || [])[0] || 'beast')}); lines.push(Rw.trophy.replace(/^The /, 'the ').replace(/^A /, 'a ') + ' for the trophy hall'); }
  if (Rw.curio){ E.kit.keep = (E.kit.keep || []).concat([{name: Rw.curio, epic: O.id, day: dayNo(g)}]); lines.push(Rw.curio.replace(/^A /, 'a ')); }
  if (Rw.mat){ g.materials = g.materials || {}; g.materials[Rw.mat] = (g.materials[Rw.mat] || 0) + SKYIRON.found; lines.push('skyiron for the forge'); }      // (the forge's store, sim/forge.js; a skyiron commission takes SKYIRON.need)
  { const kid = keepOfEpic(O.id); if (O.slain && kid && !keepHeld(g, kid)){      /* the epic's keepsake, to the hero who did most in its last fight: worn in a free keepsake slot, else the stash (R8 G24) */
      const it = makeKeepsake(kid, itemPower(P.level, 0, 'leg', rng(hashSeed('keepsake', g.realm.seed, O.id)))); it.uid = 'i' + (g.nextItem = (g.nextItem || 1) + 1);
      const name = O.best && g.heroes[O.best] ? O.best : Object.keys(g.heroes).find(n => g.heroes[n].company) || Object.keys(g.heroes)[0], h = g.heroes[name], sl = h && slotFor(h, it);
      if (h && sl && !h.gear[sl]) h.gear[sl] = it; else (g.stash = g.stash || []).push(it); lines.push(`${KEEPSAKES[kid].name} for ${name}`); } }
  for (const pid of Rw.regard || []) regardIn(g, pid, Rw.regardK || 8);
  if (O.regardK && (Rw.regard || []).length) regardIn(g, Rw.regard[0], O.regardK);      // (how the Company treated the wood, the glade's choice)
  if ((Rw.regard || []).length) lines.push(`the thanks of ${listOf(Rw.regard.map(trailheadName))}`);
  if (Rw.cult && g.cult) g.cult.threat = Math.max(0, (g.cult.threat || 0) + Rw.cult);
  if (Rw.cairn){ E.cairns = Object.assign({}, E.cairns, {[Rw.cairn]: dayNo(g)}); lines.push('a cairn with the guild\'s banner on the summit'); }
  if (Rw.route === 'underway') lines.push('the Underway, a lit road under the mountains between Hrimgard and Cinderhold');
  if (Rw.route === 'greenway') lines.push('the Greenway open, and a Wealdkin runner for the makers\' work');
  if (Rw.blight){ const N = fixNorth(g); N.burnt = dayNo(g); lines.push('the Blight driven back from Greyhedge\'s firebreak for good'); }
  if (Rw.allies){ const L = ((g.realm.rivals || {}).list || []).filter(q => q.alive && (q.stand || 0) >= 25); for (const q of L) q.stand = Math.min(100, (q.stand || 0) + Rw.allies); if (L.length) lines.push(`the friendship of ${listOf(L.slice(0, 3).map(q => q.name))}`); }
  // someone met on the way may ask to join the guild later, when a bed is free (sim/couriers.js rescueJoinHour)
  if (Rw.joins){ const Q = g.realm.qd || (g.realm.qd = {n: 0, list: [], walk: []}); Q.join = Q.join || []; if (!Q.join.some(j => j.name === Rw.joins.name) && !g.heroes[Rw.joins.name]) Q.join.push({name: Rw.joins.name, home: Rw.joins.from, q: 'epic:' + O.id, until: (g.clock || 0) + 28*DAY});
    feed(g, `${Rw.joins.name} would fight for the guild, if a bed comes free at the hall.`); }
  const T = g.realm.trip;
  g.realm.trip = {phase: 'home', place: P.to, party: walking(T), carry: T.carry || [], arrived: g.clock || 0, restUntil: (g.clock || 0) + 4*HOUR, readyAt: (g.clock || 0) + 8*HOUR, why: `rests in ${trailheadName(P.to)} after ${P.name}`};
  const stage = P.stages.find(S => S.k === 'master') || {};
  feed(g, P.kind === 'legend' ? LEGEND.words.end(P, O) : `${P.name} is done: the Company comes out at ${trailheadName(P.to)}${O.fled && stage.lair && stage.lair.left ? `, ${stage.lair.left}` : ''}. It brings back ${listOf(lines) || 'the tale'}.`, {good: true}); }
/* skyiron (iq-m5-219): what the Long Dark brings back, and what a skyiron commission at the forge takes (sim/forge.js) */
export const SKYIRON = {found: 4, need: 2};

/* ------------------------------------------------------------------ holding while the player is elsewhere */
/* going to another place's view (the hall, the realm map, a town) pauses the epic (the design: "with a banner to go
   back, so nothing is missed"); the clock goes on for the rest of the realm, the epic's own segment waits: its start
   moves on with the clock. main.js calls this every frame with what it shows */
export function epicShift(g, watching, dclock){ const O = epicOn(g); if (!O) return; O.held = !watching;
  if (!watching && dclock > 0 && O.cur){ if (O.cur.k === 'scene' || O.cur.k === 'card') O.cur.at += dclock; if (O.cur.k === 'rest') O.cur.until += dclock; } }

/* ------------------------------------------------------------------ the view's questions */
/* the scene the view replays now: {e: {scene: {o, time}}, at} like a road scene */
export function epicSceneNow(g){ const O = epicOn(g); if (!O || !O.cur) return null; const C = O.cur;
  if (C.k === 'scene') return {e: {scene: {o: C.o, time: C.time}, epic: true}, at: Math.min(C.time, (g.clock || 0) - C.at), epic: true};
  if ((C.k === 'card' || C.k === 'rest') && O.last) return {e: {scene: {o: O.last.o, time: O.last.time}, epic: true}, at: O.last.time, epic: true};      // (a card or a rest over the scene it follows)
  return null; }
/* a card's words for the view (view/epicview.js): its title, what it says and its choices [label, value, what it means] */
export function cardWords(g, C){ const O = epicOn(g); if (!O || !C) return null; const P = EPICS[O.id], S = P.stages[O.si] || {};
  if (C.card === 'lair'){ const rem = O.remember[O.si] || 0, L = S.lair || {};
    return {title: S.name.toUpperCase(), tip: 'epicLair', say: (L.say || 'The journey\'s great foe waits ahead{rem}. Go in and fight it, or fall back.').replace('{rem}', rem ? ', and it remembers the Company' : ''),
      opts: [['GO IN', 'in', L.in || 'Fight it.'], ['FALL BACK', 'back', L.back || 'Fall back: nobody is left behind.']]}; }
  if (C.card === 'choice' && S.choice) return {title: S.choice.title, tip: 'epicChoice', say: S.choice.say, opts: S.choice.opts.map(q => q.slice())};
  if (P.kind === 'legend') return Object.assign({tip: 'legendCamp'}, LEGEND.words.card(g, O, S, C.haven));
  const low = lowBudget(O), opts = [['CONTINUE', 'on', C.haven ? 'Go on from the haven.' : 'Go on.']]; if (C.haven) opts.push(['LEAVE FOR NOW', 'leave', 'Walk back out to the trailhead; the way to this haven stays known.']);
  return {title: 'A GOOD PLACE TO STOP · SAVED', tip: 'epicStop', opts,
    say: `${S.name} is behind the Company.${C.haven ? (S.city ? ` This is ${trailheadName(S.city)}: the wounded are mended, the packs filled, and the makers' counters open while the Company stays.` : ' This is a haven: the wounded are mended and the packs filled.') : ''} The game is saved here.${low.length ? ` The ${low.map(b => BUDGET_NAME[b].toLowerCase()).join(' and the ')} running low.` : ''}`}; }
export const epicCard = g => { const O = epicOn(g); return O && O.cur && O.cur.k === 'card' && !O.cur.answer ? O.cur : null; };
export function stageNow(g){ const O = epicOn(g); if (!O) return null; const P = EPICS[O.id], S = P.stages[Math.max(0, O.si)]; return S ? {name: S.name, k: S.k, word: stageWord(S.k), epic: P.name} : null; }
/* the realm map's point for the Company on the epic: along the line from the trailhead to where it comes out, by the
   stages walked (underground, only the gates are drawn) */
export function epicPt(g){ const O = epicOn(g); if (!O) return null; const P = EPICS[O.id], K = O.id === 'karrow' && WORLD.KARROW, a = K ? K.west : placeNode(P.from), b = K ? K.east : placeNode(P.to); if (!a || !b) return null;      // (under the mountain: between its two gates)
  const f = Math.max(0, Math.min(1, (O.si + .5)/Math.max(1, P.stages.length))), m = MARK[O.id] ? MARK[O.id]() : null;
  if (m){ const k = f < .7 ? f/.7 : (1 - f)/.3; return [a[0] + (m[0] - a[0])*k, a[1] + (m[1] - a[1])*k]; }      // (out to its landmark and back: the Brothers' ridge, Larkspire, the mere)
  if (P.from === P.to) return a;      // (the story's deeps under a town: the Company shown at its trailhead)
  return [a[0] + (b[0] - a[0])*f, a[1] + (b[1] - a[1])*f]; }
const MARK = {bell: () => (WORLD.NORTH_MARKS || {}).bellridge, greenway: () => NODES.c_larkspire || null, caravan: () => (WORLD.NORTH_MARKS || {}).mere, starfall: () => NODES.v_starwatch || placeNode('starfall'), hoarfast: () => NODES.c_frostwold || null, ashgate: () => { const S = SITES.find(q => q.id === 'ash'); return S ? [S.x, S.y] : null; }};
const placeNode = id => { const k = 'c_' + id; return NODES[k] || NODES['v_' + id] || null; };
/* THE WAY SO FAR: only what has been walked; the companions and the kit; never what is left */
export function wayList(g, id){ const E = fixEpics(g), O = E.on && E.on.id === id ? E.on : null, L = E.left[id];
  return (O ? O.way : L ? L.way : []).slice(); }
/* the quest book's entry for each epic heard of (sim/questlog.js questLog) */
export function epicEntries(g){ const E = fixEpics(g), out = [];
  for (const id of EPIC_IDS){ const P = EPICS[id]; if (!P.built) continue; const heard = !!E.said[id] || epicHeard(g, id), done = !!E.done[id];
    if (!heard && !done) continue;
    const on = E.on && E.on.id === id, going = E.go && E.go.id === id, left = !!E.left[id], why = done || on ? [] : epicReady(g, id);
    const self = P.kind === 'own' && !members(g).includes(P.hero) && !done;      /* (ASC-PLAY: outside the Company a hero settles their own quest on their own, sim/ownquest.js) */
    const state = done ? 'done' : on || going || self ? 'inhand' : left ? 'accepted' : 'offered';
    const now = self ? `${P.hero} ${P.echo ? 'goes up the Unending' : 'goes north'} on their own; it is settled without the Company.` : done ? `Done, ${dayNo(g) - E.done[id] < 2 ? 'just now' : 'and remembered'}.` : on ? `On the way: ${(stageNow(g) || {}).name || 'under way'}.` : going ? `The Company makes for ${trailheadName(P.from)} to set out.` : left ? `Left for now at ${E.left[id].havenAt || 'the trailhead'}: TAKE IT ON to go back in.` : why.length ? `Not yet: ${why[0]}.` : 'Osric thinks the Company is ready. TAKE IT ON when you are.';
    out.push({key: 'epic:' + id, src: 'epic', kind: P.kind === 'own' ? 'A HERO\'S OWN' : 'AN EPIC JOURNEY', tip: 'epic', main: false, title: P.name, state, tracked: on || going, need: now, now,
      where: trailheadName(P.from), why: P.what, target: null, by: 'you', canDrop: false, story: P.say,
      giver: {id: 'epic:' + id, name: P.giver.name, role: P.giver.role, place: P.giver.place, placeName: trailheadName(P.giver.place), runs: null, feel: null},
      say: P.say, needs: epicNeeds(g, id), terms: epicTerms(id), due: {none: P.season ? 'Only in its season.' : 'No set day: it waits for the guild.'},
      beats: wayList(g, id).map(w => ({date: '', text: w.name + ': ' + w.words})), ahead: null, ask: null, epic: id, ready: !why.length, why}); }
  return out; }
function epicNeeds(g, id){ const P = EPICS[id]; return [`Grade ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][P.grade]} danger, for a Company of level ${P.level} and over.`, `Sets out from ${trailheadName(P.from)} and comes out at ${trailheadName(P.to)}.`,
  'Several sittings to watch; it saves at every stage, and it waits while you are away.', `Kit bought at the trailhead: ${(P.kit || []).map(k => KIT[k].name).join(', ')}.`]; }
function epicTerms(id){ const Rw = EPICS[id].rewards || {}, out = ['gold, experience and renown as a hard contract pays']; if (Rw.trophy) out.push(Rw.trophy.replace(/^The /, 'the ')); if (Rw.curio) out.push(Rw.curio.replace(/^A /, 'a ')); if (Rw.mat) out.push('skyiron for the forge');
  if (Rw.regard) out.push(`the thanks of ${listOf(Rw.regard.map(trailheadName))}`); out.push('perhaps a relic lead'); return out; }

/* ------------------------------------------------------------------ the scenes: the director (E2) */
/* the epic's own people and beasts in its scenes (the dungeon's families at the mouth of a hall, a cat on the ledges):
   added to the scenes' foes once, from the families the monster builder has (sim/monsters.js), else their nearest kin */
function ensureFoes(){ if (SCENE_FOE.e_lightless) return; const F = MON.FAMILIES || {}, has = f => !!F[f];
  const mk = (fam, look, role, el, name, hp, dmg, alt) => ({mon: {fam: has(fam) ? fam : alt[0], look: has(fam) ? look : alt[1], role, el}, hp, dmg, name});
  SCENE_FOE.e_lightless = mk('lightless', 'pale', 'skirmisher', 'physical', 'Lightless hunter', 3.4, 1.25, ['gloom', 'gloom']);
  SCENE_FOE.e_guardian = {mon: {fam: 'construct', look: 'golem', role: 'brute', el: 'physical'}, hp: 4.2, dmg: 1.3, name: 'Iron guardian'};
  SCENE_FOE.e_cat = mk('crag', 'snowcat', 'skirmisher', 'physical', 'Snow cat', 3, 1.2, ['beast', 'wolf']);
  SCENE_FOE.e_drowned = {mon: {fam: 'drowned', look: 'drowned', role: 'brute', el: 'physical'}, hp: 3.2, dmg: 1.15, name: 'Drowned miner'};
  // the other epics' (iq-m5-219): the Rimeborn in the whiteout, wolves of the high country, the Blight's barkhusks and briar hounds, the court's drowned
  SCENE_FOE.e_rime = mk('rimeborn', 'rime', 'brute', 'frost', 'Rimeborn', 3.4, 1.2, ['undead', 'skel']);
  SCENE_FOE.e_wolf = mk('crag', 'cragwolf', 'skirmisher', 'physical', 'Crag wolf', 3, 1.2, ['beast', 'wolf']);
  SCENE_FOE.e_husk = mk('blight', 'husk', 'brute', 'poison', 'Barkhusk', 3.8, 1.2, ['fungal', 'myco']);
  SCENE_FOE.e_hound = mk('blight', 'briar', 'skirmisher', 'poison', 'Briar hound', 2.8, 1.15, ['beast', 'wolf']);
  SCENE_FOE.e_dead = {mon: {fam: 'undead', look: 'skel', role: 'brute', el: 'frost'}, hp: 3.2, dmg: 1.2, name: 'Frozen dead'}; }
const B = (...a) => a;
/* what can happen on a trek's leg, by its country: short pieces of beats the director lays along the way, each with
   its weight and what it needs (a fight's foes). Lines are said by whoever the cast word picks (sim/run.js sceneWho);
   kept short and in the heroes' own voices (the language engine's natural talk). */
const TREK_EV = {
  snow: [
    {k: 'view', w: 3, beats: [B('say', 'hero', ['Look back. You can see the whole valley.', 'Hrimgard\'s smoke, way down there.', 'That\'s the pass. Small from up here.']), B('wait', 2), B('say', 'other', ['Don\'t look down, they said.', 'Worth the climb.', 'Keep moving or we\'ll freeze to it.'])]},
    {k: 'wild', w: 3, npcs: [{look: 'bear', at: 'north', big: .7, tint: '#e8eef4'}], beats: [B('say', 'hero', ['Tracks. Fresh ones.', 'Something white moved, up on the rocks.']), B('npc', 0, 'south'), B('say', 'other', ['Let it go. It\'s only hungry.', 'Easy. Let it pass.'])]},
    {k: 'mule', w: 2, npcs: [{look: 'horse', at: 'set', name: 'A pack mule', big: .8, tint: '#8a7258'}], beats: [B('say', 'other', ['The mule won\'t go another step.', 'Come on, you stubborn beast.']), B('act', 'hero', 'lift', 3), B('say', 'lead', ['Take what it carries. It goes back down from here.', 'Let it rest, then on.'])]},
    {k: 'cold', w: 3, beats: [B('say', 'other', ['I can\'t feel my fingers.', 'This wind goes straight through the furs.']), B('act', 'all', 'warm', 3), B('say', 'lead', ['Keep close. Share the warmth.', 'Hoods up. Keep walking.'])]},
    {k: 'cross', w: 2, beats: [B('say', 'lead', ['Ice on the step. One at a time.', 'Rope up here. It\'s slick.']), B('act', 'hero', 'lift', 3), B('fx', 'rocks', 'north'), B('say', 'other', ['That was close.', 'Steady... and over.'])]},
    {k: 'fight', w: 2, foes: [{kind: 'e_cat', n: 2, at: 'north'}], beats: [B('say', 'hero', ['On the ledge! Cats!', 'Above us!']), B('fight', {flee: .5}), B('say', 'other', ['They\'ll not try that twice.', 'Everyone still on their feet?'])]},
    {k: 'tale', w: 2, beats: [B('say', 'lead', ['The miners say the kings carved this stair by hand.', 'They brought the ore down this way once. All of it.']), B('say', 'other', ['And now nobody comes up.', 'Hard to believe anyone lived up here.'])]}],
  under: [
    {k: 'lamp', w: 3, beats: [B('say', 'hero', ['A lamp niche. There\'s oil left in it.', 'Hold the light up. Carvings.']), B('act', 'hero', 'rummage', 3), B('fx', 'candle', 'north'), B('say', 'other', ['One more lamp lit.', 'The dark backs off a little.'])]},
    {k: 'sound', w: 3, beats: [B('say', 'other', ['Quiet. Did you hear that?', 'Something\'s moving below us.']), B('wait', 3), B('say', 'lead', ['Keep the lanterns up. They hate the light.', 'Soft steps. Don\'t give it a reason.'])]},
    {k: 'drip', w: 2, beats: [B('say', 'hero', ['Water, all the way down.', 'Mind the edge. It drops away.']), B('fx', 'dust', 'mid'), B('say', 'other', ['How deep do you think it goes?', 'Don\'t answer that.'])]},
    {k: 'fight', w: 2, foes: [{kind: 'e_lightless', n: 3, at: 'cover'}], beats: [B('say', 'hero', ['They\'re here! In the dark!', 'Lights up! Now!']), B('fight', {flee: .5}), B('say', 'other', ['They ran from the lanterns.', 'Keep the light high.'])]},
    {k: 'hunters', w: 2, npcs: [{look: 'tf_man_b', at: 'set', name: 'A treasure hunter'}, {look: 'tf_man_c', at: 'set', name: 'A treasure hunter'}], beats: [B('say', 'npc0', ['Lamps! Thank the stone. We thought you were them.', 'Easy. We\'re only after what the kings left.']), B('say', 'lead', ['Keep your lights high and your voices low.', 'Go back while you still can.']), B('say', 'npc1', ['Same to you. The deep\'s no place to linger.', 'We\'ll take our chances.']), B('npc', 0, 'start'), B('npc', 1, 'start')]},
    {k: 'tale', w: 2, beats: [B('say', 'lead', ['Gunnhild said the kings dug after skyiron.', 'Every hall bigger than the last.']), B('say', 'other', ['Too deep, in the end.', 'And then they sealed it and left.'])]}],
  ash: [
    {k: 'view', w: 3, beats: [B('say', 'hero', ['Daylight. Real daylight.', 'Smoke on the hills. That\'s Cinderhold.']), B('act', 'all', 'look', 2), B('say', 'other', ['My eyes. Give me a moment.', 'I never thought I\'d miss the sun.'])]},
    {k: 'ash', w: 2, beats: [B('fx', 'ash', 'north'), B('say', 'other', ['Ash on the wind.', 'You can taste the forges from here.'])]},
    {k: 'tale', w: 2, beats: [B('say', 'lead', ['Down the hill and we\'re done.', 'Gunnhild owes us a drink.']), B('say', 'other', ['Several.', 'The road under the mountain. We walked it.'])]}]};
// the other epics' countries (iq-m5-219): the high fells, the snowfields, the old forest, the drowned fen
TREK_EV.fells = [
  {k: 'view', w: 3, beats: [B('say', 'hero', ['Whitecrown. Above the cloud.', 'You can see the whole of the Fells from here.', 'Hay meadows, all the way down.']), B('act', 'all', 'look', 2), B('say', 'other', ['Worth every step.', 'Keep moving, it\'s further than it looks.'])]},
  {k: 'wild', w: 3, npcs: [{look: 'deer', at: 'north', big: .8}], beats: [B('say', 'hero', ['Ibex. On the crag.', 'Marmots, whistling.', 'An eagle, see it?']), B('npc', 0, 'south'), B('say', 'other', ['Lucky thing, up here.', 'Let it be.'])]},
  {k: 'ford', w: 2, beats: [B('say', 'lead', ['Meltwater. The rope\'s fixed: hold on.', 'Cold enough to stop your heart. One at a time.']), B('act', 'hero', 'lift', 3), B('fx', 'splash', 'mid'), B('say', 'other', ['My boots will never dry.', 'Across. Next.'])]},
  {k: 'mule', w: 2, npcs: [{look: 'horse', at: 'set', name: 'A pack mule', big: .8, tint: '#8a7258'}], beats: [B('say', 'other', ['The mule\'s found the only puddle on the mountain.', 'Come on, you.']), B('act', 'hero', 'lift', 3), B('say', 'lead', ['Leave it, it\'ll follow.', 'Steady with it.'])]},
  {k: 'cairn', w: 2, beats: [B('say', 'hero', ['A cairn. Add a stone, for luck.', 'Ribbons on the cairn. Old ones.']), B('act', 'hero', 'kneel', 2), B('say', 'other', ['For the ones who didn\'t come down.', 'For luck, then.'])]},
  {k: 'fight', w: 2, foes: [{kind: 'e_wolf', n: 2, at: 'north'}], beats: [B('say', 'hero', ['Wolves! Above!', 'On the ledge!']), B('fight', {flee: .5}), B('say', 'other', ['They\'ll think twice.', 'Everyone still standing?'])]},
  {k: 'tale', w: 2, beats: [B('say', 'lead', ['Maud says the Brothers ring for the snow, not the hour.', 'The bell\'s been rung every winter for three hundred years.']), B('say', 'other', ['And now nothing.', 'Then something\'s wrong up there.'])]}];
TREK_EV.rime = [
  {k: 'white', w: 3, beats: [B('say', 'hero', ['White. Just white, all the way.', 'The sun never gets up, out here.']), B('act', 'all', 'warm', 3), B('say', 'other', ['Goggles on. It burns the eyes.', 'Keep together.'])]},
  {k: 'dogs', w: 3, npcs: [{look: 'wolf', at: 'set', name: 'A sledge dog', big: .7, tint: '#d8d0c0'}], beats: [B('say', 'other', ['The dogs know the way better than we do.', 'Good dog. Good.']), B('act', 'hero', 'kneel', 2), B('say', 'lead', ['Ulf says rest them every hour.', 'On, before they stiffen.'])]},
  {k: 'lights', w: 2, beats: [B('say', 'hero', ['Look up. The sky\'s on fire. Green.', 'The northern lights.']), B('act', 'all', 'look', 3), B('say', 'other', ['I\'ll remember this.', 'Beautiful. And freezing.'])]},
  {k: 'cold', w: 3, beats: [B('say', 'other', ['I can\'t feel my face.', 'This cold has teeth.']), B('act', 'all', 'warm', 3), B('say', 'lead', ['Close up. Share the warmth.', 'Keep moving. Stopping kills.'])]},
  {k: 'fight', w: 2, foes: [{kind: 'e_rime', n: 2, at: 'north'}], beats: [B('say', 'hero', ['The snow\'s standing up!', 'Shapes! In the snow!']), B('fight', {flee: .5}), B('say', 'other', ['Just snow again.', 'Fire. We need fire.'])]},
  {k: 'wolves', w: 2, foes: [{kind: 'e_wolf', n: 3, at: 'cover'}], beats: [B('say', 'hero', ['They\'ve been shadowing us for an hour.', 'Wolves. Closing in.']), B('fight', {flee: .6}), B('say', 'other', ['Gone. For now.', 'Keep the fire going tonight.'])]},
  {k: 'tale', w: 2, beats: [B('say', 'lead', ['Ulf says the furriers know these plains better than anyone.', 'A week out, and the snow twice.']), B('say', 'other', ['Then they\'re dug in somewhere.', 'Let\'s hope.'])]}];
TREK_EV.weald = [
  {k: 'trees', w: 3, beats: [B('say', 'hero', ['That trunk\'s as wide as a house.', 'You can\'t see the tops.']), B('act', 'all', 'look', 2), B('say', 'other', ['Older than the realm, I\'d say.', 'Makes you feel small.'])]},
  {k: 'wild', w: 3, npcs: [{look: 'deer', at: 'north', big: .9}], beats: [B('say', 'hero', ['A stag. Look at him.', 'Boar tracks, fresh.', 'Owls, already.']), B('npc', 0, 'south'), B('say', 'other', ['Let him go.', 'Quiet. Let it pass.'])]},
  {k: 'stone', w: 2, beats: [B('say', 'hero', ['A waystone. Birds carved on it.', 'Another of the bird stones.']), B('act', 'hero', 'kneel', 2), B('say', 'lead', ['Linnet says they mark the old path.', 'Then we\'re on it still.'])]},
  {k: 'blight', w: 2, beats: [B('say', 'other', ['Grey. The bark\'s gone grey here.', 'It smells like ash.']), B('fx', 'ash', 'north'), B('say', 'lead', ['The blight. Don\'t touch it.', 'Keep going. We\'ll come back for it.'])]},
  {k: 'ferry', w: 2, npcs: [{look: 'tf_man_c', at: 'set', name: 'A Wealdkin ferryman'}], beats: [B('say', 'npc0', ['The Wend is slow here, but deep. Sit still.', 'Mind the mist. I know the way.']), B('act', 'all', 'sit', 3), B('say', 'other', ['I can\'t see the far bank.', 'He knows where he\'s going.'])]},
  {k: 'fight', w: 2, foes: [{kind: 'e_hound', n: 2, at: 'cover'}], beats: [B('say', 'hero', ['In the briars! Hounds!', 'Something grey, coming fast!']), B('fight', {flee: .5}), B('say', 'other', ['Briar hounds. The blight\'s own.', 'Burn the thorns off your boots.'])]},
  {k: 'tale', w: 2, beats: [B('say', 'lead', ['Linnet says Larkspire lights its lanterns tier by tier.', 'The Wealdkin stayed above ground when the rest went under the hills.']), B('say', 'other', ['I\'d like to see that.', 'And they\'re asking us for help.'])]}];
TREK_EV.marsh = [
  {k: 'mist', w: 3, beats: [B('say', 'hero', ['Mist so thick I can\'t see my hand.', 'The causeway just ends in white.']), B('act', 'all', 'look', 2), B('say', 'other', ['Keep to the white stones.', 'Lantern up.'])]},
  {k: 'water', w: 3, beats: [B('say', 'other', ['Black water. Something moved in it.', 'Alder roots like fingers.']), B('fx', 'splash', 'mid'), B('say', 'lead', ['Keep to the stones. Don\'t look in.', 'Steady. It\'s only a fish.'])]},
  {k: 'boat', w: 2, npcs: [{look: 'tf_man_a', at: 'set', name: 'A stilt-folk boatman'}], beats: [B('say', 'npc0', ['Sit low. The boat tips.', 'Not far now.']), B('act', 'all', 'sit', 3), B('say', 'other', ['I hate boats.', 'Quiet water. Too quiet.'])]},
  {k: 'fight', w: 2, foes: [{kind: 'e_drowned', n: 2, at: 'cover'}], beats: [B('say', 'hero', ['Out of the water! Up!', 'Hands! Grabbing!']), B('fight', {flee: .5}), B('say', 'other', ['The court\'s drowned.', 'Back in you go.'])]},
  {k: 'tale', w: 2, beats: [B('say', 'lead', ['The tally-keeper said the black knot is Oswin\'s.', 'The court was green once, they say.']), B('say', 'other', ['What did he do to it?', 'We\'ll find out.'])]}];
TREK_EV.road = TREK_EV.ash;
/* a trek's leg: walk, one or two things happen, walk on; the director keeps any stretch with nothing in it under
   EPIC_TUNE.dull (a walk across a scene's map is well under it), and never sets the same thing twice running */
export function trekLeg(seed, country, i, prev){ const r = rng(hashSeed('trekleg', seed, i)), L = TREK_EV[country] || TREK_EV.road, beats = [B('walk', 'mid')], foes = [], npcs = [];
  const pick = (no) => { const pool = L.filter(e => !no.includes(e.k)); let t = pool.reduce((a, e) => a + e.w, 0)*r(); for (const e of pool){ t -= e.w; if (t <= 0) return e; } return pool[0]; };
  const used = prev ? [prev] : [], n = 1 + (r() < .55 ? 1 : 0);
  for (let k = 0; k < n; k++){ const e = pick(used); if (!e) break; used.push(e.k); if (e.foes) for (const f of e.foes) foes.push(Object.assign({}, f)); const off = npcs.length;
    for (const q of e.npcs || []) npcs.push(Object.assign({}, q));
    for (const b of e.beats) beats.push(b[0] === 'npc' ? [b[0], b[1] + off, b[2]] : b.slice());
    if (k + 1 < n) beats.push(B('walk', 'north')); }
  beats.push(B('walk', 'end'));
  return {beats: {any: beats}, foes, npcs, kinds: used.slice(prev ? 1 : 0)}; }
/* the set pieces, havens and the walks in and out: their beats (the puzzle worked by the hero best at it, sim/puzzles.js
   trekPuzzle, its plain-English dice said aloud) */
function setBeats(g, O, S, r){ const P = EPICS[O.id], party = O.party.map(n => ({name: n, cls: g.heroes[n].cls, lv: g.heroes[n].lv, traits: g.heroes[n].traits || []}));
  let pz = null; if (S.puzzle && PZM.trekPuzzle){ try { pz = PZM.trekPuzzle(S.puzzle, party, r); } catch (e) { pz = null; } }
  if (!pz){ const best = party[Math.floor(r()*party.length)] || party[0]; pz = {solved: r() < .8, by: best ? best.name : null, say: 'SPOTTED IT', cost: 0, hurt: []}; }
  const by = pz.by || O.party[0];
  if (S.lines){ const line = q => q[0] === 'fx' ? B('fx', q[1], 'set') : B('say', q[0], q[1]), L = S.lines;      // (each stage's own words, iq-m5-219)
    const work = S.puzzle ? [B('act', 'hero', 'rummage', 4), B('say', 'hero', pz.say || (pz.solved ? 'Got it!' : 'It won\'t give.'))] : [B('wait', 2)];
    const after = pz.solved || !S.puzzle ? [...(L.ok || []).map(line), B('walk', 'end')] : [B('fx', L.fx || 'rocks', 'mid'), B('say', 'lead', 'Back! Wrong way.'), B('wait', 2), B('act', 'hero', 'rummage', 4), B('say', 'hero', 'There. The long way, but it gives.'), B('walk', 'end')];
    return {beats: [B('walk', 'set'), ...(L.intro || []).map(line), ...work, ...after], by, pz}; }
  const intro = {door: [B('walk', 'set'), B('say', 'lead', 'The Door of Marks. Gunnhild said it would be here.'), B('say', 'hero', 'Lamp-script. The miners\' own marks.')],
    pillars: [B('walk', 'mid'), B('say', 'hero', 'Our light doesn\'t even reach the roof.'), B('say', 'lead', 'Gears. The light-wells. Open them.')],
    bellows: [B('walk', 'mid'), B('say', 'hero', 'The great bellows. If we can turn the wheel...'), B('say', 'lead', 'Then the forges light. Let\'s see.')]}[S.piece] || [B('walk', 'mid')];
  const work = [B('act', 'hero', 'rummage', 4), B('say', 'hero', pz.say || (pz.solved ? 'Got it!' : 'It won\'t give.'))];
  const after = pz.solved ? {door: [B('fx', 'rocks', 'set'), B('say', 'other', 'It\'s opening. Feel that cold.'), B('walk', 'end')], pillars: [B('fx', 'candle', 'north'), B('fx', 'candle', 'south'), B('say', 'other', 'Daylight. Down here.'), B('walk', 'end')], bellows: [B('fx', 'fire', 'mid'), B('say', 'other', 'The forges! They\'re glowing!'), B('walk', 'end')]}[S.piece] || [B('walk', 'end')]
    : [B('fx', 'rocks', 'mid'), B('say', 'lead', 'Wrong. Back, back!'), B('wait', 2), B('act', 'hero', 'rummage', 4), B('say', 'hero', 'There. The long way, but it gives.'), B('walk', 'end')];
  return {beats: [...intro, ...work, ...after], by, pz}; }
const GREET = {under: 'Come in, come in. Mind the lamps.', snow: 'In, quick, before the wind follows you.', fells: 'Sit, sit. There\'s broth on.', rime: 'In out of the cold. Sit by the stove.', weald: 'Welcome. Drink from the spring; it is clean.', marsh: 'Mind the boards. Come in, come in.'};
/* a Keeper of the tower's stair: a word by what they keep there, another to those they have seen before (iq-m5-450; the words only: as many beats as any haven) */
const KEEP_SAY = {
  gallery: [['Come and look while it\'s clear. Then sit.', 'Shoes off the brass, please. Fire\'s there.'], ['Back again! It\'s clearer than last time.', 'I saw you coming three turns down.'], ['Sleep. I\'ll keep an eye on it all.', 'Rest. Somebody\'s always looking out.']],
  chapel: [['Peace on you. The fire\'s there, there\'s room by it.', 'Come in quietly, if you would. Sit.'], ['You came back. I did ask.', 'I kept a candle going. Sit down.'], ['Sleep well. I\'ll keep the candles.', 'Rest. I\'ll say a word for the stair ahead.']],
  workshop: [['Mind the bench. Anything bent, leave it by me.', 'Come in, come in. Not there, that\'s wet glue.'], ['You again! What have you broken this time?', 'I wondered when I\'d see that strap again.'], ['Sleep. I\'ll try to be quiet. I won\'t manage it.', 'Rest. The hammering stops at dark. Mostly.']],
  garden: [['Mind the seedlings. The fire\'s past the beans.', 'Come in. Smell that? That\'s only thyme.'], ['Look at you. And look how the beans have come on!', 'You\'re back! They\'ve grown since you saw them.'], ['Sleep. Things grow better for it. So do you.', 'Rest. There\'s soup in the morning.']],
  watch: [['Stand easy. Nothing\'s come by me tonight.', 'You\'re safe behind this door. Sit down.'], ['I know that step. Come in, stand easy.', 'You lot. Good. I\'d rather it was you.'], ['Sleep. I\'ve got the door.', 'Rest. I\'ll wake you if I have to.']],
  pump: [['Come in. The floor\'s wet, it\'s always wet.', 'Can\'t stop pumping. The fire\'s behind me.'], ['You again! Still dry, thanks to me.', 'Back, are you? Well, I\'m still at it.'], ['Sleep. You\'ll get used to the pump.', 'Rest. If it goes quiet, then get up.']],
  ossuary: [['Come in. They don\'t mind company.', 'Sit by the fire. This side\'s for the living.'], ['Walking in again! I like that in a visitor.', 'You\'re back, and on your feet. Good.'], ['Sleep. It\'s very quiet here.', 'Rest. They\'ll not trouble you. They\'re mine.']],
  lamps: [['Come into the light. There\'s plenty of it.', 'Mind the oil. Sit where it\'s warm.'], ['You brought my lamps\' light back up. Sit.', 'There you are. I left one burning for you.'], ['Sleep. I\'ll turn them low, not out.', 'Rest. There\'ll be a lit one by each of you.']],
  boats: [['Mind the edge. It\'s deeper than it looks.', 'Come in, come in. Don\'t sit in the boat.'], ['Dry feet this time! Come and sit.', 'You\'re back. She still floats, look.'], ['Sleep. It laps a bit. It\'s company.', 'Rest. Nothing comes up out of there. Not often.']]};
function havenBeats(S, known){ const K = S.keeper, KS = K && S.map === 'landing' && S.land && KEEP_SAY[S.land.layout];
  if (KS) return [B('walk', 'mid'), B('say', 'npc0', KS[known ? 1 : 0]), B('say', 'lead', 'We\'re grateful. Truly.'), B('act', 'cleric', 'bandage', 3), B('act', 'all', 'warm', 4), B('say', 'npc0', KS[2])];
  if (S.city) return [B('walk', 'mid'), B('say', 'hero', 'Look up. The lanterns.'), B('act', 'all', 'look', 3), B('say', 'npc0', 'Be welcome in Larkspire. The council will see you at first light.'), B('say', 'lead', 'We\'re honoured. Truly.'), B('act', 'all', 'warm', 3), B('say', 'other', 'I could stay a year.')];
  return K ? [B('walk', 'mid'), B('say', 'npc0', GREET[S.country] || GREET.under), B('say', 'lead', 'We\'re grateful. Truly.'), B('act', 'cleric', 'bandage', 3), B('act', 'all', 'warm', 4), B('say', 'npc0', 'Rest. The dark will keep.')]
  : [B('walk', 'mid'), B('say', 'lead', 'We rest here. It\'s as safe as anywhere down here.'), B('act', 'cleric', 'bandage', 3), B('act', 'all', 'warm', 4), B('say', 'other', 'Warm, for once.')]; }
export function sceneOpts(g, O, N){
  ensureFoes();
  const P = EPICS[O.id], S = P.stages[O.si] || P.stages[P.stages.length - 1], r = rng(hashSeed(O.seed, 'scene', O.si, N.kind, N.i || 0, O.try, O.seq)), names = O.party.filter(n => g.heroes[n]);
  const party = partyOf(g, names), level = Math.max(1, Math.round(party.reduce((a, p) => a + p.lv, 0)/Math.max(1, party.length)));
  const map = S.map || (S.country === 'under' ? 'gallery' : 'pass'), land = S.land || (S.country === 'under' ? {terrain: 'under', region: 'frostspine', open: false} : {terrain: 'peaks', region: 'frostspine'});
  let spec = null, foes = [], npcs = [], title = S.name, kinds = [];
  if (N.kind === 'leg'){ const L = trekLeg(O.seed + O.si*31 + O.try, S.country || 'road', N.i, O.lastEv); spec = {beats: L.beats, map}; foes = L.foes; npcs = L.npcs; kinds = L.kinds; O.lastEv = L.kinds[L.kinds.length - 1]; }
  else if (N.kind === 'set'){ const X = setBeats(g, O, S, r); spec = {beats: {any: X.beats}, map}; O.puz = (O.puz || []).concat([{stage: S.id, kind: S.puzzle, solved: X.pz.solved, by: X.by}]);
    if (!X.pz.solved && X.pz.cost) O.cost = (O.cost || 0) + X.pz.cost; }
  else if (N.kind === 'haven'){ spec = {beats: {any: havenBeats(S, S.map === 'landing' && ((((g.realm.unending || {}).records || {})[P.way] || {}).you || {}).floor > S.n)}, map}; if (S.keeper) npcs = [{look: S.keeper.look || 'tf_man_d', at: 'set', name: S.keeper.name}];
    if (S.fight){ spec.beats.any = [B('walk', 'mid'), ...S.fight.lines.map(q => B('say', q[0], q[1])), B('fight', {flee: .7}), B('say', 'lead', 'Bar the door. Now we rest.'), B('act', 'all', 'warm', 3)]; foes = S.fight.foes.map(f => Object.assign({}, f)); }
    if (S.piece === 'bellows'){ const X = setBeats(g, O, Object.assign({}, S, {puzzle: 'cagelift'}), r); spec.beats.any = X.beats.slice(0, -1).concat([B('say', 'hero', 'Iron. Moving. The guardians!'), B('fight', {flee: .7}), B('say', 'lead', 'Down. All of them. Now we rest.')]); foes = [{kind: 'e_guardian', n: 2, at: 'north'}]; } }
  else if (N.kind === 'walkout') spec = {beats: {any: [B('say', 'lead', 'Enough for now. Back the way we came.'), B('walk', 'start')]}, map};
  else if (N.kind === 'walkin') spec = {beats: {any: [B('say', 'lead', 'We know this way. Straight on to the haven.'), B('walk', 'end')]}, map};
  else if (N.kind === 'turnback') spec = {beats: {any: [B('say', 'lead', 'We turn back and fill the packs. No shame in it.'), B('walk', 'start')]}, map};
  else if (N.kind === 'carried') spec = {beats: {any: [B('wait', 2), B('say', 'npc0', 'Easy now. You\'re safe. We found you.'), B('act', 'npc0', 'bandage', 3)]}, map};
  else if (N.kind === 'after') spec = {beats: {any: [B('walk', 'mid'), ...(S.after ? S.after.map(q => B('say', q[0], q[1])) : [B('say', 'lead', ['Breathe. Count heads.', 'Everyone here? Good.', 'On, when you\'re ready.'])]), B('act', 'cleric', 'bandage', 2), B('say', 'other', S.country === 'under' ? ['Still in one piece.', 'Lamps up. Let\'s keep moving.', 'Quiet, now. Listen.'] : ['Still in one piece.', 'On, then.', 'That was hard won.'])]}, map};
  else if (N.kind === 'approach') spec = {beats: {any: APPROACH[S.country] ? APPROACH[S.country]() : APPROACH.under()}, map};
  else if (N.kind === 'flee') spec = {beats: {any: [B('say', 'lead', S.country === 'under' && O.id === 'karrow' ? 'Run! For the stair!' : 'Back! Now, all of us!'), B('fx', S.country === 'weald' || S.country === 'marsh' ? 'leaves' : 'rocks', 'mid'), B('walk', 'end'), B('say', 'other', 'Everyone? Everyone here?')]}, map};
  if (N.kind === 'carried') npcs = [{look: (P.stages[O.haven] || {}).keeper ? P.stages[O.haven].keeper.look : (P.guide || {}).look || 'tf_man_d', at: 'set', name: (P.stages[O.haven] || {}).keeper ? P.stages[O.haven].keeper.name : (P.guide || {}).name || 'A treasure hunter'}];
  // the allied guilds march with the Company (the Road to Ashgate): two of their people in every scene of the march
  if (P.allies && (N.kind === 'leg' || N.kind === 'set' || N.kind === 'haven')){ const A = ((g.realm.rivals || {}).list || []).filter(q => q.alive && (q.stand || 0) >= 25).slice(0, 2);
    for (const q of A) npcs.push({look: q.id % 2 ? 'tf_man_b' : 'tf_woman_b', at: npcs.length ? 'south' : 'north', name: `${q.name}'s blade`}); }
  const hpStart = N.kind === 'carried' ? Object.fromEntries(names.map(n => [n, .4])) : Object.assign({}, O.hp || {});
  return {seed: hashSeed('epicscene', O.seed, O.si, N.kind, N.i || 0, O.try, O.seq) >>> 0, id: 'epic:' + O.id + ':' + S.id + ':' + N.kind, map, land, level, party, hpStart,
    luck: 1, branch: null, grade: P.grade, night: false, charter: g.charter ? {care: g.charter.care, edicts: (g.charter.edicts || []).slice()} : null,
    kit: kitOf(P, S), foes, npcs, vars: {hero: N.kind === 'set' ? (setHero(O) || names[0]) : names[Math.floor(r()*names.length)] || names[0]}, spec, title: S.name.toUpperCase(), sub: P.name, kinds}; }
/* the kit as the view draws it on the heroes (view/epickit.js): furs in the snow and the high country, rope, the lantern underground */
const kitOf = (P, S) => { const has = k => (P.kit || []).includes(k), c = S.country; return {fur: has('furs') && (c === 'snow' || c === 'fells' || c === 'rime'), rope: has('rope'), lantern: has('lantern') && (c === 'under' || c === 'marsh')}; };
/* the dust falling before the master, by its country */
const APPROACH = {under: () => [B('walk', 'mid'), B('fx', 'rocks', 'north'), B('say', 'hero', 'Dust. Falling from the roof.'), B('wait', 2), B('fx', 'rocks', 'set'), B('say', 'lead', 'The lamps are swinging. Something big is coming up.')],
  snow: () => [B('walk', 'mid'), B('fx', 'dust', 'north'), B('say', 'hero', 'The wind\'s changed.'), B('wait', 2), B('say', 'lead', 'Something big up there. Ready yourselves.')],
  rime: () => [B('walk', 'mid'), B('fx', 'dust', 'north'), B('say', 'hero', 'Voices. In the wind.'), B('wait', 2), B('say', 'lead', 'Close up. It\'s coming.')],
  weald: () => [B('walk', 'mid'), B('fx', 'leaves', 'north'), B('say', 'hero', 'The roots are moving.'), B('wait', 2), B('say', 'lead', 'Clean fire ready. Here it comes.')],
  marsh: () => [B('walk', 'mid'), B('fx', 'leaves', 'north'), B('say', 'hero', 'Grey roses. Everywhere.'), B('wait', 2), B('say', 'lead', 'Steady. It knows we\'re here.')]};
APPROACH.fells = APPROACH.snow; APPROACH.ash = APPROACH.under;
const setHero = O => { const p = (O.puz || [])[O.puz ? O.puz.length - 1 : 0]; return p ? p.by : null; };

/* ------------------------------------------------------------------ checks (the policing and the continuity engine) */
export function epicFaults(g){ const E = (g.realm || {}).epics, out = []; if (!E) return out; const T = g.realm.trip;
  if (E.on && (!T || (T.phase !== 'epic'))) out.push('an epic is on but the Company\'s trip is not');
  if (T && T.phase === 'epic' && !E.on) out.push('the Company is on an epic that is not on');
  if (T && T.phase === 'epic') for (const n of T.party || []) if ((T.carry || []).includes(n)) out.push(`${n} is walking and carried at once`);
  if (E.on){ const O = E.on, P = EPICS[O.id]; if (!P) out.push('an epic that does not exist'); if (O.cur && O.cur.k === 'scene' && !(O.cur.time > 0)) out.push('a scene with no length');
    for (const b of BUDGETS) if (!(O.bud[b] >= 0 && O.bud[b] <= 1)) out.push(`a budget out of bounds: ${b}`);
    for (const n of O.party) if (!g.heroes[n]) out.push(`${n} is on the epic but no longer of the guild`); }
  return out; }
export { CHARTER };

/* ------------------------------------------------------------------ the tips (view/tips.js addTips), each with its HOW */
const ET = (title, what, forWhat, how, page) => ({title, what, forWhat, how, page: page || 'epics'});
export const EPIC_TIPS = {
  epic: ET('An epic journey', 'A long quest played as one journey: walking stages, havens to rest at, grand dungeon stretches, set pieces and a great foe at the end. It is the Company\'s alone, and you watch it from the first step to the last.', 'One-of-a-kind rewards, trophies, new routes across the map, and a tale the guild keeps.', 'It waits in the quest book as AN EPIC JOURNEY once the Company nears its level. Osric asks on a card when it is ready: TAKE IT ON, and the Company goes to the trailhead, buys its kit and sets out while you watch.'),
  epicAsk: ET('Take it on, or not yet', 'Osric thinks the Company is ready for an epic journey: its level against the journey\'s, its gear fit to fight, everyone fit and together, the hall safe, the season right.', 'Your yes is the only thing that begins one.', 'TAKE IT ON on the card or in the quest book sends the Company to the trailhead. NOT YET: he asks again in a week or so. The Charter\'s EPIC JOURNEYS switch can stop him asking.'),
  epicsCharter: ET('Epic journeys and the Charter', 'Whether Osric suggests an epic journey on a card when the Company is ready (ASK ME), or never (NEVER SUGGEST).', 'Fewer cards, if you would rather choose them in the quest book.', 'Tap it on the Charter, under EPIC JOURNEYS. Either way only your yes begins one.'),
  'epicsCharter:ask': ET('Ask me', 'Osric asks you on a card when the Company is ready for an epic journey.', 'You hear of each one when it suits the Company.', 'Tap it on the Charter, under EPIC JOURNEYS.'),
  'epicsCharter:never': ET('Never suggest', 'Osric never asks. The journeys wait in the quest book.', 'No cards about them.', 'Tap it on the Charter, under EPIC JOURNEYS; TAKE IT ON in the quest book when you want one.'),
  epicStage: ET('The stage', 'Where the Company is on its journey: a trek, a haven, the deep (a stretch of grand dungeon), a set piece, or the great foe at the end. Nothing says how much is left.', 'Each stage ends at a good place to stop, saved.', 'Watch under COMPANY; tap the line for THE WAY SO FAR.'),
  'epicBudget:warm': ET('Warmth', 'How warm the Company is: furs and fires against the snow and the cold deep, said in words (plenty, enough, getting low, running low).', 'Running low, the Company turns back to its haven, or under a Bold Charter presses on at a cost.', 'Furs are bought at the trailhead; every haven fills it again.'),
  'epicBudget:light': ET('Light', 'Lantern oil and the lamps relit along the way: underground, light comes only from what is carried or relit. The Lightless shy from it.', 'Running low, the Company turns back to its haven, or under a Bold Charter presses on at a cost.', 'Lanterns and oil are bought at the trailhead; every hall won relights some lamps, and every haven fills it.'),
  'epicBudget:food': ET('Food', 'What is left in the packs.', 'Running low, the Company turns back to its haven, or under a Bold Charter presses on at a cost.', 'Dried food is bought at the trailhead; every haven fills the packs.'),
  epicBudget: ET('The budgets', 'Warmth, light and food on an epic journey, each said in words.', 'The Company does the sensible thing when one runs low: back to a haven, or on at a cost under a Bold Charter.', 'The kit bought at the trailhead fills them; havens fill them again.'),
  epicStop: ET('A good place to stop', 'The end of a stage: the game is saved here. At a haven the wounded are mended and the packs filled.', 'Stop for the day here, or go on.', 'CONTINUE goes on. At a haven, LEAVE FOR NOW walks the Company back out to the trailhead; the way to the haven stays known, and TAKE IT ON in the quest book goes back in. The card waits a little for you, then the Charter\'s call goes on.'),
  epicLair: ET('The great foe', 'The journey\'s master, built at its own size with its own moves. Before it the Company stands at the door: go in and fight, or fall back.', 'It is the journey\'s trophy and its hardest fight.', 'GO IN or FALL BACK on the card, then CONFIRM; the Steward\'s call by the Charter is said on the card and goes ahead if you do not answer. Beaten, the Company is carried back to its haven and may try again: the foe remembers them.'),
  epicWay: ET('The way so far', 'A hand-drawn route of only what the Company has walked on its journey, the stages passed by name, who is with it, its kit and its budgets. Never what is left.', 'To see how far the Company has come.', 'Tap THE WAY SO FAR under the epic\'s scene, or the stage line under the header.'),
  epicWaits: ET('The journey waits', 'While you look at another place (the hall, the map, a town) the epic waits for you, so nothing is missed. The rest of the realm goes on.', 'Nothing of the journey is played without you.', 'Tap BACK TO IT, or COMPANY in the tab bar, to go back to it. Sheets over the journey let it play on behind them.'),
  epicHaven: ET('A haven', 'A safe place on the journey: the wounded mend, the packs are filled and the game is saved. If the whole party goes down, those who live there carry it back to the last haven.', 'Where the Company rests, and where it can leave for now.', 'Reached as the journey goes on; LEAVE FOR NOW on a haven\'s card walks back out, and the way in to it stays known.'),
  epicCompany: ET('Who goes', 'The founders always go; seats five and six are yours as ever. Nobody joins mid-journey: nobody could reach them there.', 'Fights and some stretches grow to fit a Company of five or six.', 'Fill the Company\'s seats on the Company sheet before you take a journey on.'),
  greatStar: ET('A great star', 'About one falling star in four over the Shatter comes down bright enough to be seen from every hold in the north.', 'For a month after it, the claim-reeve of Starfall asks a guild to race for its heart: The Starfall, an epic journey.', 'Watch the realm map at night once the north is open; the feed says when one falls. Osric suggests it from rank A when the Company is near level seventy-six.'),
  hoarfastEpic: ET('Beyond the Hoarfast', 'The longest journey in the game: by dog-sled out over the ice sheet in the Long Night to the World\'s Edge.', 'The Hollow Jarl and the Crowned Light, and Frostwold\'s thanks.', 'Begun only in Deepwinter from Frostwold, at rank S, when Jarl Hroa asks and Osric thinks the Company ready (near level ninety).'),
  epicChoice: ET('A choice on the way', 'A decision on the journey that changes how it goes: the way through the Wealdkin\'s wood, the road on past the Thousand Pillars, or the way up Whitecrown.', 'Which stretches the Company walks, how long it takes, and how the people of the country think of the guild.', 'Tap the way you want on the card; the Steward\'s call by the Charter is marked and taken if you do not answer.'),
  epicStory: ET('The story\'s journeys', 'Three chapters of the story walked as epic journeys on top of their other steps: The Ninth Level, The White Causeway and The Road to Ashgate.', 'The story goes on once each is done.', 'When its act reaches it, TAKE IT ON in the quest book (AN EPIC JOURNEY) and watch it.', 'storyepics'),
  skyiron: ET('Skyiron', 'The Mattock Kings\' meteoric iron, brought home from Karrowdeep: blue-grey and lighter than it looks.', 'A commission forged in skyiron has its own look, at the usual power.', 'Walk The Long Dark of Karrowdeep. At the forge\'s COMMISSIONS, set IN SKYIRON before ORDER; a piece takes two bars.', 'skyiron'),
  underway: ET('The Underway', 'The Mattock Kings\' Lamp Road under the mountains, between the West Door above Hrimgard and the East Gate above Cinderhold, its lamps lit again.', 'A quicker way on foot between Hrimgard and Cinderhold.', 'Walk The Long Dark of Karrowdeep; from then on journeys between the two go by it when it is quicker.', 'skyiron'),
  summitCairn: ET('The summit cairn', 'A cairn of stones on Whitecrown\'s ridge with the guild\'s banner on its pole, left when the bell was rung again.', 'The realm sees the guild was there.', 'Ring the bell on The Bell on Whitecrown; the realm map shows it on the summit.', 'highcountry'),
  epicKit: ET('The kit', 'What the Company buys at the trailhead for the journey: lanterns and oil, rope, food, furs, ice axes, goggles, as it needs. Drawn on the heroes and carried in the pack.', 'It fills the warmth, light and food it sets out with.', 'Bought on its own at the trailhead from the guild\'s gold, booked in the ledger as purchases. With too little gold it sets out with less.')};

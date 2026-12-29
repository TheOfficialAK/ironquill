/* New places on today's map (the user, 23 Dec: "more in each place and then new places simultaneously"; the plan
   world-growth/new-places.md): lasting hamlets set in the map's empty stretches, each built round one thing the game had
   nowhere. Rows of the same shape as the north's (sim/northplaces.js), joined to it in PLACE_SIGS, which every registry
   reads (the town's plots, the building's look and footprint, the activities, the keepers, the tips, the set pieces).
     Sallowbar, on the great south road's river (sim/world.js; its lifting bridge view/places/liftbridge.js):
       winding the bar (the bar house, by day)     a hero turns the winch that lifts the king's bar for the ore barges
       the bar book (the bar house, by night)      a hero keeps the bar by lantern and reads what every traveller signed:
                                 for some days the Heartland's roads hold fewer surprises (sim/puhooks.js barOn)
     Hartsmend, the beast-menders' hamlet under Vellmarch's woods:
       the snare walk (out from the mending house, by day)   a hero walks the poachers' lines with the menders, cutting
                                 beasts free: for some days Vellmarch's roads hold fewer surprises (snareOn)
       sitting up (the mending house, by night)    a hero sits with a hurt beast till morning: spirits, strain let out
     Breachwall, the march fort broken in the old wars (its wall and breach view/citymap.js marchWall):
       the breach (the muster tower, by day)       a hero lays a course in the breach with the masons: PU.breach.n counts
                                 the courses, and the gap in the wall is drawn closed by as much (breachOf), for good
       the wall watch (the muster tower, by night)  a hero stands the old garrison's watch on the wall walk
     The Halfspan, the market on half a bridge (view/citymap.js TOWN_RIVER half):
       under the span (the toll tower, by day)     a hero goes down the piers for what the river has left there
       the end lamp (the toll tower, by night)     a hero lights the lamp at the broken end: for some days the Gloamfen's
                                 roads hold fewer surprises (sim/puhooks.js, span)
     Turfstead, the houses dug into one long hill (view/citymap.js turfHill):
       the buried house (the herd hall, by day)    a hero digs at the house that the hill came down on: PU.dig.n counts the
                                 days, and it is drawn dug out by as much (digOf), for good
       the herd comes down (the herd hall, towards evening)   a hero brings the goats off the hill: for some days the
                                 Frostspine's roads hold fewer surprises (sim/puhooks.js, herd)
     Merchants' Rise, the rich men's villas (view/citymap.js villaRow):
       the feast watch (the long gallery, of an evening)   a hero stands guard over a feast laid out of doors
       sat for a portrait (the long gallery, by day)       a hero is painted: PU.portraits names who hangs in the gallery
     Orrinsrest, the cloister of small holy things (view/citymap.js cloister; never a relic of the guild's, sim/relics.js):
       the airing (the hall of small things, by day)       a hero carries one of them once round the cloister with a keeper
       the vigil (the hall of small things, by night)      a hero sits up with them by lamplight, 21:00 to 03:00
     The Guildmoot, the field where every guild may camp and none may draw (view/citymap.js mootField; sim/moot.js):
       the ring (the marshal's lodge, by day)      a hero spars a hand of a guild camped there: gear, level and skills say
                                 who has the better of it (no die), bruises only, a session of drill (sim/people.js DRILL)
       the moot fire (the marshal's lodge, by night)       a hero sits at the one fire with the other guilds' watch
     Barefold, the old camp of the Ashen Cult lived in by those who walked out of it (view/citymap.js coldCamp):
       the altar bread (the shoe house, by day)    a hero bakes at the altar, an oven now
       the cold watch (the shoe house, by night)   a hero stands the fence with people who know how the Cult moves: for some
                                 days its assault on the hall is known of twelve hours sooner and its raid on a town a night
                                 sooner (sim/puhooks.js coldWord; sim/cult.js, sim/cultwarn.js). Only the Cult's: never another
                                 guild's raid, a dungeon's horde or a beast. None once the Cult is broken
   Every reward is small and capped: no gold, never renown, a breath of experience at most, a wound of an hour. Draws only
   from the stream the life engine passes in, or seeded hashes, so a stay replays exactly. State: g.realm.pu and the
   stay's own record (L.puW), made as they are needed (old saves load as they were). */
import { hashSeed } from './rng.js';
import { NORTH_SIGS } from './northplaces.js';
import { the, The } from './words.js';
import { sparTents, mootTents, mootLines } from './moot.js';
import { DOWNS_SIGS, DOWNS_PRIZES, DOWNS_PRIZE_HOW, downsLines } from './downsigs.js'; import { SOUND_SIGS, SOUND_PRIZES, SOUND_PRIZE_HOW, soundLines } from './soundsigs.js'; import { MERES_SIGS, MERES_PRIZES, MERES_PRIZE_HOW, meresLines } from './meressigs.js';

export const NEW_TUNE = {bar: {days: 6}, snare: {days: 6, bite: .1}, span: {days: 6}, breach: {full: 24, stages: 8, knock: .08}, dig: {full: 18, stages: 6, slip: .08}, herd: {days: 6}, prize: 13, spar: {edge: 1.12, clear: 1.6}, word: {days: 6}};
const dayOf = g => Math.floor(((g && g.clock) || 0)/1800) + 1;
const has = (h, t) => !!h && (h.traits || []).includes(t);
const pick = (r, a) => a[Math.floor(r()*a.length) % a.length];
const PU = g => g.realm.pu || (g.realm.pu = {});
/* the Cult as Barefold sees it: gone, bold enough for the roads (sim/cult.js CULT_AT.roads), or quiet (read from the save:
   cult.js reaches this file round a ring of imports) */
export const cultMood = g => { const C = (g.realm && g.realm.cult) || {}; return C.broken != null ? 'gone' : (C.threat || 0) >= 40 ? 'bold' : 'quiet'; };
const late = c => c.hr >= 20 || c.hr < 3;

/* the breach at Breachwall: the courses laid so far, how many stages the wall is drawn in and which it stands at */
export function breachOf(g){ const B = NEW_TUNE.breach, n = Math.max(0, Math.min(B.full, ((((g && g.realm) || {}).pu || {}).breach || {}).n | 0)); return {n, full: n >= B.full, stage: Math.floor(n*B.stages/B.full)}; }
/* the buried house at Turfstead: the days dug so far, and how much of its front stands in the light */
export function digOf(g){ const B = NEW_TUNE.dig, n = Math.max(0, Math.min(B.full, ((((g && g.realm) || {}).pu || {}).dig || {}).n | 0)); return {n, full: n >= B.full, stage: Math.floor(n*B.stages/B.full)}; }

const BAR = {place: 'sallowbar', bld: 'barhouse', bname: 'the bar house',
  bwhat: 'A squat tower of river stone at the bridge\'s foot, the winch of the king\'s bar on its ground floor and the bar-keeper\'s ledgers above.',
  bfor: 'By day the bar is wound up here for the ore barges; by night somebody keeps it by lantern, with the bar book open on the desk.',
  size: [7, 6], vsize: [6, 6], use: {st: [2, 2], tall: 1.1, chim: 1, sign: 'key', roofMat: 'slate', quoins: 1}, hours: null, role: ['bar-keeper', 'watchman'], group: 'watch', kit: 'hall'};
const MEND = {place: 'hartsmend', bld: 'mendhouse', bname: 'the mending house',
  bwhat: 'A long low barn of split oak under a deep thatch, its stalls bedded with straw, its shelves full of splints, salve and rolled bandage, a stove kept warm all night.',
  bfor: 'The menders bring in what the snares and the hunters leave: by day they set out from here along the lines, by night somebody sits up with the worst of them.',
  size: [10, 6], vsize: [9, 5], use: {st: [1, 1], tall: .95, wide: 1, chim: 1, sign: 'leaf', roofMat: 'thatch'}, hours: [5, 26], role: ['beast-mender', 'farmer'], group: 'horse', kit: 'farm'};
const MUSTER = {place: 'breachwall', bld: 'mustertower', bname: 'the muster tower',
  bwhat: 'The one tower of the old march fort that never fell, its ground floor the masons\' tool store, its upper room still hung with the last garrison\'s cloaks.',
  bfor: 'By day the masons set out from here to the breach; by night the old sergeant calls the watch, and whoever answers goes up on the wall.',
  size: [7, 7], vsize: [6, 6], use: {st: [2, 3], tall: 1.15, chim: 1, sign: 'shield', roofMat: 'slate', quoins: 1}, hours: null, role: ['garrison sergeant', 'mason'], group: 'watch', kit: 'hall'};
const TOLL = {place: 'halfspan', bld: 'tolltower', bname: 'the toll tower',
  bwhat: 'A tall narrow house of the bridge\'s own pale stone at the root of the span, where tolls were taken when there was another side to go to; ropes, hooks and lamp oil on its ground floor.',
  bfor: 'By day the salvagers rope up here and go down the piers; by night the lamp for the broken end is filled and carried out from here.',
  size: [7, 6], vsize: [6, 6], use: {st: [2, 3], tall: 1.1, chim: 1, sign: 'coin', roofMat: 'tilebrown', quoins: 1}, hours: null, role: ['toll-keeper', 'salvager'], group: 'trade', kit: 'goods'};

const HERD = {place: 'turfstead', bld: 'herdhall', bname: 'the herd hall',
  bwhat: 'A long hall sunk to its eaves in the hill, warm at one end from the hearth and at the other from the goats; bells of every size hang along the beam, one for each beast that ever led the herd.',
  bfor: 'By day the diggers take their picks from here to the buried house; towards evening the herders set out up the hill to bring the goats down.',
  size: [9, 6], vsize: [8, 6], use: {st: [1, 1], tall: .9, wide: 1, chim: 1, sign: 'goat', roofMat: 'turf'}, hours: [5, 26], role: ['hill-herder', 'digger'], group: 'horse', kit: 'farm'};
const GALLERY = {place: 'merchantsrise', bld: 'longgallery', bname: 'the long gallery',
  bwhat: 'A long pale house of tall windows, every wall of it hung with portraits, its floor waxed so well that visitors are asked to mind the corner.',
  bfor: 'The merchants give their feasts from here of an evening and want somebody steady to watch over them; by day the painter who keeps it looks for faces worth the paint.',
  size: [10, 6], vsize: [9, 6], use: {st: [2, 2], tall: 1.1, wide: 1, chim: 2, sign: 'crown', roofMat: 'slate', quoins: 1}, hours: [7, 26], role: ['steward', 'painter'], group: 'trade', kit: 'hall'};

const SMALLS = {place: 'orrinsrest', bld: 'smallhall', bname: 'the hall of small things',
  bwhat: 'A plain stone hall with one long window and a floor that people take their boots off for, unasked. Everything in it stands on its own stand, under its own lamp, and none of it is worth a penny.',
  bfor: 'By day the keepers take the small things out for their airing, one at a time, once round the cloister; by night somebody sits up with them, so that nothing that was loved is left alone in the dark.',
  size: [9, 7], vsize: [8, 6], use: {st: [1, 1], tall: 1.25, chim: 0, sign: 'lamp', roofMat: 'slate', quoins: 1, arched: 1}, hours: null, role: ['relic-keeper', 'pilgrim'], group: 'watch', kit: 'hall'};
const MARSHAL = {place: 'guildmoot', bld: 'marshalhall', bname: 'the marshal\'s lodge',
  bwhat: 'A stout timber lodge at the edge of the field with every guild\'s mark burned into its door, the old ones and the gone ones too. The rack by the hearth is for blades: they are hung up on the way in.',
  bfor: 'The moot-marshal keeps the peace of the field from here. By day blunt swords are handed out for the ring; at night the marshal\'s kettle goes out to the one fire that all the guilds share.',
  size: [9, 7], vsize: [8, 6], use: {st: [1, 2], tall: 1.05, wide: 1, chim: 1, sign: 'horn', roofMat: 'thatch', banner: 1}, hours: [5, 26], role: ['moot-marshal', 'groom'], group: 'watch', kit: 'hall'};

const SHOES = {place: 'barefold', bld: 'shoehouse', bname: 'the shoe house',
  bwhat: 'The Cult\'s old meeting hall with its black doors taken off and burned, a long bench down the middle and a wall of shoes. Every pair has a name on a tag, and the names on the lowest shelf have not come yet.',
  bfor: 'Everyone who walks out of the Cult comes here barefoot and goes out shod. By day the altar in the yard is lit for bread; by night two of them stand the fence and listen to the hills.',
  size: [9, 7], vsize: [8, 6], use: {st: [1, 1], tall: 1.1, wide: 1, chim: 1, sign: 'shoe', roofMat: 'slate'}, hours: [5, 26], role: ['shoemaker', 'altar-baker'], group: 'watch', kit: 'hall'};

/* the small things of Orrinsrest, in the order their stands are drawn (view/more/places.js px_reliquary's looks): never a
   relic of the realm's (sim/relics.js), only what somebody once loved */
export const SMALL_THINGS = [
  ['the cracked handbell', 'a bell that called one goat for thirty years'], ['the book with no back', 'a book of hours read until its covers came off'],
  ['the tin lamp', 'a lamp that stood in a window until he came home'], ['the wooden hand', 'a carved hand, worn smooth at the fingertips'],
  ['the left shoe', 'a child\'s left shoe, mended five times'], ['the blue cup', 'a cup with a chip where everyone\'s lip went']];

export const NEW_SIGS = [
  {...BAR, sig: 'sb-kings-bar', act: 'barwind', name: 'The king\'s bar', title: 'winding the king\'s bar',
    what: 'The great south road crosses the Sallow at Sallowbar on a bridge that lifts: the king\'s bar goes up for the ore barges and comes down for the carts, and it takes two at the winch.',
    forWhat: 'The hamlet\'s regard, spirits and a breath of experience.',
    perf: ['at', 'crank', 'winding the king\'s bar up at {b}', 'on the way to the winch at {b}', ['hx_gatewinch', 'f_rack', 'f_barrels']],
    when: 'day', h: [2, 3], need: {train: .7, mates: .3}, trait: {strong: .6, loyal: .3, lazy: -.6}, say: ['Barge below!', 'Round she comes.', 'Hold her there.', 'Mind the carts.'],
    ok: c => c.hr >= 6 && c.hr < 20, prize: 'pz_barpin', how: 'By day, once a day for each hero; strong heroes enjoy it most.', epi: ['Winch-Arm', 'of the King\'s Bar'],
    out: (g, L, name, place, H, r) => { if (r() < .08) return {fx: {mood: -.01, regard: 1}, luck: 0, text: 'The pawl slips at {place} and the winch handle takes {hero} off both feet; the bar drops a hand\'s breadth, the bargeman swears, and nobody is worse than winded.'};
      const strong = has(g.heroes[name], 'strong'); return {fx: {regard: 2, xp: .002, mood: strong ? .05 : .04}, luck: 1, text: pick(r, [
        '{hero} takes a turn at the winch at {place}: the king\'s bar groans up off its bed, an ore barge slides through under it, and the carts wait with their drivers standing up to watch.',
        'Forty turns of the handle bring the bar up at {place}, and {hero} counts every one; the bargemen throw up an apple as they go under.',
        '{hero} winds the bar down behind the last barge at {place} so gently that it settles without a sound, and the bar-keeper, who has seen many hands at that winch, nods.'])}; }},
  {...BAR, sig: 'sb-bar-book', act: 'barwatch', name: 'The bar book', title: 'keeping the bar by night',
    what: 'Every traveller who crosses at Sallowbar signs the bar book and says what the road was like; at night, when the bar is down, somebody sits with it by lantern.',
    forWhat: 'For about six days the Heartland\'s roads hold fewer surprises for the Company; the hamlet\'s regard.',
    perf: ['sit', 'readsit', 'keeping the bar by lantern at {b}, the bar book open', 'on the way to the night watch at {b}', ['f_desk', 'f_bench', 'bench']],
    when: 'night', h: [2, 3], need: {lore: .8, rest: .4}, trait: {vigilant: .6, curious: .4, lazy: -.2}, say: ['Who goes over?', 'Sign here, please.', 'Three carts since dusk.', 'This one cannot spell.'],
    ok: late, prize: 'pz_barquill', how: 'Of a night, once a night for each hero.', epi: ['the Bar-Reader', 'of the Bar Book'],
    out: (g, L, name, place, H, r) => { PU(g).bar = {until: dayOf(g) + NEW_TUNE.bar.days, from: name};
      return {fx: {regard: 1, xp: .001, mood: .03}, luck: 1, done: ['The bar book says where the trouble is: for some days the Heartland\'s roads hold fewer surprises for the Company.'], text: pick(r, [
        '{hero} keeps the bar at {place} through the small hours and reads the bar book backwards from tonight: which ford is up, which wood the carters now go round, and why.',
        'Two pages of the bar book at {place} are in the same frightened hand. {hero} copies out the names of the places and leaves the lantern burning in the window.',
        'A drover wakes {hero} at {place} to be let over, and pays for it in news; it goes in the bar book, and in the Company\'s.'])}; }},
  {...MEND, sig: 'ht-snare-walk', act: 'snarewalk', name: 'The snare walk', title: 'walking the snare lines',
    what: 'Poachers set their lines all through Vellmarch\'s woods. The menders of Hartsmend walk them by day with cutters and a sack, and bring home whatever is still breathing.',
    forWhat: 'For about six days Vellmarch\'s roads hold fewer surprises for the Company; the hamlet\'s regard and a breath of experience.',
    perf: ['gate', null, 'out along the snare lines with the menders', 'setting out along the snare lines', []],
    when: 'day', h: [3, 4], need: {train: .5, lore: .5}, trait: {vigilant: .5, loyal: .3, cautious: .3, lazy: -.5}, say: ['Still, now. Still.', 'Cut there.', 'Another line.', 'Sack, quick.'],
    ok: c => c.hr >= 6 && c.hr < 16, prize: 'pz_snarewire', how: 'By day, once a day for each hero.', epi: ['Snare-Cutter', 'of the Lines'],
    out: (g, L, name, place, H, r) => { PU(g).snare = {until: dayOf(g) + NEW_TUNE.snare.days, from: name}; const done = ['The lines are up and the poachers have moved on: for some days Vellmarch\'s roads hold fewer surprises for the Company.'];
      if (r() < NEW_TUNE.snare.bite) return {fx: {wound: 1, regard: 2, xp: .002, mood: .01}, luck: 0, done, text: 'The badger {hero} cuts loose near {place} does not wait to be thanked: it bites, once, to the bone, and goes. The menders say it is a good sign.'};
      return {fx: {regard: 2, xp: .003, mood: .05}, luck: 1, done, text: pick(r, [
        '{hero} walks nine miles of snare line with the menders of {place} and comes back with a sack that breathes: a fox with a cut foot, and very bad manners.',
        'A young hind is down in the wire above {place}, and lies still as a stone while {hero} works the cutters. It takes three steps, looks back, and is gone.',
        '{hero} pulls the last peg of a poachers\' line near {place} and throws the wire in the menders\' cart; they make plant ties of it.'])}; }},
  {...MEND, sig: 'ht-sitting-up', act: 'bedside', name: 'Sitting up', title: 'sitting up with a hurt beast',
    what: 'The worst of what is brought in to Hartsmend is never left alone at night: somebody sits in the straw with it until the morning.',
    forWhat: 'Spirits up and strain let out, a light wound mended a little faster, and the hamlet\'s regard.',
    perf: ['at', 'bandage', 'sitting up with a hurt beast in {b}', 'on the way to sit up at {b}', ['hx_beastpen', 'f_hay', 'hay']],
    when: 'night', h: [2, 3], need: {rest: .7, faith: .4, mates: .3}, trait: {pious: .4, loyal: .4, greedy: -.4}, say: ['There, now.', 'Drink a little.', 'Easy. Easy.', 'It took the milk.'],
    ok: c => c.hr >= 19 || c.hr < 2, prize: 'pz_mendsplint', how: 'Of a night, once a night for each hero.', epi: ['Straw-Sleeper', 'the Beasts\' Friend'],
    out: (g, L, name, place, H, r) => { if (r() < .12) return {fx: {mood: -.02, stress: .03, regard: 2}, luck: 0, text: '{hero} sits up at {place} with an old owl that was too far gone, and buries it under the hedge before the hamlet is awake. Nobody there says a word about it, and somebody has left breakfast.'};
      return {fx: {mood: .06, stress: .06, mend: .08, regard: 1}, luck: 1, text: pick(r, [
        'Towards morning the fawn {hero} has been sitting with at {place} lifts its head, thinks about it, and falls asleep across both boots.',
        '{hero} spends the night in the straw at {place} dripping milk off one finger into something small and furious; by dawn it has stopped shaking.',
        'The she-wolf in the end stall at {place} watches {hero} all night and does not once show her teeth. The menders say that she does that for nobody.'])}; }},
  {...MUSTER, sig: 'bw-breach', act: 'breachlay', name: 'The breach', title: 'laying stone in the breach',
    what: 'The wall of the old march fort was broken open in the wars, and the people who live along it have been closing it ever since. Every course that a hero lays there stays laid, and the gap is that much smaller the next time you come.',
    forWhat: 'The breach closes, course by course, for good; the hamlet\'s regard and a breath of experience.',
    perf: ['at', 'mallet', 'laying a course in the breach with the masons', 'on the way to the breach', ['px_breach'], {out: true}],
    when: 'day', h: [3, 4], need: {train: .6, mates: .5}, trait: {strong: .6, loyal: .4, lazy: -.6}, say: ['Mortar!', 'Down a hair. There.', 'Next stone.', 'Mind your fingers.'],
    ok: c => c.hr >= 6 && c.hr < 19, prize: 'pz_thumbmortar', how: 'By day, once a day for each hero; strong heroes enjoy it most.', epi: ['Stone-Setter', 'of the Breach'],
    out: (g, L, name, place, H, r) => { const T = NEW_TUNE.breach, was = breachOf(g);
      if (r() < T.knock) return {fx: {wound: 1, regard: 1, xp: .001, mood: -.01}, luck: 0, text: 'A block comes off the hoist at {place} a moment early and {hero} finds out how heavy it is with one foot. The masons make a chair of their arms, and it is not the first time today.'};
      if (!was.full) PU(g).breach = {n: was.n + 1, by: name}; const now = breachOf(g), done = [now.full && !was.full ? 'The last course is in: the wall at Breachwall is whole.' : now.full ? 'The wall is whole; the masons are dressing its parapet.' : 'Another course is in, and the breach is that much smaller.'];
      return {fx: {regard: 2, xp: .003, mood: has(g.heroes[name], 'strong') ? .05 : .04}, luck: 1, done, text: now.full && !was.full
        ? '{hero} sets the last stone in the breach at {place}. For a while nobody says anything; then the old sergeant walks the whole wall from end to end, slowly, which nobody living has done before.'
        : now.full ? pick(r, ['With the breach at {place} closed there is still the parapet to dress, and {hero} spends a day on it, up in the wind, chipping a straight edge for nobody but the masons.', '{hero} points the new stone at {place} so that it will weather like the old; in a hundred years, the masons say, no one will find the join.'])
        : pick(r, ['{hero} beds a course in the breach at {place} with the masons, and scratches a mark on the under side of the last stone where only the wall will know.',
          'Half the stone in the breach at {place} was in the old wall; {hero} finds a block with a soldier\'s name cut in it, and sets it with the name facing home.',
          'The hoist creaks, the line is stretched, the mortar goes down: by evening {hero} has a course laid at {place} and lime to the elbows.'])}; }},
  {...MUSTER, sig: 'bw-wall-watch', act: 'wallwatch', name: 'The wall watch', title: 'standing the wall watch',
    what: 'The fort\'s garrison was never told to stand down. Its last sergeant still calls the watch at dusk, and at Breachwall somebody always answers.',
    forWhat: 'Spirits up and strain let out, and the hamlet\'s regard.',
    perf: ['stand', 'look', 'standing the old garrison\'s watch under the wall', 'on the way to the wall watch', ['px_wallfire'], {out: true}],
    when: 'night', h: [2, 3], need: {rest: .5, faith: .4, train: .3}, trait: {vigilant: .7, loyal: .4, lazy: -.3}, say: ['Who comes to the wall?', 'All quiet on the march.', 'Pass the cup along.', 'That was only an owl.'],
    ok: late, prize: 'pz_garrisonwhistle', how: 'Of a night, once a night for each hero; vigilant heroes enjoy it most.', epi: ['Wall-Warden', 'of the Last Watch'],
    out: (g, L, name, place, H, r) => { const full = breachOf(g).full;
      return {fx: {mood: full ? .06 : .05, stress: .05, regard: 1, xp: .001}, luck: 1, text: pick(r, [
        '{hero} stands the middle watch at {place}, looking out over a march that has not moved in ninety years, and is properly relieved at two by a man with a wooden sword and perfect boots.',
        full ? 'The watch at {place} walks the wall end to end now, and {hero} counts the paces with the sergeant: two hundred and eleven, and no gap to jump.' : 'At {place} the watch must climb down one side of the breach and up the other. {hero} does it nine times before dawn and learns every stone.',
        'The old sergeant tells {hero} the names of the last garrison at {place}, all forty, and asks to have them said back.'])}; }},
  {...TOLL, sig: 'hs-under-span', act: 'spansalvage', name: 'Under the span', title: 'going down under the span',
    what: 'When half the great bridge fell, everything on it went into the Sallow, and the river gives it back a little at a time. The salvagers of the Halfspan go down the piers on ropes at low water to see what it has left.',
    forWhat: 'Now and then something the river has kept; the hamlet\'s regard and a breath of experience.',
    perf: ['at', 'haul', 'hauling salvage up from under the span', 'on the way down under the span', ['px_salvhoist'], {out: true}],
    when: 'day', h: [2, 3], need: {coin: .5, train: .5}, trait: {curious: .5, greedy: .4, cautious: -.4}, say: ['Rope!', 'Something\'s caught.', 'Lower. Lower. Stop.', 'That\'s no eel.'],
    ok: c => c.hr >= 6 && c.hr < 18, prize: 'pz_spancramp', how: 'By day, once a day for each hero; curious heroes enjoy it most.', epi: ['Pier-Climber', 'of the Low Water'],
    out: (g, L, name, place, H, r) => { if (r() < .12) return {fx: {mood: -.01, regard: 1, xp: .001}, luck: 0, text: '{hero} goes down the third pier at {place}, puts a foot on what looks like a ledge and is not, and is hauled up streaming, to applause from every stall on the span.'};
      return {fx: {regard: 2, xp: .002, mood: .04}, luck: 1, text: pick(r, [
        '{hero} comes up from under the span at {place} with a sack of wet iron, two bronze cramps and an eel that had not agreed to it.',
        'Between two fallen stones at {place} {hero} finds a cartwheel, whole, with the cart\'s name still on the hub. An old woman at the cheese stall knows whose it was.',
        'The river is low at {place} and {hero} can see the fallen half lying along the bottom, arch after arch, as if there were a second bridge down there for somebody else.'])}; }},
  {...TOLL, sig: 'hs-end-lamp', act: 'spanlamp', name: 'The end lamp', title: 'lighting the end of the span',
    what: 'A great lamp hangs at the broken end of the bridge, so that no cart drives off it and no boat runs on the fallen stones. Every night somebody walks out past the shut stalls to light it.',
    forWhat: 'For about six days the Gloamfen\'s roads hold fewer surprises for the Company; the hamlet\'s regard.',
    perf: ['at', 'warm', 'tending the lamp at the broken end of the span', 'walking out along the span with the lamp oil', ['px_endlamp'], {out: true}],
    when: 'night', h: [1, 2], need: {lore: .4, faith: .5, rest: .3}, trait: {vigilant: .5, pious: .3, lazy: -.2}, say: ['Mind the edge.', 'Lit. Look, they\'re answering.', 'A boat, there.', 'Long way down.'],
    ok: late, prize: 'pz_lampbead', how: 'Of a night, once a night for each hero.', epi: ['the Lamplighter', 'of the Broken End'],
    out: (g, L, name, place, H, r) => { PU(g).span = {until: dayOf(g) + NEW_TUNE.span.days, from: name};
      return {fx: {regard: 1, xp: .001, mood: .03}, luck: 1, done: ['The end lamp is lit and the boatmen answer it with news of the fen: for some days the Gloamfen\'s roads hold fewer surprises for the Company.'], text: pick(r, [
        '{hero} carries the oil out along the span at {place}, past the shut stalls and a sleeping cat, and lights the lamp over nothing at all. Far down the river, one after another, the boats light theirs.',
        'The wind takes the first three tapers at the end of the span at {place}. {hero} shields the fourth with a hat, and the river turns gold as far as the bend.',
        'On the far bank at {place} the other stump of the bridge stands in the dark. {hero} lights the lamp and, for a moment, would swear that somebody over there had lifted a hand.'])}; }},
  {...HERD, sig: 'tf-buried-house', act: 'digout', name: 'The buried house', title: 'digging out the buried house',
    what: 'One wet spring the hill slipped at Turfstead and took a house with it, whole, with the kettle on. Nobody was at home. They have been digging it out ever since, and every barrow that a hero wheels away stays away.',
    forWhat: 'The house comes back into the light, a little at a time, for good; the hamlet\'s regard and a breath of experience.',
    perf: ['at', 'pry', 'digging out the buried house', 'on the way to the slide', ['px_digout'], {out: true}],
    when: 'day', h: [3, 4], need: {train: .6, mates: .5}, trait: {strong: .5, curious: .4, lazy: -.6}, say: ['Barrow!', 'That\'s glass. Go gently.', 'Prop it there.', 'I can hear hollow.'],
    ok: c => c.hr >= 6 && c.hr < 19, prize: 'pz_hearthspoon', how: 'By day, once a day for each hero; strong heroes enjoy it most.', epi: ['Hill-Digger', 'of the Buried House'],
    out: (g, L, name, place, H, r) => { const T = NEW_TUNE.dig, was = digOf(g);
      if (r() < T.slip) return {fx: {wound: 1, regard: 1, xp: .001, mood: -.01}, luck: 0, text: 'A yard of the hill comes down at {place} all at once and {hero} with it, to the waist. It takes four people and a goat to pull a hero out of wet clay, and the goat takes the credit.'};
      if (!was.full) PU(g).dig = {n: was.n + 1, by: name}; const now = digOf(g), done = [now.full && !was.full ? 'The buried house at Turfstead stands in the light again.' : now.full ? 'The house is dug out and lived in; its front garden is being made.' : 'Another day\'s earth is gone, and a little more of the house is showing.'];
      return {fx: {regard: 2, xp: .003, mood: has(g.heroes[name], 'curious') ? .05 : .04}, luck: 1, done, text: now.full && !was.full
        ? '{hero} takes the last prop away at {place} and the door opens, stiffly, on a swept room with the kettle still on its hook. The old woman whose house it was goes in, looks round, and asks who has been moving her chair.'
        : now.full ? pick(r, ['With the house at {place} dug out, {hero} spends a day cutting steps down to its door, and is given soup out of a kettle that was under a hill for eleven years.', '{hero} lays new turf over the scar at {place}. The goats are on it before it is pegged.'])
        : pick(r, ['{hero} wheels forty barrows of wet hill away from the slide at {place}, and at the bottom of the last one there is a blue cup, not even chipped.',
          'By evening {hero} has dug as far as a windowsill at {place}. There is a candle standing on the inside of it. Everybody has a look.',
          '{hero} props, digs and props again at {place} with half the hamlet behind passing the earth down in baskets, and the old woman whose house it is says where everything will be.'])}; }},
  {...HERD, sig: 'tf-herd-down', act: 'herddown', name: 'The herd comes down', title: 'bringing the herd off the hill',
    what: 'By day Turfstead\'s goats go where they like, which is up. Towards evening somebody must climb the hill after them, and from the top of it a sharp eye can see every road under the mountains.',
    forWhat: 'For about six days the Frostspine\'s roads hold fewer surprises for the Company; the hamlet\'s regard.',
    perf: ['at', 'scatter', 'counting the herd into the fold', 'up on the hill after the goats', ['px_goatfold'], {out: true}],
    when: 'day', h: [2, 3], need: {rest: .4, train: .5}, trait: {vigilant: .5, loyal: .3, greedy: -.3}, say: ['Thirty-one. Thirty-two. Where\'s Bishop?', 'Off the roof, you.', 'Hup! Down with you.', 'Is that smoke, on the pass?'],
    ok: c => c.hr >= 15 && c.hr < 21, prize: 'pz_goatbell', how: 'Late in the afternoon and in the evening, once a day for each hero.', epi: ['Goat-Caller', 'of the Long Hill'],
    out: (g, L, name, place, H, r) => { PU(g).herd = {until: dayOf(g) + NEW_TUNE.herd.days, from: name}; const done = ['From the top of the hill every road under the mountains can be seen: for some days the Frostspine\'s roads hold fewer surprises for the Company.'];
      if (r() < .1) return {fx: {mood: -.01, regard: 1, xp: .001}, luck: 0, done, text: 'The herd at {place} comes down very well without {hero}, who is found at dusk on the roof of the third house, sitting quite still, with a billy goat between hero and ladder.'};
      return {fx: {regard: 2, xp: .001, mood: .04}, luck: 1, done, text: pick(r, [
        '{hero} climbs up behind {place} for the goats and stays to look: three carts, a pedlar, somebody\'s camp fire where no camp should be. The goats have seen it too.',
        'The oldest nanny at {place} will come down only for a song. {hero} knows one. By the second verse the whole herd is walking behind, and so are the children.',
        '{hero} counts the herd into the fold at {place} twice and gets a different number each time; the third time a kid is found asleep in the hood of {hero}\'s cloak.'])}; }},
  {...GALLERY, sig: 'mr-feast-watch', act: 'feastwatch', name: 'The feast watch', title: 'standing guard at a feast',
    what: 'There is a feast on the Rise most nights, laid out of doors under strings of lamps, with more silver on the table than most villages will ever see. The merchants like to have somebody at each end of it who looks as if they could do something.',
    forWhat: 'Spirits up, strain let out by way of the kitchen, and the hamlet\'s regard.',
    perf: ['stand', 'look', 'standing guard at the feast', 'on the way to the feast tables', ['px_feasttable'], {out: true}],
    when: 'night', h: [2, 3], need: {coin: .4, mates: .4, rest: .3}, trait: {vigilant: .6, brave: .2, greedy: .3, lazy: -.2}, say: ['Counted the spoons. All there.', 'Your invitation, sir?', 'Is that a whole swan?', 'Do we get what they don\'t finish?'],
    ok: c => c.hr >= 18 || c.hr < 1, prize: 'pz_feastring', how: 'Of an evening, once a night for each hero; vigilant heroes enjoy it most.', epi: ['Spoon-Counter', 'of the Long Table'],
    out: (g, L, name, place, H, r) => { if (r() < .12) return {fx: {mood: -.01, regard: 1, xp: .001}, luck: 0, text: '{hero} stops a man in a torn coat at the feast at {place}, quite firmly, and he turns out to be the richest person there. He is delighted, and tells it at every table.'};
      return {fx: {mood: .05, stress: .05, regard: 2, xp: .001}, luck: 1, text: pick(r, [
        'Somebody at the feast at {place} has eleven spoons up one sleeve. {hero} shakes hands with him, warmly, up and down, until they have all come out.',
        '{hero} stands at the end of the long table at {place} from the soup to the speeches, looks at nobody, and is sent home by the cook with a parcel as big as a shield.',
        'At {place} two merchants want {hero} to stand behind only one of them. {hero} stands exactly half way between, and both pay the compliment of pretending that it was their idea.'])}; }},
  {...GALLERY, sig: 'mr-portrait', act: 'portraitsit', name: 'Sat for a portrait', title: 'sitting for a portrait',
    what: 'The merchants of the Rise have every portrait that money can buy, and would like some faces in the gallery that have done something. A painter keeps an easel by the pool for any hero who can keep still.',
    forWhat: 'A portrait hung in the long gallery, spirits and a quiet hour; the hamlet\'s regard.',
    perf: ['at', 'look', 'keeping still for the painter', 'on the way to the painter\'s easel', ['px_easel'], {out: true}],
    when: 'day', h: [2, 3], need: {rest: .5, lore: .3}, trait: {brave: .3, lazy: .4, curious: .2, cautious: -.2}, say: ['Which is my good side?', 'May I scratch my nose?', 'Is the sword too much?', 'I am holding still. This is still.'],
    ok: c => c.hr >= 8 && c.hr < 18, prize: 'pz_miniature', how: 'By day, once a day for each hero. The first time that it goes well the portrait is hung.', epi: ['of the Long Gallery', 'the Painted'],
    out: (g, L, name, place, H, r) => { if (r() < .15) return {fx: {mood: -.01, regard: 1}, luck: 0, text: '{hero} sneezes at the wrong moment at {place}. The painter looks at the canvas for some time, turns it upside down, and says that it will do very well for a storm at sea.'};
      const A = PU(g).portraits || (PU(g).portraits = []), first = !A.includes(name); if (first) A.push(name);
      return {fx: {mood: .05, stress: .04, regard: 1, xp: .001}, luck: 1, done: first ? ['A portrait of ' + name + ' hangs in the long gallery at Merchants\' Rise.'] : [], text: first ? pick(r, [
        '{hero} keeps still for the painter at {place} until the light goes, and is shown a stranger with kind eyes and a very good hat. It is hung in the long gallery between a duke and a cheese.',
        'The portrait of {hero} at {place} leaves nothing out: the scar, the odd boots, the look. The merchants stand in front of it quite quietly. It is hung where the sun reaches it in the morning.',
        'The painter at {place} has {hero} hold a sword, then an apple, then nothing, and says that nothing is best. By night it is hanging in the long gallery with a lamp under it.'])
        : pick(r, ['{hero} sits to the painter at {place} again, for the hands this time. Hands are the hard part, says the painter, and draws them forty times.', '{hero} goes to look at the portrait in the gallery at {place}, and the painter, who was waiting, asks for one more hour with the chin.'])}; }},
  {...SMALLS, sig: 'or-airing', act: 'smallairing', name: 'The airing', title: 'carrying a small thing round the cloister',
    what: 'Orrin was a pilgrim who sat down here to rest and did not get up. People brought small things to keep him company, and they have been looked after ever since; every fair day each of them is carried once round the cloister, so that it has been somewhere.',
    forWhat: 'Spirits up and a little strain let out; the hamlet\'s regard.',
    perf: ['round', 'hold', 'carrying a small thing round the cloister, very carefully', 'on the way to the cloister', ['px_cloisterwalk', 'px_orrinrest'], {out: true}],
    when: 'day', h: [2, 3], need: {rest: .5, faith: .5}, trait: {pious: .5, loyal: .3, greedy: .1, lazy: .1}, say: ['Mind the step.', 'It weighs nothing at all.', 'And this is the garden.', 'Nearly home.'],
    ok: c => c.hr >= 7 && c.hr < 18, prize: 'pz_orrincord', how: 'By day, once a day for each hero.', epi: ['the Careful', 'of the Small Things'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, T = pick(r, SMALL_THINGS);
      if (r() < .1) return {fx: {mood: -.01, regard: 1}, luck: 0, text: `{hero} carries ${T[0]} round the cloister at {place}, trips on the one loose flag, and comes down on both knees holding it straight up in the air. It is quite all right. The knees are less so.`};
      if (has(h, 'greedy')) return {fx: {mood: .03, regard: 1, xp: .001}, luck: 1, text: `{hero} asks the keepers at {place} what ${T[0]} would fetch. Nothing at all, they say, and hand it over to be carried. {hero} goes round twice.`};
      return {fx: {mood: .05, stress: /^(paladin|cleric)$/.test(h.cls) ? .06 : .04, regard: 2, xp: .001}, luck: 1, text: pick(r, [
        `{hero} is given ${T[0]} to carry round the cloister at {place}: ${T[1]}. Nobody says a word the whole way, and at the end the keeper thanks them both.`,
        `The keepers at {place} walk ${T[0]} out into the sun and let {hero} take the long side. "It likes the corner with the ivy," one says, so they stop there a while.`,
        `Once round the cloister at {place} with ${T[0]} takes {hero} as long as crossing a battlefield, and is a good deal quieter. It goes back under its lamp a little warmer than it came out.`])}; }},
  {...SMALLS, sig: 'or-vigil', act: 'smallvigil', name: 'The vigil of small things', title: 'sitting up with the small things',
    what: 'Two keepers watch the hall at Orrinsrest every night, one at the door and one walking the cloister with a lantern, and there is a third stool for whoever is passing and cannot sleep.',
    forWhat: 'Strain let out and a quiet mind; the hamlet\'s regard. The hero sleeps in after it.',
    perf: ['sit', 'readsit', 'sitting up with the small things by lamplight', 'on the way to the vigil at {b}', ['f_bench', 'bench', 'chair']],
    when: 'night', h: [3, 4], need: {faith: .8, rest: .3}, trait: {pious: .8, superstitious: .3, vigilant: .2, lazy: -.3}, say: ['Somebody should.', 'All the lamps are lit.', 'Was that the ivy?', 'It is only the cat.'],
    ok: c => (c.hr >= 21 || c.hr < 3) && !c.hurt, prize: 'pz_vigilwick', how: 'Of a night between nine and three, once a night for each hero who is not mending a wound.', epi: ['Lamp-Sitter', 'of the Long Night'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, T = pick(r, SMALL_THINGS);
      if (h.cls === 'warlock') return {fx: {mood: .01, regard: 1, xp: .002}, luck: 1, text: `{hero} sits the vigil at {place} with ${T[0]}, and something that usually whispers does not. It is the longest quiet in years. {hero} is not sure what to do with it.`};
      if (r() < .1) return {fx: {mood: -.01, stress: .02, regard: 1}, luck: 0, text: '{hero} hears soft steps in the hall at {place} a little after one, and creeps the length of it with a candlestick. It is the cat, who has been here longer than anybody.'};
      return {fx: {mood: .04, stress: /^(paladin|cleric)$/.test(h.cls) ? .07 : .05, regard: 1, xp: .001}, luck: 1, text: pick(r, [
        `{hero} trims six lamps at {place} and sits down beside ${T[0]}: ${T[1]}. By the third hour it is hard to say who is keeping whom company.`,
        `The keeper with the lantern passes the door at {place} every quarter of an hour and nods, and {hero} nods back. That is the whole of the night, and it is enough.`,
        `Towards two {hero} finds that the person talking softly to ${T[0]} in the hall at {place} is {hero}. The keepers say that it happens to everybody.`])}; }},
  {...MARSHAL, sig: 'gm-ring', act: 'mootring', name: 'The ring at the Guildmoot', title: 'sparring at the Guildmoot',
    what: 'Any guild may pitch at the Guildmoot, and none may draw a sharp blade there. What cannot be settled with words is settled in the ring, with blunt swords, and everybody watches.',
    forWhat: 'A session of drill against another guild\'s hands, and a breath of experience. It never changes how that guild stands with yours.',
    perf: ['at', 'strike', 'sparring in the ring with blunt swords', 'on the way to the ring', ['px_pell'], {out: true}],
    when: 'day', h: [2, 3], need: {train: 1}, trait: {brave: .5, strong: .3, cautious: -.2, lazy: -.6}, say: ['Again.', 'That one hurt.', 'Is that all your guild taught you?', 'Good. Good. Ow.'],
    ok: c => c.hr >= 7 && c.hr < 19 && !c.hurt, prize: 'pz_bluntpoint', how: 'By day, once a day for each hero who is not mending a wound. The hero\'s gear, level and skills say who has the better of it; a Nemesis will not spar, and a guild at war with yours has struck its tent.', epi: ['of the Ring', 'Blunt-Sword'],
    out: (g, L, name, place, H, r, X) => { const h = g.heroes[name] || {}, A = sparTents(g), T = A.length ? A[Math.floor(r()*A.length) % A.length] : null, k = T && X.spar ? X.spar(h, T.q) : 1, E = NEW_TUNE.spar;
      if (!T) return {fx: {xp: .001, mood: .02, drill: 1}, luck: 1, text: 'No other guild will step into the ring at {place} today, so the marshal takes off a coat, rolls up both sleeves and gives {hero} a very thorough morning.'};
      const G = the(T.name), cool = T.stand === 'cool', won = k >= E.edge, lost = k <= 1/E.edge;
      if (won) return {fx: {xp: .002, mood: .05, drill: 1}, luck: 1, text: k >= E.clear ? pick(r, [
          `${The(T.name)} send their best hand into the ring at {place} against {hero}, and then the next, and then the cook. {hero} thanks all three and helps the cook find his hat.`,
          `{hero} puts a hand from ${G} out of the ring at {place} four times running, a little more gently each time. By the fourth the whole field is clapping both of them.`])
        : cool ? `There is no love lost between {hero} and the hand from ${G} in the ring at {place}, and it is fought in perfect silence. {hero} has the last touch. Neither offers a hand, and the marshal makes both of them.`
        : pick(r, [`{hero} takes three touches out of five from a hand of ${G} in the ring at {place}, and is shown, rather kindly, how the other two were done.`,
          `It is close in the ring at {place} until the hand from ${G} steps on the wet patch that {hero} has been walking round all morning.`])};
      if (lost) return {fx: {xp: .002, mood: cool ? -.02 : .02, drill: 1}, luck: 0, text: cool ? `The hand from ${G} hits hard in the ring at {place} and says things that hit harder. {hero} gets up each time, which seems to annoy them.`
        : pick(r, [`A hand of ${G} puts {hero} on the grass at {place} five times, and on the fifth sits down as well and explains about feet.`,
          `{hero} learns a great deal from a hand of ${G} in the ring at {place}, most of it lying down.`])};
      return {fx: {xp: .002, mood: .04, drill: 1}, luck: 1, text: pick(r, [
        `{hero} and a hand of ${G} go round and round in the ring at {place} until the marshal's kettle boils, and nobody has been touched. The marshal calls it even and pours for two.`,
        `Touch for touch in the ring at {place}: {hero} and a hand of ${G} stop only when both blunt swords are bent the same way.`])}; }},
  {...MARSHAL, sig: 'gm-fire', act: 'mootfire', name: 'The moot fire', title: 'sitting at the moot fire',
    what: 'There is one fire at the Guildmoot at night, and every guild on the field leaves one hand awake at it. It is the only place in the realm where you can ask another guild how their winter was and be told.',
    forWhat: 'Spirits up, strain let out and friends closer; the field\'s regard.',
    perf: ['stand', 'warm', 'at the moot fire with the other guilds\' watch', 'on the way to the moot fire', ['px_mootfire'], {out: true}],
    when: 'night', h: [2, 3], need: {mates: .8, rest: .4}, trait: {loyal: .3, curious: .4, brave: .1}, say: ['Whose kettle is this?', 'You were at that one too?', 'Budge up.', 'No blades. I know, I know.'],
    ok: c => c.hr >= 20 || c.hr < 2, prize: 'pz_mootcup', how: 'Of a night, once a night for each hero.', epi: ['of the Moot Fire', 'Fire-Friend'],
    out: (g, L, name, place, H, r) => { const A = mootTents(g).filter(T => T.look < 2), G = A.length ? A[Math.floor(r()*A.length) % A.length] : null;
      if (!G) return {fx: {mood: .03, stress: .04, regard: 1}, luck: 1, text: '{hero} has the moot fire at {place} nearly alone tonight, and keeps it in for whoever comes tomorrow, which is the rule.'};
      if (G.stand === 'nemesis') return {fx: {mood: .01, stress: .02, regard: 2}, luck: 1, text: `The watch from ${the(G.name)} sits down at the far side of the moot fire at {place}, and so {hero} does not get up. They look at each other across it until dawn. Nobody draws. The marshal says that is the whole point.`};
      if (r() < .1) return {fx: {mood: -.01, regard: 1}, luck: 0, text: `{hero} tells the moot fire at {place} a very good story about a guild that ran from a cave of bats. The watch from ${the(G.name)} lets it finish, and then says which guild it was.`};
      return {fx: {mood: .05, stress: .05, regard: 1}, luck: 1, text: pick(r, [
        `The watch from ${the(G.name)} has a pan and no onions, and {hero} has onions. By midnight there are nine people round the moot fire at {place} and nothing left in the pan.`,
        `{hero} and the watch from ${the(G.name)} find that they were both in the same dungeon the same week, two floors apart, each sure that the other's noise was a monster.`,
        `Somebody at the moot fire at {place} starts a song that every guild knows with different words. {hero} and the watch from ${the(G.name)} sing both at once.`])}; }},
  {...SHOES, sig: 'bf-altar-bread', act: 'altarbread', name: 'The altar bread', title: 'baking at the altar',
    what: 'The altar at Barefold was built to burn things on. It turned out to have a very good draught, so the people who walked away from it knocked a door in the side, and it has baked every day since.',
    forWhat: 'Spirits up and a little strain let out; the hamlet\'s regard.',
    perf: ['at', 'stir', 'raking the coals under the altar bread', 'on the way to the altar oven', ['px_altaroven'], {out: true}],
    when: 'day', h: [2, 3], need: {fun: .6, rest: .3}, trait: {generous: .4, loyal: .3, pious: .2, greedy: .1}, say: ['Mind the ash.', 'Is that one done?', 'Best thing it ever burned.', 'Two for the bench.'],
    ok: c => c.hr >= 5 && c.hr < 18, prize: 'pz_altarpeel', how: 'By day, once a day for each hero.', epi: ['Bread-Hand', 'of the Kind Fire'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {};
      if (r() < .1) return {fx: {mood: -.01, regard: 1}, luck: 0, text: '{hero} forgets one tray at the altar at {place}, and it comes out as black as anything the Cult ever put in. The baker hangs the worst loaf on the fence, facing the hills, as a warning.'};
      if (/^(paladin|cleric)$/.test(h.cls)) return {fx: {mood: .05, stress: .06, regard: 2, xp: .001}, luck: 1, text: '{hero} is asked to say something over the altar at {place}, thinks about it for a while, and says "good morning". They have used it every day since.'};
      if (h.cls === 'warlock') return {fx: {mood: .04, stress: .05, regard: 2, xp: .001}, luck: 1, text: 'Nobody at {place} asks {hero} about the hands, or the eyes, or the candle that went out. They ask whether seeds go on top. It is the most welcome {hero} has been anywhere.'};
      return {fx: {mood: .05, stress: .04, regard: 2, xp: .001}, luck: 1, text: pick(r, [
        '{hero} rakes the coals at the altar at {place} while the baker tells which stone the high priest used to stand on. It is where they cool the buns.',
        '{hero} carries the first tray at {place} along the bench. Nobody starts until the newest one there has taken a loaf, and it takes the newest one there some time to believe it.',
        'By noon {hero} has flour to the elbows and has been shown the carving under the altar at {place}, which is very old and very frightening, and which somebody has given a hat.'])}; }},
  {...SHOES, sig: 'bf-cold-watch', act: 'coldwatch', name: 'The cold watch', title: 'standing the cold watch',
    what: 'Two of them stand the fence at Barefold every night. They know how the Ashen Cult moves, because they used to move with it: which fire means wait, which bird is not a bird, and how long it takes to walk from the hills with a torch.',
    forWhat: 'For some days the guild hears of the Ashen Cult\'s raids sooner: half a day more before it marches on the hall, a night more before it falls on a town. They know the Cult\'s ways and nobody else\'s, so other raids come as they always did. The hamlet\'s regard, too.',
    perf: ['stand', 'look', 'watching the hills from the old fence', 'on the way to the fence', ['px_coldlamp'], {out: true}],
    when: 'night', h: [2, 3], need: {train: .4, rest: .3}, trait: {vigilant: .7, loyal: .3, cautious: .2, superstitious: -.2}, say: ['Two lights. That means wait.', 'That one\'s only an owl.', 'They\'d come from there.', 'Don\'t wave back.'],
    ok: c => late(c) && !c.hurt, prize: 'pz_shoetag', how: 'Of a night, once a night for each hero who is not mending a wound; vigilant heroes enjoy it most.', epi: ['Fire-Reader', 'of the Cold Fence'],
    out: (g, L, name, place, H, r) => {
      if (cultMood(g) === 'gone') return {fx: {mood: .06, stress: .06, regard: 1}, luck: 1, text: pick(r, [
        '{hero} stands the fence at {place} from habit, with two people who are there from habit, and no light shows in the hills all night. At four somebody laughs. At five they all go in and sleep till noon.',
        'There is nothing left to watch for at {place}, so {hero} and the watch count stars, and the shoemaker comes out to ask who is keeping them all awake.'])};
      PU(g).word = {until: dayOf(g) + NEW_TUNE.word.days, from: name}; const loud = cultMood(g) === 'bold', done = ['The watch at Barefold will send word: for some days the guild hears of the Cult\'s raids sooner.'];
      return {done, fx: {mood: loud ? .02 : .04, stress: loud ? .02 : .04, regard: 1, xp: .002}, luck: 1, text: pick(r, loud ? [
        'There are lights in the hills over {place} tonight, and {hero} is taught to read them: one for wait, two for come, three for a name to be struck out. They count a great many threes.',
        'A little after two somebody stands at the edge of the trees by {place} and looks at the fence. {hero} looks back. Nobody says anything, and in a while there are only trees.'] : [
        '{hero} learns at {place} which of the night birds is not a bird. There are three of them. Only two are birds.',
        'The hills over {place} are dark all night. "Dark is good," says the woman on the fence, and gives {hero} half her loaf. "It\'s when they sing that you want to put your boots on."'])}; }},
  ...DOWNS_SIGS, ...SOUND_SIGS, ...MERES_SIGS
];
/* the prizes, given now and then for a thing done well (sim/places.js PRIZES), and how each is got (view/placetips.js) */
export const NEW_PRIZES = [
  ['pz_barpin', 'A shear-pin off the king\'s bar', 'prizes', 'sallowbar', ['barwind'], 'nail', ['#8a8a96', '#6a4a28'], 'An iron pin as long as a hand, sheared clean through on the day three barges came at once.'],
  ['pz_barquill', 'The bar-keeper\'s pen', 'prizes', 'sallowbar', ['barwatch'], 'feather', ['#e8e0cc', '#3a4a6a'], 'A goose quill cut so many times that it is hardly longer than a thumb. Every name in the bar book was written with one like it.'],
  ['pz_snarewire', 'A plait of snare wire', 'prizes', 'hartsmend', ['snarewalk'], 'cord', ['#c8a05a', '#5a4a3a'], 'Poachers\' brass wire, plaited into a ring by the menders\' children so that it can never be set again.'],
  ['pz_mendsplint', 'An owl\'s splint', 'prizes', 'hartsmend', ['bedside'], 'charm', ['#c8b07a', '#e8e0d0'], 'A sliver of willow no longer than a finger, wound with thread. It held a wing for five weeks, and then it was not needed.'],
  ['pz_thumbmortar', 'A thumb in mortar', 'prizes', 'breachwall', ['breachlay'], 'stone', ['#c8c0ae', '#7a7262'], 'A lump of old mortar out of the breach with a mason\'s thumb pressed in it three hundred years ago. Yours fits.'],
  ['pz_garrisonwhistle', 'The last garrison\'s whistle', 'prizes', 'breachwall', ['wallwatch'], 'whistle', ['#9a9aa4', '#8a3a3a'], 'A tin whistle on a red cord. Two short blasts for all quiet; nobody remembers what the long one was for.'],
  ['pz_spancramp', 'A bronze bridge cramp', 'prizes', 'halfspan', ['spansalvage'], 'nail', ['#b08a4a', '#4a7a6a'], 'One of the bronze staples that held the great span together, green from the river and still as strong as the day it was poured.'],
  ['pz_lampbead', 'A drop of lamp glass', 'prizes', 'halfspan', ['spanlamp'], 'pearl', ['#e8c060', '#7a5a24'], 'A bead of amber glass from the first end lamp, which burned so hot in a gale that it ran. It is warm more often than it should be.'],
  ['pz_hearthspoon', 'A spoon from under the hill', 'prizes', 'turfstead', ['digout'], 'charm', ['#a07848', '#5a4430'], 'A wooden spoon, worn thin on one side by a hand that always stirred the same way round. It was still in the pot.'],
  ['pz_goatbell', 'Bishop\'s old bell', 'prizes', 'turfstead', ['herddown'], 'bell', ['#c8a050', '#6a5a3a'], 'A dented goat bell with one flat note. Its owner was given a new one, and has not forgiven anybody.'],
  ['pz_feastring', 'A napkin ring with teeth marks', 'prizes', 'merchantsrise', ['feastwatch'], 'ring', ['#d8c070', '#8a6a2a'], 'A silver-gilt ring for a napkin, bitten hard by somebody who wanted to know. It is real.'],
  ['pz_miniature', 'A portrait no bigger than a thumb', 'prizes', 'merchantsrise', ['portraitsit'], 'card', ['#c8b090', '#4a5a8a'], 'The painter does one of these when a sitter has been good: the whole face, in about nine strokes of a very small brush.'],
  ['pz_orrincord', 'A keeper\'s carrying cord', 'prizes', 'orrinsrest', ['smallairing'], 'cord', ['#d8d0b8', '#7a6a9a'], 'A soft grey cord that goes round the neck and under whatever is being carried, in case of hands. It has never once been needed.'],
  ['pz_vigilwick', 'The end of a vigil candle', 'prizes', 'orrinsrest', ['smallvigil'], 'stone', ['#e8dcb8', '#c8a05a'], 'A thumb of honey-coloured wax. The keepers give away the last inch: that part, they say, belongs to whoever saw it.'],
  ['pz_bluntpoint', 'The tip of a blunt sword', 'prizes', 'guildmoot', ['mootring'], 'nail', ['#9a9aa4', '#6a5a4a'], 'A round steel tip as big as a hazelnut, knocked off in the ring and found in the grass. Two guilds have asked for it back.'],
  ['pz_mootcup', 'A cup with nine marks', 'prizes', 'guildmoot', ['mootfire'], 'charm', ['#a07848', '#c8b07a'], 'A wooden cup from the moot fire, scratched underneath with the marks of nine guilds. There is room for one more.'],
  ['pz_altarpeel', 'A crust off the first loaf', 'prizes', 'barefold', ['altarbread'], 'stone', ['#c08a4a', '#5a3a24'], 'A crust as hard as a roof slate, off the first loaf that came out of the altar. Nobody has ever been able to break it, which they say is the point.'],
  ['pz_shoetag', 'A shoe tag with no name', 'prizes', 'barefold', ['coldwatch'], 'card', ['#d8c8a4', '#7a3a2a'], 'A card tag on a loop of thread, the kind that is tied to every pair in the shoe house. This one was cut for whoever comes next.'], ...DOWNS_PRIZES, ...SOUND_PRIZES, ...MERES_PRIZES];
export const NEW_PRIZE_HOW = {pz_barpin: 'Given now and then by the bar-keeper of Sallowbar to a hero who winds the king\'s bar well.', pz_barquill: 'Given now and then by the bar-keeper of Sallowbar to a hero who keeps the bar through a night.',
  pz_snarewire: 'Given now and then by the menders of Hartsmend to a hero who walks the snare lines with them.', pz_mendsplint: 'Given now and then by the menders of Hartsmend to a hero who sits up with a hurt beast.',
  pz_thumbmortar: 'Given now and then by the masons of Breachwall to a hero who lays a course in the breach well.', pz_garrisonwhistle: 'Given now and then by the old sergeant of Breachwall to a hero who stands the wall watch.',
  pz_spancramp: 'Given now and then by the salvagers of the Halfspan to a hero who goes down under the span.', pz_lampbead: 'Given now and then by the toll-keeper of the Halfspan to a hero who lights the end lamp.',
  pz_hearthspoon: 'Given now and then by the people of Turfstead to a hero who digs at the buried house.', pz_goatbell: 'Given now and then by the herders of Turfstead to a hero who brings the herd off the hill.',
  pz_feastring: 'Given now and then by the merchants of the Rise to a hero who stands guard at a feast.', pz_miniature: 'Given now and then by the painter of Merchants\' Rise to a hero who sits for a portrait.',
  pz_orrincord: 'Given now and then by the keepers of Orrinsrest to a hero who carries one of the small things round the cloister.', pz_vigilwick: 'Given now and then by the keepers of Orrinsrest to a hero who sits the vigil.',
  pz_bluntpoint: 'Given now and then by the marshal of the Guildmoot to a hero who does well in the ring.', pz_mootcup: 'Given now and then at the moot fire of the Guildmoot to a hero who sits up at it.',
  pz_altarpeel: 'Given now and then by the baker of Barefold to a hero who bakes at the altar.', pz_shoetag: 'Given now and then by the watch at Barefold to a hero who stands the fence with them.', ...DOWNS_PRIZE_HOW, ...SOUND_PRIZE_HOW, ...MERES_PRIZE_HOW};
/* the north's rows and these, for the registries that read both */
export const PLACE_SIGS = [...NORTH_SIGS, ...NEW_SIGS];

export const NEW_BY_ACT = Object.fromEntries(NEW_SIGS.map(S => [S.act, S]));
export const NEW_OWN = {}; for (const S of NEW_SIGS) (NEW_OWN[S.place] || (NEW_OWN[S.place] = [])).push(S.act);
export const NEW_IDEAS = Object.fromEntries(NEW_SIGS.map(S => [S.sig, [S.act]]));
export const NEW_SIG_TABLE = Object.fromEntries(NEW_SIGS.map(S => [S.sig, {name: S.name, place: S.place, bld: S.bld, what: S.what, forWhat: S.forWhat}]));
export const NEW_BLD_TABLE = {}; for (const S of NEW_SIGS) NEW_BLD_TABLE[S.bld] = NEW_BLD_TABLE[S.bld] || {name: S.bname, sig: S.sig, what: S.bwhat, forWhat: S.bfor};
export const NEW_PLACE_IDS = [...new Set(NEW_SIGS.map(S => S.place))];
/* who may take part now, each once a day (sim/pursuits.js pursuitCtx) */
export function newCtx(g, L, name, place, H){ const own = NEW_OWN[place]; if (!own) return {}; const d = dayOf(g), seen = L.puW || {}, h = g.heroes[name], c = {hr: ((H % 24) + 24) % 24, hurt: !!(h && h.injuredUntil > (g.clock || 0))}, out = {};
  for (const act of own) if (((seen[act] || {})[name]) !== d) out[act] = !!NEW_BY_ACT[act].ok(c);
  return out; }
/* what an activity comes to (sim/pursuits.js pursuit) */
export const NEW_DONE = Object.fromEntries(NEW_SIGS.map(S => [S.act, (g, L, name, place, H, r, X) => {
  const d = dayOf(g), seen = L.puW || (L.puW = {}), h = g.heroes[name]; (seen[S.act] || (seen[S.act] = {}))[name] = d;
  const res = S.out(g, L, name, place, H, r, X || {}), fx = Object.assign({}, res.fx); res.done = res.done || [];
  if (fx.mend){ if (h && h.injuredUntil > (g.clock || 0)) h.injuredUntil = Math.max(g.clock || 0, h.injuredUntil - fx.mend*24*75); delete fx.mend; }
  if (res.luck >= 1 && hashSeed('wprize', g.realm.seed, S.act, name, d) % 100 < NEW_TUNE.prize) fx.keep = S.prize;      /* (once: sim/life.js gives it only if not owned) */
  res.fx = fx; return res; }]));
/* what the buildings' sheets say (sim/pursuits1.js placesLines) */
export function newLines(g, P, svc, kept){ const id = P && P.id, R = (g.realm && g.realm.pu) || {}, d = dayOf(g), on = k => !!(R[k] && R[k].until >= d);
  const rows = NEW_SIGS.filter(q => q.bld === svc && q.place === id); if (!rows.length) return [];
  const out = rows.map(S => ({text: S.what, col: 'faint', tip: 'sig:' + S.sig}));
  if (svc === 'barhouse' && on('bar')) out.push({text: 'The bar book has been read: the Heartland\'s roads hold fewer surprises for now.', col: 'gold', tip: 'sig:sb-bar-book'});
  if (svc === 'mendhouse' && on('snare')) out.push({text: 'The snare lines are up: Vellmarch\'s roads hold fewer surprises for now.', col: 'gold', tip: 'sig:ht-snare-walk'});
  if (svc === 'mustertower'){ const B = breachOf(g); out.push({text: B.full ? 'The breach is closed: the wall is whole again.' : B.n > 1 ? `The breach is closing: ${B.n} courses laid by the Company's hands.` : B.n ? 'The breach is closing: one course laid by the Company\'s hands.' : 'The breach stands open.', col: B.n ? 'gold' : 'faint', tip: 'sig:bw-breach'}); }
  if (svc === 'tolltower' && on('span')) out.push({text: 'The end lamp is lit: the Gloamfen\'s roads hold fewer surprises for now.', col: 'gold', tip: 'sig:hs-end-lamp'});
  if (svc === 'herdhall'){ const B = digOf(g); out.push({text: B.full ? 'The buried house is dug out, and there is a light in its window.' : B.n > 1 ? `The buried house is coming back into the light: ${B.n} days dug by the Company's hands.` : B.n ? 'The buried house is coming back into the light: one day dug by the Company\'s hands.' : 'The buried house lies under the hill, all but its chimney.', col: B.n ? 'gold' : 'faint', tip: 'sig:tf-buried-house'});
    if (on('herd')) out.push({text: 'The roads have been looked over from the hill: the Frostspine\'s hold fewer surprises for now.', col: 'gold', tip: 'sig:tf-herd-down'}); }
  if (svc === 'longgallery'){ const A = (R.portraits || []).slice(-8), more = (R.portraits || []).length - A.length; out.push({text: A.length ? `Hung in the long gallery: ${A.length > 1 ? A.slice(0, -1).join(', ') + (more ? ', ' : ' and ') + A[A.length - 1] : A[0]}${more ? ` and ${more} more of the guild` : ''}.` : 'None of the guild hangs in the long gallery yet.', col: A.length ? 'gold' : 'faint', tip: 'sig:mr-portrait'}); }
  if (svc === 'smallhall' && kept) out.push({text: `One stand is kept empty with a card on it: ${kept}.`, col: 'faint', tip: 'sig:or-vigil'});
  if (svc === 'marshalhall') out.push(...mootLines(g)); out.push(...downsLines(g, svc), ...soundLines(g, svc), ...meresLines(g, svc));
  if (svc === 'shoehouse') out.push(cultMood(g) === 'gone' ? {text: 'The Cult is broken. The last pairs are going off the lowest shelf.', col: 'gold', tip: 'sig:bf-cold-watch'} : on('word') ? {text: 'The watch will send word: the guild hears of the Cult\'s raids sooner for now. Only the Cult\'s.', col: 'gold', tip: 'sig:bf-cold-watch'}
    : {text: 'The watch sends word of the Cult\'s raids to those who have stood the fence with it.', col: 'faint', tip: 'sig:bf-cold-watch'});
  return out; }

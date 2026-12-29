/* What there is to do in the Hundred Meres (Dec 2026; sim/meres.js the land and its places). Alderstand sounds its posts,
   sells off boats and has its letters brought to the ladder; Boomgate walks on logs, saws them and sends them away in
   rafts; Haulover pulls boats over a hill and paints eyes on them; Halfsteeple brings its own furniture up from under the
   mere and floats a lamp over every house; Tarhallow sits up with the tar and plaits birch bark; and once a month the
   church boats race at Alderstand. Rows as sim/newplaces.js NEW_SIGS has them (it spreads these in); small rewards only.

   Nothing here is a roll: a race or a match goes to the better crew or the better balance, by the hero's own form (strength
   or quickness for their level, their calling) against how good the other side is that day.

   State: g.realm.pu.posts {n: posts sounded}, .raft {n: days on the raft that is building, sent: how many have gone},
   .fetched {n: things brought up}, .merelamps {until, from}, .burn {day, h}, .quar (sim/downsigs.js). */
import { hashSeed } from './rng.js';
import { formAt } from './soundsigs.js';
import { quarrelOf, settlingOf } from './downsigs.js';

export const MERES_TUNE = {posts: {each: 40, all: 4000}, raft: 9, fetched: 24, lamps: {days: 6}, log: {strong: 1.05}, burn: {days: 9}};
const dayOf = g => Math.floor(((g && g.clock) || 0)/1800) + 1;
const has = (h, t) => !!h && (h.traits || []).includes(t);
const pick = (r, a) => a[Math.floor(r()*a.length) % a.length];
const PU = g => g.realm.pu || (g.realm.pu = {});
const pu = g => ((g && g.realm) || {}).pu || {};
const late = c => c.hr >= 20 || c.hr < 3;
const day = c => c.hr >= 6 && c.hr < 18;
const hurtNow = (g, h) => h.injuredUntil > (g.clock || 0);

/* the posts of Alderstand sounded so far, all told, and the round that is under way */
export const postsOf = g => { const n = (pu(g).posts || {}).n | 0, T = MERES_TUNE.posts; return {n: n*T.each % T.all, rounds: Math.floor(n*T.each/T.all)}; };
/* the raft on the slip at Boomgate: the days' work in it, how far it has got (0 to 3, the town draws it so), and how many have gone */
export function raftOf(g){ const R = pu(g).raft || {}, n = R.n | 0; return {n, stage: Math.min(3, Math.floor(n*4/MERES_TUNE.raft)), sent: R.sent | 0}; }
/* what has come up out of old Merrin's houses, in the order it came */
export const FETCHED = ['a kitchen chair', 'the smith\'s sign', 'nine spoons', 'a cradle', 'the inn\'s front door', 'a clock, stopped at ten past four', 'a dog\'s collar with a bell on it', 'the school slate, with a sum on it', 'a wedding plate in two halves', 'a weathercock', 'the key of the church', 'somebody\'s good boots',
  'a fiddle case with a fiddle in it', 'the parish chest', 'a rolling pin', 'a birdcage', 'the other half of the inn\'s front door', 'a pair of spectacles', 'the baker\'s peel', 'a rocking horse', 'forty yards of washing line, with pegs', 'a grindstone', 'the mayor\'s hat', 'the bell of the little chapel'];
export const fetchedOf = g => { const n = Math.min(MERES_TUNE.fetched, (pu(g).fetched || {}).n | 0); return {n, last: n ? FETCHED[n - 1] : null, all: n >= MERES_TUNE.fetched}; };
/* the best on the logs at Boomgate today: [name, how they do it, how good] */
export const WALKERS = [['Nan Tolliver', 'who does it with her knitting', 1.12], ['the two Cobb boys', 'who go up together and come down apart', .96], ['old Ansgar', 'who has not been wet since the king died', 1.18], ['Peg Marlow', 'who sings', 1.02], ['the new curate', 'who had a wager with himself', .9], ['Big Hob', 'who is not built for it and does not know', 1]];
export const walkerToday = g => WALKERS[hashSeed('logs', g.realm.seed, dayOf(g)) % WALKERS.length];
/* what is being pulled over the hill at Haulover today */
export const BOATS = [['a hay barge', 'with a cat asleep on the hay'], ['the Second Thoughts', 'whose owner walked beside her holding her side'], ['a wedding', 'all of it, still dancing'], ['a load of slates', 'that everybody had been hoping was not today'], ['a pilgrim boat', 'singing, out of time with the wheel'], ['the judge\'s launch', 'with the judge in it, reading'], ['nineteen beehives', 'on a very calm raft'], ['a church organ', 'in a boat somewhat smaller than itself']];
export const boatToday = g => BOATS[hashSeed('haulover', g.realm.seed, dayOf(g)) % BOATS.length];
/* the church boats of the Long Row: [parish, her stroke, her place, on a still day, in a wind]. The best for the month's
   weather is first home, never the same twice running */
export const CHURCH_BOATS = [['St Alder\'s', 'Bess Tolley', 'alderstand', 1.06, 1], ['the Lower Boom', 'Jory Marlow', 'boomgate', .98, 1.1], ['Haulover', 'the wheelwright\'s mother', 'haulover', 1, 1.04], ['the Half Church', 'Sexton Prue', 'halfsteeple', 1.1, .95], ['the Black Hands', 'Cole Harrow', 'tarhallow', 1.02, 1.06]];
export function firstBoat(g){ const m = Math.floor((dayOf(g) - 1)/28), at = q => { const wind = q % 12 >= 5; return CHURCH_BOATS.map((B, i) => ({B, v: B[wind ? 4 : 3] + hashSeed('longrow', g.realm.seed, q, i) % 12/100})).sort((a, b) => b.v - a.v).map(q => q.B); }, L = at(m); return L[0] === at(m - 1)[0] ? L[1] : L[0]; }
/* tar: a pit burns nine days; which day of it this is */
export const burnDay = g => 1 + (dayOf(g) + hashSeed('burn', (g.realm || {}).seed) % 9) % MERES_TUNE.burn.days;

/* the Meres' three old quarrels (sim/downsigs.js quarrelOf keeps the count and how long each lasts) */
export const MERES_QUARRELS = [
  {id: 'ninetynine', a: 'alderstand', b: 'halfsteeple', helps: ['postsound', 'postpunt', 'mereraise', 'merelamp'], svc: ['posthouse', 'upstairs'],
    on: 'Alderstand counts ninety-nine meres and has it carved over a door. Halfsteeple counts a hundred and will not say which. Neither will buy the other\'s map.',
    mid: 'Somebody from Alderstand and somebody from Halfsteeple have gone out in one boat with one pencil. They were heard counting, separately.',
    off: 'The maps of Alderstand and Halfsteeple are one map now. It says ninety-nine, and then, very small, at the edge: and one.',
    done: 'Alderstand and Halfsteeple have agreed on the number of the meres. The hundredth is the one that is full of Halfsteeple. Nobody had liked to say so.'},
  {id: 'wheelturn', a: 'boomgate', b: 'haulover', helps: ['logwalk', 'greatsaw', 'raftbuild', 'boathaul'], svc: ['sawhall', 'wheelhouse'],
    on: 'Boomgate says that logs go first at the Haulover wheel, being heavier. Haulover says that boats do, having people in them. There is a queue on both sides of the hill, and it has begun to have children.',
    mid: 'A log and a boat have gone over the hill at Haulover on the same rope, one up and one down. It was put about that this was a mistake.',
    off: 'At Haulover a log goes down whenever a boat comes up, on the one rope, and each does half the work. There is no queue. People rather miss it.',
    done: 'Boomgate and Haulover have settled who goes first over the hill: nobody does. One goes up as the other comes down, and the wheel hardly has to try.'},
  {id: 'washday', a: 'tarhallow', b: 'alderstand', helps: ['tarburn', 'barkplait', 'floatmarket'], svc: ['tarhouse', 'oarhall'],
    on: 'When the wind is from the north the smoke of Tarhallow goes to Alderstand, and it always gets there on washing day. Alderstand has written. The letter came back with a thumb print on it.',
    mid: 'Tarhallow has sent Alderstand a boat with a flag on it, to be flown when a pit is to be lit. Alderstand has sent back a list of its washing days, which is short.',
    off: 'Tarhallow lights no pit when the wind is north and there are sheets out. Alderstand buys its tar there again, and hangs a sheet out now and then, to be friendly.',
    done: 'Tarhallow and Alderstand have made up the matter of the washing. A boy in Alderstand puts up a flag when the sheets are in. He has never had so many friends.'}];
const settling = settlingOf(MERES_QUARRELS);

const POST = {place: 'alderstand', bld: 'posthouse', bname: 'the post wardens\' house',
  bwhat: 'Alderstand owes everything to its posts, and this is where they are written down, all four thousand, by number, with the name of whoever is standing on them. A section of the oldest one is kept on the wall. It has gone black, and so hard that it rings.',
  bfor: 'By day the wardens row about under the town from here, hitting it with a hammer. The letters come here too, and go out again by punt, to be put into a hand held down through a floor.',
  size: [10, 7], vsize: [9, 6], use: {st: [2, 2], tall: 1.1, wide: 1, chim: 1, sign: 'scroll', banner: 1}, hours: [6, 22], role: ['post warden', 'letter punter'], group: 'watch', kit: 'hall'};
const OARS = {place: 'alderstand', bld: 'oarhall', bname: 'the rowers\' hall',
  bwhat: 'A hall built to keep one boat in. She is sixty feet long, and takes the whole of a parish to church and brings back most of it. Twenty pairs of oars lie along the beams, each with a family\'s mark burned in it.',
  bfor: 'By day the market ties up along its landing, boat to boat, and sells to anybody who can keep their balance. Once a month everybody comes here to see the church boats raced.',
  size: [11, 7], vsize: [10, 6], use: {st: [1, 1], tall: 1.3, wide: 1, chim: 1, sign: 'oars', banner: 1}, hours: [5, 24], role: ['boat steward', 'market boatman'], group: 'horse', kit: 'hall'};
const SAW = {place: 'boomgate', bld: 'sawhall', bname: 'the great saw',
  bwhat: 'A shed with a river going in at one end and planks coming out at the other. The blade goes up and down by water, day and night, and is taller than a man. People who live next to it wake up if it stops.',
  bfor: 'By day it wants hands to turn the logs for it. The rafts are put together on the slip outside, and go when they are done.',
  size: [11, 7], vsize: [10, 6], use: {st: [1, 1], tall: 1.25, wide: 1, chim: 1, sign: 'hammer'}, hours: null, role: ['sawyer', 'raftsman'], group: 'smith', kit: 'craft'};
const BOOM = {place: 'boomgate', bld: 'boomhouse', bname: 'the boom house',
  bwhat: 'It stands with its feet in the water by the log chain, and from its gallery you look out over forty acres of floating pine. There is a rail to dry your clothes on. It is a long rail.',
  bfor: 'By day the log walkers of Boomgate meet anybody who thinks they can stand up on one. Beginners are welcome, and are the best part.',
  size: [9, 7], vsize: [9, 6], use: {st: [2, 2], tall: 1, wide: 1, chim: 2, sign: 'mug', banner: 1}, hours: [6, 26], role: ['boom keeper', 'log walker'], group: 'smith', kit: 'hall'};
const WHEEL = {place: 'haulover', bld: 'wheelhouse', bname: 'the wheel house',
  bwhat: 'The wheel is thirty feet high and stands in a pit under the floor, where you hear it rather than see it. A rope as thick as an arm goes out through one wall, up a hill, and over, and there is generally a boat on the other end.',
  bfor: 'By day boats are brought over the hill, and somebody has to walk beside and talk to the owner. In the lean-to a woman paints eyes on the bows, so that a boat can see where it is being taken.',
  size: [9, 7], vsize: [9, 6], use: {st: [1, 2], tall: 1.25, wide: 1, chim: 1, sign: 'anchor'}, hours: null, role: ['wheel minder', 'eye painter'], group: 'smith', kit: 'craft'};
const UP = {place: 'halfsteeple', bld: 'upstairs', bname: 'the house called Upstairs',
  bwhat: 'Everything in it came up out of the mere. The chairs have been dried and the pictures have not, and the front door is from the old inn, and still says to wipe your feet. People come to look for their grandmother\'s things, and to sit on them.',
  bfor: 'By day the village rows out over its own old street and brings something home. By night a lamp is floated above each of the drowned houses, so that nobody down there need feel that they have been forgotten.',
  size: [9, 7], vsize: [9, 6], use: {st: [2, 2], tall: 1.05, wide: 1, chim: 2, sign: 'lantern'}, hours: [6, 26], role: ['keeper of things', 'lamp floater'], group: 'watch', kit: 'hall'};
const TAR = {place: 'tarhallow', bld: 'tarhouse', bname: 'the tar house',
  bwhat: 'Black outside and spotless within. The pit is behind it, as wide as a barn and shaped like a funnel, with a thousand pine roots stood in it and turf laid over, and for nine days and nights somebody has to be looking at the smoke.',
  bfor: 'By night the burners keep themselves awake by any means they can think of, and are glad of new ones. By day the old people sit on the step and plait birch bark into anything you can name.',
  size: [8, 6], vsize: [8, 6], use: {st: [1, 1], tall: 1.05, wide: 1, chim: 2, sign: 'barrel'}, hours: null, role: ['pit master', 'bark plaiter'], group: 'smith', kit: 'craft'};

const MERES_ROWS = [
  {...POST, sig: 'as-posts', act: 'postsound', name: 'Sounding the posts', title: 'sounding the posts',
    what: 'Every post under Alderstand is hit with a hammer once a year, by somebody lying on their back in a boat. A good one says bong. One that is going says bup. It is a very long day and you get to know the undersides of people.',
    forWhat: 'A little practice, the town\'s regard, and a share in its staying up. The count goes on from hero to hero, round and round the town.',
    perf: ['at', 'tap', 'sounding the posts of the town', 'on the way to the post wardens\' boats', ['px_postsound', 'px_barkbundle'], {out: true}],
    when: 'day', h: [2, 3], need: {train: .5, lore: .3, coin: .2}, trait: {curious: .3, loyal: .3, bookish: .3, lazy: -.4}, say: ['Bong. Bong. Bong.', 'There is a cat down here.', 'Was that a bup?', 'Somebody drop me a bun.'],
    ok: c => day(c) && !c.hurt, prize: 'pz_postslice', how: 'By day, once a day for each hero who is not mending a wound. A good ear is worth more than a strong arm, and bards hear it best.', epi: ['Post-Knocker', 'of the Good Bong'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, W = PU(g).posts || (PU(g).posts = {n: 0}), was = postsOf(g).rounds, ear = h.cls === 'bard' || formAt(h, 'int') >= 1.08, fx = {mood: .04, regard: 2, drill: 1}; W.n = (W.n | 0) + 1;
      if (postsOf(g).rounds > was) return {fx: {mood: .08, regard: 5, drill: 1}, luck: 1, done: ['Every post under Alderstand has been sounded, all four thousand. The town had one drink on it, sat down carefully, and began again.'], text: 'The last post of the round at {place} is right under the wardens\' own house, and {hero} hits it. Bong. A cheer comes down through the floor, and then a mug, on a string.'};
      return ear ? {fx: {...fx, regard: 3}, luck: 1, text: pick(r, [
        '{hero} hits a post at {place}, and stops, and hits it again. It is a very small bup. The baker is moved out by supper and the post by dark, and the baker is moved back in with all his loaves the right way up.',
        '{hero} works along under a whole street at {place} and finds three posts that belong to nobody. Four families put in for them before the boat is tied up.'])}
        : {fx, luck: 1, text: pick(r, [
        '{hero} lies in a boat at {place} hitting the town from underneath. By noon two people have knocked back, and one has let down a bucket with a pie in it.',
        'Forty posts at {place}, and forty bongs. {hero} goes on hearing them through dinner, and most of the night.',
        '{hero} reports a doubtful post at {place}, and the wardens all come to listen. It is a doubtful hammer.'])}; }},
  {...OARS, sig: 'as-market', act: 'floatmarket', name: 'The market that floats', title: 'at the floating market',
    what: 'There is no square in Alderstand, so the market comes in by boat and ties up to itself. You step from the onions to the hats to the man who mends kettles. If the cheese leaves early, everybody beyond the cheese goes with it.',
    forWhat: 'High spirits and the town\'s regard, for buying very little and falling in not at all.',
    perf: ['round', 'look', 'stepping from boat to boat at the floating market', 'on the way to the floating market', ['px_floatstall', 'px_churchboat'], {out: true}],
    when: 'day', h: [1, 2], need: {fun: 1, coin: .3}, trait: {cheerful: .4, curious: .3, greedy: .3, grim: -.3}, say: ['Is this one tied to that one?', 'I only wanted an onion.', 'We are moving. Are we moving?', 'Hold my hat.'],
    ok: day, prize: 'pz_onionrope', how: 'By day, once a day for each hero, a hurt one too. Quick feet stay dry.', epi: ['Boat-Stepper', 'of the Dry Hem'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, neat = formAt(h, 'dex') >= 1 || h.cls === 'rogue';
      return neat ? {fx: {mood: .06, regard: 2}, luck: 1, text: pick(r, [
        '{hero} crosses the whole market at {place}, eleven boats of it, carrying somebody else\'s baby and a tray of eggs. Both are handed back in order.',
        'The cheese at {place} casts off without a word to anybody. {hero} steps back over the gap with a wheel of it under each arm, and pays, by throwing.',
        '{hero} is sold a hat in one boat at {place} and offered more for it in the next. By the far end the guild is up by a hat.'])}
        : {fx: {mood: .04, regard: 2}, luck: 0, text: pick(r, [
        '{hero} puts one foot in the onions at {place} and one in the ribbons, and the onions leave. It is over quite quickly. The town holds up fingers, out of ten.',
        '{hero} falls in at {place} between the kettles and the hats, comes up under a hat, and is charged for it.'])}; }},
  {...POST, sig: 'as-letters', act: 'postpunt', name: 'The letters by punt', title: 'taking the letters round by punt',
    what: 'Letters in Alderstand are delivered from below. The punter knocks on the floor with a pole, a hatch opens and a hand comes down. It is not done to look up. Most of the hands have something in them for the punter.',
    forWhat: 'Strain let out and the town\'s regard. Whoever does the round knows everybody by nightfall, or at any rate their hands.',
    perf: ['into', 'read', 'taking the letters round from below', 'on the way to the letter punt', ['px_postpunt', 'px_postsound'], {out: true}],
    when: 'day', h: [2, 2], need: {rest: .5, mates: .4, coin: .2}, trait: {cheerful: .3, loyal: .3, curious: .3, greedy: -.1}, say: ['Post!', 'Wrong hand. Sorry.', 'I did not read it. It was open.', 'She gave me a turnip.'],
    ok: day, prize: 'pz_hatchring', how: 'By day, once a day for each hero, a hurt one too. It asks for nothing but manners.', epi: ['Letter-Punter', 'of the Hatches'],
    out: (g, L, name, place, H, r) => ({fx: {mood: .05, stress: .05, regard: 2}, luck: 1, text: pick(r, [
      '{hero} takes the letters round at {place} and comes home with the letters gone and two buns, a turnip, a kitten and a proposal.',
      'There is a letter at {place} for a house that moved in the spring. {hero} finds the posts, and follows them, and it is eleven doors along, being painted.',
      'A small hand comes down at {place} with nothing in it, and waits. {hero} has no letter for it. {hero} writes one, there and then, about a frog.',
      `{hero} is asked at {place} to read a letter aloud, up through the floor. It is good news. Somebody up there sits down so hard that dust comes through.`])})},
  {...OARS, sig: 'as-longrow', act: 'longrow', name: 'The Long Row', title: 'at the Long Row', feast: 'longrow',
    what: 'There is one church for five parishes, so on the great days everybody rows to it, forty to a boat. Coming home, there is nothing to stop them racing. It has not been a quiet way home for two hundred years.',
    forWhat: 'High spirits, and the regard of the whole country. There are never quite forty, and a stranger who can keep time is a find.',
    perf: ['round', 'cheer', 'pulling an oar in a church boat', 'on the way to the church boats', ['px_churchboat', 'px_floatstall'], {out: true}],
    when: 'day', h: [2, 3], need: {fun: 1.2, mates: .6}, trait: {cheerful: .4, loyal: .4, brave: .2, grim: -.3}, say: ['In! Out! In! Out!', 'Who is singing in my ear?', 'We\'re level! We\'re level!', 'My hands belong to somebody else.'],
    ok: c => c.hr >= 6 && c.hr < 20, prize: 'pz_oarmark', how: 'Once a month, while the church boats are out. A strong back is asked for, and a hurt hero may beat the time.', epi: ['Stroke Oar', 'of the Long Row'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, B = firstBoat(g), strong = !hurtNow(g, h) && formAt(h, 'str') >= 1, fx = {mood: .08, regard: 3, regardAt: [B[2], 2]};
      if (hurtNow(g, h)) return {fx, luck: 1, text: `{hero} is not allowed an oar at {place}, and is given a drum. ${cap(B[0])} is first to the landing, and ${B[1]} says that it was all in the drumming, though it was somebody else's drum.`};
      return strong ? {fx: {...fx, drill: 1}, luck: 1, text: pick(r, [
        `{hero} pulls behind ${B[1]} in the ${boatWord(B)} boat at {place}, and it is first to the landing by the length of a hymn. Nobody can let go of anything. They have to be lifted out holding their oars.`,
        `The boat {hero} is in at {place} is second, to ${B[0]}. It is generally felt that ${B[0]} had fewer aunts aboard.`])}
        : {fx, luck: 1, text: pick(r, [
        `{hero} is put in the middle at {place}, where it is thought that they can do least harm, and is asked to look as if they are pulling. ${cap(B[0])} wins. The singing is held to be better in this one.`,
        `By the second verse at {place}, {hero} has got the way of it. By the third they are home. ${cap(B[1])} has won, and is being thrown in.`])}; }},
  {...BOOM, sig: 'bg-logs', act: 'logwalk', name: 'Two on a log', title: 'standing on a log against a log walker',
    what: 'Two people get up on one floating log and turn it with their feet. After a time there is one. Boomgate settles most things this way: debts, dances, and once, for a year, who was mayor.',
    forWhat: 'Practice, high spirits, and the town\'s regard, wet or dry. Balance tells.',
    perf: ['stand', 'spar', 'standing up on a log', 'on the way to the boom', ['px_logroll', 'px_logpile'], {out: true}],
    when: 'day', h: [1, 2], need: {train: .8, fun: .6}, trait: {brave: .4, cheerful: .3, lazy: -.4, cautious: -.3}, say: ['Don\'t look down. Look down!', 'It\'s turning.', 'I\'ve got it. I\'ve got it. I...', 'Again.'],
    ok: c => day(c) && !c.hurt, prize: 'pz_spikeboot', how: 'By day, once a day for each hero who is not mending a wound. Quickness for their level is what tells, and rogues and rangers find it easier.', epi: ['Log-Stander', 'of the Dry Boots'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, W = walkerToday(g), won = formAt(h, 'dex')*(/rogue|ranger/.test(h.cls) ? 1.08 : /knight|paladin/.test(h.cls) ? .94 : 1) >= W[2]*MERES_TUNE.log.strong;
      return won ? {fx: {mood: .08, regard: 3, drill: 1}, luck: 1, text: pick(r, [
        `{hero} gets up on a log at {place} against ${W[0]}, ${W[1]}. The log goes round for the length of a pipe. Then there is a splash, and it is not {hero}.`,
        `The log at {place} stops dead, because {hero} has stopped it. ${cap(W[0])} had not. Boomgate hangs one of {hero}'s dry socks over the bar.`])}
        : {fx: {mood: .04, regard: 2, drill: 1}, luck: 0, text: pick(r, [
        `{hero} gets up on a log at {place} against ${W[0]}, ${W[1]}. It is a warm day, and the water is not as cold as it looks. It is nearly as cold as it looks.`,
        `{hero} is told at {place} to keep their eyes on the other end of the log. {hero} does. The other end of the log is looking at {hero}, kindly, and then it is higher up.`,
        `${cap(W[0])} gives {hero} three goes at {place}, and then a blanket, and then, over soup, the secret of it, which is to have started when you were four.`])}; }},
  {...SAW, sig: 'bg-saw', act: 'greatsaw', name: 'The great saw', title: 'turning logs for the great saw',
    what: 'The saw does not get tired, so the people who feed it take turns. A log has to be rolled, chocked and pinched along a hand at a time, and it is a tree, and has not entirely given up.',
    forWhat: 'Hard work, good practice for the arms, and planks at a friend\'s price for whatever the guild is building.',
    perf: ['at', 'haul', 'turning logs for the great saw', 'on the way to the great saw', ['px_bigsaw', 'px_logpile'], {out: true}],
    when: 'day', h: [2, 3], need: {train: .8, coin: .4}, trait: {loyal: .3, brave: .2, grim: .2, lazy: -.6}, say: ['Mind your sleeve.', 'What?', 'I said, mind your... never mind.', 'It smells wonderful.'],
    ok: c => day(c) && !c.hurt, prize: 'pz_sawtooth', how: 'By day, once a day for each hero who is not mending a wound. Strength for their level is what tells.', epi: ['Log-Turner', 'of the Great Saw'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, strong = formAt(h, 'str') >= 1.02;
      return {fx: {mood: strong ? .05 : .03, regard: 2, drill: 1}, luck: 1, text: strong ? pick(r, [
        '{hero} rolls a mast pine onto the carriage at {place} without waiting for the others. The others sit down on it and have their dinner, and watch what {hero} will do next.',
        'The saw at {place} meets a horseshoe that the tree had grown round. {hero} has the log off the blade before the second tooth goes. The shoe is nailed over the door, where there are eleven.'])
        : pick(r, [
        '{hero} pinches logs along at {place} all day, a hand at a time, and cannot hear anything until the next morning. People say it was a very good conversation.',
        '{hero} learns to count rings at {place}, and finds the year the valleys were drowned. The ring is no thicker than a hair. The next year\'s is the widest in the tree.'])}; }},
  {...SAW, sig: 'bg-raft', act: 'raftbuild', name: 'The raft on the slip', title: 'putting a raft together',
    what: 'Boomgate\'s timber goes away by itself, as a raft, with a hut on it, a hearth on a bed of clay, and six people who will walk home. It takes nine good days to put one together, and four hundred birch withies, twisted, for there is not a nail in it.',
    forWhat: 'The town\'s regard, and each day\'s work stays done: come back, and the raft is further on. A large one goes for the last knot.',
    perf: ['at', 'hammer', 'tying the raft together', 'on the way to the raft slip', ['px_raftbuild', 'px_logpile'], {out: true}],
    when: 'day', h: [2, 3], need: {mates: .5, train: .4, lore: .2}, trait: {loyal: .4, cheerful: .2, curious: .2, lazy: -.4}, say: ['Over, under, and sit on it.', 'Is that the front?', 'Pass me a birch.', 'It floats! That bit floats.'],
    ok: day, prize: 'pz_withyknot', how: 'By day, once a day for each hero, a hurt one too, who can twist withies. Nine days\' work by anybody sends a raft off.', epi: ['Raft-Knotter', 'of the Last Withy'],
    out: (g, L, name, place, H, r) => { const R = PU(g).raft || (PU(g).raft = {n: 0, sent: 0}), fx = {mood: .05, regard: 2, drill: 1}; R.n = (R.n | 0) + 1;
      if (R.n >= MERES_TUNE.raft){ R.n = 0; R.sent = (R.sent | 0) + 1; return {fx: {mood: .1, regard: 5, drill: 1}, luck: 1, done: [`A raft has gone down from Boomgate, four hundred logs of it, with smoke coming out of the hut. It is the ${nth(R.sent)} the guild has had a hand in.`],
        text: '{hero} ties the last withy at {place}, and somebody knocks out the chocks, and the ground they are all standing on goes quietly out onto the water. {hero} gets off at the last possible moment, carrying a hen.'}; }
      return {fx, luck: 1, text: pick(r, ['{hero} twists birch at {place} until it gives up being a stick and agrees to be a rope. After forty of them there is a corner of raft that nothing will ever undo.',
        '{hero} builds the hearth on the raft at {place}: clay, then sand, then a flat stone, then a pan of eggs, to test it.',
        '{hero} is sent under the raft at {place} to see if it is straight. It is. Nobody had said that it was tied at one end only.'])}; }},
  {...WHEEL, sig: 'ho-haul', act: 'boathaul', name: 'Over the hill', title: 'bringing a boat over the hill',
    what: 'The boat is floated onto a cradle that stands on rails under the water. The wheel turns, the rope goes tight, and the boat comes up out of the mere, streaming, and goes over a green hill among the cows, and down the other side, and floats off. The people in it are asked to keep their seats and not to wave their arms at the bull.',
    forWhat: 'High spirits and the village\'s regard. Somebody has to walk at the bow with a hand on it. It steadies the boat, or the owner.',
    perf: ['round', 'haul', 'walking a boat over the hill', 'on the way to the boat rails', ['px_haulcradle', 'px_boweyes'], {out: true}],
    when: 'day', h: [1, 2], need: {fun: .7, train: .3, mates: .3}, trait: {cheerful: .3, curious: .4, loyal: .2, cautious: -.1}, say: ['Mind the cow.', 'She\'s up! She\'s on the grass!', 'Nobody lean.', 'It doesn\'t get ordinary, does it?'],
    ok: day, prize: 'pz_hillanchor', how: 'By day, once a day for each hero, a hurt one too. Strong heroes are given the brake.', epi: ['Hill-Sailor', 'of the Dry Crossing'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, B = boatToday(g), brake = !hurtNow(g, h) && formAt(h, 'str') >= 1.05;
      return {fx: {mood: .06, regard: 2, drill: brake ? 1 : 0}, luck: 1, text: brake ? pick(r, [
        `{hero} is given the brake at {place}, and has ${B[0]} on the end of it, ${B[1]}. A little after the top it all begins to go faster than anybody likes, and then, because {hero} leans, it does not.`,
        `The rope slips a turn at {place} with ${B[0]} halfway up. {hero} puts a shoulder under the bow and holds it there while the wheel thinks. Somebody hands down a sandwich.`])
        : pick(r, [
        `{hero} walks over the hill at {place} beside ${B[0]}, ${B[1]}. A cow walks on the other side. They have both done it before, says the cow's face.`,
        `${cap(B[0])} comes over at {place}, ${B[1]}, and {hero} goes ahead ringing a handbell, for the sake of anybody who may have been drinking.`])}; }},
  {...WHEEL, sig: 'ho-eyes', act: 'boweyes', name: 'Eyes for a boat', title: 'painting eyes on a boat',
    what: 'A boat that is going overland ought to be able to see it, so at Haulover they are given eyes, one each side of the bow. It is done with a small brush, all in one breath, and the left eye first. A boat with a squint will go in circles.',
    forWhat: 'Strain let out, a good deal of it, and the village\'s regard.',
    perf: ['at', 'write', 'painting an eye on a boat', 'on the way to the eye painter', ['px_boweyes', 'px_haulcradle'], {out: true}],
    when: 'day', h: [2, 2], need: {rest: .6, lore: .3, fun: .2}, trait: {bookish: .3, curious: .3, cautious: .2, reckless: -.2}, say: ['Don\'t breathe on it.', 'It\'s looking at me.', 'Is that a squint?', 'There. Now you can see.'],
    ok: day, prize: 'pz_eyebrush', how: 'By day, once a day for each hero, a hurt one too. A steady hand is all it asks.', epi: ['Eye-Painter', 'of the Straight Look'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, steady = formAt(h, 'dex') >= 1 || h.cls === 'mage';
      return {fx: {mood: .05, stress: .07, regard: 2}, luck: 1, text: steady ? pick(r, [
        '{hero} does the left eye at {place} in one breath, and the right in another, and steps back. The boat, everybody agrees, looks relieved.',
        'The painter at {place} watches {hero} do a pair, says nothing, and hands over the good brush.'])
        : pick(r, [
        'The eyes that {hero} paints at {place} are not quite a pair. The owner looks at them for a time and says that she has always been that sort of boat.',
        '{hero} sneezes at {place}, at the worst moment. The boat now has eyelashes. By evening there are three more in the queue, asking for the same.'])}; }},
  {...UP, sig: 'hs-raise', act: 'mereraise', name: 'Fetching things home', title: 'bringing something up from the old village',
    what: 'On a still day you can look down from a boat into the old street of Halfsteeple and see who had left their washing out. There is a list of what people would like brought up, handed down from their grandparents. A hook on a long line will do most things. For the rest, somebody holds their breath.',
    forWhat: 'The village\'s regard, more than most things bring, and every piece stays up. There is a gap on every shelf, waiting.',
    perf: ['stand', 'haul', 'bringing something up from the old street', 'on the way to the boats over the old street', ['px_upfetch', 'px_steeplelamp'], {out: true}],
    when: 'day', h: [2, 3], need: {mates: .5, lore: .4, train: .2}, trait: {curious: .4, loyal: .3, brave: .2, greedy: -.2}, say: ['Left a bit. That\'s a roof.', 'I can see a kettle!', 'Slowly. It\'s ninety years old.', 'It was hers. Look, the handle.'],
    ok: c => day(c) && !c.hurt, prize: 'pz_streetnumber', how: 'By day, once a day for each hero who is not mending a wound. Each one brings up the next thing on the list.', epi: ['Fetcher-Home', 'of the Old Street'],
    out: (g, L, name, place, H, r) => { const P = PU(g).fetched || (PU(g).fetched = {n: 0}), was = fetchedOf(g); if (was.all) return {fx: {mood: .05, stress: .05, regard: 2}, luck: 1, text: pick(r, [
        'There is nothing left on the list at {place}. {hero} goes out all the same, and looks down, and tells an old man in the bow what is still there, house by house, and he corrects it.',
        '{hero} brings up a tile at {place}, and it is on nobody\'s list. It is put on the shelf with a card that says: a tile.'])};
      P.n = was.n + 1; const T = FETCHED[was.n]; if (fetchedOf(g).all) return {fx: {mood: .12, stress: .06, regard: 6, xp: .003}, luck: 1, done: [`The last thing on Halfsteeple's list has come up out of the mere: ${T}. It was rung on the hill at sunset, and everybody stopped where they were.`],
        text: `The last line of the list at {place} is in a child's writing, and says only: ${T}. It takes {hero} most of the day. When it comes up into the air it is full of water, and pours, and pours, and then somebody touches it, and it speaks.`};
      return {fx: {mood: .06, regard: 3, drill: 1}, luck: 1, text: pick(r, [
        `{hero} fishes for an hour at {place}, over a roof, and what comes up in the end is ${T}. A woman on the landing says oh, quite quietly, and holds out her arms for it.`,
        `{hero} goes down at {place} on one breath, in by a window and out by a door, and has ${T} to show for it. It is number ${was.n + 1} on the list. It is dried with a clean towel before {hero} is.`,
        `It is on the list at {place} as belonging to nobody living: ${T}. {hero} brings it up. Three people know exactly where it stood, and argue about it until dark.`])}; }},
  {...UP, sig: 'hs-lamps', act: 'merelamp', name: 'A lamp for every house', title: 'floating a lamp over the old houses',
    what: 'After dark the people of Halfsteeple row out and put a lamp on the water above each of the old houses, on a cord, so that it stays. From the hill you see the village again, every window of it, where it was. The boatmen of the Meres steer by it.',
    forWhat: 'Strain let out, more than most things, and safer going in the Hundred Meres for about a week, for the Company and everybody else.',
    perf: ['stand', 'light', 'floating a lamp over an old house', 'on the way to the lamp boats', ['px_steeplelamp', 'px_upfetch'], {out: true}],
    when: 'night', h: [2, 2], need: {rest: .7, mates: .4}, trait: {loyal: .4, grim: .2, curious: .2, reckless: -.2}, say: ['This one was the baker\'s.', 'It\'s lit.', 'Mind the steeple.', 'You can see the whole street.'],
    ok: late, prize: 'pz_floatlamp', how: 'Of a night, once a night for each hero, a hurt one too.', epi: ['Lamp-Floater', 'of the Lit Street'],
    out: (g, L, name, place, H, r) => { PU(g).merelamps = {from: g.clock || 0, until: (g.clock || 0) + MERES_TUNE.lamps.days*1800}; return {fx: {mood: .05, stress: .09, regard: 2}, luck: 1, text: pick(r, [
        '{hero} is given the smithy and the two cottages at {place}. The lamps go out along the water on their cords, and stop, one after another, exactly where a door would be.',
        'One lamp at {place} will not stay lit. {hero} goes back to it four times. That was the house of a man who went to bed early, they say, and it is let alone.',
        'Looking down past the lamp at {place}, {hero} could swear that there is another one, underneath, just as steady. The boatman says yes, and goes on rowing.'])}; }},
  {...TAR, sig: 'th-burn', act: 'tarburn', name: 'Sitting up with the pit', title: 'sitting up with the tar pit',
    what: 'A tar pit burns under turf for nine days and must not be allowed to flame. If the smoke turns blue, somebody runs up the mound with a spade. Nobody may sleep, so they sing, tell lies and dance in a ring, and by the sixth night it is a very odd dance.',
    forWhat: 'High spirits, the village\'s regard, and tar on your boots for good, which keeps the wet out.',
    perf: ['round', 'warm', 'sitting up with the tar pit', 'on the way to the tar pit', ['px_tarpit', 'px_logpile'], {out: true}],
    when: 'night', h: [2, 3], need: {mates: .7, fun: .5}, trait: {cheerful: .3, loyal: .3, grim: .2, lazy: -.2}, say: ['Is that blue?', 'Tell the one about the priest.', 'Who\'s asleep? Somebody\'s asleep.', 'Round again!'],
    ok: late, prize: 'pz_tarspoon', how: 'Of a night, once a night for each hero, a hurt one too. A quick eye for the smoke is thanked for.', epi: ['Pit-Watcher', 'of the Ninth Night'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, d = burnDay(g), sharp = formAt(h, 'wil') >= 1.05 || h.cls === 'ranger';
      if (d === MERES_TUNE.burn.days) return {fx: {mood: .08, regard: 3, drill: 1}, luck: 1, text: '{hero} is at {place} for the ninth night, when the pit is opened. Under the turf the wood has gone to charcoal, still standing up, every stick in its place. It rings like glass, and then it all sits down.'};
      return sharp ? {fx: {mood: .06, regard: 3, drill: 1}, luck: 1, text: pick(r, [
        `It is night ${NUM[d]} at {place}. {hero} is up the mound with a spade before the pit master has finished saying blue. He finishes saying it, for the look of the thing.`,
        '{hero} smells it before anybody sees it, at {place}, on the downwind side: a thin place, with a red eye in it. Two turfs and a kettle of water. The dance does not even stop.'])}
        : {fx: {mood: .06, regard: 2}, luck: 1, text: pick(r, [
        `It is night ${NUM[d]} at {place}, and {hero} dances in a ring with eleven tar burners, a goat, and somebody's aunt, who is asleep, and very good.`,
        'The first tar of the pit comes down the channel at {place} a little after midnight, as slow as a thought. {hero} is given the first drop of it, on a stick, for luck, and has it still.',
        '{hero} is asked at {place} for a story nobody has heard, and tells one, and an old man finishes it.'])}; }},
  {...TAR, sig: 'th-bark', act: 'barkplait', name: 'Birch bark', title: 'plaiting birch bark',
    what: 'You can make anything out of birch bark: a shoe, a salt box, a flute, a boat for a small boy. The old people of Tarhallow sit in a row on the step with their hands going and never look down. They look at you, and at what you are doing wrong.',
    forWhat: 'Strain let out, and the village\'s regard.',
    perf: ['sit', 'write', 'plaiting birch bark on the step', 'on the way to the tar house step', ['px_barkplait', 'px_barkbundle'], {out: true}],
    when: 'day', h: [2, 2], need: {rest: .8, lore: .3}, trait: {bookish: .2, curious: .3, loyal: .2, reckless: -.2}, say: ['Over two, under one.', 'It was going to be a shoe.', 'She hasn\'t looked down once.', 'Is there a left-handed way?'],
    ok: day, prize: 'pz_barkshoe', how: 'By day, once a day for each hero, a hurt one too.', epi: ['Bark-Plaiter', 'of the Long Step'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, deft = formAt(h, 'dex') >= 1.05;
      return {fx: {mood: .05, stress: .08, regard: 2}, luck: 1, text: deft ? pick(r, [
        '{hero} finishes a salt box at {place} with a lid that fits. It is passed along the whole row, and sniffed, and passed back, and somebody moves up to make room.',
        '{hero} makes a pair of shoes at {place}, both for the same foot, on purpose, for a man who needs them so.'])
        : pick(r, [
        '{hero} begins a basket at {place}. By noon it is a hat. It is agreed that it was always going to be a hat.',
        'The old woman next to {hero} at {place} undoes what {hero} has done, does it up again, undoes it, and gives it back. This goes on until {hero} no longer minds, which she says was the lesson.',
        '{hero} plaits a small boat at {place}, and a small boy takes it down to the mere without a word. It floats. He comes back for a crew.'])}; }}
];
function cap(s){ return s[0].toUpperCase() + s.slice(1); }
function boatWord(B){ return B[0].replace(/^the /, ''); }
const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
function nth(n){ return ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][n] || n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'); }
export const MERES_SIGS = MERES_ROWS.map(S => ({...S, out: settling(S.act, S.out)}));

const PZ = (id, name, place, act, shape, cols, text, how) => ({id, how: `Given now and then ${how}`, row: [id, name, 'prizes', place, [act], shape, cols, text]});
const PRIZES = [
  PZ('pz_postslice', 'A slice of an alder post', 'alderstand', 'postsound', 'stone', ['#2a2420', '#5a4a3c'], 'Four hundred years under water, and as black as a hat. Knock on it. It says bong, though very small.', 'by the post wardens of Alderstand to a hero who sounds the posts.'),
  PZ('pz_onionrope', 'A rope of onions, minus one', 'alderstand', 'floatmarket', 'cord', ['#c88a4a', '#e8d8b0'], 'Bought from a boat that was leaving. The last onion was thrown back as change.', 'at the floating market in Alderstand to a hero who steps about it.'),
  PZ('pz_hatchring', 'A hatch ring', 'alderstand', 'postpunt', 'ring', ['#8a8a90', '#4a3a2c'], 'The iron ring from a letter hatch, worn thin on one side by a hundred years of the same hand.', 'by the households of Alderstand to a hero who takes the letters round.'),
  PZ('pz_oarmark', 'A blade off an oar', 'alderstand', 'longrow', 'charm', ['#b8905a', '#3a5a4a'], 'Snapped in the last forty yards. The family whose mark is on it has forgiven you, and wrote that on it too.', 'on the landing at Alderstand to a hero who pulls in the Long Row.'),
  PZ('pz_spikeboot', 'A log walker\'s boot nail', 'boomgate', 'logwalk', 'nail', ['#9a9aa4', '#5a4230'], 'It came out of a boot that came off a foot that came off a log. The three were found in different places.', 'by the walkers of Boomgate to a hero who gets up on a log.'),
  PZ('pz_sawtooth', 'A tooth of the great saw', 'boomgate', 'greatsaw', 'nail', ['#a8b0b8', '#6a5a48'], 'As long as a hand. It met a horseshoe inside a tree, and both of them were surprised.', 'by the sawyers of Boomgate to a hero who turns logs.'),
  PZ('pz_withyknot', 'A withy knot', 'boomgate', 'raftbuild', 'ring', ['#a07a4a', '#6a8a4a'], 'Birch, twisted and tied, off the corner of a raft that went to the sea. It came back by post. It has not come undone.', 'by the raftsmen of Boomgate to a hero who works on the raft.'),
  PZ('pz_hillanchor', 'A very small anchor', 'haulover', 'boathaul', 'charm', ['#5a6068', '#8a9a5a'], 'Let down by a boy from a boat halfway over the hill, to see. It caught on a daisy, and has one on it yet, pressed.', 'by the wheel minders of Haulover to a hero who walks a boat over.'),
  PZ('pz_eyebrush', 'The eye painter\'s old brush', 'haulover', 'boweyes', 'nail', ['#c8a878', '#2a4a6a'], 'Eleven hairs, all from one otter. It has given sight to about four hundred boats.', 'by the eye painter of Haulover to a hero who paints a pair.'),
  PZ('pz_streetnumber', 'A house number', 'halfsteeple', 'mereraise', 'badge', ['#3a5a7a', '#e8e4d4'], 'A blue plate with a seven on it. The house is still there, sixty feet down, and is still number seven.', 'by the people of Halfsteeple to a hero who fetches something home.'),
  PZ('pz_floatlamp', 'A lamp on a cork', 'halfsteeple', 'merelamp', 'bell', ['#e8b050', '#8a6a48'], 'It rides on the water and will not tip. A name is burned into the underside, where only the house would see it.', 'by the lamp floaters of Halfsteeple to a hero who rows out with them.'),
  PZ('pz_tarspoon', 'A tar taster', 'tarhallow', 'tarburn', 'charm', ['#1e1a18', '#a87a48'], 'A wooden spoon, black for half its length. You dip it, hold it up and count until it drips. Eleven is good tar. Nobody actually tastes it. Well, one did.', 'by the pit masters of Tarhallow to a hero who sits up with the pit.'),
  PZ('pz_barkshoe', 'One birch-bark shoe', 'tarhallow', 'barkplait', 'charm', ['#d8b888', '#8a5a34'], 'Plaited, and lighter than a letter. It will last a week on the road, or for ever on a shelf.', 'by the old people of Tarhallow to a hero who plaits on the step.')];
export const MERES_PRIZES = PRIZES.map(p => p.row);
export const MERES_PRIZE_HOW = Object.fromEntries(PRIZES.map(p => [p.id, p.how]));

/* what the buildings' sheets say besides (sim/newplaces.js newLines) */
export function meresLines(g, svc){ const out = [], say = (text, tip, col = 'faint') => out.push({text, col, tip: 'sig:' + tip});
  if (svc === 'posthouse'){ const P = postsOf(g); say(`Posts sounded in this round: ${P.n} of ${MERES_TUNE.posts.all}.`, 'as-posts'); }
  if (svc === 'oarhall'){ const B = firstBoat(g); say(`The boat to beat this month: ${B[0]}, with ${B[1]} at the stroke oar.`, 'as-longrow'); }
  if (svc === 'boomhouse'){ const W = walkerToday(g); say(`On the logs today: ${W[0]}, ${W[1]}.`, 'bg-logs'); }
  if (svc === 'sawhall'){ const R = raftOf(g); say(R.n ? `The raft on the slip has ${R.n} days' work in it, of ${MERES_TUNE.raft}.` : 'The slip is empty. A new raft will be begun by whoever comes.', 'bg-raft'); if (R.sent) say(`Rafts sent off with the guild's help: ${R.sent}.`, 'bg-raft', 'dim'); }
  if (svc === 'wheelhouse'){ const B = boatToday(g); say(`Going over the hill today: ${B[0]}, ${B[1]}.`, 'ho-haul'); }
  if (svc === 'upstairs'){ const F = fetchedOf(g); say(F.all ? 'Everything on the list has been brought home.' : F.n ? `Brought up from the old village: ${F.n}. The last was ${F.last}.` : 'The shelves are up. Nothing has been fetched for them yet.', 'hs-raise');
    const L = pu(g).merelamps; if (L && L.until > (g.clock || 0)) say('The lamps are out over the old houses, and the waterways are the safer for it.', 'hs-lamps'); }
  if (svc === 'tarhouse') say(`The pit is on night ${NUM[burnDay(g)]} of nine.`, 'th-burn');
  for (const Q of MERES_QUARRELS) if ((Q.svc || []).includes(svc)){ const q = quarrelOf(g, Q); if (q) say(Q[q.k], MERES_SIGS.find(S => S.bld === svc).sig, 'dim'); }
  return out; }

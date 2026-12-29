/* What there is to do on the Grey Sound (Dec 2026; sim/sound.js the land and its places). Hawsermouth hauls its rope across
   the harbour mouth, sells cargo by the candle and keeps its pilots' mast; Marram Staithe launches its lifeboat, plants a
   dune to stop it walking into the high street and boils salt all night; Cocklewick races the sea home and boils what it
   brought; Curlew's End marks the safe way over the sands and lights a lamp for whoever is still out on them; Bittern Lode
   cuts reed and listens for a bird; and once a month the luggers race home to Hawsermouth. Rows as sim/newplaces.js
   NEW_SIGS has them (it spreads these in); small rewards only.

   Everything goes by the tide (tideOf): low water comes about fifty minutes later each day, the same for everybody. No race
   or haul here is a roll: the crew, the sea and the boats are each as good as they are that day, and the hero's own form
   (strength or quickness for their level, their calling) tells or does not.

   State: g.realm.pu.dune {n: days planted}, .bittern {n: nights listened}, .saved {n, day, list}, .brobs {until, from},
   .sandwalk {day}, .hawser {n: hauls won}, .quar (sim/downsigs.js). */
import { hashSeed } from './rng.js';
import { statsOf, usualAt } from './herostats.js';
import { quarrelOf, settlingOf } from './downsigs.js';

export const SOUND_TUNE = {dune: {full: 24, stages: 6}, bittern: 18, brobs: {days: 6, safe: .7}, hawser: {strong: 1.06}, race: {close: .04}};
const dayOf = g => Math.floor(((g && g.clock) || 0)/1800) + 1;
const has = (h, t) => !!h && (h.traits || []).includes(t);
const pick = (r, a) => a[Math.floor(r()*a.length) % a.length];
const PU = g => g.realm.pu || (g.realm.pu = {});
const pu = g => ((g && g.realm) || {}).pu || {};
const late = c => c.hr >= 20 || c.hr < 3;
const hurtNow = (g, h) => h.injuredUntil > (g.clock || 0);
/* a hero's form at a thing: what they have of it against what is usual at their level (1 is usual) */
export const formAt = (h, k) => { const S = statsOf(h); return Math.max(.7, Math.min(1.35, S[k]/Math.max(1, usualAt(h.lv || h.level || 1)))); };

/* the tide: the hour of low water in the first half of the day (0 to 12), its twin twelve hours on, and spring or neap */
export function tideOf(g, d = dayOf(g)){ const low = ((hashSeed('tide', (g.realm || {}).seed) % 24)/2 + d*.83) % 12, a = Math.abs(((d % 14) + 14) % 14 - 7)/7; return {low, high: (low + 6) % 12, spring: a > .6, neap: a < .3}; }
const clockWord = h => { const q = ((Math.round(h) % 24) + 24) % 24; return q === 0 ? 'midnight' : q === 12 ? 'noon' : `${q % 12 || 12} in the ${q < 12 ? 'morning' : q < 18 ? 'afternoon' : 'evening'}`; };
export const lowWords = g => { const T = tideOf(g); return `Low water today at about ${clockWord(T.low)} and again at about ${clockWord(T.low + 12)}${T.spring ? ', and very low, for it is a spring tide' : T.neap ? ', and not very low, for it is a neap' : ''}.`; };

/* the two crews that haul the hawser over the harbour mouth, and which has the pull today: [name, who calls the time] */
export const CREWS = [['the Flood crew', 'Annis Tarbuck'], ['the Ebb crew', 'Dorrit Mudge']];
export function haulToday(g){ const d = dayOf(g), k = hashSeed('haul', g.realm.seed, d), T = tideOf(g); return {strong: CREWS[k % 2], weak: CREWS[(k + 1) % 2], by: T.spring ? 1.1 : T.neap ? .98 : 1.03}; }

/* tonight's lot under the candle, and who is bidding against you */
export const LOTS = [['forty barrels of tar', 'a ship\'s chandler'], ['a cargo of lemons, some of them good', 'three grocers who are not speaking'], ['a lady\'s harp and no lady', 'a widow in very good gloves'], ['nine tons of nails', 'two builders'], ['one elephant tusk, or so the paper says', 'a man who sells buttons'],
  ['the contents of a dead captain\'s cabin', 'the captain\'s brother'], ['a crate that nobody has opened', 'everyone in the room'], ['sixty cheeses', 'the inn'], ['a church bell, cast wrong', 'a village with no bell'], ['two hundred left boots', 'somebody with a plan']];
export const lotTonight = g => LOTS[hashSeed('lot', g.realm.seed, dayOf(g)) % LOTS.length];

/* the luggers that race home once a month: [her name, her skipper, her home, in a light wind, in a fresh one]. The first
   home is the best boat for that month's wind, never the same twice running */
export const LUGGERS = [['the Late Supper', 'Hannah Pike', 'hawsermouth', 1.02, 1], ['the Patient Griselda', 'old Wat Sarn', 'marramstaithe', .95, 1.12], ['the Two Cousins', 'the Ferris cousins', 'cocklewick', 1.1, .92], ['the Magpie', 'Tib Lanyard', 'curlewsend', 1.08, .97],
  ['the Honest Endeavour', 'Gideon Rudd', 'hawsermouth', .97, 1.08], ['the Nine Days', 'Sister Osyth', 'bitternlode', 1.04, 1.03]];
export function firstHome(g){ const m = Math.floor((dayOf(g) - 1)/28), at = q => { const fresh = q % 12 >= 6 || q % 12 < 2; return LUGGERS.map((B, i) => ({B, v: B[fresh ? 4 : 3] + hashSeed('lugger', g.realm.seed, q, i) % 12/100})).sort((a, b) => b.v - a.v).map(q => q.B); }, L = at(m); return L[0] === at(m - 1)[0] ? L[1] : L[0]; }

/* the dune behind Marram Staithe: the days it has been planted (the town draws its marram by stage) and whether it has stopped */
export function duneOf(g){ const B = SOUND_TUNE.dune, n = Math.max(0, Math.min(B.full, (pu(g).dune || {}).n | 0)); return {n, full: n >= B.full, stage: Math.floor(n*B.stages/B.full)}; }
/* the bird at Bittern Lode: the nights listened for it, and whether anybody has seen it */
export function bitternOf(g){ const n = Math.max(0, Math.min(SOUND_TUNE.bittern, (pu(g).bittern || {}).n | 0)); return {n, seen: n >= SOUND_TUNE.bittern}; }
/* who is in trouble on the bar today, and who is late on the sands tonight (nobody, some days) */
const OUT_THERE = [['the Barnaby', 'two brothers and a dog'], ['a hay barge', 'a man asleep in the hay'], ['the Good Intent', 'a wedding party of nine'], ['a skiff from the port', 'a clerk who had been told not to'], ['the Mary Ellis', 'her skipper, his mother and a pig'], ['a raft of herring barrels', 'three boys with a flag'], ['the Tolerable', 'four fishermen, all blaming the fifth']];
export const wreckToday = g => { const k = hashSeed('bar', g.realm.seed, dayOf(g)); return k % 5 < 2 ? null : OUT_THERE[(k >> 4) % OUT_THERE.length]; };
const ON_THE_SAND = [['a pedlar', 'with a tray of combs held over his head'], ['a bride', 'with her shoes round her neck'], ['a cow and a boy', 'and the cow in front'], ['a preacher', 'who had been told that the way would be made plain'], ['two tax men', 'back to back'], ['a fiddler', 'playing, so as to be found'], ['an old woman', 'who had not asked for help and said so']];
export const lateTonight = g => { const k = hashSeed('sand', g.realm.seed, dayOf(g)); return k % 5 < 2 ? null : ON_THE_SAND[(k >> 4) % ON_THE_SAND.length]; };

/* the Sound's three old quarrels (sim/downsigs.js quarrelOf keeps the count and how long each lasts) */
export const SOUND_QUARRELS = [
  {id: 'twomayors', a: 'marramstaithe', b: 'marramstaithe', helps: ['boatlaunch', 'marramset', 'saltnight'], svc: ['twohalls', 'savedhouse'],
    on: 'Marram Staithe has a mayor at each end and one bench between them. Each has written to the other to say that it is taken.',
    mid: 'The two mayors of Marram Staithe have both been seen on the bench. Not at once, but on the same day.',
    off: 'The two mayors of Marram Staithe sit on the one bench now, a hat apart, and disagree out loud like anybody else.',
    done: 'The two mayors of Marram Staithe sat down on the bench together, by accident, in the rain. Neither would get up first. It was settled by supper.'},
  {id: 'elevenminutes', a: 'hawsermouth', b: 'curlewsend', helps: ['candlesale', 'pilotwatch', 'hawserhaul', 'brobset', 'lamphorn'], svc: ['longroom', 'guidehouse'],
    on: 'Hawsermouth swears to one tide table and Curlew\'s End to another, and they are eleven minutes apart. People have been drowned in less, says each to the other.',
    mid: 'A guide from Curlew\'s End has been let in to look at the tide clock at Hawsermouth. He looked at it for an hour, and then at his boots.',
    off: 'Hawsermouth and Curlew\'s End print one tide table between them. The water gets to the one eleven minutes after the other. Nobody had thought of that.',
    done: 'Hawsermouth and Curlew\'s End are both right about the tide: it takes eleven minutes to get from one to the other. Two very old tables have been hung up side by side.'},
  {id: 'lodegate', a: 'bitternlode', b: 'cocklewick', helps: ['reedhaul', 'bitternear', 'cocklerace', 'cockleboil'], svc: ['reedhall', 'cocklehouse'],
    on: 'Bittern Lode wants the marsh gate shut, to keep the water in for the punts. Cocklewick wants it open, to wash the creek out for the sledges. It has been shut and opened every night for nine years.',
    mid: 'Whoever opens the marsh gate for Cocklewick met whoever shuts it for Bittern Lode, last night, at the gate. They had both brought soup.',
    off: 'The marsh gate stands open on the ebb and shut on the flood. Bittern Lode has its water and Cocklewick its creek, and two people have their evenings.',
    done: 'Bittern Lode and Cocklewick have agreed about the marsh gate: open on the ebb, shut on the flood. The two who used to creep out to it are to be married.'}];
const settling = settlingOf(SOUND_QUARRELS);

const ROPE = {place: 'hawsermouth', bld: 'ropehouse', bname: 'the rope house',
  bwhat: 'A tarred hall with a loft over it that runs back further than the street does. A hand\'s length of every rope it ever laid is nailed up inside, thread to cable, and children are brought to it to learn their numbers.',
  bfor: 'By day the two crews set out from here to haul the great hawser over the harbour mouth. Once a month everybody in it runs out on the quay to see the luggers home.',
  size: [11, 7], vsize: [10, 6], use: {st: [2, 2], tall: 1.05, wide: 1, chim: 2, sign: 'rope', banner: 1}, hours: [5, 24], role: ['ropemaker', 'crew caller'], group: 'smith', kit: 'craft'};
const LONG = {place: 'hawsermouth', bld: 'longroom', bname: 'the Long Room',
  bwhat: 'The port\'s custom house. Every ship on the Sound is written down here, in and out, at a desk forty feet long. The sworn tide table hangs at one end under glass, and the pilots have worn a groove in the floor going to look at it.',
  bfor: 'After dark a cargo is sold here by the candle: the last bid before the flame goes out has it. The pilots keep the lamp on the mast outside all night, and are glad of another pair of eyes.',
  size: [10, 8], vsize: [9, 7], use: {st: [2, 2], tall: 1.2, wide: 1, chim: 2, sign: 'ship', quoins: 1, banner: 1}, hours: [7, 27], role: ['tide clerk', 'pilot'], group: 'watch', kit: 'hall'};
const SAVED = {place: 'marramstaithe', bld: 'savedhouse', bname: 'the lifeboat house',
  bwhat: 'A long black shed with doors as wide as itself, open to the creek. The boat stands on her carriage with her oars in her. Along the wall is a board with the name of everybody she has ever brought in, and it does not say who rowed.',
  bfor: 'By day the boat is launched from here, for practice when nobody is in trouble and at a run when somebody is.',
  size: [10, 7], vsize: [10, 6], use: {st: [1, 1], tall: 1.3, wide: 1, chim: 1, sign: 'oars', banner: 1}, hours: null, role: ['coxswain', 'boat hand'], group: 'watch', kit: 'hall'};
const HALLS = {place: 'marramstaithe', bld: 'twohalls', bname: 'the two halves',
  bwhat: 'The town hall, which has two front doors, two staircases and two council chambers, back to back, with a chalk line along the floor. The line has been rubbed out and drawn again so often that there is now a step.',
  bfor: 'By day the grass for the dune is given out from here, at both doors; by night the salt pans in the yard behind are never let go cold, and the town takes it in turns to sit up with them.',
  size: [10, 7], vsize: [9, 6], use: {st: [2, 2], tall: 1.05, wide: 1, chim: 2, sign: 'crown', quoins: 1}, hours: [5, 26], role: ['town clerk', 'the other town clerk'], group: 'horse', kit: 'hall'};
const COCKLE = {place: 'cocklewick', bld: 'cocklehouse', bname: 'the cockle house',
  bwhat: 'A black shed on a hill that turns out to be made of shells. Sledges lean along one side in order of whose mother had them, and everything within forty yards smells of supper.',
  bfor: 'By day the sledges go out four miles from its door and race the sea back to it; by night what they brought is boiled in the great pot, and anybody passing is given a pin and a bowl.',
  size: [8, 6], vsize: [8, 6], use: {st: [1, 1], tall: 1, wide: 1, chim: 2, sign: 'shell'}, hours: [5, 26], role: ['cockle woman', 'pot-minder'], group: 'horse', kit: 'farm'};
const GUIDE = {place: 'curlewsend', bld: 'guidehouse', bname: 'the sands guides\' house',
  bwhat: 'The last house on the west shore. The sands are painted on its wall as they lie this week, over the sands as they lay last week, and the paint is as thick as a thumb. By the door hang forty odd boots, each found by itself.',
  bfor: 'By day the guides go out from here to mark the safe way across; by night a lamp is lit on its pole, and somebody blows a horn for whoever has not come in.',
  size: [8, 6], vsize: [8, 6], use: {st: [1, 2], tall: 1.05, chim: 1, sign: 'lantern'}, hours: null, role: ['sands guide', 'lamp-keeper'], group: 'watch', kit: 'hall'};
const REED = {place: 'bitternlode', bld: 'reedhall', bname: 'the reed hall',
  bwhat: 'A hall built of nothing but reed, tied, from the arches to the door latch, on legs over the water. It takes a village a week to put up and lasts twelve years. A stuffed bittern stands inside the door and is wished good day.',
  bfor: 'By day the punts go out from its landing to cut and come back stacked higher than the poler; by night the village sits outside it in the dark and listens for the bird.',
  size: [10, 7], vsize: [9, 6], use: {st: [1, 1], tall: 1.15, wide: 1, chim: 1, sign: 'leaf', roofMat: 'thatch', wall: 'planks'}, hours: [5, 26], role: ['reed cutter', 'punt-maker'], group: 'horse', kit: 'farm'};

const SOUND_ROWS = [
  {...ROPE, sig: 'hm-hawser', act: 'hawserhaul', name: 'The hawser', title: 'hauling the hawser across',
    what: 'A rope as thick as a leg is pulled across the harbour mouth at Hawsermouth every day and pulled back every evening, to keep out whatever ought to be kept out. There are two crews, one on each pier, and only one of them can be first to make fast.',
    forWhat: 'A little hard work, spirits up and the town\'s regard. Strong arms are wanted, and the weaker crew asks for them first.',
    perf: ['stand', 'haul', 'hauling on the great hawser', 'on the way to the harbour mouth', ['px_harbourcap', 'px_ropelayer'], {out: true}],
    when: 'day', h: [2, 3], need: {train: .8, mates: .4}, trait: {brave: .3, loyal: .4, cheerful: .2, lazy: -.6}, say: ['And... heave!', 'My hands have gone.', 'Who\'s singing? Keep singing.', 'It\'s only rope. It\'s only rope.'],
    ok: c => c.hr >= 6 && c.hr < 18 && !c.hurt, prize: 'pz_hawsereye', how: 'By day, once a day for each hero who is not mending a wound. Strength for their level is what tells, and a berserker, a knight or a paladin finds it easier.', epi: ['Hawser-Hand', 'of the Harbour Mouth'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, T = haulToday(g), me = formAt(h, 'str')*(/berserker|knight|paladin/.test(h.cls) ? 1.05 : 1), won = me >= T.by*SOUND_TUNE.hawser.strong, W = PU(g).hawser || (PU(g).hawser = {n: 0}), fx = {mood: .04, regard: 2, drill: 1};
      if (won){ W.n = (W.n | 0) + 1; return {fx: {...fx, mood: .06}, luck: 1, text: pick(r, [
        `{hero} is lent to ${T.weak[0]} at {place}, who have not been first to make fast since the spring. They are now. ${T.strong[1]} walks all the way round the harbour to see who it was.`,
        `${T.weak[1]} puts {hero} on the end of the rope at {place} and tells them not to stop until she says. She forgets to say. The hawser is in, and so is a small piece of the far pier.`])}; }
      return {fx, luck: 1, text: pick(r, [
        `{hero} hauls with ${T.weak[0]} at {place}, and they lose to ${T.strong[0]} by the length of a verse. Everybody agrees it was the song's fault.`,
        `{hero} learns at {place} to pull when the caller breathes in and not when she shouts. ${T.strong[0].replace(/^the/, 'The')} make fast first all the same, and send over a bucket of tea.`,
        `The rope at {place} comes up out of the harbour with a chair in it. {hero} holds nine hundredweight of wet hemp still while the two crews work out whose chair.`])}; }},
  {...LONG, sig: 'hm-candle', act: 'candlesale', name: 'The sale by the candle', title: 'at the sale by the candle',
    what: 'When a cargo at Hawsermouth has no owner left, an inch of candle is lit in the Long Room and the bidding begins. Whoever spoke last when the flame goes out has bought it. Nobody breathes much toward the end.',
    forWhat: 'High spirits, and the town\'s regard. The guild bids for the fun of it and never takes more than it can carry.',
    perf: ['round', 'look', 'watching the candle at {b}', 'on the way to the candle sale at {b}', ['px_candlesale', 'px_tidetable']],
    when: 'night', h: [1, 2], need: {fun: 1, coin: .3}, trait: {greedy: .5, curious: .4, cheerful: .2, cautious: -.2}, say: ['Don\'t sneeze.', 'It\'s still going. It\'s still...', 'What is it we\'re buying?', 'Who opened that door?'],
    ok: c => c.hr >= 18, prize: 'pz_candleend', how: 'Of an evening, once for each hero, a hurt one too. Greedy heroes and curious ones enjoy it most.', epi: ['Last-Bidder', 'of the Long Room'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, Q = lotTonight(g), sharp = formAt(h, 'dex') >= 1.08 || h.cls === 'rogue';
      if (sharp) return {fx: {mood: .07, regard: 2}, luck: 1, text: pick(r, [
        `{hero} watches the smoke at {place} and not the flame, and speaks one breath before it goes. The guild owns ${Q[0]} for as long as it takes to sell it on to ${Q[1]}, who had looked away.`,
        `Tonight at {place} it is ${Q[0]}. {hero} says a number very quietly, into the dark, after everybody else has started to clap. The clerk heard. ${Q[1].replace(/^./, c => c.toUpperCase())} did not.`])};
      return {fx: {mood: .05, regard: 1}, luck: 1, text: pick(r, [
        `{hero} is ahead for ${Q[0]} at {place}, with the flame lying down blue, when it stands up again and burns for another quarter of an hour. It goes to ${Q[1]}.`,
        `{hero} sneezes at the candle sale at {place}. There is a long silence. It is found that {hero} has sold ${Q[0]} to ${Q[1]}, and that both of them are pleased.`,
        `It is ${Q[0]} tonight at {place}. {hero} was only scratching an ear. The clerk is very understanding, and says that is how he came by his house.`])}; }},
  {...LONG, sig: 'hm-pilots', act: 'pilotwatch', name: 'The pilots\' watch', title: 'on watch at the pilots\' mast',
    what: 'No ship comes into Hawsermouth by herself. She shows a light, the mast shows two, and a pilot rows out to bring her in between the banks. The watch is kept all night, with a glass, a blanket and a pot of something.',
    forWhat: 'Strain let out, a breath of experience and the port\'s regard.',
    perf: ['stand', 'look', 'keeping watch at the pilots\' mast', 'on the way to the pilots\' mast', ['px_signalmast', 'px_tideclock'], {out: true}],
    when: 'night', h: [2, 3], need: {rest: .4, train: .3, lore: .3}, trait: {vigilant: .7, bookish: .2, cautious: .2, lazy: -.2}, say: ['There. Low down.', 'That\'s a star. Isn\'t it?', 'Two lamps up!', 'Is there more in that pot?'],
    ok: late, prize: 'pz_pilotglass', how: 'Of a night, once a night for each hero, a hurt one too; vigilant heroes enjoy it most.', epi: ['Two-Lamps', 'of the Pilots\' Mast'],
    out: (g, L, name, place, H, r) => { const B = LUGGERS[hashSeed('pilot', g.realm.seed, dayOf(g)) % LUGGERS.length], T = tideOf(g); return {fx: {mood: .03, stress: .06, regard: 2, xp: .002}, luck: 1, text: pick(r, [
      `{hero} sees her first from the mast at {place}: one small light, a long way out, going up and down. It is ${B[0]}. ${B[1].replace(/^./, c => c.toUpperCase())} says afterwards that it is a fine thing to be seen.`,
      `The pilots at {place} are asked by {hero} how they know where the banks are. They say you listen. {hero} listens for two hours. There is one, off to the left, and it sounds like somebody thinking.`,
      T.spring ? `It is a spring tide and the harbour at {place} goes out a mile further than anybody likes. {hero} counts eleven anchors on the bottom, and a door.` : `Nothing comes in at {place} all night. {hero} and an old pilot share a blanket and agree that this is the best kind, and that neither will say so to the others.`])}; }},
  {...ROPE, sig: 'hm-lugger-day', act: 'luggerday', feast: 'luggerday', name: 'The Lugger Day', title: 'on the quay for the Lugger Day',
    what: 'Once a month the luggers of the Sound go out together before light and race home on the flood, because the first catch of the day fetches double. All six come up the harbour under everything they can hang, and the whole port stands on the quay and shouts advice.',
    forWhat: 'High spirits, fried fish, a little hard work on the ropes, and the regard of Hawsermouth and of wherever the first boat hails from.',
    perf: ['stand', 'cheer', 'cheering the luggers in', 'on the way to the quay for the luggers', ['px_lugger', 'px_harbourcap'], {out: true}],
    when: 'day', h: [2, 4], need: {fun: 1.2, mates: .6}, trait: {cheerful: .5, brave: .2, curious: .2, greedy: .2, grim: -.2}, say: ['Here they come!', 'She\'s carrying too much!', 'Catch that rope!', 'Is that ours? Do we have one?', 'Fish! Everywhere!'],
    ok: c => c.hr >= 8 && c.hr < 18, prize: 'pz_luggerflag', how: 'On the Lugger Day, once for each hero, a hurt one too. The strong are wanted on the ropes and the quick on the boats.', epi: ['Rope-Catcher', 'of the Lugger Day'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, B = firstHome(g), fx = {mood: .08, stress: .06, regard: 2, regardAt: [B[2], 1]}, S = B[1].replace(/^./, c => c.toUpperCase());
      if (hurtNow(g, h)) return {fx, luck: 1, text: pick(r, [`{hero} is sat on an upturned basket at {place} with a paper of hot fish and made timekeeper. ${B[0].replace(/^the/, 'The')} is first. {hero} forgot to start.`, `{hero} holds the winner's flag at {place} until it is wanted, and is saluted by several people who are not sure who that is.`])};
      if (formAt(h, 'dex') >= 1.08) return {fx: {...fx, xp: .002}, luck: 1, text: pick(r, [`{hero} rows in the bow of ${B[0]}, and jumps for the quay at {place} with the rope in one hand while there is still a good deal of water to jump over. First home. ${S} says that was not the plan, but it is now.`, `Aloft on ${B[0]}, coming up the harbour at {place}, {hero} frees a jammed block with a boot. She goes by two boats as if they had stopped to talk.`])};
      if (formAt(h, 'str') >= 1.08) return {fx: {...fx, drill: 1}, luck: 1, text: pick(r, [`${S} throws a rope at {place} without looking, and {hero} is on the end of it. Thirty tons of boat stops. {hero} is then given a haddock.`, `{hero} lands forty baskets from ${B[0]} at {place} before the second boat is alongside, and is offered a berth, a hat and somebody's sister.`])};
      return {fx, luck: 1, text: pick(r, [`${B[0].replace(/^the/, 'The')} is first home at {place} by the length of herself. {hero} had shouted for another boat, and goes over to say so, and is forgiven in fish.`, `{hero} sees all six luggers come round the mole at {place} with the sun behind them. Nobody on the quay says anything for quite three seconds. It is the longest it has ever been.`, `{hero} is hugged at {place} by a very large, very wet skipper, who had taken them for somebody else, and does it again to be polite.`])}; }},
  {...SAVED, sig: 'ms-lifeboat', act: 'boatlaunch', name: 'The lifeboat', title: 'pulling an oar in the lifeboat',
    what: 'Marram Staithe has a bar of sand across its creek and most of a fleet has sat on it at one time or another. When the bell goes, whoever is nearest runs. There are ten oars, and nobody has ever asked whose turn it is.',
    forWhat: 'The regard of the town and a breath of experience. When there is somebody on the bar, their names go up on the roll.',
    perf: ['stand', 'haul', 'running the lifeboat down', 'on the way to the lifeboat', ['px_lifeboat'], {out: true}],
    when: 'day', h: [2, 3], need: {fame: .6, train: .5, faith: .2}, trait: {brave: .7, loyal: .4, generous: .3, cautious: -.3}, say: ['Bell! That\'s the bell!', 'Pull! Pull!', 'I can see them!', 'Count heads. Count again.'],
    ok: c => c.hr >= 7 && c.hr < 19 && !c.hurt, prize: 'pz_corkcoat', how: 'By day, once a day for each hero who is not mending a wound. Brave heroes are out of the door first.', epi: ['Bell-Runner', 'of the Ten Oars'],
    out: (g, L, name, place, H, r) => { const W = wreckToday(g), S = PU(g).saved || (PU(g).saved = {n: 0, list: []}), d = dayOf(g);
      if (!W || S.day === d) return {fx: {mood: .03, regard: 1, drill: 1}, luck: 1, text: pick(r, [
        `There is nobody on the bar at {place} today. The boat goes out all the same, round the buoy and home, and {hero} finds out which of the ten oars is the heavy one. It is that one.`,
        `{hero} practises falling out of the lifeboat at {place}, and being got back in. The coxswain says that it is mostly a matter of not explaining.`,
        `The bell goes at {place} and {hero} is third through the door. It was a child with a stick. The child is made to say sorry to all ten of them, and is then given a turn at the tiller.`])};
      S.day = d; S.n = (S.n | 0) + 1; S.list = [...(S.list || []), W[1]].slice(-6);
      return {fx: {mood: .06, regard: 3, xp: .003}, luck: 1, done: [`The lifeboat at Marram Staithe brought in ${W[1]}, off ${W[0]}. ${name} had an oar.`], text: pick(r, [
        `${W[0].replace(/^./, c => c.toUpperCase())} is on the bar at {place} with the seas going over her. {hero} rows for an hour toward ${W[1]} without once seeing them, and then they are all in the bottom of the boat, saying thank you to the wrong people.`,
        `{hero} has the bow oar at {place} when the lifeboat comes under ${W[0]}. ${W[1].replace(/^./, c => c.toUpperCase())} come down into it one at a time. {hero} counts, and is one over, and counts again. It is right. It is just more than anyone had hoped.`])}; }},
  {...HALLS, sig: 'ms-marram', act: 'marramset', name: 'The walking dune', title: 'planting the dune',
    what: 'There is a dune behind Marram Staithe that walks. It comes forward a yard or so a year and has already had one street. Grass holds it, if there is enough, so every fine day somebody goes up with a dibber and a bundle and plants another row.',
    forWhat: 'The regard of the town, spirits up and a little hard work. Every day given is a row more, and a dune with grass on it stays where it is.',
    perf: ['stand', 'scatter', 'planting marram on the dune', 'on the way up to the dune', ['px_dunefence'], {out: true}],
    when: 'day', h: [2, 3], need: {faith: .3, train: .3, mates: .4}, trait: {generous: .4, loyal: .3, cautious: .2, lazy: -.4}, say: ['Two hands down, then one.', 'It\'s in my ears.', 'Did it move? It moved.', 'Firm it in.'],
    ok: c => c.hr >= 7 && c.hr < 18, prize: 'pz_dibber', how: 'By day, once a day for each hero, a hurt one too.', epi: ['Dune-Holder', 'of the Marram Rows'],
    out: (g, L, name, place, H, r) => { const was = duneOf(g), P = PU(g).dune || (PU(g).dune = {n: 0}), fx = {mood: .04, regard: 2, drill: 1};
      if (was.full) return {fx: {mood: .04, stress: .04, regard: 1}, luck: 1, text: pick(r, [
        `The dune at {place} has not moved. {hero} walks the length of it with the clerk, and with the other clerk, and mends a row where a goat has been.`,
        `{hero} sits on top of the dune at {place} in the long grass, out of the wind, and hears the old weathercock go round just below.`])};
      P.n = was.n + 1; const now = duneOf(g);
      if (now.full) return {fx: {mood: .1, regard: 6, xp: .003}, luck: 1, done: ['The dune behind Marram Staithe has stopped. It has walked clean off the roof of the town\'s first church, which nobody living had seen, and the weathercock still turns.'],
        text: 'The last row goes in along the crest at {place}, and {hero} puts a hand down to firm it and touches slate. Under the sand there is a roof. Under the roof there is a church, dry as a cupboard, with the hymn numbers still up.'};
      if (now.stage > was.stage) return {fx: {...fx, regard: 3}, luck: 1, done: [['The dune behind Marram Staithe has a row of grass along its foot, and has been seen to hesitate.', 'There is grass a third of the way up the dune at Marram Staithe. A shed that was going to be moved is not going to be.', 'The marram is halfway up the dune at Marram Staithe, and there are larks in it.', 'The dune at Marram Staithe is green to the shoulder. The baker has mended her back wall, which is a kind of vote.', 'Only the crest of the dune at Marram Staithe is bare. Something square is showing through at one end.'][Math.min(4, now.stage - 1)]],
        text: pick(r, [`{hero} finishes a row on the dune at {place} and looks back down it. All the way to the houses, every tuft is casting a small shadow. The sand has begun to lie behind them, and not in front.`, `The wind gets up at {place} while {hero} is planting. Everywhere else the sand is flying. Along the new rows it is only thinking about it.`])};
      return {fx, luck: 1, text: pick(r, [
        '{hero} plants four hundred tufts of marram at {place}, two hands deep and one across, and comes down with sand in places that had been thought to be closed.',
        `Both mayors come up to the dune at {place} to show {hero} the right way to plant grass. There are two right ways. {hero} does a row of each.`,
        '{hero} is given the steep end at {place}. Each time a tuft goes in, a little sand runs down, and stops, and looks up.'])}; }},
  {...HALLS, sig: 'ms-salt-night', act: 'saltnight', name: 'The salt fires', title: 'sitting up with the salt pans',
    what: 'Sea water goes into the pans at dusk and salt comes out of them at dawn, and in between somebody has to feed the fires and rake. If they go out, it is all to do again. It is the warmest place in Marram Staithe, and most of the town\'s marriages began there.',
    forWhat: 'Strain let out, and friends closer.',
    perf: ['stand', 'warm', 'raking the salt pans', 'on the way to the salt pans', ['px_brinepan'], {out: true}],
    when: 'night', h: [2, 3], need: {rest: .5, mates: .6}, trait: {cheerful: .3, lazy: .3, loyal: .3, generous: .2}, say: ['Not yet. Now. Now rake.', 'I can\'t feel my front. I can\'t feel my back.', 'It\'s snowing in there.', 'Taste that.'],
    ok: late, prize: 'pz_saltrake', how: 'Of a night, once a night for each hero, a hurt one too.', epi: ['Pan-Raker', 'of the Salt Fires'],
    out: (g, L, name, place, H, r) => ({fx: {mood: .05, stress: .07, regard: 1}, luck: 1, text: pick(r, [
      'About three in the morning the pan at {place} goes quiet and the salt begins to fall in it, upward, or so it looks to {hero}, who has been told to rake and does not for a whole minute.',
      '{hero} feeds the fires at {place} beside an old man who does not say one word until dawn, when he says that was a good talk.',
      '{hero} is taught to tell from the smell at {place} when a pan is ready. There is no smell. That is how you tell.'])})},
  {...COCKLE, sig: 'cw-race', act: 'cocklerace', name: 'The race with the sea', title: 'racing the sea home',
    what: 'The cockles lie four miles out, and are only to be had at dead low water. The women of Cocklewick go out behind it with sledges, rake until the oldest of them says so, and then run. The sea starts at the same moment and has never yet been first.',
    forWhat: 'Spirits up, a little hard work and the village\'s regard. The full sledges come home fastest behind quick feet.',
    perf: ['stand', 'haul', 'loading a sledge for the sands', 'on the way to the sledges', ['px_cocklesledge', 'px_shellbank'], {out: true}],
    when: 'day', h: [2, 3], need: {train: .7, fun: .4}, trait: {brave: .4, cheerful: .3, greedy: .2, lazy: -.4}, say: ['Is that it? Is that it coming?', 'Leave some! Leave some!', 'Run!', 'She\'s seventy!'],
    ok: c => c.hr >= 6 && c.hr < 18 && !c.hurt, prize: 'pz_cocklerake', how: 'By day, once a day for each hero who is not mending a wound. Quick heroes beat the sea by more; a spring tide comes in faster than a horse.', epi: ['Sea-Racer', 'of the Four Miles'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, T = tideOf(g), sea = T.spring ? 1.08 : T.neap ? .9 : 1, me = formAt(h, 'dex')*.7 + formAt(h, 'str')*.3, by = me - sea;
      if (by > .06) return {fx: {mood: .06, regard: 2, drill: 1, xp: .002}, luck: 1, text: pick(r, [
        `{hero} brings a full sledge home to {place} with so much time in hand that the old women send them back out for the hat they dropped. {hero} fetches it. The sea looks put out.`,
        `It is a clean race at {place}: {hero}, the sledge, and then nothing at all for half a mile, and then the sea, trying to look as though it had not been running.`])};
      if (by > -SOUND_TUNE.race.close) return {fx: {mood: .05, regard: 2, drill: 1}, luck: 1, text: pick(r, [
        `{hero} comes up the last bank at {place} with the water hissing at the runners. Mother Gannet, who is seventy-four, has been in for some time and has the kettle on.`,
        `{hero} beats the sea to {place} by the length of a sledge, and is told that is how it ought to be done. Any more is showing off.`])};
      return {fx: {mood: .02, regard: 1, drill: 1}, luck: 0, text: pick(r, [
        `{hero} is some way out from {place} when the sea arrives, and finishes the race up to the knees with two cockle women pushing. They beat it too, so it does not count.`,
        T.spring ? `A spring tide comes over the flats at {place} like a cloth pulled across a table. {hero} cuts half the load loose and runs. Everybody says that was right. Then they ask about the half.` : `{hero} stops on the way back to {place} to look at a very fine shell. It is a very fine shell. It is now kept by the door, with the time it took written under it.`])}; }},
  {...COCKLE, sig: 'cw-pot', act: 'cockleboil', name: 'The cockle pot', title: 'round the cockle pot',
    what: 'What the sledges bring is boiled the same night, in a copper that two people could stand up in, with the lid held down by whoever is heaviest. Then everybody sits round on the shell bank with a pin and a bowl of vinegar until it is gone.',
    forWhat: 'High spirits, a full stomach and friends closer; the village\'s regard.',
    perf: ['stand', 'stir', 'at the cockle pot', 'on the way to the cockle pot', ['px_cocklepot', 'px_shellbank'], {out: true}],
    when: 'night', h: [2, 3], need: {fun: .8, mates: .7}, trait: {cheerful: .5, greedy: .3, generous: .2, grim: -.2}, say: ['Sit on the lid!', 'One more. One more.', 'Who has the pins?', 'Pass the vinegar.'],
    ok: late, prize: 'pz_cocklepin', how: 'Of a night, once a night for each hero, a hurt one too. Cheerful heroes sit latest.', epi: ['Lid-Sitter', 'of the Shell Bank'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}; if (h.cls === 'bard') return {fx: {mood: .09, stress: .05, regard: 2}, luck: 1, text: '{hero} is asked at {place} for a song that goes with cockles, and finds that they all do, if you put a pin in at the end of the line. It takes until two to finish. Nobody has finished the cockles.'};
      if (h.cls === 'berserker') return {fx: {mood: .08, regard: 2}, luck: 1, text: '{hero} is the heaviest person at {place} and is therefore the lid. It is an honour. It is also very hot. {hero} is lifted off at midnight, steaming, to cheers.'};
      return {fx: {mood: .06, stress: .05, regard: 1}, luck: 1, text: pick(r, [
        '{hero} eats two hundred and eleven cockles at {place}, and knows because a small girl was counting out loud. She has eaten two hundred and twelve.',
        '{hero} finds a pearl in a bowl of cockles at {place}. It is a tooth. It belongs to Mother Gannet, who had been wondering.',
        'The fire goes down under the pot at {place} and nobody goes home. Out on the flats the sea comes in, all the way, in the dark, and {hero} hears it get to the bottom of the bank and stop.'])}; }},
  {...GUIDE, sig: 'ce-brobs', act: 'brobset', name: 'The brobs', title: 'marking the way over the sands',
    what: 'The sands off Curlew\'s End are never the same two days together. Every low water the guides go over them barefoot, feeling, and where the ground bears they push in a branch of laurel. Those are brobs. From brob to brob you are safe. Between them is up to you.',
    forWhat: 'For some days the roads of the Sound hold fewer surprises. The village\'s regard, too.',
    perf: ['stand', 'point', 'marking the sands with the guides', 'on the way down to the sands', ['px_brob', 'px_sandcart'], {out: true}],
    when: 'day', h: [2, 3], need: {train: .4, lore: .4}, trait: {vigilant: .4, cautious: .4, brave: .2, curious: .2}, say: ['Here? No. Here.', 'It wobbled.', 'Take your boots off, he said.', 'Don\'t stand still!'],
    ok: c => c.hr >= 6 && c.hr < 18 && !c.hurt, prize: 'pz_laurelbrob', how: 'By day, once a day for each hero who is not mending a wound. A ranger has the feet for it, and so do the vigilant.', epi: ['Brob-Setter', 'of the Sure Way'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, T = tideOf(g), was = PU(g).brobs, good = h.cls === 'ranger' || has(h, 'vigilant') || formAt(h, 'dex') >= 1.1, d = dayOf(g); PU(g).brobs = {until: Math.max(was ? was.until | 0 : 0, d + SOUND_TUNE.brobs.days + (good ? 2 : 0)), from: name};
      return {done: was && was.until >= d ? [] : ['The guides of Curlew\'s End have fresh brobs in: the roads of the Sound hold fewer surprises for some days.'], fx: {mood: .04, regard: 2, xp: .002}, luck: 1, text: good ? pick(r, [
        `{hero} walks out from {place} in front of the guides and not behind them, stops, and goes round nothing at all. They push a pole in where {hero} would have stepped. They get four yards of it back.`,
        `{hero} finds a new way over the second channel at {place}, by watching where the curlews would not stand. It is painted on the wall that night, and the old way painted out.`])
        : pick(r, [
        `{hero} carries the laurel at {place} and is allowed to push in every tenth one. The guides then go back and move it a little to the left.`,
        `{hero} goes in to the thigh at {place}, is told to lie down, lies down, and is slid out like a tray. It happens to everyone, the guides say. It happened to them at the age of four.`,
        T.spring ? `The sea goes out from {place} so far on the spring tide that there is a road on the bottom, with a milestone. {hero} reads it. It is nine miles to somewhere that is no longer there.` : `The guides at {place} test the sand by rocking on it, and {hero} rocks along with them for two miles. From the shore it is said to have looked like a very serious dance.`])}; }},
  {...GUIDE, sig: 'ce-lamp', act: 'lamphorn', name: 'The lamp for whoever is out', title: 'keeping the lamp and the horn',
    what: 'When the mist comes down, or the dark, there is generally somebody still out on the sands who meant to be home. So the lamp is lit at Curlew\'s End every night of the year, the horn is blown every quarter of an hour, and then everybody is quiet and listens.',
    forWhat: 'The regard of the village, strain let out on a night when all are in, and a breath of experience on a night when they are not.',
    perf: ['stand', 'warm', 'keeping the lamp at the edge of the sands', 'on the way to the guides\' lamp', ['px_guidelamp', 'px_sandcart'], {out: true}],
    when: 'night', h: [2, 3], need: {faith: .4, rest: .4, fame: .2}, trait: {generous: .5, vigilant: .4, loyal: .3}, say: ['Shh. After the horn. Listen.', 'Over here! This way!', 'That was a bird.', 'I heard somebody.'],
    ok: late, prize: 'pz_mudhorn', how: 'Of a night, once a night for each hero. One who is mending a wound blows the horn and does not go out.', epi: ['Lamp-Keeper', 'of the Last House'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, W = lateTonight(g), S = PU(g).sandwalk || (PU(g).sandwalk = {n: 0}), d = dayOf(g);
      if (!W || S.day === d) return {fx: {mood: .04, stress: .07, regard: 1}, luck: 1, text: pick(r, [
        '{hero} blows the horn at {place} every quarter of an hour until dawn, and every time, a long way out, something answers. The guides say it is the sand cooling. They do not say it very loudly.',
        'Everybody is in at {place} tonight, and has been counted. {hero} keeps the lamp anyway. A moth comes to it from the direction of the open sea, rests, and goes on.',
        '{hero} sits under the lamp at {place} with a guide who has walked the sands for sixty years. Asked what is out there, he thinks for a good while, and says: less every night.'])};
      if (hurtNow(g, h)) return {fx: {mood: .04, stress: .03, regard: 2}, luck: 1, text: `{hero} may not go out with a wound, so {hero} blows the horn at {place}, and keeps on blowing it. After an hour ${W[0]} walks into the light, ${W[1]}, and asks if that was really necessary.`};
      S.day = d; S.n = (S.n | 0) + 1; return {fx: {mood: .06, regard: 2, xp: .003}, luck: 1, done: [`${W[0].replace(/^./, c => c.toUpperCase())} was out late on the sands at Curlew's End. ${name} went out with the lantern and came back with company.`], text: pick(r, [
        `There is a voice on the sands at {place}, between one horn and the next. {hero} takes a lantern and a rope and goes from brob to brob toward it, and finds ${W[0]}, ${W[1]}.`,
        `The tide has turned and the lamp at {place} is very small behind. {hero} can hear the water coming before anything else, and then, in front of the water, ${W[0]}, ${W[1]}. They run the last part. Nobody mentions it.`])}; }},
  {...REED, sig: 'bl-reeds', act: 'reedhaul', name: 'The reed cutting', title: 'cutting reed from a punt',
    what: 'Every roof on the Sound, and a good many off it, was once standing in the water at Bittern Lode. It is cut from a punt with a hook, one armful at a time, and stacked on the same punt, until the person poling has to be told what is in front.',
    forWhat: 'A little hard work, spirits up and the village\'s regard.',
    perf: ['stand', 'chop', 'cutting and stacking reed', 'on the way to the reed punts', ['px_reedpunt', 'px_reedspire', 'px_stiltrail'], {out: true}],
    when: 'day', h: [2, 3], need: {train: .5, coin: .3, mates: .3}, trait: {loyal: .3, cheerful: .2, curious: .2, lazy: -.4}, say: ['Left. Your other left.', 'Don\'t lean!', 'There\'s a nest. Go round.', 'I can\'t see anything but reed.'],
    ok: c => c.hr >= 6 && c.hr < 18 && !c.hurt, prize: 'pz_reedhook', how: 'By day, once a day for each hero who is not mending a wound. Good balance keeps you out of the water.', epi: ['Reed-Stacker', 'of the High Punt'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, dry = formAt(h, 'dex') >= 1 || h.cls === 'rogue' || h.cls === 'ranger';
      if (h.armour === 'heavy' || /knight|paladin/.test(h.cls)) return {fx: {mood: .03, regard: 2, drill: 1}, luck: 1, text: '{hero} steps into a punt at {place} in the usual boots. The punt sits down. The village is very kind about it, and finds {hero} a job on the landing, tying, where the water is only underneath.'};
      return dry ? {fx: {mood: .05, regard: 2, drill: 1}, luck: 1, text: pick(r, [
        `{hero} poles home to {place} under so much reed that the children on the landing cheer the haystack. {hero} bows. That was a mistake, but only a small part goes in.`,
        `{hero} leaves a patch standing at {place} because of a nest in it, and cuts round it so neatly that it looks like a room. Next day two more birds have moved in.`])}
        : {fx: {mood: .03, regard: 1, drill: 1}, luck: 0, text: pick(r, [
        `The pole sticks at {place} and the punt does not. There is a moment when {hero} belongs to neither. It is a village tradition, and there is a towel.`,
        `{hero} cuts reed at {place} all morning and comes back striped. The cutters say you stop feeling it after the first ten years.`])}; }},
  {...REED, sig: 'bl-bittern', act: 'bitternear', name: 'The bird nobody has seen', title: 'listening for the bittern',
    what: 'There is a bittern in the marsh at Bittern Lode. It booms like somebody blowing across a jar, and can be heard three miles. The village is named after it, there is a stuffed one by the door, and nobody alive has ever seen it. So they sit out after dark and listen, and write down where they thought it was.',
    forWhat: 'Strain let out, more than most things, and the village\'s regard. Every night given is a line in the book, and the lines are beginning to cross.',
    perf: ['stand', 'look', 'listening for the bittern', 'on the way to the listening place', ['px_reedspire', 'px_stiltrail'], {out: true}],
    when: 'night', h: [2, 3], need: {rest: .7, lore: .3}, trait: {curious: .4, bookish: .3, cautious: .2, grim: .2}, say: ['...', 'Was that it?', 'Don\'t move.', 'Over there. No. There.'],
    ok: late, prize: 'pz_marshbook', how: 'Of a night, once a night for each hero, a hurt one too. It asks for nothing but keeping still.', epi: ['Bird-Listener', 'of the Quiet Reeds'],
    out: (g, L, name, place, H, r) => { const was = bitternOf(g), P = PU(g).bittern || (PU(g).bittern = {n: 0}), fx = {mood: .04, stress: .09, regard: 1};
      if (was.seen) return {fx, luck: 1, text: pick(r, ['The bittern booms twice at {place}, quite near. {hero} knows exactly where it is, and looks the other way, out of manners.', '{hero} sits out at {place} until the mist comes up. A reed that is not a reed looks round, and goes on being a reed.'])};
      P.n = was.n + 1; if (bitternOf(g).seen) return {fx: {mood: .1, stress: .12, regard: 5, xp: .003}, luck: 1, done: [`Somebody has seen the bittern of Bittern Lode. ${name} will not say where, and the village has asked nobody to ask.`],
        text: 'All the lines in the book at {place} cross at one patch of reeds, about four yards from the front door. {hero} sits down opposite it and does not move until it is light. One of the reeds has an eye. They look at each other for some time. Then {hero} goes in and writes in the book: heard, distant.'};
      return {fx, luck: 1, text: pick(r, [
        'It booms at {place} just as {hero} has decided that it will not. North, everybody whispers, and points, in five directions.',
        '{hero} hears nothing at {place} for three hours but water going round the stilts, and is surprised to find it is morning, and that it was not wasted.',
        `{hero} is quite sure at {place}, and draws the line in the book with a ruler. It goes through the inn.`])}; }}
];
export const SOUND_SIGS = SOUND_ROWS.map(S => ({...S, out: settling(S.act, S.out)}));

const PZ = (id, name, place, act, shape, cols, text, how) => ({id, how: `Given now and then ${how}`, row: [id, name, 'prizes', place, [act], shape, cols, text]});
const PRIZES = [
  PZ('pz_hawsereye', 'An eye splice', 'hawsermouth', 'hawserhaul', 'ring', ['#c8a468', '#5a4028'], 'A loop at the end of a rope with no rope on the end of it. It was cut from the great hawser when that was new, and it would still hold a ship, or a grudge.', 'by the crew callers of Hawsermouth to a hero who hauls on the hawser.'),
  PZ('pz_candleend', 'The end of a candle', 'hawsermouth', 'candlesale', 'charm', ['#f0e4c0', '#c8843c'], 'Half an inch of tallow from the Long Room. Somebody spoke last over it. It still smells of holding your breath.', 'by the clerks of Hawsermouth to a hero who bids at the candle sale.'),
  PZ('pz_pilotglass', 'A pilot\'s spyglass, stuck', 'hawsermouth', 'pilotwatch', 'charm', ['#c89a4a', '#3a3a48'], 'It will not close and it will not open further. It is set, exactly, for the bar, and shows it very well.', 'by the pilots of Hawsermouth to a hero who keeps their watch.'),
  PZ('pz_luggerflag', 'A flag that came second', 'hawsermouth', 'luggerday', 'cord', ['#c8483c', '#3a5a8a'], 'The winner keeps the winner\'s flag. This one has a good deal more salt in it.', 'on the quay at Hawsermouth to a hero who lends a hand on the Lugger Day.'),
  PZ('pz_corkcoat', 'A cork from a lifeboat coat', 'marramstaithe', 'boatlaunch', 'stone', ['#c09058', '#7a5030'], 'One of forty that were sewn round somebody\'s ribs. It has been to the bar and back more often than most captains.', 'by the coxswain of Marram Staithe to a hero who pulls an oar.'),
  PZ('pz_dibber', 'A dibber with two mayors\' marks on it', 'marramstaithe', 'marramset', 'nail', ['#a07848', '#d8c08a'], 'For making holes in a dune. Both ends of the town have branded it as their own, one at each end.', 'by the clerks of Marram Staithe to a hero who plants the dune.'),
  PZ('pz_saltrake', 'A salt raker\'s spoon', 'marramstaithe', 'saltnight', 'charm', ['#e8e8e4', '#8a6a48'], 'Wood gone white right through. Stir anything with it. It does not need more salt.', 'by the salt boilers of Marram Staithe to a hero who sits up with the pans.'),
  PZ('pz_cocklerake', 'Four teeth of a cockle rake', 'cocklewick', 'cocklerace', 'nail', ['#8a8a94', '#6a4a30'], 'The other eight are four miles out, where somebody decided to stop raking and start running.', 'by the women of Cocklewick to a hero who races the sea home.'),
  PZ('pz_cocklepin', 'A cockle pin', 'cocklewick', 'cockleboil', 'nail', ['#c8c8d0', '#9a7a3c'], 'A long pin with a glass head, for getting the last one out. The last one is always the best, which is why there is always one more.', 'at the pot in Cocklewick to a hero who sits round it.'),
  PZ('pz_laurelbrob', 'A brob that was right', 'curlewsend', 'brobset', 'cord', ['#5a7a3c', '#8a5a34'], 'A laurel branch, still green, pulled up when the sand moved. Until then, forty people had trusted it.', 'by the guides of Curlew\'s End to a hero who helps mark the sands.'),
  PZ('pz_mudhorn', 'The old mud horn', 'curlewsend', 'lamphorn', 'bell', ['#8a6a44', '#c8b48a'], 'It was blown at Curlew\'s End for ninety years, and has a crack in it now. Blow it and it says one word, which is here.', 'by the lamp-keeper of Curlew\'s End to a hero who waits up for whoever is out.'),
  PZ('pz_reedhook', 'A left-handed reed hook', 'bitternlode', 'reedhaul', 'nail', ['#9aa0a8', '#6a4a2c'], 'Made for one cutter, who cut the other way from everybody else and met them in the middle.', 'by the cutters of Bittern Lode to a hero who cuts reed from a punt.'),
  PZ('pz_marshbook', 'A page out of the bird book', 'bitternlode', 'bitternear', 'card', ['#e4d8b4', '#4a5a4a'], 'Dates, a compass, and the same three words down the whole of it: heard, not seen. In the margin somebody has drawn what they think it looks like. It looks like the vicar.', 'by the listeners of Bittern Lode to a hero who sits out for the bittern.')];
export const SOUND_PRIZES = PRIZES.map(p => p.row);
export const SOUND_PRIZE_HOW = Object.fromEntries(PRIZES.map(p => [p.id, p.how]));

/* what the buildings' sheets say besides (sim/newplaces.js newLines) */
export function soundLines(g, svc){ const R = pu(g), out = [], say = (text, tip, col = 'faint') => out.push({text, col, tip: 'sig:' + tip});
  if (svc === 'longroom'){ say(lowWords(g), 'hm-pilots'); say(`Under the candle tonight: ${lotTonight(g)[0]}.`, 'hm-candle'); }
  if (svc === 'ropehouse'){ const T = haulToday(g), B = firstHome(g); say(`${T.strong[0].replace(/^the/, 'The')} have the best of it today, and ${T.weak[0]} are looking for arms.`, 'hm-hawser'); out.push({text: `First home on the last Lugger Day: ${B[0]}, ${B[1]}.`, col: 'faint', tip: 'feast:luggerday'}); }
  if (svc === 'savedhouse'){ const W = wreckToday(g), S = R.saved; say(W && !(S && S.day === dayOf(g)) ? `There is somebody on the bar today: ${W[1]}, off ${W[0]}.` : 'Nobody is on the bar today.', 'ms-lifeboat', W ? 'gold' : 'faint'); if (S && S.n) say(`Last on the roll: ${S.list[S.list.length - 1]}.`, 'ms-lifeboat', 'gold'); }
  if (svc === 'twohalls'){ const D = duneOf(g); say(D.full ? 'The dune has stopped, and the first church is out from under it.' : D.n > 1 ? `The dune is slowing: ${D.n} days of planting given by the Company.` : D.n ? 'The dune is slowing: one day of planting given by the Company.' : 'The dune is still coming. It is four gardens away.', 'ms-marram', D.n ? 'gold' : 'faint'); }
  if (svc === 'cocklehouse' || svc === 'guidehouse') say(lowWords(g), svc === 'guidehouse' ? 'ce-brobs' : 'cw-race');
  if (svc === 'guidehouse' && R.brobs && R.brobs.until >= dayOf(g)) say('The brobs are fresh: the roads of the Sound hold fewer surprises for now.', 'ce-brobs', 'gold');
  if (svc === 'reedhall'){ const B = bitternOf(g); say(B.seen ? 'Somebody has seen the bittern. The book says so by not saying so.' : B.n ? `The bird has been listened for on ${B.n > 1 ? B.n + ' nights' : 'one night'} by the Company, and written down.` : 'Nobody has seen the bittern. Heard, says the book, distant.', 'bl-bittern', B.n ? 'gold' : 'faint'); }
  for (const Q of SOUND_QUARRELS) if (Q.svc.includes(svc)){ const q = quarrelOf(g, Q); say(Q[q.k], SOUND_ROWS.find(S => S.bld === svc).sig, q.n ? 'gold' : 'faint'); }
  return out; }

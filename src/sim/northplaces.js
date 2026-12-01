/* The north's places, each with a thing of its own (M6.7, iq-m5-352; the design docs/designs/north-design.html section 3,
   N4 A): twenty-six lasting places, each its own building (shut by default, front walls down to peek, its keeper) and one
   signature thing the south has nowhere, played by the life engine as an activity with {pu: 1} (sim/life.js, worked out
   here through sim/pursuits.js) as the south's hamlets are (sim/hamlets.js). Each registry merges this table: the
   signatures and buildings (sim/places.js SIGS, BUILDINGS, OWN), the activities (sim/life.js), the town's plots
   (view/citymap.js), the building's look (view/buildart.js), its footprint (src/world/catalogue.js), what a hero is seen
   doing there and its hours (view/perform.js), its keeper (sim/keepertalk.js), its tips
   (view/placetips.js, from SIGS) and the handbook's page (view/handbook.js 'north').
   Every reward is small and capped (never renown, a breath of experience at most, wounds of an hour or two); a few leave
   a lasting mark the north's ways read (sim/northways.js): the horn calls learned (the Hornhaugh roads a little quicker),
   the gorge bridges strung at the thaw, the ice road marked, the firebreak cut (the Blight's edge on the map), a dog team
   or furs for the cold, the Weald Road cleared after a storm. Draws only from the stream the life engine passes in, or
   seeded hashes, so a stay replays exactly. The lines themselves are kept private (counts and kinds only in reports).
   State: g.realm.north (sim/northways.js fixNorth) and the stay's own record (L.puN). */
import { hashSeed } from './rng.js';
import { dateOf } from './calendar.js';
import { NORTH_PRIZE_OF } from './northcurios.js';      // the north's prizes (CG3)
/* the realm's weather, lent by sim/pursuits.js once the sim has loaded (this table is read by the views' registries too,
   so it imports nothing that could come round to them) */
export const NHOOK = {weatherAt: null};
const weatherAt = (g, d) => NHOOK.weatherAt ? NHOOK.weatherAt(g, d) : {k: 'clear'};
const isFront = cls => ['knight', 'paladin', 'berserker'].includes(cls);

const has = (h, t) => !!h && (h.traits || []).includes(t);
const dayOf = g => Math.floor(((g && g.clock) || 0)/1800) + 1;
const monthOf = g => dateOf(dayOf(g)).month;
const NR = g => g.realm.north || (g.realm.north = {at: {}, told: null, iceMarked: -1});
const pick = (r, a) => a[Math.floor(r()*a.length) % a.length];
/* a star seen falling over the Shatter on night n (seeded, about one night in eleven) */
export const starNight = (g, n) => hashSeed('starfall352', g.realm.seed, n) % 1000 < 90;
/* a great star (N7, R8): about one falling star in four comes down bright enough to be seen from every hold, and after
   it the Starfall epic is offered for a month (sim/epic.js EPICS.starfall when) */
export const greatStar = (g, n) => starNight(g, n) && hashSeed('greatstar', g.realm.seed, n) % 4 === 0;
export const greatStarSince = (g, today, back) => { for (let n = today; n > today - back; n--) if (greatStar(g, n)) return n; return null; };
export const nextStar = (g, from) => { for (let n = from; n < from + 40; n++) if (starNight(g, n)) return n; return null; };
/* the truce tide at Selsound: one day of Haysel each year, by the realm's seed */
export const truceDay = (g, year) => 3 + hashSeed('truce352', g.realm.seed, year) % 22;
/* a storm on the Deepweald's coast in the last two days (amber thrown up on the strand) */
const stormLately = (g, d) => [d, d - 1, d - 2].some(k => (weatherAt(g, k) || {}).k === 'storm');

/* the table. sig: the signature's key (its tip 'sig:<sig>'); act: the life engine's activity; bld: the building's own
   service key. size [w, h]: its plot in a town, vsize in a village. use: its look (view/buildart.js). perf: [how, pose,
   now, way, furniture]. hours: [open, close] or null (always). role: its keeper [title, kind]; group: the keeper's mood.
   kit: what its room is furnished as. when, h, need, trait, say: the activity (sim/life.js). ok(c): when a hero may take
   part (the ctx's hour c.hr, month c.m, day c.d). tune: the odds. out: what it comes to. */
export const NORTH_SIGS = [
  // ------------------------------------------------------------------------------------------- the High Fells
  {sig: 'kw-steaming-pools', act: 'nhotpools', place: 'kettlewick', bld: 'hotpools', name: 'The steaming pools', title: 'in the steaming pools',
    what: 'Kettlewick is built round hot springs that steam in the snow: a night in the stone pools under the falling snow, with the town\'s bath-keepers.', forWhat: 'Spirits up, stress let out and a light wound mended a little faster. In Thawmoot the Thaw Wake as the lake\'s ice goes out.',
    bname: 'the pool house', bwhat: 'A long low house of fell stone over the springs, steam pouring from its louvres, its stone pools open to the sky at one end.', bfor: 'The pools are open from dusk into the night; in Thawmoot the Thaw Wake starts from its steps.',
    size: [10, 7], vsize: [9, 6], use: {st: [1, 1], tall: .9, wide: 1, chim: 0, louvre: 1, sign: 'bed', roofMat: 'stoneturf'}, perf: ['sit', 'soaksit', 'soaking in the steaming pools at {b}', 'on the way to the pools at {b}', ['f_bench', 'bench', 'washstand']], hours: [16, 26], role: ['bath-keeper', 'innkeeper'], group: 'bath', kit: 'bath',
    when: 'night', h: [2, 3], need: {fun: 1, rest: .8}, trait: {lazy: .5, cheerful: .4}, say: ['Mind, it is hot.', 'Snow on my nose.', 'Never leaving.', 'Pass the cup.', 'The lake is singing.'],
    ok: c => c.hr >= 17 || c.hr < 1, tune: {scald: .04, wake: .5},
    out: (g, L, name, place, H, r, X) => { if (r() < .04) return {fx: {mood: .02}, luck: 0, text: '{hero} sits in the hottest pool at {place} too long and climbs out the colour of a boiled crab; the bath-keepers laugh and pour cold water over the steps.'};
      const thaw = X.m === 0; return {fx: {mood: thaw ? .09 : .07, mend: .1, regard: 1}, luck: 1, text: thaw ? pick(r, ['The lake below {place} is groaning as its ice goes out, and the whole town keeps the Thaw Wake in the steaming pools; {hero} sits in the warm water with them and listens to the ice break.', 'Lanterns along the pool house\'s steps for the Thaw Wake at {place}: {hero} soaks with half the town while the lake\'s ice cracks and goes out under the moon.'])
        : pick(r, ['{hero} lies back in the steaming pools at {place} with snow falling into the water, and for once says nothing at all.', 'The bath-keepers of {place} hand {hero} a cup of something hot and herbal in the hottest pool; the snow melts before it reaches the water.', '{hero} soaks the road out of the bones in the pools at {place}, the town\'s old men arguing about the weather from the next pool.'])}; }},
  {sig: 'hh-horn-watch', act: 'nhornwatch', place: 'hornhaugh', bld: 'hornstand', name: 'The horn watch', title: 'on the horn watch',
    what: 'Hornhaugh\'s great wooden horns on their stands call the avalanche warnings from slope to slope, and a hero takes a turn at the watch.', forWhat: 'The village\'s regard; once the guild has learned the calls (three watches), the roads by Hornhaugh run a tenth quicker, the valley\'s warnings passed on.',
    bname: 'the horn stand', bwhat: 'A stone hut on the valley\'s shoulder with the long horns racked under its eaves and a bench for the watch looking up at the slopes.', bfor: 'The watch is kept from first light to dusk; the horns call when the snow moves.',
    size: [7, 5], vsize: [6, 5], use: {st: [1, 1], tall: .9, chim: 1, sign: 'horn', roofMat: 'stoneturf'}, perf: ['at', 'look', 'keeping the horn watch at {b}', 'on the way up to the horn watch at {b}', ['f_bench', 'bench']], hours: [6, 18], role: ['horn-warden', 'watchman'], group: 'watch', kit: 'hall',
    when: 'day', h: [3, 4], need: {train: .6, fame: .5}, trait: {vigilant: .8, cautious: .4, lazy: -.5}, say: ['Slope is moving!', 'Blow, then!', 'Listen for the answer.', 'Quiet up there.', 'Third call. Clear.'],
    ok: c => c.hr >= 6 && c.hr < 17,
    out: (g, L, name, place, H, r) => { const N = NR(g); N.horns = (N.horns || 0) + 1; const learned = N.horns === 3;
      return {fx: {regard: 2, xp: .002, mood: .03}, luck: 1, done: learned ? ['The guild has learned Hornhaugh\'s horn calls: its people pass the valley\'s warnings on, and the roads by Hornhaugh go a tenth quicker.'] : [], text: pick(r, ['{hero} keeps the horn watch above {place} through a grey day, eyes on the cornices; once a slope shifts and {hero} sounds the long call, and the valley answers horn by horn.', 'The horn-warden of {place} teaches {hero} the three calls: snow moving, the way shut, all clear. By evening {hero} can blow two of them.'])}; }},
  {sig: 'ec-eyrie', act: 'neyrie', place: 'eyrecombe', bld: 'mews', name: 'The eyrie', title: 'keeping watch at the eyrie',
    what: 'The eagle-keepers watch their birds on the crag over Eyrecombe, and a hero sits the watch with them.', forWhat: 'The village\'s regard and a little experience; now and then a hero is given an eaglet of their own to raise, a bird for life.',
    bname: 'the mews', bwhat: 'Mews built into the crag\'s foot, the perches and hoods in rows, the keepers\' gauntlets on their pegs and the eyries high on the rock above.', bfor: 'The keepers fly the birds from it by day.',
    size: [8, 6], vsize: [7, 5], use: {st: [1, 1], tall: 1, chim: 1, sign: 'owl', roofMat: 'stoneturf'}, perf: ['at', 'look', 'watching the eagles at {b}', 'on the way up to the mews at {b}', ['f_bench', 'bench']], hours: [7, 18], role: ['eagle-keeper', 'farmer'], group: 'horse', kit: 'farm',
    when: 'day', h: [2, 4], need: {fun: .8, train: .4}, trait: {curious: .6, cautious: .3}, say: ['There she goes.', 'Still. Let her come.', 'Glove on.', 'What a stoop!', 'She knows you now.'],
    ok: c => c.hr >= 7 && c.hr < 17,
    out: (g, L, name, place, H, r) => { const h = g.heroes[name]; if (h && !h.eaglet && r() < .1){ h.eaglet = {day: dayOf(g), from: place}; return {fx: {mood: .12, regard: 3}, luck: 1, done: [`The eagle-keepers of Eyrecombe give ${name} an eaglet of their own to raise.`], text: 'At the end of the watch the eagle-keepers of {place} put a hooded eaglet on {hero}\'s glove: it is {hero}\'s now, they say, for as long as it lives.'}; }
      return {fx: {regard: 2, xp: .002, mood: .05}, luck: 1, text: pick(r, ['{hero} sits the watch at the mews of {place} while the great birds wheel over the crag, and sees one stoop on a hare a mile off.', 'The keepers of {place} let {hero} fly an old eagle to the lure; it comes back to the glove like a falling tree.'])}; }},
  {sig: 'sb-restringing', act: 'nrestring', place: 'slatebridge', bld: 'ropehouse', name: 'Restringing the bridges', title: 'restringing the bridges',
    what: 'Slatebridge\'s rope bridges over the gorge come down for winter, and each Thawmoot the Company helps string them again.', forWhat: 'A share of the bridge-tolls, regard and experience; once strung in a year, the Hoarfast Way out of the gorge opens at the start of the thaw instead of ten days in.',
    bname: 'the rope house', bwhat: 'A long slate-walled rope house on the gorge\'s lip, coils of the bridges\' cables hung from its beams and the windlasses that haul them over.', bfor: 'The bridges are hung from here each Thawmoot; the ropers work here all year.',
    size: [10, 5], vsize: [9, 5], use: {st: [1, 1], tall: .9, wide: 1, chim: 1, sign: 'rope', roofMat: 'slate'}, perf: ['at', 'haul', 'hauling bridge ropes at {b}', 'on the way to {b} to help with the ropes', ['f_rack', 'f_sacks']], hours: [6, 18], role: ['rope-master', 'smith'], group: 'smith', kit: 'craft',
    when: 'day', h: [3, 5], need: {coin: .6, train: .7}, trait: {strong: .7, brave: .4, lazy: -.6}, say: ['Haul!', 'Make it fast.', 'Do not look down.', 'One more cable.', 'She holds!'],
    ok: c => c.hr >= 7 && c.hr < 17 && !c.hurt,
    out: (g, L, name, place, H, r, X) => { const N = NR(g), h = g.heroes[name], strong = has(h, 'strong') || isFront(h && h.cls), yr = dateOf(dayOf(g)).year, thaw = X.m === 0;
      if (r() < (strong ? .04 : .08)) return {fx: {wound: 1, mood: -.02, regard: 1}, luck: -1, text: 'A cable whips loose as the ropers of {place} haul it over the gorge and lays {hero} flat on the slate; nothing broken, and the cable is caught.'};
      const done = []; if (thaw && N.bridges !== yr){ N.bridges = yr; done.push('Slatebridge\'s rope bridges are strung for the year: the Hoarfast Way out of the gorge is open.'); }
      return {fx: {gold: .5, regard: 2, xp: .003, mood: .04}, luck: 1, done, text: thaw ? pick(r, ['{hero} hauls on the windlass at {place} while the ropers walk the new cable over the gorge, then steps out on the first planks with them to see it hold.', 'The gorge at {place} roars with meltwater under the bridge {hero} helps string; by dusk the first carts cross it.']) : '{hero} works with the ropers of {place} splicing next year\'s cables in the rope house, the gorge loud below.'}; }},
  {sig: 'bh-forecast', act: 'nforecast', place: 'bellherm', bld: 'weatherhouse', name: 'The brothers\' forecast', title: 'reading the ledgers with the brothers',
    what: 'The grey brothers keep the passes\' weather in great ledgers, and read what is coming from them.', forWhat: 'The passes\' weather a week ahead, said in the feed; a little lore and spirits. After the Bell on Whitecrown, the brothers trust the Company with the whole of it.',
    bname: 'the weather house', bwhat: 'A tall stone house on the ridge with a vane and a rain gauge on its tower, its walls lined with the brothers\' weather ledgers going back three hundred years.', bfor: 'The brothers read the ledgers by day and take the readings at dawn and dusk.',
    size: [8, 7], vsize: [7, 6], use: {st: [2, 2], tall: 1.2, imp: 1, tower: 'bell', chim: 1, roofMat: 'slate'}, perf: ['sit', 'readsit', 'reading the weather ledgers at {b}', 'on the way to {b} to read the ledgers', ['f_desk', 'f_bench', 'f_rack']], hours: [7, 19], role: ['brother of the weather', 'priest'], group: 'learned', kit: 'learned',
    when: 'day', h: [2, 3], need: {lore: 1.2, faith: .5}, trait: {bookish: .8, pious: .5}, say: ['Frost by the fourth.', 'See this year?', 'Wind backing west.', 'Write it down.', 'The bell knows.'],
    ok: c => c.hr >= 8 && c.hr < 18,
    out: (g, L, name, place, H, r) => { const d = dayOf(g), W = weatherAt(g, d + 7) || {}, mo = dateOf(d + 7).month, shut = mo >= 9, epic = !!((((g.realm || {}).epics || {}).walked || {}).bell);
      const fc = `The brothers of the Bell Hermitage read the passes a week ahead: ${shut ? 'the Kingsneck and the Saddle will be shut' : 'the Kingsneck and the Saddle open'}${W.name ? `, and ${W.name.toLowerCase()} over the Fells` : ''}.`;
      return {fx: {xp: epic ? .003 : .002, mood: .04}, luck: 1, done: [fc], text: pick(r, ['{hero} turns the great weather ledgers of {place} with a brother whose hands shake but whose memory does not: the same frost, he says, came in this very week ninety years ago.', 'The brothers of {place} take {hero} up the tower at dusk to read the gauges and the vane, and write the readings in a book older than the guild.'])}; }},
  {sig: 'kn-passboard', act: 'npassboard', place: 'kingsneck', bld: 'passboard', name: 'The hut-keeper\'s board', title: 'by the refuge\'s fire',
    what: 'The Kingsneck Refuge\'s keeper chalks on his board which passes are open; a night by his fire in a storm is safe.', forWhat: 'Which passes are open, said in the feed; spirits and rest on a hard night.',
    bname: 'the refuge\'s bunk room', bwhat: 'A low stone bunk room built into the slope, a fire that never goes out, the keeper\'s slate board by the door chalked with the passes.', bfor: 'Open to all, day and night.',
    size: [8, 6], vsize: [8, 6], use: {st: [1, 1], tall: .8, wide: 1, chim: 2, sign: 'bed', roofMat: 'stoneturf'}, perf: ['sit', 'warm', 'by the fire in {b}', 'on the way into {b}', ['f_bench', 'bench', 'f_hearth']], hours: null, role: ['refuge keeper', 'innkeeper'], group: 'drink', kit: 'hall',
    when: 'night', h: [2, 3], need: {rest: 1, fun: .4}, trait: {cautious: .5}, say: ['Close the door!', 'Listen to it blow.', 'More wood.', 'Saddle shut, he says.', 'Warm at last.'],
    ok: c => c.hr >= 18 || c.hr < 2,
    out: (g, L, name, place, H, r, X) => { const shut = X.m >= 9; return {fx: {mood: .06, mend: .05}, luck: 1, done: [`The board at the Kingsneck Refuge: ${shut ? 'the Kingsneck and the Whitecrown Saddle are shut till Candlemark ends; the Glass Road and the ships are the ways round' : 'the Kingsneck and the Whitecrown Saddle are open'}.`],
      text: pick(r, ['The wind screams over the Kingsneck all night and the refuge\'s fire roars back; {hero} sleeps in the bunk nearest it and wakes to the keeper chalking up the board.', '{hero} sits by the refuge\'s fire at {place} with two snowed-in drovers and a pedlar, and learns more about the passes than any map holds.'])}; }},
  // ------------------------------------------------------------------------------------------- the Rimefields
  {sig: 'hw-deer-run', act: 'ndeerrun', place: 'hearthwain', bld: 'deerpens', name: 'The deer run', title: 'riding the deer run',
    what: 'Hearthwain crosses the plateau with the rime-deer; a hero rides out with the herders on the day\'s run, and on the last day at each ground the sledge race is run.', forWhat: 'A share of the herders\' pay, the town\'s regard and spirits; the sledge race\'s cheering, now and then a spill.',
    bname: 'the deer pens', bwhat: 'Pens of lashed poles and felt windbreaks at the moving town\'s edge, the rime-deer steaming in them and the racing sledges stood on end.', bfor: 'The herders ride out from here by day.',
    size: [10, 7], vsize: [9, 6], use: {st: [1, 1], tall: .8, wide: 1, chim: 0, sign: 'horse', roofMat: 'felt'}, perf: ['gate', null, 'out on the deer run', 'riding out with the herders', []], hours: [6, 18], role: ['herd-master', 'ostler'], group: 'horse', kit: 'farm',
    when: 'day', h: [4, 6], need: {fun: 1, coin: .5, train: .4}, trait: {brave: .4, cheerful: .4, lazy: -.4}, say: ['Hai! Hai!', 'Keep them bunched.', 'Mind the drift!', 'Race at dusk!', 'Look at them run.'],
    ok: c => c.hr >= 7 && c.hr < 16 && !c.hurt,
    out: (g, L, name, place, H, r) => { const last = dateOf(dayOf(g)).day >= 25; if (r() < .06) return {fx: {wound: 1, mood: .01, regard: 1}, luck: -1, text: 'The sledge {hero} is riding hits a hidden drift on the run out of {place} and throws {hero} into the snow; the deer do not stop, and the walk back is long.'};
      return {fx: {gold: .4, regard: 2, mood: .07, xp: .002}, luck: 1, text: last ? '{hero} rides in the sledge race on the last day at the ground, the whole of {place} lining the course; the deer go like the wind and the cheering goes further.' : pick(r, ['{hero} rides out with the herders of {place} as the rime-deer move over the plateau like a tide, the town\'s sledges creaking behind.', 'All day {hero} keeps the edge of the herd for the herders of {place}, turning stragglers back with the long pole.'])}; }},
  {sig: 'mf-frost-fair', act: 'nfrostfair', place: 'merefrost', bld: 'frosthall', name: 'The frost fair', title: 'at the frost fair',
    what: 'In Deepwinter Merefrost holds its frost fair on the frozen mere: booths and fires on the ice, skating, ice carving, and every year the thin-ice scare.', forWhat: 'Spirits, the village\'s regard and the Company a little closer; a cold ducking now and then.',
    bname: 'the frost hall', bwhat: 'A long log hall on the mere\'s shore where the fair\'s booths, sledges and skates are kept the rest of the year, ice-carving tools racked along one wall.', bfor: 'In Deepwinter the fair goes out on the ice from its doors.',
    size: [10, 6], vsize: [9, 6], use: {st: [1, 1], tall: 1, wide: 1, chim: 1, sign: 'mug', roofMat: 'felt'}, perf: ['gate', null, 'at the frost fair on the mere', 'on the way out onto the ice', []], hours: [10, 23], role: ['fair warden', 'innkeeper'], group: 'drink', kit: 'hall',
    when: 'day', h: [3, 4], need: {fun: 1.6, bond: .6}, trait: {cheerful: .7, glory: .3, cautious: -.3}, say: ['Mind the crack!', 'Race you!', 'Hot wine here.', 'Look at that swan!', 'Whoa, whoa!'],
    ok: c => c.m === 10 && c.hr >= 10 && c.hr < 21,
    out: (g, L, name, place, H, r) => { if (r() < .12) return {fx: {mood: .02, regard: 1, wound: 1}, luck: 0, text: 'The ice groans at the frost fair on the mere by {place} and gives under {hero}\'s skates by the carvers\' booth; they haul {hero} out by the collar, wrap them in furs and give them the best seat by the fire.'};
      return {fx: {regard: 2, mood: .09, bondAll: .01}, luck: 1, text: pick(r, ['{hero} skates the length of the mere at {place}\'s frost fair with half the village, past the booths and the bonfires on the ice.', 'At the frost fair on the mere by {place} {hero} watches the carvers cut a swan out of a block of ice, then wins a pie at the skating.', 'The frost fair at {place}: hot wine at a booth on the ice, a fiddler, and {hero} dancing in boots.'])}; }},
  {sig: 'wp-trappers', act: 'nfurtrade', place: 'wolfskin', bld: 'furstore', name: 'The trappers\' furs', title: 'trading for furs',
    what: 'The trappers\' post sells furs for the cold at the north\'s best prices, and hears word of what moves on the plateau.', forWhat: 'Furs for the Company for two months (in winter, the north\'s ways without furs go a little slower); news of the plateau.',
    bname: 'the fur store', bwhat: 'A stockaded store of logs hung to the rafters with wolf, fox and deer skins, the trappers\' scales and the stretching frames outside.', bfor: 'The trappers trade from here by day.',
    size: [8, 6], vsize: [7, 6], use: {st: [1, 1], tall: .9, chim: 1, sign: 'hide', roofMat: 'barkroof'}, perf: ['at', 'talk', 'trading for furs at {b}', 'on the way to the fur store at {b}', ['f_table', 'f_rack', 'f_sacks'], {keeper: 'talk'}], hours: [7, 19], role: ['fur trader', 'trader'], group: 'trade', kit: 'goods',
    when: 'day', h: [1, 2], need: {gear: .8, coin: -.2}, trait: {cautious: .5, greedy: .3}, say: ['Feel that pelt.', 'Too dear.', 'Wolf, this one?', 'Warm as a hearth.', 'Done.'],
    ok: c => c.hr >= 8 && c.hr < 18,
    out: (g, L, name, place, H, r) => { const N = NR(g), d = dayOf(g), fresh = !(N.furs > d); N.furs = d + 56;
      return {fx: {gold: fresh ? -.6 : 0, regard: 1, mood: .03}, luck: 1, done: fresh ? ['The Company is in furs for the cold from Wolfskin Post.'] : [], text: pick(r, ['{hero} haggles with the trappers of {place} over a stack of wolf and fox skins and comes away with furs for the whole Company.', 'The fur trader at {place} lays a wolf pelt over {hero}\'s shoulders and names a price; {hero} names another, and they meet in the middle.'])}; }},
  {sig: 'lw-lights-night', act: 'nlights', place: 'lightswatch', bld: 'lightsrise', name: 'Lights night', title: 'watching the lights',
    what: 'On clear winter nights the heroes watch the northern lights from the Lightswatch\'s rise.', forWhat: 'Spirits up and stress let out; the Company talks of it for days.',
    bname: 'the lights rise', bwhat: 'A rise behind the bunk house with a ring of turf seats round a fire pit, open to the whole northern sky.', bfor: 'Open always; best on clear winter nights.',
    size: [7, 6], vsize: [7, 6], use: {st: [1, 1], tall: .7, chim: 1, sign: 'star', roofMat: 'stoneturf'}, perf: ['sit', 'look', 'watching the lights from {b}', 'on the way up to the rise at {b}', ['logseat', 'stumpseat', 'campfire']], hours: null, role: ['keeper of the rise', 'innkeeper'], group: 'drink', kit: 'hall',
    when: 'night', h: [2, 3], need: {fun: 1.2, bond: .5, faith: .3}, trait: {curious: .5, pious: .3}, say: ['There!', 'Green, now red.', 'Hush.', 'Like a curtain.', 'Never seen the like.'],
    ok: c => (c.hr >= 20 || c.hr < 3) && (c.m >= 8 || c.m <= 1) && !c.storm,
    out: (g, L, name, place, H, r) => ({fx: {mood: .12, bondAll: .01}, luck: 1, text: pick(r, ['The lights come down over the plateau almost to the snow, green and rose and white, and {hero} lies on the rise at {place} watching them until the fire is ash.', '{hero} sits wrapped in furs on the rise at {place} while the sky moves in curtains of green; nobody speaks for an hour.'])})},
  // ------------------------------------------------------------------------------------------- the Deepweald
  {sig: 'am-amber-combing', act: 'namber', place: 'ambermouth', bld: 'amberhall', name: 'Amber combing', title: 'combing the strand for amber',
    what: 'After a storm the whole of Ambermouth turns out on the strand for the amber the sea throws up, and a hero combs the wrack with them.', forWhat: 'Amber sold in the town\'s hall (a little gold), regard and spirits; only in the days after a storm.',
    bname: 'the amber hall', bwhat: 'An old timber hall by the strand where the combers sort and weigh the amber on long tables, the best pieces in a locked case catching the light.', bfor: 'The combers bring their finds here after a storm; it trades by day.',
    size: [10, 7], vsize: [8, 6], use: {st: [2, 2], tall: 1.1, wide: 1, chim: 1, sign: 'gem', roofMat: 'shingle'}, perf: ['stand', 'rummage', 'combing the strand for amber below {b}', 'on the way down to the strand by {b}', []], hours: [7, 19], role: ['amber-weigher', 'trader'], group: 'trade', kit: 'fine',
    when: 'day', h: [3, 4], need: {coin: 1, fun: .5}, trait: {curious: .5, greedy: .5}, say: ['Found one!', 'Just glass.', 'Look, a fly in it!', 'Keep combing.', 'Big as an egg!'],
    ok: c => c.hr >= 7 && c.hr < 17 && c.storm2,
    out: (g, L, name, place, H, r) => { const big = r() < .12; return {fx: {gold: big ? 1.4 : .5, regard: 2, mood: .06}, luck: 1, text: big ? '{hero} turns a clot of weed on the strand below {place} and finds a lump of amber the size of a fist with a beetle in it; the amber hall\'s weigher whistles and pays well.' : pick(r, ['{hero} combs the wrack on the strand below {place} with the whole town after the storm, and comes up with a pocketful of amber beads worth a supper.', 'Bent double along the tideline below {place}, {hero} learns to tell amber from sea-glass by its warmth in the hand.'])}; }},
  {sig: 'dh-log-run', act: 'nlogrun', place: 'driftholm', bld: 'raftyard', name: 'The log run', title: 'riding the log run',
    what: 'Driftholm drifts down the Slowwater on its timber rafts, and a hero rides the run through the Narrows\' rapids with the raftsmen.', forWhat: 'A share of the raftsmen\'s pay, regard, experience and spirits; a ducking or a bruise now and then.',
    bname: 'the raft yard', bwhat: 'The raftsmen\'s yard at the town\'s downstream end: the poles and sweeps racked, chains, wedges, a pile of spare logs and the steering raft tied alongside.', bfor: 'The raftsmen work the run from here by day.',
    size: [9, 6], vsize: [8, 6], use: {st: [1, 1], tall: .8, wide: 1, chim: 0, sign: 'oars', roofMat: 'shingle'}, perf: ['gate', null, 'on the log run with the raftsmen', 'out to the rafts with the raftsmen', []], hours: [6, 18], role: ['raft-master', 'trader'], group: 'trade', kit: 'craft',
    when: 'day', h: [3, 5], need: {fun: 1, train: .6, coin: .4}, trait: {brave: .6, glory: .4, cautious: -.5}, say: ['Sweep left!', 'Here come the Narrows!', 'Hold fast!', 'Whoo!', 'Pole off that rock!'],
    ok: c => c.hr >= 7 && c.hr < 16 && !c.hurt,
    out: (g, L, name, place, H, r) => { if (r() < .1) return {fx: {mood: .02, regard: 1, wound: 1}, luck: 0, text: 'The rafts of {place} hit the Narrows sideways and {hero} goes into the white water off the steering raft; the raftsmen fish {hero} out with a pole downstream, half drowned and laughing.'};
      return {fx: {gold: .5, regard: 2, mood: .08, xp: .003}, luck: 1, text: pick(r, ['{hero} rides the log run through the Narrows with the raftsmen of {place}, leaning on a sweep while the whole town shudders and roars down the rapids.', 'A day on the rafts of {place}: poling off rocks, chasing a log that broke loose, and supper on the deck as the town drifts on.'])}; }},
  {sig: 'hy-honey-climb', act: 'nhoneyclimb', place: 'honeyhallow', bld: 'honeyhouse', name: 'The honey climb', title: 'on the honey climb',
    what: 'Honeyhallow\'s honey hunters rope up into a giant\'s crown for the wild honey, and a hero climbs with them.', forWhat: 'Mead for the pack and a little gold, regard and spirits; stings, and now and then a fall caught on the rope.',
    bname: 'the honey house', bwhat: 'A bark-walled house in the hollow where the combs are pressed and the mead works in hollowed logs, the climbing ropes coiled at the door.', bfor: 'The hunters climb from its door by day.',
    size: [8, 6], vsize: [7, 6], use: {st: [1, 1], tall: .9, chim: 1, sign: 'drop', roofMat: 'turf'}, perf: ['gate', null, 'up in the crowns on the honey climb', 'on the way out with the honey hunters', []], hours: [7, 19], role: ['honey-hunter', 'farmer'], group: 'horse', kit: 'craft',
    when: 'day', h: [3, 4], need: {fun: 1, coin: .4}, trait: {brave: .6, cautious: -.3}, say: ['Smoke them gently.', 'Ow!', 'Hold the rope!', 'Look at that comb.', 'Do not look down.'],
    ok: c => c.hr >= 8 && c.hr < 16 && c.m >= 2 && c.m <= 7 && !c.hurt,
    out: (g, L, name, place, H, r) => { if (r() < .08) return {fx: {wound: 1, mood: 0, regard: 1}, luck: -1, text: 'A branch breaks under {hero} high in the giant\'s crown above {place}, and the rope catches {hero} with a jerk that drives the breath out; the stings come after.'};
      return {fx: {gold: .4, regard: 2, mood: .07}, luck: 1, done: ['A crock of Honeyhallow\'s mead goes in the Company\'s pack.'], text: pick(r, ['{hero} ropes up with the honey hunters of {place} into a giant\'s crown, smokes out the bees and lowers the combs down in a basket, stung only twice.', 'High in the crown above {place} {hero} cuts a comb as long as an arm while the bees roar; the hunters sing the whole way down.'])}; }},
  {sig: 'gh-firebreak', act: 'nfirebreak', place: 'greyhedge', bld: 'firewatch', name: 'The firebreak', title: 'cutting the firebreak',
    what: 'Greyhedge holds the Ashblight back with its firebreak, cut and burned along the grey edge; a hero cuts and burns the line with the villagers.', forWhat: 'Regard and experience; each cut pushes the Blight\'s grey edge on the realm map back a little, and if the line is left for months it creeps on again.',
    bname: 'the fire watch', bwhat: 'A log tower in the stockade looking over the firebreak to the grey woods, its bell for fire, its axes, rakes and fire-beaters racked below.', bfor: 'The villagers go out to the break from it by day.',
    size: [7, 7], vsize: [6, 6], use: {st: [2, 2], tall: 1.4, chim: 0, tower: 'bell', sign: 'axe', roofMat: 'shingle'}, perf: ['gate', null, 'out cutting the firebreak', 'on the way out to the firebreak', []], hours: [6, 18], role: ['firebreak warden', 'watchman'], group: 'watch', kit: 'arms',
    when: 'day', h: [4, 6], need: {train: .8, fame: .6}, trait: {strong: .5, loyal: .4, lazy: -.7}, say: ['Back from the grey!', 'Fire the line.', 'Beat it out!', 'Wind is turning.', 'Hold it here.'],
    ok: c => c.hr >= 7 && c.hr < 16 && !c.hurt && c.m >= 1 && c.m <= 8,
    out: (g, L, name, place, H, r) => { const N = NR(g), F = N.firebreak || (N.firebreak = {cuts: 0, last: 0}), d = dayOf(g); F.cuts = Math.min(8, blightCuts(g) + 1); F.last = d;
      if (r() < .07) return {fx: {wound: 1, mood: 0, regard: 2}, luck: -1, text: 'The wind turns while the villagers of {place} burn the line, and {hero} beats out a run of fire with a scorched sleeve and singed eyebrows; the break holds.'};
      return {fx: {regard: 3, xp: .003, mood: .04}, luck: 1, done: ['The firebreak at Greyhedge is cut and burned: the Blight\'s grey edge draws back a little.'], text: pick(r, ['{hero} swings an axe all day on the firebreak below {place}, felling the grey-touched saplings, and at dusk watches the villagers burn the line clean.', 'The fire runs along the break in a red line with the villagers of {place} walking behind it with beaters, {hero} among them, the grey woods smoking beyond.'])}; }},
  {sig: 'lh-tree-singing', act: 'ntreesong', place: 'leafhame', bld: 'songhall', name: 'Tree-singing', title: 'with the tree-singers',
    what: 'In Leafhame\'s crowns the Wealdkin tree-singers grow bows and staves from the living boughs, and a hero may sit with them.', forWhat: 'Spirits and lore; once, for one hero, a bow or staff grown from a living branch, a keepsake of the crowns.',
    bname: 'the song hall', bwhat: 'A hall grown of living boughs on a broad crown, its floor a weave of branches and its walls in leaf, the singers\' half-grown bows bent into the wood.', bfor: 'The singers sing here at dusk.',
    size: [9, 7], vsize: [8, 7], use: {st: [1, 1], tall: 1.1, chim: 0, sign: 'leaf', roofMat: 'leafshingle'}, perf: ['sit', 'sit', 'listening to the tree-singers at {b}', 'on the way along the walkways to {b}', ['f_bench', 'logseat']], hours: [15, 23], role: ['tree-singer', 'scholar'], group: 'learned', kit: 'learned',
    when: 'night', h: [2, 3], need: {lore: 1, faith: .6, fun: .4}, trait: {curious: .5, bookish: .4}, say: ['Listen to the grain.', 'It is answering.', 'Softer.', 'Feel it grow?', 'A bow, in time.'],
    ok: c => c.hr >= 16 && c.hr < 22,
    out: (g, L, name, place, H, r) => { const N = NR(g); if (!N.grown && r() < .2){ N.grown = {hero: name, day: dayOf(g)}; return {fx: {mood: .12, regard: 3, xp: .003}, luck: 1, done: [`The tree-singers of Leafhame give ${name} a ${r() < .5 ? 'bow' : 'staff'} grown from a living branch.`], text: 'At the end of the singing the eldest of {place}\'s tree-singers breaks a grown bough from the hall\'s wall, perfect as if carved, and lays it across {hero}\'s knees.'}; }
      return {fx: {mood: .08, xp: .002}, luck: 1, text: pick(r, ['{hero} sits in the song hall at {place} while the singers coax a branch into a bow\'s curve with nothing but their voices and their palms.', 'The tree-singers of {place} sing the crowns to sleep at dusk; {hero} listens with the boughs moving gently under the floor.'])}; }},
  {sig: 'ww-clearing', act: 'nclearroad', place: 'woodwards', bld: 'wardlodge', name: 'Clearing the Weald Road', title: 'clearing the road with the woodwards',
    what: 'After a storm the woodwards ride out from their lodge to clear the Weald Road of fallen timber, and a hero rides with them.', forWhat: 'Regard and experience; the Weald Road quicker for three days after.',
    bname: 'the woodwards\' hall', bwhat: 'The keepers\' hall of the lodge, its long table under a map of the weald\'s paths, saws and axes on the walls and the horses stamping next door.', bfor: 'The woodwards ride out from it after every storm.',
    size: [9, 6], vsize: [8, 6], use: {st: [1, 1], tall: 1, wide: 1, chim: 1, sign: 'axe', roofMat: 'barkroof'}, perf: ['gate', null, 'out clearing the road with the woodwards', 'riding out with the woodwards', []], hours: [6, 19], role: ['chief woodward', 'watchman'], group: 'watch', kit: 'hall',
    when: 'day', h: [3, 5], need: {train: .8, coin: .3}, trait: {strong: .5, loyal: .3, lazy: -.6}, say: ['Saw here.', 'Heave it off!', 'Mind the kickback.', 'Road is clear.', 'Next one.'],
    ok: c => c.hr >= 7 && c.hr < 16 && c.storm2 && !c.hurt,
    out: (g, L, name, place, H, r) => { const N = NR(g); N.wealdClear = dayOf(g) + 3; return {fx: {regard: 2, xp: .003, mood: .04, gold: .2}, luck: 1, done: ['The woodwards and the Company have the Weald Road clear: it goes quicker for three days.'], text: pick(r, ['{hero} rides out from {place} with the woodwards after the storm, and they saw a fallen oak off the Weald Road in four lengths.', 'All day {hero} clears the Weald Road with the woodwards of {place}, dragging branches off with the horses until a coach can pass.'])}; }},
  // ------------------------------------------------------------------------------------------- the Shatter
  {sig: 'sf-starfall-run', act: 'nstarrun', place: 'starfall', bld: 'claimoffice', name: 'The starfall run', title: 'on the starfall run',
    what: 'When a star is seen falling at night, the whole of Starfall races out for the crater, and a hero runs with them: skyiron, claims and claim jumpers.', forWhat: 'A share of a claim (gold), now and then a lump of skyiron for the forge; a brawl with claim jumpers now and then.',
    bname: 'the claim office', bwhat: 'A raw plank office on the boomtown\'s main street, its walls papered with claims and maps of the plain, a brass bell on the porch rung when a star falls.', bfor: 'Claims are staked here; the bell rings the town out on a falling star.',
    size: [9, 7], vsize: [8, 6], use: {st: [2, 2], tall: 1.1, chim: 1, sign: 'star', banner: 1, roofMat: 'tarpaper'}, perf: ['gate', null, 'racing out on the starfall run', 'running out of town for the crater', []], hours: null, role: ['claims clerk', 'trader'], group: 'trade', kit: 'learned',
    when: 'night', h: [3, 5], need: {coin: 1.2, fun: .8, fame: .4}, trait: {greedy: .7, glory: .4, cautious: -.4}, say: ['There it goes!', 'Run!', 'That claim is ours!', 'Hot, do not touch!', 'Back off, jumper!'],
    ok: c => c.star && (c.hr >= 21 || c.hr < 4) && !c.hurt,
    out: (g, L, name, place, H, r) => { const jump = r() < .14; if (jump) return {fx: {wound: 1, gold: .3, regard: 1}, luck: 0, text: 'Claim jumpers are at the crater before the town is, and {hero} wades into them with the prospectors of {place}; the jumpers run, and {hero} counts bruises by the glow of the stone.'};
      const sky = r() < .16, done = []; if (sky){ const M = g.materials || (g.materials = {}); M.skyiron = (M.skyiron || 0) + 1; done.push('A lump of skyiron from the starfall goes to the guild\'s forge.'); }
      return {fx: {gold: .9, mood: .1, regard: 2}, luck: 1, done, text: pick(r, ['The claim office\'s bell rings at {place} and {hero} runs with half the town over the glass plain to a fresh crater still ticking as it cools; the claim is staked by dawn.', '{hero} races the prospectors of {place} to where the star came down and stands in a crater that smells of hot iron, the stone at its heart still faintly glowing.'])}; }},
  {sig: 'gm-star-glass', act: 'nstarglass', place: 'glassmere', bld: 'glasshouse', name: 'Star-glass', title: 'at the glass furnaces',
    what: 'Glassmere\'s blowers work the crater lake\'s glassy shore into beads in their furnace cones, and a hero works the bellows with them.', forWhat: 'A share of the beads\' price, regard and a little experience; a burn now and then.',
    bname: 'the glass house', bwhat: 'A cone-roofed furnace house of red stone on the lake\'s glassy strand, its mouth glowing, the blowers\' pipes and marvering slabs round it.', bfor: 'The blowers work it by day.',
    size: [8, 7], vsize: [7, 6], use: {st: [1, 1], tall: 1.2, chim: 2, sign: 'gem', soot: 1, roofMat: 'slate'}, perf: ['at', 'hammer', 'working the bellows at {b}', 'on the way to the furnaces at {b}', ['f_table', 'f_sacks', 'f_barrels']], hours: [7, 19], role: ['master blower', 'smith'], group: 'smith', kit: 'craft',
    when: 'day', h: [2, 4], need: {coin: .8, train: .5}, trait: {cautious: .4, curious: .4, lazy: -.5}, say: ['Turn it, turn it.', 'More air!', 'Hot!', 'See the blue in it?', 'Cool it slow.'],
    ok: c => c.hr >= 8 && c.hr < 17,
    out: (g, L, name, place, H, r) => { if (r() < .06) return {fx: {wound: 1, regard: 1}, luck: -1, text: 'A gather of molten glass drips from the pipe at {place} onto {hero}\'s glove and through it; the blowers plunge the hand in the lake and tut.'};
      return {fx: {gold: .5, regard: 2, xp: .002, mood: .05}, luck: 1, text: pick(r, ['{hero} works the bellows for the glass-blowers of {place} until the furnace roars white, then watches a bead of star-glass drawn out blue as a winter sky.', 'The master blower of {place} lets {hero} turn the pipe, and the gather sags into something like a bead; they keep it for the luck.'])}; }},
  {sig: 'sw-star-chart', act: 'nstarchart', place: 'starwatch', bld: 'stardome', name: 'The star chart', title: 'with the star-readers',
    what: 'The star-readers chart where the next star should fall, and pay for fragments brought back.', forWhat: 'The night of the next starfall said in the feed (so the Company can be in Starfall for it); lore and spirits.',
    bname: 'the star dome', bwhat: 'The cloister\'s open dome on its plate of red rock, its slit to the sky, the great brass circles of the star-readers\' instruments and their painted charts of the falls.', bfor: 'The readers chart the sky from dusk to dawn.',
    size: [8, 8], vsize: [8, 8], use: {st: [2, 2], tall: 1.3, imp: 1, tower: 'bell', chim: 0, roofMat: 'slate'}, perf: ['sit', 'readsit', 'reading the sky with the star-readers at {b}', 'on the way up to the dome at {b}', ['f_desk', 'f_bench', 'f_rack']], hours: [17, 30], role: ['star-reader', 'scholar'], group: 'learned', kit: 'learned',
    when: 'night', h: [2, 3], need: {lore: 1.4}, trait: {bookish: .8, curious: .6}, say: ['Mark that one.', 'Three nights, then.', 'Over the plates.', 'The old chart agrees.', 'Write it down.'],
    ok: c => c.hr >= 19 || c.hr < 4,
    out: (g, L, name, place, H, r) => { const n = nextStar(g, dayOf(g) + 1), d = n ? n - dayOf(g) : null;
      return {fx: {xp: .003, mood: .05}, luck: 1, done: [n ? `The star-readers of the Starwatch mark the next fall over the Shatter: in ${d} night${d === 1 ? '' : 's'}.` : 'The star-readers of the Starwatch see no fall in the month\'s charts.'], text: pick(r, ['{hero} lies under the star dome at {place} beside a reader who names every light in the sky and draws a line between three of them: there, she says, soon.', 'The star-readers of {place} show {hero} the painted chart of a thousand years of falls, and where the next one should come.'])}; }},
  {sig: 'mr-lamp-pilgrimage', act: 'nlamppil', place: 'mattock', bld: 'lampcairn', name: 'The lamp pilgrimage', title: 'carrying a lamp to the kings\' graves',
    what: 'After Karrowdeep, a hero may carry a lamp lit under the mountain to the Mattock Kings\' graves on the surface.', forWhat: 'Spirits and the hamlet\'s regard; only once the Long Dark of Karrowdeep has been walked.',
    bname: 'the lamp cairn', bwhat: 'A cairn of red stone among the kings\' graves with niches for lamps, a few still burning, iron crowns rusting on the graves round it.', bfor: 'Pilgrims set their lamps in it at dusk.',
    size: [6, 6], vsize: [6, 6], use: {st: [1, 1], tall: .8, imp: 1, chim: 0, sign: 'lamp', roofMat: 'slate'}, perf: ['stand', 'pray', 'setting a lamp at {b}', 'on the way to the kings\' graves at {b}', []], hours: null, role: ['keeper of the graves', 'priest'], group: 'faith', kit: 'holy',
    when: 'night', h: [1, 2], need: {faith: 1.4}, trait: {pious: .8}, say: ['For the kings.', 'Still burning.', 'Rest, then.', 'Shield the flame.', 'They see it.'],
    ok: c => c.karrow && c.hr >= 17 && c.hr < 23,
    out: (g, L, name, place, H, r) => ({fx: {mood: .08, regard: 2, faith: 1}, luck: 1, text: pick(r, ['{hero} carries a lamp lit at the Great Lamp under the mountain to the kings\' graves at {place} and sets it in the cairn among the others; for a moment the iron crowns seem to catch its light.', 'At dusk {hero} sets a lamp from under the mountain on the cairn at {place}, and the old keeper of the graves bows to it, not to {hero}.'])})},
  // ------------------------------------------------------------------------------------------- the Hoarfast
  {sig: 'fw-long-night', act: 'nlongnight', place: 'frostwold', bld: 'firehall', name: 'The Long Night', title: 'keeping the Long Night\'s watch',
    what: 'In Deepwinter the sun does not rise over Frostwold for days; the hold keeps its great fire and the heroes keep the watch through it.', forWhat: 'The hold\'s lasting favour (a deep regard), spirits and experience; only in Deepwinter.',
    bname: 'the fire hall', bwhat: 'The hold\'s fire hall under turf and whalebone ribs, the great fire in its long stone trough down the middle, the watch\'s benches round it and the hold\'s shields on the posts.', bfor: 'Its fire is never let out; in the Long Night the hold gathers here.',
    size: [12, 7], vsize: [10, 7], use: {st: [1, 1], tall: 1.3, wide: 1, steep: 1.2, chim: 0, louvre: 1, horns: 1, banner: 1, sign: 'horn', roofMat: 'turf'}, perf: ['sit', 'warm', 'keeping the watch by the great fire at {b}', 'on the way to the fire hall at {b}', ['f_bench', 'bench', 'firepit', 'longhearth']], hours: null, role: ['fire-warden', 'priest'], group: 'faith', kit: 'hall',
    when: 'any', h: [4, 6], need: {faith: 1, bond: .8, fame: .6}, trait: {loyal: .6, vigilant: .5, lazy: -.4}, say: ['Feed the fire.', 'Still dark.', 'Sing, someone.', 'My watch.', 'The sun will come.'],
    ok: c => c.m === 10,
    out: (g, L, name, place, H, r) => { const N = NR(g), yr = dateOf(dayOf(g)).year, first = N.longnight !== yr; N.longnight = yr;
      return {fx: {regard: first ? 6 : 2, mood: .07, xp: .003, bondAll: .01}, luck: 1, done: first ? ['Frostwold will not forget that the guild kept the Long Night\'s watch.'] : [], text: pick(r, ['The sun does not rise over {place}, and {hero} keeps the watch by the great fire through the dark noon, feeding it as the hold sings the old songs.', '{hero} sits the Long Night\'s watch in the fire hall at {place}, the hold sleeping in its furs all round and the wind going over the turf like the sea.'])}; }},
  {sig: 'sh-raising-stone', act: 'nraisestone', place: 'steinholt', bld: 'runeyard', name: 'Raising a stone', title: 'with the rune-carvers',
    what: 'The rune-carvers of Steinholt cut a stone for the guild\'s greatest deed, and it stands among their field of stones.', forWhat: 'Once: a stone raised for the guild\'s greatest deed, the north\'s lasting regard; after that, lore and spirits with the carvers.',
    bname: 'the rune yard', bwhat: 'An open yard of half-cut stones among the standing field, the carvers\' chisels, the red paint for the runes and a shelter of turf on whalebone.', bfor: 'The carvers work it by day.',
    size: [8, 6], vsize: [7, 6], use: {st: [1, 1], tall: .8, wide: 1, chim: 1, sign: 'knot', roofMat: 'turf'}, perf: ['at', 'hammer', 'cutting runes with the carvers at {b}', 'on the way to the rune yard at {b}', ['f_table', 'f_sacks']], hours: [8, 17], role: ['rune-master', 'scholar'], group: 'learned', kit: 'craft',
    when: 'day', h: [3, 4], need: {lore: 1, fame: .6}, trait: {bookish: .5, glory: .5}, say: ['Deeper there.', 'Red for the runes.', 'What shall it say?', 'Steady chisel.', 'It will stand a thousand years.'],
    ok: c => c.hr >= 8 && c.hr < 16,
    out: (g, L, name, place, H, r) => { const N = NR(g); if (!N.stone){ N.stone = {day: dayOf(g), by: name}; return {fx: {regard: 6, mood: .12, xp: .003}, luck: 1, done: ['The rune-carvers of Steinholt raise a stone for the guild\'s greatest deed; it stands in their field for good.'], text: 'The rune-carvers of {place} cut the guild\'s greatest deed into a stone as tall as a house and paint the runes red, and {hero} helps them raise it into its place in the field.'}; }
      return {fx: {xp: .002, mood: .05, regard: 1}, luck: 1, text: pick(r, ['{hero} spends the day in the rune yard at {place}, learning to cut a straight stave with the carvers while the wind hums in the standing stones.', 'The carvers of {place} read {hero} the oldest stones in the field, every one a deed and a name.'])}; }},
  {sig: 'hg-sled-trials', act: 'nsledtrial', place: 'houndsgarth', bld: 'sledshed', name: 'The sled trials', title: 'at the sled trials',
    what: 'Houndsgarth runs its sled trials on the ice, and a hero drives a team; win or lose, a team can then be hired for sled travel.', forWhat: 'Spirits and regard; a dog team hired for two months (the north\'s sled ways go faster still).',
    bname: 'the sled shed', bwhat: 'A long turf shed full of sleds on end and harness on pegs, the kennels along its back loud with the teams.', bfor: 'The breeders run the trials and hire out teams from it.',
    size: [10, 6], vsize: [9, 6], use: {st: [1, 1], tall: .9, wide: 1, chim: 1, sign: 'paw', roofMat: 'turf'}, perf: ['gate', null, 'driving a dog team in the sled trials', 'out to the ice for the trials', []], hours: [7, 18], role: ['sled-master', 'ostler'], group: 'horse', kit: 'farm',
    when: 'day', h: [2, 4], need: {fun: 1.2, fame: .5}, trait: {glory: .6, brave: .4}, say: ['Hike! Hike!', 'Gee! Gee!', 'Whoa there!', 'Good dogs!', 'We are ahead!'],
    ok: c => c.hr >= 9 && c.hr < 16 && !c.hurt,
    out: (g, L, name, place, H, r) => { const N = NR(g), win = r() < .3; N.team = dayOf(g) + 56;
      return {fx: {regard: win ? 3 : 2, mood: win ? .1 : .06, gold: win ? .3 : -.3}, luck: 1, done: ['A Houndsgarth dog team is hired for the Company\'s sled ways.'], text: win ? '{hero} drives a team of grey dogs round the ice course at {place} and comes in first by a length, the breeders roaring.' : pick(r, ['{hero}\'s team in the sled trials at {place} stops halfway round to fight another team, and comes in last to great laughter.', '{hero} drives a borrowed team round the trial course at {place} and finishes in the middle, frozen to the eyebrows and grinning.'])}; }},
  // ------------------------------------------------------------------------------------------- the Skerry Coast
  {sig: 'we-whale-road', act: 'nwhalewatch', place: 'whalesend', bld: 'whalewatch', name: 'The whale-road', title: 'at the whale-watch',
    what: 'In Haysel the great whales pass the headland at Whalesend: the town\'s whale-watch, its songs and the blessing of the boats.', forWhat: 'Spirits, the town\'s regard and the Company a little closer; only in Haysel.',
    bname: 'the whale-watch', bwhat: 'A tarred timber watch-house on the headland, its doorway an arch of whale jawbones, the horn that calls the town and the blessing-banners stored inside.', bfor: 'In Haysel the watch is kept on its steps from dawn to dusk.',
    size: [8, 6], vsize: [7, 6], use: {st: [2, 2], tall: 1.1, chim: 0, sign: 'fish', horns: 1, roofMat: 'shingle'}, perf: ['stand', 'look', 'at the whale-watch by {b}', 'on the way up to the headland at {b}', []], hours: [5, 22], role: ['watch-keeper', 'priest'], group: 'faith', kit: 'hall',
    when: 'day', h: [3, 4], need: {fun: 1.2, faith: .6, bond: .5}, trait: {curious: .5, pious: .4}, say: ['There she blows!', 'Three of them!', 'Sing them on.', 'Bless the boats.', 'Look at the size of it.'],
    ok: c => c.m === 4 && c.hr >= 6 && c.hr < 20,
    out: (g, L, name, place, H, r) => ({fx: {regard: 3, mood: .1, bondAll: .01}, luck: 1, text: pick(r, ['{hero} stands on the headland at {place} with the whole town when the whales come by, so close their breath drifts over the watchers like warm rain; the old women sing them on.', 'At the whale-watch of {place} {hero} helps carry the banners down to the boats for the blessing, while out past the skerries the whales blow.'])})},
  {sig: 'sk-ice-road', act: 'nicepoles', place: 'skerryholm', bld: 'polestore', name: 'The ice road', title: 'marking the ice road',
    what: 'When the sound freezes the islanders mark a road over the ice with spruce poles and test it, and a hero helps.', forWhat: 'Regard and experience; once marked in a year, the ice road to Skerryholm opens from Frostmoot instead of Deepwinter.',
    bname: 'the pole store', bwhat: 'A turf-roofed boat shed by the island\'s slip, stacked with spruce poles, ice-augers and the long testing staffs.', bfor: 'The islanders go out on the ice from it in winter.',
    size: [8, 5], vsize: [7, 5], use: {st: [1, 1], tall: .8, wide: 1, chim: 0, sign: 'oars', roofMat: 'turf'}, perf: ['gate', null, 'out on the sound marking the ice road', 'out onto the ice with the islanders', []], hours: [7, 17], role: ['ice-reeve', 'trader'], group: 'trade', kit: 'craft',
    when: 'day', h: [3, 4], need: {train: .6, fame: .5}, trait: {cautious: .5, brave: .3}, say: ['Test it first.', 'Pole here.', 'Thick as a door.', 'Listen to it sing.', 'Next pole.'],
    ok: c => (c.m === 9 || c.m === 10) && c.hr >= 8 && c.hr < 16 && !c.hurt,
    out: (g, L, name, place, H, r) => { const N = NR(g), yr = dateOf(dayOf(g)).year, first = N.iceMarked !== yr; N.iceMarked = yr;
      if (r() < .07) return {fx: {wound: 1, regard: 2}, luck: -1, text: 'The ice the islanders of {place} are testing booms and cracks, and {hero} goes through to the waist before they drag {hero} back by the staff.'};
      return {fx: {regard: 2, xp: .003, mood: .04}, luck: 1, done: first ? ['The islanders and the Company have the ice road to Skerryholm marked.'] : [], text: pick(r, ['{hero} walks the frozen sound with the islanders of {place}, boring the ice every fifty paces and setting a spruce pole where it holds.', 'Pole by pole the ice road from {place} runs out over the sound, {hero} at its head with the testing staff.'])}; }},
  {sig: 'ss-truce-tide', act: 'ntrucetide', place: 'selsound', bld: 'trucehouse', name: 'The truce tide', title: 'witnessing the truce tide',
    what: 'Once a year, on a day of Haysel, the islanders and the Finfolk meet at Selsound\'s standing stone to trade, and heroes stand witness.', forWhat: 'The village\'s regard and a share of the sea-silver (gold); only on the day of the truce tide.',
    bname: 'the truce house', bwhat: 'A low tarred house by the truce stone at the fjord\'s head, the tally sticks of every truce on its walls and the trading scales on their chains.', bfor: 'The truce is kept from its door on the day of the tide.',
    size: [8, 5], vsize: [7, 5], use: {st: [1, 1], tall: .9, chim: 1, sign: 'scales', roofMat: 'turf'}, perf: ['stand', 'look', 'standing witness at the truce stone by {b}', 'on the way down to the truce stone at {b}', []], hours: [6, 20], role: ['truce-reeve', 'trader'], group: 'trade', kit: 'goods',
    when: 'day', h: [3, 4], need: {fame: 1, lore: .6, coin: .4}, trait: {cautious: .4, curious: .5}, say: ['Hands open.', 'Fair weight.', 'They come with the tide.', 'Do not stare.', 'Truce held.'],
    ok: c => c.m === 4 && c.dm === c.truce && c.hr >= 7 && c.hr < 18,
    out: (g, L, name, place, H, r) => ({fx: {regard: 3, gold: .8, xp: .003, mood: .06}, luck: 1, text: pick(r, ['The Finfolk come up the fjord on the flood tide, seal-skinned and silent, and {hero} stands witness at the truce stone by {place} while sea-silver is weighed against bread and iron.', '{hero} holds the truce staff at {place} as islanders and Finfolk trade at the stone; at the turn of the tide the sea-people slip back into the water without a word.'])})}
];
/* the realm's Blight: how many cuts of the firebreak count now (a cut a season fades: the line left for months creeps on) */
export function blightCuts(g){ const F = ((g && g.realm && g.realm.north) || {}).firebreak; if (!F) return 0; const since = dayOf(g) - (F.last || 0); return Math.max(0, (F.cuts || 0) - Math.floor(since/84)); }
/* the Blight's reach on the realm map: about 1 as it stood, down to .7 with the break kept cut, up to 1.15 left alone a year */
export function blightK(g){ const N = (g && g.realm && g.realm.north) || {}, F = N.firebreak, cap = N.burnt ? .8 : 1; if (!F) return cap; const c = blightCuts(g), since = dayOf(g) - (F.last || 0); return Math.min(cap, Math.round((1 - .05*Math.min(6, c) + (c === 0 ? Math.min(.15, Math.max(0, since - 168)/1120) : 0))*20)/20); }      /* (the Greenway's clean fire along the firebreak holds it back for good: N.burnt, N6) */

/* the merges each registry reads */
export const NORTH_BY_ACT = Object.fromEntries(NORTH_SIGS.map(S => [S.act, S]));
export const NORTH_OWN = {}; for (const S of NORTH_SIGS) (NORTH_OWN[S.place] || (NORTH_OWN[S.place] = [])).push(S.act);
export const NORTH_IDEAS = Object.fromEntries(NORTH_SIGS.map(S => [S.sig, [S.act]]));
export const NORTH_SIG_TABLE = Object.fromEntries(NORTH_SIGS.map(S => [S.sig, {name: S.name, place: S.place, bld: S.bld, what: S.what, forWhat: S.forWhat}]));
export const NORTH_BLD_TABLE = Object.fromEntries(NORTH_SIGS.map(S => [S.bld, {name: S.bname, sig: S.sig, what: S.bwhat, forWhat: S.bfor}]));
/* who may take part now (sim/pursuits.js pursuitCtx): c.pu.<act> true when the activity's own conditions hold, once a
   day a hero (the life engine checks c.pu[act] through the activity's cond) */
export function northCtx(g, L, name, place, H){
  if (!NORTH_OWN[place]) return {}; const d = dayOf(g), D = dateOf(d), out = {}, seen = L.puN || {};
  const c = {hr: ((H % 24) + 24) % 24, m: D.month, dm: D.day, d, hurt: !!(g.heroes[name] && (g.heroes[name].injuredUntil || 0) > (g.clock || 0)), storm: (weatherAt(g, d) || {}).k === 'storm',
    storm2: stormLately(g, d), star: starNight(g, d) || starNight(g, d - 1), truce: truceDay(g, D.year), karrow: !!((((g.realm || {}).epics || {}).walked || {}).karrow)};
  for (const act of NORTH_OWN[place]){ const S = NORTH_BY_ACT[act]; if (((seen[act] || {})[name]) === d) continue; out[act] = !!S.ok(c); }
  return out; }
/* what an activity comes to (sim/pursuits.js pursuit) */
export const NORTH_DONE = Object.fromEntries(NORTH_SIGS.map(S => [S.act, (g, L, name, place, H, r, X) => {
  const d = dayOf(g), seen = L.puN || (L.puN = {}); (seen[S.act] || (seen[S.act] = {}))[name] = d;
  const res = S.out(g, L, name, place, H, r, Object.assign({}, X || {}, {m: dateOf(d).month})) || {fx: {}, luck: 0, text: ''}; res.done = res.done || [];
  const fx = Object.assign({}, res.fx); if (fx.mend){ const h = g.heroes[name]; if (h && h.injuredUntil > (g.clock || 0)) h.injuredUntil = Math.max(g.clock || 0, h.injuredUntil - fx.mend*24*75); delete fx.mend; }
  delete fx.faith; if ((res.luck || 0) >= 1 && NORTH_PRIZE_OF[S.act] && hashSeed('nprize', g.realm.seed, S.act, name, d) % 100 < 15) fx.keep = NORTH_PRIZE_OF[S.act];      /* (a prize, once: sim/life.js gives it only if not owned) */
  res.fx = fx; return res; }]));
/* what the buildings' sheets say (view/lifesheet.js through sim/pursuits1.js placesLines) */
export function northLines(g, P, svc){ const S = NORTH_SIGS.find(q => q.bld === svc && q.place === (P && P.id)); return S ? [{text: S.what, col: 'faint', tip: 'sig:' + S.sig}] : []; }
/* places whose own thing it is, by id (the talk bank and the police) */
export const NORTH_PLACE_IDS = NORTH_SIGS.map(S => S.place);

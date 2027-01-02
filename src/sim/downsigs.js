/* What there is to do on the White Downs (Dec 2026; sim/downs.js the land and its places). Two things to a place, one by
   day and one by night, each with a building of its own: the turf races and the runners' stables at Chalkminster, the
   scouring of the white figure and the filling of the pond at Dewpond, the stone count and the stone watch at Sarsen
   Cross, the clip and the lambing fold at Ramsfold, the tuning of the flock bells and the listening home at Bellwether, and the Flock Fair there once a month. Rows as sim/newplaces.js NEW_SIGS has them (it spreads these in), so
   the life engine, the tips, the prizes and the town's set pieces read them with the rest; small rewards only.

   A race is never a roll: the field of the day is drawn from eight runners, each always as good as it is on the ground
   there is, and the rider's own form (quickness for their level, the horse under them, their calling) beats it or not.

   State: g.realm.pu.scour {n: days scoured}. */
import { hashSeed } from './rng.js';
import { statsOf, usualAt } from './herostats.js';

export const DOWNS_TUNE = {scour: {full: 24, stages: 6}, bells: 16, quarrel: 12, race: {field: 4, own: 1.05, close: .03}};
const dayOf = g => Math.floor(((g && g.clock) || 0)/1800) + 1;
const has = (h, t) => !!h && (h.traits || []).includes(t);
const pick = (r, a) => a[Math.floor(r()*a.length) % a.length];
const PU = g => g.realm.pu || (g.realm.pu = {});
const late = c => c.hr >= 20 || c.hr < 3;

/* the white figure over Dewpond: days scoured, and how much of it shows (the realm map and the village draw it) */
export function scourOf(g){ const B = DOWNS_TUNE.scour, n = Math.max(0, Math.min(B.full, ((((g && g.realm) || {}).pu || {}).scour || {}).n | 0)); return {n, full: n >= B.full, stage: Math.floor(n*B.stages/B.full)}; }

/* the runners of the Downs: [name, on firm turf, on soft] */
export const RUNNERS = [['Parson\'s Regret', .97, 1.08], ['Flint', 1.1, .93], ['Second Helping', .9, .96], ['The Widow', 1.04, 1.04], ['Buttercross', .98, .94], ['No Relation', 1.13, .99], ['Thirsty', .94, 1.11], ['Old Uncle', .88, .9]];
/* today's card: the ground, soft in the wet half of the year and after a wet night, and the four that run */
export function raceCard(g){ const d = dayOf(g), m = Math.floor(((d - 1) % 336)/28), soft = m >= 7 || m < 2 ? hashSeed('turf', g.realm.seed, d) % 4 > 0 : hashSeed('turf', g.realm.seed, d) % 4 === 0;
  return {soft, field: RUNNERS.map((R, i) => ({name: R[0], v: soft ? R[2] : R[1], k: hashSeed('card', g.realm.seed, d, i)})).sort((a, b) => a.k - b.k).slice(0, DOWNS_TUNE.race.field).sort((a, b) => b.v - a.v)}; }
/* how a hero rides: their quickness against what is usual at their level, their own horse, their calling, a wound */
export function riderForm(g, h){ const dex = statsOf(h).dex, base = usualAt(h.lv || h.level || 1), S = {ranger: 1.05, knight: 1.04, rogue: 1.02, berserker: .97, warlock: .96};
  return Math.max(.8, Math.min(1.2, .72 + .28*dex/Math.max(1, base)))*(h.colt ? DOWNS_TUNE.race.own : 1)*(S[h.cls] || 1)*(has(h, 'brave') ? 1.02 : has(h, 'cautious') ? .99 : 1); }
export function raceOf(g, h){ const C = raceCard(g), me = riderForm(g, h), place = 1 + C.field.filter(R => R.v > me).length, best = C.field[0], next = place > 1 ? C.field[place - 2] : best; return Object.assign(C, {me, place, best, next, close: Math.abs(next.v - me) < DOWNS_TUNE.race.close}); }

const WEIGH = {place: 'chalkminster', bld: 'weighhouse', bname: 'the weighing house',
  bwhat: 'A flint house with a gallery along its front and a great pair of scales inside, one pan for riders and one for flints. The names of three hundred winners are painted round the walls, and two have been painted out.',
  bfor: 'By day the riders weigh in here for the turf races on the ground outside; by night the runners in its boxes want somebody quiet to sit with them.',
  size: [10, 7], vsize: [9, 6], use: {st: [2, 2], tall: 1.1, wide: 1, chim: 1, sign: 'horse', roofMat: 'tilebrown', quoins: 1, banner: 1}, hours: [5, 26], role: ['clerk of the scales', 'groom'], group: 'horse', kit: 'farm'};
const SCOUR = {place: 'dewpond', bld: 'scourhouse', bname: 'the scourers\' house',
  bwhat: 'A low flint house white to the eaves with chalk. Rammers, spades and tubs stand along one wall, and along the other hang drawings of the figure on the hill, all of them different and all of them signed.',
  bfor: 'By day the scourers take their tubs up the hill from here; by night whoever keeps the pond sits at its back door and watches it fill.',
  size: [8, 6], vsize: [8, 6], use: {st: [1, 1], tall: 1, wide: 1, chim: 1, sign: 'shovel', roofMat: 'thatch', quoins: 1}, hours: [5, 26], role: ['scourer', 'pond-keeper'], group: 'horse', kit: 'farm'};
const TALLY = {place: 'sarsencross', bld: 'tallyhouse', bname: 'the tally house',
  bwhat: 'A round flint house with a stone of the ring built into its wall, because nobody could move it. The counts of four hundred years are cut on sticks and hung from the beams, and no two bundles agree.',
  bfor: 'By day a count of the stones sets out from its door with a pocketful of pegs; by night somebody goes out from here to stand among them and see that none has moved.',
  size: [7, 7], vsize: [7, 6], use: {st: [1, 2], tall: 1.05, chim: 1, sign: 'scroll', roofMat: 'thatch', quoins: 1}, hours: null, role: ['tally-keeper', 'shepherd'], group: 'watch', kit: 'hall'};
const CLIP = {place: 'ramsfold', bld: 'clipbarn', bname: 'the clipping barn',
  bwhat: 'The longest barn on the Downs, its boards polished by four hundred years of wool. The shears hang in order of whose grandfather they were.',
  bfor: 'By day the flocks go through the wash and over the boards here; by night the ewes near their time lie in at one end, and somebody sits up with them.',
  size: [11, 6], vsize: [10, 6], use: {st: [1, 1], tall: 1.05, wide: 1, chim: 1, sign: 'sheep', roofMat: 'thatch', quoins: 1}, hours: [5, 26], role: ['shearer', 'shepherd'], group: 'horse', kit: 'farm'};

const BELL = {place: 'bellwether', bld: 'bellshop', bname: 'the tuning house',
  bwhat: 'A flint house with a louvred loft, so that a bell hung in it can be heard. Every flock on the Downs has its own note, and one bell of each hangs along the wall with the shepherd\'s name on a tag.',
  bfor: 'By day the flocks\' bells are filed to their notes in the yard outside; by night somebody stands at the great listening horn and hears the flocks home.',
  size: [9, 7], vsize: [9, 6], use: {st: [2, 2], tall: 1.15, wide: 1, chim: 2, sign: 'bell', roofMat: 'tilebrown', quoins: 1, banner: 1}, hours: [5, 26], role: ['bell-tuner', 'listener'], group: 'horse', kit: 'craft'};

/* the flocks of the Downs, each with its shepherd, its note and the place it goes home to; the first two both say that
   the note is theirs, and have said so for eleven years. A new note between the two ends it once enough bells are cast */
export const FLOCKS = [['Dunnock\'s', 'Hester Dunnock', 'the low note', 'ramsfold'], ['Pell\'s', 'Amos Pell', 'the low note', 'dewpond'], ['the Longbarrow', 'Old Tansy', 'the cracked note', 'sarsencross'], ['the Chantry', 'Brother Wilf', 'the church note', 'chalkminster'],
  ['Sorrel\'s', 'Kit Sorrel', 'the bright note', 'ramsfold'], ['the Beacon', 'the Marl sisters', 'the double note', 'dewpond'], ['Yarrow\'s', 'Joan Yarrow', 'the soft note', 'bellwether']];
/* the flock whose bells are on the frame today, and the one that is late home tonight (none on two nights in five) */
export const flockToday = g => FLOCKS[hashSeed('flock', g.realm.seed, dayOf(g)) % FLOCKS.length];
export const flockLate = g => { const k = hashSeed('late', g.realm.seed, dayOf(g)); return k % 5 < 2 ? null : FLOCKS[(k >> 4) % FLOCKS.length]; };
export function bellsOf(g){ const n = Math.max(0, Math.min(DOWNS_TUNE.bells, ((((g && g.realm) || {}).pu || {}).bells || {}).n | 0)); return {n, done: n >= DOWNS_TUNE.bells}; }

/* the Flock Fair, once a month: every flock of the Downs brought in to be looked over, and one of them best in show. It is
   the same flock all that day, by the month's own grass and never twice running */
export function fairBest(g){ const m = Math.floor((dayOf(g) - 1)/28), k = q => hashSeed('fairbest', g.realm.seed, q) % FLOCKS.length, a = k(m), b = k(m - 1); return FLOCKS[a === b ? (a + 1) % FLOCKS.length : a]; }
/* two more of the Downs' old quarrels. Each wears out as the Company lends a hand at what the two places care about
   (helps: whose work counts), and ends for good: g.realm.pu.quar {id: days given} */
export const QUARRELS = [
  {id: 'topwater', a: 'ramsfold', b: 'dewpond', helps: ['scour', 'pondnight', 'clip', 'foldwatch'], svc: ['scourhouse', 'clipbarn'],
    on: 'Ramsfold drives its flocks to drink at Dewpond, and Dewpond counts every sheep. Each says the other had the hill first and spoiled it.',
    mid: 'Ramsfold and Dewpond have agreed what day it is. The water is next.',
    off: 'Ramsfold and Dewpond share the top water by a rota, chalked on both doors. Nobody has moved a sheep on the wrong day yet.',
    done: 'Ramsfold and Dewpond have shaken hands over the top water, on the hill, with witnesses. Both say it was their idea.'},
  {id: 'thirdstone', a: 'chalkminster', b: 'sarsencross', helps: ['turfrace', 'runnersnight', 'stonecount', 'stonewatch'], svc: ['weighhouse', 'tallyhouse'],
    on: 'Sarsen Cross is a stone short, and Chalkminster has a very old winning post. It has been said aloud only once, and somebody threw a hat.',
    mid: 'A tally-keeper from Sarsen Cross has been let as far as the rail at Chalkminster, with a tape. Nobody has asked for it back.',
    off: 'The winning post at Chalkminster is counted with the stones of Sarsen Cross now, as the one that went to the races.',
    done: 'Sarsen Cross has its missing stone. It is the winning post at Chalkminster, it is staying there, and it is to be counted once a year with a cake.'}];
export function quarrelOf(g, Q){ const n = Math.max(0, Math.min(DOWNS_TUNE.quarrel, ((((g && g.realm) || {}).pu || {}).quar || {})[Q.id] | 0)); return {n, done: n >= DOWNS_TUNE.quarrel, k: n >= DOWNS_TUNE.quarrel ? 'off' : n*2 >= DOWNS_TUNE.quarrel ? 'mid' : 'on'}; }
/* a day given at either place's work: the quarrel over it wears a little, and on its last day both places remember who helped */
export const settlingOf = LIST => (act, out) => (g, L, name, place, H, r, X) => { const res = out(g, L, name, place, H, r, X), Q = LIST.find(q => q.helps.includes(act)); if (!Q || quarrelOf(g, Q).done) return res;
  const R = PU(g).quar || (PU(g).quar = {}); R[Q.id] = (R[Q.id] | 0) + 1;
  if (quarrelOf(g, Q).done){ res.fx = Object.assign({}, res.fx, {regard: ((res.fx || {}).regard || 0) + 4, regardAt: [place === Q.a ? Q.b : Q.a, 5]}); res.done = [...(res.done || []), Q.done]; } return res; };
const settling = settlingOf(QUARRELS);

const DOWNS_ROWS = [
  {...WEIGH, sig: 'cm-turf-races', act: 'turfrace', name: 'The turf races', title: 'riding in the turf races',
    what: 'There are races on the turf at Chalkminster every dry day and most wet ones. Eight runners take turns at it, each known to every child in the town, and any guild may put up a rider against the four that go to the post.',
    forWhat: 'Spirits, a breath of experience and the town\'s regard, and a name on the wall for whoever comes in first. It is won by a quick rider with a good horse: a hero who has a horse of their own rides that one.',
    perf: ['stand', 'cheer', 'at the rails with the riders', 'on the way to the race ground', ['px_winpost', 'px_racerail'], {out: true}],
    when: 'day', h: [2, 3], need: {train: .7, mates: .3}, trait: {brave: .6, curious: .2, greedy: .2, cautious: -.3}, say: ['Which one kicks?', 'Is that the finish?', 'Hold still. Please.', 'He looks fast. Is he fast?'],
    ok: c => c.hr >= 9 && c.hr < 18 && !c.hurt, prize: 'pz_raceplate', how: 'By day, once a day for each hero who is not mending a wound. Quickness and a horse of their own count for most.', epi: ['Turf-Rider', 'of the White Turf'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, R = raceOf(g, h), W = PU(g).racewins || (PU(g).racewins = []), turf = R.soft ? 'soft' : 'hard', other = R.field[R.place === 1 ? 0 : R.place - 2].name;
      if (R.place === 1){ const first = !W.includes(name); if (first) W.push(name);
        return {fx: {mood: .07, xp: .002, regard: 2}, luck: 1, done: first ? [`${name}'s name is painted on the wall of the weighing house at Chalkminster.`] : [], text: R.close
          ? pick(r, [`{hero} wins the turf race at {place} by a neck from ${other}, whose rider asks to see the horse, then the saddle, then {hero}'s boots.`, `{hero} and ${other} come up the last hill at {place} together, and the judge has to be asked twice. It is {hero}.`])
          : pick(r, [`On ${turf} ground at {place} {hero} goes to the front at the first bend and is never seen again until the finish, where the clerk has to put his pie down to write.`, `{hero} wins at {place} by so much that ${other} stops to eat some of the course.`])}; }
      if (R.place <= 3) return {fx: {mood: .04, xp: .002, regard: 1}, luck: 1, text: R.close
        ? `{hero} is beaten a nose by ${other} in the turf race at {place}, and hears about it from eleven people on the way back to the scales.`
        : pick(r, [`{hero} comes home ${R.place === 2 ? 'second' : 'third'} at {place}. ${R.best.name} likes the ground ${turf}, everybody explains, as if it were a secret.`, `{hero} is ${R.place === 2 ? 'second' : 'third'} in the turf race at {place}, and is told by a boy of about six where it was lost.`])};
      return {fx: {mood: .01, xp: .001, regard: 1}, luck: 0, text: pick(r, [`{hero} is last at {place}, some way behind Old Uncle, who was not running today and had only come out to look.`, `{hero}'s horse stops halfway round the course at {place} to look at the view. It is a very good view. The race is over by the time they agree about it.`])}; }},
  {...WEIGH, sig: 'cm-runners-night', act: 'runnersnight', name: 'The runners\' night', title: 'sitting with the runners',
    what: 'A runner that frets the night before a race has lost it. So there is always somebody in the boxes at Chalkminster after dark, on an upturned bucket, saying nothing in particular in a low voice.',
    forWhat: 'Strain let out and spirits up; the town\'s regard.',
    perf: ['sit', 'talksit', 'talking to the runners in {b}', 'on the way to the boxes at {b}', ['f_hay', 'f_stool']],
    when: 'night', h: [2, 3], need: {rest: .8, fun: .2}, trait: {generous: .4, loyal: .3, cautious: .2}, say: ['There now.', 'Nobody\'s cross with you.', 'That was only the wind.', 'You\'ll be all right.'],
    ok: late, prize: 'pz_bucketseat', how: 'Of a night, once a night for each hero, a hurt one too.', epi: ['Horse-Quiet', 'of the Long Boxes'],
    out: (g, L, name, place, H, r) => { const C = raceCard(g), q = C.field[hashSeed('fret', g.realm.seed, dayOf(g), name) % C.field.length].name;
      return {fx: {mood: .04, stress: .07, regard: 1}, luck: 1, text: pick(r, [
        `${q} will not settle at {place} until {hero} has told it the whole of last month, leaving out the bad parts. By the end both of them are asleep.`,
        `{hero} sits up at {place} with ${q}, who is afraid of one particular bucket. {hero} moves the bucket. Nobody had thought of that.`,
        `At {place} {hero} learns that ${q} has a goat for a friend, that the goat has to travel to every race, and that the goat has opinions.`])}; }},
  {...SCOUR, sig: 'dp-scouring', act: 'scour', name: 'The scouring', title: 'scouring the white figure',
    what: 'There is a figure cut into the hill over Dewpond, four hundred feet of it, and the grass has had most of it back since the war. They cut the turf off and ram in clean chalk a yard at a time. What it is a picture of is a matter they would rather you did not raise.',
    forWhat: 'The figure comes back a little whiter for every day the Company gives it, and stays so: it can be seen from half the realm\'s roads. The village\'s regard, too.',
    perf: ['at', 'pry', 'ramming clean chalk for the figure', 'on the way up to the figure', ['px_chalktubs'], {out: true}],
    when: 'day', h: [2, 4], need: {train: .6, mates: .4}, trait: {loyal: .5, generous: .3, curious: .3, lazy: -.4}, say: ['Is this the ear or the leg?', 'Don\'t ask what it is.', 'More chalk.', 'Stand back. No, further back.'],
    ok: c => c.hr >= 6 && c.hr < 18 && !c.hurt, prize: 'pz_chalkfinger', how: 'By day, once a day for each hero who is not mending a wound.', epi: ['Hill-Whitener', 'of the White Hill'],
    out: (g, L, name, place, H, r) => { const B = DOWNS_TUNE.scour, P = PU(g).scour || (PU(g).scour = {n: 0}), was = scourOf(g);
      if (was.full) return {fx: {mood: .05, stress: .03, regard: 1}, luck: 1, text: pick(r, [
        '{hero} pulls the first dandelions of the week out of the hare\'s left ear over {place}. It will want doing again. That, they say, is how you can tell it is alive.',
        'There is not much left to scour over {place}, so {hero} lies down on the hare\'s nose, which is as big as a cottage, and looks at the whole of the Downs.'])};
      P.n = was.n + 1; const now = scourOf(g), fx = {mood: .04, regard: 2, xp: .001, drill: 1};
      if (now.full) return {fx: {mood: .1, regard: 5, xp: .003}, luck: 1, done: ['The white figure over Dewpond is clean from end to end for the first time since the war. It is a hare.'], text: 'The last turf comes off the hill over {place}, {hero} rams in the last tub, and everyone walks down to the pond and turns round. Two long ears. Nobody speaks. Four hundred years of arguing, and it is a hare.'};
      if (now.stage > was.stage) return {fx, luck: 1, done: [['', 'A white line shows on the hill over Dewpond.', 'The figure over Dewpond has a back again.', 'The figure over Dewpond has two legs, and there is talk of a horse.', 'The figure over Dewpond has four legs. The horse party is buying the drinks.', 'The figure over Dewpond has a head, and the hound party has stopped speaking to the horse party.'][now.stage] || 'More of the figure over Dewpond is white.'], text: 'By evening there is enough clean chalk over {place} for {hero} to see it from the pond, and to say what it looks like. This is a mistake. It takes an hour to get away.'};
      return {fx, luck: 1, text: pick(r, [
        '{hero} rams chalk on the hill over {place} until noon, is told it is a horse, moves along twenty feet, and is told it is a hound.',
        '{hero} carries nineteen tubs of chalk up the hill over {place} and comes down white from head to foot. A sheep follows.',
        'From up there it is only a wide white path that goes nowhere. {hero} scours a dozen yards of it over {place} and takes it on trust.'])}; }},
  {...SCOUR, sig: 'dp-pond-night', act: 'pondnight', name: 'The filling of the pond', title: 'watching the pond fill',
    what: 'No stream runs into the pond at Dewpond and it has never been dry. It fills at night. People have sat up to see how for as long as there have been people here, and every one of them says that they only looked away for a moment.',
    forWhat: 'Strain let out and spirits up; the village\'s regard.',
    perf: ['stand', 'look', 'watching the pond', 'on the way to the pond', ['px_dewpond'], {out: true}],
    when: 'night', h: [2, 3], need: {rest: .8, mates: .2}, trait: {curious: .6, pious: .2, vigilant: .2}, say: ['Did it move?', 'Shh. It\'s listening.', 'I only blinked.', 'It was up to here before.'],
    ok: late, prize: 'pz_pondcup', how: 'Of a night, once a night for each hero, a hurt one too.', epi: ['Pond-Watcher', 'of the Dry Hill'],
    out: (g, L, name, place, H, r) => ({fx: {mood: .04, stress: .06, regard: 1}, luck: 1, text: pick(r, [
      '{hero} puts a white pebble at the edge of the water at {place} and does not take both eyes off it until dawn. The pebble is under a hand of water. The pebble will not discuss it.',
      'A mist comes up over the grass at {place} a little before three, lies down in the pond, and is not there any more. {hero} tells the pond-keeper, who says that is one of the usual ones.',
      '{hero} is nearly sure of how the pond at {place} fills when an owl goes over. It was only a moment. The pond-keeper pours another cup and says everybody has an owl.',
      'The stars are so still in the pond at {place} that {hero} spends an hour throwing nothing in it, in case.'])})},
  {...TALLY, sig: 'sx-stone-count', act: 'stonecount', name: 'The stone count', title: 'counting the standing stones',
    what: 'Nobody has ever counted the stones of Sarsen Cross twice and got the same number. There is a whole cheese for anyone who does it before a witness. It is the same cheese. It is four hundred years old.',
    forWhat: 'Spirits up and a little strain let out; the village\'s regard. A sharp hero gets closer to the cheese, and never close enough.',
    perf: ['stand', 'point', 'counting the standing stones', 'on the way round the ring', ['px_sarsen'], {out: true}],
    when: 'day', h: [2, 3], need: {mates: .5, rest: .4}, trait: {curious: .6, greedy: .2, superstitious: -.2, lazy: -.1}, say: ['Forty-one. Forty-two?', 'Did we do that one?', 'It was behind you.', 'Start again.'],
    ok: c => c.hr >= 6 && c.hr < 18, prize: 'pz_tallystick', how: 'By day, once a day for each hero.', epi: ['Stone-Counter', 'of the Uncertain Number'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, a = 60 + hashSeed('count', g.realm.seed, dayOf(g), name) % 14, b = a + (hashSeed('again', g.realm.seed, dayOf(g), name) % 2 ? 1 : -1), sharp = statsOf(h).int >= usualAt(h.lv || h.level || 1)*1.1;
      if (sharp) return {fx: {mood: .05, stress: .03, regard: 2, xp: .001}, luck: 1, text: pick(r, [
        `{hero} ties a thread to every stone at {place} and counts the threads: ${a}. Then the stones: ${b}. The tally-keeper hangs up a new stick and says that was the best try since the bishop.`,
        `{hero} chalks a number on each stone at {place}, up to ${a}, walks round again, and finds one with no number on it. It is an old stone. There is moss on it.`])};
      return {fx: {mood: .05, stress: .04, regard: 1}, luck: 1, text: pick(r, [
        `{hero} makes it ${a} at {place} going round one way and ${b} going round the other. A shepherd says that is nearer than most.`,
        `{hero} is on ${a} at {place} when a child asks how many so far. The child is very sorry, and has clearly done this before.`,
        `{hero} counts the stones of {place} with a loaf in small pieces, one to a stone. The birds come. That is how the bishop did it, says the tally-keeper, and shows the bishop's stick.`])}; }},
  {...TALLY, sig: 'sx-stone-watch', act: 'stonewatch', name: 'The stone watch', title: 'standing among the stones',
    what: 'If the count changes, then something moves, and nobody has seen it. So one person stands in the middle of the ring at Sarsen Cross every night with a lantern. The rule is that you may look at any stone you like, but you must not look back at it.',
    forWhat: 'For some days the roads of the Downs hold fewer surprises: a good deal can be seen from the middle of the ring. The village\'s regard, too.',
    perf: ['stand', 'look', 'standing watch among the stones', 'on the way into the ring', ['px_sarsen'], {out: true}],
    when: 'night', h: [2, 3], need: {train: .4, rest: .3}, trait: {vigilant: .7, brave: .3, superstitious: -.5}, say: ['That one was nearer.', 'I\'m not looking.', 'Evening.', 'Who breathed?'],
    ok: c => late(c) && !c.hurt, prize: 'pz_ringlantern', how: 'Of a night, once a night for each hero who is not mending a wound; vigilant heroes enjoy it most.', epi: ['Ring-Watcher', 'of the Still Stones'],
    out: (g, L, name, place, H, r) => { PU(g).stones = {until: dayOf(g) + 6, from: name}; return {done: ['The watch at Sarsen Cross has the Downs under its eye: their roads hold fewer surprises for some days.'], fx: {mood: has(g.heroes[name], 'superstitious') ? -.02 : .03, stress: .02, regard: 1, xp: .002}, luck: 1, text: pick(r, [
      'Nothing moves among the stones of {place} all night, and {hero} would swear to it. In the morning there are footprints up to the lantern, and none going away.',
      '{hero} sees a light go along the ridge from the ring at {place}, too low for a rider, and has the shepherds awake before it reaches the road. It is a badger with a lantern handle round its neck. It is very pleased to be seen to.',
      'A little after two {hero} says good evening, out of politeness, to a tall figure in the ring at {place}. It is a stone. It is not one that {hero} had met.'])}; }},
  {...CLIP, sig: 'rf-clip', act: 'clip', name: 'The wash and the clip', title: 'helping at the clip',
    what: 'Every flock on the Downs comes through Ramsfold to be washed, clipped and counted, and there is always one more on the road. Anybody with two hands is handed a sheep.',
    forWhat: 'Spirits up, a little hard work and the village\'s regard.',
    perf: ['at', 'mend', 'clipping on the boards', 'on the way to the clipping boards', ['px_clipboards'], {out: true}],
    when: 'day', h: [2, 3], need: {train: .5, mates: .5}, trait: {generous: .3, brave: .2, loyal: .3, lazy: -.5}, say: ['Hold the other end!', 'Which end is this?', 'Sorry. Sorry. Sorry.', 'Next!'],
    ok: c => c.hr >= 6 && c.hr < 18 && !c.hurt, prize: 'pz_shearcomb', how: 'By day, once a day for each hero who is not mending a wound.', epi: ['Fleece-Hand', 'of the Long Boards'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {};
      if (h.cls === 'berserker') return {fx: {mood: .06, regard: 2, drill: 1}, luck: 1, text: 'They give {hero} the big ram at {place}, for the fun of it. The two look at each other. The ram sits down. Nobody at Ramsfold has ever seen the ram sit down.'};
      if (h.cls === 'rogue') return {fx: {mood: .05, regard: 2, drill: 1}, luck: 1, text: '{hero} has the fleece off a ewe at {place} in one piece, and the ewe is some way down the lane before she notices.'};
      return {fx: {mood: .04, regard: 2, drill: 1}, luck: 1, text: pick(r, [
        '{hero} clips eleven at {place}. The shearer next along clips ninety, and says that eleven is a good number, and that he remembers his own eleven.',
        '{hero} stands in the wash at {place} up to the waist all morning handing sheep along, and is thanked by none of them.',
        '{hero} holds the gate at {place} and does the counting, which is done here in very old numbers that nobody can spell. It comes out right. There is some disappointment.'])}; }},
  {...CLIP, sig: 'rf-fold-watch', act: 'foldwatch', name: 'The lambing fold', title: 'sitting up in the lambing fold',
    what: 'The ewes of the Downs drop their lambs when it suits them, which is after midnight and in the wet. Somebody sits up in the fold at Ramsfold with a lantern, a bottle and a dry sack, all the year round.',
    forWhat: 'Spirits up and strain let out; the village\'s regard, and friends closer.',
    perf: ['sit', 'warm', 'sitting up in the lambing fold', 'on the way to the lambing fold', ['px_lambfold'], {out: true}],
    when: 'night', h: [2, 3], need: {rest: .5, mates: .5}, trait: {generous: .5, loyal: .4, cautious: .1}, say: ['Two! There\'s two!', 'Give me the sack.', 'There. Breathe.', 'Nobody told me about this part.'],
    ok: late, prize: 'pz_lambbottle', how: 'Of a night, once a night for each hero, a hurt one too.', epi: ['Lamb-Warmer', 'of the Night Fold'],
    out: (g, L, name, place, H, r) => ({fx: {mood: .06, stress: .05, regard: 2}, luck: 1, text: pick(r, [
      'The third lamb of the night at {place} does not breathe, and {hero} rubs it with a sack, and goes on rubbing. The shepherd has already looked away when it sneezes.',
      '{hero} spends the small hours in the fold at {place} with a lamb inside each side of a coat. In the morning they will not get out, and it is a long way to breakfast.',
      'A ewe at {place} will have nothing to do with her second lamb until {hero} has explained the matter to her, at some length, and mostly by standing in the doorway.'])})},
  {...BELL, sig: 'bw-tuning', act: 'belltune', name: 'The tuning of the bells', title: 'tuning the flock bells',
    what: 'A shepherd in a mist knows the flock by its bells, so no two flocks may sound alike, and every bell is filed by hand until it agrees with its fellows. Two shepherds claim the same note. It has been eleven years.',
    forWhat: 'Spirits up, a little hard work and the town\'s regard. Every day given brings the town nearer to a new note, and the two shepherds nearer to speaking.',
    perf: ['at', 'tap', 'tuning the flock bells', 'on the way to the bell frame', ['px_bellframe'], {out: true}],
    when: 'day', h: [2, 3], need: {train: .4, mates: .6}, trait: {curious: .5, loyal: .2, generous: .2, lazy: -.2}, say: ['That one\'s flat.', 'Again. Listen.', 'File, not hammer!', 'Is that ours or theirs?'],
    ok: c => c.hr >= 7 && c.hr < 18, prize: 'pz_flockbell', how: 'By day, once a day for each hero, a hurt one too. A bard has the ear for it, and a quick hand helps.', epi: ['Bell-Filer', 'of the True Note'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, F = flockToday(g), P = PU(g).bells || (PU(g).bells = {n: 0}), was = bellsOf(g), ear = h.cls === 'bard' || statsOf(h).dex >= usualAt(h.lv || h.level || 1)*1.1, fx = {mood: .04, regard: 2, drill: 1};
      if (!was.done){ P.n = was.n + (ear ? 2 : 1); if (bellsOf(g).done) return {fx: {mood: .1, regard: 5, xp: .003}, luck: 1, done: ['Hester Dunnock and Amos Pell of the Downs are speaking again. Bellwether has cast Pell\'s flock a note of its own.'],
        text: 'The new bell comes out of the sand at {place} and {hero} strikes it once. It is nobody\'s note. Amos Pell listens until it has quite stopped, and then goes across the yard to tell Hester Dunnock that she may keep hers. She says she always meant to.'}; }
      if (h.cls === 'bard') return {fx, luck: 1, text: `{hero} has ${F[0]} flock's whole string in tune by noon at {place}, and then in a different tune, and is asked to put it back.`};
      if (ear) return {fx, luck: 1, text: `{hero} takes a hair off the lip of one bell at {place} and all of ${F[0]} flock's string rings with it. ${F[1]} says nothing, and pays for the pie.`};
      return {fx, luck: 1, text: pick(r, [
        `{hero} files a bell at {place} until it is ${F[2]}, and then a little more, to be sure. It is now somebody else's. They hang it with the somebody else's.`,
        `${F[1]} brings ${F[0]} flock's bells to {place} and makes {hero} ring each one with eyes shut. Twenty-three are right. The twenty-fourth is the dinner bell.`,
        '{hero} tunes bells all morning at {place} and hears them all afternoon. So does the dog.'])}; }},
  {...BELL, sig: 'bw-late-home', act: 'latehome', name: 'Late home', title: 'listening the flocks home',
    what: 'At dusk every flock on the Downs is turned for home, and at Bellwether they stand at the great horn and count them in by ear. When a note is missing, somebody takes a lantern and goes.',
    forWhat: 'The regard of the town, and of the place whose flock was out; strain let out on a night when all are home.',
    perf: ['stand', 'look', 'listening at the great horn', 'on the way to the listening horn', ['px_earhorn'], {out: true}],
    when: 'night', h: [2, 3], need: {rest: .5, mates: .5}, trait: {vigilant: .6, loyal: .3, generous: .2, cautious: .1}, say: ['There. That\'s Yarrow\'s.', 'One short.', 'Shh. All of you.', 'Give me the lantern.'],
    ok: late, prize: 'pz_hornmouth', how: 'Of a night, once a night for each hero. One who is mending a wound listens and does not go out.', epi: ['Late-Finder', 'of the Listening Hill'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, F = flockLate(g), W = PU(g).lateHome || (PU(g).lateHome = {}), d = dayOf(g);
      if (!F || W.day === d) return {fx: {mood: .04, stress: .07, regard: 1}, luck: 1, text: pick(r, [
        '{hero} counts seven notes in at {place}, each a long way off and then not so far, and then doors. Nobody is late. It is a very good sound.',
        'All the flocks are home at {place} before the first star. {hero} stays at the horn a while longer, listening to nothing at all, which goes on for miles.',
        '{hero} hears an eighth flock through the horn at {place}, faint and very old. The listener says yes, that one is always out, and to leave the gate.'])};
      if (h.injuredUntil > (g.clock || 0)) return {fx: {mood: .04, stress: .04, regard: 2}, luck: 1, text: `{hero} hears at {place} that ${F[0]} flock has not come in, and which side of the hill it is on. A shepherd goes with the lantern, and is told left, and left again.`};
      W.day = d; W.n = (W.n | 0) + 1; return {fx: {mood: .06, regard: 2, xp: .002, regardAt: [F[3], 1]}, luck: 1, done: [`${F[1]} and ${F[0]} flock were late home on the Downs. ${name} went out from Bellwether with a lantern and brought them in.`], text: pick(r, [
        `There is one note short at {place}. {hero} takes the lantern and finds ${F[1]} three miles off with a cart wheel in one hand, ${F[0]} flock sitting round in a ring as if it were a play.`,
        `{hero} walks out from {place} towards the only bell still moving and finds ${F[0]} flock in a hollow, all well, and ${F[1]} asleep in the middle of them, warm as a loaf. Nobody will hear of it from {hero}.`,
        `${F[0]} flock is out in a white mist past {place}. {hero} stands still and rings the right bell, and after a time they come to it one behind another, with ${F[1]} last, holding the last one's tail.`])}; }},
  {...BELL, sig: 'bw-flock-fair', act: 'flockfair', feast: 'flockfair', name: 'The Flock Fair', title: 'at the Flock Fair',
    what: 'Once a month every flock on the Downs comes down to Bellwether to be looked over: seven flocks and seven shepherds in one yard, hurdles to the end of the street, and one ram the best on the hills until next time.',
    forWhat: 'High spirits, bread and cider, a little hard work, and the regard of Bellwether and of wherever the best flock comes from.',
    perf: ['stand', 'look', 'looking the flocks over at the Flock Fair', 'on the way to the Flock Fair', ['px_bellframe'], {out: true}],
    when: 'day', h: [2, 4], need: {fun: 1.2, mates: .6}, trait: {cheerful: .5, curious: .3, greedy: .2, grim: -.2}, say: ['Mind your knees!', 'Look at the back on that one.', 'Seven flocks and one gate.', 'Who let him out?', 'Sold, to the man underneath.'],
    ok: c => c.hr >= 8 && c.hr < 18, prize: 'pz_fairrosette', how: 'On the day of the fair, once for each hero, a hurt one too. The strong are wanted at the hurdles and the quick at the gate.', epi: ['Ram-Holder', 'of the Seven Flocks'],
    out: (g, L, name, place, H, r) => { const h = g.heroes[name] || {}, B = fairBest(g), S = statsOf(h), base = usualAt(h.lv || h.level || 1), hurt = h.injuredUntil > (g.clock || 0), fx = {mood: .08, stress: .06, regard: 2, regardAt: [B[3], 1]};
      if (hurt) return {fx, luck: 1, text: pick(r, [`{hero} is given a straw bale and a hat at {place} and asked to judge the lambs, on the ground that nobody can argue with somebody in a bandage. Everybody does.`,
        `{hero} sits out the crush at the Flock Fair with a mug of cider and is leaned on, for most of an hour, by a sheep.`])};
      if (S.str >= base*1.1) return {fx: Object.assign(fx, {drill: 1}), luck: 1, text: pick(r, [`${B[1]}'s ram will not stand for the judges at {place} until {hero} holds it, which takes both arms and some conversation. It is best in show. {hero} is given a very small share of the ribbon.`,
        `The hurdles go over at {place} and {hero} is left holding up one whole side of the Flock Fair. ${B[1]} brings a mug across, and holds it for them.`])};
      if (S.dex >= base*1.1) return {fx: Object.assign(fx, {xp: .002}), luck: 1, text: pick(r, [`A gate is left on the latch at {place} and three flocks become one flock. {hero} is over the hurdles and has the lane shut before the last bell has gone by. It is evening before anybody owns anything again.`,
        `{hero} takes the ewe race at the Flock Fair, which is to keep up with a ewe. ${B[1]} says that nobody has done it in forty years, and looks at the ewe.`])};
      return {fx, luck: 1, text: pick(r, [`${B[0].replace(/^the/, 'The')} flock is best in show at {place} this month. {hero} had picked it, by the ears, and does not mention that they had also picked two others.`,
        `{hero} walks the pens at {place} with ${B[1]}, who has a word for every sheep in the yard and only some of them kind.`,
        `{hero} buys a fleece at the Flock Fair, carries it round all day, and is twice offered hay.`])}; }}
];
export const DOWNS_SIGS = DOWNS_ROWS.map(S => ({...S, out: settling(S.act, S.out)}));

export const DOWNS_PRIZES = [
  ['pz_raceplate', 'A worn racing plate', 'prizes', 'chalkminster', ['turfrace'], 'ring', ['#a8a8b0', '#6a5a4a'], 'A runner\'s light shoe, worn as thin as a coin. The town nails them over its doors. This one was given instead.'],
  ['pz_bucketseat', 'The goat\'s collar', 'prizes', 'chalkminster', ['runnersnight'], 'bell', ['#b08a4a', '#5a3a24'], 'A leather collar with a small bell. The goat has been given a better one, and still looks at this one.'],
  ['pz_chalkfinger', 'A flint out of the figure', 'prizes', 'dewpond', ['scour'], 'stone', ['#e8e4d8', '#4a4e58'], 'White outside and black within, from the edge of the figure on the hill. Whoever first cut it stopped here to sharpen something.'],
  ['pz_pondcup', 'The pond-keeper\'s second cup', 'prizes', 'dewpond', ['pondnight'], 'charm', ['#8aa0a8', '#c8b890'], 'There are always two cups by the pond, in case. This is the one that was in case.'],
  ['pz_tallystick', 'A tally stick with one notch too many', 'prizes', 'sarsencross', ['stonecount'], 'cord', ['#a07848', '#e0d0a8'], 'A hazel stick cut with a count of the stones. Count the notches. Now count them again.'],
  ['pz_ringlantern', 'A lantern handle', 'prizes', 'sarsencross', ['stonewatch'], 'ring', ['#6a6a74', '#c89a4a'], 'An iron handle, a good deal chewed. It has been returned by a badger.'],
  ['pz_shearcomb', 'Somebody\'s grandfather\'s shears', 'prizes', 'ramsfold', ['clip'], 'nail', ['#9a9aa4', '#7a5a34'], 'A pair of shears no longer than a hand, ground away by sixty summers. They still cut better than yours.'],
  ['pz_lambbottle', 'A lamb\'s bottle', 'prizes', 'ramsfold', ['foldwatch'], 'charm', ['#d8d0b8', '#6a4a30'], 'A horn with a leather teat, bitten nearly through by something that is now a very large ram.'],
  ['pz_flockbell', 'A bell that belongs to nobody', 'prizes', 'bellwether', ['belltune'], 'bell', ['#c89a4a', '#7a4a24'], 'It was filed a hair too far, and is no flock\'s note now. It has a pleasant sound. Sheep look up at it and then away.'],
  ['pz_hornmouth', 'The mouthpiece of a listening horn', 'prizes', 'bellwether', ['latehome'], 'charm', ['#8a5a34', '#d8b870'], 'Worn to the shape of a great many ears. Hold it up on a still night and it is mostly grass.'],
  ['pz_fairrosette', 'A rosette with a bite out of it', 'prizes', 'bellwether', ['flockfair'], 'charm', ['#c8483c', '#f0e4c8'], 'Best in show at the Flock Fair. The winner ate a good part of it before it could be pinned on.']];
export const DOWNS_PRIZE_HOW = {pz_raceplate: 'Given now and then by the clerk of the scales at Chalkminster to a hero who rides well in the turf races.', pz_bucketseat: 'Given now and then by the grooms of Chalkminster to a hero who sits up with the runners.',
  pz_chalkfinger: 'Given now and then by the scourers of Dewpond to a hero who helps clean the figure on the hill.', pz_pondcup: 'Given now and then by the pond-keeper of Dewpond to a hero who sits up to watch it fill.',
  pz_tallystick: 'Given now and then by the tally-keeper of Sarsen Cross to a hero who counts the stones.', pz_ringlantern: 'Given now and then by the tally-keeper of Sarsen Cross to a hero who stands the stone watch.',
  pz_shearcomb: 'Given now and then by the shearers of Ramsfold to a hero who helps at the clip.', pz_lambbottle: 'Given now and then by the shepherds of Ramsfold to a hero who sits up in the lambing fold.',
  pz_flockbell: 'Given now and then by the bell-tuners of Bellwether to a hero who helps tune the flock bells.', pz_hornmouth: 'Given now and then by the listeners of Bellwether to a hero who listens the flocks home.', pz_fairrosette: 'Given now and then by the shepherds to a hero who lends a hand at the Flock Fair in Bellwether.'};

/* what the five buildings' sheets say besides (sim/newplaces.js newLines) */
export function downsLines(g, svc){ const R = (g.realm && g.realm.pu) || {}, out = [];
  if (svc === 'weighhouse'){ const C = raceCard(g), W = R.racewins || []; out.push({text: `Today the turf is ${C.soft ? 'soft' : 'firm'}. Running: ${C.field.map(q => q.name).slice(0, -1).join(', ')} and ${C.field[C.field.length - 1].name}.`, col: 'faint', tip: 'sig:cm-turf-races'});
    out.push({text: W.length ? `On the wall from the guild: ${W.length > 1 ? W.slice(-8, -1).join(', ') + ' and ' + W[W.length - 1] : W[0]}.` : 'Nobody of the guild is on the wall yet.', col: W.length ? 'gold' : 'faint', tip: 'sig:cm-turf-races'}); }
  if (svc === 'scourhouse'){ const B = scourOf(g); out.push({text: B.full ? 'The figure on the hill is clean from end to end. It is a hare.' : B.n > 1 ? `The figure on the hill is coming back: ${B.n} days given by the Company.` : B.n ? 'The figure on the hill is coming back: one day given by the Company.' : 'The figure on the hill is nearly all under grass.', col: B.n ? 'gold' : 'faint', tip: 'sig:dp-scouring'}); }
  if (svc === 'tallyhouse' && R.stones && R.stones.until >= dayOf(g)) out.push({text: 'The stones are watched: the roads of the Downs hold fewer surprises for now.', col: 'gold', tip: 'sig:sx-stone-watch'});
  if (svc === 'bellshop'){ const B = bellsOf(g), F = flockToday(g); out.push({text: `On the frame today: ${F[0]} flock, ${F[1]}.`, col: 'faint', tip: 'sig:bw-tuning'});
    out.push({text: B.done ? 'Hester Dunnock and Amos Pell are speaking. Each flock has its own note.' : B.n ? 'A new note is being made for Amos Pell. He says that he will know it when he hears it.' : 'Hester Dunnock and Amos Pell both say the low note is theirs. They are not speaking.', col: B.n ? 'gold' : 'faint', tip: 'sig:bw-tuning'});
    { const F = fairBest(g); out.push({text: `Best in show at the Flock Fair this month: ${F[0]} flock, ${F[1]}.`, col: 'faint', tip: 'feast:flockfair'}); } }
  for (const Q of QUARRELS) if (Q.svc.includes(svc)){ const q = quarrelOf(g, Q); out.push({text: Q[q.k], col: q.n ? 'gold' : 'faint', tip: DOWNS_ROWS.find(S => S.bld === svc).sig}); }
  return out; }

/* Life in the Guild Quarter (iq-m5-168, the user, 8 Nov: "NPCs can wander around the guild compound and naturally like
   live life do stuff that needs to be done but also just live. we should have normal stuff for our staff to do as they
   wish."). The day of everyone at home in the Quarter, as the hall view draws it (view/hallmap.js): the staff, the
   household, the Steward, the gate wardens on their watches, a trainer staying the week, the guards off duty and the
   heroes at home. Each has a day by their work: asleep at night in a bed (or, past the beds, up the lodge's stair to its
   loft; at the old seat in ruins rolled in a blanket by the fire), up and washed, the meals together at set times (the
   guild in the great hall, the household at the kitchen's table; at the ruin round the campfire), work by their trade
   in the hours it needs, and free time as each likes it by their temperament (sim/voices.js voiceFor): a walk round the
   lanes and greens, a game of cards, a pipe on a bench, fishing at the pond, a chat in twos and threes, a book, the hens
   or the dog, the training field watched, a drink in the tavern room, a seat by the fire, a quiet prayer. Every
   boundary of the day is a little different for each person and each day (never everyone at once), the free time
   varies day to day, the weather sends it indoors, and the rooms built (and the rank) decide what there is to do.

   View only: it reads the guild and a hash of a person's id and the day; nothing reaches the sim. No DOM. */
import { voiceFor } from '../sim/voices.js';
import { bedPlan, SLEEP_IN } from '../sim/beds.js';      // who sleeps where, the sim's own plan (12 Dec)

export const QDAY = {
  jitter: .35,      // hours either way each boundary of a person's day moves, by the person and the day
  late: 1.2,        /* a person's own hours (iq-m5-435): the lark's or the owl's bedtime this many hours from the usual, the same every day (never past midnight, where one day's plan gives way to the next) */
  rise: 2.1,       /* and their rising, with it: the lark up early, the owl late, each with a night's sleep (wider since 437: ten of forty were up within ten seconds) */
  drift: .15,       /* hours either way bedtime and rising move from one day to the next: a habit, near enough */
  walkH: 1.5/1.6/75,        /* hours of the Quarter's day to walk one cell (view/hallmap.js tick: 1.6 cells a second, 75 of the clock's seconds an hour, the clock at 1.5) */
  mealJitter: .55,  /* a meal's start, each their own: they drift in over an hour or so and set off at their own times, never all at once
                       (the user, 29 Nov: "breakfast should be naturally spaced"; it was .28, held to a third of the short waking block) */
  mealRoom: 3.3,    /* how far into the blocks either side a meal's start may move (a share of the shorter one's third) */
  least: .12,       /* hours every block of a day keeps, however its boundaries move */
  pick: [80, 170],  // seconds a free-time pick lasts before another is chosen (the free block goes on)
  stint: 3,      // a task at work lasts this much longer than it once did between walks (iq-m5-168: a stint, never a dash)
  windUp: 10,       /* seconds at most a person finishes what they are at when their day turns (a meal called, the meal over, morning): each their own, so they set off at their own times */
  spare: [30, 70],  /* seconds a spare while at work lasts (nothing pressing: their own time a while, then a look for work again), never a whole afternoon */
  rainOut: 2        // a day's rain at this strength or more (sim/realm.js weatherAt sev; a storm always) keeps free time indoors
};

/* the day's shape by kind of person: [from, to, phase, tag]; hours of the day, a block may run past midnight */
const SLEEP = 'sleep', WAKE = 'wake', MEAL = 'meal', WORK = 'work', FREE = 'free';
export const DAYS = {
  hero:    [[22.5, 6.5, SLEEP], [6.5, 7, WAKE], [7, 7.75, MEAL, 'breakfast'], [7.75, 12.2, WORK], [12.2, 13.2, MEAL, 'lunch'], [13.2, 15.5, WORK], [15.5, 18.5, FREE], [18.5, 19.5, MEAL, 'dinner'], [19.5, 22.5, FREE]],
  staff:   [[21.25, 6, SLEEP], [6, 6.6, WAKE], [6.6, 7, WORK], [7, 7.75, MEAL, 'breakfast'], [7.75, 12.2, WORK], [12.2, 13.2, MEAL, 'lunch'], [13.2, 17, WORK], [17, 18.5, FREE], [18.5, 19.5, MEAL, 'dinner'], [19.5, 21.25, FREE]],      /* (to bed a little earlier now the walk is to the guest house or the lodge, so the Quarter is never all on the move at once, iq-m5-338b) */
  // the cook's day turns on the others' meals: at the hearth before each and serving through it, eating after
  cook:    [[21.5, 5.5, SLEEP], [5.5, 6, WAKE], [6, 13, WORK], [13, 13.7, MEAL, 'lunch'], [13.7, 16.3, FREE], [16.3, 19.5, WORK], [19.5, 20.2, MEAL, 'dinner'], [20.2, 21.5, FREE]],
  // the household: up first (the novices and grooms earliest), a short break in the afternoon, the evening their own
  early:   [[21.5, 5.5, SLEEP], [5.5, 6, WAKE], [6, 7, WORK], [7, 7.75, MEAL, 'breakfast'], [7.75, 12.2, WORK], [12.2, 13.2, MEAL, 'lunch'], [13.2, 15, WORK], [15, 15.8, FREE], [15.8, 18.5, WORK], [18.5, 19.5, MEAL, 'dinner'], [19.5, 21.5, FREE]],
  helper:  [[21.75, 6, SLEEP], [6, 6.5, WAKE], [6.5, 7, WORK], [7, 7.75, MEAL, 'breakfast'], [7.75, 12.2, WORK], [12.2, 13.2, MEAL, 'lunch'], [13.2, 15.3, WORK], [15.3, 16.1, FREE], [16.1, 18.5, WORK], [18.5, 19.5, MEAL, 'dinner'], [19.5, 21.75, FREE]],
  // the gate wardens keep the gate in two watches, day and night (the user, 28 Nov: "where are the guards! they are all
  // asleep!!?"): the day warden from dawn to dusk, covering the night warden's dinner; the night warden from dusk through
  // to breakfast at the shut gate, asleep through the morning
  warden1: [[21, 5, SLEEP], [5, 5.5, WAKE], [5.5, 6.2, MEAL, 'breakfast'], [6.2, 12.2, WORK], [12.2, 13.2, MEAL, 'lunch'], [13.2, 18.5, WORK], [18.5, 19.5, MEAL, 'dinner'], [19.5, 20.2, WORK], [20.2, 21, FREE]],
  // the Master Emeritus and Jasmine (iq-m5-321): an old master's easy day, the meals with the guild at the high table; Jovane a
  // toddler's: to bed early, a nap after lunch, the rest of her waking day at play
  family:  [[22, 6.75, SLEEP], [6.75, 7.25, WAKE], [7.25, 8, MEAL, 'breakfast'], [8, 11.8, WORK], [11.8, 13.2, MEAL, 'lunch'], [13.2, 16, WORK], [16, 18.1, FREE], [18.1, 19.5, MEAL, 'dinner'], [19.5, 22, FREE]],
  child:   [[19.75, 7, SLEEP], [7, 7.25, WAKE], [7.25, 8, MEAL, 'breakfast'], [8, 11.8, WORK], [11.8, 13.2, MEAL, 'lunch'], [13.2, 15.6, SLEEP], [15.6, 18.1, FREE], [18.1, 19.4, MEAL, 'dinner'], [19.4, 19.75, FREE]],
  warden2: [[7.75, 14.5, SLEEP], [14.5, 15, WAKE], [15, 18, FREE], [18, 19.5, WORK], [19.5, 20.2, MEAL, 'dinner'], [20.2, 7, WORK], [7, 7.75, MEAL, 'breakfast']]
};
/* which day a person has */
const EARLY = new Set(['novice', 'groom', 'porter']);
export function dayKind(w, h){ const st = w.staff;
  if (!st) return 'hero';
  if (st.hh) return st.hh === 'cook' ? 'cook' : EARLY.has(st.hh) ? 'early' : 'helper';
  if (st.fam === 'alastair' || st.fam === 'jasmine') return 'family'; if (st.fam === 'jovane') return 'child';      // (iq-m5-321)
  if (st.id === 's_cook') return 'cook'; if (st.id === 's_ward1') return 'warden1'; if (st.id === 's_ward2') return 'warden2';
  return 'staff'; }

/* a small hash: the same person on the same day gets the same day */
const hsh = (s, a, b) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (a | 0), 2654435761) ^ Math.imul((b | 0) + 7, 40503); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const wrap = h => ((h % 24) + 24) % 24;
const lenOf = (a, b) => wrap(b - a) || 24;

/* each person's own hours (iq-m5-435; the user, 14 Dec: "people shouldn't all move at once"): -1 the first up and the
   first to bed, 1 the last, the same every day of their life; from who they are and a little from their temperament */
const OWL = {devout: -.3, eager: -.3, stoic: -.15, grand: -.1, sly: .3, poetic: .25, fierce: .2, cheerful: .15};
export const ownHour = (id, voice) => (hsh(String(id), 0, 777)*2 - 1)*.7 + (OWL[voice] || (hsh(String(id), 0, 778)*2 - 1)*.3);
/* how far it moves a kind's bedtime and rising: the heroes' all of it, those with work waiting less, the watches and a child none */
const OWN = {hero: 1, family: .2, helper: .4, staff: .45, cook: .2, early: .3};

/* a person's day: the blocks with their own minutes on this day; a hero on rest (or off duty from the vault) has their
   working hours free; now and then a helper works on through the afternoon break, or takes a longer one */
export function dayPlan(id, kind, day, o){
  const T = DAYS[kind] || DAYS.staff, n = T.length, sh = new Array(n);
  for (let i = 0; i < n; i++){ const prev = T[(i + n - 1) % n], cur = T[i], room = Math.min(lenOf(prev[0], prev[1]), lenOf(cur[0], cur[1]))/3;
    const J = cur[2] === MEAL ? Math.min(QDAY.mealJitter, room*QDAY.mealRoom) : Math.min(QDAY.jitter, room*1.4); sh[i] = (hsh(String(id), day, i) - .5)*2*J; }
  /* bed and rising by their own hours, the morning after moving with it (iq-m5-435): the lark has a while to themselves
     before the meal, the owl comes late to it */
  const own = (OWN[kind] || 0)*ownHour(id, o && o.voice), d = i => (hsh(String(id), day, i) - .5)*2*QDAY.drift; if (own){ sh[0] = own*QDAY.late + d(0); sh[1] = own*QDAY.rise + d(1); if (own > 0){ sh[2] += own*.75; sh[3] += own*.6; } }
  for (let i = 0; i < n; i++){ const pl = lenOf(T[(i + n - 1) % n][0], T[(i + n - 1) % n][1]), cl = lenOf(T[i][0], T[i][1]), sp = sh[(i + n - 1) % n], sn = sh[(i + 1) % n];
    sh[i] = Math.max(sp - pl + QDAY.least, Math.min(sn + cl - QDAY.least, sh[i])); }      /* (every block keeps a little of itself, however its boundaries move: iq-m5-342) */      // (sat down to a meal at about the same time; up from it each in their own time)
  const out = []; for (let i = 0; i < n; i++){ const [a, b, ph, tag] = T[i]; let p = ph;
    if (p === WORK && o && o.free) p = FREE;
    if (p === FREE && kind !== 'hero' && lenOf(a, b) < 1 && hsh(String(id), day, 90 + i) < .2) p = WORK;      // (worked on through the break today)
    out.push({from: wrap(a + sh[i]), to: wrap(b + sh[(i + 1) % n]), phase: p, tag: tag || null, i}); }
  /* up long before the meal: washed, then their own time till it */
  const W = out[1]; if (own && W && W.phase === WAKE && lenOf(W.from, W.to) > .8){ const m = wrap(W.from + .5); out.splice(2, 0, {from: m, to: W.to, phase: FREE, tag: null, i: 1.5}); W.to = m; }
  return out; }
export function phaseAt(plan, hr){ const h = wrap(hr); for (const B of plan){ const inB = B.from <= B.to ? h >= B.from && h < B.to : h >= B.from || h < B.to; if (inB) return B; } return plan[0]; }
/* the block they are in with the walk to bed reckoned in (iq-m5-435; it had been 1 in the morning before most lay down):
   once bedtime is no further off than the walk of so many cells, it is time to go; gone, they are not turned back */
export function phaseGoing(plan, hr, cells, going){ const B = phaseAt(plan, hr); if (B.phase === SLEEP || B.phase === MEAL) return B;
  const N = phaseAt(plan, hr + Math.min(1.5, going ? 1.5 : cells*QDAY.walkH)); return N.phase === SLEEP ? N : B; }

/* free time: each kind with where it happens (rooms the view looks in), whether it is out of doors, what it needs built
   or present, and the words the card says. weights by temperament (the voice) */
export const FREE_KINDS = {
  walk:  {out: true, words: 'Out for a walk round the lanes and greens.'},
  game:  {words: 'At a game of cards'},
  pipe:  {words: 'A pipe on a bench'},
  fish:  {out: true, needs: 'pond', words: 'Fishing at the pond.'},
  chat:  {words: 'Chatting'},
  read:  {words: 'Reading'},
  hens:  {out: true, needs: 'coop', words: 'Feeding the hens by their coop.'},
  dog:   {needs: 'dog', words: 'Making a fuss of the dog.'},
  horses: {out: true, needs: 'paddock', words: 'Leaning on the paddock rail, watching the horses.'},
  watch: {out: true, needs: 'yard', words: 'Watching the training in the field.'},
  drink: {words: 'A drink'},
  fire:  {words: 'Sitting by the fire'},
  pray:  {needs: 'chapel', words: 'A quiet prayer in the chapel.'}
};
export const FREE_LIST = Object.keys(FREE_KINDS);
/* what each temperament likes to do with its own time (sim/voices.js's twelve voices and Brynja's own): every kind is
   open to everyone; these only lean the choice */
export const LEAN = {
  gruff:    {pipe: 3, drink: 3, fire: 2, horses: 1.5},  dry:      {read: 3, game: 2, pipe: 2},
  grand:    {read: 3, walk: 2, chat: 1.5},                warm:     {chat: 3, hens: 2.5, dog: 2.5, fire: 1.5},
  eager:    {watch: 3, walk: 2, game: 2, dog: 1.5},       nervous:  {read: 2.5, pray: 2, fire: 2, hens: 1.5},
  blunt:    {drink: 2.5, watch: 2, pipe: 1.5},            poetic:   {walk: 3, read: 2, fish: 2.5},
  devout:   {pray: 3, read: 2, walk: 1.5},                sly:      {game: 3.5, drink: 2, chat: 1.5},
  cheerful: {chat: 3, game: 2, drink: 2, dog: 1.5},       stoic:    {fish: 3, pipe: 2, walk: 2},
  fierce:   {drink: 3, watch: 2.5, game: 2}};

/* the free kind for this pick: by the temperament, what there is (ctx.has), the weather (ctx.wet: 0 dry, 1 a drizzle, 2
   indoors), the evening (outdoors less after dark), never the same as the pick before; seeded by the person, the day
   and the pick, so a person's afternoon differs from one day to the next */
export function pickFree(id, who, day, k, ctx){
  const v = voiceFor(who), L = LEAN[v] || {}, dark = ctx.hr >= 20.5 || ctx.hr < 6, C = [];
  for (const kind of FREE_LIST){ const F = FREE_KINDS[kind]; if (F.needs && !ctx.has[F.needs]) continue; if (kind === 'drink' && !ctx.has.tavern && !ctx.has.kegs) continue;
    if (kind === 'read' && !ctx.has.archive && !ctx.has.bench) continue; if (kind === 'game' && !ctx.has.table) continue;
    let wgt = L[kind] || 1; if (F.out){ if (ctx.wet >= 2) continue; if (ctx.wet === 1) wgt *= .35; if (dark) wgt *= .25; }
    if (dark && (kind === 'fire' || kind === 'drink' || kind === 'game')) wgt *= 1.6;
    if (ctx.cold && kind === 'fire') wgt *= 1.8;
    if (ctx.hr >= 6 && ctx.hr < 12 && (kind === 'drink' || kind === 'game' || kind === 'fire' && !ctx.cold)) wgt *= .3;      /* (ale, cards and sitting by the hearth keep till after noon for most, 437) */
    if (kind === ctx.last) wgt *= .08; C.push([kind, wgt]); }
  if (!C.length) return 'chat';
  let r = hsh(String(id), day, 200 + k)*C.reduce((a, q) => a + q[1], 0); for (const [kind, wgt] of C){ if ((r -= wgt) < 0) return kind; } return C[C.length - 1][0]; }

/* the words the tap card and the follow card say for someone of the Quarter (from their job; on the way there: where to) */
const MEAL_WORD = {breakfast: 'breakfast', lunch: 'lunch', dinner: 'dinner'};      /* (the midday meal is lunch, the evening's dinner: the user, iq-m5-324a) */
const ROOM_NAME = {quarters: 'the Master Emeritus\'s house', emgarden: 'the Master Emeritus\'s garden', great: 'the great hall', tavern: 'the tavern room', archive: 'the archive', court: 'the square', garden: 'the kitchen garden', orchard: 'the orchard', chapel: 'the chapel', lodge: 'the lodge', barracks: 'the barracks', yard: 'the training field', pond: 'the pond', gate: 'the gate', guest: 'the guest house', staffhouse: 'the staff house', counting: 'the Counting House', gatelodge: 'the gate lodge', trophy: 'the trophy hall', paddock: 'the paddock', stables: 'the stables', infirmary: 'the infirmary', forge: 'the forge', vault: 'the treasure room', maproom: 'the Map Room', armoury: 'the armoury', bunkhouse: 'the Bunkhouse', dormer: 'the Dormer House', captains: 'Captains\' Row', longbarracks: 'the Long Barracks', keep: 'the Garrison Keep', mess: 'the mess hall', muster: 'the muster field', ward: 'the Garrison Ward'};
export const roomName = id => ROOM_NAME[id] || 'the Quarter';
export function mealWords(tag, room, ruin){ const m = MEAL_WORD[tag] || 'a meal'; return ruin ? `At ${m} round the campfire.` : `At ${m} in ${roomName(room)}.`; }
export function freeWords(kind, room, mates){ const F = FREE_KINDS[kind]; if (!F) return 'Their own time.';
  const at = room ? ` in ${roomName(room)}` : '';
  if (kind === 'game') return `At a game of cards${at}.`;
  if (kind === 'pipe') return `A pipe on a bench${at}.`;
  if (kind === 'read') return room === 'archive' ? 'Reading in the archive.' : `A book on a bench${at}.`;
  if (kind === 'drink') return `A drink${room ? ` in ${roomName(room)}` : ''}.`;
  if (kind === 'fire') return room === 'campfire' ? 'Sitting by the campfire.' : `Sitting by the fire${at}.`;
  if (kind === 'chat') return mates && mates.length ? `Chatting with ${mates.length === 1 ? mates[0] : mates.slice(0, -1).join(', ') + ' and ' + mates[mates.length - 1]}${at}.` : `Passing the time of day${at}, looking about for company.`;
  return F.words; }
/* the words for the work they do at a piece of furniture, by its pose (src/world/uses.js) and, where it says more, its kind */
const POSE_WORDS = {crank: 'Drawing water at the well.', chop: 'Splitting logs for the fires.', wipe: 'Wiping down the tables.', sort: 'Sorting the shelves.', wash: 'Washing up at the basin.',
  rummage: 'Going through the stores.', lift: 'Stacking the stores.', tap: 'Drawing ale at the kegs.', grind: 'Putting an edge on a blade at the grindstone.', scatter: 'Feeding the hens.', pump: 'Working the bellows.',
  stir: 'At the hearth, stirring the pot.', hang: 'Hanging things up.', read: 'At the books.', browse: 'Looking things over.', kneel: 'Weeding the beds on hands and knees.', leanon: 'Leaning on the rail.',
  pray: 'At prayer.', point: 'Tracing a road on the globe.', hold: 'Lighting the candles.', mend: 'Mending.', pry: 'At the anvil.', bow: 'Head bowed.', warm: 'Warming their hands.'};
const TYPE_WORDS = {f_well: 'Drawing water at the well.', well: 'Drawing water at the well.', beehives: 'Tending the beehives.', f_hay: 'Forking hay into the rack.', haystack: 'Forking down hay.', trough: 'Filling the trough.',
  flowerbed: 'Weeding the flower beds.', planter: 'Watering the planters.', f_planter: 'Watering the planters.', washstand: 'Washing at the washstand.', f_bookcase_l: 'Taking down a book.', f_bookcase_r: 'Taking down a book.',
  f_maptable: 'Poring over the maps.', f_desk: 'At the ledgers.', f_lectern: 'Reading at the lectern.', curio_cabinet: 'Turning a curio in the light.', dresser: 'Setting out the plates and jugs.',
  f_table: 'Laying the tables.', longtable: 'Laying the long table.', counter: 'Wiping down the counter.', cookpot: 'Stirring the pot.', f_hearth: 'Making up the fire.', f_candelabra: 'Lighting the candles.',
  gearchest: 'Going through the kit chest.', strongbox: 'Counting coin into the strongbox.', grindstone: 'Putting an edge on a blade at the grindstone.', f_woodpile: 'Fetching an armful of wood.', firewood: 'Splitting kindling.', woodstack: 'Splitting logs for the fires.',
  hitchrail: 'At the hitching rail.', f_bucket: 'Fetching water in a bucket.', f_basin: 'Wringing out cloths at the basin.', f_bandages: 'Rolling bandages.', f_apothecary: 'Mixing a draught.', f_towels: 'Folding warm towels.',
  f_tub: 'Pouring hot water into the tub.', f_stove: 'Feeding the stove.', f_kegs: 'Drawing ale at the kegs.', iforge: 'Working the bellows.', quench: 'Quenching hot iron.', f_quench: 'Quenching hot iron.', ianvil: 'At the anvil.'};
export const useWords = (type, pose) => TYPE_WORDS[type] || POSE_WORDS[pose] || 'About their work.';
/* ---------------- who sleeps where (iq-m5-335p; the user, 26 Nov: "do heroes actually use the beds or it's just for
   show"): the soldiers' lodgings shared out among the heroes at home for the night by the 26 Nov rule, the Company's own in
   the Barracks, each captain on Captains' Row, each squad together, the rest by each lodging's share of its beds; one plan
   with the sim's (sim/beds.js bedPlan, 12 Dec), here given the bunks the Quarter draws. Returns {name: room} */
export const LODGINGS = SLEEP_IN;
export const lodgePlan = (g, home, bedsOf) => bedPlan(g, home, bedsOf);
/* the card's words for a hero asleep in a bed: which lodging, and which of a bunk's two beds */
export function bedWords(room, spot){ const b = spot && (spot.bed || (spot.face && spot.face.bed)), tier = b && b.type === 'bunktop' ? ', top bunk' : b && b.type === 'bunkbed' ? ', lower bunk' : '';
  return `Asleep in ${roomName(room)}${tier}.`; }

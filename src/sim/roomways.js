/* ROOMS WITH TWO PATHS (29 Dec; he picked it from six gameplay ideas): from tier III six of the hall's rooms may be given
   over to one of two ways of working. Each way is better at one thing and worse at the other, so nothing is added to the
   guild on the whole: what changes is what it is good at, what stands in the room and what people do there (view/hallmap.js,
   view/roomway.js). Only the player chooses; a room nobody chose for works as it always did, and so does every older save.
   No way touches a fight, a find or a die.
   A change costs gold and takes the masons WAY.days; the room goes on in its old way until they are done. Until then it is
   taken back whole; after that the other way may be ordered, or the room put back as it was, which is free.
   State g.ways = {room: {k, was, ready, paid, told}}: k the way ordered (null: as it was), was the one before it. What works
   now is read from the clock alone (wayOf), so time away and time watched agree. */
import { ROOMS, DAY } from './hall.js';
import { spend } from './ledger.js';
import { isBack } from './classes.js';
import { whole } from './numfmt.js';
import { roomT } from './wreck.js';
import { the, The } from './words.js';

export const WAY = {tier: 3, days: 2, back: 1, cost: .4};      /* the least tier, the masons' days for a way and for putting it back, the price as a share of the room's third tier */
/* w a way: name, what (what stands there), gain, cost (what it gives up), fx (read by wayK) */
const w = (name, what, gain, cost, fx) => ({name, what, gain, cost, fx});
export const WAYS = {
  yard: {ask: 'Who should the yard train best?',
    a: w('Sparring ring', 'A roped ring, a quintain, pell posts and lifting stones.', 'Those who fight up close earn 20% more training XP', 'those who fight from afar earn 30% less', {near: .2, far: -.3}),
    b: w('Shooting range', 'A line of targets, a rack of bows and a fletcher\'s bench.', 'Those who fight from afar earn 20% more training XP', 'those who fight up close earn 30% less', {near: -.3, far: .2})},
  forge: {ask: 'What should the smiths be quickest at?',
    a: w('Weaponsmiths', 'A trip hammer, a sword rack, a swage block and a polishing wheel.', 'Work on weapons, shields and tomes is done 25% faster', 'work on armour and jewellery is 30% slower', {arms: .25, armour: -.3}),
    b: w('Armourers', 'Helm stakes, a ring bench, a mail stand and an armourer\'s bench.', 'Work on armour and jewellery is done 25% faster', 'work on weapons, shields and tomes is 30% slower', {arms: -.3, armour: .25})},
  infirmary: {ask: 'What should the healers put first?',
    a: w('Surgeons', 'An operating table, splints and a surgeon\'s chest.', 'New wounds mend 15% sooner', 'the wounded let stress out 30% slower', {mend: .15, ease: -.3}),
    b: w('Quiet ward', 'Day beds, a reclining chair, curtains and herbs.', 'The wounded let stress out 40% faster', 'new wounds mend 15% later', {mend: -.15, ease: .4})},
  tavern: {ask: 'What is the common room for?',
    a: w('Feasting table', 'A carving table, a long buffet and a wassail bowl.', 'Resting moods settle 3% higher at home', 'new recruits come 20% later', {mood: .03, soon: -.2}),
    b: w('Minstrels\' stage', 'A stage, a harp and a storyteller\'s chair.', 'New recruits come 20% sooner, drawn by the music', 'resting moods settle 3% lower at home', {mood: -.03, soon: .2})},
  archive: {ask: 'What should the clerks study?',
    a: w('Chart tables', 'A great chart table, an astrolabe and a chest of plans.', 'The Company sees through more false tales about dungeons', 'heroes at home learn 10% less of what a party learns about bosses', {spot: .15, lore: -.1}),
    b: w('Beast shelves', 'A great skull, a hide on its frame and a copyist\'s desk.', 'Heroes at home learn 10% more of what a party learns about bosses', 'the Company sees through fewer false tales about dungeons', {spot: -.15, lore: .1})},
  chapel: {ask: 'What should the chapel do for people?',
    a: w('Vigil', 'A stand of candles and stones for the fallen.', 'Fears fade 30% sooner', 'its calm eases stress 25% slower', {fear: .3, calm: -.25}),
    b: w('Quiet prayer', 'A prayer rail, a font and a reliquary.', 'Its calm eases stress 25% faster', 'fears fade 30% later', {fear: -.3, calm: .25})}
};
export const WAY_ROOMS = Object.keys(WAYS);

/* the way a room works by now, or null */
export function wayOf(g, room){ const e = g.ways && g.ways[room]; if (!e || roomT(g, room) < WAY.tier) return null; return (g.clock || 0) >= e.ready ? e.k : e.was; }
/* an effect's size now, signed; 0 with no way */
const OF = {near: 'yard', far: 'yard', arms: 'forge', armour: 'forge', mend: 'infirmary', ease: 'infirmary', mood: 'tavern', soon: 'tavern', spot: 'archive', lore: 'archive', fear: 'chapel', calm: 'chapel'};
export function wayK(g, fx){ const k = wayOf(g, OF[fx]); return k ? WAYS[OF[fx]][k].fx[fx] : 0; }
export const wayTrain = (g, h) => 1 + wayK(g, isBack(h) ? 'far' : 'near');
/* a forge order: the piece's own kind; gems belong to neither */
export function wayForge(g, job, find){ if (!wayOf(g, 'forge') || job.kind === 'fuse' || job.kind === 'ember') return 1; const s = job.slot || (((find(g, job.fid) || {}).it) || {}).slot; return s ? 1 + wayK(g, s === 'weapon' || s === 'off' ? 'arms' : 'armour') : 1; }

/* ---------------------------------------------------------------- choosing */
export const wayPending = (g, room) => { const e = g.ways && g.ways[room]; return e && (g.clock || 0) < e.ready ? e : null; };
export const wayCost = room => Math.round(ROOMS[room].cost[WAY.tier - 1][0]*WAY.cost/50)*50;
export const wayDays = k => k ? WAY.days : WAY.back;
/* why it cannot be ordered now, or null; k null puts the room back as it was */
export function wayWhy(g, room, k){ const t = (g.rooms || {})[room] || 0, P = wayPending(g, room), R = The(ROOMS[room].name);
  if (t < WAY.tier) return `${R} needs tier ${WAY.tier} first.`; if (!roomT(g, room)) return `${R} is wrecked. The masons mend it first.`;
  if (P) return 'The masons are at it. Take that back first, or wait until they are done.'; if (wayOf(g, room) === k) return 'It works that way now.';
  if (k && g.gold < wayCost(room)) return `Short of ${whole(wayCost(room) - g.gold)} gold.`; return null; }
export function setWay(g, room, k){ const why = wayWhy(g, room, k); if (why) return why; const n = k ? wayCost(room) : 0; if (n) spend(g, n, 'building');
  g.ways = g.ways || {}; g.ways[room] = {k, was: wayOf(g, room), ready: (g.clock || 0) + wayDays(k)*DAY, paid: n}; return null; }
/* taken back while the masons are at it: all the gold, and the room was working in its old way all along */
export function wayBack(g, room){ const e = wayPending(g, room); if (!e) return null; const gold = e.paid ? `All of it comes back: ${whole(e.paid)} gold. ` : '';
  return {why: null, say: `${gold}${The(ROOMS[room].name)} stays as it is.`, go(){ const q = wayPending(g, room); if (!q) return 'The masons are done with it.'; if (q.paid) spend(g, -q.paid, 'building');
    if (q.was) g.ways[room] = {k: q.was, was: q.was, ready: 0, paid: 0, told: 1}; else delete g.ways[room]; return null; }}; }
/* the masons done: said once (sim/hall.js tickHall) */
export function waysTick(g, note){ if (!g.ways) return; for (const room of WAY_ROOMS){ const e = g.ways[room]; if (!e || e.told || (g.clock || 0) < e.ready) continue; e.told = 1; if (!e.k) delete g.ways[room];
  const text = e.k ? `The masons are done at ${the(ROOMS[room].name)}. ${WAYS[room][e.k].name}: ${low(WAYS[room][e.k].gain)}.` : `${The(ROOMS[room].name)} is as it was before.`; note(g, text);
  if (g.realm && g.realm.feed){ const F = g.realm.feed; F.push({day: Math.floor((g.clock || 0)/DAY) + 1, text, good: true, room}); if (F.length > 80) F.splice(0, F.length - 80); } } }
const low = s => s[0].toLowerCase() + s.slice(1);
export const daysLeft = (g, room) => { const e = wayPending(g, room); return e ? Math.max(0, (e.ready - (g.clock || 0))/DAY) : 0; };

/* ---------------------------------------------------------------- which would suit the guild now: said, never done for him */
export function waySuits(g, room){ const H = Object.values(g.heroes || {}), n = (f, L = H) => L.filter(f).length, two = (a, b, sa, sb) => a > b ? ['a', sa(a, b)] : b > a ? ['b', sb(b, a)] : null;
  if (room === 'yard'){ const T = H.filter(h => h.duty === 'train'), L = T.length ? T : H, by = T.length ? 'in training now' : 'in the guild'; return two(n(h => !isBack(h), L), n(isBack, L), (x, y) => `${x} who fight up close ${by}, ${y} from afar`, (x, y) => `${x} who fight from afar ${by}, ${y} up close`); }
  if (room === 'forge'){ const Q = (g.forge && g.forge.queue || []).map(j => j.slot).filter(Boolean), arms = Q.filter(s => s === 'weapon' || s === 'off').length; return two(arms, Q.length - arms, x => `${x} weapon order${x > 1 ? 's' : ''} waiting`, x => `${x} armour order${x > 1 ? 's' : ''} waiting`); }
  if (room === 'infirmary'){ const W = H.filter(h => (h.injuredUntil || 0) > (g.clock || 0)), s = n(h => (h.stress || 0) > .5, W); return W.length ? two(W.length - s, s, () => `${W.length} wounded, most of them calm`, x => `${x} of ${W.length} wounded are badly strained`) : null; }
  if (room === 'chapel') return two(n(h => h.earned && h.earned.fear), n(h => (h.stress || 0) > .5), x => `${x} carr${x > 1 ? 'y' : 'ies'} a fear`, x => `${x} ${x > 1 ? 'are' : 'is'} badly strained`);
  return null; }

/* ---------------------------------------------------------------- the tips (view/tips.js) */
export const WAY_TIPS = {
  roomWays: {title: 'Two paths for a room', what: 'From tier III six rooms can be given over to one of two ways of working. Each is better at one thing and worse at another, and the room is furnished for it.',
    forWhat: 'Making the hall suit the guild you have: who trains, what the forge makes, what the healers put first.',
    how: `Tap a room at the HALL, then TWO PATHS. A path costs gold and takes the masons ${WAY.days} days, and can be taken back until they are done. Later order the other path, or put the room back as it was for nothing.`},
  ...Object.fromEntries(WAY_ROOMS.flatMap(r => ['a', 'b'].map(k => [`way:${r}:${k}`, {title: `${WAYS[r][k].name}, ${the(ROOM_WORD(r))}`, what: `${WAYS[r][k].what} ${WAYS[r][k].gain}; ${WAYS[r][k].cost}.`, forWhat: `One of two paths for ${the(ROOM_WORD(r))}.`, how: `Raise ${the(ROOM_WORD(r))} to tier ${WAY.tier}, then tap it at the HALL and choose under TWO PATHS.`}])))
};
function ROOM_WORD(r){ return {yard: 'training yard', maproom: 'Map Room'}[r] || r; }
export const waysFaults = g => Object.entries(g.ways || {}).flatMap(([r, e]) => !WAYS[r] ? [`a path for ${r}, which has none`] : e.k && !WAYS[r][e.k] || e.was && !WAYS[r][e.was] ? [`${r} has a path nobody knows`] : !Number.isFinite(e.ready) || !Number.isFinite(e.paid) ? [`${r}'s path has a bad number`] : []);

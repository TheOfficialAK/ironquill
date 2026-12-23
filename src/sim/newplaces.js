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
   Every reward is small and capped: no gold, never renown, a breath of experience at most, a wound of an hour. Draws only
   from the stream the life engine passes in, or seeded hashes, so a stay replays exactly. State: g.realm.pu and the
   stay's own record (L.puW), made as they are needed (old saves load as they were). */
import { hashSeed } from './rng.js';
import { NORTH_SIGS } from './northplaces.js';

export const NEW_TUNE = {bar: {days: 6}, snare: {days: 6, bite: .1}, prize: 13};
const dayOf = g => Math.floor(((g && g.clock) || 0)/1800) + 1;
const has = (h, t) => !!h && (h.traits || []).includes(t);
const pick = (r, a) => a[Math.floor(r()*a.length) % a.length];
const PU = g => g.realm.pu || (g.realm.pu = {});
const late = c => c.hr >= 20 || c.hr < 3;

const BAR = {place: 'sallowbar', bld: 'barhouse', bname: 'the bar house',
  bwhat: 'A squat tower of river stone at the bridge\'s foot, the winch of the king\'s bar on its ground floor and the bar-keeper\'s ledgers above.',
  bfor: 'By day the bar is wound up here for the ore barges; by night somebody keeps it by lantern, with the bar book open on the desk.',
  size: [7, 6], vsize: [6, 6], use: {st: [2, 2], tall: 1.1, chim: 1, sign: 'key', roofMat: 'slate', quoins: 1}, hours: null, role: ['bar-keeper', 'watchman'], group: 'watch', kit: 'hall'};
const MEND = {place: 'hartsmend', bld: 'mendhouse', bname: 'the mending house',
  bwhat: 'A long low barn of split oak under a deep thatch, its stalls bedded with straw, its shelves full of splints, salve and rolled bandage, a stove kept warm all night.',
  bfor: 'The menders bring in what the snares and the hunters leave: by day they set out from here along the lines, by night somebody sits up with the worst of them.',
  size: [10, 6], vsize: [9, 5], use: {st: [1, 1], tall: .95, wide: 1, chim: 1, sign: 'leaf', roofMat: 'thatch'}, hours: [5, 26], role: ['beast-mender', 'farmer'], group: 'horse', kit: 'farm'};

export const NEW_SIGS = [
  {...BAR, sig: 'sb-kings-bar', act: 'barwind', name: 'The king\'s bar', title: 'winding the king\'s bar',
    what: 'The great south road crosses the Sallow at Sallowbar on a bridge that lifts: the king\'s bar goes up for the ore barges and comes down for the carts, and it takes two at the winch.',
    forWhat: 'The hamlet\'s regard, spirits and a breath of experience.',
    perf: ['at', 'crank', 'winding the king\'s bar up at {b}', 'on the way to the winch at {b}', ['hx_gatewinch', 'f_rack', 'f_barrels']],
    when: 'day', h: [2, 3], need: {train: .7, bond: .3}, trait: {strong: .6, loyal: .3, lazy: -.6}, say: ['Barge below!', 'Round she comes.', 'Hold her there.', 'Mind the carts.'],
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
    when: 'night', h: [2, 3], need: {rest: .7, faith: .4, bond: .3}, trait: {pious: .4, loyal: .4, greedy: -.4}, say: ['There, now.', 'Drink a little.', 'Easy. Easy.', 'It took the milk.'],
    ok: c => c.hr >= 19 || c.hr < 2, prize: 'pz_mendsplint', how: 'Of a night, once a night for each hero.', epi: ['Straw-Sleeper', 'the Beasts\' Friend'],
    out: (g, L, name, place, H, r) => { if (r() < .12) return {fx: {mood: -.02, stress: .03, regard: 2}, luck: 0, text: '{hero} sits up at {place} with an old owl that was too far gone, and buries it under the hedge before the hamlet is awake. Nobody there says a word about it, and somebody has left breakfast.'};
      return {fx: {mood: .06, stress: .06, mend: .08, regard: 1}, luck: 1, text: pick(r, [
        'Towards morning the fawn {hero} has been sitting with at {place} lifts its head, thinks about it, and falls asleep across both boots.',
        '{hero} spends the night in the straw at {place} dripping milk off one finger into something small and furious; by dawn it has stopped shaking.',
        'The she-wolf in the end stall at {place} watches {hero} all night and does not once show her teeth. The menders say that she does that for nobody.'])}; }}
];
/* the prizes, given now and then for a thing done well (sim/places.js PRIZES), and how each is got (view/placetips.js) */
export const NEW_PRIZES = [
  ['pz_barpin', 'A shear-pin off the king\'s bar', 'prizes', 'sallowbar', ['barwind'], 'nail', ['#8a8a96', '#6a4a28'], 'An iron pin as long as a hand, sheared clean through on the day three barges came at once.'],
  ['pz_barquill', 'The bar-keeper\'s pen', 'prizes', 'sallowbar', ['barwatch'], 'feather', ['#e8e0cc', '#3a4a6a'], 'A goose quill cut so many times that it is hardly longer than a thumb. Every name in the bar book was written with one like it.'],
  ['pz_snarewire', 'A plait of snare wire', 'prizes', 'hartsmend', ['snarewalk'], 'cord', ['#c8a05a', '#5a4a3a'], 'Poachers\' brass wire, plaited into a ring by the menders\' children so that it can never be set again.'],
  ['pz_mendsplint', 'An owl\'s splint', 'prizes', 'hartsmend', ['bedside'], 'charm', ['#c8b07a', '#e8e0d0'], 'A sliver of willow no longer than a finger, wound with thread. It held a wing for five weeks, and then it was not needed.']];
export const NEW_PRIZE_HOW = {pz_barpin: 'Given now and then by the bar-keeper of Sallowbar to a hero who winds the king\'s bar well.', pz_barquill: 'Given now and then by the bar-keeper of Sallowbar to a hero who keeps the bar through a night.',
  pz_snarewire: 'Given now and then by the menders of Hartsmend to a hero who walks the snare lines with them.', pz_mendsplint: 'Given now and then by the menders of Hartsmend to a hero who sits up with a hurt beast.'};
/* the north's rows and these, for the registries that read both */
export const PLACE_SIGS = [...NORTH_SIGS, ...NEW_SIGS];

export const NEW_BY_ACT = Object.fromEntries(NEW_SIGS.map(S => [S.act, S]));
export const NEW_OWN = {}; for (const S of NEW_SIGS) (NEW_OWN[S.place] || (NEW_OWN[S.place] = [])).push(S.act);
export const NEW_IDEAS = Object.fromEntries(NEW_SIGS.map(S => [S.sig, [S.act]]));
export const NEW_SIG_TABLE = Object.fromEntries(NEW_SIGS.map(S => [S.sig, {name: S.name, place: S.place, bld: S.bld, what: S.what, forWhat: S.forWhat}]));
export const NEW_BLD_TABLE = {}; for (const S of NEW_SIGS) NEW_BLD_TABLE[S.bld] = NEW_BLD_TABLE[S.bld] || {name: S.bname, sig: S.sig, what: S.bwhat, forWhat: S.bfor};
export const NEW_PLACE_IDS = [...new Set(NEW_SIGS.map(S => S.place))];
/* who may take part now, each once a day (sim/pursuits.js pursuitCtx) */
export function newCtx(g, L, name, place, H){ const own = NEW_OWN[place]; if (!own) return {}; const d = dayOf(g), seen = L.puW || {}, c = {hr: ((H % 24) + 24) % 24}, out = {};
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
export function newLines(g, P, svc){ const id = P && P.id, R = (g.realm && g.realm.pu) || {}, d = dayOf(g), on = k => !!(R[k] && R[k].until >= d);
  const rows = NEW_SIGS.filter(q => q.bld === svc && q.place === id); if (!rows.length) return [];
  const out = rows.map(S => ({text: S.what, col: 'faint', tip: 'sig:' + S.sig}));
  if (svc === 'barhouse' && on('bar')) out.push({text: 'The bar book has been read: the Heartland\'s roads hold fewer surprises for now.', col: 'gold', tip: 'sig:sb-bar-book'});
  if (svc === 'mendhouse' && on('snare')) out.push({text: 'The snare lines are up: Vellmarch\'s roads hold fewer surprises for now.', col: 'gold', tip: 'sig:ht-snare-walk'});
  return out; }

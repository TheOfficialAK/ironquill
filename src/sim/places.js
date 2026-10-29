/* More to do in every place, the first batch, part 1 (iq-m5-042; the spec docs/m5-places-spec.md, signed off 30 Oct).
   Pure data and small sums, read by the life engine (sim/life.js), the events director (sim/events.js), the Steward
   (sim/company.js), the services (sim/services.js), the towns (view/citymap.js) and the HUD. Nothing here writes to
   the guild except standingCheck (called by the life engine), so it can be imported anywhere.

   - Place first: each place's own things to do (OWN), so a stay in Saltmere is docks, boats and the fish market rather
     than sleep, prayer and sparring. The life engine gives them a home weight and keeps one choice in each block of a
     stay's hours for them (life.js choose).
   - Standing in every town: the regard each place keeps (-50 to 100) read as five steps, Strangers to Heroes of the
     town, each with a real reward (STEPS, STEP_REWARD, TOP); it grows with visits and deeds and slips slowly when the
     town is left alone or after misdeeds.
   - Six signatures, each with a building of its own (SIGS, BUILDINGS): the night fish market's hall by Saltmere's
     quays, the eel weirs of Reedmarsh, the Drowned Lantern's tale room in Greywater, Millbrook's travellers' parlour,
     a harvest barn on every village green, and the fortune-teller's tent at every fair.
   - Feasts on their own cadence (FEASTS: the Eel Run at the dark of the moon, Harvest Home in each village every two or
     three festival months, the tale night at the Drowned Lantern each week). There is no feast calendar until M6's
     seasons (the user, 30 Oct): these come round by themselves and the events director tells them as they happen. */
import { placeById, PLACES, RIVERS, REGIONS } from './world.js';
import { hashSeed } from './rng.js';

/* ------------------------------------------------------------------ place first: each place's own things to do */
export const OWN = {
  town: ['yarns', 'talltales', 'quay'],
  highmoor: ['study', 'lore', 'noble', 'gardens', 'feast', 'play', 'song', 'tourney', 'duel', 'wager', 'race', 'arena', 'tailor', 'counting', 'almsgiving', 'lists', 'crowning'],
  saltmere: ['docks', 'boat', 'smugglers', 'tattoo', 'fishing', 'nightmarket'],
  cinderhold: ['masterwork', 'mine', 'jeweller', 'slaghills', 'seam'],
  hrimgard: ['longhouse', 'hunt', 'feast', 'furs', 'longhunt', 'lodge'],
  reedmarsh: ['boat', 'fishing', 'weirs', 'eelrun'],
  millbrook: ['notables', 'mill'],
  thornby: ['coaching', 'stables'],
  fenwick: ['reedcut', 'eelpots'],
  ashby: ['charcoal', 'carters'],
  coldwater: ['passwatch', 'hunt'],
  gullhaven: ['nets', 'fishing', 'docks', 'boat']
};
const KIND_OWN = {village: ['harvesthome'], fair: ['fortune', 'arena', 'wager', 'duel', 'play', 'song']};
/* a place's own activities (by id, then by kind) */
export function ownOf(P){ if (!P) return []; return [...new Set([...(OWN[P.id] || []), ...(KIND_OWN[P.kind] || [])])]; }
/* the life engine's tilt (tools/lifetest.mjs measures it: 20 to 30% of a stay's hours on the place's own things) */
export const PLACE_TUNE = {on: true, home: 1.6, block: 3,
  // the weight by place, measured (tools/lifetest.mjs) so each lands in the 20 to 30% band: a capital has a dozen things
  // of its own and needs little help; a village one or two, and its stay is short and mostly asleep
  homeOf: {highmoor: 1, coldwater: 1, hrimgard: 1.1, cinderhold: 1.1, thornby: 2.4, ashby: 2.8, millbrook: 2.2, fenwick: 1.9, gullhaven: 1.8},
  blockOf: {village: 2, highmoor: 8, coldwater: 4, hrimgard: 4}};

/* ------------------------------------------------------------------ the signatures and their buildings */
export const SIGS = {
  'sm-night-market': {name: 'The night fish market', place: 'saltmere', bld: 'fishhall',
    what: 'From the small hours Saltmere\'s market hall fills with lanterns, ice and the catch of the far islands.',
    forWhat: 'Heroes haggle for draughts, a sea pearl for the forge and a meal that lifts the road; now and then a curio.'},
  'rm-eel-run': {name: 'The Eel Run', place: 'reedmarsh', bld: 'weirs',
    what: 'At the dark of the moon the eels run down the channels and all Reedmarsh works the weirs till dawn.',
    forWhat: 'A share of the catch, the town\'s thanks and whatever the nets bring up: an old ring, a curio, a rumour.'},
  'gw-tall-tales': {name: 'Tall tales at the Drowned Lantern', place: 'town', bld: 'taleroom',
    what: 'Each week the guild\'s own tavern night: heroes stand on a bench in the tale room and tell their last contract.',
    forWhat: 'Spirits and bonds, a little renown, and people looking for a guild the next day; a flat tale earns jeers.'},
  'mb-notables': {name: 'Who\'s at the inn tonight', place: 'millbrook', bld: 'parlour',
    what: 'Millbrook\'s inn stands on the Highmoor road, and each night someone worth meeting sits in its parlour.',
    forWhat: 'A master smith\'s offer, a skill book, a noble house\'s ear, a far rumour or a recruit; some are frauds.'},
  'vil-harvest-home': {name: 'Harvest Home', kind: 'village', bld: 'barn',
    what: 'Each village cuts its last sheaf, dresses it as a corn dolly and holds supper in its harvest barn.',
    forWhat: 'Spirits and bonds, the village\'s thanks, and the village\'s own corn dolly for the cabinet.'},
  'fair-fortune': {name: 'The fortune-teller\'s tent', kind: 'fair', bld: 'fortune',
    what: 'A fortune-teller reads a hero\'s palm and warns them of the next contract in plain words.',
    forWhat: 'The reading comes true more often than not and helps a little; a gloomy one worries the hero.'},
  // part 2 (iq-m5-043): three scenes to watch, each on a small map of its own (sim/scene.js) with the combat engine
  'ch-deep-seam': {name: 'The deep seam', place: 'cinderhold', bld: 'pithead', scene: true,
    what: 'Heroes take shifts down Cinderhold\'s deep seam with the mine captain, and the town\'s seam meter fills shift by shift.',
    forWhat: 'At each mark the miners break through: an ore pocket, a geode, or an old tunnel into a site nearby; now and then into something that bites.'},
  'hg-long-hunt': {name: 'The Long Hunt', place: 'hrimgard', bld: 'lodge', scene: true,
    what: 'Every festival month the jarl leads a hunt into the Frostspine for a great beast, and the Company rides with the hold\'s hunters.',
    forWhat: 'A trophy for the hall, the Bestiary, the hold\'s thanks and House Morrandt\'s regard; the pelt goes to the furriers.'},
  'hm-kings-lists': {name: 'The King\'s Lists', place: 'highmoor', bld: 'tiltyard', scene: true,
    what: 'The capital keeps a table of sixteen champions. Each visit a hero may fight the one a place above in the tiltyard.',
    forWhat: 'Experience, pride and a little renown; each festival month the top three are crowned, and first place brings the Champion\'s Laurel.'}};
/* the buildings: a use for the towns' closed buildings (view/buildart.js USE), its name and its tip */
export const BUILDINGS = {
  fishhall: {name: 'The night fish market', sig: 'sm-night-market', what: 'A long market hall of grey stone on the quays, open-fronted under its awnings, with ice-houses at its back.', forWhat: 'Opens from the small hours while the Company is in Saltmere: the night fish market.'},
  weirs: {name: 'The eel weirs', sig: 'rm-eel-run', what: 'The weir-keepers\' house on its stilts, with the weirs, nets and traps of the channels beside it.', forWhat: 'The Company tends the weirs with the stilt-folk, and works them all night at the Eel Run.'},
  taleroom: {name: 'The Drowned Lantern\'s tale room', sig: 'gw-tall-tales', what: 'The long room behind the Drowned Lantern, with a bench to stand on and a lantern hung over it.', forWhat: 'Yarns every evening; each week the tale night, where the best tale wins the house\'s round.'},
  parlour: {name: 'The travellers\' parlour', sig: 'mb-notables', what: 'The inn\'s parlour on the Highmoor road, a fire, a settle and whoever came in off the coach.', forWhat: 'Each night someone worth meeting: an offer, a book, a house\'s ear, a rumour, or a fraud.'},
  barn: {name: 'The harvest barn', sig: 'vil-harvest-home', what: 'A village\'s great timber barn on the green, where the harvest is stored and the supper held.', forWhat: 'Shut most of the year; at Harvest Home the Company works the last field and stays for supper.'},
  fortune: {name: 'The fortune-teller\'s tent', sig: 'fair-fortune', what: 'A striped tent with a painted eye over the flap and a lamp inside.', forWhat: 'Each hero may have their palm read once a fair.'},
  pithead: {name: 'The deep seam\'s pithead', sig: 'ch-deep-seam', what: 'The winding house over the deep shaft, its great wheel turning in the headframe beside it and the ore tubs on their rails.', forWhat: 'The Company takes its shifts down the seam from here, with the mine captain.'},
  lodge: {name: 'The hunt lodge', sig: 'hg-long-hunt', what: 'The hold\'s hunt lodge of black logs, antlers over the door, spears and pelts racked along its walls.', forWhat: 'The Long Hunt musters here at dawn and rides back to it with the beast, or without.'},
  tiltyard: {name: 'The King\'s tiltyard', sig: 'hm-kings-lists', what: 'The walled tiltyard of the capital with its tilt barrier, its stands and the heralds\' great board of champions.', forWhat: 'A hero fights a bout of the King\'s Lists here each visit; the crowning is held here each festival month.'}};
/* the signature buildings a place has, beside its services */
export function sigBuildings(P){ if (!P) return []; const out = [];
  for (const S of Object.values(SIGS)) if (S.place ? S.place === P.id : S.kind === P.kind) out.push(S.bld);
  return out; }
/* does a place have a building of this kind (a service, or a signature's own) */
export const hasBuilding = (P, svc) => !!P && (P.services.includes(svc) || sigBuildings(P).includes(svc));

/* ------------------------------------------------------------------ feasts, on their own cadence */
/* from: the hour of the day it starts; len: hours; cycle: days (a number, or a place's own); off: the day it falls on */
export const FEASTS = {
  eelrun: {sig: 'rm-eel-run', name: 'the Eel Run', at: P => P.id === 'reedmarsh', from: 20, len: 9, cycle: () => 28,
    for: 'the whole town works the eel weirs till dawn, for a share of the catch, the town\'s thanks and whatever the nets bring up'},
  harvest: {sig: 'vil-harvest-home', name: 'Harvest Home', at: P => P.kind === 'village', from: 13, len: 10, cycle: (seed, id) => 56 + hashSeed('harvestcycle', seed, id) % 29,
    for: 'the village cuts its last sheaf and holds supper in the harvest barn: spirits, the village\'s thanks and its corn dolly for the cabinet'},
  talltales: {sig: 'gw-tall-tales', name: 'the tale night at the Drowned Lantern', at: P => P.id === 'town', from: 19, len: 5, cycle: () => 7,
    for: 'heroes tell their last contract to a packed room: spirits, a little renown and people looking for a guild the next day'},
  // part 2 (iq-m5-043): the Long Hunt each festival month, and the King's Lists' crowning
  longhunt: {sig: 'hg-long-hunt', name: 'the Long Hunt', at: P => P.id === 'hrimgard', from: 6, len: 12, cycle: () => 28,
    for: 'the jarl leads the hold\'s hunters into the Frostspine after a great beast: a trophy for the hall, the Bestiary and the hold\'s thanks'},
  crowning: {sig: 'hm-kings-lists', name: 'the crowning of the King\'s Lists', at: P => P.id === 'highmoor', from: 15, len: 4, cycle: () => 28,
    for: 'the top three of the King\'s Lists are crowned before the crowd in the tiltyard; a hero of the guild among them is famous for a month'}};
const feastDays = (seed, k, id) => { const F = FEASTS[k], c = F.cycle(seed >>> 0, id), off = hashSeed('feastday', seed >>> 0, k, id) % c; return [c, off]; };
/* the feast on in a place at hour H (or null): {k, start, end, name} */
export function feastAt(seed, placeId, H){
  const P = placeById(placeId); if (!P) return null;
  for (const [k, F] of Object.entries(FEASTS)){ if (!F.at(P)) continue; const [c, off] = feastDays(seed, k, placeId);
    for (const d of [Math.floor(H/24), Math.floor(H/24) - 1]){ if (d < 0 || ((d - off) % c + c) % c) continue; const start = d*24 + F.from, end = start + F.len; if (H >= start && H < end) return {k, start, end, name: F.name, place: placeId}; } }
  return null;
}
/* the next time a feast in a place starts or is on, from hour H: {k, start, end, name, place} */
export function feastNext(seed, placeId, H){
  const P = placeById(placeId); if (!P) return null; let best = null;
  for (const [k, F] of Object.entries(FEASTS)){ if (!F.at(P)) continue; const [c, off] = feastDays(seed, k, placeId), d0 = Math.floor(H/24) - 1;
    let d = d0 + ((off - d0) % c + c) % c; while (d*24 + F.from + F.len <= H) d += c;
    const q = {k, start: d*24 + F.from, end: d*24 + F.from + F.len, name: F.name, place: placeId}; if (!best || q.start < best.start) best = q; }
  return best;
}
/* every feast coming in the next hours (for the Steward and the realm card), soonest first */
export function feastsAhead(seed, H, hours){ const out = [];
  for (const P of PLACES){ const q = feastNext(seed, P.id, H); if (q && q.start < H + hours) out.push(q); }
  return out.sort((a, b) => a.start - b.start);
}
/* a feast in words, for the Steward's card and the feed: "the Eel Run in Reedmarsh" and what it is for */
export const feastName = q => `${q.name} in ${(placeById(q.place) || {name: 'a place now gone'}).name}`;
export const feastFor = q => FEASTS[q.k].for;

/* ------------------------------------------------------------------ standing in every town */
/* the five steps, from the place's regard (-50 to 100) */
export const STEPS = ['Strangers', 'Known', 'Friends', 'Freemen of the town', 'Heroes of the town'];
export const STEP_AT = [-Infinity, 10, 30, 55, 80];
export const stepOf = regard => { let s = 0; for (let i = 1; i < STEP_AT.length; i++) if (regard >= STEP_AT[i]) s = i; return s; };
/* prices a few per cent lower with each step (the services, the life engine's spending) */
export const STEP_PRICE = [1, .97, .94, .91, .88];
export const STEP_REWARD = [
  'Prices as for anyone. Visits and good deeds raise the guild\'s standing here.',
  'Prices 3% lower, and the town\'s gossips bring the guild first word of local work and rumours.',
  'Prices 6% lower, a free bed at the inn, better recruits, and a forward camp here costs a fifth less to set up.',
  'Prices 9% lower, and a named friend in town who greets the Company and brings it local work.',
  'Prices 12% lower, the freedom of the town, and the place\'s own best reward.'];
/* the place's own best reward at Heroes of the town */
export const TOP = {
  saltmere: 'First pick at the night market: a curio from it every stay, while any is left to find.',
  reedmarsh: 'The lead weir at the Eel Run: the catch is doubled.',
  town: 'The teller\'s chair at the Drowned Lantern: a won tale night always sends a recruit to the hall.',
  millbrook: 'The best table in the parlour: the notable of the night is never a fraud.',
  highmoor: 'The freedom of the city: beds, meals and baths in Highmoor are free.',
  cinderhold: 'The freedom of the town: the great forge works the Company\'s gear at no charge.',
  hrimgard: 'A seat at the jarl\'s table: the castle\'s feast is open to the Company at every stay.',
  village: 'The head of the harvest table: Harvest Home lifts the spirits of every hero at the hall as well.'};
export const topOf = P => P ? TOP[P.id] || (P.kind === 'village' ? TOP.village : 'The freedom of the town: beds and meals here are free.') : '';
const recOf = (g, id) => (g && g.life && g.life.places && g.life.places[id]) || null;
/* a place's standing now: {step, name, regard, frac (to the next step), next (its name), lo, hi} */
export function standingAt(g, placeId){
  const rec = recOf(g, placeId), regard = rec ? rec.regard : 0, step = stepOf(regard), lo = step ? STEP_AT[step] : 0, hi = STEP_AT[step + 1];      // (a town cool towards the guild shows an empty bar)
  return {step, name: STEPS[step], regard, next: STEPS[step + 1] || null, frac: hi == null ? 1 : Math.max(0, Math.min(1, (regard - lo)/(hi - lo))), lo, hi: hi == null ? 100 : hi};
}
export const stepAt = (g, placeId) => standingAt(g, placeId).step;
export const priceAt = (g, placeId) => STEP_PRICE[stepAt(g, placeId)];
/* a regard change that is a misdeed (smuggling, a brawl, a lost bout) or a deed */
export const MISDEED = -1;

/* ------------------------------------------------------------------ small facts about places */
/* a river runs through it (its road node is a landing on a river): the lantern festival floats its lanterns down it */
export const onRiver = P => !!P && RIVERS.some(Rv => Rv.landings.includes(P.node));
/* the region a place belongs to */
export const regionOfPlace = P => (P && P.region) || 'vellmarch';
export { REGIONS };
/* a change in a place's regard: a misdeed costs in full; a good turn counts for less the better the town already
   thinks of the guild, so standing is earned over many visits (Heroes of the town after some forty stays of good work) */
export const REGARD_TUNE = {gain: .7, ease: 115};
export function addRegard(rec, v){ if (!rec || !v) return; const k = v > 0 ? REGARD_TUNE.gain*Math.max(.12, 1 - Math.max(0, rec.regard)/REGARD_TUNE.ease) : 1;
  rec.regard = Math.max(-50, Math.min(100, rec.regard + v*k)); }

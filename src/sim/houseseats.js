/* The houses' seats (house-seats, iq-m5-189; docs/m5-places-ideas.json). The three noble houses of sim/houses.js keep
   their seats in villages of their own (sim/world.js PLACES with `seat`): Varrow Mill, Ashcombe and Morrandt, each round
   its manor and the house's great hall (sim/places.js 'seathall'). While the Company stays in one:
     court with the house (each hero, once a stay)   an hour at the high table: the house's regard (less once it trusts
                                                     the guild already), the village's regard, a little experience
     a patron contract asked in person (once a week   at Acquainted and up, the house's steward names a site in its band
       a house, one hero)                            to clear within three days, as housesDay does on its own (sim/houses.js
                                                     patronFor, patronBonus): one more chance at the half again gold the
                                                     house pays anyway, never gold of its own; below Acquainted, a hearing
     the house's feast day (each festival month)     Loaf Mass, the Wayfarers' Feast, Hold Night: spirits, bonds, the
                                                     house's regard once a feast, renown once a festival month at Favoured
     Morrandt's hunt (each hero, once a stay)        a day with the house's huntsmen: experience and the house's regard;
                                                     a boar's tusk now and then costs an hour of mending
   The house's perk (houses.js HOUSES[k].perkText) is said on the great hall's sheet and at court, where it comes from.
   Small and capped by design; nothing here pays gold. Draws only on the stream the life engine passes in, so a stay
   replays exactly. State: g.realm.seats = {court: {place:name: stay}, hunt: {...}, asked: {house: day}, feast: {feast:day: first},
   renown: {house: month}} (made lazily, so old saves load as they were). */
import { addRep, fixHouses, HOUSES, REP_TIERS, repTier } from './houses.js';
import { placeById } from './world.js';
import { SITES, blocked, dayNo, DAY } from './realm.js';
import { like } from './classes.js';
import { addRegard } from './places.js';

export const SEAT_TUNE = {
  court: {rep: 5, trusted: 2, regard: 1, xp: .003, mood: .05},
  ask: {every: 7, hearing: 4, days: 3},
  feast: {rep: 6, mood: .1, bond: .02, renownAt: 300},
  hunt: {p: .62, ranger: .15, knight: .05, rep: 5, xp: .004, tusk: .12}};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const has = (h, t) => !!h && (h.traits || []).includes(t);
const S0 = g => { const R = g.realm, S = R.seats || (R.seats = {}); for (const k of ['court', 'hunt', 'asked', 'feast', 'renown']) if (!S[k]) S[k] = {}; return S; };
/* the house whose seat a place is (null elsewhere) */
export const seatHouse = place => { const P = placeById(place); return P && P.seat && HOUSES[P.seat] ? P.seat : null; };
const short = k => HOUSES[k].name.replace('House ', '');
const manorName = k => k === 'varrow' ? 'Varrow House' : k === 'ashcombe' ? 'Ashcombe Hall' : 'the Morrandt Keep';
export const SEAT_HALL = k => `${short(k)}'s great hall`;
export const SEAT_MANOR = manorName;
/* the line the great hall's sheet shows (view/lifesheet.js): where the house stands with the guild, and its perk */
export function seatLine(g, place){
  const k = seatHouse(place); if (!k) return null; const H = fixHouses(g), v = H.rep[k] || 0, t = repTier(v), h = HOUSES[k];
  const perk = t >= 3 ? `Its perk is the guild's: ${h.perkText}` : `At Trusted it grants its perk: ${h.perkText}`;
  return `${h.name} holds court here ("${h.words}"). It counts the guild as ${REP_TIERS[t][1]}. ${perk}`;
}

/* ------------------------------------------------------------------ the activities */
function court(g, L, name, place, H, r, X){
  const k = seatHouse(place), T = SEAT_TUNE.court, S = S0(g), h = g.heroes[name], Hh = fixHouses(g); S.court[place + ':' + name] = L.since || 0;
  const t = repTier(Hh.rep[k] || 0), n = t >= 3 ? T.trusted : T.rep; addRep(g, k, n, 'court');
  const done = []; if (t >= 3) done.push(`${HOUSES[k].name} keeps its word to the guild: ${HOUSES[k].perkText}`);
  const fx = {mood: T.mood + (has(h, 'proud') || has(h, 'glory') ? .02 : 0), xp: T.xp, regard: T.regard};
  const how = t >= 3 ? 'is given a seat at the high table beside the lord' : t >= 1 ? 'is called up to the high table to give the guild\'s news' : 'waits through the morning\'s petitions and is heard at last';
  return {fx, luck: 0, done, text: `{hero} attends the court of ${HOUSES[k].name} in its great hall at {place} and ${how}.`};
}
function ask(g, L, name, place, H, r, X){
  const k = seatHouse(place), T = SEAT_TUNE.ask, S = S0(g), Hh = fixHouses(g), day = dayNo(g), h = HOUSES[k]; S.asked[k] = day;
  if ((Hh.rep[k] || 0) < REP_TIERS[1][0]){ addRep(g, k, T.hearing, 'ask');
    return {fx: {mood: .02}, luck: 0, done: [], text: `{hero} asks ${h.name}'s steward at ${manorName(k)} for a patron contract; he hears the guild out, writes its name down and says the house gives its contracts to those it knows.`}; }
  const cands = SITES.filter(s => h.band.includes(s.grade) && !blocked(g, s) && !(g.realm.trip && g.realm.trip.site === s.id));
  if (!cands.length || Hh.patron[k]) return {fx: {mood: .02}, luck: 0, done: [], text: `{hero} calls on ${h.name}'s steward at ${manorName(k)}; the house has nothing more for the guild this week.`};
  const s = r.pick(cands); Hh.patron[k] = {site: s.id, until: (g.clock || 0) + T.days*DAY, posted: day, asked: true};
  X.feed(`${h.name}'s steward gives ${name} a patron contract in person at ${manorName(k)}: clear ${s.name} within three days, for half again the gold.`, true);
  return {fx: {mood: .05}, luck: 1, done: [`A patron contract: ${s.name}, within three days, for half again the gold.`],
    text: `{hero} asks ${h.name}'s steward at ${manorName(k)} for work, and he unrolls the house's map: ${s.name}, cleared within three days.`};
}
export const SEAT_FEAST = {varrow: 'loafmass', ashcombe: 'roadfeast', morrandt: 'holdnight'};
const FEAST_TEXT = {
  loafmass: ['{hero} carries a loaf of the new flour up to the high table at {place}, and the lord of Varrow breaks it for the whole village.', 'Loaf Mass at {place}: {hero} eats new bread with the millers in the great hall until the candles burn down.'],
  roadfeast: ['{hero} sits down at Ashcombe\'s long tables among carters, pilgrims and a coach full of strangers, and the lady of the house serves the first dish herself.', 'The Wayfarers\' Feast at {place}: {hero} swaps road stories with a drover and a tinker under the Ashcombe banners.'],
  holdnight: ['Hold Night at {place}: {hero} stands with the Morrandt men-at-arms while the old lord names everyone who held the north this year.', '{hero} drinks to the north at the Morrandt Keep\'s high table, horn by horn, until the fire burns low.']};
function feast(g, L, name, place, H, r, X){
  const k = seatHouse(place), T = SEAT_TUNE.feast, S = S0(g), day = Math.floor(H/24), act = SEAT_FEAST[k];
  const key = `${k}:${day}`, first = !S.feast[key]; for (const q of Object.keys(S.feast)) if (+q.split(':')[1] < day - 3) delete S.feast[q];
  const fx = {mood: T.mood, bondAll: T.bond, regard: 1}, done = []; let text = r.pick(FEAST_TEXT[act] || FEAST_TEXT.loafmass);
  if (first){ S.feast[key] = name; addRep(g, k, T.rep, 'feast'); const month = Math.floor(day/28), Hh = fixHouses(g);
    if ((Hh.rep[k] || 0) >= T.renownAt && S.renown[k] !== month){ S.renown[k] = month; fx.renown = 1;
      done.push(act === 'holdnight' ? 'The old lord raises his horn to the guild by name, and the hall drinks to it.' : `${HOUSES[k].name} names the guild among its friends before the hall.`); } }
  return {fx, luck: 0, done, text};
}
function hunt(g, L, name, place, H, r, X){
  const k = seatHouse(place) || 'morrandt', T = SEAT_TUNE.hunt, S = S0(g), h = g.heroes[name]; S.hunt[place + ':' + name] = L.since || 0;
  const p = clamp(T.p + (like(h.cls, ['ranger']) ? T.ranger : 0) + (like(h.cls, ['knight']) ? T.knight : 0) + (has(h, 'brave') ? .04 : 0) - (has(h, 'cautious') ? .03 : 0), .3, .85);
  if (r() < p){ addRep(g, k, T.rep, 'hunt'); return {fx: {mood: .08, xp: T.xp, bond: .02}, luck: 1, done: [], text: '{hero} rides out with the Morrandt huntsmen into the pines above {place}, and the boar is brought back across a pony to the keep\'s kitchens.'}; }
  if (r() < T.tusk) return {fx: {mood: -.02, xp: T.xp/2, wound: 1}, luck: -1, done: ['A boar\'s tusk: an hour of mending.'], text: 'The boar turns in the thicket above {place} and catches {hero} a glancing blow before the huntsmen\'s spears bring it down.'};
  return {fx: {mood: -.01, xp: T.xp/2}, luck: -1, done: [], text: '{hero} rides with the Morrandt huntsmen all day through the snow above {place}; the hounds lose the scent at the river.'};
}
export const SEATS_DONE = {seatcourt: court, patronask: ask, loafmass: feast, roadfeast: feast, holdnight: feast, seathunt: hunt};
export const SEAT_ACTS = Object.keys(SEATS_DONE);
/* may a hero take part now: the flags the activities' conditions read (c.pu) */
export function seatsCtx(g, L, name, place, H){
  const k = seatHouse(place); if (!k) return {}; const S = (g.realm && g.realm.seats) || {}, stay = L.since || 0, Hh = fixHouses(g);
  const asked = S.asked && S.asked[k], wk = SEAT_TUNE.ask.every;
  return {courtOk: !(S.court && S.court[place + ':' + name] === stay), askOk: !(asked != null && dayNo(g) - asked < wk) && !Hh.patron[k],
    huntOk: k === 'morrandt' && !(S.hunt && S.hunt[place + ':' + name] === stay)};
}
/* the great hall's and the manor's lines on their building sheets (view/lifesheet.js): where the house stands with the
   guild, its perk and where it comes from, and the patron contract asked for in person */
export function seatLines(g, P, svc, H){ if (!P || !P.seat || !g.realm || (svc !== 'seathall' && svc !== 'manor')) return []; const k = seatHouse(P.id); if (!k) return [];
  const out = [], Hh = fixHouses(g), t = repTier(Hh.rep[k] || 0), S = g.realm.seats || {}, asked = S.asked && S.asked[k], p = Hh.patron[k];
  out.push({text: seatLine(g, P.id), col: t >= 3 ? 'gold' : 'cream', tip: 'house:' + k});
  if (svc === 'manor') out.push({text: p ? `A patron contract stands: ${(SITES.find(s => s.id === p.site) || {name: 'a site'}).name}.` : t < 1 ? 'The steward gives the house\'s contracts to those it knows: from Acquainted, a hero may ask him for one in person, once a week.'
    : asked != null && dayNo(g) - asked < SEAT_TUNE.ask.every ? 'The steward has given the guild its contract for the week.' : 'A hero may ask the steward here for a patron contract in person, once a week.', col: p ? 'gold' : 'faint', tip: 'sig:house-seats'});
  return out; }

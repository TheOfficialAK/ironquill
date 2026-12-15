/* The household of the Guild Quarter (iq-m5-041; signed off by the user in round 4, 30 Oct, every effect as on the card).
   Helpers who are not heroes work for the guild: novices, porters, cooks, clerks, couriers, scouts, healers' aides,
   apprentices, grooms, gardeners, and (with the Treasury's chapter houses) chapter stewards. They never fight: in a raid
   they bar themselves in the chapel (or the lodge) and are never hurt. They live in the household lodge, raised on its old
   foundation once the hall is restored; its beds (and, as the seat grows, the lofts over the workshops) set how many
   there can be: none at the ruin, up to 6 once the hall is restored, 18 with the grounds, 40 at the seat of the guild.
   Each kind of helper comes with the building they work in (cooks with the tavern, clerks with the archive...). The
   Steward hires them within the Purse while the Charter's BUILDING AND HIRING switch is the Steward's; otherwise the
   player hires and lets go from the HOUSEHOLD (under SQUADS, HELPERS AND ORDERS on the Guild screen). Nobody appears without travelling: a new helper walks
   in from Greywater, and every errand is a real journey along the roads (on the realm map like the couriers), so a helper
   out on one is not in the Quarter. Wages are paid daily and booked in the ledger as Household.
   Each kind's effect is small and holds in full when the kind is fully staffed for the size of the seat (the WANT table);
   with fewer it holds in part. None of them gives renown or levels, so the three-month road is never shortened.
   Deterministic: names, hires, errands and the novice who asks to train are seeded from the realm and the day. */
import { anyCls } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { DAY, HOUR, dayNo, rankIndex, siteById, SITES, HALL, along } from './realm.js';
import { hallStage } from './hallgrid.js';
import { pathBetween, legHours, placePt } from './company.js';
import { withNights, legAt } from './travel.js';
import { spend } from './ledger.js';
import { injured, guildLevel, recruitFee } from './hall.js';
import { TRAITS } from './people.js';
import { seasonOfDay } from './ledger.js';

/* the tuning: beds by the seat's stage; a day's hires at most; the novice's chance a day (full staffing) */
export const HOUSE_TUNE = {beds: [0, 6, 18, 40], hires: 2, noviceP: .06, noviceFee: .25, off: false};      // off: the balance harness's before (no household)
/* each kind of helper: what they are called, their daily wage (a novice works for board: half a gold for their keep),
   what brings them, how many a seat of each stage wants (ruin, restored, grounds, seat), their effect in a line, and
   their work in the Quarter (view/hallmap.js) */
export const ROLES = {
  novice:     {name: 'Novices', one: 'novice', wage: .5, board: true, arrive: 'the lodge', want: [0, 2, 3, 6], fx: 'Hall upkeep 10% less; now and then one with grit asks to train as a recruit (at most one a season).'},
  porter:     {name: 'Porters', one: 'porter', wage: 1, arrive: 'the lodge', want: [0, 1, 2, 4], fx: 'The Company sets out from the hall with 1 more of each supply it ran short of.'},
  cook:       {name: 'Cooks', one: 'cook', wage: 1, arrive: 'the tavern', want: [0, 1, 2, 4], fx: 'Resting mood rises 5% faster at the hall.'},
  clerk:      {name: 'Clerks', one: 'clerk', wage: 2, arrive: 'the archive', want: [0, 1, 1, 3], fx: 'Materials and courier orders 5% cheaper.'},
  courier:    {name: 'Couriers', one: 'courier', wage: 2, arrive: 'the lodge, rank D', want: [0, 1, 1, 3], fx: 'Courier fees a quarter less, and couriers 10% faster.'},
  scout:      {name: 'Scouts', one: 'scout', wage: 2, arrive: 'the map room', want: [0, 1, 2, 3], fx: 'A raid is spotted 2 days ahead instead of 1.'},
  aide:       {name: 'Healers\' aides', one: 'healer\'s aide', wage: 1, arrive: 'the infirmary', want: [0, 1, 2, 4], fx: 'Wounds at the hall mend 10% faster.'},
  apprentice: {name: 'Apprentices', one: 'apprentice', wage: 1, arrive: 'the forge', want: [0, 1, 2, 4], fx: 'Forge orders 10% faster.'},
  groom:      {name: 'Grooms', one: 'groom', wage: 1, arrive: 'the stables', want: [0, 0, 1, 3], fx: 'Journeys that start at the hall 5% quicker.'},
  gardener:   {name: 'Gardeners', one: 'gardener', wage: 1, arrive: 'rank C (the grounds)', want: [0, 0, 2, 4], fx: 'Draughts 10% cheaper; the grounds kept tidy.'},
  chapter:    {name: 'Chapter stewards', one: 'chapter steward', wage: 4, arrive: 'the chapter houses', want: null, fx: 'Each runs one of the guild\'s chapter houses far from the hall.'}};
export const ROLE_ORDER = ['novice', 'porter', 'cook', 'clerk', 'courier', 'scout', 'aide', 'apprentice', 'groom', 'gardener', 'chapter'];
/* who the Steward hires first, by the Purse */
const PRIORITY = {
  Arm: ['porter', 'apprentice', 'aide', 'scout', 'cook', 'novice', 'clerk', 'courier', 'groom', 'gardener', 'chapter'],
  Build: ['novice', 'clerk', 'cook', 'apprentice', 'porter', 'aide', 'scout', 'gardener', 'courier', 'groom', 'chapter'],
  Save: ['novice', 'clerk', 'gardener', 'courier', 'cook', 'aide', 'porter', 'apprentice', 'scout', 'groom', 'chapter']};
/* the Save Purse keeps a leaner household: about three in five of what the seat wants (one at least of each kind) */
const SAVE_SHARE = .6;

/* every term the player sees, explained (the glossary helper wires these into the tap popup at merge): {title, what, forWhat} */
export const HOUSEHOLD_TIPS = {
  household: {title: 'The household', what: 'Helpers who are not heroes and never fight: they keep the Guild Quarter running and run the guild\'s errands.', forWhat: 'Each kind gives a small lasting help, in full once there are as many as the seat wants.'},
  lodge: {title: 'The household lodge', what: 'The long house in the west of the Quarter where the household sleeps and eats, raised on its old foundation once the hall is restored.', forWhat: 'Its beds, and the lofts over the workshops as the seat grows, set how many helpers the guild can keep.'},
  wages: {title: 'Household wages', what: 'What the helpers are paid each day, booked in the ledger as Household. Novices work for their board.', forWhat: 'Unpaid helpers leave; the Steward never hires below the reserve.'},
  novice: {title: 'Novices', what: 'Young folk who sweep, scrub and fetch about the Quarter for their board.', forWhat: 'Hall upkeep is 10% less, and now and then one with grit asks to train as a recruit (at most one a season).'},
  porter: {title: 'Porters', what: 'Strong backs who fetch stores from Greywater and pack the Company\'s kit.', forWhat: 'The Company sets out from the hall with one more of each supply it ran short of last time.'},
  cook: {title: 'Cooks', what: 'They keep the tavern\'s hearth and the long tables fed.', forWhat: 'Heroes resting at the hall recover their mood 5% faster.'},
  clerk: {title: 'Clerks', what: 'They keep the guild\'s letters, orders and accounts in the archive.', forWhat: 'Materials and couriers\' orders cost 5% less.'},
  courier: {title: 'Couriers', what: 'The guild\'s own riders, who carry its orders to the towns.', forWhat: 'Courier fees are a quarter less and couriers ride 10% faster.'},
  scout: {title: 'Scouts', what: 'Riders who watch the roads round the hall.', forWhat: 'A coming raid is spotted two days ahead instead of one, so the Company and the squads have time to come home.'},
  aide: {title: 'Healers\' aides', what: 'They help in the infirmary: dressings, broth and clean linen.', forWhat: 'Wounds mend 10% faster for heroes at the hall.'},
  apprentice: {title: 'Apprentices', what: 'They work the bellows and fetch iron for the forge.', forWhat: 'Forge orders are done 10% faster.'},
  groom: {title: 'Grooms', what: 'They keep the stables and have the horses saddled at dawn.', forWhat: 'Journeys that start at the hall are 5% quicker.'},
  gardener: {title: 'Gardeners', what: 'They tend the kitchen garden, the herb beds and the orchard.', forWhat: 'Draughts cost 10% less, and the grounds are kept tidy.'},
  chapter: {title: 'Chapter stewards', what: 'Trusted hands who live in the guild\'s chapter houses far from the hall.', forWhat: 'Each runs one chapter house while the Company is away from it.'}};

/* ---------------------------------------------------------------- the record */
export function fixHousehold(g){
  const R = g && g.realm; if (!R) return null;
  const H = R.household || (R.household = {}), D = {list: [], n: 1, errands: [], log: [], noviceSeason: -1, paid: 0, hiredDay: 0}; for (const k in D) if (H[k] === undefined) H[k] = D[k];
  return H;
}
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
const rankOf = g => rankIndex((g.realm && g.realm.rank) || 'F');
export const chapters = g => Object.keys((g.realm && g.realm.chapters) || {});
/* the lodge stands (raised on its old foundation) once the hall is restored */
export const lodgeUp = g => hallStage(g) >= 1;
/* the beds the household has now */
export const beds = g => HOUSE_TUNE.beds[hallStage(g)] || 0;
/* is a kind of helper open to the guild now (the building they work in stands), and why not */
export function roleOpen(g, role){
  const rooms = g.rooms || {}, up = lodgeUp(g);
  if (!up) return false;
  switch (role){
    case 'novice': case 'porter': return true;
    case 'cook': return (rooms.tavern || 0) > 0;
    case 'clerk': return (rooms.archive || 0) > 0;
    case 'courier': return rankOf(g) >= 2;
    case 'scout': return (rooms.maproom || 0) > 0;
    case 'aide': return (rooms.infirmary || 0) > 0;
    case 'apprentice': return (rooms.forge || 0) > 0;
    case 'groom': return rankOf(g) >= 4;          // the stables are raised at rank B (sim/hallgrid.js GROUNDS_B)
    case 'gardener': return rankOf(g) >= 3;
    case 'chapter': return chapters(g).length > 0;
  }
  return false;
}
/* how many of a kind the seat wants now (0 when the kind is not open) */
export function wantOf(g, role){
  if (!roleOpen(g, role)) return 0;
  if (role === 'chapter') return chapters(g).length;
  return ROLES[role].want[hallStage(g)] || 0;
}
/* the household's members: [{id, name, role, since, state: 'coming' | 'home' | 'errand' | 'chapter', at}] */
export const members = g => (fixHousehold(g) || {list: []}).list;
export const countOf = (g, role, live) => members(g).filter(m => m.role === role && (!live || stateOf(g, m) !== 'coming')).length;
/* where a helper is now, worked out from the clock (never stale): 'coming', 'chapter', 'errand' or 'home' */
export function stateOf(g, m){ const now = g.clock || 0; if (m.state === 'coming' && now < (m.at || 0)) return 'coming'; if (m.post) return now < (m.at || 0) ? 'coming' : 'chapter';
  return ((g.realm.household || {}).errands || []).some(e => e.who === m.id && e.start <= now && now < e.end) ? 'errand' : 'home'; }
/* how fully a kind is staffed: 0 to 1 (helpers on the road to join do not count yet) */
export function staffed(g, role){ const w = wantOf(g, role); if (!w) return 0; return Math.min(1, countOf(g, role, true) / w); }
/* the household's effects now, as multipliers and amounts (1 or 0 when nobody does the work) */
export function hhFx(g){
  if (!g || !g.realm || !g.realm.household || !g.realm.household.list.length) return NONE;
  const f = r => staffed(g, r);
  return {upkeep: 1 - .1*f('novice'), mood: 1 + .05*f('cook'), mat: 1 - .05*f('clerk'), order: 1 - .05*f('clerk'), courierFee: 1 - .25*f('courier'), courierPace: 1 - .1*f('courier'),
    warn: f('scout'), mend: .1*f('aide'), forge: 1 + .1*f('apprentice'), journey: 1 - .05*f('groom'), draught: 1 - .1*f('gardener'), porter: f('porter'), tidy: f('gardener')};
}
const NONE = Object.freeze({upkeep: 1, mood: 1, mat: 1, order: 1, courierFee: 1, courierPace: 1, warn: 0, mend: 0, forge: 1, journey: 1, draught: 1, porter: 0, tidy: 0});
/* a day's wages for the whole household (the Steward's reserve counts them) */
export const householdWages = g => members(g).reduce((a, m) => a + (ROLES[m.role] ? ROLES[m.role].wage : 0), 0);

/* ---------------------------------------------------------------- names */
const FIRST = ['Wenna', 'Tam', 'Hob', 'Elsie', 'Mags', 'Col', 'Dora', 'Nan', 'Perkin', 'Sim', 'Jory', 'Bet', 'Will', 'Hal', 'Ada', 'Kit', 'Ned', 'Moll', 'Wat', 'Joan', 'Rafe', 'Tib', 'Cicely', 'Ralph',
  'Dickon', 'Maud', 'Piers', 'Annot', 'Gib', 'Hodge', 'Letty', 'Mabel', 'Noll', 'Orrin', 'Prue', 'Robin', 'Sib', 'Tilda', 'Umfrey', 'Wilkin', 'Avice', 'Benet', 'Clem', 'Dawe', 'Emmot', 'Fulk', 'Gyll', 'Hankin'];
const SECOND = ['Tallis', 'Brewer', 'Thatcher', 'Combe', 'Fletcher', 'Miller', 'Fowler', 'Wainwright', 'Croft', 'Hayward', 'Shepherd', 'Webb', 'Cooper', 'Mason', 'Baker', 'Hollins', 'Pound', 'Rushby', 'Sawyer', 'Tanner',
  'Weaver', 'Ackroyd', 'Bligh', 'Cotter', 'Dyer', 'Glover', 'Hooper', 'Lister', 'Marlow', 'Nutter', 'Pargeter', 'Quiller', 'Reeve', 'Salter', 'Turner', 'Verrall'];
function newName(g, id){
  const used = new Set([...Object.keys(g.heroes || {}), ...members(g).map(m => m.name), ...(g.recruits || []).map(p => p.name)]), r = rng(hashSeed('hhname', g.realm.seed, id));
  for (let k = 0; k < 80; k++){ const n = `${r.pick(FIRST)} ${r.pick(SECOND)}`; if (!used.has(n)) return n; }
  return `${r.pick(FIRST)} ${r.pick(SECOND)} ${id}`;
}

/* ---------------------------------------------------------------- hiring and letting go */
/* why a kind cannot be hired now, or null */
export function whyNoHire(g, role){
  if (!lodgeUp(g)) return 'The household lodge is still a foundation: restore the hall first.';
  if (!ROLES[role] || !roleOpen(g, role)) return `${ROLES[role] ? ROLES[role].name : 'They'} come with ${ROLES[role] ? ROLES[role].arrive : 'a building the guild lacks'}.`;
  if (members(g).length >= beds(g)) return `Every bed in the household is taken (${beds(g)}).`;
  const w = wantOf(g, role);
  if (!w) return `The seat has no work for ${ROLES[role].name.toLowerCase()} yet: it wants them once it grows.`;
  if (countOf(g, role) >= w) return `Full: the seat has work for ${w} ${w === 1 ? ROLES[role].one : ROLES[role].name.toLowerCase()} now, and more come with its growth.`;
  return null;
}
/* take on a helper: they walk in from Greywater (by: 'steward' or 'you'); returns the member or null */
export function hireHelper(g, role, by){
  if (whyNoHire(g, role)) return null;
  const H = fixHousehold(g), id = H.n++, name = newName(g, id), now = g.clock || 0;
  const m = {id, name, role, since: dayNo(g), state: 'coming', by: by || 'steward'};
  // a chapter steward goes to a chapter house that has none (Treasury I's chapter houses); everyone else to the hall
  if (role === 'chapter') m.post = chapters(g).find(pl => !members(g).some(q => q.role === 'chapter' && q.post === pl)) || chapters(g)[0];
  H.list.push(m);
  // the walk in from Greywater, a real journey (on the realm map like the couriers)
  const e = errand(g, m, 'come', 'town', m.post || 'hall', now, 0, null);
  m.at = e.end;
  feed(g, `${by === 'you' ? 'You take on' : 'The Steward takes on'} ${name} as ${/^[aeiou]/.test(ROLES[role].one) ? 'an' : 'a'} ${ROLES[role].one} for the household (${wageWord(role)}); ${name.split(' ')[0]} walks over from Greywater.`);
  return m;
}
/* let a helper of this kind go (the one hired last); returns the name or null */
export function letGo(g, role, why){
  const H = fixHousehold(g), L = H.list.filter(m => m.role === role && m.state !== 'chapter'); if (!L.length) return null;
  const m = L.sort((a, b) => b.id - a.id)[0]; dropMember(g, m);
  feed(g, why ? `${m.name}, a ${ROLES[role].one}, leaves the household: ${why}.` : `${m.name}, a ${ROLES[role].one}, is let go from the household with a week's thanks.`, why ? {bad: true} : undefined);
  return m.name;
}
function dropMember(g, m){ const H = fixHousehold(g); H.list = H.list.filter(q => q !== m); H.errands = H.errands.filter(e => e.who !== m.id || e.kind === 'leave'); }
const wageWord = role => ROLES[role].board ? 'board, half a gold a day' : `${ROLES[role].wage} gold a day`;

/* what the Steward aims for of each kind now, by the Purse */
export function stewardWant(g, role){ const w = wantOf(g, role); if (!w) return 0; return ((g.charter || {}).purse === 'Save') ? Math.max(1, Math.round(w*SAVE_SHARE)) : w; }

/* ---------------------------------------------------------------- errands: every one a journey */
/* the regular errands: who goes, how often (days), when they set out (hour), where, how long they stay there, and what for */
const ERRANDS = [
  {role: 'cook', every: 1, at: 6, to: 'town', stay: 1.5, what: 'buying the day\'s bread and meat at Greywater market'},
  {role: 'porter', every: 2, at: 8, to: 'town', stay: 1.5, what: 'fetching stores from Greywater with the handcart'},
  {role: 'clerk', every: 2, at: 9, to: 'town', stay: 2, what: 'taking the Steward\'s letters and orders to Greywater'},
  {role: 'gardener', every: 3, at: 7, to: 'town', stay: 2.5, what: 'taking the garden\'s produce to Greywater market'},
  {role: 'aide', every: 3, at: 10, to: 'town', stay: 1, what: 'fetching herbs and linen from the temple in Greywater'},
  {role: 'apprentice', every: 4, at: 8, to: 'town', stay: 2, what: 'fetching iron and charcoal from Greywater'},
  {role: 'scout', every: 1, at: 13, to: 'watch', stay: .5, what: 'riding out to watch the roads round the hall'}];
/* one leg of an errand: {pts, legs, hours} at pace (riders are quicker) */
function legOf(g, a, b, at, pace){
  const p = pathBetween(a, b, g), q = p.slice(); q.legs = p.legs; q.hours = legHours(g, p) * (pace || 1); q.fare = p.fare;
  const w = withNights(q, ((at || 0) % DAY) / HOUR); return {pts: p.map(x => x.slice()), legs: w.legs || null, hours: Math.max(.3, w.hours || q.hours)};
}
/* make an errand: kind 'come' (a new helper walking in), 'run' (there and back), 'leave' (walking away for good) */
function errand(g, m, kind, from, to, start, stay, what, pace){
  const H = fixHousehold(g), out = legOf(g, from, to, start, pace);
  const e = {id: H.n++, who: m.id, name: m.name, role: m.role, kind, from, to, start, arrive: start + out.hours*HOUR, out, what: what || null};
  if (kind === 'run'){ e.leave = e.arrive + (stay || 0)*HOUR; e.back = legOf(g, to, from, e.leave, pace); e.end = e.leave + e.back.hours*HOUR; }
  else e.end = e.arrive;
  H.errands.push(e); return e;
}
/* the places a scout rides to: the three charted sites nearest the hall (by the day) */
function watchPoint(g, day){
  const S = SITES.filter(s => !s.gone && g.realm.sites[s.id] && g.realm.sites[s.id].state !== 'rumour').map(s => [s, Math.hypot(s.x - HALL.x, s.y - HALL.y)]).sort((a, b) => a[1] - b[1] || (a[0].id < b[0].id ? -1 : 1)).slice(0, 3);
  return S.length ? S[day % S.length][0].id : 'town';
}
/* the errands out now (and the walkers coming to join) */
export const errandsOut = g => ((g.realm && g.realm.household && g.realm.household.errands) || []).filter(e => e.start <= (g.clock || 0) && (g.clock || 0) < e.end);
/* where an errand is on the map now: {x, y, dx, dy, mode, back, town} or null */
export function errandAt(g, e){
  const now = g.clock || 0; if (now >= e.end || now < e.start) return null;
  let L, f;
  if (now < e.arrive){ L = e.out; f = (now - e.start)/Math.max(1, e.arrive - e.start); }
  else if (e.kind === 'run' && now < e.leave) return {town: true, x: placePt(e.to)[0], y: placePt(e.to)[1], dx: 0, dy: 0, mode: 'town'};
  else if (e.kind === 'run'){ L = e.back; f = (now - e.leave)/Math.max(1, e.end - e.leave); }
  else return null;
  if (!L || !L.pts) return null; f = Math.max(0, Math.min(1, f)); const at = legAt(L.legs, f), p = along(L.pts, at.l);
  return {x: p[0], y: p[1], dx: p[2] || 0, dy: p[3] || 0, mode: at.mode, back: now >= e.arrive};
}
/* a helper's whereabouts in words (the Guild screen) */
export function whereWord(g, m){
  const e = errandsOut(g).find(q => q.who === m.id); if (!e) return m.state === 'chapter' ? 'at the chapter house' : 'in the Quarter';
  const now = g.clock || 0, nm = e.to === 'town' ? 'Greywater' : (siteById(e.to) || {}).name || 'the roads';
  if (e.kind === 'come') return `walking over from Greywater, at the hall in about ${Math.max(1, Math.round((e.end - now)/HOUR))} h`;
  return now < e.arrive ? `on the road to ${nm}` : now < (e.leave || 0) ? `in ${nm}` : `on the way back from ${nm}`;
}

/* ---------------------------------------------------------------- once a day (from the Steward's day, sim/steward.js) */
export function householdDay(g, steward){
  const H = fixHousehold(g); if (!H || HOUSE_TUNE.off) return; const day = dayNo(g), now = g.clock || 0;
  // wages first: a helper left unpaid goes home (the last taken on first)
  const due = Math.ceil(householdWages(g));      // a novice's board is half a gold: the day's wages are paid in whole coins
  if (due > 0){ if (g.gold >= due){ spend(g, due, 'household'); H.paid += due; }
    else { const m = H.list.slice().sort((a, b) => b.id - a.id)[0]; if (m){ const pay = Math.max(0, Math.floor(Math.min(g.gold, due - ROLES[m.role].wage))); if (pay > 0){ spend(g, pay, 'household'); H.paid += pay; } leaveOnFoot(g, m, 'the coffers could not pay the household\'s wages'); } } }
  // a novice with grit asks to train (at most one a season); they join the recruits at the hall's tavern list
  noviceAsks(g, day);
  // the Steward's hiring, by the Purse, while the Charter leaves it to the Steward
  if (steward && g.charter && g.charter.stewardBuilds !== false) stewardHire(g, steward.reserve);
  // the day's errands
  planErrands(g, day);
  // forget errands long done
  H.errands = H.errands.filter(e => now - e.end < DAY);
}
/* a helper leaves on foot for Greywater (unpaid): they walk out of the Quarter, a journey like any other */
function leaveOnFoot(g, m, why){
  const H = fixHousehold(g); H.list = H.list.filter(q => q !== m);
  errand(g, m, 'leave', 'hall', 'town', g.clock || 0, 0, null);
  H.log.push({day: dayNo(g), text: `${m.name} (${ROLES[m.role].one}) left: ${why}.`}); if (H.log.length > 12) H.log.shift();
  feed(g, `${m.name}, a ${ROLES[m.role].one}, leaves the household: ${why}.`, {bad: true});
}
function stewardHire(g, reserve){
  const H = fixHousehold(g), purse = (g.charter || {}).purse || 'Arm', order = PRIORITY[purse] || PRIORITY.Arm; let n = 0;
  for (let pass = 0; pass < HOUSE_TUNE.hires && n < HOUSE_TUNE.hires; pass++){
    for (const role of order){ if (n >= HOUSE_TUNE.hires) break; if (countOf(g, role) >= stewardWant(g, role)) continue;
      if (whyNoHire(g, role)) continue;
      // a month of the new wage on top of the reserve
      if (g.gold < (reserve || 0) + 28*(householdWages(g) + ROLES[role].wage)) return;
      if (hireHelper(g, role, 'steward')){ n++; H.hiredDay = dayNo(g); } } }
}
function noviceAsks(g, day){
  const H = fixHousehold(g), f = staffed(g, 'novice'), season = seasonOfDay(day); if (!f || H.noviceSeason === season) return;
  const r = rng(hashSeed('noviceasks', g.realm.seed, day)); if (!(r() < HOUSE_TUNE.noviceP*f)) return;
  const nv = H.list.filter(m => m.role === 'novice' && stateOf(g, m) === 'home'); if (!nv.length) return;
  const m = nv[Math.floor(r()*nv.length)], cls = anyCls(r), T0 = Object.keys(TRAITS), grit = r.pick(['brave', 'loyal', 'strong', 'vigilant'].filter(t => T0.includes(t)));
  const other = r.pick(T0.filter(t => t !== grit && !(grit === 'brave' && t === 'cautious')));
  const lv = Math.max(1, guildLevel(g) - 4), acumen = Math.round((.45 + r()*.2)*100)/100;
  const p = {name: m.name, cls, traits: [grit, other], acumen, lv, fee: Math.max(5, Math.round(recruitFee(acumen, lv)*HOUSE_TUNE.noviceFee)), novice: true, key: 'n:' + m.id};
  (g.recruits || (g.recruits = [])).push(p); H.noviceSeason = season;
  H.list = H.list.filter(q => q !== m); H.errands = H.errands.filter(e => e.who !== m.id);
  feed(g, `${m.name}, a novice of the household with more grit than most, asks to train as a ${cls}. ${m.name.split(' ')[0]} is on the hall's list of recruits, for a small fee.`, {good: true});
}
function planErrands(g, day){
  const H = fixHousehold(g), R = g.realm.raids || {}; if (R.plan || R.live) return;      // with raiders about, the household stays in
  const base = (day - 1)*DAY;
  for (const E of ERRANDS){ if ((day + E.role.length) % E.every) continue;
    const who = H.list.filter(m => m.role === E.role && stateOf(g, m) !== 'coming' && !m.post); if (!who.length) continue;
    const m = who[day % who.length], to = E.to === 'watch' ? watchPoint(g, day) : E.to;
    const start = base + E.at*HOUR; if (start < (g.clock || 0)) continue;
    if (H.errands.some(e => e.who === m.id && e.end > start)) continue;
    errand(g, m, 'run', 'hall', to, start, E.stay, E.what, E.role === 'scout' ? .6 : 1); }
}

/* ---------------------------------------------------------------- every hour (from basesHour, sim/camps.js) */
export function householdHour(g){
  const H = g.realm && g.realm.household; if (!H) return; const now = g.clock || 0;
  for (const m of H.list){
    const e = H.errands.find(q => q.who === m.id && q.start <= now && now < q.end);
    if (m.state === 'coming'){ if (now >= (m.at || 0)){ m.state = m.post ? 'chapter' : 'home'; m.joined = now; } continue; }
    if (m.state === 'chapter') continue;
    m.state = e ? 'errand' : 'home'; }
  // the healers' aides: a wound at the hall mends a tenth faster (an hour of mending and a tenth more each hour)
  const fx = hhFx(g);
  if (fx.mend > 0){ const away = awaySet(g);
    for (const [n, h] of Object.entries(g.heroes || {})){ if (away.has(n) || !injured(g, h)) continue; const left = h.injuredUntil - now; h.injuredUntil = now + Math.max(0, left - fx.mend*HOUR); } }
}
/* the heroes out of the hall (the Company away, the squads, the mending away), as sim/company.js awayNames says */
function awaySet(g){
  const T = g.realm && g.realm.trip, out = new Set();
  for (const q of (g.realm && g.realm.rejoin) || []) if (!(q.to === 'hall' && (q.phase === 'mend' || q.phase === 'wait'))) out.add(q.name);
  if (T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')) for (const n of [...T.party, ...(T.carry || [])]) out.add(n);
  for (const s of (g.squads && g.squads.list) || []) if (s.trip) for (const n of s.trip.party || s.members) out.add(n);
  return out;
}

/* ---------------------------------------------------------------- hooks for the other engines */
/* the porters' extra supplies for a Company setting out from the hall: {key: 1} for each supply it ran short of, as far as
   the porters are staffed (sim/trip.js puts it in the trip's mods; sim/run.js packs it) */
export function porterSupplies(g, from){
  const f = hhFx(g).porter; if (from !== 'hall' || !f) return null;
  const short = ((g.company && g.company.short) || []).slice(); if (!short.length) return null;
  const n = Math.max(1, Math.round(short.length*f)), out = {}; for (const k of short.slice(0, n)) out[k] = 1; return out;
}
/* a journey from the hall with the grooms' help: the path's hours a little shorter (before the nights are fitted) */
export function groomed(g, from, path){
  const k = hhFx(g).journey; if (from !== 'hall' || k >= 1 || !path) return path;
  path.hours = Math.max(.3, Math.round(legHours(g, path)*k*100)/100); return path;
}
/* the warning a guild has of a raid: days ahead the raiders are seen (1, or 2 with the scouts) */
export const raidWarnDays = g => 1 + hhFx(g).warn;
/* the chapter steward who runs a chapter house (Treasury I's H2 wires chapter houses into g.realm.chapters): their name or null */
export function chapterSteward(g, placeId){ const m = members(g).find(q => q.role === 'chapter' && q.post === placeId); return m ? m.name : null; }
/* the household in a line (the hall's card, the Guild screen) */
export function householdLine(g){
  const L = members(g); if (!lodgeUp(g)) return 'The household lodge is still a foundation; the household comes once the hall is restored.';
  if (!L.length) return `The household lodge stands empty: ${beds(g)} beds.`;
  const by = ROLE_ORDER.map(r => [r, L.filter(m => m.role === r).length]).filter(([, n]) => n);
  return `${L.length} of ${beds(g)} beds taken: ${listOf(by.map(([r, n]) => `${n} ${n === 1 ? ROLES[r].one : ROLES[r].name.toLowerCase()}`))}. Wages ${Math.round(householdWages(g)*10)/10} gold a day.`;
}
/* during a raid the household bars itself in: where (the chapel when it stands, else the lodge) */
export const shelterOf = g => ((g.rooms || {}).chapel || 0) > 0 ? 'chapel' : 'lodge';
export { ROLES as HOUSEHOLD_ROLES };

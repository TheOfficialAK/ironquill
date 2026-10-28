/* The Company's journey on the hall clock (iq-m5-012): from wherever it is resting (the hall, Greywater or a site's
   camp) it sets out for its next stop, the player's pick or the Steward's. A contract stop: it walks there, runs the
   dungeon, makes camp and rests. A move stop (the hall or Greywater): it walks there and rests. Every step is driven by
   the guild's clock and seeded randomness, so it plays out the same whether you watch it, fast-forward it or are away.
   Old saves may still hold a party walking home ('back'); it finishes the walk and rests at the hall. */
import { gainBook } from './skills.js';
import { rng, hashSeed } from './rng.js';
import { entrances, pickEntrance, entState } from './realm.js';
import { SITES, GRADES, HOUR, DAY, siteById, siteLevel, pickContract, travelHours, rollRoad, tripPath, dayNo, weatherAt, chart, blocked } from './realm.js';
import { chooseParty, ensureClasses, injured, guildLevel } from './hall.js';
import { stewardEquip, startOf, addToStash } from './guild.js';
import { stewardShop, takeDraughts } from './town.js';
import { stayHours, placeById, PLACES } from './world.js';
import { questSites } from './life.js';
import { legAt, modeName, withNights } from './travel.js';
const hourOfDay = g => ((g.clock || 0) % DAY) / HOUR;
import { directorRoster, championSpec } from './monsters.js';
import { offerMaster } from './forge.js';
import { relicPower } from './relics.js';
import { fixCompany, companyParty, nextStop, stewardNext, pathBetween, legHours, placeName, isStop, placePt } from './company.js';

/* how long the party rests at the hall between contracts, by the Charter's Care dial (in-game hours) */
const REST = {Push: 1, Balanced: 2.5, Protect: 5};
/* how much of the walk home a camp rest stands in for (tuned so the Company's contracts a day match iq-m5-011's) */
export const CAMP_TUNE = {k: .1};

/* the options a contract at this site runs with */
export function contractOpts(g, site, entK){
  if (entK == null && g.realm.trip && g.realm.trip.site === site.id) entK = g.realm.trip.ent;
  const E = entrances(site)[entK || 0] || entrances(site)[0];
  const G = GRADES[site.grade], r = rng(hashSeed(site.id, 'lts', E.k)), first = r() < .5 ? 'gravecaller' : 'sentinel';
  const lts = Array.from({length: G.floors}, (_, i) => i % 2 ? (first === 'gravecaller' ? 'sentinel' : 'gravecaller') : first);
  // the encounter director's roster for this visit (seeded by the trip, so a replay meets the same monsters)
  const T = g.realm.trip, seed = T && T.site === site.id && T.seed != null ? T.seed : visitSeed(g, site, E.k), ros = directorRoster(g, site, seed);
  return {level: Math.max(1, siteLevel(g, site) + E.off), grade: site.grade, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, lts, name: site.name, site: site.id, ent: E.k, entName: E.name,
    monsters: {list: ros.list, champ: championSpec(g, ros)}, weather: visitWeather(g, site, seed)};
}
/* what the weather is like underground this visit: the sky's weather felt below, by the site's terrain; seeded by the
   visit. Nothing falls from the sky in a dungeon:
   drip: rain seeping through the vaults (fire -5%); flood: a downpour or storm outside floods the low rooms (anyone
   wading moves 25% slower, fire -10%); mist: marsh vapour (sight -10%); fog: thick marsh fog (sight -20%, archers
   come closer); ash: ash sifting in from the cinder vents (fire +10%, the Cult +5%); frost: cold deep vaults (moves 5%
   slower); draft: wind moaning through the passages (arrows 10% weaker). Strength 0.6 to 1 scales each. */
export const WEATHER_IN = {
  marsh: [['fog', 45], ['mist', 25], ['drip', 10], ['clear', 20]], wood: [['drip', 30], ['mist', 15], ['draft', 10], ['clear', 45]],
  ash: [['ash', 50], ['draft', 15], ['clear', 35]], peaks: [['frost', 45], ['draft', 25], ['clear', 30]],
  hills: [['draft', 40], ['mist', 10], ['drip', 10], ['clear', 40]], farm: [['drip', 30], ['mist', 10], ['clear', 60]]};
export const WEATHER_NAME = {clear: 'Still air', fog: 'Thick fog', mist: 'Marsh vapour', drip: 'Rain seeping in', flood: 'Flooded halls', ash: 'Sifting ash', frost: 'Frost', draft: 'Cold drafts'};
export function visitWeather(g, site, seed){
  const r = rng(hashSeed(seed >>> 0, 'weather')), out = g && g.realm ? weatherAt(g) || {} : {}, wet = out.k === 'rain' || out.k === 'storm', heavy = wet && out.sev >= 3;
  const T = (WEATHER_IN[site.terrain] || WEATHER_IN.farm).map(([k, w]) => [k, k === 'drip' && wet ? w*2 + 15 : w]);
  if (heavy && site.terrain !== 'ash') T.push(['flood', 30]);                // a downpour above fills the low rooms below
  const k = r.weighted(T); return {k, strength: k === 'clear' ? 0 : Math.round((.6 + r()*.4)*100)/100};
}
/* the seed of the next visit to a site */
export const visitSeed = (g, site, k) => hashSeed(site.id, k || 0, (g.realm.sites[site.id] || {}).visits || 0, g.realm.seed, (g.clock || 0) | 0) >>> 0;

/* the Company as it can set out now (fit members and stand-ins), or null with the reason */
function fieldable(g, place){
  const H = n => g.heroes[n], T = g.realm.trip;
  if (place && place !== 'hall' && T){
    // away from the hall the Company can only set out with who is there: nobody walks in from the hall to stand in
    const present = [...(T.party || []), ...(T.carry || [])].filter(n => H(n)), names = present.filter(n => !injured(g, H(n))), hurt = present.filter(n => injured(g, H(n)));
    const stand = Object.fromEntries(Object.entries(T.stand || {}).filter(([, s]) => present.includes(s)));
    const lack = ['knight', 'cleric'].filter(c => !names.some(n => H(n).cls === c));
    if (lack.length || names.length < 3) return {names: null, hurt, present, why: hurt.length ? `waits for ${listNames(hurt)} to mend` : 'is short of hands'};
    return {names, stand, hurt, present};
  }
  const P = companyParty(g), names = P.names;
  const lack = ['knight', 'cleric'].filter(c => !names.some(n => H(n).cls === c));
  if (lack.length) return {names: null, why: waitWhy(g, lack)};
  if (names.length < 3){ const hurt = fixCompany(g).members.filter(n => H(n) && injured(g, H(n)));
    return {names: null, why: hurt.length ? `waits for ${listNames(hurt)} to mend (nobody else is free to stand in)` : 'waits for a third hero to be free'}; }
  return {names, stand: P.stand};
}
/* why the Company cannot set out without a knight or a cleric, in words that fit: who is mending, or that nobody of
   that calling is free */
function waitWhy(g, lack){
  const C = fixCompany(g), parts = lack.map(cls => { const m = C.members.find(n => g.heroes[n] && g.heroes[n].cls === cls && injured(g, g.heroes[n]));
    if (m) return {who: m, cls, mend: true}; const any = Object.entries(g.heroes).find(([, h]) => h.cls === cls && injured(g, h)); return {who: any ? any[0] : null, cls, mend: !!any}; });
  const mend = parts.filter(p => p.mend), none = parts.filter(p => !p.mend);
  const a = mend.length ? `waits for ${listNames(mend.map(p => p.who))} to mend` : '', b = none.length ? `has no ${listNames(none.map(p => p.cls))} free` : '';
  return `${[a, b].filter(Boolean).join(' and ')} (it needs a knight and a cleric to set out)`;
}
/* a line in the feed for each stand-in, the first time they step in */
function standLines(g, T, stand){
  const was = (T && T.stand) || {};
  for (const [m, n] of Object.entries(stand || {})) if (was[m] !== n) g.realm.feed.push({day: dayNo(g), text: `${n} stands in for ${m} in the Company while ${m} mends.`});
  for (const m of Object.keys(was)) if (!(stand || {})[m] && g.heroes[was[m]]) g.realm.feed.push({day: dayNo(g), text: `${m} is fit again and rejoins the Company; ${was[m]} goes back to the squads.`, good: true});
}

/* advance the journey to the hall clock; returns 'delve' when a party reaches its dungeon (the caller starts the run) */
export function tripStep(g){
  const R = g.realm; let T = R.trip;
  if (!T || T.phase === 'home'){
    if (T && g.clock < T.readyAt) return null;
    const place = T ? (T.place || 'hall') : 'hall', C = fixCompany(g);
    ensureClasses(g);
    const F = fieldable(g, place), carry = F.hurt && place !== 'hall' ? F.hurt : [];
    if (!F.names){
      // away and unable to fight: carry the wounded to the nearest temple or the hall when that is quicker than waiting
      const go = place !== 'hall' && F.hurt && F.hurt.length ? mendTrip(g, place, F.hurt) : null;
      if (go){ moveTo(g, place, go.place, F.present.filter(n => !injured(g, g.heroes[n])), F.hurt, T && T.stand, `${listNames(F.hurt)} need${F.hurt.length > 1 ? '' : 's'} a healer`); return 'out'; }
      R.trip = Object.assign({}, T || {}, {phase: 'home', place, readyAt: g.clock + HOUR, why: F.why}); return null; }
    // the next stop: the player's pick, else the Steward's
    const pick = nextStop(g); let dest = pick ? pick.place : null, why = null;
    if (dest && !isStop(dest) && blocked(g, siteById(dest))){ R.next = null; dest = null; }
    if (!dest){ const sn = stewardNext(g, place); if (sn.wait){ R.trip = Object.assign({}, T || {}, {phase: 'home', place, party: F.names, carry, readyAt: g.clock + HOUR, why: sn.why}); return null; } dest = sn.place; why = sn.why; }
    if (dest === place && isStop(dest)){ R.next = null; dest = null; why = null; }
    stewardShop(g, it => addToStash(g, it)); stewardEquip(g);
    standLines(g, T, F.stand);
    R.next = null;
    if (isStop(dest)){
      // a move: walk to the hall, Greywater or a city, and stay there a while
      moveTo(g, place, dest, F.names, carry, F.stand, why || (pick ? null : null), !!pick);
      return 'out';
    }
    // a contract: the player's site, or the Steward's pick for the party's level
    const lv = Math.round(F.names.reduce((a, n) => a + (g.heroes[n].lv || 1), 0) / F.names.length);
    // the Steward favours a dungeon an open quest needs cleared, when it is within reach of the party's level (sim/life.js)
    const qsite = dest ? null : questSites(g).map(siteById).find(q => q && !blocked(g, q) && Math.abs(siteLevel(g, q) - lv) <= 6);
    const site = dest ? siteById(dest) : qsite || pickContract(g, lv, null, placePt(place));
    if (!site){ R.trip = Object.assign({}, T || {}, {phase: 'home', place, party: F.names, carry, readyAt: g.clock + HOUR, why: 'has no contract it can take yet'}); return null; }      // the wounded stay with it (T.carry)
    const path = withNights(pathBetween(place, site.id, g), hourOfDay(g)), hours = legHours(g, path), events = rollRoad(g, site, 'out');
    let end = g.clock + hours*HOUR; for (const e of events) if (e.k === 'bridge') end += 1.5*HOUR;
    const pot = takeDraughts(g);
    const ent = pickEntrance(g, site);
    R.trip = {phase: 'out', kind: 'contract', from: place, site: site.id, ent: ent.k, entName: ent.name, party: F.names, carry, stand: F.stand, start: g.clock, end, events, mods: pot ? {pot} : {}, seed: visitSeed(g, site, ent.k), weather: weatherAt(g).k, path, picked: !!(pick && dest)};
    R.trip.legs = path.legs || null; payFare(g, path);
    note(g, `The Company sets out for ${site.name}.`);
    R.feed.push({day: dayNo(g), text: `${listNames(F.names)} set out for ${site.name} (Grade ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][site.grade]})${howGo(path)}${pick && dest ? ', as you asked' : ''}${carry.length ? `; ${listNames(carry)} ${carry.length > 1 ? 'come' : 'comes'} along to mend at the camp` : ''}.`});
    return 'out';
  }
  if (T.phase === 'out' || T.phase === 'back'){
    const f = (g.clock - T.start) / Math.max(1, T.end - T.start);
    for (const e of T.events) if (!e.done && f >= e.at){ e.done = true; roadEvent(g, T, e); }
    if (g.clock < T.end) return null;
    if (T.phase === 'out' && T.kind !== 'move'){ T.phase = 'delve'; T.at = g.clock; return 'delve'; }
    // arrived at the hall or Greywater (or home from an old walk back): rest there
    const place = T.phase === 'back' ? 'hall' : T.dest;
    const stay = stayHours(place);      // in a city, town or village the Company stays a while and lives there (sim/life.js)
    Object.assign(T, {phase: 'home', place, arrived: g.clock, readyAt: g.clock + (REST[g.charter.care || 'Balanced']*(1 - relicPower(g, 'rest')) + stay)*HOUR, why: stay ? `stays in ${placeName(place)}` : `rests at ${placeName(place)}`});
    if (place === 'hall'){ fixCompany(g).since = 0; T.carry = []; }
    else if (T.carry && T.carry.length && placeById(place) && placeById(place).services.includes('temple')){ const tended = T.carry.filter(n => g.heroes[n] && injured(g, g.heroes[n]));
      for (const n of tended){ const h = g.heroes[n]; h.injuredUntil = g.clock + (h.injuredUntil - g.clock)/2; }      // the temple's healers halve what is left of a wound
      if (tended.length) R.feed.push({day: dayNo(g), text: `The temple in ${placeName(place)} tends to ${listNames(tended)}.`, good: true}); }
    note(g, `The Company is at ${placeName(place)}.`);
    return 'home';
  }
  return null;
}
/* a contract has ended: the Company makes camp at the site and rests; the wounded stay with it (T.carry) and mend there,
   or travel with it to a temple or the hall; nobody leaves the Company's side on their own */
export function tripBack(g){
  const R = g.realm, T = R.trip; if (!T || T.phase !== 'delve') return;
  const site = siteById(T.site), C = fixCompany(g);
  const hurt = T.party.filter(n => g.heroes[n] && injured(g, g.heroes[n]));
  T.party = T.party.filter(n => g.heroes[n] && !injured(g, g.heroes[n])); T.carry = [...new Set([...(T.carry || []), ...hurt])].filter(n => g.heroes[n]);
  if (hurt.length) R.feed.push({day: dayNo(g), text: `${listNames(hurt)} ${hurt.length > 1 ? 'are' : 'is'} wounded; the Company dresses the wounds at camp.`});
  C.since = (C.since || 0) + 1;
  // a camp rest is longer than one at the hall (wounds dressed in the field, gear mended, the dead buried): about as long as
  // the old walk home took, so the Company's pace (and the guild's gold) stays what it was before it camped (iq-m5-013)
  const campH = REST[g.charter.care || 'Balanced'] + CAMP_TUNE.k * legHours(g, pathBetween(site.id, 'hall', g));
  Object.assign(T, {phase: 'home', place: site.id, readyAt: g.clock + campH*HOUR*(1 - relicPower(g, 'rest')), why: `camps at ${site.name}`, events: [], mods: {}});
}
/* set the Company on the road to a stop: party walks, carry are the wounded travelling with it */
function moveTo(g, place, dest, party, carry, stand, why, asked){
  const R = g.realm, path = withNights(pathBetween(place, dest, g), hourOfDay(g)), hours = legHours(g, path), events = rollRoad(g, {id: dest, name: placeName(dest)}, 'out');
  let end = g.clock + hours*HOUR; for (const e of events) if (e.k === 'bridge') end += 1.5*HOUR;
  R.trip = {phase: 'out', kind: 'move', from: place, dest, party, carry: carry || [], stand: stand || {}, start: g.clock, end, events, mods: {}, path, legs: path.legs || null, why};
  payFare(g, path);
  R.feed.push({day: dayNo(g), text: `The Company sets out for ${placeName(dest)}${howGo(path)}${why ? `: ${why}` : asked ? ', as you asked' : ''}.`});
}
/* the nearest place that can heal the wounded (the hall, or a town with a temple), when getting there and being tended
   is quicker than waiting where they are; else null */
export function mendTrip(g, place, hurt){
  const wait = Math.max(...hurt.map(n => ((g.heroes[n].injuredUntil || 0) - g.clock)/HOUR));
  let best = null;
  for (const p of ['hall', ...PLACES.filter(q => q.services.includes('temple')).map(q => q.id)]){ if (p === place) continue;
    const h = legHours(g, pathBetween(place, p, g)), done = p === 'hall' ? Math.max(h, wait) : h + Math.max(0, wait - h)/2;
    if (!best || done < best.done) best = {place: p, done, h}; }
  if (placeById(place) && placeById(place).services.includes('temple')) return null;      // already where the healers are
  return best && best.done < wait - 2 ? best : null;
}
/* what happens on the road */
function roadEvent(g, T, e){
  const site = T.kind === 'move' ? {name: placeName(T.dest), grade: 1} : siteById(T.site), R = g.realm, party = T.party.filter(n => g.heroes[n]);
  R.feed.push({day: dayNo(g), text: e.text});
  T.lastEvent = {text: ROAD_SHORT[e.k], at: g.clock};
  if (e.k === 'ambush'){ T.mods.hp = Math.min(T.mods.hp || 1, .85); for (const n of party) g.heroes[n].mood = (g.heroes[n].mood || 0) - .05; }
  if (e.k === 'shrine') for (const n of party) g.heroes[n].mood = Math.min(1, (g.heroes[n].mood || 0) + .1);
  if (e.k === 'pedlar'){ const cost = Math.max(4, Math.round(12 * (1 + site.grade))); if (g.gold >= cost){ g.gold -= cost; T.mods.pot = (T.mods.pot || 0) + 2; } }
  if (e.k === 'lost'){ R.renown += site.grade; }
  if (e.k === 'master'){ R.feed.pop(); offerMaster(g, 'road', site.name); }
  if (e.k === 'book'){ R.feed.pop(); gainBook(g, rng(hashSeed('roadbook', T.start | 0, g.realm.seed)), `A hermit on the road to ${site.name}`); }
}
/* what the party says about it, over their heads on the map */
const ROAD_SHORT = {book: 'A skill book! Thank you, old one.', ambush: 'Bandits! Swords out!', shrine: 'A shrine. Let us pray a moment.', pedlar: 'Fresh draughts, cheap. Sold.', lost: 'This way, friend. The road is safe.', bridge: 'Bridge is out. Long way round.', rivals: 'Another party. Good hunting to you!', master: 'A master smith! Come work our forge.'};
const listNames = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || 'nobody';
function note(g, text){ g.notes = g.notes || []; g.notes.push({t: Date.now(), text}); if (g.notes.length > 20) g.notes.shift(); }

/* where the party is on the map now: [x, y, dx, dy] in map pixels, or null when it is at the hall or in a dungeon */
export function partyAt(g){
  const T = g.realm && g.realm.trip; if (!T || (T.phase !== 'out' && T.phase !== 'back')) return null;
  const p = T.path || tripPath(siteById(T.site)), ft = Math.max(0, Math.min(1, (g.clock - T.start) / Math.max(1, T.end - T.start))), at = legAt(T.legs, ft);
  return {f: at.l, p, back: T.phase === 'back' && !T.path, mode: at.mode};      // f: the share of the path's length reached; mode: on foot, by coach, boat or ship
}
export { startOf };

/* the fare for coaches, boats and ships on a planned path, paid on setting out */
function payFare(g, path){ if (path && path.fare > 0 && g.gold >= path.fare){ g.gold -= path.fare; } }
/* how the Company goes, for the feed: by coach, by riverboat... (on foot says nothing) */
function howGo(path){ const nights = (path && path.legs || []).filter(L => L.mode === 'camp').length, ms = [...new Set((path && path.legs || []).map(L => L.mode).filter(m => m !== 'foot' && m !== 'camp'))]; return ms.length ? ` ${ms.map(modeName).join(', then ')}${path.fare ? ` (${path.fare} gold)` : ''}` : ''; }

/* A contract as a journey on the hall clock: the party sets out from the hall, walks the road to the site, runs the
   dungeon, walks home and rests, and then the Steward picks the next one. Every step is driven by the guild's clock and
   seeded randomness, so it plays out the same whether you watch it, fast-forward it or are away. */
import { rng, hashSeed } from './rng.js';
import { entrances, pickEntrance, entState } from './realm.js';
import { SITES, GRADES, HOUR, siteById, siteLevel, pickContract, travelHours, rollRoad, tripPath, dayNo, weatherAt, chart } from './realm.js';
import { chooseParty, ensureClasses, injured, guildLevel } from './hall.js';
import { stewardEquip, startOf, addToStash } from './guild.js';
import { stewardShop, takeDraughts } from './town.js';
import { directorRoster, championSpec } from './monsters.js';
import { offerMaster } from './forge.js';

/* how long the party rests at the hall between contracts, by the Charter's Care dial (in-game hours) */
const REST = {Push: 1, Balanced: 2.5, Protect: 5};

/* the options a contract at this site runs with */
export function contractOpts(g, site, entK){
  if (entK == null && g.realm.trip && g.realm.trip.site === site.id) entK = g.realm.trip.ent;
  const E = entrances(site)[entK || 0] || entrances(site)[0];
  const G = GRADES[site.grade], r = rng(hashSeed(site.id, 'lts', E.k)), first = r() < .5 ? 'gravecaller' : 'sentinel';
  const lts = Array.from({length: G.floors}, (_, i) => i % 2 ? (first === 'gravecaller' ? 'sentinel' : 'gravecaller') : first);
  // the encounter director's roster for this visit (seeded by the trip, so a replay meets the same monsters)
  const T = g.realm.trip, seed = T && T.site === site.id && T.seed != null ? T.seed : visitSeed(g, site, E.k), ros = directorRoster(g, site, seed);
  return {level: Math.max(1, siteLevel(g, site) + E.off), grade: site.grade, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, lts, name: site.name, site: site.id, ent: E.k, entName: E.name,
    monsters: {list: ros.list, champ: championSpec(g, ros)}};
}
/* the seed of the next visit to a site */
export const visitSeed = (g, site, k) => hashSeed(site.id, k || 0, (g.realm.sites[site.id] || {}).visits || 0, g.realm.seed, (g.clock || 0) | 0) >>> 0;

/* the party the Steward can field now, or null with the reason */
function fieldable(g, site){
  const names = chooseParty(g, site), H = n => g.heroes[n];
  if (!names.some(n => H(n).cls === 'knight') || !names.some(n => H(n).cls === 'cleric')) return {names: null, why: 'waits for a knight and a cleric to be fit again'};
  if (names.length < 3) return {names: null, why: 'waits for enough heroes to be fit'};
  return {names};
}

/* advance the journey to the hall clock; returns 'delve' when a party reaches its dungeon (the caller starts the run) */
export function tripStep(g){
  const R = g.realm; let T = R.trip;
  if (!T || T.phase === 'home'){
    if (T && g.clock < T.readyAt) return null;
    ensureClasses(g);
    // the Steward picks a contract for the party it could field now, then the volunteers step forward for that site
    const core = chooseParty(g), lv = core.length ? Math.round(core.reduce((a, n) => a + (g.heroes[n].lv || 1), 0) / core.length) : 1;
    const site = pickContract(g, lv);
    if (!site){ R.trip = {phase: 'home', readyAt: g.clock + HOUR, why: 'has no contract it can take yet'}; return null; }
    const F = fieldable(g, site);
    if (!F.names){ R.trip = {phase: 'home', readyAt: g.clock + HOUR, why: F.why}; return null; }
    stewardShop(g, it => addToStash(g, it)); stewardEquip(g);
    const hours = travelHours(g, site), events = rollRoad(g, site, 'out');
    let end = g.clock + hours*HOUR; for (const e of events) if (e.k === 'bridge') end += 1.5*HOUR;
    const pot = takeDraughts(g);
    const ent = pickEntrance(g, site);
    R.trip = {phase: 'out', site: site.id, ent: ent.k, entName: ent.name, party: F.names, start: g.clock, end, events, mods: pot ? {pot} : {}, seed: visitSeed(g, site, ent.k), weather: weatherAt(g).k};
    note(g, `The Steward sends ${listNames(F.names)} to ${site.name}.`);
    R.feed.push({day: dayNo(g), text: `${listNames(F.names)} set out for ${site.name} (Grade ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][site.grade]}).`});
    return 'out';
  }
  if (T.phase === 'out' || T.phase === 'back'){
    const f = (g.clock - T.start) / Math.max(1, T.end - T.start);
    for (const e of T.events) if (!e.done && f >= e.at){ e.done = true; roadEvent(g, T, e); }
    if (g.clock < T.end) return null;
    if (T.phase === 'out'){ T.phase = 'delve'; T.at = g.clock; return 'delve'; }
    // home again: rest, mend, then the next contract
    T.phase = 'home'; T.readyAt = g.clock + REST[g.charter.care || 'Balanced']*HOUR; T.why = 'rests at the hall';
    note(g, `The party is back at the hall.`);
    return 'home';
  }
  return null;
}
/* a contract has ended: the walk home begins */
export function tripBack(g){
  const R = g.realm, T = R.trip; if (!T || T.phase !== 'delve') return;
  const site = siteById(T.site), hours = travelHours(g, site);
  const events = rollRoad(g, site, 'back').filter(e => e.k !== 'ambush' && e.k !== 'pedlar');
  let end = g.clock + hours*HOUR; for (const e of events) if (e.k === 'bridge') end += 1.5*HOUR;
  Object.assign(T, {phase: 'back', start: g.clock, end, events});
}
/* what happens on the road */
function roadEvent(g, T, e){
  const site = siteById(T.site), R = g.realm, party = T.party.filter(n => g.heroes[n]);
  R.feed.push({day: dayNo(g), text: e.text});
  T.lastEvent = {text: ROAD_SHORT[e.k], at: g.clock};
  if (e.k === 'ambush'){ T.mods.hp = Math.min(T.mods.hp || 1, .85); for (const n of party) g.heroes[n].mood = (g.heroes[n].mood || 0) - .05; }
  if (e.k === 'shrine') for (const n of party) g.heroes[n].mood = Math.min(1, (g.heroes[n].mood || 0) + .1);
  if (e.k === 'pedlar'){ const cost = Math.max(4, Math.round(12 * (1 + site.grade))); if (g.gold >= cost){ g.gold -= cost; T.mods.pot = (T.mods.pot || 0) + 2; } }
  if (e.k === 'lost'){ R.renown += site.grade; }
  if (e.k === 'master'){ R.feed.pop(); offerMaster(g, 'road', site.name); }
}
/* what the party says about it, over their heads on the map */
const ROAD_SHORT = {ambush: 'Bandits! Swords out!', shrine: 'A shrine. Let us pray a moment.', pedlar: 'Fresh draughts, cheap. Sold.', lost: 'This way, friend. The road is safe.', bridge: 'Bridge is out. Long way round.', rivals: 'Another party. Good hunting to you!', master: 'A master smith! Come work our forge.'};
const listNames = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || 'nobody';
function note(g, text){ g.notes = g.notes || []; g.notes.push({t: Date.now(), text}); if (g.notes.length > 20) g.notes.shift(); }

/* where the party is on the map now: [x, y, dx, dy] in map pixels, or null when it is at the hall or in a dungeon */
export function partyAt(g){
  const T = g.realm && g.realm.trip; if (!T || (T.phase !== 'out' && T.phase !== 'back')) return null;
  const site = siteById(T.site), p = tripPath(site), f = Math.max(0, Math.min(1, (g.clock - T.start) / Math.max(1, T.end - T.start)));
  return {f, p, back: T.phase === 'back'};
}
export { startOf };

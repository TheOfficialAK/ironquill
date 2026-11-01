/* Squires (Treasury II, C5, iq-m5-046; the spec docs/m5-treasury-spec.md). From rank C each hero of the Company may take
   a squire: a youth of the realm who rides with the baggage, carries the kit, binds the master's wounds and learns the
   trade. Squires never fight (they keep to the baggage, the camp or the hall while there is fighting) and go where their
   master goes, to the healers too. A small wage each day; unpaid for three days, a squire goes home (no harm done).
     binding wounds  the master's wounds mend a tenth faster, wherever they are (an hour's mending takes a little more
                     off what is left);
     learning        after 70 days the squire is ready and, once the master rests at a place (or the hall) and a bed is
                     free, is raised to the guild: a hero of the master's calling a few levels under the guild's, with
                     one of the master's traits, who walks to the hall (sim/couriers.js walkHome). Then the master may
                     take another.
   The overlap rule: the household's apprentices are the forge's (they live in the lodge, on the household's books);
   squires belong to a hero and are booked under the Treasury. A squire raised to the guild is a new hero, never a
   levelled one. Nothing here gives levels to anyone the guild already has.
   State: h.squire = {name, since, by, unpaid, paidDay}; g.realm.tre.squired (squires raised so far). Names from their
   own seeded stream. */
import { rng, hashSeed } from './rng.js';
import { HOUR, dayNo } from './realm.js';
import { heroName, namesInUse } from './names.js';
import { TRAITS } from './people.js';
import { guildLevel, rosterCap, injured } from './hall.js';
import { fixCompany, heroWhere } from './company.js';
import { walkHome } from './couriers.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen, fixTreasury } from './treasury.js';

export const SQUIRE_TUNE = {wage: 30, days: 70, mend: .1, under: 6, unpaid: 3};
const money = v => Math.round(v).toLocaleString('en');
export const squireWage = g => trePrice(g, SQUIRE_TUNE.wage, 1, 3);
export const squiresOut = g => Object.entries(g.heroes || {}).filter(([, h]) => h.squire).map(([n, h]) => ({master: n, s: h.squire}));
const allNames = g => { const u = namesInUse(g); for (const {s} of squiresOut(g)) u.add(s.name); return u; };
export function whyNotSquire(g, n){
  if (!treOpen(g, 'squire')) return 'Squires come to guilds of rank C and up.'; const h = g.heroes[n]; if (!h) return 'No such hero.';
  if (!fixCompany(g).members.includes(n)) return 'Only a hero of the Company takes a squire.'; if (h.squire) return `${n} has a squire already.`;
  if ((g.gold || 0) < 7*squireWage(g)) return 'Not enough gold for a week of wages.'; return null;
}
/* take a squire for a hero of the Company: 'you' or 'steward'; null when done, else why not */
export function takeSquire(g, n, by){
  const why = whyNotSquire(g, n); if (why) return why; const h = g.heroes[n], T = fixTreasury(g), k = (T.squires || 0) + 1, r = rng(hashSeed('squire', g.realm.seed, n, k));
  T.squires = k; const name = heroName(r, h.cls, allNames(g)), day = dayNo(g);
  h.squire = {name, since: day, by, unpaid: 0, paidDay: day};
  treFeed(g, `${n} takes a squire: ${name}, a youth from ${r.pick(['a farm by the Grey', 'the Greywater docks', 'a hill village', 'a smithy in Millbrook', 'a fen hamlet'])}, who will ride with the baggage and learn the ${h.cls}'s trade for ${money(squireWage(g))} gold a day.`, {good: true});
  treNote(g, 'squire', `${n} takes ${name} as squire`); return null;
}
/* each day: wages paid (or the squire goes home); a squire whose time is served is raised to the guild once a bed is free */
export function squiresDay(g){
  const day = dayNo(g), T = g.realm && g.realm.trip;
  for (const [n, h] of Object.entries(g.heroes)){ const s = h.squire; if (!s) continue;
    if (s.paidDay !== day){ s.paidDay = day; const w = squireWage(g);
      if ((g.gold || 0) >= w){ trePay(g, w, 'squire', null); s.unpaid = 0; }
      else if (++s.unpaid >= SQUIRE_TUNE.unpaid){ treFeed(g, `With no wages for three days, ${s.name} goes home to their family, with ${n}'s thanks. No harm done.`, {bad: true}); h.squire = null; continue; } }
    if (day - s.since < SQUIRE_TUNE.days) continue;
    // where the master is: resting at a place with the Company, or at the hall
    const C = fixCompany(g), inCo = C.members.includes(n), home = !T || T.phase === 'home', wh = heroWhere(g, n), place = !wh ? 'hall' : inCo && home && /^IN /.test(wh) ? T.place : null;      // (never while on the road, in a dungeon or with the healers)
    if (!place) continue;
    const used = Object.keys(g.heroes).length + (((g.realm.couriers || {}).list || []).filter(c => c.state !== 'done' && c.recruits && c.recruits.length).length);
    if (used >= rosterCap(g) + ((g.perks || {}).barracks || 0)){ if (!s.waits){ s.waits = true; treFeed(g, `${s.name} has learned all ${n} can teach, and will join the guild as soon as a bed is free in the barracks.`); } continue; }
    const r = rng(hashSeed('squireraised', g.realm.seed, n, s.name)), mine = (h.traits || []).filter(t => TRAITS[t] && !/^scar_/.test(t)), trait = mine.length ? r.pick(mine) : 'loyal';
    const rec = {key: `squire:${n}:${s.since}`, name: s.name, cls: h.cls, traits: [trait], acumen: Math.round((.55 + r()*.15)*100)/100, lv: Math.max(1, guildLevel(g) - SQUIRE_TUNE.under), fee: 0};
    h.squire = null; const TT = fixTreasury(g); TT.squired = (TT.squired || 0) + 1;
    treFeed(g, `${n} knights ${s.name}${h.cls === 'knight' || h.cls === 'paladin' ? '' : ' in the old way of the guild'}: after ${SQUIRE_TUNE.days} days as squire, ${s.name} is a ${h.cls} of the guild now, and sets out for the hall.`, {good: true});
    treNote(g, 'squire', `${s.name} raised to the guild`); walkHome(g, place, rec); }
}
/* each hour: a squire binds the master's wounds (a tenth faster) */
export function squiresHour(g){
  for (const h of Object.values(g.heroes)) if (h.squire && injured(g, h)){ const left = h.injuredUntil - g.clock; h.injuredUntil = g.clock + Math.max(0, left - SQUIRE_TUNE.mend*HOUR); }
}
/* the Steward (Arm): a squire for the Company's first hero without one */
export function stewardSquires(g){
  if (!treOpen(g, 'squire')) return false; const n = fixCompany(g).members.find(m => g.heroes[m] && !g.heroes[m].squire); if (!n) return false;
  if (!stewardMay(g, 'squire', 30*squireWage(g))) return false; if (takeSquire(g, n, 'steward')) return false; stewardActed(g); return true;
}
export const squireLine = (g, n) => { const h = g.heroes[n], s = h && h.squire; if (!s) return ''; const d = dayNo(g) - s.since;
  return d >= SQUIRE_TUNE.days ? `${s.name} is ready to join the guild${s.waits ? ' when a bed is free' : ''}.` : `${s.name}, squire for ${d} day${d === 1 ? '' : 's'}; ready in ${SQUIRE_TUNE.days - d}.`; };

/* The great beasts (iq-m5-277, M6.2; the M6 design signed off 13 Nov, docs/designs/m6-design.html, Part 2: choices 8 as
   amended, 8b, 9, 10 as amended, 11 and 12, and the addition 28; 8c, the Party Finder's waiting room, comes with M6.3).

   World bosses on the realm map, from rank D (8, 9): one at a time, a new one some three to five weeks after the last is
   gone. It roams until it is killed: about two weeks in a region, moving from one haunt to the next round its villages,
   closing the roads near it, burning a farmstead, scattering travellers, now and then falling on a village (a WATCH chip,
   sim/beyond.js); then a journey of a few days to a neighbouring region, drawn on the map as it goes. It never simply
   vanishes. Lesser beasts (rank D, about Grade IV) keep to the older lands; elder beasts (rank B, about Grade VI) roam the
   north too; the great beast, the dragon, comes at rank S and is the end game's mark (sim/endgame.js E.bossSlain).
   The Company's first chance (8b): when a beast is within a few days' travel of where the Company rests, a card offers the
   hunt (HUNT IT, HUNT WITH SQUADS, LET IT GO), the Steward's call marked and taken if you are away. Rivals go after a beast
   only once it has been out about two weeks or after you let it go, and only guilds that could hold it; their hunt is
   the same fight the Company would have, by their levels, gear and skills (sim/huntfight.js, iq-m5-454); a
   beast a rival kills comes back later as a new one of its kind that has learned: a little stronger, and harder to hurt
   the way the last fell. A rival never kills the dragon. When you take part there is no cap: the fight is fought on the
   scene engine (sim/run.js, sim/beastfight.js) and you win if you are strong enough.
   The hunt (10): the Company travels to the village nearest the beast (a real journey by the roads, sim/trip.js), the
   squads it called travel there from the hall in time (12 heroes at most), and the fight is played on a battlefield of the
   beast's own country (sim/battlefield.js), settled from its seed as it begins and watched in step with the clock. The
   party can fall back at a cost (wounds, mood, the day); the beast heals and remembers them.
   A kill (11): a great trophy for the hall, one unique piece in the legendary band, a deed, a line in the Hall of Fame, the
   towns' thanks, renown capped like a strong contract's (so the three-month road does not shorten).
   Giant bosses beyond a cleared dungeon (12): from Grade V at rank B, about one clear in eight, a card asks COMPANY ALONE,
   CALL SQUADS or ENLIST A GUILD (the Steward's call the default); the giant is fought in the hall beyond the lair, grown to
   fit it, after whoever was called has travelled there.
   Hard but fair: nobody is lost; a hunt lost costs wounds of hours, mood and time. Seeded: each day's and hour's own stream,
   so the same guild gives the same beasts. Saves: g.realm.beasts starts empty and fills in as the guild reaches rank D. */
import { says } from './squadnames.js';
import { markOwn } from './sentby.js';      // whose send: the player's own tap, or the Steward's (the owner, 15 Dec)
import { emJoins, emParty, EMB, emComes } from './emeritus.js'; import { emToBed } from './emrest.js';      // Alastair in battle (1 Dec)
import { noteRecent } from './recent.js';
import { townR } from '../world/rules.js';
import { TOWNS } from '../world/towns.js';      // RECENT (iq-m5-334z)
import { rng, hashSeed } from './rng.js';
import { heroName } from './names.js';
import { whole } from './numfmt.js';
import { DAY, HOUR, dayNo, rankIndex, renownFor, rankUp, siteById, gainXp, xpNeed, perLevel, weatherAt, capRarity, powerCap } from './realm.js';
import { kindFor } from './forge.js';
import { waysTo, setWay, huntTripOf, homeFrom } from './squadway.js';      // squads from wherever they are (iq-m5-332)
import { REGIONS, PLACES, placeById, nearRegion } from './world.js';
import { priceScale } from './town.js';
import { KINDS, TIERS, NEIGHBOURS, NORTH, kindsOf, spawnKinds, CLS_ANSWER, PRIZES, retinueFoes, RET_K } from './beastdata.js';
import { PHOENIX, fixPhx, phxFell, nestOf, riseDue, firstMay, isPhx, homesOf, NEST_WORDS } from './phoenix.js';      // the phoenix, a fire beast that does not stay dead (iq-m5-337e)
import { MOVES } from './beastfight.js';
import { resolveScene } from './run.js';
import { noteWild } from './treescars.js';
import { partyOf, charterOf, woundOf } from './placescenes.js';
import { pathBetween, legHours, placePt, fixCompany } from './company.js';
import { fixSquads } from './squads.js';
import { withNights, reversePath, hourOfClock } from './travel.js';
import { makeItem } from './items.js';
import { earn } from './ledger.js';
import { fixVault } from './vault.js';
import { SETHOOK } from './sethooks.js';      /* beastcraft (iq-m5-353, the Armoury Plan's G11) */
import { addRegard } from './places.js';
import { rivalDeed, rivalSays } from './rivals.js';
import { noteBeyond } from './beyond.js';
import { goods } from './pack.js';
import { addToStash } from './guild.js';
import { injured } from './hall.js';
import { bossSpec } from './monsters.js';
import { markDeed } from './deeds.js';
import { fixFame, fameBeast } from './fame.js';
import { beastRelic } from './relics.js';      // a relic of the beasts' own, now and then, from an elder beast (CG1)
import { beastCurio, findCurioId } from './curios.js';      // the great beasts' curio set (CG1)
import { rareDeed } from './skills.js';      // an elder beast brought down with the Company in the hunt opens a legendary skill (CG2)
import { relicFound } from './pack.js';
import { fixEnd } from './endgame.js';
import { postHunt } from './waitroom.js';      // a rival's hunt waits in the Party Finder's waiting room before it sets out (iq-m5-291, 8c)
import { huntAllies, shareWith, allyKit } from './together.js';      // allies at the guild's hunts (iq-m5-291, 13A)
import { noteBoss, partiesOf, huntsHour, huntWith } from './hunts.js';      // the boss fights kept to watch again; the parties a hunt has (iq-m5-330)

/* the knobs (rough on purpose: the band, never a number) */
export const BEAST = {
  first: [3, 8],          // days after the guild reaches rank D before the first is seen
  every: [21, 35],        // days between one gone and the next (three to five weeks)
  stay: [12, 16],         // days in a region
  hop: [2, 4],            // days at a haunt before it moves to the next in the region
  journey: [3, 5],        // days on the way to a neighbouring region
  offer: 40,              // the card offers the hunt when the beast is within this many hours' travel of the Company
  ask: .75,               // days the card waits while you are away before the Steward answers it
  reoffer: 4,             // days before a beast let go (or that got away) can be offered again
  rivalAfter: 14,         // days out before rivals may hunt it (or at once once you let it go)
  rivalTry: .11,          // a day's chance a guild sets out after it once they may (.16 until 454, when a hunt was settled by a roll: now it is fought, and beasts fall to others about as often as before)
  rivalFar: 15,           // and the levels under the beast past which no guild sets out at all: it knows what it could not hold
  farm: .22, village: .06, // a day's chance it burns a farmstead, falls on a village
  squads: 2, most: 12,    // squads called at most, heroes in the fight at most (the Steward's own call, and the card's)
  field: 16,              // heroes in the fight at most when you pick the squads yourself (the beast's card, sim/hunts.js, iq-m5-330)
  renown: 1.5,            // a kill's renown: a strong contract of its grade (a first clear is three; kept well under)
  gold: 140,              // gold for a kill, by grade and the guild's price scale
  xp: .15,                // of a level, to each hero who stood in it (trimmed from a quarter, the user's word of 13 Nov)
  wound: 1,               // wounds are the scene's own (sim/placescenes.js woundOf), hours at most
  /* several at once (docs/designs/beasts-more.html, 4A to 9A, signed off 2 Dec): places by rank, never two in a region or of
     a kind; each place its own clock (`every` after the one in it is gone), never two arrivals within `gap` days, a place
     opened by a rank filled after `open` days; the harm to the land trimmed so the realm suffers about as with `harm`;
     renown for at most `fame` kills in `fameDays`; at most `rivals` rival hunts out at once */
  slots: {D: 2, C: 2, B: 3, A: 4, S: 4}, gap: 7, open: [7, 14], harm: 2, fame: 2, fameDays: 14, rivals: 2,
  giant: {grade: 5, rank: 'B', odds: 1/8, hp: 340, dmg: 20, big: 1.35, lv: 4, ask: .5}};

/* ------------------------------------------------------------------ the record */
export function fixBeasts(g){ const R = g && g.realm; if (!R) return null;
  const B = R.beasts || (R.beasts = {});
  if (B.n == null) B.n = 0; if (!Array.isArray(B.list)) B.list = []; if (!B.kinds) B.kinds = {}; if (!Array.isArray(B.slain)) B.slain = []; if (!Array.isArray(B.log)) B.log = [];
  return B; }
export const liveBeasts = g => ((g.realm && g.realm.beasts && g.realm.beasts.list) || []).filter(b => !b.gone);
export const beastById = (g, id) => ((g.realm && g.realm.beasts && g.realm.beasts.list) || []).find(b => b.id === id) || null;
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
const logB = (g, text) => { const B = fixBeasts(g); B.log.push({day: dayNo(g), text}); if (B.log.length > 24) B.log.splice(0, B.log.length - 24); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1), sn = n => String(n).replace(/^The /, 'the '), rgn = k => (REGIONS[k] ? REGIONS[k].name : 'the wilds').replace(/^The /, 'the ');
const tierOpen = (g, tier) => rankIndex(g.realm.rank || 'F') >= rankIndex(TIERS[tier].rank);
/* how many may roam at once by the guild's rank (4A), and the regions the live beasts hold (where they are, or where a
   journey takes them), but for `but` */
export const slotsFor = g => BEAST.slots[g.realm.rank] || (rankIndex(g.realm.rank || 'F') >= rankIndex('D') ? 2 : 1);
export const heldRegions = (g, but) => new Set(liveBeasts(g).filter(b => b !== but).flatMap(b => b.phase === 'journey' ? [b.region, b.dest] : [b.region]));
export const beastName = b => isPhx(b.kind) ? (b.rise && b.kind === 'phoenix' ? KINDS[b.kind].name.replace(/^the /, 'the risen ') : KINDS[b.kind].name) : KINDS[b.kind].name + (b.learned ? (b.learned > 1 ? ', thrice-come' : ', come again') : '');

/* ------------------------------------------------------------------ where it is */
/* the places of a region (the lasting ones), and a haunt: the country a little way out from one of them */
const placesIn = region => PLACES.filter(P => P.region === region && !P.dyn && !P.late);      /* (never a later place: the beasts' rounds stay as they were) */
function haunt(region, r){ const L = placesIn(region), R0 = REGIONS[region];
  if (!L.length){ const near = nearestPlace(R0.at); return {near: near ? near.id : 'town', pt: [R0.at[0] + r.range(-60, 60), R0.at[1] + r.range(-60, 60)]}; }
  const P = r.pick(L), [x, y] = placePt(P.id), a = r.range(0, Math.PI*2), d = r.range(70, 140);
  return {near: P.id, pt: [Math.round(x + Math.cos(a)*d), Math.round(y + Math.sin(a)*d*.8)]}; }
export function nearestPlace(pt){ let best = null, bd = Infinity; for (const P of PLACES){ if (P.dyn || P.late) continue; const [x, y] = placePt(P.id), d = Math.hypot(x - pt[0], y - pt[1]); if (d < bd){ bd = d; best = P; } } return best; }
/* where a beast is on the realm map now (between its last haunt and the next, by the clock) */
export function beastPt(g, b){ if (!b) return null; const t = g.clock || 0, k = b.t1 > b.t0 ? Math.max(0, Math.min(1, (t - b.t0)/(b.t1 - b.t0))) : 1;
  return [b.from[0] + (b.to[0] - b.from[0])*k, b.from[1] + (b.to[1] - b.from[1])*k]; }
export const onJourney = (g, b) => b.phase === 'journey' && (g.clock || 0) < b.t1;
/* the roads it shuts: the stretches round the village it haunts (drawn on the map, said on its card) */
export const shutNear = b => b && !b.gone && b.phase === 'roam' ? [b.near] : [];

/* ------------------------------------------------------------------ the days */
/* once a day (from sim/changes.js worldDay): the first beast and each after it, the roaming, the rivals' hunts */
export function beastsDay(g){
  const R = g.realm; if (!R || !R.rank || !tierOpen(g, 'lesser')) return; const B = fixBeasts(g), day = dayNo(g), r = rng(hashSeed('beasts', R.seed, day));
  if (B.next == null) B.next = day + r.int(BEAST.first[0], BEAST.first[1]);
  // each place's clock (5A): a save from before keeps its one clock, its gone beasts' places already counted
  if (!Array.isArray(B.due)){ B.due = liveBeasts(g).length ? [] : [B.next]; for (const b of B.list) if (b.gone) b.freed = 1; }
  for (const b of B.list) if (b.gone && !b.freed){ b.freed = 1; B.due.push(b.gone.day + rng(hashSeed('beastslot', R.seed, b.id)).int(BEAST.every[0], BEAST.every[1])); }
  while (liveBeasts(g).length + B.due.length < slotsFor(g)) B.due.push(day + r.int(BEAST.open[0], BEAST.open[1]));
  for (const b of B.list) if (!b.gone) roamDay(g, b, day, r);
  for (const b of B.list) if (!b.gone) rivalDay(g, b, day, rng(hashSeed('beastrival', R.seed, day, b.id)));
  B.due.sort((a, b) => a - b);
  if (B.due.length && day >= B.due[0] && liveBeasts(g).length < slotsFor(g) && day - (B.lastBorn == null ? -99 : B.lastBorn) >= BEAST.gap && spawn(g, day, r)){ B.due.shift(); B.lastBorn = day; }
  if (B.list.length > 12) B.list = B.list.filter(b => !b.gone || day - b.gone.day < 60).slice(-12);
}
function pickTier(g, r){ return /* the dragon no longer roams to be hunted: Ashgrave is met in the Ashfall War (sim/ashfall.js, W1 A) */ tierOpen(g, 'elder') && r() < .65 ? 'elder' : 'lesser'; }
function spawn(g, day, r){
  const B = fixBeasts(g), E0 = fixEnd(g), dragonDue = tierOpen(g, 'great') && !(E0 && E0.bossSlain);
  const live = new Set(liveBeasts(g).map(b => isPhx(b.kind) ? 'phoenix' : b.kind)), held = heldRegions(g), N0 = nestOf(B);
  if (!dragonDue && riseDue(B, day) && !live.has('phoenix') && !(N0 && held.has(N0.region))) return phxRise(g, B, day, r);      // the phoenix's turn: it rises from its ash nest (iq-m5-337e); never into a region another holds
  const homes = k => isPhx(k) ? homesOf(KINDS[k]) : KINDS[k].homes;      /* (the Shatter's homes are the phoenix's alone: every other kind spawned there before 2 Dec) */
  const free = k => !live.has(k) && homes(k).some(x => REGIONS[x] && !held.has(x));      // never two of a kind, never into a held region (4A)
  let tier = pickTier(g, r); const P = B.pending && KINDS[B.pending] && KINDS[B.pending].tier !== 'great' && !isPhx(B.pending) && tierOpen(g, KINDS[B.pending].tier) && free(B.pending) ? B.pending : null;
  const poolOf = t => spawnKinds(t).concat(t === 'elder' && firstMay(B) && !nestOf(B) ? ['phoenix'] : []).filter(free);      /* (the first phoenix comes once, in an elder's turn; after that only from its nest) */
  let pool = poolOf(tier); if (!pool.length && !P){ tier = tier === 'elder' ? 'lesser' : tierOpen(g, 'elder') ? 'elder' : 'lesser'; pool = poolOf(tier); }
  if (!P && !pool.length) return null;      // (every kind out or every home held: it waits)
  const kind = P || (kinds => kinds.filter(k => k !== B.lastKind)[0] ? r.pick(kinds.filter(k => k !== B.lastKind)) : kinds[0])(pool), K = KINDS[kind], kn = B.kinds[kind] || {};
  if (isPhx(kind)) fixPhx(B).seen++; else if (B.phx) B.phx.between++;      // (another beast's turn between two phoenixes)
  const open = homes(kind).filter(x => REGIONS[x] && !held.has(x)), region = P ? r.pick(K.homes.filter(x => open.includes(x)).length ? K.homes.filter(x => open.includes(x)) : open) : open[0], H0 = haunt(region, r), t = g.clock || 0;
  const b = {id: ++B.n, kind, tier: K.tier, born: day, region, since: day, stay: r.int(BEAST.stay[0], BEAST.stay[1]), next: day + r.int(BEAST.hop[0], BEAST.hop[1]), phase: 'roam', near: H0.near,
    from: H0.pt.slice(), to: H0.pt.slice(), t0: t, t1: t, trail: [H0.pt.slice()], burned: [], learned: P ? kn.learned || 1 : 0, answer: P ? kn.answer || null : null, remember: 0, tries: 0, passed: false, offered: 0};
  B.list.push(b); B.pending = null; B.lastKind = kind;
  const where = placeById(H0.near), text = `${b.learned ? `Another of its kind is seen, wiser for the last (${beastName(b)}),` : `${cap(beastName(b))} is seen`} in ${rgn(region)}, near ${where ? where.name : 'the roads'}: ${K.what}. Roads close round it; the guilds of the realm talk of nothing else.`;
  feed(g, text, {beast: b.id, bad: true}); logB(g, text);
  if (liveBeasts(g).length > 1){ const t2 = `That makes ${liveBeasts(g).length} great beasts loose in the realm at once.`; feed(g, t2, {beast: b.id}); }
  return b;
}
function roamDay(g, b, day, r){
  const t = g.clock || 0;
  if (b.hunted || b.claim || b.gate) return;      // brought to bay: it waits for the hunters (choice 10; a rival's hunt in the waiting room too, iq-m5-291)
  if (isPhx(b.kind) && phxDay(g, b, day, r)) return;      // the phoenix grows into the Undying Flame, or the Flame burns down (iq-m5-337e)
  if (b.phase === 'journey'){ if (t < b.t1) return; b.phase = 'roam'; b.region = b.dest; b.since = day; b.stay = r.int(BEAST.stay[0], BEAST.stay[1]); b.next = day + r.int(BEAST.hop[0], BEAST.hop[1]); b.offered = 0;
    feed(g, `${cap(beastName(b))} has come into ${rgn(b.region)}, near ${(placeById(b.near) || {}).name || 'the roads'}.`, {beast: b.id, bad: true}); return; }
  // its haunt: a farmstead burned, now and then a village fallen on (watched from the realm card)
  const P = placeById(b.near), hk = Math.min(1, BEAST.harm/Math.max(1, liveBeasts(g).length));      // the harm trimmed as more roam (7A)
  if (r() < BEAST.farm*hk){ const p = beastPt(g, b), q = [Math.round(p[0] + r.range(-40, 40)), Math.round(p[1] + r.range(-30, 30))]; b.burned.push({pt: q, day}); if (b.burned.length > 8) b.burned.shift();
    feed(g, `${cap(beastName(b))} burns a farmstead outside ${P ? P.name : 'a village'}; the family got away to the town.`, {beast: b.id}); }
  else if (P && P.kind === 'village' && r() < BEAST.village*hk){ const lv = Math.max(8, TIERS[b.tier].lv - 20);
    noteBeyond(g, {kind: 'beast', seed: hashSeed('beastvillage', b.id, day) >>> 0, beast: b.kind, party: [{name: 'Reeve Hollis', cls: 'knight', lv}, {name: 'Old Tam', cls: 'ranger', lv}, {name: 'Goodwife Bree', cls: 'cleric', lv}], lv, grade: TIERS[b.tier].grade, won: false,
      land: {terrain: 'farm', region: b.region}, where: P.name, sub: `${cap(beastName(b))} falls on ${P.name}`, line: `${cap(beastName(b))} fell on ${P.name}; its people fled to the woods and the watch could not hold it.`});
    feed(g, `${cap(beastName(b))} falls on ${P.name}! Its people run for the woods; the village watch could not hold it.`, {beast: b.id, bad: true}); }
  // held at bay while the guild's squads wait for the Company at its village (the user, 2 Dec: the squads called were left behind when it moved on)
  { const H = fixBeasts(g).hunt; if (b.hunted && H && H.id === b.id && (H.called || []).some(s => huntTripOf(fixSquads(g).list.find(z => z.id === s.id)))) return; }
  // the next haunt, or a journey to the next region
  const held = heldRegions(g, b), out0 = (NEIGHBOURS[b.region] || homesOf(KINDS[b.kind])).filter(k => (b.tier !== 'lesser' || !NORTH.has(k)) && !held.has(k));
  if (day - b.since >= b.stay && !out0.length){ b.since = day; b.stay = r.int(3, 6); }      // every way on is held by another beast: it waits where it is (4A)
  if (day - b.since >= b.stay){ const out = out0, dest = r.pick(out), H1 = haunt(dest, r), p = beastPt(g, b);
    Object.assign(b, {phase: 'journey', dest, from: p, to: H1.pt, near: H1.near, t0: t, t1: t + r.int(BEAST.journey[0], BEAST.journey[1])*DAY}); b.trail.push(H1.pt.slice()); if (b.trail.length > 10) b.trail.shift();
    feed(g, `${cap(beastName(b))} leaves ${rgn(b.region)}, travelling towards ${rgn(dest)}. Travellers on that road turn back.`, {beast: b.id}); return; }
  if (day >= b.next){ const H1 = haunt(b.region, r), p = beastPt(g, b); Object.assign(b, {from: p, to: H1.pt, near: H1.near, t0: t, t1: t + .5*DAY, next: day + r.int(BEAST.hop[0], BEAST.hop[1])}); b.trail.push(H1.pt.slice()); if (b.trail.length > 10) b.trail.shift(); }
}
/* the realm's other guilds (8b): only after about two weeks, or once you let it go; their hunts are fought for real (sim/huntfight.js) */
export const rivalsMay = (g, b) => b.tier !== 'great' && !b.hunted && !b.claim && !b.gate && (b.passed || dayNo(g) - b.born >= BEAST.rivalAfter);
function rivalDay(g, b, day, r){
  if (!rivalsMay(g, b) || r() >= BEAST.rivalTry) return;
  if (liveBeasts(g).filter(x => x.claim).length >= BEAST.rivals) return;      // at most two rival hunts out at once (9A)
  const L = ((g.realm.rivals || {}).list || []).filter(q => q.alive && !q.cult && (q.heroes || []).length && rankIndex(q.rank || 'F') >= rankIndex(TIERS[b.tier].rank) - 1);
  if (!L.length) return; const q = r.pick(L), best = q.heroes.map(h => h.lv || 1).sort((a, c) => c - a).slice(0, 4); if (best.reduce((a, l) => a + l, 0)/best.length < TIERS[b.tier].lv - BEAST.rivalFar) return;
  // the waiting room (iq-m5-291, 8c): from rank D the rival posts its hunt and sets out a day or so later, so the guild may
  // join it (sim/waitroom.js); fought then by whoever came, its own four alone when nobody of the guild's does
  if (postHunt(g, b, q, r)) b.tries++; }
/* a rival's hunt settled: driven off, or a kill (gone, and its kind back wiser, unless the guild took part: o.helped) */
export function rivalKill(g, b, q, won, day, r, o){
  o = o || {}; const heroes = (q.heroes || []).slice().sort((a, c) => (c.lv || 1) - (a.lv || 1)).slice(0, 4);
  const lead = heroes[0] || {cls: 'knight'}, nm = beastName(b);
  if (!o.helped) noteBeyond(g, {kind: 'beasthunt', ...(o.fought || {}),      /* (the very fight, to watch: {o, time}, sim/huntfight.js) */
    seed: hashSeed('beasthunt', b.id, day) >>> 0, beast: b.kind, rival: q.name, party: heroes.map((h, i) => ({name: h.name || heroName(rng(hashSeed('rivalhunter', q.name, b.id, i)), h.cls || 'knight', new Set()), cls: h.cls, lv: h.lv || 1})),      /* (their own names, not "Iron Wolves archer": iq-m5-334f; a stream of their own, cosmetic) */
    lv: TIERS[b.tier].lv, grade: TIERS[b.tier].grade, won, land: {terrain: 'farm', region: b.region}, where: (placeById(b.near) || {}).name || rgn(b.region), sub: `${q.name} hunt ${KINDS[b.kind].name}`,
    line: won ? `${q.name} brought down ${KINDS[b.kind].name}.` : `${q.name} went after ${KINDS[b.kind].name} and were driven off.`});
  if (!won){ const t = `${q.name} went after ${KINDS[b.kind].name} near ${(placeById(b.near) || {}).name || 'the roads'} and were driven off, carrying their wounded.`; rivalDeed(g, q, t, false); feed(g, t, {beast: b.id}); logB(g, t); return; }
  // a rival's kill: gone, and its kind will be back wiser (the next of it learns how this one fell); a kill the guild had a
  // hand in (the waiting room's hunt, o.helped) teaches its kind nothing it did not already know
  const B = fixBeasts(g), ans = CLS_ANSWER[lead.cls] || 'melee', kn = B.kinds[b.kind] || (B.kinds[b.kind] = {});
  const phx = isPhx(b.kind);      // (the phoenix learns from every death in its own way, its nest: sim/phoenix.js, iq-m5-337e)
  if (!o.helped && !phx){ kn.learned = Math.min(3, (kn.learned || 0) + 1); kn.answer = ans; kn.lost = (kn.lost || 0) + 1; }
  const pt0 = beastPt(g, b); b.gone = {day, by: q.name, rival: q.id}; B.pending = o.helped || phx ? null : b.kind; B.next = day + r.int(BEAST.every[0], BEAST.every[1]); B.slain.push({day, kind: b.kind, name: KINDS[b.kind].name, by: q.name});
  if (phx) phxFell(B, b, {day, pt: pt0, way: ans, by: q.name, warm: Math.max(PHOENIX.warm[0], B.next - day)});
  rivalHead(g, q, b, day);      // its head hangs in their hall, where a raid can take it (D6A, CG1)
  q.renown = (q.renown || 0) + Math.round(renownFor({grade: TIERS[b.tier].grade, floors: 1}, {won: true, floors: 1, stats: {}}, false)*BEAST.renown);
  const t = `${q.name} have brought down ${nm} near ${(placeById(b.near) || {}).name || 'the roads'}.${phx ? ' Where it fell an ash nest smoulders, still warm.' : o.helped ? '' : ' Its kind will not forget how it fell.'}`; rivalDeed(g, q, t, false); feed(g, t, {beast: b.id, bad: true}); logB(g, t); }

/* D6A (the collections design, signed off 17 Nov): a great beast a rival brings down leaves its head on that guild's hall's
   wall (q.trophies, a few at most), seen there when the warband raids it and carried home with the raid's takings
   (sim/warband.js settleWar). Never the dragon (no rival kills it). Deterministic: no dice */
export const RIVAL_HEADS = 4;
export function rivalHead(g, q, b, day){ if (!q || !b || b.tier === 'great') return null; const K = KINDS[b.kind];
  const t = {kind: b.kind, tier: b.tier, name: `The head of ${K.name}`, grade: TIERS[b.tier].grade, day, look: K.look, near: (placeById(b.near) || {}).name || null};
  q.trophies = (q.trophies || []).concat([t]).slice(-RIVAL_HEADS); return t; }
/* ------------------------------------------------------------------ the card: the Company's first chance */
const avgLv = (g, names) => names.length ? names.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/names.length : 1;
const fieldNames = (g, T) => (T && T.party ? T.party : fixCompany(g).members).filter(n => g.heroes[n] && !injured(g, g.heroes[n]));
/* the squads at home who could come (ready, three fit members, no trip of their own) */
export function squadsFree(g){ const S = fixSquads(g), out = []; for (const q of S.list){ if (q.trip || q.resting || (g.clock || 0) < (q.readyAt || 0)) continue; const fit = q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n])); if (fit.length >= 3) out.push({q, fit}); } return out; }
/* the Steward's read of a hunt: the Company's level against the beast's, by the Charter's Care (Push bolder, Protect warier) */
export function stewardCall(g, b, names){
  const lv = avgLv(g, names), want = TIERS[b.tier].lv + 4*(b.learned || 0) + 3*(b.remember || 0), care = (g.charter || {}).care || 'Balanced', lean = care === 'Push' ? 4 : care === 'Protect' ? -4 : 0, m = lv - want + lean;
  const squads = squadsFree(g).length > 0, raid = !!((g.realm.raids || {}).plan || (g.realm.raids || {}).live);
  if (raid || m < -12) return {call: 'pass', why: raid ? 'the hall is threatened' : `it is far beyond the Company yet (level ${Math.round(lv)} against about ${want})`};
  if (m >= 8) return {call: 'alone', why: `the Company is ready for it (level ${Math.round(lv)} against about ${want})`};
  if (squads) return {call: 'squads', why: `with squads beside it the Company can bring it down (level ${Math.round(lv)} against about ${want})`};
  return m >= 0 ? {call: 'alone', why: `the Company can take it on (level ${Math.round(lv)} against about ${want})`} : {call: 'pass', why: `it is too strong for the Company alone (level ${Math.round(lv)} against about ${want}), and no squad is free`}; }
/* once an hour (from sim/camps.js basesHour): a card when a beast comes within reach of the Company at rest; the Steward
   answers it when you are away; a hunt asked for and a giant waiting go ahead (sim/trip.js) */
export function beastsHour(g){
  const R = g.realm; if (!R || !R.beasts) return; const B = fixBeasts(g), t = g.clock || 0, day = dayNo(g);
  huntsHour(g);      // a hunt sent from the beast's card: guests joining its waiting room, squads sent alone (sim/hunts.js, iq-m5-330)
  if (B.ask && t >= B.ask.until) answerBeast(g, B.ask.def, 'steward');
  if (B.giant && !B.giant.answer && t >= B.giant.until) answerGiant(g, B.giant.def, 'steward');
  for (const b of B.list) if (!b.gone && b.offered && (!b.passed || b.tier === 'great') && day - b.offered >= BEAST.reoffer && !b.hunted) b.offered = 0;
  if (B.ask || B.hunt) return;
  const T = R.trip; if (!T || T.phase !== 'home' || T.hunt) return;
  const names = fieldNames(g, T); if (names.length < 3) return;
  let best = null;      // the nearest within reach first; the rest wait on the HUNTS board and come as a card when nearest (6A)
  for (const b of B.list){ if (b.gone || b.offered || b.hunted || b.claim || b.gate || !tierOpen(g, b.tier)) continue;
    const path = pathBetween(T.place || 'hall', b.near, g), h = path ? legHours(g, path) : 999; if (h > BEAST.offer) continue;
    if (!best || h < best.h) best = {b, h}; }
  if (best){ const {b, h} = best;
    const S = stewardCall(g, b, names); b.offered = day;
    B.ask = {id: b.id, at: t, until: t + BEAST.ask*DAY, hours: Math.round(h), def: S.call, why: S.why, from: T.place || 'hall'};
    feed(g, `Word comes of ${beastName(b)} near ${(placeById(b.near) || {}).name || 'the roads'}, about ${Math.max(1, Math.round(h))} hours away. The guild may hunt it first; the Steward would ${S.call === 'pass' ? 'let it go' : S.call === 'squads' ? 'hunt it with squads' : 'hunt it with the Company'}: ${S.why}.`, {beast: b.id});
    return; } }
/* the answer to the card: 'alone' or 'squads' to hunt, 'pass' to let it go (rivals may then hunt it) */
export function answerBeast(g, call, by){
  const B = fixBeasts(g), A = B.ask; if (!A) return null; const b = beastById(g, A.id); B.ask = null; B.lastAsk = Object.assign({}, A, {answer: call, by: by || 'you'});
  if (!b || b.gone) return null;
  noteRecent(g, {k: 'beast', key: 'beast:' + b.id, title: cap(beastName(b)), text: `Word came of ${beastName(b)} near ${(placeById(b.near) || {}).name || 'the roads'}, about ${Math.max(1, A.hours || 0)} hours away; the guild could hunt it first. The Steward would ${A.def === 'pass' ? 'let it go' : A.def === 'squads' ? 'hunt it with squads' : 'hunt it with the Company'}: ${A.why}.`,
    ans: call === 'pass' ? 'LET IT GO' : call === 'squads' ? 'HUNT WITH SQUADS' : 'HUNT IT', by: by || 'you', no: call === 'pass', ref: {id: b.id, tries: b.tries || 0, ask: A}});      /* RECENT (iq-m5-334z): written after the answer is made, read by nothing in the sim */
  if (call === 'pass'){ b.passed = true; feed(g, b.tier === 'great' ? `The «G» is not ready for ${beastName(b)} yet${by === 'steward' ? ', as the Steward judged' : ''}. No other guild can take it; it will wait.` : `The «G» lets ${beastName(b)} go${by === 'steward' ? ', as the Steward judged' : ''}. Other guilds will go after it now.`, {beast: b.id}); return 'pass'; }
  b.hunted = true; if (by !== 'steward') g.realm.next = {place: b.near, set: g.clock || 0};      /* (your yes to the hunt replaces an earlier pick, as SEND THE COMPANY does: 461) */
  B.hunt = markOwn({id: b.id, squads: call === 'squads', by: by || 'you', at: g.clock || 0});      /* (own: 1 only by the player's own tap, sim/sentby.js) */
  feed(g, `The «G» will hunt ${beastName(b)}${call === 'squads' ? ', with squads called in' : ''}. The Company makes for ${(placeById(b.near) || {}).name || 'its haunt'} once it has rested.`, {beast: b.id, good: true});
  return call; }

/* ------------------------------------------------------------------ the hunt */
/* setting out (sim/trip.js, the Company at rest and ready): where it goes and who comes. Returns {dest, b} or null */
export function huntDest(g){ const B = fixBeasts(g), H = B && B.hunt; if (!H || H.noCo) return null; const b = beastById(g, H.id);      /* (squads sent alone ride without the Company, sim/hunts.js) */
  if (!b || b.gone){ B.hunt = null; return null; } return {dest: b.near, b}; }
/* your newer word goes before the hunt (the user, 29 Dec: "i can't control my own company?"): a next stop you picked since the
   hunt was taken up (R.next.mine, sim/trip.js pickNow, sim/takeback.js sendToSight), not the beast's own village. Never the
   Steward's pick, so he lets no hunt wait by himself */
export function huntWaits(g){ const H = fixBeasts(g) && fixBeasts(g).hunt, N = g.realm.next, b = H && !H.noCo && beastById(g, H.id); return !!(b && N && N.mine && N.set >= (H.at || 0) && (N.sight || N.place !== b.near)); }
/* the Company goes elsewhere first: the beast stays at bay, whoever is there already waits three days at most, and the hunt is
   taken up again at the Company's next rest (huntSetOut) */
export function huntHold(g, to){ const H = fixBeasts(g) && fixBeasts(g).hunt, b = H && !H.noCo && H.dest && to !== H.dest && beastById(g, H.id); if (!b) return false;
  squadsWait(g, H.called, H.dest, (g.clock || 0) + 69*HOUR); H.dest = null; H.start = null; H.pre = true; feed(g, `The hunt for ${beastName(b)} waits until the Company is back from there.`); return true; }
/* the squads called: those at home who can be there before the Company (arrive: the Company's arrival on the clock) */
export function callSquads(g, dest, arrive, room, co){
  const out = [], t0 = g.clock || 0; let left = room;
  // from wherever they are (iq-m5-332): at home first as before, then those out in the field, the nearest first; a squad
  // near the Company travels with it
  const W0 = waysTo(g, dest, {by: arrive, co}), ways = W0.filter(W => W.kind === 'hall').sort((a, b) => a.q.id - b.q.id).concat(W0.filter(W => W.kind !== 'hall'));
  for (const W of ways){ const q = W.q; if (out.length >= BEAST.squads || left < 3) break;
    const party = W.fit.slice(0, left); left -= party.length;
    const T = setWay(g, W, dest, party, hashSeed('squadhunt', q.id, t0 | 0) >>> 0, arrive + 3*HOUR);
    out.push({id: q.id, name: q.name, names: party.slice(), way: W.word, arrive: T.arrive}); feed(g, `${says(q.name, 'rides')} ${W.word} to join the hunt at ${(placeById(dest) || siteById(dest) || {}).name || 'the beast'}.`, {squad: q.id}); }
  return out; }
/* the squads called stay at the beast's village until the fight is done, then ride home (their trip's done and end) */
export function squadsWait(g, called, dest, until){ for (const s of called || []){ const q = fixSquads(g).list.find(z => z.id === s.id); if (!huntTripOf(q)) continue; homeFrom(g, q, until + 3*HOUR); } }
/* a hunt taken up again after the Company went to your pick first (461): the squads already out for it are kept */
function callAgain(g, H, dest, at, room, from){ const kept = (H.called || []).filter(s => { const T = huntTripOf(fixSquads(g).list.find(z => z.id === s.id)); return T && T.dest === dest; });
  return kept.concat(callSquads(g, dest, at + 12*HOUR, room - kept.reduce((a, s) => a + s.names.length, 0), from ? {place: from, at: g.clock || 0} : null)); }
/* the hunt set going (sim/trip.js, the Company at rest and ready, place: where it is; at: when it will be at the beast's
   village): the squads called, and when the fight can begin (the last of them there) */
export function huntSetOut(g, dest, at, room, from){ const B = fixBeasts(g), H = B.hunt; if (!H) return null;
  if (H.pick) room += BEAST.field - BEAST.most;      /* (you picked the squads: the field holds more, iq-m5-330) */
  H.called = H.pre ? (H.called || []).filter(s => { const q = fixSquads(g).list.find(z => z.id === s.id); const T = huntTripOf(q); return T && T.dest === dest; }) : H.squads ? callAgain(g, H, dest, at, room, from) : []; H.dest = dest;
  H.start = Math.max(at, H.start0 || 0, ...H.called.map(s => { const T = huntTripOf(fixSquads(g).list.find(z => z.id === s.id)); return T ? T.arrive : at; }));
  // allies (iq-m5-291, 13A): each ally that can be at the village in time sends its best; a hunt joined from the waiting
  // room has its host's party already
  { const left = room - H.called.reduce((a, s) => a + s.names.length, 0) - (H.allies || []).reduce((a, x) => a + x.heroes.length, 0);
    if (left >= 2) H.allies = (H.allies || []).concat(huntAllies(g, dest, H.start, left).filter(x => !(H.allies || []).some(y => y.id === x.id))); }
  squadsWait(g, H.called, dest, H.start + HOUR);
  if (!H.emSaid){ H.emSaid = true; const b = beastById(g, H.id); emComes(g, 'beast', b ? beastName(b) : 'the beast', feed); }      // Alastair rides out with them, said beforehand (sim/emeritus.js)
  return H; }
/* the fight begins where the Company has arrived (sim/trip.js): settled now from its seed; T.hunt holds it while it plays */
export function huntBegin(g, T, o0){
  const B = fixBeasts(g), H = B.hunt, b = H && beastById(g, H.id); if (!b || b.gone){ if (B) B.hunt = null; return null; }
  const most = H.pick ? BEAST.field : BEAST.most, K = KINDS[b.kind], names = fieldNames(g, T), sq = (H.called || []).flatMap(s => s.names).filter(n => g.heroes[n] && !injured(g, g.heroes[n]) && !names.includes(n)).slice(0, most - names.length);
  const all = names.concat(sq), seed = hashSeed('beasthuntscene', g.realm.seed, b.id, (g.clock || 0) | 0) >>> 0, r = rng(seed), field = r.pick(K.fields), P = placeById(b.near);
  const allied = (H.allies || []).flatMap(x => x.heroes.map(h => Object.assign({}, h, {ally: x.id}))).slice(0, Math.max(0, most - all.length));      // (allies beside the Company, iq-m5-291)
  const o = {seed, id: 'beasthunt', map: field, land: {terrain: (P && P.kind === 'mining') ? 'ash' : 'farm', region: b.region, wx: weatherAt(g).k, beast: b.kind}, level: TIERS[b.tier].lv, party: partyOf(g, all).concat(allied, emJoins(g, 'beast') ? [emParty(g)] : []), luck: 0, grade: TIERS[b.tier].grade, night: false, charter: charterOf(g), noMatch: true,
    foes: [{kind: 'wb_' + b.kind, n: 1, at: 'set', bo: {learned: b.learned, answer: b.answer, remember: b.remember, parties: partiesOf(H), em: emJoins(g, 'beast') ? EMB.foe.beast[KINDS[b.kind].tier] || 1.5 : 0, ret: RET_K.beast}}].concat(retinueFoes(b.kind, emJoins(g, 'beast'))), vars:      /* (what runs with it, one more of the pack when Alastair rides: AL-RET) */ {hero: all[0], dest: P ? P.name : 'the wilds', beast: KINDS[b.kind].name},
    title: TIERS[b.tier].word === 'THE GREAT BEAST' ? 'THE GREAT BEAST AT BAY' : 'A GREAT BEAST AT BAY', sub: `${cap(beastName(b))}, near ${P ? P.name : 'the roads'}`, place: b.near, logTitle: `The hunt for ${beastName(b)}.`, ...(o0 || {})};
  const res = resolveScene(o).result, t = g.clock || 0;
  if (res.wild && P) noteWild(g, [P.x, P.y], res.wild, dayNo(g));      /* (what the hunt did to the trees there: sim/treescars.js) */
  T.hunt = {k: 'beast', id: b.id, o, time: res.time, at: t, end: t + res.time, res: {hp: res.hp, downed: res.downed, lost: res.lost, slain: res.slain, bt: res.bt, fellBack: res.fellBack, ...(res.emOut ? {emOut: true} : {})}, names: all, squads: (H.called || []).map(s => s.id), allies: (H.allies || []).length ? {list: H.allies.map(x => ({id: x.id, name: x.name, n: x.heroes.length})), heroes: allied} : null, host: H.host || null};
  T.readyAt = Math.max(T.readyAt || 0, T.hunt.end + HOUR); T.why = `hunts ${beastName(b)}`;
  return T.hunt; }
/* the hunt or the giant fight under way, for the views (main.js sceneView): {e: {scene: {o, time}}, at, place} */
export function beastSceneNow(g){ const T = g.realm && g.realm.trip, H = T && T.hunt; if (!H || T.phase !== 'home') return null; const at = (g.clock || 0) - H.at; if (at < 0 || at > H.time + 2) return null;
  return {e: {scene: {o: H.o, time: H.time}}, at, place: H.o.place || null}; }
/* the fight over (sim/trip.js, once its time has passed): what it settled */
export function huntEnd(g, T){
  const H = T.hunt; if (!H || H.applied) return null; H.applied = true; const res = H.res, day = dayNo(g), won = !!(res.bt && res.bt.hpF <= 0);
  for (const n of H.names){ const h = g.heroes[n]; if (!h) continue; const w = woundOf(res, n); if (w) h.injuredUntil = Math.max(h.injuredUntil || 0, (g.clock || 0) + w*HOUR);
    h.mood = Math.max(-1, Math.min(1, (h.mood || 0) + (won ? .1 : res.lost ? -.05 : -.02))); if (won) gainXp(h, n, BEAST.xp*xpNeed(h.lv || 1)/perLevel(h.lv || 1), g); }
  if (res.emOut) emToBed(g, T.place);      // Alastair, badly hurt, home to his bed (sim/emrest.js)
  T.hunt = null; T.lastHunt = {k: H.k, id: H.id, won, fell: !!res.fellBack, day};
  const nb = noteBoss(g, {k: H.k, o: H.o, won, names: H.names, beast: H.k === 'beast' ? (beastById(g, H.id) || {}).kind : null, tier: H.k === 'beast' ? (beastById(g, H.id) || {}).tier : 'giant'});      /* (kept to watch again, iq-m5-330) */
  const out = H.k === 'giant' ? giantEnd(g, H, won, res) : beastEnd(g, H, won, res);
  if (won && H.k === 'beast'){ const b = beastById(g, H.id); if (b && b.kind && SETHOOK.beastPart) SETHOOK.beastPart(g, b.kind); }      // beastcraft: a part of the beast brought home (iq-m5-353, G11)
  const rk = rankPrize(g, H, won); if (rk){ T.lastHunt.rank = rk; fixBeasts(g).lastRank = rk; if (out) out.rank = rk; }
  if (nb) Object.assign(nb, {rank: (res.bt && res.bt.rank) || null, fell: !!res.fellBack, lost: !!res.lost, prize: rk || null});      /* (watched again with the live fight's own closing card, iq-m5-358) */
  return out; }

/* ------------------------------------------------------------------ the fight's ranking (the user, 14 Nov: "Damage, plus a
   healer's prize"): when a great beast's or a giant's fight ends, the five who hurt it most across every party in it, ours and
   other guilds', each with their guild; on a kill the first wins a piece at the top rarity the grade allows, fitted to their
   calling, and the best healer a lesser piece; a winner of another guild takes theirs home (the feed and the wall say so).
   Never XP or renown; one piece more a hunt, at the beast's level (a contract's pace). From the fight's own seeded stream. */
export const RANK_PRIZE = {top: 5, slots: ['weapon', 'chest', 'helm', 'offhand', 'gloves', 'boots'], heal: 'epi', keep: 30};
const allyOf = (H, n) => { const A = H.allies, h = A && (A.heroes || []).find(z => z.name === n); if (!h) return null; const id = h.ally != null ? h.ally : A.id; return {id, name: A.name || ((A.list || []).find(x => x.id === id) || {}).name || null}; };      /* (one allied guild beside a giant; several at a hunt, iq-m5-291) */
const guildOf = (g, H, n) => g.heroes[n] ? '«G»' : (allyOf(H, n) || {}).name || null;
const clsOf = (g, H, n) => g.heroes[n] ? g.heroes[n].cls : ((H.allies && (H.allies.heroes || []).find(h => h.name === n)) || {}).cls || 'knight';
const lvOf = (g, H, n) => g.heroes[n] ? g.heroes[n].lv || 1 : ((H.allies && (H.allies.heroes || []).find(h => h.name === n)) || {}).lv || 1;
function rankPiece(g, H, n, rar, lv, r){ const cls = clsOf(g, H, n), slot = r.pick(RANK_PRIZE.slots.filter(sl => sl !== 'offhand' || !['ranger', 'berserker', 'mage'].includes(cls)));
  const it = makeItem(r, lv, 3, rar, {slot, kind: kindFor(cls, slot)}); it.power = Math.min(it.power, powerCap(lv, it.rar)); return it; }
export function rankPrize(g, H, won){
  const R = H.res && H.res.bt && H.res.bt.rank; if (!R || !(R.dealt || []).length) return null;
  const all = Math.max(1, R.all || R.dealt.reduce((a, x) => a + x[1], 0)), day = dayNo(g);
  const top = R.dealt.slice(0, RANK_PRIZE.top).map(([n, v]) => ({name: n, guild: guildOf(g, H, n), share: v/all, ours: !!g.heroes[n]}));
  const hl = (R.healed || [])[0], heal = hl ? {name: hl[0], guild: guildOf(g, H, hl[0]), n: hl[1], ours: !!g.heroes[hl[0]]} : null;
  const b = H.k === 'beast' ? beastById(g, H.id) : null, site = H.k === 'giant' ? siteById(H.id) : null;
  const grade = b ? TIERS[b.tier].grade : Math.min(8, (site ? site.grade : 5) + 1), lv = b ? TIERS[b.tier].lv : (H.o && H.o.level) || 40;
  const what = b ? beastName(b) : (H.name || 'the thing beyond').replace(/^The /, 'the ');
  const out = {day, what, top, heal, won, prize: null, healPrize: null};
  if (won){ const r = rng(hashSeed('beastrank', g.realm.seed, H.k, H.id, day));
    const w = top[0], it = rankPiece(g, H, w.name, capRarity(grade, 'anc'), Math.min(lv, lvOf(g, H, w.name) + 2), r);
    out.prize = {name: it.name, rar: it.rar, to: w.name, guild: w.guild, ours: w.ours};
    if (w.ours){ if (g.nextItem != null) it.uid = 'i' + (g.nextItem++); it.keepFor = w.name; it.beastRank = 1; goods(g, it, 'the hunt', x => addToStash(g, x)); }
    if (heal){ const hi = rankPiece(g, H, heal.name, capRarity(grade, RANK_PRIZE.heal), Math.min(lv, lvOf(g, H, heal.name) + 2), r);
      out.healPrize = {name: hi.name, rar: hi.rar, to: heal.name, guild: heal.guild, ours: heal.ours};
      if (heal.ours){ if (g.nextItem != null) hi.uid = 'i' + (g.nextItem++); hi.keepFor = heal.name; hi.beastRank = 2; goods(g, hi, 'the hunt', x => addToStash(g, x)); } } }
  const tag = x => x.ours ? x.name : `${x.name} of ${x.guild || 'another guild'}`;
  const t = `${cap(what)}: most harm done by ${top.map(tag).join(', ')}.${out.prize ? ` ${tag(top[0])} wins ${out.prize.name}${out.prize.ours ? '' : ', and takes it home'}.` : ''}${heal ? ` Best healer: ${tag(heal)}${out.healPrize ? `, who wins ${out.healPrize.name}` : ''}.` : ''}`;
  feed(g, t, {beast: b ? b.id : null, good: won && top[0].ours});
  if (out.prize && !out.prize.ours && H.allies){ const q = ((g.realm.rivals || {}).list || []).find(z => z.id === (allyOf(H, top[0].name) || {}).id);
    if (q){ rivalDeed(g, q, `${top[0].name} of ${q.name} did the most harm to ${what} beside the «G», and won ${out.prize.name}.`, false); rivalSays(g, q, 'beast_top', {hero: top[0].name.split(' ')[0], beast: what}, rng(hashSeed('beastrankwall', g.realm.seed, day))); } }
  // the Company's placings, kept in the Hall of Fame (sim/fame.js; drawn by view/collectsheet.js)
  const F = fixFame(g), mine = top.map((x, i) => x.ours ? [x.name, i + 1] : null).filter(Boolean);
  if (mine.length || (heal && heal.ours)){ (F.ranks || (F.ranks = [])).push({day, what, places: mine, heal: heal && heal.ours ? heal.name : null, won, prize: out.prize && out.prize.ours ? out.prize.to : null});
    if (F.ranks.length > RANK_PRIZE.keep) F.ranks.splice(0, F.ranks.length - RANK_PRIZE.keep); }
  return out; }
/* the guild's share of a hunt of several guilds: the harm and healing its heroes did, of all the work done (the owner, 14 Dec:
   loot split by who did the work, the same rule for every guild); the fallback (its share by heads) when the fight kept none */
export function workShare(g, res, fallback){ const W = (res && res.bt && res.bt.rank && res.bt.rank.work) || [], all = W.reduce((a, x) => a + x[1], 0);
  if (!(all > 0)) return fallback; return W.filter(([n]) => g.heroes[n]).reduce((a, x) => a + x[1], 0)/all; }
function beastEnd(g, H, won, res){
  const B = fixBeasts(g), b = beastById(g, H.id); B.hunt = null; if (!b) return null; const K = KINDS[b.kind], day = dayNo(g), P = placeById(b.near), nm = beastName(b);
  b.hunted = false;
  // allies beside the Company (iq-m5-291): each thanked, the pact warmed; the head to the guild whose heroes did the most
  // harm, the gold shared by the work done (harm and healing; heads before, 8c of 14 Nov; the owner, 14 Dec)
  const A = H.allies, aN = A ? (A.heroes || []).length : 0, heads = workShare(g, res, (H.names || []).length/Math.max(1, (H.names || []).length + aN));      /* (by the work done now, not heads: the owner, 14 Dec) */
  if (A) for (const x of A.list || []) huntWith(((g.realm.rivals || {}).list || []).find(z => z.id === x.id));      /* (standing allies: hunts shared are remembered) */
  if (A) for (const x of A.list || []) shareWith(g, x.id, won ? `Hunted ${K.name} beside the «G» and saw it fall.` : `Hunted ${K.name} beside the «G»; it drove them off.`, {record: {kind: 'hunt', beast: K.name, won}});
  if (!won){ b.remember++; b.offered = day; const t = res.fellBack || res.lost ? `The hunt for ${nm} is lost: the Company fell back near ${P ? P.name : 'its haunt'}, carrying its fallen. It heals, and it will remember them.` : `${cap(nm)} broke away, bleeding, before the Company could finish it. It will heal, and remember.`;
    feed(g, t, {beast: b.id, bad: true}); logB(g, t); return {won: false, text: t}; }
  if (A && aN){ const dealt = ((res.bt && res.bt.rank) || {}).dealt || [], mine = dealt.filter(([n]) => g.heroes[n]).reduce((a, x) => a + x[1], 0), theirs = dealt.filter(([n]) => !g.heroes[n]).reduce((a, x) => a + x[1], 0);
    if (theirs > mine && b.tier !== 'great'){ const top = dealt.find(([n]) => !g.heroes[n]), who = top ? allyOf(H, top[0]) : null, q = who ? ((g.realm.rivals || {}).list || []).find(z => z.id === who.id) : null;
      const gold = Math.round(BEAST.gold*TIERS[b.tier].grade*priceScale(g)*heads); earn(g, gold, 'quests');
      if (q){ markDeed(g, 'beast_' + b.tier); rivalKill(g, b, q, true, day, rng(hashSeed('beastrival', g.realm.seed, day, b.id)), {helped: true});
        const t = `${q.name} take the head of ${nm}, their heroes having done the most harm; the «G»'s share of the gold is ${whole(gold)}.`; feed(g, t, {beast: b.id}); logB(g, t); return {won: true, text: t, gold}; } } }
  return beastShare(g, b, H.names, A && aN ? heads : 1, res, null); }
/* a kill the guild takes the head of (alone, or with others beside it: heads, its share of the gold by heads, the renown by
   it too, never under half a kill's) */
export function beastShare(g, b, names, heads, res, q, o){      /* (o.gate: killed at the guild's own gate, the renown it brings there, sim/gatebeast.js) */
  const B = fixBeasts(g), K = KINDS[b.kind], day = dayNo(g), P = placeById(b.near), nm = beastName(b); B.hunt = null; b.hunted = false; b.claim = 0;
  fameBeast(g, b.kind);      // the Hall of Fame's count by kind (CG1), noted before the slain list below is written
  const fame = (B.fame || []).filter(d => day - d < BEAST.fameDays), capped = fame.length >= BEAST.fame;      // renown for two kills a fortnight at most (8A)
  B.fame = capped ? fame : fame.concat([day]);
  const gr = TIERS[b.tier].grade, rn = o ? o.gate : capped ? 0 : Math.round(renownFor({grade: gr, floors: 1}, {won: true, floors: 1, stats: {}}, false)*BEAST.renown*Math.max(.5, Math.min(1, heads))), R = g.realm;
  R.renown = (R.renown || 0) + rn; rankUp(g);
  const gold = Math.round(BEAST.gold*gr*priceScale(g)*Math.min(1, heads)); earn(g, gold, 'quests');
  // the prize: one piece in the legendary band, the kind's own (its name, make, icon and look, sim/beastdata.js PRIZES)
  const PZ = PRIZES[b.kind], r = rng(hashSeed('beastprize', R.seed, b.id)), it = makeItem(r, Math.max(1, TIERS[b.tier].lv - 2), 4, 'leg', PZ ? {slot: PZ.slot, kind: PZ.kind} : null);
  it.name = PZ ? PZ.name : `${K.prize}'s ${it.base || it.name.split(' of ')[0]}`; it.beast = b.kind; if (g.nextItem != null) it.uid = 'i' + (g.nextItem++);
  goods(g, it, 'the hunt', x => addToStash(g, x));
  fixVault(g); g.trophies.push({site: 'beast:' + b.id, name: isPhx(b.kind) ? `The spread wings of ${K.name}, brought down near ${P ? P.name : 'its haunt'}` : `The head of ${K.name}, brought down ${o ? 'at our own gate' : `near ${P ? P.name : 'its haunt'}`}`, grade: gr, day, look: K.look, beast: b.kind});
  for (const Pl of placesIn(b.region)){ const rec = g.life && g.life.places && g.life.places[Pl.id]; if (rec) addRegard(rec, b.tier === 'lesser' ? 6 : 10); }
  const pt0 = beastPt(g, b); b.gone = {day, by: 'you'}; B.slain.push(Object.assign({day, kind: b.kind, name: K.name, by: 'you', near: P ? P.name : null, names: names.slice(), with: q ? q.name : null}, b.learned ? {learned: b.learned} : {})); B.next = day + rng(hashSeed('beastnext', R.seed, day)).int(BEAST.every[0], BEAST.every[1]);
  if (isPhx(b.kind)){ const top = (((res || {}).bt || {}).rank || {}).dealt || [], h0 = top.length ? g.heroes[top[0][0]] : null;      // the phoenix's ash nest, and its answer to the way it fell (iq-m5-337e)
    phxFell(B, b, {day, pt: pt0, ours: true, way: h0 ? CLS_ANSWER[h0.cls] || 'melee' : null, by: 'you', warm: Math.max(PHOENIX.warm[0], B.next - day)}); markDeed(g, 'beast_phoenix'); if (b.kind === 'flame') markDeed(g, 'beast_flame'); }
  if (b.kind !== 'flame') markDeed(g, 'beast_' + b.tier); if (b.learned && !isPhx(b.kind)) markDeed(g, 'beast_learned');      /* (the Undying Flame has its own deed; the great beast's stays the dragon's) */ if (b.tier === 'elder'){ const C0 = fixCompany(g).members; rareDeed(g, names.filter(n => C0.includes(n)), ['elder']); }      /* (the deed of an elder beast felled, CG2) */ const F = fixFame(g); (F.beasts || (F.beasts = [])).push({day, name: K.name, near: P ? P.name : null, by: names.slice(0, 6)});
  // the finds on its battlefield (CG1), only when the Company was in the fight (it carries them home in its pack): the
  // kind's curio once, and from an elder beast now and then a relic of the beasts' own (never sure), each from its own stream
  const co = names.some(n => fixCompany(g).members.includes(n)), finds = {};
  if (co){ const C = beastCurio(b.kind); if (C && findCurioId(g, C.id, b.near, names[0], `Taken on the battlefield where ${K.name} fell`)) finds.curio = C.name;
    if (b.tier === 'elder'){ const id = beastRelic(g, b.kind, rng(hashSeed('beastrelic', R.seed, b.id))); if (id){ relicFound(g, id, `Taken from ${K.name}`); finds.relic = id; } } }
  if (b.kind === 'dragon'){ const E = fixEnd(g); if (E) E.bossSlain = day; }
  const t = isPhx(b.kind) ? `${cap(nm)} falls in fire near ${P ? P.name : 'its haunt'}! Its wings go to the hall, ${it.name} to the guild, and every town of ${rgn(b.region)} drinks to the «G». Where it fell an ash nest smoulders, still warm.`
    : `${cap(nm)} is dead, brought down ${o ? 'at our own gate' : `near ${P ? P.name : 'its haunt'}`}! Its head goes to the hall, ${it.name} to the guild, and every town of ${rgn(b.region)} drinks to the «G».${capped ? ' The bards are hoarse with the guild\'s hunts this fortnight: this one adds no renown.' : ''}`;
  feed(g, t, {beast: b.id, good: true}); logB(g, t); if (finds.curio || finds.relic) B.finds = Object.assign({day, kind: b.kind}, finds); return {won: true, text: t, item: it, renown: rn, gold, finds}; }

/* ------------------------------------------------------------------ giant bosses beyond a cleared dungeon (choice 12) */
export const GIANT_TITLE = {undead: 'the Ossuary Colossus', beast: 'the Old One of the Deep', cultist: 'the Ash Colossus', construct: 'the Great Engine', fungal: 'the Mother Bloom', drowned: 'the Leviathan of the Cistern', fey: 'the Thorn King',
  demon: 'the Pit Colossus', giant: 'the Mountain Jarl', troll: 'the Troll-Father', barrow: 'the Howe-Father', sylvan: 'the Root-King', bound: 'the Unbound Storm', crone: 'the Mother of Rooks', brood: 'the Brood-Queen',
  gloom: 'the Hollow Colossus', wraith: 'the Grave-Lord Colossus', lurker: 'the Deep-Mother', crag: 'the Crag-Father', lightless: 'the Unlit Engine', blight: 'the Blight Colossus', rimeborn: 'the Rime Jarl'};
/* each giant its own body (tools/art/beasts277.py: never its lair's master scaled up, the giant bosses rule): six forms by
   the lair's family, each with its own size, moves and names for them, and its own head in the trophy hall
   ('giant:<form>', view/trophyart.js) */
export const GIANT_ART = {undead: 'ossuary', barrow: 'ossuary', wraith: 'ossuary', gloom: 'ossuary', cultist: 'ash', demon: 'ash', blight: 'ash', giant: 'mountain', troll: 'mountain', crag: 'mountain', rimeborn: 'mountain',
  sylvan: 'root', fey: 'root', fungal: 'root', crone: 'root', construct: 'engine', bound: 'engine', lightless: 'engine', brood: 'brood', drowned: 'brood', beast: 'brood', lurker: 'brood',
  shard: 'engine', aurora: 'engine', storm: 'mountain', gaunt: 'ossuary', beetle: 'brood', moon: 'brood', finfolk: 'brood',
  watchstone: 'mountain', hallowed: 'ash', clockwrought: 'engine', hollowborn: 'brood', rootbound: 'root', moonlost: 'brood', stoked: 'engine', petitioner: 'ossuary', folded: 'mountain', wicker: 'root', donor: 'ash', hauler: 'mountain', wrecker: 'ossuary', chalkborn: 'mountain'};      // (the Unending's six, R10 U7)      // (the north's seven by their kin, M6.8)
export const GIANT_FORMS = {
  ossuary: {art: 'mg_gb_ossuary', big: 1.2, el: 'shadow', look: 'giant:ossuary', moves: ['stamp', 'tusks', 'mend'], names: {stamp: 'Grave-Quake', tusks: 'Headstone Sweep', mend: 'Knit the Bones'}, what: 'a colossus of fused bones, a soul-fire burning in its ribs'},
  ash: {art: 'mg_gb_ash', big: 1.2, el: 'fire', look: 'giant:ash', moves: ['ashbreath', 'stamp'], names: {ashbreath: 'Cinder Breath', stamp: 'Pit-Fire Stamp'}, what: 'a horned giant of cracked cinder, its heart a furnace'},
  mountain: {art: 'mg_gb_mountain', big: 1.25, el: 'physical', look: 'giant:mountain', moves: ['stamp', 'charge'], names: {stamp: 'Mountain Fall', charge: 'Landslide Rush'}, what: 'a giant of living granite, moss on its shoulders and a standing stone for a club'},
  root: {art: 'mg_gb_root', big: 1.2, el: 'poison', look: 'giant:root', moves: ['roots', 'mend', 'tusks'], names: {roots: 'Strangling Roots', mend: 'Drink the Earth', tusks: 'Bough Sweep'}, what: 'an old tree walking on its roots, its crown in leaf'},
  engine: {art: 'mg_gb_engine', big: 1.2, el: 'physical', look: 'giant:engine', moves: ['stamp', 'charge', 'gale'], names: {stamp: 'Piston Slam', charge: 'Engine Charge', gale: 'Steam Blast'}, what: 'an engine of bronze and stone, a rune burning in its chest'},
  brood: {art: 'mgc_gb_brood', big: 1.1, el: 'poison', look: 'giant:brood', moves: ['venom', 'coil', 'charge'], names: {venom: 'Brood Venom', coil: 'Web Snare', charge: 'Skittering Rush'}, what: 'a brood-mother the size of a barn, her egg sac dragging behind her'}};
export const giantForm = fam => GIANT_FORMS[GIANT_ART[fam] || 'ossuary'];
/* after a contract the Company won (sim/trip.js tripBack): sometimes something greater waits beyond the lair */
export function giantAfter(g, T, site, won){
  if (!won || !site || site.grade < BEAST.giant.grade || rankIndex(g.realm.rank || 'F') < rankIndex(BEAST.giant.rank) || site.dyn || (site.quest)) return null;
  const B = fixBeasts(g); if (B.giant || B.hunt || B.ask) return null;
  if (rng(hashSeed('giantbeyond', g.realm.seed, site.id, (g.clock || 0) | 0))() >= BEAST.giant.odds) return null;
  const spec = bossSpec(site), fam = (spec && spec.fam) || 'undead', names = fieldNames(g, T), lv = site.level + BEAST.giant.lv, m = avgLv(g, names) - lv;
  const friends = ((g.realm.rivals || {}).list || []).filter(q => q.alive && !q.cult && (q.stand || 0) >= 20 && (q.heroes || []).length >= 3);
  const def = m >= 4 ? 'alone' : squadsFree(g).length ? 'squads' : friends.length ? 'guild' : 'alone', t = g.clock || 0;
  B.giant = {site: site.id, at: t, until: t + BEAST.giant.ask*DAY, fam, name: cap(GIANT_TITLE[fam] || 'the Colossus of the Deep'), lv, def, friend: friends.length ? friends.sort((a, c) => (c.stand || 0) - (a.stand || 0))[0].id : null, answer: null};
  feed(g, `Beyond the lair of ${sn(site.name)} something far greater stirs: ${GIANT_TITLE[fam] || 'a colossus'}. The Company waits at the camp for your word.`, {bad: true});
  return B.giant; }
export function answerGiant(g, call, by){
  const B = fixBeasts(g), G = B.giant; if (!G || G.answer) return null; const R = g.realm, T = R.trip;
  if (call === 'guild' && !G.friend) call = G.def === 'guild' ? 'alone' : G.def;
  G.answer = call; G.by = by || 'you';
  emComes(g, 'giant', G.name.replace(/^The /, 'the '), feed);      // Alastair goes with them, said beforehand (sim/emeritus.js)
  noteRecent(g, {k: 'giant', key: 'giant:' + G.site + ':' + Math.round(G.at || 0), title: G.name, text: `Beyond the lair of ${sn((siteById(G.site) || {name: 'the dungeon'}).name)} something far greater stirred: ${G.name.replace(/^The /, 'the ')}.`,
    ans: call === 'squads' ? 'CALL SQUADS' : call === 'guild' ? 'ENLIST A GUILD' : 'COMPANY ALONE', by: by || 'you', no: false, ref: {site: G.site}});      /* RECENT (iq-m5-334z): every answer goes back in; nothing to take up again */
  if (!T || T.phase !== 'home' || T.place !== G.site){ B.giant = null; return null; }      // (the Company has gone on: the thing beyond is left)
  const site = siteById(G.site), t = g.clock || 0; let start = t, called = [], allies = null;
  if (call === 'squads'){ called = callSquads(g, G.site, t + 2*DAY, BEAST.most - fieldNames(g, T).length); for (const s of called){ const T = huntTripOf(fixSquads(g).list.find(z => z.id === s.id)); if (T) start = Math.max(start, T.arrive); } }
  if (call === 'guild'){ const q = ((R.rivals || {}).list || []).find(z => z.id === G.friend); if (q){ const home = q.home && placeById(q.home) ? q.home : 'town', h = legHours(g, pathBetween(home, G.site, g) || []); start = Math.max(start, t + Math.min(48, h)*HOUR);
      allies = {id: q.id, name: q.name, heroes: (q.heroes || []).slice().sort((a, c) => (c.lv || 1) - (a.lv || 1)).slice(0, 3).map((h, i) => ({name: `${['Ser', 'Mistress', 'Brother'][i]} ${(q.leader || 'Hale').split(' ').pop()} of ${q.name.replace(/^The /, '')}`.slice(0, 40), cls: h.cls, lv: h.lv || 1, gear: allyKit(q, h, i)}))}; } }      /* (in its rank's kit, iq-m5-411) */
  squadsWait(g, called, G.site, start + HOUR);
  G.start = start; G.called = called; G.allies = allies; T.readyAt = Math.max(T.readyAt || 0, start + HOUR); T.why = `waits to go back in for ${G.name.replace(/^The /, 'the ')}`;
  feed(g, call === 'alone' ? `The Company goes back in alone for ${G.name.replace(/^The /, 'the ')}.` : call === 'squads' ? `The Company waits at ${sn(site.name)} for its squads before it goes back in.` : `The Company sends word to ${allies ? allies.name : 'a friendly guild'}; they come to stand with it beyond ${sn(site.name)}.`, {good: true});
  return call; }
/* the giant's fight begins once whoever was called is there (sim/trip.js, the Company at the site's camp) */
export function giantBegin(g, T){
  const B = fixBeasts(g), G = B.giant; if (!G || !G.answer || (g.clock || 0) < (G.start || 0)) return null; const site = siteById(G.site); B.giant = null; if (!site) return null;
  const spec = bossSpec(site) || {fam: 'undead', look: 'skel', layers: ['mb_undead_skel'], el: 'physical', size: 1.6}, names = fieldNames(g, T);
  const sq = (G.called || []).flatMap(s => s.names).filter(n => g.heroes[n] && !injured(g, g.heroes[n]) && !names.includes(n)).slice(0, BEAST.most - names.length), all = names.concat(sq);
  const party = partyOf(g, all).concat(G.allies ? G.allies.heroes.map(h => Object.assign({ally: G.allies.id}, h)) : []).slice(0, BEAST.most).concat(emJoins(g, 'giant') ? [emParty(g)] : []);      /* (Alastair beside them, sim/emeritus.js) */
  const GF = giantForm(spec.fam), crawl = GF.art.startsWith('mgc_');
  const foe = {kind: 'giant', n: 1, at: 'set', spec: {mon: {fam: spec.fam, look: crawl ? 'centipede' : 'skel', role: 'brute', el: GF.el}, hp: BEAST.giant.hp, dmg: BEAST.giant.dmg, name: G.name, big: GF.big, layers: [GF.art], beast: null},
    beast: 'giant', bo: {moves: GF.moves, names: GF.names, em: emJoins(g, 'giant') ? EMB.foe.giant : 0}};
  const seed = hashSeed('giantscene', g.realm.seed, site.id, (g.clock || 0) | 0) >>> 0;
  const o = {seed, id: 'giantboss', map: 'bf_arena', land: {terrain: site.terrain || 'hills', region: nearRegion(site.x, site.y) || 'vellmarch'}, level: G.lv, party, luck: 0, grade: Math.min(8, site.grade + 1), night: false, charter: charterOf(g), noMatch: true,
    foes: [foe], vars: {hero: all[0], dest: site.name}, title: 'A GIANT BEYOND THE LAIR', sub: `${G.name}, beyond ${sn(site.name)}`, logTitle: `${G.name}, beyond the lair of ${sn(site.name)}.`};
  const res = resolveScene(o).result, t = g.clock || 0;
  T.hunt = {k: 'giant', id: site.id, o, time: res.time, at: t, end: t + res.time, res: {hp: res.hp, downed: res.downed, lost: res.lost, slain: res.slain, bt: res.bt, fellBack: res.fellBack, ...(res.emOut ? {emOut: true} : {})}, names: all, name: G.name, allies: G.allies};
  T.readyAt = Math.max(T.readyAt || 0, T.hunt.end + HOUR); T.why = `fights ${G.name.replace(/^The /, 'the ')} beyond the lair`;
  return T.hunt; }
function giantEnd(g, H, won, res){
  const site = siteById(H.id), day = dayNo(g), R = g.realm, B = fixBeasts(g), nm = H.name || 'the thing beyond';
  if (H.allies){ const q = ((R.rivals || {}).list || []).find(z => z.id === H.allies.id); if (q){ q.stand = Math.min(100, (q.stand || 0) + (won ? 6 : 3)); rivalDeed(g, q, `${q.name} stood with the «G» against ${nm.replace(/^The /, 'the ')}.`, false); shareWith(g, q.id, `Stood with the «G» against ${nm.replace(/^The /, 'the ')}.`, {d: 0, record: {kind: 'giant', won}}); } }
  if (!won){ const t = `${cap(nm)} drove the Company back out of the depths of ${site ? sn(site.name) : 'the dungeon'}; it is sealed in the dark again.`; feed(g, t, {bad: true}); logB(g, t); return {won: false, text: t}; }
  const gr = Math.min(8, (site ? site.grade : 5) + 1), rn = Math.round(renownFor({grade: gr, floors: 1}, {won: true, floors: 1, stats: {}}, false)), gold = Math.round(BEAST.gold*gr*.8*priceScale(g));
  R.renown = (R.renown || 0) + rn; rankUp(g); earn(g, H.allies ? Math.round(gold*(1 - 3/Math.max(4, H.names.length + 3))) : gold, 'contracts');
  fixVault(g); g.trophies.push({site: 'giant:' + (site ? site.id : 'x') + ':' + day, name: `${cap(nm)}, from beyond the lair of ${site ? sn(site.name) : 'a dungeon'}`, grade: gr, day, look: giantForm(site && bossSpec(site) ? bossSpec(site).fam : 'giant').look, giant: true});
  markDeed(g, 'beast_giant'); fameBeast(g, 'giant'); B.slain.push({day, kind: 'giant', name: nm, by: 'you', near: site ? sn(site.name) : null, names: H.names.slice()});
  const t = `${cap(nm)} is slain beyond the lair of ${site ? sn(site.name) : 'the dungeon'}! Its head goes to the hall.`; feed(g, t, {good: true}); logB(g, t); return {won: true, text: t, renown: rn}; }

/* ------------------------------------------------------------------ for the views and the policing */
/* the card's words (view/beastcard.js): the beast, how far, its tier, the Steward's call */
export function askWords(g){ const B = g.realm && g.realm.beasts, A = B && B.ask; if (!A) return null; const b = beastById(g, A.id); if (!b) return null; const K = KINDS[b.kind], P = placeById(b.near);
  return {b, K, title: TIERS[b.tier].word, text: `${cap(beastName(b))}, ${K.what}, is near ${P ? P.name : 'the roads'}, about ${Math.max(1, A.hours)} hours from the Company. The guild has the first chance at it; left alone, other guilds will go after it in time.${b.learned ? ` This one has learned: it ${(b.answer && {melee: 'takes blades less to heart', shot: 'keeps out of the archers\' sight', spell: 'shrugs off spells'}[b.answer]) || 'is harder'} than the last.` : ''}${b.remember ? ' It remembers the Company.' : ''}`,
    def: A.def, why: A.why, squads: squadsFree(g).length}; }
export function giantWords(g){ const B = g.realm && g.realm.beasts, G = B && B.giant; if (!G || G.answer) return null; const site = siteById(G.site);
  const q = G.friend ? ((g.realm.rivals || {}).list || []).find(z => z.id === G.friend) : null;
  return {G, title: 'A GIANT BEYOND THE LAIR', text: `Past the lair of ${site ? sn(site.name) : 'the dungeon'}, in a hall the Company had not found, waits ${G.name.replace(/^The /, 'the ')}: far greater than the master it just slew. Who goes back in?`, def: G.def, squads: squadsFree(g).length, friend: q ? q.name : null}; }
/* the beasts as the map draws them: where, its trail, its burned farms, the roads it shuts */
/* the phoenix's ash nest on the realm map (view/beastmap.js; iq-m5-337e) */
export function nestsOnMap(g){ const N = nestOf(g.realm && g.realm.beasts); if (!N) return []; return [{pt: N.pt, near: N.near, region: N.region, day: N.day, from: N.from, warm: true, name: NEST_WORDS.name}]; }
/* drawn out on the open ground, never inside a town's or city's footprint (iq-m5-355): pushed clear of every place's radius */
export function clearOfTowns(pt){ if (!pt) return pt; let [x, y] = pt;
  for (let k = 0; k < 3; k++) for (const P of PLACES){ const c = placePt(P.id); if (!c) continue; const R = townR(P, TOWNS[P.id])*(TOWNS[P.id] && TOWNS[P.id].suburbs ? 1.22 : 1.05) + 22, dx = x - c[0], dy = y - c[1], d = Math.hypot(dx, dy);
    if (d < R){ const a = d > .5 ? Math.atan2(dy, dx) : (hashSeed('beastout', P.id) % 628)/100; x = c[0] + Math.cos(a)*R; y = c[1] + Math.sin(a)*R; } }
  return [x, y]; }
export function beastsOnMap(g){ return liveBeasts(g).map(b => ({id: b.id, kind: b.kind, tier: b.tier, pt: clearOfTowns(beastPt(g, b)), moving: onJourney(g, b) || (g.clock || 0) < b.t1, trail: b.trail.slice(), burned: b.burned.slice(), near: b.near, shut: shutNear(b), hunted: !!b.hunted, name: beastName(b)})); }
/* a beast's card (the realm map's tap, view/beastsheet.js) */
export function beastLines(g, b){ const K = KINDS[b.kind], P = placeById(b.near), day = dayNo(g), out = [];
  out.push(`${cap(K.what)}.`);
  if (b.gate){ out.push('It has left its haunt and is coming for «G»\'s hall.'); return out; }
  out.push(onJourney(g, b) ? `On the move from ${rgn(b.region)} towards ${rgn(b.dest)}.` : `Haunting the country round ${P ? P.name : 'the roads'}, in ${rgn(b.region)}; the roads near it are shut.`);
  out.push(b.hunted ? 'The Company is hunting it.' : rivalsMay(g, b) ? 'Other guilds are hunting it too.' : `The guild has the first chance at it for about ${Math.max(1, BEAST.rivalAfter - (day - b.born))} more days.`);
  if (isPhx(b.kind)){ if (b.kind === 'phoenix' && tierOpen(g, 'great')) out.push('Left alone it will grow into the Undying Flame.'); if (b.kind === 'flame') out.push('No other guild can take it. Left alone long enough, it burns down into its nest.'); if (b.answer) out.push('It remembers how the last of it fell, and answers it.'); }
  else if (b.learned) out.push('It has learned from the last of its kind to fall.'); if (b.remember) out.push('It remembers the Company.');
  return out; }
/* the Party Finder's waiting room (8c, built with M6.3, sim/finder.js): the hook. A hunt the guild has taken up and a giant
   waiting beyond a lair, as the Finder will list them: what, where, when it sets out, who is coming (the Company, the
   squads called, an allied guild) and the room left for other parties (BEAST.most heroes in all). M6.3 lists these in the
   waiting room, lets rival guilds post and join hunts, sends every party to the battlefield by the roads and shares the
   haul by heads; until then nothing reads it. */
export const FINDER_HOOK = {hunts: false, most: BEAST.most};
export function huntListing(g){ const B = g.realm && g.realm.beasts; if (!B) return [];
  const out = [], T = g.realm.trip, co = (T && T.party ? T.party : (g.company || {}).members || []).length;
  if (B.hunt){ const b = beastById(g, B.hunt.id); if (b && !b.gone){ const called = (B.hunt.called || []).reduce((a, s) => a + s.names.length, 0);
    const Hh = B.hunt, al = (Hh.allies || []).reduce((a, x) => a + x.heroes.length, 0), c0 = Hh.noCo ? 0 : co;      /* (a hunt sent from the card: squads alone, a waiting room's guests, iq-m5-330) */
    out.push({k: 'beast', id: b.id, kind: b.kind, name: beastName(b), tier: b.tier, grade: TIERS[b.tier].grade, at: b.near, sets: (Hh.room && Hh.room.sets) || Hh.start || null, host: 'us', mode: Hh.room ? Hh.room.mode : null, parties: [...(Hh.noCo ? [] : [{who: 'the Company', n: co, lv: Math.round(avgLv(g, (T && T.party ? T.party : (g.company || {}).members || []).filter(n => g.heroes[n])))}]), ...(Hh.called || []).map(s => { const Q = huntTripOf(fixSquads(g).list.find(z => z.id === s.id)); return {who: s.name, n: s.names.length, lv: Math.round(avgLv(g, s.names.filter(n => g.heroes[n]))), way: s.late ? `${s.way || (Q && Q.way) || 'by the roads'}, late: the others wait for them there` : s.way || (Q && Q.way) || null, arrive: Q ? Q.arrive : null, squad: s.id}; }), ...(Hh.allies || []).map(x => ({who: x.name, n: x.heroes.length, lv: Math.round(x.heroes.reduce((q, h) => q + (h.lv || 1), 0)/Math.max(1, x.heroes.length)), arrive: (Hh.room && Hh.room.sets) || Hh.start || null, guest: x.id}))], room: Math.max(0, (Hh.pick ? BEAST.field : BEAST.most) - c0 - called - al)}); } }
  if (B.giant && B.giant.answer && B.giant.answer !== 'pass'){ const G = B.giant, called = (G.called || []).reduce((a, s) => a + s.names.length, 0);
    out.push({k: 'giant', id: G.site, name: G.name, grade: Math.min(8, ((siteById(G.site) || {}).grade || 5) + 1), at: G.site, sets: G.start || null, host: 'us', parties: [{who: 'the Company', n: co}, ...(G.called || []).map(s => ({who: s.name, n: s.names.length})), ...(G.allies ? [{who: G.allies.name, n: G.allies.heroes.length}] : [])], room: Math.max(0, BEAST.most - co - called - (G.allies ? G.allies.heroes.length : 0))}); }
  return out; }
export const BEAST_SEEN = g => (((g.realm || {}).beasts || {}).slain || []).length;
/* the continuity engine's check (sim/continuity.js reads it): a beast never vanishes, never stands still without a reason */
export function beastFaults(g){ const out = [], B = g.realm && g.realm.beasts; if (!B) return out;
  for (const b of B.list){ if (b.gone){ if (!b.gone.by) out.push(`beast ${b.id} gone with nobody to have killed it`); continue; }
    if (!REGIONS[b.region]) out.push(`beast ${b.id} in no region`); if (!placeById(b.near)) out.push(`beast ${b.id} near no place`); const p = beastPt(g, b); if (!p || !isFinite(p[0]) || !isFinite(p[1])) out.push(`beast ${b.id} has no point`); }
  /* (several roam at once from 2 Dec: the places by rank are checked below) */
  if (B.list.filter(b => !b.gone && isPhx(b.kind)).length > 1) out.push('two phoenixes at once');
  { const L = B.list.filter(b => !b.gone), reg = new Map(), kin = new Set();      // several at once (2 Dec, 4A): never two in a region or of a kind, never past the rank's places
    for (const b of L){ const k = isPhx(b.kind) ? 'phoenix' : b.kind; if (kin.has(k)) out.push(`two of ${KINDS[b.kind].name}'s kind roam at once`); kin.add(k);
      if (b.phase !== 'journey'){ if (reg.has(b.region)) out.push(`two great beasts in ${rgn(b.region)} at once (${beastName(reg.get(b.region))} and ${beastName(b)})`); reg.set(b.region, b); } }
    if (g.realm.rank && L.length > slotsFor(g)) out.push(`${L.length} great beasts roam at once, past the ${slotsFor(g)} rank ${g.realm.rank} allows`); }      // (iq-m5-337e)
  const N = nestOf(B); if (N){ if (!REGIONS[N.region]) out.push('the ash nest in no region'); if (!N.pt || !isFinite(N.pt[0]) || !isFinite(N.pt[1])) out.push('the ash nest has no point'); if (B.list.some(b => !b.gone && isPhx(b.kind))) out.push('a phoenix roams while its nest still waits'); }
  for (const s of B.slain) if (s.kind === 'flame' && s.by !== 'you') out.push('the Undying Flame fell to a rival');
  return out; }
export const BEAST_TIPS = {
  greatBeast: {title: 'Great beasts', forWhat: 'The realm\'s greatest hunts: a kill brings a great trophy, a piece in the legendary band, a deed and the towns\' thanks.', what: 'A world boss that roams the realm map from rank D: it haunts a region for about two weeks, shutting roads and burning farms, then travels to the next. It roams until someone kills it. Two may roam at once from rank D, three from rank B and four from rank A, never two in one region.',
    how: 'Tap it on the realm map, or on GUILD, then HUNTS: SEND THE COMPANY, SEND THE SQUADS or OPEN A WAITING ROOM, wherever the Company is. Near the Company a card offers the hunt too.', page: 'beasts'},
  beastTiers: {title: 'Lesser, elder and great', forWhat: 'Tells you what to expect: each tier is a harder, rarer hunt with a finer prize.', what: 'Lesser beasts (the Thornback, Greymaw, the Mirecoil, the Gallows Drake, Old Bruin, the Ironshell, Mother Loom) roam from rank D (about Grade IV) and elder beasts from rank B (about Grade VI) and the north too. The great dragon, Ashgrave, never roams to be hunted: he comes in the Ashfall War, the end game\'s mark.',
    how: 'Raise the guild\'s rank to meet the stronger tiers; level the Company and call squads for the elder beasts; Ashgrave is met in the Ashfall War.', page: 'beasts'},
  beastHunt: {title: 'The hunt', forWhat: 'How a beast is brought down: a real journey, then one great fight with whoever you called.', what: 'The Company travels to the village nearest the beast, the squads it called ride out from the hall to meet it there, and the fight is played on a battlefield of the beast\'s own country.',
    how: 'Answer the card with HUNT IT or HUNT WITH SQUADS. Watch it from the realm map or the Company\'s card while it plays. If the fight turns, the Company falls back; the beast heals and remembers.', page: 'beasts'},
  beastRivals: {title: 'Other guilds\' hunts', forWhat: 'Why to act while the first chance is yours: a beast left alone may fall to another guild.', what: 'Other guilds go after a beast only once it has roamed about two weeks, or after you let it go, and only guilds near its strength try. Their hunt is a real fight, won or lost by their levels, gear and skills. One that falls to a rival comes back later as another of its kind that has learned.',
    how: 'Hunt a beast while the guild has the first chance at it. Watch a rival\'s hunt from the realm card\'s WATCH chip. The dragon never falls to a rival.', page: 'beasts'},
  beastPrize: {title: 'A beast\'s prize', forWhat: 'What a kill is worth to the guild, without shortening its road to the end.', what: 'A great trophy for the hall, one piece in the legendary band named for the beast, a deed, a line in the Hall of Fame, and the thanks of every town in its region. Its renown is like a strong contract\'s, for at most two kills a fortnight.',
    how: 'Bring the beast down. The piece goes into the Company\'s pack, or the stash at the hall.', page: 'beasts'},
  giantBeyond: {title: 'A giant beyond the lair', forWhat: 'A second, greater fight after a won contract, with a trophy and a deed of its own.', what: 'From Grade V at rank B, about one cleared dungeon in eight has something far greater waiting in a hall beyond the lair.',
    how: 'A card asks COMPANY ALONE, CALL SQUADS or ENLIST A GUILD (a guild that counts the «G» Friendly); the Steward\'s call is marked and taken when you are away. Called help travels there first.', page: 'beasts'},
  beastRank: {title: 'The fight\'s ranking', forWhat: 'Who did the most in a great fight, and a prize for the best of them.', what: 'At a great fight\'s end, the five who did the beast most harm (every party, with their guilds) and the best healer. On a kill the first wins a piece of the finest rarity the grade allows, for their calling; the healer a lesser one.',
    how: 'Bring the beast down: whoever did it most harm wins. A hero of another guild takes theirs home (the feed and the wall say so). Ours go into the pack or the stash, kept for the winner; the Hall of Fame keeps the Company\'s places.', page: 'beasts'},
  battlefield: {title: 'Battlefields', forWhat: 'Where the fight is played: the ground gives the heroes cover and room, and the beast its ways in.', what: 'A beast is fought on a field of its own country: a ravine, a burnt village, a ruined fort, a clearing, a frozen lake, a cliffside, a fen or ash vents, laid anew each hunt with cover, several ways in and the beast\'s own spoor.',
    how: 'Nothing to do: the World Builder lays it out from where the beast is. Rangers and casters use the cover, the front holds the beast.', page: 'beasts'}};
/* the moves' names, for the policing's words */
export const MOVE_NAMES = Object.values(MOVES).map(m => m.name);

/* ------------------------------------------------------------------ the phoenix's own days (iq-m5-337e, sim/phoenix.js) */
/* it rises from its nest in its turn (spawn above): where it fell, remembering the way the last of it fell */
function phxRise(g, B, day, r){
  const P = fixPhx(B), N = P.nest, K = KINDS.phoenix, t = g.clock || 0, pt = N.pt.slice(), near = placeById(N.near) ? N.near : (nearestPlace(pt) || {id: 'town'}).id;
  const b = {id: ++B.n, kind: 'phoenix', tier: K.tier, born: day, region: REGIONS[N.region] ? N.region : homesOf(K)[0], since: day, stay: r.int(BEAST.stay[0], BEAST.stay[1]), next: day + r.int(BEAST.hop[0], BEAST.hop[1]), phase: 'roam', near,
    from: pt.slice(), to: pt.slice(), t0: t, t1: t, trail: [pt.slice()], burned: [], learned: P.answer ? 1 : 0, answer: P.answer || null, remember: 0, tries: 0, passed: false, offered: 0, rise: P.rises + 1};
  B.list.push(b); P.nest = null; P.rises++; P.seen++; B.lastKind = 'phoenix';
  const where = placeById(near), text = `Fire leaps out of the ash nest near ${where ? where.name : 'the roads'}: the phoenix has risen, a great bird of living fire${b.answer ? ', and it remembers how the last of it fell' : ''}. Roads close round it as it takes to the sky over ${rgn(b.region)}.`;
  feed(g, text, {beast: b.id, bad: true}); logB(g, text); return b; }
/* each day it roams: at rank S, left alone about two weeks, the grown bird becomes the Undying Flame; left alone about four
   weeks more, the Flame burns down into its nest of its own accord (never a kill: no prize, no deed). True when it is gone */
function phxDay(g, b, day, r){
  const B = fixBeasts(g);
  if (b.kind === 'phoenix' && tierOpen(g, 'great')){ if (b.sAt == null) b.sAt = day;
    if (day - b.sAt >= PHOENIX.great){ b.kind = 'flame'; b.tier = 'great'; b.flameAt = day; b.offered = 0; b.passed = false;
      const P = placeById(b.near), t = `Left alone in its fire, the phoenix near ${P ? P.name : 'the roads'} has grown into the Undying Flame: its wings as wide as a hall, its tail a river of flame. No other guild will dare it.`;
      feed(g, t, {beast: b.id, bad: true}); logB(g, t); }
    return false; }
  if (b.kind === 'flame' && day - (b.flameAt == null ? day : b.flameAt) >= PHOENIX.burn){
    const pt0 = beastPt(g, b); b.gone = {day, by: 'its own fire'}; B.next = day + r.int(BEAST.every[0], BEAST.every[1]);
    phxFell(B, b, {day, pt: pt0, by: 'fire', warm: Math.max(PHOENIX.warm[0], B.next - day)});
    const P = placeById(b.near), t = `The Undying Flame near ${P ? P.name : 'the roads'} burns down into itself at last, and only an ash nest is left, still warm.`;
    feed(g, t, {beast: b.id}); logB(g, t); return true; }
  return false; }

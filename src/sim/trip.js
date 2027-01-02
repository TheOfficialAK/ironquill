/* The Company's journey on the hall clock (iq-m5-012): from wherever it is resting (the hall, Greywater or a site's
   camp) it sets out for its next stop, the player's pick or the Steward's. A contract stop: it walks there, runs the
   dungeon, makes camp and rests. A move stop (the hall or Greywater): it walks there and rests. Every step is driven by
   the guild's clock and seeded randomness, so it plays out the same whether you watch it, fast-forward it or are away.
   Old saves may still hold a party walking home ('back'); it finishes the walk and rests at the hall. */
import { familyHome as emeritusHome } from './alastair.js';      /* Alastair's Battle Counsel (iq-m5-336e) */
import { roadTalesWalked } from './roadtales.js';
import { companyOutOnRun, canCarryOn, unfilled, longOdds } from './finder.js';      // the Party Finder: the Company carries on or waits for one of its own out on a run (iq-m5-211)
import { commLean, leanWords } from './commissions.js';
import { noteBack, noteHome, noteLeft } from './backs.js';
import { epicStep, epicStarts, epicBegin, fixEpics, EPICS } from './epic.js';      // epic journeys (iq-m5-187)
import { lacking, fills } from './classes.js';
import { setOut, fareWithWrits } from './pastimes.js';
import { arcSites, storyTagAt } from './arcs.js';
import { wordDone } from './roadword.js';      // his word on the road, and what the road remembers
import { roadEvents, folkOnWay, fireRoad, fitScenes, pinRides } from './events.js';
import { gainBook } from './skills.js';
import { rng, hashSeed } from './rng.js';
import { speak } from './voices.js';
import { entrances, pickEntrance, entState } from './realm.js';
import { planLadder, ladderRecent } from './ladder.js';
import { heatFor, applyHeat } from './heat.js';      // the Heat dial (iq-m5-203)
import { isRift, riftHeat, stewardRift } from './rifts.js';
import { misfitFor } from './misfit.js';
import { RED, redFor, redOpts } from './redrift.js';      // Red Rifts inside the Company's dungeons (15 Dec)      // Hollow Rifts (M6.5)
import { graidOpts } from './guildraid.js';
import { climbWaiting } from './waitroom.js';      // a climb of several guilds (R10 U6)      // guild raids of three parties (M6.5)
import { adaptWord } from './adapt.js';      // enemies that adapt (M6.5)
import { famsOf } from './settings.js';
import { tideWait, hoursToLow, isAurora, auroraUp, isWound, WOUND, AURORA, lightsShow } from './northspecial.js';      // the north's specials (M6.11b)
import { SITES, GRADES, HOUR, DAY, siteById, siteLevel, pickContract, pickSalt, travelHours, tripPath, dayNo, weatherAt, chart, blocked, floorsOf, ROADS, NODES, pathLen } from './realm.js';
import { chooseParty, ensureClasses, injured, guildLevel } from './hall.js';
import { stewardEquip, startOf, addToStash } from './guild.js';
import { stewardShop, takeDraughts, priceScale } from './town.js';
import { stayHours, placeById, PLACES, WALK_PX } from './world.js';
import { questSites, purposeWords } from './life.js';
import { the } from './words.js';
import { questTitle } from './questlog.js';
import { questOpts, lairBoss, qdDepart } from './questdungeons.js';
import { DUNGEON_GEN } from './dungeon.js';      // the floor builder's version a new contract is laid with (the art pass of 11 Dec)
import { legAt, modeName, withNights, hourOfClock, planAround, journeyPlan } from './travel.js';
const hourOfDay = g => ((g.clock || 0) % DAY) / HOUR;
import { directorRoster, championSpec, siteBosses, FAMILIES } from './monsters.js';
import { tenantsOf, ownKind } from './refill.js';
import { scarsFor } from './scars.js';
import { noteWild } from './treescars.js'; import { lineAt } from './roadline.js';
import { ashCursed } from './ashcult.js';      // the Cult's web (iq-m5-346)
import { taleFor } from './tales.js';
import { offerMaster } from './forge.js';
import { relicPower } from './relics.js';
import { coCalled, fixCompany, companyParty, nextStop, stewardNext, pathBetween, legHours, placeName, isStop, placePt, movedFrac, questSite, rankSite, rankWhy, questWait, freshFirst, gearEase, EASE_WHY, placeNode, setNext, placeEnds, easyRun } from './company.js';
import { spend } from './ledger.js';
import { isCamp, campStands, campArrive, campWork, campGave, campRan, theCamp, nearCamp, CAMP_TUNE as FC_TUNE } from './camps.js';
import { releaseLeavers, rejoinOf, sendToMend } from './rejoin.js';
import { groomed, porterSupplies } from './household.js';
import { unpackHall, unpackCamp, sellUseless } from './pack.js';
import { chapterOpen, chapterArrive, chaptersOpen, CHAPTER_TUNE, chapterMend } from './chapter.js';
import { hasTemple, templePlaces } from './works.js';
import { placeWhere, recentPuzzles, PZ, siteKindOf } from './puzzles.js';      // the dungeon's puzzles: the site's kind and what the guild met lately (iq-m5-057)
import { SITE_SET } from './settings.js';      // (the north's grand ones by name, M6.8)
import { surveyOn } from './scholars.js';
import { placesDepart } from './puhooks.js';      // the third batch's leads and tonics (iq-m5-189)
import { planMeet, said } from './meet.js';
import { bringDepart, bringWaits, bringIn, bringOwn, clearBring } from './bring.js';      // who comes with the Company (438)
import { clearLearner, learnBack, learnDepart, learnIn, learnWaits, learnerIn } from './learner.js';      // a recruit along to learn in a low dungeon
import { jointAllies } from './waitroom.js';
import { crowdOf, headsOf, PT } from './parties.js';
import { takeLarder } from './campnight.js';
import { gearHold, readyWord, smithDetour, wearHour, mendSpot, wornEnough } from './wear.js';      // worn gear mended before the next contract (iq-m5-067j)      // others met inside a dungeon (iq-m5-067)      // a cartographer's survey of the site (Treasury II, K1)
import { planSet, questSetAt, missingOf as setMissingOf } from './sets.js';
import { SET_IDS as SETS_ALL } from './setdata.js';
const setNeedMap = g => { const out = {}; for (const id of SETS_ALL) if (((g.sets || {}).got || {})[id]) out[id] = setMissingOf(g, id); return out; };      // item sets (iq-m5-217)
import { huntDest, huntWaits, huntHold, huntSetOut, huntBegin, huntEnd, giantAfter, giantBegin, beastName, BEAST } from './beasts.js';
import { emberRoster } from './phoenix.js';      // the phoenix's young in the fire dungeons (iq-m5-337e)      // the great beasts (iq-m5-277, M6.2)
import { holdFor } from './together.js';      // a town held with an ally against the Cult: the Company waits there for the night (iq-m5-291)
import { planNamed, heldRenowned } from './renownplay.js';      /* named epics and masterworks (iq-m5-353) */
import { siteRegion } from './curios.js';
import { jointDepart, jointDone } from './waitroom.js';
import { cultDue } from './changes.js';
import { sightOnWay, addSight, sightMet, sightsDue, sightNow, sightById } from './sights.js';
import { sightPath, sightWay, boonFor, askNow } from './sightasks.js';      // a sight somebody asks for the guild at, or you send it to      // a sight on the way, now and then (iq-m5-309, the south filled)      // a joint run: the partner's party planned to be inside when the Company arrives (iq-m5-291)

/* how long the party rests at the hall between contracts, by the Charter's Care dial (in-game hours) */
export const REST = {Push: 1, Balanced: 2.5, Protect: 5};
/* how much of the walk home a camp rest stands in for (tuned so the Company's contracts a day match iq-m5-011's) */
export const CAMP_TUNE = {k: .1};

/* the options a contract at this site runs with */
/* the dungeons that grow for a Company of five or six: some of the great built places (not the barrows, towers, sewers,
   wrecks and quarries), from Grade III, lasting sites only; 1 for five, 2 for six (a floor deeper too). Never shown as a room count */
export const BIG_KINDS = new Set(['crypt', 'abbey', 'mine', 'gate', 'fort', 'temple', 'giant', 'vault', 'forge', 'feyhall', 'chalk', 'banks', 'seacave', 'crater', 'rootdeep']);      // (the last five: only the new lands' sites are south of the north and of these kinds)
export const isGreat = site => !!site && (site.north ? !!(SITE_SET[site.id] || {}).grand : site.grade >= 3 && !site.dyn && BIG_KINDS.has(siteKindOf(site)) && hashSeed(site.id, 'great') % 5 < 2);      /* (the north's twelve grand ones by name, sim/northdungeons.js, M6.8) */      // (about two in five of them: the larger ones feel special)
/* the large dungeons (438; the user, 26 Dec: "we definitely need more large dungeons"): those great places and more of their
   kinds, from Grade II in the south and all over the north. Only their size, their marks and their longer clear go by it;
   the mythic masters and the guild raids' dungeons stay by isGreat */
const NORTH_BIG = new Set(['fort', 'mine', 'temple', 'vault', 'giant', 'feyhall', 'forge', 'crater', 'lightsring', 'shiphowe', 'icecity', 'karrow', 'rootdeep']);
export const largeSite = site => isGreat(site) || !!(site && site.wits >= 3) || (!!site && !site.dyn && site.grade >= 2 && (site.north ? NORTH_BIG : BIG_KINDS).has(siteKindOf(site)) && hashSeed(site.id, 'great') % 5 < (site.north && site.grade > 4 ? 2 : 3));
export const bigOf = (site, n) => n >= 5 && largeSite(site) ? (n >= 6 ? 2 : 1) : 0;
/* the grand dungeons (iq-m5-126; the user, 3 Nov: "grand dungeons are extra large and long with very intricate details and
   assets"): the great places themselves, for any Company: 1, and 2 (the grandest) from Grade VI. Wider corridors, larger
   floors with more rooms, set pieces and processional ways (sim/dungeon.js widthsOf, GRAND). Never shown as a count */
export const grandOf = site => largeSite(site) ? (site.grade >= 6 ? 2 : 1) : 0;
/* the grandest go a floor deeper, whoever goes (iq-m5-126, the user's answer of 4 Nov) */
export const GRAND_FLOOR = site => grandOf(site) >= 2;
/* the parties beside the Company: other guilds' (sim/waitroom.js jointAllies) and the guild's own squads (sim/bring.js) */
const waitsFor = (a, b) => a && b ? {names: `${a.names} and ${b.names}`, hours: Math.max(a.hours, b.hours)} : a || b;
const besideCo = (g, id) => { const L = (jointAllies(g, id) || []).concat(bringOwn(g, id)).slice(0, PT.most); return L.length ? L : null; };
export function contractOpts(g, site, entK, noHeat){
  if (entK == null && g.realm.trip && g.realm.trip.site === site.id) entK = g.realm.trip.ent;
  const EN = entrances(site, g), E = EN.find(e => e.k === (entK || 0)) || EN[0];
  // a Company of five or six (iq-m5-093, the user: "dungeons larger and more in-depth for some"): the great built places from
  // Grade III grow with it, more and bigger rooms, more side wings and puzzles, and for six a floor deeper (bigOf)
  const T0 = g.realm.trip, n0 = T0 && T0.site === site.id && T0.party ? T0.party.filter(n => g.heroes[n]).length : 4, big = bigOf(site, n0) && !(T0 && T0.quest);
  // (the grandest, from Grade VI, a floor deeper for any Company, iq-m5-126: the user, 4 Nov, "yes do it"; a quest's own dungeon stays as it is)
  // a guild raid of three parties (sim/guildraid.js, M6.5): the Company's wing and the heart, the other wings settled now
  const GRO = (entK == null || (T0 && T0.site === site.id && entK === T0.ent)) && !(T0 && T0.quest) ? graidOpts(g, site, T0 && T0.site === site.id && T0.seed != null ? T0.seed : visitSeed(g, site, E.k), floorsOf(site) + (big >= 2 ? 1 : 0) + (GRAND_FLOOR(site) ? 1 : 0), Math.max(1, siteLevel(g, site) + E.off)) : null;
  const AL = GRO ? GRO.allies : T0 && T0.site === site.id && !(T0.quest && questOpts(g, site)) && (entK == null || entK === T0.ent) ? besideCo(g, site.id) : null;      // a joint run's partner (sim/waitroom.js, iq-m5-330b), and who was asked along (sim/bring.js, 438)
  // a Red Rift torn open inside (sim/redrift.js, 15 Dec): the Company's own contract only (with whoever it asked along), never told before it is inside
  const RED0 = !noHeat && !GRO && T0 && T0.site === site.id && T0.kind === 'contract' && !T0.quest && entK === T0.ent && !questOpts(g, site) ? redFor(g, site, T0.seed != null ? T0.seed : visitSeed(g, site, E.k), true) : null;
  const G = GRADES[site.grade], NF = GRO ? GRO.floors : (RED0 ? RED.floors : 0) + floorsOf(site) + (big >= 2 ? 1 : 0) + (GRAND_FLOOR(site) && !(T0 && T0.quest) ? 1 : 0) + (isWound(site) ? WOUND.floors : 0) - (isAurora(site) ? Math.max(0, floorsOf(site) - AURORA.floors) : 0), r = rng(hashSeed(site.id, 'lts', E.k)), first = r() < .5 ? 'gravecaller' : 'sentinel';
  const lts = Array.from({length: NF}, (_, i) => i % 2 ? (first === 'gravecaller' ? 'sentinel' : 'gravecaller') : first);
  // the encounter director's roster for this visit (seeded by the trip, so a replay meets the same monsters)
  const T = g.realm.trip, seed = T && T.site === site.id && T.seed != null ? T.seed : visitSeed(g, site, E.k), ros = directorRoster(g, site, seed);
  const bosses = siteBosses(site, NF > 1 ? lts.slice(0, NF - 1) : []);      // the site's own master and lieutenants (iq-m5-054)
  // a quest's own dungeon (iq-m5-058, sim/questdungeons.js): only the Company's contract (squads name their entrance), and
  // only while it is ready; a named foe's lair puts the story's master at the bottom, thieves are the Cult's own
  const quest = entK == null || (T && T.site === site.id && entK === T.ent) ? questOpts(g, site) : null;
  let ros2 = ros;
  if (quest && quest.kind === 'lair'){ const sp = lairBoss(site, {src: 'q' + quest.id, id: quest.id, boss: quest.boss}); if (sp) bosses.final = sp; }
  let ten = null;
  if (quest && quest.kind === 'relic') ros2 = directorRoster(g, Object.assign({}, site, {family: 'cultist'}), seed);
  else if (!quest && ashCursed(g, site)) ros2 = directorRoster(g, Object.assign({}, site, {family: 'undead'}), seed);      // cursed by the Cult: the ashen dead walk its floors under its own master (sim/ashcult.js, iq-m5-346)
  else if (!quest){ ten = tenantsOf(g, site); if (ten) ros2 = directorRoster(g, Object.assign({}, site, {family: ten}), seed); }      // new tenants walk its floors under its own master (sim/refill.js, iq-m5-188; a quest's own dungeon keeps its roster)
  const HT = isRift(site) && !quest ? riftHeat(site) : !noHeat && !quest && T && T.site === site.id && T.kind === 'contract' && T.heat && T.heat.n ? {n: T.heat.n, mods: T.heat.mods.slice()} : null;      // (a Hollow Rift carries its own conditions as its Heat, whoever goes in, and never the dial's on top: sim/rifts.js)      // the Company's Heat (sim/heat.js): never a squad's, never a quest's
  return redOpts({gen: DUNGEON_GEN, counsel: !!(T0 && T0.site === site.id && T0.counsel) || undefined, level: Math.max(1, siteLevel(g, site) + E.off), grade: site.grade, floors: NF, big: big || 0, grand: grandOf(site), finalBoss: bosses.final ? bosses.final.kind : G.final, quest, deathmark: G.deathmark, lts, name: site.name, site: site.id, ent: E.k, entName: E.name,
    monsters: {list: emberRoster(g, site, ros2.list), champ: championSpec(g, ros2)},      /* (Emberlings while a phoenix's nest is warm, sim/phoenix.js, iq-m5-337e) */ weather: visitWeather(g, site, seed), bosses, daylight: (h => h >= 6 && h < 20)(hourOfClock(g.clock)), clock0: g.clock || 0,      /* (the realm's clock as it begins: its nights inside by the realm's, sim/dungeoncamp.js, iq-m5-324b) */      /* (the forest spirits mend only in the sun, iq-m5-081) */
    temperament: (g.charter || {}).temperament || 'Steady', remember: Math.min(3, ((g.realm.sites || {})[site.id] || {}).remember || 0), metMaster: !!((g.realm.sites || {})[site.id] || {}).cleared,
    graid: GRO ? GRO.graid : null, heartK: GRO ? GRO.bossK : null,
    survey: !!(T && T.site === site.id && T.mods && T.mods.survey), meet: GRO || AL ? null : T && T.site === site.id && !quest ? said(g, planMeet(g, site, seed, NF - (RED0 ? RED.floors : 0), Math.max(1, siteLevel(g, site) + E.off)))      /* (a Red Rift's own floor left out of who else is met inside: the summary, which opens no rift, meets as it always would) */ : null,
    learner: T && T.site === site.id && (entK == null || entK === T.ent) ? learnerIn(g, site.id) || undefined : undefined,      /* a green hero along to learn (sim/learner.js) */
    cow: !noHeat && !GRO && !RED0 && !isRift(site) && T && T.site === site.id && T.kind === 'contract' && (entK == null || entK === T.ent) && easyRun(g, site.id) || undefined,      /* (its weak monsters know the Company when they see it: sim/cowed.js) */
    misfit: !noHeat && !GRO && !RED0 && !quest && !isRift(site) && T && T.site === site.id && T.kind === 'contract' && !T.quest && (entK == null || entK === T.ent) && easyRun(g, site.id) && misfitFor(g, site, Math.max(1, siteLevel(g, site) + E.off), seed) || undefined,      /* (something that does not belong, moved in at the bottom: sim/misfit.js) */
    allies: AL ? AL.map(A => said(g, A)) : null, crowd: AL ? crowdOf(headsOf(n0, AL)) : 0,      /* the parties beside the Company, real heroes of the run, and the floors laid for the head count (sim/parties.js, iq-m5-330b) */
    where: placeWhere(site), lightsUp: site.unique === 'lightwell' ? lightsShow(g) || undefined : undefined, pzAvoid: recentPuzzles(g).slice(-PZ.span),
    heat: HT, ladder: applyHeat(planLadder({grade: site.grade, floors: NF, seed, site: site.id, recent: ladderRecent(g), deep: !!site.deep}), HT, NF, seed),
    story: storyTagAt(g, site.id),      /* (the talk's only: a story step in between at this site, sim/talkrun.js, iq-m5-328) */
    scars: quest || GRO || isRift(site) ? undefined : scarsFor((g.realm.sites || {})[site.id], dayNo(g), ten || ownKind(site)),      /* what earlier fights broke here, looks only (sim/scars.js) */
    tenants: ten || null,      // (the talk's only: new tenants on its floors, sim/talkrun.js, iq-m5-202)
    setNeed: setNeedMap(g),      /* (what each set still wants: the chronicle's SET COMPLETE!, iq-m5-305) */
    region: siteRegion(site), named: !quest ? planNamed(g, site, seed) : null, mwHeld: [...heldRenowned(g)],      /* the region's own uniques and masterworks, the master's own named piece (iq-m5-353, G12, G14, G15) */
    setDrop: planSet(g, site, seed, !quest && (entK == null || (T && T.site === site.id && entK === T.ent))), setQuest: !quest && (entK == null || (T && T.site === site.id && entK === T.ent)) ? questSetAt(g, site.id) : null,      // a set piece beside the master's hoard, decided now from the visit's own stream; a set's quest run (sim/sets.js, iq-m5-217)
    tale: !quest && (entK == null || (T && T.site === site.id && entK === T.ent)) ? taleFor(g, site, T && T.site === site.id ? T.party : null, !!(T && T.site === site.id && T.mods && T.mods.survey)) : null}, RED0);      // a rumour of what is inside, true or not (sim/tales.js, iq-m5-188): the Company's own contract only      // the unlock ladder's plan (sim/ladder.js, iq-m5-077)      // (sim/puzzles.js: the same puzzle not set again inside the span)      // a cartographer's survey (sim/scholars.js): read by the summary model too (round 6: surveys count while away)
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
export const WEATHER_NAME = {clear: 'Still air', fog: 'Thick fog', mist: 'Marsh vapour', drip: 'Dripping rain', flood: 'Flooded halls', ash: 'Sifting ash', frost: 'Frost', draft: 'Cold drafts'};
export function visitWeather(g, site, seed){
  const r = rng(hashSeed(seed >>> 0, 'weather')), out = g && g.realm ? weatherAt(g) || {} : {}, wet = out.k === 'rain' || out.k === 'storm', heavy = wet && out.sev >= 3;
  const T = (WEATHER_IN[site.terrain] || WEATHER_IN.farm).map(([k, w]) => [k, k === 'drip' && wet ? w*2 + 15 : w]);
  if (heavy && site.terrain !== 'ash') T.push(['flood', 30]);                // a downpour above fills the low rooms below
  const k = r.weighted(T); return {k, strength: k === 'clear' ? 0 : Math.round((.6 + r()*.4)*100)/100};
}
/* a Hollow Rift the Steward takes (iq-m5-327: under THE STEWARD'S the guild never cleared one in weeks, its quests always
   first while a Rift stands three days): open, the Charter's RIFTS letting him, within the Company's level (four under to two
   over), within RIFT_NEAR hours on the roads and there and through it before it closes; the nearest */
export const RIFT_NEAR = 18;
export function riftNear(g, lv, place){
  let best = null; for (const s of SITES){ if (!isRift(s) || s.gone || blocked(g, s) || !stewardRift(g, s).ok) continue; const L = siteLevel(g, s); if (L < lv - 4 || L > lv + 2) continue;
    const h = legHours(g, pathBetween(place || 'hall', s.id, g)); if (!(h <= RIFT_NEAR) || (g.clock || 0) + (h + (s.floors || 3)*.8)*HOUR > (s.until || 0)*DAY) continue;
    if (!best || h < best.h) best = {s, h}; }
  return best ? best.s : null; }
/* the seed of the next visit to a site */
export const visitSeed = (g, site, k) => hashSeed(site.id, k || 0, (g.realm.sites[site.id] || {}).visits || 0, g.realm.seed, (g.clock || 0) | 0) >>> 0;

/* the Company as it can set out now (fit members and stand-ins), or null with the reason */
export function fieldable(g, place){
  const H = n => g.heroes[n], T = g.realm.trip;
  if (place && place !== 'hall' && T){
    // away from the hall the Company can only set out with who is there: nobody walks in from the hall to stand in
    const present = [...new Set([...(T.party || []), ...(T.carry || [])])].filter(n => H(n)), names = present.filter(n => !injured(g, H(n))), hurt = present.filter(n => injured(g, H(n)));
    const stand = Object.fromEntries(Object.entries(T.stand || {}).filter(([, s]) => present.includes(s)));
    const lack = lacking(names.map(n => H(n).cls));
    if (lack.length || names.length < 3) return {names: null, hurt, present, why: hurt.length ? `waits for ${listNames(hurt)} to mend` : runWait(g) || 'is short of hands'};
    // the Company sets out together away from the hall too (the owner, 14 Dec: "the heroes should wait for everyone"): never
    // on to a dungeon or the next stop while one of its own mends at its camp or is away mending or on the road to it;
    // trip()'s wait below carries the wounded to healers when that is quicker, or goes to one mending far off. Only a
    // threat to the hall, or one of its own out on a Party Finder run (F1 as amended), lets it go on without them
    const Rd = g.realm.raids || {}, threat = !!(Rd.plan || Rd.live), away = fixCompany(g).members.filter(n => H(n) && !present.includes(n) && (q => q && !q.home)(rejoinOf(g, n)));
    if (!threat && (hurt.length || away.length)) return {names: null, hurt, present, why: [hurt.length ? `waits for ${listNames(hurt)} to mend` : '', away.length ? `waits for ${listNames(away)} to rejoin it` : ''].filter(Boolean).join(' and ') + ' (the Company sets out together)'};
    if (companyOutOnRun(g).length && !canCarryOn(g, names)) return {names: null, hurt, present, why: runWait(g)};      // (one of the Company out on a Party Finder run: carry on only with three, a healer and a tank; F1 as amended)
    return {names, stand, hurt, present};
  }
  // at the hall the Company waits for every member to be fit and home: they come and go together (the user, 30 Oct);
  // stand-ins fill only seats the Company has no member for
  { const C = fixCompany(g), mending = C.members.filter(n => H(n) && injured(g, H(n)) && !rejoinOf(g, n)), coming = C.members.filter(n => H(n) && rejoinOf(g, n));
    if (mending.length || coming.length) return {names: null, why: [mending.length ? `waits for ${listNames(mending)} to mend` : '', coming.length ? `waits for ${listNames(coming)} to come home` : ''].filter(Boolean).join(' and ') + ' (the Company sets out together)'}; }
  const P = companyParty(g), names = P.names;
  if (companyOutOnRun(g).length && !canCarryOn(g, names)) return {names: null, why: runWait(g)};
  const lack = lacking(names.map(n => H(n).cls));
  if (lack.length) return {names: null, why: waitWhy(g, lack)};
  if (names.length < 3){ const hurt = fixCompany(g).members.filter(n => H(n) && injured(g, H(n)));
    return {names: null, why: hurt.length ? `waits for ${listNames(hurt)} to mend (nobody else is free to stand in)` : 'waits for a third hero to be free'}; }
  return {names, stand: P.stand};
}
/* the Company waits for one of its own out on a Party Finder run (sim/finder.js): who, with whom, when back */
function runWait(g){ const out = companyOutOnRun(g); if (!out.length) return null;
  return `waits for ${out.map(L => { const b = Math.max(1, Math.round(((L.phase === 'back' ? L.end : L.outAt + (L.end - L.start)) - g.clock)/HOUR)); return `${L.name}, back from a run with ${L.guild} in about ${b === 1 ? 'an hour' : b + ' hours'}`; }).join(', and ')} (without them it would be fewer than three, or nobody to heal or to tank)`; }
/* why the Company cannot set out without a knight or a cleric, in words that fit: who is mending, or that nobody of
   that calling is free */
function waitWhy(g, lack){
  const C = fixCompany(g), parts = lack.map(seat => { const m = C.members.find(n => g.heroes[n] && fills(g.heroes[n].cls, seat) && injured(g, g.heroes[n]));
    if (m) return {who: m, seat, mend: true}; const any = Object.entries(g.heroes).find(([, h]) => fills(h.cls, seat) && injured(g, h)); return {who: any ? any[0] : null, seat, mend: !!any}; });
  const mend = parts.filter(p => p.mend), none = parts.filter(p => !p.mend), SEAT = {front: 'nobody free to hold the front', healer: 'nobody free who heals'};
  const a = mend.length ? `waits for ${listNames([...new Set(mend.map(p => p.who))])} to mend` : '', b = none.length ? `has ${none.map(p => SEAT[p.seat]).join(' and ')}` : '';
  return `${[a, b].filter(Boolean).join(' and ')} (it needs someone at the front and someone who heals to set out)`;
}
/* a line in the feed for each stand-in, the first time they step in, and when the mended member takes their place
   back; worded a few ways, with a word from the hero in their own voice (sim/voices.js). The wording comes from its own
   stream (hashed from the clock and the names), never the journey's, so it cannot change what happens */
const STAND_IN = ['{n} stands in for {m} in the Company while {m} mends.', 'With {m} hurt, {n} steps up from the squads to fill in.', 'While {m} mends, {n} joins the Company on the road.'];
const STAND_SAY = ['I won\'t let you down.', 'Big boots to fill. I\'ll manage.', 'Point me at it.', 'Mend quick. I\'ll hold the line.', 'About time I got the call.', 'Right. Where are we going?'];
const REJOIN = ['{m} is fit again and rejoins the Company; {n} goes back to the squads.', '{m} is back on their feet and back in the Company; {n} returns to the squads.', '{m} rejoins the Company, mended; {n} heads back to the squads with thanks.'];
const REJOIN_SAY = ['Good as new. Mostly.', 'Did I miss anything?', 'Thanks for keeping my place warm.', 'Right. Where were we?', 'Never felt better.', 'Let\'s not do that again.'];
function standText(g, tpls, says, m, n, speaker){
  const r = rng(hashSeed('standline', g.clock | 0, m, n)), h = g.heroes[speaker], line = r.pick(tpls).replace(/\{m\}/g, m).replace(/\{n\}/g, n);
  return h ? `${line} ${speaker}: "${speak({name: speaker, cls: h.cls, traits: h.traits || []}, r.pick(says), r)}"` : line;
}
function standLines(g, T, stand){
  const was = (T && T.stand) || {};
  for (const [m, n] of Object.entries(stand || {})) if (was[m] !== n) g.realm.feed.push({day: dayNo(g), text: standText(g, STAND_IN, STAND_SAY, m, n, n)});
  for (const m of Object.keys(was)) if (!(stand || {})[m] && g.heroes[was[m]]){ g.realm.feed.push({day: dayNo(g), text: standText(g, REJOIN, REJOIN_SAY, m, was[m], m), good: true}); noteBack(g, {names: [m], from: 'standin', standin: was[m]}); }      // (for the talk, iq-m5-202)
}

/* a scene of the place still being played out by members of the Company (down the deep seam, out on the Long Hunt, a
   legend out in the country): the clock time the last of them is back, when the Company must wait for them, else 0 */
export function sceneHold(g, T){
  if (!T || !T.place || T.place === 'hall' || !g.life || !g.life.scene || g.life.scene.place !== T.place) return 0; const S = g.life.scene, A0 = g.life.acts || {};
  const ends = S.names.filter(n => A0[n] && A0[n].id === S.act).map(n => A0[n].until*HOUR); if (!ends.length) return 0; const until = Math.max(...ends);
  return g.clock < until && until - g.clock < 14*HOUR ? until : 0; }
/* when the Company resting at a place is ready to set out: with the player's pick waiting, once it has rested (a town's
   stay is cut short: the user's point 6, 31 Oct, the pick obeyed promptly); else when its stay is over */
export function readyFor(g, T){ if (!T) return 0; const r = T.readyAt || 0, N = nextStop(g), gw = pickGear(g, T); if (!N || T.restUntil == null) return Math.max(r, gw);
  // in a town the pick waits for the hour's business to be done and a quest step under way to be finished (iq-m5-062,
  // the user's point 2: it settles what it is doing, then goes); never later than the stay would have ended anyway
  let at = Math.min(r, T.restUntil); const town = T.place && T.place !== 'hall' && placeById(T.place);
  if (town){ at = Math.max(at, Math.min(r, Math.ceil(((N.set || 0) + 1e-6)/HOUR)*HOUR)); const q = questHold(g, T); if (q) at = Math.max(at, Math.min(r, q)); }
  return Math.max(at, gw); }
/* the player's pick is a contract and the Company's gear is worn past fit to fight (sim/wear.js gearHold; light wear,
   WEAR.fit hours of work or less, never holds: iq-m5-092): the clock time it is fit, else 0 (a walk to a town or the hall
   never waits for it) */
const pickGear = (g, T) => { const N = nextStop(g); return N && !isStop(N.place) && T && T.phase === 'home' ? gearHold(g, T.party || []) : 0; };
/* the Steward's word on the player's pick when a smith close by would have the gear mended sooner (sim/wear.js
   smithDetour, iq-m5-069): the pick comes first, so it is only said ("; the smith at Greywater would be quicker") */
function smithHint(g, T, N){ if (!T || T.phase !== 'home' || !N || isStop(N.place)) return ''; const D = smithDetour(g, T.place || 'hall', T.party || [], N.place, {until: T.readyAt});
  return D ? `; the Steward says ${D.by} would be quicker` : ''; }
/* the clock time a quest step one of the Company is working on in this place is done (sim/life.js 'quest'), else 0 */
function questHold(g, T){ const A0 = (g.life && g.life.acts) || {}; let until = 0;
  for (const n of T.party || []){ const a = A0[n]; if (a && a.id === 'quest' && a.place === T.place) until = Math.max(until, a.until*HOUR); }
  return until > (g.clock || 0) ? until : 0; }
/* the feed says once why the player's pick must wait (a member mending, the Company waiting for one to rejoin it) */
function noteWait(g, why){ const N = nextStop(g); if (!N || !why || N.told === why) return; N.told = why; g.realm.feed.push({day: dayNo(g), text: `The Company will go to ${placeName(N.place)}, as you asked, but first it ${why}.`}); }
/* ", then on to the pick", for a journey the Company must make first (to the healers) */
const thenPick = g => { const N = nextStop(g); return N ? `; then on to ${placeName(N.place)}, as you asked` : ''; };
/* on the road, why the turn for the player's pick waits, as a clause after "it", or null when it is heading there now
   (iq-m5-407: it turns where it stands; only the Steward's own reasons or a coach's next stop hold it) */
function roadWait(g, T, N){
  const to = T.phase === 'back' ? 'hall' : T.dest || T.site; if ((T.site || T.dest) === N.place || to === N.place) return null;
  if (T.change && T.change.place === N.place){ const L = legAt(T.legs || [], movedFrac(T, g.clock)); return `gets off the ${modeName(L.mode || 'coach')} at its next stop, then heads there`; }
  if (T.raid != null) return 'rides with the warband to the rival\'s hall first';
  if (T.mend) return 'takes the wounded to the healers first';
  const why = changeWhy(g, N.place); if (!why) return null;
  if (/defend/.test(why)) return 'comes home to defend the hall first';
  if (/happening on the road/.test(why)) return 'turns for it once what is happening on the road is over';
  return 'turns for it as soon as it can'; }
/* why the Company has not yet set out for the player's pick, as a clause after "it" ("rests about 3 more hours first",
   "waits for Brann to mend"), or null when it is on its way there or sets out within the hour (the user's points 5 and 6,
   31 Oct: shown on GO HERE, the NEXT STOP tab and in the feed) */
export function pickWait(g){
  const N = nextStop(g), T = g.realm && g.realm.trip; if (!N || !T) return null; const now = g.clock || 0;
  if (T.phase === 'delve') return 'goes once out of the dungeon';
  if (T.phase === 'out' || T.phase === 'back') return roadWait(g, T, N);
  const S = g.life && g.life.scene, hold = sceneHold(g, T); if (hold && hold > now) return `waits for ${listNames(S.names)} to come back (the Company sets out together)`;
  const w = T.why || ''; if (/^(waits|has no|is short|stays to defend)/.test(w)) return w;
  const left = (readyFor(g, T) - now)/HOUR; if (questHold(g, T) > now && left > 0) return 'finishes the quest step it is on first';
  { const gw = pickGear(g, T); if (gw > now && gw >= readyFor(g, T) - 1) return `mends its gear first (ready by ${readyWord(g, gw)}${smithHint(g, T, N)})`; }
  if (left > .99) return `rests about ${Math.round(left)} more hour${Math.round(left) === 1 ? '' : 's'} first`;
  return null;
}
/* the player's pick and when the Company goes, in a few words after "Next stop: X (your pick)" (iq-m5-062, the user's
   point 2: said where the player looks, the realm card and the Heroes page, so a wait never looks like disobedience) */
export function pickWhen(g){
  const N = nextStop(g), T = g.realm && g.realm.trip; if (!N) return null; const now = g.clock || 0; if (!T) return 'as soon as it is ready';
  if (T.phase === 'delve') return T.quest || (T.mods && T.mods.quest) ? 'once this quest is done and it is out of the dungeon' : 'once out of the dungeon';
  if (T.phase === 'out' || T.phase === 'back'){ const to = T.phase === 'back' ? 'hall' : T.dest || T.site;
    if (to === N.place) return 'on the way'; const w = roadWait(g, T, N);
    return w ? `but first it ${w}` : 'turning for it now'; }
  const S = g.life && g.life.scene, hold = sceneHold(g, T); if (hold && hold > now) return `once ${listNames(S.names)} ${S.names.length > 1 ? 'are' : 'is'} back`;
  const w = T.why || ''; if (/^(waits|has no|is short|stays to defend)/.test(w)) return `but first it ${w}`;
  const ready = readyFor(g, T), left = (ready - now)/HOUR;
  if (questHold(g, T) > now && left > 0) return 'after this quest step';
  { const gw = pickGear(g, T); if (gw > now && gw >= ready - 1) return `once its gear is fit to fight (ready by ${readyWord(g, gw)}${smithHint(g, T, N)})`; }
  if (left > .99) return `after resting about ${Math.round(left)} hour${Math.round(left) === 1 ? '' : 's'}`;
  if (left > 0 && T.place && T.place !== 'hall' && placeById(T.place)) return `once this hour's business in ${placeName(T.place)} is done`;
  return 'setting out now';
}
/* the player picks somewhere else while the Company is on the road (iq-m5-062; iq-m5-407, the user, 14 Dec: "change next
   stop should IMMEDIATELY get the company to change their destination", never on to the old place and back): it turns
   where it stands for the pick at once, as CHANGE DESTINATION does (changeDest: on foot from the road under its feet; on
   a coach, boat or ship off at the vehicle's next stop). The Steward's own reasons still come first (changeWhy: the
   wounded to the healers, home to defend the hall, the warband's ride, something happening on the road); it turns the
   moment they are over. Inside a dungeon the pick waits for the run to end and then sets out from there. Returns the
   turn's word ('ok' turned, 'later' off at the next stop) or false */
function reroute(g, T){
  const N = nextStop(g); if (!N || !(T.phase === 'out' || T.phase === 'back')) return false;
  const to = T.phase === 'back' ? 'hall' : T.dest || T.site; if (to === N.place || T.raid != null || T.mend) return false;
  if (T.change && T.change.place === N.place) return false;      // (already getting off at the next stop for it)
  const key = `${T.start}:${N.place}`; if (N.looked === key || changeWhy(g, N.place)) return false;
  N.looked = key; const r = changeDest(g, N.place); return r === 'ok' || r === 'later' ? r : false;
}
/* a pick from NEXT STOP or the map: the next stop, and on the road a turn for it at once (iq-m5-407); 'ok' turned, 'later'
   off at the next stop, 'next' set as the next stop (at rest, in a dungeon, or the Steward's reason first), false refused */
export function pickNow(g, place){ if (!setNext(g, place, true)) return false; const T = g.realm && g.realm.trip;
  return (T && place && reroute(g, T)) || 'next'; }
/* CHANGE DESTINATION (iq-m5-324b, the user, 21 Nov): the Company on the road turns where it stands and heads for the new
   place from that very point, never walking on to the old one first (CHANGE NEXT STOP is the stop after this). On a hired
   coach, riverboat or ship it gets off at the vehicle's next stop and goes on from there. Inside a dungeon it cannot. The
   Steward's own reasons still stand: home for a raid, to the healers with the wounded, the warband's ride, an epic */
export function changeWhy(g, place, sight){ const T = g.realm && g.realm.trip; if (!T) return null;
  if (T.phase === 'delve') return 'The Company is inside the dungeon: it can change where it goes once it is out.';
  if (T.phase === 'epic') return 'The Company is on an epic journey. It is free once it takes LEAVE FOR NOW at a haven, or comes back.';
  if (T.raid != null) return 'The Company rides with the warband to a rival\'s hall. It is free once the raid is over.';
  if (T.mend) return 'The Company is taking its badly wounded to the healers. It is free once they are in care.';
  if (coCalled(g) && /defend/.test(T.why || '')) return 'You called the Company home to defend the hall. Take that back first, and it goes where you like.';
  if (sceneNow(g) || sightNow(g)) return 'Something is happening on the road: it changes its way once that is over.';
  if (place && !sight && (T.phase === 'out' || T.phase === 'back') && (T.phase === 'back' ? 'hall' : T.dest || T.site) === place) return 'It is on its way there already.';
  return null; }
/* your yes to a call for the Company to come home and defend the hall, by the hour `until` (24 Dec): the one place it is
   called from. At rest it sets out as soon as it is ready, on the road it turns, in a dungeon it comes when it is out; too far to be
   there in time, it carries on (sim/company.js stewardNext). Nothing calls this by itself: ask first */
export function callCompanyHome(g, until){ const T = g.realm && g.realm.trip, c0 = g.realm.coCall;
  /* what it was about, so the call can be taken back (439, sim/takeback.js uncallCompany); a call that follows on another (a stirring dungeon's horde setting out) keeps the first one's */
  const was = c0 && c0.was && (g.clock || 0) < c0.until ? c0.was : T ? {next: g.realm.next || null, to: T.phase === 'out' ? T.dest || T.site : T.phase === 'back' ? 'hall' : null, quest: T.quest || null, change: T.change || null} : {};
  g.realm.coCall = {until, was}; if (!T) return false;
  if (g.realm.next) setNext(g, null);
  if ((T.phase === 'out' || T.phase === 'back') && changeDest(g, 'hall') === 'ok') g.realm.trip.why = CO_HOME;
  return true; }
export const CO_HOME = 'you called it home to defend the hall';
export function changeDest(g, place, sight){      /* (sight: by way of a sight, sim/sightasks.js) */ const T = g.realm && g.realm.trip; if (!T || !place) return 'Nowhere to go.';
  const why = changeWhy(g, place, sight); if (why) return why;
  if (T.phase === 'home'){ if (setNext(g, place, true) && sight) g.realm.next.sight = sight; return 'next'; }      // (at rest, where it goes is its next stop)
  const newest = () => { const N = nextStop(g); if (N && N.place !== place) g.realm.next = null; };      // (an older pick still standing, a hunt's say, would turn it straight back: the newest word holds)
  const legs = T.legs || [], f = movedFrac(T, g.clock), L = legAt(legs, f);
  if (L.mode && L.mode !== 'foot' && L.mode !== 'camp'){ const leg = legs.find(q => q.mode === L.mode && f >= q.t0 - 1e-9 && f <= q.t1 + 1e-9);
    const at = leg ? T.start + leg.t1*(T.end - T.start) : g.clock; T.change = sight ? {place, at, sight} : {place, at}; R_feed(g, `The Company will get off the ${modeName(L.mode)} at its next stop and make for ${goName(place, sight)}, as you asked.`); newest(); return 'later'; }
  if (turnFor(g, T, place, sight)){ newest(); return 'ok'; }
  return 'There is no way from here.'; }
export const goName = (place, sight) => { const S = sight && sightById(sight); return S ? S.name.replace(/^The /, 'the ') : placeName(place); };
const R_feed = (g, text) => g.realm.feed.push({day: dayNo(g), text});
/* the point on a path at a share l of its length */
function pointOn(P, l){ const seg = []; let tot = 0; for (let i = 1; i < P.length; i++){ const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); tot += d; }
  let acc = 0; for (let i = 0; i < seg.length; i++){ if (acc + seg[i] >= l*tot){ const k = seg[i] ? (l*tot - acc)/seg[i] : 0; return [P[i][0] + (P[i + 1][0] - P[i][0])*k, P[i][1] + (P[i + 1][1] - P[i][1])*k]; } acc += seg[i]; }
  return P[P.length - 1].slice(); }
/* the halts of a journey's events, their scenes fitted into it */
function sightHalt(g, N, path){ let h = 0; for (const e of N.events) h += (e.detour || 0)*HOUR + (e.halt || 0); const span = N.end - g.clock + h; pinRides(fitScenes(N.events, span), span, path.legs); return h; }
/* turn where it stands for the place: the road under its feet, from either end of the stretch, whichever is quicker */
export function turnFor(g, T, place, sight){
  const P = T.path; if (!P || P.length < 2) return false; const l = legAt(T.legs || [], movedFrac(T, g.clock)).l, here = pointOn(P, Math.max(0, Math.min(1, l)));
  let best = null; for (const road of ROADS) for (let k = 0; k + 1 < road.length; k++){ const a = NODES[road[k]], b = NODES[road[k + 1]]; if (!a || !b) continue; const d = segDist(here, a, b); if (!best || d < best.d) best = {u: road[k], v: road[k + 1], d}; }
  if (!best) return false; const to = placeNode(place), end = placePt(place);
  let plan = null; { const EB = placeEnds(place, end); plan = journeyPlan(g, best.u, to, priceScale(g), here, end, {a: [best.v], b: EB.slice(1)}); }      /* (from either end of the stretch and into a roadside dungeon by either end of its road, in one search: iq-m5-407) */
  const S = sight && sightById(sight), way = S && sightWay(g, here, [best.u, best.v], S, place); if (S && !way) return false;
  if (!plan || plan.pts.length < 2) return false; huntHold(g, sight ? null : place);      /* (a hunt it was riding to waits, sim/beasts.js) */
  const raw = way || Object.assign(plan.pts.map(q => q.slice()), {hours: Math.max(.3, plan.hours), legs: plan.legs, fare: plan.fare}), path = withNights(raw, hourOfDay(g)), hours = legHours(g, path), site = siteById(place), N0 = nextStop(g), q0 = N0 && N0.place === place ? N0.quest || null : null;
  const base = {phase: 'out', from: T.phase === 'back' ? 'hall' : T.dest || T.site || T.from, party: T.party, carry: T.carry || [], stand: T.stand || {}, start: g.clock, end: g.clock + hours*HOUR, events: [], mods: T.mods || {}, path, legs: path.legs || null, changed: true};
  if (site && !isStop(place)){ const ent = pickEntrance(g, site);
    g.realm.trip = Object.assign(base, {kind: 'contract', site: site.id, ent: ent.k, entName: ent.name, seed: visitSeed(g, site, ent.k), weather: weatherAt(g).k, why: 'your pick', picked: true}, q0 ? {quest: q0} : {}); }
  else g.realm.trip = Object.assign(base, {kind: 'move', dest: place, why: 'your pick'});
  if (S){ const N = g.realm.trip; N.sight = sight; N.was = T.sight ? T.was || null : T.phase === 'out' ? T.dest || T.site || null : null; addSight(N.events, sightOnWay(g, path, N.party, {send: sight, to: placeName(place)})); N.end += sightHalt(g, N, path); }
  payFare(g, path); if (nextStop(g) && nextStop(g).place === place) g.realm.next = null;
  if (g.realm.trip.kind === 'contract') { bringDepart(g, g.realm.trip.site, g.realm.trip.end); learnDepart(g, g.realm.trip.site); } else { clearBring(g); clearLearner(g); }      // whoever was coming turns back, or comes along to the new place (sim/bring.js)
  R_feed(g, `The Company turns where it stands and makes for ${goName(place, sight)}, as you asked${howGo(path)}.`);
  return true; }
/* the toll the Company would not pay, or the toll men who beat it (iq-m5-136, the user's point 12, 7 Nov: "it should
   realistically turn back or go round", never walk on past them): it turns back the way it came to the last crossroads
   and goes round by another road to where it was going, a real detour on the map with the hours it takes; where no
   other road goes there within reason, by a track off the road round the chain (slower going). The journey's clock
   starts again where it stands: the scene playing out first (its halt), then the new way. Returns true when it turned */
export const TOLL_TUNE = {track: 1.6, off: 24, past: .06, most: 2.5, plus: 8};
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx*dx + dy*dy, k = L ? Math.max(0, Math.min(1, ((p[0] - a[0])*dx + (p[1] - a[1])*dy)/L)) : 0; return Math.hypot(p[0] - a[0] - dx*k, p[1] - a[1] - dy*k); };
const walkH = (g, pts) => pathLen(pts) / WALK_PX * weatherAt(g).slow;
function tollRound(g, T, e){
  const P = T.path; if (!P || P.length < 2 || !T.legs) return false;
  const legs = T.legs, f = movedFrac(T, g.clock), l = legAt(legs, f).l; if (l >= .995) return false;      // (still where it set out, at a night's camp: it goes round from there)
  const moving = legs.filter(L => L.mode !== 'camp').reduce((a, L) => a + (L.h || 0), 0), left = Math.max(.2, moving*(1 - l));
  // where it stands on the road, and the point of the path before it
  const seg = []; let tot = 0; for (let i = 1; i < P.length; i++){ const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); tot += d; }
  const at = q => { let acc = 0; for (let i = 0; i < seg.length; i++){ if (acc + seg[i] >= q*tot){ const k = seg[i] ? (q*tot - acc)/seg[i] : 0; return {p: [P[i][0] + (P[i + 1][0] - P[i][0])*k, P[i][1] + (P[i + 1][1] - P[i][1])*k], i}; } acc += seg[i]; } return {p: P[P.length - 1].slice(), i: P.length - 2}; };
  const {p: here, i} = at(l), end = P[P.length - 1], walked = P.slice(0, i + 1);
  // the road under its feet, and the crossroads behind it
  let best = null; for (const road of ROADS) for (let k = 0; k + 1 < road.length; k++){ const a = NODES[road[k]], b = NODES[road[k + 1]]; if (!a || !b) continue; const d = segDist(here, a, b); if (!best || d < best.d) best = {u: road[k], v: road[k + 1], d}; }
  const destNode = T.kind === 'move' ? (T.dest === 'hall' || T.dest === 'town' ? T.dest : (placeById(T.dest) || {}).node) : (siteById(T.site) || {}).node;
  let pts = null, hours = 0, by = 'track';
  if (best && destNode && best.d < 40 && !legs.some(L => L.l1 > l && L.mode !== 'foot' && L.mode !== 'camp')){      // (another road only on foot: a coach, boat or ship further on keeps its plan)
    const nearW = id => Math.min(...walked.map(q => Math.hypot(q[0] - NODES[id][0], q[1] - NODES[id][1]))), J = nearW(best.u) <= nearW(best.v) ? best.u : best.v;
    let jIdx = 0, jd = Infinity; walked.forEach((q, k) => { const d = Math.hypot(q[0] - NODES[J][0], q[1] - NODES[J][1]); if (d < jd){ jd = d; jIdx = k; } });
    const back = [here, ...walked.slice(jIdx + 1).reverse().map(q => q.slice()), NODES[J].slice()];
    const alt = J !== destNode ? planAround(g, J, destNode, [best.u, best.v], null, end) : null;
    if (alt && alt.pts.length > 1){ const h = walkH(g, back) + alt.hours; if (h <= Math.max(left*TOLL_TUNE.most, left + TOLL_TUNE.plus)){ pts = back.concat(alt.pts.slice(1).map(q => q.slice())); hours = h; by = 'road'; } } }
  let path = null;
  if (!pts){      // a track off the road round the chain: back a little, out to the side, past it, and onto the road again
    const l2 = Math.min(1, l + TOLL_TUNE.past), a = at(Math.max(0, l - TOLL_TUNE.past)).p, b = at(l2), dx = b.p[0] - a[0], dy = b.p[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy/L*TOLL_TUNE.off, ny = dx/L*TOLL_TUNE.off;
    const track = [here, a, [a[0] + nx, a[1] + ny], [here[0] + nx*1.3, here[1] + ny*1.3], [b.p[0] + nx, b.p[1] + ny], b.p], rest = [b.p].concat(P.slice(b.i + 1).map(q => q.slice())), trackH = walkH(g, track)*TOLL_TUNE.track;
    pts = track.concat(rest.slice(1));
    if (legs.some(L => L.l1 > l2 && L.mode !== 'foot' && L.mode !== 'camp')){      // a coach, boat or ship further on: the rest of the journey as it was planned, after the track
      const tl = pathLen(track), all = tl + pathLen(rest), out = [{mode: 'foot', h: trackH, l0: 0, l1: tl/all}];
      for (const L of legs){ if (L.l1 < l2 || (L.l1 === L.l0 && L.l0 < l2)) continue; const s0 = Math.max(L.l0, l2), k = L.l1 > L.l0 ? (L.l1 - s0)/(L.l1 - L.l0) : 1, m = q => (tl + (q - l2)*tot)/all;
        out.push({mode: L.mode, h: (L.h || 0)*k, l0: m(s0), l1: m(L.l1)}); }
      hours = out.reduce((q, L) => q + L.h, 0); let th = 0; for (const L of out){ L.t0 = th/hours; th += L.h; L.t1 = th/hours; }
      path = Object.assign(pts, {hours, legs: out}); }
    else hours = trackH + walkH(g, rest); }
  path = path || withNights(Object.assign(pts, {hours, legs: [{mode: 'foot', t0: 0, t1: 1, l0: 0, l1: 1}]}), hourOfDay(g));
  const leftAll = legs.reduce((a, L) => a + (L.h || 0), 0)*(1 - f), H = legHours(g, path), extra = Math.max(0, Math.round((H - leftAll)*10)/10);
  // the clock from here: what has been played out stays behind; what is still to come on the road keeps its order
  T.events = T.events.filter(x => x.done || x === e || !x.sight);      // (a sight still ahead is on the old way: it goes round and passes it by)
  const rest = T.events.filter(x => !x.done && x !== e);
  for (const x of T.events) if (x.done && x !== e){ x.halt0 = x.halt; x.halt = 0; }
  for (const x of rest) x.at = Math.max(.05, Math.min(.95, (x.at - f) / Math.max(.05, 1 - f)));
  const span = H*HOUR + (e.halt || 0) + (e.detour || 0)*HOUR + rest.reduce((a, x) => a + (x.halt || 0) + (x.detour || 0)*HOUR, 0);
  Object.assign(T, {start: g.clock, end: g.clock + span, path, legs: path.legs || null, round: {by, extra, at: here}});
  fitScenes(rest, span);
  if (e.card) e.card.detour = extra;
  g.realm.feed.push({day: dayNo(g), text: by === 'road' ? `The Company turns back from the toll chain and goes round by another road: about ${Math.max(1, Math.round(extra))} hour${Math.round(extra) > 1 ? 's' : ''} more on the way to ${T.kind === 'move' ? placeName(T.dest) : (siteById(T.site) || {}).name}.` : `The Company turns back from the toll chain and goes round it by a track off the road, slow going: about ${Math.max(1, Math.round(extra))} hour${Math.round(extra) > 1 ? 's' : ''} more.`});
  return true;
}
/* what the Company goes to a place for (iq-m5-064, the user's point 1: it enters a town with a purpose, never wanders
   blindly): the player's pick (for a quest when sent from the quest log), the Steward's reason, else what it needs most:
   the wounded tended, the pack sold, recruits for empty beds, or supplies for the road */
function purposeFor(g, pick, sn, F, dest){
  if (pick) return pick.quest ? {k: 'quest', quest: pick.quest, title: questTitle(g, pick.quest)} : {k: 'pick'};
  if (sn && sn.purpose) return sn.purpose;
  if (dest === 'hall') return {k: 'rest'};
  if ((F.hurt || []).length) return {k: 'mend'};
  const P = g.company && g.company.pack; if (P && (P.items || []).length >= 18) return {k: 'sell'};
  if ((g.recruits || []).length < 2 && Object.keys(g.heroes).length < 8) return {k: 'recruit'};
  return {k: 'restock'};
}
/* how near a member on the way to join it must be for the Company to wait for them where it rests (hours) */
export const NEAR_JOIN = 8;
/* advance the journey to the hall clock; returns 'delve' when a party reaches its dungeon (the caller starts the run) */
export function tripStep(g){
  const R = g.realm; let T = R.trip;
  if (T && T.phase === 'epic') return epicStep(g);      // on an epic journey: its own stages (sim/epic.js, iq-m5-187)
  if (!T || T.phase === 'home'){
    // a great beast's hunt or a giant beyond the lair (sim/beasts.js, iq-m5-277): while it plays, nothing else; at its end,
    // what it settled; the Company at the beast's village begins it once the squads it called are there; a giant waits for
    // your word (the Steward's when you are away) and for whoever was called
    if (T && T.hunt){ if (g.clock < T.hunt.end) return null; huntEnd(g, T); }
    if (T && R.beasts && R.beasts.hunt && huntWaits(g) && huntHold(g)) T.readyAt = Math.min(T.readyAt || 0, Math.max(g.clock, T.restUntil || 0));      /* (you sent it elsewhere first) */
    { const Bh = R.beasts && R.beasts.hunt; if (T && Bh && Bh.dest && T.place === Bh.dest){ if (g.clock < (Bh.start || 0)){ T.readyAt = Math.max(T.readyAt || 0, Bh.start); T.why = 'waits for the squads it called'; return null; } if (huntBegin(g, T)) return null; } }
    { const CW = climbWaiting(g); if (T && CW && T.place === CW.at && !T.hunt){ T.readyAt = Math.max(T.readyAt || 0, g.clock + HOUR); T.why = 'waits at the Foot for the climb to set out'; return null; } }      /* (a climb in the waiting room with the Company in it: it holds at the Foot till every party sets out, R10 U6) */
    { const Gt = R.beasts && R.beasts.giant; if (T && Gt && T.place === Gt.site){ if (!Gt.answer || g.clock < (Gt.start || 0)){ T.readyAt = Math.max(T.readyAt || 0, Math.max(g.clock, Gt.start || 0) + HOUR); return null; } if (giantBegin(g, T)) return null; } }
    // a fair or a camp that packs up while the Company stays there: they pack up with it and move on (found by the
    // policing engine's long run: the place vanished under them)
    if (T && T.place && isCamp(T.place) && !campStands(g, T.place) && g.clock < T.readyAt){ T.readyAt = g.clock; R.feed.push({day: dayNo(g), text: 'The forward camp is struck around the Company; they load the wagon and move on.'}); }
    if (T && T.place && T.place !== 'hall' && !isCamp(T.place) && !placeById(T.place) && !siteById(T.place) && g.clock < T.readyAt){ T.readyAt = g.clock; const nm = (((g.life || {}).places || {})[T.place] || {}).name; R.feed.push({day: dayNo(g), text: `${nm ? nm.replace(/^./, c => c.toUpperCase()) : 'The camp they were staying at'} packs up around the Company; they pack up too and move on.`}); }
    // a scene of the place still playing (a shift down the deep seam, the Long Hunt out in the snow, iq-m5-043): the
    // Company waits for those in it to come back before it sets out (they come and go together)
    { const until = sceneHold(g, T); if (until){ T.readyAt = Math.max(T.readyAt || 0, until); noteWait(g, pickWait(g)); return null; } }
    { const H = holdFor(g, T); if (H){ T.readyAt = Math.max(T.readyAt || 0, H.until); T.why = H.why; return null; } }      // a town to hold beside an ally that night (sim/together.js)
    // held for its gear (below): once every member's gear is fit to fight it sets out, even when the pace of the mending
    // quickened since (a master hired, the hall's forge at work): light wear never holds (iq-m5-092)
    if (T && T.gearWait && g.clock < T.readyAt && T.readyAt <= T.gearWait + 1 && !gearHold(g, T.party || [])) T.readyAt = g.clock;
    if (T && g.clock < readyFor(g, T)) return null;
    // an epic the player took on (sim/epic.js): rested at its trailhead, it sets out while the player watches; until then
    // the Company waits there (never begun while away, nor by the Steward: the design's 3A)
    { const EG = (R.epics || {}).go; if (EG && T && T.place === EG.from){ if (epicStarts(g)){ epicBegin(g); return null; }
        const P = EPICS[EG.id]; T.readyAt = g.clock + HOUR/2; T.restUntil = null; T.why = `waits in ${placeName(EG.from)} to set out on ${P.name}`; return null; } }
    const place = T ? (T.place || 'hall') : 'hall', C = fixCompany(g);
    ensureClasses(g);
    releaseLeavers(g);      // anyone no longer of the Company hands over before it sets out (sim/rejoin.js, iq-m5-093)
    const F = fieldable(g, place), carry = F.hurt && place !== 'hall' ? F.hurt : [];
    if (g.life && g.life.acts) for (const n of F.hurt || []) delete g.life.acts[n];      /* (the wounded leave the party for the carried here: nothing of the town's is theirs till they mend, as sim/life.js lifeHour keeps it, iq-m5-343) */
    if (!F.names){
      // one of its own on the road to join it here and under NEAR_JOIN hours away: it waits for them before it carries its
      // wounded anywhere, so they set out together (the owner, 14 Dec: "the heroes should wait for everyone"), unless the
      // hall is threatened (found by the extra-seats check: the Company left for the healers as the newcomer neared)
      if (place !== 'hall' && !coCalled(g)){ const near = (R.rejoin || []).filter(q => C.members.includes(q.name) && !q.home && q.to === place && ((q.phase === 'road' && q.end - g.clock <= NEAR_JOIN*HOUR) || q.phase === 'wait'));
        if (near.length){ const until = Math.max(g.clock, ...near.map(q => q.end)); R.trip = Object.assign({}, T || {}, {phase: 'home', place, readyAt: Math.min(until, g.clock + NEAR_JOIN*HOUR) + HOUR, restUntil: null, why: `waits for ${listNames(near.map(q => q.name))} to join it (${Math.max(1, Math.round((until - g.clock)/HOUR))} h away)`});
          noteWait(g, R.trip.why); return null; } }
      // away and unable to fight: carry the wounded to the nearest temple or the hall when that is quicker than waiting
      const go = place !== 'hall' && F.hurt && F.hurt.length && !shortOnRun(g) ? mendTrip(g, place, F.hurt) : null;      /* (one of its own out on a run and too few left to carry on: it waits where it stays, the wounded mending there, the hero rejoining it there; the user's F1, iq-m5-316) */
      if (go){ moveTo(g, place, go.place, F.present.filter(n => !injured(g, g.heroes[n])), F.hurt, T && T.stand, `${listNames(F.hurt)} need${F.hurt.length > 1 ? '' : 's'} a healer${thenPick(g)}`, false, true); R.trip.purpose = {k: 'mend'}; return 'out'; }
      // a member away mending (sim/rejoin.js): when they will be a while, the Company goes to them; else it waits for them here
      if (place !== 'hall' && F.present){ const away = fixCompany(g).members.map(n => rejoinOf(g, n)).filter(Boolean);
        const far = away.find(q => q.phase === 'mend' && q.to !== place && g.heroes[q.name] && (g.heroes[q.name].injuredUntil - g.clock) > DAY);
        if (far){ moveTo(g, place, far.to, F.present.filter(n => !injured(g, g.heroes[n])), F.hurt || [], T && T.stand, `goes to ${far.name} at the healers${thenPick(g)}`, false, true); return 'out'; }
        if (away.length){ R.trip = Object.assign({}, T || {}, {phase: 'home', place, readyAt: g.clock + HOUR, restUntil: null, why: `waits for ${listNames(away.map(q => q.name))} to rejoin it`}); noteWait(g, R.trip.why); return null; } }
      R.trip = Object.assign({}, T || {}, {phase: 'home', place, readyAt: g.clock + HOUR, restUntil: null, why: F.why}); noteWait(g, F.why); return null; }
    // a member on the road to join the Company here, under NEAR_JOIN hours away (a newcomer to a seat, iq-m5-093; the user,
    // 3 Nov: the Company waits at its rest stop for them): it waits, unless the hall is threatened
    if (place !== 'hall' && !coCalled(g)){ const C2 = fixCompany(g), near = (R.rejoin || []).filter(q => C2.members.includes(q.name) && !q.home && q.to === place && ((q.phase === 'road' && q.end - g.clock <= NEAR_JOIN*HOUR) || q.phase === 'wait'));      // (arrived and joining within the hour, or on the road and near)
      if (near.length){ const until = Math.max(g.clock, ...near.map(q => q.end)); R.trip = Object.assign({}, T || {}, {phase: 'home', place, party: F.names, carry, readyAt: Math.min(until, g.clock + NEAR_JOIN*HOUR) + HOUR, restUntil: null, why: `waits for ${listNames(near.map(q => q.name))} to join it (${Math.max(1, Math.round((until - g.clock)/HOUR))} h away)`});
        noteWait(g, R.trip.why); return null; } }
    // a great beast to hunt (sim/beasts.js, iq-m5-277; the card's answer, yours or the Steward's): to the village nearest it,
    // the squads called riding out from the hall to be there in time; never while the hall is threatened
    // (461: your pick goes first and the hunt waits its turn, taken up again where the Company left it for the pick)
    { const HD = huntDest(g), Bh = HD && R.beasts.hunt, AF0 = R.ashfall, NP = nextStop(g); if (HD && (!Bh.dest || Bh.dest !== place) && (!NP || NP.place === HD.dest) && !huntWaits(g) && !coCalled(g) && !(AF0 && AF0.ask && AF0.ask.yes && !AF0.war)){      /* (never while the Company marches on Highmoor for the Ashfall War, sim/ashfall.js) */
        if (HD.dest === place){ huntSetOut(g, place, g.clock, BEAST.most - F.names.length, place); T.readyAt = Math.max(T.readyAt || 0, R.beasts.hunt.start); return null; }
        moveTo(g, place, HD.dest, F.names, carry, F.stand, `to hunt ${beastName(HD.b)}`, true); huntSetOut(g, HD.dest, R.trip.end, BEAST.most - F.names.length, place); return 'out'; } }
    // the next stop: the player's pick, else the Steward's
    let pick = nextStop(g), dest = pick ? pick.place : null, why = null, sn0 = null;
    if (dest && !isStop(dest) && blocked(g, siteById(dest))){ const s0 = siteById(dest), b0 = s0 && blocked(g, s0); R.feed.push({day: dayNo(g), text: `${s0 ? s0.name : 'The place you picked'} cannot be taken now${typeof b0 === 'string' ? ` (${b0.toLowerCase()})` : ''}; the Steward chooses the Company's next stop instead.`}); R.next = null; dest = null; pick = null; }      // (not called "your pick" after this)
    if (dest && isCamp(dest) && !campStands(g, dest)){ R.next = null; dest = null; }      // a forward camp since packed up
    if (!dest){ const sn = stewardNext(g, place); sn0 = sn; if (sn.feast && !sn.wait) g.realm.feastSteer = Math.floor((g.realm.lastHour != null ? g.realm.lastHour : 0)/24); if (sn.wait){ if (g.life && g.life.acts) for (const n of Object.keys(g.life.acts)) if (!F.names.includes(n)) delete g.life.acts[n];      // only those staying go on with the life of the place
      R.trip = Object.assign({}, T || {}, {phase: 'home', place, party: F.names, carry, readyAt: g.clock + HOUR, restUntil: null, why: sn.why}, sn.purpose ? {purpose: sn.purpose} : {}); return null; } dest = sn.place; why = sn.why; }
    const sight = pick ? pick.sight : sn0 && sn0.sight;      // by way of a sight, a stop of its own even for the town it stands in (sim/sightasks.js)
    if (dest === place && isStop(dest) && !sight){ R.next = null; dest = null; why = null; }
    // a contract waits for the Company's gear to be mended after a hard fight (sim/wear.js, the user, 1 Nov): it runs
    // alongside the rest, so this holds only after a hard one; a walk somewhere never waits, and the hall is defended.
    // Only gear worn past fit to fight holds it, and only until it is fit (WEAR.fit; the user, 3 Nov: no sitting around
    // for light wear): the rest is mended on the road, in the dungeon's lulls and at the next camp (iq-m5-092)
    if (!isStop(dest)){ const gh = gearHold(g, F.names); if (gh){ R.trip = Object.assign({}, T || {}, {phase: 'home', place, party: F.names, carry, readyAt: Math.max(gh, (T && T.readyAt) || 0), gearWait: gh}); if (pick) noteWait(g, pickWait(g)); return null; } }
    stewardShop(g, it => addToStash(g, it)); stewardEquip(g);
    standLines(g, T, F.stand);
    R.next = null;
    if (isStop(dest)){
      // a move: walk to the hall, Greywater or a city, and stay there a while
      moveTo(g, place, dest, F.names, carry, F.stand, pick ? null : why, !!pick, false, !!(!sight && sn0 && (sn0.smith || sn0.purpose && (sn0.purpose.k === 'defend' || sn0.purpose.k === 'mend'))), sight);
      { const NA = !pick && sight && askNow(g); if (NA) NA.q.went = true; }      // (the Steward goes on purpose once an ask)
      // (no sight on the way to a smith, to defend the hall or to mend)
      R.trip.purpose = purposeFor(g, pick, sn0, F, dest);      // what the Company goes there for, carried into its stay (sim/life.js PURPOSE, iq-m5-064)
      if (!pick && sn0 && sn0.smith){ R.trip.smith = sn0.smith.rest ? 'rest' : 'mend'; if (globalThis.__IQ_SMITH) globalThis.__IQ_SMITH.push({day: dayNo(g), from: place, to: dest, saves: sn0.smith.saves, h: sn0.smith.hours}); }      // (__IQ_SMITH: tools count the detours)      // to a smith to mend its gear: it stays only for the mending (sim/wear.js smithDetour, iq-m5-069)
      return 'out';
    }
    // a contract: the player's site, or the Steward's pick for the party's level
    const lv = Math.round(F.names.reduce((a, n) => a + (g.heroes[n].lv || 1), 0) / F.names.length);
    // the Steward favours a dungeon an open quest needs cleared, when it is within reach of the party's level (sim/life.js)
    const rsite = dest ? null : riftNear(g, lv, place);      // a Hollow Rift open near by, there and done before it closes: three days only, ahead of the quests that wait (iq-m5-327)
    const qs0 = dest || rsite ? null : questSite(g, lv), cf = questWait(g, lv, qs0), nw = cf ? null : freshFirst(g, lv, qs0, place, pickSalt(T)), qsite = cf || nw ? null : qs0;      /* (nw: a new dungeon before a set's again) */      // (sim/company.js: a story's dungeon even when the Company has outgrown it, iq-m5-060; a forward camp's own work first, sim/camps.js campFirst)
    const cw = dest || qsite || rsite || nw ? null : cf || campWork(g, lv), ease = gearEase(g, F.names), site = dest ? siteById(dest) : rsite || nw || qsite || cw || pickContract(g, lv, null, placePt(place), pickSalt(T), null, ease);      // working from a forward camp: work near it first (sim/camps.js)
    // why the Steward chose it, said in the feed (the user's points 13 and 25, 31 Oct)
    const sWhy = !site ? null : dest ? (pick ? null : why) : rsite ? `a Hollow Rift is open at ${site.name}, and the Company can be in and out before it closes` : nw ? `new to the Company, and ${the(qs0.name)} can wait for one contract` : qsite ? (qsite === rankSite(g, lv) ? rankWhy(g) : `a quest wants ${site.name} cleared`) : cw ? 'work near the forward camp' : (ease && siteLevel(g, site) < lv ? EASE_WHY + `, at level ${siteLevel(g, site)}, near ${placeName(place)}` : `a contract at level ${siteLevel(g, site)} to suit the Company's level (${lv}) near ${placeName(place)}`) + ((c => c ? ', ' + leanWords(c) : '')(commLean(g, site).c)) + adaptWord(g, famsOf(site), f => (FAMILIES[f] || {}).plural || f);      // (a family there that has adapted, sim/adapt.js, M6.5)      // (a site the Steward named itself: the quest the player tracks, sim/questlog.js)
    if (!site){ R.trip = Object.assign({}, T || {}, {phase: 'home', place, party: F.names, carry, readyAt: g.clock + HOUR, restUntil: null, why: 'has no contract it can take yet'}); return null; }      // the wounded stay with it (T.carry)
    // one of the Company out on a Party Finder run with nobody in their seat: never a suicide mission (sim/finder.js longOdds)
    { const gap = unfilled(g, F.stand); if (gap.length){ const lo = longOdds(g, site, F.names);
      if (lo){ const w = `will not take on ${site.name} while ${listNames(gap)} is away on a run: the odds for ${F.names.length} are too long (about ${Math.round(lo.p*100)} in a hundred)`;
        R.trip = Object.assign({}, T || {}, {phase: 'home', place, party: F.names, carry, readyAt: g.clock + 2*HOUR, restUntil: null, why: w}); if (pick) R.next = null; noteWait(g, w); return null; } } }
    qdDepart(g, place, site.id);      // whoever travels with the Company and is not needed there goes home from here (sim/questdungeons.js)
    const path = withNights(groomed(g, place, pathBetween(place, site.id, g)), hourOfDay(g)), hours = legHours(g, path), events = path.door ? [] : roadEvents(g, site, 'out', F.names, path);      // the household's grooms (sim/household.js)      // (a city's own way in: a walk through its streets, no road, SF1)
    if (!path.door) addSight(events, sightOnWay(g, path, F.names, {pick: !!(pick && dest), carry, to: site.name}));      // a sight on the way, the Steward's stop (sim/sights.js; never on the way to your pick)
    if (!path.door) folkOnWay(g, events, site, F.names, path, {carry});      /* somebody met again (sim/roadfolk.js) */
    let end = g.clock + hours*HOUR; for (const e of events) end += (e.detour || 0)*HOUR + (e.halt || 0);      // a detour on the way, a halt while a scene plays out (sim/events.js)
    pinRides(fitScenes(events, end - g.clock), end - g.clock, path.legs);
    const pot = takeDraughts(g), sup0 = porterSupplies(g, place), lard = takeLarder(g), sup = lard ? Object.assign({}, sup0 || {}, {bread: ((sup0 || {}).bread || 0) + lard}) : sup0;      // a meal or two from the camps in the packs (sim/campnight.js)      // the household's porters pack one more of what ran short (sim/household.js)
    const ent = (path.door && entrances(site, g).find(e => e.city === path.door)) || pickEntrance(g, site);      // going in from the city by its own way (sim/world.js CITY_WAYS, SF1)
    if (nw) fixCompany(g).setOwed = true; else if (qsite) delete fixCompany(g).setOwed;
    if (place === 'hall') noteLeft(g);      // (for the talk: how long the Company is away, iq-m5-202)
    R.trip = {phase: 'out', kind: 'contract', why: pick && dest ? 'your pick' : sWhy, quest: (pick && pick.quest) || (sn0 && sn0.quest) || null, from: place, counsel: place === 'hall' && emeritusHome(g) || undefined, site: site.id, ent: ent.k, entName: ent.name, party: F.names, carry, stand: F.stand, start: g.clock, end, events, mods: Object.assign(pot ? {pot} : {}, sup ? {sup} : {}), seed: visitSeed(g, site, ent.k), weather: weatherAt(g).k, path, picked: !!(pick && dest)};
    R.trip.legs = path.legs || null; payFare(g, path);
    if (path.door) R.trip.door = path.door;      // inside by the city's own way: the Company is in the city while it is down there, and comes up into it after
    { const J = jointDepart(g, site.id, end); if (J){ R.trip.joint = J.L.n; R.trip.jointWith = J.q.id; } bringDepart(g, site.id, end); learnDepart(g, site.id); }      // a joint run: the partner's party at the mouth when the Company arrives (sim/waitroom.js)
    { const st = R.sites[site.id] || {}, q = !!(qsite || R.trip.quest || questOpts(g, site) || arcSites(g).includes(site.id)), Hh = isRift(site) ? {n: 0, why: null} : heatFor(g, site, R.trip.seed, floorsOf(site), {quest: q, first: !st.clears});      // the Heat dial (sim/heat.js, iq-m5-203): the Steward applies it to ordinary contracts
      if (Hh.n || Hh.why) R.trip.heat = Hh; }
    if (surveyOn(g, site.id)) R.trip.mods.survey = true;      // the first traps of each floor known, the lair read surer (sim/scholars.js, sim/run.js)
    { const b = boonFor(g, R.trip); if (b) R.feed.push({day: dayNo(g), text: b, good: true}); }      // a help found at a sight (sim/sightasks.js)
    for (const t of placesDepart(g, site, R.trip, visitWeather(g, site, R.trip.seed))) R.feed.push({day: dayNo(g), text: t, good: true});      // a thread's lead, a knot-cord reading, a fen tonic, a pilgrim's blessing (sim/puhooks.js, iq-m5-189)
    // a fortune told at a fair (sim/life.js, fair-fortune) goes with the hero it was told to: a true warning of a trap is a
    // trap known before it is walked into (sim/run.js)
    { const Fo = R.fortune; if (Fo && F.names.includes(Fo.hero)){ R.fortune = null; if (Fo.truth && Fo.kind === 'trap') R.trip.mods.fortune = 'trap';
        R.feed.push({day: dayNo(g), text: `${Fo.hero} remembers the fortune-teller's words on the way to ${site.name}: "${Fo.line}"`}); } }
    for (const t of setOut(g, F.names)) R.feed.push({day: dayNo(g), text: t, good: true});      // the saga board's heart, a wake's blessing (sim/pastimes.js)
    note(g, `The Company sets out for ${site.name}.`);
    R.feed.push({day: dayNo(g), text: `${listNames(F.names)} set out for ${site.name} (Grade ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][site.grade]})${path.door ? `, going down by ${ent.name.replace(/^The /, 'the ')}` : howGo(path)}${pick && dest ? ', as you asked' : sWhy ? `: the Steward's choice, ${sWhy}` : ''}${carry.length ? `; ${listNames(carry)} ${carry.length > 1 ? 'come' : 'comes'} along to mend at the camp` : ''}.`});
    return 'out';
  }
  if (T.phase === 'out' || T.phase === 'back'){
    if (T.change && g.clock >= T.change.at){ const to = T.change.place, sg = T.change.sight; delete T.change; if (turnFor(g, T, to, sg)) return null; }      // CHANGE DESTINATION, off the coach or boat at its stop (iq-m5-324b)
    if (T.phase === 'out' && T.kind === 'contract'){ const s0 = siteById(T.site); if (!s0 || s0.gone){ const to = T.from && isStop(T.from) && !siteById(T.from) ? T.from : 'hall', gone = s0 ? s0.name : 'the dungeon';      /* (the dungeon closed on the way: a Rift a squad cleared first; the Company turns for somewhere it can rest, iq-m5-328) */
      if (turnFor(g, T, to)){ const F = g.realm.feed, L = F[F.length - 1]; if (L) L.text = `${gone} has closed before the Company got there; it turns for ${placeName(to)} instead.`; g.realm.trip.why = `${gone} closed`; return null; }
      if (to === T.from && legAt(T.legs || [], movedFrac(T, g.clock)).l < .001){      /* (closed while it still slept where it set out from: there is no road to turn on, so it stays, 26 Dec) */
        g.realm.trip = {phase: 'home', place: to, party: T.party, carry: T.carry || [], stand: T.stand || {}, arrived: g.clock, restUntil: null, readyAt: g.clock + HOUR, why: `${gone} closed`}; R_feed(g, `${gone} has closed before the Company set off; it stays in ${placeName(to)}.`); return null; } } }
    if (reroute(g, T)) return null;
    const f = (g.clock - T.start) / Math.max(1, T.end - T.start);
    for (const e of T.events) if (!e.done && f >= e.at){ e.done = true; roadEvent(g, T, e); if (T.phase === 'out' && (e.turnBack || (e.res && e.res.branch === 'round')) && tollRound(g, T, e)) break; }      // a toll it will not pay: back and round by another way (iq-m5-136)
    sightsDue(g, T, g.clock >= T.end);      // what came of a sight, once it has been seen
    if (T.kind === 'contract' && T.phase === 'out'){ const b = boonFor(g, T); if (b) R_feed(g, b); }      // a help found on the way to the dungeon itself
    if (g.clock < T.end) return null;
    if (T.path) roadTalesWalked(g, T.path);      // the road travelled: its tales settled (sim/roadtales.js, iq-m5-265)
    if (T.phase === 'out' && T.kind !== 'move' && isAurora(siteById(T.site)) && !auroraUp(g)){ const to = T.from && isStop(T.from) && !siteById(T.from) ? T.from : 'hall', nm = siteById(T.site).name;      /* the Aurora Vault gone with the dawn before the Company reached it (sim/northspecial.js, M6.11b) */
      if (turnFor(g, T, to)){ const F = g.realm.feed, L = F[F.length - 1]; if (L) L.text = `The lights went out before the Company reached ${nm}, and it was gone; the Company turns for ${placeName(to)}.`; g.realm.trip.why = `${nm} gone with the dawn`; return null; } }
    if (T.phase === 'out' && T.kind !== 'move' && tideWait(g, siteById(T.site))){ if (!T.ebb){ T.ebb = true; g.realm.feed.push({day: dayNo(g), text: `The sea is in at ${siteById(T.site).name}: the Company waits on the shingle for the ebb, about ${Math.max(1, Math.round(hoursToLow(g.clock, T.site)))} hours.`}); } return null; }      // the Tide Halls: in only at low water (sim/northspecial.js, M6.11b)
    if (T.phase === 'out' && T.kind !== 'move'){ const hurt = (T.party || []).filter(n => g.heroes[n] && injured(g, g.heroes[n]));      /* one of them hurt in town in the last hour before it set out: all wait at the mouth till they are fit (454; the user, 14 Dec: "the heroes should wait for everyone.") */
      if (hurt.length){ const till = Math.max(...hurt.map(n => g.heroes[n].injuredUntil)), n = Math.max(1, Math.round((till - g.clock)/HOUR)); if (!T.waits) g.realm.feed.push({day: dayNo(g), text: `The Company makes camp at the mouth of ${siteById(T.site).name} until ${listNames(hurt)} ${hurt.length > 1 ? 'are' : 'is'} fit, about ${n} hour${n > 1 ? 's' : ''}.`}); T.waits = till; return null; } }
    if (T.phase === 'out' && T.kind !== 'move'){ const w = waitsFor(bringWaits(g, T), learnWaits(g, T));      // the parties asked along: all go in together (sim/bring.js; the user, 15 Dec: "its just to wait before starting an event of instance")
      if (w){ if (!T.waits){ const n = Math.max(1, Math.round(w.hours)); g.realm.feed.push({day: dayNo(g), text: `The Company makes camp at the mouth of ${siteById(T.site).name} and waits for ${w.names}, about ${n} hour${n > 1 ? 's' : ''} behind.`}); } T.waits = g.clock + w.hours*HOUR; return null; }
      if (T.waits && g.clock - T.end >= 6*HOUR){ if (T.mods) delete T.mods.hpOf; T.weather = weatherAt(g).k; }      // (a night's rest at the mouth: the road's hurts slept off, and the day's own weather; 447)
      delete T.waits; bringIn(g, T); learnIn(g, T); T.phase = 'delve'; T.at = g.clock; return 'delve'; }
    // arrived at the hall or Greywater (or home from an old walk back): rest there
    const place = T.phase === 'back' ? 'hall' : T.dest;
    const base = isCamp(place) ? campArrive(g, T) : chapterOpen(g, place) ? chapterArrive(g, T) : null;      // a forward camp, or the guild's chapter house in a city (sim/chapter.js): rest and mending as at the hall
    // a journey to the healers stays only for the rest and the mending (the user, 31 Oct: the Company went to Greywater's
    // temple and then lived there for hours on end); else in a city, town or village it stays a while and lives there (sim/life.js)
    if (nextStop(g) && nextStop(g).place === place && !T.turned) g.realm.next = null;      // the pick reached (it was on its way there anyway): done (iq-m5-064)
    const turned = T.turned && nextStop(g) && nextStop(g).place !== place;      // turned back for the player's pick: straight on from here
    // a detour to a smith (sim/wear.js smithDetour, iq-m5-069): it rested at the camp already, so it stays only while the gear is
    // mended (a contract waits for that on its own); a stay in the town is for another time
    const smith = T.smith && !turned && (placeById(place) || isCamp(place));      // (T.smith 'rest': it broke camp, so it rests here instead)
    const stay = T.mend || turned || smith ? 0 : base && base.stay != null ? base.stay : stayHours(place), rest0 = turned || (smith && T.smith !== 'rest') ? 0 : REST[g.charter.care || 'Balanced']*(1 - relicPower(g, 'rest')), rest = rest0*(base && base.restK || 1);      // (the forward camp's fire: ready sooner, 12 Dec)
    if (rest0 > rest) campGave(g, 'rest', rest0 - rest);
    if (place === 'hall') noteHome(g, (T.party || []).concat(T.carry || []));      // (home after a long trip: for the talk, iq-m5-202)
    Object.assign(T, {phase: 'home', place, arrived: g.clock, restUntil: g.clock + rest*HOUR, readyAt: g.clock + (rest + stay)*HOUR, why: base && !smith ? base.why : T.mend ? `rests at ${placeName(place)} while the wounded are tended` : smith ? 'has its gear mended' : stay ? `stays in ${placeName(place)}${(w => w ? ' ' + w : '')(purposeWords(g, T.purpose))}` : `rests at ${placeName(place)}`});
    if (smith){ wearHour(g); const sp = mendSpot(g, (T.party || [])[0]); T.why = `has its gear mended by ${sp.by}`; }      // the smith's pace from now
    if (T.raid != null && T.raidEnd){ T.readyAt = Math.max(T.readyAt, T.raidEnd + 6*HOUR); T.restUntil = Math.max(T.restUntil || 0, T.raidEnd); T.why = 'waits at the edge of the rival\'s hall with the warband'; }      // a warband's ride (sim/warband.js): it waits for the raid and rests after it
    if (base && base.tended.length) R.feed.push({day: dayNo(g), text: `At ${isCamp(place) ? 'the forward camp' : 'the chapter house'} the wounds of ${listNames(base.tended)} are cleaned and dressed.`, good: true});
    if (place === 'hall'){ fixCompany(g).since = 0; T.carry = []; unpackHall(g); }      // home: the pack is unpacked into the stash (sim/pack.js)
    else if (base && isCamp(place)) unpackCamp(g);      // at the forward camp, the gear goes into its small stash and the rest of the load waits for its carrier home (a chapter house keeps none: the pack stays with the Company)
    else if (T.purpose && T.purpose.k === 'sell') sellUseless(g, place);      // come to a market to sell what nobody can use (sim/camps.js campReturn, 14 Dec)
    else if (!base && T.carry && T.carry.length && placeById(place) && hasTemple(g, place)){ const tended = T.carry.filter(n => g.heroes[n] && injured(g, g.heroes[n]));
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
  // a hero gravely wounded (about a week to mend) goes to the nearest healers and later travels back to the Company
  // (sim/rejoin.js); the lightly wounded stay with it and mend at camp
  learnBack(g, T);      // the recruit who came to learn (sim/learner.js)
  const grave = T.party.filter(n => g.heroes[n] && injured(g, g.heroes[n]) && g.heroes[n].graveUntil && g.heroes[n].injuredUntil - g.clock > DAY*1.1);
  for (const n of grave) sendToMend(g, n, site ? site.id : 'hall', !C.members.includes(n));
  const hurt = T.party.filter(n => g.heroes[n] && injured(g, g.heroes[n]) && !grave.includes(n));
  T.party = T.party.filter(n => g.heroes[n] && !injured(g, g.heroes[n])); T.carry = [...new Set([...(T.carry || []), ...hurt])].filter(n => g.heroes[n]);
  if (hurt.length) R.feed.push({day: dayNo(g), text: `${listNames(hurt)} ${hurt.length > 1 ? 'are' : 'is'} wounded; the Company dresses the wounds at camp.`});
  C.since = (C.since || 0) + 1; campRan(g, site.id);
  // a camp rest is longer than one at the hall (wounds dressed in the field, gear mended, the dead buried): about as long as
  // the old walk home took, so the Company's pace (and the guild's gold) stays what it was before it camped (iq-m5-013)
  const campH = REST[g.charter.care || 'Balanced'] + CAMP_TUNE.k * legHours(g, pathBetween(site.id, 'hall', g));
  const resc = R.rescueHours || 0; R.rescueHours = 0;      // the hours before the bearers found them (sim/guild.js rescue)
  // in by a city's own way (SF1): it comes up into the city again and rests there, not at a camp by the old mouths
  const up = T.door && placeById(T.door) ? T.door : null; delete T.door;
  Object.assign(T, {phase: 'home', place: up || site.id, campAt: g.clock, readyAt: g.clock + (campH*(1 - relicPower(g, 'rest')) + resc)*HOUR, why: up ? `comes up into ${placeById(up).name} from ${site.name.replace(/^The /, 'the ')} and rests` : `camps at ${site.name}`, events: [], mods: {}});
  if (up){ T.arrived = g.clock; T.upFrom = site.id; }      // (the city's talk of it: sim/talkbank.js city_way)
  delete T.smithGo; delete T.smith; delete T.gearWait;
  if (T.joint){ const q = ((R.rivals || {}).list || []).find(z => z.id === T.jointWith); if (q && q.trip && q.trip.joint === T.joint) jointDone(g, q, site.name, !!((R.sites[site.id] || {}).wonAt === g.clock)); delete T.joint; delete T.jointWith; }      // (a joint run settled without a meeting, as time away settles it: still shared)
  { const st = R.sites[site.id]; giantAfter(g, T, site, !!(st && st.wonAt === g.clock)); }      // something greater beyond the lair, now and then (sim/beasts.js, iq-m5-277)
  wearHour(g);      // the camp's mending pace from now (the contract's end reckoned it at the dungeon's slow pace; iq-m5-092)
  cultDue(g);      // what the Cult had set for the days spent inside (sim/changes.js)
  // worked near the forward camp (14 Dec, the user: "always favour going to the FC to do whatever and also unload"): no long
  // rest by the dungeon's mouth; the Company packs up and goes back to the camp to rest, mend, be tended and unload, when the
  // Steward's next call would be the camp or another contract (a pick of yours, a quest elsewhere, a feast are not put off)
  { const K = theCamp(g); if (K && FC_TUNE.favour !== false && !up && !resc && !nextStop(g) && nearCamp(g, K, site.id)){ const sn = stewardNext(g, T.place, true);
      if (sn && (sn.place == null || sn.place === K.id)){ T.toCamp = true; T.readyAt = g.clock + FC_TUNE.pack*HOUR; T.why = `packs up at ${site.name.replace(/^The /, 'the ')} to go back to the forward camp`; } } }
  // a very hard fight: the Steward may break camp for a smith close by (sim/wear.js smithDetour, iq-m5-069), when going
  // there and resting and mending there is quicker than the camp; decided now, said on the realm card and in the feed
  if (!nextStop(g) && !resc && !T.toCamp && wornEnough(g, T.party, g.clock)){ const sn = stewardNext(g, T.place, true);      /* (going back to the camp: its smith mends) */
    if (sn && sn.smith){ T.smithGo = Object.assign({from: T.place, at: g.clock}, sn.smith); T.readyAt = g.clock; T.why = `breaks camp at ${site.name.replace(/^The /, 'the ')} for ${sn.smith.by}`; } }
}
/* set the Company on the road to a stop: party walks, carry are the wounded travelling with it */
function moveTo(g, place, dest, party, carry, stand, why, asked, mend, noSight, sight){
  const R = g.realm, path = withNights(groomed(g, place, sight ? sightPath(g, place, sight, dest) : pathBetween(place, dest, g)), hourOfDay(g)), hours = legHours(g, path), events = roadEvents(g, {id: dest, name: placeName(dest)}, 'out', party, path);
  if (!noSight) addSight(events, sightOnWay(g, path, party, {pick: asked, mend, carry, to: placeName(dest), send: sight || null}));      // a sight on the way (sim/sights.js): never on your pick's way, to the healers or a smith
  if (!noSight) folkOnWay(g, events, {id: dest, name: placeName(dest)}, party, path, {mend, carry});
  let end = g.clock + hours*HOUR; for (const e of events) end += (e.detour || 0)*HOUR + (e.halt || 0);
  pinRides(fitScenes(events, end - g.clock), end - g.clock, path.legs);
  if (place === 'hall') noteLeft(g);
  R.trip = {phase: 'out', kind: 'move', from: place, dest, party, carry: carry || [], stand: stand || {}, start: g.clock, end, events, mods: {}, path, legs: path.legs || null, why: why || (asked ? 'your pick' : null)};
  if (sight) R.trip.sight = sight;
  if (mend) R.trip.mend = true;      // to the healers: the stay there is the rest and the mending, no more
  payFare(g, path);
  R.feed.push({day: dayNo(g), text: `The Company sets out for ${goName(dest, sight)}${howGo(path)}${why ? `: ${why}` : asked ? ', as you asked' : ''}.`});
}
/* the warband's ride on a rival's hall (iq-m5-276, sim/warband.js launchRaid): the Company on the road to the hall's edge
   with nothing befalling it on the way (it keeps off the roads' business), then camped there until the raid is over and
   rested; the player's pick waits for it (reroute leaves it be) */
export function raidMove(g, place, dest, party, carry, stand, why, rivalId, raidEnd){
  const R = g.realm; R.next = null; moveTo(g, place, dest, party, carry, stand, why, false);
  const T = R.trip; T.events = []; T.raid = rivalId; T.raidEnd = raidEnd;
  T.end = g.clock + legHours(g, T.path)*HOUR; return T;
}
/* the nearest place that can heal the wounded (the hall, or a town with a temple), when getting there and being tended
   is quicker than waiting where they are; else null */
/* one of the Company out on a run and those left, the wounded with them, not three with someone who heals and someone who
   tanks: by the user's F1 the Company waits where it stays (sim/finder.js canCarryOn) */
const shortOnRun = g => { const out = companyOutOnRun(g); if (!out.length) return false; const away = new Set(out.map(L => L.name));
  return !canCarryOn(g, fixCompany(g).members.filter(n => !away.has(n) && g.heroes[n])); };
export function mendTrip(g, place, hurt){
  const wait = Math.max(...hurt.map(n => ((g.heroes[n].injuredUntil || 0) - g.clock)/HOUR));
  let best = null;
  for (const p of ['hall', ...(theCamp(g) ? [theCamp(g).id] : []), ...templePlaces(g), ...chaptersOpen(g)]){ if (p === place) continue;      // a temple (or the chapel the guild built), the guild's chapter houses
    const h = legHours(g, pathBetween(place, p, g)), done = p === 'hall' ? Math.max(h, wait) : isCamp(p) ? h + Math.max(0, wait - h)*FC_TUNE.mend : chapterOpen(g, p) && !hasTemple(g, p) ? h + Math.max(0, wait - h)*chapterMend(g, p) : h + Math.max(0, wait - h)/2;
    if (!best || done < best.done) best = {place: p, done, h}; }
  if (placeById(place) && (hasTemple(g, place) || chapterOpen(g, place))) return null;      // already where the healers are
  if (isCamp(place) && campStands(g, place)) return null;                                 // the forward camp tends its wounded
  return best && best.done < wait - 2 ? best : null;
}
/* what happens on the road */
/* a road event happening part way along: the Events and Quest Engine settles it (sim/events.js) */
function roadEvent(g, T, e){ if (e.sight) return sightMet(g, T, e); if (e.wild){ const p = partyAt(g); if (p) noteWild(g, lineAt(p.p, p.f), e.wild, dayNo(g)); } fireRoad(g, T, e); wordDone(g, T, e); }      /* (e.wild: the trees a hard fight there broke, sim/treescars.js) */      // (a sight on the way: sim/sights.js)
const listNames = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || 'nobody';
function note(g, text){ g.notes = g.notes || []; g.notes.push({t: Date.now(), text}); if (g.notes.length > 20) g.notes.shift(); }

/* where the party is on the map now: [x, y, dx, dy] in map pixels, or null when it is at the hall or in a dungeon */
export function partyAt(g){
  const T = g.realm && g.realm.trip; if (!T || (T.phase !== 'out' && T.phase !== 'back')) return null;
  const p = T.path || tripPath(siteById(T.site)), ft = movedFrac(T, g.clock), at = legAt(T.legs, ft);
  return {f: at.l, p, back: T.phase === 'back' && !T.path, mode: T.waits ? 'camp' : at.mode};      // (camped at the mouth while it waits for a party: T.waits, sim/bring.js)  f: the share of the path's length reached; mode: on foot, by coach, boat or ship
}
export { startOf };
export { movedFrac };
/* the scene playing out on the Company's road right now, if any: {e, at} (at: clock seconds into it) */
export function sceneNow(g){      /* (a great beast's hunt is sim/beasts.js beastSceneNow) */
 const T = g.realm && g.realm.trip; if (!T || (T.phase !== 'out' && T.phase !== 'back')) return null;
  for (const e of T.events || []) if (e.scene && e.firedAt != null && g.clock - e.firedAt < (e.walk || 0) + e.scene.time + 2 && g.clock - e.firedAt >= (e.walk || 0)) return {e, at: g.clock - e.firedAt - (e.walk || 0)}; return null; }      /* (a sight's scene begins once they have walked over to it) */

/* the fare for coaches, boats and ships on a planned path, paid on setting out */
function payFare(g, path){ const f = fareWithWrits(g, path); if (f > 0 && g.gold >= f){ spend(g, f, 'other'); } }      // a royal writ or a captain's passage waives its legs' fares (sim/pastimes.js)
/* how the Company goes, for the feed: by coach, by riverboat... (on foot says nothing) */
function howGo(path){ const nights = (path && path.legs || []).filter(L => L.mode === 'camp').length, ms = [...new Set((path && path.legs || []).map(L => L.mode).filter(m => m !== 'foot' && m !== 'camp'))]; return ms.length ? ` ${ms.map(modeName).join(', then ')}${path.fare ? ` (${path.fare} gold)` : ''}` : ''; }

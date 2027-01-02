/* Contracts the guild runs while you are away, past the one already under way, are resolved by a summary model rather
   than played tick by tick: a week of full combat would take a phone far too long to replay. The model uses the same
   inputs as a real run (each hero's level against the dungeon's, their gear against its power, their acumen, what they
   have learned of each boss, the Charter) and the same dice source, and it is calibrated against real runs
   (tools/awaycal.mjs). It returns a stand-in run that settle() takes exactly like a real one. */
import { formAwayK } from './pathforms.js';
import { RED } from './redrift.js';      // Red Rifts (sim/redrift.js)
import { fmAwayK } from './founders.js';      // the founders' moments, lightly (1 Dec)
import { mechAway } from './bossmech.js';
import { phaseAway } from './phases.js';
import { findK, HEAT_AWAY } from './heat.js';
import { STRESS } from './stress.js';
import { roomAway } from './roomread.js';      // lightning and frost where there is water, as in a watched fight
import { seats } from './classes.js';
import { fitGain, WX_FIT, BIG_PIECE } from './run.js';      // the card's numbers (iq-m5-170); a fitting's share of a weather's bite (iq-m5-216)
import { qdSummary } from './questdungeons.js';
import { rng, hashSeed } from './rng.js';
import { makeItem, gearFor, starterKit, SLOTS, canUse, score, slotFor } from './items.js';
import { powerAt, levelFactor, capRarity, GRADES, SPRAWL_BOSS, GRAND_BOSS, XPW, xpUnit, xpShare, xpNeed, MAX_LV } from './realm.js';
import { PERKS, pickPerk, traitsOf } from './people.js';
import { marksOf } from './ascension.js';
import { HIGH } from './highdungeons.js';
import { summaryMonsters } from './monsters.js';
import { TALE } from './tales.js';
import { rollGem } from './forge.js';
import { moveGems, takeGems } from './gemkeep.js';
import { BRANN, isEmber, linedOf } from './phoenixdown.js';      // the Rising read lightly (iq-m5-353)      // gems never lost (iq-m5-353)
import { MEET_AWAY } from './meet.js';
import { nightsIn, nightLen, DCAMP } from './dungeoncamp.js';
import { dropPiece } from './sets.js';
import { mwSwap, namedPiece } from './renownplay.js';      /* named epics and masterworks (iq-m5-353) */
import { SETS } from './setdata.js';
import { PT } from './parties.js';      /* parties together (iq-m5-330b) */
import { DEEP, deepMore, laidLarge } from './dungeon.js';      /* deeper dungeons (wishlist 1) */
/* the summary model's reading of the parties beside the Company: each of their weight lifts the odds this share of the way to a sure thing, never past the hunts' cap */
export const PT_AWAY = {k: .35, cap: .9};      // item sets (iq-m5-217)

/* each boss's moves, for reading what the party has learned of it */
export const MOVES = {gravecaller: ['bolt', 'adds', 'hands'], sentinel: ['sweep', 'charge', 'brand', 'bulwark', 'stomp'], warden: ['slam', 'prison', 'ward', 'rot']};
const KIT = {gravecaller: 'gravecaller', sentinel: 'sentinel', boss: 'warden'};
/* calibration (tools/awaycal.mjs): win odds against each boss are logistic in the party's strength and knowledge */
export const CAL = {
  /* refit in the balance pass (iq-m5-060) on 1,957 guardians of real contracts as the game builds them (built monsters,
     the site's master, weather, puzzles; MON=1 tools/awayfit.mjs 10 1..8 -4,0,4, always through the lair door) */
  pass: {'gravecaller:final': {a: 1.24, k: 1.01}, 'gravecaller:lt': {a: 8.28, k: 1.56}, 'sentinel:final': {a: 2.58, k: 2.2}, 'sentinel:lt': {a: 2.42, k: 1.41},
    'warden:final': {a: 1.96, k: 1.82}, 'warden:lt': {a: 2.42, k: 1.41}}, s: 2.07,      // (refit in iq-m5-227 for the battle AI's plan: MON=1 tools/awayfit.mjs 6 a grade, Grade VIII 3, gaps -4, 0, 4, 1,896 guardians; was s 2.61)
  /* what the grade's own halls add or take away, beyond the boss strength (grade III's lieutenants are where parties fall);
     fitted, then set so the summary's win rate sits within about 8 points of real runs over 60 or more contracts a grade */
  go: [0, -.16, -.15, -.86, .51, .77, .49, 2.13, 1.94, 1.94, 1.94],      // (IX and X as VIII, M6.5: rough on purpose)      // (iq-m5-227: set against real at-level wins, MON=1 tools/awaycal.mjs 12 a grade with tools/gradetest.mjs 24, the summary over 300 a grade)      // (iq-m5-077: raised for the longer dungeons, against real runs: MON=1 tools/awaycal.mjs)
  /* the party's make-up (iq-m5-066): a party without anyone who heals, or without anyone at the front, is weaker than its
     gear says (MON=1 tools/gradetest.mjs PARTY=...: measured against the founders' line-up, which keeps 0). Refit for the
     nine callings in iq-m5-116 on real contracts (16 a grade, Grades III and V, at level and three under): no healer
     (knight, ranger, mage, warlock) won 0 of 64, so -2 (the old guess of -.45 gave it 63 to 88%; now 0 to 6%); no one at
     the front (ranger, mage, cleric, bard) 12 of 16 against the model's 75%, kept; the old line-up (knight, ranger, mage,
     cleric) 15 of 16 and the founders 13 of 16, within the noise of each other */
  comp: {noHeal: -2, noFront: -.2, three: -.15},      // three: a Company of three (one of its own out on a Party Finder run, iq-m5-211): real contracts at Grades II to IV won 63 to 81% against 84% for four (MON=1 tools/gradetest.mjs 16 PARTY=...)
  floorSpan: 5.6*60, goldFloor: 1400, itemsFloor: 4.6, killsFloor: 60, deathOnLoss: .33,
  /* by grade, against real contracts as the game builds them (iq-m5-060, MON=1 tools/awaycal.mjs): a floor's time,
     finds and XP weight (kills and rooms) as multiples of the above; gold stays the model's own and a real run finds as
     much (GRADES[].gold, sim/realm.js) */
  /* iq-m5-077 (dungeons a floor or two longer, the unlock ladder's conditions, vaults and mythics): refit against real
     runs (MON=1 tools/awaycal.mjs 16 and 12 a grade, Grade VI from tools/gradetest.mjs): time, gold, items and XP weight
     by grade, so time away pays as a watched contract does */
  /* iq-m5-227 (the battle AI's plan): nudged where a floor's time or finds were off by more than an eighth against real
     runs (MON=1 tools/awaycal.mjs 12 a grade): Grade I's items, Grade II's time and finds up, Grade V's down, Grade VIII's finds down */
  grade: [null, {t: .8, gold: 1, items: .85, xw: .75}, {t: 1.06, gold: 1.25, items: 1.24, xw: .86}, {t: 1, gold: 1.41, items: 1.19, xw: .85}, {t: 1.03, gold: 1.42, items: 1.29, xw: .89},
    {t: .93, gold: 1.28, items: 1.22, xw: 1.13}, {t: 1.03, gold: 1.27, items: 1.3, xw: 1.04}, {t: 1.09, gold: 1.42, items: 1.6, xw: 1.12}, {t: 1.09, gold: 1.18, items: 1.36, xw: 1.23}]
};
const sig = x => 1 / (1 + Math.exp(-x));
/* a guardian's odds with the party that much stronger in the model's terms (CAL.s a unit of strength): the weather given back (iq-m5-216) */
const wxOdds = (p, ds) => { if (!ds) return p; const q = Math.min(.999, Math.max(.001, p)); return sig(Math.log(q/(1 - q)) + CAL.s*ds); };
/* a survey in the summary model (round 6, 31 Oct: surveys count while away), as a real run feels it: the first two traps of
   each floor marked (a little less time and wear, a little fresher for the guardian), and the Steward's read of the lair
   door 8% surer (sim/run.js) */
export const SURVEY_AWAY = {time: .97, fight: 1.03, bruise: .2, door: 1.08};
/* the weather below and what blunts it, in the summary model (iq-m5-216, the history audit: time away and watched play
   agree): a fen tonic carried into fog (sim/puhooks.js placesDepart, mods.tonic: sim/run.js gives back the fog's sight and
   range) and a local craft's fittings (sim/fitting.js; sim/run.js wxFit takes WX_FIT.soft of that weather's effect off
   its wearer). The model was fitted on real runs with their weather as it came, so it reads only what these take away,
   lightly: a weather's bite on a fight (bite, in the model's strength, from sim/run.js wxMods at full strength: frost's
   slowed feet, a flooded hall's wading and damped fire, the Cult's lift in the ash, the wet on a fire-caster's blows,
   drafts on arrows, fog's sight and reach) and on a floor's time (time: frost and flood slow the walking), by the share
   of the party that no longer feels it, at the visit's strength. A tonic clears all of the fog; a fitting blunts its share */
export const WX_AWAY = {bite: {frost: .02, flood: .04, ash: .03, drip: .02, draft: .04, fog: .05, mist: .025}, time: {frost: .03, flood: .05}, old: {rain: 'drip', snow: 'frost', wind: 'draft'}};
/* {fight, time}: what the tonic and the fittings give back on this visit's weather (0 and 1 with neither) */
export function wxAway(party, W, tonic){ const out = {fight: 0, time: 1}; if (!W || !W.k || W.k === 'clear' || !party.length) return out;
  const k = WX_AWAY.old[W.k] || W.k, sv = W.strength || 1, bite = (WX_AWAY.bite[k] || 0)*sv, slow = (WX_AWAY.time[k] || 0)*sv;
  if (tonic && (k === 'fog' || k === 'mist')){ out.fight = bite; return out; }
  const fitted = party.filter(h => SLOTS.some(sl => h.gear && h.gear[sl] && h.gear[sl].fit && h.gear[sl].fit.k === k)).length/party.length;
  if (fitted && WX_FIT.key[k]){ out.fight = WX_FIT.soft*bite*fitted; out.time = 1 - WX_FIT.soft*slow*fitted; }
  return out; }
/* the sprawl and its puzzles in the summary model (iq-m5-057), as real runs measure them (tools/gradetest.mjs, tools/awaycal.mjs):
   a floor takes about 3% longer (puzzles worked, side wings walked, the long way round), and now and then a stash holds a
   lead (the relic odds, sim/relics.js); its own random stream, so nothing else the model draws moves */
export const PZ_AWAY = {time: 1.03, lead: .1, solved: .8};
/* a larger dungeon for a Company of five or six (sim/trip.js bigOf, iq-m5-093): each step a fifth more on every floor, as the
   real floors measure it (tools/gradetest.mjs BIG=1|2: rooms, kills, finds and time) */
export const BIG_AWAY = .2;
/* deeper dungeons (DUNGEON_GEN 5, wishlist 1; sim/dungeon.js DEEP): a floor holds the deeper share of foes, each paying its
   share of the usual total, so XP, gold and finds as before (the summary counts its kills as the usual for them); the floor
   takes longer by its grade, as real floors measure it against today's (tools/deepcal.mjs, 56 contracts at Grades II to VI, 21
   Dec: about the same at II and III, x1.05 to 1.1 at IV and V, x1.15 to 1.2 at VI; time a floor reached and a won contract's) */
export const DEEP_AWAY = {time: g => 1 + .035*Math.max(0, (g || 1) - 2)};
/* the large dungeons truly large (DUNGEON_GEN 7; sim/dungeon.js LARGE): the same pay over a floor half as large again and
   more, so only its time grows, as real floors measure it waking against today's (26 Dec: x1.64 at Grade II, x1.38 at IV,
   x1.5 at VI) */
export const LARGE_AWAY = {time: 1.5};
const deepAway = opts => (opts.gen || 1) >= DEEP.gen && opts.where && !opts.where.band ? deepMore(opts) : 1;
/* a grand dungeon (sim/trip.js grandOf, iq-m5-126): larger floors with more and bigger rooms, set pieces and wider ways;
   this much more on every floor by its step (grand, the grandest), as the real floors measure it against GRAND=0
   (MON=1 SITES=great tools/gradetest.mjs, four: a floor's time x1.26 at Grade IV, x1.26 at VI and x1.28 at VII; the
   grandest's extra floor is in opts.floors) */
export const GRAND_AWAY = [0, .26, .27];
/* nights inside a long dungeon (iq-m5-130, sim/dungeoncamp.js): a contract's waking hours hold this many, each a night's
   rest long; grace and span as real contracts measure them (tools/nightcamp130.mjs: the camp is made a little after a
   day's waking hours, and a party within sight of the end presses on); a night's mood as the nights average */
export const NIGHT_AWAY = {grace: 0, span: 1.03, mood: .01};
/* the guardians on a sprawling contract are a little lighter (SPRAWL_BOSS, sim/realm.js), and a site's own master sets the
   strength of every guardian in its halls (run.bossF): the summary model reads both on every floor (iq-m5-060) */

/* how strong this party is for this dungeon: 0 is an at-level party in plain gear; each 0.1 is about 10% stronger */
/* (formAwayK: a hero in their path's higher form a little stronger, iq-m5-319, sim/pathforms.js) */
/* the Rising read lightly (iq-m5-353): Brann's Ember is one more life, once a contract; a lining a sliver against fire */
export const PHX_AWAY = {rise: .18, line: .02};
const phxAway = h => (h.name === BRANN && h.ally == null && (((h.gear || {}).weapon || {}).sockets || []).some(isEmber) ? PHX_AWAY.rise : 0) + (linedOf(h) ? PHX_AWAY.line : 0);
export function strength(party, level){
  let s = 0; const P = powerAt(level)*.82;
  for (const h of party){ const lf = levelFactor(h.lv || 1, level), m = (gearFor(h, 'dmg') + gearFor(h, 'tough'))/2 / P; s += Math.log(lf*lf*Math.max(.2, m)) / 2 + formAwayK(h) + fmAwayK(h) + phxAway(h) + ((h.acumen || .65) - .65)*1.2 - ((h.stress || 0) >= STRESS.away.edge ? STRESS.away.strength : 0); }      // (a hero at the edge of stress a little weaker, lightly: sim/stress.js)
  const seat = seats(party.map(h => h.cls));
  return s / Math.max(1, party.length) + (seat.healer ? 0 : CAL.comp.noHeal) + (seat.front ? 0 : CAL.comp.noFront) + (party.three ? CAL.comp.three : 0);
}
/* how much the party knows of a boss, 0 to 1 */
export function knowledge(party, know, kit){
  const ms = MOVES[kit] || []; let s = 0, n = 0;
  for (const h of party) for (const m of ms){ s += Math.min(3, (know || {})[h.name + '.' + m] || 0) / 3; n++; }
  return n ? s / n : 0;
}

/* the odds of beating a floor's guardian, as the summary model and the Steward at the lair door read them */
export const bossKit = name => KIT[name] || name;
/* the depth of a floor as the fit reads it (iq-m5-077: dungeons got more floors; the fit was made on the old counts, so a
   floor's depth is read on that old scale: the last floor of a seven-floor dungeon is as deep as the last of five was) */
export const OLD_FLOORS = [1, 1, 2, 3, 3, 4, 4, 5, 5, 5, 5];
export const FOE_AWAY = .6;      /* how much a floor's odds fall for each part of a grade's foeK past 1 (rough on purpose) */
export const fitDepth = (floor, grade, floors) => { const n = floors || (GRADES[grade] || GRADES[8]).floors, o = OLD_FLOORS[grade] || 5; return n > 1 ? floor*(o - 1)/(n - 1) : 0; };
export function bossOdds(party, level, know, kit, floor0, grade, last, k, floors){
  const floor = fitDepth(floor0, grade, floors), G = GRADES[grade] || GRADES[8], S = strength(party, level), K = knowledge(party, know, kit), c = CAL.pass[kit + (last ? ':final' : ':lt')] || CAL.pass['warden:final'];
  return sig(c.a + CAL.s*S + c.k*K*2 + (CAL.go[grade] || 0) - .12*floor - .9*Math.max(0, floor - 2) + Math.log(1 / ((G.bossF || 1)*(k || 1)))*1.5);   // deep floors wear a party down
}
/* the Steward's call at a Deathmark lair door: its read of the odds (a little off, it is a judgement) against the
   Charter's bar. Bold goes in on long odds, Careful wants better than even. */
export const DOOR_BAR = {Bold: .22, Steady: .33, Careful: .48};
export function doorCall(odds, temperament, r){
  const read = Math.max(.01, Math.min(.99, odds + (r() - .5)*.16)), bar = DOOR_BAR[temperament] || DOOR_BAR.Steady;
  return {read, bar, back: read < bar, word: read < .3 ? 'poor' : read < .5 ? 'uncertain' : read < .7 ? 'fair' : 'good'};
}
/* the chance a party gets out of a Deathmark arena once it turns: cornered, the boss in the way, the slowest pinned */
export const fallbackChance = (temperament, n, o) => { o = o || {};
  let p = .5 + ({Bold: -.05, Steady: 0, Careful: .1})[temperament || 'Steady'] + (o.quick ? .12 : 0) - (o.blocked ? .25 : 0) - (o.pinned ? .15 : 0) - .06*Math.max(0, (o.carry || 1) - 1);
  return Math.max(.1, Math.min(.85, p)); };
/* play a contract out by the summary model. gs is startOf() for the party; opts are the contract's (contractOpts) */
/* the guild's own squads' share of what the parties beside the Company take (sim/bring.js) */
const ownShare = (allies, cut, all) => { const O = {}; for (const A of allies) if (A.squad != null) O[A.squad] = Math.round(cut*A.heroes.length/all); return O; };
export function resolveContract(gs, opts, seed, know){
  if (opts.red) opts = Object.assign({}, opts, {floors: opts.floors - RED.floors, grand: opts.red.grand0 || 0, red: null});      /* a Red Rift opens only in a run played out to be watched (the user's rule, 15 Dec: "what cannot be seen... doesnt exist"): told by the summary, the dungeon is as it always is, and no try is spent (sim/redrift.js) */
  const r = rng(hashSeed(seed, 'away')), G = GRADES[opts.grade], L = opts.level, CG = CAL.grade[opts.grade] || CAL.grade[8];
  const inKit = p => { const gh = gs.heroes[p.name] || {}, kit = starterKit(rng(hashSeed(seed, p.name)), p.cls, Math.min(p.lv, L));
    const gear = Object.assign({}, kit, JSON.parse(JSON.stringify(gh.gear || {}))); for (const sl of SLOTS) if (!gear[sl]) gear[sl] = kit[sl];
    return {name: p.name, cls: p.cls, lv: p.lv, xp: p.xp || 0, perks: (p.perks || []).slice(), marks: (p.marks || marksOf(gh)).slice(), acumen: p.acumen || .65, xk: p.xk || 1, traits: p.traits, gear, downed: false, dead: false, mood: gh.mood || 0, stress: gh.stress || 0}; };
  const party = gs.party.map(inKit), all = opts.learner ? party.concat(inKit(opts.learner)) : party;      /* (a green hero along to learn, sim/learner.js: learns and is fitted as the rest, and changes no odds) */
  party.three = party.length === 3 && !gs.squad;      // (the Company as three: CAL.comp.three; a squad is its own kind)
  const items = [], haul = [], stats = {caches: 0, searches: 0, nat20: 0, flawless: 0, elites: 0, lts: 0, boss: 0, rooms: 0, xp: 0, levels: 0};
  let setGot = null, gold = 0, slain = 0, t = 0, won = false, floor = 0, w = 0, met = [], doorBack = false, fellBack = false;
  const wxA = wxAway(party, opts.weather, !!((gs.mods && gs.mods.tonic) || (opts.guild && opts.guild.mods && opts.guild.mods.tonic)));      // a fen tonic in the fog, the fittings against the weather below (iq-m5-216)
  wxA.fight += roomAway(gs.party.map(p => Object.assign({}, gs.heroes[p.name], {cls: p.cls, lv: p.lv})), opts, opts.guild);
  const AW = opts.allies && opts.allies.length ? opts.allies.reduce((w, A, i) => w + ((A.heroes || []).length/4)*Math.pow(PT.dim, i + 1), 0) : 0;      /* (sim/parties.js, iq-m5-330b) */
  const gs2 = powerAt(L) / 720, sv = !!opts.survey, BIGK = 1 + BIG_AWAY*(opts.big || 0) + (GRAND_AWAY[opts.grand || 0] || 0), DK = deepAway(opts), DKT = (DK > 1 ? DEEP_AWAY.time(opts.grade) : 1)*(laidLarge(opts) ? LARGE_AWAY.time : 1);      // (a larger dungeon for a Company of five or six: more rooms, more to fight and find, longer; iq-m5-093)      // a cartographer's survey (sim/scholars.js; round 6): the first traps of each floor known, the lair read surer
  const HN = opts.heat && opts.heat.n || 0, HK = {find: findK(HN)*((GRADES[opts.grade] || {}).find || 1), fight: Math.pow(HEAT_AWAY.fight, HN)};      // the Heat dial (sim/heat.js, iq-m5-203): finer finds, a harder fight on every floor
  const earn = wt => { w += wt; stats.xp += wt; const u = xpUnit(L)*(opts.where && opts.where.wits ? HIGH.xp : 1);
    for (const h of all){ if (h.dead) continue; h.xp += wt*u*((G || {}).xpK || 1)*h.xk*(h.downed ? .6 : 1)*xpShare(h.lv, L, gs.best);
      while (h.lv < MAX_LV && h.xp >= xpNeed(h.lv)){ h.xp -= xpNeed(h.lv); h.lv++; stats.levels++; if (h.lv % 10 === 0) h.perks.push(pickPerk(h, h.lv)); } } };
  let sure = 1; const went = gs.sure ? party.map(h => Object.assign({}, h, {gear: Object.assign({}, h.gear)})) : party;      /* (gs.sure, sim/nightorders.js: what comes of it is weighed, not drawn: each guardian wears at the same measure, and they are turned back where it runs out; weighed in the gear they set out in, not what they pick up on the way) */
  for (floor = 0; floor < opts.floors; floor++){
    const last = floor === opts.floors - 1, kind = last ? opts.finalBoss : (opts.lts || [])[floor] || (floor ? 'sentinel' : 'gravecaller'), kit = KIT[kind] || kind;
    // the floor itself: kills, rooms, loot, gold, and a little wear
    const fd = fitDepth(floor, opts.grade, opts.floors), kills = Math.round(CAL.killsFloor*(.8 + r()*.4)*(1 + .15*fd)*BIGK); slain += DK > 1 ? Math.round(kills*DK) : kills; stats.elites += Math.round(kills*.08);      // (depth on the fit's old scale, iq-m5-077)
    earn((kills*XPW.kill + kills*.08*(XPW.elite - XPW.kill) + 10*XPW.room)*CG.xw); stats.rooms += 10;
    gold += Math.round(CAL.goldFloor*CG.gold*(1 + .3*fd)*gs2*(.8 + r()*.4)*BIGK);
    const n = Math.max(0, Math.round(CAL.itemsFloor*CG.items*(.7 + r()*.6)*BIGK));
    for (let i = 0; i < n; i++){ const roll = r()/HK.find, rar = capRarity(opts.grade, roll < .01 ? 'leg' : roll < .025 ? 'exa' : roll < .07 ? 'epi' : roll < .3 ? 'rar' : roll < .7 ? 'unc' : 'com'); const it = makeItem(r, L, floor, rar); upgrade(all, it, items, haul); }
    if (r() < .35){ stats.caches++; earn(XPW.cache); }
    // the guardian of the floor: a lieutenant, or the final boss
    met.push(kit);
    const BF = opts.bosses && opts.bosses.final && opts.bosses.final.kind === opts.finalBoss ? opts.bosses.final : null;      // the site's own master (sim/monsters.js), at its measured strength: it sets every guardian's in its halls, as in a real run
    const pWin = Math.min(.99, wxOdds(bossOdds(went, L, know, kit, floor, opts.grade, last, (BF ? BF.k || 1 : 1)*(opts.where ? SPRAWL_BOSS : 1)*(GRAND_BOSS[opts.grand || 0] || 1)*(opts.where && opts.where.wits ? HIGH.read : 1), opts.floors), wxA.fight)*Math.pow(.88, opts.remember || 0)*(sv ? SURVEY_AWAY.fight : 1)*(opts.tale && opts.tale.kind === 'hold' && opts.tale.truth !== 'told' ? TALE.away[opts.tale.truth] : 1)*(last ? HK.fight : 1)*(last && BF ? mechAway(opts.grade, !!BF.aura)*phaseAway(opts.grade, !!BF.aura) : 1)*(!last && G && G.foeK ? 1 - (G.foeK - 1)*FOE_AWAY : 1));      /* (the top grades' harder floors, 30 Nov) */      // a master's ways by grade (sim/bossmech.js, iq-m5-226)      // (a garrison's tale, true or not: sim/tales.js, iq-m5-188)      // a boss that saw them off before is ready for them
    const pWinB = gs.sideK ? Math.min(.99, pWin + gs.sideK) : pWin, pWinC0 = gs.captK ? Math.min(.99, pWinB + Math.min(gs.captK, gs.captK*(1 - pWinB)*2)) : pWinB,      /* (a squad fights as one: a small plain edge, sim/squads.js SQ_SIDE) */ pWinC = AW ? Math.min(Math.max(pWinC0, PT_AWAY.cap), pWinC0 + (1 - pWinC0)*PT_AWAY.k*AW) : pWinC0;      /* (parties beside the Company: their help, each less than the last, iq-m5-330b) */      /* (a squad's captain: a few points better, at most about five, sim/muster.js CAPT, iq-m5-324b) */
    // the lair door of a Deathmark battle: the Steward weighs the odds against the Charter's bar (round 3, 28 Oct)
    if (last && opts.deathmark){ const call = doorCall(Math.min(.99, pWin*(sv ? SURVEY_AWAY.door : 1)*(opts.tale && opts.tale.spot && opts.tale.truth === 'worse' ? TALE.door : 1)), opts.temperament, gs.sure ? () => .5 : rng(hashSeed(seed, 'door')));      // (as sim/run.js: a surveyed lair is read surer)
      if (opts.graid && opts.graid.shut) call.back = true;      // (a guild raid's heart left shut, sim/guildraid.js)
      if (call.back){ doorBack = true; learn(party, know, kit, .5); t += CAL.floorSpan*.2; break; } }
    t += CAL.floorSpan*CG.t*(1 + .1*fd)*(.85 + r()*.3)*(sv ? SURVEY_AWAY.time : 1)*(opts.where ? PZ_AWAY.time : 1)*BIGK*DKT*wxA.time;      // (and the weather's slowing blunted, iq-m5-216)      // (marked traps cost less time; a contract's puzzles more)
    if (opts.where){ const n = opts.grade <= 1 ? 1 : 2; stats.puzzles = (stats.puzzles || 0) + n; stats.solved = (stats.solved || 0) + Math.round(n*PZ_AWAY.solved*10)/10; }
    learn(party, know, kit);
    const cut = r(); if (gs.sure) sure *= pWinC;
    if (gs.sure ? sure >= gs.sure : cut < pWinC){
      earn(last ? XPW.boss : XPW.lt); if (last){ stats.boss++; } else stats.lts++;
      gold += Math.round((last ? 900 : 300 + 150*fd)*gs2*CG.gold);
      let it = makeItem(r, L, floor, capRarity(opts.grade, last ? 'anc' : (q => q < .3 ? 'leg' : q < .5 ? 'exa' : 'epi')(r())), null, opts.region); if (opts.region && it.rar === 'epi') it = mwSwap(it, opts.region, opts.grade, opts.mwHeld, seed + floor);      /* (the region's uniques and masterworks, iq-m5-353) */
      const ep = last && opts.setDrop && SETS[opts.setDrop.set] && SETS[opts.setDrop.set].rar === 'epi', np = last && !ep && opts.named ? namedPiece(opts.named, seed, L, floor, party) : null;      /* an epic set's piece or the master's named piece in its find's place, as in a watched contract */
      if (!ep) upgrade(all, np || it, items, haul);
      if (!last) earn(XPW.floor);
      else { won = true; earn(XPW.floor + XPW.win); if (opts.setDrop){ const sp = dropPiece(opts.setDrop, seed, L, floor); upgrade(all, sp, items, haul); setGot = opts.setDrop.set; } }      // a set piece beside the master's hoard (iq-m5-217, sim/sets.js), as in a watched contract
      // even a win leaves someone bruised now and then
      if (r() < (sv ? SURVEY_AWAY.bruise : .25)){ const h = r.pick(party); h.downed = true; }
      if (!last) for (const h of party) h.downed = false;      // the healer lifts them back up between floors
    } else {
      // routed: some go down; in a Deathmark arena, those who fall there are lost
      t -= CAL.floorSpan*.4;
      const downs = Math.max(1, (last ? 2 + Math.floor(r()*3) : 1 + Math.floor(r()*3)) - (gs.captK ? 1 : 0));      // (a captain gets more of them out on their feet, iq-m5-324b)
      // in a Deathmark arena the party tries to fall back when it turns; it does not always get out (the user, 28 Oct)
      const fr = rng(hashSeed(seed, 'fallback')), cutB = fr(), fb = last && opts.deathmark && (gs.sure ? .5 : cutB) <= fallbackChance(opts.temperament, party.length);
      const n = fb ? 1 + Math.floor(fr()*2) : downs;
      for (const h of r.shuffle(party.slice()).slice(0, n)){ h.downed = true; if (last && opts.deathmark && r() < CAL.deathOnLoss) h.grave = true; }      // a Deathmark fall: gravely wounded, never killed (round 3)
      if (fb) fellBack = true;
      break;
    }
  }
  if (opts.where && rng(hashSeed(seed, 'puzzles'))() < PZ_AWAY.lead*floor) stats.leads = 1;      // a lead in a stash, about one contract in ten a floor's depth
  // falling back costs: part of the haul is dropped on the way out
  const gemsBack = [];
  if (fellBack){ gold = Math.round(gold*(gs.captK ? .88 : .8)); const lose = Math.floor(items.length*(gs.captK ? .15 : .25)), drop = items.filter(q => !BIG_PIECE(q)); for (let i = 0; i < lose && drop.length; i++){ const it = drop.splice(Math.floor(r()*drop.length), 1)[0]; items.splice(items.indexOf(it), 1); const q = takeGems(it); if (q.length) gemsBack.push(...q); } }      /* a dropped piece's gems kept (iq-m5-353) */
  if (opts.meet && !opts.meet.late) gold = Math.round(gold*MEET_AWAY.gold);      // others working the same halls take their share of what lies about (the expected effect of a played contract's, sim/meet.js, iq-m5-110)
  const floorsDone = Math.min(opts.floors, floor + 1);
  // the nights they made camp inside (sim/dungeoncamp.js): the hours of rest are part of the contract, as when watched
  const nights = opts.level ? nightsIn(t, NIGHT_AWAY) : 0; if (nights){ t += nights*nightLen(); for (const h of party) h.mood = Math.max(-1, Math.min(1, h.mood + nights*NIGHT_AWAY.mood)); }
  for (const h of all) h.mood = Math.max(-1, Math.min(1, h.mood + (won ? .35 : -.3)));
  const goldAll = gold, AH = opts.allies ? opts.allies.reduce((a, A) => a + (A.heroes || []).length, 0) : 0; if (AH) gold = Math.round(gold*(1 - Math.min(PT.cutMax, AH/(AH + party.length))));      /* (the haul by heads) */
  const result = {...(gs.sure ? {sure} : {}), setGot, won, floors: floorsDone, slain, gold, items: items.slice(), upgrades: 0, time: Math.max(60, t),
    fallen: party.filter(h => h.dead).map(h => h.name), injured: party.filter(h => h.downed && !h.dead).map(h => h.name), grave: party.filter(h => h.grave).map(h => h.name),
    stats, grow: Object.fromEntries(all.map(h => [h.name, {lv: h.lv, xp: Math.round(h.xp), perks: h.perks.slice()}])),
    moods: Object.fromEntries(all.map(h => [h.name, Math.round(h.mood*100)/100])), allies: opts.allies ? opts.allies.map(A => ({id: A.id, name: A.name, n: (A.heroes || []).length, joint: !!A.joint})) : undefined, squadGold: AH ? ownShare(opts.allies, goldAll - gold, AH) : undefined, memory: won ? [{text: `when we cleared ${opts.name}`}] : [{text: `the retreat from ${opts.name}`}], summary: true, doorBack, fellBack, noFault: !!(doorBack && opts.graid && opts.graid.shut), remember: fellBack, nights: nights ? {n: nights} : undefined};
  // gems from Grade III, about one a floor in three
  if (opts.monsters && opts.grade >= 3){ const gr = rng(hashSeed(seed, 'gems')); result.gems = []; for (let f = 0; f < floorsDone; f++) if (gr() < .35) result.gems.push(rollGem(gr, opts.grade)); }
  if (gemsBack.length) result.gemsBack = gemsBack;      /* gems out of dropped pieces come home (iq-m5-353) */
  if (opts.monsters) result.monsters = summaryMonsters(opts.monsters, won, seed, opts.monsters.champ, party.filter(h => h.downed || h.dead).map(h => h.name), slain);
  { const BF = opts.bosses && opts.bosses.final; if (BF && BF.kind === opts.finalBoss) result.boss = {site: BF.site, slain: won}; }      // the Bestiary records the master
  if (opts.quest){ result.quest = qdSummary(opts.quest, won, seed); if (opts.quest.kind !== 'lair') result.time += 30; }      // a quest dungeon's aim (sim/questdungeons.js): a captive freed, an escort's work, a cache searched
  return {seed, site: opts.site, name: opts.name, level: L, grade: opts.grade, t: result.time, heroes: all, items, haul, result, guildStart: gs, summary: true, met, allies: result.allies};
}
/* a found item goes on whoever it suits best, as the party does in a real run; the rest is carried home */
function upgrade(party, it, items, haul){
  let best = null; for (const h of party){ if (!canUse(h.cls, it, h.lv)) continue; const sl = slotFor(h, it), F = fitGain(h, it, sl), up = F.gain; if (up > 0 && !F.down && (F.ok || !(h.gear[sl] || {}).pinned) && (!best || up > best.up)) best = {h, sl, up, card: F.card, cm: F.cm}; }      // (never a piece whose card's number falls, the owner, 14 Dec)      // (by the card's numbers, as the party does in a real run, iq-m5-170)
  if (best){ const old = best.h.gear[best.sl]; best.h.gear[best.sl] = it; if (old){ moveGems(old, it, true); items.push(old); } if (haul) haul.push({it, who: best.h.name, slot: best.sl, old: old || null, up: best.card, main: best.cm}); } else items.push(it);      // (THE HAUL's record, sim/haul.js)
}
/* meeting a boss teaches the party a little of every move, as a real fight does */
function learn(party, know, kit, f = 1){
  if (!know) return; know[kit] = (know[kit] || 0) + 1;
  for (const h of party) for (const m of MOVES[kit] || []){ const k = h.name + '.' + m; know[k] = Math.min(3, (know[k] || 0) + .35*f); }
}

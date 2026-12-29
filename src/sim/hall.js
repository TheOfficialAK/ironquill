/* The guild hall between contracts: the in-game clock, rooms and building projects, the roster at home, the tavern's
   recruits, and who the Steward sends on the next contract. Nothing here runs inside a contract, so replays stay exact. */
import { wrecked, roomT, lowK } from './wreck.js';      // a room monsters have wrecked gives nothing till the masons mend it (24 Dec)
import { anyCls, lacking, fillCls, fills, isFront, isHealer } from './classes.js';
import { homeLift } from './colours.js';      /* the Quarter's decor lifts the mood at home a little (L1A, iq-m5-345) */
import { dateWord } from './calendar.js';
import { starterKit } from './items.js';
import { rng, hashSeed } from './rng.js';
import { TRAITS, hasTrait, GRANTED } from './people.js';
import { nightHands, NIGHT_HANDS } from './muster.js';
import { wingOn, WING_TUNE } from './wings.js';      // the hall of heroes and the bathhouse (Treasury II, H1)
import { MAX_LV, xpNeed, perLevel, gainXp, powerAt, roman, mapReach, GRADES } from './realm.js';
import { forgeTick } from './forge.js';
import { heroName, namesInUse } from './names.js';
import { hasPerk } from './houses.js';
import { the, The } from './words.js';
import { spend } from './ledger.js';
import { hhFx } from './household.js';
import { wayK, wayTrain, waysTick } from './roomways.js';      /* a room given over to one of its two paths (29 Dec) */
import { touchK } from './touches.js';      // a room's finishing touches (the owner, 12 Dec; sim/touches.js)

/* one in-game day is 30 minutes of simulation time, which is 20 minutes of play at 1x (the game runs 1.5x) */
export const DAY = 1800;
export const dayOf = g => Math.floor((g.clock || 0) / DAY) + 1;
export function clockText(g){ const s = (g.clock || 0) % DAY, hh = Math.floor(s / DAY * 24); return `${dateWord(dayOf(g)).toUpperCase()}  ·  ${String(hh).padStart(2, '0')}:00`; }

/* ---------------------------------------------------------------- rooms
   tiers 0 (not built) to 3. cost: [gold, {materials}, days] to reach each tier. */
const M = (scrap, dust, essence, ember) => ({scrap, dust, essence, ember});
export const ROOMS = {
  barracks: {name: 'Barracks', what: 'Beds for heroes', eff: t => `Room for ${BEDS.barracks[t]} heroes`, cost: [[500, M(10, 0, 0, 0), 2], [1400, M(20, 6, 0, 0), 4], [3200, M(30, 12, 4, 0), 8], [6000, M(40, 16, 5, 1), 10], [12000, M(54, 22, 8, 2), 12]]},
  tavern: {name: 'Tavern', what: 'Recruits and a warm fire', eff: t => t ? `${tavernFx(t).n} recruits on offer${tavernFx(t).seasoned ? ', one of them seasoned' : ''}, new faces every ${tavernFx(t).every} days; resting heroes cheer up faster` : 'No recruits yet', cost: [[400, M(8, 0, 0, 0), 2], [1200, M(16, 4, 0, 0), 4], [3000, M(24, 10, 3, 0), 7]]},
  infirmary: {name: 'Infirmary', what: 'Wounds mend here', eff: t => `Wounded heroes recover in ${MEND[t] === 1 ? 'a day' : Math.round(MEND[t]*24) + ' hours'}`, cost: [[600, M(6, 4, 0, 0), 3], [1600, M(12, 10, 2, 0), 5], [3600, M(20, 16, 6, 1), 8]]},
  yard: {name: 'Training yard', what: 'Heroes at home sharpen up', eff: t => t ? `Heroes training at home gain acumen (+0.01 every ${(n => n >= 2 ? Math.round(n) : Math.round(n*10)/10)(.01/yardFx(t).acu)} days) and ${Math.round(yardFx(t).xp*100)}% of a contract's XP a day` : 'Heroes at home only rest', cost: [[700, M(14, 0, 0, 0), 3], [1800, M(24, 6, 0, 0), 5], [4000, M(36, 12, 4, 0), 9]]},
  archive: {name: 'Archive', what: 'Notes on every boss', eff: t => t ? `Heroes at home learn ${Math.round(archiveShare(t)*100)}% of what the party learned of each boss` : 'Lessons stay with the heroes who were there', cost: [[800, M(4, 8, 0, 0), 3], [2000, M(8, 16, 3, 0), 6], [4400, M(12, 24, 8, 1), 9]]},
  forge: {name: 'Forge', what: 'Salvage and crafting', eff: t => t ? `Salvage gives ${Math.round(forgeFx(t).salv*100)}% more materials. ${['', 'Temper gear and fuse gems', 'Also reforge and cut sockets', 'Also forge new pieces', 'A second hearth works two orders at once', 'Two orders at once, each 15% quicker with the trip hammer'][t]}` : 'Plain salvage only', cost: [[700, M(16, 2, 0, 0), 3], [1900, M(28, 8, 2, 0), 5], [4200, M(40, 14, 6, 2), 9]]},
  armoury: {name: 'Armoury', what: 'Racks and stands for the guild\'s gear, beside the forge', eff: t => t ? `Gear is mended at the hall ${Math.round(TIER_FX.armoury.mend[t]*100)}% quicker (${Math.round(TIER_FX.armoury.mend[t]*ARMOURY.forge*100)}% with the Forge built beside it); the repairs bill is ${Math.round(TIER_FX.armoury.bill[t]*100)}% less` : 'Spare gear lies about in heaps',
    cost: [[800, M(18, 4, 0, 0), 3], [2100, M(30, 10, 3, 0), 5], [4400, M(42, 16, 6, 2), 9]]},
  chapel: {name: 'Chapel', what: 'Quiet, candles and calm', eff: t => t ? `Heroes resting at home recover mood ${chapelK(t)}x faster; low spirits steady before contracts, and stress eases faster` : 'No chapel', cost: [[600, M(6, 6, 0, 0), 3], [1500, M(10, 10, 3, 0), 5], [3400, M(14, 18, 6, 1), 8]]},
  vault: {name: 'Treasure room', what: 'The stash and the coffers', eff: t => t ? `${VAULT_LV[t]}: the stash holds ${STASH[t]} items, ${lockSlotsAt(t)} lock slots, a safe gold reserve. ${VAULT_DEF[t]}` : `A plain store room: the stash holds ${STASH[0]} items, ${lockSlotsAt(0)} lock slots, no safe reserve and nothing to slow a raider`,
    cost: [[900, M(20, 0, 0, 0), 3], [2200, M(30, 8, 2, 0), 6], [4800, M(44, 16, 6, 2), 10], [9600, M(60, 24, 10, 4), 12], [18000, M(80, 36, 16, 8), 14]]},
  maproom: {name: 'Map Room', what: 'Charts the realm', eff: t => `Sites up to Grade ${roman([2, 4, 6, 8, 8][t])} are charted` + (t >= 4 ? '; the War Room plans raids on rival halls: its scouts\' reports are wrong about one time in ten, not four' : ''), rank: 'F', rankTier: {4: 'C'},      // (tier IV: the War Room, iq-m5-276, the M6 design's addition 26; opens at rank C)
    cost: [[1500, M(12, 8, 0, 0), 4], [9000, M(30, 24, 6, 0), 7], [40000, M(60, 50, 20, 6), 10], [60000, M(70, 60, 24, 8), 12]]},
  trophy: {name: 'Trophy hall', what: 'Boss trophies on the walls', eff: t => (t ? `Each boss trophy lifts everyone's resting mood (${Math.round(TIER_FX.trophy[t]*100)}% each, up to 25%)` : 'Trophies gather dust in a corner') + `; ${2 + 2*t} relic podiums`, cost: [[800, M(10, 4, 0, 0), 3], [2000, M(16, 8, 2, 0), 5], [4400, M(24, 14, 6, 2), 9]]},
  // the lodgings (iq-m5-163, the guild growth's G1, signed off 7 Nov: "ok, all as proposed"): beds past the barracks, each
  // raised for gold once rank opens it (rank: the rank that opens it; rankTier: a tier that waits for a later rank)
  bunkhouse:    {name: 'Bunkhouse', what: 'A long timber-and-stone house of bunks', lodging: true, rank: 'D', eff: t => t ? `Room for ${BEDS.bunkhouse[t]} heroes` : 'Not raised yet', cost: [[2000, M(24, 6, 1, 0), 5], [4500, M(34, 10, 3, 0), 7], [9000, M(46, 16, 5, 1), 9]]},
  captains:     {name: 'Captains\' Row', what: 'A terrace of small houses for the guild\'s seasoned hands', lodging: true, rank: 'C', eff: t => t ? `Room for ${BEDS.captains[t]} heroes` : 'Not raised yet', cost: [[3000, M(28, 8, 2, 0), 6], [7000, M(40, 12, 4, 1), 8], [14000, M(54, 18, 6, 2), 10]]},
  longbarracks: {name: 'Long Barracks', what: 'Two storeys of coursed stone with a stair tower', lodging: true, rank: 'B', eff: t => t ? `Room for ${BEDS.longbarracks[t]} heroes` : 'Not raised yet', cost: [[5000, M(36, 10, 3, 1), 8], [11000, M(50, 16, 5, 2), 10], [22000, M(66, 24, 8, 3), 12]]},
  /* the Dormer House (the player, 12 Dec: "i meant reach to get MORE beds easier"): a tall house of beds under a dormered
     roof on the west lawn by the tavern, inside the estate's wall (sim/hallgrid.js DORMER), beds as cheap as any lodging's and
     open from rank D, so a growing roster finds its beds sooner: 12, 18, 24 at rank D, 30 at C, 36 at B */
  dormer:       {name: 'Dormer House', what: 'A tall stone house of bunks under a dormered roof, on the west lawn by the tavern', lodging: true, rank: 'D', rankTier: {4: 'C', 5: 'B'}, eff: t => t ? `Room for ${BEDS.dormer[t]} heroes` : 'Not raised yet',
    cost: [[3000, M(26, 8, 2, 0), 6], [6500, M(36, 12, 3, 0), 8], [12000, M(48, 16, 5, 1), 10], [22000, M(62, 22, 7, 2), 12], [36000, M(80, 30, 10, 4), 14]]},
  keep:         {name: 'Garrison Keep', what: 'A gate tower and hall over the guild\'s own gate', lodging: true, rank: 'A', rankTier: {3: 'S'}, eff: t => t ? `Room for ${BEDS.keep[t]} heroes` : 'Not raised yet', cost: [[8000, M(44, 14, 4, 1), 10], [18000, M(60, 20, 7, 2), 12], [36000, M(80, 30, 10, 4), 14]]}
};
/* ---------------------------------------------------------------- five tiers for every room (iq-m5-218, the guild growth's G3,
   signed off 7 Nov: "ok, all as proposed", B1). Every room but the Map Room (its tiers are the grades it charts) and the
   treasure room (five levels already) rises through tiers IV and V; their gains are small and capped, the guild looking
   and feeling grander rather than the road going quicker. Each table is read by tier, 0 (not built) to 5. A tier IV costs
   about two and a half times its tier III, a tier V two and a half times that */
export const TIER_FX = {
  tavern:   {n: [0, 2, 3, 4, 5, 6], every: [0, 3, 2.5, 2, 1.75, 1.75], seasoned: [0, 0, 0, 0, 0, .1]},      // recruits on offer, days between, a seasoned one's sharper acumen
  mend:     [1, .75, .55, .4, 8/24, 7/24],                                                                       // days a wound keeps a hero out (the infirmary)
  yard:     {acu: [0, .002, .0035, .005, .0057, .0064], xp: [0, .02, .04, .06, .07, .08]},                       // a day's training at home (8% the cap)
  archive:  [0, .25, .5, .75, .85, .95],                                                                         // the share of boss lore heroes at home learn
  forge:    {salv: [0, .25, .5, .75, .9, 1], lanes: [0, 1, 1, 1, 2, 2], fast: [1, 1, 1, 1, 1, 1.15]},             // salvage, orders worked at once, how fast an order goes
  armoury:  {mend: [0, .15, .3, .45, .55, .65], bill: [0, .05, .1, .15, .18, .2]},                               // mending quicker at the hall, the repairs bill less
  chapel:   [1, 1.5, 2, 2.5, 2.75, 3],                                                                           // how much faster resting moods mend
  trophy:   [0, .03, .05, .08, .08, .08]                                                                         // each boss trophy's lift (the mood cap stays 25%)
};
const fxAt = (arr, t) => arr[Math.max(0, Math.min(arr.length - 1, t | 0))];
export const tavernFx = t => ({n: fxAt(TIER_FX.tavern.n, t), every: fxAt(TIER_FX.tavern.every, t), seasoned: fxAt(TIER_FX.tavern.seasoned, t)});
export const mendDays = t => fxAt(TIER_FX.mend, t);
export const yardFx = t => ({acu: fxAt(TIER_FX.yard.acu, t), xp: fxAt(TIER_FX.yard.xp, t)});
export const archiveShare = t => fxAt(TIER_FX.archive, t);
export const forgeFx = t => ({salv: fxAt(TIER_FX.forge.salv, t), lanes: fxAt(TIER_FX.forge.lanes, t), fast: fxAt(TIER_FX.forge.fast, t)});
export const chapelK = t => fxAt(TIER_FX.chapel, t);
/* the chapel's tier as stress reads it (sim/stress.js: STRESS.chapel a tier), on the same slower climb past tier III */
export const chapelTier = t => (chapelK(t) - 1)*2;
const T45 = (c3, k = 2.5) => { const [g3, m3, d3] = c3, mm = f => ({scrap: Math.round(m3.scrap*f), dust: Math.round(m3.dust*f), essence: Math.round(m3.essence*f), ember: Math.round(m3.ember*f) + 1});
  const g4 = Math.round(g3*k/100)*100, g5 = Math.round(g4*k/100)*100; return [[g4, mm(1.4), d3 + 3], [g5, mm(1.9), d3 + 5]]; };
export const FIVE_TIER = ['tavern', 'infirmary', 'yard', 'archive', 'forge', 'armoury', 'chapel', 'trophy'];
for (const id of FIVE_TIER){ const C = ROOMS[id].cost; if (C.length === 3) C.push(...T45(C[2])); }
/* the Bunkhouse's tiers IV and V (the player, 12 Dec: "can we increase the beds"): two bunks more each (four beds), each tier
   twice the one before, at its own rank D, so a guild at D houses 48 and not 40; its range grows longer on its plot
   (sim/hallgrid.js growFoot) */
{ const C = ROOMS.bunkhouse.cost; if (C.length === 3) C.push(...T45(C[2], 2)); }      /* (twice tier III, then twice that: in line with the Keep's top tiers for its beds) */
/* ---------------------------------------------------------------- beds (iq-m5-163, G1 of the guild growth)
   The roster climbs to a hundred by beds and rank: the barracks through five tiers for gold alone (8, 12, 16, 20, 24;
   four before it is built, the founders' camp), and the four lodgings as rank opens them (the Bunkhouse at rank D, Captains'
   Row at C, the Long Barracks at B, the Garrison Keep at A, its top tier at S), each objective's perk one bed more, and
   never past ROSTER_MAX. At the top of each rank: 24 at F and E (and the perks), 40 at D, 52 at C, 72 at B, 90 at A, 100
   at S; since the Bunkhouse's tiers IV and V (12 Dec) 48 at D, 60 at C, 80 at B, 98 at A, 100 at S; since the Dormer House
   (12 Dec, its tiers I to III at D, IV at C, V at B) 72 at D, 90 at C and 100 from B. A tier built keeps its beds for good: an older save's barracks tier keeps its number and so has more beds now
   (6, 8, 10 became 8, 12, 16); beds only grow (src/sim/save.js, migration 3) */
export const BEDS = {barracks: [4, 8, 12, 16, 20, 24], bunkhouse: [0, 8, 12, 16, 20, 24], captains: [0, 4, 8, 12], longbarracks: [0, 10, 15, 20], keep: [0, 10, 18, 28], dormer: [0, 12, 18, 24, 30, 36]};
export const LODGINGS = ['bunkhouse', 'dormer', 'captains', 'longbarracks', 'keep'];
export const ROSTER_MAX = 100;
/* the beds the rooms give (the barracks and the lodgings), before the perks */
export const roomBeds = g => { const R = (g && g.rooms) || {}; let n = 0; for (const id in BEDS) n += BEDS[id][Math.min(R[id] || 0, BEDS[id].length - 1)]; return n; };
/* every bed in the hall: the rooms', and one for each barracks or lodging perk, never past a hundred */
export const guildBeds = g => { const P = (g && g.perks) || {}; let n = P.barracks || 0; for (const id of LODGINGS) n += P[id] || 0; return Math.min(ROSTER_MAX, roomBeds(g) - spareCaptainRooms(g) + n); };
/* Captains' Row is the captains' alone (the user, 14 Dec: "Captains only"): a room there that no squad's leader sleeps in
   is no bed for anyone else, so it is not counted among the hall's beds (recruits, the every-bed-taken prompt, the Steward) */
export function spareCaptainRooms(g){ const t = ((g && g.rooms) || {}).captains || 0; if (!t) return 0;
  const rooms = BEDS.captains[Math.min(t, BEDS.captains.length - 1)], leaders = ((g.squads && g.squads.list) || []).filter(q => q && q.leader).length;
  return Math.max(0, rooms - leaders); }
/* the beds the hall had before iq-m5-163 (the old barracks, three tiers of 6, 8 and 10, and its perks): until the guild
   growth's G2 (captains, standing orders, the squads' own wages and their renown in one capped pool) the squads draw on as
   many heroes as these beds held and the raids are fought by as many, so a bigger roster rests at home on the retainer
   and never shortens the road to rank S (sim/squads.js, sim/vault.js) */
export const OLD_BEDS = [4, 6, 8, 10];
export const oldBeds = g => OLD_BEDS[Math.min(3, ((g && g.rooms) || {}).barracks || 0)] + (((g && g.perks) || {}).barracks || 0);
/* the heroes past the old beds (iq-m5-163): a hero who joined into a bed the old barracks did not have is marked `extra`
   (hire, joinGuild); the squads and the raids take every other hero and, while the old roster is short of the old beds
   (someone left), the earliest extras to fill them; the rest (later extras, in the order they joined) rest at home on the
   retainer until G2. An older save, a volunteer the Steward takes on to fill a seat and the tools' made-up guilds have no
   extras, so nothing changes for them */
export function pastOldBeds(g){ if (HIRE_PAST) return new Set();      // (iq-m5-173, G2: the hold lifted; the `extra` mark retired, src/sim/save.js migration 4)
  const H = (g && g.heroes) || {}, names = Object.keys(H), ex = names.filter(n => H[n] && H[n].extra);
  const room = Math.max(0, oldBeds(g) - (names.length - ex.length)); return new Set(ex.slice(room)); }
/* until G2 (the coordinator's call of 8 Nov), nobody fills a bed past the old barracks' on the guild's own initiative: the
   Steward's hires, a rescued fighter who asks to join, a rebuilt town's gift and a squire raised wait for a bed within them;
   the beds past them stay built and buildable, and the player may hire into them in person. HIRE_PAST lifts it: lifted in
   G2 (iq-m5-173), with the captains, the standing orders, the squads paying their own way and the renown pool: the Steward
   hires to fill by the Purse (gold to spare and the week's takings carrying a bed past the old ones, sim/steward.js), and
   rescues, a rebuilt town's gift and squires join into any free bed */
export const HIRE_PAST = true;
export const autoBeds = g => HIRE_PAST ? guildBeds(g) : Math.min(guildBeds(g), oldBeds(g));
/* a hero joining now: an extra when the old beds are full */
export const joinsExtra = g => !HIRE_PAST && Object.keys((g && g.heroes) || {}).length >= oldBeds(g);
/* the rank a room's tier waits for (null when nothing does) and whether the guild has it */
export const RANK_ORDER = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
export function tierRank(id, tier){ const R = ROOMS[id]; if (!R || !R.rank) return null; return (R.rankTier && R.rankTier[tier]) || R.rank; }
export function tierOpen(g, id, tier){ const need = tierRank(id, tier); if (!need) return true; const have = RANK_ORDER.indexOf(((g && g.realm) || {}).rank || (g && g.rank) || 'F'); return have >= RANK_ORDER.indexOf(need); }
/* the treasure room's five levels (the plan's table): what each holds and what stands in a raider's way */
export const VAULT_LV = ['Store room', 'Strongroom', 'Vault', 'Warded vault', 'Labyrinth', 'Deep vault'];
export const VAULT_DEF = ['', 'One iron door.', 'An iron door; spike traps in the approach.', 'Door and traps; a ward that alerts the guards.',
  'Door, traps and ward; a short maze that splits the raiders up.', 'Door, traps, ward and maze; a collapse trap that seals one raider in.'];
const STASH = [60, 80, 100, 120, 140, 160];
/* 2 lock slots per level; the store room before any treasure room is built still has a strongbox for two */
export const lockSlotsAt = t => Math.max(2, 2*t);
/* every room goes to tier 5 (iq-m5-218, G3) but the Map Room (3) and the lodgings (3; the Bunkhouse and the Dormer House 5 since 12 Dec); the treasure room's five levels */
export const maxTier = id => ROOMS[id].cost.length;
/* how long a wound keeps a hero out, in in-game days, by Infirmary tier: a day at most (the user's rule, 28 Oct) */
export const MEND = TIER_FX.mend;
/* the Trophy hall's lift to resting mood: 3/5/8% for each boss trophy by tier (its perk doubles it), at most +25%
   (the user's cap, 28 Oct) */
export const TROPHY_CAP = .25;
export const trophyLift = g => { const t = roomT(g, 'trophy'); if (!t) return 0; const n = (g.trophies || []).length * (((g.perks || {}).trophy || 0) ? 2 : 1);
  return Math.min(TROPHY_CAP, n * TIER_FX.trophy[Math.min(5, t)]); };
export const ROOM_ORDER = ['barracks', 'tavern', 'infirmary', 'yard', 'archive', 'forge', 'armoury', 'chapel', 'vault', 'trophy', 'maproom'];
/* the Armoury (iq-m5-073; the design plan: "Building the forge beside the armoury | Faster repairs → the Company sets out
   sooner after a hard fight → deeper floors become possible"; the user, 2 Nov: "add"). Its racks and stands keep the
   guild's spare gear in order: worn gear is mended at the hall a little quicker (mend: hours of work an hour a tier,
   on top of sim/wear.js RATE.hall's 1; forge: twice that once the Forge stands built beside it), and the repairs bill
   after every contract is a little less (bill: a share a tier; its perk another share). Small and capped: at its top
   tier with the Forge, 0.9 hours of work an hour more at the hall (the hall's pace 1 to 3.25 before, 1.45 to 4.15
   now) and repairs 15% (20% with the perk) cheaper */
export const ARMOURY = {mend: .15, forge: 2, bill: .05, perk: .05};
/* the hours of mending work an hour the armoury adds at the hall (sim/wear.js hallRate) */
export function armouryMend(g){ const t = g ? roomT(g, 'armoury') : 0; if (!t) return 0; return TIER_FX.armoury.mend[Math.min(5, t)]*(((g.rooms || {}).forge || 0) > 0 ? ARMOURY.forge : 1); }
/* what the repairs bill is multiplied by (sim/steward.js stewardSettle) */
export function armouryBill(g){ const t = ((g && g.rooms) || {}).armoury || 0; if (!t) return 1; return 1 - TIER_FX.armoury.bill[Math.min(5, t)] - (((g.perks || {}).armoury || 0) ? ARMOURY.perk : 0) - touchK(g, 'repairBill'); }      // (and its pegs of spare straps)
/* the beds from the barracks alone (kept for older readers; every bed in the hall is guildBeds) */
export const rosterCap = g => BEDS.barracks[Math.min(5, (g.rooms || {}).barracks || 0)];
export const stashCap = g => STASH[g.rooms.vault || 0];

/* ---------------------------------------------------------------- objectives: optional, opt-in, never expire */
export const OBJECTIVES = {
  caches:   {text: 'Find 3 hidden caches in one contract', test: s => s.caches >= 3, val: s => s.caches || 0, need: 3},
  search:   {text: 'Search 25 things in one contract (salvageable timber and iron)', test: s => s.searches >= 25, val: s => s.searches || 0, need: 25},
  flawless: {text: 'Beat a lieutenant with nobody falling', test: s => s.flawless >= 1, val: s => s.flawless || 0, need: 1},
  warden:   {text: 'Slay a dungeon\'s master', test: s => s.warden, val: s => s.warden ? 1 : 0, need: 1},
  slay:     {text: 'Slay 150 foes in one contract', test: s => s.slain >= 150, val: s => s.slain || 0, need: 150},
  saints:   {text: 'Have three perfect strokes of luck in one contract', test: s => s.nat20 >= 3, val: s => s.nat20 || 0, need: 3}
};
/* each room's perk for completing a perk objective */
export const PERKS = {barracks: 'One extra bed (+1 hero)', tavern: 'Recruits arrive a little sharper (+0.04 acumen)', infirmary: 'Wounds mend 20% faster',
  yard: 'Training is 25% faster', maproom: 'Travel is 10% faster', archive: 'Home heroes learn 10% more', forge: '+10% salvage', armoury: 'Repairs 5% cheaper still', chapel: 'Moods steady 20% faster', vault: '+10 hidden slots', trophy: 'Trophies count double for morale',
  bunkhouse: 'One extra bed (+1 hero)', captains: 'One extra bed (+1 hero)', longbarracks: 'One extra bed (+1 hero)', keep: 'One extra bed (+1 hero)', dormer: 'One extra bed (+1 hero)'};      /* the lodgings' own (iq-m5-335i: their build offers read "undefined" before) */
function offerObjectives(g, room, tier){
  const r = rng(hashSeed(g.clock | 0, room + tier)), keys = Object.keys(OBJECTIVES).filter(k => !(k === 'warden' && tier < 2));
  const a = r.pick(keys), b = r.pick(keys.filter(k => k !== a));
  return [{id: a, reward: 'rush', accepted: false, done: false}, {id: b, reward: 'perk', accepted: true, done: false}];      /* the perk taken on at once, so it counts while away (iq-m5-377); the rush opt-in */
}

/* ---------------------------------------------------------------- building */
const MAT_GOLD = {scrap: 10, dust: 25, essence: 60, ember: 150};
export function projectCost(g, room, opts){
  const tier = (g.rooms[room] || 0) + 1; if (tier > maxTier(room)) return null;
  const [gold, mats, days] = ROOMS[room].cost[tier - 1];
  let need = gold * (opts && opts.craftsmen ? 1.5 : 1);
  // salvage materials can cover up to 40% of the gold
  let fromMats = 0, use = {};
  if (opts && opts.materials){ for (const k of ['ember', 'essence', 'dust', 'scrap']){ const have = (g.materials[k] || 0) - (mats[k] || 0); if (have <= 0) continue;
    const want = Math.min(have, Math.floor((need*.4 - fromMats) / MAT_GOLD[k])); if (want > 0){ use[k] = want; fromMats += want*MAT_GOLD[k]; } } }
  return {tier, gold: Math.round(need - fromMats), mats, extra: use, days};
}
export function canAfford(g, c){ if (!c || g.gold < c.gold) return false; for (const k in c.mats) if ((g.materials[k] || 0) < c.mats[k] + (c.extra[k] || 0)) return false; return true; }
export function startProject(g, room, opts){
  if (g.project) return 'busy';
  const c = projectCost(g, room, opts); if (!c) return 'max'; if (!tierOpen(g, room, c.tier)) return 'rank'; if (!canAfford(g, c)) return 'cost';
  spend(g, c.gold, 'building'); for (const k in c.mats) g.materials[k] -= c.mats[k] + (c.extra[k] || 0);
  g.project = {room, tier: c.tier, days: c.days, done: 0, craftsmen: !!(opts && opts.craftsmen), startDay: dayOf(g), objectives: g.projWas && g.projWas.room === room && g.projWas.tier === c.tier ? g.projWas.objectives : offerObjectives(g, room, c.tier),
    paid: {gold: c.gold, mats: Object.fromEntries(Object.keys(c.mats).map(k => [k, c.mats[k] + (c.extra[k] || 0)]))}}; delete g.projWas;
  note(g, `Work begins on ${the(ROOMS[room].name)}${c.tier > 1 ? ' (tier ' + c.tier + ')' : ''}.`);
  return 'ok';
}
/* called off in its first hours (439, sim/takeback.js roomBack): all of it comes back; the same objectives stand if it is
   begun again, and the Steward leaves that room be for a week (sim/steward.js ownPlan) */
export function refundProject(g){ const p = g.project, q = p.paid || {}; g.project = null; g.projWas = {room: p.room, tier: p.tier, objectives: p.objectives, day: dayOf(g)};
  spend(g, -(q.gold || 0), 'building'); for (const k in q.mats || {}) g.materials[k] = (g.materials[k] || 0) + q.mats[k]; }
/* how fast the site moves today: 1 normally, more with craftsmen and every hero working it */
export function buildSpeed(g){
  if (!g.project) return 0; let s = 1 + (g.project.craftsmen ? .7 : 0);
  for (const [, h] of Object.entries(g.heroes)) if (h.duty === 'build' && !injured(g, h)) s += traitHas(h, 'strong') ? .45 : traitHas(h, 'lazy') ? .15 : .3;
  return s + NIGHT_HANDS.each*nightHands(g, h => !injured(g, h) && h.duty !== 'build');      /* (squads lending their hands for the night: sim/nightorders.js) */
}
const traitHas = (h, t) => (h.traits || []).includes(t);
export const injured = (g, h) => (h.injuredUntil || 0) > (g.clock || 0);
function finishProject(g){
  const p = g.project; g.rooms[p.room] = p.tier; g.project = null;
  if (p.tier > 3 || ROOMS[p.room].lodging) g.hallNews = {room: p.room, tier: p.tier, day: dayOf(g), lodging: !!ROOMS[p.room].lodging};      // (iq-m5-218: what heroes at home talk about, sim/talkbank.js; read only by the talk)
  const perks = p.objectives.filter(o => o.done && o.reward === 'perk'); for (const o of perks){ g.perks = g.perks || {}; g.perks[p.room] = (g.perks[p.room] || 0) + 1; }
  note(g, `${The(ROOMS[p.room].name)} is finished${p.tier > 1 ? ' (tier ' + p.tier + ')' : ''}. ${ROOMS[p.room].eff(p.tier)}.`);
}
/* a finished contract may complete accepted objectives */
export function checkObjectives(g, stats){
  const p = g.project; if (!p) return;
  for (const o of p.objectives){ if (!o.accepted || o.done) continue;
    { const v = OBJECTIVES[o.id].val(stats || {}); o.tries = (o.tries || 0) + 1; o.last = v; o.best = Math.max(o.best || 0, v); }      /* how close it came, for the sheets (iq-m5-335k) */
    if (!OBJECTIVES[o.id].test(stats)) continue;
    o.done = true;
    if (o.reward === 'rush'){ p.done = Math.min(p.days, p.done + p.days*.4); note(g, `Objective done: ${OBJECTIVES[o.id].text}. ${The(ROOMS[p.room].name)} jumps ahead.`); }
    else note(g, `Objective done: ${OBJECTIVES[o.id].text}. ${The(ROOMS[p.room].name)} will get: ${PERKS[p.room]}.`); }
  if (p.done >= p.days) finishProject(g);
}
/* how an objective stands, in words: never tried since accepted, or its best and last contract against what it needs */
export function objectiveProgress(o){ const O = OBJECTIVES[o.id]; if (!o.accepted || o.done || !O) return null;
  if (!o.tries) return {frac: 0, text: 'Not tried yet: it counts from the next contract.'};
  const n = Math.min(o.best || 0, O.need), one = O.need === 1;
  return {frac: n/O.need, text: one ? `Not yet: ${o.tries === 1 ? 'one contract' : o.tries + ' contracts'} tried since it was accepted.` : `Best so far ${n} of ${O.need} in one contract; the last had ${o.last || 0}.`}; }
/* what the accepted objectives ask of the party: the Steward has the heroes search more when it would help */
export function focusOf(g){ const p = g.project; if (!p) return {}; const f = {}; for (const o of p.objectives) if (o.accepted && !o.done) f[o.id] = true; return f; }

/* ---------------------------------------------------------------- the clock: everything that happens at home as days pass */
export function tickHall(g, secs, contractHeroes){
  if (secs <= 0) return; const before = g.clock || 0; g.clock = before + secs; const days = secs / DAY;
  if (g.project && !wrecked(g, g.project.room)){ g.project.done += days * buildSpeed(g); if (g.project.done >= g.project.days) finishProject(g); }
  forgeTick(g, secs, contractHeroes); waysTick(g, note);
  const away = new Set(contractHeroes || []), cookK = hhFx(g).mood*(wingOn(g, 'bathhouse') ? WING_TUNE.calm : 1), prideK = wingOn(g, 'heroes') ? WING_TUNE.mood : 0;
  // the finishing touches (sim/touches.js): the yard's targets, practice arms and water butt, the barracks' weapon rack and
  // hearth, the tavern's minstrels
  const xpT = 1 + touchK(g, 'trainXp'), acuT = 1 + touchK(g, 'trainSharp'), trainCalm = .5*(1 + touchK(g, 'trainCalm')), guardT = 1 + touchK(g, 'guardXp'), calmT = 1 + touchK(g, 'calmHome'), liftT = touchK(g, 'moodLift') + wayK(g, 'mood');
  for (const [name, h] of Object.entries(g.heroes)){
    if (away.has(name)) continue;
    // at home: training sharpens, resting (and the chapel) settles the mood
    if (h.duty === 'train' && roomT(g, 'yard') > 0 && !injured(g, h)){ const f = 1 + .25*((g.perks || {}).yard || 0), per = yardFx(g.rooms.yard).acu * f * acuT; g.growthDue = g.growthDue || {}; g.growthDue[name] = (g.growthDue[name] || 0) + per*days;
      const lv = h.lv || 1, gained = gainXp(h, name, yardFx(g.rooms.yard).xp * f * xpT * wayTrain(g, h) * days * xpNeed(lv) / perLevel(lv), g); if (gained) note(g, `${name} trains up to level ${h.lv}.`); }
    // on guard: a quiet shift earns a little XP
    if (h.duty === 'guard' && !injured(g, h)){ const lv = h.lv || 1, gained = gainXp(h, name, .015 * guardT * days * xpNeed(lv) / perLevel(lv), g); if (gained) note(g, `${name} reaches level ${h.lv} on guard duty.`); }
    const calm = chapelK(g.rooms.chapel || 0) * (1 + .2*((g.perks || {}).chapel || 0)) * (h.duty === 'rest' || h.duty === 'party' ? 1 : h.duty === 'train' ? trainCalm : .5) * cookK * calmT;      // the household's cooks (sim/household.js)
    const lift = trophyLift(g) + prideK + GRANTED[Math.min(2, h.granted || 0)] + homeLift(g) + liftT - lowK(g);      // the Trophy hall: resting moods settle a little above even, not at it (and the hall of heroes, and granted wishes)
    h.mood = lift + ((h.mood || 0) - lift) * Math.max(0, 1 - .5*days*calm);
  }
  // the tavern brings new faces
  if (roomT(g, 'tavern') > 0){ const every = tavernFx(g.rooms.tavern).every * DAY * (1 - touchK(g, 'recruitSoon')) * (1 - wayK(g, 'soon'));      // (the tavern's wall of casks)
    if (!g.recruitAt || g.clock >= g.recruitAt){ g.recruitAt = g.clock + every; g.recruits = [...(g.recruits || []).filter(p => p.novice || p.wait && (p.wait = false, true)), ...freshRecruits(g)]; } }      // a novice of the household who asked to train stays on the list, and one he had out in the yard waits a round more for his answer (sim/tryout.js)
}

/* ---------------------------------------------------------------- recruits */
const NAMES = {knight: ['Aldric', 'Bertil', 'Corwin', 'Hesta', 'Maren', 'Osric', 'Tamsin', 'Ulfa'], ranger: ['Ash', 'Brin', 'Kestrel', 'Linnet', 'Rook', 'Sorrel', 'Teal', 'Vesper'],
  mage: ['Alaric', 'Ebba', 'Ignatius', 'Morwen', 'Quill', 'Silas', 'Thessaly', 'Ysolde'], cleric: ['Benedict', 'Cosima', 'Ewan', 'Hilde', 'Mabyn', 'Piran', 'Rosalind', 'Tobiah'],
  paladin: ['Aurel', 'Bennick', 'Cassia', 'Dorian', 'Elspeth', 'Godric', 'Lucan', 'Sabine'], berserker: ['Bjorna', 'Grimm', 'Hakon', 'Ingrith', 'Ragna', 'Torvald', 'Ulric', 'Yrsa']};
const TRAIT_KEYS = Object.keys(TRAITS);
function freshRecruits(g){
  const t = g.rooms.tavern || 0, r = rng(hashSeed(g.clock | 0, 'tavern')), out = [];
  const used = namesInUse(Object.assign({}, g, {recruits: []}));
  const T = tavernFx(t);
  for (let i = 0; i < T.n; i++){
    const cls = anyCls(r); const nm = heroName(r, cls, used);      // a name nobody in Vellmarch has
    const a = r.pick(TRAIT_KEYS); const b = r.pick(TRAIT_KEYS.filter(k => k !== a && !(a === 'brave' && k === 'cautious') && !(a === 'cautious' && k === 'brave') && !(a === 'grumpy' && k === 'cheerful') && !(a === 'cheerful' && k === 'grumpy')));
    const acumen = Math.round((.42 + r()*.3 + .04*((g.perks || {}).tavern || 0) + (i === 0 ? T.seasoned : 0) + touchK(g, 'recruitSharp')) * 100) / 100, gl = guildLevel(g), lv = Math.min(MAX_LV, gl + 2, Math.max(1, gl - 2, gl - 3 + r.int(0, 4) + (Math.min(3, t) - 1)));      /* (never more than two levels either side of the guild's, the user, 2 Dec) */      // (a seasoned recruit at tier V is sharper, never higher: tiers IV and V never lift recruits' levels)
    out.push({name: nm, cls, traits: [a, b], acumen, lv, fee: Math.round(recruitFee(acumen, lv) * (hasPerk(g, 'recruits') ? .75 : 1))});     // House Varrow's favour
  }
  return out;
}
/* the level the guild works at (iq-m5-173, the guild growth's G2): the middle of the Company and the guild's longest-serving
   hands, as many as the old barracks held (OLD_BEDS and the perks, in the order they joined): the roster as it was before
   the guild grew, so neither a crowd of new recruits nor a few high captains moves the world's prices, recruits and raids.
   The sign-off read it from the Company and the captains; measured on seed 4100 (main at iq-m5-169: the guild's level 28
   at day 500, 32 at day 1,000) that ran away, the Tavern's recruits coming at the guild's level and the captains from
   them (40 by day 500, 46 by day 1,000; renown 17 to 19% above main); the whole roster's middle fell behind as the
   roster grew (30 to 32 from day 1,000 to 1,500, against main's 33 to 36). For a guild within the old beds it is the
   whole roster's middle, as it always was */
const midLv = hs => { const l = hs.map(h => h.lv || 1).sort((a, b) => a - b); return l.length ? l[Math.floor(l.length/2)] : 1; };
export function coreRoster(g){ const H = g.heroes || {}, past = pastOldBeds(g), names = Object.keys(H).filter(n => H[n] && !past.has(n));
  const C = new Set((((g.company || {}).members) || []).filter(n => H[n])), room = Math.max(0, oldBeds(g) - C.size);
  return [...C, ...names.filter(n => !C.has(n)).slice(0, room)]; }
export function guildLevel(g){ const H = g.heroes || {}; return midLv(coreRoster(g).map(n => H[n])); }
export const recruitFee = (acumen, lv) => Math.round((150 + acumen*500) * (.3 + .7*powerAt(lv)/720) + lv*4);
/* what a recruit owns: seeded by who they are, so the kit seen in the yard (sim/tryout.js) is the kit they join in */
export const recruitKit = (g, p) => starterKit(rng(hashSeed('recruitkit', (g.realm && g.realm.seed) || 0, p.name, p.cls, p.lv || 1)), p.cls, p.lv || 1);
export function hire(g, i){
  const p = (g.recruits || [])[i]; if (!p) return 'none';
  if (Object.keys(g.heroes).length >= guildBeds(g)) return 'full';
  if (g.gold < p.fee) return 'cost';
  spend(g, p.fee, 'hiring'); g.recruits.splice(i, 1);
  const extra = joinsExtra(g);
  g.heroes[p.name] = {cls: p.cls, traits: p.traits, acumen: p.acumen, lv: p.lv, xp: 0, perks: [], gear: p.seen ? recruitKit(g, p) : starterKit(rng(hashSeed(g.clock | 0, p.name)), p.cls, p.lv), mood: .1, duty: 'party', hired: dayOf(g), came: {by: 'tavern', at: g.clock || 0}}; if (extra) g.heroes[p.name].extra = true;      // came: how they reached the hall (sim/continuity.js)
  note(g, `${p.name} the ${p.cls} joins the guild.`); return 'ok';
}
/* every party needs someone at the front and someone who heals (iq-m5-066: a knight, paladin or berserker; a cleric or
   paladin): with nobody left in a seat, the Steward takes on a green volunteer from town (a knight or a cleric, a paladin
   when both seats are empty); with fewer than four heroes in all, a volunteer of a calling nobody has fills the gap */
export function ensureClasses(g){
  const lv = Math.max(1, guildLevel(g) - 2), free = Object.values(g.heroes).filter(h => !postBound(h)), seat = lacking(free.map(h => h.cls)), need = seat.length ? [fillCls(seat)] : [];      // a Loyal guard won't leave the post to fill a seat
  if (Object.keys(g.heroes).length < 4) for (const c of ['ranger', 'mage']) if (!Object.values(g.heroes).some(h => h.cls === c)) need.push(c);
  for (const cls of need){
    if (Object.values(g.heroes).some(h => h.cls === cls && !postBound(h))) continue;
    const r = rng(hashSeed(g.clock | 0, 'volunteer' + cls)), nm = heroName(r, cls, namesInUse(g));
    g.heroes[nm] = {cls, traits: [r.pick(['brave', 'cautious', 'curious', 'loyal']), r.pick(['strong', 'lazy', 'cheerful', 'grumpy'])], acumen: .45, lv, xp: 0, perks: [], gear: starterKit(r, cls, lv), mood: 0, duty: 'party', hired: dayOf(g), came: {by: 'volunteer', at: g.clock || 0}};
    note(g, `With ${isFront(cls) && isHealer(cls) ? 'nobody to hold the front or to heal' : isFront(cls) ? 'nobody to hold the front' : isHealer(cls) ? 'nobody who heals' : 'no ' + cls} left, the Steward takes on ${nm}, a green volunteer from town.`);
  }
}
/* who goes on the next contract: someone for the front and someone who heals, chosen by the Steward, then two volunteers. Heroes ask to
   go by their traits and mood and by what the contract is: glory hounds want a boss worth the name, the greedy want rich
   pickings, the cautious steer clear of a Deathmark, the curious want somewhere new. Wounded heroes never go. */
export const postBound = h => h.duty === 'guard' && hasTrait(h, 'loyal');
export function chooseParty(g, site){
  const free = Object.entries(g.heroes).filter(([, h]) => !injured(g, h) && !postBound(h)), out = [];
  const fit = ([, h]) => (h.duty === 'party' ? 1 : 0) + (h.acumen || .6) + (h.mood || 0)*.05 + (h.lv || 1)*.01;
  for (const seat of ['front', 'healer']){ if (lacking(out.map(n => g.heroes[n].cls)).indexOf(seat) < 0) continue; const best = free.filter(([n, h]) => fills(h.cls, seat) && !out.includes(n)).sort((a, b) => fit(b) - fit(a))[0]; if (best) out.push(best[0]); }      // (a paladin who takes the front seat takes the healer's too)
  const G = site ? GRADES[site.grade] : null, st = site && g.realm ? g.realm.sites[site.id] : null, r = rng(hashSeed(g.clock | 0, 'volunteers'));
  const want = ([n, h]) => { let w = fit([n, h]) + r()*.25;
    if (!site) return w;
    if (hasTrait(h, 'glory') && G.deathmark) w += .35; if (hasTrait(h, 'greedy')) w += .04*site.grade + (st && st.grown ? .2 : 0);
    if (hasTrait(h, 'cautious') && G.deathmark) w -= .35; if (hasTrait(h, 'curious') && st && !st.visits) w += .3;
    if (hasTrait(h, 'lazy')) w -= .1; if ((h.mood || 0) < -.4) w -= .3;
    w -= .02*Math.abs((h.lv || 1) - site.level);
    return w; };
  const vols = free.filter(([n, h]) => !out.includes(n) && h.duty === 'party').sort((a, b) => want(b) - want(a));
  for (const [n] of vols) if (out.length < 4) out.push(n);
  // short-handed: heroes on other duties step in (a Loyal guard never leaves the post)
  if (out.length < 4) for (const [n] of free.filter(([n]) => !out.includes(n)).sort((a, b) => fit(b) - fit(a))) if (out.length < 4) out.push(n);
  return out;
}
function note(g, text){ g.notes = g.notes || []; g.notes.push({t: Date.now(), text}); if (g.notes.length > 20) g.notes.shift(); }

/* The realm of Vellmarch: levels and XP, item power, dungeon grades, guild rank, the sites on the map, travel and the
   Steward's choice of contract. Everything here is plain data and pure functions of the guild and the hall clock, so it
   replays exactly. Nothing here runs inside a contract except the level and power curves. */
import { commLean } from './commissions.js';
import { landOpen, LANDS } from './newlands.js';
import { SOUND_ROWS, SOUND_SET, SOUND_OFF } from './sound.js';
import { MERES_ROWS, MERES_SET, MERES_OFF } from './meres.js';
import { DOWNS, DOWNS_ROWS, DOWNS_SET, DOWNS_OFF } from './downs.js';      // the White Downs' dungeons, last of all
import { HIGH_ROWS, HIGH_OFF, HIGH } from './highdungeons.js';      // twelve more on today's map, eight of them round the hall (Dec 2026)
import { NORTH_ROWS, NORTH_OFF, NORTH_IDS } from './northdungeons.js';      // the north's dungeons (M6.8)
const NORTH_RANK = 'C';      // (the north opens at rank C: sim/northways.js NORTH.rank, kept here so no import goes round in a circle)
import { auroraWhy, WOUND } from './northspecial.js';      // the north's specials (M6.11b)
import { CONTINENT, VELLMARCH_AT, karrowWalked, WORLD_NODES, WORLD_ROADS, WORLD_SITES, WORLD_OFF, WORLD_LANES, NORTH_ROADS, TRAILS, WALK_PX, cityWay, placeById as placeOf } from './world.js';
import { SITE_SET } from './settings.js';      // each site's setting (iq-m5-067): its walls, its monsters, its picture
import { rng, hashSeed } from './rng.js';
import { roadMult } from './cult.js';
import { hasPerk, patronFor } from './houses.js';
import { pickPerk, PERKS } from './people.js';
import { misfitDay } from './misfit.js';
import { refillDay } from './refill.js';
import { talesDay } from './tales.js';      // dungeons that fill up again (iq-m5-188)

/* ---------------------------------------------------------------- levels */
export const MAX_LV = 100;
/* XP to go from level L to L + 1 (the plan's curve) */
export const xpNeed = L => Math.round(100 * Math.pow(L, 1.9) * Math.pow(1.035, L));
/* how many at-level, three-floor-sized contracts a level should take (tune) */
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a)/(b - a))); return t*t*(3 - 2*t); };
/* level 100 in about two and a half months for a casual player (round 1, 28 Oct): the last levels ease a little so the
   top stays in reach; the end game's three months (round 3) is paced by renown, not levels */
export const LATE = L => 1 - .35*ss(85, 100, L);
/* the pace was first measured on the test harness's step counter, which runs about 1.7 times behind the game's own
   days (contracts move the clock on too); LV_PACE brings it back to the agreed pace in true game days (29 Oct) */
export const LV_PACE = .55;
/* the counterweight to journeys 10% quicker (iq-m5-297, the user: "decrease whatever we need to to counter balance the
   10% travel speed"): more contracts a day, so a level takes that much more of them and a contract's renown a little
   less; measured on the pace guard's two seeds (tools/paceguard.mjs) back near the stored milestones */
export const TRAVEL_K = {xp: 1.25, renown: .88};
export const perLevel = L => 1.15*(1.6 + .3*L + .0005*L*L)*LATE(L)*LV_PACE*TRAVEL_K.xp;      // faster than the plan (28 Oct: level 100 in a few months, not a year), then a touch slower (round 2, 28 Oct)
/* the expected XP "weight" of a three-floor contract (kills, floors, rooms, caches); measured with tools/xpweight.mjs */
export const WREF = 330;
/* XP for one unit of weight earned in a dungeon of level L */
export const xpUnit = L => xpNeed(Math.max(1, Math.min(99, Math.round(L)))) / (perLevel(L) * WREF);
/* (441: from level 38 a contract teaches our heroes a twentieth less, so level 40 comes no sooner than it did: one of the pace guard's games had a
   founder there on day 530, inside the days it never had. Before 38, and for other guilds, nothing changes. The user: "just find a way to slow it
   down", "drop the ex/renown if needed") */
const LATE_XP = .95;
/* what a hero of level hl takes home from XP earned at level sl: less for an easy dungeon, a catch-up bonus far below the best */
export function xpShare(hl, sl, best){
  let k = 1; const over = hl - sl - 2; if (over > 0) k = Math.max(.1, 1 - .12*over);
  if (best != null && best - hl >= 10) k *= 1.5;
  if (hl >= 38) k *= LATE_XP;
  return k;
}
/* XP gained between contracts (training at home): levels up, with a perk every 10 levels. Returns levels gained. */
/* every hero outside the Company earns this share of the XP, so the Company stays the strongest (the user, 2 Dec);
   a stand-in counts as the Company while in its trip's party. Silent: nothing on screen says it */
export const XP_OUT = .95;
export const xpK = (g, name) => { const C = g && g.company, T = g && g.realm && g.realm.trip;
  return !C || (C.members || []).includes(name) || (T && (T.party || []).includes(name)) ? 1 : XP_OUT; };
/* g (optional): the guild, so a hero outside the Company earns XP_OUT of it */
export function gainXp(h, name, xp, g){
  if (g) xp *= xpK(g, name);
  if (!(xp > 0)) return 0; let n = 0; h.lv = h.lv || 1; h.xp = (h.xp || 0) + xp; h.perks = h.perks || [];
  while (h.lv < MAX_LV && h.xp >= xpNeed(h.lv)){ h.xp -= xpNeed(h.lv); h.lv++; n++; if (h.lv % 10 === 0) h.perks.push(pickPerk(Object.assign({name}, h), h.lv)); }
  h.xp = Math.round(h.xp); return n;
}
export { PERKS };
/* the weights of what earns XP */
export const XPW = {kill: 1, elite: 4, lt: 25, boss: 60, floor: 10, room: .5, cache: 3, win: 30};

/* ---------------------------------------------------------------- power
   Item power at level L: grade VIII (level 90) is 720, today's tuning; every level is 2.5% more. */
export const powerAt = L => 720 * Math.pow(1.025, L - 90);
/* what a piece's rank makes of its level's power (453, the user, 27 Dec: "can we rework item specs and its rank stuff"): each
   rank about a seventh more than the one under it, so one piece a rank better is felt by whoever wears it */
export const RANK_K = {com: .60, unc: .69, rar: .80, epi: .93, exa: 1.06, leg: 1.20, anc: 1.38};
/* how much of a finer rank's power is its rank and not its level: left out of the level it asks for, so a legendary is worn
   from the level it always was and nothing already worn is ever too much for its wearer */
const RANK_LIFT = {exa: 1.06/.965, leg: 1.2, anc: 1.38/1.1};
/* a hero can wear gear up to the power of their level + 5, by its rank */
export const powerCap = (L, rar) => Math.round(powerAt(L + 5) * 1.1 * (RANK_LIFT[rar] || 1));
/* the size of the numbers on screen for something of level L (health, damage, healing); the fight itself is relative */
export const numScale = L => powerAt(L) / 720 * 3.2;
/* how much a level of difference changes health, damage and healing */
export const levelFactor = (hl, sl) => Math.max(.5, Math.min(1.4, Math.pow(1.035, hl - sl)));

/* ---------------------------------------------------------------- grades */
/* gold: what a watched contract's finds are worth against the gold scale (iq-m5-060): time away was tuned on the summary
   model, which paid half again what a real run found; the economy's pace stays (the user, 28 Oct: gold at the pre-squad
   pace), so a real run now finds what time away pays */
/* the guardians on a sprawling contract are a little lighter for the wear of puzzles and side passages (iq-m5-057): read by
   sim/run.js SPRAWL_TUNE and the summary model (sim/away.js) */
export const SPRAWL_BOSS = .88;
/* a grand place's guardians and its master a little stronger (iq-m5-130; the user, 4 Nov: at-level wins at the great places
   ran 92 to 100% against the 75 to 95% band, "yes, but dont bother remeasuring, it shouldn't be so precise, thats the
   point of the game no"): a tenth at a grand place, a little more at the grandest, through the boss strength (run.bossF,
   which sets every guardian in its halls) and read the same by the summary model (sim/away.js). Not re-measured on
   purpose: balance is meant to be roughly right, never tuned to the point */
export const GRAND_BOSS = [1, 1.1, 1.14];
/* bossF: the masters' strength by grade, an at-level party winning about four in five; raised by .05 to .06 from Grade III
   in iq-m5-063, when Raise the Fallen and the ranged keeping their distance lifted at-level wins from 116 to 133 of 144
   (every site, MON=1, 24 a grade); back to 121 with this */
/* the road to level 100 shortened (the user, 30 Nov): Grades VIII to X a tenth harder (foeK on the floors' foes; the masters as before, bossF unchanged) and
   paying XPK times the XP a contract earns, so the founders reach 100 about 600 to 900 game days after rank S */
export const XPK = 2;
export const GRADES = [null,
  {n: 1, lv: [1, 10],   floors: 2, final: 'gravecaller', deathmark: false, best: 'rar', rank: 'F', map: 0, bossF: 1.2, gold: 1.5},
  {n: 2, lv: [10, 20],  floors: 3, final: 'sentinel',    deathmark: false, best: 'epi', rank: 'E', map: 0, bossF: .84, gold: 1.72},
  {n: 3, lv: [20, 30],  floors: 4, final: 'boss',        deathmark: true,  best: 'exa', rank: 'D', map: 1, bossF: .75, gold: 1.9},
  {n: 4, lv: [30, 40],  floors: 4, final: 'boss',        deathmark: true,  best: 'leg', rank: 'C', map: 1, bossF: .86, gold: 1.84},
  {n: 5, lv: [40, 55],  floors: 6, final: 'boss',        deathmark: true,  best: 'leg', rank: 'B', map: 2, bossF: .67, gold: 1.4, depK: .75},
  {n: 6, lv: [55, 70],  floors: 6, final: 'boss',        deathmark: true,  best: 'leg', rank: 'A', map: 2, bossF: .74, gold: 1.25},
  {n: 7, lv: [70, 85],  floors: 7, final: 'boss',        deathmark: true,  best: 'anc', rank: 'S', map: 3, bossF: .74, gold: 1.35},
  {n: 8, lv: [85, 100], floors: 7, final: 'boss',        deathmark: true,  best: 'anc', rank: 'S', map: 3, bossF: 1, gold: 1.38, foeK: 1.1, xpK: XPK},
  // the mythic grades (M6.5; the M6 design's 17A, the details of 15 Nov m1 A and m2 A): rank S stays the top rank; Grade IX
  // opens once the Crypt of Ash is cleared, Grade X once three Grade IX dungeons are (mythicTop); pitched near level 94
  // and 100, a floor deeper and two, a master's way more, legendary and ancestral finds more often (find), no new rarity
  {n: 9, lv: [90, 98],   floors: 8, final: 'boss',        deathmark: true,  best: 'anc', rank: 'S', map: 3, bossF: .86, gold: 1.2, find: 1.3, mythic: true, foeK: 1.1, xpK: XPK},
  {n: 10, lv: [96, 104], floors: 9, final: 'boss',        deathmark: true,  best: 'anc', rank: 'S', map: 3, bossF: .88, gold: 1.2, find: 1.6, mythic: true, foeK: 1.1, xpK: XPK}];
export const GMAX = 10;      // (.66 until iq-m5-227, the battle AI's build 4: its plan won Grade VIII 24 of 24 at level; .84 22 of 24)
/* how many floors a site goes down (iq-m5-077, the user, 2 Nov: "increase the average number of levels of each dungeon"):
   its grade's, a short-lived dungeon one fewer (never under one); a site keeps the count it was made with */
export const floorsOf = s => Math.max(1, (s && s.floors) || GRADES[(s && s.grade) || 1].floors);
export const TRANSIENT_FLOORS = grade => Math.max(1, GRADES[grade].floors - 1);
export const gradeOfLevel = L => { for (let g = 8; g >= 1; g--) if (L >= GRADES[g].lv[0]) return g; return 1; };
const RAR = ['com', 'unc', 'rar', 'epi', 'exa', 'leg', 'anc'];
/* the best rarity a dungeon of this grade can drop */
export const capRarity = (grade, rar) => RAR[Math.min(RAR.indexOf(rar), RAR.indexOf(GRADES[Math.max(1, Math.min(10, grade))].best))];
export const roman = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n);

/* ---------------------------------------------------------------- guild rank */
import { RANKS, rankIndex } from './ranks.js';
import { stewardRift } from './rifts.js';      // Hollow Rifts (M6.5)      // (kept in their own small module for the start page, iq-m5-088)
import { ashLean } from './ashcult.js';      // the Cult's web (iq-m5-346)
export { RANKS, rankIndex };
/* renown for a finished contract */
/* how renown grows with the grade (round 3, 28 Oct: rank S late in a three-month road, thresholds unchanged): g^1.35 then,
   re-paced to g^1.62 in the balance pass (iq-m5-060: rank S had drifted past the three months as places, quests and puzzles
   took more of the Company's days; a Grade II win pays a fifth more, Grade VI about 1.6 times, Grade VIII about 1.75 times) */
/* iq-m5-274 (the user, 12 Nov: "Ranks A and S sooner"): the top of the road had drifted slow (rank A about day 2,400 or
   later, rank S some 4,000 days after it), so a contract from Grade V up is worth more: `high` by grade, monotone with the
   grade (V 29.7, VI 32.8, VII 35.1, VIII 39.4 against g^1.62's 13.5, 18.2, 23.4, 29.2), the thresholds unchanged;
   Grades I to IV untouched, so the first 500 days do not move (Grade V opens at rank B) */
/* R8 (the user's choice A of 1 Dec, "tune back to the old pace"): the road to ranks B and A had slowed with the accepted
   pace stores of 14 to 28 Nov (seed 4100: B on day 1,175, A about 2,400); Grade IV's renown 1.75 (rank C to B is earned
   at Grades I to IV) and V to VIII a quarter more, so B lands near day 930 to 950 and A near 1,910 to 2,120 on seeds
   4100 and 6100; ranks F to C and their thresholds unchanged */
/* Grade III pays 15% more (the user, 29 Nov: its masters were made harder in iq-m5-338, so a win is worth more); a part of it given back in iq-m5-432 (1.05 to .96), where raids by monsters had the guild
   climb sooner than before (24 Dec, the user: "drop the ex/renown if needed") */
export const RENOWN_TUNE = {exp: 1.62, high: {2: 1.008, 3: .924, 4: 1.68, 5: 2.75, 6: 2.25, 7: 1.85, 8: 1.9, 9: 1.25, 10: 1.15}};      // (IX and X, M6.5: a little above VIII, under the same caps)
/* 28 Dec, 454: other guilds settled by their strength and more of their squads met inside had one of the pace guard's games a
   sixth over its renown on day 300, so II to IV pay a twenty-fifth less */
/* 25 Dec, 433: finished sets sent whole and squads' finds offered to the Company first gear it sooner; on 431 that took a
   seventh off Grades III and IV to answer, but with 432's own cuts in place it needs none: read on the joined build, a
   seventh less had rank C 31 days late, and 432's numbers keep it about two weeks later than 432 (docs/m5-living.md) */
export function renownFor(site, R, first){
  if (!R.won) return 0;      /* (a lost dungeon pays nothing: it costs, renownLoss below) */
  const g = site.grade; let n = 5*Math.pow(g, RENOWN_TUNE.exp);
  if (first) n *= 3; if (R.flawlessBoss) n *= 1.5;
  n += 2*g*(R.stats && R.stats.lts || 0);      /* (raid manners alone took this to 1.85; joined with the horde's warning and the clerics for 437 it goes back to 2: at 1.85 one of the pace guard's two roads fell under its lowest renown on day 300) */
  return Math.round(n*(RENOWN_TUNE.high[g] || 1)*TRAVEL_K.renown);
}
/* a lost dungeon costs renown (24 Dec, the user: "can we make losing a dungeon us lose renown?"): a share of what a plain
   clear there pays, so a harder dungeon costs more: a fifth for falling back in time, half when all are beaten down. Under
   a win still, so a guild that tries hard fights climbs */
export const LOSS = {back: .2, beaten: .5};      /* (.1 and .3 until 437; the user, 26 Dec: "is the loss amount too little?") */
const plainWin = g => Math.max(renownFor({grade: g}, {won: true}), g > 1 ? plainWin(g - 1) : 0);      /* (never less than the grade below: IX and X pay a little under VIII) */
/* what a place pays of a plain win's renown: the late dungeons near home half, a new land's a little under the whole (sim/downs.js rn) */
export const renownShare = s => s.land ? DOWNS.rn : s.late ? HIGH.rn : 1;
export const renownLoss = (site, beaten) => Math.max(1, Math.round(plainWin(site.grade)*renownShare(site)*(beaten ? LOSS.beaten : LOSS.back)));
/* never below what its present rank needs: what a loss of n takes from a guild of this renown and rank */
export const lossFrom = (renown, rank, n) => Math.max(0, Math.min(n, (renown || 0) - RANKS[rankIndex(rank || 'F')][1]));
/* and for this guild as it stands: what the dungeon's sheet and the lair door say before going in */
export const lossNow = (g, site, beaten) => lossFrom(g.realm.renown, g.realm.rank, renownLoss(site, beaten));
/* the hardest site of each grade must be cleared before the guild can rank past it */
/* the highest grade a rank opens (iq-m5-275, the weave audit): each grade's own rank, so rank S opens Grades VII and VIII;
   the same as the old `rank's index + 1` for Grades I to VII, which never charted Grade VIII even at rank S */
export const gradeTop = rank => { const ri = rankIndex(rank || 'F'); let t = 1; for (let k = 1; k <= 8; k++) if (rankIndex(GRADES[k].rank) <= ri) t = k; return t; };
export const provingSite = grade => SITES.filter(s => s.grade === grade && !s.dyn && !s.late).sort((a, b) => b.level - a.level)[0];
export function rankUp(g){
  const R = g.realm; let i = rankIndex(R.rank), changed = false;
  while (i < RANKS.length - 1 && R.renown >= RANKS[i + 1][1]){
    const need = provingSite(i + 1); if (need && !(R.sites[need.id] && R.sites[need.id].clears)) break;
    i++; R.rank = RANKS[i][0]; changed = true;
    const top = gradeTop(R.rank); note(g, `The guild is now rank ${R.rank}. ${top > i + 1 ? `Grades ${roman(i + 1)} and ${roman(top)}` : `Grade ${roman(i + 1)}`} contracts open up.`, 'gold');
    R.feed.push({day: dayNo(g), text: `Rank ${R.rank}: the guild's name carries further now.`});
  }
  return changed;
}

/* ---------------------------------------------------------------- the map: sites, the town and the roads
   Coordinates are map pixels on a 640 x 1120 canvas. The town and the hall sit in the south; the further north, the
   higher the grade. Each site lists the road node it hangs off. */
/* the continent (sim/world.js): Vellmarch's own layout below is shifted by VELLMARCH_AT to its south-west corner */
export const MAP_W = CONTINENT.w, MAP_H = CONTINENT.h, MAP_TOP = CONTINENT.top || 0;      // (MAP_TOP: the northern band's top, iq-m5-187; the map runs from y MAP_TOP to MAP_H)
const [VX, VY] = VELLMARCH_AT, vm = ([x, y]) => [x + VX, y + VY];
export const TOWN = {id: 'town', name: 'Greywater', x: 318 + VX, y: 1000 + VY};
export const HALL = {id: 'hall', name: '«G» Hall', x: 262 + VX, y: 1046 + VY};
/* road nodes; each road is a chain of nodes */
const VNODES = {
  town: [318, 1000], hall: [262, 1046], s1: [380, 930], s2: [250, 905], s3: [470, 860], s4: [180, 820], s5: [330, 800], s6: [500, 735],
  s7: [140, 690], s8: [300, 650], s9: [430, 600], s10: [560, 560], s11: [210, 520], s12: [350, 470], s13: [110, 420],
  s14: [480, 390], s15: [260, 330], s16: [400, 270], s17: [150, 230], s18: [540, 210], s19: [300, 150], s20: [450, 100]
};
export const NODES = Object.assign(Object.fromEntries(Object.entries(VNODES).map(([k, p]) => [k, vm(p)])), WORLD_NODES);
const VROADS = [
  ['hall', 'town'], ['town', 's1', 's3', 's6', 's10'], ['town', 's2', 's4', 's7', 's13'], ['s2', 's5', 's8', 's11', 's13'], ['s1', 's5'],
  ['s8', 's9', 's10'], ['s9', 's12', 's14', 's18'], ['s11', 's12'], ['s12', 's15', 's17'], ['s15', 's16', 's18'], ['s16', 's19', 's20'], ['s13', 's17', 's19'], ['s6', 's9']];
export const ROADS = [...VROADS, ...WORLD_ROADS];
/* every road the map draws: the roads, and the lanes no journey is planned over (sim/world.js WORLD_LANES, iq-m5-067i) */
export const MAP_ROADS = [...ROADS, ...WORLD_LANES, ...NORTH_ROADS];
/* the new country's ways (iq-m5-187): its road and its trails, spurs off the older graph walked by route() below (sim/travel.js plans them too) but
   never in ROADS, so the realm's draws over ROADS (sim/changes.js pickRoad) stay as they were. TRAIL_WAYS: each trail's chain */
export const TRAIL_WAYS = TRAILS.map(t => t.ways), NORTH_WAYS = [...NORTH_ROADS, ...TRAIL_WAYS];
/* the sites: [id, name, grade, level, node, terrain, blurb] */
const SITE_ROWS = [
  ['millers', "Miller's Barrow", 1, 1, 's1', 'farm', 'A grave mound behind the old mill. Children dare each other to touch it.'],
  ['sexton', "Sexton's Cellar", 1, 4, 's2', 'farm', 'The gravedigger walled up his cellar and moved away. Something scratches at night.'],
  ['hollowoak', 'Hollow Oak Tomb', 1, 8, 's3', 'wood', 'A tomb grown into the roots of a dead oak.'],
  ['catacombs', 'Greywater Catacombs', 2, 11, 's5', 'farm', 'The old town dead, stacked three deep under the hill.'],
  ['bell', 'Drowned Bell Crypt', 2, 15, 's4', 'marsh', 'A chapel sank into the fen. You can still hear its bell.'],
  ['thornfield', 'Thornfield Ossuary', 2, 19, 's6', 'wood', 'Bones sorted by size, by someone very patient.'],
  ['ashfen', 'Ashfen Barrows', 3, 21, 's7', 'wood', 'A ring of barrows where the trees grow grey.'],
  ['palewatch', 'The Pale Watch', 3, 25, 's8', 'hills', 'A watchtower over a crypt. The watch never left its post.'],
  ['gallows', 'Gallows Hill Vault', 3, 29, 's9', 'hills', 'The hanged were buried under the gallows. They did not stay buried.'],
  ['lowkings', "Low Kings' Rest", 4, 31, 's10', 'hills', 'Petty kings buried with their petty treasures.'],
  ['orra', "Saint Orra's Reliquary", 4, 35, 's11', 'marsh', 'The saint\'s bones were stolen. Something else lies in her place.'],
  ['cinderfield', 'Cinderfield Mausoleum', 4, 39, 's12', 'ash', 'The fields around it never stopped smoking.'],
  ['quietbells', 'The Quiet Bells', 5, 42, 's13', 'marsh', 'A drowned abbey whose bells ring without sound.'],
  ['gloamfen', 'Gloamfen Necropolis', 5, 47, 's14', 'marsh', 'A city of the dead, half sunk in black water.'],
  ['sixthdawn', 'Sixth Dawn Sepulchre', 5, 53, 's15', 'ash', 'Built for a dawn that never came.'],
  ['hollowmere', 'Hollowmere Deep', 6, 57, 's17', 'hills', 'A shaft into the hill, older than the realm.'],
  ['sunless', 'The Sunless Abbey', 6, 63, 's16', 'ash', 'Monks who walled out the sun, and then themselves.'],
  ['tallow', 'Tallow-gold Vaults', 6, 68, 's18', 'peaks', 'Where the old kings melted down their candles and their dead.'],
  ['ashencourt', 'The Ashen Court', 7, 72, 's19', 'peaks', 'A court of the dead that still sits in judgement.'],
  ['kingsgrave', 'Kingsgrave', 7, 78, 's20', 'peaks', 'Every king of Vellmarch, and their guards.'],
  ['longstair', 'The Long Stair', 7, 84, 's17', 'peaks', 'A stair cut down into the mountain. Nobody has counted the steps twice the same.'],
  ['ash', 'Crypt of Ash', 8, 88, 's19', 'peaks', 'The crypt beneath the Ashgate. The «G» was founded to keep it shut.'],
  ['oswin', "Oswin's Tomb", 8, 94, 's20', 'peaks', 'The founder\'s tomb. His journal ends at its door.'],
  ['ashgate', 'The Ashgate Approach', 8, 99, 's20', 'peaks', 'The last road. The Hollow breathes up through the stones.']
];
/* each site sits a little off its road node, on its own side */
const OFF = {millers: [34, -8], sexton: [-36, -14], hollowoak: [30, 26], catacombs: [-6, -34], bell: [-40, 10], thornfield: [40, -20], ashfen: [-36, -18],
  palewatch: [-6, -38], gallows: [32, 22], lowkings: [34, 26], orra: [-40, -8], cinderfield: [8, -38], quietbells: [-34, 24], gloamfen: [38, -16],
  sixthdawn: [-40, -10], hollowmere: [-36, 26], sunless: [36, -14], tallow: [32, 24], ashencourt: [-34, -24], kingsgrave: [40, 12], longstair: [36, -26],
  ash: [10, -40], oswin: [-40, -18], ashgate: [44, -40]};
/* the mythic dungeons of the south (M6.5, the user's answer of 17 Nov, 1A): past the Ashgate, two of Grade IX and one of X,
   listed after every other site so no list the realm already draws from moves; charted only once their grade opens
   (sim/realm.js mythicTop). The north's seven come with the north. */
const MYTHIC_ROWS = [
  ['emberthrone', 'The Ember Throne', 9, 93, 's20', 'peaks', 'Under the last ridge past the Ashgate, a throne hall cut for something that never needed to sit. The fire in it has not gone out in a thousand years.'],
  ['hollowheart', 'The Hollowheart', 9, 95, 's19', 'peaks', 'Where the Hollow breathes up through the stones there is a door, and behind it the place the breathing comes from.'],
  ['lastgate', 'The Gate Below the Gate', 10, 100, 's20', 'peaks', 'The Ashgate was built to shut one door. This is the other one.']];
Object.assign(OFF, {emberthrone: [-6, -78], hollowheart: [-96, -74], lastgate: [70, -100]});
Object.assign(OFF, NORTH_OFF);      // the north's own fifty-eight (sim/northdungeons.js, M6.8 to M6.11), listed last so every older site keeps its place
Object.assign(OFF, HIGH_OFF); const LATES = new Set(HIGH_ROWS.map(r => r[0]));      // last of all, for the same reason
Object.assign(OFF, DOWNS_OFF, SOUND_OFF, MERES_OFF); Object.assign(SITE_SET, DOWNS_SET, SOUND_SET, MERES_SET); const LAND_OF = Object.fromEntries([...DOWNS_ROWS.map(r => [r[0], 'downs']), ...SOUND_ROWS.map(r => [r[0], 'sound']), ...MERES_ROWS.map(r => [r[0], 'meres'])]);      // the new lands', after them (sim/newlands.js)
export const SITES = [...SITE_ROWS, ...WORLD_SITES, ...MYTHIC_ROWS, ...NORTH_ROWS, ...HIGH_ROWS, ...DOWNS_ROWS, ...SOUND_ROWS, ...MERES_ROWS].map(([id, name, grade, level, node, terrain, blurb]) => {
  const [nx, ny] = NODES[node], [ox, oy] = OFF[id] || WORLD_OFF[id];
  return {id, name, grade, level, node, terrain, blurb, x: nx + ox, y: ny + oy, floors: GRADES[grade].floors, set: (SITE_SET[id] || {}).set || null, north: ny + oy < 0 || NORTH_IDS.has(id), karrow: !!(SITE_SET[id] || {}).karrow || undefined, special: (SITE_SET[id] || {}).special || undefined, unique: (SITE_SET[id] || {}).unique || undefined, pave: (SITE_SET[id] || {}).pave, vast: (SITE_SET[id] || {}).vast, late: LATES.has(id) || !!LAND_OF[id] || undefined, land: LAND_OF[id], ...(LATES.has(id) ? {floors: GRADES[grade].floors + HIGH.deeper, wits: (SITE_SET[id] || {}).wits || HIGH.wits} : null)};      /* (north: past the old map's top, the north's dungeons, M6.8) */
});
export const siteById = id => SITES.find(s => s.id === id);
/* one of the late dungeons (sim/highdungeons.js) the guild has no word of yet: left out of whatever draws over places
   nobody has heard of, so adding them moves no guild's road before rank C */
export const unheard = (g, s) => !!s.late && !(g && g.realm && g.realm.sites && g.realm.sites[s.id]);
/* the names of passing dungeons that have closed and left the lists (sim/changes.js keeps them in the save), so a piece
   found there still says where (sim/company.js placeName) */
export const GONE = new Map();

/* ---------------------------------------------------------------- entrances
   Each site is a region with 3 to 6 ways in. Each entrance is its own dungeon (its own seed, a level a little off the
   site's) with its own record, so the guild and the rival guilds working the same site rarely meet. */
const ENT_NAMES = {farm: ['North mouth', 'The old well', 'Collapsed cellar', 'Ploughed-in door', 'Shepherd\'s stair', 'Root tunnel'], wood: ['Root tunnel', 'Hollow trunk', 'Moss stair', 'Woodcutter\'s pit', 'Badger run', 'Fallen chapel'],
  marsh: ['Flooded stair', 'Sunken door', 'Reed tunnel', 'Bell tower', 'Drowned nave', 'Eel channel'], hills: ['Watch gate', 'Miners\' cut', 'Cairn door', 'Sheep fold', 'Windy shaft', 'Old quarry'],
  ash: ['Cinder mouth', 'Smoke vent', 'Burnt chapel', 'Charnel gate', 'Ash pit', 'Glass stair'], peaks: ['Ice door', 'High gate', 'Avalanche cut', 'Eagle stair', 'Frozen well', 'Deep road']};
export function entrances(site, g){
  const r = rng(hashSeed('ents', site.id)), n = site.special === 'wound' ? WOUND.ways.length : 3 + Math.floor(r()*4), names = site.special === 'wound' ? WOUND.ways.slice() : r.shuffle(ENT_NAMES[site.terrain].slice());      /* (the Wound's own three ways in, M6.11b) */
  const out = Array.from({length: n}, (_, k) => ({k, name: names[k], off: k === 0 ? 0 : r.int(-1, 2)}));
  // the hidden ways in the guild has found (iq-m5-043: the deep seam's old tunnels, a local legend): only the guild knows
  // them, so no rival party ever comes in by one; a side way in, a level gentler than the site
  if (g) for (const w of hiddenWays(g, site.id)) out.push({k: w.k, name: w.name, off: -1, hidden: true, from: w.from});
  // a way in from inside a city (SF1, D5A; sim/world.js CITY_WAYS): the guild's to use when it sets out from that city,
  // never a rival's (they are given no guild); k 9, between the site's own and the hidden ways
  { const w = g && cityWay(site.id); if (w) out.push({k: 9, name: w.name, off: 0, city: w.place}); }
  return out;
}
/* the hidden ways into a site the guild knows: [{k, name, from, day}] (k from 10 on, so the site's own keep theirs) */
export const hiddenWays = (g, siteId) => (((g.realm || {}).sites || {})[siteId] || {}).hidden || [];
const HIDDEN_NAMES = {seam: ['The old miners\' tunnel', 'The flooded adit', 'The deep seam\'s breach'], legend: ['The legend\'s way', 'The forgotten stair', 'The secret door']};
/* the guild finds a hidden way into a site (a breakthrough in the deep seam, a true legend): {k, name, from}, or null when
   the guild has not charted the site yet or already knows a way in from the same source */
export function addHiddenWay(g, siteId, from, kind, name){      /* (name: a way with a name of its own, sim/sightasks.js) */
  const R = g.realm, st = R && R.sites && R.sites[siteId], S = siteById(siteId); if (!st || !S) return null;
  const H = st.hidden || (st.hidden = []); if (H.some(w => w.from === from) || H.length >= 3) return null;
  const names = HIDDEN_NAMES[kind] || HIDDEN_NAMES.legend, w = {k: 10 + H.length, name: name || names[H.length % names.length], from, day: dayNo(g)}; H.push(w); return w;
}
export function entState(g, site, k){ const st = g.realm.sites[site.id]; if (!st) return null; st.ents = st.ents || {}; return st.ents[k] || (st.ents[k] = {clears: 0, last: null, quietUntil: 0, grown: 0, by: null, byUntil: 0}); }
/* the entrance the Steward goes in by: one nobody has cleared lately, a grown one by preference */
export function pickEntrance(g, site){
  let best = null;
  for (const e of entrances(site, g)){ if (e.city) continue; const es = entState(g, site, e.k);      // (a city's own way in is taken only from the city: sim/trip.js)
    let sc = -Math.abs(e.off)*.5 + (es.grown || 0)*1.5 + (es.clears ? 0 : 1) + (e.hidden ? 1.5 : 0);      // the guild's own way in, by preference
    if ((es.quietUntil || 0) > (g.clock || 0)) sc -= 4; if ((es.byUntil || 0) > (g.clock || 0)) sc -= 5;
    if (!best || sc > best.sc) best = {e, sc}; }
  return best.e;
}

/* ---------------------------------------------------------------- roads: shortest path over the road graph */
const adjOf = () => { const a = {}; for (const road of [...ROADS, ...NORTH_WAYS]) for (let i = 0; i + 1 < road.length; i++){ const p = road[i], q = road[i + 1];
  (a[p] = a[p] || []).push(q); (a[q] = a[q] || []).push(p); } return a; };
let ADJ = adjOf();
/* the roads changed (the seat moved, sim/newseat.js applySeat): the graph laid again and every cache of a way let go
   (sim/travel.js, sim/roads.js and sim/roadline.js register theirs in ROAD_RESET) */
export const ROAD_RESET = globalThis.__IQ_ROAD_RESET || (globalThis.__IQ_ROAD_RESET = []);      /* (on globalThis: the modules load in a ring, and travel.js and roadline.js may register before this one runs) */
export function resetRoads(){ ADJ = adjOf(); WAYS.clear(); for (const f of ROAD_RESET) f(); }
const nd = id => NODES[id];
export function route(from, to){ return routeNodes(from, to).map(nd); }
/* the same way as waypoint ids (sim/roadline.js routeLine draws and walks it along the roads' own curves) */
const WAYS = new Map();      /* (each way once worked out, till the roads change: every guild's parties ask for theirs) */
export function routeNodes(from, to){ const k = from + '>' + to; let w = WAYS.get(k); if (!w){ if (WAYS.size > 6000) WAYS.clear(); WAYS.set(k, w = findWay(from, to)); } return w.slice(); }
function findWay(from, to){
  // Dijkstra over a small graph
  const dist = {[from]: 0}, prev = {}, todo = new Set(Object.keys(NODES));
  while (todo.size){ let u = null; for (const k of todo) if (dist[k] != null && (u === null || dist[k] < dist[u])) u = k; if (u === null) break; todo.delete(u); if (u === to) break;
    for (const v of ADJ[u] || []){ const [x1, y1] = nd(u), [x2, y2] = nd(v), d = dist[u] + Math.hypot(x2 - x1, y2 - y1); if (dist[v] == null || d < dist[v]){ dist[v] = d; prev[v] = u; } } }
  const path = []; for (let k = to; k; k = prev[k]){ path.unshift(k); if (k === from) break; }
  return path;
}
/* the walk from the hall to a site and its length in map pixels */
export function tripPath(site){ const p = route('hall', site.node); p.push([site.x, site.y]); return p; }
export const pathLen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
/* where along a path a fraction f of the way is */
export function along(p, f){
  const L = pathLen(p) * Math.max(0, Math.min(1, f)); let acc = 0;
  for (let i = 1; i < p.length; i++){ const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (acc + s >= L){ const k = s ? (L - acc)/s : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0])*k, p[i - 1][1] + (p[i][1] - p[i - 1][1])*k, p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]]; }
    acc += s; }
  const n = p[p.length - 1]; return [n[0], n[1], 0, 0];
}

/* ---------------------------------------------------------------- time on the hall clock */
export const DAY = 1800, HOUR = DAY / 24;
export const dayNo = g => Math.floor((g.clock || 0) / DAY) + 1;
/* travel time in in-game hours: about 1 hour per 100 map pixels on foot, slower in bad weather, faster with the stables */
export function travelHours(g, site){
  const l = pathLen(tripPath(site)), w = weatherAt(g).slow;
  const stable = Math.min([1, .85, .72, .6][((g.realm || {}).stable) || 0], hasPerk(g, 'coach') ? .6 : 1);      // House Ashcombe lends a coach
  return Math.max(1, Math.round(l / WALK_PX * w * stable * 10) / 10);
}
/* the weather for the current in-game day */
export const WEATHER = {clear: {name: 'Clear', slow: 1}, cloud: {name: 'Overcast', slow: 1}, rain: {name: 'Rain', slow: 1.2}, fog: {name: 'Fog', slow: 1.1}, storm: {name: 'Storm', slow: 1.4}};
/* rain comes in three strengths: a drizzle, rain, and now and then a downpour; a downpour or a storm sends people
   under cover (`shelter`) and slows the roads more */
const RAIN_SEV = {1: {name: 'Drizzle', slow: 1.1}, 2: {name: 'Rain', slow: 1.2}, 3: {name: 'Heavy rain', slow: 1.35}};
export function weatherAt(g, day){
  const d = day || dayNo(g), r = rng(hashSeed('weather', d, (g.realm && g.realm.seed) || 0));
  const k = r.weighted([['clear', 5], ['cloud', 3], ['rain', 2], ['fog', 1.2], ['storm', .6]]);
  const sev = k === 'rain' ? r.weighted([[1, 3], [2, 4], [3, 2]]) : k === 'storm' ? 3 : 1;
  return Object.assign({k, sev}, WEATHER[k], k === 'rain' ? RAIN_SEV[sev] : {}, {shelter: sev >= 3});
}

/* ---------------------------------------------------------------- the realm's state in the guild save */
export function freshRealm(seed){
  const R = {v: 1, seed: seed >>> 0, rank: 'F', renown: 0, sites: {}, trip: null, feed: [], stable: 0, report: null, nextPick: 0};
  for (const s of SITES) if (s.grade === 1 && !s.dyn) R.sites[s.id] = {state: 'charted', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};      /* (never a short-lived site still listed from the guild before: NEW GAME, and a second guild in one process, iq-m5-330) */
  return R;
}
/* how far the guild can see on the map: the Map Room charts every site of the grades its tier allows */
/* the mythic grades' gate (M6.5, m1 A): Grade IX at rank S once the Crypt of Ash is cleared; Grade X once the guild has
   cleared three Grade IX dungeons (a Rift of Grade IX counts); 8 until then */
export function mythicTop(g){ const R = g && g.realm; if (!R || rankIndex(R.rank || 'F') < rankIndex('S')) return 8;
  const S = R.sites || {}; if (!(S.ash && S.ash.clears)) return 8;
  return Object.keys(S).filter(id => S[id].clears && (siteById(id) || {}).grade === 9 && !(siteById(id) || {}).rift).length + (R.mythicIX || 0) >= 3 ? 10 : 9; }      // (R.mythicIX: Rifts of Grade IX cleared, sim/rifts.js)
export function mythicWhy(g, grade){ const top = mythicTop(g); if (grade <= top) return null;
  return rankIndex(g.realm.rank || 'F') < rankIndex('S') ? 'Needs rank S' : grade === 9 || top < 9 ? 'Opens once the Crypt of Ash is cleared' : 'Opens once three Grade IX dungeons are cleared'; }
export function mapReach(g){ const t = (g.rooms || {}).maproom || 0; return [2, 4, 6, 8, 8][Math.min(4, t)]; }      // (tier IV the War Room charts no further, iq-m5-276)
/* bring the sites in line with the guild's rank and Map Room; called whenever either may have changed */
export function chart(g){
  const R = g.realm, reach = mapReach(g), ri = rankIndex(R.rank), told = ri < rankIndex('C') || SITES.some(s => s.late && !s.land && R.sites[s.id]);
  for (const id in LANDS) if (landOpen(g, id) && !(R.landsTold || (R.landsTold = {}))[id]){ R.landsTold[id] = dayNo(g); R.feed.push({day: dayNo(g), text: `The cloud has lifted off ${LANDS[id].name.replace(/^The /, 'the ')}: new country for the guild, with a road in, towns to stay in and dungeons of its own.`, good: true}); }      // (a new land opens with the guild's rank, sim/newlands.js)
  for (const s of SITES){ const st = R.sites[s.id];
    if (s.north && (ri < rankIndex(NORTH_RANK) || (s.karrow && !karrowWalked(g)))) continue;      // the north's dungeons: nothing said of them before the north opens, Karrowdeep's side halls before the Long Dark is walked (M6.8)
    if (s.land ? !landOpen(g, s.land) : s.late && ri < rankIndex('C')) continue;      // the late dungeons: not a word of them before rank C, and no rumour after it either: the cloud, then the chart (sim/highdungeons.js)
    if ((s.grade >= 9 ? s.grade <= mythicTop(g) : s.grade <= Math.min(reach, gradeTop(R.rank))) && (!st || st.state === 'rumour')){ R.sites[s.id] = Object.assign(st || {clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0}, {state: 'charted'}); if (st || (s.late && !s.land && told)) R.feed.push({day: dayNo(g), text: s.late && !s.land ? (Math.hypot(s.x - NODES.hall[0], s.y - NODES.hall[1]) < 400 ? `Another door off the old seat's ledger: the Map Room charts ${s.name}.` : `An old tale turns out to have a road to it: the Map Room charts ${s.name}.`) : `The Map Room charts ${s.name}.`}); }
    else if (!st && !s.late && s.grade <= ri + 2) R.sites[s.id] = {state: 'rumour', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0}; }
  if (!told && SITES.some(s => s.late && !s.land && R.sites[s.id])) R.feed.push({day: dayNo(g), text: `A ledger turned up behind the old seat's chimney: places the last masters locked, a short walk from the hall, and struck off their own map. The guild starts putting them back on.`, good: true});
}
/* the level a site stands at now: sites left alone for a long time grow, up to 3 levels */
export function siteLevel(g, s){ const st = g.realm.sites[s.id]; return s.level + ((st && st.grown) || 0); }
/* sites left alone grow, cleared ones stir again; called once per in-game day */
export function realmDay(g){
  const R = g.realm, day = dayNo(g);
  for (const s of SITES){ const st = R.sites[s.id]; if (!st || st.state !== 'charted') continue;
    const idle = day - (st.last || 0);
    if (st.clears && idle > 9 && st.grown < 3 && (day % 5 === 0)){ st.grown++; R.feed.push({day, text: `${s.name} grows bolder while nobody comes (level ${s.level + st.grown}).`}); } }
  misfitDay(g); refillDay(g); talesDay(g);      // (a tale of a place gone is put away, sim/tales.js) cleared dungeons fill again, now and then with new tenants who travel there (sim/refill.js, iq-m5-188)
}
/* can the guild take this contract at all? returns null if so, or the reason not */
export function blocked(g, s){
  const R = g.realm, st = R.sites[s.id];
  if (s.gone) return 'Gone';
  if (!st || st.state !== 'charted') return 'Not charted yet';
  { const P = R.raids && (R.raids.plan || R.raids.live); if (P && P.mon && P.site === s.id) return 'Empty: its monsters are marching on the hall'; }      /* (the horde is out of it, master and all, sim/monraid.js) */
  if (rankIndex(R.rank) < rankIndex(GRADES[s.grade].rank)) return `Needs rank ${GRADES[s.grade].rank}`;      /* (the grade's own rank, iq-m5-274: the old `grade > rank's index + 1` is the same for Grades I to VII but barred Grade VIII even at rank S, so Act V's dungeons and the Crypt of Ash never opened) */
  if (s.karrow && !karrowWalked(g)) return 'Opens once the Long Dark of Karrowdeep is walked';
  { const AW = auroraWhy(g, s); if (AW) return AW; }      // the Aurora Vault: only on a winter night under the lights (sim/northspecial.js, M6.11b)      // (Karrowdeep's side halls, off the Underway, M6.10)
  if (s.grade >= 9){ const M = mythicWhy(g, s.grade); if (M) return M; }      // the mythic grades (M6.5): the Crypt of Ash, then three Grade IX dungeons
  else if (s.grade > mapReach(g)) return 'Beyond the Map Room\'s reach';
  return null;
}
/* the Steward's pick: the best contract for a party of this level, by the Charter's temperament and the hall's needs */
/* the salt of the Steward's next pick (iq-m5-136, the user's point 1, 7 Nov: the NEXT line flickered between two places):
   one value from the moment the Company sets out on a leg until it sets out on the next (the leg's start), so the pick
   named on the realm card while it travels, fights, camps or waits is the one it makes; never the clock, which changed
   the pick every second while it was out, and every hour while it waited for someone to rejoin it */
export const pickSalt = T => !T ? 0 : T.start != null ? T.start : T.readyAt != null ? T.readyAt : 0;
/* the Steward's sense (iq-m5-302b, the user, 17 Nov: "heroes still go back to the lowest dungeons"; "limit the distance
   the steward will send the heroes ... he shouldnt send them halfway across the map just because he recently cleared
   the area, unless its quest related or with a purpose besides just dungeoning"): an ordinary contract never more than
   `below` levels under the party (a dungeon's level is its own, so a far easier one teaches little and is a walkover),
   a first clear's pull only near the party's level, and nothing past `reach` hours on foot while anything that fits
   lies nearer (the cleared places near by taken again, thin pickings and all); an urgent notice or a patron's contract
   is a purpose of its own and goes past both; quests, the story and the player's own pick never pass through here */
export const STEWARD_PICK = {below: 4, reach: 10};
export function pickContract(g, partyLv, focus, from, salt, only, ease = 0){      // (only: the Steward's own narrowing, company.js freshFirst; ease: levels easier while the Company's gear is behind, company.js gearEase)
  const T = (g.charter || {}).temperament || 'Steady', top = partyLv + ({Bold: 2, Steady: 0, Careful: -2})[T] - ease;
  let cands = SITES.filter(s => !blocked(g, s) && (!only || only(s)));
  if (!cands.length) return null;
  { const purpose = s => (g.town && g.town.urgent && g.town.urgent.site === s.id) || patronFor(g, s.id) || ashLean(g, s).purpose, hrs = s => from ? Math.hypot(s.x - from[0], s.y - from[1]) / WALK_PX : 0;
    const low = s => siteLevel(g, s) < partyLv - STEWARD_PICK.below && !purpose(s), far = s => hrs(s) > STEWARD_PICK.reach && !purpose(s);
    const ok = cands.filter(s => !low(s) && !far(s)); if (ok.length) cands = ok; else { const ok2 = cands.filter(s => !low(s)); if (ok2.length) cands = ok2; } }
  const R = g.realm, r = rng(hashSeed('pick', (salt != null ? salt : g.clock) | 0, R.seed));      // salt: the hour the Company is ready to set out, so the Steward's choice can be named before it is made (company.js stewardPreview)
  let best = null;
  for (const s of cands){
    const L = siteLevel(g, s), st = R.sites[s.id];
    if (L > top + 1 && cands.some(q => siteLevel(g, q) <= top + 1)) continue;     // never above the Charter's reach while something fits
    if (GRADES[s.grade].deathmark && (g.charter.edicts || []).includes('nodeathmark')) continue;
    const RF = stewardRift(g, s); if (!RF.ok) continue;      // a Hollow Rift only under the Charter's RIFTS: THE STEWARD'S (sim/rifts.js)
    let sc = 10 - Math.abs(top - 1 - L)*1.2;                                         // close to the party's level, a touch under
    if ((st.quietUntil || 0) > (g.clock || 0)) sc -= 4;                              // cleared lately: thin pickings
    if (!st.clears && L >= partyLv - STEWARD_PICK.below) sc += 4;                    // a first clear: renown (near the party's level only, iq-m5-302b)
    if (g.town && g.town.urgent && g.town.urgent.site === s.id) sc += 5;             // the red ribbon on the guild board
    if (patronFor(g, s.id)) sc += 5;                                                 // a noble house's patron contract
    if (st.grown) sc += 2*st.grown;                                                  // stirred and growing: richer
    if (focus && Object.keys(focus).length) sc += 1.5;                               // any contract can serve an objective; deeper ones more
    if (st.last && dayNo(g) - st.last < 1) sc -= 3;                                  // a change of scene
    if (s.late && st.remember) sc -= HIGH.shy*st.remember;      // let be a while (highdungeons.js)
    if (from){ const w = cityWay(s.id), P = w && placeOf(w.place), at = P && NODES[P.node], dw = at && Math.hypot(at[0] - from[0], at[1] - from[1]) < 1 ? 0 : Infinity;      // (a city's own way in: no road at all from the city, SF1)
      sc -= .3 * Math.min(dw, Math.hypot(s.x - from[0], s.y - from[1])) / 95; }            // hours on the road: nearer work first (realism, 28 Oct)
    sc += commLean(g, s).sc + RF.lean + ashLean(g, s).sc;      /* (the Cult's cells, a scheme's and a Herald's hold, sim/ashcult.js, iq-m5-346) */      // a commission it would serve on the guild board, a pinned one more (sim/commissions.js, iq-m5-203)
    sc += r()*1.5;
    if (!best || sc > best.sc) best = {s, sc};
  }
  return best && best.s;
}

/* road events: the Events and Quest Engine (sim/events.js) */

function note(g, text, kind){ g.notes = g.notes || []; g.notes.push({t: Date.now(), text, kind}); if (g.notes.length > 20) g.notes.shift(); }

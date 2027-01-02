/* The treasure room, its guards, and raids on the hall.
   The stash and the coffers live in the treasure room. Each level (Strongroom to Deep vault) holds more, gives two more
   lock slots and keeps a larger safe reserve of gold; locked items and the safe reserve are never taken. Heroes on guard
   duty are paid a hero's daily wage, earn a little XP and rotate in 8-hour shifts (Loyal guards never leave the post;
   Greedy ones may skim, and it shows in the ledger). Raider and nemesis rivals in the guild's power band scout the hall,
   then raid it a day later; the raid plays out on the hall map with the combat engine (run.js newRaid). A failed defence
   follows the plan's loss rules. Everything here is seeded from the hall clock, so it replays exactly. */
import { roomT } from './wreck.js';      // a room monsters have wrecked gives nothing till the masons mend it (24 Dec)
import { earnIn } from './squadnames.js';
import { awayFromHome } from './rivalcamps.js';      // a guild's party away at its forward camp does not raid (14 Dec)
import { emJoins, emParty, EMB, emComes } from './emeritus.js'; import { emToBed, emRise } from './emrest.js';      // Alastair in battle (1 Dec)
import { gemSpent } from './gemkeep.js';      // gems truly gone by design, the policing's count (iq-m5-353)
import { armsHome } from './rivalarms.js';      /* a great guild's own arms (iq-m5-353) */
import { whole } from './numfmt.js';
import { KINDS as BEAST_KINDS } from './beastdata.js';      // a great mount's tier (CG1)
import { bossSpec } from './monsters.js';
import { rng, hashSeed } from './rng.js';
import { allyDefence, defenceDone } from './together.js';      // allies at the hall's defence (iq-m5-291)
import { guestDefenders } from './allyasks.js';      // an ally's hero standing the watch at the hall for a day (iq-m5-344, 9A)
import { familyDay } from './alastair.js';      // Alastair, Master Emeritus, and his family come home (iq-m5-321)
import { cultParty, afterAssault } from './cult.js';
import { hasPerk } from './houses.js';
import { DAY, HOUR, dayNo, powerAt, gradeOfLevel, xpNeed, gainXp, capRarity, siteById, GRADES, renownFor, route, rankIndex, SITES } from './realm.js';
import { nightLegs, hourOfClock, legAt } from './travel.js';
/* a lost raid's renown: at most this many wins' worth at the guild's grade (iq-m5-060) */
export const RAID_RENOWN_WINS = 8;
import { guildLevel, injured, lockSlotsAt, VAULT_LV, postBound, oldBeds } from './hall.js';
import { orderOf } from './muster.js';
import { hasTrait } from './people.js';
import { sellPrice, makeItem, starterKit } from './items.js';
import { bestiaryBonus } from './monsters.js';
import { monHour, monInputs, monPrep, settleMon, monNeed } from './monraid.js';      // monsters at the hall (24 Dec)
import { ridersFor, largeRaid, ridersAfter } from './riders.js';      // those the guild once helped (29 Dec)
import { pickLine, fitted, raidNeed } from './defence.js';      // who holds the line (27 Dec)
import { gateInputs, settleGate } from './gatebeast.js';
import { northWait } from './northrivals.js';
import { avgLv, homeHands, rivalChat, touchRival } from './rivals.js';
import { addToStash, tidy } from './guild.js';
import { hallCondition } from './hallgrid.js';
import { WINGS, wingState } from './wings.js';
import { memorialState } from './monuments.js';
import { relicPower, withRelics, stealRelic, takeRelic, fixRelics, RELICS } from './relics.js';
import { the, The } from './words.js';
import { spend } from './ledger.js';
import { raidWarnDays, members as householdOf, shelterOf, stateOf } from './household.js';
import { beggarWarn } from './puhooks.js';      // the Beggar King's children (iq-m5-189)
import { bellHour } from './militiabell.js';      // the bell rung in each town the raiders pass (iq-m5-216)
import { fortDef, fortTier, insurePayout } from './warchest.js';      // the walls, gatehouse and towers; insurance on the vault (iq-m5-276)
import { noteRaidOnUs, warHour } from './warband.js';      // the count towards a truce, a captured banner taken back (iq-m5-276)
/* relics the Ashen Cult carried off: kept by the Cult (the end game will want them back) */
const fixCultRelics = g => { const R = g.realm; R.cult = R.cult || {}; return R.cult.relics || (R.cult.relics = []); };

const clone = o => JSON.parse(JSON.stringify(o));
export const vaultTier = g => (g.rooms || {}).vault || 0;
export const vaultName = g => VAULT_LV[vaultTier(g)];
export const lockSlots = g => lockSlotsAt(vaultTier(g));
export const lockedCount = g => g.stash.filter(it => it.locked).length;
/* the safe reserve: a sum the raiders can't reach, by level, in the guild's own money (tune) */
import { SAFE } from './vaultfill.js';      // (the table shared with the room's dressing and its talk, iq-m5-311)
import { touchK } from './touches.js';      // the trophy hall's watch bell and iron-bound door, the infirmary's cabinet (the owner, 12 Dec)
export const safeGold = g => Math.round(SAFE[vaultTier(g)] * 1000 * powerAt(guildLevel(g)) / 720);
export const exposedGold = g => Math.max(0, (g.gold || 0) - safeGold(g));
/* what raiders can carry off: unlocked items, best first, less the best few the secret compartment hides */
export function exposedItems(g){
  const hidden = 10*((g.perks || {}).vault || 0);
  return g.stash.filter(it => !it.locked && !it.keepsake).sort((a, b) => sellPrice(b) - sellPrice(a) || b.power - a.power).slice(hidden);
}
export const BOSS_NAME = {boss: 'the Bone Warden', gravecaller: 'the Gravecaller', sentinel: 'the Ashen Sentinel'};

export function fixVault(g){
  const R = g.realm; if (!R) return null;
  const RR = R.raids || (R.raids = {}), D = {plan: null, live: null, protectUntil: 0, last: null, stolen: [], ledger: [], log: []}; for (const k in D) if (RR[k] === undefined) RR[k] = D[k];     // in place
  // trophies: one for every site whose boss the guild has put down (older saves earn theirs from the record)
  if (!Array.isArray(g.trophies)){ g.trophies = [];
    for (const [id, st] of Object.entries(R.sites || {})) if (st.clears){ const s = siteById(id); if (s) g.trophies.push(trophyOf(s, st.last || 1)); } }
  return R.raids;
}
// a site's trophy: its own master's (sim/monsters.js bossSpec, iq-m5-054), or the hand-made one's where it is kept
/* a northern master's own mark on its family's head (CG4, view/trophyart.js MARKS), by its site, so no two of a family alike in a region */
export const NORTH_MARKS = ['crown', 'rime', 'chains', 'runes', 'broken', 'crest', 'nosering', 'tines', 'fangs', 'helm', 'beads', 'warpaint'];
let MARK_OF = null;      // (each family's masters in a region numbered in a fixed order: none alike under nine of a family)
const markOf = s => { if (!MARK_OF || !(s.id in MARK_OF)){ MARK_OF = {}; const by = {}; for (const q of SITES.filter(q => q.north && !q.dyn).sort((a, b) => a.id < b.id ? -1 : 1)){ const b = bossSpec(q), k = q.region + '|' + (b ? b.fam : ''); by[k] = (by[k] || 0) + 1; MARK_OF[q.id] = NORTH_MARKS[(by[k] - 1) % NORTH_MARKS.length]; } }
  return MARK_OF[s.id] || NORTH_MARKS[0]; };
const trophyOf = (s, day) => { const b = bossSpec(s); return b ? {site: s.id, name: `The head of ${b.name}, master of ${s.name}`.replace(/ of The /, ' of the '), grade: s.grade, day, fam: b.fam, look: s.special || s.unique ? 'north:' + (s.special || s.unique) : 'fam:' + b.fam + (s.north ? '@' + markOf(s) : '')}
  : {site: s.id, name: `${BOSS_NAME[GRADES[s.grade].final]} of ${s.name}`.replace(/^t/, 'T'), grade: s.grade, day}; };
export const siteTrophy = s => trophyOf(s, 0);      // (for the checks)
/* How the trophies are shown as they pile up (round 2, 28 Oct): never crammed. Without a Trophy hall the first three
   hang on a rough rack by the hearth; the Trophy hall shows 6 mounts (tier 1), 12 mounts and 2 pedestals (tier 2), or
   20 mounts, 4 pedestals and a centrepiece (tier 3). The most famous kill is the centrepiece, named monsters stand on
   the pedestals, the best and newest of the rest hang on the walls by grade from the door inward, and the others wait
   in trophy chests (shown as a count) until a better spot opens. A stolen trophy leaves an empty hook with a tag while
   it can still be won back. Pure: the hall view (view/hallmap.js) places what this returns. */
export const TROPHY_SHOW = [{mounts: 3, peds: 0, centre: false, rack: true}, {mounts: 6, peds: 0, centre: false}, {mounts: 12, peds: 2, centre: false}, {mounts: 20, peds: 4, centre: true}, {mounts: 26, peds: 6, centre: true}, {mounts: 32, peds: 8, centre: true}];      // (iq-m5-218, G3: the trophy hall's gallery and great hall)
export const trophyLook = t => t.look ? t.look : t.named ? 'fam:' + (t.fam || 'beast') : t.site && siteById(t.site) ? GRADES[siteById(t.site).grade].final : 'gravecaller';
/* great mounts (the M6 design's addition 27, iq-m5-277): a great beast's head or a giant's from beyond a lair goes up on the
   trophy room's back wall as a great mount, so many by the room's tier (the rest wait in the chest) */
export const GREAT_MOUNTS = [1, 2, 2, 3, 4, 5];
export const isGreat = t => !!(t && (t.beast || t.giant || /^(beast|giant):/.test(String(t.site || ''))));
/* a great mount's tier (CG1, the collections design: "beasts' trophies by kind and tier, the elder ones on the trophy hall's
   great wall"): its beast's tier, or a giant's; the great wall takes the elder, the great and the giants first, and a lesser
   beast's head the great wall has no room for hangs on a plaque with the others rather than waiting in the chest */
export const trophyTier = t => !t ? null : t.beast && BEAST_KINDS[t.beast] ? BEAST_KINDS[t.beast].tier : (t.giant || /^giant:/.test(String(t.site || ''))) ? 'giant' : isGreat(t) ? 'lesser' : null;
/* the trophy hall's shelf of smaller finds by its tier (iq-m5-311): of what would wait in the chest, the best few set out
   on a shelf by the back wall; and o.best: the great hall's best few (view/hallmap.js by its condition), the most famous
   after the trophy hall's own centrepiece, each trophy shown once */
export const TROPHY_SHELF = [0, 3, 4, 5, 6, 8];
export function trophyDisplay(g, o){
  fixVault(g); const tier = Math.min(5, (g.rooms || {}).trophy || 0), S = TROPHY_SHOW[tier], great = isGreat, greatAll = g.trophies.filter(great).sort((a, b) => (b.grade || 1) - (a.grade || 1) || (b.day || 0) - (a.day || 0)), greats = greatAll.slice(0, GREAT_MOUNTS[tier]);      // (a great beast's head or a giant's goes up as a great mount, iq-m5-277)
  const plaqued = greatAll.slice(GREAT_MOUNTS[tier]).filter(t => trophyTier(t) === 'lesser'), all = g.trophies.filter(t => !great(t)).concat(plaqued);
  const fame = x => (x.grade || 1)*10 + (x.named ? 4 : 0) + (GRADES[x.grade] && GRADES[x.grade].deathmark ? 2 : 0);
  const centre = S.centre && all.some(t => !great(t)) ? all.filter(t => !great(t)).sort((a, b) => fame(b) - fame(a) || (a.day || 0) - (b.day || 0))[0] : null;
  const nBest = tier && o && o.best ? o.best : 0, best = nBest ? all.filter(x => x !== centre).sort((a, b) => fame(b) - fame(a) || (a.day || 0) - (b.day || 0)).slice(0, nBest) : [];
  const rest = all.filter(x => x !== centre && !best.includes(x)), peds = rest.filter(x => x.named).sort((a, b) => b.grade - a.grade || b.day - a.day).slice(0, S.peds);
  const R = (g.realm && g.realm.raids) || {}, taken = (R.stolen || []).filter(s => s.trophy).map(s => Object.assign({}, s.trophy, {taken: true, by: s.name})).slice(0, S.mounts);
  const hang = rest.filter(x => !peds.includes(x)).sort((a, b) => b.grade - a.grade || b.day - a.day).slice(0, Math.max(0, S.mounts - taken.length));
  const shelf = rest.filter(x => !peds.includes(x) && !hang.includes(x)).sort((a, b) => b.grade - a.grade || b.day - a.day).slice(0, TROPHY_SHELF[tier]);
  const mounts = hang.concat(taken).sort((a, b) => a.grade - b.grade || (a.day || 0) - (b.day || 0));      // by grade from the door inward
  return {tier, rack: !!S.rack, mounts, peds, centre, greats, best, shelf, chest: all.length - (centre ? 1 : 0) - best.length - peds.length - hang.length - shelf.length + greatAll.length - greats.length - plaqued.length, cap: S};
}
/* a first clear hangs the boss's trophy in the hall */
export function addTrophy(g, s){ fixVault(g); if (g.trophies.some(t => t.site === s.id)) return; g.trophies.push(trophyOf(s, dayNo(g))); }
function ledger(g, text, gold, bad){ const R = g.realm.raids; R.ledger.push({day: dayNo(g), text, gold, bad: !!bad}); if (R.ledger.length > 30) R.ledger.splice(0, R.ledger.length - 30); }
function feed(g, text, o){ const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }

/* ---------------------------------------------------------------- guards */
/* a guard is paid a hero's daily wage, the same as any rival guild pays its heroes */
export const guardWage = h => Math.max(1, Math.round(12 * powerAt(h.lv || 1) / 720));
/* who stands guard this hour: shifts of 8 hours rotate through the guards, so about two in three are on post and the
   rest asleep in the barracks; a Loyal guard never leaves the post */
export function guardShift(g, hour, away){
  const out = new Set(away || []), all = Object.entries(g.heroes).filter(([n, h]) => h.duty === 'guard' && !injured(g, h) && !out.has(n)).map(([n]) => n).sort();
  const loyal = all.filter(n => postBound(g.heroes[n])), rest = all.filter(n => !postBound(g.heroes[n])), shift = Math.floor((hour % 24) / 8);
  const sleep = rest.length >= 2 ? rest.filter((n, i) => i % 3 === shift) : [];
  return {post: all.filter(n => !sleep.includes(n)), sleep};
}
/* the defence rating: the guards on post (their level against the guild's and their acumen) and what the treasure room's
   level puts in a raider's way */
const TIER_DEF = [0, 8, 16, 26, 36, 48];
export function defence(g, hour, away){
  const gl = guildLevel(g), sh = guardShift(g, hour == null ? Math.floor(((g.clock || 0) % DAY) / HOUR) : hour, away);
  let s = TIER_DEF[vaultTier(g)];
  for (const n of sh.post){ const h = g.heroes[n]; s += 10 * Math.min(1.6, powerAt(h.lv || 1) / powerAt(gl)) * (.5 + (h.acumen || .6)) * (hasTrait(h, 'vigilant') ? 1.15 : 1); }
  for (const n of sh.sleep){ const h = g.heroes[n]; s += 4 * Math.min(1.6, powerAt(h.lv || 1) / powerAt(gl)); }
  return Math.round(s);
}
/* once a day: wages, a Greedy guard's skimming, and stolen goods passing out of reach */
export function vaultDay(g){
  const R = fixVault(g); if (!R) return; familyDay(g, feed); emRise(g);      /* the Master Emeritus and his family come home (iq-m5-321) */
  const r = rng(hashSeed('vaultday', dayNo(g), g.realm.seed)), gs = powerAt(guildLevel(g)) / 720;
  let wages = 0; const unpaid = [];
  for (const [n, h] of Object.entries(g.heroes)) if (h.duty === 'guard'){ const w = guardWage(h); if (g.gold >= w){ spend(g, w, 'wages'); wages += w; } else { unpaid.push(n); h.mood = Math.max(-1, (h.mood || 0) - .15); } }
  if (wages) ledger(g, 'Guard wages', -wages);
  if (unpaid.length) ledger(g, `No gold for ${unpaid.join(', ')}'s wages`, 0, true);
  for (const [n, h] of Object.entries(g.heroes)) if (h.duty === 'guard' && hasTrait(h, 'greedy') && !injured(g, h) && r() < .3){
    const amt = Math.round(Math.min(exposedGold(g)*.02, 40*gs)); if (amt >= 1){ spend(g, amt, 'other'); ledger(g, `${n} skimmed from the coffers`, -amt, true); } }
  R.stolen = R.stolen.filter(s => { if (s.until > g.clock) return true; feed(g, `What ${s.name} took from the hall is beyond recovery now.`, {bad: true}); return false; });
}

/* ---------------------------------------------------------------- raids */
const inBand = (lv, gl) => lv >= gl*.75 - 2 && lv <= gl*1.35 + 3;
/* what a raid would be worth to a raider: the gold above the reserve and the best five pieces in reach */
export const raidWorth = g => exposedGold(g) + exposedItems(g).slice(0, 5).reduce((a, it) => a + sellPrice(it), 0);
/* every in-game hour: a raid under way ends, a scouted raid begins, or a raider or nemesis in the guild's power band sends
   scouts. hr: the hour number on the hall clock; away: the heroes out of the hall */
export function raidHour(g, hr, away){
  const R = fixVault(g), RL = g.realm; if (!R || !RL.rivals) return;
  if (RL.war || rankIndex(RL.rank || 'F') >= 3) warHour(g);      // our raids on rival halls: scouts back, the warband's raid begun and settled, the Steward's look (iq-m5-276, sim/warband.js)
  if (R.live && R.live.pend) monPrep(g, 0);      /* (the raid's end worked out at least as far as now) */
  if (!R.live) monHour(g, hr);
  if (R.live || R.justSettled){ R.justSettled = false; if (R.live && g.clock >= R.live.end) settleRaid(g); return; }      /* (settled already this hour by raidDue: the hour as it was) */
  if (R.plan){ if (R.plan.road && !R.plan.cult && !R.plan.mon) bellHour(g, R.plan, raidersAt(g), (RL.rivals.list || []).find(z => z.id === R.plan.by));      // the towns on their road ring their bells as they pass (words only: the raid's fight and hour unchanged)
    if (g.clock >= R.plan.at) startRaid(g, hr, away); return; }
  if (g.clock < (R.protectUntil || 0)) return;
  // a guild the warband raided rides back for revenge within days (iq-m5-276, the M6 design's 6A; sim/warband.js), on a
  // stream of its own so the other guilds' dice are as they were
  { const W = RL.war; if (W && W.revenge) for (const [id, V] of Object.entries(W.revenge)){ if (g.clock < V.from || g.clock > V.until) continue;
      const q = RL.rivals.list.find(z => String(z.id) === id); if (!q || !q.alive || q.trip || awayFromHome(q) || q.heroes.length < 3 || ((W.truce || {})[q.id] || 0) > g.clock) continue;      /* (a guild whose party is at its forward camp is not home to ride on the hall, sim/rivalcamps.js) */
      const rr = rng(hashSeed('revenge', hr, RL.seed, q.id)); if (rr() < REVENGE_P){ delete W.revenge[id]; scout(g, q, rr, true); return; } } }
  const gl = guildLevel(g), gs = powerAt(gl) / 720, worth = raidWorth(g);
  if (worth < 400*gs) return;                                                     // nothing worth the risk
  const r = rng(hashSeed('raidhour', hr, RL.seed)), def = defence(g, hr % 24, away);
  const want = Math.min(1.5, worth / (3000*gs)) * Math.max(.3, Math.min(1.5, 1.5 - def/60));
  const truce = (RL.war && RL.war.truce) || {};
  for (const q of RL.rivals.list){
    if (!q.alive || q.trip || awayFromHome(q) || q.heroes.length < 3 || q.stand >= 20 || !inBand(avgLv(q), gl) || (truce[q.id] || 0) > g.clock || northWait(g, q)) continue;      // (and never over the shut passes, R8 N-RIV)      // (a truce holds both ways, iq-m5-276)
    const p = ((q.stand < -60 ? RAID_P.nemesis : 0) + (q.style === 'raider' ? RAID_P.raider : 0) + .5*RAID_P.nemesis*Math.min(2, q.grudge || 0)) * want;      // a grudge from an ambush on the road (sim/rivals.js) brings raids
    if (p && r() < p){ scout(g, q, r); return; }
  }
  jointRaidHour(g, hr, gl, want);      // several hostile guilds raiding the hall together (iq-m5-337a, P4), on a stream of its own after every single guild's dice
}
/* several hostile guilds raiding the hall together (iq-m5-337a, the user's P4, A): rare, from rank C, warned a day ahead at
   least; two or three guilds that count the guild Rival or Nemesis, each riding from its own home with its warband, joined
   as one raid at the gate. The Steward reads the defence and calls squads home as for any raid (sim/raidcall.js readDefence
   reads every warband), allies answer the call (sim/together.js allyDefence), and the takings are shared among the
   raiders by heads. Never two at once (there is one plan), never while another raid is scouted or under protection. On a
   stream of its own, so the single guilds' raids before it roll as they did */
export const JOINT_RAID = {rank: 'C', p: .0016, gap: 28, most: 3, each: [5, 7], total: 16, cut: .62};
const hostile = q => (q.stand || 0) < -20;
export function jointRaidHour(g, hr, gl, want){
  const R = g.realm.raids, RL = g.realm; if (R.plan || R.live || rankIndex(RL.rank || 'F') < rankIndex(JOINT_RAID.rank)) return false;
  const day = dayNo(g); if (day - (R.jointLast != null ? R.jointLast : -1e9) < JOINT_RAID.gap) return false;
  const truce = (RL.war && RL.war.truce) || {}, pacts = new Set((((RL.together || {}).pacts) || []).map(x => x.id));
  const C = RL.rivals.list.filter(q => q.alive && !q.cult && !q.trip && !awayFromHome(q) && q.heroes.length >= 3 && hostile(q) && !pacts.has(q.id) && !((truce[q.id] || 0) > g.clock))      /* (no guild's own band: the whole warband's, below, the user 26 Nov) */
    .sort((a, b) => (a.stand || 0) - (b.stand || 0) || a.id - b.id);
  if (C.length < 2) return false;
  const r = rng(hashSeed('jointraid', hr, RL.seed)); if (r() >= JOINT_RAID.p*Math.max(.5, want || 1)) return false;
  const n = C.length >= 3 && r() < .4 ? 3 : 2, band = C.slice(0, Math.min(C.length, n + 1)), lead = band[0], rest = band.slice(1);
  while (rest.length > n - 1) rest.splice(r.int(0, rest.length - 1), 1);
  if (!jointInBand(jointStrength(g, {by: lead.id, name: lead.name, joint: rest.map(z => ({id: z.id, name: z.name}))}), gl, 1 + rest.length)) return false;
  scout(g, lead, r, false, rest); return true; }
/* the no-farming rule read on the joint warband as a whole (iq-m5-337a, the user's decision of 26 Nov: no target win rate,
   the outcome the fight of the real heroes alone; "if a higher rank guild sends 4 parties and i have one we should lose"):
   the warband's combined strength (each raider's power at their level, every guild's warband as it would ride) is never
   less than two warbands at the bottom of a single raid's band, nor more than as many warbands as there are guilds at its
   top; inside that, nothing is tuned towards any share of wins */
export function jointStrength(g, P){ return jointRaiders(g, P, {int: () => 0}).reduce((a, h) => a + powerAt(Math.max(1, h.lv || 1)), 0); }
export function jointBand(gl, n){ return [2*JOINT_RAID.each[0]*powerAt(Math.max(1, gl*.75 - 2)), n*JOINT_RAID.each[1]*powerAt(gl*1.35 + 3)]; }
export const jointInBand = (S, gl, n) => { const [lo, hi] = jointBand(gl, n); return S >= lo && S <= hi; };
/* the guilds of a raid (the lead first) and its name in words: "the Red Hand, Ashmark and the Gullwings" */
export const raidGuilds = P => P ? [{id: P.by, name: P.name, cols: P.cols}].concat(P.joint || []) : [];
export const raidNames = P => { const N = raidGuilds(P).map(x => x.name); return N.length > 1 ? N.slice(0, -1).join(', ') + ' and ' + N[N.length - 1] : N[0] || ''; };
/* the raiders a joint raid brings: each guild's best by its share, JOINT_RAID.total in all; r for each guild's count
   ({int: () => 0} for the Steward's reading: as many as they may bring) */
export function jointRaiders(g, P, r){ const L = (g.realm.rivals || {}).list || [], out = [];
  for (const x of raidGuilds(P)){ const q = L.find(z => z.id === x.id); if (!q || !q.alive || q.heroes.length < 3) continue;
    const k = Math.min(q.heroes.length, Math.max(JOINT_RAID.each[0], Math.min(JOINT_RAID.each[1], warbandSize(g, q, r) - 1)));
    for (const h of homeHands(q, g.clock || 0).slice().sort((a, b) => b.lv - a.lv).slice(0, k)) out.push({cls: h.cls, lv: h.lv, name: h.name, guild: q.id, rank: q.rank}); }
  return out.slice(0, JOINT_RAID.total); }
/* the raids kept to be watched again, newest last, and one of them by its start (iq-m5-136) */
export const RAID_REPLAYS = 3;
export const raidReplays = g => ((g.realm && g.realm.raids && g.realm.raids.replays) || []);
export const raidReplay = (g, at) => raidReplays(g).find(e => e.at === at) || null;
/* when a raid comes, in words: "in about 5 hours", "within the hour" */
const raidWhen = (g, at) => { const h = Math.max(0, (at - (g.clock || 0)) / HOUR); return h < 1 ? 'within the hour' : `in about ${Math.round(h)} hour${Math.round(h) === 1 ? '' : 's'}`; };
/* the countdown the header and the feed show for a raid scouted (iq-m5-136): {hours, words} or null when none is coming */
export function raidCountdown(g){ const R = g.realm && g.realm.raids, P = R && R.plan; if (!P) return null;
  const hrs = Math.max(0, ((P.at || 0) - (g.clock || 0)) / HOUR); return {hours: Math.round(hrs), words: hrs < 1 ? 'any moment' : `in ${Math.round(hrs)} h`}; }
/* how often a raider (or a nemesis) in the band decides on the guild in a given hour (tune: tools/raidtest.mjs) */
export const RAID_P = {raider: .0012, nemesis: .004};
/* a raided guild's chance an hour to ride back for revenge while its window is open (iq-m5-276): about two in three do */
export const REVENGE_P = .012;
function scout(g, q, r, revenge, joint){
  const R = g.realm.raids;
  // the household's own scouts see them sooner: the raid is spotted two days ahead instead of one (sim/household.js)
  // (iq-m5-189: the Beggar King of Highmoor's children watching the roads see them a day sooner, never past two days;
  // the raid's odds never change, only how early the guild hears, sim/puhooks.js beggarWarn)
  const hh = raidWarnDays(g), ahead = Math.min(2, hh + beggarWarn(g)) + touchK(g, 'raidWarn'), beg = Math.min(2, hh + beggarWarn(g)) > hh;      // (the trophy hall's watch bell: a quarter day sooner, past the two days, sim/touches.js)
  R.plan = {by: q.id, name: q.name, cols: q.banner.cols, at: (g.clock || 0) + Math.round(DAY*ahead) + r.int(-3, 3)*HOUR, seen: g.clock || 0, tries: 0, ahead};
  if (joint && joint.length){ const P = R.plan; P.at = Math.max(P.at, (g.clock || 0) + DAY + 2*HOUR);      /* (a joint raid is warned a day ahead at least, iq-m5-337a) */
    P.joint = joint.map(z => ({id: z.id, name: z.name, cols: z.banner.cols})); R.jointLast = dayNo(g); jointRoads(g, P, q, joint); }
  else raidRoad(g, q, R.plan);      // the raiders set out from their own home in time to arrive when the raid comes (iq-m5-197)
  { const A = allyDefence(g, R.plan); if (A.length) R.plan.allies = A; }      // allies who can be at the hall in time ride to hold it with the guild (iq-m5-291, 13A)
  touchRival(g, q, -5, 'raid', 'Their scouts were seen watching «G»\'s hall.'); for (const z of joint || []) touchRival(g, z, -5, 'raid', 'Their scouts were seen watching «G»\'s hall beside other raiders.');
  emComes(g, 'raid', q.cult ? 'the Ashen Cult' : q.name, feed, null, R.plan.at);      // Alastair will hold the great hall, said beforehand (sim/emeritus.js)
  if (revenge) feed(g, `${q.name} have not forgotten the warband at their gate: they ride for revenge.`, {bad: true, col: q.banner.cols[0], rival: q.id});
  if (joint && joint.length){ feed(g, `Scouts in ${raidNames(R.plan)} colours were seen watching the hall together. They mean to raid it as one, ${raidWhen(g, R.plan.at)}: each warband rides from its own home.`, {bad: true, col: q.banner.cols[0], rival: q.id, jraid: true});
    for (const z of [q].concat(joint)) if (r() < .6) rivalChat(g, z, 'scout', r); return; }
  feed(g, ahead >= 1.5 ? `${beg ? 'The Beggar King\'s children in Highmoor' : 'The household\'s scouts'} saw riders in ${q.name} colours watching the hall from the woods. A raid may come within two days.` : `Scouts in ${q.name} colours were seen watching the hall. A raid may come within a day.`, {bad: true, col: q.banner.cols[0], rival: q.id});
  if (r() < .5) rivalChat(g, q, 'scout', r);
}
/* the raiders' road (iq-m5-197, the user's point 7: "we should be able to see on the realm map where the attackers are"):
   from the scouting to the raid, the raiding party travels from its guild's home to the hall along the roads, by day,
   camped by the road at night (sim/travel.js nightLegs, as every guild's parties); it sets out so as to arrive at the
   hour the plan has (the plan's dice are drawn as before), and when the road is longer than the warning it sets out at
   once and the raid comes when it arrives. P.road {from, leave, oh, lo}; nobody appears at the gate without travelling */
const plen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
export function raidRoad(g, q, P){
  const from = q.home || 'town', travel = Math.max(1, plen(route(from, 'hall')) / 95), now = g.clock || 0;
  // the latest hour (by the quarter) to set out and still be there by the plan's hour, nights on the road counted
  let leave = null, L = null;
  for (let k = Math.ceil(travel*4)/4; k <= travel + 36; k += .25){ const t0 = P.at - k*HOUR, W = nightLegs(travel, hourOfClock(t0)); if (W.hours <= k + 1e-6){ leave = t0; L = W; break; } }
  if (leave == null || leave < now){ leave = now; L = nightLegs(travel, hourOfClock(now)); }
  P.at = leave + L.hours*HOUR;      // (within a quarter hour of the plan's, or later when the road is longer than the warning)
  P.road = {from, leave, oh: L.hours, lo: L.legs}; return P.road;
}
/* a joint raid's roads (iq-m5-337a): each warband from its own home, all at the gate together at the hour of the slowest */
export function jointRoads(g, P, q, joint){ const all = [q].concat(joint);
  let at = P.at; for (let pass = 0; pass < 2; pass++){ let latest = at;
    for (let i = 0; i < all.length; i++){ const Q = {at}; raidRoad(g, all[i], Q); latest = Math.max(latest, Q.at); if (pass){ if (!i) P.road = Q.road; else P.joint[i - 1].road = Q.road; } }
    at = latest; }
  P.at = at; return P; }
/* where every warband of a raid is (the lead's first): [{id, name, cols, at: raidersAt's word}] */
export function raidersAll(g){ const P = g.realm && g.realm.raids && g.realm.raids.plan; if (!P || !P.road) return [];
  const t = g.clock || 0, at = D => { if (!D) return null; if (t < D.leave) return {phase: 'home', f: 0, mode: 'foot'}; if (t >= P.at) return {phase: 'gate', f: 1, mode: 'foot'};
    const a = legAt(D.lo, (t - D.leave) / Math.max(1, P.at - D.leave)); return {phase: 'road', f: a.l, mode: a.mode}; };
  return [{id: P.by, name: P.name, cols: P.cols, road: P.road, at: at(P.road)}].concat((P.joint || []).map(x => ({id: x.id, name: x.name, cols: x.cols, road: x.road, at: at(x.road)}))); }
/* where the raiders are: 'home' (mustering before they set out), 'road' with the share of the road covered and its mode
   ('camp' at night), 'gate' once they are there; null with no plan or no road (the Cult on the ridge) */
export function raidersAt(g){ const P = g.realm && g.realm.raids && g.realm.raids.plan, D = P && P.road; if (!D) return null;
  const t = g.clock || 0; if (t < D.leave) return {phase: 'home', f: 0, mode: 'foot'}; if (t >= P.at) return {phase: 'gate', f: 1, mode: 'foot'};
  const a = legAt(D.lo, (t - D.leave) / Math.max(1, P.at - D.leave)); return {phase: 'road', f: a.l, mode: a.mode}; }
/* raids at the guild's new scale (iq-m5-218, the guild growth's G5; F1): a warband of RAID_TUNE.min to max by the size of
   both guilds (a band of five sends four; two great guilds about ten), the defence the watch on post and up to bell more;
   and the Steward and the two gate wardens as a small defence party of their own (the user, 8 Nov: "they wear raiders as
   much as they can before they almost die, then fall back"), not counted in the eight: they are not heroes (no levels,
   gear or XP of their own), their strength by the guild's level and the hall's condition a little under a fresh
   recruit's (wardLevel); the warden on watch at the gate, the other and the Steward where their day has them, roused at
   night like everyone else; each falls back to the great hall at fall of their health, never downed (sim/run.js) */
export const RAID_TUNE = {min: 4, max: 10, fall: .16};
export function warbandSizeOld(g, q, r){ const ours = Object.keys(g.heroes || {}).length, theirs = (q.heroes || []).length;
  return Math.min(theirs, Math.max(RAID_TUNE.min, Math.min(RAID_TUNE.max, Math.round(3 + Math.min(theirs/8, 1 + ours/6)) - r.int(0, 1)))); }
/* raiders in force (iq-m5-344, design 11A, signed off 28 Nov: "a raiding guild sends what its roster can spare, from one
   party for a small guild to three or four parties for a great one, led by its best, by the same rule our own warband
   follows"; the user's note: if a big group attacks and help cannot be there in time, so be it). Our warband is the
   Company and up to two squads, parties of about four (sim/warband.js proposeWarband); a rival's is its best party and a
   party more for every RAID_FORCE.per heroes on its roll, four parties at most, never more than it can spare (a few always
   stay home: RAID_FORCE.keep of the roll), no ceiling (iq-m5-362). The defence is whoever is best fitted to meet them (sim/defence.js),
   the squads the Steward calls home in time (sim/raidcall.js) and allies who can get there
   (sim/together.js allyDefence). The Ashen Cult's assault keeps its own size. RAID_FORCE.on false: the rule before */
export const RAID_FORCE = {on: true, party: 4, per: 8, keep: .4};      /* (iq-m5-362, the user: no ceiling and no floor; the raiding guild's own roll and grudge decide) */
export const raidParties = q => Math.max(1, Math.floor(((q && q.heroes) || []).length/RAID_FORCE.per) + 1 + Math.min(3, (q && q.grudge) || 0));
export function warbandSize(g, q, r){ if (!RAID_FORCE.on || (q && q.cult)) return warbandSizeOld(g, q, r);
  const n = (q.heroes || []).length, spare = Math.max(1, Math.floor(n*(1 - RAID_FORCE.keep)));
  return Math.max(Math.min(n, RAID_FORCE.party), Math.min(n, spare, raidParties(q)*RAID_FORCE.party - r.int(0, 1))); }      /* (iq-m5-374: never fewer than a full party when the roll has one) */
/* the parties a warband rides in, in words ("two parties, nine raiders, led by Ser Ada") */
export const forceWords = (n, lead) => { const p = Math.max(1, Math.round(n/RAID_FORCE.party)), W = ['one', 'two', 'three', 'four', 'five'];
  return `${p > 1 ? `${W[p - 1] || p} parties, ` : ''}${n} raiders${lead ? `, led by ${lead}` : ''}`; };      // (the smaller guild sets the scale: a great guild sends a few against a young one, its full warband against a great one)
export const FORCE_TIPS = {
  raidForce: {title: 'Raiders in force', what: 'A raiding guild sends what its roll can spare: one party of about four for a small guild, up to four parties for a great one, led by its best, and always leaving a few at home.', forWhat: 'A great guild\'s raid is a real war party. The hall answers with those best fitted to meet it: the Steward weighs what they can do, calls squads home only as far as a fair fight needs, and allies ride in when they can get there. The rest stand by at the shelter\'s door.',
    how: 'Keep heroes at home when scouts are seen, keep squads near enough to be called back, and swear pacts with guilds who would ride in. If help cannot arrive in time, the hall fights with who is there; nobody is lost for good.', page: 'vault'}};
export const wardLevel = g => Math.max(1, Math.round(guildLevel(g) - 3 - (5 - hallCondition(g))/2));
/* their strength besides their level, by the hall's condition: a ruin's wardens and Steward are worn men with old blades
   (a quarter of a fighter's blows and health), a proud hall's are fed, drilled and armed (.65) */
export const wardK = g => Math.round((.47 + .08*hallCondition(g))*100)/100;      // (.25 + .08 till 11 Nov; with raiders no longer swinging at a warden who has fallen back, the user's raids won by the raiders about a quarter to three in ten)
/* with no hero at home the wardens and the Steward hold the hall alone, and they know it: a touch sturdier then (15 Nov,
   the user: a fresh guild robbed about three times in ten; on forty fresh raids alone they were robbed every time) */
export const WARD_ALONE = 1.35;
/* the defence party at the hour of the raid: who, where and their kit (seeded, so the replay is exact); alone: no hero at home */
export function wardensAt(g, hour, alone){ const night = hour < 6 || hour >= 22, lv = wardLevel(g), kit = (n, cls) => starterKit(rng(hashSeed('warden', n, g.realm ? g.realm.seed : 1)), cls, lv);
  const watchOf = hour >= 6 && hour < 14 ? 'Gareth' : hour >= 14 && hour < 22 ? 'Wynn' : null;
  return [['Osric', 'knight', night ? 'sleep' : 'home', 'great', 'steward'], ['Gareth', 'knight', watchOf === 'Gareth' ? 'gate' : 'sleep', watchOf === 'Gareth' ? 'gate' : 'gatelodge', 'warden'], ['Wynn', 'ranger', watchOf === 'Wynn' ? 'gate' : 'sleep', watchOf === 'Wynn' ? 'gate' : 'gatelodge', 'warden']]
    .map(([name, cls, post, room, role]) => ({name, cls, lv, post, room, role, k: Math.round(wardK(g)*(alone ? WARD_ALONE : 1)*100)/100, gear: kit(name, cls), mood: .1, acumen: .55, traits: role === 'steward' ? ['cautious', 'loyal'] : ['vigilant', 'loyal']})); }
/* the trophy hall's two guards on its door at the hour of the raid (the Quarter's own, view/hallmap.js s_tguard1-4: Wulfric
   and Eadgyth by day, Ansel and Rowena by night), in plate, as strong as the wardens (iq-m5-403) */
export function trophyGuardsAt(g, hour){ if (!((g.rooms || {}).trophy > 0)) return [];
  const day = hour >= 6 && hour < 18, lv = wardLevel(g), k = wardK(g);
  return (day ? ['Wulfric', 'Eadgyth'] : ['Ansel', 'Rowena']).map(name => ({name, cls: 'knight', lv, k, gear: starterKit(rng(hashSeed('tguard', name, g.realm ? g.realm.seed : 1)), 'knight', lv)})); }
/* who is in the hall when the raiders come, and where: guards on post in the treasure room, the off shift asleep in the
   barracks, the others about their duties (asleep, at night) */
/* `foe`: what the line must be worth to meet what comes (sim/defence.js raidNeed, sim/monraid.js monNeed), less the guests and
   allies who stand with it: the best fitted stand, the others (`res`, their place in the order) see everyone into the shelter
   and keep its door; without it everyone fit at home stands */
/* whose band a hero of ours fights in (sim/captains.js): their squad's, or the Company's */
export const bandOf = (g, n) => { const q = ((g.squads && g.squads.list) || []).find(q => (q.members || []).includes(n)); return q ? 'squad' + q.id : ((g.company && g.company.members) || []).includes(n) ? 'company' : undefined; };
const fighterOf = (g, n) => { const h = g.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, xp: h.xp || 0, perks: (h.perks || []).slice(), acumen: h.acumen, traits: (h.traits || []).slice(), mood: h.mood || 0, gear: clone(h.gear || {}), sub: h.sub || null, ...clone({band: bandOf(g, n), loadout: h.loadout, books: h.books, lessons: h.lessons, rare: h.rare})}; };
/* whoever is on the last of the road home when a raid begins comes up it behind the raiders (29 Dec, Alastair: "heroes
   walking past raiders"): squads, the Company if it was coming home anyway, a hero back from a loan or a run. Nobody is called
   for this and nobody turns round; the sound ones only, each party at its own hour (sim/run.js lateTick). at: seconds in */
export const LATE = {hours: 4};
export function lateHome(g){ const t = g.clock || 0, T = g.realm.trip, out = [], add = (name, names, end) => { const L = [...new Set(names || [])].filter(n => g.heroes[n] && !injured(g, g.heroes[n])); if (L.length && end > t && end - t < LATE.hours*HOUR) out.push({name, at: Math.round(end - t), heroes: L.map(n => fighterOf(g, n))}); };
  if (T && T.phase === 'out' && T.dest === 'hall') add('The Company', T.party, T.end);
  for (const q of (g.squads && g.squads.list) || []) if (q.trip && !q.huntNext && (q.trip.recalled || q.trip.done && t >= q.trip.done)) add(q.name, q.trip.party || q.members, q.trip.end);
  for (const L of g.realm.loans || []) if (L.phase === 'back' && (!L.to || L.to === 'hall')) add(L.name, [L.name], L.end);
  return out.length ? out.sort((a, b) => a.at - b.at) : undefined; }
/* (hands: those at home the Steward counts on for this raid, who stand before anyone called home does, sim/raidcall.js) */
export function raidDefenders(g, hour, away, foe, help, hands){
  const out = new Set(away || []), sh = guardShift(g, hour, away), night = hour < 6 || hour >= 22, P = g.project, rooms = g.rooms || {};
  const built = id => (rooms[id] || 0) > 0;
  const home = Object.entries(g.heroes).filter(([n, h]) => !out.has(n) && !injured(g, h));
  const watch = new Set(((g.squads && g.squads.list) || []).filter(q => orderOf(q) === 'guard').flatMap(q => q.members || []));
  const rest = foe ? pickLine(g, home.map(([n]) => n), foe - (help || []).reduce((a, q) => a + powerAt(q.lv || 1), 0), home.map(([n]) => n).filter(n => sh.post.includes(n) || watch.has(n) || (hands || []).includes(n))).rest : [], turn = new Map(fitted(g, rest).map((n, i) => [n, i + 1]));
  return home.map(([n, h]) => {
    const post = sh.post.includes(n) ? 'guard' : sh.sleep.includes(n) || night ? 'sleep' : 'home';
    const room = post === 'sleep' ? (built('barracks') ? 'barracks' : 'great') : h.duty === 'train' && built('yard') ? 'yard' : h.duty === 'build' && P ? P.room : h.duty === 'rest' && built('tavern') ? 'tavern' : 'great';
    return Object.assign(fighterOf(g, n), {post, room}, turn.has(n) ? {res: turn.get(n)} : {});      /* (their path and skills, as the raiders carry theirs: hero against hero, job 3) */
  });
}
/* the Treasury's buildings in the Guild Quarter as the raid finds them (round 6, the user: "raids show the wings and
   memorial"): each new wing and the founders' memorial raised or in scaffolding, so the raid is fought on the Quarter as
   the hall view shows it (sim/hallgrid.js buildHall reads them); a raid begun before they existed replays without */
export function hallTre(g){ const out = {wings: {}, memorial: memorialState(g)}; if (fortTier(g)) out.fort = fortTier(g);
  for (const id of Object.keys(WINGS)){ const st = wingState(g, id); if (st) out.wings[id] = st; } return out; }
/* the raiders' retinue (AL-RET; the user, 18 Nov: "a retinue for every great beast fight and for raiders"): a guild rides
   with hired blades at its back, one to every five raiders and one more when Alastair holds the gate, a few levels below
   its own and lighter in the fight (RETINUE6.k) */
export const RETINUE6 = {per: 5, below: 4, k: .7, cls: ['knight', 'ranger', 'berserker', 'rogue']};
export function raidRetinue(q, raiders, em){ const n = Math.floor(raiders.length/RETINUE6.per) + (em ? 1 : 0), lv = Math.max(1, Math.round(avgLv(q)) - RETINUE6.below), tag = q.name.replace(/^The /, '');
  return Array.from({length: n}, (_, i) => ({cls: RETINUE6.cls[i % RETINUE6.cls.length], lv, name: `A hired blade of ${tag}`, ltK: RETINUE6.k, retinue: true})); }
function startRaid(g, hr, away){
  if (g.realm.raids.plan.mon) return startMon(g, hr, away);
  const R = g.realm.raids, P = R.plan, q = P.cult ? cultParty(g) : g.realm.rivals.list.find(z => z.id === P.by);
  if (!q || !q.alive || q.heroes.length < 3){ R.plan = null; feed(g, `${The(P.name)} scouts are gone. No raid came.`); return; }
  // its party still out (a save from before iq-m5-136, when a guild that had scouted the hall could still set out): the raid
  // comes once it is home, said once with the hour, never put off two hours at a time (the user's point 18: the countdown
  // went from "any moment" back to "in 2 h", over and over)
  if (q.trip && q.trip.end > g.clock && !P.held){ P.held = true; P.at = q.trip.end + HOUR; feed(g, `${The(P.name)} raiders are waiting for their party to come home: the raid now comes ${raidWhen(g, P.at)}.`, {bad: true, col: P.cols[0], rival: q.id}); return; }
  R.plan = null;
  const r = rng(hashSeed('raidstart', hr, q.id, g.realm.seed)), n = P.joint ? 0 : P.last ? q.heroes.length : warbandSize(g, q, r);      /* (the Cult's last raid: everything it has, iq-m5-395) */
  const raiders = P.joint ? jointRaiders(g, P, r) : homeHands(q, g.clock).slice().sort((a, b) => b.lv - a.lv).slice(0, n).map(h => ({cls: h.cls, lv: h.lv, name: h.name, rank: q.rank}));      /* (every warband of a joint raid, iq-m5-337a) */
  const em = emJoins(g, 'raid'), help = guestDefenders(g).concat((P.allies || []).flatMap(A => A.heroes));
  if (!P.joint && !q.cult) raiders.push(...raidRetinue(q, raiders, em).map(x => Object.assign({rank: q.rank}, x)));      // the raiders' retinue: hired blades who ride with them, more when Alastair holds the gate (AL-RET)
  const inputs = {seed: hashSeed('raid', q.id, g.clock | 0), level: guildLevel(g), rank: g.realm.rank, rooms: {...(g.rooms || {})}, hall: hallTre(g), vt: vaultTier(g), defenders: raidDefenders(g, hr % 24, away, raidNeed(raiders), help, P.hands).concat(help), wardens: [], raiders,
    rival: Object.assign({id: q.id, name: q.name, cols: q.banner.cols, cult: !!q.cult, style: q.style}, P.joint ? {joint: P.joint.map(x => ({id: x.id, name: x.name, cols: x.cols}))} : {}), scouted: true, wits: 2, potions: 4, charter: clone(g.charter || {}), home: homeAdvantage(g, q, hr % 24)};
  inputs.wardens = globalThis.__IQ_NOWARD ? [] : wardensAt(g, hr % 24, !inputs.defenders.length);
  Object.assign(inputs, {relics: fixRelics(g).shown.slice(), heads: (g.trophies || []).length, tguards: trophyGuardsAt(g, hr % 24)});      // the trophy hall: what stands in it and who holds its door (iq-m5-403)
  /* who would ride for this hall if it came to that (29 Dec, sim/riders.js): never the raiders or those already here */
  { const RD = ridersFor(g, {large: largeRaid({raiders: raiders.length, last: P.last}), seen: P.seen, not: [q.id, ...(P.joint || []).map(x => x.id), ...(P.allies || []).map(A => A.id), ...help.map(h => h.ally)], names: help.concat(raiders).map(h => h.name)}); if (RD) inputs.riders = RD; }
  inputs.late = lateHome(g);
  if (em) inputs.defenders.push(emParty(g));      /* Alastair, holding the great hall (sim/run.js turnOut, iq-m5-418; iq-m5-364: no counterweight) */
  inputs.home = stretched(inputs.home, inputs.defenders.length + inputs.wardens.length, raiders.length, P.joint ? 1 + P.joint.length : 1);      /* (every raid comes from a scouted plan: met at the gate, sim/run.js turnOut, 14 Nov) */
  R.live = {last: !!P.last, pend: true, inputs, start: g.clock, end: g.clock + 1e6, result: null, by: q.id, name: q.name, cols: q.banner.cols, read: P.read || null, bells: P.bells || null, seen: P.seen != null ? P.seen : null, allies: P.allies || null, joint: P.joint ? P.joint.map(x => ({id: x.id, name: x.name, cols: x.cols, n: raiders.filter(z => z.guild === x.id).length})) : null, leadN: P.joint ? raiders.filter(z => z.guild === q.id).length : null};
  if (P.joint){ feed(g, `${raidNames(P)} raid the hall together: ${raiders.length} raiders at the gate!`, {bad: true, col: q.banner.cols[0], rival: q.id, replay: g.clock, jraid: true}); }
  else feed(g, q.cult ? `The Ashen Cult assaults the hall: ${raiders.length} zealots at the gate!` : raiders.length > RAID_FORCE.party + 1 && RAID_FORCE.on ? `${q.name} raid the hall in force: ${forceWords(raiders.length, raiders[0] && raiders[0].name)} at the gate!` : `${q.name} raid the hall: ${raiders.length} raiders at the gate!`, {bad: true, col: q.banner.cols[0], rival: q.id, replay: g.clock});      // (replay: the line offers WATCH while the raid is on and WATCH REPLAY after, iq-m5-197)
  // the household never fights: they bar themselves in and are never hurt (sim/household.js)
  { const hh = householdOf(g).filter(m => stateOf(g, m) === 'home'); if (hh.length) feed(g, `The household, ${hh.length} strong, bars itself in the ${shelterOf(g) === 'chapel' ? 'chapel' : 'household lodge'} until it is over.`); }
}
/* who will come up the road at the hour the raid begins, asked a minute before it by the view (view/raidroad.js) so they
   are seen on their way: startRaid itself, on a stand-in for the guild that is thrown away, so nothing here changes the
   guild, its feed or the raid. Null when no raid would begin then (put off, or called off) */
export function raidAhead(g, at){ const R = g.realm.raids, P = R && R.plan; if (!P || R.live) return null;
  const G = Object.assign({}, g, {clock: at, realm: Object.assign({}, g.realm, {feed: [], raids: Object.assign({}, R, {plan: clone(P), live: null})})}); startRaid(G, Math.round(at/HOUR), new Set()); const L = G.realm.raids.live; return L ? L.inputs : null; }
/* the horde at the gate (sim/monraid.js): the same defence as any raid's, no rival, nothing of the vault or the trophy hall
   in it; its result is worked out while it plays (monPrep) */
function startMon(g, hr, away){
  const R = g.realm.raids, P = R.plan, seed = hashSeed('monraid', P.beast || P.site, g.clock | 0); R.plan = null;
  const inputs = {seed, level: guildLevel(g), rank: g.realm.rank, rooms: {...(g.rooms || {})}, hall: hallTre(g), vt: vaultTier(g), defenders: raidDefenders(g, hr % 24, away, monNeed(g, P), guestDefenders(g)).concat(guestDefenders(g)), wardens: [], raiders: [],
    rival: {id: 'mon', name: P.name, cols: P.cols}, scouted: true, wits: 2, potions: 4, charter: clone(g.charter || {}), home: homeAdvantage(g), bestiary: clone(withRelics(g, bestiaryBonus(g))), mon: clone(P.beast ? gateInputs(g, P) : monInputs(P, seed))};
  inputs.wardens = wardensAt(g, hr % 24, !inputs.defenders.length); if (emJoins(g, 'raid')) inputs.defenders.push(emParty(g));
  { const help = guestDefenders(g), RD = ridersFor(g, {large: largeRaid({beast: P.beast, horde: P.horde && P.horde.match}), seen: P.seen, not: help.map(h => h.ally), names: help.map(h => h.name)}); if (RD) inputs.riders = RD; }      /* (sim/riders.js) */
  inputs.late = lateHome(g);
  R.live = {mon: true, harsh: !!P.harsh, pend: true, site: P.site, beast: P.beast || null, kind: P.kind || null, horde: P.horde, inputs, start: g.clock, end: g.clock + 1e6, result: null, by: 'mon', name: P.name, cols: P.cols, read: P.read || null, seen: P.seen, bells: null, allies: null, joint: null, leadN: null, last: false};
  feed(g, `${P.name} is at the gate!`, {bad: true, col: P.cols[0], replay: g.clock, site: P.site});
  { const hh = householdOf(g).filter(m => stateOf(g, m) === 'home'); if (hh.length) feed(g, `The household, ${hh.length} strong, runs for the ${shelterOf(g) === 'chapel' ? 'chapel' : 'household lodge'} and bars the door until it is over.`); }
}
/* the home advantage: the guild fights on ground it knows, and how much that is worth depends on the hall and the raid.
   Shared by every defender: knowing the ground, how far the hall is restored (barred doors, lit passages), how drilled
   the heroes are in the training yard, being forewarned by the scouts and, from the Warded vault, by the ward; less if
   this rival has raided the hall before (they know its ways now) or it comes at night. Each defender adds their own:
   guards know their posts, mood steadies or shakes them, and the vault level below is fortified ground (raid code). */
/* the hall's built defences in a raid (iq-m5-407, the user, 12 Dec: "it's not about odds right it's about equipment and skills etc";
   14 Dec: no flat home-ground boost): only what is built and in the fight counts, the same for every hall: the ward of a
   treasure room of level 3 or more, the Quarter's walls and towers, the Morrandt ward, relics of the hall on their podiums.
   Knowing the ground, being forewarned, the hall's repair, drill, the raiders knowing the halls, night and being stretched
   thin no longer change the figure: those show in the fight itself (who is on post, who sleeps, who reaches the doors) */
export function homeAdvantage(g, q, hour){
  const parts = [];
  if (vaultTier(g) >= 3) parts.push(['the ward', 3]);
  if (fortDef(g)) parts.push(['the walls and towers', fortDef(g)]);      // the Quarter fortified (iq-m5-276, sim/warchest.js R1)
  if (hasPerk(g, 'ward')) parts.push(['the Morrandt ward', 6]);
  if (relicPower(g, 'home')){ const ids = ((g.relics || {}).shown || []).filter(id => RELICS[id] && RELICS[id][1] === 'home'); parts.push([ids.length === 1 ? the(RELICS[ids[0]][0]) : 'relics on the podiums', relicPower(g, 'home')]); }      // (the Drowned Bell, or the Hearthstone, or several: round 6)
  const pct = parts.reduce((a, [, v]) => a + v, 0);
  return {mult: Math.max(1, Math.min(1.4, 1 + pct/100)), pct: Math.max(0, Math.min(40, pct)), parts: parts.filter(([, v]) => v)};
}
/* (was: fewer defenders than raiders, or raided from several sides, took off the home figure; with only built defences in
   it, numbers count in the fight itself, iq-m5-407) */
export function stretched(home){ return home; }
/* a joint raid's other guilds as they are now, and the gold shared by heads (the lead's warband and each of theirs) */
const jointOf = (g, L) => ((L && L.joint) || []).map(x => ((g.realm.rivals || {}).list || []).find(z => z.id === x.id)).filter(z => z && z.alive);
export function jointShares(L, gold){ const J = (L && L.joint) || [], lead = L && L.leadN != null ? L.leadN : 1, heads = lead + J.reduce((a, x) => a + (x.n || 1), 0);
  const each = J.map(x => Math.floor(gold*(x.n || 1)/Math.max(1, heads))); return {lead: gold - each.reduce((a, b) => a + b, 0), each}; }
/* XP between two (level, xp) points on the curve */
function xpBetween(a, b){ let s = 0; for (let L = a.lv; L < b.lv; L++) s += xpNeed(L); return s - (a.xp || 0) + (b.xp || 0); }
/* a raid over and its beat played (15 Dec, the owner: "the post raid lingers for too long"): settled at once, not at the
   next hour; the hour's own raid step then does nothing more that hour, as when it settled the raid itself */
export const RAID_BEAT = 6;      // hall-clock seconds after the raid's end (some four seconds at 1x) its last line stays up
export function raidDue(g){ const R = g.realm && g.realm.raids; if (R && R.live && R.live.pend) monPrep(g, 0); if (!R || !R.live || (g.clock || 0) < R.live.end + RAID_BEAT) return false; settleRaid(g); R.justSettled = true; return true; }
/* the raid is over: the plan's loss rules for a failed defence, renown and the raiders' gear for a won one */
export function settleRaid(g){
  const R = fixVault(g), L = R.live; if (!L) return; if (L.pend) monPrep(g, Infinity); R.live = null;
  if (L.allies) defenceDone(g, L, !!(L.result && L.result.won));      // allies who stood with the hall thanked (iq-m5-291)
  const res = L.result, RL = g.realm, q = RL.rivals.list.find(z => z.id === L.by), gl = guildLevel(g), gr = gradeOfLevel(gl), r = rng(hashSeed('raidend', L.start | 0, g.realm.seed));
  // the defenders: what they learned, how they feel, and the wounded out for days
  const fought = L.inputs.defenders.concat((L.inputs.late || []).filter(q => (res.late || []).includes(q.name)).flatMap(q => q.heroes));      /* (and those who came home in the middle of it) */
  for (const d of fought){ const h = g.heroes[d.name]; if (!h) continue; const grow = res.grow[d.name];
    if (grow){ const dx = xpBetween(d, grow); if (dx > 0) gainXp(h, d.name, dx, g); }
    if (res.moods[d.name] != null) h.mood = res.moods[d.name];
    if (res.downed.includes(d.name)) h.injuredUntil = Math.max(h.injuredUntil || 0, g.clock + (.5 + r()*.5) * DAY * [1, .8, .65, .5, .45, .4][roomT(g, 'infirmary')] * (1 - touchK(g, 'raidMend'))); }      // (the infirmary's surgeon's cabinet)      // within a day (the user's rule, 28 Oct)
  if (res.emOut) emToBed(g, 'hall');      // Alastair, badly hurt, to his own bed (sim/emrest.js)
  const out = {day: dayNo(g), at: L.start, by: L.name, col: L.cols[0], won: res.won, ...(res.calls ? {calls: res.calls} : {}), raiders: res.raiders, fallen: res.fallen.length + (res.sealed || []).length, downed: res.downed.filter(n => g.heroes[n]),      /* (Alastair is never a hero on the books, sim/emeritus.js) */ gold: 0, items: [], trophy: null, renown: 0, gear: []};
  const stood = () => earnIn(g, fought.map(d => d.name).filter(n => !out.downed.includes(n)), 'hall');      /* (a squad that held it may earn a new name) */
  if (L.mon){ (L.beast ? settleGate : settleMon)(g, L, out); if (res.won) stood(); }
  else if (res.won){
    out.renown = Math.round(3*gr*gr*(1 + .3*out.fallen)); RL.renown += out.renown;
    // what the beaten raiders left behind
    for (const f of [...res.fallen, ...res.sealed]){ const it = makeItem(r, Math.max(1, f.lv), 0, capRarity(gradeOfLevel(f.lv), r.weighted([['unc', 3], ['rar', 3], ['epi', .8], ['exa', .2], ['leg', f.lv >= 30 ? .25 : 0]]))); addToStash(g, it); out.gear.push(it.name); }
    if (q){ touchRival(g, q, -15, 'raid', 'Their raid on «G»\'s hall was beaten off.'); q.renown = Math.max(0, q.renown - out.fallen*2); if (r() < .6) rivalChat(g, q, 'raid_lost', r); }
    for (const z of jointOf(g, L)) touchRival(g, z, -15, 'raid', 'Their joint raid on «G»\'s hall was beaten off.');
    if (L.joint) feed(g, `The hall held against them all! The joint raid of ${raidNames({name: L.name, joint: L.joint})} is beaten off.`, {good: true, col: L.cols[0], rival: L.by, jraid: true});
    feed(g, `The hall held! ${L.name}'s raid is beaten off${out.fallen ? `, ${out.fallen} of them left on the flagstones` : ''}: +${out.renown} renown${out.gear.length ? `, and ${out.gear.length} piece${out.gear.length > 1 ? 's' : ''} of their gear` : ''}.`, {good: true, col: L.cols[0], rival: L.by, replay: L.start});
    tidy(g); stood();
  } else {
    // the plan: 15-35% of the gold above the reserve and 2-5 unlocked items, best first; a trophy; some renown
    // (iq-m5-403) a raid fought with the trophy hall in it (res.relic set): the gold and the pieces only in the sacks that
    // got out, a trophy only if one was carried off the wall, a relic only the one carried out of the door
    const rm = res.relic !== undefined, sacks = !rm || res.carried > 0;
    const k = Math.min(1, res.share * 1.5), pct = .15 + .2*k, nItems = 2 + Math.round(3*k);
    out.gold = sacks ? Math.round(exposedGold(g) * pct) : 0; if (out.gold) spend(g, out.gold, 'other');
    const take = sacks ? exposedItems(g).slice(0, nItems) : [], ids = new Set(take.map(it => it.uid)); g.stash = g.stash.filter(it => !ids.has(it.uid)); out.items = take.map(it => it.name); gemSpent(take.reduce((a, it) => a + (it.sockets || []).filter(Boolean).length, 0), 'stolen');
    if (g.trophies.length && (!rm || res.head)){ out.trophy = g.trophies.splice(g.trophies.length - 1 - r.int(0, Math.min(2, g.trophies.length - 1)), 1)[0]; }
    // some renown: 3% of it, but never more than about a week's worth of wins at the guild's grade (iq-m5-060: late in the
    // road 3% of the whole was two months' progress, and one lost raid could put rank S off by a season)
    out.renown = Math.min(RL.renown, Math.round(Math.min(RL.renown*.03, RAID_RENOWN_WINS*renownFor({grade: gr, floors: 1}, {won: true, floors: 1})) + 2*gr*gr)); RL.renown -= out.renown;
    // a relic on a podium carried out of the trophy hall (before iq-m5-403: half the time): it joins their guild's hoard, to be taken back
    const rl = rm ? takeRelic(g, res.relic, q && !q.cult ? q : null) : stealRelic(g, r, q && !q.cult ? q : null); if (rl){ out.relic = rl; if (q && q.cult) (fixCultRelics(g)).push(rl); }
    R.stolen.push({by: L.by, name: L.name, col: L.cols[0], gold: out.gold, items: take, trophy: out.trophy, relic: rl || null, until: g.clock + (3 + touchK(g, 'stolenDays'))*DAY});
    if (armsHome(g, q, take)) out.armsBack = true;      /* their own arms carried home again (iq-m5-353, G13) */
    { const J = jointOf(g, L), shares = jointShares(L, out.gold), leadRec = R.stolen[R.stolen.length - 1];      /* a joint raid's takings shared among the raiders by heads (iq-m5-337a) */
      if (q){ q.gold += shares.lead; q.renown += Math.round(out.renown/2/(1 + J.length)); touchRival(g, q, -5, 'raid', 'They raided «G»\'s hall and got away with it.'); if (r() < .7) rivalChat(g, q, 'raid_won', r); }
      J.forEach((z, i) => { const cut = shares.each[i] || 0; z.gold = (z.gold || 0) + cut; z.renown = (z.renown || 0) + Math.round(out.renown/2/(1 + J.length)); touchRival(g, z, -5, 'raid', 'They raided «G»\'s hall beside other guilds and got away with it.');
        if (cut) R.stolen.push({by: z.id, name: z.name, col: (z.banner.cols || ['#888'])[0], gold: cut, items: [], trophy: null, relic: null, until: g.clock + (3 + touchK(g, 'stolenDays'))*DAY}); });
      if (J.length){ leadRec.gold = shares.lead; out.shares = [{name: L.name, gold: shares.lead}].concat(J.map((z, i) => ({name: z.name, gold: shares.each[i] || 0})));
        feed(g, `The joint raid's takings are shared among ${raidNames({name: L.name, joint: L.joint})} by heads: ${out.shares.map(x => `${x.name} ${whole(x.gold)}`).join(', ')} gold.`, {bad: true, col: L.cols[0], rival: L.by, jraid: true}); } }
    const lost = [out.gold ? `${whole(out.gold)} gold` : '', take.length ? `${take.length} item${take.length === 1 ? '' : 's'}` : '', out.trophy ? `the trophy of ${out.trophy.name.replace(/^The /, 'the ')}` : '', out.relic ? RELICS[out.relic][0].replace(/^The /, 'the ') : ''].filter(Boolean);
    const list = lost.length > 1 ? lost.slice(0, -1).join(', ') + ' and ' + lost[lost.length - 1] : lost[0] || 'next to nothing';
    feed(g, `${L.name} raided the hall and got away with ${list}${out.renown ? `; -${out.renown} renown` : ''}.${lost.length ? ' Three days to take it back.' : ''}`, {bad: true, col: L.cols[0], rival: L.by, replay: L.start});
    out.insured = insurePayout(g, out.gold, L.seen);      /* a share back from the insurers (iq-m5-276, sim/warchest.js R2), told after the loss */
  }
  for (const n of out.downed) feed(g, `${n} was hurt defending the hall.`, {bad: true});
  out.wardens = (L.inputs.wardens || []).map(w => w.name);      // (the Steward's party fought too, iq-m5-218: the hall's talk after)
  // the damage seen on the Quarter after a raid (iq-m5-276, the M6 design's addition 31): a forced gate, scorched doors, the
  // household sweeping up, mended over a day or two with the masons at work (view/hallmap.js afterDress); view only
  const riders = ridersAfter(g, L, res); if (riders) out.riders = {lit: riders.lit, came: riders.came.map(c => ({key: c.key, name: c.name, n: c.n, dead: c.dead}))};      /* those who rode in (sim/riders.js) */
  R.after = {at: g.clock, until: g.clock + (res.won ? 1 : 2)*DAY, lost: !res.won, door: !!res.door, by: L.name, ...(L.mon ? {mon: true, fam: ((res.slain || [])[0] || {}).fam || null, dead: (res.slain || []).length} : {}), ...(riders && riders.came.length ? {riders: riders.came} : riders && riders.lit ? {alone: true} : {})};      /* (whose dead lie about, for the mess: view/wreckart.js) */
  if (q && !q.cult) noteRaidOnUs(g, q, res.won);
  for (const z of jointOf(g, L)) noteRaidOnUs(g, z, res.won);
  if (L.joint) out.joint = L.joint.map(x => x.name);
  R.protectUntil = g.clock + 2*DAY; R.last = out; R.log.push(out); if (R.log.length > 12) R.log.shift();
  // kept to be watched again (iq-m5-136, the user's point 18: a raid missed can be watched afterwards): a raid replays
  // from its inputs and seed exactly as it was fought (sim/run.js newRaid), so the last few are kept with their inputs;
  // the feed's line and the treasure room offer WATCH REPLAY
  R.replays = (R.replays || []).concat([{at: L.start, day: out.day, name: L.name, cols: L.cols, won: res.won, cult: L.by === 'cult', mon: !!L.mon, inputs: L.inputs}]).slice(-RAID_REPLAYS);
  if (L.by === 'cult') afterAssault(g, res.won, !!L.last);
  return out;
}

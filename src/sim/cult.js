/* The Ashen Cult (M5 step 6): a threat meter from 0 to 100 for the whole realm. It rises a little every day, faster
   while Grade III and higher sites lie stirring and uncleared, and falls when the guild clears them, answers urgent
   notices and cuts down cultists. At 40 it raids the roads (twice the ambushes, and cultists do the ambushing), at 70
   Greywater's prices go up a fifth, at 90 it gathers in the hills, and at 100 it assaults the hall: a raid defence
   against cultists, played on the hall map like any raid. Beaten off, the threat falls to 35 and the houses are
   grateful; if the cult gets in, it falls only to 60. Everything is seeded from the hall clock. */
import { whole } from './numfmt.js';
import { rng, hashSeed } from './rng.js';
import { SITES, dayNo, DAY, HOUR, rankIndex } from './realm.js';
import { guildLevel } from './hall.js';
import { addRep, HOUSES, titleOn } from './houses.js';
import { relicPower } from './relics.js';
import { trePay } from './treasury.js';
import { priceScale } from './town.js';
import { ashPush } from './ashcult.js';
import { coldWord, COLD_WORD } from './puhooks.js';
import { awayNames } from './company.js';      // the Cult's web (iq-m5-346)

export const CULT = {name: 'the Ashen Cult', cols: ['#3a0e0e', '#ff7a3a']};
export const CULT_AT = {roads: 40, prices: 70, gathers: 90, assault: 100};
export function fixCult(g){ const R = g.realm; if (!R) return {threat: 0}; R.cult = defaults(R.cult, {threat: 10, assaults: 0, held: 0, log: [], last: null}); return R.cult; }
/* fills in what a state object lacks, in place, so every caller keeps working on the same object */
const defaults = (o, d) => { o = o || {}; for (const k in d) if (o[k] === undefined) o[k] = d[k]; return o; };
export const cultThreat = g => fixCult(g).threat;
/* what the cult's strength does to the realm now */
export const roadMult = g => cultThreat(g) >= CULT_AT.roads ? (crusadeOn(g) ? CRUSADE.road : 2) : 1;      // the crusade's soldiers on the roads (below)
export const priceMult = g => cultThreat(g) >= CULT_AT.prices ? 1.2 : 1;
export function cultEffects(g){ const t = cultThreat(g), out = [];
  if (t >= CULT_AT.roads) out.push('cultists raid the roads'); if (t >= CULT_AT.prices) out.push('Greywater\'s prices up a fifth'); if (t >= CULT_AT.gathers) out.push('it gathers to strike the hall');
  return out; }
function feed(g, text, o){ const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
/* move the meter, announcing the lines it crosses */
export function shiftThreat(g, d, why){
  const C = fixCult(g), was = C.threat; C.threat = Math.max(0, Math.min(100, Math.round((C.threat + d)*10)/10));
  for (const [k, v] of Object.entries(CULT_AT)) if (was < v && C.threat >= v){
    feed(g, {roads: 'The Ashen Cult grows bold: its zealots now raid the roads.', prices: 'Fear of the Cult drives up Greywater\'s prices.', gathers: 'Cultists gather in the hills. They mean to strike the hall.', assault: 'The Ashen Cult marches on the hall.'}[k], {bad: true, col: CULT.cols[1]}); }
  if (was >= CULT_AT.roads && C.threat < CULT_AT.roads && d < 0) feed(g, 'The roads are quieter: the Cult has pulled its zealots back.', {good: true});
}
/* the Cult's last raid (iq-m5-395): pushed near breaking (its threat down to LAST_RAID.at, from rank D), it throws
   everything it has left at the hall once, warned a day ahead; won, the Cult breaks; lost, the usual losses and it breaks
   a few days later all the same. Broken, its tide never rises again. Its size: LAST_RAID.k times those at home */
export const LAST_RAID = {at: 5, rank: 'D', k: 1.75, lead: 24, after: 4};
export const cultBroken = g => !!(g.realm && g.realm.cult && g.realm.cult.broken != null);
function lastRaidDay(g, C, R, day){ const RD = R.raids;
  if (C.lastRaid && C.lastRaid.breakAt != null && day >= C.lastRaid.breakAt && C.broken == null){ C.broken = day; C.threat = 0; feed(g, 'The Ashen Cult breaks. Its last bands scatter into the hills and its fires go out for good.', {good: true, col: CULT.cols[1]}); }
  if (C.lastRaid || C.broken != null || C.threat > LAST_RAID.at || rankIndex(R.rank) < rankIndex(LAST_RAID.rank) || !RD || RD.plan || RD.live || (g.clock || 0) < (RD.protectUntil || 0)) return;
  const away = new Set(awayNames(g)), home = Object.keys(g.heroes || {}).filter(n => !away.has(n)).length + 3;
  C.lastRaid = {day, n: Math.max(8, Math.ceil(home*LAST_RAID.k))};
  RD.plan = {by: 'cult', name: 'The Ashen Cult', cols: CULT.cols, at: (g.clock || 0) + LAST_RAID.lead*HOUR, seen: g.clock || 0, tries: 0, cult: true, last: true};
  feed(g, 'The Ashen Cult gathers everything it has left in the hills above the hall. Its last raid will come tomorrow.', {bad: true, col: CULT.cols[1]}); }
export const lastRaidComing = g => { const P = g.realm && g.realm.raids && g.realm.raids.plan; return !!(P && P.cult && P.last); };
/* once a day: the cult's tide */
export function cultDay(g){
  const C = fixCult(g), R = g.realm, day = dayNo(g);
  if (C.broken != null){ C.threat = 0; return; }      /* broken for good (iq-m5-395) */
  const stirring = SITES.filter(s => s.grade >= 3 && R.sites[s.id] && R.sites[s.id].state === 'charted' && (R.sites[s.id].grown || 0) > 0).length;
  const rivalWork = R.rivals ? Math.min(.8, R.rivals.list.filter(q => q.alive && q.best >= 3).length * .06) : 0;      // other guilds fight it too
  // the guild's renown draws the Cult's eye: slow while the guild is small, faster as it rises
  // the crusade fund pushes it back instead (iq-m5-327, the user: "the name itself means" it should): a fall each day while it holds gold
  if (crusadeOn(g)) shiftThreat(g, -crusadeFall(g), 'crusade');
  else { const rise = 1.2 + .35*rankIndex(R.rank) + .5*stirring - rivalWork + ashPush(g);      /* (the Cult's cells left to grow push it a little faster, sim/ashcult.js, iq-m5-346) */ shiftThreat(g, rise > 0 ? rise*(1 - relicPower(g, 'cult'))*(titleOn(g, 'morrandt') ? .9 : 1) : rise, 'day'); }      // (and the Shield of Morrandt's voice at the war council, Treasury II)      // and the crusade fund slows it (below)      // the Cinderfield Brand slows it
  C.log.push({day, t: C.threat}); if (C.log.length > 30) C.log.shift();
  lastRaidDay(g, C, R, day);
  // at the top of the meter the assault is planned (it waits out any raid already coming and the guild's protection)
  const RD = R.raids; if (C.threat >= CULT_AT.assault && RD && !RD.plan && !RD.live && (g.clock || 0) >= (RD.protectUntil || 0)){
    const r = rng(hashSeed('cultplan', day, R.seed));
    const word = coldWord(g);      /* (Barefold's watch saw them set out: known of half a day sooner, and nothing else about it changed) */
    RD.plan = {by: 'cult', name: 'The Ashen Cult', cols: CULT.cols, at: (g.clock || 0) + (8 + r.int(0, 8) + (word ? COLD_WORD.hours : 0))*HOUR, seen: g.clock || 0, tries: 0, cult: true};
    feed(g, word ? 'Word from the watch at Barefold: the Cult has put its shoes on. It marches on the hall, and will be here in about a day.' : 'Cultist torches on the ridge above the hall. The assault will come within the day.', {bad: true, col: CULT.cols[1]}); }
}
/* the cultists who come for the hall: zealots at the guild's level and a little above */
export function cultParty(g){
  const r = rng(hashSeed('cultparty', dayNo(g), g.realm.seed)), lv = guildLevel(g), C0 = fixCult(g), last = lastRaidComing(g) && C0.lastRaid, n = last ? C0.lastRaid.n : 4 + Math.min(2, Math.floor(C0.assaults/2));
  const CLS = ['knight', 'mage', 'knight', 'cleric', 'ranger', 'mage'];
  return {id: 'cult', name: 'The Ashen Cult', banner: {cols: CULT.cols}, alive: true, trip: null, stand: -100, cult: true,
    heroes: Array.from({length: n}, (_, i) => ({cls: CLS[i % CLS.length], lv: Math.max(1, lv + r.int(0, 2)), name: `${['Zealot', 'Ash-priest', 'Cinder-knight', 'Flame-warden'][i % 4]} ${['Varn', 'Ossk', 'Meleth', 'Dravin', 'Sulla', 'Kael'][r.int(0, 5)]}`}))};
}
/* after the assault: the meter falls, and the houses remember who held */
export function afterAssault(g, won, last){
  const C = fixCult(g); C.assaults++; C.last = {day: dayNo(g), won};
  if (last && C.lastRaid){ C.lastRaid.won = !!won;
    if (won){ C.broken = dayNo(g); C.threat = 0; for (const k of Object.keys(HOUSES)) addRep(g, k, 30); feed(g, 'The Ashen Cult\'s last raid is broken at the hall, and the Cult with it. Its fires go out for good.', {good: true, col: CULT.cols[1]}); }
    else { C.lastRaid.breakAt = dayNo(g) + LAST_RAID.after; C.threat = 0; feed(g, 'The Ashen Cult\'s last raid took what it could from the hall. It has nothing left: it will not last the week.', {bad: true, col: CULT.cols[1]}); }
    return; }
  if (won){ C.held++; C.threat = 35; for (const k of Object.keys(HOUSES)) addRep(g, k, 30); feed(g, 'The Cult\'s assault is broken at the hall. The houses send their thanks; the Cult\'s threat falls to 35.', {good: true, col: CULT.cols[1]}); }
  else { C.threat = 60; feed(g, 'The Cult took what it came for and melted back into the hills. Its threat falls only to 60.', {bad: true, col: CULT.cols[1]}); }
}
/* the squads' blows against the Cult (412, the user 19 Dec, of the meter at 91: "Squads lower it very much slower as there
   can be many squads"). A squad's real win against the Cult (a town held through the Cult's night, a cell broken or a
   Herald's hold taken, a contract's clear and the cultists cut down in it, an urgent notice answered) pushes the meter back
   by CULT_SQ.share of what the same win does for the Company, weighted by how big the fight was (k: its size against the
   usual one, never a flat sum), and all the squads together by no more than CULT_SQ.cap a game day; the Company's wins
   count in full as before. Who wins is the fight's own (gear, skills, levels, tactics): this only says how far a win
   pushes. A fraction under the meter's tenth is kept for the next blow (C.sqBank), never lost. State: C.sq {day, used} */
export const CULT_SQ = {share: .1, cap: 1.5};
export function squadBlow(g, d, k, why){
  if (!(d < 0) || !g || !g.realm) return 0; const C = fixCult(g), day = dayNo(g); if (!C.sq || C.sq.day !== day) C.sq = {day, used: 0};
  const want = -d*CULT_SQ.share*Math.max(0, k == null ? 1 : k), got = Math.round(Math.min(want, Math.max(0, CULT_SQ.cap - C.sq.used))*1000)/1000; if (!(got > 0)) return 0;
  C.sq.used = Math.round((C.sq.used + got)*1000)/1000; C.sqBank = Math.round(((C.sqBank || 0) + got)*1000)/1000;
  const step = Math.floor(C.sqBank*10 + 1e-6)/10; if (step > 0){ C.sqBank = Math.round((C.sqBank - step)*1000)/1000; shiftThreat(g, -step, why); }
  return got; }
/* a Cult night's size against the usual raid of four (sim/scene.js beyond_cultraid's foes): the weight of a town held */
export const foesK = o => { const n = ((o && o.foes) || []).reduce((a, f) => a + (f.n || 1), 0); return n ? n/4 : 1; };
/* how far the squads may still push it back today, for the Cult's card */
export const squadBlowLeft = g => { const C = fixCult(g), day = dayNo(g); return Math.max(0, Math.round((CULT_SQ.cap - (C.sq && C.sq.day === day ? C.sq.used : 0))*10)/10); };
export const CULT_WIN2 = 2;
/* a contract settled: Grade II and higher clears and the cultists cut down push the meter back */
export function cultAfterContract(g, site, R, bySquad){
  if (!site) return; let d = 0;
  if (R.won && site.grade >= 3) d -= 1.5*site.grade;
  else if (R.won && site.grade === 2) d -= CULT_WIN2;      // a Grade II win pushes it back a little too (iq-m5-327)
  const cultists = ((R.monsters && R.monsters.slain) || []).filter(s => s.fam === 'cultist').length + Math.round(((R.monsters && R.monsters.kills) || {}).cultist || 0);
  d -= Math.min(5, cultists*.02);
  if (d && bySquad) squadBlow(g, d, 1, 'a squad\'s contract');      // a squad's: a tenth of it, the day's cap (412; d already weighs the fight: its grade, the cultists cut down)
  else if (d) shiftThreat(g, d, 'contract');
}

/* ---------------------------------------------------------------- the crusade fund (Treasury P2, iq-m5-045) */
/* A realm-wide campaign against the Ashen Cult the guild pays into, any amount (the player from NOBLE HOUSES, its one home since
   iq-m5-176; the Steward under the Save Purse, out of what is left over). The fund pays soldiers on the roads,
   wardens at the temples and spies in the hills, and is spent a little each day (by the guild's price scale). While it
   holds gold: the Cult's daily rise gives way to a fall (CRUSADE.fall a day at rank D, easing by CRUSADE.ease a rank above
   it to CRUSADE.floor, never under 0; iq-m5-327, the user: a crusade pushes the Cult back), its road raids are fewer (half again instead of twice the
   ambushes), its raids on towns a third rarer (the wardens), and the spies bring on sooner the hunt for its leader, the
   last chapter of the Ashen Cult's story (the Ash Preacher's arc opens at a threat of 35 instead of 50, sim/arcs.js;
   iq-m5-136, the user's point 17: once worded as a "last tale", which said nothing). State: R.cult.fund = {pool, paid, days, last}. */
export const CRUSADE = {daily: 300, fall: 1.5, ease: .15, floor: .9, road: 1.5, towns: .65, preacher: 35, preacherDays: 14};
/* how far the crusade pushes the meter back a day: 1.5 at rank D and below, a little less each rank above it */
export const crusadeFall = g => Math.max(CRUSADE.floor, CRUSADE.fall - CRUSADE.ease*Math.max(0, rankIndex((g.realm && g.realm.rank) || 'F') - 2));
export const fixFund = g => { const C = fixCult(g); if (!C.fund) C.fund = {pool: 0, paid: 0, days: 0, last: null}; return C.fund; };
export const crusadeDaily = g => Math.max(10, Math.round(CRUSADE.daily * priceScale(g)));
/* is the campaign running (the fund holds gold) */
export const crusadeOn = g => !!(g && g.realm && g.realm.cult && g.realm.cult.fund && g.realm.cult.fund.pool > 0);
/* days of campaign the fund holds */
export const crusadeDays = g => Math.floor(fixFund(g).pool / crusadeDaily(g));
/* give to the fund: 'you' or 'steward'; returns null, or why not */
export function giveCrusade(g, n, by){
  n = Math.round(n); if (!(n > 0)) return 'Nothing to give.'; if (g.gold < n) return 'Not enough gold.';
  const F = fixFund(g), was = F.pool > 0; trePay(g, n, 'crusade', `${whole(n)} to the crusade fund`); F.pool += n; F.paid += n;
  feed(g, `${by === 'steward' ? 'The Steward pays' : 'The guild pays'} ${whole(n)} gold into the crusade against the Ashen Cult: ${crusadeDays(g)} days of soldiers on the roads, wardens at the temples and spies in the hills.${was ? '' : ' The campaign begins.'}`, {good: true, col: CULT.cols[1]});
  return null;
}
/* each day: the campaign spends its keep; when the fund runs dry the soldiers go home */
export function crusadeDay(g){
  const F = fixFund(g); if (!(F.pool > 0)) return; const d = crusadeDaily(g); F.pool = Math.max(0, F.pool - d); F.days++;
  if (!F.pool){ F.last = dayNo(g); feed(g, 'The crusade fund is spent: the soldiers go home from the roads and the wardens from the temples.', {col: CULT.cols[1]}); }
}
/* the Steward (Save): keeps the campaign going, a fortnight at a time, out of what is left over */
export function stewardCrusade(g, may, acted){
  if (crusadeDays(g) > 4 || cultThreat(g) < 20) return false; const n = 14*crusadeDaily(g);
  if (!may(g, 'crusade', n)) return false; if (giveCrusade(g, n, 'steward')) return false; acted(g); return true;
}

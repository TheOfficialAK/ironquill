/* Raiding rival guilds' halls (iq-m5-276, M6.1; the M6 design signed off 13 Nov, docs/designs/m6-design.html, Part 1
   choices 1A to 7A with the additions 26, 27, 30 and 31). From rank C the guild may ride on another guild's hall, as the
   other guilds have long ridden on ours (sim/vault.js).
   - Targets (1A): only guilds near the guild's strength (the Company's level against the best of theirs, RAID6.band), never
     one far above, never one raided twice in four weeks (nobody farmed), never one under a truce or still protected. Each
     comes with a scout's report: the hall's size, the guards seen, who is home and who is out on a real trip (their own
     trip on the realm map; 30: a hall is weaker while its party is out), what the vault may hold. About one report in four
     is off (one in ten with the War Room's charts), worse or better, never said which until the raid settles it (the
     rumours' pattern, sim/tales.js).
   - The warband (2A): the Company and up to two squads at home, four to twelve, with a sellsword band if one is hired
     (sim/warchest.js). The Steward proposes it; you may leave a squad behind. The Company rides from where it rests and
     the squads from the hall along the real roads, by day and camped at night; they meet at the rival's hall and go in
     together. Seen on the realm map as the Company and the squads always are.
   - Played (3A): on the rival's own hall, built by the Guild Quarter's generator (sim/hallgrid.js) at their size, in their
     colours, by the raid engine (sim/run.js newRaid with `away`): their heroes at home defend it, ours are the raiders.
     They see the warband on the road and hold their gate as our guild does (27 Dec, hostLine): a line picked to fit what
     comes, more behind the shelter's door who come out a party at a time if it grows thin, the rest barred in.
     Settled from its seed when the warband sets out, like every scene, and played in step with the clock when it comes,
     watched live or as a replay (the last RAID6.replays kept).
   - Takings (4A): the rules of a raid on us: 15 to 35% of the gold above their safe reserve, 2 to 5 pieces best first, a
     trophy for the hall and at most one relic off a podium; locked heirlooms never (a rival's are not in reach); renown
     capped at about a week of wins (RAID_RENOWN_WINS). A raid beaten off costs a little renown and pride, wounds that
     mend within a day, never a hero.
   - The Charter's RAIDS (5A): ASK ME (the default), THE STEWARD'S or NEVER. The Steward raids only guilds that count us
     Rival or Nemesis, never while the hall is threatened; asked, a card waits for your answer (time stands still).
   - What follows (6A): the raided guild holds a grudge and may ride back within days (sim/vault.js raidHour reads
     W.revenge); both sides are protected two days after a raid; after two raids each way a truce is offered on a card; a
     guild that raided us can be raided back within three days to win back what it took (the countdown is R.stolen's).
   - Captured banners (27) hang in the great hall; a rival who raids us and wins takes theirs back down.
   Deterministic: every die on a stream of its own (warhour, warraid, warscout), so contracts and the life engine replay as
   before; nothing here runs unless the guild has reached rank C. State g.realm.war, empty on an older save. */
import { mid } from './squadnames.js';
import { awayFromHome } from './rivalcamps.js';      // a guild's party away at its forward camp (14 Dec)
import { emJoins, emParty, EMB, emComes } from './emeritus.js'; import { emToBed } from './emrest.js';      // Alastair in battle (1 Dec)
import { takeArms } from './rivalarms.js';
import { raidWonBack } from './theft.js';      // a stolen piece won back by a raid on the hall that holds it (413)      /* a great guild's own arms (iq-m5-353) */
import { noteRecent } from './recent.js';      // RECENT (iq-m5-334z)
import { rng, hashSeed } from './rng.js';
import { allyRiders, ridersDone, mayCoalition, coalitionDone, TOG } from './together.js';      // allies and the coalition in the warband (iq-m5-291)
import { DAY, HOUR, dayNo, powerAt, rankIndex, gradeOfLevel, renownFor, capRarity, siteById, SITES, gainXp, xpNeed, perLevel } from './realm.js';
import { northWait } from './northrivals.js';
import { avgLv, touchRival, standWord, rivalChat, rivalDeed, tripsOf, homeHands } from './rivals.js';
import { resolveRaid, newRaid, raidStep } from './run.js';
import { RAID_RENOWN_WINS, fixVault, bandOf } from './vault.js';
import { guildLevel, injured, ROOMS } from './hall.js';
import { pickLine, fitted, raidNeed, most, kitOf, worth, LINE } from './defence.js';      // who holds their gate, judged as ours is
import { makeItem, starterKit } from './items.js';
import { addToStash, tidy } from './guild.js';
import { RELICS, gainRelic } from './relics.js';
import { fixCompany, pathBetween, legHours, placeName } from './company.js';
import { withNights, reversePath, hourOfClock, legAt } from './travel.js';
import { fixSquads } from './squads.js';
import { fieldable, raidMove } from './trip.js';
import { guildCols, heraldryOf } from './heraldry.js';
import { the } from './words.js';
import { earn, spend } from './ledger.js';
import { trePrice, letBe, LET_BE } from './treasury.js';
import { chestPay, sellswordsFor, hireSellswords, fortTier, warchestFaults } from './warchest.js';
import { whole } from './numfmt.js';
import { hallLook } from './rivalhall.js';
import { markDeed } from './deeds.js';      // the War chapter's deeds noted as they happen (CG1)
import { fameHall } from './fame.js';      // the Hall of Fame's rival halls raided (CG1)      // every guild's hall its own (iq-m5-276; the user, 13 Nov)

export const RAID6 = {
  rank: 3,                                   // rank C
  band: [.78, 1.22],                         // their best heroes' level against the Company's: nobody far above, nobody farmed
  farm: {days: 28, n: 1},                    // at most one raid on the same guild in four weeks
  scout: {base: 40, wrong: .25, firm: .1, fresh: 2},      // a scout's fee (by the price scale), how often a report is off, with the War Room, days it stays fresh
  band4: {min: 4, max: 12, squads: 2},
  post: {share: .12, min: 2}, back: 10,       // a rival hall's watch on post, and how many more at the most stand by at the shelter's door, two parties of them (sim/run.js RESERVE)
  late: .5,                                  // what one of those, or of the vault's watch, is worth to the line, for the Steward's reading: neither is in the fight as it opens
  protect: 2,                                // days both sides are left alone after a raid
  revenge: {from: 2, to: 6},                 // a raided guild may ride back between these days
  truce: {each: 2, days: 42},
  take: {lo: .15, hi: .35, items: [2, 5]},
  renown: {k: 2.4, lost: .6},                // a won raid about 2.4 contracts' renown at the grade; a lost one costs about .6 of one
  ask: {hours: 12},                          // an unanswered card: the Charter's call after this many game hours
  tune: 1,                                 // our heroes as raiders against the raid engine's foes (rough: equal numbers about two in five, half again as many about three in four; tools/raid276.mjs)
  replays: 3, stay: 2, record: 80,           // raids kept to watch again; hours the warband gathers at the hall's edge; the War Record's entries kept
  steward: {hour: 9, k: 1.05}};              // the Steward looks at the targets once a day; the warband he sends must read at least this strong
export const RAIDS_MODES = ['ask', 'steward', 'never'];
export const RAIDS_WORD = {ask: 'ASK ME', steward: 'THE STEWARD\'S', never: 'NEVER'};
export const raidsMode = g => { const m = ((g && g.charter) || {}).raids; return RAIDS_MODES.includes(m) ? m : 'ask'; };
export const setRaidsMode = (g, m) => { if (RAIDS_MODES.includes(m)){ g.charter = g.charter || {}; g.charter.raids = m; } };
export const raidingOpen = g => rankIndex(((g && g.realm) || {}).rank || 'F') >= RAID6.rank;

export function fixWar(g){
  const R = g && g.realm; if (!R) return null;
  const W = R.war || (R.war = {}), D = {scouts: {}, band: null, replays: [], log: [], banners: [], count: {}, truce: {}, revenge: {}, ask: null, cool: {}, asked: {}, record: []};
  for (const k in D) if (W[k] === undefined) W[k] = D[k];
  return W;
}
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
/* a name's possessive: Gilded Spears' hall, Salt Stag's hall */
export const poss = n => /s$/i.test(String(n || '')) ? n + '\'' : n + '\'s';
const listNames = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || 'nobody';
const rivalsOf = g => ((g.realm.rivals || {}).list || []).filter(q => q.alive);
export const rivalById = (g, id) => ((g.realm.rivals || {}).list || []).find(q => q.id === id) || null;

/* ---------------------------------------------------------------- a rival's hall */
/* where a guild's hall stands: Greywater's, or by the road at its home's crossing (the dungeon there is the landmark the
   Company makes for; after the raid it camps by it as after a contract) */
export function seatOf(q){ if (!q || q.home === 'town' || !q.home) return 'town'; const s = SITES.find(x => x.node === q.home && !x.dyn); return s ? s.id : 'town'; }
export const seatName = q => { const p = seatOf(q); return p === 'town' ? 'Greywater' : `the road by ${the(placeName(p))}`; };
/* the hall's size by how many heroes the guild keeps (its rooms by tier, the treasure room's level) */
export function hallTier(q){ const n = (q.heroes || []).length; return n < 8 ? 1 : n < 16 ? 2 : n < 30 ? 3 : n < 50 ? 4 : 5; }
export const HALL_WORD = ['a ruin', 'a small hall', 'a fair hall', 'a strong hall', 'a great hall', 'a seat of power'];
export function rivalRooms(q){ const t = hallTier(q), out = {};
  for (const id of ['barracks', 'tavern', 'infirmary', 'yard', 'archive', 'forge', 'armoury', 'chapel', 'vault', 'trophy', 'maproom']) out[id] = Math.min(ROOMS[id].cost.length, id === 'maproom' ? Math.min(3, t - 1) : id === 'vault' ? t : t);
  return out; }
/* their safe reserve (as ours, by the treasure room's level, in their own money) and what lies above it */
const SAFE = [0, 1, 2.5, 5, 9, 15];
export const rivalSafe = q => Math.round(SAFE[Math.min(5, hallTier(q))] * 1000 * powerAt(Math.max(1, avgLv(q))) / 720);
export const rivalExposed = q => Math.max(0, (q.gold || 0) - rivalSafe(q));
/* who of theirs is out on their own trip (every party they have out), and who is home at a moment */
export function outAt(q, t){ const home = new Set(homeHands(q, t)), out = q.heroes.map((h, i) => i).filter(i => !home.has(q.heroes[i])), T = q.trip;      /* (26 Dec: everyone on any of their parties) */
  if ((T && T.end > t) || !awayFromHome(q)) return out;      /* (between trips at their forward camp, or where it stood, their party is not home either: sim/rivalcamps.js) */ return out.concat(q.heroes.map((h, i) => [h, i]).filter(([h]) => home.has(h)).sort((a, b) => b[0].lv - a[0].lv || a[1] - b[1]).slice(0, 4).map(([, i]) => i)); }
export function homeAt(q, t){ const out = new Set(outAt(q, t)); return q.heroes.map((h, i) => [h, i]).filter(([, i]) => !out.has(i)); }
/* their watch on post, and how many are home */
export function watchOf(q, t){ const home = homeAt(q, t).length; return {post: Math.min(home, Math.max(RAID6.post.min, Math.round(q.heroes.length*RAID6.post.share))), home}; }
/* who holds their hall against this warband (27 Dec: the same rule on both sides, sim/defence.js pickLine): their Steward
   has seen it on the road, so the fewest of those at home who make it a fair fight turn out at the gate, best fitted first
   in a sound mix, for all our heroes' gear and skills; the best of the rest keep the watch on the vault; RAID6.back more
   the shelter's door, and come out a party at a time if the line grows thin; everyone else shelters. raiders: what comes,
   {lv, ltK} each (comes). {line, watch, back, rest}: [name, hero] each, best first */
const comes = (g, names, more) => names.map(n => ({lv: g.heroes[n].lv || 1, ltK: kitOf(g, n)})).concat(more);
export function hostLine(q, t, raiders){
  const E = homeAt(q, t).map(([h, i]) => [h.name || `${q.name.split(' ').pop()} ${h.cls} ${i + 1}`, h]), H = {host: true, clock: t, size: q.heroes.length, heroes: Object.fromEntries(E.map(([n, h]) => [n, {cls: h.cls, lv: h.lv || 1}]))}, of = L => L.map(n => [n, H.heroes[n]]);
  const P = pickLine(H, E.map(([n]) => n), raidNeed(raiders)), R = fitted(H, P.rest), L = P.line, w = Math.min(watchOf(q, t).post, Math.floor(E.length/4)), W = R.splice(0, w); while (W.length < w && L.length > 3) W.push(L.pop());      /* (few at home: the watch is of the line itself) */
  return {line: of(L), watch: of(W), back: of(R.slice(0, RAID6.back)), rest: of(R.slice(RAID6.back))}; }
/* the strength we read a guild by: the level of its best heroes, and ours: the Company's */
const topLv = q => { const hs = q.heroes.slice().sort((a, b) => b.lv - a.lv).slice(0, 6); return hs.length ? hs.reduce((a, h) => a + h.lv, 0)/hs.length : 0; };
export function companyLv(g){ const C = fixCompany(g), n = C.members.filter(m => g.heroes[m]); return n.length ? n.reduce((a, m) => a + (g.heroes[m].lv || 1), 0)/n.length : guildLevel(g); }

/* ---------------------------------------------------------------- targets */
const raidsOn = (W, id, since) => W.log.filter(l => l.by === id && l.ours && l.at >= since).length;
export function stolenBy(g, id){ const R = fixVault(g); return (R && R.stolen || []).find(s => s.by === id && s.until > (g.clock || 0)) || null; }
/* why a guild cannot be raided now, or null */
export function whyNot(g, q){
  const W = fixWar(g), t = g.clock || 0; if (!q || !q.alive) return 'That guild is no more.';
  if (!raidingOpen(g)) return 'Raiding rival halls opens at rank C.';
  if (raidsMode(g) === 'never') return 'The Charter says NEVER to raids.';
  if ((W.truce[q.id] || 0) > t) return `A truce holds with ${q.name} until ${dateIn(g, W.truce[q.id])}.`;
  if ((W.cool[q.id] || 0) > t) return `${q.name} were raided lately: they are left alone two days.`;
  if (q.heroes.length < 3) return `${q.name} have too few heroes to keep a hall worth riding on.`;
  { const nw = northWait(g, q); if (nw) return nw; }      // a raid over the passes waits for them (R8 N-RIV)
  const ours = companyLv(g), theirs = topLv(q), rev = stolenBy(g, q.id);
  if (!rev && theirs > ours*RAID6.band[1] + 3) return `${q.name} are far stronger than the Company.`;
  if (!rev && theirs < ours*RAID6.band[0] - 3) return `${q.name} are far weaker: no honour in it.`;
  if (!rev && raidsOn(W, q.id, t - RAID6.farm.days*DAY) >= RAID6.farm.n) return `The guild raided ${q.name} within four weeks: they are left alone a while.`;
  return null;
}
const dateIn = (g, at) => { const h = Math.max(0, Math.round((at - (g.clock || 0))/HOUR)); return h < 24 ? `in ${h} hour${h === 1 ? '' : 's'}` : `in ${Math.round(h/24)} day${Math.round(h/24) === 1 ? '' : 's'}`; };
/* every guild that might be raided: [{q, why, report, revenge, stand}] best first (the ones that took from us, then
   Nemesis and Rival, then by how near their strength is) */
export function raidTargets(g){
  if (!g.realm || !g.realm.rivals) return []; const W = fixWar(g), ours = companyLv(g);
  return rivalsOf(g).map(q => ({q, why: whyNot(g, q), report: W.scouts[q.id] || null, revenge: stolenBy(g, q.id), stand: standWord(q.stand || 0)}))
    .filter(e => !e.why || e.revenge || e.report || (q => Math.abs(topLv(q) - ours) <= ours*.5 + 6)(e.q))
    .sort((a, b) => (!!b.revenge - !!a.revenge) || (!!a.why - !!b.why) || ((a.q.stand || 0) - (b.q.stand || 0)) || Math.abs(topLv(a.q) - ours) - Math.abs(topLv(b.q) - ours)).slice(0, 12);
}

/* ---------------------------------------------------------------- scouts */
export const scoutFee = g => trePrice(g, RAID6.scout.base, 1, 15);
/* the household's scouts (or hired ones) ride to the hall and back with what they saw: the report comes when they are
   back. Paid from the war chest first, then the coffers. Returns null, or why not */
export function sendScouts(g, q, by){
  const W = fixWar(g); if (!q || !q.alive) return 'That guild is no more.'; if (!raidingOpen(g)) return 'Raiding rival halls opens at rank C.';
  const S = W.scouts[q.id]; if (S && S.at > (g.clock || 0)) return 'Scouts are already on their way.';
  if (by === 'steward' && letBe(g, 'scout:' + q.id)) return LET_BE;
  const fee = scoutFee(g), chest = Math.min(W.chest || 0, fee); if (!chestPay(g, fee, `scouts to ${poss(q.name)} hall`)) return 'The coffers cannot pay the scouts.';
  const hrs = Math.max(2, Math.round(legHours(g, pathBetween('hall', seatOf(q), g))*1.6)), t = g.clock || 0;
  W.scouts[q.id] = {sent: t, at: t + hrs*HOUR, by: by || 'you', ready: false, fee, chest, was: S && S.ready ? Object.assign({}, S, {was: undefined}) : undefined};
  feed(g, `Scouts ride for ${poss(q.name)} hall by ${seatName(q)}; they will be back in about ${hrs} hours.`, {rival: q.id, col: q.banner.cols[0]});
  return null;
}
/* when the first of their parties is due back, from where, and how many are out */
const firstBack = (q, t, out) => { const L = out.length ? tripsOf(q).filter(T => T.end > t).sort((a, b) => a.end - b.end) : []; return {back: L.length ? L[0].end : null, site: L.length ? L[0].site : null, parties: L.length}; };
/* what the scouts saw (truth now) and what they say (sometimes off) */
function writeReport(g, q, S){
  const t = g.clock || 0, r = rng(hashSeed('warscout', q.id, S.sent | 0, g.realm.seed)), Wt = watchOf(q, t), out = outAt(q, t), war = ((g.rooms || {}).maproom || 0) >= 4;
  const truth = {home: Wt.home, post: Wt.post, out: out.length, ...firstBack(q, t, out), vault: rivalExposed(q), hall: hallTier(q), size: q.heroes.length, best: Math.round(topLv(q))};
  const off = r() < (war ? RAID6.scout.firm : RAID6.scout.wrong) ? (r() < .5 ? 'worse' : 'better') : null;      // worse: they are stronger than told; better: weaker
  const k = off === 'worse' ? .7 : off === 'better' ? 1.35 : 1, kv = off === 'worse' ? 1.4 : off === 'better' ? .65 : 1;
  const said = Object.assign({}, truth, {home: Math.max(1, Math.round(truth.home*k)), vault: Math.round(truth.vault*kv*(.85 + r()*.3))});
  Object.assign(S, {ready: true, day: dayNo(g), seen: t, truth, said, off, src: war ? 'the War Room\'s scouts' : 'the scouts'});
  return S;
}
/* a SWORN ally's riders' report on a rival's hall (iq-m5-344, 9A; sim/allyasks.js): fresh and true, free, as the scouts'
   report is kept (W.scouts), its source their riders */
export function allyReport(g, q, by){ const W = fixWar(g), t = g.clock || 0, Wt = watchOf(q, t), out = outAt(q, t);
  const truth = {home: Wt.home, post: Wt.post, out: out.length, ...firstBack(q, t, out), vault: rivalExposed(q), hall: hallTier(q), size: q.heroes.length, best: Math.round(topLv(q))};
  return (W.scouts[q.id] = {sent: t, at: t, by: 'ally', ready: true, day: dayNo(g), seen: t, truth, said: Object.assign({}, truth), off: null, src: `${by}'s riders`}); }
/* a report in words, as the scouts tell it (never saying whether it is right) */
export function reportLines(g, q, S){
  if (!S) return ['No scouts have been to their hall. SEND SCOUTS to learn who is home and what the vault may hold.'];
  if (!S.ready) return [`Scouts are on their way to ${seatName(q)}: back ${dateIn(g, S.at)}.`];
  const s = S.said, age = Math.max(0, Math.round(((g.clock || 0) - S.seen)/HOUR)), old = age > RAID6.scout.fresh*24;
  const L = [`${(S.src || 'the scouts').replace(/^./, c => c.toUpperCase())} saw it ${age < 2 ? 'just now' : age < 24 ? `${age} hours ago` : `${Math.round(age/24)} days ago`}${old ? ' (old news by now)' : ''}.`,
    `${HALL_WORD[s.hall].replace(/^./, c => c.toUpperCase())} by ${seatName(q)}, a guild of ${s.size}. About ${s.home} at home, ${s.post} on watch. They will see a warband coming and hold their gate against it.`,
    s.parties > 1 ? `${s.out} of them were out in ${s.parties} parties, the first back ${dateIn(g, s.back)}${s.back < (g.clock || 0) ? ' (back by now)' : ''}.` : s.out && s.back == null ? `${s.out} of them were away at their forward camp.` : s.out ? `Their party of ${s.out} was out at ${the(placeName(s.site) || 'a dungeon')}, back ${dateIn(g, s.back)}${s.back < (g.clock || 0) ? ' (back by now)' : ''}.` : 'All of them were at home.',
    `Their vault may hold about ${whole(s.vault)} gold above what is locked away.`];
  return L;
}

/* ---------------------------------------------------------------- the warband */
/* squads that could ride: at home, fit enough, not resting, not called to guard (the Steward picks the strongest) */
function squadsFree(g){ const L = (fixSquads(g).list || []).filter(q => !q.trip && !q.resting && (g.clock || 0) >= (q.readyAt || 0) && !q.raidCall);
  return L.map(q => ({q, fit: q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n]))})).filter(e => e.fit.length >= 3)
    .sort((a, b) => b.fit.reduce((s, n) => s + g.heroes[n].lv, 0) - a.fit.reduce((s, n) => s + g.heroes[n].lv, 0) || a.q.id - b.q.id); }
/* can the Company ride now, and who of it: at rest, not on an epic, not out on a contract */
export function companyFree(g){
  const T = g.realm.trip; if (T && T.phase !== 'home') return {why: T.phase === 'epic' ? 'The Company is on an epic journey.' : 'The Company is out on the road or in a dungeon; it can ride once it rests.'};
  const F = fieldable(g, T ? T.place || 'hall' : 'hall'); if (!F.names) return {why: `The Company ${F.why || 'cannot set out yet'}.`};
  return {names: F.names, place: T ? T.place || 'hall' : 'hall', carry: (F.hurt || []).slice(), stand: F.stand || {}};
}
/* the Steward's proposal: the Company and up to two squads, four to twelve; skip: squad ids left behind by the player */
export function proposeWarband(g, q, skip, o){
  o = o || {};
  const C = companyFree(g); if (!C.names) return {why: C.why};
  const sk = new Set(skip || []), sq = squadsFree(g).filter(e => !sk.has(e.q.id)), names = C.names.slice(), squads = [];
  for (const e of sq){ if (squads.length >= RAID6.band4.squads) break; const room = RAID6.band4.max - names.length; if (room < 3) break; const take = e.fit.slice(0, room); names.push(...take); squads.push({id: e.q.id, name: e.q.name, names: take}); }
  const sell = sellswordsFor(g);
  // allies ride with it (iq-m5-291, 13A: up to four of each, twelve in all); a coalition on a Nemesis up to sixteen (14A)
  const allies = allyRiders(g, q, (o.coal ? TOG.coal.most : RAID6.band4.max) - names.length - (sell ? sell.n : 0), !!o.coal), an = allies.reduce((a, x) => a + x.list.length, 0);
  return {names, company: C.names, squads, place: C.place, carry: C.carry, stand: C.stand, sell, allies, coal: !!o.coal, size: names.length + (sell ? sell.n : 0) + an, all: sq.map(e => ({id: e.q.id, name: e.q.name, n: e.fit.length}))};
}
/* how strong the warband reads against the hall (a rough reckoning, never the fight itself): >1 the warband the stronger */
export function readOdds(g, q, P, S){
  const t = g.clock || 0, said = S && S.ready ? S.said : null, home = said ? said.home : watchOf(q, t).home, p = powerAt(Math.max(1, Math.round((said ? said.best || topLv(q) : topLv(q))*.92)));
  const sell = P.sell ? Array.from({length: P.sell.n}, () => ({lv: Math.max(1, guildLevel(g) - 2)})) : [], ours = comes(g, P.names, sell), us = P.names.reduce((a, n) => a + worth(g, n), 0) + sell.reduce((a, h) => a + powerAt(h.lv), 0);
  // the gate as their Steward will hold it (hostLine, by the counts the scouts gave): the line this warband brings out, the vault's watch, and those who would come out behind them
  const line = Math.min(home, Math.max(LINE.least, Math.min(most({size: q.heroes.length}), Math.ceil(raidNeed(ours)*LINE.fair/100/p)))), watch = Math.min(home - line, Math.max(RAID6.post.min, Math.round(q.heroes.length*RAID6.post.share)), Math.floor(home/4)), back = Math.min(RAID6.back, home - line - watch);
  return us / (Math.max(1, line + (watch + back)*RAID6.late)*p);      /* (nothing more for its walls: the line is already the one their Steward picks to hold them) */
}
export const oddsWord = k => k >= 1.5 ? 'good odds' : k >= 1.1 ? 'fair odds' : k >= .8 ? 'an even fight' : 'long odds';
/* our heroes as raiders, as they are (iq-m5-363) */
function raiderOf(g, n){ const h = g.heroes[n], G = h.gear || {};
  return {name: n, cls: h.cls, lv: h.lv || 1, gear: JSON.parse(JSON.stringify(G)), k: RAID6.tune, ours: true, sub: h.sub || null, ...JSON.parse(JSON.stringify({band: bandOf(g, n), loadout: h.loadout, books: h.books, lessons: h.lessons, rare: h.rare}))}; }      /* (path and skills: hero against hero, job 4) */
/* the raid's inputs at the hour it comes: their hall, their heroes at home, our warband (sim/run.js newRaid) */
export function raidInputs(g, q, P, at){
  const hr = Math.floor((at % DAY)/HOUR), night = hr < 6 || hr >= 22, t = hallTier(q), lv = Math.max(1, Math.round(avgLv(q)));
  const before = fixWar(g).log.filter(l => l.by === q.id && l.ours).length, pct = t >= 3 ? 3 : 0;      /* their built defences as ours (vault.js homeAdvantage): the ward of a hall of tier 3 or more (iq-m5-407: no flat home-ground boost) */
  const raiders = P.names.map(n => raiderOf(g, n)).concat(P.sell ? P.sell.list.map(s => ({name: s.name, cls: s.cls, lv: s.lv, k: RAID6.tune, ours: true, sell: true})) : [], (P.allies || []).flatMap(A => A.list.map(s => ({name: s.name, cls: s.cls, lv: s.lv, k: RAID6.tune, ours: true, ally: A.id}))));
  // who holds the hall against it: the line at the gate, the watch on the vault, the next at the shelter's door
  const HL = hostLine(q, at, comes(g, P.names, raiders.filter(r => !g.heroes[r.name]))), nl = HL.line.length, nw = nl + HL.watch.length, defenders = HL.line.concat(HL.watch, HL.back).map(([name, h], k) => { const post = k >= nl && k < nw;
    return {name, cls: h.cls, lv: h.lv, xp: 0, perks: [], acumen: Math.min(.9, .5 + (q.know || .4)*.4), traits: [], mood: .1, gear: undefined,
      post: post ? 'guard' : night ? 'sleep' : 'home', room: post ? 'vault' : night ? 'barracks' : ['great', 'tavern', 'yard', 'forge'][k % 4], ...(k < nw ? {} : {res: k - nw + 1})}; });
  const em = P.coal && emJoins(g, 'coalition', at);      /* Alastair rides with a coalition (sim/emeritus.js): one more of ours, the hall's defenders steadier for it */
  if (em){ const A = emParty(g); raiders.push({name: A.name, cls: A.cls, lv: A.lv, k: RAID6.tune*EMB.k.dmg, ours: true, emeritus: true}); }
  // their trophy hall (iq-m5-403): the relics on their podiums (ours they took first, the one our raiders go for), the heads
  // on their wall, and two of their own on its door, as strong as our wardens would be in a hall of their tier
  const S0 = stolenBy(g, q.id), rl = (q.relics || []).slice().sort((a, b) => (S0 && b === S0.relic) - (S0 && a === S0.relic)).slice(0, 2 + 2*Math.min(5, t)), tl = Math.max(1, Math.round(lv - 3 - (5 - Math.min(5, t))/2)), tk = Math.round((.47 + .08*Math.min(5, t))*100)/100;
  const tguards = t > 0 ? [1, 2].map(i => ({name: `${q.name.split(' ').pop()} door guard ${i}`, cls: 'knight', lv: tl, k: tk, gear: starterKit(rng(hashSeed('rtguard', q.id, i, g.realm.seed)), 'knight', tl)})) : [];
  return {seed: hashSeed('warraid', q.id, at | 0, g.realm.seed) >>> 0, level: lv, rank: q.rank || 'F', rooms: rivalRooms(q), hall: {}, vt: Math.min(5, t), defenders, wardens: [], raiders, relics: rl, heads: Math.max(1, (q.trophies || []).length), tguards,
    rival: {id: 'us', name: '«G»', cols: guildCols(g).slice(), ours: true}, host: {id: q.id, name: q.name, cols: q.banner.cols.slice(), charge: q.banner.charge, heads: (q.trophies || []).map(t => ({look: t.look, tier: t.tier, name: t.name})), spoils: S0 ? {cols: guildCols(g).slice(), items: (S0.items || []).length, gold: (S0.gold || 0) > 0, head: !!S0.trophy} : null},      /* (heads: the great beasts' heads on their wall, drawn only, view/rivalhall.js, CG1) */ away: true, ours: true,
    scouted: true, wits: 1, folk: HL.rest.slice(0, Math.max(4, 14 - HL.back.length)).map(([name, h]) => ({name, cls: h.cls, lv: h.lv})),      /* (their other members at home, who shelter: drawn only, view/rivallife.js) */
    potions: 4, charter: {}, temper: (g.charter || {}).temperament, look: hallLook(q, g.realm.seed), home: {mult: Math.max(1, Math.min(1.4, 1 + pct/100)) * (em ? 1 + EMB.foe.coal/Math.max(1, defenders.length) : 1), pct: Math.max(0, Math.min(40, pct))}};
}
/* the warband sets out (the player's RIDE, or the Steward's): the Company on the road to the hall's edge, the squads from
   the hall, the raid settled now from its seed (at once, or a slice a frame while the game is played: warPrep), played
   when they get there. Returns null, or why not */
export function launchRaid(g, q, o){
  o = o || {}; const W = fixWar(g), why = whyNot(g, q); if (why && !stolenBy(g, q && q.id)) return why;
  if (!q || !q.alive) return 'That guild is no more.';
  if (W.band) return 'A warband is already out.';
  const RR = g.realm.raids || {}; if (RR.plan || RR.live) return 'Our own hall is about to be attacked: the warband stays to defend it.';
  if (o.coal && !mayCoalition(g, q)) return 'No coalition will ride on them: the coalition stands only against a Nemesis, from rank A, with an ally or a friendly guild willing.';
  const P = proposeWarband(g, q, o.skip, o); if (!P.names) return P.why;
  if (P.size < RAID6.band4.min) return `A warband needs at least ${RAID6.band4.min}.`;
  const seat = seatOf(q), t0 = g.clock || 0;
  // the Company's road (no road events on a warband's ride: it keeps off the roads' business) and the squads'
  const cPath = withNights(pathBetween(P.place, seat, g), hourOfClock(t0)), cAt = t0 + legHours(g, cPath)*HOUR;
  const sq = P.squads.map(s => { const raw = pathBetween('hall', seat, g), path = withNights(raw, hourOfClock(t0)); return Object.assign({}, s, {raw, path, arrive: t0 + legHours(g, path)*HOUR}); });
  const at = Math.max(cAt, ...sq.map(s => s.arrive)) + RAID6.stay*HOUR;
  const inputs = raidInputs(g, q, P, at), call = rivalCall(g, q, P, at), end = at + 2;      // (all the fighting will need, as things stand now; the raid's own length is added to end once it is fought out, rideSettled)
  raidMove(g, P.place, seat, P.company, P.carry, P.stand, `rides with the warband on ${poss(q.name)} hall`, q.id, end);
  for (const s of sq){ const Q = fixSquads(g).list.find(z => z.id === s.id); if (!Q) continue;
    Q.trip = Object.assign({raid: q.id, dest: seat, party: s.names.slice(), seed: inputs.seed, start: t0, arrive: s.arrive}, wayHome(g, roadBack(g, s.raw), end), {path: s.path, legs: s.path.legs || null, settled: true, order: 'raid'}); }
  if (P.sell) P.sell.used = true;
  W.band = {by: q.id, name: q.name, cols: q.banner.cols.slice(), seat, start: t0, at, end, names: P.names.slice(), company: P.company.slice(), squads: P.squads.map(s => s.id), sell: P.sell ? P.sell.n : 0, allies: (P.allies || []).map(A => ({id: A.id, name: A.name, list: A.list})), coal: !!P.coal, inputs, result: null, report: W.scouts[q.id] ? W.scouts[q.id].off || 'right' : null, by_: o.by || 'you', live: false, pend: {call, back: Object.fromEntries(sq.map(s => [s.id, roadBack(g, s.raw)]))}};
  W.asked[q.id] = t0; W.ask = null;
  for (const A of P.allies || []){ const z = rivalById(g, A.id); if (z) z.helping = end; }      // (an ally's riders are with the warband until it is over)
  feed(g, `«G»'s ${P.coal ? 'coalition' : 'warband'} rides on ${poss(q.name)} hall by ${seatName(q)}: ${listNames(P.company)}${P.squads.length ? ` with ${listNames(P.squads.map(s => mid(s.name)))}` : ''}${P.sell ? ` and ${P.sell.n} sellswords` : ''}${(P.allies || []).length ? `, and riders of ${listNames(P.allies.map(A => A.name))}` : ''}, ${P.size} in all. They should be at the gate ${dateIn(g, at)}.`, {rival: q.id, col: q.banner.cols[0]});
  if (P.coal) emComes(g, 'coalition', q.name, feed);
  touchRival(g, q, -3, 'raid', 'A warband of «G» was seen riding on their hall.');
  if (!WARPREP.later) warPrep(g, Infinity);
  return null;
}
/* a squad's road home from the hall, kept plain so a save holds it, and the squad's times by the hour the raid ends */
const roadBack = (g, raw) => { const b = reversePath(raw); return {pts: b.slice(), legs: b.legs || null, hours: legHours(g, b)}; };
function wayHome(g, r, end){ const back = withNights(Object.assign(r.pts.slice(), {legs: r.legs, hours: r.hours}), hourOfClock(end)); return {done: end, end: end + legHours(g, back)*HOUR, legsB: back.legs || null, pathB: back.slice()}; }
/* The raid worked out while the warband rides (27 Dec: RIDE froze the game for seconds). A raid is a whole fight, and their
   Steward may play it out three times first, all of it in the frame RIDE was pressed. Now the press keeps everything the
   fights read (B.inputs, B.pend) and main.js plays them a slice a frame: the same fights from the same inputs and seeds, so
   the raid ends as it would have at once. Nothing that asks how it ends is reached before it is known: main.js holds the
   clock short of warEdge, and finishes it there if it is moved on past it. A save holds B.pend, and a load begins the
   fights again. Tools and checks, which play no frames, work it out at the press (later: false).
   WARPREP: share and fast, how much of the real time between frames it may take, as a rule and while the clock is held
   for it, at least ms and at most max a frame; ease, how much of what is left to warEdge the clock may cover in a frame */
export const WARPREP = {later: false, share: .35, fast: .5, ms: 4, max: 40, ease: .04};
let JOB = null;      /* (in memory only, for the band it was made for) */
export function warPrep(g, ms){
  const B = g && g.realm && g.realm.war && g.realm.war.band, D = B && B.pend; if (!D){ JOB = null; return true; }
  if (!JOB || JOB.B !== B){ JOB = {B, read: D.call ? 0 : -1, held: 0, called: false, I: null, run: null, n: 0}; if (ms < Infinity) return false; }      /* (the press's own answer is drawn first: laying out their hall, the first slice, is the longest) */
  const J = JOB, until = performance.now() + ms;
  for (;;){
    if (!J.run){ J.I = J.read >= 0 ? Object.assign({}, B.inputs, {seed: hashSeed('rivread', B.by, B.at | 0, J.read) >>> 0}) : J.called ? D.call.inputs : B.inputs; J.run = newRaid(J.I); J.n = 0; }
    while (!J.run.result && J.n++ < 30000){ raidStep(J.run); if (performance.now() >= until && !J.run.result) return false; }
    const res = J.run.result || resolveRaid(J.I).result; J.run = null;      /* (resolveRaid: a raid out of steps is closed there) */
    if (J.read < 0){ JOB = null; rideSettled(g, B, J.called, res); return true; }
    if (!((res.carried || 0) > 0 || (res.relic !== undefined && !!(res.relic || res.head)))) J.held++;
    J.read++; if (J.held >= READ_RIVAL.fair || J.held + READ_RIVAL.seeds - J.read < READ_RIVAL.fair){ J.called = J.held < READ_RIVAL.fair; J.read = -1; }      /* (no more played once it is settled: each is a whole raid) */
  }
}
/* the raid known: the band's, and everyone whose time hangs on when it ends */
function rideSettled(g, B, called, res){
  const D = B.pend, C = D.call, q = rivalById(g, B.by), T = g.realm.trip, was = B.end; delete B.pend;
  if (called){ B.inputs = C.inputs; if (q && q.trip && q.trip.start === C.start && q.trip.rc == null){ Object.assign(q.trip, C.trip); q.held = C.held; }
    feed(g, `${B.name} turn their party back to guard their hall: their Steward has seen «G»'s warband on the road.`, {rival: B.by, col: B.cols[0]}); }
  B.result = res; B.end = B.at + res.time + 2;
  if (T && T.raid === B.by && T.raidEnd === was) T.raidEnd = B.end;
  for (const Q of fixSquads(g).list) if (Q.trip && Q.trip.raid === B.by && Q.trip.start === B.start && D.back[Q.id]) Object.assign(Q.trip, wayHome(g, D.back[Q.id], B.end));
  for (const A of B.allies){ const z = rivalById(g, A.id); if (z && z.helping === was) z.helping = B.end; }
}
/* the moment the raid's end must be known by: the realm's next hour (their party's turn back, everyone's hourly round), or
   the Company at the hall's edge; Infinity with nothing being worked out */
export function warEdge(g){ const B = g.realm && g.realm.war && g.realm.war.band; if (!B || !B.pend) return Infinity; const T = g.realm.trip;
  return Math.min(((g.realm.lastHour ?? Math.floor((g.clock || 0)/HOUR)) + 1)*HOUR, T && T.raid === B.by && T.phase === 'out' ? T.end : Infinity); }
/* a rival hall's Steward, the same rule as ours (sim/raidcall.js, iq-m5-407, the user, 14 Dec: "the steward will decide the
   right number to call back so its not a wipe. but also to keep it interesting to watch"): our warband is seen riding; he
   plays the raid out READ_RIVAL.seeds times with those who will be at home, and only if the hall would very likely fall
   (fewer than READ_RIVAL.fair held) does he turn their party back, if it is still on its outward road and can be home
   before the warband arrives. A party in its dungeon or too far carries on. No dice: the raid's own seeded fight */
export const READ_RIVAL = {seeds: 3, fair: 2};
/* what the call would be, or null when none can be made: the party's turn (trip, held) and the raid's inputs with them at home.
   The reading itself is played by warPrep */
function rivalCall(g, q, P, at){
  const T = q.trip, t = g.clock || 0, held0 = q.held; if (!T || T.rc != null || T.end <= at || T.start > at || T.oh == null) return null;
  const co = g.realm.trip; if (co && co.phase === 'delve' && co.site === T.site) return null;      /* (close behind the Company at its dungeon: it may be planned to follow it in, sim/meet.js lateOnes, so it goes on) */
  const tt = (t - T.start)/HOUR, back = t + (t - T.start); if (tt >= T.oh || back > at) return null;      /* (too late to turn, so nothing to read) */
  const a = legAt(T.lo, tt / Math.max(.01, T.oh)), trip = {rc: tt, rcF: a.l, rcM: a.mode, end: back}, held = at + 2*HOUR;
  q.trip = Object.assign({}, T, trip); q.held = held; try { return {start: T.start, trip, held, inputs: raidInputs(g, q, P, at)}; } finally { q.trip = T; q.held = held0; } }
/* where the warband is: 'ride' (the Company and the squads on the roads), 'live' (in the hall), null with none */
export function bandNow(g){ const W = g.realm && g.realm.war, B = W && W.band; if (!B) return null; const t = g.clock || 0; return t < B.at ? 'ride' : 'live'; }

/* ---------------------------------------------------------------- the hour */
export function warHour(g){
  const W = fixWar(g); if (!W) return; const t = g.clock || 0;
  for (const [id, S] of Object.entries(W.scouts)){ if (!S.ready && t >= S.at){ const q = rivalById(g, +id); if (!q || !q.alive){ delete W.scouts[id]; continue; }
      writeReport(g, q, S); feed(g, `The scouts are back from ${poss(q.name)} hall: ${S.said.home} at home, ${S.said.out ? `${S.said.out} out` : 'nobody out'}, a vault worth the ride. The report is on RAIDS AND RANKINGS.`, {rival: q.id, col: q.banner.cols[0], raids: true}); }
    if (S.ready && t - S.seen > 10*DAY) delete W.scouts[id]; }
  for (const k of Object.keys(W.revenge)) if (W.revenge[k].until < t) delete W.revenge[k];
  const B = W.band;
  if (B){ if (!B.live && t >= B.at){ B.live = true; feed(g, `«G»'s warband breaks in at ${poss(B.name)} gate!`, {rival: B.by, col: B.cols[0], war: B.at}); }
    if (t >= B.end) settleWar(g); }
  if (W.ask && t > W.ask.until) answerAsk(g, W.ask.kind === 'truce' ? charterTruce(g) : false, true);
  if (!B && raidingOpen(g) && Math.floor((t % DAY)/HOUR) === RAID6.steward.hour) stewardRaids(g);
}

/* ---------------------------------------------------------------- the War Record (the M6 design's addition 29) */
/* RAIDS' RECORD (view/raidsheet.js; a book under COLLECTIONS until the menu merges of 15 Dec) and the Annals' monthly page (sim/annals.js):
   every raid the warband made and every raid on our hall, every truce offered and its answer, kept by day (the newest
   RAID6.record); the great beasts' hunts and the guilds' pacts write here when they come (M6.2, M6.3) */
export function noteRecord(g, e){ const W = fixWar(g); if (!W) return; W.record.push(Object.assign({day: dayNo(g)}, e)); if (W.record.length > RAID6.record) W.record.splice(0, W.record.length - RAID6.record); }
export const warRecord = g => ((g && g.realm && g.realm.war && g.realm.war.record) || []);
/* the one record of raids (the menu merges, 15 Dec: the War Record and RAIDS' own lists in one): the War Record's entries,
   with the warband's raids and the raids on the hall that it never held (an older save's, the Cult's) read in from their
   own logs once each (a raid by its day and its guild), the renown a raid of ours brought added from the warband's log;
   newest first. Read only: nothing is written back */
export function raidRecord(g){ const R = (g && g.realm) || {}, W = R.war || {}, out = (W.record || []).filter(Boolean).map(e => Object.assign({}, e)), key = e => `${e.kind}:${e.day}:${e.name}`, at = new Map(out.map(e => [key(e), e]));
  for (const l of W.log || []){ if (!l) continue; const e = {kind: 'raid', day: l.day, name: l.name, won: !!l.won, gold: l.gold || 0, items: (l.items || []).length, relic: l.relic || null}, k = key(e);
    if (at.has(k)){ if (l.renown) at.get(k).renown = l.renown; } else { if (l.renown) e.renown = l.renown; out.push(e); at.set(k, e); } }
  for (const l of (R.raids || {}).log || []){ if (!l) continue; const e = {kind: 'onus', day: l.day, name: l.by, held: !!l.won, gold: l.won ? 0 : l.gold || 0}, k = key(e); if (!at.has(k)){ out.push(e); at.set(k, e); } }
  return out.map((e, i) => [e, i]).sort((a, b) => (b[0].day || 0) - (a[0].day || 0) || b[1] - a[1]).map(p => p[0]); }
export function recordLine(e){ const n = e.name || 'a guild';
  if (e.kind === 'raid') return e.won ? `The warband raided ${poss(n)} hall and got away with ${[e.gold ? whole(e.gold) + ' gold' : '', e.items ? `${e.items} piece${e.items === 1 ? '' : 's'}` : '', e.relic ? 'a relic' : '', 'their banner'].filter(Boolean).join(', ')}${e.back ? ', and won back what they took' : ''}${e.renown ? `: ${whole(e.renown)} renown` : ''}.` : `The warband was beaten off at ${poss(n)} hall${e.renown ? `: ${whole(e.renown)} renown lost` : ''}.`;
  if (e.kind === 'onus') return e.held ? `${n} raided our hall and were beaten off.` : `${n} raided our hall and got away with ${e.gold ? `${whole(e.gold)} gold and ` : ''}part of its treasure.`;
  if (e.kind === 'truce') return `A truce with ${n}, six weeks with no raids either way.`;
  if (e.kind === 'feud') return `${n} offered a truce; the feud went on.`;
  if (e.kind === 'pact') return `A pact sworn with ${n}.`;      // (guilds together, iq-m5-291)
  if (e.kind === 'pactend') return e.why === 'you' ? `The pact with ${n} ended by the «G».` : `The pact with ${n} soured and ended.`;
  if (e.kind === 'coalition') return e.wins >= 2 ? `The coalition broke ${n} at their own gate.` : `The coalition beat ${n} at their own gate.`;
  if (e.kind === 'shared') return `${n}: ${e.text || 'shared work with the «G»'}`;
  return e.text || ''; }
/* ---------------------------------------------------------------- the settlement */
export function settleWar(g){
  const W = fixWar(g), B = W.band; if (!B) return null; W.band = null;
  const q = rivalById(g, B.by), res = B.result, RL = g.realm, gr = gradeOfLevel(guildLevel(g)), r = rng(hashSeed('warend', B.at | 0, RL.seed)), t = g.clock || 0;
  const rm = res.relic !== undefined, carried = res.carried || 0, won = carried > 0 || rm && !!(res.relic || res.head), k = Math.min(1, (res.share || 0)*1.5), fell = new Set((res.fallen || []).map(f => f.name).concat((res.sealed || []).map(f => f.name)));
  const out = {day: dayNo(g), at: B.at, by: B.by, name: B.name, col: B.cols[0], ours: true, ways: (B.inputs && B.inputs.look && B.inputs.look.ways) || null, won, names: B.names.slice(), fell: [...fell].filter(n => g.heroes[n]), gold: 0, items: [], trophy: null, relic: null, renown: 0, back: null, report: B.report};
  // the wounded mend within a day (the user's rule, 28 Oct); nobody is lost
  for (const n of out.fell){ const h = g.heroes[n]; h.injuredUntil = Math.max(h.injuredUntil || 0, t + (.5 + r()*.5)*DAY*[1, .8, .65, .5, .45, .4][(g.rooms || {}).infirmary || 0]); }
  if (res.emOut) emToBed(g, B.seat);      // Alastair, badly hurt, home to his bed (sim/emrest.js)
  // what they learned: a fifth of a contract's worth, more for a win
  for (const n of B.names){ const h = g.heroes[n]; if (!h) continue; gainXp(h, n, Math.round(xpNeed(h.lv || 1)/perLevel(h.lv || 1)*(won ? .3 : .15)), g); h.mood = Math.max(-1, Math.min(1, (h.mood || 0) + (won ? .15 : -.12))); }
  const unit = renownFor({grade: gr, floors: 1}, {won: true, floors: 1}), cap = RAID_RENOWN_WINS*unit;
  if (won && q){
    const sacks = !rm || carried > 0;      // (iq-m5-403: gold and pieces only in the sacks that got out)
    out.gold = !sacks ? 0 : Math.min(q.gold || 0, Math.round(rivalExposed(q)*(RAID6.take.lo + (RAID6.take.hi - RAID6.take.lo)*k))); q.gold -= out.gold; out.gold = ridersDone(g, B, out.gold, true); if (out.gold) earn(g, out.gold, 'raids');      // (allies who rode take their share by heads, iq-m5-291)
    const n = !sacks ? 0 : RAID6.take.items[0] + Math.round((RAID6.take.items[1] - RAID6.take.items[0])*k), lv = Math.max(1, Math.round(avgLv(q)));
    const got = [], ar = sacks ? takeArms(g, q, lv, hashSeed('warArms', B.at || 0, q.id)) : null;      /* their own arms, half the time (iq-m5-353, the Armoury Plan's G13): one of the n pieces, never one more */
    if (ar){ ar.uid = 'i' + (g.nextItem = (g.nextItem || 1), g.nextItem++); got.push(ar); out.arms = ar.name; }
    for (let i = got.length; i < n; i++) got.push(makeItem(r, lv, 0, capRarity(gradeOfLevel(lv), r.weighted([['unc', 3], ['rar', 3], ['epi', .9], ['exa', .3], ['leg', lv >= 30 ? .3 : 0]]))));
    got.sort((a, b) => (b.power || 0) - (a.power || 0)); for (const it of got){ it.from = {how: 'raided', who: q.name, day: dayNo(g)}; addToStash(g, it); }      /* (provenance an object as everywhere else: a bare name broke settle's, iq-m5-330) */ out.items = got.map(it => it.name);
    if (sacks){ const wb = raidWonBack(g, q).filter(Boolean); if (wb.length) out.wonBack = wb.map(it => it.name); }      // a piece stolen from the Company on the road, kept in their hall, comes back too (sim/theft.js, 413)
    // a trophy off their walls: a great beast's head they brought down hangs there first (D6A, CG1: the best of them, the
    // highest grade and then the newest), else the head of a beast of a kind they hunt
    const S = stolenBy(g, q.id), headOk = !rm || res.head && !(S && S.trophy);      // (iq-m5-403: a head only if one was carried off their wall; ours taken back first if they hold one)
    const heads = !headOk ? [] : (q.trophies || []).slice().sort((a, c) => (c.grade || 1) - (a.grade || 1) || (c.day || 0) - (a.day || 0)), H0 = heads[0];
    if (H0){ q.trophies = q.trophies.filter(z => z !== H0);
      out.trophy = {site: 'beast:rival:' + q.id + ':' + dayNo(g), name: `${H0.name}, taken back from ${poss(q.name)} hall`, grade: H0.grade || 4, day: dayNo(g), look: H0.look, beast: H0.kind, from: q.id, back: true}; out.head = H0.kind;
      (g.trophies || (g.trophies = [])).push(out.trophy); markDeed(g, 'war_head'); }
    else if (headOk){ const fams = ['undead', 'beast', 'cultist', 'goblin', 'crawler'], fam = fams[(q.id | 0) % fams.length];
      out.trophy = {site: null, name: `A trophy of ${poss(q.name)}, taken from their hall`, grade: Math.max(1, gradeOfLevel(lv)), day: dayNo(g), fam, look: 'fam:' + fam, from: q.id}; (g.trophies || (g.trophies = [])).push(out.trophy); }
    // at most one relic off a podium (about half the time, as theirs from ours)
    // (iq-m5-403: only the one carried out of their trophy hall's door; before, about half the time)
    if (rm){ const id = res.relic; if (id && (q.relics || []).includes(id) && !(S && S.relic === id)){ q.relics = q.relics.filter(z => z !== id); if (gainRelic(g, id, `Taken from ${poss(q.name)} hall`)) out.relic = id; } }
    else if ((q.relics || []).length && r() < .5){ const id = r.pick(q.relics); q.relics = q.relics.filter(z => z !== id); if (gainRelic(g, id, `Taken from ${poss(q.name)} hall`)) out.relic = id; }
    // what they took from us, won back within the three days
    // (iq-m5-403: what was carried out of their hall: the gold and pieces in the sacks, our trophy if it came off their wall,
    // our relic if it came out of their door; what is left of it stays theirs till the three days are out)
    if (S){ const R0 = fixVault(g), gotT = !rm || !!res.head, gotR = !rm || res.relic === S.relic;
      const gb = sacks ? Math.min(q.gold || 0, S.gold || 0) : 0; if (gb){ q.gold -= gb; earn(g, gb, 'raids'); }
      const bi = sacks ? S.items || [] : []; for (const it of bi) addToStash(g, it); const bt = gotT && S.trophy; if (bt){ g.trophies.push(S.trophy); }
      const br = gotR && S.relic && (q.relics || []).includes(S.relic); if (br){ q.relics = q.relics.filter(z => z !== S.relic); gainRelic(g, S.relic, `Won back from ${q.name}`); }
      out.back = {gold: gb, items: bi.length, trophy: !!bt, relic: br ? S.relic : null};
      if (!rm || (sacks || !S.gold && !(S.items || []).length) && (bt || !S.trophy) && (br || !S.relic)) R0.stolen = R0.stolen.filter(z => z !== S);
      else { S.gold -= gb; if (sacks) S.items = []; if (bt) S.trophy = null; if (br) S.relic = null; } }
    // their banner, hung in the great hall (27)
    W.banners = W.banners.filter(b => b.by !== q.id).concat([{by: q.id, name: q.name, cols: q.banner.cols.slice(), charge: q.banner.charge, day: dayNo(g)}]).slice(-8);
    out.renown = Math.min(cap, Math.round(RAID6.renown.k*unit*(.6 + .4*k))); RL.renown = (RL.renown || 0) + out.renown;
    fameHall(g, q.id, q.name); if (out.relic) markDeed(g, 'war_relic'); if (!out.fell.length) markDeed(g, 'war_clean');      // (CG1: the Hall of Fame and the War chapter, before the record below is written)
    q.renown = Math.max(0, (q.renown || 0) - Math.round(out.renown/2));
    touchRival(g, q, -25, 'raid', '«G» raided their hall and got away with it.'); rivalDeed(g, q, 'Their hall was raided by «G».');
    if (r() < .7) rivalChat(g, q, 'raided_by', r);
    tidy(g);
  } else if (q){
    out.renown = Math.min(RL.renown || 0, Math.round(RAID6.renown.lost*unit)); RL.renown = (RL.renown || 0) - out.renown; q.renown = (q.renown || 0) + Math.round(out.renown/2);
    touchRival(g, q, -15, 'raid', 'They beat off a raid by «G».'); rivalDeed(g, q, 'Beat off a raid by «G» on their hall.');
    if (r() < .7) rivalChat(g, q, 'beat_raid', r);
    ridersDone(g, B, 0, false);
  }
  if (B.coal && q) out.coal = coalitionDone(g, q, won);      // a coalition's raid: two wins break the feud (iq-m5-291, 14A)
  // what follows: a grudge, their revenge within days, both sides left alone two days, the count for a truce
  if (q){ q.grudge = Math.min(3, (q.grudge || 0) + 1); W.revenge[q.id] = {from: t + RAID6.revenge.from*DAY, until: t + RAID6.revenge.to*DAY};
    W.cool[q.id] = t + RAID6.protect*DAY; const C = W.count[q.id] || (W.count[q.id] = {ours: 0, theirs: 0}); C.ours++; truceCheck(g, q); }
  const lost = [out.gold ? `${whole(out.gold)} gold` : '', out.items.length ? `${out.items.length} piece${out.items.length === 1 ? '' : 's'} from their stash` : '', out.trophy ? (out.head ? out.trophy.name.split(', taken back')[0].replace(/^The /, 'the ') : 'a trophy') : '', out.relic ? RELICS[out.relic][0].replace(/^The /, 'the ') : ''].filter(Boolean);
  feed(g, won ? `The raid on ${poss(B.name)} hall is a success: the warband gets away with ${listNames(lost)}${out.back ? ', and wins back what they took from us' : ''}; +${out.renown} renown.${out.fell.length ? ` ${listNames(out.fell)} ${out.fell.length > 1 ? 'are' : 'is'} hurt, mending within a day.` : ''}`
    : `The raid on ${poss(B.name)} hall is beaten off; the warband rides back empty-handed${out.renown ? `, -${out.renown} renown` : ''}.${out.fell.length ? ` ${listNames(out.fell)} ${out.fell.length > 1 ? 'are' : 'is'} hurt, mending within a day.` : ''}`, {good: won, bad: !won, rival: B.by, col: B.cols[0], war: B.at});
  if (B.report === 'worse' || B.report === 'better') feed(g, `The scouts had it wrong: ${poss(B.name)} hall was ${B.report === 'worse' ? 'better held' : 'more thinly held'} than they said.`, {rival: B.by});
  // the Company rests by the hall's edge before it goes on (it is camped there by trip.js raidMove)
  const T = g.realm.trip; if (T && T.raid === B.by && T.phase === 'home') T.readyAt = Math.max(T.readyAt || 0, t + 6*HOUR);
  W.log.push(out); if (W.log.length > 20) W.log.shift();
  noteRecord(g, {kind: 'raid', id: B.by, name: B.name, won, gold: out.gold, items: out.items.length, relic: out.relic || null, back: !!out.back});
  W.replays = W.replays.concat([{at: B.at, day: out.day, name: B.name, cols: B.cols, won, inputs: B.inputs}]).slice(-RAID6.replays);
  return out;
}
/* a raid on our hall, as it ends (sim/vault.js settleRaid): the count, the truce, their banner taken back */
export function noteRaidOnUs(g, q, won){
  const W = fixWar(g); if (!W || !q || q.cult) return; const C = W.count[q.id] || (W.count[q.id] = {ours: 0, theirs: 0}); C.theirs++;
  if (!won){ const had = W.banners.some(b => b.by === q.id); W.banners = W.banners.filter(b => b.by !== q.id); if (had) feed(g, `${q.name} take their banner back down from the great hall's wall.`, {bad: true, rival: q.id, col: q.banner.cols[0]}); }
  delete W.revenge[q.id]; truceCheck(g, q); noteRecord(g, {kind: 'onus', id: q.id, name: q.name, held: !!won});
}
/* after two raids each way, a truce on a card */
function truceCheck(g, q){ const W = fixWar(g), C = W.count[q.id]; if (!C || C.ours < RAID6.truce.each || C.theirs < RAID6.truce.each || W.ask) return;
  if ((W.truce[q.id] || 0) > (g.clock || 0)) return;
  W.ask = {kind: 'truce', id: q.id, name: q.name, at: g.clock || 0, until: (g.clock || 0) + RAID6.ask.hours*HOUR, def: charterTruce(g)}; }
const charterTruce = g => ((g.charter || {}).temperament || 'Steady') !== 'Bold';
/* the answer to a card: a truce, or a raid the Steward asks about; quiet when the Charter answered (time ran out) */
export function answerAsk(g, yes, byCharter){ const W0 = fixWar(g), A0 = W0.ask, cnt0 = A0 && W0.count[A0.id] ? Object.assign({}, W0.count[A0.id]) : null, rl0 = W0.record ? W0.record.length : 0;
  const r = answerAsk0(g, yes, byCharter);      /* RECENT (iq-m5-334z): a NOT NOW or FIGHT ON may be taken up again while the question stands */
  if (A0 && r) noteRecent(g, {k: A0.kind === 'truce' ? 'truce' : 'raid', key: 'war:' + A0.kind + ':' + A0.id + ':' + Math.round(A0.at || 0), title: A0.kind === 'truce' ? `A truce offered by ${A0.name}` : `Ride on ${poss(A0.name)} hall?`,
    text: A0.kind === 'truce' ? `${A0.name} sent a rider under a white flag: after two raids each way, they offered a truce. No raids either way for six weeks, and the grudge set aside.` : A0.revenge ? `Osric: "${A0.name} still hold what they took from our hall. The warband could ride now and win it back: ${A0.odds}, I reckon."` : `Osric: "${poss(A0.name)} hall is thinly held, by the scouts' word. The warband could ride now: ${A0.odds}, I reckon."`,
    ans: A0.kind === 'truce' ? (r === 'truce' ? 'A TRUCE' : 'FIGHT ON') : (r === 'ride' ? 'RIDE' : yes ? 'RIDE (the warband could not ride)' : 'NOT NOW'), by: byCharter ? 'charter' : 'you', no: r === 'no' || r === 'feud', ref: {A: Object.assign({}, A0), count: cnt0, rec: (W0.record || []).length - rl0}});
  return r; }
function answerAsk0(g, yes, byCharter){
  const W = fixWar(g), A = W.ask; if (!A) return null; W.ask = null; const q = rivalById(g, A.id); if (!q) return null;
  if (A.kind === 'truce'){
    if (yes){ W.truce[q.id] = (g.clock || 0) + RAID6.truce.days*DAY; W.count[q.id] = {ours: 0, theirs: 0}; q.grudge = 0; delete W.revenge[q.id]; q.stand = Math.max(q.stand || 0, -10);
      feed(g, `A truce with ${q.name}${byCharter ? ', by the Charter' : ''}: no raids either way for six weeks.`, {good: true, rival: q.id, col: q.banner.cols[0]}); rivalDeed(g, q, 'Made a truce with «G».'); noteRecord(g, {kind: 'truce', id: q.id, name: q.name}); return 'truce'; }
    W.count[q.id] = {ours: 0, theirs: 0}; noteRecord(g, {kind: 'feud', id: q.id, name: q.name}); feed(g, `No truce with ${q.name}${byCharter ? ', by the Charter' : ''}: the feud goes on.`, {rival: q.id, col: q.banner.cols[0]}); return 'feud'; }
  if (A.kind === 'raid'){ if (!yes){ if (!byCharter) feed(g, `The Steward will not ride on ${poss(q.name)} hall for now.`, {rival: q.id}); return 'no'; }
    const why = launchRaid(g, q, {by: 'you'}); if (why){ feed(g, `The warband cannot ride: ${why}`, {rival: q.id}); return 'no'; } return 'ride'; }
  return null;
}
/* the Steward's day: under ASK ME a card when a guild that took from us can be raided back, or a scouted hall is weak;
   under THE STEWARD'S the same, ridden without asking, and scouts sent to a Rival or Nemesis in reach */
export function stewardRaids(g){
  const mode = raidsMode(g); if (mode === 'never' || !raidingOpen(g)) return;
  const W = fixWar(g), RR = g.realm.raids || {}; if (W.band || W.ask || RR.plan || RR.live) return;
  const C = companyFree(g); if (!C.names) return;
  const t = g.clock || 0, cands = raidTargets(g).filter(e => !e.why || e.revenge);
  for (const e of cands){ const q = e.q, hostile = (q.stand || 0) < -20;
    if ((W.asked[q.id] || -1e9) > t - 3*DAY) continue;
    if (!e.revenge && !hostile) continue;      /* (only a guild that counts us Rival or Nemesis, or one that took from us) */
    const S = e.report && e.report.ready && t - e.report.seen < RAID6.scout.fresh*DAY ? e.report : null;
    if (!e.revenge && !S){ if (mode === 'steward' && !(e.report && !e.report.ready) && !letBe(g, 'scout:' + q.id)){ sendScouts(g, q, 'steward'); W.asked[q.id] = t - 2*DAY; return; } continue; }
    let P = proposeWarband(g, q); if (!P.names) return; let k = readOdds(g, q, P, S);
    // short of hands: the Steward hires a sellsword band, only out of the war chest (sim/warchest.js P4), and reckons again
    if (k < RAID6.steward.k && mode === 'steward' && !P.sell && !hireSellswords(g, 'steward')){ P = proposeWarband(g, q); k = readOdds(g, q, P, S); }
    if (!e.revenge && k < RAID6.steward.k) continue;
    if (mode === 'steward'){ const why = launchRaid(g, q, {by: 'steward'}); if (!why) feed(g, `The Steward sends the warband${e.revenge ? ' to win back what was taken' : ''}: ${oddsWord(k)}, he reckons.`, {rival: q.id}); return; }
    W.ask = {kind: 'raid', id: q.id, name: q.name, at: t, until: t + RAID6.ask.hours*HOUR, revenge: !!e.revenge, odds: oddsWord(k), def: false}; W.asked[q.id] = t; return;
  }
}
/* the realm map's and the cards' words */
export function bandLine(g){ const B = fixWar(g).band; if (!B) return null; const t = g.clock || 0;
  return t < B.at ? `The warband rides on ${poss(B.name)} hall: at the gate ${dateIn(g, B.at)}.` : `The warband is inside ${poss(B.name)} hall.`; }
export const warReplays = g => ((g.realm && g.realm.war && g.realm.war.replays) || []);
export const warReplay = (g, at) => warReplays(g).find(e => e.at === at) || null;
export const warLive = g => { const B = g.realm && g.realm.war && g.realm.war.band; return B && B.live ? B : null; };
/* the war's state for the continuity engine and the policing: what a raid took never past its caps */
export function warFaults(g){
  const W = g.realm && g.realm.war, out = []; if (!W) return out;
  for (const l of W.log){ if (l.items && l.items.length > RAID6.take.items[1]) out.push(`a raid took ${l.items.length} pieces`); if (l.relic && l.ours && W.log.filter(x => x.at === l.at && x.relic).length > 1) out.push('two relics in one raid'); }
  const B = W.band; if (B){ for (const n of B.names) if (!g.heroes[n]) out.push(`${n} rides with the warband but is not of the guild`); if (B.names.length + (B.sell || 0) + (B.allies || []).reduce((a, x) => a + x.list.length, 0) > (B.coal ? TOG.coal.most : RAID6.band4.max) + 4) out.push(B.coal ? 'a coalition past sixteen' : 'a warband past twelve'); }
  return out.concat(warchestFaults(g));      /* insurance, ransom and sellswords (sim/warchest.js) */
}
export const heraldryCols = g => ({cols: guildCols(g), her: heraldryOf(g)});

/* ---------------------------------------------------------------- the glossary's words (view/tips.js addTips) */
export const WAR_TIPS = {
  warRaids: {title: 'Raids on rival halls', what: 'From rank C the guild\'s warband can ride on another guild\'s hall: the Company and up to two squads at home, four to twelve, with a sellsword band if hired.',
    forWhat: 'Gold above their safe reserve, two to five pieces from their stash, a trophy, now and then a relic off a podium, their banner for the great hall and some renown (never more than about a week of wins).',
    how: 'RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS (the Guild screen), or RAID THEIR HALL on a guild\'s page: SEND SCOUTS, then PLAN THE RAID and RIDE. The raid is played on their own hall when the warband gets there; watch it from WATCH on its feed line or on RAIDS AND RANKINGS.'},
  raidsCharter: {title: 'Raids by the Charter', what: 'Who decides to raid: ASK ME (the Steward asks on a card), THE STEWARD\'S (he sends the warband himself) or NEVER.',
    forWhat: 'The Steward only ever raids guilds that count us Rival or Nemesis, or one that took from our hall, and never while raiders are coming for ours.', how: 'Set it on THE CHARTER or at the top of RAIDS AND RANKINGS\'s TARGETS.'},
  'raids:ask': {title: 'Raids: ask me', what: 'The Steward asks on a card before the warband rides: when a guild that raided us can be raided back within three days, or a scouted Rival or Nemesis hall is thinly held.', forWhat: 'Nothing rides without your word; time stands still while the card waits.', how: 'Answer RIDE or NOT NOW. Unanswered while you are away, it means not now.'},
  'raids:steward': {title: 'Raids: the Steward\'s', what: 'The Steward sends scouts to a Rival or Nemesis guild in the guild\'s band, and the warband when the odds read well, or to win back what was taken.', forWhat: 'Raids go on while you are away.', how: 'Set it on THE CHARTER. He pays scouts from the war chest first, and hires a sellsword band only out of the war chest when a raid reads short.'},
  'raids:never': {title: 'Raids: never', what: 'The warband never rides on a rival\'s hall.', forWhat: 'For a guild that keeps to its own business. Rivals still raid the hall.', how: 'Set it on THE CHARTER.'},
  raidTarget: {title: 'A guild that might be raided', what: 'A rival near the guild\'s strength, with its standing towards us and the scouts\' report. A guild far stronger or far weaker, under a truce, raided in the last four weeks or in the last two days is left alone.',
    forWhat: 'So nobody is farmed and nobody far above the guild is offered.', how: 'SEND SCOUTS first; a guild that took from our hall can be raided back within three days whatever its strength.'},
  raidScouts: {title: 'Scouts', what: 'The household\'s scouts, or hired ones, ride to a rival\'s hall and back with what they saw: who is home, who is out on a trip, the watch and what the vault may hold.',
    forWhat: 'A hall is weakest while its party is out on the roads. About one report in four is off, worse or better; the War Room\'s about one time in ten. Nobody says which until the raid.', how: 'SEND SCOUTS on RAIDS AND RANKINGS for a small fee, paid from the war chest first. A report goes stale after two days.'},
  warband: {title: 'The warband', what: 'Who rides: the Company at rest, and up to two squads at home with three fit or more, four to twelve in all, and a sellsword band if one is hired.',
    forWhat: 'A guild that sees a stronger warband coming turns out a stronger line at its gate, as far as it has the heroes at home.', how: 'PLAN THE RAID on RAIDS AND RANKINGS shows the Steward\'s warband; LEAVE BEHIND keeps a squad at home. Squads on GUARD THE HALL or TRAIN on the Muster board stay at home and can ride.'},
  raidOdds: {title: 'The Steward\'s reckoning', what: 'How the warband reads against the line their guild can bring to its gate and those who would come out behind it, by the scouts\' word, in words: long odds, an even fight, fair odds, good odds.', forWhat: 'A guide, never the fight itself: the scouts may be wrong, and the raid is fought out on the hall.', how: 'Scout first and wait until many of them are away: the fewer at home, the thinner the line at their gate and the fewer behind it.'},
  sellswords: {title: 'Sellswords', what: 'A band of two to four blades hired for one raid, a little under the guild\'s level. They ride and fight with the warband, then are paid off.', forWhat: 'More hands when the squads are out. Never heroes of the guild: no wages, beds, wounds or XP.', how: 'From rank C: HIRE A BAND on RAIDS AND RANKINGS (WAR CHEST), or HIRE SELLSWORDS while planning. Paid from the war chest first, then the coffers. While RAIDS is THE STEWARD\'S he hires a band when a raid reads short, only out of the war chest.'},
  warchest: {title: 'The war chest', what: 'Gold set aside for raids: scouts and sellswords are paid from it before the coffers.', forWhat: 'Keeps raiding from eating the gold the hall needs.', how: 'PUT IN or TAKE IT OUT on RAIDS AND RANKINGS (WAR CHEST). The Steward fills it only while the Charter\'s RAIDS is THE STEWARD\'S, by the Save Purse.'},
  fort: {title: 'The walls', what: 'The Quarter\'s walls raised to a man\'s height, then a gatehouse and towers, then pits and caltrops in the gate\'s approach, each tier raised by masons over days.',
    forWhat: 'Each tier makes the hall\'s defence stronger against raids, and the last trips raiders at the gate.', how: 'RAISE IT on RAIDS AND RANKINGS (WAR CHEST) from rank C; the Steward raises them by the Build Purse from spare gold.'},
  insure: {title: 'Insurance on the vault', what: 'A premium each week, its price growing with the guild.', forWhat: 'After a raid on the hall is lost, two fifths of the gold taken is paid back, for a raid scouted after the cover began: cover taken once raiders are seen coming does not pay for their raid.', how: 'From rank C: TAKE A WEEK on RAIDS AND RANKINGS (WAR CHEST). Yours renews each week while the coffers stay above the reserve, until you STOP RENEWING. Under the Save Purse the Steward takes it, and renews it while the Purse allows.'},
  ransom: {title: 'Ransom for a relic', what: 'A guild that carried a relic off our podiums will sell it back, at a price that grows with the guild.', forWhat: 'The relic comes home to its podium without a raid.', how: 'From rank C: PAY THE RANSOM on RAIDS AND RANKINGS (WAR CHEST) while they still hold it, or raid them within three days and win it back. Under the Save Purse the Steward pays it out of what is left over.'},
  truce: {title: 'A truce', what: 'After two raids each way between the guild and another, they offer a truce on a card.', forWhat: 'No raids either way for six weeks, the grudge set aside.', how: 'Answer A TRUCE or FIGHT ON. Unanswered, the Charter decides: a Bold Charter fights on.'},
  rivalHall: {title: 'Another guild\'s hall', what: 'Every guild\'s hall is its own: its plots, walls and stone by its home country; its yards, tables and the head of its hall by its ways; its walls hung in its arms; its people in one house kit.',
    forWhat: 'What the warband breaks into: the scouts\' report says what kind of hall it is.', how: 'Watch a raid on it from WATCH on its feed line or on RAIDS AND RANKINGS, or again from RECORD with WATCH REPLAY.'},
  banners: {title: 'Banners taken in raids', what: 'A rival\'s banner carried home from a raid, hung torn in the great hall.', forWhat: 'A mark of the guild\'s raids. A rival who raids our hall and wins takes theirs back down.', how: 'Win a raid on a rival\'s hall.'},
  warRecord: {title: 'The record of raids', what: 'One record of the guild\'s wars on RAIDS AND RANKINGS: every raid the warband made and every raid on our hall, with what was taken, and every truce, feud and pact and how it ended, by day, newest first.', forWhat: 'So the guild\'s wars are never forgotten; each month\'s raids and truces are written into the Annals too.', how: 'RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS on the Guild screen, then RECORD. It fills by itself as raids are ridden and truces made.'},
  raidRecord: {title: 'The raids\' record', what: 'The one record of the guild\'s wars: raids the warband made and raids on our hall, truces, feuds and pacts, by day, then the truces standing, the banners, and the last three raids kept to watch again.', forWhat: 'So nothing is forgotten.', how: 'RECORD on RAIDS AND RANKINGS. WATCH REPLAY plays a raid again exactly as it went.'},
  warRoom: {title: 'The War Room', what: 'The Map Room\'s fourth tier: a table with a rival\'s hall in little, the scouts\' pins and the road. The Steward and the captains are seen at it while a raid is planned.', forWhat: 'Its scouts\' reports are wrong about one time in ten, not four.', how: 'Raise the Map Room\'s fourth tier from BUILD on the HALL card, from rank C.'},
  'tre:fort': {title: 'Fortifications', what: 'The Quarter\'s walls, gatehouse, towers and traps, raised tier by tier.', forWhat: 'A stronger defence against raids.', how: 'From rank C: RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS on the Guild screen, WAR CHEST.'},
  'tre:insure': {title: 'Insurance on the vault', what: 'A weekly premium paid to insurers.', forWhat: 'Two fifths of the gold taken in a lost raid comes back.', how: 'From rank C: RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS on the Guild screen, WAR CHEST.'},
  'tre:ransom': {title: 'Ransoms', what: 'Gold paid to a guild to buy back a relic it took from our hall.', forWhat: 'The relic comes home.', how: 'From rank C: RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS on the Guild screen, WAR CHEST, while they hold it.'},
  'tre:chest': {title: 'The war chest', what: 'Gold set aside for raids.', forWhat: 'Scouts and sellswords are paid from it first.', how: 'From rank C: RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS on the Guild screen, WAR CHEST.'},
  'tre:raids': {title: 'Raids: scouts and sellswords', what: 'What raids cost when the war chest is empty: scouts\' fees and sellswords\' hire.', forWhat: 'Booked here so the Treasury\'s books show what raiding costs.', how: 'Paid when you send scouts or hire a band on RAIDS AND RANKINGS.'}};

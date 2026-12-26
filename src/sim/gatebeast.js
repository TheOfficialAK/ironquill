/* A great beast at the gate (the user, 24 Dec: "let's build 1 and 2 ... only for 2 should the company be asked"): rarely, a
   great beast roaming within reach of the hall leaves its haunt and comes for the hall itself, one huge monster against the
   whole guild. It is the very beast on the realm map: what is known of it holds, killed at the gate it is dead for good, and
   beaten back from a wrecked hall it goes home, heals and remembers. It shares the monster raids' plan and fight
   (sim/monraid.js, sim/run.js MONRAID), so nothing else comes at the same time.
   The Company is asked for on a card (g.realm.raids.plan.ask) and comes only by your yes (sim/trip.js callCompanyHome);
   with no answer it carries on. State: b.gate on the beast while it is coming, plan.beast its id */
import { DAY, HOUR, HALL, dayNo, powerAt, renownFor, lossFrom, gradeOfLevel } from './realm.js';
import { rng, hashSeed } from './rng.js';
import { guildLevel, injured, ROOMS } from './hall.js';
import { rankIndex } from './ranks.js';
import { placeById } from './world.js';
import { fixVault, raidRoad, RAID_RENOWN_WINS } from './vault.js';
import { emJoins, emComes, EMB } from './emeritus.js';
import { liveBeasts, beastById, beastPt, beastName, beastShare, rankPrize, fixBeasts } from './beasts.js';
import { KINDS, TIERS, BEAST_FOES, RETINUE, RET_K } from './beastdata.js';
import { pathBetween, legHours } from './company.js';
import { withNights, hourOfClock } from './travel.js';
import { callCompanyHome } from './trip.js';
import { fixMon, spare, wreckRooms, SPILL } from './monraid.js';
import { takeLoss, LOST } from './lostraid.js';
import { The } from './words.js';

export const GATE = {rank: 'C', from: 60,         // from rank C and this many days in
  hours: 30, p: .025, gap: 120,                   // how near its haunt is by road, the chance a day, days from one to the next
  over: 8, least: 8,                              // levels a beast may stand over the guild; fit heroes outside the Company before one comes
  match: 10,                                      // it is a match for this many heroes of its own level (the Steward's reading)
  march: 2.5, back: 2.5,                          // days from leaving its haunt to the gate, and home again
  hp: .3, dmg: 1.5};                                // its strength at the gate beside a hunt's own (sim/beastfight.js grows both with everyone who stands)
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
/* the beasts that could come: roaming, nobody's hunt or question, open to the guild's rank and near its level */
export function mayCome(g){ const B = fixBeasts(g), gl = guildLevel(g);
  return liveBeasts(g).filter(b => { if (b.phase !== 'roam' || b.hunted || b.claim || b.gate || b.tier === 'great' || (B.ask && B.ask.id === b.id) || (B.hunt && B.hunt.id === b.id)) return false;
    if (rankIndex(g.realm.rank || 'F') < rankIndex(TIERS[b.tier].rank) || TIERS[b.tier].lv > gl + GATE.over || !BEAST_FOES['wb_' + b.kind]) return false; const p = pathBetween(b.near, 'hall', g); return !!p && p.length > 0 && legHours(g, p) <= GATE.hours; }); }
/* once a day, with nothing else on the road or stirring (sim/monraid.js monHour) */
export function gateDay(g){ const M = fixMon(g), t = g.clock || 0; if (t < (M.gateNext || 0) || rankIndex(g.realm.rank || 'F') < rankIndex(GATE.rank) || dayNo(g) < GATE.from || spare(g) < GATE.least) return null;
  const r = rng(hashSeed('gatebeast', dayNo(g), g.realm.seed)); if (r() >= GATE.p) return null; const L = mayCome(g); return L.length ? gateMarch(g, r.pick(L)) : null; }
/* how long the Company would take to be home from where it is (null: it is at the hall) */
export function companyHours(g){ const T = (g.realm || {}).trip; if (!T || (T.phase === 'home' && (T.place || 'hall') === 'hall')) return null;
  const at = T.phase === 'home' ? T.place : T.phase === 'back' ? 'hall' : T.dest || T.site; if (at === 'hall') return null; const p = pathBetween(at, 'hall', g); return p && p.length ? legHours(g, withNights(p, hourOfClock(g.clock || 0))) : 0; }
export function gateMarch(g, b){
  const R = fixVault(g), M = fixMon(g), t = g.clock || 0, K = KINDS[b.kind], nm = beastName(b), P0 = placeById(b.near), gl = guildLevel(g);
  const P = R.plan = {mon: true, harsh: true, by: 'mon', beast: b.id, kind: b.kind, name: cap(nm), cols: ['#c86a4a', '#3a2420'], at: t + GATE.march*DAY, seen: t, tries: 0,
    horde: {grade: TIERS[b.tier].grade, lv: Math.max(gl, TIERS[b.tier].lv), heads: 1, lts: 0, match: GATE.match*powerAt(Math.max(gl, TIERS[b.tier].lv))/powerAt(gl), master: nm}};
  raidRoad(g, {home: b.near}, P); const from = beastPt(g, b), was = b.region;
  Object.assign(b, {gate: {home: from.slice(), near: b.near, region: was}, phase: 'journey', dest: was, from, to: [HALL.x, HALL.y], t0: P.road.leave, t1: P.at}); M.gateNext = t + GATE.gap*DAY;
  emComes(g, 'raid', nm, feed, 'gate', P.at);
  const h = companyHours(g), away = h != null; P.ask = {h: h || 0, away, by: P.at - Math.max(2, h || 0)*HOUR};
  if (P.ask.by <= t) P.ask.ans = 'far';
  feed(g, `${cap(nm)} has left its haunt near ${P0 ? P0.name : 'the roads'} and is coming for «G»'s hall itself: ${K.what}. It will be at the gate in about ${Math.round((P.at - t)/HOUR)} hours. ${P.ask.ans ? 'The Company is too far off to be back in time.' : away ? 'The Company could be home for it, if you call.' : 'The Company is at the hall, and could stay for it, if you say so.'}`, {bad: true, beast: b.id});
  return P; }
/* the card's question while it can still be answered in time (null: nothing to ask) */
export function gateAsk(g, late){ const P = ((g.realm || {}).raids || {}).plan, A = P && P.beast && P.ask; if (!A || A.ans === 'come' || A.ans === 'far' || (A.ans && !late)) return null;
  const h = companyHours(g); if ((g.clock || 0) + (h || 0)*HOUR > P.at) return null;
  return {P, h, away: h != null, inside: ((g.realm.trip || {}).phase === 'delve'), left: Math.max(1, Math.round((P.at - (g.clock || 0))/HOUR)), kind: P.kind}; }
export function answerGate(g, yes){ const Q = gateAsk(g, true); if (!Q) return null; Q.P.ask.ans = yes ? 'come' : 'stay';
  if (yes){ callCompanyHome(g, Q.P.at); feed(g, Q.away ? `You call the Company home to meet ${Q.P.horde.master} at the gate.` : `The Company stays at the hall to meet ${Q.P.horde.master} at the gate.`, {good: true}); }
  else feed(g, `The Company carries on. The guild will meet ${Q.P.horde.master} without it.`);
  return Q.P.ask.ans; }
/* the card's words (view/beastcard.js): nobody answers it for you, and unanswered the Company is not called */
export function gateWords(g){ const Q = gateAsk(g); if (!Q) return null; const w = n => `${n} hour${n === 1 ? '' : 's'}`, H = Q.P.horde;
  const co = !Q.away ? ((g.realm.trip || {}).phase === 'home' ? 'The Company is at the hall now.' : 'The Company is already on its way home.') : `The Company is ${Q.inside ? 'inside a dungeon' : 'away'}, about ${w(Math.max(1, Math.round(Q.h)))} from home${Q.inside ? ' once it is out' : ''}.`;
  return {title: 'A BEAST COMES FOR THE HALL', yes: Q.away ? 'CALL THE COMPANY HOME' : 'KEEP THE COMPANY HERE', no: Q.away ? 'LEAVE THEM BE' : 'LET THEM GO ON',
    text: `${Q.P.name} is on its way to «G»'s hall and reaches the gate in about ${w(Q.left)}. ${co} The best fitted at home will stand against ${H.master} either way.`}; }
/* the fight's own part of the inputs (sim/run.js monSetup, monWave) */
export function gateInputs(g, P){ const b = beastById(g, P.beast) || {kind: P.kind, tier: KINDS[P.kind].tier}, H = P.horde, em = emJoins(g, 'raid');
  return {name: P.name, grade: H.grade, lv: H.lv, heads: 0, lts: 0, k: GATE.hp, hit: GATE.dmg/GATE.hp, list: [], master: {name: H.master},
    beast: {kind: b.kind, learned: b.learned || 0, answer: b.answer || null, remember: b.remember || 0, em: em ? EMB.foe.beast[b.tier] || 1.5 : 0, ret: RET_K.beast},
    pack: ((RETINUE[b.kind] || {}).list || []).map(([k, n, lt, name]) => ({kind: k, n: n + (em && !lt ? 1 : 0), lt: !!lt, name, k: lt ? RET_K.lt : RET_K.pack}))}; }
/* it is over: out is the raid's record (sim/vault.js settleRaid) */
export function settleGate(g, L, out){
  const res = L.result, RL = g.realm, b = beastById(g, L.beast), t = g.clock || 0, gr = gradeOfLevel(guildLevel(g)), nm = b ? beastName(b) : L.name, H = {k: 'beast', id: L.beast, res, names: L.inputs.defenders.map(d => d.name).filter(n => g.heroes[n])};
  { const M = fixMon(g); M.next = Math.max(M.next || 0, t + 20*DAY); }      // (a horde does not follow on its heels)
  out.mon = true; out.beast = L.beast; out.wrecked = res.wrecked || []; out.wiped = !!res.wiped;
  const lost = !res.won && L.harsh, until = out.wrecked.length ? wreckRooms(g, out.wrecked, lost ? LOST.days : 1) : 0, names = out.wrecked.map(id => `the ${ROOMS[id].name}`), rooms = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0] || '', days = Math.max(1, Math.round((until - t)/DAY)), after = rooms ? ` ${The(rooms)} ${names.length > 1 ? 'are' : 'is'} wrecked: the masons need about ${days} day${days === 1 ? '' : 's'}.` : '';
  if (res.won && b){ delete b.gate; const S = beastShare(g, b, H.names, 1, res, null, {gate: gr*gr}); out.renown = S.renown; rankPrize(g, H, true); if (after) feed(g, after.trim(), {replay: L.start}); }
  else { let more = ' The treasure room was never touched.'; if (!lost && out.wiped){ out.renown = lossFrom(RL.renown, RL.rank, Math.round(Math.min(RL.renown*.03, RAID_RENOWN_WINS*renownFor({grade: gr, floors: 1}, {won: true, floors: 1})) + 2*gr*gr)); RL.renown -= out.renown; more = `${out.renown ? ` -${out.renown} renown.` : ''}${more}`; }
    let then = ''; if (lost) [more, then] = takeLoss(g, out, gr, null);
    if (b){ const Q = b.gate || {home: b.from, near: b.near, region: b.region}; b.remember = (b.remember || 0) + 1; b.offered = dayNo(g); Object.assign(b, {phase: 'journey', dest: Q.region, near: Q.near, from: [HALL.x, HALL.y], to: Q.home, t0: t, t1: t + GATE.back*DAY}); delete b.gate; }
    feed(g, `${out.wiped ? `Everyone who stood for the hall went down before ${nm}. It did as it pleased, and then went home` : `${cap(nm)} could not be brought down. It had its fill of the hall and went home`}; it will heal, and remember.${after}${more}`, {bad: true, replay: L.start, beast: L.beast}); if (then) feed(g, then, {bad: true}); }
  return out; }
export const GATE_TIPS = {
  gateBeast: {title: 'A great beast at the gate', what: 'One of the realm\'s great beasts has left its haunt and is coming for the hall itself.', forWhat: 'Bring it down and it is dead for good, its head and its prize yours. Fail, and it wrecks rooms, costs renown and spirits, goes home and remembers.',
    how: 'From rank C, now and then, when a beast you could hunt haunts the country near the hall. Hunt the ones near home and they never get the notion. The best fitted at home hold the gate, and the Steward calls in no more squads than a fair fight needs.', page: 'monsterraids'},
  gateCall: {title: 'Call the Company home', what: 'The Company is somewhere it could be back from before the beast reaches the gate.', forWhat: 'Its heroes stand with the guild at the gate. Left be, it goes on with what it is doing.',
    how: 'It comes only if you say so: on the card when the beast sets out, or later from the beast\'s own card while there is still time.', page: 'monsterraids'}};

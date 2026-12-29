// Reasons to go (src/sim/onway.js, src/view/onwayview.js, 29 Dec): what the Company takes up for somebody on the way.
//   same      a guild played on with it and without it is the same guild: purse, renown, heroes, every journey's hours
//   way       taken up and handed over on foot, by day, inside the journey, never with the wounded, a hunt or a raid; every
//             thing taken up is handed over or passed on, and two are ONWAY.apart days apart
//   save      goes into a save and back; a save that never had it plays on
//   words     every kind has its card, its line in the feed with every name filled, and talk that fits a bubble
//   seen      every kind walked on the road: handed over, carried or walking along, home at the end; watching writes nothing
//             and nobody is drawn nowhere or left standing in one of the Company
// Its canary (canary()): a turn that pays must be caught.
import { F, ROOT } from './lib.mjs';
import { guild } from './talktruth.mjs';
import { stubCanvas } from './leave200.mjs';
const A = 'reasons to go', AT = 'src/sim/onway.js', imp = p => import(ROOT + '/src/' + p), HOUR = 75;
/* a guild played on for some days, an hour at a time; see(g) after each hour */
async function on(save, days, see){ const g = await guild(save); if (!g) return null;
  const TR = await imp('sim/trip.js'), { siteById, realmDay, dayNo } = await imp('sim/realm.js'), { startOf, settle } = await imp('sim/guild.js'), { resolveContract } = await imp('sim/away.js'), { tickHall } = await imp('sim/hall.js'), { lifeHour } = await imp('sim/life.js'), { basesHour } = await imp('sim/camps.js'), { stewardDay } = await imp('sim/steward.js'), { worldDay } = await imp('sim/changes.js'), { awayNames, fixCompany } = await imp('sim/company.js'), know = {};
  for (const end = g.clock + 1800*days; g.clock < end;){ g.clock += HOUR; tickHall(g, HOUR, awayNames(g)); const day = dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; realmDay(g); worldDay(g); stewardDay(g); } fixCompany(g); lifeHour(g); basesHour(g);
    for (let i = 0; i < 4; i++){ const r = TR.tripStep(g); if (!r) break; if (r === 'delve'){ const T = g.realm.trip, site = siteById(T.site), o = TR.contractOpts(g, site), gs = startOf(g, site, T.party), S = resolveContract(gs, o, T.seed, know); S.ropts = o; settle(g, S); TR.tripBack(g); } }
    if (see) see(g); }
  return g; }
const print = g => JSON.stringify([g.gold, g.realm.renown, g.heroes, g.realm.trip && [g.realm.trip.phase, g.realm.trip.start, g.realm.trip.end, g.realm.trip.dest || g.realm.trip.site]]).replace(/"at":\d{9,}(\.\d+)?/g, '');
export async function play(o = {}){ const out = [], bad = m => { if (out.length < 9) out.push(F('error', A, m, AT)); }, N = {taken: 0, home: 0, passed: 0}, OW = await imp('sim/onway.js'), { partyAt } = await imp('sim/trip.js'), apart = OW.ONWAY.apart;
  for (const save of o.saves || ['day30', 'veteran']){ let was = null, at = null; const off = [], days = o.days || 24;
    const a = await on(save, days, g => { const S = g.realm.onway, C = S && S.cur, T = g.realm.trip; if (S && S.n && S.at !== at && S.at > 0){ if (at != null && S.at - at < apart - .1) bad(`two taken up within ${(S.at - at).toFixed(1)} days.`); at = S.at; N.taken++; if (o.pay) g.gold += 1; }
      if (C && (!was || was.n !== C.n)){ if (T.hunt || T.raid || T.mend || T.carry && T.carry.length) bad(`${C.k} on a journey that has better to do.`); if (C.t1 < T.start || C.t2 > T.end || C.t2 <= C.t1) bad(`${C.k} is not inside its journey.`); for (const t of [C.t1, C.t2]){ const c = g.clock; g.clock = t; const P = partyAt(g), h = t % 1800/HOUR; g.clock = c; if (P && P.mode !== 'foot' || h < 6 || h > 20.1) off.push(`${C.k} at ${h.toFixed(0)}:00, ${P && P.mode}`); } }
      was = C && {n: C.n}; if (S && JSON.stringify(JSON.parse(JSON.stringify(S))) !== JSON.stringify(S)) bad('what is held does not go into a save and back.'); });
    if (!a){ bad('no save to play on with.'); continue; } if (off.length) bad(`taken up or handed over where they do not walk by day: ${off.slice(0, 3).join('; ')}.`);
    OW.ONWAY.apart = 1e9; let b; try { b = await on(save, days); } finally { OW.ONWAY.apart = apart; }
    if (print(a) !== print(b)) bad(`${save}: the guild is not the same with it as without it.`); const S = a.realm.onway; N.home += S ? S.log.length : 0; if (S) N.passed += S.n - S.log.length; }
  if (N.taken < 4 || !N.home) bad(`too little seen to judge: ${JSON.stringify(N)}.`);
  out.push(F('info', A, `${N.taken} things taken up, ${N.home} brought where they were going.`, AT)); return {out, N}; }
export const sim = async () => (await play()).out;
export const canary = async () => (await play({saves: ['veteran'], pay: true})).out.some(f => /not the same with it/.test(f.text));
export async function data(){ const out = [], bad = m => { if (out.length < 9) out.push(F('error', A, m, AT)); }, OW = await imp('sim/onway.js'), { ONWAY_TALK } = await imp('sim/talklines/onway.js'); let n = 0;
  const C = (k, there) => ({k, to: {name: 'Varrow Mill', there}, from: {name: 'Greywater', there: true}, g: {name: 'Tam'}, r: {name: 'Hesper'}, p: OW.KINDS[k].p ? {name: OW.KINDS[k].p.sex ? 'Corin' : null} : null, hero: 'Wren'});
  for (const k in OW.KINDS){ const Q = OW.KINDS[k]; for (const there of [true, false]) for (const t of [Q.card, Q.told]){ const s = OW.onWayFill(C(k, there), t); if (/[{}]|undefined|null/.test(s) || !s) bad(`${k}: "${s}" has a name not filled in.`); }
    if (!Q.stays && !Q.on && k !== 'child') bad(`${k} has no word for what a carter takes on.`);
    for (const part of ['start', 'way', 'end']){ const L = (ONWAY_TALK[k] || {})[part] || []; if (L.length < 2) bad(`${k} has ${L.length} conversations for ${part}.`);
      for (const conv of L){ n++; const T = conv.split(' / '); if (T.length < 3 || T.length > 7) bad(`${k} ${part}: a conversation of ${T.length} turns.`); for (const q of T){ const m = /^(g|r|p|a|b|c|d|Brann|Wren|Odrin|Brynja): (.+)$/.exec(q); if (!m){ bad(`${k} ${part}: a turn nobody says.`); continue; } if (m[1] === 'g' && Q.alone || m[1] === 'r' && Q.none || m[1] === 'p' && (!Q.p || Q.p.beast)) bad(`${k} ${part}: said by somebody who is not there.`); if (OW.onWayFill(C(k, true), m[2]).length > 88) bad(`${k} ${part}: a line of ${m[2].length} letters.`); } } } }
  out.push(F('info', A, `${n} conversations for ${Object.keys(OW.KINDS).length} kinds.`, AT)); return out; }
export async function live(o = {}){ stubCanvas(); if (!globalThis.Image) globalThis.Image = class {}; const out = [], bad = m => { if (out.length < 9) out.push(F('error', A, m, 'src/view/onwayview.js')); }, N = {kinds: 0, close: 0, stood: 0};
  const { RoadWalk } = await imp('view/roadwalk.js'), OW = await imp('sim/onway.js'), TR = await imp('sim/trip.js'), { pathBetween } = await imp('sim/company.js'), g = await guild('veteran'); if (!g){ bad('no save to walk with.'); return out; }
  const party = g.company.members.slice(0, 4), path = pathBetween('hall', 'town', g), Z = 1800, base = Math.ceil(g.clock/Z)*Z + 9*HOUR; let v = 0; for (const q of party) if (g.heroes[q]) g.heroes[q].hurtUntil = 0;
  /* every kind on foot, then a letter and an old man with the wagon and in the coach */
  for (const [k, tier] of [...Object.keys(OW.KINDS).map(k => [k, 0]), ['letter', 2], ['elder', 2], ['letter', 3], ['elder', 3]]){ const Q = OW.KINDS[k], ride = tier === 3, start = base, end = base + 8*HOUR, t1 = start + 1.5*HOUR, t2 = start + 2.7*HOUR; g.realm.stable = tier; g.clock = start;
    g.realm.trip = {phase: 'out', kind: 'move', dest: 'town', from: 'hall', start, end, path, legs: null, party, events: [], mods: {}, seed: 5};
    g.realm.onway = {n: 0, at: 0, last: {}, times: {}, log: [], reply: null, cur: {n: v + 1, k, start, end, t1, t2, from: {place: 'town', name: 'Greywater', there: true}, to: {place: 'millbrook', name: 'Millbrook', there: false}, g: {name: 'Tam', look: 'tf_farmer'}, r: {name: 'Hesper', look: 'tf_woman_c'}, p: Q.p ? {name: Q.p.sex ? 'Corin' : null, look: Q.p.look} : null, hero: party[v % party.length], v: v++, got: false, done: false}};
    const W = new RoadWalk(), said = new Set(); let held = false, along = false, seen = 0;
    for (let n = 0; g.clock < t2 + 26; n++){ g.clock += .1; const was = JSON.stringify(g.realm.onway) + JSON.stringify(g.realm.trip), r = W.sync(g); if (r) W.tick(g, .1/1.5); if (r && n % 5 === 0){ const V = W.view(g, {sky: null, vclock: g.clock, real: g.clock, lap: () => null}); if (V){ for (const b of V.bubbles || []) said.add(b.text); const z = V.heroes.find(h => ![h.x, h.y, h.px, h.py].every(Number.isFinite)); if (z) bad(`${k}: ${z.id} is drawn nowhere.`); } seen++; }
      if (JSON.stringify(g.realm.onway) + JSON.stringify(g.realm.trip) !== was){ bad(`${k}: watching it wrote to the save.`); break; }
      if (W.men && Q.hold && (k === 'cradle' ? W.men.some(h => h.place && h.place.pair || h.pair) || W.ow.c && W.ow.c.pair : W.men.some(h => h.load && h.load.k === Q.hold))) held = true; if (g.clock > t1 + 20 && g.clock < t2 && W.ow.p.some(p => p.ax != null && Math.abs(p.ax - W.x) < 9)) along = true;
      if (n % 5 === 0) for (const u of W.ow.U) if (u.ax != null && !(Q.p && Q.p.beast && u !== W.ow.g && u !== W.ow.r)){ N.stood++; if (!ride && W.men.some(h => Math.hypot(h.x - u.x, h.y - u.y) < .45)) N.close++; } }
    const S = W.ow; if (!seen){ bad(`${k}: the road is not shown.`); continue; } N.kinds++; if (!S.given || !S.home) bad(`${k}: never ${S.given ? 'handed over' : 'taken up'} on the road.`); if (Q.hold && !held && !ride) bad(`${k}: nobody carries it.`); if (Q.p && !along && !ride) bad(`${k}: nobody walks along.`); if (W.men.some(h => h.holds || h.load || h.place || h.gap)) bad(`${k}: still in somebody's hands after.`); if (said.size < 3 && !ride) bad(`${k}: ${said.size} lines said.`);
  }
  if (N.close > N.stood*.04) bad(`they stand in one another (${N.close} of ${N.stood} moments).`); out.push(F('info', A, `${N.kinds} walks seen to their end.`, 'src/view/onwayview.js')); return out; }
if (import.meta.url === 'file://' + process.argv[1]){ const w = process.argv[2]; console.time('t'); const r = w === 'live' ? await live() : w === 'data' ? await data() : w === 'canary' ? await canary() : await sim(); console.log(r === true || r === false ? r : r.map(f => `${f.sev || f.level} ${f.text}`).join('\n')); console.timeEnd('t'); process.exit(0); }

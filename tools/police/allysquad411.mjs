// Any squad of the guild answers an ally's call, not only the Company (the user, 15 Dec: "calls like this shouldn't be
// limited to the company. the guild is huge"). The policing's pass:
//   data   sim/callsquads.js in the offline shell; the call's tip says squads can go; the card and the sheets read the
//          answerers (view/togethersheet.js)
//   sim    a call offers every squad that can be there before it ends, each with its hours; a squad that cannot (wounded,
//          busy) is shown with its reason; the Steward's pick first; nothing is sent until the user picks; a squad sent
//          rides (its trip set) and the Company's own road is untouched; its fight settles the same way twice from the same
//          state (gear, skills and levels, no dice of its own); with no squad able the card says so plainly; under THE
//          STEWARD'S CALL he sends the strongest squad that can be there, never more than half the guild away on calls;
//          the Company in the town it holds fights the night for real, the same way twice from the same state
//   canary a squad offered while every one of it is wounded must be caught
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'ally calls answered by any squad (411)', AT = 'src/sim/callsquads.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  if (!fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8').includes(`'${AT}'`)) err(`${AT} is not in the offline shell.`, 'sw.js');
  const TG = await imp('src/sim/together.js'), how = ((TG.TOGETHER_TIPS || {}).allyCall || {}).how || '';
  if (!/squad/i.test(how)) err('The ally call\'s tip does not say a squad can answer it.', 'src/sim/together.js');
  const TS = fs.readFileSync(new URL('../../src/view/togethersheet.js', import.meta.url), 'utf8');
  if (!/callAnswerers\(/.test(TS)) err('The call\'s card does not offer the squads.', 'src/view/togethersheet.js');
  return out; }

/* a rank C guild with an ally whose call (k) is open, and squads: [id, name, lv, n, hurt] */
export async function setup(k, squads){
  const G = await imp('src/sim/guild.js'), Ri = await imp('src/sim/rivals.js'), TG = await imp('src/sim/together.js'), SQ = await imp('src/sim/squads.js');
  const g = G.newGuild(); g.realm.rank = 'C'; Ri.freshRivals(g.realm); const q = g.realm.rivals.list.find(z => z.alive && !z.cult), T = TG.fixTogether(g);
  T.pacts.push({id: q.id, name: q.name, since: 1, warm: 70, last: 1, shared: 0});
  const C = {n: ++T.n, k, id: q.id, name: q.name, hours: 29, at: g.clock, until: g.clock + 4*86400, day: Math.floor(g.clock/86400) + 4, answer: null};
  if (k === 'caravan'){ C.from = 'town'; C.to = 'v_greyhedge'; } if (k === 'hold') C.place = 'town';
  T.calls.push(C);
  const base = g.heroes[Object.keys(g.heroes)[0]], S = SQ.fixSquads(g);
  for (const [id, name, lv, n, hurt] of squads){ const ms = Array.from({length: n}, (_, i) => { const nm = `${name.split(' ')[1]} ${String.fromCharCode(65 + i)}`;
      g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(base)), {name: nm, lv, duty: 'party'}); if (hurt) g.heroes[nm].injuredUntil = 1e12; return nm; });
    S.list.push({id, name, leader: ms[0], members: ms, trip: null, readyAt: 0, record: {won: 0, lost: 0, gold: 0, renown: 0}, purse: 0, order: 'contracts'}); }
  return {g, T, C, TG, SQ}; }

async function judge(cheat){
  const out = [], err = t => out.push(F('error', AREA, t, AT)), CS = await imp(AT), RE = await imp('src/sim/realm.js');
  for (const k of ['firebreak', 'caravan', 'hold']){
    const {g, T, C, TG} = await setup(k, [[1, 'The Lanterns', 30, 4], [2, 'The Saplings', 12, 4], [3, 'The Bandaged', 20, 4, true]]);
    let rows = CS.callAnswerers(g, C); if (cheat === 'hurt') rows = rows.map(z => z.id === 3 ? Object.assign({}, z, {can: true, why: null}) : z);
    const L = rows.find(z => z.id === 1), Sa = rows.find(z => z.id === 2), B = rows.find(z => z.id === 3);
    if (!L || !L.can || !(L.hours > 0)) err(`A free squad is not offered for a ${k} call with its hours.`);
    if (!Sa) err(`A second free squad is missing from a ${k} call.`);
    if (!B) err(`A wounded squad is not listed on a ${k} call.`); else if (B.can) err(`A squad with every one of it wounded is offered for a ${k} call.`); else if (!B.why) err(`A squad that cannot go gives no reason on a ${k} call.`);
    if (!rows.some(z => z.who === 'company')) err(`The Company is not among the answers to a ${k} call.`);
    const first = rows[0]; if (!first || first.who !== 'squad' || !first.pick) err(`The Steward's pick does not come first on a ${k} call.`);
    if (CS.noSquadWord(rows)) err(`A ${k} call says no squad can go while one can.`);
    // nothing sent until the user picks
    if (g.squads.list.some(q => q.trip)) err(`A squad rode out on a ${k} call before anyone picked it.`);
    const next0 = JSON.stringify(g.realm.next || null), trip0 = JSON.stringify(g.realm.trip || null);
    TG.answerCall(g, C.n, true, undefined, {squad: 1});
    const q = g.squads.list.find(z => z.id === 1);
    if (!q.trip || q.trip.call !== C.n) err(`The squad picked for a ${k} call did not ride.`);
    if (T.calls.some(c => c.n === C.n && !c.answer)) err(`A ${k} call answered by a squad is still waiting.`);
    if (JSON.stringify(g.realm.next || null) !== next0 || JSON.stringify(g.realm.trip || null) !== trip0) err(`Sending a squad on a ${k} call moved the Company.`);
  }
  // the same state settles the same way twice (no dice of its own): run a firebreak to its end twice
  { const {g: g0, TG, C, SQ} = await setup('firebreak', [[1, 'The Lanterns', 30, 4]]), snap = JSON.stringify(g0), res = [];
    for (let i = 0; i < 2; i++){ const g = JSON.parse(snap); TG.answerCall(g, C.n, true, undefined, {squad: 1});
      const q = g.squads.list.find(z => z.id === 1), end = q.trip ? q.trip.arrive + 2*RE.HOUR : g.clock; let n = 0;
      while ((g.clock || 0) < end && n++ < 400){ g.clock = (g.clock || 0) + RE.HOUR; SQ.squadsHour(g, false); }
      if (!(q.record.won + q.record.lost)) err('A squad sent on a firebreak never fought it.');
      res.push(JSON.stringify([q.record, q.purse])); }
    if (res[0] !== res[1]) err('The same squad on the same firebreak settled two different ways.'); }
  // no squad can go: said plainly
  { const {g, C} = await setup('firebreak', [[3, 'The Bandaged', 20, 4, true]]); const rows = CS.callAnswerers(g, C);
    if (!CS.noSquadWord(rows)) err('With no squad able, the call does not say so.'); }
  // under THE STEWARD'S CALL: he sends the strongest squad that can be there in time, never more than half the guild away
  { const {g, T, C, TG} = await setup('hold', [[1, 'The Lanterns', 30, 4], [2, 'The Saplings', 5, 4]]); g.charter = {calls: 'steward'}; TG.togetherHour(g);
    const s = (T.said || [])[0], sent = g.squads.list.filter(q => q.trip && q.trip.call === C.n).map(q => q.id);
    if (!s || !s.yes || !s.squad) err('Under THE STEWARD\'S CALL a hold call went unanswered, or the Company went, while a squad could.');
    else if (sent.length !== 1 || (cheat !== 'weak' && sent[0] !== 1) || (cheat === 'weak' && sent[0] === 1)) err('The Steward did not send the strongest squad that can be there.'); }
  { const {g, C} = await setup('hold', [[1, 'The Lanterns', 30, 4], [2, 'The Saplings', 30, 4]]);
    const q2 = g.squads.list.find(z => z.id === 2); q2.trip = {call: 99, callK: 'hold', party: q2.members.slice(), start: g.clock, arrive: g.clock + 1e6, done: g.clock + 1e6, end: g.clock + 2e6, dest: 'town'};
    const all = Object.keys(g.heroes).length, P = CS.stewardSquad(g, C); if (P && 8 > Math.floor(all/2)) err(`The Steward would send a second squad on calls with ${all} heroes in the guild, more than half of it away.`); }
  // the Company in the town it holds fights the night for real: the same state, the same fight; no free win
  { const W = await imp('src/sim/world.js'), {g: g0, T: T0, C} = await setup('hold', []), day = Math.floor(g0.clock/RE.DAY) + 1;
    g0.realm.trip = {phase: 'home', place: 'town', party: Object.keys(g0.heroes).slice(0, 4), carry: [], arrived: g0.clock}; T0.calls = []; T0.cult = {place: 'town', day, id: C.id, by: 'both'};
    const snap = JSON.stringify(g0), res = [];
    for (let i = 0; i < 2; i++){ const g = JSON.parse(snap), H = CS.companyHold(g, {P: W.placeById('town'), C: g.realm.together.cult}, day);
      if (!H || !(H.time > 0) || !H.o || !H.o.party.some(p => H.names.includes(p.name))) err('The Company holding a town it is in did not fight the night.');
      res.push(H ? `${H.held}|${H.time}` : 'none'); }
    if (res[0] !== res[1]) err('The Company holding the same town from the same state fought it two different ways.'); }
  // (part 3) no dice anywhere on a Cult night: an ally holding a town alone, a squad holding a warned town and the
  // Company on a warned town all fight it by gear, skills and levels; ally heroes carry their rank's kit
  { const W = await imp('src/sim/world.js'), CW = await imp('src/sim/cultwarn.js'), IT = await imp('src/sim/items.js'), CH = await imp('src/sim/changes.js');
    const {g: g0, TG} = await setup('hold', [[1, 'The Lanterns', 30, 4]]), q0 = g0.realm.rivals.list.find(z => z.alive && !z.cult), day = Math.floor(g0.clock/RE.DAY) + 1;
    const A = TG.allyFighters(g0, q0, 4);
    if (!A.length || A.some(h => !h.gear || ['weapon', 'helm', 'chest', 'gloves', 'boots'].some(s => !h.gear[s]) || IT.SLOTS.filter(s => h.gear[s]).length < 7)) err('Ally heroes ride out without a full kit for their level and calling.');
    const snap = JSON.stringify(g0), res = [], sq = [], co = [];
    for (let i = 0; i < 2; i++){ const g = JSON.parse(snap), q = g.realm.rivals.list.find(z => z.id === q0.id), N = CS.allyAloneNight(g, W.placeById('town'), day, q);
      if (!N || !(N.time > 0) || !N.o || !N.o.party.length || N.o.party.some(h => !h.gear || !Object.keys(h.gear).length)) err('An ally holding a town alone did not fight the night with its own geared heroes.');
      res.push(N ? `${N.held}|${N.time}` : 'none');
      const g2 = JSON.parse(snap), Q = g2.squads.list.find(z => z.id === 1); Q.trip = {hold: 'town', party: Q.members.slice(), start: g2.clock, arrive: g2.clock, done: g2.clock + 1e6, end: g2.clock + 2e6, dest: 'town'};
      const S = CW.squadHolds(g2, {place: 'town', day, squad: 1});
      if (!S || !(S.time > 0) || !S.o || !S.o.party.some(p => Q.members.includes(p.name))) err('A squad holding a warned town did not fight the night.');
      sq.push(S ? `${S.held}|${S.time}` : 'none');
      const g3 = JSON.parse(snap), d3 = RE.dayNo(g3); g3.realm.trip = {phase: 'home', place: 'town', party: Object.keys(g3.heroes).slice(0, 4), carry: [], arrived: g3.clock};
      (g3.realm.cult || (g3.realm.cult = {})).warn = {day: d3, place: 'town', said: d3 - 1}; CH.fixDyn(g3).lastDay = d3 - 1; CH.worldDay(g3);
      const E = (g3.realm.beyond && g3.realm.beyond.list || []).filter(e => e.kind === 'cultraid' && e.day === d3);
      if (!E.length || !E.some(e => e.o && e.time > 0)) err('The Company on a warned town did not fight the night for real.');
      co.push(JSON.stringify(E.map(e => [e.won, e.time]))); }
    if (res[0] !== res[1]) err('An ally holding the same town alone from the same state fought it two different ways.');
    if (sq[0] !== sq[1]) err('A squad holding the same warned town from the same state fought it two different ways.');
    if (co[0] !== co[1]) err('The Company on the same warned town from the same state fought it two different ways.'); }
  // (part 4) a tower's or gate's watch and Greywater's militia fight the Cult for real, armed for their level; never a
  // raid turned away by chance
  { const G = await imp('src/sim/guild.js'), CH = await imp('src/sim/changes.js'), WK = await imp('src/sim/works.js');
    for (const mode of ['watchtower', 'gatehouse', 'militia']){
      const g0 = G.newGuild(), d0 = RE.dayNo(g0); g0.realm.trip = {phase: 'home', place: 'highmoor', party: Object.keys(g0.heroes).slice(0, 4), carry: [], arrived: g0.clock};
      if (mode === 'militia') (g0.realm.pu || (g0.realm.pu = {})).militia = {lv: 8, day: d0}; else (g0.realm.works || (g0.realm.works = {})).town = [{id: 1, kind: mode, done: 1}];
      if (mode !== 'militia' && WK.raidCheck(g0, 'town', d0)) err(`A ${mode} the guild built still turns a Cult raid away without a fight.`);
      const snap = JSON.stringify(g0), res = [];
      for (let i = 0; i < 2; i++){ const g = JSON.parse(snap), d = RE.dayNo(g); (g.realm.cult || (g.realm.cult = {})).warn = {day: d, place: 'town', said: d - 1}; CH.fixDyn(g).lastDay = d - 1; CH.worldDay(g);
        const E = (g.realm.beyond && g.realm.beyond.list || []).filter(e => e.kind === 'cultraid' && e.day === d);
        if (!E.length || !E.every(e => e.o && e.time > 0) || !E[0].o.party.length || E[0].o.party.some(h => !h.gear || !h.gear.weapon || !h.gear.chest)) err(`The ${mode === 'militia' ? 'militia' : `watch of a ${mode}`} did not fight the Cult for real, armed for its level.`);
        res.push(JSON.stringify(E.map(e => [e.won, e.time]))); }
      if (res[0] !== res[1]) err(`The ${mode === 'militia' ? 'militia' : `watch of a ${mode}`} fought the same night two different ways.`); } }
  return out; }

export async function sim(){ return judge(); }
export async function canary(){ return [(await judge('hurt')).length > 0]; }

// Checks for iq-m5-327's Cult work (the user's sign-off of 21 Nov, C1 to C4): a won Grade II contract pushes the Ashen
// Cult's threat back (2), Grade III and higher keep 1.5 a grade; the crusade fund pushes it back every day (1.5 at rank D,
// a little less higher up, never under 0) instead of only slowing its rise; a raid on a town is warned of the day before
// (fires seen in the hills near it) and then falls on that town; a squad on "take contracts" takes up an urgent notice it
// can reach in time, one squad only, never one the Company needs. measure() reads each from the sim itself on a fresh
// guild; judge() turns a record into findings; the canary hands judge() records that break each rule.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/cult.js, src/sim/cultwarn.js, src/sim/squads.js urgentFor';

export async function measure(){
  const G = await imp('src/sim/guild.js'), C = await imp('src/sim/cult.js'), CW = await imp('src/sim/cultwarn.js'), Re = await imp('src/sim/realm.js'), SQ = await imp('src/sim/squads.js'), TN = await imp('src/sim/town.js'), W = await imp('src/sim/world.js');
  const now0 = Date.now; Date.now = () => 1.7e12; const fresh = () => { const g = G.newGuild(); g.clock = 40*Re.DAY; return g; }; const rec = {};
  try {
    { const g = fresh(), s2 = Re.SITES.find(s => s.grade === 2), s4 = Re.SITES.find(s => s.grade === 4); C.fixCult(g).threat = 40;
      C.cultAfterContract(g, s2, {won: true}); rec.win2 = 40 - C.fixCult(g).threat; C.fixCult(g).threat = 40; C.cultAfterContract(g, s4, {won: true}); rec.win4 = 40 - C.fixCult(g).threat; }
    { const g = fresh(); g.realm.rank = 'D'; C.fixCult(g).threat = 50; C.fixFund(g).pool = 1e6; C.cultDay(g); rec.fallD = 50 - C.fixCult(g).threat;
      g.realm.rank = 'A'; C.fixCult(g).threat = 50; C.cultDay(g); rec.fallA = 50 - C.fixCult(g).threat; C.fixCult(g).threat = .4; C.cultDay(g); rec.floor = C.fixCult(g).threat;
      const g2 = fresh(); g2.realm.rank = 'D'; C.fixCult(g2).threat = 50; C.cultDay(g2); rec.riseOff = C.fixCult(g2).threat - 50; }
    { const g = fresh(); C.fixCult(g).threat = 80; let warned = null, due = null;
      for (let d = 41; d < 160 && !due; d++){ g.clock = (d - 1)*Re.DAY; const r = CW.warnDay(g, d); if (r) due = {r, d}; if (!warned && C.fixCult(g).warn) warned = Object.assign({}, C.fixCult(g).warn); }
      rec.warned = !!warned; rec.warnFirst = !!(warned && due && due.r.place === warned.place && due.d === warned.day); rec.warnFeed = g.realm.feed.some(f => /Cult fires seen in the hills near/.test(f.text)); }
    { const g = fresh(); g.realm.rank = 'C'; const site = Re.SITES.find(s => s.grade === 1 && !s.dyn), names = Object.keys(g.heroes).slice(0, 4);
      for (const n of names) g.heroes[n].lv = site.level + 1; const S = SQ.fixSquads(g); g.realm.trip = null;
      const q = {id: 1, name: 'Test Squad', leader: names[0], members: names, trip: null, readyAt: 0, record: {won: 0, lost: 0, gold: 0, renown: 0}, purse: 0, order: 'contracts'}; S.list.push(q);
      TN.fixTown(g).urgent = {site: site.id, until: g.clock + 2*Re.DAY, why: 'test'}; rec.urgentTaken = SQ.urgentFor(g, q) === site;
      const q2 = Object.assign({}, q, {id: 2, name: 'Second', trip: {site: site.id, urgent: true}}); S.list.push(q2); rec.urgentOne = SQ.urgentFor(g, q) === null; S.list.pop();
      TN.fixTown(g).urgent.until = g.clock + .5*Re.HOUR; rec.urgentLate = SQ.urgentFor(g, q) === null; }
    { const AR = await imp('src/sim/arcs.js'), P = AR.ARCS.find(a => a.id === 'cult_preacher'), g = fresh(); C.fixCult(g).threat = 10; const F = C.fixFund(g); F.pool = 1e6;
      F.days = 13; rec.preacher13 = !!P.when(g); F.days = 14; rec.preacher14 = !!P.when(g); F.days = 0; C.fixCult(g).threat = 36; rec.preacher35 = !!P.when(g); }
  } finally { Date.now = now0; }
  return rec; }
export function judge(r){ const out = [], bad = t => out.push(F('error', 'cult', t, AT));
  if (!(Math.abs(r.win2 - 2) < .01)) bad(`A won Grade II contract took ${r.win2} off the Cult's threat, not 2.`);
  if (!(Math.abs(r.win4 - 6) < .01)) bad(`A won Grade IV contract took ${r.win4} off the Cult's threat, not 1.5 a grade.`);
  if (!(r.fallD > 1.3 && r.fallD < 1.7)) bad(`Under the crusade at rank D the threat fell ${r.fallD} in a day, not about 1.5.`);
  if (!(r.fallA > 0 && r.fallA < r.fallD)) bad(`Under the crusade at rank A the threat fell ${r.fallA} a day: it should fall a little less than at rank D.`);
  if (r.floor !== 0) bad(`Under the crusade the threat went to ${r.floor}, not 0, from just above it.`);
  if (!(r.riseOff > 0)) bad('Without the crusade the threat did not rise in a day.');
  if (!r.warned || !r.warnFirst || !r.warnFeed) bad(`A Cult raid on a town was not warned of the day before in the feed (${!r.warned ? 'no warning' : !r.warnFirst ? 'it fell elsewhere or on another day' : 'no feed line'}).`);
  if (!r.urgentTaken) bad('A squad on "take contracts" did not take up an urgent notice it could reach in time.');
  if (!r.urgentOne) bad('A second squad took up an urgent notice another squad already answers.');
  if (!r.urgentLate) bad('A squad took up an urgent notice it could not reach before it came down.');
  if (r.preacher13 || !r.preacher14 || !r.preacher35) bad(`The Ash Preacher's hunt under the crusade: ${r.preacher13 ? 'opened after 13 days at a low threat' : !r.preacher14 ? 'did not open after 14 days of crusade' : 'did not open at a threat of 36 while funded'}.`);
  return out; }
export async function sim(){ const r = await measure(), out = judge(r);
  out.push(F('info', 'cult', `The Cult: a Grade II win -${r.win2}, a Grade IV -${r.win4}; the crusade -${r.fallD} a day at rank D, -${r.fallA} at A, held at 0; raids warned a day ahead ${r.warnFirst ? 'yes' : 'no'}; squads on urgent notices ${r.urgentTaken && r.urgentOne && r.urgentLate ? 'yes' : 'no'}.`, AT));
  return out; }
export function canary(){ const ok = {win2: 2, win4: 6, fallD: 1.5, fallA: 1.05, floor: 0, riseOff: 1.9, warned: true, warnFirst: true, warnFeed: true, urgentTaken: true, urgentOne: true, urgentLate: true, preacher13: false, preacher14: true, preacher35: true};
  const bads = [{win2: 0}, {fallD: -.8}, {floor: -.6}, {warnFirst: false}, {urgentTaken: false}, {preacher14: false}].map(b => Object.assign({}, ok, b));
  return !judge(ok).length && bads.every(b => judge(b).length); }

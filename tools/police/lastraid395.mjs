// The Ashen Cult's last raid (iq-m5-395): pushed near breaking at rank D or above, the Cult plans one raid on the hall,
// a day ahead, about LAST_RAID.k times those at home, once only; won, the Cult is broken at once; lost, broken a few days
// later; broken, its threat never rises again. measure() reads the sim; judge() turns the record into findings; the
// canary hands judge() a record that breaks each rule.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/cult.js LAST_RAID';
export async function measure(){
  const G = await imp('src/sim/guild.js'), C = await imp('src/sim/cult.js'), Re = await imp('src/sim/realm.js'), V = await imp('src/sim/vault.js'), rec = {};
  const now0 = Date.now; Date.now = () => 1.7e12;
  const fresh = () => { const g = G.newGuild(); g.clock = 60*Re.DAY; g.realm.rank = 'D'; V.fixVault(g); C.fixCult(g).threat = 3; return g; };
  try {
    { const g = fresh(); g.realm.rank = 'E'; C.cultDay(g); rec.lowRank = !!(g.realm.raids.plan && g.realm.raids.plan.last); }
    { const g = fresh(); C.cultDay(g); const P = g.realm.raids.plan; rec.planned = !!(P && P.cult && P.last); rec.ahead = P ? (P.at - g.clock)/Re.HOUR : 0;
      rec.feed = g.realm.feed.some(f => /last raid/.test(f.text || '')); const home = Object.keys(g.heroes).length + 3; rec.ratio = C.cultParty(g).heroes.length/home;
      g.realm.raids.plan = null; C.cultDay(g); rec.again = !!g.realm.raids.plan;
      C.afterAssault(g, true, true); rec.wonBroken = C.cultBroken(g); C.fixCult(g).threat = 50; C.cultDay(g); rec.stays = C.fixCult(g).threat === 0; }
    { const g = fresh(); C.cultDay(g); g.realm.raids.plan = null; C.afterAssault(g, false, true); rec.lostNow = C.cultBroken(g);
      for (let d = 0; d < 8; d++){ g.clock += Re.DAY; C.cultDay(g); } rec.lostLater = C.cultBroken(g); }
  } finally { Date.now = now0; }
  return rec; }
export function judge(r){ const out = [], bad = t => out.push(F('error', 'cult', 'the last raid: ' + t, AT));
  if (r.lowRank) bad('planned below rank D.'); if (!r.planned) bad('never planned with the Cult near breaking.');
  if (r.ahead < 20) bad(`warned only ${r.ahead} hours ahead.`); if (!r.feed) bad('no word in the feed.');
  if (r.ratio < 1.5 || r.ratio > 2) bad(`its size ${r.ratio.toFixed(2)} times those at home, not 1.5 to 2.`);
  if (r.again) bad('planned a second time.'); if (!r.wonBroken) bad('won, the Cult did not break.'); if (!r.stays) bad('broken, the Cult rose again.');
  if (r.lostNow) bad('lost, the Cult broke at once.'); if (!r.lostLater) bad('lost, the Cult never broke.');
  return out; }
export async function sim(){ return judge(await measure()); }
export function canary(){ const ok = {lowRank: false, planned: true, ahead: 24, feed: true, ratio: 1.75, again: false, wonBroken: true, stays: true, lostNow: false, lostLater: true};
  if (judge(ok).length) return false;
  return Object.entries({lowRank: true, planned: false, ahead: 2, feed: false, ratio: 1, again: true, wonBroken: false, stays: false, lostNow: true, lostLater: false}).every(([k, v]) => judge(Object.assign({}, ok, {[k]: v})).length > 0); }

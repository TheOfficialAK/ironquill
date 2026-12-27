// RIDE never freezes the game (27 Dec; sim/warband.js warPrep): a raid on a rival's hall is worked out a slice a frame
// while the warband rides, and ends to the last field as it does worked out in the press. Two raids on a small guild's
// own case, one whose Steward calls his party home and one with nobody to call:
//   once    worked out in the press (tools, checks)
//   slices  a few milliseconds at a time with another raid stepped between them, saved and loaded half way, the rest at
//           once (what main.js does when the hour that needs it comes): the same band, squads, Company, rival and feed
//   press   sliced, the press itself plays no fight; the clock may not reach the hour that needs the end
// Its canary: a slice that ends the raid by other inputs must be caught.
import { F, ROOT } from './lib.mjs';
const A = 'a raid worked out while the warband rides', at = 'src/sim/warband.js', imp = f => import(ROOT + '/src/sim/' + f);
/* a guild of rank C, its Company and a squad at home, and a guild near it with its best out on the road (or everyone home) */
export async function guild(call){
  const G = await imp('guild.js'), Ri = await imp('rivals.js'), Re = await imp('realm.js'), I = await imp('items.js'), {rng} = await imp('rng.js'), Tv = await imp('travel.js'), Sq = await imp('squads.js'), Wb = await imp('warband.js');
  const g = G.newGuild(); g.realm.seed = 4480; Ri.freshRivals(g.realm); g.realm.rank = 'C'; g.realm.renown = 16000; g.clock = 12*Re.DAY + 9*Re.HOUR + 20; g.realm.lastHour = Math.floor(g.clock/Re.HOUR); g.realm.lastDay = Re.dayNo(g);
  const r = rng(448), names = ['knight', 'cleric', 'ranger', 'mage'].map((cls, i) => { const n = 'Rider ' + 'ABCD'[i] + 'son'; g.heroes[n] = {cls, xp: 0, perks: [], acumen: .6, traits: ['brave'], mood: .2, duty: 'party', joined: 0}; return n; });
  for (const h of Object.values(g.heroes)){ h.lv = 24; h.gear = I.starterKit(r, h.cls, 24); for (const p of Object.values(h.gear)) if (p) p.at = 0; }
  const S = Sq.fixSquads(g); S.list = [{id: 1, name: 'No Quarter', members: names, order: 'guard', n: 0, wins: 0}];
  const q = g.realm.rivals.list.filter(z => z.alive && !z.cult && z.heroes.length >= 8 && !z.camp).sort((a, b) => a.id - b.id)[0]; q.heroes = q.heroes.slice(0, 9); q.stand = -40; q.out = []; q.trip = null; q.held = 0;
  q.heroes.forEach((h, i) => { h.lv = call ? i < 4 ? 26 : 12 : 20; h.pt = 0; h.rest = 0; });
  if (call){ const s = Re.SITES.find(z => !z.dyn && !z.north && z.node && z.grade === 3), L = Tv.nightLegs(20, 7); q.pid = 1; q.heroes.slice(0, 4).forEach(h => { h.pt = 1; }); q.trip = {site: s.id, ent: 'main', start: g.clock - 2*Re.HOUR, end: g.clock + 90*Re.HOUR, travel: 20, oh: L.hours, ih: 2, lo: L.legs, lb: L.legs, from: q.home, to: q.home, pid: 1}; }
  return {g, q, Wb, Re}; }
/* what the ride leaves behind, whatever the order of a record's fields */
export const left = g => JSON.stringify({band: g.realm.war.band, trip: g.realm.trip, squads: g.squads, rivals: g.realm.rivals, feed: g.realm.feed}, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(z => [z, v[z]])) : v);
export async function sim(bent){ const out = [], say = m => out.push(F('error', A, m, at)), RU = await imp('run.js');
  for (const call of bent ? [true] : [true, false]){ const what = call ? 'with a party to call home' : 'with nobody to call home';
    const a = await guild(call), {Wb, Re} = a, was = Wb.WARPREP.later;
    try {
      Wb.WARPREP.later = false; const why = Wb.launchRaid(a.g, a.q); if (why){ say(`The case ${what} cannot be set up: ${why}`); continue; }
      const B = a.g.realm.war.band; if (!B.result || B.pend) say(`Worked out in the press, the raid ${what} has no end.`); if (call && a.q.trip.rc == null){ say('The case with a party to call home never calls it: the check cannot set up its case.'); continue; }
      const b = await guild(call); Wb.WARPREP.later = true; const t0 = performance.now(); Wb.launchRaid(b.g, b.q); const press = performance.now() - t0; let g = b.g;
      if (!g.realm.war.band.pend || g.realm.war.band.result) say(`The press of RIDE still fights the raid out ${what}.`); if (press > 400) say(`The press of RIDE takes ${Math.round(press)} ms ${what}.`);
      if (!(Wb.warEdge(g) > g.clock && Wb.warEdge(g) <= (g.realm.lastHour + 1)*Re.HOUR)) say(`The clock may pass the hour that needs the raid's end ${what}.`);
      if (Wb.launchRaid(g, b.q) !== 'A warband is already out.') say(`A second press of RIDE sends a second warband ${what}.`);
      const other = RU.newRaid(a.g.realm.war.band.inputs), slice = n => { for (let i = 0; i < n; i++){ if (Wb.warPrep(g, 6)) return true; for (let k = 0; k < 3; k++) if (!other.result) RU.raidStep(other); } return false; };
      if (slice(40)) say(`The raid ${what} was over before it could be saved half way.`); g = JSON.parse(JSON.stringify(g)); slice(40); if (bent) g.realm.war.band.pend.call.inputs.raiders.pop(); if (!Wb.warPrep(g, Infinity)) say(`Asked to finish, the raid ${what} is still being worked out.`);
      if (left(g) !== left(JSON.parse(JSON.stringify(a.g)))) say(`Worked out in slices, the raid ${what} does not end as it does in the press.`); if (Wb.warEdge(g) !== Infinity) say('The clock is still held after the raid is known.');
    } finally { Wb.WARPREP.later = was; } }
  return out; }
export async function canary(){ return (await sim(true)).some(f => /does not end as it does/.test(f.msg || f.text || '')) ? null : 'a raid ended by other inputs was not caught'; }

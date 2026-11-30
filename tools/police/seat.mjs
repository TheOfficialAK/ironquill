// Moving the Seat (docs/designs/seat-design.html, signed off 29 Nov, S1 to S6 A).
//   data   three sites, each on real road nodes; the tip with a HOW, the handbook page, the talk; the Treasury's item at rank A
//   sim    a guild at rank A: shut until the Company has stayed in the north; a fifth paid at once; short of the month's
//          pay the work waits; every room raised in turn; the convoy; the hall's node moved and the journeys measured from
//          it; the old seat a chapter house; once only; a fresh guild after it has the hall where it always stood
// The canary: a move offered before rank A must be caught (canary()).
// Run on its own: node tools/police/seat.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export function openFaults(N, newGuild){ const out = [], bad = what => out.push(F('error', 'logic', what, 'src/sim/newseat.js'));
  const g = newGuild(); g.realm.seat = {north: true, site: null}; if (!N.moveWhy(g)) bad('MOVE THE SEAT offered before rank A.');
  g.realm.rank = 'A'; g.realm.seat.north = false; if (!N.moveWhy(g)) bad('MOVE THE SEAT offered before the Company stayed in the north.');
  return out; }

export async function data(){
  const G = await imp('src/sim/guild.js'), N = await imp('src/sim/newseat.js'), R = await imp('src/sim/realm.js'), T = await imp('src/sim/treasury.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js');
  const out = openFaults(N, G.newGuild), bad = (what, where) => out.push(F('error', 'logic', what, where || 'src/sim/newseat.js'));
  if (Object.keys(N.SEAT_SITES).length !== 3) bad('not three sites to choose from (S1 A).');
  for (const [id, s] of Object.entries(N.SEAT_SITES)){ for (const l of s.links) if (!R.NODES[l]) bad(`the site ${id} joins ${l}, which is no road node.`); if (!s.at || !s.words || !s.country) bad(`the site ${id} lacks its words or its country.`); }
  if (!T.TRE_ITEMS.seat || T.TRE_ITEMS.seat.rank !== 5) bad('the Treasury has no Moving the Seat at rank A.', 'src/sim/treasury.js');
  const tip = TP.tipOf ? TP.tipOf('tre:seat') : null; if (!tip || !tip.how) bad('the tip tre:seat has no HOW.', 'src/view/tips.js');
  if (!(HB.HANDBOOK || []).some(p => p.id === 'seat')) bad('no handbook page for the move.', 'src/view/handbook.js');
  if (!TB.TOPICS.some(t => t.id === 'seat_move')) bad('no talk for the move.', 'src/sim/talkbank.js');
  return out; }

export async function sim(){
  const G = await imp('src/sim/guild.js'), N = await imp('src/sim/newseat.js'), R = await imp('src/sim/realm.js'), C = await imp('src/sim/company.js'), CH = await imp('src/sim/chapter.js');
  const out = [], bad = what => out.push(F('error', 'logic', what, 'src/sim/newseat.js'));
  const g = G.newGuild(), was = [R.HALL.x, R.HALL.y], h0 = C.legHours(g, C.pathBetween('hall', 'town', g)); g.realm.rank = 'A'; g.gold = 5e6; Object.assign(g.rooms, {barracks: 3, forge: 2, tavern: 2, vault: 2});
  if (!N.moveWhy(g)) bad('MOVE THE SEAT offered before the Company stayed in the north.');
  (await imp('src/sim/changes.js')).syncDyn(g); g.realm.trip = {phase: 'home', place: 'kingsneck'}; N.moveHour(g); if (N.moveWhy(g)) bad(`still shut after a stay at Kingsneck Refuge: ${N.moveWhy(g)}`);
  const gold0 = g.gold, why = N.beginMove(g, 'weald'); if (why){ bad(`the move would not begin: ${why}`); return out; }
  const S = g.realm.seat; if (Math.abs((gold0 - g.gold) - Math.round(S.cost*N.SEAT.upfront)) > 1) bad('a fifth was not paid up front.');
  g.gold = 0; for (let d = 0; d < 40; d++){ g.clock += R.DAY; N.moveDay(g); } if (!S.paused) bad('the work went on with the month unpaid.'); const w = S.work;
  for (let d = 0; d < 5; d++){ g.clock += R.DAY; N.moveDay(g); } if (S.work !== w) bad('the masons worked while paused.');
  g.gold = 5e6; for (let d = 0; d < 120 && S.done == null; d++){ g.clock += R.DAY; N.moveDay(g); for (let h = 0; h < 24; h++){ g.clock += R.HOUR/1e6; N.moveHour(g); } if (S.convoy && S.done == null){ g.clock = S.convoy.until; N.moveHour(g); } }
  if (S.done == null){ bad('the seat never finished moving.'); return out; }
  for (const r of ['barracks', 'forge', 'tavern', 'vault']) if (S.raised[r] == null) bad(`the ${r} was never raised at the new seat.`);
  if (S.paid !== S.cost) bad(`paid ${S.paid} of ${S.cost}.`);
  if (R.HALL.x !== N.SEAT_SITES.weald.pt[0]) bad('the hall did not move to the new site.');
  const h1 = C.legHours(g, C.pathBetween('hall', 'town', g)); if (!(h1 > h0 + 5)) bad(`the way to Greywater not measured from the new seat (${h0} h before, ${h1} h after).`);
  if (!CH.chapterOpen(g, 'oldseat')) bad('the old seat is not a chapter house.');
  if (!N.moveWhy(g)) bad('a second move offered (once only).');
  const g2 = G.newGuild(); if (R.HALL.x !== was[0] || R.HALL.y !== was[1]) bad('a fresh guild keeps the moved hall.'); void g2;
  return out; }

export async function canary(){ const G = await imp('src/sim/guild.js'), N = await imp('src/sim/newseat.js'); return openFaults(Object.assign({}, N, {moveWhy: () => null}), G.newGuild).length > 0; }
if (import.meta.url === `file://${process.argv[1]}`) Promise.all([data(), sim(), canary()]).then(([a, b, c]) => { const f = a.concat(b); for (const x of f) console.log(x.sev, x.text); console.log(f.length, 'faults; canary caught:', c); });

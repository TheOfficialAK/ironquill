// Moving the Seat (docs/designs/seat-design.html, signed off 29 Nov, S1 to S6 A).
//   data   one place offered, in the middle of the wider map (28 Dec), on real road nodes, the three of 29 Nov kept only
//          for saves already there; the tip with a HOW, the handbook page, the talk; the Treasury's item at rank A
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

/* the one place offered, within a day's walk of the middle of the land (the user, 28 Dec: "right in the centre of the map, and only 1 spot") */
export function offeredFaults(N, mid){ const L = Object.values(N.SEAT_SITES).filter(s => !s.old), out = [];
  if (L.length !== 1 || L[0].id !== N.NEW_SEAT) out.push(F('error', 'logic', `${L.length} places offered for the new seat, not the one.`, 'src/sim/newseat.js'));
  for (const s of L) if (Math.hypot(s.pt[0] - mid[0], s.pt[1] - mid[1]) > 300) out.push(F('error', 'logic', `the new seat ${s.id} is not in the middle of the map.`, 'src/sim/newseat.js'));
  return out; }
/* the mirrored seat (ST7): the plan's own places read through the one transform land where the mirrored Quarter has them:
   every lane cell on a lane, the memorial's plot on the memorial, the family's door post by the family's house */
export function mirrorFaults(H, d, mx){ const out = [], bad = what => out.push(F('error', 'world', what, 'src/sim/hallgrid.js'));
  let ok = 0, n = 0; for (const q of H.LANES){ const [x0, y0, w, h] = mx.r(q); for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++){ n++; const i = y*d.W + x; if (d.tiles[i] === 1 && !d.block[i] && d.fk[i] !== H.FK.grass) ok++; } }
  if (ok/n < .98) bad(`on the mirrored seat only ${Math.round(100*ok/n)}% of the lanes read through the transform are lane (a reader ignoring mx).`);
  return out; }
export async function data(){
  const G = await imp('src/sim/guild.js'), N = await imp('src/sim/newseat.js'), R = await imp('src/sim/realm.js'), T = await imp('src/sim/treasury.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js');
  const out = openFaults(N, G.newGuild), bad = (what, where) => out.push(F('error', 'logic', what, where || 'src/sim/newseat.js'));
  out.push(...offeredFaults(N, (await imp('src/sim/newlands.js')).MAP_LAND_MIDDLE));
  for (const [id, s] of Object.entries(N.SEAT_SITES)){ for (const l of s.links) if (!R.NODES[l]) bad(`the site ${id} joins ${l}, which is no road node.`); if (!s.at || !s.words || !s.country) bad(`the site ${id} lacks its words or its country.`); }
  if (!T.TRE_ITEMS.seat || T.TRE_ITEMS.seat.rank !== 5) bad('the Treasury has no Moving the Seat at rank A.', 'src/sim/treasury.js');
  const tip = TP.tipOf ? TP.tipOf('tre:seat') : null; if (!tip || !tip.how) bad('the tip tre:seat has no HOW.', 'src/view/tips.js');
  if (!(HB.HANDBOOK || []).some(p => p.id === 'seat')) bad('no handbook page for the move.', 'src/view/handbook.js');
  if (!TB.TOPICS.some(t => t.id === 'seat_move')) bad('no talk for the move.', 'src/sim/talkbank.js');
  { const H = await imp('src/sim/hallgrid.js'), g = G.newGuild(); g.realm.rank = 'A'; Object.assign(g.rooms, {barracks: 3, tavern: 2, forge: 2}); const b = H.buildHall(g, {country: 'fells', site: 'kingsneck', mirror: true});
    if (!b.d.mirror) bad('the Kingsneck seat is not laid out mirrored.'); out.push(...mirrorFaults(H, b.d, H.qmx(b.d)));
    for (const [f, rx] of [['src/view/hallmap.js', /LANES\.map\(MX\.r\)/], ['src/view/quarterlights.js', /qmx\(/], ['src/view/estate.js', /qmx\(/]]){ const src = (await import('fs')).readFileSync(new URL('../../' + f, import.meta.url), 'utf8'); if (!rx.test(src)) bad(`${f} reads the plan's places without the transform.`, f); } }
  return out; }

export async function sim(){
  const G = await imp('src/sim/guild.js'), N = await imp('src/sim/newseat.js'), R = await imp('src/sim/realm.js'), C = await imp('src/sim/company.js'), CH = await imp('src/sim/chapter.js');
  const out = [], bad = what => out.push(F('error', 'logic', what, 'src/sim/newseat.js'));
  const g = G.newGuild(), was = [R.HALL.x, R.HALL.y], h0 = C.legHours(g, C.pathBetween('hall', 'town', g)); g.realm.rank = 'A'; g.gold = 5e6; Object.assign(g.rooms, {barracks: 3, forge: 2, tavern: 2, vault: 2});
  if (!N.moveWhy(g)) bad('MOVE THE SEAT offered before the Company stayed in the north.');
  (await imp('src/sim/changes.js')).syncDyn(g); g.realm.trip = {phase: 'home', place: 'kingsneck'}; N.moveHour(g); if (N.moveWhy(g)) bad(`still shut after a stay at Kingsneck Refuge: ${N.moveWhy(g)}`);
  const gold0 = g.gold, why = N.beginMove(g); if (why){ bad(`the move would not begin: ${why}`); return out; }
  const S = g.realm.seat; if (Math.abs((gold0 - g.gold) - Math.round(S.cost*N.SEAT.upfront)) > 1) bad('a fifth was not paid up front.');
  g.gold = 0; for (let d = 0; d < 40; d++){ g.clock += R.DAY; N.moveDay(g); } if (!S.paused) bad('the work went on with the month unpaid.'); const w = S.work;
  for (let d = 0; d < 5; d++){ g.clock += R.DAY; N.moveDay(g); } if (S.work !== w) bad('the masons worked while paused.');
  g.gold = 5e6; for (let d = 0; d < 120 && S.done == null; d++){ g.clock += R.DAY; N.moveDay(g); for (let h = 0; h < 24; h++){ g.clock += R.HOUR/1e6; N.moveHour(g); } if (S.convoy && S.done == null){ g.clock = S.convoy.until; N.moveHour(g); } }
  if (S.done == null){ bad('the seat never finished moving.'); return out; }
  for (const r of ['barracks', 'forge', 'tavern', 'vault']) if (S.raised[r] == null) bad(`the ${r} was never raised at the new seat.`);
  if (S.paid !== S.cost) bad(`paid ${S.paid} of ${S.cost}.`);
  if (R.HALL.x !== N.SEAT_SITES[N.NEW_SEAT].pt[0]) bad('the hall did not move to the new site.');
  const h1 = C.legHours(g, C.pathBetween('hall', 'town', g)); if (!(h1 > h0 + 5)) bad(`the way to Greywater not measured from the new seat (${h0} h before, ${h1} h after).`);
  if (!CH.chapterOpen(g, 'oldseat')) bad('the old seat is not a chapter house.');
  if (!N.moveWhy(g)) bad('a second move offered (once only).');
  // a save already on its way to one of the old three sites gets there; none of them is offered any more
  for (const id of Object.keys(N.SEAT_SITES).filter(k => N.SEAT_SITES[k].old)){ const q = G.newGuild(); q.realm.rank = 'A'; q.realm.seat = {north: true, site: null}; q.gold = 5e6; if (!N.beginMove(q, id)) bad(`the old site ${id} is still offered.`);
    q.realm.seat = {north: true, site: id, start: 1, cost: 1000, paid: 1000, work: N.SEAT.days - .1, paused: false, raised: {}, convoy: null, done: null, lastPay: R.dayNo(q)}; N.moveDay(q); if (q.realm.seat.convoy){ q.clock = q.realm.seat.convoy.until; N.moveHour(q); }
    if (q.realm.seat.done == null || R.HALL.x !== N.SEAT_SITES[id].pt[0]) bad(`a save moving to ${id} does not arrive there.`); else if (!C.pathBetween('hall', 'town', q)) bad(`no way home from ${id}.`); }
  const g2 = G.newGuild(); if (R.HALL.x !== was[0] || R.HALL.y !== was[1]) bad('a fresh guild keeps the moved hall.'); void g2;
  return out; }

export async function canary(){ const G = await imp('src/sim/guild.js'), N = await imp('src/sim/newseat.js'); return openFaults(Object.assign({}, N, {moveWhy: () => null}), G.newGuild).length > 0 && offeredFaults({NEW_SEAT: 'weald', SEAT_SITES: {weald: Object.assign({}, N.SEAT_SITES.weald, {old: false})}}, [848, 1358]).length > 0; }
/* the mirror's canary: a reader ignoring mx (the identity in place of the transform) must be caught */
export async function canaryMirror(){ const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hallgrid.js'), g = G.newGuild(); g.realm.rank = 'A'; Object.assign(g.rooms, {barracks: 3, tavern: 2, forge: 2});
  const b = H.buildHall(g, {country: 'fells', site: 'kingsneck', mirror: true}); return mirrorFaults(H, b.d, {r: q => q}).length > 0; }
if (import.meta.url === `file://${process.argv[1]}`) Promise.all([data(), sim(), canary(), canaryMirror()]).then(([a, b, c, m]) => { const f = a.concat(b); for (const x of f) console.log(x.sev, x.text); console.log(f.length, 'faults; canaries caught:', c, m); });

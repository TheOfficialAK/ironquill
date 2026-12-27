// People drawn behind their own seat as someone passes (437; the user, 26 Dec, of Alastair at the high table: "alastair
// flickers behind the seat"):
//   world   every seat of the Guild Quarter's great hall and lodgings and of a town's inns with someone sat in it, and
//           somebody else walking by a hair further back or further forward (either side of them in name): put through the
//           order view/world.js draws by (view/steady.js peopleOrder), whoever sits keeps their place against their seat.
//           Two people either side of a piece that overlaps them (at a table, a stall, a well) stay on their own sides;
//           and two with nothing between them still keep one order by who they are, whichever is a hair the deeper
// canary(): with the rule as it was (TIE.pieces off) the high seat's sitter behind it must be caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'nobody drawn behind their own seat (437)', AT = 'src/view/steady.js';

export async function judge(){ await imp('src/view/citymap.js'); const ST = await imp('src/view/steady.js'), HM = await imp('src/view/hallmap.js'), CM = await imp('src/view/citymap.js'), {quarterGuild} = await imp('tools/police/quarter168.mjs');
  const bad = [], man = (id, k, x, y, held) => [k, id, null, {u: {id}, x, y, laid: !!held, box: [x - 36, y - 66, x + 36, y + 10]}], piece = (k, x, y) => [k, 'piece', [x - 14, y - 40, x + 14, y + 8], null];
  const draw = L => ST.peopleOrder(L.slice().sort((a, b) => a[0] - b[0])).map(e => e[1]); let seats = 0, high = false;
  const spots = (L, where) => { for (const s of L || []){ if (!s || s.sx == null) continue; seats++; const key = s.sx + s.sy + (s.dk || 0), seat = s.back ? key + .03 : key - .03, X = (s.sx - s.sy)*16, Y = (s.sx + s.sy)*8; let told = false; if (s.own === 'f_alastair') high = true;
    for (const id of ['a_1', 'z_1']) for (const off of [-.15, -.09, -.04, .04, .09, .15]){ const o = draw([piece(seat, X, Y), man('m_sat', key, X, Y, true), man(id, key + off, X + 9, Y - 6)]);
      if (!told && (o.indexOf('m_sat') < o.indexOf('piece')) !== (key < seat)){ told = true; bad.push(`${where}: whoever sits on the ${s.type || (s.o && s.o.type) || 'seat'} at (${s.sx.toFixed(1)}, ${s.sy.toFixed(1)}) is drawn on the wrong side of it as somebody walks by a hair ${off < 0 ? 'behind' : 'in front of'} them.`); } } } };
  const g = await quarterGuild('B', 4, {heroes: 20}), h = new HM.HallMap(); h.sync(g, new Set()); spots(h.seats && h.seats.spots, 'The Guild Quarter');
  const c = new CM.CityMap('greywater'); c.sync(g, new Set()); const cs = c.seats || c.book; spots(cs && cs.spots, 'Greywater');
  if (!high) bad.push('the high seat of the great hall was not among the seats read, so nothing was checked of it.');
  // people on their feet either side of a piece, and two shuffling side by side with nothing between
  for (const [a, b] of [['a_1', 'z_1'], ['z_1', 'a_1']]){ const o = draw([man(a, 9.93, 0, 80), piece(10, 4, 82), man(b, 10.06, 6, 84)]).join(); if (o !== `${a},piece,${b}`) bad.push(`two people either side of a piece are drawn ${o}, not ${a},piece,${b}.`);
    const t = draw([man(a, 9.93, 0, 80), piece(10, 300, 82), man(b, 10.06, 6, 84)]).filter(q => q !== 'piece').join(); if (t !== 'a_1,z_1') bad.push(`two people side by side with nothing between them are drawn ${t}: which is in front goes by a hair's depth, so they flicker.`); }
  // two shuffling side by side while a third, near them in depth, brushes a stall that neither of the two touches, and while
  // a building's strip stands between them away from both: the two never change places (the probe's townsfolk, 27 Dec)
  for (const [a, b] of [['a_1', 'z_1'], ['z_1', 'a_1']]) for (const off of [0, 60]) for (const p of [piece(10, 200, 82), [10, 'strip', [-200, -40, 200, 90], {ob: [100, -40, 116, 90]}]]){ const o = draw([man(a, 9.93, 0, 80), p, man(b, 10.06, 6, 84), man('m_3', 10.1, 200 + off, 84)]).filter(q => q === 'a_1' || q === 'z_1').join();
    if (o !== 'a_1,z_1') bad.push(`two people side by side are drawn ${o} as a third person ${off ? 'leaves' : 'brushes'} a ${p[1]} that neither of them touches: they flicker.`); }
  // a stall that holds two apart, then is passed: they stay as they were drawn, never swapped back
  { const A = man('z_1', 9.93, 0, 80), B = man('a_1', 10.06, 6, 84), o = [piece(10, 4, 82), piece(10, 300, 82)].map(p => draw([A, p, B]).filter(q => q !== 'piece').join()); if (o.some(q => q !== 'z_1,a_1')) bad.push(`two people held apart by a stall, then clear of it, are drawn ${o.join(', then ')}: they swap back.`); }
  // somebody sat, and one on their feet a hair in front of them while a third comes near and goes (445; Greywater's stalls, the
  // probe of 27 Dec): the one on their feet stays the side of the sitter they were drawn, and the sitter keeps their place
  for (const [b, c] of [['a_1', 'z_1'], ['z_1', 'a_1']]) for (const [kb, kc] of [[10.13, 9.95], [9.87, 10.05]]){ const sat = man('m_sat', 10, 0, 80, true), B = man(b, kb, 4, 82), C = man(c, kc, 40, 80), o = [[sat, B], [sat, B, C], [sat, B], [sat, B, C]].map(L => draw(L).filter(q => q === b || q === 'm_sat').join());
    if (o.some(q => q !== o[0])) bad.push(`somebody on their feet beside a sitter is drawn ${o.join(', then ')} as a third person comes and goes: they flicker.`); }
  return {bad, seats, high}; }

export async function world(){ const r = await judge(), out = r.bad.slice(0, 20).map(t => F('error', NAME, t, AT)); if (r.seats < 40) out.push(F('error', NAME, `only ${r.seats} seats read: the case could not be set up.`, AT)); out.push(F('info', NAME, `${r.seats} seats with somebody passing, the high seat among them.`, AT)); return out; }
export async function canary(){ const ST = await imp('src/view/steady.js'); let r, r2; try { ST.TIE.pieces = false; r = await judge(); ST.TIE.pieces = true; ST.TIE.seated = false; r2 = await judge(); } finally { ST.TIE.pieces = ST.TIE.seated = true; } return r.bad.some(t => /Guild Quarter/.test(t)) && r2.bad.some(t => /beside a sitter/.test(t)); }
if (import.meta.url === 'file://' + process.argv[1]){ for (const f of await world()) console.log(f.sev, f.text); console.log('canary caught:', await canary()); process.exit(); }

// Soldiers' quarters (iq-m5-334g; the user, 24 Nov: "the barracks design is crazy, not realistic": beds at odd angles, a
// bed in the middle of the room, a table and rug in the sleeping room; two-tier bunk beds wanted). For the Barracks at
// every tier and each lodging at each of its tiers, as sim/hallgrid.js lays them:
//   rows     every bed's head against one of the two long walls its room's rows run on, laid square to that wall (its
//            foot the next cell in from it), never in the middle of the room
//   aisle    the aisle between the rows clear of everything from end to end (no bed, table, chest or rack)
//   nothing  no table, bench, stool or rug in a sleeping room (the mess hall feeds them)
//   count    the beds drawn (a two-tier bunk two, a plain bed one) and those of the floor above up its ladder equal to the
//            sim's (sim/hall.js BEDS), the floor above only where the walls cannot take them and then with its ladder
//   bunks    every bunk a two-tier bunk (view/propart.js bunkbed) in three parts with its two sleepers between them in the
//            order, its upper bed at a chest's height, the model in scale and catalogued, a sleeper's bed in USES
//   apart    never two bunks side by side in a row: a gap of a cell, a locker in it (the user, 25 Nov: "is it normal to have
//            bunks literally side by side"); the aisle two abreast
//   grow     each building's foot larger tier by tier (the user: "i thought we were increase the land space of each of the
//            respective rooms as the tier increase"), always within its plot, its plot inside the estate's wall or the
//            Garrison Ward's, never over a lane, the muster field, the drill ground, a door's way or another building
//   captains Captains' Row a room each: a bed against its back wall, a chest at its foot, a desk and chair, a wardrobe, a
//            lamp and a rug; partition walls between the rooms; the passage along the front clear; the rest up its stair
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'soldiers\' quarters: rows, the aisle, two-tier bunks (iq-m5-334g)';
const NOT_IN = new Set(['f_table', 'f_bench', 'f_stool', 'longtable', 'chair']);

export async function check(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/hallgrid.js'));
  const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), HG = await imp('src/sim/hallgrid.js'), C = await imp('src/world/catalogue.js'), R = await imp('src/world/rules.js'), U = await imp('src/world/uses.js'), BL = await imp('src/view/bedlay.js');
  let seen = 0;
  const lay = (id, t) => { const g = G.newGuild(); g.realm.rank = 'S'; g.rank = 'S'; Object.assign(g.rooms, {barracks: 3, bunkhouse: 1, captains: 1, longbarracks: 1, keep: 1}, {[id]: t}); return HG.buildHall(g); };
  const cases = [...[1, 2, 3, 4, 5].map(t => ['barracks', t]), ...['bunkhouse', 'longbarracks', 'keep', 'captains'].flatMap(id => [1, 2, 3].map(t => [id, t]))];
  for (const [id, t] of cases){
    const L = lay(id, t), d = L.d, rm = L.rooms[id], name = `${H.ROOMS[id].name} at tier ${t}`; if (!rm || rm.tier !== t){ err(`${name} was not raised to test.`); continue; } seen++;
    const want = H.BEDS[id][t], Q = rm.quarters; if (!Q){ err(`${name} has no quarters laid.`); continue; }
    const inR = (x, y) => x >= rm.x && x < rm.x + rm.w && y >= rm.y && y < rm.y + rm.h, X = rm.x + rm.w - 1, Y = rm.y + rm.h - 1;
    const props = d.props.filter(p => inR(Math.floor(p.x), Math.floor(p.y))), objs = (d.objs || []).filter(o => inR(o.x, o.y));
    const beds = props.filter(p => p.type === 'f_bunk'), bedsOf = p => p.m3 === 'bunkbed' ? 2 : 1, drawn = beds.reduce((a, p) => a + bedsOf(p), 0);
    // the count
    if (drawn + (Q.above || 0) !== want) err(`${name} draws ${drawn} beds and ${Q.above || 0} above against the sim's ${want}.`);
    if (Q.above && !(objs.some(o => o.type === 'loftladder') || props.some(p => p.type === 'loftladder'))) err(`${name} has beds on the floor above but no way up to them.`);
    if (id !== 'captains' && Q.above && drawn + 2 <= want - Q.above + 2 && beds.length < 6) err(`${name} sends beds upstairs though its rows have room.`);
    // nothing for eating or lounging in a sleeping room
    for (const p of props) if (NOT_IN.has(p.type)) if (id !== 'captains' || p.type !== 'chair') err(`${name} has a ${p.type} in its sleeping room.`);
    for (const o of objs) if (NOT_IN.has(o.type) && !(id === 'captains' && o.type === 'chair')) err(`${name} has a ${o.type} in its sleeping room.`);
    if (id !== 'captains') for (const q of d.decals || []) if (/^d_ru/.test(q.type) && inR(q.c, q.r)) err(`${name} has a rug on its sleeping room's floor.`, 'src/view/hallrooms.js');
    if (id === 'captains'){
      // a room each
      const rooms = Q.rooms || []; if (rooms.length !== Math.min(want, beds.length) || !rooms.length) err(`${name} lays ${rooms.length} rooms for ${beds.length} beds.`);
      for (const r of rooms){ const In = (x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h, has = type => props.some(p => p.type === type && In(Math.floor(p.x), Math.floor(p.y))) || objs.some(o => o.type === type && In(o.x, o.y));
        for (const type of ['f_bunk', 'gearchest', 'f_desk', 'chair', 'wardrobe', 'f_candelabra']) if (!has(type)) err(`A captain's room in ${name} has no ${type}.`);
        if (!(d.decals || []).some(q => q.type === 'd_rug' && In(q.c, q.r))) err(`A captain's room in ${name} has no rug.`);
        const b = props.find(p => p.type === 'f_bunk' && In(Math.floor(p.x), Math.floor(p.y))); if (b && (Math.floor(b.y) !== r.back || !b.m3dir || b.m3dir[1] !== 0)) err(`A captain's bed in ${name} is not along its back wall.`);
        for (const c of [r.x - 1, r.x + r.w]) if (c > rm.x && c < X && d.tiles[r.y*d.W + c] !== 0) err(`A captain's room in ${name} has no partition at x ${c}.`); }
      { const PY = Q.passage.y; for (let x = rm.x; x <= X; x++) if (d.tiles[PY*d.W + x] !== 1 || props.some(p => Math.floor(p.x) === x && Math.floor(p.y) === PY) || objs.some(o => x >= o.x && x < o.x + (o.w || 1) && PY >= o.y && PY < o.y + (o.h || 1))) err(`${name}'s passage is blocked at x ${x}.`); }
      continue; }
    // the rows: every bed's head on a row wall, square to it
    const {alongX, aisle} = HG.quarterRows(rm);
    for (const p of beds){ const x = Math.floor(p.x), y = Math.floor(p.y), dir = p.m3dir || [0, 0];
      const onWall = alongX ? (x === rm.x && dir[0] === 1 && dir[1] === 0) || (x === X && dir[0] === -1 && dir[1] === 0) : (y === rm.y && dir[1] === 1 && dir[0] === 0) || (y === Y && dir[1] === -1 && dir[0] === 0);
      if (!onWall) err(`A bed in ${name} at (${x - rm.x}, ${y - rm.y}) is not head to a long wall and square to it (it stands in the room's middle or askew).`);
      if (p.m3 !== 'bunkbed' && !(H.BEDS[id][t] % 2)) err(`A bed in ${name} is not a two-tier bunk.`); }
    if (H.BEDS[id][t] % 2 && beds.filter(p => p.m3 !== 'bunkbed').length !== 1) err(`${name} holds an odd number of heroes but not one plain bed among its bunks.`);
    // the aisle clear from end to end
    for (let y = aisle.y; y < aisle.y + aisle.h; y++) for (let x = aisle.x; x < aisle.x + aisle.w; x++){
      if (props.some(p => Math.floor(p.x) === x && Math.floor(p.y) === y) || objs.some(o => x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1))) err(`${name}'s aisle is blocked at (${x - rm.x}, ${y - rm.y}).`);
      if (d.tiles[y*d.W + x] !== 1) err(`${name}'s aisle is walled at (${x - rm.x}, ${y - rm.y}).`); }
    // never two bunks side by side: a cell between each in its row, a locker in it
    for (const p of beds) for (const q of beds){ if (p === q) continue; const dx = Math.floor(q.x) - Math.floor(p.x), dy = Math.floor(q.y) - Math.floor(p.y);
      if (Math.abs(dx) + Math.abs(dy) === 1 && (p.m3dir || [0, 0])[0] === (q.m3dir || [0, 0])[0] && (p.m3dir || [0, 0])[1] === (q.m3dir || [0, 0])[1]) err(`Two bunks in ${name} stand side by side at (${Math.floor(p.x) - rm.x}, ${Math.floor(p.y) - rm.y}) with no gap between them.`); }
    for (const p of beds){ const [dx, dy] = p.m3dir || [0, 0], x = Math.floor(p.x), y = Math.floor(p.y), side = dx ? [[x, y - 1], [x, y + 1]] : [[x - 1, y], [x + 1, y]];
      if (!side.some(([sx, sy]) => objs.some(o => o.type === 'locker' && o.x === sx && o.y === sy) || props.some(q => q.type === 'f_hearth' && Math.floor(q.x) === sx && Math.floor(q.y) === sy) || objs.some(o => /^(weaponrack|washstand|loftladder)$/.test(o.type) && o.x === sx && o.y === sy)) && beds.length > 1 && !side.some(([sx, sy]) => beds.some(q => Math.floor(q.x) === sx && Math.floor(q.y) === sy)))
        { const alone = side.every(([sx, sy]) => !beds.some(q => Math.abs(Math.floor(q.x) - sx) + Math.abs(Math.floor(q.y) - sy) <= 1 && q !== p)); if (!alone) err(`A bunk in ${name} at (${x - rm.x}, ${y - rm.y}) has no locker beside it.`); } }
    if (Math.min(aisle.w, aisle.h) < 2) err(`${name}'s aisle is ${Math.min(aisle.w, aisle.h)} wide: too narrow to walk two abreast.`);
    // the fixtures against a wall
    for (const type of ['f_hearth', 'weaponrack']) if (!props.some(p => p.type === type) && !objs.some(o => o.type === type)) err(`${name} has no ${type}.`);
    // the beds the view lays: two cells each, a bunk two sleepers between its three parts
    const r3 = C.inside3d(beds.map(p => Object.assign({}, p, {r3: false})), (x, y) => d.tiles[y*d.W + x] === 1 || d.tiles[y*d.W + x] === 3);
    if (r3.filter(o => o.type === 'bunkbed').length !== 3*beds.filter(p => p.m3 === 'bunkbed').length) err(`${name}'s bunks are not each laid in their three parts.`, 'src/world/catalogue.js');
  }
  if (seen < 10) err('Too few quarters could be laid to test.');
  // each grows tier by tier on its plot, and the plots clear of everything else
  { const area = f => f.w*f.h, inside = (f, P) => f.x >= P.x && f.y >= P.y && f.x + f.w <= P.x + P.w && f.y + f.h <= P.y + P.h;
    for (const id of Object.keys(HG.QPLOTS)){ const P = HG.QPLOTS[id], top = H.BEDS[id].length - 1; let prev = null;
      for (let t = 1; t <= top; t++){ const f = HG.growFoot(id, t); if (!inside(f, P)) err(`${H.ROOMS[id].name} at tier ${t} stands outside its plot.`);
        if (prev && !(area(f) > area(prev))) err(`${H.ROOMS[id].name} is no larger at tier ${t} (${f.w}x${f.h}) than at tier ${t - 1} (${prev.w}x${prev.h}).`); prev = f; } }
    const g = G.newGuild(); g.realm.rank = 'S'; g.rank = 'S'; for (const id of H.ROOM_ORDER) g.rooms[id] = H.maxTier(id); for (const id of H.LODGINGS) g.rooms[id] = 3;
    const L = HG.buildHall(g), d = L.d, own = new Map(); (L.bld || []).forEach(b => { for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) own.set(y*d.W + x, b.id); });
    const lane = new Set(); for (const [x0, y0, w, h] of HG.LANES) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) lane.add(y*d.W + x);
    const rects = {muster: HG.MUSTER, drill: HG.DRILL}, inR = (R, x, y) => x >= R.x && x < R.x + R.w && y >= R.y && y < R.y + R.h;
    const Q = Object.entries(HG.QPLOTS);
    for (const [id, P] of Q){ const main = id === 'barracks' || id === 'dormer', ring = main ? HG.WALL_RING : HG.WARD; let bad = 0;      // (the Dormer House, 12 Dec, inside the estate's wall on the west lawn)
      for (let y = P.y; y < P.y + P.h; y++) for (let x = P.x; x < P.x + P.w; x++){ const i = y*d.W + x, o = own.get(i);
        if (!(x > ring.x - (main ? 0 : 1) && y > ring.y - (main ? 0 : 1) && x < ring.x + ring.w - (main ? 1 : 0) && y < ring.y + ring.h - (main ? 1 : 0))){ if (bad++ < 1) err(`${H.ROOMS[id].name}'s plot reaches past its wall at (${x}, ${y}).`); }
        if (o && o !== id){ if (bad++ < 1) err(`${H.ROOMS[id].name}'s plot overlaps the ${o} at (${x}, ${y}).`); }
        if (lane.has(i)){ if (bad++ < 1) err(`${H.ROOMS[id].name}'s plot lies over a lane at (${x}, ${y}).`); }
        for (const [k, R] of Object.entries(rects)) if (inR(R, x, y) && bad++ < 1) err(`${H.ROOMS[id].name}'s plot lies over the ${k} at (${x}, ${y}).`);
        for (const [id2, P2] of Q) if (id2 !== id && inR(P2, x, y) && bad++ < 1) err(`${H.ROOMS[id].name}'s plot overlaps ${H.ROOMS[id2].name}'s.`);
        if (L.keep.has(i) && !inR(HG.growFoot(id, H.BEDS[id].length - 1), x, y) && bad++ < 1) err(`${H.ROOMS[id].name}'s plot lies in a way kept clear at (${x}, ${y}).`); } }
    // every lodging's door reachable from the ward's gate, the Barracks' from the estate's lanes (walking, the way the hall's people do)
    const free = i => d.tiles[i] === 1 && !d.block[i], seen2 = new Uint8Array(d.W*d.H), st = [HG.LANES[0][1]*d.W + HG.LANES[0][0]]; seen2[st[0]] = 1;
    while (st.length){ const i = st.pop(), x = i % d.W, y = (i / d.W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = (y + dy)*d.W + x + dx; if (x + dx < 0 || y + dy < 0 || x + dx >= d.W || y + dy >= d.H || seen2[j] || !free(j)) continue; seen2[j] = 1; st.push(j); } }
    for (const b of L.bld || []) if (HG.QPLOTS[b.id] && b.state === 'built') if (!(b.doors || []).some(([x, y]) => seen2[y*d.W + x])) err(`${H.ROOMS[b.id].name}'s door cannot be walked to from the estate's lanes.`); }
  // the bunk itself: catalogued, in scale, its sleepers between its parts in the order and at their heights
  if (!C.CATALOGUE.bunkbed) err('The two-tier bunk is not in the catalogue.', 'src/world/catalogue.js');
  if (!R.SCALE.bunkbed) err('The two-tier bunk has no scale rule.', 'src/world/rules.js');
  if (!U.BEDS.bunkbed) err('The two-tier bunk is not in USES\' beds.', 'src/world/uses.js');
  { const p = {type: 'f_bunk', x: 3.5, y: 3.5, m3: 'bunkbed', m3dir: [1, 0]}, P = C.inside3d([p], () => true), b = p.bed, top = p.bedTop;
    if (!b || !top) err('A two-tier bunk gives no lower and upper bed to sleep in.', 'src/world/catalogue.js');
    else { const base = P.find(o => o.part === 1), mid = P.find(o => o.part === 2), front = P.find(o => o.part === 3), k = o => o.x + o.y + o.w + o.h - 1 - .01 + (o.dk || 0);
      const s0 = BL.sleeperKey(b), s1 = BL.sleeperKey(top);
      if (!(k(base) < s0 && s0 < k(mid) && k(mid) < s1 && s1 + 7e-4 < k(front))) err(`A bunk's parts and sleepers are out of order: base ${k(base)}, lower ${s0}, upper bed ${k(mid)}, upper ${s1}, open side ${k(front)}.`, 'src/world/catalogue.js');
      if (!(k(front) < b.cx + b.cy + .5 + 1e-6)) err('A bunk\'s open side is drawn after someone standing in the cell before it.', 'src/world/catalogue.js');
      if (!(BL.LIE.bunktop > BL.LIE.bunkbed + 12)) err('A bunk\'s upper sleeper does not lie well above the lower.', 'src/view/bedlay.js'); } }
  return out;
}

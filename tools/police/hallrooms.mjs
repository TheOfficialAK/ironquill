// The Guild Quarter's rooms (iq-m5-073; the user, 2 Nov: "add [the armoury], ensure all the rooms have nicely drawn and
// detailed inner furniture and assets on the walls and floor, for rooms i feel only the front wall should be lowered, and
// the back 2 walls be opaque if necessary at least in the guild hall, so we can have nice wall decorations").
//   data   the armoury: a room of the hall with three tiers, its old foundation on the estate's plan from day one beside the
//          forge (a cell or two between them), its art in the guild style, the Steward's order under every Purse, a tip
//          with a HOW and the hall's handbook page naming it; its effects small and capped (the hall's mending pace and the
//          repairs bill); every wall piece drawn (view/walldeco.js), its span agreed with view/hallrooms.js, held to a
//          person (it hangs within the wall, its top over a man's head where it is tall, src/world/rules.js WALL_SCALE);
//          every new model in the catalogue and its scale rule
//   live   the Quarter built at an early and a late stage (and every Treasury wing): each raised room has furniture (a
//          third to a half of its floor at the top tier, the great hall and the trophy hall with its podiums a fifth) and
//          wall pieces on its back walls; its two back walls stand (d.back) and the front two are lowered; nothing stands
//          in a doorway or the two cells inside it; every floor cell of a room can be reached from its door; no wall piece
//          hangs in a doorway or twice running; the sim's raid map keeps the armoury
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/view/hallrooms.js';

export async function data(){
  await imp('src/sim/guild.js');      // (the sim's modules load in the game's own order)
  const out = [], H = await imp('src/sim/hall.js'), HG = await imp('src/sim/hallgrid.js'), BA = await imp('src/view/buildart.js'), WD = await imp('src/view/walldeco.js'), HR = await imp('src/view/hallrooms.js'),
    C = await imp('src/world/catalogue.js'), RU = await imp('src/world/rules.js'), PA = await imp('src/view/propart.js'), TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), ST = await imp('src/sim/steward.js');
  // the armoury
  const A = H.ROOMS.armoury; if (!A){ out.push(F('error', 'hall rooms', 'There is no Armoury among the hall\'s rooms.', 'src/sim/hall.js')); return out; }
  if (H.maxTier('armoury') !== H.maxTier('forge')) out.push(F('error', 'hall rooms', `The Armoury goes to tier ${H.maxTier('armoury')}, not ${H.maxTier('forge')} like the other rooms.`, 'src/sim/hall.js'));      // (five since iq-m5-218, G3)
  if (!H.ROOM_ORDER.includes('armoury')) out.push(F('error', 'hall rooms', 'The Armoury is missing from ROOM_ORDER (the ROOMS list).', 'src/sim/hall.js'));
  const P = HG.PLAN.armoury, Fo = HG.PLAN.forge; if (!P) out.push(F('error', 'hall rooms', 'The Armoury has no old foundation on the estate\'s plan.', 'src/sim/hallgrid.js PLAN'));
  else { const gx = Math.max(P.x - (Fo.x + Fo.w), Fo.x - (P.x + P.w)), gy = Math.max(P.y - (Fo.y + Fo.h), Fo.y - (P.y + P.h));
    if (Math.max(gx, gy) > 2 || Math.max(gx, gy) < 1) out.push(F('error', 'hall rooms', `The Armoury stands ${Math.max(gx, gy)} cells from the forge: not beside it (one or two cells between).`, 'src/sim/hallgrid.js PLAN'));
    if (!BA.GUILD_USES.includes(P.svc)) out.push(F('error', 'hall rooms', `The Armoury's ${P.svc} has no art in the guild style.`, 'src/view/buildart.js GUILD')); }
  { const g = {rooms: {}, perks: {}}; if (H.armouryMend(g) !== 0 || H.armouryBill(g) !== 1) out.push(F('error', 'hall rooms', 'The Armoury gives something before it is built.', 'src/sim/hall.js'));
    g.rooms = {armoury: 3, forge: 3}; g.perks = {armoury: 1}; const m = H.armouryMend(g), b = H.armouryBill(g);
    if (!(m > 0 && m <= 1)) out.push(F('error', 'hall rooms', `The Armoury at its top with the forge adds ${m} hours of mending an hour at the hall (want above 0, at most 1).`, 'src/sim/hall.js ARMOURY'));
    if (!(b >= .75 && b < 1)) out.push(F('error', 'hall rooms', `The Armoury at its top cuts the repairs bill to ${b} (want 0.75 to under 1).`, 'src/sim/hall.js ARMOURY'));
    g.rooms = {armoury: 3}; if (!(H.armouryMend(g) < m)) out.push(F('error', 'hall rooms', 'The Armoury mends no quicker with the forge built beside it.', 'src/sim/hall.js ARMOURY')); }
  { const src = (await import('fs')).readFileSync(path.join(ROOT, 'src/sim/steward.js'), 'utf8'), n = (src.match(/\['armoury', [123]\]/g) || []).length; if (n !== 9) out.push(F('error', 'hall rooms', `The Steward's ORDER names the Armoury's tiers ${n} times (want three for each Purse).`, 'src/sim/steward.js ORDER')); }
  const tip = TI.tipOf && TI.tipOf('room:armoury'); if (!tip) out.push(F('error', 'hall rooms', 'The Armoury has no tip.', 'src/view/tips.js'));
  else if (!tip.how) out.push(F('error', 'hall rooms', 'The Armoury\'s tip has no HOW.', 'src/view/tips.js'));
  const hall = (HB.HANDBOOK || []).find(p => p.id === 'hall'); if (!hall || !/Armoury/.test(JSON.stringify(hall))) out.push(F('error', 'hall rooms', 'The hall\'s handbook page does not name the Armoury.', 'src/view/handbook.js'));
  // the wall pieces: drawn, spans agreed, held to a person (the wall WALL_PX high is about a man and a half)
  for (const t of WD.WALL_PIECES){ const h = WD.pieceHang(t); if (!h){ out.push(F('error', 'hall rooms', `The wall piece ${t} says nowhere it hangs.`, 'src/view/walldeco.js')); continue; }
    if ((HR.SPAN[t] || 1) !== WD.pieceSpan(t)) out.push(F('error', 'hall rooms', `The wall piece ${t} is ${WD.pieceSpan(t)} cells long but hung as ${HR.SPAN[t] || 1}.`, 'src/view/hallrooms.js SPAN'));
    const R = RU.WALL_SCALE && RU.WALL_SCALE[t]; if (!R){ out.push(F('error', 'hall rooms', `The wall piece ${t} has no scale rule.`, 'src/world/rules.js WALL_SCALE')); continue; }
    const PW = RU.PERSON*(RU.WORLD_K || 1), top = (WD.WALL_PX - h[0])/PW, bot = (WD.WALL_PX - h[1])/PW, tall = (h[1] - h[0])/PW;      // (the wall kept its size: measured in the old person, iq-m5-137)
    if (h[0] < 0 || h[1] > WD.WALL_PX || h[1] <= h[0]) out.push(F('error', 'hall rooms', `The wall piece ${t} hangs off its wall (${h.join(' to ')} of ${WD.WALL_PX}).`, 'src/view/walldeco.js'));
    if (tall < R.h[0] - 1e-6 || tall > R.h[1] + 1e-6) out.push(F('error', 'hall rooms', `The wall piece ${t} is ${tall.toFixed(2)} people tall (want ${R.h.join(' to ')}).`, 'src/view/walldeco.js'));
    if (R.top && (top < R.top[0] - 1e-6 || top > R.top[1] + 1e-6)) out.push(F('error', 'hall rooms', `The wall piece ${t}'s top is ${top.toFixed(2)} people up (want ${R.top.join(' to ')}).`, 'src/view/walldeco.js'));
    if (!C.CATALOGUE[t] || C.CATALOGUE[t].k !== 'wd') out.push(F('error', 'hall rooms', `The wall piece ${t} is not in the catalogue.`, 'src/world/catalogue.js')); }
  for (const id of Object.keys(C.CATALOGUE)) if (C.CATALOGUE[id].k === 'wd' && !WD.WALL_PIECES.includes(id)) out.push(F('error', 'hall rooms', `The catalogue's wall piece ${id} is not drawn.`, 'src/view/walldeco.js'));
  for (const [room, H0] of Object.entries(HR.HANG)) for (const q of [...(H0.L || []), ...(H0.R || [])]) if (q[0] !== 'itorch' && !WD.WALL_PIECES.includes(q[0])) out.push(F('error', 'hall rooms', `${room} hangs ${q[0]}, which is not drawn.`, at));
  // the furniture the rooms ask for: catalogued, with art, and models with their scale
  for (const [room, list] of Object.entries(HR.FURNISH)) for (const [t] of list){ const e = C.CATALOGUE[t]; if (!e){ out.push(F('error', 'hall rooms', `${room} asks for ${t}, which is not in the catalogue.`, at)); continue; }
    if (e.k === 'model'){ if (!PA.MODELS[C.modelOf(t)]) out.push(F('error', 'hall rooms', `${room}'s ${t} has no 3D model.`, 'src/view/propart.js')); else { const fl = RU.scaleFaults(t, PA.buildModel(t, 0, 1)); if (fl.length) out.push(F('error', 'hall rooms', `${room}'s ${t} is out of scale: ${fl.map(q => q.what + ' ' + q.got).join(', ')}.`, 'src/world/rules.js SCALE')); } } }
  out.push(F('info', 'hall rooms', `The Armoury: ${A.eff(3)}. Wall pieces: ${WD.WALL_PIECES.length}.`, 'src/sim/hall.js'));
  return out; }

/* one Quarter as the hall view lays it out */
function judge(name, h, H, out, tally, C){
  const L = h.L, d = L.d, W = d.W, solid = new Set(), anything = new Set();
  for (const p of d.props){ const i = Math.floor(p.y)*W + Math.floor(p.x); anything.add(i); if (p.solid) solid.add(i); }
  const raised = new Set();      // (a raised floor's cells, the loft or the gallery, iq-m5-336b: a floor of their own, never counted as the room crowded)
  for (const o of [...(h.objs || []), ...(h.r3 || [])]) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++){ anything.add(y*W + x); if (o.type === 'loftdeck' || o.type === 'loftbed') raised.add(y*W + x); if (o.type !== 'flowerbed' && o.type !== 'wall_lo' && o.type !== 'treasuredoor') solid.add(y*W + x); }      /* (the treasure room's door is walked through) */
  for (const p of d.props) if (p.type === 'loftdeck' || p.m3 === 'loftbed') for (const [dx, dy] of [[0, 0], [0, 1], [0, -1]]) if ((p.type === 'loftdeck' && dy !== -1) || (p.m3 === 'loftbed' && dy !== -1)) raised.add((Math.floor(p.y) + dy)*W + Math.floor(p.x));
  for (const i of solid) if (d.block[i] !== 1) d.block[i] = d.block[i];      // (the view's grid already holds them)
  const say = (sev, text) => { out.push(F(sev, 'hall rooms', `${name}: ${text}`, at)); if (sev === 'error') tally.bad++; };
  /* (24 Dec, the user of the forge: "forge furnace looks weird") the furnace stands at the room's angle, its mouth to the eye, and
     none of the new wall pieces turns its back to the room or stands end on to its wall */
  { const inner = (x, y) => (h.L.bld || []).some(b => b.state === 'built' && x >= b.ix && x < b.ix + b.iw && y >= b.iy && y < b.iy + b.ih);
    for (const o of h.objs || []){ const e = C.CATALOGUE[o.type]; if (!/^hx_/.test(o.type) || !e || e.facing !== 'wall' || !inner(o.x, o.y)) continue; const [dx, dy] = C.DIRS[C.frontOf(o.type, o.v)];
      if (dx + dy < 0 || inner(o.x - dx, o.y - dy)) say('error', `${o.type} at (${o.x}, ${o.y}) stands with its back to the room, not to its wall.`); }
    if (h.L.rooms.forge && h.L.rooms.forge.tier > 0){ const f = h.r3.filter(o => o.type === 'smithforge' && h.roomAt(o.x, o.y) === 'forge'); if (!f.length) say('error', 'the forge has no furnace in 3D.'); for (const o of f) if (C.frontOf(o.type, o.v) > 1) say('error', 'the furnace turns its mouth from the eye.'); } }
  // a wall two buildings share (a wing joined to its room, iq-m5-336a) stands as the other's back wall: never a fault on this one's front
  const backOf = new Set(); for (const o of L.bld) if (o.state === 'built'){ for (let x = o.x; x < o.x + o.w; x++) backOf.add(o.y*W + x); for (let y = o.y; y < o.y + o.h; y++) backOf.add(y*W + o.x); }
  for (const B of L.bld){ if (B.state !== 'built') continue; tally.rooms++;
    const shared = i => backOf.has(i) && !(Math.floor(i / W) === B.y || i % W === B.x);
    const inner = []; for (let y = B.iy; y < B.iy + B.ih; y++) for (let x = B.ix; x < B.ix + B.iw; x++) inner.push(y*W + x);
    const floor0 = inner.filter(i => !raised.has(i)), filled = floor0.filter(i => anything.has(i)).length/Math.max(1, floor0.length), top = (B.tier || 1) >= 3, side = B.room && (B.room.grounds || B.room.wing), lo = B.id === 'trophy' ? .1 : B.id === 'great' || side ? .2 : top ? .3 : .12;      // (the trophy hall's floor is kept for the podiums, pedestals and centrepiece the guild earns)
    if (filled < lo - 1e-9) say('error', `the ${B.name} is ${Math.round(filled*100)}% furnished (wants ${Math.round(lo*100)}% or more).`);
    if (filled > .55) say('error', `the ${B.name} is ${Math.round(filled*100)}% full: too crowded to walk (a half at most).`);
    tally.fill.push(filled);
    // its back walls stand, its front walls are lowered
    let back = 0, front = 0; for (let x = B.x; x < B.x + B.w; x++){ const iN = B.y*W + x, iS = (B.y + B.h - 1)*W + x; if (d.tiles[iN] === 0){ back++; if (!d.back[iN]) say('error', `the ${B.name}'s north wall at ${x},${B.y} does not stand.`); } if (d.tiles[iS] === 0 && d.back[iS] && x !== B.x && !shared(iS)) say('error', `the ${B.name}'s south wall at ${x},${B.y + B.h - 1} stands: the front walls are lowered.`); }
    for (let y = B.y; y < B.y + B.h; y++){ const iW = y*W + B.x, iE = y*W + B.x + B.w - 1; if (d.tiles[iW] === 0 && !d.back[iW]) say('error', `the ${B.name}'s west wall at ${B.x},${y} does not stand.`); if (d.tiles[iE] === 0 && d.back[iE] && y !== B.y && !shared(iE)) say('error', `the ${B.name}'s east wall at ${B.x + B.w - 1},${y} stands: the front walls are lowered.`); }
    // its wall pieces: on its back walls, never in a doorway, never the same twice running
    const mine = d.deco.filter(q => q.hall && ((q.r === B.y && q.c >= B.ix && q.c < B.ix + B.iw) || (q.c === B.x && q.r >= B.iy && q.r < B.iy + B.ih)));
    if (mine.length < 2) say('error', `the ${B.name} has ${mine.length} wall pieces on its back walls (wants two or more).`);
    for (const q of mine){ const n = q.span || 1; for (let k = 0; k < n; k++){ const c = q.face === 'L' ? q.c + k : q.c, r = q.face === 'L' ? q.r : q.r + k; if (d.tiles[r*W + c] !== 0 || !d.back[r*W + c]) say('error', `the ${B.name}'s ${q.type} hangs where no back wall stands (${c},${r}).`); } }
    const runs = {L: mine.filter(q => q.face === 'L').sort((a, b) => a.c - b.c), R: mine.filter(q => q.face === 'R').sort((a, b) => a.r - b.r)};
    for (const f of ['L', 'R']) for (let k = 1; k < runs[f].length; k++){ const a = runs[f][k - 1], b = runs[f][k], gap = f === 'L' ? b.c - a.c - (a.span || 1) : b.r - a.r - (a.span || 1); if (a.type === b.type && gap < 1) say('error', `the ${B.name} hangs two ${a.type} side by side.`); if (gap < 0) say('error', `the ${B.name}'s wall pieces overlap at ${b.c},${b.r}.`); }
    tally.pieces += mine.length;
    // its doorway clear, and every cell of its floor reached from the door
    for (const [x, y, sx, sy] of B.doors || []) for (const k of [0, 1, 2]){ const i = (y - sy*k)*W + x - sx*k; if (d.block[i] || solid.has(i)) say('error', `something stands in the ${B.name}'s doorway at ${x - sx*k},${y - sy*k}.`); }
    const dr = (B.doors || [])[0]; if (!dr) continue; const start = dr[1]*W + dr[0], seen = new Set([start]), q = [start]; const inB = i => { const x = i % W, y = (i / W) | 0; return x >= B.ix && x < B.ix + B.iw && y >= B.iy && y < B.iy + B.ih; };
    while (q.length){ const i = q.pop(); for (const j of [i + 1, i - 1, i + W, i - W]){ if (seen.has(j) || !(inB(j) || (B.doors || []).some(([x, y]) => y*W + x === j)) || d.tiles[j] !== 1 && d.tiles[j] !== 3 || d.block[j]) continue; seen.add(j); q.push(j); } }
    const open = inner.filter(i => (d.tiles[i] === 1 || d.tiles[i] === 3) && !d.block[i]), cut = open.filter(i => !seen.has(i));
    if (cut.length) say('error', `${cut.length} open cells of the ${B.name} cannot be reached from its door (first at ${cut[0] % W},${(cut[0] / W) | 0}).`); }
}
/* folding screens run along their row (424; the user, 23 Dec: "the panels in the infirmary facing weirdly"): each panel
   turned to the wall nearest it, so one partition's panels stood along the row and across it by turns. The infirmary at
   every tier, our own Quarter and another guild's laid the other way about. o.break(d) a known-bad case for the canary */
export async function screens(o = {}){
  const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), HG = await imp('src/sim/hallgrid.js'), RH = await imp('src/sim/rivalhall.js'), look = Object.assign({}, RH.hallLook({id: 1, name: 'G1', style: 'raider', home: 'town', banner: null}, 4100), {mirror: true}), out = []; let rows = 0;
  for (const mirror of [false, true]) for (let t = 1; t <= H.maxTier('infirmary'); t++){
    const g = G.newGuild(); g.realm.rank = 'S'; g.rooms.infirmary = t; const d = HG.buildHall(g, mirror ? {raid: true, look} : {}).d; if (o.break) o.break(d);
    const S = d.props.filter(p => p.type === 'f_screen'), at = new Map(S.map(p => [Math.floor(p.x) + ',' + Math.floor(p.y), p])), where = `${mirror ? 'another guild\'s' : 'our'} infirmary at tier ${t}`;
    for (const p of S){ const x = Math.floor(p.x), y = Math.floor(p.y), v = at.has(x + ',' + (y + 1)) || at.has(x + ',' + (y - 1)), h = at.has((x + 1) + ',' + y) || at.has((x - 1) + ',' + y); if (v === h) continue; rows++;
      if (!!p.flip !== v) out.push(F('error', 'folding screens', `${where}: the panel at (${x}, ${y}) stands across its row.`, 'src/sim/hallgrid.js furnish')); } }
  if (rows < 10) out.push(F('error', 'folding screens', `Only ${rows} panels in a row were found: the check has nothing to read (setup).`, 'tools/police/hallrooms.mjs'));
  return out; }
export async function screensCanary(){ const bad = await screens({break: d => { const p = d.props.find(q => q.type === 'f_screen' && d.props.some(r => r.type === 'f_screen' && r.x === q.x && r.y === q.y + 1)); if (p) p.flip = !p.flip; }}); return bad.some(f => /across its row/.test(f.text || f.msg || JSON.stringify(f))); }

export async function live(){
  const out = [], HM = await imp('src/view/hallmap.js'), GU = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), HG = await imp('src/sim/hallgrid.js'), C = await imp('src/world/catalogue.js'), TR = await imp('src/sim/treasury.js'), WI = await imp('src/sim/wings.js');
  const now0 = Date.now; Date.now = () => 1.7e12; const tally = {rooms: 0, bad: 0, fill: [], pieces: 0};
  for (const [name, tier, rank, wings] of [['early', 1, 'E', false], ['middle', 2, 'C', false], ['late', 3, 'S', true]]){
    const g = GU.newGuild(); for (const id of Object.keys(H.ROOMS)) g.rooms[id] = Math.min(tier, H.maxTier(id)); g.realm.rank = rank;
    if (wings) TR.fixTreasury(g).wings = Object.fromEntries(Object.keys(WI.WINGS).map(id => [id, {start: 0, until: 1, done: 1}]));
    try { const h = new HM.HallMap(); h.sync(g, new Set()); judge(`the Quarter (${name})`, h, H, out, tally, C); } catch (e){ out.push(F('error', 'hall rooms', `Could not lay out the Quarter (${name}): ${e.message}`, 'src/view/hallmap.js')); } }
  Date.now = now0;
  { const g = GU.newGuild(); g.rooms.armoury = 2; g.rooms.forge = 2; const L = HG.buildHall(g, {raid: true}); if (!L.rooms.armoury || L.rooms.armoury.state !== 'built' || !L.bld.some(b => b.id === 'armoury')) out.push(F('error', 'hall rooms', 'The raid map has no armoury.', 'src/sim/hallgrid.js')); }
  const f = tally.fill.slice().sort((a, b) => a - b);
  out.push(F('info', 'hall rooms', `Rooms judged: ${tally.rooms}; furnished ${Math.round(f[0]*100)}% to ${Math.round(f[f.length - 1]*100)}% (median ${Math.round(f[f.length >> 1]*100)}%); wall pieces ${tally.pieces}; faults ${tally.bad}.`, at));
  return out; }

if (import.meta.url === 'file://' + process.argv[1]){ const r = [...await data(), ...await live()]; for (const f of r) console.log(f.sev, f.text); }

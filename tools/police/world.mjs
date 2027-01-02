// World checks (iq-m5-034, the World Builder engine): everything the world builds is where it can be. The catalogue
// agrees with the art (every entry drawn, every drawing catalogued or kept back on purpose, every footprint right after
// its turn), and the places built from it hold together: scenes of every map in every country, a sample of every kind
// of place, the hall at every condition, dungeon floors and the realm map's places. On each: no overlaps, nothing on the
// wrong ground, footprints still right after rotation, doors and paths clear, nature that fits the country, density
// within bounds, no landmark repeated side by side, lights where the catalogue says. The advisor (proposals) names
// thin ground that wants more life, assets never placed, and places where the map and the town disagree.
import fs from 'fs';
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

const VIEW_DENSITY = {scene: [.02, .35], city: [.03, .5], hall: [.02, .45], dungeon: [.02, .32]};

/* ------------------------------------------------------------------ the catalogue and the art */
export async function catalogue(){
  const out = [], C = await imp('src/world/catalogue.js'), { META } = await imp('src/gfx/atlas-meta.js'), PA = await imp('src/view/propart.js'), CAT = C.CATALOGUE;
  const at = 'src/world/catalogue.js';
  for (const [id, e] of Object.entries(CAT)){
    if (e.k === 'sprite' || e.k === 'walker' || e.k === 'light' || e.k === 'trap'){ const sn = C.spriteOf(id); if (!META[sn] && !META[sn + '_l'] && !e.unused) out.push(F('error', 'world', `The catalogue's "${id}" is drawn with the sprite "${sn}", which is not in the atlas.`, at)); }
    if (e.k === 'model'){ if (!PA.MODELS[C.modelOf(id)]){ out.push(F('error', 'world', `The catalogue's model "${id}" has no 3D model in view/propart.js.`, at)); continue; }
      for (let v = 0; v < 16; v++){ const a = C.footOf(id, v), b = PA.modelFoot(id, v); if (a[0] !== b[0] || a[1] !== b[1]){ out.push(F('error', 'world', `"${id}" variant ${v}: the catalogue's footprint ${a.join('x')} is not the model's ${b.join('x')} (turned things must swap their footprint).`, 'src/view/propart.js', 'Return w and h swapped for turned variants, and give the catalogue entry its turn.')); break; } } }
    if (e.k === 'wall' && !META[id] && !META[id + '_l'] && !e.unused) out.push(F('error', 'world', `The wall piece "${id}" has no sprite (${id} or ${id}_l).`, at));
    if (e.k === 'decal' && !META[id]) out.push(F('error', 'world', `The decal "${id}" is not in the atlas.`, at));
    if (e.k === 'ground' && id !== 'g_scar' /* (a blow's mark: view/blowmarks.js paints each its own) */ && !PA.GROUND_KINDS.includes(id.slice(2))) out.push(F('error', 'world', `The ground art "${id}" is not painted by view/propart.js.`, at));
    if (e.light && !['candle', 'lamp', 'hearth', 'fire', 'torch'].includes(e.light.k)) out.push(F('error', 'world', `"${id}" gives a light of a kind nothing draws: ${e.light.k}.`, at));
    if (e.unused && typeof e.unused !== 'string') out.push(F('warn', 'world', `"${id}" is kept back without saying why.`, at)); }
  // every drawing has an entry (or is kept back on purpose)
  const ENV = /^(f_|d_|a_)|^(itorch|ibanner|iswords|ishelf|itapestry|iherbs|icross|chains|web|niche|idoor|irack)_?|^(ipillar|brazier|campfire|ichest|icrate|itomb|candles|iforge|ianvil|itable0|itable1|istand|statue|boulder|pedestal|spikes|pendulum|portcullis|pillar|rug|arch)$/;
  const known = new Set(); for (const [id, e] of Object.entries(CAT)){ known.add(id); known.add(C.spriteOf(id)); if (e.k === 'wall'){ known.add(id + '_l'); known.add(id + '_r'); } }
  for (const n of Object.keys(META)) if (ENV.test(n) && !known.has(n)) out.push(F('warn', 'world', `The atlas sprite "${n}" has no catalogue entry: nothing can place it by the rules.`, at, 'Add it to src/world/catalogue.js (or list it as unused on purpose, with why).'));
  for (const m of Object.keys(PA.MODELS)) if (!CAT[m]) out.push(F('warn', 'world', `The 3D model "${m}" has no catalogue entry.`, 'src/view/propart.js'));
  for (const k of PA.GROUND_KINDS) if (!CAT['g_' + k]) out.push(F('warn', 'world', `The ground art "g_${k}" has no catalogue entry.`, 'src/view/propart.js'));
  const B = await imp('src/view/buildart.js'); for (const u of B.USES) if (!CAT['bld_' + u]) out.push(F('warn', 'world', `The building use "${u}" (view/buildart.js) has no catalogue entry.`, at));
  return out; }

/* ------------------------------------------------------------------ building the samples */
async function samples(quick){
  const P = await imp('src/world/place.js'); P.LEDGERS.on = true; P.LEDGERS.list.length = 0;
  const SC = await imp('src/sim/scene.js'), DG = await imp('src/sim/dungeon.js'), HG = await imp('src/sim/hallgrid.js'), HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js');
  const CM = await imp('src/view/citymap.js'), W = await imp('src/sim/world.js'), R = await imp('src/world/rules.js');
  const out = []; STREETW_ = CM.STREETW;
  const MAPS = ['road', 'woods', 'camp', 'ford', 'bridge', 'ferry', 'shrine', 'crossroads', 'ruin', 'pass', 'fen', 'farm', 'battle', 'barn', 'base'];      // base: a forward camp (iq-m5-035)
  const LANDS = [{terrain: 'farm', region: 'vellmarch'}, {terrain: 'farm', region: 'heartland'}, {terrain: 'hills', region: 'heartland'}, {terrain: 'marsh', region: 'gloamfen'}, {terrain: 'ash', region: 'cinder'}, {terrain: 'peaks', region: 'frostspine'}];
  for (const m of MAPS) for (const [li, land] of LANDS.entries()) for (let s = 1; s <= (quick ? 1 : 3); s++){ const d = SC.buildArea(s*7919 + li, m, land);
    out.push({view: 'scene', key: `scene ${m} in ${land.region}/${land.terrain} #${s}`, d, objs: d.objs, country: R.countryOf(land.region, land.terrain, m), ledger: P.LEDGERS.list[P.LEDGERS.list.length - 1]}); }
  for (let s = 1; s <= (quick ? 4 : 12); s++) for (let f = 0; f < 3; f++){ const d = DG.generateFloor(s*31 + 7, f, {floors: 3, grade: 1 + (s % 8)}); out.push({view: 'dungeon', key: `dungeon floor ${s*31 + 7}/${f}`, d, objs: [], ledger: P.LEDGERS.list[P.LEDGERS.list.length - 1]}); }
  // the hall at every condition (room tiers built up), at three ranks, with relics and trophies to stand
  const ids = Object.keys(H.ROOMS);
  for (const rank of quick ? ['F', 'B'] : ['F', 'C', 'S']) for (let t = 0; t <= 5; t++){ const rooms = {}; ids.forEach((id, k) => rooms[id] = Math.min(H.maxTier ? H.maxTier(id) : 3, Math.floor(t*(k % 3 === 0 ? 1 : .8)))); rooms.vault = Math.min(5, t);
    const g = {rooms, realm: {rank}, rank, heroes: {}, clock: 5000, relics: {owned: ['crown', 'horn'], shown: ['crown', 'horn']}, trophies: [], vault: {trophies: []}};
    const HV = new HM.HallMap(); HV.sync(g, new Set()); const relics = HV.podiumSpots(), trophies = HV.trophySpots();
    out.push({view: 'hall', key: `hall rank ${rank}, condition ${HV.L.cond}`, d: HV.L.d, objs: HV.objs, keep: HV.L.keep, stand: relics.concat(trophies.filter(q => q.k !== 'mount' && !q.wall && q.k !== 'gate')), ledger: P.LEDGERS.list.filter(q => q.view === 'hall').pop(), ledger3d: P.LEDGERS.list.filter(q => q.view === 'hall3d').pop(), cond: HV.L.cond}); }
  // every place (and a new village, a camp and a fair, as the changing world makes them)
  const places = W.PLACES.concat(quick ? [] : W.HIDDEN_PLACES || []).filter(p => !p.dyn).slice(0, quick ? 6 : 99), extra = [      // (Larkspire, kept back until reached, laid out with the rest: iq-m5-187)
    {id: 'wbtest_v', name: 'Brightwell', kind: 'village', region: 'heartland', node: 'town', size: 1, pop: 18, districts: ['green'], services: ['inn', 'shrine', 'board'], dyn: 'village', x: 0, y: 0},
    // a guild village grown and fully endowed with late Build gold (round 6, sim/villages.js ENDOW): every gift laid out by the World Builder
    {id: 'wbtest_gv', name: 'Quillford', kind: 'town', region: 'vellmarch', node: 'town', size: 2, pop: 44, districts: ['green'], services: ['inn', 'tavern', 'smithy', 'market', 'temple', 'board', 'stables', 'bakery', 'apothecary', 'tailor', 'bathhouse', 'armoury', 'library'], dyn: 'village', guild: true, stage: 2, endow: ['stables', 'bakery', 'apothecary', 'tailor', 'bathhouse', 'armoury', 'library'], x: 0, y: 0},
    {id: 'wbtest_gv2', name: 'Oathstead', kind: 'village', region: 'heartland', node: 'town', size: 1, pop: 30, districts: ['green'], services: ['inn', 'tavern', 'smithy', 'market', 'temple', 'board', 'stables', 'bakery'], dyn: 'village', guild: true, stage: 2, endow: ['stables', 'bakery'], x: 0, y: 0},
    {id: 'wbtest_c', name: 'The Pell caravan', kind: 'camp', region: 'vellmarch', node: 'town', size: 1, pop: 16, districts: ['camp'], services: ['tradepost', 'market', 'stables', 'board'], dyn: 'caravan', x: 0, y: 0},
    {id: 'wbtest_f', name: 'Rook\'s Fair', kind: 'fair', region: 'heartland', node: 'town', size: 1, pop: 30, districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board'], dyn: 'fair', x: 0, y: 0}];
  for (const p of extra) W.PLACES.push(p);
  try { for (const p of places.concat(quick ? extra.slice(0, 2) : extra)){ const L = CM.buildCity(p.id), kind = p.kind;
      const terrain = kind === 'hold' ? 'peaks' : kind === 'mining' ? 'ash' : kind === 'stilt' ? 'stilt' : 'farm';
      out.push({view: 'city', key: `${p.name} (${p.kind})`, d: L.d, objs: L.objs, bld: L.bld, place: p, country: R.countryOf(p.region, terrain), ledger: P.LEDGERS.list.filter(q => q.view === 'city').pop(), L, CM_STREETW: CM.STREETW}); } }
  finally { for (const p of extra){ const i = W.PLACES.indexOf(p); if (i >= 0) W.PLACES.splice(i, 1); } }
  return out; }

/* ------------------------------------------------------------------ the checks on one layout */
function check(S, C, out, seen){
  const {d, view, key} = S, W = d.W, H = d.H, CAT = C.CATALOGUE, at = (x, y) => y*W + x, where = `${key}`;
  const say = (sev, text, fix) => { if (out.length < 400) out.push(F(sev, 'world', `${key}: ${text}`, where, fix)); };
  const taker = new Map(), groundOk = (i, water) => water === 'bank' ? d.tiles[i] === 2 || d.tiles[i] === 1 : water ? d.tiles[i] === 2 : d.tiles[i] === 1 || d.tiles[i] === 4;      // (bank: a crossing's landing or a bridge's stub, half on each, iq-m5-146)
  const take = (i, what) => { const o = taker.get(i); if (o) return o; taker.set(i, what); return null; };
  let things = 0;
  // the 3D things: footprint after the turn, ground, overlaps
  for (const o of S.objs || []){ const e = CAT[o.type]; seen.add(o.type);
    if (!e){ say('error', `"${o.type}" is placed but the catalogue does not know it.`); continue; }
    const [w, h] = C.footOf(o.type, o.v); if (o.w !== w || o.h !== h) say('error', `${o.type} (variant ${o.v}) at ${o.x},${o.y} takes ${o.w}x${o.h} cells, but turned it is ${w}x${h}.`);
    for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++){ if (x < 0 || y < 0 || x >= W || y >= H){ say('error', `${o.type} at ${o.x},${o.y} hangs off the map.`); continue; }
      const i = at(x, y); if (!groundOk(i, e.bank ? 'bank' : e.water) && !(e.wet && d.tiles[i] === 2)) say('error', `${o.type} at ${o.x},${o.y} stands on ${d.tiles[i] === 2 ? 'water' : 'a wall'}.`);      // (a wet thing, a boat afloat or drawn up, a trap sunk or stacked, stands in the water or on the shore, as the sprites do: iq-m5-143)
      const other = take(i, o.type); if (other && !(e.b === 'walk')) say('error', `${o.type} at ${o.x},${o.y} overlaps ${other}.`); }
    things += o.w*o.h; }
  // the sprite things
  for (const p of d.props){ if (p.type === 'gone') continue; const e = CAT[p.type]; seen.add(p.type);
    if (!e){ say('error', `"${p.type}" is placed but the catalogue does not know it.`); continue; }
    const x = Math.floor(p.x), y = Math.floor(p.y), i = at(x, y); if (x < 0 || y < 0 || x >= W || y >= H){ say('error', `${p.type} stands off the map.`); continue; }
    if (!groundOk(i, e.water) && !(e.wet && d.tiles[i] === 2)) say('error', `${p.type} at ${x},${y} stands on ${d.tiles[i] === 2 ? 'water' : d.tiles[i] === 0 ? 'a wall' : 'the wrong ground'}.`);
    if (!e.water && p.x % 1 === .5 && p.y % 1 === .5){ const other = take(i, p.type); if (other && !(CAT[other] && CAT[other].over) && (p.solid || CAT[other] && CAT[other].b === 'solid')) say('error', `${p.type} at ${x},${y} overlaps ${other}.`); }
    if (C.blockOf(p.type) === 'solid' && !p.solid && !p.key && view !== 'scene-dressing') say('warn', `${p.type} at ${x},${y} is solid in the catalogue but does not block.`);
    if (C.blockOf(p.type) !== 'solid' && p.solid && !p.key && !p.chest) say('warn', `${p.type} at ${x},${y} blocks, but the catalogue says it is walked over.`);
    // lights where the catalogue says
    const L = C.lightOf(p.type); if (L != null && p.light == null && !p.unlit) say('warn', `${p.type} at ${x},${y} should give light (${L}) and does not.`);
    if (p.light != null && L == null) say('warn', `${p.type} at ${x},${y} gives light, but the catalogue says it gives none.`);
    things++; }
  // animals walk and live round their homes; none stands still where the walking ones go (iq-m5-034)
  for (const p of d.props) if (CAT[p.type] && CAT[p.type].k === 'walker'){ say('warn', `a ${p.type} stands still at ${Math.floor(p.x)},${Math.floor(p.y)} (animals walk, from their coops and kennels).`); break; }
  // one thing drawn one way: outdoors, the sprites with a 3D model are drawn as the model (src/world/catalogue.js as3d)
  if (view === 'city' || view === 'hall') for (const p of d.props){ const e = CAT[p.type]; if (!e || !e.as3d || p.r3) continue; const i = at(Math.floor(p.x), Math.floor(p.y));
    const outdoor = view === 'city' ? d.sky && d.sky[i] && S.place.kind !== 'camp' && S.place.kind !== 'fair' : d.roomOf[i] >= 0 && /^(court|garden|yard|gate)$/.test(d.rooms[d.roomOf[i]].id); if (outdoor){ say('warn', `${p.type} at ${Math.floor(p.x)},${Math.floor(p.y)} is drawn as a sprite outdoors beside 3D things.`); break; } }
  if (view === 'city' && S.L.market){ const q = S.L.market, inSq = (x, y) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h;
    if ((S.objs || []).some(o => o.type === 'stall' && inSq(o.x, o.y)) && d.props.some(p => /^f_stall/.test(p.type) && inSq(Math.floor(p.x), Math.floor(p.y)))) say('warn', 'the square has sprite stalls beside 3D ones.'); }
  // the 3D things that give light are lit (d.olights), and the street's lamps are on the lamplighters' round
  if (view === 'city'){ const lit = new Set((d.olights || []).map(q => q.o)); for (const o of S.objs || []) if (C.lightSpec(o.type) && !lit.has(o)){ say('warn', `the 3D ${o.type} at ${o.x},${o.y} gives no light.`); break; }
    const round = new Set(S.L.lamps || []); for (const q of d.olights || []) if (q.street && !round.has(q)){ say('warn', `the ${q.type} at ${Math.floor(q.x)},${Math.floor(q.y)} is not on the lamplighters' round.`); break; } }
  // the hall's podiums and trophies
  for (const q of S.stand || []){ const i = at(Math.floor(q.x), Math.floor(q.y)); if (S.keep && S.keep.has(i)) say('error', `a ${q.k || 'podium'} stands on a kept walk or doorway at ${Math.floor(q.x)},${Math.floor(q.y)}.`);
    const other = take(i, q.k || 'podium'); if (other && q.k !== 'chest') say('error', `a ${q.k || 'podium'} at ${Math.floor(q.x)},${Math.floor(q.y)} overlaps ${other}.`); }
  // doors and paths clear
  if (view === 'scene' && d.road) for (const [i, w] of taker){ if (d.road[i] && CAT[w] && CAT[w].b === 'solid') say('error', `${w} blocks the road at ${i % W},${(i / W) | 0}.`); }
  if (view === 'hall' && S.ledger){ for (const q of S.ledger.ledger){ if (q.why === 'structure' || q.k === 'wall') continue; for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (S.keep && S.keep.has(at(x, y))) say('error', `${q.id} stands on a kept walk or doorway at ${x},${y}.`); } }
  if (view === 'hall') for (const o of S.objs || []) if (!o.hung && !(C.CATALOGUE[o.type] && C.CATALOGUE[o.type].b === 'walk')) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) if (S.keep && S.keep.has(at(x, y))) say('error', `the 3D ${o.type} stands on a kept walk at ${x},${y}.`);
  if (view === 'city' && S.bld){ // every closed building can be walked into from the square
    const pass = i => d.tiles[i] === 1 && !d.block[i], R = new Uint8Array(W*H), q = []; const sq = S.L.square, s0 = at(Math.floor(sq[0]), Math.floor(sq[1]));
    let st = pass(s0) ? s0 : -1; for (let i = 0; i < W*H && st < 0; i++) if (S.L.wide[i]) st = i; if (st >= 0){ R[st] = 1; q.push(st); }
    while (q.length){ const i = q.pop(), x = i % W; for (const j of [i + 1, i - 1, i + W, i - W]){ if (j < 0 || j >= W*H || R[j] || Math.abs(j % W - x) > 1 || !pass(j)) continue; R[j] = 1; q.push(j); } }
    let shut = 0; for (const b of S.bld){ if (b.open || !b.cells || !b.cells.length) continue; if (!b.cells.some(([x, y]) => R[at(Math.floor(x), Math.floor(y))])) shut++; }
    if (shut) say('error', `${shut} building${shut > 1 ? 's' : ''} cannot be walked into from the square.`); }
  if (view === 'dungeon') for (const rm of d.rooms){ for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const i = at(x, y); if (!d.block[i]) continue;
      const door = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const xx = x + dx, yy = y + dy; return !(xx >= rm.x && xx < rm.x + rm.w && yy >= rm.y && yy < rm.y + rm.h) && d.tiles[at(xx, yy)] === 1 && d.roomOf[at(xx, yy)] < 0; });
      if (door){ const p = d.props.find(q => Math.floor(q.x) === x && Math.floor(q.y) === y); if (p && !p.key && !p.chest) say('error', `${p.type} blocks a doorway of room ${rm.id} at ${x},${y}.`); } } }
  // nature that fits the country
  // (outdoors only: a potted fern in a bathhouse is not the country's)
  const wet = (x, y) => { for (let yy = y - 3; yy <= y + 3; yy++) for (let xx = x - 3; xx <= x + 3; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H && d.tiles[at(xx, yy)] === 2) return true; return false; };
  if (S.country) for (const q of [...(S.objs || []).map(o => [o.type, o.x, o.y]), ...d.props.map(p => [p.type, Math.floor(p.x), Math.floor(p.y)])]){ const [t, x, y] = q, e = CAT[t]; if (!e || !e.biomes || e.g !== 'nature') continue;
    if (d.sky && !d.sky[at(x, y)]) continue; if (e.biomes.includes(S.country) || (e.aff || []).includes('water') && wet(x, y)) continue;
    say('warn', `${t} grows at ${x},${y}, but it belongs to ${e.biomes.join(', ')}, not ${S.country}.`); break; }
  // density
  let open = 0; for (let i = 0; i < W*H; i++) if (d.tiles[i] === 1) open++;
  const [lo, hi] = VIEW_DENSITY[view] || [0, 1], k = open ? things/open : 0;
  if (k > hi) say('warn', `crowded: things take ${(k*100).toFixed(0)}% of the open ground (at most ${(hi*100).toFixed(0)}%).`);
  if (k < lo && open > 200) say('warn', `bare: things take only ${(k*100).toFixed(1)}% of the open ground (at least ${(lo*100).toFixed(0)}%).`);
  // landmarks never repeated side by side; wall pieces never the same twice running
  const solo = []; for (const o of S.objs || []) if (CAT[o.type] && CAT[o.type].solo) solo.push([o.type, o.x, o.y, o.w, o.h]); for (const p of d.props) if (CAT[p.type] && CAT[p.type].solo) solo.push([p.type, Math.floor(p.x), Math.floor(p.y), 1, 1]);
  for (let a = 0; a < solo.length; a++) for (let b = a + 1; b < solo.length; b++){ const A = solo[a], B = solo[b]; if (A[0] !== B[0]) continue;
    if (A[1] <= B[1] + B[3] && B[1] <= A[1] + A[3] && A[2] <= B[2] + B[4] && B[2] <= A[2] + A[4]) say('warn', `two ${A[0]}s stand side by side at ${A[1]},${A[2]} and ${B[1]},${B[2]}.`); }
  facing(S, C, say);
  if (view === 'city' && S.L && S.L.round) roundMarket(S, C, say);
  if (view === 'city' && S.L && S.L.plan) metroPlan(S, C, say);
  if (view === 'city' && S.L && S.L.street && !S.place.dyn) streetWidths(S, say);
  const deco = new Map(); for (const q of d.deco || []) deco.set(q.c + ',' + q.r + q.face, q.type);
  for (const q of d.deco || []){ if (q.type === 'itorch' || q.run) continue;      /* (a run along the wall: a common room's beam or gallery, iq-m5-269) */ const nb = q.face === 'L' ? (q.c + 1) + ',' + q.r + q.face : q.c + ',' + (q.r + 1) + q.face; if (deco.get(nb) === q.type) say('warn', `the wall piece ${q.type} is hung twice running at ${q.c},${q.r}.`); }
  return {things, open}; }

/* facing (30 Oct, the user: "like for market carts in town, there should be more than 1 direction it faces right?"):
   every directional thing the placer put where it had a context (a square's middle, a street, a wall) faces it as nearly
   as its turns allow (warn), and no market, square, fair or field shows all its directional pieces facing one way (error).
   Read from the placers' ledgers (src/world/place.js), and for a town's square from the square itself as built */
function facing(S, C, say){
  const CAT = C.CATALOGUE, dot = (f, t) => { const L = Math.hypot(t[0], t[1]) || 1; return (C.DIRS[f][0]*t[0] + C.DIRS[f][1]*t[1])/L; };
  const groups = new Map(); let n = 0, off = 0;
  for (const led of [S.ledger, S.ledger3d]){ if (!led) continue;
    for (const q of led.ledger){ if (q.front == null) continue; const e = CAT[q.id]; n++;
      if (q.want){ const f0 = typeof e.front === 'function' ? e.front(C.lookOf(q.v)) : e.front, sq = !e.foot || e.foot[0] === e.foot[1];
        const dirs = e.k === 'model' ? (q.mode !== e.facing || sq ? [0, 1, 2, 3] : [q.front, q.front + 2 & 3]) : e.mirror ? [f0, C.mirrorOf(f0)] : [0, 1, 2, 3];
        const best = Math.max(...dirs.map(f => dot(f, q.want))), got = dot(q.front, q.want);
        if (got < best - 1e-6){ off++; if (off <= 3) say('warn', `${q.id} at ${q.x},${q.y} does not face its context (${typeof q.mode === 'string' ? q.mode : 'a point'}): it could turn to face it.`, 'Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.'); } }
      if (q.ctx && q.ctx.tag && (q.mode === 'centre' || Array.isArray(q.mode))){ if (!groups.has(q.ctx)) groups.set(q.ctx, []); groups.get(q.ctx).push([q.front, q.x + q.w/2, q.y + q.h/2]); } } }
  // a town's square as built: what stands round it (stalls, booths, carts, benches: their facing is the centre), outdoors,
  // whatever placed them
  if (S.view === 'city' && S.L && S.L.market){ const m = S.L.market, W = S.d.W, out = (x, y) => !S.d.sky || S.d.sky[y*W + x], inSq = (x, y) => x >= m.x && x < m.x + m.w && y >= m.y && y < m.y + m.h && out(x, y), L = [];
    const round = id => C.facingOf(id) === 'centre';
    for (const o of S.objs || []) if (round(o.type) && !o.in && inSq(o.x, o.y)) L.push([C.frontOf(o.type, o.v), o.x + o.w/2, o.y + o.h/2]);
    for (const p of S.d.props) if (p.face != null && round(p.type) && inSq(Math.floor(p.x), Math.floor(p.y))) L.push([p.face, p.x, p.y]);
    if (L.length) groups.set({tag: S.place.kind === 'fair' ? 'fairground' : S.place.kind === 'camp' ? 'camp' : 'square (as built)', centre: S.L.square}, L); }
  for (const [ctx, L] of groups){ if (L.length < 3) continue;
    if (L.every(q => q[0] === L[0][0])){ say('error', `the ${ctx.tag}'s ${L.length} pieces with a front all face one way (${['+y', '+x', '-y', '-x'][L[0][0]]}).`, 'Place them within the square (PL.within) so each faces its middle.'); continue; }
    // stood round a middle, more than a quarter turning their backs on it reads as all one way too
    const c = ctx.centre; if (!c) continue; const back = L.filter(([f, x, y]) => dot(f, [c[0] - x, c[1] - y]) < -.1).length;
    if (back*4 > L.length) say('error', `the ${ctx.tag}: ${back} of its ${L.length} stalls, carts and benches turn their backs on its middle.`, 'Place them within the square (PL.within) so each faces its middle.'); }
  return n; }

/* a great city (view/citymap.js METRO, the user, 30 Oct: "the capital or larger cities can be larger than you'd think"):
   each of its quarters has buildings and can be walked to from the market; each of its squares has its centrepiece
   and can be walked onto; the avenues are clear (a cart can drive in from the gate to the market on the wide streets
   alone); its landmarks stand (the capital's palace, cathedral and the park's lake, the port's lighthouse and shipyard,
   the mining town's guildhall and terraces) */
const METRO_WANTS = {capital: ['palace', 'cathedral', 'lake'], port: ['lighthouse', 'shipyard'], mining: ['guildhall']};
function metroPlan(S, C, say){
  const d = S.d, W = d.W, H = d.H, L = S.L, M = L.plan, at = (x, y) => Math.floor(y)*W + Math.floor(x), pass = i => d.tiles[i] === 1 && !d.block[i];
  const flood = (start, ok) => { const R = new Uint8Array(W*H), q = []; if (start >= 0 && ok(start)){ R[start] = 1; q.push(start); }
    while (q.length){ const i = q.pop(), x = i % W; for (const j of [i + 1, i - 1, i + W, i - W]){ if (j < 0 || j >= W*H || R[j] || Math.abs(j % W - x) > 1 || !ok(j)) continue; R[j] = 1; q.push(j); } } return R; };
  const near = (c, R) => { for (let r = 0; r <= 2; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const i = at(c[0] + dx, c[1] + dy); if (i >= 0 && i < W*H && R[i]) return true; } return false; };
  let s0 = at(L.square[0], L.square[1]); if (!pass(s0)) for (const c of L.streets){ const i = at(c[0], c[1]); if (Math.hypot(c[0] - L.square[0], c[1] - L.square[1]) < 14 && pass(i)){ s0 = i; break; } }
  const R = flood(s0, pass);
  const Q = Object.entries(M.quarters || {}); if (Q.length < 3) say('error', `a great city with only ${Q.length} quarters (${Q.map(q => q[0]).join(', ')}): its quarters do not read apart.`, 'view/citymap.js METRO quarterAt');
  for (const [k, q] of Q){ if (q.n < 4) say('warn', `its ${k} quarter has only ${q.n} buildings.`, 'view/citymap.js METRO');
    if (!q.at || !near(q.at, R)) say('error', `its ${k} quarter cannot be walked to from the market.`, 'view/citymap.js METRO'); }
  for (const q of M.squares || []){ const r = q.rect, inR = o => o && o.x >= r.x - 1 && o.x < r.x + r.w + 1 && o.y >= r.y - 1 && o.y < r.y + r.h + 1;
    if (!inR(q.centre)) say('error', `the ${q.label || q.name} has no centrepiece in it.`, 'view/citymap.js dressSquare');
    if (!(q.cells || []).some(c => near(c, R))) say('error', `the ${q.label || q.name} cannot be walked onto from the market.`, 'view/citymap.js METRO'); }
  // the avenues: from the gate to the market on the wide streets alone (where carts go)
  const wide = i => !!L.wide[i], g0 = (() => { const g = L.gate; for (let r = 0; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const i = at(g[0] + dx, g[1] + dy); if (i >= 0 && i < W*H && wide(i)) return i; } return -1; })();
  const RW = flood(g0, wide), m = L.market; let hit = false; if (m) for (let y = m.y - 1; y <= m.y + m.h && !hit; y++) for (let x = m.x - 1; x <= m.x + m.w && !hit; x++){ const i = y*W + x; if (i >= 0 && i < W*H && RW[i]) hit = true; }
  if (!hit) say('error', 'its avenue from the gate to the market is not clear: a cart cannot drive in on the wide streets.', 'view/citymap.js METRO');
  for (const k of METRO_WANTS[S.place.kind] || []) if (!(M.landmarks || []).includes(k)) say('error', `its ${k} was not built.`, 'view/citymap.js METRO');
  if (S.place.kind === 'mining' && !M.terraces) say('error', 'its terraces were not laid.', 'view/citymap.js METRO metroFrame');
  if (M.river && !M.bridges) say('error', 'its river has no bridge.', 'view/citymap.js METRO metroFrame'); }
/* street widths by rank (the user, 30 Oct: "for cities the walkways can be larger, not cramped and small alleyways;
   barely makes sense if you think about it"), in every lasting place: each street cell's open width (the run of open
   ground across it, between buildings, walls and water, taken the narrower way) at least the place's width for its rank
   (view/citymap.js STREETW: main, side, lane; never under two cells); and no one-cell slot left between two buildings,
   which reads as neither a passage nor a yard */
let STREETW_ = null;      // (view/citymap.js STREETW, read with the samples)
function streetWidths(S, say){
  const d = S.d, W = d.W, H = d.H, L = S.L, st = L.street, need = S.place.canals ? [2, 2, 2] : (S.CM_STREETW || STREETW_ || {})[S.place.kind];      // (a town whose streets are water: its walks are two boards' width along the houses)
  const SW = need || [4, 3, 2], want = {3: SW[0], 2: SW[1], 1: Math.max(2, SW[2])}, NAME = {3: 'main street', 2: 'side street', 1: 'lane'};
  const inB = new Uint8Array(W*H); for (const b of L.bld) if (!b.open) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) inB[y*W + x] = 1;
  const open = i => d.tiles[i] === 1 && !inB[i], hr = new Uint16Array(W*H), vr = new Uint16Array(W*H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W;){ if (!open(y*W + x)){ x++; continue; } let e = x; while (e < W && open(y*W + e)) e++; for (let k = x; k < e; k++) hr[y*W + k] = e - x; x = e; }
  for (let x = 0; x < W; x++) for (let y = 0; y < H;){ if (!open(y*W + x)){ y++; continue; } let e = y; while (e < H && open(e*W + x)) e++; for (let k = y; k < e; k++) vr[k*W + x] = e - y; y = e; }
  const bad = {1: [], 2: [], 3: []}, slots = [];
  for (let i = 0; i < W*H; i++){ if (!open(i)) continue; const r = st[i], x = i % W, y = (i / W) | 0, w = Math.min(hr[i], vr[i]);
    if (r >= 1 && r <= 3 && w < want[r]) bad[r].push(`${x},${y} (${w})`);
    if (hr[i] === 1 && vr[i] >= 2 && x > 0 && x < W - 1 && inB[i - 1] && inB[i + 1] || vr[i] === 1 && hr[i] >= 2 && y > 0 && y < H - 1 && inB[i - W] && inB[i + W]) slots.push(`${x},${y}`); }
  for (const r of [3, 2, 1]) if (bad[r].length) say('error', `${bad[r].length} cells of its ${NAME[r]}s are narrower than ${want[r]} cells (${bad[r].slice(0, 4).join(', ')}).`, 'view/citymap.js STREETW: carve the street at its full width, or keep buildings back from it');
  if (slots.length) say('error', `${slots.length} cells of one-cell slots between buildings (${slots.slice(0, 4).join(', ')}): houses share a wall or stand two cells or more apart.`, 'view/citymap.js slotty');
  return {bad: bad[1].length + bad[2].length + bad[3].length, slots: slots.length}; }
/* a round market (view/citymap.js ROUND, the user, 30 Oct: "yes build the round market too"): its centrepiece stands in
   the middle and is in scale with the plaza; every stall, booth and cart on the ring faces the middle; the four streets'
   way in is clear from the rim to the centrepiece; the pieces stand a walk apart, each with room behind its counter for
   its trader; the disc is paved in rings; lamps stand round the rim */
function roundMarket(S, C, say){
  const d = S.d, W = d.W, H = d.H, RL = S.L.round, [X, Y] = RL.c, R = RL.R, at = (x, y) => y*W + x, CAT = C.CATALOGUE;
  const c0 = RL.centre, fw = c0 ? Math.max(c0.w, c0.h) : 0;
  if (!c0 || Math.hypot(c0.x + c0.w/2 - X, c0.y + c0.h/2 - Y) > 1) say('error', 'the round market has no centrepiece in its middle.', 'view/citymap.js roundSquare');
  else if (fw/(2*R) < .25 || fw/(2*R) > .45) say('error', `the round market's ${c0.type} spans ${fw} cells of a plaza ${2*R} across: out of scale (a quarter to nearly half of it).`, 'view/citymap.js ROUND');
  // every piece on the ring faces the middle
  const ring = (S.objs || []).filter(o => o.ring), n = ring.length;
  for (const o of ring){ const f = C.frontOf(o.type, o.v), tx = X - (o.x + o.w/2), ty = Y - (o.y + o.h/2), L = Math.hypot(tx, ty) || 1, dot = (C.DIRS[f][0]*tx + C.DIRS[f][1]*ty)/L;
    if (f == null || dot < .69) say('error', `the round market's ${o.type} at ${o.x},${o.y} does not face the middle (its front ${['+y', '+x', '-y', '-x'][f]}).`, 'Place it within the ring so it turns to the centrepiece (src/world/place.js).'); }
  if (n < 8 || n > 12) say('warn', `the round market has ${n} stalls, booths and carts on its ring (8 to 12 wanted).`, 'view/citymap.js ROUND');
  // a walk's width between them, and room behind each counter for its trader
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++){ const A = ring[a], B = ring[b]; if (A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h) say('error', `the round market's ${A.type} at ${A.x},${A.y} overlaps the ${B.type} at ${B.x},${B.y}.`);
    else if (A.x <= B.x + B.w && B.x <= A.x + A.w && A.y <= B.y + B.h && B.y <= A.y + A.h) say('warn', `the round market's ${A.type} at ${A.x},${A.y} and ${B.type} at ${B.x},${B.y} stand with no walk between them.`); }
  for (const s of RL.stalls){ const i = at(Math.floor(s.back[0]), Math.floor(s.back[1])); if (d.tiles[i] !== 1 || d.block[i]) say('warn', `the trader of the ${s.type} at ${s.x},${s.y} has nowhere to stand behind the counter.`); }
  // never two awnings of one colour side by side round the ring
  const round = RL.stalls.slice().sort((a, b) => a.a - b.a); for (let k = 0; k < round.length && round.length > 1; k++){ const A = round[k], B = round[(k + 1) % round.length]; if (A.g === B.g) say('warn', `the round market's ${A.type} at ${A.x},${A.y} and ${B.type} at ${B.x},${B.y} beside it are the same colour.`, 'view/citymap.js roundSquare pickG'); }
  // the streets come in on the four radii: their width kept clear from beyond the rim to the centrepiece
  const hw = RL.mw/2, shut = new Set();
  for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let t = fw/2 + .6; t < R + 2; t += .5) for (let p = -hw + .5; p < hw; p += 1){
    const x = Math.floor(X + ux*t - uy*p), y = Math.floor(Y + uy*t + ux*p); if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = at(x, y);
    if (d.tiles[i] !== 1 || d.block[i]){ const k = ux + ',' + uy; if (!shut.has(k)){ shut.add(k); say('error', `the round market's way in from the ${uy > 0 ? 'south-west' : uy < 0 ? 'north-east' : ux > 0 ? 'south-east' : 'north-west'} street is blocked at ${x},${y}.`, 'Keep the streets\' radii clear (view/citymap.js roundSquare offWay).'); } } }
  // paved in rings to the rim, the town's cobbles past it; lamps round the rim
  let bad = 0; for (let y = Math.floor(Y - R); y < Y + R; y++) for (let x = Math.floor(X - R); x < X + R; x++){ const qx = Math.max(x, Math.min(X, x + 1)), qy = Math.max(y, Math.min(Y, y + 1)); if (Math.hypot(qx - X, qy - Y) < R - .01 && d.tiles[at(x, y)] === 1 && d.fk[at(x, y)] !== 9) bad++; }
  if (bad) say('error', `${bad} cells of the round market's disc are not paved in its rings.`, 'view/citymap.js (FK.ring)');
  const lamps = (d.olights || []).concat(d.props.filter(p => p.light)).filter(q => Math.abs(Math.hypot(q.x - X, q.y - Y) - R - .5) < 1.6 && CAT[q.type] && CAT[q.type].light && CAT[q.type].light.street).length;
  if (lamps < 6) say('warn', `the round market has ${lamps} lamps round its rim (6 or more wanted).`, 'view/citymap.js roundSquare');
  return n; }

export async function layouts({quick} = {}){
  const out = [], C = await imp('src/world/catalogue.js'), S = await samples(quick), seen = new Set(), stats = {};
  const CM_CACHE = id => { const s = S.find(q => q.view === 'city' && q.place.id === id); return s ? s.L : null; };
  for (const s of S){ const before = out.length; let r; try { r = check(s, C, out, seen); } catch (e){ out.push(F('error', 'police', `World check on ${s.key} failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); continue; }
    (stats[s.view] = stats[s.view] || {n: 0, things: 0, open: 0, bad: 0}); stats[s.view].n++; stats[s.view].things += r.things; stats[s.view].open += r.open; if (out.length > before) stats[s.view].bad++; }
  const PLURAL = {city: 'towns', scene: 'road scenes', dungeon: 'dungeon floors', hall: 'halls'};
  for (const s of S.filter(q => q.view === 'city' && q.L.plan)){ const M = s.L.plan, n = s.L.bld.filter(b => b.spec).length;
    out.push(F('info', 'world', `${s.key}: a great city ${s.d.W} cells across, ${n} buildings in its quarters (${Object.entries(M.quarters).map(([k, q]) => `${k} ${q.n}`).join(', ')}); squares: ${['market'].concat(M.squares.map(q => q.name)).join(', ')}; landmarks: ${M.landmarks.join(', ') || 'none'}${M.river ? `; its river under ${M.bridges} bridges` : ''}${M.suburbs ? `; ${M.suburbs} suburban houses` : ''}${M.terraces ? `; ${M.terraces} terraces` : ''}.`, 'view/citymap.js METRO')); }
  for (const s of S.filter(q => q.view === 'city' && q.L.round)){ const RL = s.L.round; out.push(F('info', 'world', `${s.key}: a round market ${RL.R*2} cells across round its ${RL.centre ? RL.centre.type : 'middle'}${RL.cross ? ' and market cross' : ''}, ${(s.objs || []).filter(o => o.ring).length} stalls, booths and carts on its ring facing in, ${RL.lamps} lamps round the rim.`, 'view/citymap.js ROUND')); }
  out.push(F('info', 'world', `Checked ${Object.entries(stats).map(([v, q]) => `${q.n} ${PLURAL[v] || v} (${(q.things/q.open*100).toFixed(0)}% of the ground taken)`).join(', ')}.`, 'tools/police/world.mjs'));
  // street widths in the lasting places the quick sample leaves out, and the widths chosen
  try { const CM = await imp('src/view/citymap.js'), W = await imp('src/sim/world.js'), done = new Set(S.filter(q => q.view === 'city').map(q => q.place.id));
    for (const p of W.PLACES.filter(q => !q.dyn && !done.has(q.id))){ const L = CM.buildCity(p.id), key = `${p.name} (${p.kind})`;
      streetWidths({d: L.d, L, place: p, CM_STREETW: CM.STREETW}, (sev, text, fix) => out.push(F(sev, 'world', `${key}: ${text}`, 'view/citymap.js', fix))); }
    out.push(F('info', 'world', `Street widths in cells (main, side, lane): ${Object.entries(CM.STREETW).map(([k, w]) => `${k} ${w.join('/')}`).join(', ')}; checked in all ${W.PLACES.filter(q => !q.dyn).length} lasting places.`, 'view/citymap.js STREETW')); }
  catch (e){ out.push(F('error', 'police', `The street-width check failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); }
  // a great city's river runs on the same side of its old town on the realm map as in the town (the user, 30 Oct: the
  // town you walk into is the town you saw on the map): the map's old town (src/world/rules.js oldTownAt, as
  // view/realmmap.js finds it) stands on the bank the town's layout has (towns.js riverSide), the river past its ring
  try { const { TOWNS } = await imp('src/world/towns.js'), R = await imp('src/world/rules.js'), W = await imp('src/sim/world.js'), RL = await imp('src/sim/realm.js');
    const rivers = R.realmRivers(W.RIVERS, R.coastLine(W.COAST), RL.MAP_H), segs = rivers.flatMap(rv => rv.pts.slice(0, -1).map((p, i) => [p[0], p[1], rv.pts[i + 1][0], rv.pts[i + 1][1], R.riverHalfAt(rv, i)]));
    const sd = (x, y, q) => { const dx = q[2] - q[0], dy = q[3] - q[1], l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - q[0])*dx + (y - q[1])*dy)/l2)); return [Math.hypot(x - q[0] - t*dx, y - q[1] - t*dy), q[1] + t*dy]; };
    const wet = (x, y) => segs.some(q => sd(x, y, q)[0] < q[4] + 3) || W.LAKES.some(([lx, ly, rx, ry]) => ((x - lx)/rx)**2 + ((y - ly)/ry)**2 < 1);
    for (const P of W.PLACES.filter(q => !q.dyn && q.kind === 'capital' && TOWNS[q.id] && TOWNS[q.id].river)){ const T = TOWNS[P.id], [cx, cy] = RL.NODES[P.node], Rr = R.REALM_SCALE.city[P.kind], ring = P.kind === 'capital' ? Rr*.34 + 4 : (P.kind === 'capital' ? 22 : 15)*1.1 + 2;
      const L = CM_CACHE(P.id) || (await imp('src/view/citymap.js')).buildCity(P.id), side = L.plan && L.plan.riverSide;
      if (side !== T.riverSide){ out.push(F('error', 'world', `${P.name}: the town has its river on the ${side === 's' ? 'south' : 'north'} of the old town but src/world/towns.js says ${T.riverSide || 'nothing'}.`, 'src/world/towns.js', 'Run node tools/townsummary.mjs.')); continue; }
      const at = R.oldTownAt(cx, cy, Rr, ring, (P.kind === 'capital' ? 22 : 15)*1.1, T.riverSide, segs, wet);
      if (!at){ out.push(F('error', 'world', `${P.name}: the realm map finds no spot for its old town on the ${side === 's' ? 'north' : 'south'} bank, so it would stand across the river from where the town has it.`, 'src/world/rules.js oldTownAt')); continue; }
      let best = null; for (const q of segs){ const [dd, ry] = sd(at[0], at[1], q); if (!best || dd < best[0]) best = [dd, ry, q[4]]; }
      const south = best[1] > at[1]; if (south !== (side === 's')) out.push(F('error', 'world', `${P.name}: on the realm map the river runs ${south ? 'south' : 'north'} of the old town, in the town ${side === 's' ? 'south' : 'north'}.`, 'view/realmmap.js oldTownAt'));
      else if (best[0] - best[2] < ring*.7) out.push(F('error', 'world', `${P.name}: on the realm map the river runs through the old town's ring (${(best[0] - best[2]).toFixed(0)} from its middle).`, 'view/realmmap.js oldTownAt'));
      else out.push(F('info', 'world', `${P.name}: the river runs ${south ? 'south' : 'north'} of the old town on the realm map, as in the town (${best[0].toFixed(0)} from its middle).`, 'view/realmmap.js oldTownAt')); } }
  catch (e){ out.push(F('error', 'police', `The river-side check failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); }
  // every lasting place and the rivers (round 6, 31 Oct: the user's two mismatches, Greywater's Grey and the Sallow at
  // Cinderhold): a river the realm map runs through or past a place is in the town, and a town's river is on the map;
  // laid on the map as the town has it (src/world/rules.js townOnMap), it runs on the same side of the town's middle,
  // along its edge or through it, and the same way (across the town or down it); every street in the town that crosses
  // it crosses on a bridge with a parapet each side
  try { const { TOWNS } = await imp('src/world/towns.js'), R = await imp('src/world/rules.js'), W = await imp('src/sim/world.js'), RL = await imp('src/sim/realm.js'), CM = await imp('src/view/citymap.js');
    const rivers = R.realmRivers(W.RIVERS, R.coastLine(W.COAST), RL.MAP_H), segs = rivers.flatMap(rv => rv.pts.slice(0, -1).map((p, i) => [p[0], p[1], rv.pts[i + 1][0], rv.pts[i + 1][1], R.riverHalfAt(rv, i), rv.name]));
    const near = (x, y) => { let b = null; for (const q of segs){ const dx = q[2] - q[0], dy = q[3] - q[1], l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - q[0])*dx + (y - q[1])*dy)/l2)), px = q[0] + t*dx, py = q[1] + t*dy, d = Math.hypot(x - px, y - py);
      if (!b || d < b.d) b = {d, px, py, w: q[4], dx, dy, name: q[5]}; } return b; };
    const SIDE = {s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0]}, WORD = {s: 'south', n: 'north', e: 'east', w: 'west'};
    for (const P of W.PLACES.filter(q => !q.dyn)){ const T = TOWNS[P.id] || {}, node = RL.NODES[P.node], Rr = R.townR(P, T), m = near(node[0], node[1]), onMap = m && m.d - m.w < Rr*.9, inTown = !!T.river || P.kind === 'stilt';
      if (onMap && !inTown){ out.push(F('error', 'world', `${P.name}: the realm map runs ${m.name} ${m.d < Rr*.4 ? 'through' : 'past'} it, but the town has no river.`, 'src/sim/world.js RIVERS', 'Give the town its river (view/citymap.js TOWN_RIVER) or move the river on the map.')); continue; }
      if (!onMap && inTown){ out.push(F('error', 'world', `${P.name}: the town has a river but the realm map runs none by it.`, 'src/sim/world.js RIVERS')); continue; }
      if (!onMap) continue;
      if (P.kind === 'stilt'){ out.push(F('info', 'world', `${P.name}: a town on stilts over the fen, ${m.name} through it on the map.`, 'view/citymap.js')); continue; }
      const L = CM.buildCity(P.id), BR = L.bridges || [];
      // every crossing a bridge: no street over the river without its parapets
      for (const b of BR){ const sides = b.ax === 'y' ? [b.x - 1, b.x + b.w] : [b.y - 1, b.y + b.h]; let ok = 0;
        for (const a of sides) for (let t = 0; t < b.n; t++){ const x = b.ax === 'y' ? a : b.x + t, y = b.ax === 'y' ? b.y + t : a; if (L.objs.some(o => o.type === 'bridgewall' && o.x === x && o.y === y)) ok++; }
        if (ok < 2*b.n) out.push(F('error', 'world', `${P.name}: the bridge at ${b.x},${b.y} has ${ok} of its ${2*b.n} parapet pieces.`, 'view/citymap.js buildBridges'));
        const want = b.rank >= 3 ? (CM.STREETW[P.kind] || CM.STREETW.town)[0] : b.rank === 2 ? (CM.STREETW[P.kind] || CM.STREETW.town)[1] : (CM.STREETW[P.kind] || CM.STREETW.town)[2], deck = b.ax === 'y' ? b.w : b.h;
        if (deck < want) out.push(F('error', 'world', `${P.name}: a ${['', 'lane', 'side street', 'main street'][b.rank]}'s bridge is ${deck} cells across, narrower than its street (${want}).`, 'view/citymap.js buildBridges')); }
      if (P.kind === 'capital') continue;      // (the capital's old town by its own check above)
      const c = R.townOnMap(P, T, node); if (!c){ out.push(F('error', 'world', `${P.name}: the town's river has no main bridge in src/world/towns.js (riverAt), so the map cannot lay it on its river.`, 'src/world/towns.js', 'Run node tools/townsummary.mjs.')); continue; }
      const q = near(c[0], c[1]), v = [(q.px - c[0])/(q.d || 1), (q.py - c[1])/(q.d || 1)], S0 = SIDE[T.riverSide] || [0, 1], dot = v[0]*S0[0] + v[1]*S0[1], run = Math.abs(q.dx) >= Math.abs(q.dy) ? 'x' : 'y';
      if (T.riverEdge){
        if (dot < .55) out.push(F('error', 'world', `${P.name}: on the realm map ${q.name} runs off the town's ${Object.keys(SIDE).find(k => SIDE[k][0]*v[0] + SIDE[k][1]*v[1] > .7) ? WORD[Object.keys(SIDE).find(k => SIDE[k][0]*v[0] + SIDE[k][1]*v[1] > .7)] : 'corner'}, in the town along its ${WORD[T.riverSide]} edge.`, 'src/sim/world.js RIVERS'));
        else if (q.d - q.w < Rr*.6) out.push(F('error', 'world', `${P.name}: on the realm map ${q.name} runs through the town (${(q.d - q.w).toFixed(0)} from its middle), in the town along its edge.`, 'src/sim/world.js RIVERS'));
        else if (run !== T.riverRun) out.push(F('warn', 'world', `${P.name}: on the realm map ${q.name} runs ${run === 'x' ? 'across' : 'down'} the town's ${WORD[T.riverSide]} side, in the town ${T.riverRun === 'x' ? 'across' : 'down'} it.`, 'src/sim/world.js RIVERS'));
        else out.push(F('info', 'world', `${P.name}: ${q.name} runs along the town's ${WORD[T.riverSide]} edge on the realm map as in the town (${q.d.toFixed(0)} from its middle), under ${BR.length} bridge${BR.length === 1 ? '' : 's'}.`, 'view/realmmap.js townOnMap')); }
      else {
        if (q.d > Rr*.5) out.push(F('error', 'world', `${P.name}: in the town ${q.name} runs through it, on the realm map ${q.d.toFixed(0)} from its middle.`, 'src/sim/world.js RIVERS'));
        else if (dot < .5) out.push(F('error', 'world', `${P.name}: in the town ${q.name} runs ${WORD[T.riverSide]} of the square, not so on the realm map.`, 'src/sim/world.js RIVERS'));
        else if (run !== T.riverRun) out.push(F('error', 'world', `${P.name}: on the realm map ${q.name} runs ${run === 'x' ? 'across' : 'down'} the town, in the town ${T.riverRun === 'x' ? 'across' : 'down'} it.`, 'src/sim/world.js RIVERS'));
        else out.push(F('info', 'world', `${P.name}: ${q.name} runs down through the town ${WORD[T.riverSide]} of its square on the realm map as in the town, under ${BR.length} bridges.`, 'view/realmmap.js townOnMap')); } }
    // the guild's stone bridges on the realm's roads (Treasury II, W4, sim/roads.js) cross out in the country, never
    // inside a town, where the town's own bridges carry its streets
    const RD = await imp('src/sim/roads.js'); let nb = 0;
    for (const st of RD.stretches().values()){ if (!st.river) continue; nb++;
      for (const P of W.PLACES.filter(q => !q.dyn)){ const T = TOWNS[P.id] || {}, node = RL.NODES[P.node], c = R.townOnMap(P, T, node) || node, Rr = R.townR(P, T);
        if (Math.hypot(st.river.x - c[0], st.river.y - c[1]) < Rr*.85) out.push(F('warn', 'world', `The road ${st.id} crosses ${st.river.name} inside ${P.name} on the realm map: the guild's bridge there would stand on the town's own.`, 'src/sim/roads.js stretches')); } }
    out.push(F('info', 'world', `The realm's roads cross its rivers at ${nb} places, every one out in the country, clear of the towns' own bridges.`, 'src/sim/roads.js')); }
  catch (e){ out.push(F('error', 'police', `The map-and-rivers check failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); }
  // the map matches the towns (iq-m5-034): the realm map draws each lasting place from src/world/towns.js, which must
  // still agree with the town's own layout; every district the world names has a place in the town
  try { const { TOWNS } = await imp('src/world/towns.js'), R = await imp('src/world/rules.js');
    for (const s of S.filter(q => q.view === 'city')){ const P = s.place, L = s.L;
      if (!P.dyn){ const now = R.layoutSummary(L), was = TOWNS[P.id] && Object.assign({}, TOWNS[P.id]); if (was) delete was.canBuild; if (!was) out.push(F('warn', 'world', `${s.key} has no summary in src/world/towns.js: the realm map cannot draw it as it is.`, 'tools/townsummary.mjs', 'Run node tools/townsummary.mjs.'));
        else if (JSON.stringify(now) !== JSON.stringify(was)) out.push(F('warn', 'world', `${s.key}: the realm map's summary (src/world/towns.js) no longer matches the town (${Object.keys(now).filter(k => JSON.stringify(now[k]) !== JSON.stringify(was[k])).join(', ')}).`, 'src/world/towns.js', 'Run node tools/townsummary.mjs.')); }
      for (const k of P.districts || []){ const D = L.districts && L.districts[k]; if (!D){ out.push(F('error', 'world', `${s.key}: the district "${k}" has no place in the town, so a happening there has nowhere to happen.`, 'view/citymap.js districts')); continue; }
        const i = Math.floor(D.at[1])*s.d.W + Math.floor(D.at[0]); if (s.d.tiles[i] !== 1 || s.d.block[i]) out.push(F('error', 'world', `${s.key}: the district "${k}" is placed on ground no one can stand on.`, 'view/citymap.js districts')); } } }
  catch (e){ out.push(F('error', 'police', `The map-and-town check failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); }
  // a raided town burns about its square (view/citymap.js scorched, src/world/rules.js scorchedAt)
  try { const CM = await imp('src/view/citymap.js'), g = {clock: 900000, life: {places: {}}, realm: {}};
    for (const s of S.filter(q => q.view === 'city' && /capital|town|port/.test(q.place.kind)).slice(0, 2)){ g.life.places[s.place.id] = {raided: 1e9};
      const M = new CM.CityMap(s.place.id), B = M.scorched(g); if (!B || B.bld.size < 2 || ![...B.objs].some(o => o.type === 'stall' || o.type === 'marketcart')) out.push(F('warn', 'world', `${s.key}: a Cult raid would burn ${B ? B.bld.size : 0} buildings and ${B ? B.objs.size : 0} stalls and carts: too few to read as a raided town.`, 'src/world/rules.js scorchedAt'));
      else out.push(F('info', 'world', `${s.key}: a Cult raid burns ${B.bld.size} buildings and ${B.objs.size} stalls, carts and sheds about its square.`, 'view/citymap.js')); } }
  catch (e){ out.push(F('error', 'police', `The raided-town check failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); }
  LAST.seen = seen; LAST.samples = S;
  return out; }
const LAST = {};

/* ------------------------------------------------------------------ the advisor */
export async function advise({quick} = {}){
  const out = [], C = await imp('src/world/catalogue.js'), CAT = C.CATALOGUE;
  if (!LAST.samples){ await layouts({quick}); }
  const seen = LAST.seen, S = LAST.samples;
  // assets made but never placed (and not kept back on purpose)
  const never = Object.values(CAT).filter(e => !e.unused && !seen.has(e.id) && ['sprite', 'model', 'light'].includes(e.k) && !/^f_(sarc_open|coffin_open|urn_broken|urn_s_broken|dead_looted|crate_broken|cache|cache_open|wagon|scaffold|stall_r|stall_g|stall_y)$/.test(e.id));      // looks after a search, a scene's own props (sim/run.js), the hall's scaffold while a room is built, a fair's flat stall where no 3D one fits
  if (never.length) out.push(F('idea', 'world', `${never.length} catalogued things were never placed in any sampled scene, town, hall or floor: ${never.map(e => e.id).join(', ')}. Give each a home in the rules (where it belongs), or list it as unused on purpose.`, 'src/world/catalogue.js'));
  // thin ground: big stretches of a town's open ground with nothing on or near it
  for (const s of S.filter(q => q.view === 'city')){ const d = s.d, W = d.W, H = d.H, near = new Uint8Array(W*H), mark = (x, y, r) => { for (let yy = Math.max(0, y - r); yy <= Math.min(H - 1, y + r); yy++) for (let xx = Math.max(0, x - r); xx <= Math.min(W - 1, x + r); xx++) near[yy*W + xx] = 1; };
    for (const p of d.props) mark(Math.floor(p.x), Math.floor(p.y), 3); for (const o of s.objs) mark(o.x, o.y, 3 + Math.max(o.w, o.h)); for (const b of s.bld) mark(b.x + (b.w >> 1), b.y + (b.h >> 1), Math.max(b.w, b.h));
    let bare = 0, open = 0; for (let i = 0; i < W*H; i++){ if (d.tiles[i] !== 1 || !d.sky[i]) continue; open++; if (!near[i]) bare++; }
    if (open && bare/open > .12) out.push(F('idea', 'world', `${s.key}: ${(bare/open*100).toFixed(0)}% of its open ground has nothing within three cells (${bare} cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.`, 'src/world/rules.js')); }
  return out; }

/* ------------------------------------------------------------------ the hooks for the Treasury (phase 4) */
/* works: each kind, building and finished, stands in the same place, on ground that takes it, with nothing under it;
   a finished building can be walked into; condition repair; the seasons reach every seasonal thing; the dungeon's 3D */
export async function hooks({quick} = {}){
  const out = [], CM = await imp('src/view/citymap.js'), WK = await imp('src/world/works.js'), C = await imp('src/world/catalogue.js'), R = await imp('src/world/rules.js'), PA = await imp('src/view/propart.js'), WD = await imp('src/sim/world.js');
  const seen = new Set();
  for (const P of WD.PLACES.filter(p => !p.dyn).slice(0, quick ? 3 : 99)){
    // (a new district's buildings are never funded on their own: they come with their city's market or craft hall)
    const DI = (await imp('src/sim/districts.js')).DISTRICTS[P.id] || {}, mine = new Set(Object.values(DI).flat());
    const ws = Object.keys(WK.WORK_KINDS).filter(k => !WK.WORK_KINDS[k].district).map((k, i) => ({id: k + '1', kind: k, start: i, done: false}));
    const A = CM.buildCity(P.id, ws), B = CM.buildCity(P.id, ws.map(w => Object.assign({}, w, {done: true})));
    for (const k of Object.keys(WK.WORK_KINDS).filter(q => !WK.WORK_KINDS[q].district || mine.has(q))){ const a = A.works.find(q => q.work.kind === k), b = B.works.find(q => q.work.kind === k);
      if (!a || !b){ if (!WK.WORK_KINDS[k].ground && !/monument|fountain/.test(k)) out.push(F('info', 'world', `${P.name}: no room for ${WK.WORK_KINDS[k].name.toLowerCase()} (the Treasury should not offer it there).`, 'src/world/works.js')); continue; }
      if (JSON.stringify(a.rect) !== JSON.stringify(b.rect)) out.push(F('error', 'world', `${P.name}: ${k} is built in one place and finished in another (${JSON.stringify(a.rect)} and ${JSON.stringify(b.rect)}).`, 'src/world/works.js planWorks'));
      if (a.site && !WK.WORK_KINDS[k].ground && (!a.spots || !a.spots.length)) out.push(F('warn', 'world', `${P.name}: the ${k} site has nowhere for its builders to stand.`, 'src/world/works.js'));
      if (b.b && !b.b.open && !b.b.out.length) out.push(F('error', 'world', `${P.name}: the finished ${k} has no way in.`, 'src/world/works.js')); }
    for (const L of [A, B]){ const s = {view: 'city', key: `${P.name} with works ${L === A ? 'building' : 'finished'}`, d: L.d, objs: L.objs, bld: L.bld, place: P, country: R.placeCountry(P), L};
      const before = out.length; check(s, C, out, seen); for (let i = before; i < out.length; i++) if (out[i].sev === 'warn' && /bare|crowded/.test(out[i].text)) out.splice(i--, 1); } }
  // condition repair: scorched until rebuilt, then new for a while
  { const g = {clock: 100*75, life: {places: {}}}; R.scorch(g, 'town'); const a = R.placeState(g, 'town', false); g.clock += 10*75; R.repairPlace(g, 'town', 'guild'); const b = R.placeState(g, 'town', false);
    if (!a.scorched || b.scorched || !b.renewed) out.push(F('error', 'world', `Condition repair does not hold: scorched ${a.scorched} then ${b.scorched}, renewed ${b.renewed}.`, 'src/world/rules.js repairPlace')); }
  // the seasons: every seasonal 3D thing has its seasonal looks; sprites wait for theirs
  const waiting = [];
  for (const [id, e] of Object.entries(C.CATALOGUE)){ if (!e.season || e.unused) continue; if (e.k === 'model' && !PA.SEASONAL.has(id)) out.push(F('warn', 'world', `"${id}" is seasonal in the catalogue but has no seasonal look (view/propart.js SEASONAL).`, 'src/view/propart.js'));
    if (e.k === 'sprite') waiting.push(id); }
  if (waiting.length) out.push(F('info', 'world', `Seasons (M6): ${waiting.length} sprite trees wait for seasonal art (${waiting.slice(0, 6).join(', ')}...); the 3D trees, hedges, beds and roofs are ready.`, 'tools/art'));
  // the dungeon's 3D pieces stand where their sprites did, and nothing else moves
  { const DG = await imp('src/sim/dungeon.js'); let n = 0; for (let s = 1; s <= 6; s++){ const d = DG.generateFloor(s*31 + 7, 1, {floors: 3, grade: 3}), L = C.dungeon3d(d.props); n += L.length;
      for (const q of L){ if (!PA.MODELS[q.type]) out.push(F('error', 'world', `The dungeon's 3D piece ${q.type} has no model.`, 'src/world/catalogue.js')); if (!q.from.r3) out.push(F('error', 'world', 'A dungeon piece drawn in 3D is also drawn as a sprite.', 'src/world/catalogue.js dungeon3d')); }
      for (const p of d.props) delete p.r3; }
    out.push(F('info', 'world', `The dungeons' first 3D pieces: ${n} columns and anvils across 6 floors.`, 'src/world/catalogue.js')); }
  return out; }

/* ------------------------------------------------------------------ scale: the realism engine's sense of size (30 Oct) */
// The user (30 Oct): "the realism engine needs to look at scaling of things ... so we get a more realistic sense of
// grandeur." Every 3D model, every variant, measured against src/world/rules.js SCALE in people: its painted height,
// how many cells it spans, and the heights it names (a cart's bed and a stall's counter at the waist, headroom under an
// awning or a roof, a doorway's lintel). Doors on the buildings (view/buildart.js DOOR) are held to DOORWAY; a place's
// centrepiece grows with the place (village well < town cross < port fountain < capital's grand fountain). Outdoors in a
// town nothing is left drawn as an old flat sprite where a 3D one exists for its kind (the user's point 1).
// (depth everywhere, 30 Oct: the towns' trees stand in 3D now, src/world/catalogue.js tree3d; a sapling, a dead and a
// charred tree have no 3D kind)
const FLAT_OK = /^(f_(sapling|charred|deadtree|stump|log|rocks?|rock_snow|rock_moss|reeds|tallgrass|shrooms|bracken|bush|bush_berry|bush_flower|deadbush|fern|weeds|weeds2|flowers|rubble|bucket|bedroll|boat|ship|cookfire|minehead|standard|gold|bones|skulls|web|cityflag|fountain)|boulder|campfire|brazier|a_.*)$/;
export async function scale(){
  const out = [], PA = await imp('src/view/propart.js'), R = await imp('src/world/rules.js'), B = await imp('src/view/buildart.js'), C = await imp('src/world/catalogue.js');
  for (const id of Object.keys(PA.MODELS)){ const bad = new Map();
    for (let v = 0; v < 16; v++){ let md; try { md = PA.MODELS[id](v, 1); } catch (e) { continue; }
      for (const f of R.scaleFaults(id, md)){ const k = f.what; if (!bad.has(k)) bad.set(k, Object.assign({vs: []}, f)); bad.get(k).vs.push(v); } }
    for (const f of bad.values()){
      if (f.what === 'rule') { out.push(F('warn', 'world', `The 3D model "${id}" has no scale rule: nothing says how big it should stand against a person.`, 'src/world/rules.js', 'Add it to SCALE with its height in people.')); continue; }
      const what = {height: 'stands', across: 'spans (cells)', bed: 'has its bed at', counter: 'has its counter at', clear: 'has headroom of', door: 'has its door at', long: 'is long', lie: 'has its mattress at', seat: 'has its seat at', top: 'has its top at'}[f.what];
      out.push(F('error', 'world', `"${id}" (variant${f.vs.length > 1 ? 's' : ''} ${f.vs.slice(0, 6).join(', ')}${f.vs.length > 6 ? '…' : ''}) ${what} ${f.got == null ? 'nothing it reports' : f.got + (f.what === 'across' ? '' : ' people')}; the rule is ${f.want[0]} to ${f.want[1]}${f.what === 'across' ? ' cells' : ''}.`, 'src/view/propart.js', f.got == null ? 'Report it in the model\'s dims.' : 'Rescale the model (or, if the rule is wrong, the rule in src/world/rules.js SCALE).')); } }
  // furniture against a person (iq-m5-055, the user: "the beds' sizes are not proportionate to the size of the persons"):
  // the sprites still drawn as sprites by their height in people, and nothing a person lies on (nor an anvil) left a
  // one-cell sprite: each is drawn as its 3D model (src/world/catalogue.js in3d), and that model held to SCALE
  { const AM = await imp('src/gfx/atlas-meta.js'), META = AM.META;
    for (const [id, [lo, hi]] of Object.entries(R.SPRITE_SCALE || {})){ const m = META[id]; if (!m){ out.push(F('error', 'world', `The furniture sprite "${id}" in SPRITE_SCALE has no art.`, 'src/world/rules.js')); continue; }
      const p = (m[5] - 8)/R.PERSON/(R.WORLD_K || 1); if (p < lo - 1e-6 || p > hi + 1e-6) out.push(F('error', 'world', `The furniture sprite "${id}" stands ${p.toFixed(2)} people tall; the rule is ${lo} to ${hi}.`, 'tools/art', 'Redraw it to a person\'s scale, or draw it as a 3D model.')); }
    for (const id of R.LIE_IN3D || []){ const e = C.entry(id), m = e && e.in3d && e.in3d[0];
      if (!m){ out.push(F('error', 'world', `"${id}" is something a person lies on (or an anvil) but is drawn as a one-cell sprite, too small for a person.`, 'src/world/catalogue.js', 'Give it in3d: its 3D model at a person\'s scale.')); continue; }
      if (!PA.MODELS[m]) out.push(F('error', 'world', `"${id}" is drawn as the 3D model "${m}", which does not exist.`, 'src/view/propart.js'));
      else if (!R.SCALE[m]) out.push(F('error', 'world', `"${id}" is drawn as "${m}", which has no scale rule.`, 'src/world/rules.js'));
      else if (m !== 'anvil' && !(R.SCALE[m].long)) out.push(F('error', 'world', `"${m}" is lain on but its scale rule gives no length (long).`, 'src/world/rules.js')); }
    for (const id of ['f_bunk', 'f_cot', 'f_bedroll', 'f_massage']) if (!(R.LIE_IN3D || []).includes(id)) out.push(F('error', 'world', `"${id}" is lain on but is not in LIE_IN3D.`, 'src/world/rules.js')); }
  for (const [k, v] of Object.entries(B.DOOR || {})){ const p = v/R.PERSON; if (p < R.DOORWAY[0] || p > R.DOORWAY[1] + .1) out.push(F('error', 'world', `Buildings' ${k} doors stand ${p.toFixed(2)} people tall; a doorway is ${R.DOORWAY[0]} to ${R.DOORWAY[1]}.`, 'src/view/buildart.js')); }
  // the centrepiece grows with the place
  const tall = id => { const md = PA.MODELS[id](0, 1); let hz = 0; for (const s of md.solids) hz = Math.max(hz, s.bb[5]); return hz*md.w*md.h; };      // its bulk: height by ground
  const order = ['well', 'cross', 'buttercross', 'fountain', 'fountain_grand'];
  for (let i = 1; i < order.length; i++) if (!(tall(order[i]) > tall(order[i - 1]))) out.push(F('error', 'world', `The square's centrepiece "${order[i]}" is no grander than "${order[i - 1]}", though it stands in a bigger place.`, 'src/view/propart.js'));
  // grandeur by order across places (view/citymap.js METRO, skill law 3): the capital the biggest and its buildings the
  // tallest in the realm (its cathedral's spire over every other temple, its palace over every other castle), a great
  // port and a great mining town bigger than any lesser town
  const CM = await imp('src/view/citymap.js'), W = await imp('src/sim/world.js'), flat = {};
  { const rows = W.PLACES.filter(p => !p.dyn).map(P => { const L = CM.buildCity(P.id), closed = L.bld.filter(b => b.spec), top = svc => Math.max(0, ...closed.filter(b => !svc || b.svc === svc).map(b => B.tallOf(b.spec)));
      return {P, n: closed.length, tall: top(), temple: top('temple'), castle: top('castle'), W: L.d.W}; });
    const cap = rows.find(q => q.P.kind === 'capital'), others = rows.filter(q => q !== cap);
    if (cap){ for (const q of others){ if (q.n >= cap.n) out.push(F('error', 'world', `Grandeur: ${q.P.name} has ${q.n} buildings, as many as the capital (${cap.n}).`, 'view/citymap.js METRO'));
        if (q.tall >= cap.tall) out.push(F('error', 'world', `Grandeur: ${q.P.name}'s tallest building (${q.tall} px) stands as tall as the capital's (${cap.tall} px).`, 'view/buildart.js GRAND'));
        if (q.temple && q.temple >= cap.temple) out.push(F('error', 'world', `Grandeur: ${q.P.name}'s temple (${q.temple} px) stands as tall as the capital's cathedral (${cap.temple} px).`, 'view/buildart.js GRAND'));
        if (q.castle && q.castle >= cap.castle) out.push(F('error', 'world', `Grandeur: ${q.P.name}'s castle (${q.castle} px) stands as tall as the capital's palace (${cap.castle} px).`, 'view/buildart.js GRAND')); }
      const great = rows.filter(q => q.P.kind === 'port' && (q.P.size || 0) >= 4 || q.P.kind === 'mining' && (q.P.size || 0) >= 4), lesser = rows.filter(q => q !== cap && !great.includes(q));
      for (const g of great) for (const q of lesser) if (q.n >= g.n || q.W >= g.W) out.push(F('error', 'world', `Grandeur: ${q.P.name} (${q.W} cells, ${q.n} buildings) is as big as the great city ${g.P.name} (${g.W} cells, ${g.n} buildings).`, 'view/citymap.js METRO'));
      out.push(F('info', 'world', `Grandeur: the capital ${cap.W} cells across with ${cap.n} buildings, its tallest ${cap.tall} px (${(cap.tall/R.PERSON).toFixed(1)} people: the cathedral's spire), its palace ${cap.castle} px; next ${others.sort((a, b) => b.tall - a.tall).slice(0, 2).map(q => `${q.P.name} ${q.tall} px`).join(', ')}.`, 'view/buildart.js GRAND')); } }
  // no old flat sprites outdoors in the towns where a 3D one exists for the kind
  for (const P of W.PLACES.filter(p => !p.dyn && p.kind !== 'camp')){ const L = CM.buildCity(P.id), d = L.d;
    for (const p of d.props){ if (p.r3 || FLAT_OK.test(p.type)) continue; const i = Math.floor(p.y)*d.W + Math.floor(p.x); if (!d.sky || !d.sky[i]) continue; const e = C.CATALOGUE[p.type]; if (e && (e.g === 'nature' || e.g === 'animal' || e.g === 'water' || e.g === 'light')) continue; (flat[p.type] = flat[p.type] || new Set()).add(P.id); } }
  for (const [t, ps] of Object.entries(flat)) out.push(F('warn', 'world', `"${t}" still stands outdoors as an old flat sprite in ${[...ps].slice(0, 4).join(', ')}${ps.size > 4 ? '…' : ''}.`, 'src/world/catalogue.js', 'Draw it in 3D outdoors (as3d) or add it to the realism check\'s FLAT_OK with why.'));
  return out; }
/* ------------------------------------------------------------------ the realm map's scale (30 Oct) */
/* The user, 30 Oct: "the realism engine needs to look at scaling of things, like a boat vs the river it's travelling
   on ... a more realistic sense of grandeur". The realm map draws its craft, carts, people and houses from one table
   (src/world/rules.js REALM_SCALE); this holds every rule in SCALE_RULES to that table and to the map as laid out: each
   riverboat inside its river all along its run, each rowing boat at its landing, each ferry's raft and rope, ships far
   bigger than boats and houses, people lower than the houses they pass, carts narrower than the road and the bridge.
   It also makes sure the art and the map still take their sizes from the table rather than numbers of their own. */
export async function realmScale(){
  const out = [], R = await imp('src/world/rules.js'), W = await imp('src/sim/world.js'), RL = await imp('src/sim/realm.js'), T = R.REALM_SCALE, at = 'src/world/rules.js';
  const bad = (rule, text, where = at) => out.push(F('error', 'world', `Scale (${R.SCALE_RULES[rule]}): ${text}`, where));
  const coastAt = R.coastLine(W.COAST), rivers = R.realmRivers(W.RIVERS, coastAt, RL.MAP_H), half = (rv, i) => R.riverHalfAt(rv, i);
  let runs = 0, landings = 0, ferries = 0;
  for (const rv of rivers){ const marks = [];
    for (const id of rv.landings || []){ const nd = RL.NODES[id]; if (!nd) continue; let best = null;
      for (let i = 0; i + 1 < rv.pts.length; i++){ const [x1, y1] = rv.pts[i], [x2, y2] = rv.pts[i + 1], dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((nd[0] - x1)*dx + (nd[1] - y1)*dy)/l2)), d = Math.hypot(nd[0] - x1 - dx*t, nd[1] - y1 - dy*t);
        if (!best || d < best.d) best = {d, i, t}; }
      marks.push({id, i: best.i, t: best.t}); const w = half(rv, best.i), len = Math.round(w*.7 + 4), bt = Math.max(4.6, len*.6), near = w + 2 - (bt - T.rowboat.len/2), far = bt + T.rowboat.len/2 - (w + 2);      // the jetty and its boat (view/realmmap.js World)
      landings++; if (near > w || far > w) bad('rowInRiver', `the rowing boat at ${id} on ${rv.name} reaches ${Math.max(near, far).toFixed(1)} from mid-stream, past the bank at ${w.toFixed(1)}.`, 'src/view/realmmap.js');
      if (len - 2 > 2*w) bad('rowInRiver', `the landing stage at ${id} on ${rv.name} runs right across the river.`, 'src/view/realmmap.js'); }
    marks.sort((a, b) => a.i + a.t - b.i - b.t);
    for (let k = 0; k + 1 < marks.length; k++){ const a = marks[k], b = marks[k + 1], side = half(rv, a.i)*.35; runs++;
      for (let i = a.i; i <= b.i; i++){ const w = half(rv, i);
        if (side + T.riverboat.beam/2 > w - .3){ bad('boatInRiver', `a riverboat from ${a.id} to ${b.id} on ${rv.name} sails ${side.toFixed(1)} off mid-stream with a beam of ${T.riverboat.beam}, beyond the water (half width ${w.toFixed(1)}) at its point ${i}.`); break; }
        if (T.riverboat.beam > w){ bad('boatBeam', `the riverboat's beam ${T.riverboat.beam} is more than half of ${rv.name}'s width ${(2*w).toFixed(1)} at its point ${i}.`); break; } } } }
  // the ferries: where a road crosses a river broader than REALM_SCALE.ferryAt
  // (the map's own crossings, src/world/crossings.js, iq-m5-067b: each ferry's rope between its slipways on the two banks)
  { const C = await imp('src/world/crossings.js'); for (const fe of C.mapCrossings().filter(q => q.k === 'ferry')){ ferries++;
      if (T.raft.beam > fe.w) bad('raftInRiver', `the ferry raft on ${fe.road} (beam ${T.raft.beam}) is wider than half the river there (${fe.w}).`);
      if (fe.len < 2*fe.w) bad('raftInRiver', `the ferry's rope on ${fe.road} does not span the river.`); } }
  // the table against itself
  if (T.carrack.len < 2*T.riverboat.len || T.cog.len <= T.riverboat.len || T.riverboat.len < 2*T.rowboat.len) bad('shipOverBoat', `rowing boat ${T.rowboat.len}, riverboat ${T.riverboat.len}, cog ${T.cog.len}, carrack ${T.carrack.len}.`);
  if (T.carrack.len <= T.house.foot[1]) bad('shipOverHouse', `the carrack (${T.carrack.len}) is no longer than a house (${T.house.foot[1]}).`);
  { const Lm = T.landmark || {}, order = [['spire', 'the capital\'s spire'], ['palace', 'its palace'], ['lighthouse', 'the port\'s lighthouse'], ['guildhall', 'the mining guilds\' hall']];
    for (let i = 1; i < order.length; i++) if (!(Lm[order[i - 1][0]] > Lm[order[i][0]])) bad('landmarks', `${order[i - 1][1]} (${Lm[order[i - 1][0]]}) does not stand over ${order[i][1]} (${Lm[order[i][0]]}).`);
    if (!(Lm.guildhall > T.house.wall[1] + T.house.roof[1])) bad('landmarks', `the least landmark (${Lm.guildhall}) does not stand over the tallest house (${T.house.wall[1] + T.house.roof[1]}).`); }
  if (T.person.h >= T.house.wall[0] + T.house.roof[0]) bad('personHouse', `a person stands ${T.person.h} high, the smallest house's ridge ${T.house.wall[0] + T.house.roof[0]}.`);
  if (!(T.horse.h > T.person.h && T.horse.h < T.person.h*1.5)) bad('horsePerson', `a horse ${T.horse.h} against a person ${T.person.h}.`);
  for (const k of ['wagon', 'coach']){ if (T[k].beam >= 2*T.road.half) bad('cartRoad', `the ${k} (beam ${T[k].beam}) is as wide as the road (${2*T.road.half}).`); if (T[k].beam > T.bridge.deck) bad('cartBridge', `the ${k} (beam ${T[k].beam}) is wider than a bridge's deck (${T.bridge.deck}).`); }
  // the art and the map draw from the table (not numbers of their own)
  const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), art = src('src/view/realmart.js'), map = src('src/view/realmmap.js'), cross = src('src/world/crossings.js');      // (the crossings are laid in src/world/crossings.js since iq-m5-067b)
  for (const [txt, f, what] of [[/REALM_SCALE\[kind\]/, art, 'the craft (vessel)'], [/REALM_SCALE\.coach/, art, 'the coach'], [/REALM_SCALE\.wagon/, art, 'the wagon'], [/REALM_SCALE\.bridge/, art, 'the bridge'], [/REALM_SCALE\.landmark/, art, 'the great cities\' landmarks'],
    [/REALM_SCALE\.road/, map, 'the roads'], [/REALM_SCALE\.house/, map, 'the towns\' houses'], [/riverHalf/, map, 'the rivers'], [/REALM_SCALE\.ferryAt/, cross, 'the ferries']])
    if (!txt.test(f)) out.push(F('error', 'world', `Scale: ${what} no longer take${/s$/.test(what) ? '' : 's'} its size from REALM_SCALE (src/world/rules.js), so the realism engine cannot hold it to the rules.`, f === art ? 'src/view/realmart.js' : 'src/view/realmmap.js'));
  if (/A\.(ship|riverboat|boat|raft)\(/.test(map)) out.push(F('error', 'world', 'Scale: the realm map still draws an old side-on craft (A.ship/riverboat/boat/raft), not turned and sized by A.vessel.', 'src/view/realmmap.js'));
  out.push(F('info', 'world', `Realm scale: ${runs} riverboat runs, ${landings} landings and ${ferries} ferries held to their rivers; craft rowing boat ${T.rowboat.len} < riverboat ${T.riverboat.len} < cog ${T.cog.len} < carrack ${T.carrack.len}; a person ${T.person.h} high under a ridge of ${T.house.wall[0] + T.house.roof[0]} or more.`, at));
  return out; }

/* ------------------------------------------------------------------ places grow (src/world/grow.js, 30 Oct) */
// The user (30 Oct): "expand where needed of the cities or towns if more space is required"; and: "if it's a service
// that heroes interact with then it can be closer to where most of the things are, but not built right at the
// outskirts." Each lasting place built with every building heroes use that the Treasury can raise there (market and
// craft halls with their district buildings, a chapel, a chapter house), all finished: each stands in the core (near a
// square, inside the old town) unless the core truly had no plot (reason 'outskirts'); every house bought for one is
// rehoused in the grown quarter (or the reason 'nogrow' says why no edge could take one); the quarter joins the streets,
// keeps the widths, stands on dry ground (the works each place is offered, sim/works.js fits), and the realm map can draw it clear of rivers, roads and other places; a
// grown town replays the same; and (round 8) no neighbour's yard is left against a new building's wall.
export async function growth({quick} = {}){
  const out = [], CM = await imp('src/view/citymap.js'), WK = await imp('src/world/works.js'), GR = await imp('src/world/grow.js'), R = await imp('src/world/rules.js'), WD = await imp('src/sim/world.js'), CH = await imp('src/sim/chapter.js'), SW = await imp('src/sim/works.js');
  const USE = Object.keys(WK.WORK_KINDS).filter(k => WK.WORK_KINDS[k].use && !WK.WORK_KINDS[k].district && k !== 'chapterhouse');
  const list = WD.PLACES.filter(p => !p.dyn && (!quick || /capital|port|mining|hold/.test(p.kind) || p.id === 'town'));
  let grew = 0, central = 0;
  for (const P of list){
    const kinds = USE.filter(k => SW.fits(P, k)).concat(CH.CHAPTER_KINDS.has(P.kind) ? ['chapterhouse'] : []), ws = kinds.map((k, i) => ({id: k === 'chapterhouse' ? 'chapter' : k + '1', kind: k, start: i, done: true}));
    const A = CM.buildCity(P.id), L = CM.buildCity(P.id, ws), G = L.grow, d = L.d, SWk = CM.STREETW[P.kind] || CM.STREETW.town;
    // the core: within GROW.core of a square's middle, inside the old town
    const sq = [L.square].concat(L.plan ? L.plan.squares.map(q => [q.rect.x + q.rect.w/2, q.rect.y + q.rect.h/2]) : []), C0 = GR.coreOf(P.kind, sq, L.inner);
    for (const w of L.works){ const K = WK.WORK_KINDS[w.work.kind]; if (!K || !K.use || !w.rect) continue; const cx = w.rect.x + w.rect.w/2, cy = w.rect.y + w.rect.h/2, dist = Math.min(...sq.map(([x, y]) => Math.hypot(cx - x, cy - y)));
      const inside = dist <= C0.R && cx >= C0.box[0] && cy >= C0.box[1] && cx <= C0.box[2] && cy <= C0.box[3];
      if (inside){ central++; continue; }
      if (w.grown && w.why && R.REASONS[w.why]) out.push(F('warn', 'world', `${P.name}: ${K.name.toLowerCase()} stands in the grown quarter (${dist.toFixed(0)} cells from a square): the core had no plot for it, free or bought (reason "${w.why}").`, 'src/world/works.js placeWork', 'Give the core more room (src/world/grow.js GROW.core) or a smaller footprint.'));
      else out.push(F('error', 'world', `${P.name}: ${K.name.toLowerCase()}, a building heroes use, stands ${dist.toFixed(0)} cells from the nearest square, outside the core (${C0.R}), with no reason.`, 'src/world/works.js placeWork')); }
    // a neighbour's yard moved back from the new building (round 8, r8_yard): nothing of a household's yard (a shed, a
    // privy, washing, a fence) in the cells against the wall of a building heroes use; anything cleared has its reason
    for (const w of L.works){ const K = WK.WORK_KINDS[w.work.kind]; if (!K || !K.use || !w.rect) continue;
      const n = WK.neighbourYard({objs: d.objs, props: d.props, bld: L.bld, street: L.street, W: d.W, yards: L.yards}, w.rect);
      if (n.length) out.push(F('error', 'world', `${P.name}: ${n.length} thing${n.length === 1 ? '' : 's'} of a neighbour's yard (${[...new Set(n.map(q => q.item.type))].join(', ')}) against the wall of the ${K.name.toLowerCase()}.`, 'src/world/works.js tidyNeighbours', 'Move it back to the far side of its own yard, or clear it with the reason yardback.')); }
    for (const c of L.cleared || []) if (!R.REASONS[c.why]) out.push(F('error', 'world', `${P.name}: ${c.id} cleared with a reason the rules do not know ("${c.why}").`, 'src/world/rules.js REASONS'));
    // nobody is pulled down without a new home
    const homes = b => b.filter(q => q.svc === 'home').length, lost = homes(A.bld) - (homes(L.bld) - (G ? G.homes : 0));
    if (lost > 0 && !G) out.push(F('error', 'world', `${P.name}: ${lost} house${lost === 1 ? '' : 's'} pulled down for the guild's works and nowhere grown to rehouse ${lost === 1 ? 'it' : 'them'}.`, 'view/citymap.js growTown'));
    if (!G) continue;
    if (G.reason){ if (!R.REASONS[G.reason]) out.push(F('error', 'world', `${P.name}: the place could not grow, with a reason the rules do not know ("${G.reason}").`, 'src/world/rules.js REASONS'));
      else out.push(F('warn', 'world', `${P.name}: ${G.razed} house${G.razed === 1 ? '' : 's'} pulled down with no quarter to rehouse them: ${G.why}.`, 'view/citymap.js growTown')); continue; }
    grew++;
    if (G.rehoused < G.razed) out.push(F('error', 'world', `${P.name}: ${G.razed} households moved out of the core, only ${G.rehoused} rehoused in the new quarter.`, 'view/citymap.js growTown'));
    if (lost !== G.razed) out.push(F('error', 'world', `${P.name}: the town counts ${G.razed} houses bought, the layout lost ${lost}.`, 'src/world/works.js razeHomes'));
    // the quarter's streets: the main street at the side streets' width, the lanes at the lanes', all still streets
    const run = (Rr, horiz) => { let min = 1e9; for (let t = 0; t < (horiz ? Rr.w : Rr.h); t++){ let n = 0; for (let k = 0; k < (horiz ? Rr.h : Rr.w); k++){ const x = horiz ? Rr.x + t : Rr.x + k, y = horiz ? Rr.y + k : Rr.y + t; if (L.street[y*d.W + x] && d.tiles[y*d.W + x] === 1) n++; } min = Math.min(min, n); } return min; };
    const across = Rr => Math.min(Rr.w, Rr.h), along = Rr => Rr.w >= Rr.h;
    if (run(G.main, along(G.main)) < SWk[1]) out.push(F('error', 'world', `${P.name}: the new quarter's main street is ${run(G.main, along(G.main))} cells across in places, under a side street's ${SWk[1]}.`, 'view/citymap.js growTown'));
    for (const ln of G.lanes) if (run(ln, along(ln)) < SWk[2]) out.push(F('error', 'world', `${P.name}: a lane in the new quarter is ${run(ln, along(ln))} cells across in places, under a lane's ${SWk[2]}.`, 'view/citymap.js growTown'));
    // joined to the old streets: everything in it reachable from the square
    const pass = i => d.tiles[i] === 1 && !d.block[i], R0 = new Uint8Array(d.W*d.H), st = []; { const [x, y] = L.streets.reduce((b, c) => Math.hypot(c[0] - L.square[0], c[1] - L.square[1]) < Math.hypot(b[0] - L.square[0], b[1] - L.square[1]) ? c : b); const i = Math.floor(y)*d.W + Math.floor(x); R0[i] = 1; st.push(i); }
    while (st.length){ const i = st.pop(), x = i % d.W; for (const j of [i - 1, i + 1, i - d.W, i + d.W]){ if (j < 0 || j >= d.W*d.H || R0[j] || ((j === i - 1 && x === 0) || (j === i + 1 && x === d.W - 1)) || !pass(j)) continue; R0[j] = 1; st.push(j); } }
    const mainCells = []; for (let y = G.main.y; y < G.main.y + G.main.h; y++) for (let x = G.main.x; x < G.main.x + G.main.w; x++) if (pass(y*d.W + x)) mainCells.push(y*d.W + x);
    if (!mainCells.some(i => R0[i])) out.push(F('error', 'world', `${P.name}: the new quarter's main street cannot be reached from the square: it does not join the old streets.`, 'view/citymap.js growTown'));
    const shut = L.bld.filter(b => b.grown && !b.open && !(b.out || []).some(([x, y]) => R0[Math.floor(y)*d.W + Math.floor(x)]));
    if (shut.length) out.push(F('error', 'world', `${P.name}: ${shut.length} of the new quarter's buildings cannot be reached from the square.`, 'view/citymap.js growTown'));
    // on dry ground: no river or sea inside the quarter
    let wet = 0; for (let y = G.rect.y; y < G.rect.y + G.rect.h; y++) for (let x = G.rect.x; x < G.rect.x + G.rect.w; x++) if (d.tiles[y*d.W + x] === 2) wet++;
    if (wet) out.push(F('error', 'world', `${P.name}: the new quarter takes in ${wet} cells of water (a river or the sea).`, 'view/citymap.js growTown'));
    // the realm map can draw it: dry, clear of the roads and of every other place
    const Q = GR.quarterOnMap(P, G);
    if (!Q || !Q.ok) out.push(F('error', 'world', `${P.name}: the realm map cannot draw the new quarter on the ${G.side} side: ${Q ? Q.why : 'no map point'}.`, 'src/world/grow.js quarterOnMap'));
    else { for (const [x, y, w, h] of Q.houses){ if (GR.mapRoad(x + w/2, y + h/2, 0) || GR.mapWet(x + w/2, y + h/2, 0)) { out.push(F('error', 'world', `${P.name}: a house of the new quarter stands on a road or in water on the realm map.`, 'src/world/grow.js quarterOnMap')); break; } } }
    // it replays the same
    const L2 = CM.buildCity(P.id, ws); if (JSON.stringify(L2.grow) !== JSON.stringify(G)) out.push(F('error', 'world', `${P.name}: built twice with the same works, the town grows differently.`, 'view/citymap.js growTown'));
    const WORD = {s: 'south', n: 'north', e: 'east', w: 'west'};
    out.push(F('info', 'world', `${P.name}: grows a quarter on its ${WORD[G.side]} side (${G.D} cells): ${G.homes} houses, ${G.rehoused} of them for the households whose houses were bought for the guild's works in the core${G.out.length ? `; in it, for want of a central plot: ${G.out.map(q => q.kind).join(', ')}` : ''}${Q && Q.ok ? `; ${Q.houses.length} houses on the realm map` : ''}.`, 'view/citymap.js growTown')); }
  out.push(F('info', 'world', `Places grow: ${list.length} places built with every building heroes use; ${central} of those buildings in their place's core; ${grew} places grew a quarter to rehouse households.`, 'src/world/grow.js'));
  return out; }

/* ------------------------------------------------------------------ iq-m5-076b: offers kept, rain kept outside, lodging */
/* the works each lasting place was offered (iq-m5-075's offers, with what 076's roomier buildings added: Millbrook a
   market hall, Ashby a craft hall). When buildings grow the place grows (the World Builder's standing rule): no place may
   lose an offer. Add to this list when a place gains one; never take one off without the user's word */
export const OFFERS_BASE = {
  town: 'well fountain monument watchtower chapel chapterhouse paving roof gatehouse markethall crafthall rebuild',
  highmoor: 'well fountain monument watchtower chapel chapterhouse paving roof markethall crafthall rebuild',
  saltmere: 'well fountain monument watchtower chapel chapterhouse paving roof markethall crafthall rebuild',
  cinderhold: 'well fountain monument watchtower chapel chapterhouse paving roof markethall crafthall rebuild',
  hrimgard: 'well fountain monument watchtower chapel chapterhouse paving roof markethall crafthall rebuild',
  reedmarsh: 'well fountain monument watchtower chapel paving roof gatehouse rebuild',
  millbrook: 'well fountain monument watchtower chapel chapterhouse paving gatehouse markethall rebuild',
  thornby: 'well fountain monument watchtower chapel chapterhouse paving gatehouse markethall rebuild',
  fenwick: 'well fountain monument watchtower chapel chapterhouse paving gatehouse markethall crafthall rebuild',
  ashby: 'well fountain monument watchtower chapel chapterhouse paving gatehouse markethall crafthall rebuild',
  coldwater: 'well fountain monument watchtower chapel chapterhouse paving gatehouse markethall crafthall rebuild',
  gullhaven: 'well fountain monument watchtower chapel chapterhouse paving gatehouse markethall crafthall rebuild'};
export async function keep76b(){
  const out = [];
  // no place loses a work offer when its buildings grow
  try { const { TOWNS } = await imp('src/world/towns.js'); let n = 0;
    for (const [id, want] of Object.entries(OFFERS_BASE)){ const has = new Set((TOWNS[id] || {}).canBuild || []), lost = want.split(' ').filter(k => !has.has(k)); n++;
      if (lost.length) out.push(F('error', 'world', `${id} is no longer offered ${lost.join(', ')} (src/world/towns.js canBuild): when buildings grow the place must grow too, never lose a work.`, 'view/citymap.js SIZE, PLACE_SIZE', 'Grow the place (PLACE_SIZE) and rerun node tools/townsummary.mjs.')); }
    out.push(F('info', 'world', `Every one of the ${n} lasting places keeps every work it was offered.`, 'src/world/towns.js')); }
  catch (e){ out.push(F('error', 'police', `The work-offers check failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); }
  // never rain indoors: a storm's drops over open inns and taverns, drawn by the real drawSky onto a canvas that only
  // records, are never seen over an open building's inside
  try { const CM = await imp('src/view/citymap.js'), WX = await imp('src/view/weather.js'), { T } = await imp('src/sim/dungeon.js');
    let bad = 0, drawn = 0, rooms = 0;
    for (const id of ['town', 'saltmere']){ const L = CM.buildCity(id), d = L.d;
      const inside = (c, r) => c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[r*d.W + c] === T.FLOOR && !d.sky[r*d.W + c];
      for (const b of L.bld.filter(q => q.pub).slice(0, 3)){ rooms++; const cx = b.x + b.w/2, cy = b.y + b.h/2, ox = 200 - (cx - cy)*16, oy = 300 - (cx + cy)*8;
        const S = (x, y) => [(x - y)*16 + ox, (x + y)*8 + oy], cells = [];
        for (let r = Math.floor(cy) - 18; r < cy + 18; r++) for (let c = Math.floor(cx) - 18; c < cx + 18; c++){ if (c < 0 || r < 0 || c >= d.W || r >= d.H) continue; const [x, y] = S(c, r); cells.push([c, r, x, y]); }
        const open = (c, r) => d.tiles[r*d.W + c] !== T.VOID && d.sky[r*d.W + c], indoor = (px, py) => WX.skyIndoor(px, py, ox, oy, inside);
        let style = ''; const g = new Proxy({}, {get: (o, k) => k === 'fillRect' ? (x, y, w, h) => { if (w === 1 && h === 1 && /180,200,236/.test(style)){ drawn++; if (indoor(x + .5, y + .5)) bad++; } } : k in o ? o[k] : () => {}, set: (o, k, v) => { if (k === 'fillStyle') style = String(v); o[k] = v; return true; }});
        for (let f = 0; f < 90; f++) WX.drawSky(g, {}, {k: 'storm', sev: 3}, cells, open, S, 1000 + f*.05 + rooms*100, 400, 600, indoor); } }
    const src = fs.readFileSync(path.join(ROOT, 'src/view/world.js'), 'utf8'); if (!/drawSky\([^\n]*skyIndoor\(/.test(src)) bad += 1e6;      // and the renderer gives drawSky the inside of open buildings
    if (bad) out.push(F('error', 'world', `Rain is drawn over the inside of an open inn or tavern in a storm (${bad} of ${drawn} drop pixels): "never rain indoors".`, 'view/weather.js drawSky, skyIndoor'));
    else if (!drawn) out.push(F('error', 'police', 'The rain-indoors check drew no rain at all.', 'tools/police/world.mjs keep76b'));
    else out.push(F('info', 'world', `A storm over ${rooms} open inns and taverns: ${drawn} drop pixels drawn, none over a room's inside.`, 'view/weather.js')); }
  catch (e){ out.push(F('error', 'police', `The rain-indoors check failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); }
  // the heroes choose where they lodge: a place with an inn and a tavern has rooms upstairs at both, and the founders lean
  // by temperament (Brynja to the tavern, Odrin and Wren to the inn); a tie by the seeded coin, the same each time
  try { const CM = await imp('src/view/citymap.js'), W = await imp('src/sim/world.js'), { PERSONA } = await imp('src/sim/people.js'); let both = 0;
    for (const P of [...new Map(W.PLACES.filter(q => !q.dyn).concat(W.NORTH_PLACES).map(q => [q.id, q])).values()]){ const L = CM.buildCity(P.id), up = s => L.bld.filter(b => b.svc === s && b.pub && b.pub.stair);
      if (L.bld.some(b => b.svc === 'tavern') && L.bld.some(b => b.svc === 'inn')){ both++; if (!up('inn').length || !up('tavern').length) out.push(F('error', 'world', `${P.id}: an inn and a tavern, but ${up('inn').length ? 'the tavern' : 'the inn'} has no stair to rooms upstairs, so a hero cannot lodge there.`, 'view/citymap.js commonRoom')); } }
    const ch = n => CM.lodgeChoice({traits: PERSONA[n].traits, cls: ''}, n, 'town', 1);
    if (ch('Brynja') !== 'tavern' || ch('Odrin') !== 'inn' || ch('Wren') !== 'inn') out.push(F('error', 'world', `Lodging by temperament is off: Brynja ${ch('Brynja')}, Odrin ${ch('Odrin')}, Wren ${ch('Wren')}.`, 'view/citymap.js lodgeChoice'));
    const coin = () => [1, 2, 3, 4, 5, 6, 7, 8].map(s => CM.lodgeChoice({traits: ['curious']}, 'Tam', 'town', s)).join(), tie = coin();
    if (tie !== coin() || !/inn/.test(tie) || !/tavern/.test(tie)) out.push(F('error', 'world', 'A tie in lodging is not a seeded coin (the same each time, both ways over stays).', 'view/citymap.js lodgeChoice'));
    out.push(F('info', 'world', `${both} lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.`, 'view/citymap.js lodgeFor')); }
  catch (e){ out.push(F('error', 'police', `The lodging check failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); }
  return out; }

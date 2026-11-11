/* A dungeon's rooms dressed by its kind, view only (iq-m5-193, the lushness and realism pass; World design 27 Oct, dungeons
   logical and built). The sim's own dressing (sim/dungeon.js DRESS_BY, a grand floor's set pieces) is a piece or two a
   room; the rooms read bare between them. Here the view adds what a place of that kind gathers along its walls and in
   its corners: rubble and fallen stones at the walls' feet, bones and a skull or two in the crypts, damp and puddles in
   the sewers and the drowned places, roots, moss and mushrooms in caves, dens and fey halls, a mine's timber, ore and a
   cart, a fort's broken crates and casks, ash in the forges and the Cult's crypts, rime in the frost vaults.
   Never what the sim reads: the floor (`d`) is left untouched; the dressing is kept beside it (a WeakMap by floor),
   seeded by the floor's seed and the cell, so it is the same every time the floor is drawn and on a replay. Flat things
   are painted into the floor's baked chunks with its decals (no cost a frame); the few standing pieces (a broken crate,
   a cask, an ore cart) are drawn with the props, only against a back wall (a corner first), where nobody fights or walks through.
   Kept clear: doorways and the cells inside them, stairs, gates and seals, traps, puzzles and their devices, chasms and
   bridges, a dais, keys, chests and a puzzle's devices with a cell round them, loot, and every prop's own cell (a standing
   piece keeps a cell from every prop). */
const T = {VOID: 0, FLOOR: 1};
export const DUNDRESS = {on: true, wall: .6, corner: .8, open: .1, standing: .7};
/* what each kind gathers: flat at the walls' feet (wall), in the open floor now and then (open), standing in a back corner */
const KINDS = {
  crypt:  {wall: [['d_rubble', 3], ['f_rubble', 2], ['d_bones', 3], ['f_bones', 2], ['d_crack', 2], ['d_moss', 1], ['d_stain', 1]], open: [['d_crack', 3], ['d_stain', 2], ['d_bones', 1]], stand: [['f_skulls', 2], ['f_crate_broken', 1]]},
  cult:   {wall: [['d_ash', 4], ['f_bones', 2], ['d_stain', 3], ['d_rubble', 2], ['f_rubble', 1]], open: [['d_ash', 3], ['d_stain', 2]], stand: [['f_skulls', 2]]},
  sewer:  {wall: [['d_puddle', 3], ['d_moss', 3], ['d_stain', 2], ['f_rubble', 1], ['d_mud', 2]], open: [['d_puddle', 3], ['d_stain', 2], ['d_mud', 1]], stand: [['f_crate_broken', 2], ['f_barrels', 1]]},
  cave:   {wall: [['f_rocks', 3], ['f_rock_moss', 2], ['d_weeds', 3], ['f_shrooms', 2], ['d_dirt', 2], ['d_rubble', 2]], open: [['d_dirt', 3], ['d_rubble', 1], ['d_puddle', 1]], stand: [['f_stalag', 2], ['f_rocks', 1]]},
  den:    {wall: [['f_bones', 3], ['d_bones', 3], ['d_straw', 2], ['f_rocks', 2], ['d_dirt', 2]], open: [['d_dirt', 2], ['d_bones', 2], ['d_straw', 1]], stand: [['f_skulls', 1], ['f_rocks', 1]]},
  mine:   {wall: [['f_rubble', 3], ['d_rubble', 3], ['f_rocks', 2], ['d_dirt', 3], ['f_bucket', 1]], open: [['d_dirt', 3], ['d_rubble', 1]], stand: [['f_orecart', 2], ['f_beam', 2], ['f_orepile', 1], ['f_crate_broken', 1]]},
  fey:    {wall: [['d_leaves', 3], ['d_moss', 3], ['d_weeds', 3], ['f_shrooms', 3]], open: [['d_leaves', 3], ['d_moss', 1]], stand: [['f_rock_moss', 2], ['f_shrooms', 1]]},
  forge:  {wall: [['d_ash', 3], ['f_rubble', 2], ['d_stain', 2], ['d_rubble', 2], ['f_bucket', 1]], open: [['d_ash', 2], ['d_stain', 1]], stand: [['f_orepile', 2], ['f_crate_broken', 1], ['f_barrels', 1]]},
  frost:  {wall: [['d_snow1', 3], ['d_snow0', 2], ['f_rocks', 2], ['d_crack', 2], ['d_rubble', 1]], open: [['d_snow0', 3], ['d_crack', 1]], stand: [['f_stalag', 1], ['f_crate_broken', 1]]},
  fort:   {wall: [['d_straw', 3], ['d_rubble', 2], ['f_rubble', 2], ['d_stain', 1], ['f_bones', 1], ['d_crack', 1]], open: [['d_straw', 2], ['d_crack', 1], ['d_stain', 1]], stand: [['f_crate_broken', 2], ['f_barrels', 2], ['icrate', 1]]},
  temple: {wall: [['d_rubble', 3], ['f_rubble', 2], ['d_moss', 2], ['d_crack', 2], ['d_papers', 1]], open: [['d_crack', 3], ['d_moss', 1]], stand: [['f_rubble', 1]]},
  quarry: {wall: [['f_rocks', 4], ['f_rubble', 3], ['d_rubble', 3], ['d_dirt', 2]], open: [['d_dirt', 2], ['d_rubble', 2]], stand: [['f_rocks', 2], ['f_crate_broken', 1]]},
  wreck:  {wall: [['d_puddle', 3], ['d_weeds', 3], ['d_moss', 2], ['f_rubble', 1]], open: [['d_puddle', 3], ['d_weeds', 1]], stand: [['f_crate_broken', 2], ['f_barrels', 2]]}};
/* the kind of a dungeon from its setting, or its site's kind and country (sim/puzzles.js placeWhere) */
export function dressKind(where){
  if (!where) return 'crypt'; const s = where.set, k = where.kind, t = where.terrain;
  if (s && KINDS[s]) return s; if (s === 'feyhall') return 'fey'; if (s === 'giant') return 'fort';
  if (k === 'cave') return 'cave'; if (k === 'den') return 'den'; if (k === 'mine' || k === 'dig') return 'mine'; if (k === 'tower' || k === 'gate') return 'fort'; if (k === 'abbey') return 'temple';
  if (t === 'ash') return 'cult'; if (t === 'marsh' || t === 'fen') return 'sewer'; if (t === 'snow' || t === 'frost') return 'frost';
  return 'crypt';
}
const hv = (x, y, k) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul((k | 0) + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const pick = (list, u) => { let tot = 0; for (const [, w] of list) tot += w; let r = u*tot; for (const [id, w] of list){ r -= w; if (r < 0) return id; } return list[0][0]; };
const DRESSED = new WeakMap();
/* is this floor a dungeon's (not the hall, a raid, a road scene or a camp's map) */
export const isDungeon = (d, run) => !!(DUNDRESS.on && d && d.rooms && d.roomOf && d.kind !== 'scene' && run && !run.home && !run.raid && !d.bg);
/* the floor's dressing: {decals, props}, made once per floor */
export function dungeonDress(d, where){
  let got = DRESSED.get(d); if (got) return got; got = {decals: [], props: [], kind: dressKind(where)}; DRESSED.set(d, got);
  const W = d.W, H = d.H, K = KINDS[got.kind], seed = (d.seed | 0) ^ Math.imul((d.floor | 0) + 1, 2654435761), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? T.VOID : d.tiles[y*W + x];
  const clear = new Uint8Array(W*H), mark = (x, y, r) => { for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) clear[yy*W + xx] = 1; };
  const nearProp = new Uint8Array(W*H);      // a standing piece keeps a cell from every prop; flat dressing may lie beside one
  for (const p of d.props || []){ const x = Math.floor(p.x), y = Math.floor(p.y); mark(x, y, p.key || p.chest || p.dev != null || p.type.startsWith('pz_') ? 1 : 0);      // (round a key, a chest or a puzzle's device a cell clear)
    for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) nearProp[yy*W + xx] = 1; }
  for (const t of d.traps || []) mark(Math.floor(t.x), Math.floor(t.y), 1);
  for (const l of d.loot || []) if (l && l.x != null) mark(Math.floor(l.x), Math.floor(l.y), 1);
  for (const q of d.puzzles || []) for (const c of q.cells || []){ const i = typeof c === 'number' ? c : c[1]*W + c[0]; mark(i % W, Math.floor(i/W), 1); }
  for (const dc of d.decals || []) if (!/^d_(crack|moss|stain|dirt|ash|mud|leaves|weeds|straw|puddle|rubble|bones)$/.test(dc.type)) clear[dc.r*W + dc.c] = 1;      // never over the floor's own rug, circle, runner, rails or coins (wear and weathering may lie under more)
  for (let i = 0; i < W*H; i++){ if (d.tiles[i] !== T.FLOOR) clear[i] = 1; else if ((d.chasm && d.chasm[i]) || (d.bridge && d.bridge[i]) || (d.thin && d.thin[i]) || (d.elev && d.elev[i]) || (d.hidden && d.hidden[i]) || (d.block && d.block[i])) clear[i] = 1; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const v = at(x, y); if (v !== T.FLOOR && v !== T.VOID) mark(x, y, 2); }      // stairs, gates, seals, water: two cells round
  for (const rm of d.rooms){ if (rm.type === 'vault') continue;
    const inR = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d.roomOf[y*W + x] === rm.id;
    // the room's doorways: a room cell with a floor neighbour outside the room (flat dressing never on it, nothing standing within two)
    for (let y = rm.y - 1; y <= rm.y + rm.h; y++) for (let x = rm.x - 1; x <= rm.x + rm.w; x++){ if (!inR(x, y)) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy; if (at(nx, ny) !== T.VOID && !inR(nx, ny)){ clear[y*W + x] = 1; for (let yy = y - 2; yy <= y + 2; yy++) for (let xx = x - 2; xx <= x + 2; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) nearProp[yy*W + xx] = 1; break; } } }
    let stood = 0; for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (inR(x, y)){ got.cells = (got.cells || 0) + 1; if (!clear[y*W + x]) got.open = (got.open || 0) + 1; }
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const i = y*W + x; if (!inR(x, y) || clear[i]) continue;
      const vN = at(x, y - 1) === T.VOID, vW = at(x - 1, y) === T.VOID, vS = at(x, y + 1) === T.VOID, vE = at(x + 1, y) === T.VOID, walls = vN + vW + vS + vE, u = hv(x ^ seed, y, 1);
      if ((vN || vW) && !nearProp[i] && stood < 1 + (rm.w*rm.h > 40) && u < DUNDRESS.standing*(vN && vW ? 1 : .25) && K.stand.length){ got.props.push({type: pick(K.stand, hv(x, y ^ seed, 2)), x: x + .5, y: y + .5, view: true, dress: true}); stood++; mark(x, y, 1); continue; }
      const p = walls >= 2 ? DUNDRESS.corner : walls ? DUNDRESS.wall : DUNDRESS.open; if (u >= p) continue;
      got.decals.push({c: x, r: y, type: pick(walls ? K.wall : K.open, hv(x, y ^ seed, 3)), dress: true}); clear[i] = 1; } }
  return got;
}
/* what the view draws on a floor: its own decals and props with the dressing beside them (the same arrays when not a dungeon) */
export function decalsOf(d, run){ if (!isDungeon(d, run)) return d.decals || []; const D = dungeonDress(d, run.where); if (!D.decals.length) return d.decals || [];
  if (D.base !== d.decals || D.baseN !== (d.decals || []).length){ D.base = d.decals; D.baseN = (d.decals || []).length; D.allDecals = (d.decals || []).concat(D.decals); } return D.allDecals; }
export function propsOf(d, run){ if (!isDungeon(d, run)) return d.props; const D = dungeonDress(d, run.where); if (!D.props.length) return d.props;
  if (D.pbase !== d.props || D.pbaseN !== d.props.length){ D.pbase = d.props; D.pbaseN = d.props.length; D.allProps = d.props.concat(D.props); } return D.allProps; }

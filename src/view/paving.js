/* A dungeon's floor laid in its own stone (world growth, batch 1; the atlases of 21 Dec, docs/atlas/rules-*: flagstone,
   brick paving, large slab, mosaic, inlaid slab, small cobbles, worn path, water to dry edge). Every built dungeon had
   the same grey cobbles under a tint; now each kind has its own stone and lays it by the atlases' rules:
   - flagstones in the halls and along the way, toothed where they meet another paving (whole stones, never cut);
   - bricks in the service rooms (guard, armoury, library, store) and the passages to them, laid across the walk;
   - small cobbles in the side passages and some plain rooms;
   - dressed slabs in the rooms of state, an inlaid line a pace from their walls, a mosaic at their middle where the
     floor is clear, an inlaid slab at their doors; one broad slab under anything heavy (an altar, a tomb, a statue);
   - a path worn pale from door to door, and stone darkened by the water at a pool's edge.
   A secret room, its door and a hidden way keep plain paving and no path, so the floor never gives them away.
   View only, from the floor's own data and hashes (no random stream): painted once into the floor's chunks by
   view/ground.js, so a frame draws exactly what it drew before. */
import { h2, vn, vor, V1, V2, VX, VY, VOX, VOY, B4, P, ramp, scale, mix, L, field, F_NEAR, F_CORN, F_MOSS, F_STAIN, F_TONE } from './ground.js';
import { T as TILE } from '../sim/dungeon.js';
import { kerbOf } from './karngulf.js';
import { CAVES, cavePaint, caveLip } from './cavefloor.js';      // (the natural floors, world growth 5)

export const PAVE = {on: true};
const FLAG = 1, BRICK = 2, COBBLE = 3, SLAB = 4, BASE = 5, INLAY = 6, MOSAIC = 7, BOARD = 8;
export const PAVE_KIND = {FLAG, BRICK, COBBLE, SLAB, BASE, INLAY, MOSAIC};

/* the stone of each kind of place: s its stones (lit, face, shade), j the joints, a and b the inlay's colours, p its
   pale tesserae, dust the worn path, wet a pool's edge, moss/rime/glint what grows, freezes or glows in the joints */
const FAM = {
  works: {s: [['#7c6a64', '#5c4c4a', '#41353a'], ['#74625e', '#554644', '#3b3036'], ['#867268', '#64524e', '#483a3e']], j: '#1e181e', a: '#7c4632', b: '#4e4248', p: '#9c8a80', dust: '#6a5750', wet: '#33384a', moss: 0, motif: 'compass'},
  tenement: {s: [['#7e7e92', '#5e5f74', '#434458'], ['#767890', '#585a70', '#3f4054'], ['#888698', '#66667a', '#4a4a5e']], j: '#22222e', a: '#6a5a68', b: '#4a4c60', p: '#a8a6b2', dust: '#6c6874', wet: '#36486a', moss: 0, motif: 'compass'},
  crypt:   {s: [['#a09284', '#81746a', '#5f554f'], ['#988b80', '#7a6e66', '#5a514c'], ['#a89a89', '#887b6e', '#655a52']], j: '#332b29', a: '#8e4234', b: '#5a4a46', p: '#d2c2a2', dust: '#97806a', wet: '#3e4a52', moss: .3, motif: 'skull'},
  barrow:  {s: [['#a3916f', '#84745a', '#615542'], ['#9a8b70', '#7c6e58', '#5b5040'], ['#ab9a78', '#8b7b60', '#675a46']], j: '#352c22', a: '#96603a', b: '#5e5240', p: '#cdbb94', dust: '#9c8460', wet: '#444a46', moss: .7, motif: 'star8', rough: true},
  tower:   {s: [['#a7a49c', '#86837d', '#63615e'], ['#9e9c98', '#7e7c79', '#5d5b5a'], ['#afaba1', '#8e8a82', '#696662']], j: '#302f31', a: '#4e6684', b: '#5b5e66', p: '#d4cfc0', dust: '#a29a88', wet: '#46525c', moss: .25, motif: 'star8'},
  sewer:   {s: [['#939272', '#75755a', '#555643'], ['#8b8d72', '#6d6f59', '#4f5141'], ['#9b9877', '#7c7a5f', '#5a5946']], j: '#272b20', a: '#a0623c', b: '#5a6247', p: '#b9b48c', dust: '#8d8462', wet: '#36503a', moss: 1, motif: 'rings'},
  mine:    {s: [['#9a918a', '#7a726e', '#585252'], ['#938782', '#736964', '#534b49'], ['#a1968a', '#807569', '#5d544d']], j: '#2c2525', a: '#c07a40', b: '#574e4c', p: '#c9b495', dust: '#9a6e4a', wet: '#3c4a54', moss: 0, motif: 'compass'},
  karrow:  {s: [['#a09890', '#7f7872', '#5c5653'], ['#989087', '#776f69', '#565050'], ['#a89e92', '#867d73', '#625a54']], j: '#2a2728', a: '#c89a48', b: '#54505a', p: '#d6c8a8', dust: '#94867a', wet: '#3a4652', moss: 0, motif: 'compass'},
  frost:   {s: [['#a4b4c8', '#7f8fa6', '#5c6a82'], ['#9aabc2', '#76869f', '#55637c'], ['#afbdcd', '#8a99ad', '#657389']], j: '#2c3646', a: '#5f8fc0', b: '#5a6c8a', p: '#e2ecf6', dust: '#a5a39c', wet: '#4a78a4', moss: 0, rime: true, motif: 'flake'},
  fey:     {s: [['#a8a184', '#888168', '#645f4d'], ['#9fa088', '#7e806b', '#5c5e4e'], ['#b1a88a', '#90886d', '#6a6450']], j: '#2f3424', a: '#cc8248', b: '#5f7a4c', p: '#dccfa4', dust: '#a8956c', wet: '#3f5f5c', moss: 1, glint: '#ffb45e', motif: 'rosette'},
  flooded: {s: [['#8fa8a0', '#6d877f', '#4e645f'], ['#879f9b', '#667e7a', '#495e5b'], ['#99afa4', '#768e84', '#556b63']], j: '#213230', a: '#c4895a', b: '#3f7f86', p: '#d6d6bc', dust: '#a09a7c', wet: '#2c6068', moss: .9, motif: 'lotus'},
  cult:    {s: [['#83747a', '#65575e', '#483d44'], ['#7b6c71', '#5e5157', '#433a40'], ['#8c7a7c', '#6d5d60', '#4e4246']], j: '#211a1e', a: '#a82f30', b: '#4a3038', p: '#c4a68c', dust: '#84624e', wet: '#4a2830', moss: 0, motif: 'sigil'},
  reliquary: {s: [['#cdb68c', '#ac956f', '#816f53'], ['#c4af8a', '#a38e6c', '#7a6950'], ['#d5bf96', '#b59e77', '#89765a']], j: '#4a3c2c', a: '#d69c3c', b: '#77805e', p: '#ead9ac', dust: '#c6a670', wet: '#55655c', moss: .35, motif: 'sun'},
  forge:   {s: [['#8a7c76', '#6a5d59', '#4b413f'], ['#81746f', '#625552', '#453b3a'], ['#93827a', '#72635c', '#514541']], j: '#231c1b', a: '#d0662e', b: '#4c4040', p: '#b89c84', dust: '#80604a', wet: '#4a4040', moss: 0, glint: '#ff8a3a', motif: 'cog'},
  gate:    {s: [['#9c9ca8', '#7a7a87', '#575763'], ['#9393a2', '#727280', '#51515e'], ['#a5a4ad', '#83828b', '#5e5d67']], j: '#29282f', a: '#a88848', b: '#54586e', p: '#cfcabc', dust: '#96908a', wet: '#444e60', moss: .15, motif: 'squares'}};
for (const F of Object.values(FAM)){ F.s = F.s.map(ramp); for (const k of ['j', 'a', 'b', 'p', 'dust', 'wet', 'glint']) if (F[k]) F[k] = P(F[k]); F.jm = mix(F.j, P('#4f6a34'), .6); }
const MOSSY = ramp(['#46602f', '#567238']), RIME = ramp(['#c6d6e8', '#e6eff8']);

/* which stone a place is laid in (null: the natural grounds, view/cavefloor.js caveFamily, and the special ones that keep
   their own: the Unending's bands, a Rift, a fort or a wreck under the open sky); a dig opens an old crypt's halls */
const BY_SET = {tenement: 'tenement', works: 'works', sewer: 'sewer', mine: 'mine', karrow: 'karrow', frost: 'frost', icecity: 'frost', feyhall: 'fey', forge: 'forge'};
export function paveFamily(w){ if (!w || w.rift) return null; if (w.pave) return w.pave; if (w.set && w.set !== 'crypt') return BY_SET[w.set] || null;
  const t = w.terrain, k = w.kind; if (k === 'abbey') return t === 'marsh' || t === 'fen' ? 'flooded' : 'reliquary'; if (k === 'barrow' || k === 'tower' || k === 'gate') return k;
  return k !== 'crypt' && k !== 'dig' ? null : t === 'marsh' || t === 'fen' ? 'flooded' : t === 'ash' ? 'cult' : 'crypt'; }

const STATE = new Set(['boss', 'shrine', 'vault']), STATE_SET = new Set(['throne', 'ossuary', 'gallery', 'library', 'court']), SERVICE = new Set(['guard', 'armoury', 'library', 'key']);
const HEAVY = /altar|sarc|coffin|statue|throne|pedestal|anvil|forge|pillar|tomb|font|chest|table|desk|bunk|bookcase/;
const BASED = /altar|sarc|coffin|statue|throne|pedestal|anvil|forge|pillar|tomb|font/;
const WETHOME = new Set(['landing', 'washhouse', 'coal', 'garden', 'pigeons', 'shrine', 'letters']), BOARDS = ramp(['#86705f', '#735e54', '#574848']), GAP = P('#1b1620'), PEG = P('#2c232a');      // (a home in the Crucible: boards, but where it is wet or out of doors)
/* the floor's laying, worked out once: each cell's paving, the bricks' run, the worn path, the inlaid line, the mosaics */
export function planPaving(d, fam){ const F = FAM[fam] || CAVES[fam]; if (!PAVE.on || !F || !d.rooms || !d.roomOf) return null;
  const W = d.W, H = d.H, N = W*H, T = d.tiles, kind = new Uint8Array(N), run = new Uint8Array(N), wear = new Float32Array(N), moz = new Uint8Array(N), mozs = [];
  const floor = i => { const t = T[i]; return t === TILE.FLOOR || t === TILE.STAIRS || t === TILE.GATE || t === TILE.SEAL; };
  const secret = new Set((d.secrets || []).map(s => s.room)); for (const rm of d.rooms) if (rm.type === 'secret') secret.add(rm.id);
  const setOf = rm => rm.set && (rm.set.kind || rm.set), stateRoom = rm => !F.raw && !secret.has(rm.id) && (rm.type === 'boss' || !F.rough && (STATE.has(rm.type) || STATE_SET.has(setOf(rm))));
  const state = new Uint8Array(N);
  for (const rm of d.rooms){ const u = h2(rm.x, rm.y, 611), st = stateRoom(rm), k = st ? SLAB : rm.set === 'row' ? FLAG : rm.home && fam !== 'works' && !WETHOME.has(rm.home) ? BOARD : secret.has(rm.id) ? FLAG : SERVICE.has(rm.type) ? BRICK : u < .62 ? FLAG : u < .84 ? COBBLE : BRICK; let wet = false;
    for (let y = rm.y; y < rm.y + rm.h && !wet; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (T[y*W + x] === TILE.WATER){ wet = true; break; }      // (no inlaid line round a pool)
    for (let y = Math.max(0, rm.y - 1); y < Math.min(H, rm.y + rm.h + 1); y++) for (let x = Math.max(0, rm.x - 1); x < Math.min(W, rm.x + rm.w + 1); x++){ const i = y*W + x; if (d.roomOf[i] !== rm.id) continue; kind[i] = k; run[i] = rm.w >= rm.h ? 0 : 1; if (st) state[i] = !wet && Math.min(rm.w, rm.h) > 5 ? 2 : 1; } }
  // the passages: the way in flags, those to a service room in bricks, the side ways in small cobbles
  const hid = i => !!(d.hidden && d.hidden[i]), seg = (x0, y0, x1, y1, x, y) => { const dx = x1 - x0, dy = y1 - y0, l = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x0)*dx + (y - y0)*dy)/l)); return Math.hypot(x - x0 - dx*t, y - y0 - dy*t); };
  for (const e of d.edges || []){ const A = d.rooms[e.a], B = d.rooms[e.b], cells = e.cells || []; if (!A || !B || !cells.length) continue;
    const sec = secret.has(e.a) || secret.has(e.b) || cells.some(hid), k = sec || e.way ? FLAG : SERVICE.has(A.type) || SERVICE.has(B.type) ? BRICK : COBBLE;
    const mine = new Set(cells); for (const i of cells){ if (d.roomOf[i] >= 0) continue; kind[i] = k; let l = 0, v = 0; for (const s of [-1, 1]){ for (let n = 1; n < 6 && mine.has(i + s*n); n++) l++; for (let n = 1; n < 6 && mine.has(i + s*n*W); n++) v++; } run[i] = l >= v ? 0 : 1; }
    if (sec) continue;
    // an inlaid slab at a state room's door; the path worn from the door to the room's middle
    for (const rm of [A, B]){ let sx = 0, sy = 0, n = 0; for (const i of cells){ if (d.roomOf[i] === rm.id) continue; const x = i % W, y = (i / W) | 0; if (!([i - 1, i + 1, i - W, i + W].some(j => d.roomOf[j] === rm.id))) continue; sx += x; sy += y; n++; if (stateRoom(rm) && T[i] === TILE.FLOOR) kind[i] = INLAY; }
      if (!n) continue; sx /= n; sy /= n; for (let y = Math.max(0, rm.y - 1); y < Math.min(H, rm.y + rm.h + 1); y++) for (let x = Math.max(0, rm.x - 1); x < Math.min(W, rm.x + rm.w + 1); x++) if (d.roomOf[y*W + x] === rm.id && seg(sx, sy, rm.cx - .5, rm.cy - .5, x, y) < .75) wear[y*W + x] = 1; }
    for (const i of cells) if (d.roomOf[i] < 0){ const nx = [i - 1, i + 1, i - W, i + W].filter(j => floor(j)).length; if (nx === 4 || cells.length < 6) wear[i] = 1; } }
  for (let p = 0; p < 4; p++) for (let i = W; i < N - W; i++) if (!kind[i] && floor(i)){ for (const j of [i - 1, i + 1, i - W, i + W]) if (kind[j] && kind[j] !== INLAY){ kind[i] = kind[j]; run[i] = run[j]; break; } }
  // what stands or lies on the floor already: a mosaic never under it (the small painted circle at a room's middle gives
  // way to the mosaic, circleCovered), and only at the room's very middle
  const busy = new Uint8Array(N), mark = (x, y) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) busy[y*W + x] = 1; };
  for (const p of d.props || []){ if (HEAVY.test(p.big || p.type)) mark(p.x, p.y); const i = (p.y | 0)*W + (p.x | 0); if (BASED.test(p.big || p.type) && kind[i] && T[i] === TILE.FLOOR) kind[i] = BASE; }
  for (const q of d.decals || []) if (/rug|runner|rail/.test(q.type)) mark(q.c, q.r);
  for (const t of d.traps || []) mark(t.x ?? t.c, t.y ?? t.r);
  for (const z of d.puzzles || []) for (const L0 of [z.cells, z.at, z.far, z.front, z.devices]) for (const c of Array.isArray(L0) ? L0 : L0 ? [L0] : []) if (typeof c === 'number') busy[c] = 1; else if (c && c.x != null) mark(c.x, c.y);
  for (const rm of d.rooms){ if (F.raw || !stateRoom(rm) && !(setOf(rm) === 'throne' && !secret.has(rm.id))) continue; let got = null;
    for (const R of [3.5, 2.5, 1.5]){ if (Math.min(rm.w, rm.h) < R*2 + 3) continue; const x0 = Math.floor(rm.cx - R), x1 = Math.ceil(rm.cx + R) - 1, y0 = Math.floor(rm.cy - R), y1 = Math.ceil(rm.cy + R) - 1, e0 = d.elev ? d.elev[y0*W + x0] : 0; let ok = true;
      for (let y = y0; y <= y1 && ok; y++) for (let x = x0; x <= x1; x++){ const i = y*W + x; if (d.roomOf[i] !== rm.id || T[i] !== TILE.FLOOR || busy[i] || d.chasm && d.chasm[i] || d.elev && d.elev[i] !== e0){ ok = false; break; } }
      if (ok){ got = {x: rm.cx, y: rm.cy, R, x0, x1, y0, y1}; break; } }
    if (!got) continue; mozs.push(got); for (let y = got.y0; y <= got.y1; y++) for (let x = got.x0; x <= got.x1; x++){ kind[y*W + x] = MOSAIC; moz[y*W + x] = mozs.length; wear[y*W + x] = 0; } }
  // how far a state room's cell is from its own edge (its doors count as edge): the inlaid line runs one pace in, whole
  const bd = new Float32Array(N); for (let i = 0; i < N; i++) bd[i] = state[i] > 1 ? 4 : 0;
  for (let p = 0; p < 3; p++) for (let i = W + 1; i < N - W - 1; i++) if (bd[i]) bd[i] = Math.min(bd[i], 1 + Math.min(bd[i - 1], bd[i + 1], bd[i - W], bd[i + W], bd[i - W - 1] + .41, bd[i - W + 1] + .41, bd[i + W - 1] + .41, bd[i + W + 1] + .41));
  // where flags meet another paving the stones are toothed (paint looks up whose stone a pixel is on)
  const tooth = new Uint8Array(N); for (let i = W + 1; i < N - W - 1; i++) if (kind[i]) for (const j of [i - 1, i + 1, i - W, i + W, i - W - 1, i - W + 1, i + W - 1, i + W + 1]) if (kind[j] && kind[j] !== kind[i] && (kind[j] === FLAG || kind[i] === FLAG)){ tooth[i] = 1; break; }
  const fl = F.raw || ROUGH_WALL.has(fam) ? null : planFaults(d, floor, i => hid(i) || secret.has(d.roomOf[i]), busy);
  const melt = fam === 'works' ? meltOf(d) : null;
  return {melt, row: (d.rooms.find(q => q.set === 'row') || null), rowSd: (d.seed >>> 0) % 997, fam, F, W, faults: fl && fl.at, rub: fl && fl.rub, tone: `rgb(${[0, 8, 16].map(b => Math.round((((F.raw ? F.r[2] : F.s[0][1]) >>> b) & 255)*.96)).join()})`, kind, run, wear, bd, moz, mozs, tooth, tread: d.tread || null, paint: F.raw ? cavePaint : paint, lip: F.raw ? caveLip : lip}; }

/* where a built floor's walls have given way (world growth 5; the atlas: a breach whose stones still stand in the way, cracked
   masonry beside it, a floor strewn under it): two blocks of a long wall broken, a cracked one either side, by a chasm where
   there is one. Never near a hidden door or a secret room, so it says nothing false. at: wall cell to its code (view/wallart.js
   FAULT); rub: how thick the fallen stones lie on each floor cell */
const ROUGH_WALL = new Set(['mine', 'barrow']);      // (raw rock and dry stone, no courses to fall out of)
export function planFaults(d, floor, sec, busy){ const W = d.W, N = W*d.H, at = new Map(), rub = new Float32Array(N), out = [], deco = new Set((d.deco || []).map(q => q.r*W + q.c));
  const near = (i, n, t) => { for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++){ const j = i + y*W + x; if (j >= 0 && j < N && t(j)) return true; } return false; };
  for (let i = W*3; i < N - W*3; i++) for (const f of [0, 1]){ const run = f ? -W : 1, front = f ? 1 : W, row = [i - run, i, i + run, i + run*2];      // (f 0: the wall's lit face, its run to the right; 1: the shaded one)
    if (row.some(j => floor(j) || !floor(j + front) || d.tiles[j + front] !== TILE.FLOOR || floor(j - front) || floor(j + (f ? W : 1)) && j + (f ? W : 1) !== j + front || deco.has(j) || busy[j + front]) || near(i, 5, sec)) continue;
    const rm = d.rooms[d.roomOf[i + front]]; if (rm && rm.type === 'vault') continue;
    out.push({i, f, row, front, run, k: h2(i % W, (i/W) | 0, 641 + f) - (d.chasm && near(i, 3, j => d.chasm[j]) ? 1 : 0)}); }
  out.sort((a, b) => a.k - b.k); const got = [], most = Math.max(2, Math.min(6, Math.round(d.rooms.length/4)));
  for (const q of out){ if (got.length >= most) break; const x = q.i % W, y = (q.i/W) | 0; if (got.some(g => Math.max(Math.abs(g.i % W - x), Math.abs(((g.i/W) | 0) - y)) < 10)) continue; got.push(q);
    q.row.forEach((j, n) => { at.set(j, n === 1 ? 3 + q.f*2 : n === 2 ? 4 + q.f*2 : 1 + q.f); rub[j + q.front] = n === 1 || n === 2 ? 1 : .35; if (n === 1 || n === 2) if (floor(j + q.front*2)) rub[j + q.front*2] = .3; }); }
  return {at, rub}; }

/* the small painted circle a mosaic is laid in place of (view/world.js leaves it out) */
export const circleCovered = (pv, d, q) => !!pv && q.type === 'd_circle' && pv.moz[q.r*d.W + q.c] > 0;

/* ------------------------------------------------------------------ the paint */
let G = null;
/* one stone's colour by which edge the pixel is near (k: 0 lit, 1 face, 2 shade), its own tone, the room's drift */
function face(I, k, id1, id2){ const s = I.seed, S = G.F.s[Math.floor(h2(id1, id2, s + 501)*3)];
  const f = 1 + (L(F_TONE) - .5)*.26 + (h2(id1, id2, s + 502) - .5)*.2 - L(F_NEAR)*.14; return scale(S[k], Math.round(f/.05)*.05); }
function joint(I, wc, wr, X, Y){ const F = G.F, s = I.seed, grow = L(F_NEAR)*.5 + L(F_CORN)*.7 + (L(F_MOSS) - .5)*.9, h = h2(X, Y, s + 503);
  if (F.rime) return grow > .35 && h < grow ? RIME[0] : F.j;
  if (F.glint && L(F_MOSS) > .6 && h < .05) return F.glint;
  return F.moss && grow > .75 - F.moss*.4 && h < grow*.9 ? MOSSY[h < .25 ? 1 : 0] : F.j; }
/* a stone with straight sides: fu, fv where the pixel is in it (0 to 1), wu, wv its sides in cells */
function rect(I, fu, fv, wu, wv, id1, id2, wc, wr, X, Y){ const a = fu*wu, b = fv*wv, a1 = wu - a, b1 = wv - b;
  if (a < .055 || b < .055) return joint(I, wc, wr, X, Y);
  const q = h2(id1, id2, I.seed + 504); if (q < .16){ const ca = q < .08 ? a : a1, cb = q < .04 || q > .12 ? b : b1; if (ca + cb < .2) return joint(I, wc, wr, X, Y); }      // (a corner knocked off)
  return face(I, a < .12 || b < .12 ? 0 : a1 < .07 || b1 < .07 ? 2 : 1, id1, id2); }
function flagAt(I, wc, wr, X, Y){ const e = V2 - V1, k = (-VOX - VOY)/(Math.sqrt(VOX*VOX + VOY*VOY) + 1e-6), x = VX, y = VY, s = I.seed;
  if (e < .075) return joint(I, wc, wr, X, Y);
  if (e > .1 && h2(x, y, s + 505) < .16){ const an = h2(x, y, s + 506)*3.14; if (Math.abs(VOX*Math.sin(an) - VOY*Math.cos(an) + (vn(wc*3, wr*3, s + 507) - .5)*.3) < .035) return G.F.j; }      // (a stone cracked across)
  return face(I, e < .17 && k > .3 ? 0 : e < .17 && k < -.3 ? 2 : 1, x, y); }
const slab = (I, u, v, wc, wr, X, Y) => { const row = Math.floor(v*1.25), gu = u*.9 + h2(row, 3, I.seed + 515), n = Math.floor(gu); return rect(I, gu - n, v*1.25 - row, 1.11, .8, n + 700, row, wc, wr, X, Y); };      // the dressed slabs of a room of state, in courses
/* the stones fallen out of a broken wall: great ones by its foot, chips and dust thinning out over the floor */
function rubble(I, col, r, wc, wr){ const s = I.seed, F = G.F; if (r + (vn(wc*2, wr*2, s + 531) - .5)*.5 > .3) col = mix(scale(col, .86), F.dust, .22);
  for (const [f, k, n] of [[5.2, .5, 0], [2.3, .75, 5]]){ vor(wc*f, wr*f, s + 532 + n); if (h2(VX, VY, s + 533 + n) > r*k) continue; const R = .3 + h2(VX, VY, s + 534 + n)*.12, m = Math.max(Math.abs(VOX + VOY*.3), Math.abs(VOY - VOX*.3)), q = VOX + VOY*.5;
    if (m < R) col = scale(F.s[Math.floor(h2(VX, VY, s + 535 + n)*3)][q < -.1 ? 0 : q > .14 ? 2 : 1], q < -.1 ? 1.12 : 1); else if (VOX > 0 && m < R + .14) col = scale(col, .62); }
  return col; }
const FS = 1.55;      // flagstones a cell each way
export function paint(I, i, wc, wr, X, Y){ G = I.pave; if (G.tread && G.tread[i]) return 0x0a0607;      // (the dark under a long stair: view/vaststair.js)
  const F = G.F, s = I.seed; let k = G.kind[i] || FLAG, col = 0, inlaid = false;
  // a hand-laid floor's lines are never ruled: the courses waver a little
  const u = wc + (vn(wc*.9, wr*.9, s + 510) - .5)*.09, v = wr + (vn(wc*.9, wr*.9, s + 511) - .5)*.09;
  if (k === FLAG || G.tooth[i] && k <= SLAB){ vor(wc*FS, wr*FS, s + 512);
    const cc = Math.floor((wc*FS - VOX)/FS), cr = Math.floor((wr*FS - VOY)/FS), o = G.kind[cr*G.W + cc];      // (whose stone this is: the paving of the cell its middle lies in)
    if (o === FLAG || !o) col = flagAt(I, wc, wr, X, Y); else if (k === FLAG) k = o > SLAB ? SLAB : o; }
  if (G.melt && G.melt[i]){ const t = runnel(I, G.melt[i], wc, wr, X, Y); if (t) return t; }
  if (G.row && k === FLAG){ const t = street(I, G.row, wc, wr, X, Y); if (t) return t; }
  if (!col) switch (k){
    case BRICK: { const [p, q] = G.run[i] ? [u, v] : [v, u], row = Math.floor(q*2.4), gu = p*1.2 + (row & 1)*.5, n = Math.floor(gu); col = G.run[i] ? rect(I, gu - n, q*2.4 - row, .833, .417, n, row, wc, wr, X, Y) : rect(I, q*2.4 - row, gu - n, .417, .833, row, n, wc, wr, X, Y); break; }
    case COBBLE: { vor(wc*2.5, wr*2.5, s + 514); const e = V2 - V1, kk = (-VOX - VOY)/(Math.sqrt(VOX*VOX + VOY*VOY) + 1e-6); col = e < .12 ? joint(I, wc, wr, X, Y) : face(I, e < .27 && kk > .3 ? 0 : e < .27 && kk < -.3 ? 2 : 1, VX + 900, VY); break; }
    case BASE: { const c = Math.floor(wc), r = Math.floor(wr); col = rect(I, wc - c, wr - r, 1, 1, c + 300, r, wc, wr, X, Y); break; }
    case INLAY: { const c = Math.floor(wc), r = Math.floor(wr), a = Math.abs(wc - c - .5), b = Math.abs(wr - r - .5), m = Math.max(a, b);
      col = rect(I, wc - c, wr - r, 1, 1, c + 300, r, wc, wr, X, Y); if (m > .27 && m < .35){ col = F.a; inlaid = true; } else if (m <= .27){ col = a + b < .13 ? F.p : (a < .045 || b < .045) && a + b < .25 ? F.a : scale(F.b, 1.05); inlaid = true; } break; }
    case MOSAIC: { const M = G.mozs[G.moz[i] - 1]; if (Math.max(Math.abs(wc - M.x), Math.abs(wr - M.y)) >= M.R){ col = slab(I, u, v, wc, wr, X, Y); break; } col = mosaic(I, M, wc - M.x, wr - M.y, wc, wr, X, Y); inlaid = true; break; }
    case BOARD: { const run = G.run[i], p = run ? u : v, q = (run ? v : u)*3.4, row = Math.floor(q), f = q - row, n = Math.floor(p/2.6 + h2(row, 5, s + 541)), g = p/2.6 + h2(row, 5, s + 541) - n, t = h2(n, row, s + 542);      // floorboards the length of the room, worn, a nail each end, one gone here and there
      col = t < .008 || f < .1 || g < .012 ? GAP : mix(BOARDS[t < .3 ? 0 : t < .75 ? 1 : 2], BOARDS[2], f > .84 ? .7 : vn(p*1.6, q*3.1, s + 543) > .62 ? .4 : 0); if ((g < .035 || g > .975) && Math.abs(f - .5) < .16 && t >= .008) col = PEG; inlaid = true; break; }
    default: col = slab(I, u, v, wc, wr, X, Y); }
  // the inlaid line of a room of state, a stone gone here and there
  if (k === SLAB && G.bd[i] > .9 && G.bd[i] < 3){ const b = field(I, G.bd, u, v); if (b > 1.42 && b < 1.6 && h2(Math.floor(wc*3.4), Math.floor(wr*3.4), s + 516) > .07){ col = b < 1.47 ? F.j : scale(F.a, .82 + h2(Math.floor(wc*3.4), Math.floor(wr*3.4), s + 517)*.22); inlaid = true; } }
  const di = B4[(Y & 3)*4 + (X & 3)];
  // worn pale down the middle of the walk: dust in the joints, the stones rubbed towards one tone
  const w = field(I, G.wear, wc, wr) + (vn(wc*1.7, wr*1.7, s + 518) - .5)*.7; if (w > .35 && !inlaid) col = mix(col, F.dust, w + di*.3 > .7 ? .34 : .17);
  const st = L(F_STAIN) + di*.08; if (st > .76) col = scale(col, st > .82 ? .82 : .9);
  if (G.rub){ const r = field(I, G.rub, wc, wr); if (r > .06) col = rubble(I, col, r, wc, wr); }
  const e = I.wdist ? field(I, I.wdist, wc, wr) + (vn(wc*2.3, wr*2.3, s + 519) - .5)*.6 : 9; if (e < 1.15){ const k = Math.min(1, Math.round((1.15 - e + di*.25)*5)/5); if (k > 0) col = mix(scale(col, 1 - k*.2), F.wet, k*.42); }      // the wet edge of a pool, drying outward
  if (F.rime){ const g = L(F_NEAR)*.62 + L(F_CORN)*.5 + (vn(wc*1.3, wr*1.3, s + 520) - .5)*.8 + di*.3; if (g > .72) col = mix(col, RIME[g > .9 ? 1 : 0], g > .9 ? .8 : .5); }      // frost creeping in from the walls
  return col; }

/* the Long Row's own floor (the Crucible Under Karn): dressed slabs along the foot of the homes with a gutter running
   black beside them, and the tub line: two iron rails on their sleepers, all down the street and round its corner, the
   way between them trodden to dust */
const DEEP_ROCK = P('#2a2430');
/* the works' runnels: a channel cut in the floor the length of every large hall, hot metal running in it under an iron
   grating you walk over, with a spur to the furnaces in the back wall now and then. Each cell: 1 runs along x, 2 along y */
export function meltOf(d){ if (d._melt) return d._melt; const M = d._melt = new Uint8Array(d.W*d.H), at = (x, y, k) => { const i = y*d.W + x; if (x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[i] === TILE.FLOOR && !(d.chasm && d.chasm[i]) && !(d.bridge && d.bridge[i]) && !(d.elev && d.elev[i])) M[i] |= k; };
  for (const rm of d.rooms){ const mn = Math.min(rm.w, rm.h); if (mn < 8 || Math.max(rm.w, rm.h) < 11 || rm.type === 'vault' || rm.type === 'secret') continue; const al = rm.w >= rm.h, L = al ? rm.w : rm.h, put = (a, b, x) => al ? at(rm.x + a, rm.y + b, x ? 2 : 1) : at(rm.x + b, rm.y + a, x ? 1 : 2);
    const rows = mn >= 22 ? [Math.round(mn*.3), Math.round(mn*.72)] : [Math.max(3, Math.round(mn*.36))]; for (const b of rows) for (let a = 0; a < L; a++) put(a, b, 0); for (let a = 4 + (d.seed + rm.id) % 5; a < L - 3; a += 13) for (let b = 0; b <= rows[0]; b++) put(a, b, 1); }
  return M; }
const IRON = [P('#77748a'), P('#4a4658'), P('#2c2836')], MELT = [P('#fff2b0'), P('#ffc258'), P('#f08030'), P('#b84c28')];
function runnel(I, m, wc, wr, X, Y){ const a = wc - Math.floor(wc), b = wr - Math.floor(wr), s = I.seed, F = G.F, x = Math.abs(b - .5), y = Math.abs(a - .5), e = m === 3 ? Math.min(x, y) : m === 1 ? x : y, t = m === 1 || m === 3 && x < y ? a + Math.floor(wc) : b + Math.floor(wr), w = (vn(wc*1.7, wr*1.7, s + 551) - .5)*.05;
  if (e > .46 + w) return F.j; if (e > .33 + w) return scale(F.s[Math.floor(h2(Math.floor(t*1.6), 7, s + 552)*3)][(t*1.6) % 1 < .07 ? 2 : e > .42 ? 0 : 1], 1.06);      // (its kerb)
  if (e > .28) return IRON[1]; const q = (t*3) % 1; if (q < .3) return IRON[q < .1 ? 0 : q > .22 ? 2 : 1];
  const n = vn(wc*3.1, wr*3.1, s + 553) + (.28 - e)*1.2; return MELT[n > .86 ? 0 : n > .58 ? 1 : n > .34 ? 2 : 3]; }
function street(I, R, wc, wr, X, Y){ const a = wc - R.x, b = wr - R.y, s = I.seed; if (a < 0 || b < 0 || a > R.w || b > R.h) return 0;
  /* its open edges: the kerb over the gulf (view/karngulf.js kerbOf), each stone its own length, one in four fallen away with the street's flags broken off behind it */
  const ea = R.w - a, eb = R.h - b, ed = Math.min(ea, eb); if (ed < 1.6){ const [n, p, gone, back] = kerbOf(eb < ea ? 90 - ea : 90 + eb, I.pave.rowSd), chip = .16*vn(a*4 + b*4, 70), F = I.pave.F; if (gone){ const e = -back - .34*vn(a*2.6 + 9, b*2.6) - .1*vn(a*8, b*8) + .1; if (ed < e){ const q = vn(a*2.2, b*2.2 + 40); return ed > e - .09 ? F.j : ed > e*.55 + .2*q ? scale(F.s[1][2], .62 + .3*q) : scale(DEEP_ROCK, .8 + .6*q); } }
    else if (ed < (.05 + .3*h2(n, 84, I.seed))*(.5 + Math.abs(p - .5)) + chip*.8) return scale(DEEP_ROCK, .8 + .5*vn(a*3, b*3));      // (its outer edge worn away, never on a line)
    else if (ed < -back - chip) return p < .035 || ed > -back - chip - .07 ? F.j : scale(F.s[n % 3 < 0 ? 0 : n % 3][ed < .16 ? 0 : 1], .96 + .16*h2(n, 83, I.seed) - (vn(a*3, b*3, I.seed + 536) > .68 ? .12 : 0)); }
  const Q = 8, bend = a < Q && b < Q, D = bend ? Q - Math.hypot(Q - a, Q - b) : Math.min(a, b), along = bend ? Math.atan2(Q - b, Q - a)*(Q - 4.5) : b < a ? a : b + 40, F = I.pave.F;
  const wob = (vn(along*.7, D*2, s + 530) - .5)*.1; if (D < 1.36){ if (D > 1.22 + wob*.5) return D > 1.3 ? F.j : F.wet; const n = Math.floor(along/1.45), g = along/1.45 - n, t = h2(n, 3, s + 531), S = F.s[Math.floor(t*3)]; if (g < .035) return F.j; const c = g > .955 || D > 1.13 ? S[0] : D < .12 ? S[2] : S[1]; return scale(c, .94 + t*.14 - (vn(wc*2.2, wr*2.2, s + 532) > .66 ? .1 : 0)); }
  const e = D - 4.5, w = Math.abs(e); if (w > .86 || along > 40 + R.h - 3 || b < a && a > R.w - 3) return 0; const r = Math.abs(w - .42); if (r < .055) return e*(w - .42) < 0 ? 0xffa8a0a4 | 0 || 1 : 0xff6e666c; if (r < .11) return 0xff231e24; const n = Math.floor(along/.78), g = along/.78 - n; if (g < .3 && w < .7 + h2(n, 5, s + 533)*.14){ const k = .8 + h2(n, 6, s + 534)*.4; return scale(g < .07 ? 0xff4a5a74 : g > .25 ? 0xff20262f : 0xff334055, k); } return w < .36 ? mix(flagAt(I, wc, wr, X, Y), F.dust, .3 + .4*vn(wc*3, wr*3, s + 535)) : 0; }

/* the cut face of a pool in a laid floor: its kerb stones, lit at the top, joints down them, dark at the water */
export function lip(I, t, wc, wr, X, Y){ const S = I.pave.F.s, n = Math.floor((wc - wr)*2.2 + 100), q = (wc - wr)*2.2 + 100 - n, T = S[Math.floor(h2(n, 9, I.seed + 524)*3)];
  return t > .8 ? mix(I.pave.F.j, I.pave.F.wet, .5) : q < .12 ? I.pave.F.j : t < .24 ? T[1] : scale(T[2], t < .55 ? .92 : .76); }

/* ------------------------------------------------------------------ the mosaics: 0 ground, 1 a, 2 b, 3 pale, 4 line */
const SKULL = ['..#######..', '.#########.', '###########', '###########', '##ooo#ooo##', '##ooo#ooo##', '###o###o###', '.####o####.', '..#######..', '..#o#o#o#..', '..#o#o#o#..'];
const TAU = Math.PI*2, star = (n, r0, r1, th) => { const a = Math.abs(((th/TAU*n) % 1 + 1.5) % 1 - .5)*2; return r0 + (r1 - r0)*(1 - a); };      // the reach of an n-pointed star at an angle
const MOTIF = {
  skull: (r, th, x, y) => { if (r > .62) return (th/TAU*16 % 1 + 1) % 1 < .16 ? 4 : 1; if (r > .56) return 4; const c = Math.floor((x + .42)/.84*11), q = Math.floor((y + .46)/.84*11), ch = SKULL[q] && SKULL[q][c]; return ch === '#' ? 3 : ch === 'o' ? 4 : 2; },
  star8: (r, th) => { const e = star(8, .3, .78, th); return r < .1 ? 1 : r < e - .06 ? 3 : r < e ? 4 : r > .78 && r < .84 ? 1 : 2; },
  rings: (r, th) => { const n = Math.floor(r*5), q = ((th/TAU*(6 + n*5) + n*.5) % 1 + 1) % 1; return r < .14 ? 1 : (r*5) % 1 < .13 || q < .1 ? 4 : n % 2 ? 1 : 3; },
  compass: (r, th) => { const e = Math.max(star(4, .1, .84, th), star(4, .1, .52, th + TAU/8)); return r < e - .05 ? 1 : r < e ? 4 : r > .6 && r < .66 ? 4 : r < .66 ? 3 : (th/TAU*12 % 1 + 1) % 1 < .1 ? 4 : 2; },
  flake: (r, th) => { const a = Math.abs(((th/TAU*6) % 1 + 1.5) % 1 - .5)/6*TAU, along = r*Math.cos(a), off = r*Math.sin(a); if (r > .84) return 1; return off < .045 || along > .3 && Math.abs(off - (along - .3)*.9) < .045 && along < .5 || along > .55 && Math.abs(off - (along - .55)*.9) < .045 && along < .7 ? 3 : r < .16 ? 3 : 2; },
  rosette: (r, th) => { const p = Math.abs(Math.sin(th*4)), e = .28 + .5*Math.sqrt(p); return r < .13 ? 1 : r < .18 ? 4 : r < e - .05 ? (r < e*.62 ? 3 : 1) : r < e ? 4 : 2; },
  lotus: (r, th) => { const p = Math.abs(Math.cos(th*4)), e = .3 + .46*p; return r < .14 ? 1 : r < e - .05 ? (Math.abs(Math.sin(th*4)) < .22 ? 1 : 3) : r < e ? 4 : 2; },
  sigil: (r, th) => { if (r > .84) return 4; if (r > .76) return 1; const a = Math.abs(((th/TAU*7) % 1 + 1.5) % 1 - .5)/7*TAU; let on = 0; for (const t of [th, th + TAU/7]) { const q = ((t % TAU) + TAU) % TAU; for (let n = 0; n < 7 && !on; n++) if (Math.abs(r*Math.cos(q - n*TAU/7) - .76*Math.cos(TAU*3/14)) < .038) on = 1; } return on ? 1 : r < .1 ? 3 : a < .05 && r > .3 && r < .4 ? 3 : 2; },
  sun: (r, th) => { const e = star(16, .42, .8, th); return r < .34 ? 1 : r < .4 ? 4 : r < e - .04 ? (Math.floor(th/TAU*16 + .5) % 2 ? 3 : 1) : r < e ? 4 : 2; },
  cog: (r, th) => { const t = ((th/TAU*10) % 1 + 1) % 1; return r < .14 ? 1 : r < .3 ? 4 : r < .6 ? 3 : r < .8 ? (t < .5 ? 3 : 2) : r < .84 ? 1 : 2; },
  squares: (r, th, x, y, dx, dy) => { const m = Math.max(Math.abs(dx), Math.abs(dy)), n = (Math.abs(dx) + Math.abs(dy))*.7071; return Math.abs(m - .52) < .05 || Math.abs(n - .52) < .05 ? 1 : r < .2 ? 1 : m < .52 && n < .52 ? 3 : 2; }};
function mosaic(I, M, dx, dy, wc, wr, X, Y){ const F = G.F, s = I.seed, nx = dx/M.R, ny = dy/M.R, r = Math.hypot(nx, ny), m = Math.max(Math.abs(nx), Math.abs(ny)); let k;
  if (m > 1 - .13/M.R*1) return m > 1 - .06/M.R ? F.j : scale(F.a, .85);      // its frame
  if (r > .99) k = 0; else if (r > .92) k = 3; else if (r > .87) k = 4; else k = MOTIF[F.motif](r/.87*.86, Math.atan2(nx + ny, nx - ny), (nx - ny)*.7071/.87, (nx + ny)*.7071/.87, nx/.87, ny/.87);      // (x, y: as the eye sees it, so a picture stands upright)
  vor(wc*4.2, wr*4.2, s + 521); const q = h2(VX, VY, s + 522), bare = vn(wc*.8, wr*.8, s + 523);
  if (q < .035 + (bare > .68 ? .3 : 0)) return V2 - V1 < .2 ? F.j : scale(F.dust, .72);      // tesserae long gone, in patches
  if (k === 4) return F.j; const c = k === 1 ? F.a : k === 2 ? scale(F.b, 1.04) : k === 3 ? F.p : F.s[0][1];
  return scale(c, (V2 - V1 < .1 ? .84 : 1)*(.92 + q*.16) - L(F_NEAR)*.1); }

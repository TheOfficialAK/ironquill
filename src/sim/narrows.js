/* A narrow place on the road (29 Dec, the owner, of a toll's chain on an open meadow: "the entire open area not just the
   path way right", "or that its so dense the only way through is their path"): whoever bars a road does it where the land
   itself closes it in. Four kinds, by the country: a thick wood, a cutting through rock, an old bank grown over with thorn,
   a mere with the road over it on a causeway. narrow() works on a finished piece of road (sim/scene.js buildArea, when its
   land asks for one with land.gap): the growth draws in towards the block, reaches off the picture either way, and falls
   away again; every cell of it is shut, so the road is the only way through. Nothing tall is set where it would hide
   those who meet there. Seeded, and no die of the scene's own is drawn. */
import { hashSeed, rng } from './rng.js';
import { footOf, isTree, isBush } from '../world/catalogue.js';

const FLOOR = 1, WATER = 2;
/* at: cells past the scene's middle the block stands, or a little further; w: half the closed belt; fade: how far its fringe runs */
export const NARROW = {at: 3, w: 2.6, fade: 15};
/* what each kind of place is made of: tall where it hides nobody, low before the eye, and what fills the last cells.
   [piece, weight]; 'tree' is one of the country's own */
const KINDS = {
  wood: {tall: [['tree', 7], ['fx_hazelcopse', 3], ['fx_blackthorn', 1]], low: [['fx_bramblebank', 4], ['fx_deadfall', 2], ['fx_fallenoak', 1], ['fx_gorse', 1]], one: ['fx_bramble', 'f_bush', 'fx_fernbrake']},
  rock: {tall: [['fx_crag', 6], ['fx_outcrop', 2], ['tree', 1]], low: [['fx_boulders', 4], ['fx_outcrop', 3], ['fx_bramblebank', 1]], one: ['fx_bramble', 'f_bush', 'fx_fernbrake']},
  bank: {tall: [['fx_blackthorn', 5], ['tree', 2], ['fx_hazelcopse', 1]], low: [['fx_bramblebank', 3], ['fx_gorse', 2], ['fx_blackthorn', 1]], one: ['fx_bramble', 'f_bush']},
  mere: {tall: [['fx_aldercarr', 1]], low: [['f_reeds', 1]], one: ['f_reeds']}};
/* the kinds a country has */
const LAND = {wood: ['wood', 'rock', 'wood', 'mere'], farm: ['bank', 'wood', 'mere', 'bank'], hills: ['rock', 'wood', 'rock', 'bank'], marsh: ['mere', 'mere', 'wood'], peaks: ['rock'], ash: ['rock'], coast: ['rock', 'bank']};
/* the narrow place a block on this road stands in: its kind and what bars it (a chain or a toll bar), always the same for a seed */
export function gapFor(seed, terrain){ const L = LAND[terrain === 'forest' ? 'wood' : terrain] || LAND.farm, h = hashSeed('narrow', seed); return L[h % L.length] + ((h >>> 8) & 1 ? ':bar' : ':chain'); }
export const NARROW_KINDS = Object.keys(KINDS);

/* d closed in round its road. what: gapFor's word; TR: the country's trees [[id, weight]] */
export function narrow(d, what, seed, TR){
  const [kind, by] = String(what).split(':'), K = KINDS[kind]; if (!K) return d; const {W, H} = d, r = rng(hashSeed('narrows', seed, kind)), mx = Math.floor(d.spots.mid[0]);
  const top = [], bot = []; for (let x = 0; x < W; x++){ let a = -1, b = -1; for (let y = 0; y < H; y++) if (d.road[y*W + x]){ if (a < 0) a = y; b = y; } if (a < 0){ a = Math.floor(H/2); b = a + 1; } top.push(a); bot.push(b); }
  const B = mx + ([0, 1, 2, 3, -1].map(k => NARROW.at + k).find(k => top[mx + k] === top[mx + k - 1] && top[mx + k] === top[mx + k + 1]) || NARROW.at);      // (where the road runs level, so what bars it meets both sides)
  const off = (x, y) => { let m = 99; for (let k = -1; k <= 1; k++){ const X = Math.max(0, Math.min(W - 1, x + k)); m = Math.min(m, y < top[X] ? top[X] - y : y > bot[X] ? y - bot[X] : 0); } return m; };
  /* a slow wander, so no edge of it is a line */
  const ph = [0, 1, 2, 3].map(() => r()*6.28), wave = (t, k) => Math.sin(t*.43 + ph[k]) + .6*Math.sin(t*.91 + ph[(k + 1) % 4]);
  const bend = y => { const o = off(B, y); return o < 4 ? 0 : (y < top[B] ? 1 : -1)*wave(y, 0)*Math.min(1, (o - 3)/5)*1.8; };
  const from = (x, y) => Math.abs(x - B - bend(y)), wide = (x, y) => NARROW.w + (x < B ? .5 : .9)*(1 + wave(y, 1)*.8), mouth = (u, x) => 1 + 1.3*Math.max(0, u - 1) + .5*wave(x, 2);
  const kept = [d.spots.north, d.spots.south, d.spots.mid].filter(Boolean), room = (x, y) => kept.some(p => Math.abs(x + .5 - p[0]) < 1.6 && Math.abs(y + .5 - p[1]) < 1.6);      // (where they stand)
  const shut = new Uint8Array(W*H), tallOK = (x, y) => { for (let hx = mx - 7; hx <= B + 3; hx++) for (let hy = top[hx] - 3; hy <= bot[hx] + 3; hy++){ const s = x + y - hx - hy; if (s > -.6 && s < 6.5 && Math.abs(x - y - hx + hy) < 2.7) return false; } return true; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const o = off(x, y), u = from(x, y); if (o < 2 || u > wide(x, y) || x < B - 1 && room(x, y)) continue; if (o >= Math.max(2, mouth(Math.abs(x - B), x))) shut[y*W + x] = 1; }
  /* the ends of the gap itself, whatever the edge does there */
  for (let y = 0; y < H; y++) for (const x of [B - 1, B, B + 1]) if (off(x, y) >= 2 || x === B && (y < top[B] - 1 || y > bot[B] + 1)) shut[y*W + x] = 1;
  /* what stood there makes way, and what is tall before those who meet */
  const hit = o => { for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) if (shut[y*W + x]) return true; return false; };
  const gone = o => { for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) d.block[y*W + x] = 0; };
  for (const L of [d.objs, d.low]) for (let i = L.length - 1; i >= 0; i--) if (hit(L[i])){ gone(L[i]); L.splice(i, 1); }
  d.props = d.props.filter(p => { const x = Math.floor(p.x), y = Math.floor(p.y), i = y*W + x, tree = isTree(p.type); if (shut[i] || room(x, y) || (tree || isBush(p.type)) && !tallOK(x, y) && (tree || off(x, y) < 4)){ d.block[i] = 0; return false; } return true; });
  for (let i = d.decals.length - 1; i >= 0; i--) if (shut[d.decals[i].r*W + d.decals[i].c]) d.decals.splice(i, 1);
  if (kind === 'mere') for (let i = 0; i < W*H; i++) if (shut[i] && !d.road[i]) d.tiles[i] = WATER;
  /* laid piece by piece from the gap outward, the largest that fits first, till no cell of it is open */
  const full = new Uint8Array(W*H), pick = L => { let n = 0; for (const [, w] of L) n += w; let q = r()*n; for (const [t, w] of L) if ((q -= w) < 0) return t; return L[0][0]; };
  const lay = (type, x, y, closed) => { if (type === 'tree') type = pick(TR); const sprite = type.startsWith('f_') || type === 'boulder', v = Math.floor(r()*4)*(sprite ? 1 : 4) + Math.floor(r()*4), [w, h] = sprite ? [1, 1] : footOf(type, v);
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = yy*W + xx; if (xx >= W || yy >= H || full[i] || (closed ? !shut[i] : shut[i] || d.block[i] || d.tiles[i] !== FLOOR || off(xx, yy) < 4 || room(xx, yy))) return false; }
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ full[yy*W + xx] = 1; if (kind !== 'mere' || !closed) d.block[yy*W + xx] = 1; }
    if (sprite) d.props.push({type, x: x + .5, y: y + .5, v: v & 3, flip: (v & 1) === 1}); else { const o = {type, x, y, w, h, v}; d.objs.push(o); }
    return true; };
  const cells = []; for (let i = 0; i < W*H; i++) if (shut[i]) cells.push([i % W, Math.floor(i/W)]); cells.sort((a, b) => off(...a) - off(...b) || a[0] - b[0] || a[1] - b[1]);
  if (kind === 'mere'){ for (const [x, y] of cells){ const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < W && Y < H && !shut[Y*W + X]; });
      if (edge && r() < .55) lay('f_reeds', x, y, true); else if (off(x, y) > 4 && tallOK(x + 1, y + 1) && r() < .16) lay('fx_aldercarr', x, y, true); } }
  else for (const [x, y] of cells){ if (full[y*W + x]) continue; const L = tallOK(x, y) && tallOK(x + 1, y + 1) ? K.tall : K.low; if (!(lay(pick(L), x, y, true) || lay(pick(L), x, y, true) || lay(L[0][0], x, y, true) || lay(K.one[Math.floor(r()*K.one.length)], x, y, true))) lay('f_bush', x, y, true); }
  /* its fringe: thick against it, a bush and a tree here and there where the open country begins again */
  const side = kind === 'mere' ? {tall: [['tree', 1]], low: [['f_reeds', 3], ['fx_tussocks', 1]]} : kind === 'rock' ? {tall: [['tree', 3], ['fx_outcrop', 1]], low: [['fx_boulders', 1], ['fx_bramble', 2], ['f_bush', 2]]} : {tall: [['tree', 5], ['fx_hazelcopse', 1]], low: [['f_bush', 3], ['fx_bramble', 2], ['fx_fernbrake', 1]]};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const u = from(x, y) - wide(x, y); if (u > NARROW.fade || off(x, y) < 4 + (r() < .5 ? 1 : 0)) continue; const near = Math.max(0, u); if (r() > .62*Math.exp(-near/5)) continue; const open = tallOK(x, y) && tallOK(x + 1, y + 1); if (!open && off(x, y) < 5) continue; lay(pick(open && r() < .6 ? side.tall : side.low), x, y, false); }
  if (d.spots.cover) d.spots.cover = d.spots.cover.filter(([x, y]) => { const i = Math.floor(y)*W + Math.floor(x); return !d.block[i] && d.tiles[i] === FLOOR; });
  d.gap = {kind, by, x: B, y: top[B] - 1, end: bot[B] + 1, at: [B + .5, top[B] + 1]};      // (at: its middle, turned with the ground, scene.js turnArea)
  for (let i = 0; i < 3; i++) d.spots['bar' + i] = [B + .5 - (i & 1)*.4, top[B] - .4 + i*(bot[B] - top[B] + 1.8)/2];      // (people who bar it themselves, side by side across it)
  return d; }

/* what bars the gap from side to side (for the eye, sim/scene.js sceneDress): the chain or the bar over the road, and what
   they dragged up to stop the last of it either side */
export function gapBlock(gap, dx = 0){ const x = gap.x + dx, y = gap.y, out = [], o = (type, X, Y, v, h) => out.push({type, x: X, y: Y, w: 1, h: h || 1, v, low: false, view: true});
  o('tollchain', x, y, gap.by === 'bar' ? 2 : 0, 4); const [a, b] = {wood: ['fx_deadfall', 'ox_hurdles'], rock: ['fx_logpile', 'ox_hurdles'], bank: ['ox_hurdles', 'ox_hurdles'], mere: ['ox_hurdles', 'barrelstack']}[gap.kind];
  return out.concat([[a, y - 1], [b, y + 4]].map(([type, Y]) => ({type, x, y: Y, w: 1, h: 1, v: type.startsWith('fx_') ? 4 : 0, low: false, view: true}))); }
/* open or shut (the chain let down, the bar swung aside): the block of a scene that is over and settled */
export function openGap(d){ if (d.gap && !d.gap.open){ d.gap.open = true; for (const o of d.vobjs || []) if (o.type === 'tollchain') o.v |= 1; } }
/* where a view looks so the whole of it shows with those who come up to it */
export const gapView = (gap, x, y) => [(x + gap.at[0]*1.15)/2.15, (y + gap.at[1]*1.15)/2.15];

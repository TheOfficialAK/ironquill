// The great hall's focal pieces in clear sight (412; the user, 19 Dec, of the great hall on his iPhone: "the pillars block
// the hearth"):
//   world   the Guild Quarter's great hall at ranks D, C, B and S as the hall view lays it (view/hallmap.js): every piece
//           drawn there painted as the game paints it (a 3D piece by the ray-caster, view/propart.js modelPix; a sprite
//           from the atlas), each at its place on the screen at the default view (the projection's own: zoom only scales
//           and the camera only moves the picture). For each focal piece (the hearth, and the high seat: the throne, else
//           the Guild Master's chair) every piece standing SIGHT.tall px or more (a pillar, a statue, a standard, a
//           chandelier, a high-backed settle; never the high table the high seat sits behind by design, nor the chairs
//           beside it) that stands in front of it is laid over it, and the share of the focal piece's own pixels it hides counted.
//           One tall piece hiding more than SIGHT.one of a focal piece, or all of them together more than SIGHT.all, is a
//           fault: the eye has no clear line to it.
// canary(): with the hearth's bay closed again (view/hallrooms.js SIGHT_BAY.on off: the arcade's pillars stood in front of
//           the hearth as before) the pillars before the hearth must be caught.
import fs from 'fs';
import zlib from 'zlib';
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the great hall\'s hearth and high seat in clear sight (412)', AT = 'src/view/hallrooms.js';
export const SIGHT = {one: .08, all: .15, tall: 20};
const SETS = [['E', 0, 0, 5], ['E', 0, 0, 9], ['E', 1, 0], ['D', 2, 1], ['B', 4, 3], ['S', 5, 3]];      // (the hall from its first mending, conditions I and II with its sprites' pillars and hearth, to the seat of the guild with its 3D ones)

/* the atlas pages' alpha, read once (8-bit RGBA, as tools/art writes them) */
let PAGES = null;
function png(file){ const b = fs.readFileSync(file); let p = 8, w = 0, h = 0; const idat = [];
  while (p < b.length){ const n = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); p += 12 + n; if (t === 'IHDR'){ w = d.readUInt32BE(0); h = d.readUInt32BE(4); } else if (t === 'IDAT') idat.push(d); else if (t === 'IEND') break; }
  const raw = zlib.inflateSync(Buffer.concat(idat)), A = new Uint8Array(w*h), st = w*4; let prev = new Uint8Array(st);
  for (let y = 0; y < h; y++){ const f = raw[y*(st + 1)], row = raw.subarray(y*(st + 1) + 1, (y + 1)*(st + 1)), cur = new Uint8Array(st);
    for (let i = 0; i < st; i++){ const a = i >= 4 ? cur[i - 4] : 0, up = prev[i], c = i >= 4 ? prev[i - 4] : 0; let v = row[i];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1; else if (f === 4){ const q = a + up - c, pa = Math.abs(q - a), pb = Math.abs(q - up), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; } cur[i] = v & 255; }
    for (let x = 0; x < w; x++) A[y*w + x] = cur[x*4 + 3]; prev = cur; }
  return {w, h, A}; }

/* the guild at a rank, every room at a tier (as tools/police/depth341.mjs) */
async function guildAt(rank, tier, lt, pts){ await imp('src/view/citymap.js'); const GU = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), HS = await imp('src/sim/hallstage.js'), now0 = Date.now; Date.now = () => 1.7e12;
  const g = GU.newGuild(); Date.now = now0; g.realm.rank = rank; g.rank = rank; g.project = null;
  for (const id of Object.keys(H.ROOMS)) g.rooms[id] = Math.min(H.maxTier(id), H.LODGINGS.includes(id) ? lt : tier);
  if (pts != null){ for (const id of Object.keys(H.ROOMS)) g.rooms[id] = 0; for (const id of Object.keys(H.ROOMS)) if (HS.hallPoints(g) < pts && !H.LODGINGS.includes(id)) g.rooms[id] = 1; }      // (a hall only so far mended: its condition by the points, sim/hallstage.js)
  return g; }

/* every piece drawn in the great hall: its footprint, its height and its opaque pixels on the screen (a set of packed x,y) */
async function hallPieces(g){
  const HM = await imp('src/view/hallmap.js'), PA = await imp('src/view/propart.js'), CA = await imp('src/world/catalogue.js'), RNG = await imp('src/sim/rng.js'), AM = await imp('src/gfx/atlas-meta.js');
  const now0 = Date.now; Date.now = () => 1.7e12; let h; try { h = new HM.HallMap(); h.sync(g, new Set()); } finally { Date.now = now0; }
  const L = h.L, d = L.d, W = d.W, G = L.rooms && L.rooms.great; if (!G || G.state !== 'built') return null;
  const inG = (x, y) => x >= G.x - 1 && x <= G.x + G.w && y >= G.y - 1 && y <= G.y + G.h, out = [], cache = new Map();
  const paint = (type, v) => { const k = type + ':' + v; if (cache.has(k)) return cache.get(k); type = CA.modelOf(type); const mk = PA.MODELS[type]; let P = null;
    if (mk){ const lk = CA.lookOf(v), md = mk(lk, RNG.hashSeed('prop', type, lk), '', 0); md.seed = RNG.hashSeed(type, lk); PA.turnModel(md, CA.rotOf(type, v)); const it = PA.modelPix(md); let r; while (!(r = it.next()).done); P = r.value; }
    cache.set(k, P); return P; };
  for (const o of (h.objs || []).concat(h.r3 || [])){ if (!inG(o.x, o.y) || d.hide && d.hide[Math.floor(o.y)*W + Math.floor(o.x)]) continue; const P = paint(o.type, o.v | 0); if (!P) continue;
    const X = (o.x - o.y)*16 + P.ox, Y = (o.x + o.y)*8 + P.oy, px = new Set(); for (let y = 0; y < P.ch; y++) for (let x = 0; x < P.cw; x++) if (P.out[y*P.cw + x]) px.add((Y + y)*65536 + X + x);
    out.push({type: o.type, x: o.x, y: o.y, w: P.w, h: P.h, hz: P.hz, px, hung: !!o.hung}); }
  if (!PAGES){ const ROOT = new URL('../../', import.meta.url).pathname; PAGES = [png(ROOT + 'assets/atlas.png'), png(ROOT + 'assets/atlas2.png')]; }
  for (const p of d.props){ const cx = Math.floor(p.x), cy = Math.floor(p.y), m = AM.META[p.type]; if (p.r3 || p.off || !m || !inG(cx, cy) || /^d_/.test(p.type)) continue;
    const [sx, sy, w, hh, ax, ay, pg] = m, Pg = PAGES[pg ? 1 : 0], X = Math.round((p.x - p.y)*16 - ax), Y = Math.round((p.x + p.y)*8 + 6 - ay), px = new Set();
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (Pg.A[(sy + y)*Pg.w + sx + x] > 24) px.add((Y + y)*65536 + X + x);
    out.push({type: p.type, x: cx, y: cy, w: 1, h: 1, hz: ay, px, sprite: true}); }
  return {pieces: out, G, cond: L.cond || 0}; }

/* does b stand in front of a (a behind b on the separating axis between their footprints, and not the other way) */
const before = (a, b) => { const E = 1e-6, aB = a.x + a.w <= b.x + E || a.y + a.h <= b.y + E, bB = b.x + b.w <= a.x + E || b.y + b.h <= a.y + E; return aB && !bB; };
/* [name, which pieces, what stands with it by design (the high table the high seat sits behind, the chairs beside it)] */
const FOCAL = [['the hearth', q => /^(grandhearth|greathearth|f_hearth)$/.test(q.type), null], ['the high seat', q => q.type === 'f_throne' || q.type === 'gloryseat', /^(hightable\d|f_table|masterchair|chair|highchair)$/]];
const HIGH_ELSE = q => q.type === 'masterchair';

export async function judge(o){ o = o || {}; const bad = [], rows = [];
  for (const [rank, tier, lt, pts] of o.sets || SETS){ const r = await hallPieces(await guildAt(rank, tier, lt, pts)); if (!r) continue; const where = `The great hall at rank ${rank} (condition ${r.cond})`;
    let seen = 0;
    for (const [name, is, own] of FOCAL){ let foc = r.pieces.filter(is); if (!foc.length && name === 'the high seat') foc = r.pieces.filter(HIGH_ELSE);
      for (const f of foc){ seen++; const n = f.px.size; if (!n) continue; const all = new Set(), worst = [];
        for (const t of r.pieces){ if (t === f || t.hz < SIGHT.tall || own && own.test(t.type) || !before(f, t)) continue; let k = 0; for (const p of t.px) if (f.px.has(p)){ k++; all.add(p); } if (k) worst.push([k/n, t]); }
        worst.sort((a, b) => b[0] - a[0]); rows.push(`${where}: ${name} (${f.type} at ${f.x}, ${f.y}) ${Math.round(all.size/n*100)}% hidden${worst.length ? ' by ' + worst.map(([k, t]) => `the ${t.type} at (${t.x}, ${t.y}) ${Math.round(k*100)}%`).join(', ') : ''}`);
        for (const [k, t] of worst) if (k > SIGHT.one) bad.push(`${where}: the ${t.type} at (${t.x}, ${t.y}) stands in front of ${name} (${f.type} at ${f.x}, ${f.y}) and hides ${Math.round(k*100)}% of it at the default view: move it out of the eye's line or open the arcade there (view/hallrooms.js sightBay)`);
        if (all.size/n > SIGHT.all) bad.push(`${where}: the tall pieces in front of ${name} (${f.type} at ${f.x}, ${f.y}) hide ${Math.round(all.size/n*100)}% of it together (at most ${Math.round(SIGHT.all*100)}%)`); } }
    if (!seen) bad.push(`${where}: no hearth or high seat found in the great hall to look at (the check sees nothing)`);
    /* the hearth's nook (414; the user, 20 Dec: "the hearth should get a larger space without pillars blocking its seats"): no pillar of the arcade beside a hearth on a side wall, from SIGHT_BAY.nook cells before its chimney breast to SIGHT_BAY.front after it */
    const HR = await imp('src/view/hallrooms.js'), NK = HR.SIGHT_BAY;
    for (const f of r.pieces.filter(q => /^(grandhearth|greathearth|f_hearth)$/.test(q.type) && (q.x === r.G.x || q.x === r.G.x + r.G.w - 1))){ const side = f.x === r.G.x ? 1 : -1, y0 = f.y - (NK.nook || 2), y1 = f.y + f.h + (NK.front || 4);
      for (const t of r.pieces){ if (!/^(hallcolumn|ipillar|carvedpost)$/.test(t.type)) continue; const k = (t.x - f.x)*side; if (k >= 1 && k <= (NK.gal || 4) && t.y >= y0 && t.y < y1) bad.push(`${where}: the ${t.type} at (${t.x}, ${t.y}) stands in the hearth's nook (${f.type} at ${f.x}, ${f.y}), among its seats: open the arcade there (view/hallrooms.js SIGHT_BAY.nook, front)`); } } }
  return {bad, rows}; }

export async function world(){ const {bad, rows} = await judge(); const out = bad.map(t => F('error', NAME, t, AT)); out.push(F('info', NAME, rows.join('; ') + '.', AT)); return out; }

/* the canary: the hearth's bay closed (the arcade's pillars standing before it again), they must be caught */
export async function canary(){ const HR = await imp('src/view/hallrooms.js'), HG = await imp('src/sim/hallgrid.js'), on = HR.SIGHT_BAY.on, nk = HG.HEARTH_NOOK.on; let r;      /* (the sim's nook closed too, 414: else it raises no pillar there to catch) */
  try { HR.SIGHT_BAY.on = false; HG.HEARTH_NOOK.on = false; r = await judge({sets: [['S', 5, 3]]}); } finally { HR.SIGHT_BAY.on = on; HG.HEARTH_NOOK.on = nk; }
  return r.bad.some(t => /pillar|column/.test(t) && /hearth/.test(t)); }

/* the canary for the nook: with it closed (SIGHT_BAY.nook 0, the sim's HEARTH_NOOK off), the pillars beside the hearth's seats must be caught */
export async function canaryNook(){ const HR = await imp('src/view/hallrooms.js'), HG = await imp('src/sim/hallgrid.js'), nk = HR.SIGHT_BAY.nook, on = HG.HEARTH_NOOK.on; let r;
  try { HR.SIGHT_BAY.nook = 0; HG.HEARTH_NOOK.on = false; r = await judge({sets: [['S', 5, 3]]}); } finally { HR.SIGHT_BAY.nook = nk; HG.HEARTH_NOOK.on = on; }
  return r.bad.some(t => /nook/.test(t)); }

if (import.meta.url === 'file://' + process.argv[1]){ const r = await world(); for (const f of r) console.log(f.sev, f.text); if (process.argv.includes('--canary')) console.log('canary caught:', await canary(), await canaryNook()); }

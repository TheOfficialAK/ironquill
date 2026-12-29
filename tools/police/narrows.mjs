// Whoever bars the road bars it from side to side (src/sim/narrows.js, 29 Dec; the owner, of a toll's chain on an open
// meadow: anyone could stroll round it). Every kind of narrow place in every country, over many seeds:
//   round   with the block shut there is no way from one end of the road to the other; with it open there is
//   stand   nobody is given a place to stand inside a rock or in water that the plain road would not have given
//   art     every piece laid there, and what bars it, is one the view can draw
//   same    the same seed lays the same place twice, and a road that asks for none is laid as it always was
//   staged  a toll and a rival's block ask for one, and the customs men's bar shuts the only way aboard at the harbour
// Its canary (canary()): a place with one gap left in its growth must be caught.
import { F, ROOT } from './lib.mjs';
const A = 'a barred road', AT = 'src/sim/narrows.js', imp = p => import(`${ROOT}/src/${p}`);
const LANDS = [['farm', 'heartland'], ['farm', 'vellmarch'], ['wood', 'vellmarch'], ['forest', 'vellmarch'], ['hills', 'vellmarch'], ['marsh', 'gloamfen'], ['peaks', 'frostspine'], ['ash', 'cinder']];
const cell = (d, p) => Math.floor(p[1])*d.W + Math.floor(p[0]), shutAt = (d, p) => { const i = cell(d, p); return !!d.block[i] || d.tiles[i] !== 1; };
/* is there a way from the start to the end, with the block shut or not (a step may slip between two corners, as a person would) */
export function way(d, barred, to = d.spots.end){ const {W, H} = d, G = d.gap, seen = new Uint8Array(W*H), Q = [cell(d, d.spots.start)]; seen[Q[0]] = 1;
  while (Q.length){ const i = Q.pop(), x = i % W, y = (i/W) | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++){ const X = x + a, Y = y + b, j = Y*W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || seen[j] || d.block[j] || d.tiles[j] !== 1 || barred && X === G.x && Y >= G.y && Y <= G.end) continue; seen[j] = 1; Q.push(j); } }
  return !!seen[cell(d, to)]; }
export async function run(o = {}){ const out = [], bad = m => { if (out.length < 9) out.push(F('error', A, m, AT)); }; let n = 0; const SC = await imp('sim/scene.js'), {NARROW_KINDS, gapFor, openGap} = await imp('sim/narrows.js'), {MODELS} = await imp('view/propart.js'), {ATLAS} = await imp('gfx/atlas-meta.js').then(m => ({ATLAS: m.META || m.default || m}));
  const drawn = t => t in MODELS || JSON.stringify(ATLAS).includes(`"${t}"`), known = new Map(), has = t => { if (!known.has(t)) known.set(t, drawn(t)); return known.get(t); };
  for (const [terrain, region] of LANDS) for (const k of NARROW_KINDS) for (let s = 1; s <= (o.quick ? 1 : 20); s++){ const land = {terrain, region, gap: `${k}:${s % 2 ? 'chain' : 'bar'}`, ...(s % 3 ? {ph: s*.37} : {})}, seed = s*977, d = SC.buildArea(seed, 'road', land), who = `${k} in ${region} ${terrain}, seed ${seed}`; n++;
    if (o.hole) for (let x = d.gap.x - 9; x <= d.gap.x + 9; x++) for (let y = d.gap.end + 1; y < d.gap.end + 3; y++){ d.block[y*d.W + x] = 0; d.tiles[y*d.W + x] = 1; }
    if (way(d, true)) bad(`${who}: a stranger can walk round it.`); if (!way(d, false)) bad(`${who}: no way through when it is open.`);
    const plain = SC.buildArea(seed, 'road', Object.assign({}, land, {gap: undefined})); for (const q of ['start', 'mid', 'north', 'south', 'set', 'end']) if (d.spots[q] && shutAt(d, d.spots[q]) && !shutAt(plain, d.spots[q])) bad(`${who}: whoever stands at ${q} stands in something.`); for (const q of ['bar0', 'bar1', 'bar2']) if (shutAt(d, d.spots[q])) bad(`${who}: whoever bars it stands in something.`);
    const V = SC.sceneDress('toll', d), C = V.find(q => q.type === 'tollchain'); if (!C || C.x !== d.gap.x || C.y > d.gap.y || C.y + C.h - 1 < d.gap.end) bad(`${who}: what bars it does not reach from side to side.`); for (const q of [...d.objs, ...d.props, ...V]) if (!has(q.type)) bad(`${who}: ${q.type} can not be drawn.`);
    if (s < 3){ const e = SC.buildArea(seed, 'road', land), J = q => JSON.stringify([q.objs, q.props, q.gap, [...q.block]]); if (!o.hole && J(e) !== J(d)) bad(`${who}: laid two ways.`); if (plain.gap || SC.sceneDress('toll', plain).filter(q => q.type === 'tollchain').length !== 1) bad(`${who}: an older toll, with no such place, is not as it was.`); } }
  /* the ground a scene is staged on (src/sim/staging.js): slanting, bending, by rocks, a pool or the sea, turned any way */
  if (!o.quick){ const {layOf} = await imp('sim/staging.js'); for (const key of ['slant', 'bend', 'rock', 'pool', 'shore']) for (const [terrain, region] of LANDS) for (let s = 1; s <= 12; s++){ const seed = s*977, land = {terrain, region, gap: gapFor(seed, terrain)}, who = `${land.gap} on a ${key}, ${region} ${terrain}, seed ${seed}`, d = SC.buildArea(seed, 'road', land, layOf(key, seed)); n++;
    if (way(d, true)) bad(`${who}: a stranger can walk round it.`); if (!way(d, false)) bad(`${who}: no way through when it is open.`); for (const q of ['bar0', 'bar1', 'bar2']) if (shutAt(d, d.spots[q])) bad(`${who}: whoever bars it stands in something.`);
    const t = SC.buildArea(seed, 'road', land, Object.assign(layOf(key, seed), {turn: 1 + s % 3})), C = SC.sceneDress('toll', t).find(q => q.type === 'tollchain'); if (!C || Math.hypot(C.x + C.w/2 - t.gap.at[0], C.y + C.h/2 - t.gap.at[1]) > 1.5 || shutAt(t, t.spots.bar1)) bad(`${who}: turned, what bars it is not in the gap.`); } }
  if (!o.quick){ for (const id of ['toll', 'rivalblock']) if (!SC.SCENES[id].bars) bad(`${id}: bars the road and asks for no narrow place.`); for (const [t] of LANDS) if (new Set([...Array(60).keys()].map(s => gapFor(s*31, t))).size < (t === 'peaks' || t === 'ash' ? 2 : 3)) bad(`${t}: always the same place.`);
    for (let s = 1; s < 6; s++){ const d = SC.buildArea(s*77, 'quay', {}), V = SC.sceneDress('harbourtoll', d); if (!d.gap || !V.some(q => q.type === 'tollchain') || way(d, true) || !way(d, false)) bad(`the harbour, seed ${s*77}: the bar does not shut the way aboard, or never opens.`); } }
  if (!out.length) out.push(F('info', A, `${n} narrow places, none with a way round.`, AT)); return out; }
export const world = () => run();
export const canary = async () => (await run({quick: true, hole: true})).some(f => /walk round/.test(f.text));

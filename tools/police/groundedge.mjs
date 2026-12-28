/* The ground runs on past a map's edge with no seam (423's photos; the user: "there should never be any environmental
   asset that is straight cut like the snow on the floor"): a hunt, a road, a camp, a town and a guild's grounds as they are
   painted, the map's own chunks laid over the pieces past its edge (view/ground.js outTile), read along each side of the
   map: no pixel left bare, and the step in light across the edge's straight line no greater than across lines like it a
   few cells either side. The canaries: the country past the edge an eighth darker, and a hairline of it left out. */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const EDGE = {run: 14, seg: 2, k: 1.7, slack: 2.2, off: [-5, -3.5, 3.5, 5]};
const lum = p => .3*(p & 255) + .59*((p >> 8) & 255) + .11*((p >> 16) & 255);
/* the painted ground of map d as a picture read by cell: at(c, r) its light there, or -1 where nothing is painted */
export function painted(G, d){ const S = G.OUT.S, tiles = new Map(), chunks = new Map(), CH = 24;
  const tile = (tx, ty) => { const k = tx + ',' + ty; let T = tiles.get(k); if (T === undefined){ while ((T = G.outTile(d, tx, ty)) === null); T = T ? T.slice() : null; tiles.set(k, T); } return T; };
  const chunk = (c0, r0) => { const k = c0 + ',' + r0; let K = chunks.get(k); if (!K){ const [u0, v0, u1, v1] = G.chunkBox(c0, r0, CH); K = {u0, v0, w: u1 - u0, px: G.groundChunk(d, c0, r0, CH, u0, v0, u1 - u0, v1 - v0, 'edge').slice()}; chunks.set(k, K); } return K; };
  return (c, r) => { const X = Math.floor((c - r)*16), Y = Math.floor((c + r)*8); let p = 0;
    for (const [u, v] of [[0, 0], [-.1, 0], [.1, 0], [0, -.1], [0, .1]]){ const x = c + u, y = r + v; if (p || x < 0 || y < 0 || x >= d.W || y >= d.H) continue;      // (a pixel on two cells' border is the one's or the other's)
      const K = chunk(Math.floor(x/CH)*CH, Math.floor(y/CH)*CH), i = X - K.u0, j = Y - K.v0; p = i >= 0 && j >= 0 && i < K.w ? K.px[j*K.w + i] || 0 : 0; }
    if (!p){ const tx = Math.floor(X/S), ty = Math.floor(Y/S), T = tile(tx, ty); p = T ? T[(Y - ty*S)*S + X - tx*S] : 0; }
    return p ? lum(p) : -1; }; }
/* the worst of a map's edges: side 0 the row 0, 1 the column 0, 2 the last row, 3 the last column (a guild's: its land's) */
export function seams(at, W, H, mid){ const out = [];
  for (let side = 0; side < 4; side++){ const len = side % 2 ? H : W, a0 = mid && side === 2 ? mid : Math.max(0, len/2 - EDGE.run/2); let bare = 0;
    const p = (t, e) => side === 0 ? at(t, -e) : side === 1 ? at(-e, t) : side === 2 ? at(t, H + e) : at(W + e, t);      // (e: cells out past the edge)
    const step = o => { let s = 0, n = 0; for (let a = a0; a < Math.min(len, a0 + EDGE.run); a += EDGE.seg){ let i = 0, u = 0, k = 0;
        for (let t = a + .03; t < a + EDGE.seg && t < len; t += .06) for (const e of [.05, .12, .2, .3, .42]){ const x = p(t, o - e), y = p(t, o + e); if (x < 0 || y < 0){ bare++; continue; } i += x; u += y; k++; }
        if (k){ s += Math.abs(i - u)/k; n++; } } return n ? s/n : 0; };
    const here = step(0), like = EDGE.off.map(step).reduce((x, y) => x + y)/EDGE.off.length; out.push({side, here, like, bare, bad: bare > 0 || here > like*EDGE.k + EDGE.slack}); }
  return out; }
const CASES = [['road', {region: 'heartland', terrain: 'plain'}], ['hunt', {region: 'heartland', terrain: 'forest'}], ['bf_clearing', {region: 'heartland', terrain: 'forest'}], ['bf_lake', {region: 'frostspine', terrain: 'peaks'}, .9], ['bivouac', {region: 'heartland', terrain: 'plain'}]];
const TOWNS = [['town'], ['saltmere'], ['cinderhold'], ['reedmarsh'], ['coldwater', .9], ['millbrook'], ['halfspan']];
export async function world(){ const G = await imp('src/view/ground.js'), { buildArea } = await imp('src/sim/scene.js'), { hallGrid } = await hall(), out = []; let n = 0;
  const read = (name, d, W, mid) => { for (const s of seams(painted(G, d), W, d.H, mid)){ n++; if (s.bad) out.push(F('error', 'world', `${name}: the ground shows its map's edge (${['the back right', 'the back left', 'the front left', 'the front right'][s.side]} side): a step of ${s.here.toFixed(1)} in light along it against ${s.like.toFixed(1)} beside it, ${s.bare} points bare.`, 'src/view/ground.js outTile')); } };
  for (const [map, land, snow] of CASES){ const d = buildArea(7, map, land); if (snow) G.setGroundSnow(d, {lv: snow, slush: 0, key: 9}); read(map, d, d.W); }
  const { buildCity } = await imp('src/view/citymap.js'); for (const [id, snow] of TOWNS){ const { d } = buildCity(id, []); if (snow) G.setGroundSnow(d, {lv: snow, slush: 0, key: 9}); read(id === 'town' ? 'Greywater' : id, d, d.W); }      // (427: a town's land goes on past its edge: its streets, river, shore, fen, snow and the hill behind a cliff)
  let cells = 0; for (const seed of [77, 11, 42]) for (const [name, d] of await unders(buildArea, seed)){ const A = islands(painted(G, d), d); cells += A.n; if (A.lone.length) out.push(F('error', 'world', `${name}: ${A.lone.length} squares of floor lie alone in the rock past its map's edge, the first at ${A.lone[0]} (seed ${seed}).`, 'src/view/ground.js padded')); }      // (452)
  if (hallGrid) read('the guild grounds', hallGrid, hallGrid.raid.zoneX, 20);
  if (!out.length) out.push(F('info', 'world', `${n} edges of ${CASES.length + TOWNS.length + 1} maps painted on past with no seam; underground, no floor alone in the rock past an edge (${cells} squares run on).`, 'src/view/ground.js')); return out; }
/* every underground map: the scene as built and each stop of an epic journey laid on one (452) */
async function unders(buildArea, seed){ const { SCENES } = await imp('src/sim/scene.js'), X = await imp('src/view/epicrest.js'), out = [], land = {region: 'frostspine', terrain: 'peaks', under: true};
  for (const map of new Set(Object.values(SCENES).map(S => S.map).filter(Boolean))){ let d = null; try { d = buildArea(seed, map, land); } catch { continue; } if (!d || !d.under || !d.fk) continue; out.push([map, d]); for (const id of Object.keys(X.RESTS)) out.push([`${map}, ${id}`, X.restGround(d, id, false).d]); }
  return out; }
/* floor painted past the edge that no floor of the map's own leads to; n: how much is painted there in all */
export function islands(at, d){ const W = d.W, H = d.H, R = 8, rock = new Set(['342d28', '2b2521', '231e1b', '1b1715'].map(h => Math.round(lum(parseInt(h.slice(4) + h.slice(2, 4) + h.slice(0, 2), 16))*100))), on = new Set(), q = [];
  for (let r = -R; r < H + R; r++) for (let c = -R; c < W + R; c++){ if (c >= 0 && r >= 0 && c < W && r < H){ if (d.tiles[r*W + c] === 1) q.push([c, r]); continue; } const v = at(c + .5, r + .5); if (v >= 0 && !rock.has(Math.round(v*100))) on.add(c + ',' + r); }
  const n = on.size; while (q.length){ const [c, r] = q.pop(); for (const [x, y] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) if (on.delete(x + ',' + y)) q.push([x, y]); }
  return {n, lone: [...on]}; }
/* the Guild Quarter's ground, whole */
async function hall(){ const { buildHall } = await imp('src/sim/hallgrid.js'), { newGuild } = await imp('src/sim/guild.js'); const L = buildHall(newGuild()); return {hallGrid: L && L.d}; }
export async function canary(){ const doc = globalThis.document; delete globalThis.document;      // (read as pixels, whatever another canary left behind)
  try { return await caught(); } finally { if (doc !== undefined) globalThis.document = doc; } }
async function caught(){ const G = await imp('src/view/ground.js'), { buildArea } = await imp('src/sim/scene.js'), d = buildArea(7, 'road', CASES[0][1]), at = painted(G, d), past = (c, r) => c < 0 || r < 0 || c >= d.W || r >= d.H;
  const dark = seams((c, r) => at(c, r)*(past(c, r) ? .85 : 1), d.W, d.H), hair = seams((c, r) => c < 0 && c > -.06 ? -1 : at(c, r), d.W, d.H);
  const { buildCity } = await imp('src/view/citymap.js'), T = buildCity('millbrook', []).d, all = seams(painted(G, T), T.W, T.H), {outland, ...cut} = T, was = seams(painted(G, cut), T.W, T.H);      // (a town cut off at its edge, as before 427)
  return dark.filter(s => s.bad).length >= 3 && hair[1].bad && outland && !all.some(s => s.bad) && was.every(s => s.bad); }
/* the open country round a dungeon under the sky (447: it stood on one flat colour past its walls): every setting's, by
   every terrain a site of it has, painted whole, never one tone, the same twice, on past any screen, and laid by
   view/world.js under the dungeon's own ground. land: the canary's own */
export async function sky(land){ if (!globalThis.Image) globalThis.Image = class {}; const G = await imp('src/view/ground.js'), { skyLand } = await imp('src/view/settinglook.js'), { SETTINGS } = await imp('src/sim/settings.js'), { SITES } = await imp('src/sim/realm.js'), { siteRegion } = await imp('src/sim/curios.js'), fs = await import('fs');
  await imp('src/view/openland.js'); const out = [], S = G.OUT.S, seen = new Set(), bad = (who, t) => out.push(F('error', 'world', `the country round an open-air dungeon (${who}): ${t}`, 'src/view/settinglook.js'));
  const tile = (d, x, y) => { let T; while ((T = G.outTile(d, x, y)) === null); return T && T.slice(); };
  for (const s of SITES){ const S0 = SETTINGS[s.set]; if (!S0 || !S0.open) continue; const key = s.set + ' ' + (s.terrain || ''); if (seen.has(key)) continue; seen.add(key);
    const make = () => (land || skyLand)(s.set, s.terrain, siteRegion(s)), d = make(); if (!d || !G.hasOut(d)){ bad(key, 'none is laid.'); continue; }
    const at = seen.size % 2 ? [-3, 2] : [2, -1], T = tile(d, ...at); if (!T){ bad(key, 'nothing painted past the screen.'); continue; }
    let bare = 0, n = 0, m = 0, q = 0; for (let i = 0; i < T.length; i += 7){ if (!(T[i] >>> 24)){ bare++; continue; } const l = lum(T[i]); n++; m += l; q += l*l; }
    if (bare) bad(key, `${bare} pixels left bare.`); if (n && Math.sqrt(Math.max(0, q/n - (m/n)**2)) < 3) bad(key, 'one flat colour.');
    if (seen.size % 5 === 1){ const U = tile(make(), ...at); if (U.some((p, i) => p !== T[i])) bad(key, 'painted another way the second time.'); } }
  const w = fs.readFileSync(new URL('../../src/view/world.js', import.meta.url), 'utf8'); if (!/OD = SKYL \|\| d/.test(w) || !/outTile\(OD,/.test(w)) bad('every one', 'the renderer no longer lays it.');
  if (!out.length) out.push(F('info', 'world', `${seen.size} open-air dungeons' country painted on past their walls (tiles of ${S}).`, 'src/view/settinglook.js')); return out; }
/* a flat country, as before 447, is caught */
export async function skyCanary(){ const doc = globalThis.document; delete globalThis.document; try { const f = await sky(() => null); return f.length && f.every(x => x.sev === 'error') && !(await sky()).some(x => x.sev === 'error'); } finally { if (doc !== undefined) globalThis.document = doc; } }

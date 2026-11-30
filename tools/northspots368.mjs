// Where each of the north's dungeons stands off its node (M6.8, M6.10): the first spot on rings round the node, from 46
// map pixels outwards, on dry ground (no river, lake or sea within its picture's reach), its picture (world/crossings.js
// siteSpot, its foot siteFoot) clear of every place's streets (the north's too, placeStreets, with the realm map check's
// own margin), every older site's picture and every one already placed, the roads' lines and the crossings. Places all
// hundred and ten in one pass, the fifty-eight first. Prints NORTH_OFF and NORTH_OFF2; --write puts them in
// src/sim/northdungeons.js and src/sim/northdungeons2.js.
import fs from 'fs';
import { NODES, SITES, MAP_ROADS } from '../src/sim/realm.js';
import { PLACES, NORTH_PLACES, CONTINENT } from '../src/sim/world.js';
import { NORTH_ROWS } from '../src/sim/northdungeons.js';
import { NORTH_ROWS2 } from '../src/sim/northdungeons2.js';
import { waterAt, placeStreets, siteSpot, siteFoot, mapCrossings, segDist } from '../src/world/crossings.js';
const ROWS2 = new Set(NORTH_ROWS2.map(r => r[0]));
const zones = [...PLACES.filter(P => !P.dyn && NODES[P.node]), ...NORTH_PLACES.filter(P => NODES[P.node])].map(P => { const S = placeStreets(P); return [S.cx, S.cy, S.R]; });
const X = mapCrossings();
const pics = SITES.filter(s => !s.dyn && !s.north).map(s => [...siteSpot(s), siteFoot(s)]);
const at = SITES.filter(s => !s.dyn && !s.north).map(s => [s.x, s.y]);      // (the sites themselves at least 44 apart: tools/police/world67.mjs wants 40)
const segs = []; for (const R of MAP_ROADS) for (let i = 0; i + 1 < R.length; i++){ const a = NODES[R[i]], b = NODES[R[i + 1]]; if (a && b) segs.push([a, b]); }
const sd = (x, y, [a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - a[0])*dx + (y - a[1])*dy)/L)); return Math.hypot(x - a[0] - t*dx, y - a[1] - t*dy); };
const dry = (x, y, r) => { for (let a = 0; a < 16; a++){ if (waterAt(x + Math.cos(a/16*6.283)*(r + 2), y + Math.sin(a/16*6.283)*(r + 2))) return false; } return !waterAt(x, y) && y > CONTINENT.top + 40 && x > 40 && x < CONTINENT.w - 60; };
const out1 = {}, out2 = {};
for (const row of NORTH_ROWS){
  const [id, , grade, , node] = row, [nx, ny] = NODES[node]; let got = null;
  for (let r = 46; r <= 320 && !got; r += 10) for (let k = 0; k < 32 && !got; k++){
    const a = (k*11 % 32)/32*Math.PI*2 + (id.length % 5)*.3, x = Math.round(nx + Math.cos(a)*r), y = Math.round(ny + Math.sin(a)*r*.8);
    if (segs.some(s => sd(x, y, s) < 14)) continue;
    if (at.some(([ax, ay]) => Math.hypot(x - ax, y - ay) < 44)) continue;
    const s = {id, x, y, grade}, [px, py] = siteSpot(s), f = siteFoot(s);
    if (!dry(px, py, f)) continue;
    if (zones.some(([zx, zy, zr]) => Math.hypot(px - zx, py - zy) < zr*.8 + f + 4)) continue;
    if (pics.some(([qx, qy, qf]) => Math.hypot(px - qx, py - qy) < f + qf + 4)) continue;
    if (X.some(c => segDist(px, py, c.a[0], c.a[1], c.b[0], c.b[1]) < f + 6)) continue;
    if (X.some(c => { const sx = (px - py) - (c.x - c.y), sy = (px + py)/2 - (c.x + c.y)/2; return sy > 0 && sy < f*3.2 && Math.abs(sx) < f*1.5; })) continue;
    got = [x - nx, y - ny]; pics.push([px, py, f]); at.push([x, y]); }
  if (!got) throw new Error('no spot for ' + id);
  (ROWS2.has(id) ? out2 : out1)[id] = got; }
const txt = (n, o) => 'export const ' + n + ' = ' + JSON.stringify(o).replace(/"/g, '').replace(/,(?=[a-z])/g, ', ') + ';';
if (process.argv.includes('--write')){
  for (const [p, n, o] of [['src/sim/northdungeons.js', 'NORTH_OFF', out1], ['src/sim/northdungeons2.js', 'NORTH_OFF2', out2]]){
    const s = fs.readFileSync(p, 'utf8'), re = new RegExp('export const ' + n + ' = \\{.*\\};'); if (!re.test(s)) throw new Error('no ' + n + ' in ' + p); fs.writeFileSync(p, s.replace(re, txt(n, o))); } }
console.log(Object.keys(out1).length, Object.keys(out2).length);

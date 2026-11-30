// Where each of the north's dungeons stands off its node (M6.8): the first spot on rings round the node, from 46 to 170
// map pixels, on dry ground (no river, lake or sea within its picture's reach), clear of every place, every older site
// and every one already placed, and off the roads' lines. Prints NORTH_OFF for src/sim/northdungeons.js; --write puts it there.
import fs from 'fs';
import { NODES, SITES, MAP_ROADS } from '../src/sim/realm.js';
import { PLACES, CONTINENT, COAST } from '../src/sim/world.js';
import { NORTH_ROWS, NORTH_OFF } from '../src/sim/northdungeons.js';
import { NORTH_ROWS2 } from '../src/sim/northdungeons2.js';
const SECOND = process.argv.includes('--second'), ROWS2 = new Set(NORTH_ROWS2.map(r => r[0]));      /* (--second: only the fifty-two more, M6.10b, round the fifty-eight as placed) */
import { waterAt } from '../src/world/crossings.js';
const taken = SITES.filter(s => !s.north || (SECOND && !ROWS2.has(s.id))).map(s => [s.x, s.y]), places = PLACES.map(p => NODES[p.node]).filter(Boolean);
const segs = []; for (const R of MAP_ROADS) for (let i = 0; i + 1 < R.length; i++){ const a = NODES[R[i]], b = NODES[R[i + 1]]; if (a && b) segs.push([a, b]); }
const sd = (x, y, [a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - a[0])*dx + (y - a[1])*dy)/L)); return Math.hypot(x - a[0] - t*dx, y - a[1] - t*dy); };
const dry = (x, y) => { for (let a = 0; a < 12; a++){ const q = waterAt(x + Math.cos(a/12*6.283)*16, y + Math.sin(a/12*6.283)*16); if (q) return false; } return !waterAt(x, y) && y > CONTINENT.top + 40 && x > 40 && x < CONTINENT.w - 60; };
const out = {};
for (const [id, , , , node] of NORTH_ROWS.filter(r => SECOND ? ROWS2.has(r[0]) : !ROWS2.has(r[0]))){
  const [nx, ny] = NODES[node]; let got = null;
  for (let r = 46; r <= 170 && !got; r += 12) for (let k = 0; k < 24 && !got; k++){ const a = (k*7 % 24)/24*Math.PI*2 + (id.length % 5)*.3, x = Math.round(nx + Math.cos(a)*r), y = Math.round(ny + Math.sin(a)*r*.8);
    if (!dry(x, y)) continue; if (places.some(p => Math.hypot(p[0] - x, p[1] - y) < 42)) continue; if (taken.some(p => Math.hypot(p[0] - x, p[1] - y) < 40)) continue; if (segs.some(s => sd(x, y, s) < 14)) continue;
    got = [x - nx, y - ny]; taken.push([x, y]); }
  if (!got) throw new Error('no spot for ' + id);
  out[id] = got; }
const txt = 'export const NORTH_OFF' + (SECOND ? '2' : '') + ' = ' + JSON.stringify(out).replace(/"/g, '').replace(/,(?=[a-z])/g, ', ') + ';';
if (process.argv.includes('--write')){ const p = SECOND ? 'src/sim/northdungeons2.js' : 'src/sim/northdungeons.js', s = fs.readFileSync(p, 'utf8').replace(SECOND ? /export const NORTH_OFF2 = \{.*\};/ : /export const NORTH_OFF = \{.*\};/, txt); fs.writeFileSync(p, s); }
console.log(txt);

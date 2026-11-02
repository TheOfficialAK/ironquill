// Furniture in every lasting place (iq-m5-068): the street's and the squares' things, the insides of the buildings (homes,
// inns and taverns apart) and the seats, counted from the layout as built. Run against another tree to compare.
// Usage: node tools/furncount68.mjs [root] [places]   (root: a checkout's folder, default this one)
import path from 'path';
const ROOT = path.resolve(process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), '..'));
const imp = f => import(path.join(ROOT, f));
const CM = await imp('src/view/citymap.js'), C = await imp('src/world/catalogue.js'), W = await imp('src/sim/world.js');
const want = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
const NOT = new Set(['nature', 'wall', 'building', 'decal', 'ground', 'water', 'animal', 'home']);
const SEATY = /^(bench|stonebench|settle|pew|chair|logseat|stumpseat|f_bench|f_stool|f_sauna_bench|f_log|f_stump)$/;
const tot = {street: 0, inside: 0, home: 0, inn: 0, seats: 0, homes: 0, inns: 0};
console.log('place'.padEnd(22), 'street', 'inside', 'per home', 'per inn', 'seats');
for (const P of W.PLACES.filter(p => !p.dyn && (!want || want.has(p.id)))){
  const L = CM.buildCity(P.id), d = L.d, Wd = d.W, owner = new Int32Array(Wd*d.H).fill(-1);
  L.bld.forEach((b, i) => { if (b.open) return; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) owner[y*Wd + x] = i; });
  const n = {street: 0, inside: 0, home: 0, inn: 0, seats: 0};
  const count = (type, x, y) => { const e = C.CATALOGUE[type]; if (!e || NOT.has(e.g) || e.tree || e.unused) return; const i = owner[y*Wd + x];
    if (SEATY.test(type)) n.seats++;
    if (i < 0){ n.street++; return; } n.inside++; const b = L.bld[i]; if (b.svc === 'home') n.home++; if (/^(inn|tavern|longhouse|meadhall)$/.test(b.svc)) n.inn++; };
  for (const p of d.props) count(p.type, Math.floor(p.x), Math.floor(p.y));
  for (const o of L.objs || []) count(o.type, o.x, o.y);
  const homes = L.bld.filter(b => b.svc === 'home' && !b.open).length, inns = L.bld.filter(b => /^(inn|tavern|longhouse|meadhall)$/.test(b.svc)).length;
  for (const k of Object.keys(n)) tot[k] += n[k]; tot.homes += homes; tot.inns += inns;
  console.log(P.name.padEnd(22), String(n.street).padStart(6), String(n.inside).padStart(6), (homes ? (n.home/homes).toFixed(1) : '-').padStart(8), (inns ? (n.inn/inns).toFixed(1) : '-').padStart(7), String(n.seats).padStart(5)); }
console.log('all'.padEnd(22), String(tot.street).padStart(6), String(tot.inside).padStart(6), (tot.home/tot.homes).toFixed(1).padStart(8), (tot.inn/tot.inns).toFixed(1).padStart(7), String(tot.seats).padStart(5));

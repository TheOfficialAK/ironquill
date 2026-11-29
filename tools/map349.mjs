// An ASCII map of the Guild Quarter for a guild at a rank and room tier (iq-m5-349, a layout aid):
//   node tools/map349.mjs [rank] [tier] [x0] [x1] [y0] [y1]
// Buildings by their id's first letter, walls '#', things standing 'o', open floor '.'
const imp = p => import(new URL('../' + p, import.meta.url));
await imp('src/view/citymap.js');
const HG = await imp('src/sim/hallgrid.js');
const { quarterGuild } = await imp('tools/police/quarter168.mjs');
const [rank = 'S', tier = '5', ax0 = '88', ax1 = '140', ay0 = '15', ay1 = '100'] = process.argv.slice(2);
const g = await quarterGuild(rank, +tier, {helpers: 2});
g.realm.tre = g.realm.tre || {}; g.realm.tre.wings = {};
for (const id of ['library', 'observatory', 'bathhouse', 'heroes', 'menagerie']) g.realm.tre.wings[id] = {start: 0, done: 0};
const L = HG.buildHall(g), d = L.d || L, W = d.W;
console.log('QW', HG.QW, 'QH', HG.QH, 'wall', JSON.stringify(HG.WALL_RING), 'east', JSON.stringify(HG.EAST_LANES));
for (const b of L.bld) console.log(b.id, b.x, b.y, b.w, b.h, b.state);
const lab = new Map(); for (const b of L.bld) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) lab.set(y*W + x, b.id[0].toUpperCase());
const objs = new Set(); for (const p of (d.props || []).concat(d.objs || [])) objs.add(Math.floor(p.y)*W + Math.floor(p.x));
for (let y = +ay0; y < +ay1; y++){ let s = String(y).padStart(3) + ' ';
  for (let x = +ax0; x < +ax1; x++){ const i = y*W + x; s += lab.has(i) ? lab.get(i) : objs.has(i) ? 'o' : d.tiles[i] === 0 ? '#' : d.fk && d.fk[i] === 4 ? '.' : ',' ; }
  console.log(s); }

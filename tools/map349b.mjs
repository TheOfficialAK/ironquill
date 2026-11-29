// What stands in a building of the Guild Quarter (iq-m5-349, a layout aid): node tools/map349b.mjs [rank] [tier] [id]
const imp = p => import(new URL('../' + p, import.meta.url));
await imp('src/view/citymap.js');
const HG = await imp('src/sim/hallgrid.js');
const { quarterGuild } = await imp('tools/police/quarter168.mjs');
const [rank = 'S', tier = '5', id = 'staffhouse'] = process.argv.slice(2);
const g = await quarterGuild(rank, +tier, {helpers: 2});
const L = HG.buildHall(g), d = L.d, B = L.bld.find(b => b.id === id);
console.log(B && {state: B.state, x: B.x, y: B.y, w: B.w, h: B.h, doors: B.doors});
if (B) for (const p of (d.props || []).concat(d.objs || [])) if (p.x >= B.x - 1 && p.x < B.x + B.w + 1 && p.y >= B.y - 1 && p.y < B.y + B.h + 1) console.log(p.type, p.x, p.y, p.v, p.m3dir || '');

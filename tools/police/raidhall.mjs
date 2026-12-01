/* RAID-HALL (1 Dec, the user): the treasure room behind the great hall, reached only through it, and the defence spread
   through the hall. path: in our Quarter at several stages and every rival's country, the treasure room's floor reached
   from the raiders' way in, and never once the great hall's floor is shut (walkway() with the hall's cells barred).
   posts: a scouted raid's defenders stand in at least POSTS.least places (the gate, the square, the great hall, the
   treasure door). The canary: the treasure room given a door of its own to the grounds must be caught */
import { F, ROOT } from './lib.mjs';
const imp = p => import(ROOT + '/' + p);
export const POSTS = {least: 3};
function reach(d, from, barred){ const W = d.W, seen = new Uint8Array(W*d.H), q = [from[1]*W + from[0]]; seen[q[0]] = 1;
  while (q.length){ const i = q.pop(), x = i % W, y = (i/W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy, j = ny*W + nx;
      if (nx < 0 || ny < 0 || nx >= W || ny >= d.H || seen[j] || barred(nx, ny)) continue; const t = d.tiles[j]; if (t !== 1 && t !== 3 && t !== 4) continue; if (d.block[j] && t === 1) continue; seen[j] = 1; q.push(j); } }
  return seen; }
export async function pathFaults(breach){ const out = [], bad = what => out.push(F('error', 'raids', what, 'src/sim/hallgrid.js'));
  const HG = await imp('src/sim/hallgrid.js'), RH = await imp('src/sim/rivalhall.js');
  const all = {}; for (const id of ['barracks', 'tavern', 'infirmary', 'yard', 'archive', 'forge', 'armoury', 'chapel', 'vault', 'trophy', 'maproom']) all[id] = 3;
  const cases = [['our Quarter, rank D', {rooms: Object.assign({}, all, {vault: 1}), realm: {rank: 'D', tre: {}, war: {fort: 0}}, clock: 0}, null],
    ['our Quarter, rank S', {rooms: Object.assign({}, all, {vault: 5}), realm: {rank: 'S', tre: {}, war: {fort: 0}}, clock: 0}, null]];
  for (const c of Object.keys(RH.COUNTRY)) cases.push([`a rival's hall in ${RH.COUNTRY[c].name}`, {rooms: all, realm: {rank: 'B', tre: {}, war: {fort: 0}}, clock: 0}, Object.assign(RH.hallLook({id: 9, name: c, ways: 'raider', country: c, home: c}, 3), {country: c})]);
  for (const [what, g, look] of cases){ const L = HG.buildHall(g, {raid: true, look}), d = L.d, V = d.raid.vaultRoom, GR = d.rooms.find(q => q.id === 'great');
    if (!V || !GR){ bad(`${what}: no treasure room or great hall to read.`); continue; }
    if (breach){ const x = V.x + V.w, y = V.y + 2; for (let k = 0; k < 2; k++) d.tiles[y*d.W + x + k] = 1; }      /* (the canary's: a door of its own out to the grounds) */
    const inV = (x, y) => x >= V.x && x < V.x + V.w && y >= V.y && y < V.y + V.h, inG = (x, y) => x >= GR.x && x < GR.x + GR.w && y >= GR.y && y < GR.y + GR.h;
    const cells = []; for (let y = V.y; y < V.y + V.h; y++) for (let x = V.x; x < V.x + V.w; x++) if (d.tiles[y*d.W + x] === 1) cells.push(y*d.W + x);
    const open = reach(d, d.raid.entry, () => false), shut = reach(d, d.raid.entry, inG);
    if (!cells.some(i => open[i])) bad(`${what}: the raiders cannot reach the treasure room at all.`);
    if (cells.some(i => shut[i])) bad(`${what}: the treasure room is reached without crossing the great hall.`); }
  return out; }
export async function postsFaults(){ const out = [], R = await imp('src/sim/run.js'), IT = await imp('src/sim/items.js'), RG = await imp('src/sim/rng.js'), r = RG.rng(3), kit = (c, lv) => IT.starterKit(r, c, lv);
  const names = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Sela', 'Tor', 'Ilsa', 'Garr'], cls = ['knight', 'ranger', 'mage', 'berserker', 'cleric', 'paladin', 'rogue', 'bard'];
  const o = {seed: 4242, level: 30, rooms: {vault: 3, barracks: 2, yard: 2}, vt: 3, scouted: true, wardens: [{name: 'Gareth', cls: 'knight', lv: 28, post: 'gate', room: 'gate', role: 'warden', k: .6}],
    defenders: names.map((n, i) => ({name: n, cls: cls[i], lv: 30, acumen: .7, post: i ? 'home' : 'guard', room: 'great', gear: kit(cls[i], 30)})), raiders: [{cls: 'knight', lv: 30}, {cls: 'mage', lv: 30}, {cls: 'ranger', lv: 30}, {cls: 'cleric', lv: 30}], rival: {name: 'Test', cols: ['#a00', '#ff0']}};
  const run = R.newRaid(o), stands = new Set(run.heroes.filter(h => h.turn).map(h => h.stand));
  if (stands.size < POSTS.least) out.push(F('error', 'raids', `A scouted raid's defence stands in ${stands.size} places (${[...stands].join(', ')}); at least ${POSTS.least} wanted: the gate, the square, the great hall, the treasure door.`, 'src/sim/run.js'));
  return out; }
export async function data(){ return (await pathFaults()).concat(await postsFaults()); }
export async function canary(){ return (await pathFaults(true)).length > 0; }

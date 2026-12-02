// R10b, buildings redesigned (signed off 1 Dec): a town's homes, inns, shops, temples and guildhalls as ranges and bays
// (src/view/rangeart.js, painted by view/buildart.js paintRanged).
//   data  every kind in every country it is built in, at small to great footprints with a front door: each building's
//         solids inside its footprint (eaves, signs and dormers a hand over it), never under the ground; never one great
//         roof (no roof's span across its ridge past MAX_SPAN cells); a door or arch at the ground where the sim has a door;
//         each kind keeps its features (a temple its stained glass, an inn and a shop their signs)
//   world no two neighbouring homes in Greywater, Saltmere, Hrimgard and Cinderhold share a roofline (the same ridges), nor
//         two neighbouring buildings of the Guild Quarter at ranks C and S
// Run on its own: node tools/police/ranges10b.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const QSVC = ['g_great', 'g_barracks', 'g_captains', 'g_mess', 'g_forge', 'g_tavern', 'g_archive', 'g_trophy', 'g_stables', 'g_infirmary', 'g_lodge'], QSIZES = [[8, 6], [14, 9], [34, 25]];
const MAX_SPAN = 6.4, OVER = .8, STAINED = new Set(['cblue', 'cred', 'gold']), SIGNS = new Set(['cred', 'cblue', 'cgreen', 'crimson']);      /* (a hanging sign reaches out over the street) */
const STYLES = ['town', 'capital', 'port', 'village', 'stilt', 'hold', 'mining'], SVCS = ['home', 'inn', 'tavern', 'apothecary', 'temple', 'shrine', 'guild', 'lawhouse'], SIZES = [[4, 3], [6, 5], [9, 8], [14, 12], [8, 14]];
export async function judge(mutate){ await imp('src/view/citymap.js'); const BA = await imp('src/view/buildart.js'), PA = await imp('src/view/propart.js'), bad = []; let n = 0;
  const CASES = []; for (const style of STYLES) for (const svc of SVCS) for (const [w, h] of SIZES) CASES.push([style, svc, w, h, {svc, x: 0, y: 0, w, h, doors: [[Math.floor(w/2), h, 0, 1]]}, {id: 'p-' + style, kind: style === 'capital' ? 'capital' : style === 'village' ? 'village' : 'town', style}]);
  for (const svc of QSVC) for (const t of [1, 3, 5]) for (const [w, h] of QSIZES) CASES.push(['the Quarter, tier ' + t, svc, w, h, {svc, x: 0, y: 0, w, h, doors: [[Math.floor(w/2), h - 1, 0, 1]], tier: t}, {id: 'hall', kind: 'guild'}]);      /* (the Guild Quarter's own, R10b) */
  for (const [style, svc, w, h, B0, P0] of CASES){ const sp = BA.makeSpec(B0, P0); const R = sp.range; if (!R) continue; n++;
    let S = PA.RANGE_BUILD(R.kind, R.land, R.o, w, h, {doors: sp.doors, v: R.v, st: R.st, wall: R.wall, base: R.base, roof: R.roof, tier: R.tier, svc}).solids; if (mutate) S = mutate(S, w, h); const at = `${style} ${svc} ${w}x${h} (${R.kind} ${R.o})`;
    for (const q of S){ const b = q.bb; if (b[0] < -OVER || b[1] < -OVER || b[3] > w + OVER || b[4] > h + OVER){ bad.push(`${at}: a part outside its footprint [${b.slice(0, 2).map(v => v.toFixed(1))} .. ${[b[3], b[4]].map(v => v.toFixed(1))}]`); break; } if (b[2] < -.5){ bad.push(`${at}: a part under the ground`); break; } }
    const roofs = S.filter(q => q.k === 'poly' && q.pl.length === 5 && q.bb[5] - q.bb[2] > 8), big = roofs.find(q => Math.min(q.bb[3] - q.bb[0], q.bb[4] - q.bb[1]) > MAX_SPAN);
    if (big) bad.push(`${at}: one great roof, ${Math.min(big.bb[3] - big.bb[0], big.bb[4] - big.bb[1]).toFixed(1)} cells across its ridge`);
    if (!S.some(q => q.m === 'dark' && q.bb[2] <= .5 && q.bb[4] >= h - .4)) bad.push(`${at}: no door or arch on its front`);
    if (R.kind === 'temple' && !S.some(q => q.glass && STAINED.has(q.m))) bad.push(`${at}: a temple without its stained glass`);
    if ((R.kind === 'inn' || R.kind === 'shop') && !S.some(q => SIGNS.has(q.m))) bad.push(`${at}: no sign on its front`); }
  return {bad, n}; }
/* the neighbour check: every home's ridges (axis, height, span) beside each home within a cell of it */
export async function rooflines(towns = ['town', 'saltmere', 'hrimgard', 'cinderhold']){ const CM = await imp('src/view/citymap.js'), PA = await imp('src/view/propart.js'), bad = []; let n = 0;
  for (const id of towns){ const c = new CM.CityMap(id), H = c.closed.filter(b => b.svc === 'home' && b.spec.range);
    const sig = b => { const R = b.spec.range; return PA.RANGE_BUILD(R.kind, R.land, R.o, b.spec.w, b.spec.h, {doors: b.spec.doors, v: R.v, st: R.st, wall: R.wall, base: R.base, roof: R.roof}).solids.filter(q => q.roof).map(q => [q.roof.ax || 'c', Math.round(q.roof.z1), Math.round((q.bb[3] - q.bb[0])*2), Math.round((q.bb[4] - q.bb[1])*2)].join(',')).sort().join(' '); };
    const S = new Map(H.map(b => [b, sig(b)]));
    for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++){ const a = H[i], b = H[j]; if (a.x > b.x + b.w + 1 || b.x > a.x + a.w + 1 || a.y > b.y + b.h + 1 || b.y > a.y + a.h + 1) continue; n++;
      if (S.get(a) === S.get(b)) bad.push(`${id}: the homes at ${a.x},${a.y} and ${b.x},${b.y} share one roofline`); } }
  /* the Guild Quarter at ranks C and S, every building raised to the rank's tier: no two neighbours (within two cells) alike */
  const HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js'), GU = await imp('src/sim/guild.js'), BA = await imp('src/view/buildart.js');
  for (const [rank, tier] of [['C', 3], ['S', 5]]){ const now1 = Date.now; Date.now = () => 1.7e12; let q; try { q = GU.newGuild(); } finally { Date.now = now1; } q.realm.rank = rank; q.rank = rank;
    for (const id of Object.keys(H.ROOMS)) q.rooms[id] = Math.min(H.maxTier(id), tier);
    const hm = new HM.HallMap(); hm.sync(q, new Set()); const Q = (hm.L.bld || []).filter(b => b.state === 'built').map(b => ({b, sp: BA.makeSpec({svc: b.svc || 'g_great', x: b.x, y: b.y, w: b.w, h: b.h, doors: b.doors || [], tier: Math.max(1, b.tier || 1)}, {id: 'hall', kind: 'guild'})})).filter(o => o.sp.range);
    const sig = sp => { const R = sp.range; return PA.RANGE_BUILD(R.kind, R.land, R.o, sp.w, sp.h, {doors: sp.doors, v: R.v, st: R.st, tier: R.tier}).solids.filter(q => q.roof).map(q => [q.roof.ax || 'c', Math.round(q.roof.z1), Math.round((q.bb[3] - q.bb[0])*2), Math.round((q.bb[4] - q.bb[1])*2)].join(',')).sort().join(' '); };
    const S = new Map(Q.map(o => [o, sig(o.sp)]));
    for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++){ const a = Q[i].b, b = Q[j].b; if (a.x > b.x + b.w + 2 || b.x > a.x + a.w + 2 || a.y > b.y + b.h + 2 || b.y > a.y + a.h + 2) continue; n++;
      if (S.get(Q[i]) === S.get(Q[j])) bad.push(`the Quarter at rank ${rank}: ${a.id} and ${b.id} share one roofline`); } }
  return {bad, n}; }
export async function world(){ const {bad, n} = await rooflines(), out = [];
  for (const b of bad.slice(0, 8)) out.push(F('error', 'the rooflines', b, 'src/view/rangeart.js'));
  if (!bad.length) out.push(F('info', 'the rooflines', `${n} pairs of neighbouring homes, no two sharing a roofline.`, 'src/view/rangeart.js'));
  return out; }
export async function data(){ const {bad, n} = await judge(), out = [];
  for (const b of bad.slice(0, 8)) out.push(F('error', 'the ranges', b, 'src/view/rangeart.js'));
  if (!bad.length) out.push(F('info', 'the ranges', `${n} town buildings as ranges, each inside its footprint, no roof past ${MAX_SPAN} cells across, a door on every front.`, 'src/view/rangeart.js'));
  return out; }
/* the canary: a part pushed past the footprint, one great roof over a whole building and a temple stripped of its glass must be caught */
export async function canary(){ const a = (await judge((S, w, h) => S.concat([Object.assign({}, S[0], {bb: [0, 0, 0, w + 2, h, 10]})]))).bad.some(s => /outside its footprint/.test(s));
  const b = (await judge((S, w, h) => S.concat([{k: 'poly', pl: [0, 1, 2, 3, 4], bb: [0, 0, 40, w, h, 90], m: 'tile'}]))).bad.some(s => /one great roof/.test(s));
  const c = (await judge(S => S.filter(q => !q.glass))).bad.some(s => /stained glass/.test(s));
  return a && b && c && !(await judge()).bad.length; }
if (import.meta.url === `file://${process.argv[1]}`){ for (const f of (await data()).concat(await world())) console.log(f.sev, f.text); console.log('canary', await canary()); }
/* BLD-RE (2 Dec): every building of a place through the range composer but the great cities' grand landmarks (the design
   keeps those as drawn): the poor homes, the hot trades, the yards, the halls, Hrimgard's castle and ice hut, Reedmarsh */
export async function census(towns = ['highmoor', 'saltmere', 'cinderhold', 'hrimgard', 'reedmarsh', 'millbrook', 'cragfoot']){ const CM = await imp('src/view/citymap.js'), bad = []; let n = 0;
  for (const id of towns){ const c = new CM.CityMap(id); for (const b of c.closed){ n++; if (!b.spec || b.spec.range || b.spec.grand) continue; bad.push(`${id}: the ${b.svc} at ${b.x},${b.y} still on the old painting`); } }
  return {bad, n}; }
export async function everyOne(){ const {bad, n} = await census(), out = bad.slice(0, 8).map(b => F('error', 'the old painting', b, 'src/view/rangeart.js'));
  if (!bad.length) out.push(F('info', 'the old painting', `${n} buildings in seven places, every one through the range composer but the great cities' landmarks.`, 'src/view/rangeart.js'));
  return out; }

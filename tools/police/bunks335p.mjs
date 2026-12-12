// Bunks in their places and slept in (iq-m5-335p; the user, 26 Nov, a shot of the Bunkhouse at tier 1: "the drawing
// position is off, and also do heroes actually use the beds or it's just for show"). For the Barracks at every tier and
// each lodging (the Bunkhouse, the Dormer House, the Long Barracks, the Garrison Keep) at each of its tiers, as sim/hallgrid.js lays them
// and src/world/catalogue.js inside3d draws them:
//   apart    no two pieces' cells overlap (a bunk takes its head cell and its foot cell)
//   inside   every bunk's two cells inside its room's floor, never on the hearth or the cell kept clear beside it
//   aisle    the aisle between the rows clear of every piece from end to end
//   model    the bunk's model, at every turn, drawn within its own two cells
//   order    a bunk's parts and its two sleepers drawn before the one-cell thing beside its head (a locker in front of the
//            head's side was drawn under the bunk's upper bed, the bunks seeming to stand through their lockers)
//   walls    nothing hung on a sleeping room's back wall behind a bunk's head, a locker or the hearth
//   sleepers who sleeps where (view/quarterday.js lodgePlan): the Company's own in the Barracks, the captains on Captains'
//            Row, each squad in one lodging, every lodging built slept in by its share, never one full and one empty;
//            (12 Dec) a spare room on Captains' Row lent only when every other bed is taken, and never a hero left
//            bedless while one stands spare
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'bunks in their places and slept in (iq-m5-335p)', LOD = ['barracks', 'bunkhouse', 'dormer', 'longbarracks', 'keep'];

/* the faults of the drawn order of a bunk against the one-cell piece beside its head, read as view/world.js draws them */
export function orderFaults(C, BL, dkFix){ const out = [];
  for (const dir of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const p = {type: 'f_bunk', x: 5.5, y: 5.5, m3: 'bunkbed', m3dir: dir}, P = C.inside3d([p], () => true);
    if (dkFix) for (const o of P) o.dk = (o.dk || 0) - (C.BED_DK || 0);      /* (the canary: the order before the fix) */
    const k = o => o.x + o.y + o.w + o.h - 1 - .01 + (o.dk || 0), last = Math.max(...P.map(k), BL.sleeperKey(p.bed), BL.sleeperKey(p.bedTop));
    // the cells beside the head on the side nearer the eye (+x or +y), not under the bed
    for (const [cx, cy] of [[5 + 1, 5], [5, 5 + 1]]){ const ex = 5 + dir[0], ey = 5 + dir[1]; if (cx === ex && cy === ey) continue;
      if ((cx + cy) > 5 + 5 + 1 || (cx + cy) < Math.max(5 + 5, ex + ey)) continue;      /* (only a cell tied with the bed's front cell in the order) */
      const lk = cx + cy + .99; if (!(lk > last)) out.push(`a bunk laid ${dir.join(',')} is drawn over the piece beside its head at ${cx - 5},${cy - 5} (${last.toFixed(4)} against ${lk.toFixed(4)})`); } }
  return out; }
/* the faults of a night's sleeping plan */
export function planFaults(QD, g, home, beds){ const out = [], plan = QD.lodgePlan(g, home, id => beds[id] || 0), got = {};
  for (const n of home){ const r = plan[n]; if (r) got[r] = (got[r] || 0) + 1; }
  const caps = new Set(((g.squads && g.squads.list) || []).map(q => q.leader)), full = LOD.every(r => (got[r] || 0) >= (beds[r] || 0));
  for (const n of home) if (plan[n] === 'captains' && !caps.has(n) && (!full || home.some(c => caps.has(c) && plan[c] !== 'captains'))) out.push(`${n} is no captain but sleeps on Captains' Row while ${full ? 'a captain has no room there' : 'another bed is free'}`);
  if ((got.captains || 0) < (beds.captains || 0)) for (const n of home) if (!plan[n]){ out.push(`${n} has no bed while Captains' Row has a spare room`); break; }
  for (const r of Object.keys(got)) if (got[r] > (beds[r] || 0)) out.push(`${r} is given ${got[r]} sleepers for ${beds[r] || 0} beds`);
  for (const n of ((g.company || {}).members || [])) if (home.includes(n) && beds.barracks && plan[n] !== 'barracks') out.push(`${n} of the Company sleeps in ${plan[n] || 'nowhere'}, not the Barracks`);
  for (const q of g.squads.list){ if (beds.captains && q.leader && home.includes(q.leader) && plan[q.leader] !== 'captains' && (got.captains || 0) < beds.captains) out.push(`captain ${q.leader} is not on Captains' Row`);
    const rs = new Set(q.members.filter(n => n !== q.leader && home.includes(n)).map(n => plan[n])); if (rs.size > 1) out.push(`squad ${q.id} sleeps in ${[...rs].join(' and ')}`); }
  const built = LOD.filter(r => beds[r]), total = built.reduce((a, r) => a + beds[r], 0), N = home.filter(n => LOD.includes(plan[n])).length;
  if (N >= built.length*2) for (const r of built) if (!got[r]) out.push(`${r} stands empty at night while ${built.filter(q => got[q]).join(', ')} sleep ${N}`);
  for (const r of built) if (N > 8 && beds[r] >= 8 && got[r] > beds[r]*.9 && built.some(q => q !== r && beds[q] >= 8 && (got[q] || 0) < beds[q]*.3)) out.push(`${r} is full while another lodging is nearly empty`);
  void total; return out; }

export async function check(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/hallgrid.js'));
  const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), HG = await imp('src/sim/hallgrid.js'), C = await imp('src/world/catalogue.js'), PA = await imp('src/view/propart.js'), BL = await imp('src/view/bedlay.js'), HR = await imp('src/view/hallrooms.js'), QD = await imp('src/view/quarterday.js');
  const lay = (id, t) => { const g = G.newGuild(); g.realm.rank = 'S'; g.rank = 'S'; Object.assign(g.rooms, {barracks: 3, bunkhouse: 1, captains: 1, longbarracks: 1, keep: 1, dormer: 1}, {[id]: t}); return HG.buildHall(g); };
  const cases = [...[1, 2, 3, 4, 5].map(t => ['barracks', t]), ...['bunkhouse', 'longbarracks', 'keep'].flatMap(id => [1, 2, 3].map(t => [id, t])), ['bunkhouse', 4], ['bunkhouse', 5], ...[1, 2, 3, 4, 5].map(t => ['dormer', t])];
  let seen = 0;
  for (const [id, t] of cases){ const L = lay(id, t), d = L.d, rm = L.rooms[id], name = `${H.ROOMS[id].name} at tier ${t}`; if (!rm || !rm.quarters){ err(`${name} was not laid to test.`); continue; } seen++;
    const inR = (x, y) => x >= rm.x && x < rm.x + rm.w && y >= rm.y && y < rm.y + rm.h;
    const cells = new Map(), take = (x, y, what) => { const k = x + ',' + y; if (cells.has(k)) err(`${name}: ${what} and ${cells.get(k)} share the cell (${x - rm.x}, ${y - rm.y}).`); else cells.set(k, what); };
    const pieces = d.props.filter(p => inR(Math.floor(p.x), Math.floor(p.y))).map(p => ({type: p.type, x: Math.floor(p.x), y: Math.floor(p.y), p})).concat((d.objs || []).filter(o => inR(o.x, o.y)).map(o => ({type: o.type, x: o.x, y: o.y, w: o.w, h: o.h})));
    const hearth = pieces.find(q => q.type === 'f_hearth');
    for (const q of pieces){ if (q.type === 'f_bunk'){ const dir = q.p.m3dir || [0, 0], fx = q.x + dir[0], fy = q.y + dir[1];
        take(q.x, q.y, 'a bunk'); take(fx, fy, 'a bunk\'s foot');
        for (const [x, y] of [[q.x, q.y], [fx, fy]]){ if (!inR(x, y) || d.tiles[y*d.W + x] !== 1) err(`${name}: a bunk's cell (${x - rm.x}, ${y - rm.y}) lies outside the room's floor.`);
          if (hearth && Math.abs(x - hearth.x) + Math.abs(y - hearth.y) <= 1) err(`${name}: a bunk stands on the hearth or the cell kept clear beside it.`); } }
      else for (let yy = q.y; yy < q.y + (q.h || 1); yy++) for (let xx = q.x; xx < q.x + (q.w || 1); xx++) take(xx, yy, q.type); }
    const A = rm.quarters.aisle; if (A) for (let y = A.y; y < A.y + A.h; y++) for (let x = A.x; x < A.x + A.w; x++) if (cells.has(x + ',' + y)) err(`${name}: the aisle is blocked at (${x - rm.x}, ${y - rm.y}) by ${cells.get(x + ',' + y)}.`);
    // the drawn beds: inside3d's turn the layout's, nothing hung behind the tall pieces at the back walls
    const P3 = C.inside3d(d.props.filter(p => inR(Math.floor(p.x), Math.floor(p.y)) && p.type === 'f_bunk').map(p => Object.assign({}, p, {r3: false})), (x, y) => d.tiles[y*d.W + x] === 1);
    for (const o of P3){ const p = o.from; if (p.m3dir && (p.bed.dx !== p.m3dir[0] || p.bed.dy !== p.m3dir[1])) err(`${name}: a bunk is drawn turned another way than it was laid (${p.bed.dx},${p.bed.dy} against ${p.m3dir}).`, 'src/world/catalogue.js'); }
    const B = (L.bld || []).find(b => b.id === id); if (B){ const d2 = Object.assign({}, d, {deco: [], back: new Uint8Array(d.W*d.H).fill(1)}); HR.hangWalls(d2, B, t);
      const tall = new Set(pieces.filter(q => ['f_bunk', 'locker', 'f_hearth', 'loftladder'].includes(q.type)).map(q => q.x + ',' + q.y));
      for (const q of d2.deco){ const k = q.face === 'L' ? q.c + ',' + (q.r + 1) : (q.c + 1) + ',' + q.r; if (tall.has(k)) err(`${name}: ${q.type} hung on the back wall behind a tall piece at (${q.c - rm.x}, ${q.r - rm.y}).`, 'src/view/hallrooms.js'); } } }
  if (!seen) err('No lodging was laid to test.');
  // the model in its own two cells at every turn
  for (let rot = 0; rot < 4; rot++) for (const part of [0, 1, 2, 3]){ const v = C.faced(0 | part << 2 | rot << 4, rot), md = PA.buildModel('bunkbed', v);
    for (const s of md.solids){ const bb = s.bb; if (!bb) continue; if (bb[0] < -.01 || bb[1] < -.01 || bb[3] > md.w + .01 || bb[4] > md.h + .01){ err(`The bunk's model at turn ${rot} reaches past its two cells (${bb.slice(0, 2).map(n => n.toFixed(2))} to ${bb.slice(3, 5).map(n => n.toFixed(2))} in ${md.w} by ${md.h}).`, 'src/view/propart.js'); break; } } }
  // the drawn order beside the head
  for (const f of orderFaults(C, BL)) err(`The drawn order: ${f}.`, 'src/world/catalogue.js');
  // who sleeps where
  { const g = G.newGuild(), names = Object.keys(g.heroes); const base = g.heroes[names[0]]; g.company = {members: names.slice(0, 4)}; const home = names.slice(0, 4);
    for (let i = 0; i < 46; i++){ const n = 'Sleeper ' + i; g.heroes[n] = Object.assign(JSON.parse(JSON.stringify(base)), {name: n}); home.push(n); }
    g.squads = {list: []}; for (let s = 0; s < 6; s++){ const m = home.slice(4 + s*4, 8 + s*4); g.squads.list.push({id: s + 1, leader: m[0], members: m}); }
    for (const beds of [{barracks: 24, bunkhouse: 8, longbarracks: 10, keep: 10, captains: 4}, {barracks: 8, bunkhouse: 16, captains: 0}, {barracks: 24, bunkhouse: 16, longbarracks: 20, keep: 28, captains: 12},
      {barracks: 24, bunkhouse: 24, dormer: 36, captains: 4}, {barracks: 12, bunkhouse: 8, dormer: 12, captains: 12}, {barracks: 8, dormer: 18, captains: 8}]){
      for (const f of planFaults(QD, g, home, beds)) err(`Who sleeps where (${Object.entries(beds).map(([k, v]) => k + ' ' + v).join(', ')}): ${f}.`, 'src/view/quarterday.js'); }
    const spot = {face: {bed: {type: 'bunkbed'}}}, top = {bed: {type: 'bunktop'}};
    if (QD.bedWords('bunkhouse', top) !== 'Asleep in the Bunkhouse, top bunk.') err(`A sleeper in a top bunk is said "${QD.bedWords('bunkhouse', top)}".`, 'src/view/quarterday.js');
    if (!/lower bunk/.test(QD.bedWords('keep', spot))) err('A sleeper in a lower bunk is not said to be in it.', 'src/view/quarterday.js'); }
  { const src = (await import('fs')).readFileSync(new URL('../../src/view/hallmap.js', import.meta.url), 'utf8'), m = src.match(/sleepJob\(g, w, h\)[\s\S]*?const rooms = ([^\n]*)/);
    if (!m || /'captains'/.test(m[1])) err('A hero may fall back to a bed on Captains\' Row outside the night\'s plan (a spare room there is lent only by sim/beds.js bedPlan).', 'src/view/hallmap.js'); }
  if (!out.length) out.push(F('info', NAME, `${seen} lodgings at their tiers: every bunk on its own two cells inside its room, the aisle clear, its model within them, drawn before the piece beside its head; nothing hung behind them; sleepers spread by the beds.`));
  return out; }

/* the canary: the order before the fix, a plan that puts everyone in the Barracks, and one that lends a captain's room while
   a bunk stands free, must each be caught */
export async function canary(){ const C = await imp('src/world/catalogue.js'), BL = await imp('src/view/bedlay.js'), QD = await imp('src/view/quarterday.js'), G = await imp('src/sim/guild.js');
  const a = orderFaults(C, BL, true).length > 0;
  const g = G.newGuild(), home = []; for (let i = 0; i < 20; i++){ const n = 'C' + i; g.heroes[n] = {}; home.push(n); } g.squads = {list: [{id: 1, leader: 'C0', members: ['C0', 'C1', 'C2', 'C3']}]};
  const bad = Object.assign({}, QD, {lodgePlan: (g0, h) => Object.fromEntries(h.map(n => [n, 'barracks']))}), b = planFaults(bad, g, home, {barracks: 24, bunkhouse: 16}).length > 0;
  const c = planFaults(QD, g, home, {barracks: 24, bunkhouse: 16}).length === 0;
  const lend = Object.assign({}, QD, {lodgePlan: (g0, h, bo) => { const P = QD.lodgePlan(g0, h, bo), n = h.find(q => P[q] === 'bunkhouse'); if (n) P[n] = 'captains'; return P; }}), d = planFaults(lend, g, home, {barracks: 12, bunkhouse: 16, captains: 4}).length > 0;
  return a && b && c && d; }

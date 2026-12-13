// Where the lair stands (iq-m5-142; the user's point 4, 7 Nov: "boss rooms should not sit in the middle of a dungeon you
// walk past (unseen, then unlocked, then walked back to): at the end, or somewhere logical"). Measures, over floors as real
// contracts build them (sprawl, grand floors, a Company of four and of six), where the floor's end stands: the lair on
// the last floor, the guardian's stair room above it.
//   static  the end a gateway (another room reached only through it); rooms deeper than its door (walking from the way
//           in); a corridor or loop through it; a barrier barring it far from its door with rooms between
//   live    contracts played: the end passed (a hero stood in it or within a few paces of its door) before the party
//           turned to it, then walked away from; the walk back (paces from where the party stood when it turned to it)
// Usage: node tools/lairplace142.mjs [static|live|both] [seeds a site] [grades e.g. 1,2,5,8] [sites a grade]
import { generateFloor, T } from '../src/sim/dungeon.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { grandOf, bigOf, GRAND_FLOOR } from '../src/sim/trip.js';
import { placeWhere } from '../src/sim/puzzles.js';

const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const open = (d, i, all) => { const v = d.tiles[i]; if (d.block && d.block[i]) return false; return v === T.FLOOR || v === T.STAIRS || v === T.WATER && false || (all && (v === T.SEAL || v === T.GATE)); };
/* walking distance from a set of cells over the floor (barriers open when all) */
export function distFrom(d, starts, all, skip){
  const D = new Int32Array(d.W*d.H).fill(-1), q = []; for (const s of starts) if (D[s] < 0){ D[s] = 0; q.push(s); }
  for (let qi = 0; qi < q.length; qi++){ const i = q[qi], x = i % d.W, y = (i / d.W) | 0;
    for (const [dx, dy] of N4){ const j = (y + dy)*d.W + x + dx; if (x + dx < 0 || y + dy < 0 || x + dx >= d.W || y + dy >= d.H || D[j] >= 0 || (skip && skip[j]) || !open(d, j, all)) continue; D[j] = D[i] + 1; q.push(j); } }
  return D;
}
const cellsOf = (d, rm) => { const out = []; for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const i = y*d.W + x; if (d.roomOf[i] === rm.id && d.tiles[i] !== T.VOID) out.push(i); } return out; };
/* a floor's end as the static measures read it */
export function endFacts(d){
  const end = d.rooms[d.exit], start = Math.floor(d.start[1])*d.W + Math.floor(d.start[0]), endC = cellsOf(d, end), inEnd = new Uint8Array(d.W*d.H); for (const i of endC) inEnd[i] = 1;
  const D = distFrom(d, [start], true), doorD = Math.min(...endC.map(i => D[i] >= 0 ? D[i] : 1e9));
  const noEnd = distFrom(d, [start], true, inEnd), others = d.rooms.filter(q => q.id !== end.id && q.type !== 'vault' && q.type !== 'secret' && q.id !== d.entrance);
  const reachOf = (DD, q) => Math.min(...cellsOf(d, q).map(i => DD[i] >= 0 ? DD[i] : 1e9));
  const gateway = others.some(q => reachOf(noEnd, q) >= 1e9);
  const deeper = others.filter(q => reachOf(D, q) > doorD).length;
  // a barrier barring the end: the farthest one on the way and how many rooms lie between it and the end's door
  let sealGap = null;
  if (d.puzzles && d.puzzles.length){ const bar = d.puzzles.filter(p => p.role === 'way' || p.role === 'bridge');
    if (bar.length){ const shut = new Uint8Array(d.W*d.H); for (const p of bar) for (const i of p.cells) shut[i] = 1;
      const D0 = distFrom(d, [start], false, shut); if (reachOf(D0, end) >= 1e9){
        // the seal nearest the end: walking from the end's door to each barrier's cells, with the barriers shut
        const De = distFrom(d, endC, false, shut); let best = 1e9; for (const p of bar) for (const i of p.cells){ const x = i % d.W, y = (i / d.W) | 0; for (const [dx, dy] of N4){ const j = (y + dy)*d.W + x + dx; if (De[j] >= 0) best = Math.min(best, De[j]); } }
        const between = others.filter(q => reachOf(D0, q) >= 1e9 && reachOf(De, q) < 1e9).length; sealGap = {paces: best, rooms: between}; } } }
  return {gateway, deeper, rooms: others.length, doorD, sealGap, loop: (d.edges || []).some(e => e.loop && (e.a === end.id || e.b === end.id))};
}
export function sites(grades, per){ const out = []; for (const gr of grades){ const pool = SITES.filter(s => s.grade === gr && !s.dyn), gs = pool.filter(s => grandOf(s)), ps = pool.filter(s => !grandOf(s));
  out.push(...ps.slice(0, Math.max(1, per - (gs.length ? 1 : 0))), ...gs.slice(0, 1)); } return out; }
export function staticPass(grades, seeds, per){
  const S = {floors: 0, gateway: 0, deeper: 0, deep0: 0, rooms: 0, loop: 0, sealed: 0, sealFar: 0, sealRooms: 0, lair: {floors: 0, gateway: 0, deep0: 0, sealed: 0, sealFar: 0, sealRooms: 0}, stair: {floors: 0, gateway: 0, deep0: 0, sealed: 0, sealFar: 0, sealRooms: 0}}, t0 = Date.now();
  for (const site of sites(grades, per)) for (const big of [0, 2]) for (let s = 0; s < seeds; s++){ const G = GRADES[site.grade], grand = grandOf(site), bg = big ? bigOf(site, 6) : 0, NF = G.floors + (bg >= 2 ? 1 : 0) + (GRAND_FLOOR(site) ? 1 : 0);
    if (big && !bg) continue;
    for (let f = 0; f < NF; f++){ const d = generateFloor(9100 + s*131 + site.grade*7, f, {floors: NF, grade: site.grade, final: G.final, lts: [], sprawl: true, grand, big: bg, where: placeWhere(site)});
      const F = endFacts(d), k = d.lastFloor ? S.lair : S.stair; S.floors++; k.floors++;
      if (F.gateway){ S.gateway++; k.gateway++; } S.deeper += F.deeper; S.rooms += F.rooms; if (F.deeper === 0){ S.deep0++; k.deep0++; } if (F.loop) S.loop++;
      if (F.sealGap){ S.sealed++; S.sealRooms += F.sealGap.rooms; k.sealed++; k.sealRooms += F.sealGap.rooms; if (F.sealGap.paces > 6){ S.sealFar++; k.sealFar++; } } } }
  const p = (a, b) => (100*a/Math.max(1, b)).toFixed(0) + '%';
  console.log(`static: ${S.floors} floors (${S.lair.floors} lairs, ${S.stair.floors} guardians' stairs) in ${((Date.now() - t0)/1000).toFixed(0)} s`);
  console.log(`  the end a gateway to other rooms: ${p(S.gateway, S.floors)} (lairs ${p(S.lair.gateway, S.lair.floors)}, stairs ${p(S.stair.gateway, S.stair.floors)}); a loop through it ${p(S.loop, S.floors)}`);
  console.log(`  the deepest room (no room beyond its door): ${p(S.deep0, S.floors)} (lairs ${p(S.lair.deep0, S.lair.floors)}, stairs ${p(S.stair.deep0, S.stair.floors)}); rooms deeper than it ${p(S.deeper, S.rooms)} of the rooms`);
  console.log(`  barred by a barrier: ${S.sealed} floors; the barrier more than 6 paces from its door ${p(S.sealFar, S.sealed)}; rooms between the barrier and the end ${(S.sealRooms/Math.max(1, S.sealed)).toFixed(2)} a floor`);
  for (const [nm, k] of [['lairs', S.lair], ['stairs', S.stair]]) console.log(`    ${nm}: barred ${k.sealed} of ${k.floors}; the barrier more than 6 paces from the door ${p(k.sealFar, k.sealed)}; rooms between ${(k.sealRooms/Math.max(1, k.sealed)).toFixed(2)}`);
  return S;
}
export async function livePass(grades, seeds, per){
  const R = await import('../src/sim/run.js'), { realOpts } = await import('./realopts.mjs');
  const S = {floors: 0, passed: 0, entered: 0, seenAway: 0, back: 0, backPassed: 0, runs: 0, won: 0, mins: 0, lair: {floors: 0, passed: 0, back: 0}, stair: {floors: 0, passed: 0, back: 0}}, t0 = Date.now();
  for (const site of sites(grades, per)) for (let s = 0; s < seeds; s++){ const seed = 7300 + s*53 + site.grade*11, o = realOpts(site, seed, 3 + s); o.seed = seed; o.level = site.level;
    o.party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Sefa', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = R.newRun(o); let fl = -1, M = null; S.runs++;
    const close = () => { if (!M || M.done) return; M.done = true; };
    while (!run.result && run.t < 12000){ R.step(run);
      if (run.floorIdx !== fl){ close(); fl = run.floorIdx; const d = run.d, endC = cellsOf(d, d.rooms[d.exit]); M = {d, endC, near: false, min: 1e9, at: null, done: false, entered: false}; }
      if (run.tick % 20 || M.done) continue;
      const d = M.d, L = run.heroes.find(h => !h.downed && !h.dead); if (!L) continue;
      const turned = d.lastFloor ? (run.engaging || run.door) : run.descending;
      if (!M.Dend) M.Dend = distFrom(d, M.endC, true);
      const li = Math.floor(L.y)*d.W + Math.floor(L.x), dd = M.Dend[li] >= 0 ? M.Dend[li] : 999;
      if (d.roomOf[li] === d.exit) M.entered = true;
      if (turned){ M.at = dd; M.done = true; const k = d.lastFloor ? S.lair : S.stair; S.floors++; k.floors++; S.back += dd; k.back += dd;
        const errand = M.near && dd > 12 && !M.gateAtNear && run.keyHeld && (run.gen || 1) >= 3; if (errand) S.keyErrand = (S.keyErrand || 0) + 1;      /* (a vault key in hand, won before or after they came by the end, with its vault still shut sends them to find the vault first, sim/keyguard.js, DUNGEON_GEN 3: an errand, not the end passed by; The Quiet Bells and The Mire Fane seed 7355) */
        const passed = M.near && dd > 12 && !errand; if (passed){ S.passed++; k.passed++; S.backPassed += dd; k.backP = (k.backP || 0) + dd; } if (M.entered) S.entered++; if (M.seen && dd > 12) S.seenAway++; continue; }
      if (!M.seen && M.endC.some(i => run.explored[i])) M.seen = true;
      if (run.inFight) M.fightT = run.t; if (dd <= 3 && !(run.t - (M.fightT ?? -1e9) < 10)){ if (!M.near) M.gateAtNear = run.gateOpen || run.vaultLeft; M.near = true; } M.min = Math.min(M.min, dd); }      /* (a party carried into the end's room by a fight, finishing it there and going back to the room it was clearing, has not passed the end by: only a visit of its own counts, Quietbells seed 7355, iq-m5-405) */
    if (run.result && run.result.won) S.won++; S.mins += run.t/60; }
  const p = (a, b) => (100*a/Math.max(1, b)).toFixed(0) + '%';
  console.log(`live: ${S.runs} contracts (won ${S.won}, about ${(S.mins/Math.max(1, S.runs)).toFixed(0)} min each), ${S.floors} floors turned to their end, in ${((Date.now() - t0)/1000).toFixed(0)} s`);
  console.log(`  the end passed before the party turned to it: ${p(S.passed, S.floors)} (lairs ${p(S.lair.passed, S.lair.floors)}, stairs ${p(S.stair.passed, S.stair.floors)}); entered early ${p(S.entered, S.floors)}`);
  console.log(`  the walk back to it (paces from where the party turned, when it had passed it): ${(S.backPassed/Math.max(1, S.floors)).toFixed(1)} a floor (lairs ${((S.lair.backP || 0)/Math.max(1, S.lair.floors)).toFixed(1)}, stairs ${((S.stair.backP || 0)/Math.max(1, S.stair.floors)).toFixed(1)}); ${(S.backPassed/Math.max(1, S.passed)).toFixed(1)} when passed`);
  console.log(`  the end glimpsed (any of its cells in view) and the party more than 12 paces off when it turned: ${p(S.seenAway, S.floors)}; the distance to the end when it turned, all floors: ${(S.back/Math.max(1, S.floors)).toFixed(1)}`);
  return S;
}
if (import.meta.url === 'file://' + process.argv[1]){
  const mode = process.argv[2] || 'static', seeds = +(process.argv[3] || 4), grades = (process.argv[4] || '1,2,3,4,5,6,7,8').split(',').map(Number), per = +(process.argv[5] || 2);
  if (mode === 'static' || mode === 'both') staticPass(grades, seeds, per);
  if (mode === 'live' || mode === 'both') await livePass(grades, seeds, per);
}

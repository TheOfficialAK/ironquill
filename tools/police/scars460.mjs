// what fights break, and who puts it right (src/sim/scars.js, src/view/roomscars.js; the user, 29 Dec: realistic, or "it'd
// always just be slowly destroyed till nothingness"):
//   it is mended   a place broken in as much as it may be, visit after visit for a year, never holds more than its ceiling,
//                  its worst quarter no worse than its first, and left alone it is whole again; only the great mark stays
//   what holds     a column goes only where enough others stand, a wall only where it is plain, nothing at a door, a stair or
//                  on a raised floor, two things a room at most, never the same thing twice; the same floor the same scars
//   looks only     a contract played with it and without it is the same contract
// Its canary (canary()): scars that are never mended.
import { F, ROOT } from './lib.mjs';
const A = 'what fights break, and who mends it', FILE = 'src/sim/scars.js', imp = p => import(ROOT + '/' + p);
const REST = 90;      // days it is then left alone
async function year(SC, gap, days){ const st = {}, {SCAR, KINDS} = SC, n = [], raw = []; let k = 0; for (let d = 0; d < days + REST; d++){ const L = (st.scars || []).filter(q => SC.livedDays(st, q[6], d) < SCAR.last[KINDS[q[0]]]), open = L.filter(q => SC.stageOf(SC.livedDays(st, q[6], d)) < 2).length;
    if (d < days && d % gap === 0) SC.mergeScars(st, {scar: Array.from({length: Math.min(SCAR.visit, Math.max(0, SCAR.open - open))}, () => ({rec: [k++ % KINDS.length, 0, 'guard', 0, 5, 5]}))}, d);
    const now = (SC.scarsFor(st, d, 'undead', 0) || {l: []}).l; n.push(now.length); raw.push(now.filter(q => q[6] < 2).length); }
  return {n, raw, rows: (st.scars || []).length, great: (SC.scarsFor(st, days + REST - 1, 'undead', 0) || {}).g}; }
/* the faults in a place's year (pure) */
function judgeYear(R, gap, days, SCAR){ const out = [], q = Math.floor(days/4), sum = (L, a, b) => L.slice(a, b).reduce((x, y) => x + y, 0)/(b - a), who = `a place fought in every ${gap} days`;
  if (Math.max(...R.n) > SCAR.place) out.push(`${who} holds ${Math.max(...R.n)} scars, over its ${SCAR.place}.`);
  if (Math.max(...R.raw) > SCAR.open) out.push(`${who} lies broken in ${Math.max(...R.raw)} places at once, over its ${SCAR.open}.`);
  if (sum(R.n, days - q, days) > sum(R.n, 0, q) + 1) out.push(`${who} grows worse: ${sum(R.n, 0, q).toFixed(1)} scars standing in its first quarter, ${sum(R.n, days - q, days).toFixed(1)} in its last.`);
  if (gap > SCAR.mend && R.raw.slice(0, days).filter(x => x).length > days*.6) out.push(`${who} lies broken most days, nobody mending it.`);
  if (R.n[days + REST - 1]) out.push(`${who} still has ${R.n[days + REST - 1]} scars ${REST} days after the last fight.`);
  if (R.great !== 2) out.push(`${who} lost the mark where its master fell.`); return out; }
export async function data(){ const SC = await imp('src/sim/scars.js'), out = []; for (const gap of [1, 3, 6, 14]) for (const t of judgeYear(await year(SC, gap, 360), gap, 360, SC.SCAR)) out.push(F('error', A, FILE, t)); return out; }
async function setup(id, seed, scars){ const [RU, RO, RL] = await Promise.all([imp('src/sim/run.js'), imp('tools/realopts.mjs'), imp('src/sim/realm.js')]); const s = RL.SITES.find(q => q.id === id); return RU.newRun(Object.assign(RO.realOpts(s, seed, 4), scars === undefined ? {} : {scars})); }
export async function floors(){ const SC = await imp('src/sim/scars.js'), {T} = await imp('src/sim/dungeon.js'), out = []; let laid = 0;
  for (const [id, seed] of [['blackwater', 173], ['hollowmere', 7], ['palewatch', 7], ['ashfen', 2000], ['gloamfen', 2001]]){ const S = {l: [[0, 0, 'guard', 0, 5, 5, 0], [1, 0, 'guard', 1, 0, 5, 1], [2, 0, 'loot', 0, 5, 5, 2], [3, 0, 'guard', 0, 2, 2, 0], [4, 0, 'shrine', 0, 5, 5, 1]], fam: 'undead'};
    const run = await setup(id, seed, S), d = run.d, L = SC.laid(run).list, at = (x, y) => d.tiles[y*d.W + x], bad = t => out.push(F('error', A, FILE, `${id}: ${t}`)); laid += L.length; const seen = new Set(), rooms = {};
    for (const s of L){ const key = s.x + ',' + s.y; if (seen.has(key)) bad(`two scars on one spot (${key}).`); seen.add(key); if ((rooms[s.rm] = (rooms[s.rm] || 0) + 1) > SC.SCAR.room) bad('more broken in a room than it may hold.');
      if (s.k === 'col'){ const r = d.rooms.find(r => r.id === s.rm), n = d.props.filter(p => p.type === 'ipillar' && !p.part && d.roomOf[Math.floor(p.y)*d.W + Math.floor(p.x)] === r.id).length; if (n - 1 < SC.SCAR.stand) bad(`a column down in a room with ${n - 1} left to hold the roof.`); }
      if (s.k === 'wall' && (at(s.x, s.y) !== T.VOID || at(s.x + s.f, s.y + 1 - s.f) !== T.FLOOR || [0, 1].some(k => (d.deco || []).some(q => /torch|sconce/.test(q.type) && q.c === s.x + (s.f ? 0 : k) && q.r === s.y - (s.f ? k : 0))))) bad('a wall broken at a doorway or under a light.');
      if (s.n) for (let k = 1; k <= s.n; k++){ const x = s.x + s.dx*k, y = s.y + s.dy*k; if (at(x, y) !== T.FLOOR || d.roomOf[y*d.W + x] !== s.rm || d.props.some(p => Math.floor(p.x) === x && Math.floor(p.y) === y)) bad('a column lies across a doorway, a stair or something standing.'); }
      if (s.k === 'crack' && (at(s.x, s.y) !== T.FLOOR || d.elev && d.elev[s.y*d.W + s.x])) bad('a crater off the open floor.'); }
    const run2 = await setup(id, seed, S); if (JSON.stringify(SC.laid(run2).list) !== JSON.stringify(L)) bad('the same floor finds its scars elsewhere the second time.'); }
  if (laid < 10) out.push(F('error', A, FILE, `only ${laid} of 25 scars found a place on five floors: the check has nothing to look at.`)); return out; }
export async function live(){ const SC = await imp('src/sim/scars.js'), RU = await imp('src/sim/run.js'), out = [], play = async on => { SC.SCAR.on = on; try { const run = await setup('ashfen', 2000), n = 6400; for (let i = 0; i < n && !run.result; i++) RU.step(run); return {t: JSON.stringify([run.t, run.gold, run.heroes.map(h => [h.x, h.y, h.hp]), run.foes.map(f => [f.id, f.x, f.y, f.hp])]), n: (run.scar || []).length}; } finally { SC.SCAR.on = true; } };
  const a = await play(true), b = await play(false); if (a.t !== b.t) out.push(F('error', A, FILE, 'a contract plays out differently with the breaking on: it must change nothing but the look.')); if (!a.n) out.push(F('error', A, FILE, 'nothing broke in a contract known to break something: the check has nothing to compare.')); return out; }
export async function canary(){ const SC = await imp('src/sim/scars.js'), was = SC.SCAR.last; SC.SCAR.last = {col: 1e9, wall: 1e9, crack: 1e9, burn: 1e9, smash: 1e9}; try { return judgeYear(await year(SC, 6, 360), 6, 360, SC.SCAR).length ? null : 'scars that are never mended were not caught.'; } finally { SC.SCAR.last = was; } }

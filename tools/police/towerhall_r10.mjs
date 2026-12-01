// R10, the tower's round halls played: one ordinary floor of every band each way, to its end, with no crash (a summon with no
// body crashed Spire floor 33, statsFor), every hall round. The roster as sim/epic.js epicDeepOpts builds it.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the tower\'s round halls', AT = 'src/sim/dungeon.js';
export async function playFloor(way, n, seed){ const R = await imp('src/sim/run.js'), C = await imp('src/sim/climb.js'), M = await imp('src/sim/monsters.js');
  const S = C.climbStages(way, n, n)[0], fams = S.fams.filter(f => (M.FAMILIES || {})[f] || f === 'construct' || f === 'drowned');
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: S.level}));
  const run = R.newRun({seed, party, grade: S.grade, level: S.level, floors: 1, grand: 2, sprawl: true, weather: null, pzAvoid: [], name: S.name, site: null,
    monsters: M.epicRoster(fams, S.grade, seed), finalBoss: 'gravecaller', deathmark: false, where: {kind: S.where.kind, set: S.set, terrain: S.where.terrain, band: S.band, way, n}});
  while (!run.result && run.t < 30000) R.step(run); return {S, run}; }
export async function sim(){ const out = [];
  for (const way of ['spire', 'roots']) for (let b = 1; b <= 10; b++){ const n = (b - 1)*10 + 3;
    try { const {S, run} = await playFloor(way, n, 7100 + n); if (!run.d.rooms[0].round) out.push(F('error', AREA, `${S.name}: the hall is not round.`, AT));
      if (!run.result) out.push(F('error', AREA, `${S.name}: the floor never ended (${Math.round(run.t)} s).`, AT)); }
    catch (e){ out.push(F('error', AREA, `${way} floor ${n}: the floor crashed: ${String(e && e.message || e).slice(0, 160)}`, AT)); } }
  return out; }

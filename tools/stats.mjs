import { newRun, step } from '../src/sim/run.js';
const n = +(process.argv[2] || 6); const agg = {talks: 0, lines: 0, searches: 0, equips: 0, rev: 0, rises: 0, camps: 0, t: 0, roomsFrac: 0, floors: 0, repeatsInRun: 0};
const heard = [];
for (let s = 1; s <= n; s++){
  const run = newRun({seed: s*7919, heard}); let lastDir = null, ids = new Set(), fl = run.floorIdx;
  let seenFrac = [];
  while (!run.result && run.t < 5400){
    const L = run.heroes[0], x = L.x, y = L.y; const f = run.floorIdx;
    if (f === fl && run.fade > 0 && run.fade < .06){ const rs = run.d.rooms.filter(r => r.type !== 'vault'); seenFrac.push(rs.filter(r => run.roomSeen[r.id]).length / rs.length); }
    step(run);
    for (const e of run.events){ if (e.type === 'talk'){ agg.talks++; if (ids.has(e.id)) agg.repeatsInRun++; ids.add(e.id); heard.push(e.id); } if (e.type === 'equip') agg.equips++; if (e.type === 'rise') agg.rises++; if (e.type === 'camp') agg.camps++; if (e.type === 'log' && e.kind === 'talk') agg.lines++; }
    if (run.events.some(e => e.type === 'smash' || e.type === 'dust')) agg.searches++;
    const dx = L.x - x, dy = L.y - y; if (Math.hypot(dx, dy) > .02 && !run.inFight && !L.act){ const a = Math.atan2(dy, dx); if (lastDir !== null){ let da = Math.abs(a - lastDir); if (da > Math.PI) da = 2*Math.PI - da; if (da > 2.5) agg.rev++; } lastDir = a; }
    fl = run.floorIdx;
  }
  agg.t += run.t; agg.roomsFrac += seenFrac.reduce((a, b) => a + b, 0); agg.floors += seenFrac.length;
}
console.log({runs: n, minsPerRun: (agg.t/n/60).toFixed(1), convosPerRun: (agg.talks/n).toFixed(0), linesPerRun: (agg.lines/n).toFixed(0), smashOrPryPerRun: (agg.searches/n).toFixed(0), equipsPerRun: (agg.equips/n).toFixed(1), risesPerRun: (agg.rises/n).toFixed(1), campsPerRun: (agg.camps/n).toFixed(1), reversalsPerRun: (agg.rev/n).toFixed(1), roomsSeenBeforeDescending: (agg.roomsFrac/Math.max(1, agg.floors)).toFixed(2), repeatsWithinRun: agg.repeatsInRun, uniqueHeard: new Set(heard).size, totalHeard: heard.length});

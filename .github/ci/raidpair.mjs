// temporary (the 425 photo fixes): the same raids on the hall fought by the live build and this branch
const [mode, R, a, b] = process.argv.slice(2), fs = await import('fs'); process.chdir(R);
if (mode === 'take'){ const {player} = await import(R + '/tools/police/sim.mjs'), {g, advance, M} = await player(+a), Re = M.Re, seen = new Set(), out = [];
  while (Re.dayNo(g) < 330){ advance(Re.HOUR); for (const q of (g.realm.raids.replays || [])) if (!seen.has(q.at)){ seen.add(q.at); out.push(q.inputs); } }
  fs.writeFileSync(b, JSON.stringify(out)); }
else { const RN = await import(R + '/src/sim/run.js'), L = JSON.parse(fs.readFileSync(a)), out = [];
  for (const o of L) for (let k = 0; k < 6; k++){ const r = RN.resolveRaid(Object.assign(JSON.parse(JSON.stringify(o)), {seed: (o.seed + k*7919) >>> 0})).result, D = o.defenders || o.heroes || [];
    out.push([D.length, D.filter(h => h.cls === 'cleric').length, (o.raiders || []).filter(h => h.cls === 'cleric').length, r.won ? 1 : 0, r.downed.length, r.fallen.length, r.carried]); }
  fs.writeFileSync(b, JSON.stringify(out)); }
process.exit(0);

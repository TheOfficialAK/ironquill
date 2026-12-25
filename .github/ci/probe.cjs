/* pace trial: one pair of Grade III and IV renown a run (picked by the run's number), four seeds side by side until rank C */
const {spawn} = require('child_process'), fs = require('fs'), root = process.cwd();
const V = [[.82, 1.5], [.88, 1.6], [.78, 1.45], [.85, 1.45], [.9, 1.5]], v = V[+process.env.GITHUB_RUN_NUMBER % V.length];
fs.writeFileSync('/tmp/p.mjs', `const {player} = await import('${root}/tools/police/sim.mjs'), {RENOWN_TUNE: R} = await import('${root}/src/sim/realm.js'); const [s, a, b] = process.argv.slice(2).map(Number); R.high[3] = a; R.high[4] = b;
const {g, advance, M} = await player(s), Re = M.Re; let rank = g.realm.rank, last = 0; const t0 = Date.now();
while (Re.dayNo(g) < 580 && rank !== 'C'){ advance(Re.HOUR); const d = Re.dayNo(g); if (g.realm.rank !== rank){ rank = g.realm.rank; console.log('PACE', a, b, 'seed', s, 'RANK', rank, 'day', d); }
  if (d >= last + 100){ last = d; console.log('PACE', a, b, 'seed', s, 'day', d, 'renown', Math.round(g.realm.renown), Math.round((Date.now() - t0)/1000) + 's'); } }`);
Promise.all([4100, 6100, 7300, 8400].map(s => new Promise(ok => spawn('node', ['/tmp/p.mjs', s, ...v], {stdio: 'inherit'}).on('exit', ok)))).then(() => process.exit(0));

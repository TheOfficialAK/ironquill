const {spawn} = require('child_process'), fs = require('fs'), root = process.cwd();
fs.writeFileSync('/tmp/pace.mjs', `const [root, seed, days] = [process.argv[2], +process.argv[3], +process.argv[4]];
const {player} = await import(root + '/tools/police/sim.mjs'), {FOUNDERS} = await import(root + '/src/sim/people.js');
const {g, advance, M} = await player(seed), Re = M.Re, f = FOUNDERS.map(x => x.name); let rank = g.realm.rank, last = 0;
while (Re.dayNo(g) < days){ advance(Re.HOUR); const d = Re.dayNo(g); if (g.realm.rank !== rank){ rank = g.realm.rank; console.log(seed, 'day', d, 'RANK', rank); if (rank === 'C' || rank === 3) break; } if (d >= last + 50){ last = d - d % 50; console.log(seed, 'day', d, 'renown', Math.round(g.realm.renown), 'lv', Math.max(...f.map(n => (g.heroes[n] || {}).lv || 1))); } }
console.log(seed, 'END day', Re.dayNo(g), 'rank', g.realm.rank, 'renown', Math.round(g.realm.renown)); process.exit();`);
Promise.all([8400, 1234, 10300, 9100].map(s => new Promise(ok => { const p = spawn('node', ['/tmp/pace.mjs', root, s, '900'], {stdio: 'inherit'}); p.on('exit', ok); }))).then(() => process.exit());

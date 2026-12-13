const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== probe-t406-still2 ====');
for (const s of ['dungeon:cinderfield,dungeon:ravenscar,tower,hall', 'fwdcamp,hall,hall@night,hall@rain,estate'])
try { execSync(`SCENES='${s}' INFO=1 DIRTY=2 node tools/sceneframe.cjs ${port} 2>&1 | grep -v 'ledger sheet\\|hero sheet' | tail -80`, {stdio: 'inherit', timeout: 1700000}); } catch (e) { console.log('@@EXIT', e.status); }

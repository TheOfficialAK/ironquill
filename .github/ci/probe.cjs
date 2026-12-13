const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== probe-t406-mem2 ====');
try { execSync(`OFFLINE=0 POP=0 MEMFAST=6 STEP=15 TRACE=1 DEEP=3 V=1 node tools/memwatch325.cjs ${port} 10 /tmp/mem.json 2>&1 | tail -120`, {stdio: 'inherit', timeout: 1700000}); } catch (e) { console.log('@@EXIT', e.status); }

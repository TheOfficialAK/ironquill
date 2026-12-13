const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== probe-t406-pa ====');
for (const s of ["SCENES=places INFO=1 node tools/sceneframe.cjs PORT 2>&1 | grep -v 'sheet open' | tail -90"])
try { execSync(s.replace(/PORT/, port), {stdio: 'inherit', timeout: 3400000}); } catch (e) { console.log('@@EXIT', e.status); }

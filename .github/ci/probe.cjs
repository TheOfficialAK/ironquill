const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== probe-t406-pb ====');
for (const s of ["node tools/sceneframe.cjs PORT 2>&1 | grep -v 'sheet open' | tail -40", "SCENES=towns:south PROFILE=1 node tools/sceneframe.cjs PORT 2>&1 | grep -v 'sheet open' | tail -120"])
try { execSync(s.replace(/PORT/, port), {stdio: 'inherit', timeout: 3400000}); } catch (e) { console.log('@@EXIT', e.status); }

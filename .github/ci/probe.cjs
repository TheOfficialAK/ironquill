const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== places with cpu ====');
try { execSync(`CPUPROF=1 SCENES=places node tools/sceneframe.cjs ${port} 2>&1 | grep -v 'sheet open' | grep -A3 -B1 'raid@night\\|running 4 s' | tail -40`, {stdio: 'inherit', timeout: 3400000, shell: '/bin/bash'}); } catch (e) { console.log('@@EXIT', e.status); }
console.log('scene frame checks done');

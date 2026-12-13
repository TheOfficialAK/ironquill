const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== probe-t406-south ====');
try { execSync(`SCENES=towns:south node tools/sceneframe.cjs ${port}`, {stdio: 'inherit', timeout: 1700000}); } catch (e) { console.log('@@EXIT', e.status); }

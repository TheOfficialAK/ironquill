const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== probe-t406-salt ====');
try { execSync(`SCENES=town:saltmere,town:highmoor PROFILE=1 node tools/sceneframe.cjs ${port}`, {stdio: 'inherit', timeout: 1700000}); } catch (e) { console.log('@@EXIT', e.status); }

const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== probe-t406-still ====');
try { execSync(`SCENES='hall,estate,hall,estate,town:highmoor,estate' INFO=1 DIRTY=2 node tools/sceneframe.cjs ${port} 2>&1 | tail -150`, {stdio: 'inherit', timeout: 1700000}); } catch (e) { console.log('@@EXIT', e.status); }

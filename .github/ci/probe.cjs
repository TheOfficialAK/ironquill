const { execSync } = require('child_process'), port = process.argv[2] || '8765';
// the long memory watch with GPU drawing, its canvas makers printed (which grew from the first round to the next)
try { execSync(`node tools/memwatch325.cjs ${port} 10`, {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {GPU: '1', OFFLINE: '1', POP: '1', MEMFAST: '6', STEP: '15', TRACE: '0'})}); } catch (e) { console.log('@@EXIT ' + e.status); }
console.log('@@DONE');

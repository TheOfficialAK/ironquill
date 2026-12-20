const { execSync } = require('child_process'), port = process.argv[2] || '8765';
try { execSync(`node tools/townframe.cjs ${port}`, {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {PORT: port})}); } catch (x) { console.log('exit ' + x.status); }
console.log('probe done');

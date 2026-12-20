const { execSync } = require('child_process'), port = process.argv[2] || '8765';
for (const sh of ['1', '']){ try { execSync(`node tools/townframe_probe.cjs ${port} highmoor`, {stdio: 'inherit', timeout: 800000, env: Object.assign({}, process.env, {PORT: port, CLOSE: '', SHELTER: sh})}); } catch (x) { console.log('exit ' + x.status); } }
console.log('probe done');

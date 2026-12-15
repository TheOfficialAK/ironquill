const { execSync } = require('child_process'), port = process.argv[2] || '8765';
for (let i = 0; i < 4; i++){ try { execSync(`node tools/flicker215.cjs ${port} 30 dungeon`, {stdio: 'inherit', timeout: 900000, env: Object.assign({}, process.env, {PORT: port, FLKDBG: '1'})}); } catch (e) { console.log('flicker exit ' + e.status); } }
console.log('probe done');

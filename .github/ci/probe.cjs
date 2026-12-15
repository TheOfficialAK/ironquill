const { execSync } = require('child_process'), port = process.argv[2] || '8765';
try { execSync(`node tools/scenecam274.cjs ${port} tourneybutts,tourney,joust,tourneymelee,tourneybeast`, {stdio: 'inherit', timeout: 900000}); } catch (e) { console.log('scenecam exit ' + e.status); }
try { execSync(`node tools/flicker215.cjs`, {stdio: 'inherit', timeout: 900000, env: Object.assign({}, process.env, {PORT: port, FLKDBG: '1'})}); } catch (e) { console.log('flicker exit ' + e.status); }
console.log('probe done');

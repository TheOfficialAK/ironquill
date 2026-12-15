const { execSync } = require('child_process'), port = process.argv[2] || '8765';
for (let i = 0; i < 3; i++){ try { execSync(`GL=1 node tools/sceneframe.cjs ${port}`, {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {PORT: port, SCENES: 'hall@rain,hall', PROFILE: '1', INFO: '1'})}); } catch (x) { console.log('exit ' + x.status); } }
console.log('probe done');

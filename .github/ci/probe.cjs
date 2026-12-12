const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== SCENE FRAME ====');
try { execSync(`node tools/sceneframe.cjs ${port}`, {stdio: 'inherit', timeout: 1650000, env: Object.assign({}, process.env, {PROFILE: '1', INFO: '1'})}); } catch (e) { console.log('sceneframe exit ' + e.status); }

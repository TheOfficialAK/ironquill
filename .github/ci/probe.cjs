const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== SCENE FRAME ====');
for (const sc of ['raid@night', 'raid@night', 'raid']) { try { execSync('node tools/sceneframe.cjs ' + port, {stdio: 'inherit', timeout: 1000000, env: Object.assign({}, process.env, {INFO: '1', PROFILE: '1', SCENES: sc})}); } catch (e) { console.log('sceneframe exit ' + e.status); } }
console.log('scene frame checks done');

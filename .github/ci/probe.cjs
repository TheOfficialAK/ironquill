const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== SCENE FRAME ====');
for (let i = 0; i < 1; i++) { try { execSync('node tools/sceneframe.cjs ' + port, {stdio: 'inherit', timeout: 900000, env: Object.assign({}, process.env, {SCENES: 'raid@night,raid'})}); } catch (e) { console.log('sceneframe exit ' + e.status); } }
console.log('scene frame checks done');

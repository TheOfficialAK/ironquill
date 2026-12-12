const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== SCENE FRAME ====');
for (const ng of ['', '1']) try { console.log('NOGUARD=' + ng); execSync('node tools/sceneframe.cjs ' + port, {stdio: 'inherit', timeout: 800000, env: Object.assign({}, process.env, {INFO: '1', SCENES: 'tower,hall', NOGUARD: ng})}); } catch (e) { console.log('sceneframe exit ' + e.status); }
console.log('scene frame checks done');
